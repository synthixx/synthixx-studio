"""Words with times from a recording, on this computer only. Usage: listen.py <file> <out.json>
Uses faster-whisper with a model that is already on the disk (it never downloads one). Any language the model knows."""
import json, sys
src, out = sys.argv[1], sys.argv[2]
try:
    from faster_whisper import WhisperModel
except Exception:
    print("NOTE speech to text needs: pip install faster-whisper"); sys.exit(3)
m = None
for size in ("medium", "small", "base", "small.en", "base.en", "tiny"):
    try: m = WhisperModel(size, device="cpu", compute_type="int8", local_files_only=True); break
    except Exception: pass
if m is None: print("NOTE no speech model on this computer. Get one once: python -c \"from faster_whisper import WhisperModel; WhisperModel('small')\""); sys.exit(3)
segs, info = m.transcribe(src, word_timestamps=True, vad_filter=True, beam_size=3, condition_on_previous_text=False)
res = [{"t0": round(s.start, 2), "t1": round(s.end, 2), "text": s.text.strip(), "words": [[w.word.strip(), round(w.start, 3), round(w.end, 3)] for w in (s.words or [])]} for s in segs]
json.dump({"model": size, "language": info.language, "segments": res}, open(out, "w", encoding="utf8"), ensure_ascii=False)
