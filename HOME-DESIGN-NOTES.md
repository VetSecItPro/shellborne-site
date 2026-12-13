# shellborne.dev Home Page Redesign: Design Notes (Gemini, Round 1)

## Concept in two sentences

Every piece of work on shellborne.dev exists at two resolutions, so the home page turns the seam from a single hero wordmark trick into a calibrated darkroom workbench that runs through the tools themselves. Visitors can pull a pearl-edged seam across both the monumental `shellborne` title and a live dual-resolution specimen stage that wipes directly between real shipped screenshots and the raw build architecture underneath.

## Sections and motion

### 1. Calibrated Aperture Hero (`#hero-seam`)
- **Structure:** Full-width `shellborne` wordmark as the real semantic `<h1>` (removing the tiny `shellborne.dev` eyebrow), topped by a full-width 00-100 hairline calibration ruler with a pearl-tipped index needle (`#hero-needle`) that tracks `--x` pixel-for-pixel, and paired with a compact factual ledger (`346 songs, 22 albums`, `29 books, Mac + iOS`, `3 journal entries`, `3 open questions`) plus preset controls (`all raw`, `at the gap`, `all finished`) and primary/secondary jumps.
- **Typographic drafting plate:** On the raw left side (`Redaction 100`), faint 1 px drafting gridlines plus cap-height (`R100`), midline, and baseline (`base`) registration hairlines sit inside the exact same `clip-path` as the raw word. Pulling the seam left erases the drafting lines as the finished `Redaction` serif emerges.
- **Motion:**
  - **Opening Seam glide:** Once fonts load, if the visitor has not touched the handle and `prefers-reduced-motion` is off, the seam starts at `100%` raw and eases to the dynamically measured optical gap between `shell` and `borne` over `1350 ms` (quartic ease-out). Under reduced motion, it jumps straight to the gap.
  - **Seam drag and presets:** Pointer capture drag (`touch-action: pan-y` to preserve mobile vertical scroll), keyboard slider (`ArrowLeft/Right/Up/Down`, `Shift+Arrow` for 10% jumps, `Home`, `End`), double-click on the grip to snap to the gap, and `440 ms` settle on preset clicks.
  - **Pearl:** The conic blend (`--nacre`) lives strictly on thin edges: the 2 px seam line, the 2 px grip rim, the 2 px ruler needle, and the 1.5 px border on active chips.

### 2. Dual-Resolution Specimen Workbench (`#workbench`)
- **Structure:** A two-zone interactive workstation pairing a 4-tool selector rail (`role="tablist"`) with a live `16:10` specimen stage (`#specimen-seam`). Each rail item sets its title in the Redaction cut matching its real stage (`Lyric Studio` and `Novel Studio` in finished `Redaction`, `SteelCut` in `Redaction 50`, `Lab` in `Redaction 100`), shows verified counts and start dates, and includes both a tab button to inspect the tool in place and a direct footer link to the full app page.
- **Inside the seam stage:**
  - **Finished side (right):** Full-bleed real screenshots for `Lyric Studio` (`Editor` and `Player` view switcher) and `Novel Studio` (`Library`, `Workbench`, `Names`, and `Audiobook` view switcher). For `SteelCut`, an honest architectural pipeline and separate-voice-tracks plate (respecting the page rule that screenshots will come from a demo episode, never from a guest's recording). For `Lab`, a right-aligned 4-step `Resolve` ladder (`100`, `50`, `20`, `finished`) and a 2.5 px hollow pearl material ring.
  - **Raw side (left):** A darkroom build sheet on Shell black with subtle 32 px drafting lines containing only verified mechanics from each tool's page (Demucs/ffmpeg/libass pipeline and "ask the recording first" for Lyric Studio; the 5-step Copy-first/Keep-Revert/paragraph-guard loop for Novel Studio; the dated Dec 10-12 build log and measured sandbox checks for SteelCut; the three dated Lab questions and answers).
- **Motion:**
  - **Specimen Seam:** Identical pointer/touch/keyboard physics as the hero seam (`440 ms` settle on `raw`, `split`, `shipped` presets). Switching tools triggers a subtle 9% settle nudge across the seam (skipped under reduced motion) so the dual-resolution wipe registers immediately. Picking a new screenshot while parked near 100% raw glides the seam back to `36%` so the screenshot appears.
  - **Active rail edge:** Active tool row sits on `Raised` with a 3 px left app-accent bar and a 1.5 px pointer-reactive pearl outer edge.

### 3. Field Notes (`#field-notes`)
- **Structure:** Five dated real entries from `SteelCut`, `Novel Studio`, and `Lyric Studio`, newest first, bringing the "learning stage" directly onto the home page alongside the tool showcase. Each row puts date and app-accent chip on the left and the stage-cut Redaction heading, summary, and links on the right.
- **Motion:**
  - **One-shot Resolve (Brand DNA 520 ms in 3 steps):** An `IntersectionObserver` triggers once when the SteelCut entries scroll into view. `Trying to break it` (`2026-12-12`) steps `Redaction 100 -> 50 -> 20 -> Redaction` in `520 ms`; `Every step a command first` (`2026-12-11`) stops at `Redaction 20`; `A separate track for every voice` (`2026-12-10`) stops at `Redaction 50`. Under `prefers-reduced-motion`, headings render directly in their resting cuts.
  - **Open note (Brand DNA 260 ms, 8 px from the side):** Three entries include an expandable failure/fix note button (`aria-expanded`) whose Raised drawer with a 2 px left app-accent edge slides in `8 px` horizontally over `260 ms`.

### 4. Operating Rules and Closing Lab Strip
- **Structure:** Three architectural rule cards grounded in verified tool behavior (`Local first, owned outright`, `The agent proposes, the owner decides`, `Measured, not assumed`), followed by a full-width Lab invitation bar topped by a single 2 px pointer-reactive pearl hairline.
- **Motion:** Inline mini Redaction switcher (`100`, `50`, `20`, `shipped`) on `Born in the shell` so visitors can test the resolution ladder right before clicking into `/lab/`, plus Lift (`3 px` translate + accent edge shadow) on the outline CTA and Mark (`150 ms` left-to-right underline) on text links.

## Ideas I liked but did not build

1. **Linked vertical seam running down the entire viewport:** A single continuous 2 px pearl line bisecting the entire page from header to footer so one drag shifted every band simultaneously. I held back because a global vertical split makes reading multi-column prose and field notes tiring, and breaks down quickly at 390 px. Keeping two independent seams (hero wordmark + specimen stage) proved much more readable and tactile.
2. **Canvas-rendered acoustic waveform scrub for Lyric Studio / SteelCut:** Drawing a real interactive audio waveform on `<canvas>` in the SteelCut specimen plate that scrubbed captions as you dragged the seam. I skipped it because we have no real demo audio file in the repo yet and faking audio data would bend the "honest terminal, facts only" rule.
3. **Scroll-linked continuous resolution scrub on the hero wordmark:** Stepping `shellborne` from finished down to `Redaction 100` as you scrolled away from the hero. I skipped it so the hero respects the visitor's own drag position and avoids anything adjacent to scroll hijacking.
4. **Full-screen lightbox for the app screenshots:** Useful for inspecting small UI details in Novel Studio's `Names` and `Audiobook` views, but adding modal focus trapping on the home page felt heavier than sending interested readers straight to `/lyric-studio/` and `/novel-studio/` where the full-width figures already live.

## What I would want Claude and Codex's help with in Round 2

1. **Rethinking the Raw layer's legibility at 42% split:** In the dual-resolution specimen stage, clipping a full-width text build sheet at `42%` naturally slices lines mid-sentence until the visitor drags right. That creates a strong physical urge to pull the handle, which is good, yet I would love Codex and Claude's perspective on whether the Raw layer should stay full-width (rewarding the drag) or use a tighter left-weighted blueprint layout so the key facts still read cleanly even before the first drag.
2. **Mobile workbench ordering and density:** At 390 px, stacking all 4 tool cards above the specimen stage means a phone visitor taps a card and has to scroll down slightly to see the stage update (or we could smoothly scroll the stage into view on tap, or use a compact 2x2 or horizontal pill selector on narrow screens). I would love to merge our best mobile ergonomics here.
3. **SteelCut's visual presence without screenshots:** Right now SteelCut's shipped plate uses a CSS/HTML multi-track diagram and 8-stage pipeline. If either of you has an even sharper visual grammar for an in-development tool that deliberately withholds guest screenshots, I want to see it.
4. **Copy tightening and hierarchy calibration:** With four bands now on the home page (Hero, Specimen Workbench, Field Notes, Operating Rules + Lab Strip), let us audit total page length together and decide whether Field Notes and Operating Rules should stay separate bands or tighten into one sharper editorial ledger so the home page stays punchy and fast to scan.
