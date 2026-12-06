"""Erzeugt die deutschen Sprachdateien für die Erklärclips aus audio/scripts.json.
Emma = deutsche Frauenstimme, Eddy = deutsche Männerstimme.
Läuft automatisch per GitHub Action (.github/workflows/audio.yml)."""
import asyncio, json, os, hashlib, sys

VOICES = {"emma": "de-DE-KatjaNeural", "eddy": "de-DE-ConradNeural"}
RATE = {"emma": "-6%", "eddy": "-2%"}
HERE = os.path.dirname(os.path.abspath(__file__))
AUDIO = os.path.join(HERE, "..", "audio")


async def main():
    import edge_tts
    scripts = json.load(open(os.path.join(AUDIO, "scripts.json"), encoding="utf-8"))
    hashes_path = os.path.join(AUDIO, "hashes.json")
    hashes = json.load(open(hashes_path)) if os.path.exists(hashes_path) else {}
    made = 0
    for s in scripts:
        key = hashlib.sha1((s["who"] + "|" + s["text"]).encode()).hexdigest()
        out = os.path.join(AUDIO, s["file"])
        if hashes.get(s["file"]) == key and os.path.exists(out):
            continue
        for attempt in range(3):
            try:
                c = edge_tts.Communicate(s["text"], VOICES[s["who"]], rate=RATE[s["who"]])
                await c.save(out)
                break
            except Exception as e:  # kurzer Netzwerkfehler → erneut versuchen
                print("retry", s["file"], e, file=sys.stderr)
                await asyncio.sleep(3)
        else:
            raise SystemExit("Konnte " + s["file"] + " nicht erzeugen")
        hashes[s["file"]] = key
        made += 1
        print("ok", s["file"])
    json.dump(hashes, open(hashes_path, "w"), indent=1)
    print(made, "Dateien neu erzeugt")

asyncio.run(main())
