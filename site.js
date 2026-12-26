// Pages and navigation. Every page has its own address (#work, #pixie, #shops, #start), so links, bookmarks and the back button work.
// library.js draws the room behind them; without it the same doors and books show as plain cards.
{
  const $ = i => document.getElementById(i), root = document.documentElement, page = $('page'), LIB = window.LIBRARY;
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!LIB) root.classList.add('flat');
  const pic = (id, alt = '') => `<picture><source media="(max-width:700px)" srcset="img/${id}-m.webp?v=3"><img src="img/${id}-d.webp?v=3" alt="${alt}" width="1600" height="1000"></picture>`;
  const project = id => PROJECTS.find(p => p.id === id);
  const book = (left, right, cls = '') => `<section class="book ${cls}"><div class="leaf l">${left}</div><div class="leaf r">${right}</div></section>`;

  const PAGES = {
    home: { room: 'hall', html: () => `<section class="welcome"><h1>Websites people walk into</h1><p>I'm Nicole. I design and build immersive websites for businesses that want to be remembered. Pick a door.</p></section>` },
    work: { name: 'Work', room: 'work', html: () => `<section class="welcome"><h1>The work</h1><p>Every book here holds a real website. Pick one and it opens.</p></section>` },
    services: { name: 'What I build', room: 'read', html: () => book(
      `<h1>What I build</h1><ol class="contents">${BUILDS.map(b => `<li><a href="#${b.id}" data-see="${b.see}"><b>${b.name}</b><span>${b.text}</span></a></li>`).join('')}</ol>`,
      `<div class="plate" id="plate">${pic(BUILDS[0].see)}</div>`, 'index') },
    process: { name: 'How it goes', room: 'read', html: () => book(
      `<h1>How it goes</h1><h2>${STEPS[0].name}</h2><p>${STEPS[0].text}</p>`,
      STEPS.slice(1).map(s => `<h2>${s.name}</h2><p>${s.text}</p>`).join('') + `<p class="acts"><a class="btn" href="#start">Start a project</a></p>`, 'steps') },
    start: { name: 'Start a project', room: 'read', html: () => $('t-start').innerHTML }
  };
  PROJECTS.forEach((p, i) => PAGES[p.id] = { name: p.name, up: 'work', room: 'work', at: i, html: () => {
    const n = PROJECTS[(i + 1) % PROJECTS.length];
    return `<section class="card" style="--c:${p.panel[0]};--f:${p.panel[1]};--a:${p.panel[2]}"><p class="k">${p.kind}</p><h1 style='font:${p.font}'>${p.name}</h1><p class="t">${p.text}</p>
      <div class="flatpic">${pic(p.id, p.name + ' website')}</div>
      <p class="acts"><button type="button" class="in" data-enter="${p.id}">Go in and look around</button><a class="on" href="#${n.id}">Next book</a></p></section>`; } });
  BUILDS.forEach((b, i) => PAGES[b.id] = { name: b.name, up: 'services', room: 'read', html: () => {
    const p = project(b.see), n = BUILDS[(i + 1) % BUILDS.length];
    return book(`<h1>${b.name}</h1><p class="lead">${b.text}</p><p>${b.more}</p><p class="acts"><a class="btn" href="#start" data-need="${b.need}">Ask for one</a></p><p class="turnpage"><a href="#services">Contents</a><a href="#${n.id}">Next: ${n.name}</a></p>`,
      `<a class="plate" href="#${p.id}">${pic(p.id)}<span>See it in ${p.name}</span></a>`); } });

  // ── moving between pages: a short glide inside one room, a fade between rooms. Never a trip through everything. ──
  const visit = $('visit'), win = $('win'), veil = $('veil'), doors = $('doors'); let now = null, need = '', token = 0; const draft = {};
  const wait = ms => new Promise(r => setTimeout(r, calm ? 0 : ms)), doorsOf = k => k === 'home' ? HALL : k === 'work' ? PROJECTS : [];
  function draw(k) {
    const p = PAGES[k], list = doorsOf(k), up = p.up && PAGES[p.up];
    page.innerHTML = p.html(); page.className = 'r-' + p.room; scrollTo(0, 0);
    root.dataset.room = p.room; root.classList.toggle('pick', !!list.length);
    document.title = (p.name ? p.name + ', ' : '') + 'Nicole Hernandez web design';
    $('trail').innerHTML = k === 'home' ? '' : `<a href="#home">Library</a>${up ? `<a href="#${p.up}">${up.name}</a>` : ''}<span aria-current="page">${p.name}</span>`;
    document.querySelectorAll('#nav a').forEach(a => a.toggleAttribute('data-on', [k, p.up].includes(a.hash.slice(1))));
    doors.innerHTML = list.map(d => `<a href="#${d.id}">${LIB || list === HALL ? '' : `<img src="img/${d.id}-m.webp?v=3" alt="">`}<span>${d.name}</span></a>`).join('');
    if (k === 'start') wire();
    if (k === 'services') page.querySelectorAll('[data-see]').forEach(a => a.onpointerenter = a.onfocus = () => { const w = $('plate'); if (w.dataset.id !== a.dataset.see) { w.dataset.id = a.dataset.see; w.innerHTML = pic(a.dataset.see); } });
  }
  async function go(k, first) {
    if (!PAGES[k]) k = 'home'; if (k === now) return;
    visit.classList.remove('peek'); const mine = ++token, was = now, a = PAGES[was], b = PAGES[k]; now = k; menu(false); if ($('visit').classList.contains('open')) leave();
    if (first) { draw(k); LIB?.pose(k, true); }
    else if (LIB && a.room === 'work' && b.room === 'work' && !root.classList.contains('faded')) { page.classList.add('away'); doors.innerHTML = ''; LIB.pose(k); await wait(420); if (mine !== token) return; draw(k); }
    else {
      if (LIB && doorsOf(was).some(d => d.id === k)) { LIB.toward(k); doors.classList.add('away'); page.classList.add('away'); await wait(620); if (mine !== token) return; } // through the door
      veil.classList.add('on'); root.classList.add('faded'); await wait(300); if (mine !== token) return;
      draw(k); LIB?.pose(k, true); doors.classList.remove('away'); await wait(120); if (mine !== token) return; veil.classList.remove('on'); root.classList.remove('faded');
    }
    if (!first) page.focus({ preventScroll: true });
    if (b.at !== undefined) setTimeout(() => { if (now === k && !navigator.connection?.saveData) load(k); }, LIB && !calm ? 2200 : 300); // open the site while its book is opening
  }
  const route = first => go(location.hash.slice(1) || 'home', first);
  addEventListener('hashchange', () => route());
  document.addEventListener('click', e => { const a = e.target.closest('[data-need]'), b = e.target.closest('[data-enter]'); if (a) need = a.dataset.need; if (b) enter(b.dataset.enter); });
  const menu = on => { root.classList.toggle('menu', on); $('menu').setAttribute('aria-expanded', on); $('menu').textContent = on ? 'Close' : 'Menu'; };
  $('menu').onclick = () => menu(!root.classList.contains('menu'));

  if (LIB) {
    LIB.onframe = (spots, i, n) => { spots.forEach((s, k) => { const a = doors.children[k]; if (a) { a.style.transform = `translate(${s.x}px,${s.y}px) translate(-50%,-50%)`; a.style.width = s.w + 'px'; a.classList.toggle('off', !s.on); } }); const t = `${i + 1} of ${n}`; if ($('count').textContent !== t) $('count').textContent = t; };
    LIB.onpick = i => { const d = doorsOf(now)[i]; if (d) location.hash = d.id; else if (PAGES[now].at === i) enter(now); else if (PAGES[now].at !== undefined) location.hash = PROJECTS[i].id; };
    $('prev').onclick = () => LIB.turn(-1); $('next').onclick = () => LIB.turn(1);
    addEventListener('keydown', e => { if (!doorsOf(now).length) return; if (e.key === 'ArrowLeft') LIB.turn(-1); if (e.key === 'ArrowRight') LIB.turn(1); });
    const nth = e => [...doors.children].indexOf(e.target.closest('a'));
    doors.addEventListener('pointerover', e => LIB.hover(nth(e))); doors.addEventListener('pointerleave', () => LIB.hover(-1));
    doors.addEventListener('focusin', e => { const i = nth(e); if (i >= 0) { LIB.face(i); LIB.hover(i); } });
  }

  // ── the real sites ──
  const rest = [...document.body.children].filter(e => e !== visit && !/SCRIPT|TEMPLATE/.test(e.tagName)); let loaded = '', busy = false, back = null;
  function load(id) {
    if (loaded === id) return; loaded = id; const p = project(id), f = document.createElement('iframe'); win.className = ''; win.style.backgroundImage = `url(img/${id}-${innerWidth < 700 ? 'm' : 'd'}.webp?v=3)`;
    f.title = p.name + ' website'; f.allow = 'fullscreen'; f.onload = () => setTimeout(() => f.isConnected && win.classList.add('ready'), p.wait || 500); f.src = p.url; win.replaceChildren(f);
  }
  async function enter(id) {
    if (busy) return; busy = true; const p = project(id); back = document.activeElement; load(id); page.classList.add('away'); await LIB?.through(id); busy = false; if (now !== id) return;
    ['--c', '--f', '--a'].forEach((k, v) => visit.style.setProperty(k, p.panel[v]));
    $('visit-name').textContent = p.name; $('visit-out').href = p.url; visit.classList.remove('peek'); visit.classList.add('open'); visit.inert = false; rest.forEach(e => e.inert = true); root.classList.add('inside');
    $('visit-back').focus({ preventScroll: true }); history.pushState({ visit: id }, '');
  }
  // the site runs on the open pages, then grows out of them to fill the screen
  if (LIB) LIB.onspread = r => {
    if (visit.classList.contains('open')) return; const on = !!r && loaded === now; visit.classList.toggle('peek', on); if (!on) return;
    const w = innerWidth, h = innerHeight - 60, k = Math.max(r.w / w, r.h / h), x = r.x + (r.w - w * k) / 2, cx = (w * k - r.w) / 2 / k, cy = (h * k - r.h) / k;
    win.style.cssText = win.style.cssText.replace(/(transform|clip-path):[^;]*;?/g, '') + `transform:translate(${x.toFixed(2)}px,${r.y.toFixed(2)}px) scale(${k.toFixed(5)});clip-path:inset(0 ${cx.toFixed(1)}px ${Math.max(0, cy).toFixed(1)}px ${cx.toFixed(1)}px)`;
  };
  function leave() { visit.classList.remove('open'); visit.inert = true; rest.forEach(e => e.inert = false); root.classList.remove('inside'); page.classList.remove('away'); LIB?.pose(now); back?.focus?.({ preventScroll: true }); }
  const shut = () => { if (!visit.classList.contains('open')) return; leave(); if (history.state?.visit) history.back(); };
  addEventListener('popstate', () => { if (visit.classList.contains('open') && !history.state?.visit) leave(); });
  addEventListener('keydown', e => { if (e.key === 'Escape') { shut(); menu(false); } });
  $('visit-back').onclick = shut; $('visit-like').onclick = () => { shut(); setTimeout(() => location.hash = 'start', 80); };
  if (history.state?.visit) history.replaceState(null, '');

  // ── the inquiry form ──
  function wire() {
    const form = $('form'), status = $('status'), send = $('send'), keep = ['business', 'name', 'email', 'need', 'message'];
    if (need) { draft.need = need; need = ''; } keep.forEach(k => { if (draft[k]) form.elements[k].value = draft[k]; });
    form.addEventListener('input', e => { e.target.removeAttribute('aria-invalid'); keep.forEach(k => draft[k] = form.elements[k].value); });
    const body = d => `Business: ${d.business}\nName: ${d.name}\nEmail: ${d.email}\nLooking for: ${d.need}\n\n${d.message}`;
    form.addEventListener('submit', async e => {
      e.preventDefault(); $('plan-b').hidden = true;
      const bad = [...form.elements].filter(x => x.required && (!x.value.trim() || !x.validity.valid)); bad.forEach(x => x.setAttribute('aria-invalid', 'true'));
      if (bad.length) { status.textContent = bad[0].id === 'mail' && bad[0].value ? "That email doesn't look right. Can you check it?" : `Please fill in: ${bad.map(x => x.labels[0].textContent.toLowerCase()).join(', ')}.`; bad[0].focus(); return; }
      const d = Object.fromEntries(new FormData(form)); send.disabled = true; status.textContent = 'Sending…';
      try {
        const r = await fetch(ENDPOINT, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(d), signal: AbortSignal.timeout(12000) }), out = await r.json(); if (!r.ok || !out.ok) throw 0;
        status.textContent = `Thank you, ${d.name.split(' ')[0]}. Your inquiry is in my inbox and I'll write back to ${d.email}.`; form.elements.message.value = draft.message = '';
      } catch {
        $('mailto').href = `mailto:${INBOX}?subject=${encodeURIComponent('Website inquiry from ' + d.business)}&body=${encodeURIComponent(body(d))}`;
        $('copy').onclick = async () => { try { await navigator.clipboard.writeText(body(d)); status.textContent = `Copied. Paste it into an email to ${INBOX}.`; } catch { status.textContent = `Couldn't copy it here. Please write to ${INBOX}.`; } };
        status.textContent = "It hasn't sent yet, but your message is ready to go from your own email."; $('plan-b').hidden = false;
      } finally { send.disabled = false; }
    });
  }
  route(true);
}
