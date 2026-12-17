"""Writes down what is said in a recording, with the time of every word. Runs on this computer, free, nothing is sent anywhere.
   python listen.py VOICE.wav [--download]      --download lets it fetch its speech model the first time (about 150 MB)"""
import json, sys
from faster_whisper import WhisperModel
path, ok = sys.argv[1], "--download" in sys.argv
def load():
    for name in ("small", "small.en", "base", "base.en"):
        try: return WhisperModel(name, device="cpu", compute_type="int8", local_files_only=True)
        except Exception: pass
    if not ok: print("NEEDS MODEL"); sys.exit(3)
    return WhisperModel("base", device="cpu", compute_type="int8")
segments, info = load().transcribe(path, word_timestamps=True, vad_filter=False)
print(json.dumps({"seconds": info.duration, "words": [[w.word.strip(), round(w.start, 2), round(w.end, 2)] for s in segments for w in (s.words or [])]}))
