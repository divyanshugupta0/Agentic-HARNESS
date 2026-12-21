"""Persistent on-device Whisper worker used by OpenAnchor Live Audio."""

import base64
import importlib
import io
import json
import os
import subprocess
import sys
import traceback
import wave
from contextlib import contextmanager

import numpy as np

MARKER = "__LOCAL_WHISPER_JSON__"
MODEL_SIZE = os.environ.get("OPENANCHOR_WHISPER_MODEL", "base")


def emit(payload):
    # Keep the IPC line ASCII-safe on Windows, where pipes may default to a
    # legacy code page that cannot encode Hindi and other scripts.
    sys.stdout.write(MARKER + json.dumps(payload, ensure_ascii=True) + "\n")
    sys.stdout.flush()


@contextmanager
def report_download_progress():
    hub_tqdm = importlib.import_module("huggingface_hub.utils.tqdm")
    from tqdm.auto import tqdm

    original_tqdm = hub_tqdm.tqdm

    class ReportingTqdm(tqdm):
        def __init__(self, *args, **kwargs):
            self.progress_file = str(kwargs.get("desc") or "model files")
            kwargs.pop("name", None)
            kwargs["disable"] = False
            kwargs["file"] = io.StringIO()
            super().__init__(*args, **kwargs)
            self.report()

        def report(self):
            emit({
                "progress": True,
                "stage": "downloading",
                "model": MODEL_SIZE,
                "file": os.path.basename(self.progress_file),
                "downloaded": self.n,
                "total": self.total,
            })

        def update(self, n=1):
            result = super().update(n)
            self.report()
            return result

    hub_tqdm.tqdm = ReportingTqdm
    try:
        yield
    finally:
        hub_tqdm.tqdm = original_tqdm


def load_whisper_model():
    try:
        faster_whisper = importlib.import_module("faster_whisper")
    except ImportError:
        # Install only the pinned local inference runtime; audio data is never
        # sent to this package installer or to a remote transcription service.
        emit({"progress": True, "stage": "installing-runtime", "model": MODEL_SIZE})
        subprocess.check_call([
            sys.executable,
            "-m",
            "pip",
            "install",
            "--disable-pip-version-check",
            "faster-whisper==1.2.1",
        ])
        faster_whisper = importlib.import_module("faster_whisper")

    cache_dir = os.environ.get("OPENANCHOR_WHISPER_CACHE")
    if cache_dir:
        os.makedirs(cache_dir, exist_ok=True)
    cpu_threads = min(12, max(4, os.cpu_count() or 4))
    emit({"progress": True, "stage": "checking-model", "model": MODEL_SIZE})
    try:
        return faster_whisper.WhisperModel(
            MODEL_SIZE,
            device="cpu",
            compute_type="int8",
            cpu_threads=cpu_threads,
            download_root=cache_dir or None,
            local_files_only=True,
        )
    except Exception:
        emit({"progress": True, "stage": "downloading", "model": MODEL_SIZE})
        with report_download_progress():
            return faster_whisper.WhisperModel(
                MODEL_SIZE,
                device="cpu",
                compute_type="int8",
                cpu_threads=cpu_threads,
                download_root=cache_dir or None,
            )


def decode_wav(audio_bytes):
    """Decode the mono PCM WAV produced by LiveAudioOverlay without PyAV."""
    try:
        with wave.open(io.BytesIO(audio_bytes), "rb") as wav:
            if wav.getcomptype() != "NONE" or wav.getsampwidth() != 2:
                raise ValueError("Audio must be uncompressed 16-bit PCM WAV")
            channels = wav.getnchannels()
            sample_rate = wav.getframerate()
            samples = np.frombuffer(wav.readframes(wav.getnframes()), dtype="<i2")
    except (wave.Error, EOFError) as exc:
        raise ValueError("Audio data is not a valid PCM WAV file") from exc

    if channels < 1 or samples.size == 0:
        raise ValueError("WAV contains no audio samples")
    if channels > 1:
        samples = samples[: (samples.size // channels) * channels].reshape(-1, channels).mean(axis=1)
    audio = samples.astype(np.float32) / 32768.0
    if sample_rate != 16000:
        target_length = max(1, round(audio.size * 16000 / sample_rate))
        source_positions = np.arange(audio.size, dtype=np.float64)
        target_positions = np.arange(target_length, dtype=np.float64) * sample_rate / 16000
        audio = np.interp(target_positions, source_positions, audio).astype(np.float32)
    return np.ascontiguousarray(audio, dtype=np.float32)


def main():
    try:
        model = load_whisper_model()
    except Exception as exc:
        emit({"ready": False, "error": str(exc), "details": traceback.format_exc()[-4000:]})
        return

    emit({"progress": True, "stage": "ready", "model": MODEL_SIZE})
    emit({"ready": True, "engine": "faster-whisper", "model": MODEL_SIZE, "device": "cpu-int8"})
    for raw_line in sys.stdin:
        line = raw_line.strip()
        if not line:
            continue
        if line == "__EXIT__":
            break
        try:
            request = json.loads(line)
            audio_bytes = base64.b64decode(request.get("wavBase64", ""), validate=True)
            if not audio_bytes:
                raise ValueError("No audio data was provided")
            audio = decode_wav(audio_bytes)
            language = str(request.get("language") or "en").lower()
            if language not in ("auto", "en", "hi"):
                language = "auto"
            segments, info = model.transcribe(
                audio,
                language=None if language == "auto" else language,
                task="transcribe",
                beam_size=2,
                best_of=1,
                temperature=0.0,
                no_repeat_ngram_size=3,
                condition_on_previous_text=False,
                no_speech_threshold=0.6,
                compression_ratio_threshold=2.4,
                log_prob_threshold=-1.0,
                vad_filter=True,
                vad_parameters={"min_silence_duration_ms": 280, "speech_pad_ms": 180},
            )
            text = "".join(segment.text for segment in segments).strip()
            if text and language == "auto" and info.language not in ("en", "hi", "ur"):
                raise ValueError(
                    f"Whisper detected {info.language!r}, which is not enabled for voice commands. "
                    "Choose English or Hindi in Audio Settings and try again."
                )
            emit({"success": True, "text": text, "language": info.language, "engine": "faster-whisper-local"})
        except Exception as exc:
            emit({"success": False, "error": str(exc)})


if __name__ == "__main__":
    main()
