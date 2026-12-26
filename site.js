// Page content and the inquiry form. Works with or without the 3D world.
{
  const $ = i => document.getElementById(i);
  const light = c => +('0x' + c.slice(1, 3)) > 128;

  $('work').innerHTML = PROJECTS.map((p, i) => `<section class="stop" id="${p.id}">
    <picture><source media="(max-width:700px)" srcset="img/${p.id}-m.webp?v=3"><img src="img/${p.id}-d.webp?v=3" alt="${p.name} website" loading="lazy" width="1600" height="1000"></picture>
    <div class="cap" style="--c:${p.panel[0]};--f:${p.panel[1]};--a:${p.panel[2]}"><p class="k">${p.kind}</p><h2 style='font:${p.font}'>${p.name}</h2><p class="t">${p.text}</p><button type="button" class="in" data-enter="${i}">Go in and look around</button></div></section>`).join('');
  $('arches').innerHTML = BUILDS.map(b => `<a href="${PROJECTS.find(p => p.id === b.id).url}" data-enter="${PROJECTS.findIndex(p => p.id === b.id)}"><div><img src="img/${b.id}-m.webp?v=3" alt="" loading="lazy" width="800" height="1600"></div><h3>${b.name}</h3><p>${b.text}</p></a>`).join('');
  $('rail').innerHTML = PROJECTS.map(p => `<button type="button" data-id="${p.id}" aria-label="Go to ${p.name}" title="${p.name}"><i></i></button>`).join('');
  $('sw').innerHTML = COLOURS.map((c, i) => `<label title="${c.name}"><input type="radio" name="colour" id="col-${i}" value="${c.name}" aria-label="${c.name}"${i ? '' : ' checked'}><span style="--a:linear-gradient(${c.sky});--b:${c.door}"></span></label>`).join('');
  $('seg').innerHTML = SHAPES.map((s, i) => `<label><input type="radio" name="shape" id="shape-${i}" value="${s}"${i ? '' : ' checked'}><span>${s}</span></label>`).join('');

  // ── the real sites ──
  // Each has a window: a still picture with the running site on top. world.js lines it up behind its door,
  // and going in brings that same window to the front, so nothing reloads. One site runs at a time.
  const visit = $('visit'), rest = [...document.body.children].filter(e => e !== visit && e.tagName !== 'SCRIPT'), html = document.documentElement; let back = null, on = -1;
  const wins = PROJECTS.map(() => { const d = document.createElement('div'); d.className = 'win'; visit.append(d); return d; });
  const still = i => { if (wins[i]) wins[i].style.backgroundImage = `url(img/${PROJECTS[i].id}-${innerWidth < 700 ? 'm' : 'd'}.webp?v=3)`; };
  const wake = i => {
    wins.forEach((w, k) => { if (k !== i) { w.replaceChildren(); w.classList.remove('ready'); } });
    const w = wins[i], p = PROJECTS[i]; if (!w || w.firstChild) return;
    const f = document.createElement('iframe'); f.title = p.name + ' website'; f.allow = 'fullscreen';
    f.onload = () => setTimeout(() => f.isConnected && w.classList.add('ready'), p.wait || 500);
    f.src = p.url; w.append(f);
  };
  const face = i => { if (on === i) return; on = i; wins.forEach((w, k) => w.classList.toggle('on', k === i)); still(i); still(i + 1); };
  window.LIVE = { wins, wake, face };

  const show = i => {
    const p = PROJECTS[i]; back = document.activeElement;
    visit.style.setProperty('--c', p.panel[0]); visit.style.setProperty('--f', p.panel[1]); visit.style.setProperty('--a', p.panel[2]);
    $('visit-name').textContent = p.name; $('visit-out').href = p.url;
    face(i); wake(i); visit.classList.add('open'); visit.inert = false; rest.forEach(e => e.inert = true); html.classList.add('inside');
    $('visit-back').focus({ preventScroll: true }); history.pushState({ visit: i }, '');
  };
  const leave = () => {
    visit.classList.remove('open'); visit.inert = true; rest.forEach(e => e.inert = false); html.classList.remove('inside');
    if (!html.classList.contains('live')) wake(-1);
    back?.focus?.({ preventScroll: true });
  };
  const shut = () => { if (!visit.classList.contains('open')) return; leave(); if (history.state?.visit !== undefined) history.back(); };
  addEventListener('popstate', () => { if (visit.classList.contains('open') && history.state?.visit === undefined) leave(); });
  addEventListener('keydown', e => { if (e.key === 'Escape') shut(); });
  $('visit-back').onclick = shut;
  $('visit-like').onclick = () => { shut(); setTimeout(() => { $('start').scrollIntoView(); $('biz').focus({ preventScroll: true }); }, 80); };
  let busy = false;
  window.enterSite = async i => { if (busy) return; busy = true; try { if (window.walkIn) await window.walkIn(i); show(i); } finally { busy = false; } };
  document.addEventListener('click', e => { const b = e.target.closest('[data-enter]'); if (b && !e.metaKey && !e.ctrlKey) { e.preventDefault(); window.enterSite(+b.dataset.enter); } });
  if (history.state?.visit !== undefined) history.replaceState(null, '');

  const form = $('form'), status = $('status'), send = $('send');
  const pick = () => {
    const c = COLOURS.find(c => c.name === form.colour.value) || COLOURS[0];
    $('start').style.background = document.documentElement.classList.contains('live') ? '' : `linear-gradient(${c.sky})`;
    $('start').classList.toggle('dark', light(c.ink));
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
