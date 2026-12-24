#!/usr/bin/env python3
"""Build shellborne.dev's pages from one shared head, bar and footer.

Run from the repo root: python3 tools/build-pages.py
Writes index.html, one folder per app, privacy/ and terms/ (generic legal pages, operator 2026-12-12).
"""
import pathlib
import re

ROOT = pathlib.Path(__file__).resolve().parent.parent
NAV = [("/", "Home"), ("/vocalina/", "Vocalina"), ("/quillby/", "Quillby"), ("/steelcut/", "SteelCut"), ("/ferry/", "Ferry"),
       ("/ripcord/", "Ripcord"), ("/porchlight/", "Porchlight")]
# Pages drawn as one file each in tools/pages/; only the menu is shared with them.
WHOLE = {"home": "/", "vocalina": "/vocalina/", "quillby": "/quillby/", "ferry": "/ferry/", "ripcord": "/ripcord/", "porchlight": "/porchlight/"}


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
{extra_head}</head>"""


def bar(path):
    links = "".join(f'<a href="{h}"{" aria-current=\"page\"" if h == path else ""}>{t}</a>' for h, t in NAV)
    return f"""<header class="bar"><a class="home" href="/"><img src="/mark/shellborne-mark.svg" alt="" width="30" height="30">shellborne</a>
<nav aria-label="Site">{links}</nav></header>"""


FOOT = """<footer class="foot"><span>shellborne.dev, built and used by Anouar Bencheqroun, founder of <a href="https://steelmotionllc.com">Steel Motion LLC</a>. Personal tools, not a commercial service.</span>
<nav aria-label="Legal"><a href="/privacy/">Privacy</a><a href="/terms/">Terms</a></nav></footer>
<script src="/assets/site.js"></script>
</body></html>
"""


def page(path, title, desc, body, app=None, extra_head="", extra_foot="", page_id=None):
    attrs = ""
    if app:
        attrs += f' data-app="{app}"'
    if page_id:
        attrs += f' data-page="{page_id}"'
    foot = FOOT.replace("</body>", f"{extra_foot}</body>") if extra_foot else FOOT
    return head(title, desc, path, extra_head) + f"\n<body{attrs}>\n" + bar(path) + "\n<main>\n" + body + "\n</main>\n" + foot


STEEL = """<section class="band">
  <div class="apphead"><div><p class="stage">steelcut, in development</p><h1>steel<span class="r">cut</span></h1></div>
  <div><p class="lead">A podcast and video studio for one Mac, with its build journal here.</p>
  <p class="dim">By Anouar Bencheqroun, founder of <a href="https://steelmotionllc.com">Steel Motion LLC</a>.</p></div></div>
</section>
<section class="band">
  <h2>Why it exists</h2>
  <ul>
    <li>I host a show recorded over Zoom, and I wanted the editing, clips, captions and graphics done in one app on my own Mac.</li>
    <li>SteelCut takes a recording and hands back the finished episode, its clips and captions, rendered on my own Mac, with nothing uploaded on the way.</li>
    <li>One rule runs through it: the AI proposes, the host decides. Every proposed cut and clip waits for the host to accept it.</li>
  </ul>
</section>
<section class="band">
  <h2>Build journal</h2>
  <p class="dim">Newest first. The titles get rougher the further back you go.</p>
  <div class="journal">
    <article class="entry"><time datetime="2026-12-12">2026-12-12</time><div><h3>Trying to break it</h3><ul>
      <li>Three separate AI reviews of the whole app: one for security holes, one for bugs no test covered, one for code to cut. Every fix shipped with a test shown failing without it.</li>
      <li>The assistant built into the app reads words other people wrote, so it now runs in a sandbox: no network for its commands, no writes outside the library, raw recordings untouchable. Each of those was measured, not assumed.</li>
      <li>One reviewer's suggested fix would have switched a protection off. Measuring it is what caught that.</li></ul></div></article>
    <article class="entry s20"><time datetime="2026-12-11">2026-12-11</time><div><h3>Every step a command first</h3><ul>
      <li>Import, transcription on the Mac's Neural Engine, audio cleanup, cut proposals, a 4K render, a quality check, clips and a guest kit each became a tested command before any screen existed.</li>
      <li>Then the app around them: one stage per step, from the source tracks to delivery, with keyboard keys for the decisions a host makes most.</li></ul></div></article>
    <article class="entry s50" id="separate-tracks"><time datetime="2026-12-10">2026-12-10</time><div><h3>A separate track for every voice</h3><ul>
      <li>The repository started, and a real test call went through Zoom with a separate audio track for each person.</li>
      <li>Separate tracks are what make editing by text possible: every word knows who said it and when.</li></ul></div></article>
  </div>
  <p class="dim">New entries as the work ships. Screenshots will come from a demo episode, never from a guest's recording.</p>
</section>"""

PRIVACY = """<h1>Privacy policy</h1>
<p class="dim">Applies to shellborne.dev and the tools listed on it. Last updated December 12, 2026.</p>
<h2>What this covers</h2>
<p>This policy covers shellborne.dev and the personal tools listed on it, which are built and operated by their owner. The tools are not offered to the public as a service.</p>
<h2>Information the tools use</h2>
<p>Each tool uses only the information needed to do its job, such as files, recordings or text given to it, and data from accounts its owner connects. Information is used to provide the tool's features and for no other purpose. It is not sold, and it is not used for advertising.</p>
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


def whole(name, path):
    """A page kept as one file in tools/pages/. A new page in NAV reaches its menu too."""
    html = (ROOT / f"tools/pages/{name}.html").read_text()
    html, n = re.subn(r'<header class="bar">.*?</header>', lambda m: bar(path), html, flags=re.S)
    assert n == 1, name
    return html


def main():
    pages = {f"{path.strip('/')}/index.html".lstrip("/"): whole(name, path) for name, path in WHOLE.items()}
    pages |= {
        "steelcut/index.html": page("/steelcut/", "SteelCut", "SteelCut build journal: a podcast and video studio for one Mac.", STEEL, app="steelcut"),
        "privacy/index.html": legal("/privacy/", "Privacy policy"),
        "terms/index.html": legal("/terms/", "Terms of service"),
    }
    for rel, html in pages.items():
        assert "—" not in html and "–" not in html, rel
        out = ROOT / rel
        out.parent.mkdir(parents=True, exist_ok=True)
        out.write_text(html)
    print("wrote", ", ".join(pages))


if __name__ == "__main__":
    main()
