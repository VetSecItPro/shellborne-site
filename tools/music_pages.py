"""The music pages: /music/, one page per band, one per album.

Everything about an album comes from tools/music.json, which 22.music-videos writes
(scripts/publish/music_pages.py) with the covers and the song excerpts. Only the words around it live here.
"""
import datetime
import html
import json
import pathlib

ROOT = pathlib.Path(__file__).resolve().parent.parent
DATA = json.loads((ROOT / "tools/music.json").read_text())
BANDS = {b["path"]: b for b in DATA["bands"]}
ALBUMS = [a for b in DATA["bands"] for a in b["albums"]]
SONGS = sum(len(a["songs"]) for a in ALBUMS)
STORES = (("youtube", "YouTube"), ("spotify", "Spotify"), ("apple", "Apple Music"))
CSS = '<link rel="stylesheet" href="/assets/music.css">\n'

WORDS = {
    "iron-pulse": {
        "short": "Big guitars, two singers, and albums that tell one story from the first song to the last.",
        "long": ["Iron Pulse is the loud one. Two people sing it. Elias Vale brings the gravel, Ari Solenne brings the clear air, and a lot of the time they're not singing with each other, they're singing at each other.",
                 "I don't make loose songs for this band. Every album is one story, start to finish. If you only try one thing, play a record in order."],
        "crew": [("ari", "Ari Solenne", "Sings"), ("elias", "Elias Vale", "Sings, plays guitar"), ("kade", "Kade Mercer", "Guitar"), ("lio", "Lio Verden", "Bass"), ("rhett", "Rhett Olin", "Drums")],
    },
    "other-life": {
        "short": "The other half of my head. Hard rock in French, with quieter rooms and the same amount of trouble.",
        "long": ["Other Life is what happens when I think in French. Adrien Corren and Anaïs Ardent share the microphone. It can sit very still for a minute, and then it doesn't.",
                 "You don't need the French to feel it. But every lyric video shows the words as they're sung, so it's not a bad way to learn some."],
        "long_fr": ["Other Life, c'est ce qui arrive quand je pense en français. Adrien Corren et Anaïs Ardent se partagent le micro. Ça peut rester très calme pendant une minute, et puis plus du tout.",
                    "Et si le français n'est pas votre langue, chaque vidéo affiche les paroles au moment où elles sont chantées. Il y a pire façon d'apprendre."],
        "crew": [],
    },
}


def e(text):
    return html.escape(str(text), quote=True)


def day(iso):
    d = datetime.date.fromisoformat(iso)
    return f"{d:%B} {d.day}, {d.year}"


def url(a):
    return f"/music/{a['band']}/{a['path']}/"


def cover(a, small=True, alt="", extra=""):
    side = 360 if small else 800
    return f'<img src="/music/covers/{a["path"]}{"-s" if small else ""}.webp" alt="{e(alt)}" width="{side}" height="{side}"{extra}>'


def out(link, name, what):
    return f'<a class="to-{name.split()[0].lower()}" href="{e(link)}" aria-label="{e(what)} on {name}">{name}</a>'


def stores(links):
    """Buttons for the places that have it, each in its own color. A place that doesn't is not mentioned."""
    return "".join(f'<a class="btn to-{n.split()[0].lower()}" href="{e(u)}">{n}</a>' for n, u in links if u)


def sleeve(a):
    count = len(a["songs"])
    return f"""<li><a class="sleeve" href="{url(a)}" style="--c:{a['color']}"><span class="art"><i class="wax" aria-hidden="true"></i>{cover(a, extra=' loading="lazy"')}</span><b>{e(a['title'])}</b><small>{day(a['released'])[-4:] + ', ' if a['released'] else ''}{count} songs</small></a></li>"""


ARM = """<svg class="arm" viewBox="0 0 1160 1000"><defs><linearGradient id="tube" x1="0" x2="1"><stop offset="0" stop-color="#6f655e"/><stop offset=".28" stop-color="#fffaf3"/><stop offset=".55" stop-color="#b7aba0"/><stop offset="1" stop-color="#4b433e"/></linearGradient><linearGradient id="shell" x1="0" x2="1"><stop offset="0" stop-color="#4a423d"/><stop offset=".35" stop-color="#2a2421"/><stop offset="1" stop-color="#120e0d"/></linearGradient><radialGradient id="cap" cx=".35" cy=".3"><stop offset="0" stop-color="#fff8ee"/><stop offset=".5" stop-color="#a2968c"/><stop offset="1" stop-color="#3b3430"/></radialGradient></defs>
<g transform="translate(985 205)"><g id="arm"><g class="shade" transform="translate(13 20)"><path d="M0-110V330C0 400 62 420 62 465C62 492 45 505 33 535L10 600" fill="none" stroke="#000" stroke-width="17" stroke-linecap="round" stroke-linejoin="round" opacity=".42"/><rect x="-27" y="-150" width="54" height="66" rx="8" opacity=".4"/></g>
<path d="M0-88V-40" stroke="url(#tube)" stroke-width="15"/><rect x="-29" y="-152" width="58" height="66" rx="8" fill="url(#shell)"/><path d="M-29-138h58M-29-131h58M-29-124h58" stroke="#fff" stroke-opacity=".1" stroke-width="2"/><rect x="-29" y="-103" width="58" height="17" rx="3" fill="#d8ccc0"/><path d="M-22-103v8M-15-103v12M-8-103v8M-1-103v12M6-103v8M13-103v12M20-103v8" stroke="#2a2421" stroke-width="2"/><path d="M-25-148v56" stroke="#fff" stroke-opacity=".28" stroke-width="3"/>
<path d="M0-40V330C0 400 62 420 62 465C62 492 45 505 33 535" fill="none" stroke="#2f2825" stroke-width="16"/><path d="M0-40V330C0 400 62 420 62 465C62 492 45 505 33 535" fill="none" stroke="#a89c92" stroke-width="13"/><path d="M-2.500-40V331C-2.500 402 59 422 59 465C59 490 43 502 31 532" fill="none" stroke="#fffaf3" stroke-width="3.500"/><path d="M4-40V329C4 398 66 418 66 465C66 494 49 508 37 536" fill="none" stroke="#574e48" stroke-width="3"/>
<g transform="translate(0 625) rotate(20)"><rect x="-13" y="-108" width="26" height="22" rx="4" fill="url(#cap)"/><path d="M-13-103h26M-13-97h26M-13-91h26" stroke="#2a2421" stroke-opacity=".6" stroke-width="1.500"/><path d="M-17-88H17L25-60V4Q25 11 18 11H-18Q-25 11-25 4V-60Z" fill="url(#shell)" stroke="#6d6058" stroke-width="1.500"/><path d="M-20-58V3" stroke="#fff" stroke-opacity=".25" stroke-width="2.500"/><path d="M-9-70V-34M9-70V-34" stroke="#070505" stroke-width="7" stroke-linecap="round"/><circle cx="-9" cy="-46" r="5.500" fill="url(#cap)"/><circle cx="9" cy="-46" r="5.500" fill="url(#cap)"/><path d="M-12-46h6M6-46h6" stroke="#1c1715" stroke-width="1.500"/><rect x="-17" y="-20" width="34" height="33" rx="4" fill="var(--c)"/><path d="M-17-12H17" stroke="#000" stroke-opacity=".35" stroke-width="2"/><path d="M-10-4H10M-10 2H10" stroke="#fff" stroke-opacity=".5" stroke-width="2"/><path d="M-3 13 0 22 3 13" fill="#efe6d8"/><path d="M25-24C42-26 52-16 66-34" fill="none" stroke="#2f2825" stroke-width="8" stroke-linecap="round"/><path d="M25-24C42-26 52-16 66-34" fill="none" stroke="#d9cdc2" stroke-width="5" stroke-linecap="round"/></g>
<circle r="47" fill="#0d0a09"/><circle r="43" fill="url(#cap)"/><circle r="33" fill="#1f1a18"/><circle r="32" fill="none" stroke="#fff" stroke-opacity=".18" stroke-width="2"/><rect x="-14" y="-44" width="28" height="88" rx="6" fill="url(#shell)"/><circle r="13" fill="url(#cap)"/><path d="M-6 0H6" stroke="#1c1715" stroke-width="2.500"/><circle cy="-34" r="4" fill="url(#cap)"/><circle cy="34" r="4" fill="url(#cap)"/></g></g></svg>"""


def deck(a):
    """The turntable. The shop puts any record on it, an album page only its own. music.js cuts the grooves:
    one band per song, so the needle can come down on the song you are about to hear."""
    return f"""<div class="deck" id="deck" data-path="{a['path']}" data-c="{a['color']}" data-songs="{len(a['songs'])}" data-n="{a['clip']['n']}"><div class="plinth" aria-hidden="true"><img class="base" src="/assets/deck.svg" alt="" width="1160" height="1000"><div class="platter"><img src="/assets/platter.svg" alt="" width="860" height="860"><div class="vinyl" id="vinyl"><canvas id="wax" width="820" height="820"></canvas><img id="label" src="/music/covers/{a['path']}-s.webp" alt="" width="360" height="360"></div></div><i class="sheen"></i>{ARM}</div></div>"""


def lyric(a, idle=""):
    return f"""<p class="sung" id="sung" lang="{'fr' if a['band'] == 'other-life' else 'en'}" aria-hidden="true"><span class="idle">{idle or e(a['clip']['title'])}</span></p>"""


# The neck: frets at real spacing (each one a twelfth root of two closer), pearl dots, six strings from thin to wound.
_frets = [1160 * (1 - 2 ** (-n / 12)) * 1.5 for n in range(1, 17)]
_frets = [x for x in _frets if x < 1160]
STRINGS = "".join(f'<path class="fret" d="M{x:.0f} 0V202"/>' for x in _frets) + "".join(f'<ellipse class="dot" cx="{(_frets[i - 2] + _frets[i - 1]) / 2:.0f}" cy="{y}" rx="9" ry="9"/>' for i in (3, 5, 7, 9, 12) if i <= len(_frets) for y in ((71, 131) if i == 12 else (101,))) + "".join(f'<path class="sh" d="M0 {31 + i * 30}H1160"/><path class="st s{i}" d="M0 {26 + i * 30}Q500 {26 + i * 30} 1160 {26 + i * 30}"/>' for i in range(6))


def music_home():
    first = next(a for a in ALBUMS if a["path"] == "heartsteel")
    crate = "".join(f"""<li data-band="{a['band']}" data-path="{a['path']}" data-title="{e(a['title'])}" data-song="{e(a['clip']['title'])}" data-href="{url(a)}" data-c="{a['color']}" data-songs="{len(a['songs'])}" data-n="{a['clip']['n']}"><button type="button" tabindex="-1" aria-label="{e(a['title'])}, {e(BANDS[a['band']]['name'])}">{cover(a, extra=' loading="lazy" draggable="false"')}</button></li>""" for a in ALBUMS)
    tabs = "".join(f'<button class="btn" type="button" data-band="{p}" aria-pressed="{str(p == "iron-pulse").lower()}">{b["name"]} <small>{len(b["albums"])}</small></button>' for p, b in BANDS.items())
    bands = "".join(f"""<a class="bandcard {p}" href="/music/{p}/"><img src="/music/bands/{p}.webp" alt="" width="{480 if p == 'iron-pulse' else 640}" height="{720 if p == 'iron-pulse' else 960}" loading="lazy"><span><b>{b['name']}</b><i>{b['genre']}, {len(b['albums'])} albums</i><span>{WORDS[p]['short']}</span><em>Meet the band</em></span></a>""" for p, b in BANDS.items())
    walls = "".join(f"""<div class="shelf"><h3><a href="/music/{p}/">{b['name']}</a> <small>{b['language'].replace('In English', 'in English').replace('En français', 'in French')}</small></h3><ul class="wall">{''.join(sleeve(a) for a in b['albums'])}</ul></div>""" for p, b in BANDS.items())
    return f"""<main>
<section class="band t shop" id="shop" style="--c:{first['color']}"><div class="v"><div class="hey"><h1>Pick a record.</h1><p class="lead">I've got two bands and {len(ALBUMS)} albums. Flip through the crate, and when a cover looks at you funny, drop the needle. You get the chorus and the words with it.</p></div>
<div class="floor needs-js"><div class="bin"><div class="pick" id="pick" role="group" aria-label="Pick a crate">{tabs}</div><ul class="crate" id="crate" aria-label="Records. Use the left and right arrow keys to flip.">{crate}</ul><div class="wood" aria-hidden="true"><span id="wood">Iron Pulse</span></div>
<div class="flip"><button class="btn" type="button" id="prev" aria-label="Previous record">&larr;</button><p id="now"><b></b><small></small></p><button class="btn" type="button" id="next" aria-label="Next record">&rarr;</button></div></div>
<div class="side">{deck(first)}{lyric(first)}<div class="act"><button class="btn main" type="button" id="play">Drop the needle</button><a class="btn" id="open" href="{url(first)}">Open the album</a><button class="btn" type="button" id="lucky">Surprise me</button></div><p class="vh" id="say" role="status"></p></div></div>
<noscript><p>The crate and the turntable need scripts turned on. Every record is on the shelves below, and those work fine without them.</p></noscript></div></section>
<section class="band t neck needs-js" id="strings"><div class="v"><div class="amp"><h2>Go ahead, strum it</h2><button class="btn main" type="button" id="plug" aria-pressed="false">Plug it in</button><button class="btn" type="button" id="strum">Strum for me</button></div></div><svg viewBox="0 0 1160 202" preserveAspectRatio="none" aria-hidden="true">{STRINGS}</svg></section>
<section class="band t"><div class="v"><h2>Two bands, one guy</h2><div class="bands">{bands}</div></div></section>
<section class="band t warm"><div class="v"><h2>The whole wall</h2><p>Lined up the way I number them. {SONGS} songs, and every one has a lyric video.</p>{walls}</div></section>
<section class="band t needs-js"><div class="v"><h2>Looking for one song?</h2><p>Type a word. It looks through all {SONGS} titles.</p>
<div class="find"><label class="vh" for="q">Find a song</label><input id="q" type="search" autocomplete="off" placeholder="Try fire. There's a lot of fire."><p id="found" role="status"></p><ul id="hits"></ul></div></div></section>
<section class="band t wine"><div class="v honest"><div><h2>So who's actually playing?</h2><p>Me and a computer. I write and produce these with AI music tools. The singers and the players are characters, and their pictures are made with AI too. The stories, the picking, the throwing away and the doing it again are mine.</p><p>The words you just saw light up come from <a href="/vocalina/">Vocalina</a>, the app I built because I couldn't stand a lyric video that drifts.</p></div>
<ul class="did"><li>The songs are in the order I'd play them to you.</li><li>I watch every lyric video before it goes up. All {SONGS} of them.</li><li>If a store doesn't have a record yet, you won't find a link to it here.</li></ul></div></section>
</main>"""


def band_page(p):
    b, w = BANDS[p], WORDS[p]
    size = (480, 720) if p == "iron-pulse" else (640, 960)
    songs = sum(len(a["songs"]) for a in b["albums"])
    text = "".join(f"<p>{t}</p>" for t in w["long"])
    if w.get("long_fr"):
        text = f"""<div data-lang="en">{text}</div><div data-lang="fr" lang="fr">{''.join(f'<p>{t}</p>' for t in w['long_fr'])}</div><p class="act needs-js"><button class="btn" type="button" id="lang" lang="fr">En français</button></p>"""
    crew = ""
    if w["crew"]:
        crew = f"""<section class="band t warm"><div class="v"><h2>The five of them</h2><p>They're characters, and AI drew the pictures. I've still got opinions about who's late to rehearsal.</p><ul class="five">{''.join(f'<li><img src="/music/bands/{f}.webp" alt="" width="440" height="660" loading="lazy"><b>{n}</b><small>{r}</small></li>' for f, n, r in w['crew'])}</ul></div></section>"""
    other = next(x for x in BANDS if x != p)
    return f"""<main class="{p}">
<section class="band t bandtop"><div class="v"><div class="who"><p class="crumb"><a href="/music/">Music</a></p><h1>{b['name']}</h1><p class="lead">{b['genre']}. {len(b['albums'])} albums, {songs} songs.</p>{text}<p class="act">{stores([(n, b['links'].get(n, '')) for _k, n in STORES])}</p></div><img class="photo" src="/music/bands/{p}.webp" alt="{b['name']}, five people in dark jackets" width="{size[0]}" height="{size[1]}"></div></section>
<section class="band t"><div class="v"><h2>Every record, in order</h2><ul class="wall">{''.join(sleeve(a) for a in b['albums'])}</ul></div></section>
{crew}<section class="band t wine"><div class="v"><h2>And then there's the other band</h2><p>{WORDS[other]['short']}</p><p class="act"><a class="btn main" href="/music/{other}/">Go meet {BANDS[other]['name']}</a><a class="btn" href="/music/">Back to the crate</a></p></div></section>
</main>"""


def album_page(a, before, after):
    b, title = BANDS[a["band"]], a["title"]
    rows = "".join(f"""<li id="song-{s['n']}"{' class="playing-one"' if s['n'] == a['clip']['n'] else ''}><span class="no">{s['n']}</span><b{' lang="fr"' if a['band'] == 'other-life' else ''}>{e(s['title'])}</b><span class="to">{''.join(out(u, n, s['title']) for u, n in ((s['youtube'] and 'https://www.youtube.com/watch?v=' + s['youtube'], 'YouTube'), (s['spotify'], 'Spotify'), (s['apple'], 'Apple Music')) if u)}</span></li>""" for s in a["songs"])
    story = f"<p>{e(a['story'])}</p>" if a["story"] else ""
    if a["story_fr"]:
        story = f"""<div data-lang="en">{story}</div><div data-lang="fr" lang="fr"><p>{e(a['story_fr'])}</p></div><p class="act needs-js"><button class="btn" type="button" id="lang" lang="fr">En français</button></p>"""
    when = f"Out since {day(a['released'])}." if a["released"] else "Not in the stores yet, but the videos are up."
    near = "".join(f"""<a class="near" rel="{r}" href="{url(x)}" style="--c:{x['color']}">{cover(x, extra=' loading="lazy"')}<span><small>{w}</small><b>{e(x['title'])}</b></span></a>""" for r, w, x in (("prev", "The one before", before), ("next", "The one after", after)) if x)
    ld = {"@context": "https://schema.org", "@type": "MusicAlbum", "name": title, "byArtist": {"@type": "MusicGroup", "name": b["name"]}, "numTracks": len(a["songs"]), "genre": b["genre"], "url": "https://shellborne.dev" + url(a), "image": f"https://shellborne.dev/music/covers/{a['path']}.webp", "sameAs": [a[k] for k, _n in STORES if a[k]]} | ({"datePublished": a["released"]} if a["released"] else {})
    return f"""<main class="{a['band']}" style="--c:{a['color']}">
<section class="band t record"><img class="wash" src="/music/covers/{a['path']}-s.webp" alt="" width="360" height="360"><div class="v"><div class="jacket" id="jacket">{deck(a)}{cover(a, small=False, alt=f'Cover of {title}', extra=' class="front" id="front"')}</div>
<div class="who"><p class="crumb"><a href="/music/">Music</a> / <a href="/music/{a['band']}/">{b['name']}</a></p><h1{' lang="fr"' if a['band'] == 'other-life' else ''}>{e(title)}</h1><p class="lead">{len(a['songs'])} songs. {when}</p>
<div class="hear needs-js"><button class="btn main" type="button" id="play">Play me the chorus</button>{lyric(a, "It comes from song " + str(a["clip"]["n"]) + ", " + e(a["clip"]["title"]) + ".")}</div><p class="act">{stores([(n, a[k]) for k, n in STORES])}</p></div></div></section>
{f'<section class="band t"><div class="v story"><h2>The story</h2><div>{story}</div></div></section>' if story else ''}
<section class="band t warm"><div class="v"><h2>The songs</h2><ol class="songs">{rows}</ol></div></section>
<section class="band t"><div class="v"><h2>Keep flipping</h2><div class="nears">{near}</div><p class="act"><a class="btn" href="/music/{a['band']}/">All of {b['name']}</a><a class="btn" href="/music/">Back to the crate</a></p></div></section>
</main>
<script type="application/ld+json">{json.dumps(ld, ensure_ascii=False).replace('</', '<\\/')}</script>"""


def pages(head, bar, foot):
    """{file: html} for every music page, drawn inside the site's own head, menu and footer."""
    foot = foot.replace('<script src="/assets/site.js"></script>', '<script src="/assets/music.js"></script>\n<script src="/assets/strings.js"></script>\n<script src="/assets/site.js"></script>')
    made = {}

    def add(path, title, desc, body, image=""):
        top = head(title, e(desc), path, CSS)
        if image:
            top = top.replace("https://shellborne.dev/mark/og-image.png", f"https://shellborne.dev{image}").replace("summary_large_image", "summary")
        made[path.strip("/") + "/index.html"] = top + "\n<body>\n" + bar(path) + "\n" + body + "\n" + foot

    add("/music/", "Music", f"Two bands, {len(ALBUMS)} albums and {SONGS} songs, all mine. Flip through the crate, drop the needle, and read along.", music_home())
    for p, b in BANDS.items():
        add(f"/music/{p}/", b["name"], f"{b['name']}: {WORDS[p]['short']} {len(b['albums'])} albums, with links to YouTube, Spotify and Apple Music.", band_page(p), f"/music/bands/{p}.webp")
        for i, a in enumerate(b["albums"]):
            around = b["albums"][i - 1] if i else None, b["albums"][i + 1] if i + 1 < len(b["albums"]) else None
            add(url(a), f"{a['title']}, by {b['name']}", f"{a['title']} by {b['name']}: {len(a['songs'])} songs, the story behind them, and where to listen.", album_page(a, *around), f"/music/covers/{a['path']}.webp")
    return made


def songs_index():
    """What the song finder searches: title, album title, page address."""
    return json.dumps([[s["title"], a["title"], f"{url(a)}#song-{s['n']}"] for a in ALBUMS for s in a["songs"]], ensure_ascii=False, separators=(",", ":"))


def strip():
    """The moving row of covers on the home page. The second set is only there so the loop has no gap."""
    row = lambda hide: "".join(f'<a href="{url(a)}"{" tabindex=\"-1\"" if hide else ""}>{cover(a, alt="" if hide else a["title"], extra=" loading=\"lazy\"")}</a>' for a in ALBUMS)
    return f'<div class="reel"><div class="run">{row(False)}<div class="again" aria-hidden="true">{row(True)}</div></div></div>'
