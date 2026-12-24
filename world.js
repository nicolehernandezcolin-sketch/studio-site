// The 3D walk: one room per project, a door in every far wall, and a last door the visitor designs.
{
  const T = window.THREE, root = document.documentElement, cv = document.getElementById('world');
  let gl = null;
  try { if (T && !matchMedia('(prefers-reduced-motion: reduce)').matches) gl = new T.WebGLRenderer({ canvas: cv, antialias: true, powerPreference: 'high-performance' }); } catch {}
  if (gl) {
    root.classList.add('live');
    window.dispatchEvent(new Event('yours'));
    const $ = i => document.getElementById(i), N = PROJECTS.length;
    const GAP = 16, FROM = 12, EYE = 2.1, FOV = 45, PH = 5.6, PD = PH / 2 / Math.tan(FOV * Math.PI / 360);
    const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), mix = (a, b, t) => a + (b - a) * t;
    const step = (a, b, x) => { x = clamp((x - a) / (b - a)); return x * x * (3 - 2 * x); };

    gl.shadowMap.enabled = true; gl.shadowMap.type = T.PCFSoftShadowMap;
    const scene = new T.Scene(), cam = new T.PerspectiveCamera(FOV, 1, .05, 60);
    scene.background = new T.Color(); scene.fog = new T.Fog('#fff', 14, 40);
    const sky = new T.HemisphereLight('#fff', '#fff', 2.1), sun = new T.DirectionalLight('#fff6e8', 2.1);
    sun.castShadow = true; sun.shadow.mapSize.set(1536, 1536); sun.shadow.radius = 5; sun.shadow.bias = -.0006; sun.shadow.normalBias = .03;
    Object.assign(sun.shadow.camera, { left: -11, right: 11, top: 11, bottom: -9, near: 1, far: 34 });
    scene.add(sky, sun, sun.target);

    // ── shapes ──
    const outline = (kind, g = 0, path = new T.Shape()) => {
      const w = 1.2 + g;
      if (kind === 'Round') path.absarc(0, 2.02, 1.92 + g, 0, Math.PI * 2);
      else if (kind === 'Square') { path.moveTo(-w, -.02); path.lineTo(w, -.02); path.lineTo(w, 4 + g); path.lineTo(-w, 4 + g); path.closePath(); }
      else { path.moveTo(-w, -.02); path.lineTo(-w, 3); path.absarc(0, 3, w, Math.PI, 0, true); path.lineTo(w, -.02); path.closePath(); }
      return path;
    };
    const solid = (shape, depth, bevel = 0) => new T.ExtrudeGeometry(shape, { depth, curveSegments: 40, bevelEnabled: !!bevel, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 3 });
    const mat = (c, o = {}) => new T.MeshStandardMaterial({ color: c, roughness: .78, ...o });
    const mesh = (g, m, x = 0, y = 0, z = 0) => { const o = new T.Mesh(g, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; return o; };
    const shade = (c, l) => { const k = new T.Color(c), h = {}; k.getHSL(h); return k.setHSL(h.h, h.s, clamp(h.l + l, .03, .97)); };

    const sign = (text, colour) => {
      const c = document.createElement('canvas'); c.width = 2048; c.height = 320;
      const x = c.getContext('2d'); x.fillStyle = colour; x.textAlign = 'center'; x.textBaseline = 'middle';
      let s = 210; do { x.font = `800 ${s}px Anybody, Figtree, sans-serif`; s -= 6; } while (x.measureText(text).width > 1980 && s > 40);
      x.fillText(text, 1024, 165);
      const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t;
    };
    const spillTex = (() => { // light falling out of the doorway, widening toward the visitor
      const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d');
      const g = x.createLinearGradient(0, 0, 0, 256); g.addColorStop(0, 'rgba(255,255,255,.95)'); g.addColorStop(1, 'rgba(255,255,255,0)');
      x.filter = 'blur(5px)'; x.fillStyle = g; x.beginPath(); x.moveTo(92, 0); x.lineTo(164, 0); x.lineTo(240, 256); x.lineTo(16, 256); x.fill();
      return new T.CanvasTexture(c);
    })();

    // ── things standing in each room, hinting at what is behind the door ──
    const ball = new T.SphereGeometry(1, 36, 24), cyl = new T.CylinderGeometry(1, 1, 1, 40), box = new T.BoxGeometry(1, 1, 1);
    const put = (g, geo, m, x, y, z, sx, sy = sx, sz = sx) => { const o = mesh(geo, m, x, y, z); o.scale.set(sx, sy, sz); g.add(o); return o; };
    const PROPS = {
      pixie(all, a, b) {
        const dome = new T.SphereGeometry(1, 40, 20, 0, 7, 0, Math.PI / 2), stem = new T.CylinderGeometry(.6, 1, 1, 32);
        for (const [x, z, s] of [[-3.1, 1.4, .95], [-5, 1.8, 1.45], [-5.7, 3.6, .75], [-2.35, 2.7, .5], [3.6, 1.5, .95], [2.5, 3, .42], [5.2, 2.6, 1.5], [7.6, 1.6, 1.1], [-8, 1.8, 1.7]]) {
          const g = new T.Group(); all.add(g); if (x < -4) g.userData.sprout = true;
          put(g, stem, a, x, .7 * s, z, .32 * s, 1.4 * s, .32 * s); put(g, dome, b, x, 1.25 * s, z, 1.05 * s, .85 * s, 1.05 * s);
          put(g, cyl, a, x, 1.26 * s, z, 1.02 * s, .05 * s, 1.02 * s);
          for (let i = 0; i < 6; i++) { const t = i * 1.05 + x, p = i % 2 ? .55 : .95; put(g, ball, a, x + Math.cos(t) * Math.sin(p) * 1.05 * s, 1.25 * s + Math.cos(p) * .85 * s, z + Math.sin(t) * Math.sin(p) * 1.05 * s, .14 * s, .09 * s, .14 * s); }
        }
      },
      flea(g, a, b) {
        const roof = new T.ConeGeometry(1, 1, 4, 1); roof.rotateY(Math.PI / 4);
        for (const [x, z, s] of [[-4, 1.6, 1.2], [4.1, 1.5, 1.2], [-7.4, 1.5, 1.4], [7.6, 1.7, 1.4]]) {
          for (const i of [-1, 1]) for (const k of [-1, 1]) put(g, cyl, a, x + i * .95 * s, .9 * s, z + k * .75 * s, .05, 1.8 * s, .05);
          put(g, roof, b, x, 2.2 * s, z, 1.6 * s, 1 * s, 1.35 * s); put(g, box, a, x, .45 * s, z + .4 * s, 1.7 * s, .9 * s, .7 * s);
          for (let i = 0; i < 3; i++) put(g, ball, b, x + (i - 1) * .5 * s, 1.05 * s, z + .4 * s, .19 * s);
        }
        const tri = new T.Shape(); tri.moveTo(-.22, 0); tri.lineTo(.22, 0); tri.lineTo(0, -.5); const flag = solid(tri, .03);
        for (let i = 0; i < 27; i++) { const x = (i - 13) * .62; g.add(mesh(flag, i % 2 ? b : a, x, 6.5 + Math.abs(Math.sin(x * .6)) * -.55, .5)); }
      },
      samsara(g, a, b) {
        const petal = new T.SphereGeometry(1, 20, 14);
        for (const [x, y, z, s] of [[-3.5, 1.5, 1.4, 1.15], [3.7, 2.5, 1, 1.4], [-5.9, 3.7, .9, 1], [-2.5, .62, 3, .5], [2.6, .6, 3, .48], [6.6, 1.1, 2, .9], [-8.2, 1.5, 1.6, 1.3], [8.4, 4.2, 1, 1.2]]) {
          const f = new T.Group(); f.position.set(x, y, z); f.userData.spin = x > 0 ? .15 : -.12;
          for (let r = 0; r < 2; r++) for (let i = 0; i < 9; i++) { const t = (i + r * .5) / 9 * Math.PI * 2, d = (r ? .42 : .68) * s, o = put(f, petal, r ? b : a, Math.cos(t) * d, Math.sin(t) * d, r * .16 * s, .4 * s, .15 * s, .08 * s); o.rotation.z = t; }
          put(f, ball, b, 0, 0, .2 * s, .17 * s); g.add(f);
        }
      },
      music(g, a, b) {
        const r = new T.Shape(); r.absarc(.8, .5, .2, 0, Math.PI / 2); r.absarc(-.8, .5, .2, Math.PI / 2, Math.PI); r.absarc(-.8, -.5, .2, Math.PI, Math.PI * 1.5); r.absarc(.8, -.5, .2, Math.PI * 1.5, Math.PI * 2);
        const set = solid(r, 1, .05), glass = solid(r, .08, .04);
        for (const [x, y, z, s, t] of [[-3.9, 0, 1.5, 1.3, .25], [-3.7, 1.95, 1.4, 1, -.08], [3.8, 0, 1.4, 1.1, -.25], [6.3, 0, 1.8, 1.5, -.3], [6.2, 2.25, 1.6, 1.05, .1], [-2.5, 0, 3.2, .5, .45], [-7.2, 0, 1.7, 1.6, .3]]) {
          const v = new T.Group(); v.position.set(x, y + .77 * s, z); v.rotation.y = t; v.scale.setScalar(s);
          v.add(mesh(set, a)); const sc = mesh(glass, b, -.2, 0, 1.02); sc.scale.set(.68, .76, 1); v.add(sc);
          for (const k of [.25, -.12]) put(v, ball, b, .78, k, 1.08, .1);
          for (const k of [-1, 1]) { const w = put(v, cyl, b, k * .28, 1.15, .5, .022, .95, .022); w.rotation.z = -k * .55; } g.add(v);
        }
      },
      nexus(g, a, b) {
        const ring = new T.TorusGeometry(1.55, .05, 12, 80);
        for (const [x, y, z, s] of [[-3.8, 2.7, 1.4, 1.05], [3.9, 1.5, 1.6, .8], [-2.7, .75, 3, .38], [6.4, 4, 1.3, 1.2], [-6.9, 1.4, 1.8, 1], [2.7, 4.9, 1.2, .34]]) {
          const p = new T.Group(); p.position.set(x, y, z); p.rotation.set(1.2, .35, 0); p.userData.bob = x;
          put(p, ball, a, 0, 0, 0, s); const o = mesh(ring, b); o.scale.setScalar(s); p.add(o); put(p, ball, b, 1.55 * s, 0, 0, .13 * s); g.add(p);
        }
      },
      yours(g, a, b) {
        for (const [x, z, r, h, s] of [[-3.5, 1.6, .75, 1.5, .55], [3.5, 1.6, .75, 1, .7], [2.55, 2.8, .4, .5, .28], [5.4, 1.9, .9, 2.3, .6], [-5.6, 2, .95, .8, .85], [-2.5, 2.9, .4, .3, .3]]) { put(g, cyl, a, x, h / 2, z, r, h, r); put(g, ball, b, x, h + s, z, s); }
      }
    };

    // ── rooms ──
    const loader = new T.TextureLoader(), plane = new T.PlaneGeometry(1, 1);
    function build(p, i) {
      const g = new T.Group(), z = -i * GAP; g.position.z = z;
      const wallM = mat(p.room), soft = mat(shade(p.room, .06)), deep = mat(shade(p.room, -.1)), doorM = mat(p.door, { roughness: .9 }), doorD = mat(shade(p.door, -.09), { roughness: .9 });
      const floor = mesh(plane, wallM, 0, 0, GAP / 2 + 2); floor.rotation.x = -Math.PI / 2; floor.scale.set(70, GAP + 4, 1); g.add(floor);
      const w = new T.Shape(); w.moveTo(-30, -1); w.lineTo(30, -1); w.lineTo(30, 16); w.lineTo(-30, 16); w.closePath(); w.holes.push(outline(p.shape, 0, new T.Path()));
      const wall = mesh(solid(w, .5), wallM, 0, 0, -.5); g.add(wall);
      const f = outline(p.shape, .26); f.holes.push(outline(p.shape, 0, new T.Path())); g.add(mesh(solid(f, .14, .03), soft, 0, 0, .02));
      const hinge = new T.Group(), hx = p.shape === 'Round' ? 1.92 : 1.2; hinge.position.set(-hx, 0, .1);
      const leaf = mesh(solid(outline(p.shape, -.03), .1, .02), doorM, hx, 0, 0), inset = mesh(solid(outline(p.shape, -.03), .05, .02), doorD, hx, 0, .1);
      const k = .74; inset.scale.set(k, p.shape === 'Round' ? k : .84, 1); inset.position.y = p.shape === 'Round' ? 2.02 * (1 - k) : .3;
      hinge.add(leaf, inset, mesh(new T.SphereGeometry(.1, 24, 16), deep, hx * 2 - .24, 1.95, .24)); g.add(hinge);
      const props = new T.Group(); const cap = mat(shade(p.room, .1)); PROPS[p.id](props, p.id === 'pixie' ? mat(p.door) : soft, { yours: doorM, pixie: cap }[p.id] || deep); g.add(props);

      const signM = new T.MeshBasicMaterial({ transparent: true, depthWrite: false }); const board = new T.Mesh(plane, signM); board.position.set(0, 5.05, .03); g.add(board);
      const spill = new T.Mesh(plane, new T.MeshBasicMaterial({ map: spillTex, color: p.glow || '#fff3c9', transparent: true, depthWrite: false, opacity: 0 })); spill.rotation.x = -Math.PI / 2; spill.position.set(0, .012, 3.6); spill.scale.set(8.4, 7, 1); g.add(spill);
      const lamp = new T.PointLight(p.glow || '#fff3c9', 0, 11, 1.6); lamp.position.set(0, 2.2, 1.1); g.add(lamp);
      const pic = new T.Mesh(plane, new T.MeshBasicMaterial({ transparent: true, fog: false, color: p.id === 'yours' ? '#fff3c9' : '#fff' })); scene.add(g, pic);
      return { p, g, z, hinge, props, board, signM, spill, lamp, pic, open: 0, floor };
    }
    const ink = c => { const h = {}; new T.Color(c).getHSL(h); return '#2b59ea' === c || h.l < .3 ? '#ffffff' : '#2b0713'; };
    const label = r => { r.signM.map?.dispose(); r.signM.map = sign(r.p.name || 'Your business', ink(r.p.room)); r.signM.needsUpdate = true; };
    const yours = () => ({ id: 'yours', glow: '#fff3c9', ...window.YOURS });
    const rooms = PROJECTS.map((p, i) => build({ ...p, shape: ['Arch', 'Square', 'Round', 'Square', 'Arch'][i] }, i));
    rooms.push(build(yours(), N)); rooms.forEach(label);
    Promise.allSettled([document.fonts.load('800 100px Anybody'), document.fonts.load('600 17px Figtree')]).then(() => { rooms.forEach(label); });

    let party = 0, W = 1, H = 1, tall = false, textures = '';
    const fit = r => { // crop the picture to cover the screen
      const t = r.pic.material.map; if (!t?.image) return;
      const a = t.image.width / t.image.height, b = r.pic.scale.x / r.pic.scale.y;
      t.repeat.set(Math.min(1, b / a), Math.min(1, a / b)); t.offset.set((1 - t.repeat.x) / 2, 1 - t.repeat.y);
    };
    function size() {
      const w = innerWidth, h = cv.clientHeight; if (w === W && h === H) return;
      W = w; H = h; tall = W / H < .85; cam.aspect = W / H;
      gl.setPixelRatio(Math.min(devicePixelRatio, tall ? 2 : 1.6)); gl.setSize(W, H, false);
      const s = tall ? 'm' : 'd';
      rooms.forEach(r => {
        r.pic.scale.set(Math.max(PH * W / H * 1.02, 4.6), PH * 1.02, 1);
        r.board.scale.set(tall ? 3.7 : 6.4, (tall ? 3.7 : 6.4) * 320 / 2048, 1);
        if (s !== textures && r.p.id !== 'yours') loader.load(`img/${r.p.id}-${s}.webp`, t => { t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; r.pic.material.map?.dispose(); r.pic.material.map = t; r.pic.material.needsUpdate = true; fit(r); });
        fit(r);
      });
      textures = s;
    }
    addEventListener('resize', size);

    window.addEventListener('yours', () => {
      const old = rooms[N], p = yours();
      if (['room', 'door', 'shape'].every(k => old.p[k] === p[k])) { if (old.p.name !== p.name) { old.p = p; label(old); } return; }
      scene.remove(old.g, old.pic); const r = rooms[N] = build(p, N); r.open = 0; r.pic.scale.copy(old.pic.scale); r.board.scale.copy(old.board.scale); label(r);
      old.g.traverse(o => { if (o.isMesh) { o.material.dispose(); if (![ball, cyl, box, plane].includes(o.geometry)) o.geometry.dispose(); } }); old.signM.map?.dispose();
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

    let pos = null, mx = 0, my = 0, tx = 0, ty = 0, was = 0;
    if (matchMedia('(pointer:fine)').matches) addEventListener('pointermove', e => { tx = e.clientX / W - .5; ty = e.clientY / H - .5; });
    const bg = rooms.map(r => new T.Color(r.p.room));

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
      if (document.hidden || (y > b && y + innerHeight < st)) return; // covered by a solid section
      const want = target(); if (pos === null || Math.abs(want - pos) > 1.2) pos = want;
      const e = 1 - Math.exp(-dt * 7); pos += (want - pos) * e; mx += (tx - mx) * e * .5; my += (ty - my) * e * .5;

      const at = clamp(Math.floor(pos), 0, N), q = pos < 0 ? 0 : pos - at, last = at === N, r = rooms[at];
      let z = r.z + FROM, ox = 0, oy = 0;
      if (!last) {
        z = q < .4 ? mix(FROM, PD, step(0, .4, q) * .55 + q / .4 * .45) : q < .58 ? mix(PD, -.8, step(.4, .58, q)) : q < .85 ? mix(-.8, -1.6, (q - .58) / .27) : mix(-1.6, FROM - GAP, step(.85, 1, q));
        z += r.z; const s = 1 - step(-.75, .12, pos);
        if (tall) { oy = -.2 * s; z += 2.5 * s; } else ox = -.23 * s;
      } else { const s = q; if (tall) oy = -.13 * s; else ox = -.23 * s; if (tall) z += 1.5 * s; }

      const open = last ? (party ? 1 : .16 * q) : Math.max(step(.06, .42, q), pos <= .06 ? .3 : .3 * (1 - step(.06, .1, q)), .3);
      r.open += (open - r.open) * (last ? 1 - Math.exp(-dt * 3) : 1);
      r.hinge.rotation.y = -r.open * 1.95;
      r.spill.material.opacity = Math.min(1, r.open * 1.5) * .8; r.lamp.intensity = r.open ** 2 * 16 * (last ? 1 : 1 - step(.3, .46, q));

      const inside = !last && q > .555, fade = last ? 1 : 1 - step(.85, .98, q);
      rooms.forEach((o, i) => { o.g.visible = i === at ? !(inside && z < r.z - .7) : i === at + 1 && q > .84; o.pic.visible = i === at; });
      if (!last && q > .84) { const n = rooms[at + 1]; n.open = last ? n.open : (at + 1 === N ? 0 : .3); n.hinge.rotation.y = -n.open * 1.95; n.spill.material.opacity = Math.min(1, n.open * 1.5) * .8; n.lamp.intensity = n.open ** 2 * 16; }
      if (tall) { r.pic.scale.x = last ? 4.6 : mix(4.6, PH * W / H * 1.02, step(.25, .5, q)); fit(r); }
      rooms[0].signM.opacity = tall && at === 0 ? step(-.5, 0, pos) : 1;
      r.pic.position.set(0, EYE, Math.min(r.z - .75, z - PD)); r.pic.material.opacity = fade; r.pic.material.depthTest = !inside; r.pic.renderOrder = inside ? 9 : 0;

      const c = rooms[!last && q > .7 ? at + 1 : at]; scene.background.set(c.p.room); scene.fog.color.set(c.p.room); sky.groundColor.set(c.p.room); sky.color.set(c.p.room).lerp(new T.Color('#fff'), .72);
      sun.position.set(-6, 9, c.z + 9); sun.target.position.set(0, 1, c.z + 1.5);
      const calm = inside ? 0 : 1 - step(.42, .55, q) * (last ? 0 : 1);
      cam.position.set(mx * 1.5 * calm, EYE - my * .5 * calm, z); cam.lookAt(0, EYE, z - 9);
      cam.setViewOffset(W, H, ox * W, oy * H, W, H);
      c.props.children.forEach(o => { if (o.userData.spin) o.rotation.z = now / 1000 * o.userData.spin; if (o.userData.sprout) o.scale.setScalar(at ? 1 : Math.max(.001, step(-.6, .1, pos + o.children[0].position.x * .02 + .1))); if (o.userData.bob) { o.position.y += Math.sin(now / 900 + o.userData.bob) * .0022; o.rotation.z = now / 2600; } });

      caps.forEach((el, i) => { const v = i === at && !last ? step(.56, .64, q) * (1 - step(.84, .9, q)) : 0; if (el._v !== v) { el._v = v; el.style.opacity = v; el.style.pointerEvents = v > .5 ? 'auto' : 'none'; el.style.setProperty('--w', 60 + 55 * v + '%'); el.style.translate = `0 ${(1 - v) * 30}px`; } });
      dots.forEach((d, i) => i === at && pos > .2 && !last ? d.setAttribute('aria-current', 'true') : d.removeAttribute('aria-current'));
      $('rail').classList.toggle('off', last || y > b - innerHeight * .5);
      gl.render(scene, cam);
    }
    size(); requestAnimationFrame(frame);
  }
}
