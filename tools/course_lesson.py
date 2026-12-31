"""The open book on the Courses page: five spreads made from the Academy's own free lessons, shortened to fit.

Only free lessons are quoted here (Security+ SY0-801 lesson 1, CISSP lesson 1, AWS lesson 4). Never put a paid lesson on this page.
"""
import html

e = html.escape


def term(word, meaning):
    return f'<button type="button" class="term" data-say="{e(meaning)}">{e(word)}</button>'


def hide(answer):
    return f'<details class="recall"><summary>Show the answer</summary><p>{e(answer)}</p></details>'


READ_L = f"""<header><small>Security+ SY0-801, lesson 1</small><h3>Security Concepts and Controls</h3></header>
<p class="first">It's Monday, 06:50, and you're the first one into the security queue at example.com, a 250-person medical billing company. One overnight alert sits on top. The contractor account <code>jlee-ext</code> signed in to the VPN at 02:14 and listed every client folder on the claims file share. That contractor's engagement ended on Friday. The VPN session is still connected.</p>
<p>Which of the company's safeguards let this happen, which ones stopped it, and what kind of safeguard is each?</p>
<p>Every control can be described on two axes: how it does its work, and what it's for. No single control holds on its own, so security comes from layering controls whose failures don't line up.</p>"""
READ_R = f"""<h4>What does the work?</h4><p class="first">The company's written goal is that only current staff and contractors can reach client data. That goal is a control objective. A {term("security control", "Any measure that makes a control objective true in practice, such as a setting, a policy, a task or a lock.")} is any measure that makes the objective true in practice.</p>
<p>The VPN's password check is a {term("technical/logical control", "A control enforced by a system, in software, firmware or hardware settings, with no person deciding in the moment.")}: a mechanism inside a system enforces it, with no person in the loop. Disabling the account on the last day is an {term("operational control", "A control carried out by people, on a schedule or when an event calls for it, such as an access review or a test restore.")}: a person carries it out, because the policy says so. On Friday that task never ran.</p>
<p class="gloss" role="status">Point at an underlined word, or tap it.</p>"""
LOOK_L = """<header><small>The same lesson, a few pages on</small><h3>Then it draws you the night</h3></header>
<p class="first">Five moments, in the order they happened. The contract ends on Friday and nobody turns the account off. At 02:14 a rule notices the sign-in. At 02:26 the database says no. The alert waits until somebody comes to work.</p>
<button type="button" class="plate" data-full="/courses/pages/sec-plus-801-3-full.webp"><img src="/courses/pages/sec-plus-801-3.webp" width="640" height="427" loading="lazy" alt="Monday night at the company in time order. A password-only sign-in at 02:14 is noticed by the detective rule, the 02:26 query is refused by the preventive database role, and the corrective reset comes at 06:58, after four and a half hours in the queue."><span>Make it bigger</span></button>"""
LOOK_R = """<h4>And what each layer did</h4><button type="button" class="plate" data-full="/courses/pages/sec-plus-801-7-full.webp"><img src="/courses/pages/sec-plus-801-7.webp" width="640" height="427" loading="lazy" alt="Monday night drawn as layers. The VPN, the flat network and the file share failed and let the path through, the database role held and refused the query, monitoring noticed at 02:14, and the reset corrected at 06:58."><span>Make it bigger</span></button>
<p>The VPN, the network and the file share all let it through. The database asked its own question, and that saved the clients. Layers protect only when they fail for different reasons.</p>"""
RECALL_L = f"""<header><small>Partway through the lesson</small><h3>Now close the book</h3></header>
<p class="q">Name the category for the VPN setting, the server room lock and the server room's temperature alarm.</p>{hide("The VPN setting is technical/logical, because a system enforces it. The lock is physical/environmental, because it's a barrier in the physical space. The temperature alarm is also physical/environmental, on the environmental side, because it protects the room the systems run in.")}
<p class="q">A scheduled job that exports invoices needs to read one database table. It runs under an account in the database administrators group. What principle does this break?</p>{hide("Least privilege. The job needs to read one table, and its account can administer the whole database. Anyone holding its credentials could read, change or delete every table.")}"""
RECALL_R = f"""<h4>From the self-check at the end</h4>
<p class="q">Why is a rule that fires correctly every night still a weak control at example.com?</p>{hide("It's detective, and nobody acted on it. The rule fired at 02:14, and the alert waited until 06:50, so the attacker had four and a half hours. A detective control helps only as fast as someone or something responds.")}
<p class="q">A web application sits behind two firewalls from different vendors with identical rules. Does that give it two layers of defense in depth?</p>{hide("No, they count as one. Identical rules fail for the same reason, so a request that passes the first passes the second. Layers in defense in depth have to fail for different reasons.")}"""

MAP = [
    ("Confidentiality", "no unauthorized disclosure", [("Threats", "eavesdropping, shoulder surfing, social engineering, dumpster diving, theft"), ("Controls", "encryption, access control, classification, need-to-know, masking"), ("The harm", "data not destroyed, systems kept running; the whole loss is in the disclosure")]),
    ("Integrity", "no unauthorized modification or destruction", [("Two faces", "data integrity (record still correct) and system integrity (machine still does its job)"), ("Detect or prevent", "hashing detects change, access control prevents it"), ("Danger", "failures are silent; a corrupted database can sit wrong for years")]),
    ("Availability", "timely, reliable access", [("Threats", "denial of service, ransomware, wiper, hardware or power failure, disaster"), ("Controls", "redundancy, clustering, load balancing, RAID, backups, a generator"), ("Remember", "engineer for failure, do not hope to avoid it")]),
]
MAP_L = """<header><small>CISSP, security foundations</small><h3>The whole subject on one map</h3></header><p class="first">CISSP ends each of its eight domains with a map you can zoom, drag and fold. This is one corner of the first one.</p><p>Open a branch and see how much of it you could have said out loud. Then turn it around and look at it from the attacker's side.</p>
<button type="button" class="plate" data-full="/courses/pages/cissp-77-full.webp"><img src="/courses/pages/cissp-77.webp" width="640" height="427" loading="lazy" alt="The DAD triad, the attacker's view: disclosure attacks confidentiality, alteration attacks integrity, and destruction attacks availability."><span>Make it bigger</span></button>"""
MAP_R = '<div class="map"><b class="root">CIA triad</b>' + "".join(
    f'<details name="cia"{" open" if not n else ""} style="--n:{n}"><summary>{e(name)}</summary><div><p>{e(what)}</p><ul>' + "".join(f"<li><b>{e(k)}</b>{e(v)}</li>" for k, v in kids) + "</ul></div></details>"
    for n, (name, what, kids) in enumerate(MAP)) + "</div>"

STEPS = ["Open the Billing and Cost Management console.", "In the navigation pane, choose Budgets.", "At the top of the page, choose Create budget.", "Under Budget setup, choose Use a template (simplified).", "Under Templates, choose Zero spend budget.", "Enter a budget name and an email address you read daily.", "Choose Create budget."]
BUILD_L = """<header><small>AWS Solutions Architect, lesson 4</small><h3>And then you build something</h3></header>
<p class="first">A budget alert is the difference between finding out about spending today and finding out about it in a monthly bill. Setting one up takes a few minutes, and you should do it before you launch your first resource, because an alert can only reach you once the budget exists.</p>
<p>A budget is a safety net, not a circuit breaker.</p>
<button type="button" class="plate" data-full="/courses/pages/aws-saa-68-full.webp"><img src="/courses/pages/aws-saa-68.webp" width="640" height="427" loading="lazy" alt="Building a cost budget in five steps, with nothing created until the last one."><span>Make it bigger</span></button>"""
BUILD_R = '<h4>The zero spend template</h4><ol class="steps">' + "".join(f'<li><label><input type="checkbox"><span>{e(s)}</span></label></li>' for s in STEPS) + "</ol>"

SPREADS = [("Read", READ_L, READ_R), ("Look", LOOK_L, LOOK_R), ("Remember", RECALL_L, RECALL_R), ("Connect", MAP_L, MAP_R), ("Build", BUILD_L, BUILD_R)]


def book():
    marks = "".join(f'<button type="button" role="tab" id="m{n}" aria-controls="s{n}" aria-selected="{"false" if n else "true"}"{" tabindex=\"-1\"" if n else ""} style="--n:{n}">{name}</button>' for n, (name, _, _) in enumerate(SPREADS))
    pages = "".join(f'<div class="spread{"" if n else " on"}" role="tabpanel" id="s{n}" aria-labelledby="m{n}"><div class="leaf l"><div class="in">{left}</div><i class="folio">{2 * n + 2}</i></div><div class="leaf r"><div class="in">{right}</div><i class="folio">{2 * n + 3}</i></div></div>' for n, (_, left, right) in enumerate(SPREADS))
    return f'<div class="marks needs-js" role="tablist" aria-label="What a lesson does">{marks}</div><div class="folio-book"><i class="boards" aria-hidden="true"></i>{pages}</div>'


# The moving wall: diagrams from free lessons, each with what it shows.
WALL = [
    ("sec-plus-801-6", "The same request at 02:14, trusted two ways"), ("cysa-plus-39", "Where the logs come from: seven sources, one collector"), ("aws-saa-67", "What stopping a server ends, and what keeps costing money"),
    ("cissp-77", "Disclosure, alteration, destruction: the attacker's side"), ("cysa-plus-35", "Brute force next to password spray"), ("sec-plus-701-112", "Confidentiality, integrity and availability"),
    ("cysa-plus-42", "A family tree of programs with one wrong branch"), ("sec-plus-801-7", "Four layers, and the one that held"), ("aws-saa-58", "Two answers work. Only one is right"),
    ("cysa-plus-53", "A whole company network, drawn as a building"), ("sec-plus-701-118", "Four rings around a server room"), ("cysa-plus-33", "Hot, warm and cold storage"),
    ("sec-plus-701-110", "Six kinds of control"), ("cysa-plus-48", "A whole network, or one resource"), ("cysa-plus-31", "One event, from the machine to the screen"),
]


def wall():
    pic = lambda k, alt: f'<img src="/courses/pages/{k}.webp" alt="{e(alt)}" width="640" height="{360 if "701" in k else 427}" loading="lazy">'
    half = [WALL[::2], WALL[1::2]]
    row = lambda items, n: f'<div class="lane" style="--way:{"normal" if not n else "reverse"}"><div class="run">{"".join(pic(*x) for x in items)}<span class="again" aria-hidden="true">{"".join(pic(k, "") for k, _ in items)}</span></div></div>'
    return f'<div class="wall">{row(half[0], 0)}{row(half[1], 1)}</div>'


SVG = '<svg viewBox="0 0 42 42" fill="none" stroke="#EBDDB5" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'
FEATURES = [
    ('<path d="M5 6h20v30H5z" fill="#16382f"/><path d="M9 12h12M9 17h9M9 22h6"/><g class="mv" style="--m:translate(-4px,-3px)"><circle cx="27" cy="24" r="7.5" fill="#241C1A" stroke="#D8B26A"/><path d="m32.500 29.500 5 5" stroke="#D8B26A" stroke-width="2.800"/></g>', "Find anything", "Type a word and get the lessons, the headings and the exam objectives that carry it."),
    ('<path d="M21 11C15 6 9 6 3 8v25c6-2 12-2 18 3 6-5 12-5 18-3V8c-6-2-12-2-18 3z" fill="#4a3320"/><path d="M21 11v25"/><g class="mv" style="--m:translateY(4px)"><path d="M26 4h6v15l-3-3-3 3z" fill="#A8344F" stroke="#E07A8E"/></g>', "Back to your page", "Close it in the middle of a sentence. It remembers which lesson comes next, and what you have finished."),
    ('<path d="M4 7h34v24H20l-7 6v-6H4z" fill="#1d3044"/><path d="M10 14h9" stroke="#7FD3DD"/><path d="M10 14h9M10 18.500h9" stroke-dasharray="1.500 3"/><g class="mv" style="--m:translateX(3px)"><path d="M23 14h9M23 19h9M10 24h18"/></g>', "No word left behind", "Every lesson ends with its own word list, in plain English. There are more than 10,000 entries across the five."),
    ('<path d="M6 17h30v14H6z" fill="#3a2320"/><path d="M12 17V5h18v12"/><path d="M31 21.500h.1" stroke-width="3"/><g class="mv" style="--m:translateY(4px)"><path d="M12 25h18v13H12z" fill="#EFE6D8" stroke="#A99D8F"/><path d="M16 30h10M16 34h7" stroke="#6b5c50"/></g>', "Print it", "Some people think better with a pen in their hand. The lessons print as clean pages."),
    ('<circle cx="21" cy="21" r="16" fill="#33260f"/><path d="M21 5v3M21 34v3M5 21h3M34 21h3"/><g class="mv" style="--m:rotate(28deg)"><path d="M21 10v11l7 5" stroke="#E0A94A" stroke-width="2.400"/></g>', "Hours that count", "Already certified? Your certificate shows the study hours to submit for continuing education. The vendor has the last word."),
    ('<path d="M10 20h22v17H10z" fill="#16382f"/><path d="M21 27v4"/><g class="mv" style="--m:rotate(-16deg)"><path d="M14 20v-6a7 7 0 0 1 14 0" stroke="#D8B26A" stroke-width="2.400"/></g>', "Open door", "The first four lessons of every course are free to read, start to finish. See if you like the way I explain things."),
]


def features():
    return '<ul class="feat">' + "".join(f"<li>{SVG}{art}</svg><h3>{e(t)}</h3><p>{e(p)}</p></li>" for art, t, p in FEATURES) + "</ul>"
