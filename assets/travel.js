// A picture you click travels: the book, record or app icon flies into its place on the next page, and home again on the way back.
// Loaded in the head, because the new page has to name its picture before it is first drawn. Browsers without it just change page.
{
  const HERO = '.jacket .front, .bookhead .stand .cover, main .brand img', PIC = '.cover, img', path = u => new URL(u, location.href).pathname; let clicked = null;
  const seen = el => { if (!el) return null; const r = el.getBoundingClientRect(); return r.width && r.bottom > 0 && r.top < innerHeight && r.right > 0 && r.left < innerWidth ? el : null; };
  const linkTo = p => [...document.querySelectorAll('main a[href]')].filter(a => a.pathname === p).map(a => seen(a.querySelector(PIC))).find(Boolean);
  const name = (el, vt) => { if (!el || matchMedia('(prefers-reduced-motion:reduce)').matches) return; el.style.viewTransitionName = 'traveler'; vt.finished.finally(() => { el.style.viewTransitionName = ''; }); };
  addEventListener('click', e => { clicked = e.target.closest?.('main a[href]') || null; }, true);
  addEventListener('pageswap', e => { if (!e.viewTransition) return; const pic = clicked && seen(clicked.querySelector(PIC)); clicked = null; name(pic || seen(document.querySelector(HERO)), e.viewTransition); });
  addEventListener('pagereveal', e => { if (!e.viewTransition) return; const from = self.navigation?.activation?.from?.url; name(seen(document.querySelector(HERO)) || (from && linkTo(path(from))), e.viewTransition); });
}
