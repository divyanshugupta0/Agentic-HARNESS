import base64
import io
import json
import os
import re
import sys
import urllib.request
import wave
import numpy as np

TTS_MARKER = "__KOKORO_TTS_JSON__"

MODEL_URL = "https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0/kokoro-v1.0.int8.onnx"
VOICES_URL = "https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.1/voices-v1.0.bin"

VOICE_MAP = {
    "en-US-AriaNeural": "af_heart",
    "hi-IN-SwaraNeural": "af_nicole",
    "hi-IN-MadhurNeural": "am_liam",
    "en-IN-NeerjaNeural": "af_sarah",
    "en-IN-PrabhatNeural": "am_fenrir",
    "en-GB-RyanNeural": "bm_george",
    "en-US-JennyNeural": "af_bella",
    "en-US-GuyNeural": "am_adam",
    "en-US-ChristopherNeural": "am_michael",
}

HINDI_VOICE_MAP = {
    "en-US-AriaNeural": "hf_beta",
    "hi-IN-SwaraNeural": "hf_alpha",
    "hi-IN-MadhurNeural": "hm_omega",
    "en-IN-NeerjaNeural": "hf_beta",
    "en-IN-PrabhatNeural": "hm_psi",
    "en-GB-RyanNeural": "hm_psi",
    "en-US-JennyNeural": "hf_alpha",
    "en-US-GuyNeural": "hm_omega",
    "en-US-ChristopherNeural": "hm_psi",
}


def ensure_file(url, path, minimum_bytes):
    if os.path.isfile(path) and os.path.getsize(path) >= minimum_bytes:
        return
    temporary_path = path + ".download"
    try:
        with urllib.request.urlopen(url, timeout=60) as response, open(temporary_path, "wb") as output:
            while True:
                chunk = response.read(1024 * 1024)
                if not chunk:
                    break
                output.write(chunk)
        if os.path.getsize(temporary_path) < minimum_bytes:
            raise RuntimeError(f"Downloaded Kokoro asset is incomplete: {os.path.basename(path)}")
        os.replace(temporary_path, path)
    finally:
        if os.path.exists(temporary_path):
            os.remove(temporary_path)


def resolve_available_voice(preferred_voice, available_voices, has_hindi=False, is_male=False):
    if preferred_voice in available_voices:
        return preferred_voice
    if has_hindi:
        fallbacks = ("hm_omega", "hf_alpha") if is_male else ("hf_alpha", "hm_omega")
    else:
        fallbacks = ("am_adam", "am_michael", "af_heart", "af_bella") if is_male else ("af_heart", "af_bella", "am_adam", "am_michael")
    for candidate in fallbacks:
        if candidate in available_voices:
            return candidate
    return next(iter(sorted(available_voices)))


def ensure_model_files():
    cache_dir = os.path.join(os.path.expanduser("~"), ".cache", "kokoro-onnx")
    os.makedirs(cache_dir, exist_ok=True)
    model_path = os.path.join(cache_dir, "kokoro-v1.0.int8.onnx")
    voices_path = os.path.join(cache_dir, "voices-v1.0.bin")

    ensure_file(MODEL_URL, model_path, 70_000_000)

    available_voices = set()
    if os.path.isfile(voices_path) and os.path.getsize(voices_path) >= 500_000:
        try:
            with np.load(voices_path, allow_pickle=False) as voice_pack:
                available_voices = set(voice_pack.files)
        except Exception:
            available_voices = set()

    if not available_voices:
        ensure_file(VOICES_URL, voices_path, 500_000)
        with np.load(voices_path, allow_pickle=False) as voice_pack:
            available_voices = set(voice_pack.files)
        if not available_voices:
            raise RuntimeError("Kokoro voice pack contains no voices")

    return model_path, voices_path, available_voices


def samples_to_wav_base64(samples, sample_rate):
    arr = np.clip(np.asarray(samples, dtype=np.float32), -1.0, 1.0)
    pcm = (arr * 32767.0).astype(np.int16)
    buf = io.BytesIO()
    with wave.open(buf, "wb") as wf:
        wf.setnchannels(1)
        wf.setsampwidth(2)
        wf.setframerate(int(sample_rate))
        wf.writeframes(pcm.tobytes())
    return base64.b64encode(buf.getvalue()).decode("ascii")


def main():
    try:
        from kokoro_onnx import Kokoro
    except Exception as exc:
        sys.stdout.write(TTS_MARKER + json.dumps({"ready": False, "error": str(exc)}) + "\n")
        sys.stdout.flush()
        return

    try:
        model_path, voices_path, available_voices = ensure_model_files()
        kokoro = Kokoro(model_path, voices_path)
    except Exception as exc:
        sys.stdout.write(TTS_MARKER + json.dumps({"ready": False, "error": str(exc)}) + "\n")
        sys.stdout.flush()
        return

    sys.stdout.write(TTS_MARKER + json.dumps({"ready": True, "engine": "kokoro-82m-onnx"}) + "\n")
    sys.stdout.flush()

    while True:
        raw_line = sys.stdin.readline()
        if not raw_line:
            break
        line = raw_line.strip()
        if not line:
            continue
        if line == "__EXIT__":
            break

        try:
            req = json.loads(line)
            text = str(req.get("text", "")).strip()
            raw_voice = str(req.get("voice", "en-US-AriaNeural"))
            speed = float(req.get("speed", 1.0) or 1.0)
            speed = max(0.5, min(2.0, speed))

            if not text:
                sys.stdout.write(TTS_MARKER + json.dumps({"ok": False, "error": "Empty text"}) + "\n")
                sys.stdout.flush()
                continue

            has_hindi = bool(re.search(r"[\u0900-\u097F]", text))
            is_male = bool(re.search(r"Guy|Christopher|Ryan|Prabhat|Madhur|Male|am_|bm_|hm_", raw_voice, re.IGNORECASE))
            if has_hindi:
                lang = "hi"
                preferred_voice = HINDI_VOICE_MAP.get(raw_voice, "hf_alpha")
            else:
                lang = "en-gb" if raw_voice == "en-GB-RyanNeural" else "en-us"
                preferred_voice = VOICE_MAP.get(raw_voice, raw_voice if raw_voice.startswith(("af_", "am_", "bf_", "bm_", "hf_", "hm_")) else "af_heart")

            voice = resolve_available_voice(preferred_voice, available_voices, has_hindi=has_hindi, is_male=is_male)
            samples, sr = kokoro.create(text, voice=voice, speed=speed, lang=lang)
            b64 = samples_to_wav_base64(samples, sr)
            sys.stdout.write(TTS_MARKER + json.dumps({"ok": True, "audioBase64": b64, "mimeType": "audio/wav", "voice": voice}) + "\n")
        except Exception as exc:
            sys.stdout.write(TTS_MARKER + json.dumps({"ok": False, "error": str(exc)}) + "\n")
        sys.stdout.flush()


if __name__ == "__main__":
    main()

