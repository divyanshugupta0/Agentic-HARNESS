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
VOICES_URL = "https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0/voices-v1.0.bin"

VOICE_MAP = {
    "en-US-AriaNeural": "af_heart",
    "en-US-JennyNeural": "af_bella",
    "en-US-GuyNeural": "am_adam",
    "en-US-ChristopherNeural": "am_michael",
}


def ensure_model_files():
    cache_dir = os.path.join(os.path.expanduser("~"), ".cache", "kokoro-onnx")
    os.makedirs(cache_dir, exist_ok=True)
    model_path = os.path.join(cache_dir, "kokoro-v1.0.int8.onnx")
    voices_path = os.path.join(cache_dir, "voices-v1.0.bin")

    if not os.path.exists(model_path):
        urllib.request.urlretrieve(MODEL_URL, model_path)
    if not os.path.exists(voices_path):
        urllib.request.urlretrieve(VOICES_URL, voices_path)
    return model_path, voices_path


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
        model_path, voices_path = ensure_model_files()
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
            if has_hindi:
                lang = "hi"
                voice = "hm_omega" if "Guy" in raw_voice or "Christopher" in raw_voice else "hf_alpha"
            else:
                lang = "en-us"
                voice = VOICE_MAP.get(raw_voice, raw_voice if raw_voice.startswith(("af_", "am_", "bf_", "bm_", "hf_", "hm_")) else "af_heart")

            samples, sr = kokoro.create(text, voice=voice, speed=speed, lang=lang)
            b64 = samples_to_wav_base64(samples, sr)
            sys.stdout.write(TTS_MARKER + json.dumps({"ok": True, "audioBase64": b64, "mimeType": "audio/wav", "voice": voice}) + "\n")
        except Exception as exc:
            sys.stdout.write(TTS_MARKER + json.dumps({"ok": False, "error": str(exc)}) + "\n")
        sys.stdout.flush()


if __name__ == "__main__":
    main()

