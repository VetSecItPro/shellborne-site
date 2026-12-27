"""The mail sign-up on the home, music and books pages (22.music-videos backlog 1453).

The list, the mail and the consent text live on steelmotionllc.com; this is only the form. The three promises are stored
there as the reader's consent, so the words here and the words there change together or not at all.
"""
PROMISES = [
    ("novels", "Books", "A message when a new novel by A.K. Bencheqroun goes on sale, and occasional notes on the books, at most once a month.",
     '<path d="M12 15c9-4 18-4 26 1v34c-8-5-17-5-26-1zM64 15c-9-4-18-4-26 1v34c8-5 17-5 26-1z"/><path d="M18 24c5-2 9-2 14 0M18 32c5-2 9-2 14 0M44 24c5-2 9-2 14 0M44 32c5-2 9-2 14 0"/>'),
    ("music", "Music", "A message when a new album comes out, or a batch of new lyric videos, at most once a month.",
     '<circle cx="38" cy="33" r="23"/><circle cx="38" cy="33" r="16"/><circle cx="38" cy="33" r="7"/><circle cx="38" cy="33" r="1.5"/>'),
    ("updates", "Everything else", "News about the apps and other things I'm making, at most once a month.",
     '<path d="M16 52 46 22M12 48l30-30M12 48l4 4"/><path d="M42 18c2-6 9-9 15-6l-7 7 3 5 5 2 6-7c3 6 0 13-6 15-3 1-6 1-8 0"/>'),
]


def signup():
    stamps = "".join(
        f'<label class="stamp {k}"><input type="checkbox" name="lists" value="{k}"><span class="face"><svg viewBox="0 0 76 66" aria-hidden="true">{art}</svg>'
        f'<b>{name}</b><small>{promise}</small></span><i class="mark" aria-hidden="true"></i></label>' for k, name, promise, art in PROMISES)
    return f"""<section class="band t post needs-js" id="mail"><div class="v"><h2>Want a letter now and then?</h2>
<p>Pick what you'd like to hear about. I write when there's something to say.</p>
<form id="signup" method="post" novalidate><fieldset><legend class="vh">What should I write to you about?</legend>{stamps}</fieldset>
<div class="to"><label for="mailto">Your email</label><input id="mailto" name="email" type="email" autocomplete="email" inputmode="email" maxlength="254" required aria-describedby="mailsaid"><button class="btn main" type="submit" disabled>Put me on the list</button></div>
<div class="fax" aria-hidden="true"><label>Fax<input name="fax" type="text" tabindex="-1" autocomplete="off"></label></div>
<p id="mailsaid" role="status"></p><p class="small">Every letter has a link to stop. Sent by Steel Motion LLC, my company. <a href="https://steelmotionllc.com/privacy">How it keeps your address</a>.</p></form></div></section>
"""


SCRIPT = '<script src="/assets/signup.js"></script>'


def links(rel, html):
    """The way to the form from every page: Letters in the footer, and one line where a book or an album ends."""
    shelf = rel.split("/")[0]
    form = f"/{shelf}/#mail" if shelf in ("books", "music") else "/#mail"
    legal = '<nav aria-label="Legal"><a href="/privacy/">Privacy</a>'
    assert html.count(legal) == 1, rel
    html = html.replace(legal, f'<nav aria-label="Letters and legal"><a class="needs-js" href="{form}">Letters</a><a href="/privacy/">Privacy</a>')
    depth = rel.count("/")
    if shelf == "books" and depth == 2:
        end, line = "the link goes right here.</p>", "Want a letter when it comes out?"
    elif shelf == "music" and depth == 3:
        end, line = 'Back to the crate</a></p>', "Want a letter when the next album comes out?"
    else:
        return html
    assert html.count(end) == 1, rel
    return html.replace(end, f'{end}<p class="needs-js letter"><a href="{form}">{line}</a></p>')
