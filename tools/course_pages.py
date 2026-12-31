"""The Courses page. The courses belong to Steel Motion LLC and are sold on its site; this page only shows them.

Every fact is in tools/courses.json, read from the live catalog. Before a publish: python3 tools/course_pages.py
It compares lessons, prices, exam length and question counts with the live pages and says what changed.
"""
import html
import hashlib
import json
import pathlib
import re
import sys
import urllib.request

ROOT = pathlib.Path(__file__).resolve().parent.parent
DATA = json.loads((ROOT / "tools/courses.json").read_text())
COURSES = DATA["courses"]
OLDER = {c["under"]: c for c in DATA["older"]}  # an exam on its way out: one line on the card of the exam that replaces it
WORDS = ["No", "One", "Two", "Three", "Four", "Five", "Six", "Seven"]
e = html.escape


def out(href, words, cls="btn"):
    return f'<a class="{cls}" href="{href}" target="_blank" rel="noopener" aria-label="{e(words)}, on the Steel Motion site (new tab)">{e(words)}</a>'


def hero():
    doors = "".join(f'<li><button type="button" class="door" data-id="{c["id"]}" aria-pressed="false" style="--c:{c["ink"]}"><b>{e(c["place"])}</b><span>{e(c["short"])}</span></button></li>' for c in COURSES)
    told = "".join(f"""<div class="told{"" if n else " on"}" style="--c:{c["ink"]}"><p class="call">{e(c["call"])}</p><p class="then">{e(c["then"])} <a href="#{c["id"]}">That's {e(c["short"])}</a></p></div>""" for n, c in enumerate(COURSES))
    return f"""<section class="nightfall"><div class="v two say"><h1>Be the one they call.</h1><div><p>It's the middle of the night, something's wrong, and somebody has to know what to do. I'm Anouar. I teach people to be that somebody.</p><p>{WORDS[len(COURSES)]} places need help right now. Go on, pick up. The first four lessons of every course are free.</p></div></div>
<div class="night"><canvas aria-hidden="true"></canvas><ul class="doors" aria-label="{WORDS[len(COURSES)]} calls to answer">{doors}</ul></div>
<div class="v line"><div class="calls" role="status">{told}</div><div class="pick needs-js"><button type="button" class="btn gold" id="answer">Answer the next call</button><span id="left">{len(COURSES)} calls waiting</span></div></div></section>"""


def story():
    return """<section class="band moment"><div class="v"><p>You know how it goes. You buy the course. It's sixty hours of video. You watch it at double speed and it feels like learning.</p><p>Then somebody at work asks you a real question, and you've got nothing.</p><p class="end">So I don't start with a slide. I start with something going wrong.</p></div></section>"""


def five():
    asks = "".join(f'<button type="button" aria-pressed="false" data-id="{c["id"]}" style="--c:{c["ink"]}">{e(c["you"])}</button>' for c in COURSES)
    def card(c):
        able = "".join(f"<li>{e(a)}</li>" for a in c["able"])
        was = OLDER.get(c["id"])
        note = f'<p class="was">Already studying for the {was["code"][-3:]}? <a href="{DATA["catalog"]}/{was["id"]}" target="_blank" rel="noopener" aria-label="{e(was["name"])} {was["code"]}, ${was["price"]}, on the Steel Motion site (new tab)">That course is ${was["price"]}</a>, until the exam retires on {was["until"]}.</p>' if was else ""
        return f"""<li class="card" id="{c["id"]}" style="--c:{c["ink"]}"><div class="pic"><img src="/courses/art/{c["id"]}.webp" width="1200" height="500" alt="" loading="lazy"></div>
<h3>{e(c["short"])}</h3><p class="official">{e(c["official"])}</p><p class="hook">{e(c["hook"])}</p><ul class="able">{able}</ul><p class="small">{c["lessons"]} lessons, {c["bank"]}+ practice questions, and a full practice exam.</p>{note}
<div class="buy"><a href="{DATA["catalog"]}/{c["id"]}" target="_blank" rel="noopener" aria-label="{e(c["official"])}, ${c["price"]}, on the Steel Motion site (new tab)"><b>${c["price"]}</b>first four lessons free</a><a class="free" href="{DATA["catalog"]}/{c["id"]}/preview" target="_blank" rel="noopener" aria-label="Try {e(c["official"])} free, on the Steel Motion site (new tab)">Try it free</a></div></li>"""
    return f"""<section class="band" id="five"><div class="v"><h2>So, where are you right now?</h2><p>Tell me, and I'll point you to the right one.</p><div class="asks needs-js" role="group" aria-label="Where are you right now?">{asks}</div><ul class="cards">{"".join(card(c) for c in COURSES)}</ul></div></section>"""


BEATS = [("phone", "First, it breaks", "We open with trouble. An alert, a bad email, a server that won't come back. You're in it before you've had time to get bored."),
         ("desk", "Then we sit down", "I explain it the way I'd explain it to you across a table. Plain words. I draw it if you need to see it. Then I ask you, because that's how it sticks."),
         ("clock", "Then you're on your own", "A full practice exam, on the clock, with nobody helping. You'll hate me for an hour or two. Then the real one won't be your first time against the clock.")]


def how():
    beats = "".join(f'<li class="beat {i}"><div class="thing"><img src="/courses/art/{i}.webp" width="900" height="600" alt="" loading="lazy"></div><h3>{e(t)}</h3><p>{e(p)}</p></li>' for i, t, p in BEATS)
    return f"""<section class="band dusk" id="how"><div class="v"><h2>Here's how it goes with me</h2><ul class="beats">{beats}</ul></div></section>"""


def paper():
    c0 = COURSES[0]
    which = "".join(f'<button type="button" aria-pressed="{"false" if n else "true"}" data-name="{e(c.get("title", c["official"]))}" data-hours="{c["hours"]}" style="--c:{c["ink"]}">{e(c["short"])}</button>' for n, c in enumerate(COURSES))
    return f"""<section class="band" id="paper"><div class="v two"><div><h2>Go on, put your name on it</h2><p>Finish the lessons, get 75% on a full practice exam, and this is what you get. It has your name, the course hours, and a code on it. Anybody who doubts you can scan it.</p>
<div class="needs-js"><label for="yourname">Your name</label><input id="yourname" type="text" maxlength="34" autocomplete="off" placeholder="Type it, see how it looks"><div class="which" role="group" aria-label="Which course">{which}</div></div><p class="small">This one's a sample, and your name stays on this page. The code on it just opens the course list. The real one is a PDF from Steel Motion, ready to print. The CompTIA, ISC2 or AWS certification comes from their own exam.</p></div>
<div class="paper" style="--c:{c0["ink"]}"><div class="leaf"><p class="brand">Steel Motion Learn</p><p class="ti">Certificate of Completion</p><i class="goldline"></i><p class="lead">This certifies that</p><p class="who" id="onpaper">Your name here</p><p class="lead">has completed</p><p class="which-one" id="paperfor">{e(c0["official"])}</p>
<dl><div><dt>Issued</dt><dd>The day you finish</dd></div><div><dt>Hours</dt><dd id="paperhours">{c0["hours"]}</dd></div><div><dt>Certificate ID</dt><dd>Yours alone</dd></div></dl>
<div class="proof"><img src="/courses/art/sample-qr.svg" width="62" height="62" alt=""><span>Scan to verify</span><span>Issued by Steel Motion LLC</span></div></div><b class="sample">Sample</b></div></div></section>"""


def why():
    m = DATA["made"]
    low, high = min(c["price"] for c in COURSES), max(c["price"] for c in COURSES)
    return f"""<section class="band dusk" id="why"><div class="v"><div class="two me"><div class="face"><img src="/courses/art/anouar.webp" width="240" height="240" alt="Anouar Bencheqroun"></div><div><h2>And who am I to teach you this?</h2>
<p>I did IT in the Army for 20 years, on four continents. Phones, networks, the help desk, all of it. Then I moved into cloud security and earned my CISSP. So I'm not reading this to you out of somebody else's book.</p>
<p>I wrote these courses, I built the site they run on, and I keep them up to date. AI helps me. I decide what's true and how you hear it.</p></div></div>
<ul class="count"><li><b data-n="{m["lessons"]}">{m["lessons"]}</b><span>lessons, written so you can read them, not sit through them</span></li><li><b data-n="{m["diagrams"]}">{m["diagrams"]:,}</b><span>drawings, because some things you have to see</span></li><li><b data-n="{m["questions"].replace(",", "")}">{m["questions"]}+</b><span>practice questions, each with the reason why</span></li></ul></div></section>
<section class="band last" id="deal"><div class="v"><h2>That phone's going to ring. Be ready.</h2><p class="big">The first four lessons of every course are free. If you like how I explain things, it's ${low} to ${high} for a course, once. No subscription. You keep it, updates included, and you have 14 days to change your mind.</p>
<p class="go">{out(DATA["preview"], "Start with a free lesson", "btn gold")}{out(DATA["catalog"], "See the courses at Steel Motion", "btn")}</p>
<p class="small">The courses belong to my company, Steel Motion, and that's where you buy them. They're independent: CompTIA, ISC2 and AWS didn't make or endorse them. You book and pay for the official exam separately, and nobody can promise you'll pass it.</p></div></section>"""


def body():
    return f"""<main>
{hero()}
{story()}
{five()}
{how()}
{paper()}
{why()}
</main>"""


def own(name):
    """The file's address with a mark that changes when the file does, so a browser never mixes an old one with a new page."""
    return f"/courses/{name}?v={hashlib.sha256((ROOT / 'courses' / name).read_bytes()).hexdigest()[:8]}"


def pages(head, bar, foot):
    title, desc, path = "Courses", "I'm Anouar, and I teach security and cloud. Courses with a full practice exam for CompTIA Security+ and CySA+, ISC2 CISSP and AWS Certified Solutions Architect - Associate.", "/courses/"
    return {"courses/index.html": head(title, desc, path, '<link rel="stylesheet" href="' + own('courses.css') + '">\n') + "\n<body>\n" + bar(path) + "\n" + body() + '\n<script src="' + own('night.js') + '"></script>\n<script src="' + own('courses.js') + '"></script>\n' + foot.replace("Personal tools, not a commercial service.", "The courses are sold by Steel Motion LLC.")}


def check():
    """Compare tools/courses.json with the live pages. Returns what is different."""
    get = lambda u: re.sub(r"\s+", " ", html.unescape(re.sub(r"<[^>]+>", " ", re.sub(r"<(script|style)[\s\S]*?</\1>", " ", urllib.request.urlopen(urllib.request.Request(u, headers={"User-Agent": "Mozilla/5.0"}), timeout=20).read().decode()))))
    text, bad = get(DATA["catalog"]), []
    cards = re.findall(r"Practice exam ([\d,]+) lessons (?:up to \d+ C[EP][UE]s )?\$(\d+) one payment", text)
    known = COURSES + DATA["older"]
    if len(cards) != len(known):
        bad.append(f"the catalog shows {len(cards)} courses, this page {len(known)}")
    if DATA["made"]["lessons"] != sum(c["lessons"] for c in COURSES):
        bad.append("the lesson total is not the sum of the courses shown")
    for c in known:
        if (str(c["lessons"]), str(c["price"])) not in cards:
            bad.append(f'{c["id"]}: {c["lessons"]} lessons at ${c["price"]} is not in the catalog')
        mark = "CISSP practice exam" if c["id"] == "cissp" else f'({c["code"]}) practice exam'
        part = text[text.find(mark):][:260]
        if f'{c["exam"]} -question' not in part or f'{c["bank"]}+' not in part:
            bad.append(f'{c["id"]}: exam of {c["exam"]} or bank of {c["bank"]} is not what the catalog says')
        page = get(DATA["catalog"] + "/" + c["id"])
        if "hours" in c and f'Reading time {c["hours"]} hours' not in page:
            bad.append(f'{c["id"]}: {c["hours"]} hours on the certificate is not the reading time on its page')
    return bad


if __name__ == "__main__":
    wrong = check()
    print("\n".join(wrong) or f"all {len(COURSES) + len(DATA["older"])} courses match the live catalog")
    sys.exit(bool(wrong))
