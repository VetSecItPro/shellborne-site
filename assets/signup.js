// The mail sign-up. The list lives on steelmotionllc.com; nothing is sent before the button is pressed.
{
  const form = document.getElementById('signup'), said = document.getElementById('mailsaid');
  if (form) {
    const mail = form.elements.email, go = form.querySelector('button'), boxes = [...form.querySelectorAll('[name=lists]')], stamps = form.querySelector('fieldset');
    const say = (text, bad) => { said.textContent = text; said.classList.toggle('bad', !!bad); };
    const clear = () => { mail.removeAttribute('aria-invalid'); if (said.classList.contains('bad')) say(''); };
    boxes.forEach(b => b.addEventListener('change', clear)); mail.addEventListener('input', clear);
    form.addEventListener('submit', async e => {
      e.preventDefault(); if (go.disabled) return;
      const lists = boxes.filter(b => b.checked).map(b => b.value), email = mail.value.trim();
      if (!lists.length) { say('Pick at least one stamp first.', true); boxes[0].focus(); return; }
      if (!email || !mail.validity.valid) { say('That address doesn’t look right yet.', true); mail.setAttribute('aria-invalid', 'true'); mail.focus(); return; }
      go.disabled = stamps.disabled = mail.readOnly = true; say('Sending...');
      const stop = new AbortController(), late = setTimeout(() => stop.abort(), 15000);
      try {
        const r = await fetch('https://steelmotionllc.com/api/newsletter/subscribe', { method: 'POST', credentials: 'omit', signal: stop.signal, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email, lists, source: location.pathname, fax: form.elements.fax.value }) });
        if (r.ok) { form.classList.add('sent'); say('Check your inbox. There’s one link to press, and then you’re on the list.'); form.reset(); }
        else if (r.status === 400) say('Something in there wasn’t accepted. Check the address and try once more.', true);
        else if (r.status === 429) say('That’s a lot of tries. Give it a few minutes.', true);
        else say('That didn’t go through. Please try again in a little while.', true);
      } catch { say('That didn’t go through. Please try again in a little while.', true); }
      clearTimeout(late); go.disabled = stamps.disabled = mail.readOnly = false;
    });
    go.disabled = false; // off in the page itself, so an address never leaves before this file is ready
  }
}
