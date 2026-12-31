"""The Courses page. The courses belong to Steel Motion LLC and are sold on its site; this page only shows them.

Every fact is in tools/courses.json, read from the live catalog. Before a publish: python3 tools/course_pages.py
It compares lessons, prices, exam length and question counts with the live pages and says what changed.
"""
import html
import json
import pathlib
import re
import sys
import urllib.request

ROOT = pathlib.Path(__file__).resolve().parent.parent
DATA = json.loads((ROOT / "tools/courses.json").read_text())
COURSES = DATA["courses"]
e = html.escape


def out(href, words, cls="btn"):
    return f'<a class="{cls}" href="{href}" target="_blank" rel="noopener" aria-label="{e(words)}, on the Steel Motion site (new tab)">{e(words)}</a>'


def full(c):
    return c["name"] if c["code"] == "ISC2" else f'{c["name"]} {c["code"]}'


def ask():
    """The opening object: one question from each course, and Anouar answers back."""
    tabs = "".join(f'<button type="button" aria-pressed="{"false" if n else "true"}" style="--c:{c["ink"]}">{e(c["short"])}</button>' for n, c in enumerate(COURSES))
    def one(n, c):
        answers = "".join(f'<button type="button"{" data-right" if i == c["right"] else ""}>{e(a)}</button>' for i, a in enumerate(c["a"]))
        return f"""<div class="one{"" if n else " on"}" style="--c:{c["ink"]}"><div class="art"><img src="/courses/art/q-{c["id"]}.webp" width="1170" height="532" alt="{e(c["alt"])}"{"" if n == 0 else " loading=\"lazy\""}></div>
<div class="talk" role="group" aria-label="A question from {e(full(c))}"><p class="q">{e(c["q"])}</p><div class="answers">{answers}</div><p class="reply" role="status" data-right="{e(c["why"])}" data-wrong="Not that one. {e(c["why"])}">That's one of my drawings. Pick an answer and I'll tell you why.</p></div></div>"""
    return f"""<div class="desk"><div class="picks needs-js" role="group" aria-label="Pick a course to get a question from">{tabs}</div>{"".join(one(n, c) for n, c in enumerate(COURSES))}</div>"""


def hero():
    return f"""<section class="hero"><div class="v two"><div class="words"><h1>Pull up a chair.</h1>
<div class="me"><img src="/courses/art/anouar.webp" width="240" height="240" alt="Anouar Bencheqroun"><p>I'm Anouar. I did IT in the Army for 20 years, then moved into cloud security. Now I teach it.</p></div>
<p>I made five courses, and I wrote them the way I'd explain it to you across a table. Something goes wrong, I draw it, and we work out why. Try one.</p>
<p class="go"><a class="btn main" href="#five">See the five courses</a>{out(DATA["preview"], "Read a free lesson", "btn")}</p></div>{ask()}</div></section>"""


def five():
    def card(c):
        return f"""<li><a class="card" id="{c["id"]}" style="--c:{c["ink"]}" href="{DATA["catalog"]}/{c["id"]}" target="_blank" rel="noopener" aria-label="{e(full(c))}, ${c["price"]}, on the Steel Motion site (new tab)"><span class="pic"><img src="/courses/art/{c["id"]}.webp" width="1200" height="500" alt="" loading="lazy"></span>
<h3>{e(c["short"])} <small>{e(c["tag"])}</small></h3><p>{e(c["pitch"])}</p>
<dl><div><dt>Inside</dt><dd>{c["lessons"]} lessons, {c["bank"]}+ practice questions</dd></div><div><dt>Practice exam</dt><dd>{c["exam"]} questions in {c["minutes"]} minutes</dd></div></dl><span class="buy"><b>${c["price"]}</b><span>See the course</span></span></a></li>"""
    return f"""<section class="band" id="five"><div class="v"><h2>Here are all five</h2><p>New to this? Start with Security+ 801. Already working in it? Pick the exam you need next.</p><ul class="cards">{"".join(card(c) for c in COURSES)}</ul></div></section>"""


INSIDE = [("read", "It starts with a bad morning", "It's Monday, 06:50, and somebody who left on Friday is still signed in. You figure it out with me first, and the rule comes after.", "A lesson page that opens with a story about a contractor account still connected on a Monday morning", 1170, 1170),
          ("draw", "Then I draw it", "4,154 drawings across the five courses. If I can't draw it, I haven't explained it yet.", "A drawing in the lesson: the same night as a timeline, from Friday to 06:58", 1170, 824),
          ("answer", "Then I ask you", "Every lesson ends with questions, and every answer comes with the reason. More than 12,500 of them.", "Practice questions at the end of a lesson", 1170, 1170),
          ("exam", "Then you sit the exam", "Full length, on the clock, like the real one. After that it takes you back to what you missed.", "The practice exam artwork: a person at a desk with an answer sheet and a large stopwatch", 1200, 500)]


def inside():
    rows = "".join(f'<button type="button" aria-pressed="{"false" if n else "true"}"><b>{e(t)}</b><span>{e(p)}</span></button>' for n, (_i, t, p, _a, _w, _h) in enumerate(INSIDE))
    shots = "".join(f'<img class="{i}{"" if n else " on"}" src="/courses/art/{i}.webp" width="{w}" height="{h}" alt="{e(a)}" loading="lazy">' for n, (i, _t, _p, a, w, h) in enumerate(INSIDE))
    return f"""<section class="band dark" id="inside"><div class="v"><h2>What a lesson with me is like</h2><p>These are pictures of the real thing, from a lesson you can read for free.</p><div class="look"><div class="rows">{rows}</div><div class="window"><div class="top" aria-hidden="true"><i></i><i></i><i></i></div><div class="shots">{shots}</div></div></div></div></section>"""


def why():
    m = DATA["made"]
    low, high = min(c["price"] for c in COURSES), max(c["price"] for c in COURSES)
    return f"""<section class="band" id="why"><div class="v two even"><div><h2>Why learn it from me</h2>
<p>I did this for a living before I taught it. Networks on four continents, then the cloud, then a CISSP of my own. So when something breaks in one of my lessons, it breaks the way it does at work.</p>
<p>I built all of it: {m["lessons"]} lessons, the drawings, the exams, the site they run on. I use AI to help. I decide what goes in and how it's explained.</p>
<p>Exams and tools change, so I keep track of {m["facts"]:,} facts that could go out of date, each with its source. When one changes, I fix your copy too.</p></div>
<div><h2>The deal</h2><dl class="deal"><div><dt>Free first</dt><dd>The first four lessons of every course are open. See if you like how I explain things.</dd></div><div><dt>${low} to ${high}</dt><dd>You pay once per course and keep it, updates included. No subscription.</dd></div><div><dt>14 days</dt><dd>Changed your mind? You get your money back.</dd></div><div><dt>A certificate</dt><dd>Finish the lessons, get 75% on the practice exam, and it's yours. Anybody can check it's real.</dd></div></dl>
<p class="go">{out(DATA["catalog"], "Go to the courses", "btn main")}</p></div></div>
<p class="v small">The courses belong to my company, Steel Motion, and that's where you buy them. They're independent: CompTIA, ISC2 and AWS didn't make or endorse them. The official exam is booked and paid for separately, and nobody can promise you'll pass it.</p></section>"""


def body():
    return f"""<main>
{hero()}
{five()}
{inside()}
{why()}
</main>"""


def pages(head, bar, foot):
    title, desc, path = "Courses", "I'm Anouar, and I teach security and cloud. Five courses with a full practice exam each: Security+ 801 and 701, CySA+, CISSP and AWS Solutions Architect.", "/courses/"
    return {"courses/index.html": head(title, desc, path, '<link rel="stylesheet" href="/courses/courses.css">\n') + "\n<body>\n" + bar(path) + "\n" + body() + '\n<script src="/courses/courses.js"></script>\n' + foot.replace("Personal tools, not a commercial service.", "The courses are sold by Steel Motion LLC.")}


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
