#!/usr/bin/env python3
"""Attach usage sentences to unknown-word audio data and generate male MP3s.

Reuses examples from vocab_2100_data.js. Voice: en-US-GuyNeural, 48 kbps mono.
"""
from __future__ import annotations

import argparse
import asyncio
import json
import re
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
VOCAB_JS = ROOT / "vocab_2100_data.js"
DATA_JS = ROOT / "fan_unknown_audio.js"
OUT_DIR = ROOT / "audio" / "fan-unknown-ex"
WORK = Path("/tmp/fan-unknown-ex-tts")

MALE = "en-US-GuyNeural"
BITRATE = "48k"
SAMPLE_RATE = "24000"


def load_payload():
    text = DATA_JS.read_text(encoding="utf-8")
    raw = text.split("=", 1)[1].strip()
    if raw.endswith(";"):
        raw = raw[:-1]
    return json.loads(raw)


def load_vocab_examples():
    text = VOCAB_JS.read_text(encoding="utf-8")
    m = re.search(r"window\.VOCAB_2100_WORDS\s*=\s*(\[.*\])\s*;", text, re.S)
    if not m:
        raise SystemExit("could not parse VOCAB_2100_WORDS")
    words = json.loads(m.group(1))
    out = {}
    for item in words:
        out[item["word"].lower()] = item.get("example") or ""
    return out


def split_example(example: str):
    example = (example or "").strip()
    i = None
    for idx, ch in enumerate(example):
        if "\u3400" <= ch <= "\u9fff":
            i = idx
            break
    if i is None or i == 0:
        return example, ""
    return example[:i].strip(), example[i:].strip()


def attach_examples(payload):
    vocab = load_vocab_examples()
    missing = []
    for word in payload["words"]:
        raw = vocab.get(word["word"].lower(), "")
        en, zh = split_example(raw)
        if not en or not zh:
            missing.append(word["word"])
        word["ex"] = en
        word["exzh"] = zh
        word["exSrc"] = f"audio/fan-unknown-ex/{word['id']}.mp3"
    if missing:
        raise SystemExit("missing examples: " + ", ".join(missing[:20]))
    return payload


def write_payload(payload):
    DATA_JS.write_text(
        "window.FAN_UNKNOWN_AUDIO = "
        + json.dumps(payload, ensure_ascii=False, separators=(",", ":"))
        + ";\n",
        encoding="utf-8",
    )


async def tts_save(text: str, dest: Path, retries: int = 5):
    import edge_tts

    dest.parent.mkdir(parents=True, exist_ok=True)
    last = None
    for i in range(retries):
        try:
            tmp = dest.with_suffix(".part.mp3")
            await edge_tts.Communicate(text, MALE).save(str(tmp))
            if tmp.stat().st_size < 400:
                raise RuntimeError(f"tiny file {tmp}")
            tmp.replace(dest)
            return
        except Exception as e:
            last = e
            await asyncio.sleep(1.2 * (i + 1))
    raise RuntimeError(f"TTS failed for {text!r}: {last}")


def normalize_mp3(src: Path, dest: Path):
    dest.parent.mkdir(parents=True, exist_ok=True)
    tmp = dest.with_suffix(".part.mp3")
    subprocess.check_call(
        [
            "ffmpeg",
            "-y",
            "-i",
            str(src),
            "-af",
            "silenceremove=start_periods=1:start_duration=0.02:start_threshold=-40dB:start_silence=0.04,"
            "areverse,"
            "silenceremove=start_periods=1:start_duration=0.02:start_threshold=-40dB:start_silence=0.06,"
            "areverse",
            "-ar",
            SAMPLE_RATE,
            "-ac",
            "1",
            "-c:a",
            "libmp3lame",
            "-b:a",
            BITRATE,
            str(tmp),
        ],
        stdout=subprocess.DEVNULL,
        stderr=subprocess.DEVNULL,
    )
    tmp.replace(dest)


async def generate_all(words, jobs: int, force: bool):
    WORK.mkdir(parents=True, exist_ok=True)
    sem = asyncio.Semaphore(jobs)
    done = 0
    total = len(words)
    lock = asyncio.Lock()

    async def one(item):
        nonlocal done
        out = OUT_DIR / f"{item['id']}.mp3"
        if not force and out.exists() and out.stat().st_size > 1500:
            async with lock:
                done += 1
            return
        raw = WORK / f"{item['id']}.mp3"
        async with sem:
            if force or not (raw.exists() and raw.stat().st_size > 400):
                await tts_save(item["ex"], raw)
            normalize_mp3(raw, out)
        async with lock:
            done += 1
            if done % 25 == 0 or done == total:
                print(f"progress {done}/{total}", flush=True)

    await asyncio.gather(*(one(item) for item in words))


def verify(words):
    missing = []
    empty = []
    short = []
    no_text = []
    total_bytes = 0
    durations = []
    for item in words:
        if not item.get("ex") or not item.get("exzh"):
            no_text.append(item["id"])
        path = OUT_DIR / f"{item['id']}.mp3"
        if not path.exists():
            missing.append(item["id"])
            continue
        size = path.stat().st_size
        total_bytes += size
        if size < 1500:
            empty.append(item["id"])
            continue
        probe = subprocess.check_output(
            [
                "ffprobe",
                "-v",
                "error",
                "-show_entries",
                "format=duration",
                "-of",
                "default=noprint_wrappers=1:nokey=1",
                str(path),
            ],
            text=True,
            stderr=subprocess.DEVNULL,
        ).strip()
        dur = float(probe or 0)
        durations.append(dur)
        if dur < 0.6:
            short.append((item["id"], item["ex"], dur))
    report = {
        "expected": len(words),
        "no_text": no_text,
        "missing": missing,
        "empty": empty,
        "short": short,
        "bytes": total_bytes,
        "min_dur": min(durations) if durations else 0,
        "max_dur": max(durations) if durations else 0,
        "avg_dur": (sum(durations) / len(durations)) if durations else 0,
    }
    print(json.dumps(report, ensure_ascii=False, indent=2))
    if no_text or missing or empty or short:
        sys.exit(1)


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--jobs", type=int, default=10)
    parser.add_argument("--force", action="store_true")
    parser.add_argument("--data-only", action="store_true")
    parser.add_argument("--verify-only", action="store_true")
    args = parser.parse_args()

    payload = attach_examples(load_payload())
    write_payload(payload)
    print(f"wrote {DATA_JS} with examples", flush=True)
    if args.data_only:
        return
    if not args.verify_only:
        asyncio.run(generate_all(payload["words"], jobs=args.jobs, force=args.force))
    verify(payload["words"])


if __name__ == "__main__":
    main()
