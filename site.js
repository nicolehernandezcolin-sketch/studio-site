// Page content and the inquiry form. Works with or without the 3D world.
{
  const $ = i => document.getElementById(i);
  const white = c => ['#2b59ea'].includes(c) ? ' dark' : '';

  $('work').innerHTML = PROJECTS.map(p => `<section class="stop" id="${p.id}">
    <picture><source media="(max-width:700px)" srcset="img/${p.id}-m.webp"><img src="img/${p.id}-d.webp" alt="${p.name} website" loading="lazy" width="1600" height="1000"></picture>
    <div class="cap${white(p.room)}" style="--c:${p.room}"><p class="k">${p.kind}</p><h2>${p.name}</h2><p class="t">${p.text}</p><a href="${p.url}" target="_blank" rel="noopener">Visit the site</a></div></section>`).join('');
  $('arches').innerHTML = BUILDS.map(b => `<a href="#${b.id}"><div><img src="img/${b.id}-m.webp" alt="" loading="lazy" width="800" height="1600"></div><h3>${b.name}</h3><p>${b.text}</p></a>`).join('');
  $('rail').innerHTML = PROJECTS.map(p => `<button type="button" data-id="${p.id}" aria-label="Go to ${p.name}" title="${p.name}"><i></i></button>`).join('');
  $('sw').innerHTML = COLOURS.map((c, i) => `<label title="${c.name}"><input type="radio" name="colour" id="col-${i}" value="${c.name}" aria-label="${c.name}"${i ? '' : ' checked'}><span style="--a:${c.room};--b:${c.door}"></span></label>`).join('');
  $('seg').innerHTML = SHAPES.map((s, i) => `<label><input type="radio" name="shape" id="shape-${i}" value="${s}"${i ? '' : ' checked'}><span>${s}</span></label>`).join('');

  const form = $('form'), status = $('status'), send = $('send');
  const pick = () => {
    const c = COLOURS.find(c => c.name === form.colour.value) || COLOURS[0];
    $('start').style.background = document.documentElement.classList.contains('live') ? '' : c.room;
    $('start').classList.toggle('dark', !!white(c.room));
    window.YOURS = { ...c, shape: form.shape.value, name: form.business.value.trim() };
    window.dispatchEvent(new Event('yours'));
  };
  form.addEventListener('input', e => { e.target.removeAttribute('aria-invalid'); pick(); });
  pick();

  const body = d => `Business: ${d.business}\nName: ${d.name}\nEmail: ${d.email}\nLooking for: ${d.need}\nTheir door: ${d.colour}, ${d.shape.toLowerCase()}\n\n${d.message}`;
  form.addEventListener('submit', async e => {
    e.preventDefault();
    $('plan-b').hidden = true;
    const bad = [...form.elements].filter(x => x.required && (!x.value.trim() || !x.validity.valid));
    bad.forEach(x => x.setAttribute('aria-invalid', 'true'));
    if (bad.length) { status.textContent = bad[0].id === 'mail' && bad[0].value ? "That email doesn't look right. Can you check it?" : `Please fill in: ${bad.map(x => x.labels[0].textContent.toLowerCase()).join(', ')}.`; bad[0].focus(); return; }
    const d = Object.fromEntries(new FormData(form));
    send.disabled = true; status.textContent = 'Sending…';
    try {
      const r = await fetch(ENDPOINT, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(d), signal: AbortSignal.timeout(12000) });
      const out = await r.json();
      if (!r.ok || !out.ok) throw 0;
      status.textContent = `Thank you, ${d.name.split(' ')[0]}. Your inquiry is in my inbox and I'll write back to ${d.email}.`;
      form.message.value = ''; window.dispatchEvent(new Event('sent'));
    } catch {
      $('mailto').href = `mailto:${INBOX}?subject=${encodeURIComponent('Website inquiry from ' + d.business)}&body=${encodeURIComponent(body(d))}`;
      $('copy').onclick = async () => { try { await navigator.clipboard.writeText(body(d)); status.textContent = `Copied. Paste it into an email to ${INBOX}.`; } catch { status.textContent = `Couldn't copy it here. Please write to ${INBOX}.`; } };
      status.textContent = "It hasn't sent yet, but your message is ready to go from your own email.";
      $('plan-b').hidden = false;
    } finally { send.disabled = false; }
  });
}
