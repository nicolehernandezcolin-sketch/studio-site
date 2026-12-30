// Pages and navigation. Every page has its own address (#work, #pixie, #shops, #start), so links, bookmarks and the back button work.
// library.js draws the room behind them; without it the same doors and books show as plain cards.
{
  const $ = i => document.getElementById(i), root = document.documentElement, page = $('page'), LIB = window.LIBRARY;
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!LIB) { root.classList.remove('live', 'tall'); root.classList.add('flat', 'drawn'); }
  const pic = (id, alt = '') => `<picture><source media="(max-width:700px)" srcset="img/${id}-m.webp?v=4"><img src="img/${id}-d.webp?v=4" alt="${alt}" width="1600" height="1000"></picture>`;
  const project = id => PROJECTS.find(p => p.id === id);
  const stage = i => `<h2>${STEPS[i].name}</h2><p>${STEPS[i].text}</p>`;
  const book = (left, right, cls = '') => `<section class="book ${cls}"><div class="leaf l">${left}</div><div class="leaf r">${right}</div></section>`;

  // ── a real site running in a frame: it wakes when someone points at it, and one runs at a time ──
  const touch = !matchMedia('(hover: hover)').matches; let awake = null;
  const live = id => `<div class="live-site" data-live="${id}">${pic(id, project(id).name + ' website')}<button type="button" class="wake">Try it live</button></div>`;
  const sleep = () => { if (!awake) return; awake.watch.disconnect(); awake.frame.remove(); awake.el.classList.remove('awake', 'ready'); awake = null; window.LIBRARY?.rest(false); };
  function wake(el) {
    if (!el || awake?.el === el) return; sleep(); const p = project(el.dataset.live), f = document.createElement('iframe'); f.title = p.name + ' website'; f.allow = 'fullscreen'; f.tabIndex = -1;
    const size = () => { const w = el.clientWidth, h = el.clientHeight, W = w < 520 ? Math.max(w, 390) : Math.max(w, 1180), k = w / W; f.style.cssText = `width:${W}px;height:${Math.ceil(h / k)}px;transform:scale(${k})`; }, watch = new ResizeObserver(size);
    awake = { el, frame: f, watch }; el.classList.add('awake'); f.onload = () => setTimeout(() => f.isConnected && el.classList.add('ready'), p.wait || 400); f.src = p.url; el.append(f); size(); watch.observe(el); window.LIBRARY?.rest(true);
  }
  // a click on the running page steps all the way in: the click itself belongs to that site, but it moves the focus into its frame
  let over = null; addEventListener('blur', () => setTimeout(() => { if (awake && document.activeElement === awake.frame && (over === awake.el || touch)) enter(awake.el.dataset.live); }));
  // a book on the What I build shelf: it comes forward showing its cover, the cover swings open, pages flip past in gold dust, and the site lights up
  let undo = () => {};
  function conjure(t, wait) {
    undo(); if (matchMedia('(prefers-reduced-motion: reduce)').matches || !t.animate) return 0;
    const spread = t.querySelector('.spread'), shelf = t.parentElement, wide = innerWidth >= 900, turn = wait + (wide ? 620 : 260), flip = document.createElement('div'), dust = document.createElement('div'), run = [], N = 5, end = turn + 190 + N * 130 + 800;
    flip.className = 'flip'; dust.className = 'dust'; flip.setAttribute('aria-hidden', 'true'); dust.setAttribute('aria-hidden', 'true');
    flip.innerHTML = '<i class="sheet"></i>'.repeat(N) + `<div class="cover"><div class="front"><img src="${t.querySelector('.spine img').src}" alt=""><b>${t.querySelector('.spine span').textContent}</b></div><div class="back"></div></div>`;
    spread.append(flip); shelf.append(dust); t.classList.add('turning');
    const go = (el, frames, delay, duration, easing = 'cubic-bezier(.45,.05,.3,1)') => run.push(el.animate(frames, { delay, duration, easing, fill: 'both' }));
    const swing = [{ transform: 'rotateY(0deg)', opacity: 1 }, { opacity: 1, offset: .72 }, { transform: 'rotateY(-168deg)', opacity: 0 }];
    go(t, [{ transform: 'none' }, { transform: 'translateY(-16px) scale(1.025)', offset: .35 }, { transform: 'translateY(-10px) scale(1.02)', offset: .7 }, { transform: 'none' }], wait, end - wait, 'ease-in-out');
    go(flip.lastElementChild, [{ transform: 'rotateY(0deg)' }, { transform: 'rotateY(-168deg)' }], turn, 950); go(flip.querySelector('.back'), [{ opacity: 1 }, { opacity: 0 }], turn + 640, 310, 'linear'); [...flip.querySelectorAll('.sheet')].reverse().forEach((l, i) => go(l, swing, turn + 190 + i * 130, 800));
    go(spread.querySelector('.live-site'), [{ filter: 'brightness(1.6)', boxShadow: '0 0 0 4px #ffe9a8, 0 0 90px 30px rgba(255,205,110,.9)' }, { filter: 'brightness(1)', boxShadow: '0 0 0 4px #f0b850, 0 0 0 0 rgba(255,205,110,0)' }], end - 620, 1100, 'ease-out');
    const a = t.offsetLeft, W = wide ? shelf.clientWidth - 4 * t.querySelector('.spine').offsetWidth - 32 : shelf.clientWidth, x0 = wide ? [...shelf.children].indexOf(t) * (t.querySelector('.spine').offsetWidth + 8) : a, H = spread.offsetHeight, top = spread.offsetTop + t.offsetTop;
    for (let i = 0; i < (wide ? 70 : 36); i++) { const m = document.createElement('i'), z = 5 + Math.random() ** 2 * 15, x = x0 + W * (Math.random() ** 1.5 * .95), y = top + H * (.1 + Math.random() * .85), dx = (Math.random() - .5) * 90, up = 60 + Math.random() * 170; m.style.cssText = `width:${z}px;height:${z}px;left:${x}px;top:${y}px`; dust.append(m);
      go(m, [{ transform: 'translate(0,0) scale(.2)', opacity: 0 }, { opacity: 1, offset: .2 }, { opacity: .35, offset: .34 }, { opacity: 1, offset: .46 }, { opacity: .3, offset: .6 }, { opacity: .9, offset: .74 }, { transform: `translate(${dx}px,${-up}px) scale(1)`, opacity: 0 }], turn + Math.random() * 1100, 1100 + Math.random() * 900, 'ease-out'); }
    const free = setTimeout(() => t.classList.add('free'), turn), over = setTimeout(() => { flip.remove(); t.classList.remove('turning', 'free'); }, end), last = setTimeout(() => undo(), end + 1400);
    undo = () => { [free, over, last].forEach(clearTimeout); run.forEach(k => k.cancel()); flip.remove(); dust.remove(); t.classList.remove('turning', 'free'); undo = () => {}; };
    return end - 250;
  }
  function wireLive() {
    page.querySelectorAll('.live-site').forEach(el => { let soon; el.addEventListener('pointerenter', e => { over = el; if (e.pointerType === 'mouse') soon = setTimeout(() => wake(el), 160); }); el.addEventListener('pointerleave', () => { over = null; clearTimeout(soon); }); el.querySelector('.wake').onclick = () => wake(el); });
    const T = [...page.querySelectorAll('.tome')]; let soon = 0; if (!T.length) return;
    const open = (t, first) => {
      if (t.classList.contains('open')) return; T.forEach(o => { const on = o === t; o.classList.toggle('open', on); o.querySelector('.spine').setAttribute('aria-expanded', on); o.querySelector('.spread').inert = !on; });
      sleep(); clearTimeout(soon); const ms = conjure(t, first ? 500 : 0); if (!touch) soon = setTimeout(() => t.isConnected && t.classList.contains('open') && wake(t.querySelector('.live-site')), ms || (first ? 1200 : 650)); };
    T.forEach(t => { const s = t.querySelector('.spine'); let h; s.onclick = () => open(t); s.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') h = setTimeout(() => open(t), 140); }); s.addEventListener('pointerleave', () => clearTimeout(h)); }); open(T[0], true);
  }

  const light = (pane, g) => { const old = [...pane.children]; pane.append(g); requestAnimationFrame(() => requestAnimationFrame(() => g.classList.add('in'))); setTimeout(() => old.forEach(e => e.remove()), 700); };
  const dream = need => { const pane = page.querySelector('.crown .pane'), d = DREAMS[need]; if (!LIB || !pane || !d) return;
    const g = LIB.glass(d[0], d.slice(1)), x = g.getContext('2d'), l = x.createRadialGradient(256, 369, 20, 256, 369, 420); l.addColorStop(0, 'rgba(255,236,180,.5)'); l.addColorStop(1, 'rgba(255,200,130,0)'); x.globalCompositeOperation = 'screen'; x.fillStyle = l; x.fillRect(0, 0, 512, 1024); light(pane, g); }; // lit from behind, like the emails
  // the stained glass window a visitor makes on How it goes, painted by the same hand as the library's own
  function wireLook() {
    const pane = $('pane'), pick = k => LOOKS[k][page.querySelector(`[name=${k}]:checked`).value];
    const draw = () => { const m = pick('imagery'), c = pick('colors'), g = LIB.glass(m[0], c.slice(1)); pane.setAttribute('aria-label', `A stained glass window: ${m[1]}, in ${c[0]} colors`); light(pane, g); };
    page.querySelectorAll('.look input').forEach(i => i.onchange = draw); draw();
    const own = $('own'), told = /^What draws me in:.*\n*/; own.value = (draft.visuals || '').replace(told, ''); let chose = told.test(draft.visuals || ''); page.querySelector('.look').addEventListener('change', e => { if (e.target.type === 'radio') chose = true; }); own.oninput = () => { draft.visuals = own.value; };
    $('keep-look').onclick = () => { draft.visuals = [(chose || !own.value.trim()) && `What draws me in: ${pick('imagery')[1].toLowerCase()} imagery, ${pick('colors')[0].toLowerCase()} colors.`, own.value.trim()].filter(Boolean).join('\n'); nav('start'); };
  }

  const PAGES = {
    home: { room: 'hall', html: () => `<section class="welcome"><h1>Websites people walk into</h1><p>I'm Nicole. I design and build immersive websites for businesses that want to be remembered. Pick a door.</p><p class="hint">Drag to look around, scroll to walk</p></section>` },
    work: { name: 'Work', room: 'work', html: () => `<section class="welcome"><h1>Worlds I've built</h1><p>Every book here opens into a real website. Pick one and step in.</p><p class="hint">Drag to look around, scroll to walk</p></section>` },
    services: { name: 'What I build', room: 'read', html: () => `<section class="shelf"><h1>What I build</h1><p>Five kinds of websites, each with a real one running inside. Open a book, then click the page to step in.</p>
      <div class="tomes">${BUILDS.map((b, i) => { const p = project(b.see); return `<article class="tome" style="--c:${p.panel[0]};--f:${p.panel[1]};--a:${p.panel[2]}"><button type="button" class="spine" aria-expanded="false" aria-controls="tome-${i}"><img src="img/${p.id}-m.webp?v=4" alt=""><span>${b.name}</span></button>
        <div class="spread" id="tome-${i}">${live(p.id)}<div class="about"><h2>${b.name}</h2><p>${b.text}</p><p class="acts"><button type="button" class="btn" data-enter="${p.id}">Step inside</button><a class="on" href="/start" data-need="${b.need}">Ask for one</a><a class="on" href="/${b.id}">Read more</a></p></div></div></article>`; }).join('')}</div></section>` },
    process: { name: 'How it goes', room: 'read', html: () => `<div class="flow">${book(
      `<h1>How it goes</h1>${stage(0)}<div class="mini lib" aria-hidden="true"><b>The First Page</b><i class="hole"></i><p>Your name</p><p>Your business</p><p>Your ideas</p></div>`, `${stage(1)}<dl class="talk">${TALK.map(t => `<div><dt>${t[0]}</dt><dd>${t[1]}</dd></div>`).join('')}</dl>`, 'steps')}
      ${LIB ? `<section class="book look"><div class="leaf l"><h2>What draws you in?</h2><p>On the call we talk about the colors and imagery that inspire you. Try a few here and watch the window change.</p>
        ${[['imagery', 'Imagery'], ['colors', 'Colors']].map(([k, n]) => `<fieldset><legend>${n}</legend>${LOOKS[k].map((o, i) => `<label class="pick"><input type="radio" name="${k}" value="${i}"${i === 1 ? ' checked' : ''}>${k === 'colors' ? `<i>${o.slice(2, 6).map(c => `<b style="background:${c}"></b>`).join('')}</i>` : ''}<span>${k === 'colors' ? o[0] : o[1]}</span></label>`).join('')}</fieldset>`).join('')}
        <div class="own"><label for="own">Or describe the visuals you're drawn to</label><textarea id="own" rows="3" maxlength="1100" aria-describedby="own-tip"></textarea><p id="own-tip" class="tip">Colors, places, art, films, textures, or links to websites you love.</p></div>
        <p class="acts"><button type="button" class="btn" id="keep-look">Add this to my first page</button></p></div><div class="leaf r"><div class="pane" id="pane" role="img"></div></div></section>` : ''}
      ${book(stage(2) + stage(3), `${stage(4)}<p class="acts"><a class="btn" href="/start">Start a project</a></p>`, 'steps last')}</div>` },
    start: { name: 'Start a project', room: 'read', html: () => $('t-start').innerHTML }
  };
  PROJECTS.forEach((p, i) => PAGES[p.id] = { name: p.name, up: 'work', room: 'work', at: i, html: () => {
    const n = PROJECTS[(i + 1) % PROJECTS.length];
    return `<section class="card" style="--c:${p.panel[0]};--f:${p.panel[1]};--a:${p.panel[2]}"><div class="exit"><a href="/work" class="out"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 12H5M11 5l-7 7 7 7"/></svg>All books</a><p class="k">${p.kind}</p></div><h1 style='font:${p.font}'>${p.name}</h1><p class="t">${p.text}</p>${LIB && !touch ? '<p class="try">The site is live on the pages. Go ahead and play with it.</p>' : ''}
      <div class="flatpic">${pic(p.id, p.name + ' website')}</div>
      <p class="acts"><button type="button" class="in" data-enter="${p.id}">Go in and look around</button><span class="turns"><a class="on" href="/${PROJECTS[(PROJECTS.indexOf(p) + PROJECTS.length - 1) % PROJECTS.length].id}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg><span>Previous</span></a><a class="on" href="/${n.id}"><span>Next book</span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg></a></span></p></section>`; } });
  BUILDS.forEach((b, i) => PAGES[b.id] = { name: b.name, up: 'services', room: 'read', html: () => {
    const p = project(b.see), n = BUILDS[(i + 1) % BUILDS.length];
    return book(`<h1>${b.name}</h1><p class="lead">${b.text}</p><p>${b.more}</p><p class="acts"><a class="btn" href="/start" data-need="${b.need}">Ask for one</a></p><p class="turnpage"><a href="/services">Contents</a><a href="/${n.id}">Next: ${n.name}</a></p>`,
      `${live(p.id)}<p class="acts"><button type="button" class="btn" data-enter="${p.id}">Step inside ${p.name}</button></p>`, 'one'); } });

  // ── moving between pages: a short glide inside one room, a fade between rooms. Never a trip through everything. ──
  const visit = $('visit'), win = $('win'), veil = $('veil'), doors = $('doors'); let now = null, need = '', token = 0; const draft = {};
  const wait = ms => new Promise(r => setTimeout(r, calm ? 0 : ms)), doorsOf = k => k === 'home' ? HALL : k === 'work' ? PROJECTS : [];
  function draw(k) {
    sleep(); const p = PAGES[k], list = doorsOf(k), up = p.up && PAGES[p.up];
    page.innerHTML = p.html(); page.className = 'r-' + p.room; scrollTo(0, 0);
    root.dataset.room = p.room; root.classList.toggle('pick', !!list.length);
    document.title = (p.name ? p.name + ', ' : '') + 'Nicole Hernandez web design';
    $('trail').innerHTML = k === 'home' ? '' : `<a href="/">Library</a>${up ? `<a href="/${p.up}">${up.name}</a>` : ''}<span aria-current="page">${p.name}</span>`;
    document.querySelectorAll('#nav a').forEach(a => a.toggleAttribute('data-on', [k, p.up].includes(idOf(a.pathname))));
    doors.innerHTML = list.map(d => `<a href="/${d.id}">${LIB || list === HALL ? '' : `<img src="img/${d.id}-m.webp?v=4" alt="">`}<span>${d.name}</span></a>`).join('');
    if (k === 'start') wire();
    wireLive(); if ($('pane')) wireLook();
  }
  async function go(k, first) {
    if (!PAGES[k]) k = 'home'; if (k === now) return;
    visit.classList.remove('peek'); visit.inert = true; LIB?.rest(false); const mine = ++token, was = now, a = PAGES[was], b = PAGES[k]; now = k; menu(false); if (loaded && loaded !== k) { loaded = ''; win.replaceChildren(); } if ($('visit').classList.contains('open')) leave();
    if (first) { draw(k); LIB?.pose(k, true); }
    else if (LIB && a.room === 'work' && b.room === 'work' && !root.classList.contains('faded')) { page.classList.add('away'); doors.innerHTML = ''; LIB.pose(k); await wait(420); if (mine !== token) return; draw(k); }
    else {
      if (LIB && doorsOf(was).some(d => d.id === k)) { LIB.toward(k); doors.classList.add('away'); page.classList.add('away'); await wait(620); if (mine !== token) return; } // through the door
      veil.classList.add('on'); root.classList.add('faded'); await wait(300); if (mine !== token) return;
      draw(k); LIB?.pose(k, true); doors.classList.remove('away'); await wait(120); if (mine !== token) return; veil.classList.remove('on'); root.classList.remove('faded');
    }
    if (!first) page.focus({ preventScroll: true });
    if (b.at !== undefined) setTimeout(() => { if (now === k && !navigator.connection?.saveData) load(k); }, LIB && !calm ? touch ? 1200 : 2200 : 300); // open the site while its book is opening
  }
  // every page has its own address, like /start, that can be sent by itself. Old links with a # still open and are tidied up.
  const idOf = path => path.replace(/^\/|(index)?\.html$|\/$/g, '') || 'home', nav = k => { if (!PAGES[k] || k === now) return menu(false); history.pushState(null, '', k === 'home' ? '/' : '/' + k); go(k); };
  const route = first => { const h = location.hash.slice(1); if (h && PAGES[h]) history.replaceState(null, '', h === 'home' ? '/' : '/' + h); go(idOf(location.pathname), first); };
  addEventListener('popstate', () => route());
  document.addEventListener('click', e => { const a = e.target.closest('a[href^="/"]'); if (!a || a.target || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return; e.preventDefault(); nav(idOf(a.pathname)); });
  document.addEventListener('click', e => { const a = e.target.closest('[data-need]'), b = e.target.closest('[data-enter]'); if (a) need = a.dataset.need; if (b) enter(b.dataset.enter); });
  const menu = on => { root.classList.toggle('menu', on); $('menu').setAttribute('aria-expanded', on); $('menu').textContent = on ? 'Close' : 'Menu'; };
  $('menu').onclick = () => menu(!root.classList.contains('menu'));

  if (LIB) {
    LIB.onframe = (spots, i, n) => { spots.forEach((s, k) => { const a = doors.children[k]; if (a) { a.style.transform = `translate(${s.x}px,${s.y}px) translate(-50%,-50%)`; a.style.width = s.w + 'px'; a.classList.toggle('off', !s.on); } }); const t = `${i + 1} of ${n}`; if ($('count').textContent !== t) $('count').textContent = t; };
    LIB.onpick = i => { const d = doorsOf(now)[i]; if (d) nav(d.id); else if (PAGES[now].at === i) enter(now); else if (PAGES[now].at !== undefined) nav(PROJECTS[i].id); };
    $('prev').onclick = () => LIB.turn(-1); $('next').onclick = () => LIB.turn(1);
    addEventListener('keydown', e => { if (!doorsOf(now).length) return; if (e.key === 'ArrowLeft') LIB.turn(-1); if (e.key === 'ArrowRight') LIB.turn(1); });
    const nth = e => [...doors.children].indexOf(e.target.closest('a'));
    doors.addEventListener('pointerover', e => LIB.hover(nth(e))); doors.addEventListener('pointerleave', () => LIB.hover(-1));
    doors.addEventListener('focusin', e => { const i = nth(e); if (i >= 0) { LIB.face(i); LIB.hover(i); } });
  }

  // ── the real sites ──
  const rest = [...document.body.children].filter(e => e !== visit && !/SCRIPT|TEMPLATE/.test(e.tagName)); let loaded = '', busy = false, back = null;
  function load(id) {
    if (loaded === id) return; loaded = id; const p = project(id), f = document.createElement('iframe'); win.className = ''; win.style.backgroundImage = `url(img/${id}-${innerWidth < 700 ? 'm' : 'd'}.webp?v=4)`;
    f.title = p.name + ' website'; f.allow = 'fullscreen'; f.onload = () => setTimeout(() => f.isConnected && win.classList.add('ready'), p.wait || 500); f.src = p.url; win.replaceChildren(f);
  }
  async function enter(id) {
    if (busy) return; busy = true; const p = project(id), from = now; sleep(); back = document.activeElement; load(id); page.classList.add('away'); await LIB?.through(id); busy = false; if (now !== from) return;
    ['--c', '--f', '--a'].forEach((k, v) => visit.style.setProperty(k, p.panel[v]));
    $('visit-name').textContent = p.name; $('visit-out').href = p.url; visit.classList.remove('peek'); visit.classList.add('open'); visit.inert = false; rest.forEach(e => e.inert = true); root.classList.add('inside');
    $('visit-back').focus({ preventScroll: true }); history.pushState({ visit: id }, '');
  }
  // the site runs on the open pages, then grows out of them to fill the screen
  if (LIB) LIB.onspread = r => {
    if (visit.classList.contains('open')) return; const on = !!r && loaded === now; if (visit.classList.contains('peek') !== on) { visit.classList.toggle('peek', on); visit.inert = !(on && !touch); LIB.rest(on); } if (!on) return;
    const w = innerWidth, h = innerHeight - 60, k = Math.max(r.w / w, r.h / h), x = r.x + (r.w - w * k) / 2, cx = (w * k - r.w) / 2 / k, cy = Math.max(0, (h * k - r.h) / k), up = Math.min(cy, h * (w < 700 && project(now).peek || 0));
    win.style.cssText = win.style.cssText.replace(/(transform|clip-path):[^;]*;?/g, '') + `transform:translate(${x.toFixed(2)}px,${(r.y - up * k).toFixed(2)}px) scale(${k.toFixed(5)});clip-path:inset(${up.toFixed(1)}px ${cx.toFixed(1)}px ${(cy - up).toFixed(1)}px ${cx.toFixed(1)}px)`;
  };
  function leave() { visit.classList.remove('open'); visit.inert = true; rest.forEach(e => e.inert = false); root.classList.remove('inside'); page.classList.remove('away'); LIB?.pose(now); if (loaded !== now) { loaded = ''; win.replaceChildren(); if (!touch) wake(page.querySelector('.tome.open .live-site, .one .live-site')); } back?.focus?.({ preventScroll: true }); }
  const shut = () => { if (!visit.classList.contains('open')) return; leave(); if (history.state?.visit) history.back(); };
  addEventListener('popstate', () => { if (visit.classList.contains('open') && !history.state?.visit) leave(); });
  addEventListener('keydown', e => { if (e.key === 'Escape') { if (visit.classList.contains('open')) shut(); else if (root.classList.contains('menu')) menu(false); else if (PROJECTS.some(p => p.id === now)) nav('work'); } });
  $('visit-back').onclick = shut; $('visit-like').onclick = () => { shut(); setTimeout(() => nav('start'), 80); };
  if (history.state?.visit) history.replaceState(null, '');

  // ── the inquiry form is The First Page; sending it gives the visitor a stamped Muse Card ──
  const today = () => new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  function member(d, no) {
    page.innerHTML = $('t-member').innerHTML; const put = (k, v) => { page.querySelector(`[data-k=${k}]`).textContent = v; };
    put('name', d.name); put('business', d.business); put('need', d.need); put('date', today()); put('stamp', today()); put('no', no ? 'No. ' + no : ''); put('hi', `Thank you, ${d.name.split(' ')[0]}. Your first page is written.`); put('mail', d.email); dream(d.need);
    scrollTo(0, 0); page.focus({ preventScroll: true });
  }
  function wire() {
    page.querySelector('[data-k=today]').textContent = today();
    const form = $('form'), status = $('status'), send = $('send'), keep = ['business', 'name', 'email', 'need', 'visuals', 'message'];
    if (need) { draft.need = need; need = ''; } keep.forEach(k => { if (draft[k]) form.elements[k].value = draft[k]; });
    dream(form.elements.need.value); form.elements.need.addEventListener('change', e => dream(e.target.value));
    form.addEventListener('input', e => { e.target.removeAttribute('aria-invalid'); status.textContent = ''; keep.forEach(k => draft[k] = form.elements[k].value); });
    const body = d => `Business: ${d.business}\nName: ${d.name}\nEmail: ${d.email}\nLooking for: ${d.need}\n\n${d.message}`;
    form.addEventListener('submit', async e => {
      e.preventDefault(); $('plan-b').hidden = true;
      const bad = [...form.elements].filter(x => x.required && (!x.value.trim() || !x.validity.valid)); bad.forEach(x => x.setAttribute('aria-invalid', 'true'));
      if (bad.length) { status.textContent = bad[0].id === 'mail' && bad[0].value ? "That email doesn't look right. Can you check it?" : `Please fill in: ${bad.map(x => x.labels[0].textContent.toLowerCase()).join(', ')}.`; bad[0].focus(); return; }
      const d = Object.fromEntries(new FormData(form)), seen = d.visuals.trim(); delete d.visuals; if (seen) d.message = `Visuals I'm drawn to:\n${seen}\n\nMy ideas, and how I want people to feel:\n${d.message.trim()}`; send.disabled = true; status.textContent = 'Sending…';
      try {
        const r = await fetch(ENDPOINT, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(d), signal: AbortSignal.timeout(12000) }), out = await r.json(); if (!r.ok || !out.ok) throw 0;
        draft.message = draft.visuals = ''; member(d, out.card);
      } catch {
        $('mailto').href = `mailto:${INBOX}?subject=${encodeURIComponent('Website inquiry from ' + d.business)}&body=${encodeURIComponent(body(d))}`;
        $('copy').onclick = async () => { try { await navigator.clipboard.writeText(body(d)); status.textContent = `Copied. Paste it into an email to ${INBOX}.`; } catch { status.textContent = `Couldn't copy it here. Please write to ${INBOX}.`; } };
        status.textContent = "It hasn't sent yet, but your message is ready to go from your own email."; $('plan-b').hidden = false;
      } finally { send.disabled = false; }
    });
  }
  route(true);
}
