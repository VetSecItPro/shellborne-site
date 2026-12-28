// Two demos: five readers with opinions, and one thread for every promise made to the reader.
{
  const $ = id => document.getElementById(id), calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
  {
    const page = $('fivepage'), notes = $('fivenotes'), says = $('fivesay'), pick = [...document.querySelectorAll('.five button')], on = new Set();
    const SAID = [
      ['stairs', 'Two hundred and twelve stairs? I’d have turned around. Get me to the lamp.'],
      ['key', 'Didn’t she give that key to Jon in chapter one? I read chapter one.'],
      ['count', 'Oh no. What is she not thinking about? I need a minute.'],
      ['lamp', 'A lamp that goes out by itself. Finally. That’s what I came for.'],
      ['plain', 'Cut this. “You came back” already said it.']];
    const LINES = ['Go on, ask one of them.', 'One opinion. Easy.', 'Two opinions. Still easy.', 'Three. Now it’s a meeting.', 'Four. I should have brought snacks.', 'Five opinions, one book. I fixed the key. I’m keeping the stairs.'];
    pick.forEach((b, k) => { b.onclick = () => {
      const [mark, text] = SAID[k], m = page.querySelector(`[data-m=${mark}]`), add = !on.has(k); b.setAttribute('aria-pressed', add);
      if (add) { on.add(k); const li = document.createElement('li'); li.dataset.k = k; li.style.setProperty('--c', b.style.getPropertyValue('--c')); li.innerHTML = `<b>${b.textContent.trim()}</b>${text}`; const after = [...notes.children].find(x => +x.dataset.o > m.offsetTop * 1000 + m.offsetLeft); li.dataset.o = m.offsetTop * 1000 + m.offsetLeft; notes.insertBefore(li, after ?? null); m.style.setProperty('--c', b.style.getPropertyValue('--c')); m.classList.add('lit2'); }
      else { on.delete(k); notes.querySelector(`[data-k="${k}"]`).remove(); m.classList.remove('lit2'); }
      says.textContent = LINES[on.size];
    }; });
  }
  {
    const svg = $('thread'), yarn = svg.querySelector('.yarn'), shade = svg.querySelector('.yshade'), a = svg.querySelector('.pin1'), z = svg.querySelector('.pin2'), needle = svg.querySelector('.needle'), pick = [...document.querySelectorAll('.vows button')], h = $('vowname'), p = $('vowsay');
    const X = (book, ch) => 62 + book * 350 + ch * 25.5, Y = 214;
    const V = [
      [[0, 1], [2, 9], '#E0A94A', 'Kept, two books later', '“She promised to bring the silver watch home.” It took her long enough. I can stop worrying about it.'],
      [[0, 6], [1, 3], '#8FA8DC', 'Kept, one book later', '“Somebody turned off that lamp.” Book two tells you who. I’m not going to.'],
      [[1, 7], null, '#E0604F', 'Still open', '“Jon put the letter in his coat.” And then I forgot about it. Quillby didn’t.']];
    const go = k => {
      const [s, e, c, name, text] = V[k], x1 = X(...s), x2 = e ? X(...e) : x1 + 196; pick.forEach((b, j) => b.setAttribute('aria-pressed', j === k)); h.textContent = name; h.style.color = c; p.textContent = text;
      const lift = e ? Math.min(168, 60 + (x2 - x1) * .17) : 96, d = e ? `M${x1} ${Y}C${x1 + 10} ${Y - lift * 1.3} ${x2 - 10} ${Y - lift * 1.3} ${x2} ${Y}` : `M${x1} ${Y}c4-150 96-150 112-88s-52 54-30 14 88-30 114 22`;
      for (const q of [yarn, shade]) q.setAttribute('d', d); yarn.style.stroke = c; const n = yarn.getTotalLength(), end = yarn.getPointAtLength(n), run = [{ strokeDasharray: n, strokeDashoffset: n }, { strokeDasharray: n, strokeDashoffset: 0 }];
      a.setAttribute('transform', `translate(${x1} ${Y})`); z.setAttribute('transform', `translate(${end.x} ${end.y})`); z.style.opacity = e ? 1 : 0; needle.style.opacity = e ? 0 : 1; needle.setAttribute('transform', `translate(${end.x} ${end.y}) rotate(38)`); for (const q of [a, z]) q.style.color = c;
      if (!calm) { for (const q of [yarn, shade]) q.animate(run, { duration: 900, easing: 'cubic-bezier(.5,0,.2,1)' }); for (const q of [z, needle]) q.firstElementChild.animate([{ opacity: 0, transform: 'translateY(-26px)' }, { opacity: 0, transform: 'translateY(-26px)', offset: .74 }, { opacity: 1, transform: 'none' }], { duration: 1150, easing: 'ease-in' }); }
    };
    pick.forEach((b, k) => { b.onclick = () => go(k); }); go(0);
    new IntersectionObserver((es, o) => { if (es[0].isIntersecting) { o.disconnect(); go(pick.findIndex(b => b.getAttribute('aria-pressed') === 'true')); } }, { threshold: .6 }).observe(svg);
  }
}
