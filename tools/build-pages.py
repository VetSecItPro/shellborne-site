#!/usr/bin/env python3
"""Build shellborne.dev's pages from one shared head, bar and footer.

Run from the repo root: python3 tools/build-pages.py
Writes index.html, lyric-studio/, novel-studio/, steelcut/, lab/, privacy/ and terms/ (generic legal pages, operator 2026-12-12).
"""
import pathlib
import re

ROOT = pathlib.Path(__file__).resolve().parent.parent
NAV = [("/", "Home"), ("/lyric-studio/", "Lyric Studio"), ("/novel-studio/", "Novel Studio"), ("/steelcut/", "SteelCut"), ("/lab/", "Lab")]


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


def seam(sid, word, split=5, raw_label="how it was made", fin_label="how it shipped"):
    # Both cuts get the same box for the first part, wide enough for the pixel cut plus a gap, so the second part
    # starts at the same x in both and the seam can rest in the gap without clipping a letter.
    parts = f'<span class="a">{word[:split]}</span><span class="b">{word[split:]}</span>'
    return f"""<div class="seam" id="{sid}">
  <div class="word" aria-hidden="true">{parts}</div><div class="word raw" aria-hidden="true">{parts}</div><div class="cut"></div>
  <div class="grip" role="slider" tabindex="0" aria-label="Seam between {raw_label} and {fin_label}" aria-valuemin="0" aria-valuemax="100" aria-valuenow="100">&lt;&gt;</div>
  <span class="tag l">{raw_label}</span><span class="tag r">{fin_label}</span>
</div>"""


def page(path, title, desc, body, app=None, extra_head="", extra_foot="", page_id=None):
    attrs = ""
    if app:
        attrs += f' data-app="{app}"'
    if page_id:
        attrs += f' data-page="{page_id}"'
    foot = FOOT.replace("</body>", f"{extra_foot}</body>") if extra_foot else FOOT
    return head(title, desc, path, extra_head) + f"\n<body{attrs}>\n" + bar(path) + "\n<main>\n" + body + "\n</main>\n" + foot


HOME = """<section class="band h-hero" aria-labelledby="hero-word">
  <div class="h-ruler" aria-hidden="true">
    <div class="h-ruler-scale">
      <span>00</span><span>25</span><span>50</span><span>75</span><span>100</span>
    </div>
    <div class="h-ruler-track">
      <div class="h-ruler-needle" id="hero-needle"></div>
    </div>
  </div>

  <div class="h-seam" id="hero-seam">
    <h1 class="h-word" id="hero-word"><span class="a">shell</span><span class="b">borne</span></h1>
    <div class="h-word h-word-raw" aria-hidden="true">
      <div class="h-guides">
        <span class="h-guide h-g-cap"><i>R100</i></span>
        <span class="h-guide h-g-mid"></span>
        <span class="h-guide h-g-base"><i>base</i></span>
      </div>
      <span class="a">shell</span><span class="b">borne</span>
    </div>
    <div class="h-cut" aria-hidden="true"></div>
    <div class="h-grip" role="slider" tabindex="0" aria-label="Seam between how it was made and how it shipped" aria-valuemin="0" aria-valuemax="100" aria-valuenow="38" aria-valuetext="38 percent raw">&lt;&gt;</div>
    <div class="h-seam-tags" aria-hidden="true">
      <span class="h-tag-l">how it was made</span>
      <span class="h-tag-c" id="hero-state">38% raw, 62% finished</span>
      <span class="h-tag-r">how it shipped</span>
    </div>
  </div>

  <div class="h-hero-foot">
    <div class="h-thesis">
      <p class="h-lead"><strong>I build my own tools with AI coding agents, and this is where they live.</strong> Lyric Studio and Novel Studio are in daily use, SteelCut has a dated build journal of what broke and what changed, and the lab holds small experiments.</p>
      <dl class="h-ledger" aria-label="Current counts from the site">
        <div><dt>Lyric Studio</dt><dd>346 songs, 22 albums</dd></div>
        <div><dt>Novel Studio</dt><dd>29 books, Mac + iOS</dd></div>
        <div><dt>SteelCut</dt><dd>3 journal entries</dd></div>
        <div><dt>Lab</dt><dd>3 open questions</dd></div>
      </dl>
    </div>
    <div class="h-controls needs-js">
      <p class="dim h-hint">Drag the seam across the word, or focus the handle and use the arrow keys.</p>
      <div class="chips h-presets" role="group" aria-label="Hero seam positions">
        <button type="button" class="chip" data-hseam="hero-seam" data-pos="100">all raw</button>
        <button type="button" class="chip is-active" data-hseam="hero-seam" data-pos="gap">at the gap</button>
        <button type="button" class="chip" data-hseam="hero-seam" data-pos="0">all finished</button>
      </div>
      <div class="h-jump">
        <a class="h-btn-primary" href="#workbench">Inspect the tools</a>
        <a class="h-text-link" href="#field-notes">Read field notes</a>
      </div>
    </div>
  </div>
</section>

<section class="band h-bench-band" id="workbench" aria-labelledby="tools-heading">
  <div class="h-section-head">
    <h2 id="tools-heading">The tools</h2>
    <p class="h-sub">I use each of them myself, on my own computer and my own accounts. None is offered to the public. Pull the seam on any tool to compare the finished surface with how it is built.</p>
  </div>

  <div class="h-bench" id="specimen-bench" data-active="lyric-studio">
    <div class="h-rail" role="tablist" aria-label="Tools built on shellborne.dev">
      <div class="h-tool-item is-active" data-tool="lyric-studio" style="--c:#E07A8E">
        <button type="button" class="h-tool-btn" role="tab" id="tab-lyric" aria-selected="true" aria-controls="panel-stage" data-select="lyric-studio">
          <span class="h-tool-top">
            <span class="h-tool-name">Lyric Studio</span>
            <span class="h-tool-stage">in use</span>
          </span>
          <span class="h-tool-desc">Turns a finished song and its lyric sheet into a word-synced lyric video, then publishes it.</span>
          <span class="h-tool-meta"><span>346 songs, 22 albums</span><span>2026-09-06</span></span>
        </button>
        <a class="h-tool-open" href="/lyric-studio/" aria-label="Open Lyric Studio page">Read Lyric Studio</a>
      </div>

      <div class="h-tool-item" data-tool="novel-studio" style="--c:#EBDDB5">
        <button type="button" class="h-tool-btn" role="tab" id="tab-novel" aria-selected="false" aria-controls="panel-stage" tabindex="-1" data-select="novel-studio">
          <span class="h-tool-top">
            <span class="h-tool-name">Novel Studio</span>
            <span class="h-tool-stage">in use</span>
          </span>
          <span class="h-tool-desc">My Mac app for writing novels with Claude Code, with an iPhone and iPad reader beside it.</span>
          <span class="h-tool-meta"><span>29 books, SwiftUI</span><span>2026-12-01</span></span>
        </button>
        <a class="h-tool-open" href="/novel-studio/" aria-label="Open Novel Studio page">Read Novel Studio</a>
      </div>

      <div class="h-tool-item" data-tool="steelcut" style="--c:#D8B26A">
        <button type="button" class="h-tool-btn" role="tab" id="tab-steelcut" aria-selected="false" aria-controls="panel-stage" tabindex="-1" data-select="steelcut">
          <span class="h-tool-top">
            <span class="h-tool-name h-cut-50">SteelCut</span>
            <span class="h-tool-stage">in development</span>
          </span>
          <span class="h-tool-desc">A podcast and video studio for one Mac: editing, captions, clips and graphics with nothing uploaded on the way.</span>
          <span class="h-tool-meta"><span>3 journal entries</span><span>2026-12-10</span></span>
        </button>
        <a class="h-tool-open" href="/steelcut/#separate-tracks" aria-label="Open SteelCut build journal">Read SteelCut journal</a>
      </div>

      <div class="h-tool-item" data-tool="lab" style="--c:#CFE3D6">
        <button type="button" class="h-tool-btn" role="tab" id="tab-lab" aria-selected="false" aria-controls="panel-stage" tabindex="-1" data-select="lab">
          <span class="h-tool-top">
            <span class="h-tool-name h-cut-100">Lab</span>
            <span class="h-tool-stage">ongoing</span>
          </span>
          <span class="h-tool-desc">Small live experiments on this site: the seam, type that resolves, and pearl that follows your pointer.</span>
          <span class="h-tool-meta"><span>3 open questions</span><span>2026-12-12</span></span>
        </button>
        <a class="h-tool-open" href="/lab/" aria-label="Open the Lab page">Open the lab</a>
      </div>
    </div>

    <div class="h-stage-wrap" id="panel-stage" role="tabpanel" aria-labelledby="tab-lyric" style="--c:#E07A8E">
      <div class="h-stage-bar">
        <div class="h-stage-id">
          <strong id="stage-title">Lyric Studio</strong>
          <span class="mono" id="stage-meta">started 2026-09-06 · 1,586 tests</span>
        </div>
        <div class="h-view-tabs needs-js" id="stage-views" aria-label="App screenshots">
          <button type="button" class="h-vtab is-active" data-tool="lyric-studio" data-src="/lyric-studio/lyric-studio-editor.jpg" data-alt="The Lyric Studio editor: the album's track list on the left, the video frame in the middle, the timed lyric lines on the right, and the song's waveform with every sung word along the bottom." data-cap="The editor: Keep the Fire, from Rise &amp; Break by Iron Pulse. Waveform and sung words sit under the video.">Editor</button>
          <button type="button" class="h-vtab" data-tool="lyric-studio" data-src="/lyric-studio/lyric-studio-player.jpg" data-alt="The Lyric Studio player: the album's songs on the left, the video in the middle, its timed lyrics on the right, and a strip of every song's artwork below." data-cap="The player: every song is watched end to end, with its timed lyrics beside it, before release.">Player</button>
          <button type="button" class="h-vtab" data-tool="novel-studio" data-src="/novel-studio/novel-studio-library.jpg" data-alt="The Novel Studio library: a Continue reading card for the book in progress, then every book's cover on its series shelf." data-cap="The library: 29 books on their series shelves, with Your Move, Names and Sessions one click away." hidden>Library</button>
          <button type="button" class="h-vtab" data-tool="novel-studio" data-src="/novel-studio/novel-studio-workbench.jpg" data-alt="A book open in the Workbench: 61 chapters with word counts on the left, and the chapter opening set in the book's typography." data-cap="The Workbench: 61 chapters with word counts, and the page set as the reader will see it." hidden>Workbench</button>
          <button type="button" class="h-vtab" data-tool="novel-studio" data-src="/novel-studio/novel-studio-names.jpg" data-alt="The Names index over the library: characters ranked by use with a strip of where each falls across the series." data-cap="Names: every character in a series, how often and where they appear, chapter by chapter." hidden>Names</button>
          <button type="button" class="h-vtab" data-tool="novel-studio" data-src="/novel-studio/novel-studio-audiobook.jpg" data-alt="The Audiobook panel: 40 of 40 chapters recorded, with failed transcript lines waiting for a listen and a Use take button." data-cap="Audiobook panel: 40 of 40 chapters recorded; lines that missed the script wait for a listen." hidden>Audiobook</button>
        </div>
      </div>

      <div class="h-specimen" id="specimen-seam">
        <div class="h-spec-layer h-spec-shipped">
          <div class="h-spec-pane is-visible" data-pane="lyric-studio">
            <img id="img-lyric-studio" src="/lyric-studio/lyric-studio-editor.jpg" alt="The Lyric Studio editor: the album's track list on the left, the video frame in the middle, the timed lyric lines on the right, and the song's waveform with every sung word along the bottom." width="1600" height="1000">
          </div>
          <div class="h-spec-pane" data-pane="novel-studio">
            <img id="img-novel-studio" src="/novel-studio/novel-studio-library.jpg" alt="The Novel Studio library: a Continue reading card for the book in progress, then every book's cover on its series shelf." width="1600" height="1040" loading="lazy">
          </div>
          <div class="h-spec-pane h-plate-steel" data-pane="steelcut">
            <div class="h-plate-inner">
              <div class="h-plate-top">
                <span class="h-plate-title">SteelCut · local stage pipeline</span>
                <span class="mono">no guest screenshots</span>
              </div>
              <div class="h-tracks" aria-label="Diagram of separate voice tracks and host-approved cut markers">
                <div class="h-track"><span class="mono">Track 01 · Host</span><div class="h-wave"><i style="--w:18%"></i><i style="--w:28%"></i><i class="is-cut" style="--w:11%"></i><i style="--w:34%"></i></div></div>
                <div class="h-track"><span class="mono">Track 02 · Guest</span><div class="h-wave"><i style="--w:12%"></i><i style="--w:36%"></i><i style="--w:22%"></i><i style="--w:20%"></i></div></div>
                <div class="h-track"><span class="mono">Captions · 4K</span><div class="h-wave"><i style="--w:26%"></i><i style="--w:30%"></i><i style="--w:32%"></i></div></div>
              </div>
              <ol class="h-pipe">
                <li><span>01</span>Import</li>
                <li><span>02</span>Neural Engine transcript</li>
                <li><span>03</span>Audio cleanup</li>
                <li><span>04</span>Cut proposals</li>
                <li><span>05</span>4K render</li>
                <li><span>06</span>Quality check</li>
                <li><span>07</span>Clips</li>
                <li><span>08</span>Guest kit</li>
              </ol>
              <p class="h-plate-note">One rule runs through it: the AI proposes, the host decides. Screenshots will come from a demo episode, never from a guest's recording.</p>
            </div>
          </div>
          <div class="h-spec-pane h-plate-lab" data-pane="lab">
            <div class="h-plate-inner">
              <div class="h-plate-top">
                <span class="h-plate-title">Live material &amp; resolution bench</span>
                <span class="mono">2026-12-12</span>
              </div>
              <div class="h-lab-ladder" aria-label="Four cuts of Redaction">
                <div><span class="mono">Redaction 100 · raw</span><b class="h-cut-100">Resolve</b></div>
                <div><span class="mono">Redaction 50 · in progress</span><b class="h-cut-50">Resolve</b></div>
                <div><span class="mono">Redaction 20 · nearly there</span><b class="h-cut-20">Resolve</b></div>
                <div><span class="mono">Redaction · shipped</span><b>Resolve</b></div>
              </div>
              <div class="h-pearl-bar">
                <div class="h-pearl-ring" aria-hidden="true"></div>
                <p>Pearl is a conic blend of Pearl, Celadon and Champagne whose angle follows your pointer. On this site it lives only on thin edges and the seam.</p>
              </div>
            </div>
          </div>
        </div>

        <div class="h-spec-layer h-spec-raw" aria-label="How the selected tool is built">
          <div class="h-raw-sheet is-visible" data-raw="lyric-studio">
            <div class="h-raw-head">
              <span class="h-raw-title">How Lyric Studio is built</span>
              <span class="mono">Python · Demucs · ffmpeg · libass</span>
            </div>
            <p class="h-raw-idea"><strong>The one idea:</strong> ask the recording first. Transcribe the separated vocal, then map written lines onto what was sung so an opening ad-lib never crams the verse.</p>
            <ol class="h-raw-steps">
              <li><span>01</span>Folder of song files and one lyric document</li>
              <li><span>02</span>Demucs splits vocals; sung words transcribed and timed</li>
              <li><span>03</span>Unsure lines flagged; manual fixes never overwritten</li>
              <li><span>04</span>ffmpeg + libass karaoke wipe and Instagram vertical render</li>
              <li><span>05</span>YouTube Data API publish with owner permission</li>
            </ol>
            <div class="h-raw-foot mono">
              <span>plain HTML, CSS, JS on disk</span>
              <span>nothing compiled</span>
              <span>1,586 tests</span>
            </div>
          </div>

          <div class="h-raw-sheet" data-raw="novel-studio">
            <div class="h-raw-head">
              <span class="h-raw-title">How Novel Studio keeps edits safe</span>
              <span class="mono">SwiftUI · SwiftTerm · versioned JSON</span>
            </div>
            <p class="h-raw-idea"><strong>One Studio window:</strong> each book gets its own Claude Code session, and nothing Claude changes is final until approved.</p>
            <ol class="h-raw-steps">
              <li><span>01</span>Copy first to History before every Claude command or save</li>
              <li><span>02</span>Claude edits in the book's own terminal; page follows</li>
              <li><span>03</span>Changes view shows each paragraph with Keep and Revert</li>
              <li><span>04</span>Written back through a codec with a paragraph-count guard</li>
              <li><span>05</span>Book gate check and Mac runner CI verify before merge</li>
            </ol>
            <div class="h-raw-foot mono">
              <span>draft to KDP + audiobook</span>
              <span>iCloud + Handoff</span>
              <span>internal TestFlight</span>
            </div>
          </div>

          <div class="h-raw-sheet" data-raw="steelcut">
            <div class="h-raw-head">
              <span class="h-raw-title">SteelCut build log and sandbox</span>
              <span class="mono">one Mac · Neural Engine · sandboxed</span>
            </div>
            <p class="h-raw-idea"><strong>Measured, not assumed:</strong> three separate AI reviews checked security holes, untested bugs and code to cut. Every fix shipped with a failing test first.</p>
            <ol class="h-raw-steps">
              <li><span>2026-12-10</span>Real Zoom test call with a separate audio track per voice</li>
              <li><span>2026-12-11</span>Every stage built as a tested command before any screen</li>
              <li><span>2026-12-12</span>Assistant sandbox: no network, no writes outside library</li>
              <li><span>2026-12-12</span>Raw recordings kept untouchable; protections measured</li>
            </ol>
            <div class="h-raw-foot mono">
              <span>nothing uploaded on the way</span>
              <span>host decides every cut</span>
            </div>
          </div>

          <div class="h-raw-sheet" data-raw="lab">
            <div class="h-raw-head">
              <span class="h-raw-title">Three questions running on this site</span>
              <span class="mono">each states what counts as an answer</span>
            </div>
            <ol class="h-raw-steps">
              <li><span>Q1</span>Can one gesture show both the finished work and how it was made? Answer: people pull it without being told.</li>
              <li><span>Q2</span>Can type say how finished something is? Answer: the Redaction ladder maps 100 raw to finished shipped.</li>
              <li><span>Q3</span>Can a color behave like a material? Answer: the pearl shift reads on a 2 px seam line without being pointed out.</li>
            </ol>
            <div class="h-raw-foot mono">
              <span>no frameworks</span>
              <span>self-hosted fonts</span>
              <span>dark mode only</span>
            </div>
          </div>
        </div>

        <div class="h-cut" aria-hidden="true"></div>
        <div class="h-grip" role="slider" tabindex="0" aria-label="Specimen seam between raw build sheet and finished view" aria-valuemin="0" aria-valuemax="100" aria-valuenow="42" aria-valuetext="42 percent raw build sheet">&lt;&gt;</div>
        <span class="h-spec-tag h-spec-tag-l" aria-hidden="true">raw build</span>
        <span class="h-spec-tag h-spec-tag-r" aria-hidden="true">finished</span>
      </div>

      <div class="h-stage-foot">
        <p class="dim h-stage-cap" id="stage-caption">The editor: Keep the Fire, from Rise &amp; Break by Iron Pulse. Waveform and sung words sit under the video.</p>
        <div class="h-stage-actions">
          <div class="chips needs-js" role="group" aria-label="Specimen seam positions">
            <button type="button" class="chip" data-hseam="specimen-seam" data-pos="100">raw</button>
            <button type="button" class="chip is-active" data-hseam="specimen-seam" data-pos="42">split</button>
            <button type="button" class="chip" data-hseam="specimen-seam" data-pos="0">shipped</button>
          </div>
          <a class="h-btn-primary" id="stage-cta" href="/lyric-studio/">Open Lyric Studio</a>
        </div>
      </div>
    </div>
  </div>
</section>

<section class="band h-notes-band" id="field-notes" aria-labelledby="notes-heading">
  <div class="h-section-head">
    <h2 id="notes-heading">Field notes</h2>
    <p class="h-sub">Dated entries from the build journal and real bugs that shipped with fixes. Rougher type marks earlier stages; the newest shipped entry resolves as it arrives.</p>
  </div>

  <div class="h-notes">
    <article class="h-note" style="--c:#D8B26A">
      <div class="h-note-date">
        <time datetime="2026-12-12">2026-12-12</time>
        <span class="h-note-app">SteelCut</span>
      </div>
      <div class="h-note-body">
        <h3 class="h-resolve-target" data-resolve-to="0">Trying to break it</h3>
        <p>Three separate AI reviews of the whole app: security holes, bugs no test covered, and code to cut. The built-in assistant now runs in a measured sandbox with no network, no writes outside the library, and raw recordings untouchable.</p>
        <div class="h-note-actions">
          <button type="button" class="h-note-toggle needs-js" aria-expanded="false" aria-controls="note-1">Open failure note</button>
          <a class="h-text-link" href="/steelcut/">Read SteelCut journal</a>
        </div>
        <div class="h-note-drawer" id="note-1" hidden>
          <p><strong>What measuring caught:</strong> One reviewer's suggested fix would have switched a protection off. Every fix shipped with a test shown failing without it.</p>
        </div>
      </div>
    </article>

    <article class="h-note" style="--c:#D8B26A">
      <div class="h-note-date">
        <time datetime="2026-12-11">2026-12-11</time>
        <span class="h-note-app">SteelCut</span>
      </div>
      <div class="h-note-body">
        <h3 class="h-cut-20 h-resolve-target" data-resolve-to="20">Every step a command first</h3>
        <p>Import, transcription on the Mac's Neural Engine, audio cleanup, cut proposals, a 4K render, a quality check, clips and a guest kit each became a tested command before any screen existed.</p>
        <div class="h-note-actions">
          <button type="button" class="h-note-toggle needs-js" aria-expanded="false" aria-controls="note-2">Open stage note</button>
          <a class="h-text-link" href="/steelcut/">Read SteelCut journal</a>
        </div>
        <div class="h-note-drawer" id="note-2" hidden>
          <p><strong>Around the commands:</strong> One stage per step, from the source tracks to delivery, with keyboard keys for the decisions a host makes most.</p>
        </div>
      </div>
    </article>

    <article class="h-note" style="--c:#D8B26A">
      <div class="h-note-date">
        <time datetime="2026-12-10">2026-12-10</time>
        <span class="h-note-app">SteelCut</span>
      </div>
      <div class="h-note-body">
        <h3 class="h-cut-50 h-resolve-target" data-resolve-to="50">A separate track for every voice</h3>
        <p>The repository started, and a real test call went through Zoom with a separate audio track for each person. Separate tracks make editing by text possible because every word knows who said it and when.</p>
        <div class="h-note-actions">
          <a class="h-text-link" href="/steelcut/#separate-tracks">Jump to Dec 10 entry</a>
        </div>
      </div>
    </article>

    <article class="h-note" style="--c:#EBDDB5">
      <div class="h-note-date">
        <time datetime="2026-12-01">2026-12-01</time>
        <span class="h-note-app">Novel Studio</span>
      </div>
      <div class="h-note-body">
        <h3>Two bugs fixed on the workbench</h3>
        <p>A novels tool call could hang forever waiting on a process that had already exited, and saving threw away the caret, scroll position and undo history.</p>
        <div class="h-note-actions">
          <button type="button" class="h-note-toggle needs-js" aria-expanded="false" aria-controls="note-4">Open fix note</button>
          <a class="h-text-link" href="/novel-studio/">Read Novel Studio</a>
        </div>
        <div class="h-note-drawer" id="note-4" hidden>
          <p><strong>Fixes:</strong> The runner now waits on the process's own end signal, and the editor preserves caret, scroll and undo history without jumping on unrelated updates.</p>
        </div>
      </div>
    </article>

    <article class="h-note" style="--c:#E07A8E">
      <div class="h-note-date">
        <time datetime="2026-09-06">2026-09-06</time>
        <span class="h-note-app">Lyric Studio</span>
      </div>
      <div class="h-note-body">
        <h3>Ask the recording before the lyric sheet</h3>
        <p>When a song opens with an ad-lib, a standard aligner anchors on it and crams the verse into a few seconds. Transcribing the separated vocal first lets unperformed lines fail cleanly instead of stealing time.</p>
        <div class="h-note-actions">
          <a class="h-text-link" href="/lyric-studio/">Read Lyric Studio</a>
        </div>
      </div>
    </article>
  </div>
</section>

<section class="band h-rules-band" aria-labelledby="rules-heading">
  <div class="h-section-head">
    <h2 id="rules-heading">How the tools are built</h2>
    <p class="h-sub">Three rules that hold across Lyric Studio, Novel Studio and SteelCut.</p>
  </div>
  <div class="h-rules">
    <article class="h-rule-card">
      <div class="h-rule-head"><h3>Local first, owned outright</h3><span class="h-rule-num mono">01</span></div>
      <p>Lyric Studio runs a small local Python server with nothing compiled. SteelCut renders 4K episodes on one Mac with nothing uploaded on the way. Novel Studio keeps its 29 books in their own repository behind versioned JSON.</p>
    </article>
    <article class="h-rule-card">
      <div class="h-rule-head"><h3>The agent proposes, the owner decides</h3><span class="h-rule-num mono">02</span></div>
      <p>Every SteelCut cut waits for the host. Every Novel Studio chapter copies to History before Claude edits, with paragraph Keep and Revert. Every manual timing fix in Lyric Studio stays untouched by later runs.</p>
    </article>
    <article class="h-rule-card">
      <div class="h-rule-head"><h3>Measured, not assumed</h3><span class="h-rule-num mono">03</span></div>
      <p>Lyric Studio carries 1,586 tests. Novel Studio verifies audiobook takes with speech recognition and runs its own Mac runner CI gate. SteelCut tests its assistant sandbox by measurement so a bad fix cannot turn a guard off.</p>
    </article>
  </div>

  <div class="h-lab-strip" style="--c:#CFE3D6">
    <div class="h-lab-copy">
      <h3>The lab is open</h3>
      <p class="dim">Three live experiments run directly on this site, each stating its question and what would count as an answer: the seam, the Redaction resolution ladder, and pearl as a thin-edge material.</p>
    </div>
    <div class="h-lab-ctl needs-js">
      <div class="h-mini-res">
        <p class="h-mini-word h-cut-50" id="mini-res-word">Born in the shell</p>
        <span class="mono" id="mini-res-label">Redaction 50, in progress</span>
        <div class="chips" role="group" aria-label="Preview Redaction cuts">
          <button type="button" class="chip" data-cut="100">100</button>
          <button type="button" class="chip is-active" data-cut="50">50</button>
          <button type="button" class="chip" data-cut="20">20</button>
          <button type="button" class="chip" data-cut="0">shipped</button>
        </div>
      </div>
      <a class="h-btn-outline" href="/lab/">Open the lab</a>
    </div>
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
  <figure class="shot"><img src="/novel-studio/novel-studio-workbench.jpg" alt="A book open in the Workbench: the chapter list with word counts on the left, and the chapter's title page and opening set in the book's own typography." width="1600" height="1040" loading="lazy">
    <figcaption>The Workbench: 61 chapters with their word counts, and the page as the reader will see it.</figcaption></figure>
  <figure class="shot"><img src="/novel-studio/novel-studio-names.jpg" alt="The Names index over the library: characters ranked by use, each with a strip of where it falls across the series, and every chapter it appears in." width="1600" height="1040" loading="lazy">
    <figcaption>Names: every character in a series, how often and where they appear, chapter by chapter.</figcaption></figure>
</div>
<p class="dim">Screenshots from the app itself, on the current build.</p>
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
<section class="band">
  <figure class="shot"><img src="/novel-studio/novel-studio-audiobook.jpg" alt="The Audiobook panel for a finished recording: 40 of 40 chapters recorded, the run buttons, and the lines waiting for a listen, each with the book's text, what every take actually said, and a Use take button." width="1600" height="1040" loading="lazy">
    <figcaption>The Audiobook panel. Every chapter is recorded; the few lines whose takes never matched the book wait here, with what each take actually said, for me to listen and pick one.</figcaption></figure>
</section>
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


def main():
    home_head = (
        '<link rel="preload" href="/fonts/redaction-100-latin-400-normal.woff2" as="font" type="font/woff2" crossorigin>\n'
        '<link rel="stylesheet" href="/assets/home.css">\n'
    )
    home_foot = '<script src="/assets/home.js" defer></script>\n'
    pages = {
        "index.html": page(
            "/",
            "shellborne",
            "Tools I build with AI coding agents: Lyric Studio, Novel Studio, SteelCut and small lab experiments.",
            HOME,
            extra_head=home_head,
            extra_foot=home_foot,
            page_id="home",
        ),
        "lyric-studio/index.html": page("/lyric-studio/", "Lyric Studio", "Lyric Studio turns a song and its lyric sheet into a word-synced lyric video and publishes it. 346 songs rendered across 22 albums.", LYRIC),
        "novel-studio/index.html": page("/novel-studio/", "Novel Studio", "Novel Studio: my Mac app for writing novels with Claude Code, with an iPhone and iPad reader.", NOVEL, app="novel-studio"),
        "steelcut/index.html": page("/steelcut/", "SteelCut", "SteelCut build journal: a podcast and video studio for one Mac.", STEEL, app="steelcut"),
        "lab/index.html": page("/lab/", "Lab", "Small live experiments on shellborne.dev, each with its question.", LAB, app="lab"),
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
