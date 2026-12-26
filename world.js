// The 3D walk: one room per project, a door in every far wall, and a last door the visitor designs.
{
  const T = window.THREE, root = document.documentElement, cv = document.getElementById('world');
  let gl = null;
  try { if (T && !matchMedia('(prefers-reduced-motion: reduce)').matches) gl = new T.WebGLRenderer({ canvas: cv, antialias: true, alpha: true, powerPreference: 'high-performance' }); } catch {}
  if (gl) {
    root.classList.add('live');
    window.dispatchEvent(new Event('yours'));
    const $ = i => document.getElementById(i), N = PROJECTS.length;
    const GAP = 16, FROM = 12, EYE = 2.1, FOV = 45, PH = 5.6, PD = PH / 2 / Math.tan(FOV * Math.PI / 360);
    const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), mix = (a, b, t) => a + (b - a) * t;
    const step = (a, b, x) => { x = clamp((x - a) / (b - a)); return x * x * (3 - 2 * x); };

    gl.shadowMap.enabled = true; gl.shadowMap.autoUpdate = false; gl.shadowMap.type = T.PCFSoftShadowMap;
    const scene = new T.Scene(), cam = new T.PerspectiveCamera(FOV, 1, .05, 60);
    scene.background = new T.Color(); scene.fog = new T.Fog('#fff', 14, 40);
    const sky = new T.HemisphereLight('#fff', '#fff', 2.1), sun = new T.DirectionalLight('#fff6e8', 2.1);
    sun.castShadow = true; sun.shadow.mapSize.set(1536, 1536); sun.shadow.radius = 5; sun.shadow.bias = -.0006; sun.shadow.normalBias = .03;
    Object.assign(sun.shadow.camera, { left: -11, right: 11, top: 11, bottom: -9, near: 1, far: 34 });
    scene.add(sky, sun, sun.target);

    // ── the door ──
    const K = window.WORLDS(T, innerWidth < 700), { G, glow, put, clay, lit } = K;
    const outline = (kind, g = 0, path = new T.Shape()) => {
      const w = 1.2 + g;
      if (kind === 'Round') path.absarc(0, 2.02, 1.92 + g, 0, Math.PI * 2);
      else if (kind === 'Square') { path.moveTo(-w, -.02); path.lineTo(w, -.02); path.lineTo(w, 4 + g); path.lineTo(-w, 4 + g); path.closePath(); }
      else { path.moveTo(-w, -.02); path.lineTo(-w, 3); path.absarc(0, 3, w, Math.PI, 0, true); path.lineTo(w, -.02); path.closePath(); }
      return path;
    };
    const ring = (kind, out, inn = 0) => { const s = outline(kind, out); s.holes.push(outline(kind, inn, new T.Path())); return s; };
    const solid = (shape, depth, bevel = 0) => new T.ExtrudeGeometry(shape, { depth, curveSegments: 40, bevelEnabled: !!bevel, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 3 });

    const sign = (text, font, colour, halo) => K.canvas(2048, 480, x => {
      x.fillStyle = colour; x.textAlign = 'center'; x.textBaseline = 'middle';
      let s = 300; do { x.font = font.replace('1em', s + 'px'); s -= 6; } while (x.measureText(text).width > 1860 && s > 40);
      x.shadowColor = halo; x.shadowBlur = 34; x.fillText(text, 1024, 250); x.shadowBlur = 10; x.fillText(text, 1024, 250);
    });
    const spillTex = K.canvas(256, 256, x => { // light falling out of the doorway, widening toward the visitor
      const g = x.createLinearGradient(0, 0, 0, 256); g.addColorStop(0, 'rgba(255,255,255,.95)'); g.addColorStop(1, 'rgba(255,255,255,0)');
      x.filter = 'blur(5px)'; x.fillStyle = g; x.beginPath(); x.moveTo(92, 0); x.lineTo(164, 0); x.lineTo(240, 256); x.lineTo(16, 256); x.fill();
    });
    const skyTex = c => { const t = K.canvas(8, 512, (x, w, h) => { const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(.3, c[0]); g.addColorStop(.66, c[1]); g.addColorStop(.93, c[2]); x.fillStyle = g; x.fillRect(0, 0, w, h); }); t.repeat.set(1 / 60, 1 / 17); t.offset.set(.5, 1 / 17); return t; };

    // ── rooms: a painted sky with a doorway cut in it, a landscape in front ──
    const plane = G.plane;
    // the picture behind a door is a hole in this canvas: the real site runs underneath it (site.js)
    const hole = () => new T.MeshBasicMaterial({ color: '#000', transparent: true, fog: false, depthWrite: false, blending: T.CustomBlending, blendSrc: T.ZeroFactor, blendDst: T.OneMinusSrcAlphaFactor, blendSrcAlpha: T.ZeroFactor, blendDstAlpha: T.OneMinusSrcAlphaFactor });
    function build(p, i) {
      const g = new T.Group(), z = -i * GAP, w = p.id === 'yours' ? K.yours(p) : K[p.id]; g.position.z = z;
      const floor = put(g, plane, clay(w.ground, { roughness: .9, transparent: !!w.mirror, opacity: w.mirror || 1 }), 0, 0, GAP / 2 + 2, 70, GAP + 4, 1); floor.rotation.x = -Math.PI / 2; floor.castShadow = false;
      const s = new T.Shape(); s.moveTo(-30, -1); s.lineTo(30, -1); s.lineTo(30, 16); s.lineTo(-30, 16); s.closePath(); s.holes.push(outline(p.shape, .1, new T.Path()));
      put(g, new T.ShapeGeometry(s, 40), lit('#fff', { map: skyTex(w.sky), fog: false }));
      const jamb = clay(w.frame, { roughness: .6 }); put(g, solid(ring(p.shape, .26), .66, .03), jamb, 0, 0, -.5);
      if (w.neon) { put(g, new T.ShapeGeometry(ring(p.shape, .31, .265), 40), lit(w.neon, { fog: false }), 0, 0, .21); put(g, new T.ShapeGeometry(ring(p.shape, .02, -.02), 40), lit(w.neon, { fog: false }), 0, 0, .2); glow(g, w.neon, 0, 2.1, .05, 9, .22); }
      const trim = new T.Group(); w.dress(trim, outline, p.shape); g.add(trim);

      const hinge = new T.Group(), hx = p.shape === 'Round' ? 1.92 : 1.2, round = p.shape === 'Round'; hinge.position.set(-hx, 0, .1);
      const e = w.mirror ? .3 : .06, wood = clay(w.leaf, { roughness: .9, emissive: w.leaf, emissiveIntensity: e }), deep = clay(w.inset, { roughness: .9, emissive: w.inset, emissiveIntensity: e });
      put(hinge, solid(outline(p.shape, -.03), .1, .02), wood, hx);
      if (round || p.shape === 'Arch') { const k = .76, o = put(hinge, solid(outline(p.shape, -.03), .04, .02), deep, hx, round ? 2.02 * (1 - k) : .32, .1, k, round ? k : .84, 1); if (w.neon) put(hinge, new T.ShapeGeometry(ring(p.shape, -.03, -.055), 40), lit(w.neon, { fog: false }), hx, o.position.y, .17, k, round ? k : .84, 1); }
      else for (const [px, py, sx, sy] of [[-.5, 1, .78, 1.35], [.5, 1, .78, 1.35], [-.5, 2.85, .78, 1.7], [.5, 2.85, .78, 1.7]]) put(hinge, G.box, deep, hx + px, py, .13, sx, sy, .05);
      w.leafArt?.(hinge, hx);
      put(hinge, G.ball, clay(w.knob, { roughness: .25, metalness: .2 }), hx * 2 - .24, 1.95, .26, .1); g.add(hinge);

      const props = new T.Group(); w.make(props); g.add(props); if (innerWidth < 700 && !['pixie', 'yours'].includes(p.id)) props.children.forEach(o => { if (o.isGroup) { o.position.x *= .7; o.scale.multiplyScalar(.78); } }); // bring things into a narrow view
      const live = []; props.traverse(o => { if (Object.keys(o.userData).length) { o.userData.y = o.position.y; o.userData.x = o.position.x; live.push(o); } });
      if (w.mirror) { const m = props.clone(); m.scale.y = -1; m.traverse(o => { o.castShadow = o.receiveShadow = false; if (Object.keys(o.userData).length) live.push(o); o.renderOrder = -2; }); m.children.filter(o => o.type === 'GridHelper' || o.isInstancedMesh).forEach(o => m.remove(o)); g.add(m); }
      trim.traverse(o => { if (o.userData.blink !== undefined) live.push(o); });

      const signM = new T.MeshBasicMaterial({ transparent: true, depthWrite: false, fog: false }); const board = new T.Mesh(plane, signM); board.position.set(0, p.id === 'samsara' || p.shape === 'Round' ? 5.15 : 5.02, .5); board.renderOrder = 3; g.add(board);
      const spill = new T.Mesh(plane, new T.MeshBasicMaterial({ map: spillTex, color: w.glow, transparent: true, depthWrite: false, opacity: 0, blending: T.AdditiveBlending, fog: false })); spill.rotation.x = -Math.PI / 2; spill.position.set(0, .03, 3.6); spill.scale.set(8.4, 7, 1); g.add(spill);
      const lamp = new T.PointLight(w.glow, 0, 11, 1.6); lamp.position.set(.5, 2.2, .05); g.add(lamp);
      const pic = new T.Mesh(plane, p.id === 'yours' ? new T.MeshBasicMaterial({ transparent: true, fog: false, color: '#fff3c9' }) : hole()); scene.add(g, pic);
      return { p, w, g, z, hinge, props, board, signM, spill, lamp, pic, live, open: 0, floor };
    }
    const lum = c => new T.Color(c).getHSL({}).l;
    const label = r => { r.signM.map?.dispose(); r.signM.map = sign(r.p.sign || r.p.name || 'Your business', r.p.font || '800 1em Anybody', r.w.ink, lum(r.w.ink) > .5 ? 'rgba(0,10,20,.6)' : 'rgba(255,255,255,.75)'); r.signM.needsUpdate = true; };
    const yours = () => ({ id: 'yours', ...window.YOURS });
    const rooms = PROJECTS.map(build); rooms.push(build(yours(), N)); rooms.forEach(label);
    Promise.allSettled([...PROJECTS.map(p => document.fonts.load(p.font.replace('1em', '100px'), p.sign || p.name)), document.fonts.load('800 100px Anybody')]).then(() => rooms.forEach(label));

    let ease = 1, slow = 0, tick = 0, party = 0, W = 1, H = 1, tall = false, still = 0, facing = -2, since = 0, woke = -1;
    function size() {
      const w = innerWidth, h = cv.clientHeight; if (w === W && h === H) return;
      still = 0; W = w; H = h; tall = W / H < .85; cam.aspect = W / H;
      gl.setPixelRatio(Math.min(devicePixelRatio, tall ? 2 : 1.6) * ease); gl.setSize(W, H, false);
      rooms.forEach(r => {
        r.pic.scale.set(Math.max(PH * W / H * 1.02, 4.6), PH * 1.02, 1);
        r.board.scale.set(tall ? 4 : 5.6, (tall ? 4 : 5.6) * 480 / 2048, 1);
      });
      LIVE.wins.forEach(w => { w.style.width = W + 'px'; w.style.height = H + 'px'; });
    }
    addEventListener('resize', size);

    window.addEventListener('yours', () => {
      const old = rooms[N], p = yours();
      if (old.p.sky === p.sky && old.p.shape === p.shape) { if (old.p.name !== p.name) { old.p = p; label(old); } return; }
      scene.remove(old.g, old.pic); const r = rooms[N] = build(p, N); r.open = 0; r.pic.scale.copy(old.pic.scale); r.board.scale.copy(old.board.scale); label(r);
      old.g.traverse(o => { if (o.isMesh) { o.material.dispose(); if (!K.shared.has(o.geometry)) o.geometry.dispose(); } }); old.signM.map?.dispose();
    });
    window.addEventListener('sent', () => { party = 1; });

    // ── the walk ──
    const stops = PROJECTS.map(p => $(p.id)), caps = stops.map(s => s.querySelector('.cap')), dots = [...$('rail').children];
    const HOLD = .7; // how far through a section its picture fills the screen
    const span = () => stops[0].offsetHeight; // the last section is one screen longer, so it finishes before the next part slides over
    const goTo = i => scrollTo({ top: stops[i].offsetTop + span() * HOLD });
    dots.forEach((d, i) => d.onclick = () => goTo(i));
    document.addEventListener('click', e => { const a = e.target.closest('a[href^="#"]'); if (!a) return; const id = a.hash.slice(1), i = id === 'work' ? 0 : PROJECTS.findIndex(p => p.id === id); if (i >= 0) { e.preventDefault(); goTo(i); } });
    caps.forEach((c, i) => c.addEventListener('focusin', () => { if (+c.style.opacity < .5) goTo(i); }));

    const v3 = new T.Vector3(); let pos = null, mx = 0, my = 0, tx = 0, ty = 0, was = 0;
    if (matchMedia('(pointer:fine)').matches) addEventListener('pointermove', e => { tx = e.clientX / W - .5; ty = e.clientY / H - .5; });
    
    // ── going in: walk through the door, then the real site opens in the page ──
    const ray = new T.Raycaster(), pt = new T.Vector2(); let hover = 0, over = false, entering = false;
    const hit = (x, y) => { if (pos === null) return -1; const i = clamp(Math.floor(pos), 0, N), q = pos < 0 ? 0 : pos - i; if (i === N || q > .9) return -1; if (q > .56) return i; pt.set(x / W * 2 - 1, 1 - y / H * 2); ray.setFromCamera(pt, cam); const r = rooms[i], d = new T.Vector3(); const t = (r.z - ray.ray.origin.z) / ray.ray.direction.z; ray.ray.at(t, d); return Math.abs(d.x) < (r.p.shape === 'Round' ? 1.95 : 1.4) && d.y > 0 && d.y < 4.3 ? i : -1; };
    const free = e => !e.target.closest('a,button,input,select,textarea,form,label,header,.cap,.build,.how,footer,#visit');
    document.addEventListener('click', e => { if (!free(e)) return; const i = hit(e.clientX, e.clientY); if (i >= 0) window.enterSite(i); });
    document.addEventListener('pointermove', e => { over = e.pointerType === 'mouse' && free(e) && hit(e.clientX, e.clientY) >= 0; root.classList.toggle('knock', over); });
    window.walkIn = i => new Promise(done => { // resolves when the picture fills the screen
      const to = stops[i].offsetTop + span() * HOLD, from = scrollY, t0 = performance.now(), ms = clamp(Math.abs(to - from) * .9, 350, 1900); entering = true; root.style.scrollBehavior = 'auto';
      (function go(n) { const k = clamp((n - t0) / ms); scrollTo(0, mix(from, to, k * k * (3 - 2 * k))); if (k < 1) requestAnimationFrame(go); else { entering = false; root.style.scrollBehavior = ''; setTimeout(done, 350); } })(t0);
    });

    function target() { // -1..0 is the opening view, 0..N the projects, N..N+1 the last door
      const y = scrollY, s0 = stops[0].offsetTop;
      if (y < s0) return y / s0 - 1;
      for (let i = 0; i < N; i++) { const t = stops[i].offsetTop; if (y < t + span()) return i + (y - t) / span(); }
      if (y < $('build').offsetTop) return N + .001;
      const st = $('start'); return N + clamp((y - st.offsetTop + innerHeight * .6) / (innerHeight * .6), .001, 1);
    }
    function frame(now) {
      requestAnimationFrame(frame);
      const dt = Math.min(.05, (now - was) / 1000 || .016); was = now;
      const y = scrollY, b = $('build').offsetTop, st = $('start').offsetTop;
      if (document.hidden || root.classList.contains('inside') || (y > b && y + innerHeight < st)) { if (woke !== -1 && !root.classList.contains('inside') && !document.hidden) { woke = -1; LIVE.wake(-1); } return; } // covered by a solid section
      const want = target(); if (pos === null || (Math.abs(want - pos) > 1.2 && !entering)) pos = want;
      hover += ((over ? 1 : 0) - hover) * Math.min(1, dt * 6);
      const e = 1 - Math.exp(-dt * 7); pos += (want - pos) * e; mx += (tx - mx) * e * .5; my += (ty - my) * e * .5;

      const at = clamp(Math.floor(pos), 0, N), q = pos < 0 ? 0 : pos - at, last = at === N, r = rooms[at];
      let z = r.z + FROM, ox = 0, oy = 0;
      if (!last) {
        z = q < .4 ? mix(FROM, PD, step(0, .4, q) * .55 + q / .4 * .45) : q < .58 ? mix(PD, -.8, step(.4, .58, q)) : q < .85 ? mix(-.8, -1.6, (q - .58) / .27) : mix(-1.6, FROM - GAP + (tall ? 2.5 : 0), step(.85, 1, q));
        if (tall) z += 2.5 * (1 - step(.12, .42, q)) * (q < .42);
        z += r.z; const s = 1 - step(-.75, .12, pos);
        if (tall) oy = -.2 * s; else ox = -.23 * s; oy = Math.min(oy, -.055 * (1 - step(.3, .54, q)) - .055 * step(.86, .99, q));
      } else { const s = q; oy = mix(-.055, tall ? -.19 : -.06, s); if (tall) z += 2.5; else ox = -.23 * s; }

      const open = last ? (party ? 1 : .16 * q) : Math.max(step(.06, .42, q), pos <= .06 ? .3 : .3 * (1 - step(.06, .1, q)), .3);
      r.open += (open - r.open) * (last ? 1 - Math.exp(-dt * 3) : 1);
      r.hinge.rotation.y = -Math.min(1, r.open + (last ? 0 : hover * .16)) * 1.95;
      r.spill.material.opacity = Math.min(1, r.open * 1.5) * .8; r.lamp.intensity = r.open ** 2 * 16 * (last ? 1 : 1 - step(.3, .46, q));

      const inside = !last && q > .555, fade = last ? 1 : 1 - step(.85, .98, q);
      const front = !last && q > .98 ? at + 1 : at; // whose window shows
      rooms.forEach((o, i) => { o.g.visible = i === at ? !(inside && z < r.z - .7) : i === at + 1 && q > .84; o.pic.visible = i === front; o.pic.renderOrder = inside && i === at ? 9 : 0; });
      if (!last && q > .84) { const n = rooms[at + 1]; n.open = last ? n.open : (at + 1 === N ? 0 : .3); n.hinge.rotation.y = -n.open * 1.95; n.spill.material.opacity = Math.min(1, n.open * 1.5) * .8; n.lamp.intensity = n.open ** 2 * 16; }
      if (tall) { r.pic.scale.x = last ? 4.6 : mix(4.6, PH * W / H * 1.02, step(.25, .5, q)); }
      rooms[0].signM.opacity = tall && at === 0 ? step(-.5, 0, pos) : 1;
      r.pic.position.set(0, EYE, Math.min(r.z - .75, z - PD)); r.pic.material.opacity = fade; r.pic.material.depthTest = !inside;

      const c = rooms[!last && q > .7 ? at + 1 : at]; scene.background.set(c.w.sky[0]); scene.fog.color.set(c.w.fog); sky.color.set(c.w.hemi[0]); sky.groundColor.set(c.w.hemi[1]); sky.intensity = c.w.hemi[2]; sun.color.set(c.w.sun[0]); sun.intensity = c.w.sun[1];
      sun.position.set(-6, 9, c.z + 9); sun.target.position.set(0, 1, c.z + 1.5);
      const calm = inside ? 0 : 1 - step(.42, .55, q) * (last ? 0 : 1);
      cam.position.set(mx * 1.5 * calm, EYE - my * .5 * calm, z); cam.lookAt(0, EYE, z - 9);
      cam.setViewOffset(W, H, ox * W, oy * H, W, H);
      const f = rooms[front]; if (front !== at) { f.pic.position.set(0, EYE, f.z - .75); f.pic.material.opacity = 1; f.pic.material.depthTest = true; if (tall) f.pic.scale.x = 4.6; }
      f.pic.quaternion.copy(cam.quaternion); cam.updateMatrixWorld(); LIVE.face(front);
      if (front < N) { // line the real page up with the hole
        v3.copy(f.pic.position).applyMatrix4(cam.matrixWorldInverse); const px = H / PH * PD / -v3.z; v3.copy(f.pic.position).project(cam);
        const w = f.pic.scale.x * px, h = f.pic.scale.y * px, full = inside && front === at, k = full ? 1 : Math.max(w / W, h / H);
        const x = full ? 0 : (v3.x + 1) / 2 * W - W * k / 2, y = full ? 0 : (1 - v3.y) / 2 * H - h / 2;
        LIVE.wins[front].style.transform = full ? 'none' : `translate(${x.toFixed(2)}px,${y.toFixed(2)}px) scale(${k.toFixed(5)})`;
      }
      if (facing !== front) { facing = front; since = now; } // start a site once someone settles in front of its door
      if (woke !== front && now - since > 350 && (document.readyState === 'complete' && now > 2500)) { woke = front; if (!navigator.connection?.saveData) LIVE.wake(front < N ? front : -1); }
      const t = now / 1000;
      for (const o of c.live) { const u = o.userData;
        if (u.spin) o.rotation.z = t * u.spin;
        if (u.turn) o.rotation.y = t * u.turn;
        if (u.bob) o.position.y = u.y + Math.sin(t * .7 + u.bob * 1.9) * .13;
        if (u.sway !== undefined) o.rotation.z = Math.sin(t * 1.3 + u.sway) * .13;
        if (u.cloud) o.position.x = u.x + Math.sin(t * .07 + u.cloud) * .9;
        if (u.drift) { o.position.y = Math.sin(t * u.drift) * .5; o.position.x = Math.sin(t * u.drift * .6 + 1) * .5; }
        if (u.tide) o.position.x = Math.sin(t * .25) * .5;
        if (u.tv !== undefined) o.material.color.setScalar(.82 + Math.sin(t * 9 + u.tv * 3) * .05 + Math.sin(t * 1.7 + u.tv) * .12);
        if (u.blink !== undefined) o.material.color.setScalar((u.blink + Math.floor(t * 2.2)) % 3 ? 1 : .55);
      }

      caps.forEach((el, i) => { const v = i === at && !last ? step(.56, .64, q) * (1 - step(.84, .9, q)) : 0; if (el._v !== v) { el._v = v; el.style.opacity = v; el.style.pointerEvents = v > .5 ? 'auto' : 'none'; el.style.setProperty('--w', 60 + 55 * v + '%'); el.style.translate = `0 ${(1 - v) * 30}px`; } });
      dots.forEach((d, i) => i === at && pos > .2 && !last ? d.setAttribute('aria-current', 'true') : d.removeAttribute('aria-current'));
      $('rail').classList.toggle('off', last || y > b - innerHeight * .5);
      still = inside && fade === 1 && z < r.z - .75 ? still + 1 : 0; if (still > 3) return; // the site fills the screen: leave the device to it
      gl.shadowMap.needsUpdate = ++tick % 2 === 0 || tick < 4; gl.render(scene, cam);
      slow = clamp(slow + (dt > .026 ? 1 : -.5), 0, 60); // struggling device: draw fewer pixels
      if (slow === 60 && gl.getPixelRatio() > 1) { ease *= .82; slow = 0; gl.setPixelRatio(Math.max(1, gl.getPixelRatio() * .82)); gl.setSize(W, H, false); }
    }
    size(); requestAnimationFrame(frame);
  }
}
