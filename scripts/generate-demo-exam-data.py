#!/usr/bin/env python3
"""Generate demo-exam data files from mihora's MEGA MCQ dataset zip.

Usage: python3 scripts/generate-demo-exam-data.py <path-to-zip>

Output (all inside the repo):
  public/demo-exam-data/index.json   [code, title, midCount, finalCount,
                                      midCutUnit|null, midUniqueCount,
                                      finalUniqueCount] rows
  public/demo-exam-data/<CODE>.txt   base64(gzip(minified JSON)) per subject
  src/components/demo-exam/stats.ts  generated totals for shell stats

Why base64 text instead of .gz binaries: the GitHub snapshot-push path is
UTF-8 only, so binary files cannot be pushed. The browser fetches the .txt
only when that subject is chosen, base64-decodes it, and inflates it with
DecompressionStream('gzip'). Question/option words are kept verbatim.

Mid/Final split: the dataset is lecture/unit-wise with no term split.
Where mihora's Fall 2026 Midterm Syllabus Guide gives an exact lecture
cutoff AND the dataset units are lecture-scale (max unit >= 30), units
<= cutoff form the Mid Term pool. Everywhere else the first half of a
subject's distinct units = Mid Term pool, remaining units = Final Term
pool. The applied cutoff (or null) is stored in index.json; counts are
computed with the same rule the client applies to the payload.

Malformed items (empty question, missing/blank options, answer letter out
of range) are excluded and reported; answers are never guessed.

Unique counts: the dataset repeats some question texts within a subject.
midUniqueCount/finalUniqueCount count distinct question texts in each
term pool — the honest "sab ke sab" number a Full Practice session
contains (a session never repeats the same question text twice).
"""
import base64
import gzip
import io
import json
import os
import sys
import zipfile

# Fall 2026 Midterm Syllabus Guide (image from mihora, 13 Dec 2026):
# exact midterm lecture cutoffs. Applied only where dataset units are
# lecture-scale (see module docstring); EDU401 is excluded because the
# guide counts modules (1-06) while the dataset units are lectures.
MIDTERM_LECTURE_CUTOFFS = {
    "ENG001": 15, "ENG101": 20, "MCM401": 18, "MCM610": 18,
    "MGT503": 18, "MTH202": 19, "ECO606": 16, "SOC101": 18,
    "ECO607": 18, "ENG201": 18, "ENG301": 18, "ENG501": 18,
    "ENG502": 18, "ENG503": 18, "ENG504": 20, "ENG505": 18,
    "ENG506": 20, "ENG507": 18, "ENG508": 18, "ENG509": 20,
    "ENG510": 18, "ENG511": 20, "ENG512": 20, "ENG513": 20,
    "ENG514": 17, "ENG515": 21, "ENG516": 18, "ENG517": 17,
    "ENG518": 17, "ENG519": 19, "ENG520": 20, "ENG521": 18,
    "MTH101": 22, "CS201": 18, "EDU101": 22, "MCM301": 18,
    "MGT111": 18,
}

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT_DIR = os.path.join(ROOT, "public", "demo-exam-data")
STATS_PATH = os.path.join(ROOT, "src", "components", "demo-exam", "stats.ts")


def usable(q):
    opts = q.get("options")
    ans = q.get("answer")
    ques = q.get("question")
    if not ques or not str(ques).strip():
        return False
    if not isinstance(opts, list) or len(opts) < 2:
        return False
    if any(o is None or str(o).strip() == "" for o in opts):
        return False
    if not (isinstance(ans, str) and len(ans) == 1 and ans in "ABCD"):
        return False
    if ord(ans) - 65 >= len(opts):
        return False
    return True


def main():
    if len(sys.argv) != 2:
        sys.exit(__doc__)
    z = zipfile.ZipFile(sys.argv[1])
    names = sorted(n for n in z.namelist() if n.endswith("-MCQs.json"))
    os.makedirs(OUT_DIR, exist_ok=True)

    index = []
    total_source = 0
    total_usable = 0
    excluded = []
    total_bytes = 0

    for name in names:
        d = json.loads(z.read(name))
        code = d["subject"]
        title = d["title"]
        rows = []
        units = {}
        for i, q in enumerate(d["mcqs"]):
            total_source += 1
            if not usable(q):
                excluded.append((code, i + 1))
                continue
            unit = q.get("unit")
            if unit is not None and q.get("unit_title"):
                units[str(unit)] = q["unit_title"]
            rows.append([q["question"], q["options"], ord(q["answer"]) - 65, unit])
        total_usable += len(rows)

        distinct = sorted({r[3] for r in rows if isinstance(r[3], int)})
        exact = MIDTERM_LECTURE_CUTOFFS.get(code)
        if exact is not None and distinct and distinct[-1] >= 30 and exact < distinct[-1]:
            mid_cut = exact

            def in_mid(r):
                return not isinstance(r[3], int) or r[3] <= mid_cut
        else:
            mid_cut = None
            cut = distinct[len(distinct) // 2] if len(distinct) > 1 else None

            def in_mid(r):
                return cut is None or not isinstance(r[3], int) or r[3] < cut

        mid_rows = [r for r in rows if in_mid(r)]
        final_rows = [r for r in rows if not in_mid(r)]
        mid = len(mid_rows)
        final = len(final_rows)
        mid_unique = len({r[0] for r in mid_rows})
        final_unique = len({r[0] for r in final_rows})
        index.append([code, title, mid, final, mid_cut, mid_unique, final_unique])

        payload = json.dumps(
            {"u": units, "q": rows}, ensure_ascii=False, separators=(",", ":")
        ).encode("utf-8")
        buf = io.BytesIO()
        with gzip.GzipFile(fileobj=buf, mode="wb", compresslevel=9, mtime=0) as gz:
            gz.write(payload)
        encoded = base64.b64encode(buf.getvalue())
        out_path = os.path.join(OUT_DIR, f"{code}.txt")
        with open(out_path, "wb") as f:
            f.write(encoded)
            f.write(b"\n")
        total_bytes += len(encoded) + 1

    index.sort(key=lambda r: r[0])
    with open(os.path.join(OUT_DIR, "index.json"), "w", encoding="utf-8") as f:
        json.dump(index, f, ensure_ascii=False, separators=(",", ":"))
        f.write("\n")

    with open(STATS_PATH, "w", encoding="utf-8") as f:
        f.write(
            "/**\n"
            " * Demo exam totals — GENERATED by scripts/generate-demo-exam-data.py\n"
            " * from mihora's MEGA MCQ dataset. Do not edit by hand; re-run the\n"
            " * generator when the dataset changes.\n"
            " */\n"
            f"export const DEMO_EXAM_SUBJECT_COUNT = {len(index)};\n"
            f"export const DEMO_EXAM_QUESTION_COUNT_TOTAL = {total_usable};\n"
        )

    print(f"subjects={len(index)} source={total_source} usable={total_usable} "
          f"excluded={len(excluded)} {excluded}")
    print(f"subject files total bytes={total_bytes} ({total_bytes/1e6:.2f} MB)")


if __name__ == "__main__":
    main()
