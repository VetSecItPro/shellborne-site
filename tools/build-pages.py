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
