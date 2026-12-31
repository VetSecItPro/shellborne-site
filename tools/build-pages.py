#!/usr/bin/env python3
"""Build shellborne.dev's pages from one shared head, bar and footer.

Run from the repo root: python3 tools/build-pages.py
Writes index.html, one folder per app, music/ (tools/music_pages.py), privacy/ and terms/ (generic legal pages, operator 2026-12-12).
"""
import pathlib
import re

import signup
import book_pages
import course_pages
import music_pages

ROOT = pathlib.Path(__file__).resolve().parent.parent
# The menu is Home, Apps, Courses, Books, Music. A new app goes in this list and nowhere else.
APPS = [("ripcord", "Ripcord", "Clicks, types, finds, answers"), ("ferry", "Ferry", "Every inbox, minus the fakes"), ("porchlight", "Porchlight", "Finds, reads up, asks nicely"),
        ("steelcut", "SteelCut", "Podcasts and video lessons"), ("quillby", "Quillby", "Plan, write, check, listen"), ("vocalina", "Vocalina", "Edit lyrics, play albums, make the videos")]
# What each app is for, beside its name on its own page and on the home page. Two words, three at most.
FOR = {"vocalina": "lyric studio", "quillby": "novel studio", "steelcut": "podcast studio", "ferry": "private email", "ripcord": "voice assistant", "porchlight": "customer scout"}
# Pages drawn as one file each in tools/pages/; only the menu is shared with them.
WHOLE = {"home": "/", "vocalina": "/vocalina/", "quillby": "/quillby/", "steelcut": "/steelcut/", "ferry": "/ferry/", "ripcord": "/ripcord/", "porchlight": "/porchlight/"}


def head(title, desc, path, extra_head=""):
    full = "shellborne" if path == "/" else f"{title} · shellborne"
    return f"""<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>{full}</title>
<meta name="description" content="{desc}">
<meta name="color-scheme" content="dark">
<meta name="theme-color" content="#110D0C">
<link rel="icon" href="/mark/favicon.svg" type="image/svg+xml">
<link rel="icon" href="/mark/icon-32.png" sizes="32x32" type="image/png">
<link rel="apple-touch-icon" href="/mark/icon-180.png">
<meta property="og:title" content="{full}">
<meta property="og:description" content="{desc}">
<meta property="og:image" content="https://shellborne.dev/mark/og-image.png">
<meta property="og:url" content="https://shellborne.dev{path}">
<meta name="twitter:card" content="summary_large_image">
<link rel="preload" href="/fonts/redaction-latin-400-normal.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/assets/site.css">
<script src="/assets/travel.js"></script>
{extra_head}</head>"""


def bar(path):
    """The same on every page. Apps is a <details>, so it opens without scripts; site.js only closes it."""
    def link(h, t):
        now = ' aria-current="page"' if h == path else ' aria-current="true"' if h != "/" and path.startswith(h) else ""
        return f'<a href="{h}"{now}>{t}</a>'
    here = path.strip("/")
    apps = "".join(f'<li><a href="/{p}/"{" aria-current=\"page\"" if p == here else ""}><img src="/{p}/{p}-icon.webp?v=2" alt="" width="104" height="104"><span><b>{n}</b><small>{d}</small></span></a></li>' for p, n, d in APPS)
    on = ' class="on"' if here in [p for p, _n, _d in APPS] else ""
    return f"""<header class="bar"><a class="home" href="/"><img src="/mark/shellborne-mark.svg" alt="" width="30" height="30">shellborne</a>
<nav aria-label="Site">{link("/", "Home")}<details class="apps-menu"><summary{on}>Apps</summary><ul>{apps}</ul></details>{link("/courses/", "Courses")}{link("/books/", "Books")}{link("/music/", "Music")}</nav></header>"""


FOOT = """<footer class="foot"><span>shellborne.dev, built and used by Anouar Bencheqroun, founder of <a href="https://steelmotionllc.com">Steel Motion LLC</a>. Personal tools, not a commercial service.</span>
<nav aria-label="Legal"><a href="/privacy/">Privacy</a><a href="/terms/">Terms</a></nav></footer>
<script src="/assets/site.js"></script>
</body></html>
"""


PRIVACY = """<h1>Privacy policy</h1>
<p class="dim">Applies to shellborne.dev and the tools listed on it. Last updated December 25, 2026.</p>
<h2>What this covers</h2>
<p>This policy covers shellborne.dev and the personal tools listed on it, which are built and operated by their owner. The tools are not offered to the public as a service.</p>
<h2>Information the tools use</h2>
<p>Each tool uses only the information needed to do its job, such as files, recordings or text given to it, and data from accounts its owner connects. Information is used to provide the tool's features and for no other purpose. It is not sold, and it is not used for advertising.</p>
<h2>Letters by email</h2>
<p>If you sign up for letters, your email address, what you picked and the page you signed up on go to Steel Motion LLC, which keeps the list and sends the letters. They are used only to send what you picked. Every letter has a link that takes you off the list. The details are in <a href="https://steelmotionllc.com/privacy">Steel Motion's privacy policy</a>.</p>
<h2>Google and YouTube data</h2>
<p>Some tools connect to Google accounts through the YouTube Data API, with the account holder's permission. Data received from Google is used only to provide the features the account holder signed in for, such as managing videos, playlists, captions and thumbnails on their own channels.</p>
<p>These tools' use and transfer of information received from Google APIs adheres to the <a href="https://developers.google.com/terms/api-services-user-data-policy">Google API Services User Data Policy</a>, including the Limited Use requirements. They use YouTube API Services: see the <a href="https://www.youtube.com/t/terms">YouTube Terms of Service</a> and the <a href="https://policies.google.com/privacy">Google Privacy Policy</a>.</p>
<h2>Removing access</h2>
<p>Access granted to a tool can be removed at any time from the Google account's <a href="https://myaccount.google.com/permissions">third-party access settings</a>.</p>
<h2>Changes</h2>
<p>This policy may be updated as the tools change. The date above shows the latest version.</p>"""

TERMS = """<h1>Terms of service</h1>
<p class="dim">Applies to shellborne.dev and the tools listed on it. Last updated December 12, 2026.</p>
<h2>Use</h2>
<p>shellborne.dev and the tools listed on it are personal projects, built and operated by their owner. They are not offered as a service, and no license to use them is granted to anyone else.</p>
<h2>Third-party services</h2>
<p>Some tools work with third-party services, including YouTube API Services. Use of those services is subject to their own terms, including the <a href="https://www.youtube.com/t/terms">YouTube Terms of Service</a>.</p>
<h2>No warranty</h2>
<p>The site and the tools are provided as is, without warranty of any kind, and their owner is not liable for any loss arising from their use.</p>
<h2>Changes</h2>
<p>These terms may be updated at any time. The date above shows the latest version.</p>"""


def legal(path, title):
    body = PRIVACY if "privacy" in path else TERMS
    desc = "Privacy policy for shellborne.dev and the tools listed on it." if "privacy" in path else "Terms of service for shellborne.dev and the tools listed on it."
    return head(title, desc, path) + "\n<body>\n" + bar(path) + f'\n<main class="legal">\n{body}\n</main>\n' + FOOT


LOST = """<main class="lost"><div class="lost-in">
<div class="lost-say"><h1>Nobody home.</h1>
<p class="lead">This page isn't here. Either the address has a typo, or I moved something and didn't leave a note. Probably the second one.</p>
<p class="lost-bubble" id="lost" role="status">“I checked under the seats. Nothing but fish.”</p>
<ul class="lost-ways"><li><a href="/">Take me home</a></li><li><a href="/music/">Play me something</a></li><li><a href="/books/">Read me something</a></li></ul></div>
<button type="button" class="lost-otis" aria-label="Ask Otis to look again"><img src="/ferry/otter-search.webp" alt="Otis, an otter in a teal captain's hat, peering through a magnifying glass" width="320" height="480"></button>
</div></main>
<script>
{ // Ask Otis again and he looks somewhere else.
  const said = document.getElementById('lost'), otis = document.querySelector('.lost-otis'); let n = 0;
  const LINES = ['I checked under the seats. Nothing but fish.', 'Checked the hold. Found a sandwich.', 'I looked in my hat. It is just my head.', 'Still no page. The sandwich was good, though.'];
  otis.onclick = () => { said.textContent = `“${LINES[++n % LINES.length]}”`; otis.classList.remove('look'); void otis.offsetWidth; otis.classList.add('look'); };
}
</script>
"""


def lost():
    """404.html: GitHub Pages serves it for any address that is not a page, so every link in it starts at the root."""
    page = head("Nobody home", "This page isn't here.", "/404.html", '<meta name="robots" content="noindex">\n')
    return page + "\n<body>\n" + bar("/404.html") + "\n" + LOST + FOOT


def whole(name, path):
    """A page kept as one file in tools/pages/. The menu, and the row of covers where it asks for one, come from here."""
    html = (ROOT / f"tools/pages/{name}.html").read_text()
    html, n = re.subn(r'<header class="bar">.*?</header>', lambda m: bar(path), html, flags=re.S)
    assert n == 1, name
    if name in FOR:
        html, n = re.subn(r'(<p class="brand">.*?)</p>', rf'\1<em class="for">{FOR[name]}</em></p>', html, count=1, flags=re.S)
        assert n == 1, name
    for p, _n, _d in APPS:
        html = re.sub(rf'(<h3 class="nm"><img src="/{p}/[^>]*>[^<]*)</h3>', rf'\1<em class="for">{FOR[p]}</em></h3>', html)
    html = html.replace("<!-- count -->", str(len(book_pages.ENGLISH)))  # so a new book never leaves an old number behind
    if name == "home":
        # The doors borrow the app pages' own drawings, so a door never looks older than the room behind it.
        def art(page, mark):
            src = (ROOT / f"tools/pages/{page}.html").read_text()
            i = src.rindex("<svg", 0, src.index(mark))
            return src[i:src.index("</svg>", i) + 6]
        lamp = re.sub(r'<[^>]*class="hit"[^>]*/>', "", art("quillby", 'class="lampart"'))
        html = html.replace("<!-- lamp -->", lamp).replace("<!-- machine -->", art("steelcut", 'id="machine"'))
        for mark in ("boat.svg", "houses.html"):  # drawn by the app pages' own scripts, kept here as plain markup
            html = html.replace(f"<!-- {mark} -->", (ROOT / "tools/art" / mark).read_text().strip())
        # The night scene uses the same boat, machine and house again. Their ids get a new name, so no id is on the page twice.
        def twin(svg):
            return re.sub(r'(\bid="|url\(#|href="#)', r'\1n-', svg)
        houses = (ROOT / "tools/art/houses.html").read_text()
        house = houses[houses.rindex('<svg class="house"'):]
        html = html.replace("<!-- boat2 -->", twin((ROOT / "tools/art/boat.svg").read_text().strip())).replace("<!-- machine2 -->", twin(art("steelcut", 'id="machine"')))
        html = html.replace("<!-- house2 -->", house[:house.index("</svg>") + 6])
        assert "2 -->" not in html
        assert "<!-- lamp" not in html and "<!-- machine" not in html
        assert html.count('class="for"') == len(APPS)
    html = html.replace('<link rel="stylesheet" href="/assets/site.css">', '<link rel="stylesheet" href="/assets/site.css">\n<script src="/assets/travel.js"></script>')
    return html.replace("<!-- covers -->", music_pages.strip()).replace("<!-- books -->", book_pages.row())


STORE = re.compile(r'<a\b(?=[^>]*href="https://(?:www\.youtube\.com|youtu\.be|open\.spotify\.com|music\.apple\.com)/)([^>]*)>(.*?)</a>', re.S)


def new_tab(html):
    """YouTube, Spotify and Apple Music open beside the site, not over it. A screen reader is told so."""
    def one(m):
        attrs, words = m.groups()
        name = re.search(r'aria-label="([^"]*)"', attrs)
        said = name[1] if name else " ".join(re.sub(r"<[^>]*>", " ", words).split())
        return f'<a{re.sub(r" aria-label=\"[^\"]*\"", "", attrs)} aria-label="{said} (new tab)" target="_blank" rel="noopener">{words}</a>'
    return STORE.sub(one, html)


def main():
    pages = {f"{path.strip('/')}/index.html".lstrip("/"): whole(name, path) for name, path in WHOLE.items()}
    pages |= {
        "privacy/index.html": legal("/privacy/", "Privacy policy"),
        "terms/index.html": legal("/terms/", "Terms of service"),
    }
    pages |= music_pages.pages(head, bar, FOOT) | book_pages.pages(head, bar, FOOT) | course_pages.pages(head, bar, FOOT)
    (ROOT / "music/songs.json").write_text(music_pages.songs_index())
    addresses = "".join(f"<url><loc>https://shellborne.dev/{rel.removesuffix('index.html')}</loc></url>\n" for rel in pages)
    (ROOT / "sitemap.xml").write_text(f'<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n{addresses}</urlset>\n')
    (ROOT / "robots.txt").write_text("User-agent: *\nAllow: /\nSitemap: https://shellborne.dev/sitemap.xml\n")
    for rel in ("index.html", "music/index.html", "books/index.html"):
        body, foot = pages[rel].rsplit("</main>", 1)
        pages[rel] = body + signup.signup() + "</main>" + foot.replace("</body>", signup.SCRIPT + "\n</body>")
    pages = {rel: signup.links(rel, html) for rel, html in pages.items()}
    pages["404.html"] = signup.links("404.html", lost())  # after the sitemap: it is not a place to visit
    for rel, html in pages.items():
        assert "—" not in html and "–" not in html, rel
        out = ROOT / rel
        out.parent.mkdir(parents=True, exist_ok=True)
        out.write_text(new_tab(html))
    print("wrote", len(pages), "pages")


if __name__ == "__main__":
    main()
