"""The book pages: /books/ and one page per book, each with its first two chapters to read.

Everything about a book comes from tools/books.json, which 22.music-videos writes
(scripts/publish/book_pages.py) from the novels themselves. Only the words around it live here.
"""
import html
import json
import pathlib
import re
import textwrap

ROOT = pathlib.Path(__file__).resolve().parent.parent
DATA = json.loads((ROOT / "tools/books.json").read_text())
BOOKS, SHELVES = DATA["books"], DATA["shelves"]
ENGLISH = [b for s in SHELVES for b in s["books"]]
AUTHOR = "A.K. Bencheqroun"
CSS = '<link rel="stylesheet" href="/assets/books.css">\n'
def size(p):
    head = (ROOT / f"books/things/{p}.webp").read_bytes()[:40]
    i = head.index(b"VP8X") + 12  # these are cut-outs, so always the extended form: width and height less one, 24 bits each
    return int.from_bytes(head[i:i + 3], "little") + 1, int.from_bytes(head[i + 3:i + 6], "little") + 1


SIZES = {s["path"]: size(s["path"]) for s in SHELVES if (ROOT / f"books/things/{s['path']}.webp").exists()}
NUMBER = dict(enumerate("One Two Three Four Five Six Seven Eight Nine Ten Eleven Twelve Thirteen Fourteen Fifteen Sixteen Seventeen Eighteen Nineteen Twenty".split(), 1))
# A shelf holds six. The object beside the books keeps its places for good, so it never moves or shrinks when a book is added;
# whatever does not fit opens another shelf of the same bookcase. An object that is not named here stands on top.
SIX = 6
KEEPS = {"sans-suite": 3, "reckoner": 2, "nowhere-traveler": 3, "texas": 1, "morocco": 2}


def e(text):
    return html.escape(html.unescape(str(text)), quote=True)


def url(b):
    return f"/books/{b['path']}/"


def shelf_of(b):
    return next(s for s in SHELVES if s["path"] == b["shelf"])


def lang(b):
    return ' lang="fr"' if b["lang"] == "fr" else ""


def solid(b, tag="span", small=True, extra=""):
    """A book with a front, a spine's worth of pages and a cover that opens. Drawn once, used everywhere."""
    side = (300, 450) if small else (720, 1080)
    return f"""<{tag} class="book" style="--edge:{b['edge']};--c:{b['color']}"{extra}><i class="pages"></i><span class="inside"{lang(b)}><q>{e(b['first'])}</q></span><span class="cover"><img src="/books/covers/{b['path']}{'-s' if small else ''}.webp" alt="" width="{side[0]}" height="{side[1]}"{' loading="lazy"' if small else ''}></span></{tag}>"""


def books_home():
    shelves = ""
    for s in SHELVES:
        def stand(k):
            b = BOOKS[k]
            return f"""<li><a href="{url(b)}">{solid(b)}<b class="t">{e(b['title'])}</b><small>{'Book ' + NUMBER[b['number']] if b['number'] else e(b['kind'])}{', also in French' if b['other'] else ''}</small></a></li>"""

        p, books = s["path"], s["books"]
        thing = f'<img class="thing" src="/books/things/{p}.webp" alt="" width="{SIZES[p][0]}" height="{SIZES[p][1]}" loading="lazy">' if p in SIZES else ""
        keeps = KEEPS.get(p, 0) if thing else 0
        first = SIX - keeps
        rows = [books[:first]] + [books[i:i + SIX] for i in range(first, len(books), SIX)]
        room = f'<li class="space" aria-hidden="true" style="--w:{keeps};--at:{first + 1}">{thing}</li>' if keeps else ""
        case = "".join(f'<div class="furn"><ul class="row">{"".join(map(stand, r))}{room if not i else ""}</ul></div>' for i, r in enumerate(rows))
        many = f"{NUMBER.get(len(books), len(books))} {'novel' if p in ('morocco', 'alone') else 'book'}{'s' if len(books) > 1 else ''}"
        shelves += f"""<section class="bay {p}{' full' if thing and not keeps else ''}" id="{p}"><header><div><h3>{e(s['name'])}</h3><p>{e(s['line'])}</p></div><b class="many">{many}</b>{'' if keeps else thing}</header><div class="case">{case}</div></section>"""
    assert shelves.count('<li><a href="/books/') == len(ENGLISH), "a book is missing from the shelves"
    lines = json.dumps([[BOOKS[k]["first"], BOOKS[k]["title"], url(BOOKS[k]), BOOKS[k]["path"], BOOKS[k]["color"], BOOKS[k]["edge"]] for k in ENGLISH], ensure_ascii=False).replace("</", "<\\/")
    b = BOOKS["reckoner1"]
    return f"""<main><script>document.documentElement.classList.add('js')</script>
<section class="band t opening" id="opening" style="--c:{b['color']}"><div class="v"><div class="say"><h1>Go on, open one.</h1><p class="lead">I write novels. There are {len(ENGLISH)} of them so far, and they aren't in the stores yet. So here are the first two chapters of every one.</p>
<figure><blockquote id="line" aria-live="polite">{e(b['first'])}</blockquote><figcaption>That's how <a id="which" href="{url(b)}">{e(b['title'])}</a> starts.</figcaption></figure>
<p class="act"><a class="btn main" id="go" href="{url(b)}#read">Keep reading</a><button class="btn needs-js" type="button" id="another">Give me another first line</button></p></div>
<a class="stand" id="stand" href="{url(b)}" tabindex="-1" aria-hidden="true">{solid(b, small=False)}<i class="ground"></i></a></div></section>
<section class="band t warm"><div class="v"><h2>The shelves</h2><p>Point at a book and it cracks open to the first line. Click it, and the first two chapters are yours, no sign-up, no catch.</p>{shelves}</div></section>
<section class="band t wine"><div class="v"><h2>How these get written</h2><p>With AI beside me, and I'd rather say so than have you wonder. The last word is mine. It all happens in <a href="/quillby/">Quillby</a>, the writing desk I built for it.</p><p>The author on the covers is me. A.K. Bencheqroun, Anouar to you.</p></div></section>
</main>
<script type="application/json" id="lines">{lines}</script>"""


def chapter(c, i):
    body, after = "", False
    for k, t in c["text"]:
        if k == "break":
            body += '<p class="gap" role="separator"><span>&#9671;</span></p>'
            after = True
            continue
        body += f'<p{" class=\"first\"" if after or not body else ""}>{t}</p>'
        after = False
    date = f'<p class="date">{e(c["dateline"])}</p>' if c["dateline"] else ""
    return f'<section class="ch" id="chapter-{i}"><header><small>{e(c["number"])}</small><h3>{e(c["title"])}</h3></header>{date}{body}</section>'


def book_page(k, before, after):
    b = BOOKS[k]
    s, two = shelf_of(b), BOOKS.get(b["other"])
    fr = b["lang"] == "fr"
    where = f"{e(s['name'])}, book {NUMBER[b['number']].lower()}." if b["number"] else f"{e(s['name'])}." if s["path"] != "alone" else ""
    words = sum(len(re.sub(r"<[^>]+>", " ", t).split()) for c in b["chapters"] for _k, t in c["text"])
    names = [c["number"] if c["title"] == "" else c["title"] for c in b["chapters"]]
    pro = len(b["chapters"]) == 3
    near = "".join(f"""<a class="near" rel="{r}" href="{url(x)}">{solid(x)}<span><small>{w}</small><b>{e(x['title'])}</b></span></a>""" for r, w, x in (("prev", "The one before", before), ("next", "The one after", after)) if x)
    title_page = f'<section class="titlepage"><small>{(e(s["name"]) if s["name"] != b["title"] else "Book " + NUMBER[b["number"]]) if b["number"] else e(b["kind"]) if b["kind"] != "General" else ""}</small><h3>{e(b["title"])}</h3><p>{AUTHOR}</p></section>'
    ld = {"@context": "https://schema.org", "@type": "Book", "name": b["title"], "author": {"@type": "Person", "name": AUTHOR}, "inLanguage": b["lang"], "url": "https://shellborne.dev" + url(b), "image": f"https://shellborne.dev/books/covers/{b['path']}.webp"}
    return f"""<main style="--c:{b['color']}">
<section class="band t bookhead"><img class="wash" src="/books/covers/{b['path']}-s.webp" alt="" width="300" height="450"><div class="v"><a class="stand" href="#read" aria-label="Open {e(b['title'])}">{solid(b, small=False)}<i class="ground"></i><span class="sticker" aria-hidden="true"><span>Go on.<br>I'll wait.</span><b>2 chapters<br>on the<br>house</b><i></i></span></a>
<div class="who"><p class="crumb"><a href="/books/">Books</a> / <a href="/books/#{s['path']}">{e(s['name'])}</a></p><h1{lang(b)}>{e(b['title'])}</h1><p class="lead">{where} {b['count']} chapters. The first two are right here{', and the prologue' if pro else ''}.</p><div class="blurb"{lang(b)}>{''.join(f'<p>{e(p)}</p>' for p in b['blurb'])}</div><p class="act"><a class="btn main" href="#read" id="open">Open the book</a>{f'<a class="btn" href="{url(two)}" lang="{two["lang"]}">{"Read it in English" if fr else "Lire en français"}</a>' if two else ''}</p></div></div></section>
<section class="band t reader" id="read" aria-label="Read the opening of {e(b['title'])}"><div class="v"><div class="tools needs-js"><p class="tabs">{''.join(f'<button class="btn" type="button" data-ch="{i + 1}">{e(c["number"] or n)}</button>' for i, (c, n) in enumerate(zip(b["chapters"], names)))}</p><p class="tabs"><button class="btn" type="button" id="smaller" aria-label="Smaller type">A<small>-</small></button><button class="btn" type="button" id="bigger" aria-label="Bigger type">A<small>+</small></button><button class="btn" type="button" id="long" aria-pressed="false">One long page</button></p></div>
<div class="desk needs-js" id="desk" aria-hidden="true"></div>
<div class="turn needs-js" id="turn"><button class="btn" type="button" id="back" aria-label="Previous page">&larr;</button><label class="riffle"><span class="vh">Page</span><input type="range" id="riffle" min="0" max="1" value="0"></label><button class="btn main" type="button" id="fwd" aria-label="Next page">Turn the page</button><p id="where"></p></div>
<article id="text"{lang(b)}>{title_page}{''.join(chapter(c, i + 1) for i, c in enumerate(b['chapters']))}</article>
<div class="stop"><h2>And that's where I stop you</h2><p>You just had the first two chapters, about {round(words, -2):,} words. There are {b['count'] - 2} more. When the book is in the stores, the link goes right here.</p></div></div></section>
<section class="band t"><div class="v"><h2>Put it back, take another</h2><div class="nears">{near}</div><p class="act"><a class="btn" href="/books/">All the shelves</a></p><p class="fine">{e(b['title'])}, copyright 2026 {AUTHOR}. All rights reserved. Fiction, all of it.</p></div></section>
</main>
<script type="application/ld+json">{json.dumps(ld, ensure_ascii=False).replace('</', '<\\/')}</script>"""


def pages(head, bar, foot):
    foot = foot.replace('<script src="/assets/site.js"></script>', '<script src="/assets/site.js"></script>\n<script src="/assets/books.js"></script>')
    made = {}

    def add(path, title, desc, body, image="", language="en"):
        top = head(title, e(desc), path, CSS)
        if image:
            top = top.replace("https://shellborne.dev/mark/og-image.png", f"https://shellborne.dev{image}").replace("summary_large_image", "summary")
        made[path.strip("/") + "/index.html"] = top + "\n<body>\n" + bar(path) + "\n" + body + "\n" + foot

    add("/books/", "Books", f"{len(ENGLISH)} novels by {AUTHOR}, and the first two chapters of every one of them.", books_home())
    for s in SHELVES:
        for i, k in enumerate(s["books"]):
            b = BOOKS[k]
            around = BOOKS[s["books"][i - 1]] if i else None, BOOKS[s["books"][i + 1]] if i + 1 < len(s["books"]) else None
            for key in filter(None, (k, b["other"])):
                x = BOOKS[key]
                add(url(x), f"{x['title']}, a novel", textwrap.shorten(f"{x['title']} by {AUTHOR}. {html.unescape(x['blurb'][0])}", 240, placeholder="..."), book_page(key, *around), f"/books/covers/{x['path']}.webp")
    return made


def row():
    """The home page's shelf: every English book, small."""
    return '<ul class="spines">' + "".join(f'<li><a href="{url(BOOKS[k])}" aria-label="{e(BOOKS[k]["title"])}"><img src="/books/covers/{BOOKS[k]["path"]}-s.webp" alt="" width="300" height="450" loading="lazy"></a></li>' for k in ENGLISH) + "</ul>"
