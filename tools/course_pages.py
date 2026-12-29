"""The Courses page. The courses belong to Steel Motion LLC and are sold on its site; this page only shows them.

Every fact is in tools/courses.json, read from the live catalog. Before a publish: python3 tools/course_pages.py
It compares lessons, prices, exam length and question counts with the live pages and says what changed.
"""
import html
import json
import math
import pathlib
import re
import sys
import urllib.request

ROOT = pathlib.Path(__file__).resolve().parent.parent
DATA = json.loads((ROOT / "tools/courses.json").read_text())
COURSES = DATA["courses"]
e = html.escape


def wheel():
    at = lambda r, n: f"{230 + r * math.cos(math.radians(n * 45 - 90)):.0f} {140 + r * math.sin(math.radians(n * 45 - 90)):.0f}"
    return ["M230 30a110 110 0 1 1-1 0", "M230 98a42 42 0 1 1-1 0", *[f"M{at(42, n)}L{at(110, n)}" for n in range(8)], "M218 134a12 12 0 1 1 24 0c0 6-4 9-6 11l3 15h-18l3-15c-2-2-6-5-6-11z"]


# Chalk drawings: strokes in the order a hand would make them, then the words beside them.
ART = {
    "lock": (["M160 130h140v110H160z", "M184 130V92a46 46 0 0 1 92 0v38", "M230 172a13 13 0 1 1-1 0", "M230 198v22", "M350 74a20 20 0 1 1-1 0", "M362 108l38 62m-14-22 14-8m-4 24 14-8"], [(36, 78, "who gets in?"), (334, 232, "and with what?")]),
    "gate": (["M70 240V110h24v20h24v-20h24v20h24v-20h24v130", "M270 240V110h24v20h24v-20h24v20h24v-20h24v130", "M190 240h80M190 150h80", "M205 240v-52a25 25 0 0 1 50 0v52", "M205 206h50m-34-40v74m18-74v74", "M230 110V62m0 0h44l-12 12 12 12h-44", "M20 262q20-12 40 0t40 0 40 0 40 0 40 0 40 0 40 0 40 0 40 0 40 0"], [(296, 66, "walls, then a door"), (300, 92, "then someone at it")]),
    "scope": (["M70 40h320v180H70z", "M200 220l-14 32h88l-14-32", "M90 150h60l8-10 10 18 10-8h44l10-84 14 118 12-34h34l8-10 10 18 10-8h34", "M246 58a46 62 0 1 1-1 0", "M318 78l-22 14m1-13-1 13 13 2"], [(300, 70, "that one."), (86, 208, "02:14  02:15  02:16")]),
    "cloud": (["M120 210c-46 0-58-58-14-68-4-52 62-72 88-34 28-34 92-18 88 30 50-4 56 72 6 72z", "M130 154h64v40h-64z", "M222 154h64v40h-64z", "M194 174h28m-8-6 8 6-8 6", "M352 62a14 14 0 1 1-1 0", "M351 92v34m-18-20h36m-18 20-14 24m14-24 14 24", "M330 128c-14 16-20 22-36 30m2-13-2 13 13 0", "M208 210v26m-60 0h120m-120 0v18m60-18v18m60-18v18", "M136 246h24v18h-24zm60 0h24v18h-24zm60 0h24v18h-24z"], [(140, 181, "web"), (230, 181, "data"), (320, 48, "everyone"), (296, 262, "a spare of each")]),
    "wheel": (wheel(), [(352, 70, "eight subjects,"), (352, 94, "one person"), (352, 118, "deciding")]),
}


def drawing(kind):
    strokes, words = ART[kind]
    return ('<svg class="draw" viewBox="0 0 470 280" aria-hidden="true"><g filter="url(#chalk)">' + "".join(f'<path pathLength="1" style="--k:{n}" d="{d}"/>' for n, d in enumerate(strokes))
            + "".join(f'<text x="{x}" y="{y}" style="--k:{len(strokes) + n}">{e(t)}</text>' for n, (x, y, t) in enumerate(words)) + "</g></svg>")


def out(href, words, cls="btn"):
    return f'<a class="{cls}" href="{href}" target="_blank" rel="noopener" aria-label="{e(words)}, on the Steel Motion site (new tab)">{e(words)}</a>'


def full(c):
    return c["name"] if c["code"] == "ISC2" else f'{c["name"]} {c["code"]}'


def body():
    low, high = min(c["price"] for c in COURSES), max(c["price"] for c in COURSES)
    books = "".join(f'<button type="button" role="tab" id="t{n}" aria-controls="p{n}" aria-selected="{"true" if not n else "false"}"{"" if not n else " tabindex=\"-1\""} style="--c:{c["color"]};--n:{n}" aria-label="{e(full(c))}">'
                    f'<i></i><b>{e(c["name"].replace("AWS Solutions Architect", "AWS").replace("Security+", "Sec+"))}</b><small>{e(c["code"])}</small></button>' for n, c in enumerate(COURSES))
    panels = "".join(f'<div class="panel{"" if n else " on"}" role="tabpanel" id="p{n}" aria-labelledby="t{n}" style="--c:{c["color"]}"><div class="say"><h2>{e(c["name"])}</h2><p class="ver">{e(c["by"] + " " + c["code"] if c["by"] != c["code"] else c["by"])}</p><p>{e(c["for"])}</p>'
                     f'<ul><li><b>{c["lessons"]}</b> lessons</li><li><b>{c["exam"]}</b> questions per timed practice exam, from a bank of more than {c["bank"]}</li><li><b>${c["price"]}</b> once, and that\'s it</li></ul>{out(DATA["catalog"] + "/" + c["id"], "See this course")}</div>{drawing(c["art"])}</div>' for n, c in enumerate(COURSES))
    asks = "".join(f'<fieldset class="ask{"" if n else " on"}" data-right="{c["right"]}" data-why="{e(c["why"])}" style="--c:{c["color"]}"><legend><small>{e(full(c))}</small>{e(c["q"])}</legend>'
                   + "".join(f'<button type="button"><span>{"ABC"[i]}</span>{e(a)}<svg viewBox="0 0 300 60" preserveAspectRatio="none" aria-hidden="true"><path pathLength="1" d="M20 34C8 12 90 5 160 6c80 1 134 10 130 27-4 18-80 23-150 22C70 54 10 48 14 26"/></svg></button>' for i, a in enumerate(c["a"]))
                   + "</fieldset>" for n, c in enumerate(COURSES))
    return f"""<main>
<section class="band t room"><i class="lamp" aria-hidden="true"></i><div class="v">
<div class="intro"><h1>Courses made for reading.</h1><div><p class="lead">Security and cloud certifications, for people who would rather read a page than sit through a video. My company, Steel Motion, makes them. You pay once and keep the course.</p>
<p class="act">{out(DATA["catalog"], "See all " + ["", "one", "two", "three", "four", "five", "six", "seven"][len(COURSES)], "btn main")}{out(DATA["preview"], "Read a free lesson")}</p></div></div>
<div class="chalkboard" id="board"><svg class="defs" width="0" height="0" aria-hidden="true"><filter id="chalk" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" seed="4" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="3.2" result="d"/><feColorMatrix in="n" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -2.6 2.1" result="m"/><feComposite in="d" in2="m" operator="in"/></filter></svg>
<div class="slate">{panels}<i class="eraser" aria-hidden="true"></i></div>
<p class="hint needs-js">Pick a book off the ledge.</p><div class="ledge" role="tablist" aria-label="The courses">{books}<i class="stick" aria-hidden="true"></i><i class="stick two" aria-hidden="true"></i></div></div>
</div></section>
<section class="band t desk" id="try"><div class="v two"><div><h2>Go on, try one</h2><p>Five warm-ups, one from the world of each course. They were made for this page, so don't go looking for them on the exam.</p><p>In the real practice exams, every answer comes with a reason. That's the part that teaches you.</p></div>
<div class="paper">{asks}<p class="score" role="status"></p><div class="next needs-js"><span class="pips" aria-hidden="true">{"<i></i>" * len(COURSES)}</span><button type="button" class="btn" id="next" disabled>Next question</button></div><i class="pencil" aria-hidden="true"></i></div></div></section>
<section class="band t"><div class="v"><h2>The deal, in plain words</h2><ul class="deal">
<li><b>${low} to ${high}</b><p>For one course, paid once. No subscription, and nothing renews behind your back.</p></li>
<li><b>Yours to keep</b><p>Your access doesn't run out, and updates to the course you bought are included.</p></li>
<li><b>14 days</b><p>Changed your mind? Write within 14 days and you get your money back.</p></li>
<li><b>No magic</b><p>Nobody can promise you'll pass. The practice exams show you where you're weak while there's still time.</p></li></ul></div></section>
<section class="band t warm"><div class="v two who3"><div><h2>Who's behind them</h2><p>I did IT for the Army for 20 years, on four continents. After that came cloud security, a CISSP of my own, and a company.</p><p>I also teach at a university. That's a separate job: these courses belong to Steel Motion, my own company, and that's where you buy them.</p>
<p class="act">{out(DATA["catalog"], "Go to the courses", "btn main")}</p></div>
<p class="small">Independent study courses. CompTIA, ISC2 and AWS are the names of their owners, who had no part in making them and don't endorse them. The exam itself is booked and paid for separately.</p></div></section>
</main>"""


def pages(head, bar, foot):
    title, desc, path = "Courses", "Security and cloud certification courses made for reading: Security+, CySA+, CISSP and AWS Solutions Architect. One payment, each with a full practice exam.", "/courses/"
    return {"courses/index.html": head(title, desc, path, '<link rel="stylesheet" href="/courses/courses.css">\n') + "\n<body>\n" + bar(path) + "\n" + body() + '\n<script src="/courses/courses.js"></script>\n' + foot}


def check():
    """Compare tools/courses.json with the live pages. Returns what is different."""
    get = lambda u: re.sub(r"\s+", " ", html.unescape(re.sub(r"<[^>]+>", " ", re.sub(r"<(script|style)[\s\S]*?</\1>", " ", urllib.request.urlopen(urllib.request.Request(u, headers={"User-Agent": "Mozilla/5.0"}), timeout=20).read().decode()))))
    text, bad = get(DATA["catalog"]), []
    cards = re.findall(r"Practice exam ([\d,]+) lessons (?:up to \d+ C[EP][UE]s )?\$(\d+) one payment", text)
    if len(cards) != len(COURSES):
        bad.append(f"the catalog shows {len(cards)} courses, this page {len(COURSES)}")
    for c in COURSES:
        if (str(c["lessons"]), str(c["price"])) not in cards:
            bad.append(f'{c["id"]}: {c["lessons"]} lessons at ${c["price"]} is not in the catalog')
        mark = "CISSP practice exam" if c["id"] == "cissp" else f'({c["code"]}) practice exam'
        part = text[text.find(mark):][:260]
        if f'{c["exam"]} -question' not in part or f'{c["bank"]}+' not in part:
            bad.append(f'{c["id"]}: exam of {c["exam"]} or bank of {c["bank"]} is not what the catalog says')
        urllib.request.urlopen(urllib.request.Request(DATA["catalog"] + "/" + c["id"], headers={"User-Agent": "Mozilla/5.0"}), timeout=20)
    return bad


if __name__ == "__main__":
    wrong = check()
    print("\n".join(wrong) or f"all {len(COURSES)} courses match the live catalog")
    sys.exit(bool(wrong))
