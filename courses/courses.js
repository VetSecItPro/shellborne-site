/* Pick a course, answer its question, hear back. Below, pick a step and see that page of the lesson. */
(() => {
  const press = (all, b) => all.forEach(x => x.setAttribute('aria-pressed', x === b));
  const tabs = [...document.querySelectorAll('.picks button')], ones = [...document.querySelectorAll('.one')], hero = document.querySelector('.hero');
  tabs.forEach((b, n) => b.onclick = () => { press(tabs, b); ones.forEach((o, k) => o.classList.toggle('on', k === n)); hero.style.setProperty('--now', b.style.getPropertyValue('--c')); b.scrollIntoView({ block: 'nearest', inline: 'center' }); });
  ones.forEach(o => {
    const answers = [...o.querySelectorAll('.answers button')], reply = o.querySelector('.reply');
    answers.forEach(b => b.onclick = () => { const right = 'right' in b.dataset; answers.forEach(x => { x.classList.toggle('yes', 'right' in x.dataset); x.classList.toggle('no', x === b && !right); }); reply.textContent = right ? 'Yes. ' + reply.dataset.right : reply.dataset.wrong; });
  });
  const rows = [...document.querySelectorAll('.rows button')], shots = [...document.querySelectorAll('.shots img')];
  shots.forEach(i => i.loading = 'eager');
  rows.forEach((b, n) => b.onclick = () => { press(rows, b); shots.forEach((s, k) => s.classList.toggle('on', k === n)); });
})();
