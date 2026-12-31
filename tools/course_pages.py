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


def call(ask, turns, answers):
    """A question in the lesson. The first True is the good answer; every answer talks back."""
    buttons = "".join(f'<button type="button" data-say="{e(say)}"{" data-right" if right else ""}>{e(words)}</button>' for words, say, right in answers)
    return f'<div class="call" data-turns="{turns}" role="group" aria-label="{e(ask)}"><p class="ask">{e(ask)}</p>{buttons}</div><p class="reply" role="status"></p>'


FIRST = [("Cut them off", "Yes. Shut the account, end the session, and then ask questions. Every minute you spend wondering, somebody else spends reading.", True),
         ("Call the contractor", "Kind of you. But what if it isn't them? If somebody has their password, that call only warns the wrong person. Cut the connection first.", False),
         ("Write it up for the boss", "You will, I promise. But the door is still open right now. Close it, then pick up the pen.", False)]
WHY = [("It had a better password", "The password was never the problem. They walked in with a good one. Look at what that last door checked.", False),
       ("It asked its own question", "That's it. It didn't care how many doors they had already passed. It checked what this account was allowed to touch, and it said no.", True),
       ("They got tired", "At 02:26? They were just getting started. Look at what that last door checked.", False)]


def stage():
    """The first half of the page: one canvas of 12,500 points, and the acts that scroll over it."""
    m = DATA["made"]
    ordered = [next(c for c in COURSES if c["id"] == i) for i in ("sec-plus-801", "sec-plus-701", "cysa-plus", "aws-saa", "cissp")]
    data = html.escape(json.dumps([[c["lessons"], c["ink"]] for c in ordered]), quote=True)
    names = html.escape(json.dumps([full(c) for c in ordered]), quote=True)
    tags = "".join(f'<span class="tag">{w}</span>' for w in ("VPN", "Network", "File share", "Database"))
    return f"""<div class="stage"><div class="sky"><canvas id="sky" aria-hidden="true" data-courses="{data}" data-names="{names}"></canvas><div class="tags" aria-hidden="true">{tags}</div></div><button type="button" class="needs-js" id="still" aria-pressed="false">Hold still</button>
<section class="act hero" data-scene="face"><div class="say"><h1>Let me teach you something.</h1>
<p class="lead">I'm Anouar. I ran IT for the Army for 20 years, on four continents. Then came cloud security, and a CISSP of my own.</p>
<p>These days I teach it. I built five courses from the ground up, and this picture is made of them: {m["questions"]} dots, one for every practice question.</p>
<p class="go"><a class="btn main" href="#night">Give me two minutes</a><a class="quiet" href="#where">Or go straight to the courses</a></p></div><img class="plain" src="/courses/art/face.webp" width="1152" height="1296" alt="Anouar Bencheqroun, drawn in 12,500 dots"></section>
<section class="act" id="night" data-scene="doors"><div class="say"><h2>Monday, 06:50. You're the first one in.</h2>
<p>You work security for a company that handles medical bills. One alert is waiting. At 02:14, a contractor signed in and opened every client folder.</p><p>Their contract ended on Friday. And they're still connected.</p>
{call("You've got the chair. What do you do first?", "cut", FIRST)}</div></section>
<section class="act right" data-scene="held"><div class="say"><h2>Now look at how they got in.</h2>
<p>The VPN wanted a password and nothing else. The network let them wander. The file share handed over every client. Three doors, all open.</p><p>Then they tried the database, and it refused.</p>
{call("Why did that one hold?", "held", WHY)}</div></section>
<section class="act low" data-scene="lesson"><div class="say"><h2>You just learned defense in depth.</h2>
<p class="lead">Layers protect you only when they fail for different reasons. It's in the very first objective of the Security+ exam, and you'll remember it, because you were there when it broke.</p>
<p>That's how I teach. I put you in the room, something goes wrong, and you make the call.</p>
<p class="go">{out(DATA["preview"], "Read the whole lesson, free", "btn")}</p></div></section>
<section class="act draws" data-scene="draws"><div class="say"><h2>If it's hard to picture, I draw it.</h2><p>This is the night you just had. There are {m["diagrams"]:,} drawings like it across the five courses.</p>
<img src="/courses/art/the-night.webp" width="1536" height="1024" alt="A diagram from the lesson. The contractor's laptop passes the VPN, the network and the file share, and is stopped at the database. Monitoring noticed at 02:14, the response came at 06:58."><button type="button" class="btn needs-js" id="closer">Look closer</button></div></section>
<section class="act low" data-scene="clock"><div class="say"><h2>Then I start the clock.</h2>
<p class="lead">You get a practice exam as long as the real one. Flag a question, skip it, come back to it, watch the minutes go. Better to sweat here than there.</p>
<p>At the end I show you which part let you down, and you go fix that part. Bad week? Take 25 quick ones, or only the questions you missed, or turn the clock off and read the reason after every answer.</p></div></section>
<section class="act top" data-scene="field"><div class="say"><h2>And I kept going.</h2>
<p class="lead">{m["lessons"]} lessons, and every flower here is one of them. <span class="needs-js">Touch any you like.</span></p>
<div class="needs-js picker"><button type="button" class="btn" id="any">Pick one for me</button><p id="which" role="status"></p></div></div></section></div>"""


def receipts():
    m = DATA["made"]
    return f"""<section class="band calm"><div class="v"><h2>I check my own work.</h2><div class="cols"><p class="lead">There are {m["facts"]:,} facts in these courses that could go out of date: a number, a rule, a price, a version. I keep a list of all of them, with where each one came from and the day to go check it again.</p>
<p>So when the world changes, I change the lesson, and your copy changes with it. You don't buy a second edition. AI helps me with the heavy lifting. What's true, what's worth your time and how it's explained is my call.</p></div></div></section>"""


def where():
    """The courses, asked the way a teacher would ask. Plain <details>, so it works without scripts."""
    def one(c):
        parts = "".join(f'<li style="flex-grow:{w};--w:{w}"><i></i><b>{w}%</b><span>{e(n)}</span></li>' for n, w in c["exam_parts"])
        labs = ", 36 labs" if c["id"] == "aws-saa" else ""
        name = full(c) if c["id"].startswith("sec") else c["name"]
        return f"""<details name="course" id="{c["id"]}" style="--ink:{c["ink"]}"{" open" if c["id"] == "sec-plus-801" else ""}><summary><span class="who">{e(c["who"])}</span><span class="nm">{e(name)}<b>${c["price"]}</b></span></summary>
<div class="in"><p class="lead">{e(c["say"])}</p><div class="side"><p>{c["lessons"]} lessons{labs}, {c["bank"]}+ practice questions, and a full practice exam: {c["exam"]} questions in {c["minutes"]} minutes.</p>
<p class="go">{out(DATA["catalog"] + "/" + c["id"], f"Take this one, ${c['price']}", "btn main")}</p></div>
<div class="weights"><p>What the exam cares about</p><ol>{parts}</ol></div></div></details>"""
    order = ("sec-plus-801", "sec-plus-701", "cysa-plus", "aws-saa", "cissp")
    return f"""<section class="band where" id="where"><div class="v"><h2>So, where are you right now?</h2>{"".join(one(next(c for c in COURSES if c["id"] == i)) for i in order)}</div></section>"""


def deal():
    return f"""<section class="band inside"><div class="v"><h2>What it's like in there</h2>
<p class="big">You read. No videos, no waiting for me to get to the point. Close it in the middle of a sentence and it <b>remembers your page</b>. Forgot where you saw something? <b>Search all of it.</b> Every lesson ends with <b>its own word list in plain English</b>, and if you think better with a pen, <b>print it</b>. Finish the course, pass the practice exam with 75%, and there's <b>a certificate with a number anybody can check</b>.</p></div></section>
<section class="band last"><div class="v"><h2>Try me first.</h2><p class="lead">The first four lessons of every course are free. Read them. If I'm not your kind of teacher, you'll know, and it cost you nothing.</p>
<p>If I am, you pay once. No subscription, and it stays yours, updates included. Change your mind within 14 days and you get your money back. I can't promise you'll pass, and I'd be careful with anybody who does. I can promise you'll understand what you're looking at.</p>
<p class="go">{out(DATA["preview"], "Read a free lesson", "btn main")}{out(DATA["catalog"], "See all five courses", "btn")}</p>
<p class="small">The courses belong to my own company, Steel Motion, and that's where you buy them. They're independent: CompTIA, ISC2 and AWS had no part in making them and don't endorse them. The official exam is booked and paid for separately.</p></div></section>"""


def body():
    return f"""<main>
{stage()}
{receipts()}
{where()}
{deal()}
<dialog id="big"><button type="button" class="btn" id="shut">Close</button><img src="/courses/art/the-night.webp" width="1536" height="1024" loading="lazy" alt="The same diagram, larger"></dialog>
</main>"""


def pages(head, bar, foot):
    title, desc, path = "Courses", "I'm Anouar, and I teach security and cloud. Learn something in two minutes on this page, then pick one of five courses: Security+, CySA+, CISSP and AWS Solutions Architect.", "/courses/"
    return {"courses/index.html": head(title, desc, path, '<link rel="stylesheet" href="/courses/courses.css">\n<link rel="preload" as="fetch" href="/courses/art/face.bin" crossorigin>\n') + "\n<body>\n" + bar(path) + "\n" + body() + '\n<script src="/courses/stage.js"></script>\n<script src="/courses/courses.js"></script>\n' + foot}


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
