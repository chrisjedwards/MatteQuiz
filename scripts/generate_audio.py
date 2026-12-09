#!/usr/bin/env python3
"""Pre-generate speech for every phrase in docs/data/phrases.json with ElevenLabs.

Only phrases whose text, voice, model or voice settings changed are regenerated
(tracked by a fingerprint in docs/audio/manifest.json), so re-running costs no credits.

Usage:
    python scripts/generate_audio.py --dry-run   # show what would be generated + credit estimate
    python scripts/generate_audio.py             # generate missing/changed files
    python scripts/generate_audio.py --force     # regenerate everything
"""
from __future__ import annotations

import argparse
import hashlib
import json
import os
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
PHRASES_FILE = ROOT / "docs" / "data" / "phrases.json"
AUDIO_DIR = ROOT / "docs" / "audio"
MANIFEST_FILE = AUDIO_DIR / "manifest.json"
OUTPUT_FORMAT = "mp3_44100_128"


def load_dotenv(path: Path = ROOT / ".env") -> None:
    """Minimal .env loader so local runs need no extra dependency."""
    if not path.exists():
        return
    for line in path.read_text(encoding="utf-8").splitlines():
        line = line.strip()
        if line and not line.startswith("#") and "=" in line:
            key, value = line.split("=", 1)
            os.environ.setdefault(key.strip(), value.strip().strip('"').strip("'"))


def fingerprint(text: str, voice_id: str, model_id: str, settings: dict) -> str:
    payload = json.dumps(
        {"text": text, "voice": voice_id, "model": model_id, "settings": settings},
        sort_keys=True, ensure_ascii=False,
    )
    return hashlib.sha256(payload.encode("utf-8")).hexdigest()[:16]


def build_jobs(data: dict, voice_id: str, model_id: str) -> list[dict]:
    defaults = data.get("defaults", {}).get("voice_settings", {})
    jobs = []
    for category, cfg in data["categories"].items():
        settings = {**defaults, **cfg.get("voice_settings", {})}
        for i, text in enumerate(cfg["texts"]):
            jobs.append({
                "file": f"{category}_{i}.mp3",
                "text": text,
                "settings": settings,
                "fp": fingerprint(text, voice_id, model_id, settings),
            })
    return jobs


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument("--dry-run", action="store_true", help="list work and estimated credits, call no API")
    parser.add_argument("--force", action="store_true", help="regenerate every file")
    args = parser.parse_args()

    load_dotenv()
    api_key = os.environ.get("ELEVENLABS_API_KEY", "")
    voice_id = os.environ.get("ELEVENLABS_VOICE_ID", "")
    model_id = os.environ.get("ELEVENLABS_MODEL", "eleven_multilingual_v2")

    if not args.dry_run and not (api_key and voice_id):
        print("ERROR: set ELEVENLABS_API_KEY and ELEVENLABS_VOICE_ID (see .env.example)", file=sys.stderr)
        return 1

    data = json.loads(PHRASES_FILE.read_text(encoding="utf-8"))
    AUDIO_DIR.mkdir(parents=True, exist_ok=True)
    manifest = json.loads(MANIFEST_FILE.read_text(encoding="utf-8")) if MANIFEST_FILE.exists() else {}

    jobs = build_jobs(data, voice_id, model_id)
    todo = [
        j for j in jobs
        if args.force or manifest.get(j["file"]) != j["fp"] or not (AUDIO_DIR / j["file"]).exists()
    ]
    chars = sum(len(j["text"]) for j in todo)

    print(f"Phrases: {len(jobs)} total, {len(todo)} to generate, {len(jobs) - len(todo)} up to date")
    print(f"Estimated cost: ~{chars} credits ({model_id}, ~1 credit/character)")

    # Remove audio for phrases that no longer exist
    current = {j["file"] for j in jobs}
    stale = [name for name in manifest if name not in current]

    if args.dry_run:
        for j in todo:
            print(f"  would generate {j['file']}: {j['text']}")
        for name in stale:
            print(f"  would delete   {name}")
        return 0

    from elevenlabs import VoiceSettings
    from elevenlabs.client import ElevenLabs

    client = ElevenLabs(api_key=api_key)
    for j in todo:
        audio = client.text_to_speech.convert(
            voice_id=voice_id,
            model_id=model_id,
            text=j["text"],
            output_format=OUTPUT_FORMAT,
            voice_settings=VoiceSettings(**j["settings"]),
        )
        (AUDIO_DIR / j["file"]).write_bytes(b"".join(audio))
        manifest[j["file"]] = j["fp"]
        # Save after every file: if credits run out mid-run, finished work is kept
        MANIFEST_FILE.write_text(json.dumps(manifest, indent=2, sort_keys=True), encoding="utf-8")
        print(f"  ✓ {j['file']}: {j['text']}")

    for name in stale:
        (AUDIO_DIR / name).unlink(missing_ok=True)
        manifest.pop(name, None)
        print(f"  ✗ removed {name}")
    MANIFEST_FILE.write_text(json.dumps(manifest, indent=2, sort_keys=True), encoding="utf-8")

    print("Done.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
