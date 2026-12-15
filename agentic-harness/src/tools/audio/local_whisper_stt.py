import json
import os
import sys

STT_MARKER = "__LOCAL_STT_JSON__"

def main():
    try:
        from faster_whisper import WhisperModel
    except Exception as exc:
        sys.stdout.write(STT_MARKER + json.dumps({"ready": False, "error": str(exc)}) + "\n")
        sys.stdout.flush()
        return

    model_size = os.environ.get("LOCAL_WHISPER_MODEL", "base")
    model = WhisperModel(model_size, device="cpu", compute_type="int8")

    sys.stdout.write(STT_MARKER + json.dumps({"ready": True, "engine": f"faster-whisper-{model_size}-int8"}) + "\n")
    sys.stdout.flush()

    for raw_line in sys.stdin:
        wav_path = raw_line.strip()
        if not wav_path:
            continue
        if wav_path == "__EXIT__":
            break
        try:
            segments, info = model.transcribe(
                wav_path,
                beam_size=1,
                vad_filter=True,
                initial_prompt="Transcribe accurately in English, Hindi, or mixed Hindi-English (Hinglish)."
            )
            text = " ".join(seg.text.strip() for seg in segments if seg.text and seg.text.strip()).strip()
            sys.stdout.write(STT_MARKER + json.dumps({"ok": True, "text": text, "language": getattr(info, "language", "")}) + "\n")
        except Exception as exc:
            sys.stdout.write(STT_MARKER + json.dumps({"ok": False, "error": str(exc)}) + "\n")
        sys.stdout.flush()

if __name__ == "__main__":
    main()

