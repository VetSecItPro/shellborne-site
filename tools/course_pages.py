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

import course_lesson as lesson

ROOT = pathlib.Path(__file__).resolve().parent.parent
DATA = json.loads((ROOT / "tools/courses.json").read_text())
COURSES = DATA["courses"]
e = html.escape


def out(href, words, cls="btn"):
    return f'<a class="{cls}" href="{href}" target="_blank" rel="noopener" aria-label="{e(words)}, on the Steel Motion site (new tab)">{e(words)}</a>'


def full(c):
    return c["name"] if c["code"] == "ISC2" else f'{c["name"]} {c["code"]}'


def book(c, small=False):
    """The same book as on the Books page: page block, first page, hinged cover."""
    size, w, h = ("-small", 340, 510) if small else ("", 680, 1020)
    return (f'<span class="book" style="--edge:{c["wall"]}"><span class="pages"></span><span class="inside"><q>{e(c["for"])}</q></span>'
            f'<span class="cover"><img src="/courses/covers/{c["id"]}{size}.webp" width="{w}" height="{h}" alt=""{"" if small else " loading=\"lazy\""}></span></span>')


def study():
    """Five volumes on the table. Each is a link to its own course below."""
    shelf = "".join(f'<li style="--n:{n}"><a href="#{c["id"]}" aria-label="{e(full(c))}, ${c["price"]}">{book(c, True)}</a></li>' for n, c in enumerate(COURSES))
    return f"""<section class="study"><div class="v"><div class="words"><h1>Courses made for reading.</h1>
<p class="lead">Security and cloud certifications, for people who would rather read a page than sit through a video. My company, Steel Motion, makes them. You pay once and keep the course.</p>
<p class="act">{out(DATA["preview"], "Read a free lesson", "btn main")}{out(DATA["catalog"], "See all five")}</p></div>
<ul class="five" aria-label="The courses">{shelf}</ul></div></section>"""


def volumes():
    tabs = "".join(f'<button type="button" role="tab" id="t{n}" aria-controls="{c["id"]}" aria-selected="{"false" if n else "true"}"{" tabindex=\"-1\"" if n else ""} aria-label="{e(full(c))}"><img src="/courses/covers/{c["id"]}-small.webp" width="340" height="510" alt=""></button>' for n, c in enumerate(COURSES))
    def one(n, c):
        top = max(w for _, w in c["exam_parts"])
        parts = "".join(f'<li style="--w:{w / top:.3f};--n:{i}"><span>{e(name)}</span><b>{w}%</b></li>' for i, (name, w) in enumerate(c["exam_parts"]))
        labs = "<li><b>36</b>labs</li>" if c["id"] == "aws-saa" else ""
        return f"""<article class="vol{"" if n else " on"}" role="tabpanel" id="{c["id"]}" aria-labelledby="t{n}" style="--wall:{c["wall"]};--ink:{c["ink"]}">
<div class="stand">{book(c)}<i class="ground"></i></div>
<div class="say"><h3{" class=\"long\"" if len(c["name"]) > 12 else ""}>{e(c["name"])}</h3><p class="ver">{e(c["by"] + " " + c["code"] if c["by"] != c["code"] else c["by"])}</p><p class="why">{e(c["for"])}</p>
<ul class="facts"><li><b>{c["lessons"]}</b>lessons</li>{labs}<li><b>{c["bank"]}+</b>practice questions</li><li><b>{c["exam"]}</b>in a full practice exam, {c["minutes"]} minutes on the clock</li></ul>
<p class="act">{out(DATA["catalog"] + "/" + c["id"], f"Get it for ${c['price']}", "btn paper")}<span>Once. No subscription.</span></p></div>
<div class="parts"><h4>What the exam cares about</h4><ol>{parts}</ol></div></article>"""
    return f"""<section class="band t" id="volumes"><div class="v"><div class="top2"><h2>Pick one up.</h2><div class="picks needs-js" role="tablist" aria-label="Choose a course">{tabs}</div></div>
<div class="vols">{"".join(one(n, c) for n, c in enumerate(COURSES))}</div></div></section>"""


MODES = [("Quick check", "25 questions, on the clock, mixed the way the exam mixes them."), ("Study", "No clock. The answer and the reason come right after each question."), ("The real thing", "Full length, full time. Then your score, part by part."), ("Missed questions", "Only the ones you got wrong. Get it right and it leaves the pile."), ("Weakest area", "It knows where you're shaky, and it goes there.")]


def exam():
    asks = "".join(f'<fieldset class="ask{"" if n else " on"}" data-right="{c["right"]}" data-why="{e(c["why"])}" data-name="{e(full(c))}" style="--c:{c["ink"]}"><legend><small>{e(full(c))}</small>{e(c["q"])}</legend>'
                   + "".join(f'<button type="button"><kbd>{"ABC"[i]}</kbd><span>{e(a)}</span></button>' for i, a in enumerate(c["a"])) + "</fieldset>" for n, c in enumerate(COURSES))
    grid = "".join(f'<button type="button" aria-label="Question {n + 1}">{n + 1}</button>' for n in range(len(COURSES)))
    modes = "".join(f"<div><dt>{e(a)}</dt><dd>{e(b)}</dd></div>" for a, b in MODES)
    return f"""<section class="band t warm" id="try"><div class="v"><h2>Then it tests you. Properly.</h2><p>Five warm-ups, one from the world of each course. They were made for this page, so don't go looking for them on the exam. The clock is real, though.</p>
<div class="sit"><div class="watch"><img src="/courses/art/stopwatch.webp" width="566" height="760" alt="" loading="lazy"><i class="hand" aria-hidden="true"></i><output id="clock" class="needs-js" aria-label="Time used">0:00</output></div>
<div class="sheet"><div class="bar2 needs-js"><span id="count">Question 1 of {len(COURSES)}</span><button type="button" id="flag" aria-pressed="false">Flag it</button></div>{asks}
<div class="result" hidden></div><p class="score" role="status"></p><div class="foot2 needs-js"><div class="grid5" role="group" aria-label="All questions">{grid}</div><button type="button" class="btn main" id="next" disabled>Next question</button></div></div></div>
<h3 class="five-ways">Five ways to sit an exam</h3><dl class="modes">{modes}</dl></div></section>"""


def made():
    m = DATA["made"]
    n = lambda v, words: f"<li><b>{v if isinstance(v, str) else format(v, ',')}</b>{words}</li>"
    return f"""<section class="band t made"><div class="v"><h2>What it took</h2><p>I built the whole thing: the lessons, the drawings, the exam engine, the shop, and the machinery that checks the facts. AI did a lot of the lifting. I decided what stays.</p>
<ul class="big">{n(m["lessons"], "lessons")}{n(m["diagrams"], "diagrams")}{n(m["questions"] + "+", "practice questions, each with its reason")}{n(m["facts"], f"facts on file, each with its source and the day it was last checked")}</ul></div>{lesson.wall()}
<div class="v rules"><div><h3>Every fact has a receipt</h3><p>A number, a date or a rule in a lesson points to a row in a ledger, and the row points to the page it came from. {m["sites"]} websites so far. Every row also has a date to go back and check it again.</p></div><div><h3>Mistakes get fixed for everybody</h3><p>When I find one, the lesson changes for all of you who own the course. You don't buy a second edition.</p></div></div></section>"""


def certificate():
    return f"""<section class="band t wine"><div class="v two cert2"><div><h2>And a paper that can be checked</h2><p>Finish every lesson, then pass a full practice exam with 75% or better. The certificate comes by itself.</p><p>It carries its own number and a code to scan, so anybody can look it up and see it's real. One button puts it on LinkedIn.</p><p class="small">It says you finished the course. The official exam is a different paper, and only the vendor hands that one out.</p></div>
<figure class="cert" aria-label="A sample of the certificate"><div class="fr"><div class="fr2"><small>Steel Motion Learn</small><p class="ct">Certificate of Completion</p><i></i><p class="it">This certifies that</p><p class="nm2">Your name here</p><p class="it">has completed</p><p class="co">Security+ SY0-801</p>
<div class="low"><img src="/courses/art/catalog-qr.svg" width="64" height="64" alt=""><span>Scan to verify<br>Issued by Steel Motion LLC</span></div></div></div><b class="sample" aria-hidden="true">Sample</b></figure></div></section>"""


def body():
    low, high = min(c["price"] for c in COURSES), max(c["price"] for c in COURSES)
    return f"""<main>
{study()}
{volumes()}
<section class="band t lessonband" id="inside"><div class="v"><h2>Open one anywhere.</h2><p>The stories, the questions and the drawings come from the free lessons, shortened to fit. Turn the pages, press things, see how it teaches.</p>{lesson.book()}</div></section>
{exam()}
{made()}
{certificate()}
<section class="band t"><div class="v"><h2>The small things</h2>{lesson.features()}</div></section>
<section class="band t warm"><div class="v two who3"><div><h2>The deal, in plain words</h2><ul class="deal">
<li><b>${low} to ${high}</b><p>For one course, paid once. Nothing renews behind your back.</p></li>
<li><b>Yours to keep</b><p>Your access doesn't run out, and updates to the course you bought are included.</p></li>
<li><b>14 days</b><p>Changed your mind? Write within 14 days and you get your money back.</p></li>
<li><b>No magic</b><p>Nobody can promise you'll pass. The practice exams show you where you're weak while there's still time.</p></li></ul></div>
<div><h2>Who's behind them</h2><p>I did IT for the Army for 20 years, on four continents. After that came cloud security, a CISSP of my own, and a company.</p><p>I also teach at a university. That's a separate job: these courses belong to Steel Motion, my own company, and that's where you buy them.</p>
<p class="act">{out(DATA["catalog"], "Go to the courses", "btn main")}</p>
<p class="small">Independent study courses. CompTIA, ISC2 and AWS are the names of their owners, who had no part in making them and don't endorse them. The exam itself is booked and paid for separately.</p></div></div></section>
<dialog id="big"><button type="button" class="btn" id="shut">Close</button><img src="data:," alt=""></dialog>
</main>"""


def pages(head, bar, foot):
    title, desc, path = "Courses", "Security and cloud certification courses made for reading: Security+, CySA+, CISSP and AWS Solutions Architect. One payment, each with a full practice exam.", "/courses/"
    return {"courses/index.html": head(title, desc, path, '<link rel="stylesheet" href="/courses/courses.css">\n<link rel="preload" as="image" href="/courses/art/study.webp">\n') + "\n<body>\n" + bar(path) + "\n" + body() + '\n<script src="/courses/courses.js"></script>\n' + foot}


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
