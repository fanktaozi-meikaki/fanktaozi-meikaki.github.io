#!/usr/bin/env python3
"""Generate per-word MP3s for 帆的英检 unknown-word audio books.

Each output file is: female ×2, then male ×1, with short pauses.
Voices: en-US-JennyNeural (female), en-US-GuyNeural (male).
Requires: edge-tts, ffmpeg, ffprobe.
"""
from __future__ import annotations

import argparse
import asyncio
import csv
import json
import os
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
CSV_PATH = ROOT / "data" / "fan_unknown_words.csv"
OUT_DIR = ROOT / "audio" / "fan-unknown"
DATA_JS = ROOT / "fan_unknown_audio.js"
WORK = Path("/tmp/fan-unknown-tts")

FEMALE = "en-US-JennyNeural"
MALE = "en-US-GuyNeural"
PAUSE_SEC = 0.42
BITRATE = "48k"
SAMPLE_RATE = "24000"

BOOKS = {
    "第一部分": {
        "id": 1,
        "key": "p1",
        "title": "第一部分 · 词根词缀拆解",
        "short": "第一部分",
        "hint": "不会的词 · 词根词缀拆解",
    },
    "第二部分": {
        "id": 2,
        "key": "p2",
        "title": "第二部分 · 直接背",
        "short": "第二部分",
        "hint": "不会的词 · 直接背",
    },
    "小学补充": {
        "id": 3,
        "key": "p3",
        "title": "小学基础词补充表",
        "short": "小学补充",
        "hint": "不会的词 · 小学基础",
    },
}

SPEAK_AS = {
    "P.E.": "P E",
}


def load_rows():
    with CSV_PATH.open(encoding="utf-8-sig", newline="") as f:
        return list(csv.DictReader(f))


def speak_text(word: str) -> str:
    return SPEAK_AS.get(word, word)


def assign_ids(rows):
    counters = {1: 0, 2: 0, 3: 0}
    items = []
    for row in rows:
        book = BOOKS[row["分册"]]
        counters[book["id"]] += 1
        n = counters[book["id"]]
        wid = f"b{book['id']}-{n:04d}"
        items.append(
            {
                "id": wid,
                "book": book["id"],
                "section": row["Day/主题"],
                "word": row["单词"],
                "ipa": row["音标"],
                "pos": row["词性"],
                "zh": row["释义"],
                "src": f"audio/fan-unknown/{wid}.mp3",
            }
        )
    return items


def write_data_js(items):
    books = []
    for name, meta in BOOKS.items():
        words = [w for w in items if w["book"] == meta["id"]]
        sections = []
        seen = set()
        for w in words:
            if w["section"] not in seen:
                seen.add(w["section"])
                sections.append(w["section"])
        books.append(
            {
                "id": meta["id"],
                "key": meta["key"],
                "title": meta["title"],
                "short": meta["short"],
                "hint": meta["hint"],
                "count": len(words),
                "sections": sections,
            }
        )
    payload = {
        "voices": {"female": FEMALE, "male": MALE, "pattern": "female,female,male"},
        "books": books,
        "words": items,
    }
    DATA_JS.write_text(
        "window.FAN_UNKNOWN_AUDIO = "
        + json.dumps(payload, ensure_ascii=False, separators=(",", ":"))
        + ";\n",
        encoding="utf-8",
    )


def run(cmd):
    subprocess.check_call(cmd, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)


def make_silence(path: Path):
    if path.exists() and path.stat().st_size > 200:
        return
    run(
        [
            "ffmpeg",
            "-y",
            "-f",
            "lavfi",
            "-i",
            f"anullsrc=r={SAMPLE_RATE}:cl=mono",
            "-t",
            str(PAUSE_SEC),
            "-c:a",
            "libmp3lame",
            "-b:a",
            BITRATE,
            str(path),
        ]
    )


async def tts_save(text: str, voice: str, dest: Path, retries: int = 5):
    import edge_tts

    dest.parent.mkdir(parents=True, exist_ok=True)
    last = None
    for i in range(retries):
        try:
            tmp = dest.with_suffix(".part.mp3")
            comm = edge_tts.Communicate(text, voice)
            await comm.save(str(tmp))
            if tmp.stat().st_size < 400:
                raise RuntimeError(f"tiny file {tmp} ({tmp.stat().st_size} bytes)")
            tmp.replace(dest)
            return
        except Exception as e:
            last = e
            await asyncio.sleep(1.2 * (i + 1))
    raise RuntimeError(f"TTS failed for {voice} {text!r}: {last}")


TRIM = (
    "silenceremove=start_periods=1:start_duration=0.02:start_threshold=-40dB:start_silence=0.04,"
    "areverse,"
    "silenceremove=start_periods=1:start_duration=0.02:start_threshold=-40dB:start_silence=0.06,"
    "areverse"
)


def combine(female: Path, male: Path, silence: Path, dest: Path):
    dest.parent.mkdir(parents=True, exist_ok=True)
    tmp = dest.with_suffix(".part.mp3")
    run(
        [
            "ffmpeg",
            "-y",
            "-i",
            str(female),
            "-i",
            str(silence),
            "-i",
            str(female),
            "-i",
            str(silence),
            "-i",
            str(male),
            "-filter_complex",
            f"[0:a]{TRIM}[f1];[2:a]{TRIM}[f2];[4:a]{TRIM}[m1];"
            "[f1][1:a][f2][3:a][m1]concat=n=5:v=0:a=1[a]",
            "-map",
            "[a]",
            "-ar",
            SAMPLE_RATE,
            "-ac",
            "1",
            "-c:a",
            "libmp3lame",
            "-b:a",
            BITRATE,
            str(tmp),
        ]
    )
    tmp.replace(dest)


async def generate_all(items, jobs: int, force: bool):
    WORK.mkdir(parents=True, exist_ok=True)
    silence = WORK / "pause.mp3"
    make_silence(silence)
    sem = asyncio.Semaphore(jobs)
    done = 0
    total = len(items)
    lock = asyncio.Lock()

    async def one(item):
        nonlocal done
        out = OUT_DIR / f"{item['id']}.mp3"
        if not force and out.exists() and out.stat().st_size > 2000:
            async with lock:
                done += 1
            return
        text = speak_text(item["word"])
        f_path = WORK / "f" / f"{item['id']}.mp3"
        m_path = WORK / "m" / f"{item['id']}.mp3"
        async with sem:
            if force or not (f_path.exists() and f_path.stat().st_size > 400):
                await tts_save(text, FEMALE, f_path)
            if force or not (m_path.exists() and m_path.stat().st_size > 400):
                await tts_save(text, MALE, m_path)
            combine(f_path, m_path, silence, out)
        async with lock:
            done += 1
            if done % 25 == 0 or done == total:
                print(f"progress {done}/{total}", flush=True)

    await asyncio.gather(*(one(item) for item in items))


def verify(items):
    missing = []
    empty = []
    short = []
    total_bytes = 0
    durations = []
    for item in items:
        path = OUT_DIR / f"{item['id']}.mp3"
        if not path.exists():
            missing.append(item["id"])
            continue
        size = path.stat().st_size
        total_bytes += size
        if size < 2000:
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
        ).strip()
        dur = float(probe or 0)
        durations.append(dur)
        if dur < 1.2:
            short.append((item["id"], item["word"], dur))
    report = {
        "expected": len(items),
        "missing": missing,
        "empty": empty,
        "short": short,
        "bytes": total_bytes,
        "min_dur": min(durations) if durations else 0,
        "max_dur": max(durations) if durations else 0,
        "avg_dur": (sum(durations) / len(durations)) if durations else 0,
    }
    print(json.dumps(report, ensure_ascii=False, indent=2))
    if missing or empty or short:
        sys.exit(1)


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--jobs", type=int, default=8)
    parser.add_argument("--force", action="store_true")
    parser.add_argument("--data-only", action="store_true")
    parser.add_argument("--verify-only", action="store_true")
    parser.add_argument("--recombine-only", action="store_true")
    args = parser.parse_args()

    rows = load_rows()
    items = assign_ids(rows)
    write_data_js(items)
    print(f"wrote {DATA_JS} ({len(items)} words)", flush=True)
    if args.data_only:
        return
    if args.recombine_only:
        silence = WORK / "pause.mp3"
        make_silence(silence)
        for i, item in enumerate(items, 1):
            f_path = WORK / "f" / f"{item['id']}.mp3"
            m_path = WORK / "m" / f"{item['id']}.mp3"
            if not f_path.exists() or not m_path.exists():
                raise SystemExit(f"missing cached clips for {item['id']}")
            combine(f_path, m_path, silence, OUT_DIR / f"{item['id']}.mp3")
            if i % 50 == 0 or i == len(items):
                print(f"recombine {i}/{len(items)}", flush=True)
    elif not args.verify_only:
        asyncio.run(generate_all(items, jobs=args.jobs, force=args.force))
    verify(items)


if __name__ == "__main__":
    main()
