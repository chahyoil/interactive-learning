"""가이드를 읽어 앱과 목록을 다시 만들어요.

    python update.py          반영하기
    python update.py --check  파일은 그대로 두고 바뀔 것만 보기

원본(직접 고치는 파일): guides/**/*.md, 학습로드맵.md
자동으로 바뀌는 파일:    index.html의 DATA 줄, 사이트목록.csv, 사이트목록.md, README.md의 개수·날짜,
                        apps/dilum.js (apps/index.html이 읽는 Dilum Sanjaya 사이트 목록)

이름이 '.'이나 '_'로 시작하는 가이드는 건너뛰어요.
"""
import csv
import datetime
import io
import json
import os
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent
KO_VALUES = ("지원", "아마 지원", "확인 필요", "미지원")
CSV_HEAD = ["봤음", "이름", "분야", "한 줄 소개", "링크", "한국어", "규모",
            "시작 추천", "제작자", "출처", "가이드 파일"]
DATA_LINE = re.compile(r"^const DATA = (.*);$", re.M)


class Problem(Exception):
    """사용자가 고쳐야 하는 문제."""


def cells(line):
    """마크다운 표 한 줄을 칸으로 나눠요. 칸 안의 \\| 는 글자 |로 봐요."""
    parts = re.split(r"(?<!\\)\|", line.strip())[1:-1]
    return [p.strip().replace("\\|", "|") for p in parts]


def table(lines):
    return [cells(x) for x in lines if x.startswith("|")][2:]  # 제목 줄, 구분 줄 제외


def bullets(lines):
    return [x[2:].strip() for x in lines if x.startswith("- ")]


def parse_guide(path):
    rel = path.relative_to(ROOT).as_posix()
    head, sections = [], {}
    current = head
    for line in path.read_text(encoding="utf-8-sig").splitlines():
        if line.startswith("## "):
            current = sections.setdefault(line[3:].strip(), [])
        else:
            current.append(line.rstrip())

    name = next((x[2:].strip() for x in head if x.startswith("# ")), "")
    desc = next((x[2:].strip() for x in head if x.startswith("> ")), "")
    info = {r[0]: r[1] for r in table(head) if len(r) == 2}
    info = {k: None if v in ("", "—", "-") else v for k, v in info.items()}
    link = info.get("링크") or ""
    m = re.fullmatch(r"\[.*?\]\((.*)\)", link)
    url = m.group(1) if m else link

    what, start = [], None
    for line in sections.get("어떤 곳인가요", []):
        if line.startswith("**시작 추천:**"):
            start = line.removeprefix("**시작 추천:**").strip()
        elif line:
            what.append(line)

    terms = table(sections.get("미리 알아두면 좋은 용어", []))
    related = [re.match(r"\[(.+?)\]\(", x) for x in bullets(sections.get("같이 보면 좋은 사이트", []))]
    ask = [x.strip('"') for x in bullets(sections.get("Claude에게 물어보기", []))]

    missing = [label for label, value in
               [("제목(# 이름)", name), ("한 줄 소개(> …)", desc), ("분야", info.get("분야")),
                ("한국어", info.get("한국어")), ("'어떤 곳인가요'", what)] if not value]
    if missing:
        raise Problem(f"{rel}: 빠진 내용이 있어요 → {', '.join(missing)}")
    if not re.match(r"https?://", url):
        raise Problem(f"{rel}: 링크가 http(s) 주소가 아니에요 → {url or '(비어 있음)'}")
    if info["한국어"] not in KO_VALUES:
        raise Problem(f"{rel}: 한국어 칸은 {' / '.join(KO_VALUES)} 중 하나여야 해요 → {info['한국어']}")
    if any(len(t) != 2 for t in terms):
        raise Problem(f"{rel}: 용어 표는 두 칸이어야 해요 (글자 |는 \\|로 쓰세요)")

    return {
        "slug": path.stem, "name": name, "cat": info["분야"], "desc": desc, "url": url,
        "ko": info["한국어"], "scale": info.get("규모"), "start": start,
        "maker": info.get("제작자"), "source": info.get("출처"), "what": " ".join(what),
        "setup": bullets(sections.get("시작하기", [])),
        "steps": [re.sub(r"^\[[ xX]\]\s*", "", x) for x in bullets(sections.get("진행 체크리스트", []))],
        "terms": terms,
        "tips": bullets(sections.get("막힐 때", [])),
        "related": [m.group(1) for m in related if m],
        # ○○가 든 문장은 질문이 없을 때 쓰는 기본 문구예요. 앱이 알아서 만들어요.
        "ask": [x for x in ask if "○○ 부분이 이해가 안 돼" not in x],
        "guide": rel,
    }


def parse_roadmap(path):
    roads = []
    for block in re.split(r"^## ", path.read_text(encoding="utf-8-sig"), flags=re.M)[1:]:
        lines = block.splitlines()
        find = lambda prefix: next((x[len(prefix):].strip() for x in lines if x.startswith(prefix)), "")
        roads.append({
            "title": re.sub(r"^\d+\.\s*", "", lines[0]).strip(),
            "goal": find("**목표:**"),
            "path": re.findall(r"^\d+\. \[(.+?)\]\(", block, re.M),
            "note": find("> "),
        })
    return roads


def validate(sites, roadmap, cats):
    problems = []
    for key, label in (("slug", "파일 이름"), ("name", "사이트 이름")):
        seen = {}
        for s in sites:
            if s[key] in seen:
                problems.append(f"{label}이 겹쳐요 → {s[key]} ({seen[s[key]]}, {s['guide']})")
            seen[s[key]] = s["guide"]
    names = {s["name"] for s in sites}
    for s in sites:
        if s["cat"] not in cats:
            problems.append(f"{s['guide']}: 앱에 없는 분야예요 → {s['cat']} (가능: {', '.join(cats)})")
        problems += [f"{s['guide']}: '같이 보면 좋은 사이트'에 없는 이름이에요 → {n}"
                     for n in s["related"] if n not in names]
    for r in roadmap:
        problems += [f"학습로드맵.md '{r['title']}': 가이드가 없는 이름이에요 → {n}"
                     for n in r["path"] if n not in names]
    if problems:
        raise Problem("\n".join(problems))


def read_seen(path, sites):
    """CSV의 '봤음' 칸은 직접 적는 값이라 그대로 옮겨요."""
    if not path.exists():
        return {}
    raw = path.read_bytes()
    try:
        text = raw.decode("utf-8-sig")
    except UnicodeDecodeError:
        text = raw.decode("cp949")  # 엑셀에서 일반 CSV로 저장한 경우
    rows = list(csv.DictReader(io.StringIO(text, newline="")))
    guides = {s["guide"] for s in sites}
    names = {s["name"] for s in sites}
    lost = [r.get("이름") or "(이름 없음)" for r in rows
            if (r.get("가이드 파일") or "").replace("\\", "/") not in guides and r.get("이름") not in names]
    if lost:
        raise Problem("사이트목록.csv에는 있는데 가이드가 없어요 → " + ", ".join(lost) +
                      "\n  추가하려면 guides/에 가이드를 만들고, 지운 사이트라면 CSV에서 그 줄을 지워 주세요.")
    return {r["이름"]: r.get("봤음") or "" for r in rows}


def make_csv(sites, seen):
    out = io.StringIO(newline="")
    w = csv.writer(out)
    w.writerow(CSV_HEAD)
    for s in sites:
        w.writerow([seen.get(s["name"], ""), s["name"], s["cat"], s["desc"], s["url"], s["ko"],
                    s["scale"], s["start"], s["maker"], s["source"], s["guide"].replace("/", "\\")])
    return "\ufeff" + out.getvalue()


def make_list(sites, cats, today):
    cell = lambda v: (v or "—").replace("|", "\\|")
    out = ["# 사이트 목록", "", f"총 {len(sites)}개 · {today} 기준", ""]
    for cat in cats:
        group = [s for s in sites if s["cat"] == cat]
        out += [f"## {cat} ({len(group)})", "",
                "| 이름 | 한 줄 소개 | 한국어 | 규모 | 가이드 |", "| --- | --- | --- | --- | --- |"]
        out += [f"| [{cell(s['name'])}]({s['url']}) | {cell(s['desc'])} | {s['ko']} | {cell(s['scale'])} "
                f"| [열기]({s['guide']}) |" for s in group]
        out.append("")
    return "\n".join(out)


def make_dilum(sites):
    dump = lambda v: json.dumps(v, ensure_ascii=False)
    keys = ("slug", "name", "url", "desc", "cat", "scale")
    rows = [dump({k: s[k] for k in keys}) for s in sites if "Dilum Sanjaya" in (s["maker"] or "")]
    return ("// update.py가 guides/를 읽어 만들어요. 직접 고치지 마세요.\n"
            "const DILUM=[\n  " + ",\n  ".join(rows) + "\n];\n"
            "const SITE_NAMES=" + dump({s["slug"]: s["name"] for s in sites}) + ";\n")


def make_readme(text, sites, cats, today):
    n = len(sites)
    counts = " · ".join(f"{c} {sum(s['cat'] == c for s in sites)}" for c in cats)
    for pattern, new in [(r"학습 사이트 \d+개", f"학습 사이트 {n}개"),
                         (r"\(\d{4}-\d\d-\d\d 기준\)", f"({today} 기준)"),
                         (rf"^{re.escape(cats[0])} \d+ · .*$", counts),
                         (r"사이트별 가이드 \d+개", f"사이트별 가이드 {n}개")]:
        text = re.sub(pattern, lambda _: new, text, count=1, flags=re.M)
    return text


def read(path):
    with open(path, encoding="utf-8", newline="") as f:  # 줄바꿈을 바꾸지 않고 읽기
        return f.read()


def write_all(files):
    """모두 임시 파일로 쓴 다음 한꺼번에 바꿔요. 중간에 실패해도 원본이 깨지지 않아요."""
    temps = []
    try:
        for path, text in files.items():
            tmp = path.with_name(path.name + ".new")
            temps.append(tmp)
            with open(tmp, "w", encoding="utf-8", newline="") as f:
                f.write(text)
        for path in files:  # 엑셀 등에서 열려 있으면 여기서 미리 걸려요
            if path.exists():
                open(path, "r+b").close()
        for path, tmp in zip(files, temps):
            os.replace(tmp, path)
    except PermissionError as e:
        raise Problem(f"파일을 쓸 수 없어요. 엑셀 같은 프로그램에서 열려 있으면 닫고 다시 실행하세요 → {e.filename}")
    finally:
        for tmp in temps:
            tmp.unlink(missing_ok=True)


def main():
    check = "--check" in sys.argv[1:]
    index, csv_path, list_path, readme = (
        ROOT / n for n in ("index.html", "사이트목록.csv", "사이트목록.md", "README.md"))

    html = read(index)
    found = DATA_LINE.search(html)
    if not found:
        raise Problem("index.html에서 'const DATA = …;' 줄을 찾지 못했어요.")
    old = json.loads(found.group(1))
    cats = old["cats"]

    sites, problems = [], []
    for path in sorted((ROOT / "guides").rglob("*.md")):
        if path.name[0] in "._":
            continue
        try:
            sites.append(parse_guide(path))
        except Problem as e:
            problems.append(str(e))
    if problems:
        raise Problem("\n".join(problems))
    roadmap = parse_roadmap(ROOT / "학습로드맵.md")
    validate(sites, roadmap, cats)
    seen = read_seen(csv_path, sites)

    # 원래 순서는 지키고, 새 사이트는 그 분야의 맨 뒤에 놓아요.
    order = {s["slug"]: i for i, s in enumerate(old["sites"])}
    sites.sort(key=lambda s: (cats.index(s["cat"]), order.get(s["slug"], len(order))))

    def build(today):
        data = {"cats": cats, "sites": sites, "roadmap": roadmap, "today": today}
        text = json.dumps(data, ensure_ascii=False).replace("</", "<\\/")
        return {index: html[:found.start(1)] + text + html[found.end(1):],
                csv_path: make_csv(sites, seen),
                list_path: make_list(sites, cats, today),
                readme: make_readme(read(readme), sites, cats, today),
                ROOT / "apps" / "dilum.js": make_dilum(sites)}

    changed = lambda files: {p: t for p, t in files.items() if not p.exists() or read(p) != t}
    files = changed(build(old["today"]))
    if not files:
        print(f"바뀐 내용이 없어요. (사이트 {len(sites)}개)")
        return
    files = changed(build(datetime.date.today().isoformat()))

    before = {s["slug"]: s for s in old["sites"]}
    after = {s["slug"]: s for s in sites}
    for label, slugs in [("추가", [k for k in after if k not in before]),
                         ("수정", [k for k in after if k in before and after[k] != before[k]])]:
        for slug in slugs:
            print(f"{label}: {after[slug]['name']}")
    for slug in before.keys() - after.keys():
        print(f"삭제: {before[slug]['name']}")
    if roadmap != old["roadmap"]:
        print("수정: 학습 로드맵")
    if not check:
        write_all(files)
    print(f"{'바뀔 파일' if check else '반영한 파일'}: {', '.join(p.name for p in files)} (사이트 {len(sites)}개)")


if __name__ == "__main__":
    sys.stdout.reconfigure(encoding="utf-8")
    sys.stderr.reconfigure(encoding="utf-8")
    try:
        main()
    except Problem as e:
        sys.exit(f"아무 파일도 바꾸지 않았어요.\n{e}")
