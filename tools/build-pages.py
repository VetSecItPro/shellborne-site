#!/usr/bin/env python3
"""Build shellborne.dev's pages from one shared head, bar and footer.

Run from the repo root: python3 tools/build-pages.py
Writes index.html, lyric-studio/, steelcut/, lab/, brand/, privacy/ and terms/ (generic legal pages, operator 2026-12-12).
"""
import pathlib
import re

ROOT = pathlib.Path(__file__).resolve().parent.parent
NAV = [("/", "Home"), ("/lyric-studio/", "Lyric Studio"), ("/novel-studio/", "Novel Studio"), ("/steelcut/", "SteelCut"), ("/lab/", "Lab"), ("/brand/", "Brand")]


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
    <p class="lead"><strong>I build my own tools with AI coding agents, and this is where they live.</strong> Lyric Studio and Novel Studio are in daily use, SteelCut has a dated build journal of what broke and what changed, and the lab holds small experiments.</p>
    <div class="needs-js"><p class="dim" style="font-size:15px">Drag the word to compare two cuts of the same typeface, or focus the handle and use the arrow keys.</p>
      <div class="chips"><button class="chip" data-seam="home-seam" data-x="100">all raw</button><button class="chip" data-seam="home-seam" data-x="50">half way</button><button class="chip" data-seam="home-seam" data-x="0">all finished</button></div></div>
  </div>
</section>
<section class="band" aria-labelledby="tools">
  <h2 id="tools">The tools</h2>
  <p class="lead">I use each of them myself, on my own computer and my own accounts. None is offered to the public.</p>
  <div class="apps">
    <a class="app" href="/lyric-studio/" style="--c:#E07A8E"><span class="stage">in use</span><h3>Lyric Studio</h3>
      <p>Turns a finished song and its lyric sheet into a lyric video where every word lights up as it is sung, then publishes it. 346 songs rendered across 22 albums.</p><span class="go">Read more</span></a>
    <a class="app" href="/novel-studio/" style="--c:#EBDDB5"><span class="stage">in use</span><h3>Novel Studio</h3>
      <p>My Mac app for writing novels with Claude Code: every book, its chapters, its terminal and its publishing pipeline in one window, with an iPhone and iPad reader beside it.</p><span class="go">Read more</span></a>
    <a class="app" href="/steelcut/#separate-tracks" style="--c:#D8B26A"><span class="stage">in development</span><h3>SteelCut</h3>
      <p>A podcast and video studio for one Mac: editing, captions, clips and graphics for my own show, rendered on my own computer, with nothing uploaded on the way.</p><span class="go">Dec 10: a separate track for every voice</span></a>
    <a class="app" href="/lab/" style="--c:#CFE3D6"><span class="stage">ongoing</span><h3>Lab</h3>
      <p>Small live experiments on this site: the seam above, type that resolves, the pearl that follows your pointer. Each states its question.</p><span class="go">Open the lab</span></a>
  </div>
</section>"""

LYRIC = """<section class="band">
  <div class="apphead"><div><p class="stage">lyric studio, in daily use</p><h1>lyric <span class="r">studio</span></h1></div>
  <div><p class="lead">Lyric Studio turns a finished song and its lyric sheet into a lyric video where every word lights up as it is sung, then helps me publish it. It runs on my own Mac.</p>
  <p class="dim">Started September 6, 2026. As of December 12: 22 albums, 346 songs rendered, the first three albums public on YouTube.</p></div></div>
</section>
<section class="band">
  <figure class="shot"><img src="/lyric-studio/lyric-studio-editor.jpg" alt="The Lyric Studio editor: the album's track list on the left, the video frame in the middle, the timed lyric lines on the right, and the song's waveform with every sung word along the bottom." width="1600" height="1000" loading="lazy">
    <figcaption>The editor. The waveform and every word the singer actually sang sit under the video; lines the machine was unsure of are flagged for me to fix by hand. <em>Keep the Fire</em>, from <em>Rise &amp; Break</em> by Iron Pulse.</figcaption></figure>
</section>
<section class="band"><div class="grid">
  <div><h2>What it does</h2><ul>
    <li>Starts an album from a folder of song files and one lyric document.</li>
    <li>Separates the vocal, transcribes what was actually sung, and times every line and word of the lyric sheet against it.</li>
    <li>Shows me the lines it is unsure of, and keeps every correction I make; a later run never overwrites them.</li>
    <li>Renders each video with a karaoke wipe that follows the voice, and makes vertical versions for Instagram.</li>
    <li>With my permission, publishes to my own YouTube channel through the YouTube Data API: titles, descriptions, thumbnails, playlists and the public day.</li>
  </ul></div>
  <div><h2>The one idea</h2>
    <p>Most tools hand the lyrics to an aligner, which has to place every line somewhere. When a song opens with an ad-lib, the aligner anchors on it and crams the verse into a few seconds.</p>
    <p>Lyric Studio asks the recording first. It transcribes the separated vocal, then maps the written lines onto what was sung, so a line that was never performed simply fails to match instead of stealing time from one that was. The recording supplies the timing; the lyric sheet supplies the words and where each line breaks.</p></div>
</div></section>
<section class="band">
  <figure class="shot"><img src="/lyric-studio/lyric-studio-player.jpg" alt="The Lyric Studio player: the album's songs on the left, the video in the middle, its timed lyrics on the right, and a strip of every song's artwork below." width="1600" height="1000" loading="lazy">
    <figcaption>The player. Every song is watched end to end, with its lyrics beside it, before it is approved for release.</figcaption></figure>
</section>
<section class="band"><div class="grid">
  <div><h2>How it is built</h2><ul>
    <li>A small Python server and plain HTML, CSS and JavaScript pages, read from disk on every request. Nothing is compiled.</li>
    <li>Vocals separated with Demucs; videos rendered with ffmpeg and libass, measuring each line's real width so it always fits.</li>
    <li>Artwork briefs are written by a Claude Code session and the images are made with Codex; I approve every one.</li>
    <li>Everything needed to rebuild any video lives in the repository: the code, the words and my timing decisions.</li>
    <li>1,586 tests. The server answers only its own page on this Mac.</li>
  </ul></div>
  <div><h2>Listen</h2>
    <p><em>Rise &amp; Break</em> by Iron Pulse, the first album made with Lyric Studio:</p>
    <ul><li><a href="https://www.youtube.com/playlist?list=PLqpyGDrXpdXGCtBDlCyHfLqJPxwV3mZCi">Lyric videos on YouTube</a></li>
    <li><a href="https://open.spotify.com/album/5lIw6K2ZEqPnCqGDpZGNWq">The album on Spotify</a></li></ul></div>
</div></section>"""

NOVEL = """<section class="band">
  <div class="apphead"><div><p class="stage">novel studio, in daily use</p><h1>novel <span class="r">studio</span></h1></div>
  <div><p class="lead">Novel Studio is my own Mac app for writing novels with Claude Code. Every book gets its own window, its own Claude Code terminal and its own publishing steps, with an iPhone and iPad reader beside it.</p>
  <p class="dim">Started December 1, 2026. Mac app plus an iPhone and iPad reader on internal TestFlight builds. Not on the App Store.</p></div></div>
</section>
<section class="band">
  <figure class="studio" aria-label="Drawing of the Novel Studio window">
    <div class="win">
      <div class="chrome"><i></i><i></i><i></i><span class="tabs"><b>Library</b><b class="on">Book one &middot; workbench <em class="busy" title="Claude is working"></em></b><b>Book two &middot; reader</b></span></div>
      <div class="panes">
        <div class="chapters"><p class="lbl">Chapters</p><span class="row"><u style="--w:82%"></u></span><span class="row"><u style="--w:64%"></u></span><span class="row on"><u style="--w:91%"></u></span><span class="row"><u style="--w:47%"></u></span><span class="row"><u style="--w:72%"></u></span><span class="ring" title="Words today against the daily goal"></span></div>
        <div class="page"><p class="lbl">The page</p><span class="ln" style="--w:96%"></span><span class="ln" style="--w:88%"></span><span class="ln" style="--w:93%"></span><div class="chg"><span class="ln" style="--w:90%"></span><span class="ln" style="--w:70%"></span><span class="acts"><b>Keep</b><b>Revert</b></span></div><span class="ln" style="--w:85%"></span><span class="ln" style="--w:60%"></span></div>
        <div class="term"><p class="lbl">Claude Code &middot; this book</p><code>&rsaquo; /draft</code><code class="d">read chapter notes and outline</code><code class="d">edited this chapter, 2 paragraphs</code><code class="ok">finished, waiting for you</code></div>
      </div>
    </div>
    <figcaption class="dim">A drawing of the Studio window: the library and two books as tabs, a chapter under review, and the book's Claude Code session.</figcaption>
  </figure>
</section>
<section class="band">
  <figure class="shot"><img src="/novel-studio/novel-studio-library.jpg" alt="The Novel Studio library: a Continue reading card for the book in progress, then every book's cover on its series shelf, with search, New Book, Your Move, Names, Sessions and Workspace along the top." width="1600" height="1040" loading="lazy">
    <figcaption>The library. 29 books on their series shelves, the book in progress up top, and search, Your Move, Names and Sessions one click away.</figcaption></figure>
</section>
<section class="band"><div class="grid shots">
  <figure class="shot"><img src="/novel-studio/novel-studio-workbench.jpg" alt="A book open in the Workbench: the chapter list with word counts on the left, and the chapter's title page set in the book's own typography. The prose is blurred." width="1600" height="1040" loading="lazy">
    <figcaption>The Workbench: 61 chapters with their word counts, and the page as the reader will see it.</figcaption></figure>
  <figure class="shot"><img src="/novel-studio/novel-studio-names.jpg" alt="The Names index over the library: characters ranked by use, each with a strip of where it falls across the series, and every chapter it appears in." width="1600" height="1040" loading="lazy">
    <figcaption>Names: every character in a series, how often and where they appear, chapter by chapter.</figcaption></figure>
</div>
<p class="dim">Screenshots from the app itself. The prose is blurred because the books are not published yet.</p>
</section>
<section class="band">
  <h2>How an edit stays safe</h2>
  <p class="dim">Claude can change any chapter. Nothing it changes is final until I say so.</p>
  <ol class="flow">
    <li><b>Copy first.</b> The chapter is saved to History before every Claude command, every save and every revert.</li>
    <li><b>Claude edits.</b> In the book's own terminal, and the page follows it to the chapter it touched.</li>
    <li><b>I decide.</b> The Changes view shows each paragraph it changed, with Keep and Revert.</li>
    <li><b>Written back safely.</b> Through the book's codec, with a paragraph-count guard that refuses a lost paragraph.</li>
    <li><b>Checked.</b> The book's own gate check runs and its findings show in the app.</li>
  </ol>
</section>
<section class="band">
  <h2>From draft to Kindle</h2>
  <div class="chips path" aria-label="The steps a book goes through"><span class="chip">draft</span><span class="chip">style lens</span><span class="chip">proof</span><span class="chip">author read</span><span class="chip">cover</span><span class="chip">pre-release</span><span class="chip">build</span><span class="chip">KDP upload</span><span class="chip">reader</span><span class="chip">audiobook</span></div>
  <p class="dim">Each step shows in the Workbench as the novels toolkit measures it, and an upload is recorded with the book.</p>
</section>
<section class="band"><div class="grid">
  <div><h2>What it does</h2><ul>
    <li><strong>One Studio window.</strong> A tab strip holds the library and every open book, each as a reader or a workbench, with a dot while its Claude session is working.</li>
    <li><strong>A terminal per book.</strong> Each book gets its own interactive Claude Code session, and past sessions can be searched and resumed where they left off.</li>
    <li><strong>Session awareness.</strong> The app knows when Claude finished or is waiting on me, and tells me even from another app.</li>
    <li><strong>Names.</strong> Every character and place in a book or a whole series, where it appears, and a strip of where it falls across the books.</li>
    <li><strong>Your Move.</strong> Every item across the books and the app that is waiting on me, in one list.</li>
  </ul></div>
  <div><h2>For the writing itself</h2><ul>
    <li>Focus mode dims every paragraph but the one I am in; typewriter scrolling keeps the line still.</li>
    <li>A words-today ring per book against a daily goal, and word targets per chapter.</li>
    <li>Find and replace across a whole book, with a preview of every change before it is written.</li>
    <li>Search the prose of every book, a series or one book, and open the reader at the paragraph.</li>
  </ul></div>
</div></section>
<section class="band"><div class="grid">
  <div><h2>The reader</h2><ul>
    <li>An iPhone and iPad reader with the real covers, series shelves and each book in its own typography.</li>
    <li>The reading place and bookmarks travel between the Mac and the phone through iCloud, and Handoff opens the same paragraph on the other device.</li>
  </ul></div>
  <div><h2>Audiobooks</h2><ul>
    <li>A recording harness rents a GPU, narrates the book line by line with a pinned text-to-speech model, checks every line against the script with speech recognition, retakes the failures, and shuts the machine down.</li>
    <li>Each series keeps one approved, frozen set of voices, reused for every book.</li>
  </ul></div>
</div></section>
<section class="band"><div class="grid">
  <div><h2>What broke</h2><ul>
    <li><strong>A tool that never came back.</strong> Running a novels tool could hang forever: the app waited for a process that had already exited. It now waits on the process's own end signal.</li>
    <li><strong>Save that forgot where I was.</strong> Saving threw away the caret, the scroll position and the undo history. Fixed, with the editor no longer jumping back to the caret on unrelated updates.</li>
  </ul></div>
  <div><h2>How it is built</h2><ul>
    <li>A native SwiftUI app, dark only, with the terminal built on SwiftTerm.</li>
    <li>The books live in their own repository; the app and the books talk through versioned JSON, so neither breaks the other.</li>
    <li>Its own CI runs on a Mac runner, and the main branch accepts only squash-merged changes that pass its gate check.</li>
  </ul></div>
</div></section>"""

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
    # The public page shows the visual identity; writing rules and working sections stay private.
    for sid in ("voice", "use", "next"):
        g, n = re.subn(r'<section class="band" id="%s".*?</section>\n' % sid, "", g, flags=re.S)
        assert n == 1, sid
    # A way back to the site from the sidebar and the phone drawer.
    g = g.replace('<a class="brand" href="#top">', '<a class="brand" href="/">')
    g = g.replace('<ol id="navlist"></ol>', '<ol id="navlist"></ol>\n  <p class="meta"><a href="/">Back to shellborne.dev</a></p>', 1)
    g = g.replace('<ol id="drawerlist"></ol>', '<ol id="drawerlist"></ol><p style="padding:0 18px 14px"><a href="/">Back to shellborne.dev</a></p>', 1)
    g = re.sub(r'<meta name="sm-number"[^>]*>\n<meta name="sm-version"[^>]*>\n<meta name="sm-date"[^>]*>\n', "", g)
    g = g.replace("<title>Shellborne Brand Guide</title>", "<title>Brand · shellborne</title>")
    g = g.replace('<meta name="claude:search"', '<meta name="description"')
    return g


def main():
    pages = {
        "index.html": page("/", "shellborne", "Tools I build with AI coding agents: Lyric Studio, the SteelCut build journal and small experiments.", HOME),
        "lyric-studio/index.html": page("/lyric-studio/", "Lyric Studio", "Lyric Studio turns a song and its lyric sheet into a word-synced lyric video and publishes it. 346 songs rendered across 22 albums.", LYRIC),
        "novel-studio/index.html": page("/novel-studio/", "Novel Studio", "Novel Studio: my Mac app for writing novels with Claude Code, with an iPhone and iPad reader.", NOVEL, app="novel-studio"),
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
