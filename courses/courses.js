/* The lesson answers back, the field tells you which lesson you are pointing at. The points themselves are in stage.js. */
(() => {
  document.querySelectorAll('.call').forEach(call => {
    const reply = call.parentElement.querySelector('.reply');
    call.querySelectorAll('button').forEach(b => b.onclick = () => {
      call.querySelectorAll('button').forEach(x => x.classList.remove('picked')); b.classList.add('picked');
      const right = 'right' in b.dataset; b.classList.toggle('yes', right); reply.textContent = b.dataset.say; reply.classList.toggle('good', right);
      if (right && window.story) window.story[call.dataset.turns] = true;
      if (window.wakeStage) wakeStage();
    });
  });

  const say = document.getElementById('which'), names = JSON.parse(document.getElementById('sky').dataset.names); let titles = null;
  const load = () => titles ? Promise.resolve(titles) : fetch('/courses/lessons.json').then(r => r.json()).then(j => titles = j.flatMap((c, n) => c.map((t, k) => [names[n], k + 1, c.length, t])));
  const show = async k => { field.hot = k; wakeStage(); if (k < 0) return; const [course, n, all, t] = (await load())[k]; if (field.hot !== k) return; say.innerHTML = '<small></small><b></b>'; say.children[0].textContent = `${course}, ${n} of ${all}`; say.children[1].textContent = t; say.classList.add('on'); };
  const act = document.querySelector('[data-scene=field]'), sky = document.getElementById('sky');
  const point = e => { if (!window.field || e.target.closest('button,a')) return; const k = field.find(e.clientX, e.clientY - sky.getBoundingClientRect().top); if (k >= 0 && k !== field.hot) show(k); };
  act.addEventListener('pointermove', point); act.addEventListener('pointerdown', point);
  document.getElementById('any').onclick = () => window.field && show(Math.floor(Math.random() * 616));
  const big = document.getElementById('big'); document.getElementById('closer').onclick = () => big.showModal(); document.getElementById('shut').onclick = () => big.close();
  big.onclick = e => { if (e.target === big) big.close(); };
})();
