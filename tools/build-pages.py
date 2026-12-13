#!/usr/bin/env python3
"""Build shellborne.dev's pages from one shared head, bar and footer.

Run from the repo root: python3 tools/build-pages.py
Writes index.html, lyric-studio/, steelcut/, lab/, brand/, privacy/ and terms/ (generic legal pages, operator 2026-12-12).
"""
import pathlib
import re

ROOT = pathlib.Path(__file__).resolve().parent.parent
NAV = [("/", "Home"), ("/lyric-studio/", "Lyric Studio"), ("/steelcut/", "SteelCut"), ("/lab/", "Lab"), ("/brand/", "Brand")]


def head(title, desc, path):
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
</head>"""


def bar(path):
    links = "".join(f'<a href="{h}"{" aria-current=\"page\"" if h == path else ""}>{t}</a>' for h, t in NAV)
    return f"""<header class="bar"><a class="home" href="/"><img src="/mark/shellborne-mark.svg" alt="" width="30" height="30">shellborne</a>
<nav aria-label="Site">{links}</nav></header>"""


FOOT = """<footer class="foot"><span>shellborne.dev, built and used by Anouar Bencheqroun, founder of <a href="https://steelmotionllc.com">Steel Motion LLC</a>. Personal tools, not a commercial service.</span>
<nav aria-label="Legal"><a href="/privacy/">Privacy</a><a href="/terms/">Terms</a></nav></footer>
<script src="/assets/site.js"></script>
</body></html>
"""


def seam(sid, word, split=5, raw_label="how it was made", fin_label="how it shipped"):
    # Both cuts get the same box for the first part, wide enough for the pixel cut plus a gap, so the second part
    # starts at the same x in both and the seam can rest in the gap without clipping a letter.
    parts = f'<span class="a">{word[:split]}</span><span class="b">{word[split:]}</span>'
    return f"""<div class="seam" id="{sid}">
  <div class="word" aria-hidden="true">{parts}</div><div class="word raw" aria-hidden="true">{parts}</div><div class="cut"></div>
  <div class="grip" role="slider" tabindex="0" aria-label="Seam between {raw_label} and {fin_label}" aria-valuemin="0" aria-valuemax="100" aria-valuenow="100">&lt;&gt;</div>
  <span class="tag l">{raw_label}</span><span class="tag r">{fin_label}</span>
</div>"""


def page(path, title, desc, body, app=None):
    attr = f' data-app="{app}"' if app else ""
    return head(title, desc, path) + f"\n<body{attr}>\n" + bar(path) + "\n<main>\n" + body + "\n</main>\n" + FOOT


HOME = f"""<section class="band">
  <h1 class="dim" style="font:400 18px var(--sans);margin-bottom:6px">shellborne.dev</h1>
  {seam("home-seam", "shellborne")}
  <div class="grid">
    <p class="lead"><strong>I build my own tools with AI coding agents, and this is where they live.</strong> Lyric Studio is in use, SteelCut has a dated build journal of what broke and what changed, and the lab holds small experiments.</p>
    <div class="needs-js"><p class="dim" style="font-size:15px">Drag the word to compare two cuts of the same typeface, or focus the handle and use the arrow keys.</p>
      <div class="chips"><button class="chip" data-seam="home-seam" data-x="100">all raw</button><button class="chip" data-seam="home-seam" data-x="50">half way</button><button class="chip" data-seam="home-seam" data-x="0">all finished</button></div></div>
  </div>
</section>
<section class="band" aria-labelledby="tools">
  <h2 id="tools">The tools</h2>
  <p class="lead">I use each of them myself, on my own computer and my own accounts. None is offered to the public.</p>
  <div class="apps">
    <a class="app" href="/lyric-studio/" style="--c:#E07A8E"><span class="stage">in use</span><h3>Lyric Studio</h3>
      <p>Times song lyrics to the audio and renders lyric videos for my own music, prepares the artwork and song pages, and manages the videos on my own YouTube channel.</p><span class="go">Read more</span></a>
    <a class="app" href="/steelcut/#separate-tracks" style="--c:#D8B26A"><span class="stage">in development</span><h3>SteelCut</h3>
      <p>A podcast and video studio for one Mac: editing, captions, clips and graphics for my own show, rendered on my own computer, with nothing uploaded on the way.</p><span class="go">Dec 10: a separate track for every voice</span></a>
    <a class="app" href="/lab/" style="--c:#CFE3D6"><span class="stage">ongoing</span><h3>Lab</h3>
      <p>Small live experiments on this site: the seam above, type that resolves, the pearl that follows your pointer. Each states its question.</p><span class="go">Open the lab</span></a>
  </div>
</section>"""

LYRIC = """<section class="band">
  <div class="apphead"><div><p class="stage">lyric studio, in use</p><h1>lyric <span class="r">studio</span></h1></div>
  <p class="lead">Lyric Studio times my song lyrics to the audio and renders the lyric videos for my own music, on my own Mac.</p></div>
</section>
<section class="band">
  <h2>What it does</h2>
  <ul>
    <li>Times each line of the lyrics to the track and renders the lyric video.</li>
    <li>Prepares the album artwork and the song pages.</li>
    <li>With my permission, manages the videos on my own YouTube channel through the YouTube Data API: titles, descriptions, thumbnails, playlists and visibility.</li>
  </ul>
</section>"""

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

LAB = """<section class="band">
  <div class="apphead"><div><p class="stage">lab, ongoing</p><h1>the <span class="r">lab</span></h1></div>
  <p class="lead">Small experiments that run on this site. Each one states its question and what would count as an answer.</p></div>
</section>
<section class="band"><div class="grid">
  <article class="exp"><time datetime="2026-12-12">2026-12-12</time><p class="q">Can one gesture show both the finished work and how it was made?</p>
    <p>The seam on the home page. Drag it and the same word changes from the raw pixel cut to the finished serif. An answer: people pull it without being told, and the journal behind each app gets read.</p>
    <a href="/">Try it on the home page</a></article>
  <article class="exp"><time datetime="2026-12-12">2026-12-12</time><p class="q">Can type say how finished something is?</p>
    <div class="ladder"><div><span>Redaction 100, raw</span><b style="font-family:var(--raw)">shellborne</b></div><div><span>Redaction 50, in progress</span><b style="font-family:var(--r50)">shellborne</b></div><div><span>Redaction 20, nearly there</span><b style="font-family:var(--r20)">shellborne</b></div><div><span>Redaction, shipped</span><b>shellborne</b></div></div>
    <label for="res" class="dim">Typeface resolution</label><input id="res" type="range" min="0" max="3" step="1" value="1" style="accent-color:#E07A8E;height:44px">
    <output id="resOut" for="res" class="mono"></output><p id="resWord" style="font-size:clamp(32px,5vw,60px);line-height:1;margin:0">A cut left one word hanging</p></article>
  <article class="exp"><time datetime="2026-12-12">2026-12-12</time><p class="q">Can a color behave like a material?</p>
    <p>Pearl is the inside of a shell. Here it is a conic blend whose angle follows your pointer. On the site it lives on thin things, the seam and selected edges, so the question is whether the shift still reads on a 2 px line. An answer: it does on the home seam without anyone pointing it out.</p>
    <div class="disc" aria-hidden="true"></div></article>
</div></section>"""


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


def brand():
    g = (ROOT / "docs/brand/guide/index.html").read_text()
    g = g.replace('src="fonts/', 'src="/fonts/').replace("url(fonts/", "url(/fonts/").replace('mark/shellborne-mark.svg', '/mark/shellborne-mark.svg').replace('href="mark/favicon.svg"', 'href="/mark/favicon.svg"')
    # The owner's open questions stay off the public page.
    g = re.sub(r'<section class="band" id="next".*?</section>\n', "", g, flags=re.S)
    g = g.replace("Draft for the owner's review: direction proposed, not yet chosen.", "The living brand guide for this site.")
    # A way back to the site from the sidebar and the phone drawer.
    g = g.replace('<a class="brand" href="#top">', '<a class="brand" href="/">')
    g = g.replace('<ol id="navlist"></ol>', '<ol id="navlist"></ol>\n  <p class="meta"><a href="/">Back to shellborne.dev</a></p>', 1)
    g = g.replace('<ol id="drawerlist"></ol>', '<ol id="drawerlist"></ol><p style="padding:0 18px 14px"><a href="/">Back to shellborne.dev</a></p>', 1)
    g = re.sub(r'<meta name="sm-number"[^>]*>\n<meta name="sm-version"[^>]*>\n<meta name="sm-date"[^>]*>\n', "", g)
    g = g.replace("<title>Shellborne Brand</title>", "<title>Brand · shellborne</title>")
    g = g.replace('<meta name="claude:search"', '<meta name="description"')
    return g


def main():
    pages = {
        "index.html": page("/", "shellborne", "Tools I build with AI coding agents: Lyric Studio, the SteelCut build journal and small experiments.", HOME),
        "lyric-studio/index.html": page("/lyric-studio/", "Lyric Studio", "Lyric Studio times lyrics to the audio and renders lyric videos for my own music.", LYRIC),
        "steelcut/index.html": page("/steelcut/", "SteelCut", "SteelCut build journal: a podcast and video studio for one Mac.", STEEL, app="steelcut"),
        "lab/index.html": page("/lab/", "Lab", "Small live experiments on shellborne.dev, each with its question.", LAB, app="lab"),
        "privacy/index.html": legal("/privacy/", "Privacy policy"),
        "terms/index.html": legal("/terms/", "Terms of service"),
        "brand/index.html": brand(),
    }
    for rel, html in pages.items():
        assert "—" not in html and "–" not in html, rel
        out = ROOT / rel
        out.parent.mkdir(parents=True, exist_ok=True)
        out.write_text(html)
    print("wrote", ", ".join(pages))


if __name__ == "__main__":
    main()
