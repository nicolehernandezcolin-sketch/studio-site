// The library: a round, two-storey hall with a stained glass window over every bay.
// The entrance hall has doors between its shelves; the reading room has the portfolio books (books.js). site.js says which page is open (pose); this reports where the doors are on screen (onframe).
{
  const T = window.THREE, root = document.documentElement, small = Math.min(innerWidth, innerHeight) < 700, cv = document.getElementById('world'), calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let gl = null; try { gl = T && new T.WebGLRenderer({ canvas: cv, antialias: true, powerPreference: 'high-performance' }); } catch {}
  if (gl) {
    root.classList.add('live');
    // R wall, IN front of the shelves, F2 gallery floor, TOP cornice; door: DW half width, DH height where its arch starts
    const R = 9, IN = R - .36, F2 = 5.2, TOP = 10.3, HALF = 1.6, CASE = 4.9, DW = 1.12, DH = 2.9, WH = 1.42, RANGE = Math.PI;
    const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), mix = (a, b, t) => a + (b - a) * t, smooth = t => t * t * (3 - 2 * t);
    let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647, pick = a => a[Math.floor(rnd() * a.length)];
    gl.toneMapping = T.ACESFilmicToneMapping; gl.toneMappingExposure = 1.05; gl.shadowMap.enabled = true; gl.shadowMap.type = T.PCFSoftShadowMap; gl.shadowMap.autoUpdate = false;
    const scene = new T.Scene(), cam = new T.PerspectiveCamera(48, 1, .05, 60); scene.background = new T.Color('#1a0d26');
    const place = (o, a, r, y) => { o.position.set(Math.sin(a) * r, y, -Math.cos(a) * r); o.rotation.y = -a; return o; };
    const std = (c, o) => new T.MeshStandardMaterial({ color: c, roughness: .7, ...o });
    const canvas = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t; };
    const add = (map, color, opacity) => new T.MeshBasicMaterial({ map, color, transparent: true, opacity, depthWrite: false, blending: T.AdditiveBlending, side: T.DoubleSide, toneMapped: false });

    // ── stained glass ── hand-cut panes (cells) behind a leaded picture
    const rgb = c => { c = parseInt(c.slice(1), 16); return [c >> 16, c >> 8 & 255, c & 255]; };
    function panes(x, w, h, size, colour) {
      const nx = Math.ceil(w / size) + 2, ny = Math.ceil(h / size) + 2, S = []; for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const X = (i - .5 + (rnd() - .5) * .8) * size, Y = (j - .5 + (rnd() - .5) * .8) * size, c = colour(X / w, Y / h), k = .72 + rnd() * .5; S.push([X, Y, c[0] * k, c[1] * k, c[2] * k]); }
      const im = x.createImageData(w, h), D = im.data;
      const n = S.length, SX = new Float32Array(n), SY = new Float32Array(n), CR = new Float32Array(n), CG = new Float32Array(n), CB = new Float32Array(n); S.forEach((q, k) => { SX[k] = q[0]; SY[k] = q[1]; CR[k] = q[2]; CG[k] = q[3]; CB[k] = q[4]; });
      for (let py = 0, o = 0; py < h; py++) { const cj = Math.floor(py / size + .5), j0 = Math.max(0, cj - 1), j1 = Math.min(ny - 1, cj + 1), shine = .9 + .1 * Math.sin(py * .21); for (let px = 0; px < w; px++, o += 4) {
        const ci = Math.floor(px / size + .5), i0 = Math.max(0, ci - 1), i1 = Math.min(nx - 1, ci + 1); let a = 1e9, b = 1e9, s = 0; // squared distances to the two nearest pane centers
        for (let j = j0; j <= j1; j++) for (let k = j * nx + i0, e = j * nx + i1; k <= e; k++) { const X = px - SX[k], Y = py - SY[k], d = X * X + Y * Y; if (d < a) { b = a; a = d; s = k; } else if (d < b) b = d; }
        const e = (Math.sqrt(b) - Math.sqrt(a) - 2.2) / 2.5, l = e <= 0 ? 0 : (e > 1 ? 1 : e) * (shine + .16 * Math.sin(px * .07 + py * .05));
        D[o] = 18 + CR[s] * l; D[o + 1] = 10 + CG[s] * l; D[o + 2] = 22 + CB[s] * l; D[o + 3] = 255;
      } }
      x.putImageData(im, 0, 0);
    }
    const LEAD = '#140a1a';
    const cut = (x, fill, w = 5) => { x.fillStyle = fill; x.fill(); x.lineWidth = w; x.strokeStyle = LEAD; x.lineJoin = 'round'; x.stroke(); };
    const petal = (x, a, r0, r1, wide, fill) => { x.save(); x.rotate(a); x.beginPath(); x.moveTo(0, -r0); x.bezierCurveTo(-wide, -mix(r0, r1, .35), -wide * .9, -mix(r0, r1, .85), 0, -r1); x.bezierCurveTo(wide * .9, -mix(r0, r1, .85), wide, -mix(r0, r1, .35), 0, -r0); x.closePath(); const g = x.createLinearGradient(0, -r0, 0, -r1); g.addColorStop(0, fill[0]); g.addColorStop(1, fill[1]); cut(x, g); x.beginPath(); x.moveTo(0, -r0); x.lineTo(0, -mix(r0, r1, .8)); x.lineWidth = 2.5; x.stroke(); x.restore(); };
    const wedge = (x, a, b, r0, r1, fill) => { x.beginPath(); x.arc(0, 0, r1, a, b); x.arc(0, 0, r0, b, a, true); x.closePath(); cut(x, fill); };
    const disc = (x, r, a, b) => { const g = x.createRadialGradient(0, 0, 0, 0, 0, r); g.addColorStop(0, a); g.addColorStop(1, b); x.beginPath(); x.arc(0, 0, r, 0, 7); cut(x, g); };
    const PICTURES = { // drawn on a 512 x 1024 window, centered on its upper third; c = [dark, mid, light, accent, spark]
      sun(x, c) { for (let i = 0; i < 24; i++) petal(x, i * Math.PI / 12, 120, i % 2 ? 330 : 235, 26, i % 2 ? [c[2], c[1]] : [c[4], c[3]]); for (let i = 0; i < 12; i++) wedge(x, i * Math.PI / 6, (i + 1) * Math.PI / 6, 74, 122, i % 2 ? c[3] : c[4]); disc(x, 74, '#fff6d8', c[2]); },
      rose(x, c) { for (let i = 0; i < 12; i++) petal(x, i * Math.PI / 6, 60, 250, 62, [c[1], c[3]]); for (let i = 0; i < 8; i++) petal(x, i * Math.PI / 4 + .2, 34, 168, 52, [c[2], c[1]]); for (let i = 0; i < 6; i++) petal(x, i * Math.PI / 3, 12, 92, 34, [c[4], c[2]]); disc(x, 26, '#fff3c9', c[4]); x.translate(0, 210); for (const s of [-1, 1]) for (let i = 0; i < 4; i++) { x.save(); x.translate(0, 60 + i * 105); petal(x, s * (1.05 - i * .04), 6, 190, 40, ['#1f8f5a', '#8fd06a']); x.restore(); } x.beginPath(); x.rect(-6, 20, 12, 560); cut(x, '#2d9a58', 4); },
      moon(x, c) { for (let r = 230; r > 110; r -= 40) { x.beginPath(); x.arc(0, 0, r, 0, 7); x.lineWidth = 5; x.strokeStyle = LEAD; x.stroke(); } disc(x, 112, '#fffbe9', c[2]); x.beginPath(); x.arc(34, -14, 86, 0, 7); cut(x, c[4], 4); for (let k = 0; k < 8; k++) { const y = 250 + k * 58, p = k * 1.7; x.beginPath(); x.moveTo(-270, y); for (let i = -270; i <= 270; i += 10) x.lineTo(i, y + Math.sin(i * .018 + p) * 30); for (let i = 270; i >= -270; i -= 10) x.lineTo(i, y + 60 + Math.sin(i * .018 + p + 1.7) * 30); x.closePath(); cut(x, [c[3], c[1], c[2], c[0]][k % 4]); } },
      star(x, c) { for (let i = 0; i < 16; i++) petal(x, i * Math.PI / 8, 40, i % 2 ? 190 : i % 4 ? 250 : 340, i % 2 ? 20 : 34, i % 2 ? [c[3], c[1]] : ['#fff3c9', c[4]]); disc(x, 46, '#fffbe6', c[2]); for (let i = 0; i < 9; i++) { x.save(); x.translate(Math.sin(i * 2.4) * 190, 270 + i * 48); x.scale(.2 + (i % 3) * .08, .2 + (i % 3) * .08); for (let k = 0; k < 8; k++) petal(x, k * Math.PI / 4, 10, k % 2 ? 110 : 210, 30, ['#fff3c9', c[2 + i % 3]]); x.restore(); } },
      planet(x, c) { for (const [r, n] of [[250, 18], [180, 12]]) for (let i = 0; i < n; i++) wedge(x, i / n * Math.PI * 2, (i + 1) / n * Math.PI * 2, r - 26, r, c[1 + i % 4]); disc(x, 92, c[2], c[1]); x.save(); x.rotate(-.35); x.scale(1, .28); for (let i = 0; i < 20; i++) wedge(x, i * Math.PI / 10, (i + 1) * Math.PI / 10, 130, 168, i % 2 ? c[4] : c[3]); x.restore(); for (const [a, r] of [[.6, 250], [2.5, 250], [4.2, 180], [5.6, 180]]) { x.save(); x.translate(Math.cos(a) * r, Math.sin(a) * r); disc(x, 26, '#fff', c[2]); x.restore(); } x.translate(0, 330); for (let i = 0; i < 5; i++) { x.beginPath(); x.ellipse(0, 330, 90 + i * 62, 110 + i * 62, 0, Math.PI, 0); x.lineWidth = 6; x.strokeStyle = LEAD; x.stroke(); } }
    };
    function windowArt(kind, c) {
      const C = c.map(rgb), tex = canvas(512, 1024, (x, w, h) => {
        panes(x, w, h, 46, (u, v) => { const t = clamp(v * 1.15 + (rnd() - .5) * .3), k = t * 2.99 | 0, f = t * 3 - k, a = C[[0, 1, 3, 0][k]], b = C[[1, 3, 0, 0][k]]; return [0, 1, 2].map(i => mix(a[i], b[i], clamp(f))); });
        x.save(); x.translate(w / 2, h * .36); PICTURES[kind](x, c); x.restore();
        for (let y = 34, i = 0; y < h; y += 56, i++) for (const s of [0, w - 34]) { x.beginPath(); x.rect(s, y - 28, 34, 56); cut(x, c[1 + i % 4], 5); }
      });
      const soft = canvas(64, 128, x => { x.filter = 'blur(2px) saturate(1.5)'; x.drawImage(tex.image, 4, 6, 56, 116); x.globalCompositeOperation = 'destination-in'; x.filter = 'none'; const g = x.createRadialGradient(32, 64, 6, 32, 64, 62); g.addColorStop(0, '#fff'); g.addColorStop(1, 'transparent'); x.fillStyle = g; x.fillRect(0, 0, 64, 128); });
      return { tex, soft };
    }

    // ── materials and shapes ──
    const ivory = std('#e6cfae', { roughness: .62 }), wood = std('#54243a', { roughness: .55 }), dark = std('#1f0d22', { roughness: .95 }), gold = std('#f0b850', { roughness: .28, metalness: .7, emissive: '#6b3d08', emissiveIntensity: .55 }), both = m => { const c = m.clone(); c.side = T.DoubleSide; return c; }, ivory2 = both(ivory), wood2 = both(wood), dark2 = both(dark), gold2 = both(gold);
    const spine = canvas(64, 256, (x, w, h) => { const g = x.createLinearGradient(0, 0, w, 0); g.addColorStop(0, '#777'); g.addColorStop(.3, '#fff'); g.addColorStop(.7, '#e8e8e8'); g.addColorStop(1, '#666'); x.fillStyle = g; x.fillRect(0, 0, w, h); x.fillStyle = 'rgba(0,0,0,.4)'; for (const y of [26, 34, 214, 222]) x.fillRect(0, y, w, 3); x.fillStyle = 'rgba(0,0,0,.2)'; x.fillRect(14, 62, 36, 60); });
    const glowTex = canvas(128, 128, x => { const g = x.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, '#fff'); g.addColorStop(.25, 'rgba(255,255,255,.4)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 128, 128); });
    const box = new T.BoxGeometry(1, 1, 1), plane = new T.PlaneGeometry(1, 1);
    const arch = (g = 0, p = new T.Shape()) => { const w = DW + g; p.moveTo(-w, 0); p.lineTo(-w, DH); p.absarc(0, DH, w, Math.PI, 0, true); p.lineTo(w, 0); p.closePath(); return p; };
    const lancet = (g = 0, p = new T.Shape()) => { const w = 1 + g, b = -g, s = 2.35, r = w * 1.45, cx = r - w, top = Math.sqrt(r * r - cx * cx); p.moveTo(-w, b); p.lineTo(-w, s); p.absarc(cx, s, r, Math.PI, Math.PI - Math.acos(cx / r), true); p.absarc(-cx, s, r, Math.acos(cx / r), 0, true); p.lineTo(w, b); p.closePath(); p.top = s + top; return p; };
    const slab = (s, depth, bevel = 0) => new T.ExtrudeGeometry(s, { depth, curveSegments: 28, bevelEnabled: !!bevel, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 2 });
    const frame = (w, h, hole) => { const s = new T.Shape(); s.moveTo(-w, 0); s.lineTo(w, 0); s.lineTo(w, h); s.lineTo(-w, h); s.closePath(); s.holes.push(hole); return slab(s, .4, .03); };
    const ringOf = (f, a, b, d) => { const s = f(a); s.holes.push(f(b, new T.Path())); return slab(s, d, .022); };
    const lift = (p, y) => { const q = new T.Path(p.getPoints(24).map(k => new T.Vector2(k.x, k.y + y))); return q; };
    const doorCase = frame(HALF, CASE, arch(0, new T.Path())), doorRim = ringOf(arch, .17, .03, .1), doorRim2 = ringOf(arch, .3, .25, .06);
    const winCase = frame(WH, TOP - F2 - .1, lift(lancet(0, new T.Path()), .72)), winRim = ringOf(lancet, .15, .02, .1);
    const uvFit = (g, w, h, y0 = 0) => { const p = g.attributes.position, u = g.attributes.uv; for (let i = 0; i < p.count; i++) u.setXY(i, .5 + p.getX(i) / w, (p.getY(i) - y0) / h); return g; };
    const paneG = uvFit(new T.ShapeGeometry(lancet(.02), 28), 2.1, lancet().top + .06, -.03);
    const portal = uvFit(new T.ShapeGeometry(arch(.04), 32), (DH + DW) * .56, DH + DW + .1);
    const leafG = (() => { const s = arch(-.02); s.holes.push(arch(-.24, new T.Path())); return slab(s, .1); })(), leafLow = (() => { const s = new T.Shape(); s.moveTo(-.9, 0); s.lineTo(.9, 0); s.lineTo(.9, .95); s.lineTo(-.9, .95); s.closePath(); return slab(s, .1); })();
    const leafGlass = uvFit(new T.ShapeGeometry(arch(-.22), 28), (DW - .22) * 2.04, DH + DW - .22 - .5, .7);
    const band = (r, y, h, m, a = -RANGE, b = RANGE) => { const o = new T.Mesh(new T.CylinderGeometry(r, r, h, 80, 1, true, Math.PI - b, b - a), m); o.position.y = y; return o; };
    const flat = (r0, r1, y, m, a = -RANGE, b = RANGE) => { const o = new T.Mesh(new T.RingGeometry(r0, r1, 80, 1, Math.PI / 2 - b, b - a), m); o.rotation.x = -Math.PI / 2; o.position.y = y; return o; };
    const flute = (() => { const s = new T.Shape(); for (let i = 0; i <= 96; i++) { const a = i / 96 * Math.PI * 2, r = .2 - .016 * (Math.sin(a * 16) > 0 ? Math.sin(a * 16) : 0); s[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r); } const g = new T.ExtrudeGeometry(s, { depth: 1, bevelEnabled: false }); g.rotateX(-Math.PI / 2); return g; })();
    const capital = new T.LatheGeometry([[.2, 0], [.25, .03], [.21, .07], [.23, .14], [.31, .27], [.36, .3], [.36, .36], [0, .36]].map(p => new T.Vector2(...p)), 28), base = new T.LatheGeometry([[0, 0], [.34, 0], [.34, .1], [.28, .14], [.3, .2], [.24, .26], [.2, .3]].map(p => new T.Vector2(...p)), 28);

    // tables with lamps and stacked books, tall candle stands: things to stand among and look past
    function furnish(to) {
      const put = (g, m, x, y, z, sx = 1, sy = sx, sz = sx, on = to) => { const o = new T.Mesh(g, m); o.position.set(x, y, z); o.scale.set(sx, sy, sz); on.add(o); return o; }, flame = new T.MeshBasicMaterial({ color: '#ffe6ad', toneMapped: false }), cloth = {}, hues = ['#b3263c', '#1f7a5a', '#d99a1f', '#2f5fb0', '#7a3fb8', '#d6477f'];
      for (const s of [-1, 1]) {
        const t = new T.Group(); t.position.set(s * 4.3, 0, 1.4); t.rotation.y = -s * .35; to.add(t);
        put(new T.CylinderGeometry(1.25, 1.25, .1, 48), wood, 0, 1.12, 0, 1, 1, 1, t); put(new T.TorusGeometry(1.25, .045, 8, 60), gold, 0, 1.12, 0, 1, 1, 1, t).rotation.x = Math.PI / 2; put(new T.LatheGeometry([[.7, 0], [.7, .08], [.2, .2], [.13, .5], [.22, .72], [.12, .9], [.4, 1.08]].map(p => new T.Vector2(...p)), 32), wood, 0, 0, 0, 1, 1, 1, t);
        for (const [x, z, n] of [[-.55, .35, 5], [.5, -.4, 7], [.62, .5, 3]]) for (let i = 0, k; i < n; i++) { const b = put(box, cloth[k = pick(hues)] ??= std(k, { roughness: .5 }), x, 1.22 + i * .115, z, .62 - rnd() * .1, .1, .44, t); b.rotation.y = rnd() * .7 - .35; const e = put(box, ivory, x, 1.22 + i * .115, z, .58, .075, .46, t); e.rotation.y = b.rotation.y; }
        put(new T.LatheGeometry([[.2, 0], [.2, .04], [.05, .09], [.04, .5], [.07, .55]].map(p => new T.Vector2(...p)), 24), gold, -.05, 1.17, -.1, 1, 1, 1, t); put(new T.CylinderGeometry(.16, .34, .28, 28, 1, true), new T.MeshBasicMaterial({ color: '#4fd08e', side: T.DoubleSide }), -.05, 1.84, -.1, 1, 1, 1, t); put(new T.SphereGeometry(.09, 14, 10), flame, -.05, 1.75, -.1, 1, 1, 1, t);
        const c = new T.Group(); c.position.set(s * 5.9, 0, -.9); to.add(c); put(new T.LatheGeometry([[.42, 0], [.42, .08], [.14, .18], [.06, .5], [.12, .75], [.05, 1], [.05, 2.7], [.13, 2.85], [.05, 3], [.05, 3.3]].map(p => new T.Vector2(...p)), 28), gold, 0, 0, 0, 1, 1, 1, c); put(new T.TorusGeometry(.55, .03, 8, 48), gold, 0, 3, 0, 1, 1, 1, c).rotation.x = Math.PI / 2; for (const h of [0, Math.PI / 2]) { const k = put(box, gold, 0, 3, 0, 1.1, .035, .035, c); k.rotation.y = h; }
        for (let i = 0; i < 9; i++) { const a = i * Math.PI / 4, m = i < 8 ? .55 : 0, y = i < 8 ? 3 : 3.3; put(new T.CylinderGeometry(.045, .045, .34, 10), ivory, Math.cos(a) * m, y + .2, Math.sin(a) * m, 1, 1, 1, c); put(new T.SphereGeometry(.05, 10, 8), flame, Math.cos(a) * m, y + .45, Math.sin(a) * m, 1, 1.9, 1, c); }
      }
    }
    // hung in the middle of the room, so it slides across the glass as you move
    const lamp3 = new T.Group();
    { const flame = new T.MeshBasicMaterial({ color: '#ffe6ad', toneMapped: false }), rod = new T.Mesh(new T.CylinderGeometry(.03, .03, 5.4, 8), gold); rod.position.y = 3.3; lamp3.add(rod); for (const [rad, y, n] of [[1.75, 0, 16], [1.05, .75, 10]]) { const o = new T.Mesh(new T.TorusGeometry(rad, .055, 10, 72), gold); o.rotation.x = Math.PI / 2; o.position.y = y; lamp3.add(o); for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2, x = Math.cos(a) * rad, z = Math.sin(a) * rad, k = new T.Mesh(new T.CylinderGeometry(.045, .045, .26, 10), ivory), f = new T.Mesh(new T.SphereGeometry(.055, 10, 8), flame); k.position.set(x, y + .17, z); f.position.set(x, y + .38, z); f.scale.y = 1.9; lamp3.add(k, f); if (i % 2) { const s = new T.Mesh(box, gold), l = Math.hypot(rad, 1.5 - y * .6); s.scale.set(.018, .018, l); s.position.set(x / 2, y + (1.5 - y * .6) / 2, z / 2); s.lookAt(0, y + 1.5 - y * .6, 0); lamp3.add(s); } } } const g = new T.Sprite(new T.SpriteMaterial({ map: glowTex, color: '#ffb65e', transparent: true, opacity: .5, depthWrite: false, blending: T.AdditiveBlending })); g.scale.set(6.5, 4.2, 1); g.position.y = .5; lamp3.add(g); lamp3.position.set(0, 7.3, .6); scene.add(lamp3); }
    // everything that never moves becomes one mesh per material, so a phone has a few dozen things to draw instead of hundreds
    function weld(solid, keep) {
      solid.updateMatrixWorld(true); const sets = new Map(), v = new T.Vector3(), nm = new T.Matrix3();
      const walk = o => { if (keep.includes(o) || o.isLight) return; if (o.isMesh && !o.isInstancedMesh && !Array.isArray(o.material)) { const k = o.material.uuid + o.castShadow + o.receiveShadow; sets.has(k) || sets.set(k, []); sets.get(k).push(o); } o.children.forEach(walk); }; walk(solid);
      for (const list of sets.values()) {
        if (list.length < 2) continue; let n = 0, m = 0; for (const o of list) { const g = o.geometry; n += g.attributes.position.count; m += g.index ? g.index.count : g.attributes.position.count; }
        const P = new Float32Array(n * 3), N = new Float32Array(n * 3), U = new Float32Array(n * 2), I = new Uint32Array(m); let a = 0, b = 0;
        for (const o of list) { const { position: p, normal: q, uv } = o.geometry.attributes, x = o.geometry.index; nm.getNormalMatrix(o.matrixWorld);
          for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i).applyMatrix4(o.matrixWorld).toArray(P, (a + i) * 3); v.fromBufferAttribute(q, i).applyMatrix3(nm).normalize().toArray(N, (a + i) * 3); U[(a + i) * 2] = uv.getX(i); U[(a + i) * 2 + 1] = uv.getY(i); }
          const c = x ? x.count : p.count; for (let i = 0; i < c; i++) I[b + i] = a + (x ? x.getX(i) : i); a += p.count; b += c; o.removeFromParent(); }
        const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(P, 3)); g.setAttribute('normal', new T.BufferAttribute(N, 3)); g.setAttribute('uv', new T.BufferAttribute(U, 2)); g.setIndex(new T.BufferAttribute(I, 1));
        const o = new T.Mesh(g, list[0].material); o.castShadow = list[0].castShadow; o.receiveShadow = list[0].receiveShadow; solid.add(o);
      }
    }
    function rotunda(list, step, colour, work) {
      const g = new T.Group(), solid = new T.Group(); g.add(solid); const at = list.map((_, i) => (i - (list.length - 1) / 2) * step), gapD = HALF / IN + .008, gapW = WH / IN + .008,
        far = [], bays = []; for (let k = 1; ; k++) { const a = at[at.length - 1] + step * k; if (a + step / 2 > RANGE - .1) break; bays.push(a, -a); if (k % 2 === 0) far.push(a, -a); } // the bays between columns to the sides and behind you: every other one gets a window upstairs
      const high = [...at, ...far].sort((a, b) => a - b);
      solid.add(band(R + .02, TOP / 2, TOP, dark2));
            const posts = [-6, -5, -4, -3, -2, -1, 0, 1, 2, 3, 4, 5, 6, 7].map(i => (i - .5) * step + (list.length % 2 ? 0 : step / 2)).filter(a => Math.abs(a) < RANGE - .12);
      const board = (y, m) => { const gap = y < F2 ? gapD : gapW, holes = [-RANGE - 1, ...(y < F2 ? at : high), RANGE + 1]; if (work && y < F2) { solid.add(flat(IN, R, y, m), band(IN, y - .03, .06, m)); return; } for (let i = 0; i < holes.length - 1; i++) { const a = Math.max(-RANGE, holes[i] + gap), b = Math.min(RANGE, holes[i + 1] - gap); if (b > a) solid.add(flat(IN, R, y, m, a, b), band(IN, y - .03, .06, m, a, b)); } };
      const rows = []; for (let y = .32; y < 4.6; y += .575) rows.push(y); for (let y = F2 + .3; y < TOP - .7; y += .575) rows.push(y); rows.forEach(y => board(y, wood2));
      // books
      const M = [], C = [], m4 = new T.Matrix4(), q = new T.Quaternion(), up = new T.Vector3(0, 1, 0), c = new T.Color();
      for (const [k, y] of rows.entries()) { const gap = y < F2 ? gapD : gapW; for (let a = -RANGE + .02; a < RANGE - .02;) {
        const w = mix(.055, .15, rnd() ** 1.4), half = w / 2 / IN; a += half;
        const near = work && y < F2 ? undefined : (y < F2 ? at : high).find(d => Math.abs(a - d) < gap + half); if (near !== undefined) { a = near + gap + half + .001; continue; }
        if (rnd() < .02) { a += .02 + rnd() * .03; continue; }
        const h = mix(.35, .5, rnd()), d = mix(.22, .3, rnd()), r = IN + d / 2 + .02 + rnd() * .03;
        q.setFromAxisAngle(up, -a); m4.compose(new T.Vector3(Math.sin(a) * r, y + h / 2, -Math.cos(a) * r), q, new T.Vector3(w * .95, h, d)); M.push(m4.clone()); colour(c, a, k / rows.length, at); C.push(c.clone()); a += half;
      } }
      const books = new T.InstancedMesh(box, std('#fff', { map: spine, roughness: .55 }), M.length); M.forEach((m, i) => { books.setMatrixAt(i, m); books.setColorAt(i, C[i]); }); books.frustumCulled = false; solid.add(books);
      // columns with gilded capitals, lamps, the gallery
      const bulb = new T.MeshBasicMaterial({ color: '#ffe3a6', toneMapped: false });
      for (const a of posts) {
        for (const [y0, y1] of [[0, F2 - .35], [F2 + .02, TOP - .3]]) { const col = place(new T.Mesh(flute, ivory), a, IN - .02, y0 + .28); col.scale.set(1.25, y1 - y0 - .6, 1.25); const cp = place(new T.Mesh(capital, gold), a, IN - .02, y1 - .36), bs = place(new T.Mesh(base, ivory), a, IN - .02, y0); cp.scale.setScalar(1.25); cp.scale.y = 1.1; bs.scale.setScalar(1.25); bs.scale.y = 1; solid.add(col, cp, bs); }
        const ball = place(new T.Mesh(new T.SphereGeometry(.14, 18, 12), bulb), a, IN - .62, 3.05); solid.add(ball, place(new T.Mesh(new T.BoxGeometry(.045, .045, .42), gold), a, IN - .42, 2.86), place(new T.Mesh(new T.CylinderGeometry(.1, .04, .12, 14), gold), a, IN - .62, 2.89));
        const s = new T.Sprite(new T.SpriteMaterial({ map: glowTex, color: '#ffae55', transparent: true, opacity: .6, depthWrite: false, blending: T.AdditiveBlending })); s.position.copy(ball.position); s.scale.setScalar(1.9); g.add(s);
      }
      solid.add(flat(IN - .8, R, F2, ivory2), band(IN - .8, F2 - .16, .34, ivory2), band(IN - .83, F2 + .02, .06, gold2), band(IN - .83, F2 - .33, .05, gold2), flat(IN - .8, IN, F2 - .32, ivory2), band(IN - .76, F2 + .86, .07, gold2));
      const N = 230, bars = new T.InstancedMesh(new T.LatheGeometry([[.02, 0], [.045, .12], [.05, .22], [.02, .42], [.02, .5], [.035, .62], [.02, .84]].map(p => new T.Vector2(...p)), 8), gold, N); for (let i = 0; i < N; i++) { const a = mix(-RANGE, RANGE, i / (N - 1)); m4.makeTranslation(Math.sin(a) * (IN - .76), F2, -Math.cos(a) * (IN - .76)); bars.setMatrixAt(i, m4); } bars.frustumCulled = false; solid.add(bars);
      solid.add(band(IN - .3, TOP - .02, .56, ivory2), band(IN - .34, TOP + .28, .09, gold2), band(IN - .33, TOP - .28, .06, gold2), flat(IN - .3, R, TOP - .3, ivory2));
      const dent = new T.InstancedMesh(box, gold, 340); for (let i = 0; i < 340; i++) { const a = mix(-RANGE, RANGE, i / 339); q.setFromAxisAngle(up, -a); m4.compose(new T.Vector3(Math.sin(a) * (IN - .33), TOP + .08, -Math.cos(a) * (IN - .33)), q, new T.Vector3(.07, .16, .07)); dent.setMatrixAt(i, m4); } dent.frustumCulled = false; solid.add(dent);

      const windows = [], doors = list.map((d, i) => {
        const o = place(new T.Group(), at[i], IN - .05, 0), glow = work ? d.panel[2] : d.glow, art = windowArt(d.glass[0], d.glass.slice(1)), hinge = new T.Group(), glass = new T.MeshBasicMaterial({ map: art.tex, side: T.DoubleSide, toneMapped: false, color: '#fff' }); solid.add(o);
        const mesh = (geo, m, x = 0, y = 0, z = 0, to = o) => { const k = new T.Mesh(geo, m); k.position.set(x, y, z); to.add(k); return k; };
        if (!work) {
        mesh(doorCase, ivory, 0, 0, -.2); mesh(doorRim, gold, 0, 0, .23); mesh(doorRim2, gold, 0, 0, .22); mesh(box, ivory, 0, .05, .45).scale.set(HALF * 2 + .1, .1, .7);
        for (const s of [-1, 1]) mesh(box, gold, s * (HALF - .09), CASE / 2, .23).scale.set(.05, CASE - .3, .05);
        const back = mesh(portal, new T.MeshBasicMaterial({ color: glow, toneMapped: false }), 0, 0, -.14); back.material.map = canvas(64, 128, (x, w, h) => { const k = x.createRadialGradient(32, 90, 4, 32, 80, 90); k.addColorStop(0, '#fff'); k.addColorStop(.5, '#e2d3d8'); k.addColorStop(1, '#6d5570'); x.fillStyle = k; x.fillRect(0, 0, w, h); });
        // the leaf: painted wood around a stained glass picture
        hinge.position.set(-DW, 0, .04); o.add(hinge); const paint = std(d.leaf, { roughness: .5, emissive: d.leaf, emissiveIntensity: .14 });
        mesh(leafG, paint, DW, 0, 0, hinge); mesh(leafLow, paint, DW, .02, 0, hinge); mesh(leafGlass, glass, DW, 0, .05, hinge); mesh(new T.SphereGeometry(.075, 18, 12), gold, DW * 2 - .13, 1.55, .19, hinge); mesh(box, gold, DW, .98, .1, hinge).scale.set(1.8, .04, .05); mesh(box, gold, DW, .5, .11, hinge).scale.set(1.3, .5, .02); mesh(box, paint, DW, .5, .115, hinge).scale.set(1.22, .42, .03);
        }
        // the window above
        const w = new T.Group(); w.position.set(0, F2 + .05, 0); o.add(w); windows.push(w); mesh(winCase, ivory, 0, 0, -.2, w); mesh(winRim, gold, 0, .72, .2, w); mesh(paneG, glass, 0, .72, -.08, w); mesh(box, ivory, 0, .6, .3, w).scale.set(2.5, .12, .3);
        const halo = new T.Sprite(new T.SpriteMaterial({ map: art.soft, transparent: true, opacity: .5, depthWrite: false, blending: T.AdditiveBlending })); halo.scale.set(5.2, 7.2, 1); place(halo, at[i], IN - .7, F2 + 2.4); g.add(halo);
        // its colors falling across the floor, and the shaft of light on the way down
        const cast = place(new T.Group(), at[i], 0, .012), pool = new T.Mesh(plane, add(art.soft, '#fff', .62)); pool.rotation.x = -Math.PI / 2; pool.rotation.z = Math.PI; pool.position.z = -IN + 4; pool.scale.set(3.6, 6.4, 1); pool.renderOrder = 3; cast.add(pool); g.add(cast);
        const sh = new T.BufferGeometry(); sh.setAttribute('position', new T.Float32BufferAttribute([-1, 9, -8.4, 1, 9, -8.4, -1.9, 0, -2.6, 1.9, 0, -2.6], 3)); sh.setAttribute('uv', new T.Float32BufferAttribute([.1, .62, .9, .62, .1, .5, .9, .5], 2)); sh.setIndex([0, 2, 1, 1, 2, 3]); const shaft = new T.Mesh(sh, add(art.soft, '#fff', work ? .035 : .085)); shaft.renderOrder = 4; cast.add(shaft);
        const light = new T.PointLight(glow, 6, 6.5, 1.7); light.position.set(0, 2.2, 1.4); if (!work) o.add(light);
        return { a: at[i], o, hinge, pool, light, glass, open: 0, work };
      });
      // the far side of the room: the same glass again, and ladders to the upper shelves
      far.forEach((a, i) => { const h = place(new T.Group(), a, IN - .05, 0); h.add(windows[(i + 1) % windows.length].clone()); solid.add(h); });
      for (const a of [bays[0], bays[1], bays[4]].filter(a => a !== undefined)) { const l = place(new T.Group(), a, IN - .75, 0), rail = s => { const k = new T.Mesh(box, gold); k.scale.set(.06, 5, .06); k.position.set(s * .3, 2.4, -.12); l.add(k); }; rail(-1); rail(1); for (let y = .4; y < 4.8; y += .42) { const k = new T.Mesh(box, wood); k.scale.set(.6, .05, .09); k.position.set(0, y, -.12); l.add(k); } l.rotation.order = 'YXZ'; l.rotation.x = -.14; solid.add(l); }
      if (!work) furnish(solid);
      const shelf5 = work && window.BOOKS(T, { canvas, std, gold, ivory, box, plane, glowTex, add, PICTURES, rnd, clamp, mix, smooth, calm }); if (work) solid.add(shelf5.stand);
      // a polished floor over a mirrored copy
      solid.traverse(o => { if (o.isMesh && o.material.type !== 'MeshBasicMaterial' && !(o.material.length)) { o.receiveShadow = true; o.castShadow = o.geometry.type !== 'CylinderGeometry' || o.geometry.parameters.radiusTop < 3; } });
      weld(solid, doors.map(d => d.o));
      const mir = new T.Group(); solid.children.forEach(o => { const k = o.clone(); k.traverse(x => { if (x.isPointLight) x.visible = false; x.castShadow = x.receiveShadow = false; }); mir.add(k); }); mir.scale.y = -1; g.add(mir);
      if (!work) doors.forEach(d => { d.twin = mir.children[solid.children.indexOf(d.o)].children[d.o.children.indexOf(d.hinge)]; });
      if (work) g.add(shelf5.group); g.userData = { doors, shelf5 }; g.visible = false; scene.add(g); return g;
    }
    let still = 0, lazy = false, drawn = 0, shown = null;
    let hall = null, room = null; // each room is built when it is first needed, the other one once things are quiet
    const makeHall = () => hall ??= rotunda(HALL, .52, (c, a, k) => c.setHSL((.02 + (a / RANGE * .5 + .5) * .84 + (rnd() - .5) * .035 + 1) % 1, .58 + rnd() * .22, .26 + rnd() * .18 + (rnd() < .07 ? .22 : 0)));
    const shelf = Object.fromEntries(Object.entries(SHELVES).map(([k, v]) => [k, v.map(x => new T.Color(x))]));
    const makeRoom = () => room ??= rotunda(PROJECTS, .465, (c, a, k, at) => { const w = a + (rnd() - .5) * .16; let i = 0; at.forEach((d, j) => { if (Math.abs(w - d) < Math.abs(w - at[i])) i = j; }); c.copy(pick(shelf[PROJECTS[i].id])).multiplyScalar(.7 + rnd() * .3); }, true);

    // ── shared: marble floor, glass dome, light, dust, books on the wing ──
    const floorTex = canvas(1024, 1024, (x, w) => { x.translate(w / 2, w / 2); x.fillStyle = '#2a1230'; x.fillRect(-w, -w, w * 2, w * 2);
      for (let r = 0; r < 5; r++) for (let i = 0; i < 40; i++) { if ((i + r) % 2) continue; x.beginPath(); x.arc(0, 0, 505 - r * 38, i * Math.PI / 20, (i + 1) * Math.PI / 20); x.arc(0, 0, 467 - r * 38, (i + 1) * Math.PI / 20, i * Math.PI / 20, true); x.fillStyle = r % 2 ? '#c9a98c' : '#dcc3a4'; x.fill(); }
      for (const [r, l] of [[509, 6], [312, 5], [150, 4]]) { x.beginPath(); x.arc(0, 0, r, 0, 7); x.lineWidth = l; x.strokeStyle = '#e8b45a'; x.stroke(); }
      for (let i = 0; i < 16; i++) { x.save(); x.rotate(i * Math.PI / 8); const L = i % 4 === 0 ? 305 : i % 2 ? 150 : 240; for (const s of [1, -1]) { x.fillStyle = i % 4 === 0 ? (s > 0 ? '#f0c067' : '#a8712a') : s > 0 ? '#d8bd9c' : '#8a4660'; x.beginPath(); x.moveTo(0, -L); x.lineTo(24 * s, -40); x.lineTo(0, 0); x.fill(); } x.restore(); } });
    const floor = new T.Mesh(new T.CircleGeometry(R + 4, 72), std('#fff', { map: floorTex, transparent: true, opacity: .8, roughness: .35 })); floor.rotation.x = -Math.PI / 2; floor.position.y = .004; floor.renderOrder = 1; scene.add(floor);
    const domeTex = canvas(2048, 1024, (x, w, h) => { // panes in rings: v = 0 at the crown
      x.fillStyle = LEAD; x.fillRect(0, 0, w, h); const S = 32, sw = w / S, rings = [0, .1, .24, .4, .58, .78, 1], cols = [['#fff0b8', '#ffd46a'], ['#ff9a5a', '#ffc65e'], ['#e8476a', '#f58a6a'], ['#8a3fc0', '#d25aa8'], ['#2f5fd0', '#5fb4e8'], ['#1d8f8a', '#3f6fd8']];
      for (let r = 0; r < 6; r++) for (let i = 0; i < S; i++) { const y0 = rings[r] * h, y1 = rings[r + 1] * h, X = i * sw, m = (y0 + y1) / 2, c = cols[r]; const poly = (p, f) => { x.beginPath(); p.forEach((k, j) => x[j ? 'lineTo' : 'moveTo'](...k)); x.closePath(); x.globalAlpha = .82 + rnd() * .18; cut(x, f, 6); x.globalAlpha = 1; };
        x.beginPath(); x.rect(X, y0, sw, y1 - y0); cut(x, c[i % 2], 6); x.beginPath(); x.ellipse(X + sw / 2, m, sw * .36, (y1 - y0) * .44, 0, 0, 7); cut(x, cols[(r + 5) % 6][(i + 1) % 2], 6); poly([[X + sw / 2, m - (y1 - y0) * .26], [X + sw * .7, m], [X + sw / 2, m + (y1 - y0) * .26], [X + sw * .3, m]], i % 2 ? '#fff0c4' : cols[(r + 2) % 6][0]); } });
    const RD = IN - .3, dome = new T.Mesh(new T.SphereGeometry(RD, 64, 24, 0, Math.PI * 2, 0, Math.PI / 2), new T.MeshBasicMaterial({ map: domeTex, side: T.BackSide, color: '#e6dcec', toneMapped: false })); dome.position.y = TOP + .25; dome.scale.y = .62; domeTex.flipY = true; scene.add(dome);
    const ribs = new T.Group(); ribs.position.y = TOP + .25; ribs.scale.y = .62; for (let i = 0; i < 8; i++) { const r = new T.Mesh(new T.TorusGeometry(RD - .04, .075, 8, 60, Math.PI), gold); r.rotation.y = i * Math.PI / 8; ribs.add(r); } for (const k of [.4, .78]) { const r = new T.Mesh(new T.TorusGeometry(RD * Math.sin(k * Math.PI / 2), .05, 8, 72), gold); r.rotation.x = Math.PI / 2; r.position.y = RD * Math.cos(k * Math.PI / 2); ribs.add(r); } scene.add(ribs);
    scene.add(new T.HemisphereLight('#ffe9d2', '#5a2a5c', 1.45)); const sun = new T.DirectionalLight('#ffdcae', 2.7); sun.position.set(4.5, 17, 5); sun.target.position.set(0, 0, -3); sun.castShadow = true; sun.shadow.mapSize.set(small ? 1024 : 2048, small ? 1024 : 2048); sun.shadow.bias = -.0005; sun.shadow.normalBias = .03; sun.shadow.radius = 5; Object.assign(sun.shadow.camera, { left: -11, right: 11, top: 11, bottom: -11, near: 2, far: 32 }); floor.receiveShadow = true; scene.add(sun, sun.target); const warm = new T.PointLight('#ffb870', 30, 15, 1.6); warm.position.set(0, 7.2, -1.5); scene.add(warm);
    const DN = 260, dp = new Float32Array(DN * 3); for (let i = 0; i < DN; i++) { const a = rnd() * 6.3, r = Math.sqrt(rnd()) * 7; dp.set([Math.cos(a) * r, rnd() * 9, Math.sin(a) * r - 1], i * 3); } const dustG = new T.BufferGeometry(); dustG.setAttribute('position', new T.BufferAttribute(dp, 3)); const dust = new T.Points(dustG, new T.PointsMaterial({ map: glowTex, color: '#ffd9a0', size: .075, transparent: true, opacity: .8, depthWrite: false, blending: T.AdditiveBlending })); scene.add(dust);
    const pageTex = canvas(128, 160, (x, w, h) => { x.fillStyle = '#fff6e2'; x.fillRect(0, 0, w, h); x.fillStyle = 'rgba(70,30,60,.42)'; for (let y = 22; y < 140; y += 11) x.fillRect(16, y, 96 - (y % 3) * 14, 3); });
    const paper = std('#fff', { map: pageTex, side: T.DoubleSide, roughness: .9, emissive: '#ffcf96', emissiveIntensity: .2 }), wing = new T.PlaneGeometry(.5, .66, 8, 1); wing.translate(.25, 0, 0); { const p = wing.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, Math.sin(p.getX(i) / .5 * Math.PI) * .07); wing.computeVertexNormals(); }
    const flock = []; for (let i = 0; i < 9; i++) { const b = new T.Group(), r = new T.Group(); r.add(new T.Mesh(wing, paper)); const cr = new T.Mesh(new T.PlaneGeometry(.54, .72).translate(.27, 0, 0), std(pick(['#e4513d', '#e9a21b', '#1f8f86', '#7a4fd0', '#d6477f']), { side: T.DoubleSide })); cr.position.z = -.015; r.add(cr); const l = new T.Group(); l.add(r.clone()); l.scale.x = -1; b.add(l, r); b.userData = { a: mix(-1.1, 1.1, (i + .5) / 9), rad: 2.6 + rnd() * 3.4, y: 5 + rnd() * 3.6, p: rnd() * 6.3, l, r }; b.scale.setScalar(.65 + rnd() * .4); flock.push(b); scene.add(b); }

    // ── where the visitor stands ──
    const spread = new T.Vector3(0, 3.1, -1.7), v = new T.Vector3(), spot = () => ({ p: new T.Vector3(), l: new T.Vector3(), ox: 0, oy: 0 }), cur = spot(), aim = spot(), from = spot();
    let W = 1, H = 1, tall = false, key = 'home', idx = 0, t0 = 0, ms = 0, hov = -1, mx = 0, my = 0, tx = 0, ty = 0, ease = 1, slow = 0, tick = 0, last = 0, act = location.hash === '#work' || PROJECTS.some(p => '#' + p.id === location.hash) ? makeRoom() : makeHall(), arrive = !calm && !small, later = 0, seen = 0, steady = 1; const faced = { home: 0, work: 0 };
    const look = { y: 0, p: 0, ty: 0, tp: 0 }, off = new T.Vector3(), toff = new T.Vector3(), gaze = new T.Vector3(), upY = new T.Vector3(0, 1, 0), side = new T.Vector3(), stay = () => { look.ty = 0; look.y = Math.atan2(Math.sin(look.y), Math.cos(look.y)); look.tp = 0; toff.set(0, 0, 0); };
    const step = d => { side.copy(gaze).setY(0).normalize().multiplyScalar(d).add(toff); const p = side.clone().add(aim.p).setY(0), z = key === 'work' ? -2 : -5.2; if (p.length() > 6.9) p.setLength(6.9); p.z = Math.max(p.z, z); toff.copy(p).sub(aim.p).setY(0); still = 0; root.classList.add('moved'); };
    const dir = a => new T.Vector3(Math.sin(a), 0, -Math.cos(a)), list = () => act.userData.doors, picking = () => key === 'home' || key === 'work', project = () => PROJECTS.findIndex(p => p.id === key);
    function where() {
      const pi = project(), D = list(); aim.ox = aim.oy = 0; const half = Math.tan(cam.fov * Math.PI / 360) * cam.aspect;
      if (pi >= 0) { const far = tall ? 2.25 / half : clamp(3.75 / half, 4.6, 7); spread.set(0, 3.1, -1.7); aim.p.set(0, 3.1, spread.z + far); aim.l.set(0, 3.1, -IN); if (tall) aim.oy = .5 - Math.max(.3 * innerHeight, 100 + W * .3) / H; /* the open book sits just under the header, whatever Safari's bars leave */ else aim.ox = -clamp((4 / (far * half * 2) < .56 ? .195 : .17), 0, .2); }
      else if (key === 'work') { const B = room.userData.shelf5; if (tall) { const x = B.books[idx].home; aim.p.set(x, 3, B.Z + clamp(1.5 / half, 4.5, 8.5)); aim.l.set(x, 3, -IN); aim.oy = .07; } else { aim.p.set(0, 3.3, B.Z + clamp(5.9 / half, 8.4, 11.4)); aim.l.set(0, 3.7, -IN); aim.oy = .045; } }
      else if (picking()) {
        if (tall) { const a = D[idx].a, far = clamp(2.45 / half, 6, 13); aim.p.copy(dir(a)).multiplyScalar(IN - far).setY(3.5); aim.l.copy(dir(a)).multiplyScalar(IN).setY(3.7); aim.oy = .075; }
        else { const e = D[D.length - 1].a, x = Math.sin(e) * IN + 1.9, z = -Math.cos(e) * IN; aim.p.set(0, 3.9, clamp(x / half + z, 6.6, 7.2)); aim.l.set(0, 4.3, -IN); aim.oy = .085; }
      } else { aim.p.set(0, 3.4, 5.6); aim.l.set(0, 9.2, -IN + .6); }
    }
    function glide(time) { where(); from.p.copy(cur.p); from.l.copy(cur.l); from.ox = cur.ox; from.oy = cur.oy; ms = calm ? 0 : time; t0 = performance.now(); still = 0; }
    const sharp = () => small ? 1.6 : tall ? 2 : 1.75;
    function size() {
      const w = innerWidth, h = cv.clientHeight; if (w === W && h === H) { if (innerHeight !== seen) { seen = innerHeight; if (tall && project() >= 0) glide(300); } return; } seen = innerHeight; W = w; H = h; tall = W / H < .95; root.classList.toggle('tall', tall); cam.aspect = W / H; cam.fov = tall ? 52 : clamp(Math.atan(.6 / (W / H)) * 360 / Math.PI, 48, 62);
      gl.setPixelRatio(Math.min(devicePixelRatio, sharp()) * ease); gl.setSize(W, H, false); glide(0);
      if (arrive) { arrive = false; if (picking()) { from.p.copy(aim.p).add(v.set(-2.8, 2.6, -2.2)); from.l.copy(aim.l).setY(12).setX(3); from.oy = 0; from.ox = aim.ox; t0 = performance.now() + 350; ms = 3800; } } // the first look is up at the glass, then down to the doors
    }
    window.LIBRARY = {
      pose(k, cut) { stay(); root.classList.remove('moved'); if (cut) { look.y = look.p = 0; off.set(0, 0, 0); } if (picking()) faced[key] = idx; key = k; const pi = project(); act = k === 'work' || pi >= 0 ? makeRoom() : makeHall(); if (hall) hall.visible = act === hall; if (room) room.visible = act === room; idx = pi >= 0 ? pi : faced[k] ?? 0; if (pi >= 0) faced.work = pi; hov = -1; if (act === room) room.userData.shelf5.show(pi, cut); glide(cut ? 0 : 1500); },
      toward(k) { if (!picking()) return; stay(); const i = (act === hall ? HALL : PROJECTS).findIndex(d => d.id === k), d = list()[i]; if (!d) return; hov = i; glide(1300); aim.p.lerp(dir(d.a).multiplyScalar(IN - 1.5).setY(2.3), .6); aim.l.copy(dir(d.a)).multiplyScalar(IN + 2).setY(2.3); aim.ox = aim.oy = 0; },
      through() { return new Promise(done => { const pi = project(), b = room.userData.shelf5.books[pi]; if (pi < 0 || calm) return done(); // into the page: the spread grows until it fills the screen
        const wait = Math.max(0, (.97 - b.t) * 3400); setTimeout(() => { glide(900); const half = Math.tan(cam.fov * Math.PI / 360) * cam.aspect; aim.p.set(0, 3.1, spread.z + b.face + Math.min(1.75 / half, 1.02 / Math.tan(cam.fov * Math.PI / 360))); aim.ox = aim.oy = 0; setTimeout(done, 880); }, wait); }); },
      glass(kind, c) { const a = windowArt(kind, c), i = a.tex.image; a.tex.dispose(); a.soft.dispose(); return i; },
      rest(on) { lazy = on; }, // a real site is running: draw the room less often
      turn(n) { if (!picking()) return; const m = list().length; idx = (idx + n + m) % m; if (key === 'work') still = 0; if (tall) glide(700); else hov = idx; },
      face(i) { idx = i; if (tall) glide(500); }, hover(i) { hov = i; still = 0; }
    };
    const things = () => act === room ? room.userData.shelf5.books : list(), ray = new T.Raycaster(), pt = new T.Vector2(), hit = e => { pt.set(e.clientX / W * 2 - 1, 1 - e.clientY / H * 2); ray.setFromCamera(pt, cam); const r = ray.intersectObjects(things().map(d => d.o), true).filter(h => !h.object.isSprite)[0]; return r ? things().findIndex(d => { let o = r.object; while (o) { if (o === d.o) return true; o = o.parent; } }) : -1; };
    const open = e => !root.classList.contains('inside') && !e.target.closest?.('a,button,input,select,textarea,form,label,header,.card,.book,#visit') && root.dataset.room !== 'read';
    let down = null;
    addEventListener('pointerdown', e => { down = open(e) ? { x: e.clientX, y: e.clientY, ly: look.ty, lp: look.tp } : null; });
    addEventListener('pointercancel', () => { down = null; });
    addEventListener('wheel', e => { if (picking() && open(e)) step(clamp(-e.deltaY, -120, 120) * .009); }, { passive: true });
    addEventListener('keydown', e => { if (picking() && !root.classList.contains('menu') && !root.classList.contains('inside')) { if (e.key === 'ArrowUp') step(.8); if (e.key === 'ArrowDown') step(-.8); } });
    addEventListener('pointerup', e => { if (!down) return; const dx = e.clientX - down.x, dy = e.clientY - down.y; down = null; root.classList.remove('drag'); if (tall && picking()) { look.ty = 0; if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) return LIBRARY.turn(dx < 0 ? 1 : -1); } if (Math.hypot(dx, dy) < 9) { const i = hit(e); if (i >= 0) LIBRARY.onpick?.(i); } });
    addEventListener('pointermove', e => {
      if (down && picking()) { const dx = e.clientX - down.x, dy = e.clientY - down.y; if (Math.hypot(dx, dy) > 6) { root.classList.add('drag', 'moved'); look.ty = down.ly + dx * (tall ? .0022 : .0034); look.tp = clamp(down.lp + dy * .003, -.45, 1.15); still = 0; } }
      if (e.pointerType !== 'mouse') return; tx = e.clientX / W - .5; ty = e.clientY / H - .5; if (open(e)) { hov = hit(e); still = 0; } root.classList.toggle('knock', open(e) && hov >= 0); });

    const ms_busy = now => now - t0 < ms;
    function draw(now) {
      requestAnimationFrame(draw); size(); if (document.hidden || root.classList.contains('inside')) return;
      if (lazy && now - last < (small ? 95 : 48) && now - t0 > ms) return;
      if (calm && still++ > 30) return; const dt = Math.min(.05, (now - last) / 1000 || .016); last = now; const t = calm ? 3 : now / 1000;
      const k = ms ? smooth(clamp((now - t0) / ms)) : 1; cur.p.lerpVectors(from.p, aim.p, k); cur.l.lerpVectors(from.l, aim.l, k); cur.ox = mix(from.ox, aim.ox, k); cur.oy = mix(from.oy, aim.oy, k);
      const e = 1 - Math.exp(-dt * 3); mx += (tx - mx) * e; my += (ty - my) * e; const sway = calm ? 0 : project() >= 0 ? (steady += (0 - steady) * Math.min(1, dt * 3)) : (steady += (1 - steady) * Math.min(1, dt * 3));
      cam.position.copy(cur.p); cam.position.x += (mx * 1.7 + Math.sin(t * .25) * .06) * sway; cam.position.y -= my * .6 * sway;
      const g = 1 - Math.exp(-dt * 7); look.y += (look.ty - look.y) * g; look.p += (look.tp - look.p) * g; off.lerp(toff, calm ? 1 : g * .6); if (calm) { look.y = look.ty; look.p = look.tp; } cam.position.add(off);
      gaze.copy(cur.l).sub(cur.p); gaze.applyAxisAngle(upY, look.y); side.crossVectors(gaze, upY).normalize(); gaze.applyAxisAngle(side, look.p); cam.lookAt(v.copy(cam.position).add(gaze)); cam.setViewOffset(W, H, cur.ox * W, cur.oy * H, W, H); cam.updateMatrixWorld();
      const D = list(), me = project(), B = room?.userData.shelf5;
      D.forEach((d, i) => { const w = hov === i && !d.work ? .72 : .1; d.open = calm ? w : d.open + (w - d.open) * (1 - Math.exp(-dt * 4)); if (d.twin) d.hinge.rotation.y = d.twin.rotation.y = -d.open * 1.9; d.light.intensity = 2.5 + d.open * 6 + (hov === i ? 5 : 0); d.pool.material.opacity = .58 + Math.sin(t * .5 + i) * .07 * sway + (hov === i ? .2 : 0); d.glass.color.setScalar(1.02 + Math.sin(t * .5 + i * 1.3) * .06 * sway + (hov === i ? .22 : 0)); });
      for (const b of flock) { const u = b.userData, a = u.a + Math.sin(t * .13 + u.p) * .16; b.position.set(Math.sin(a) * u.rad, u.y + Math.sin(t * .6 + u.p) * .22, -Math.cos(a) * u.rad); b.rotation.set(-1.05 + Math.sin(t * .4 + u.p) * .15, -a + Math.sin(t * .2 + u.p) * .5, Math.sin(t * .5 + u.p) * .12); const f = .28 + Math.sin(t * 1.5 + u.p) * .24; u.r.rotation.y = -f; u.l.rotation.y = f; }
      if (act === room) B.update(dt, t, hov, spread, H * gl.getPixelRatio() / 40);
      gl.toneMappingExposure += ((me >= 0 ? .34 : 1.05) - gl.toneMappingExposure) * (calm ? 1 : e * .5); dust.material.opacity += ((me >= 0 ? .22 : .8) - dust.material.opacity) * e; dust.rotation.y = t * .012; dust.position.y = Math.sin(t * .2) * .25;
      const busy = D.some((d, i) => d.twin && Math.abs(d.open - (hov === i ? .72 : .1)) > .01) || act === room && B.books.some(b => b.t > 0 && b.t < 1 || Math.abs(b.lift - (b.want ? 0 : +(B.books[hov] === b))) > .02); if (busy || drawn < 4 || act !== shown) { gl.shadowMap.needsUpdate = true; drawn = act !== shown ? 0 : drawn + 1; shown = act; }
      lamp3.visible = act === hall && key !== 'services'; lamp3.rotation.y = t * .03;
      gl.render(scene, cam); if (!later) { later = now; root.classList.add('drawn'); } else if (!(hall && room) && now - later > 3000 && !ms_busy(now)) { const make = () => { makeRoom(); makeHall(); }; later = Infinity; window.requestIdleCallback ? requestIdleCallback(make, { timeout: 4000 }) : setTimeout(make, 50); }
      const at = (x, y, z) => { v.set(x, y, z).project(cam); return [(v.x + 1) / 2 * W, (1 - v.y) / 2 * H, v.z < 1]; };
      if (picking() && LIBRARY.onframe) LIBRARY.onframe(things().map((d, i) => { // where the names go
        const work = key === 'work', p = s => { if (work) return at(d.home + s * B.GAP / 2, tall ? .64 : B.TOP + B.PH + .5, B.Z + .5); v.set(s * HALF, 4.46, .3); d.o.localToWorld(v); return at(v.x, v.y, v.z); }, [x, y, seen] = p(0), w = Math.abs(p(1)[0] - p(-1)[0]);
        return { x: x.toFixed(1), y: y.toFixed(1), w: Math.max(w * (work ? .94 : 1.08), 84).toFixed(0), on: seen && (!tall || i === idx) }; }), idx, D.length);
      if (me >= 0) { const b = B.books[me], z = spread.z + b.face, p = at(spread.x - B.SW, spread.y + B.SH / 2, z), q = at(spread.x + B.SW, spread.y - B.SH / 2, z); LIBRARY.onspread?.(b.t > .985 ? { x: p[0], y: p[1], w: q[0] - p[0], h: q[1] - p[1] } : null); } // where the open pages are
      if (!lazy) slow = slow * .95 + dt * 1000 * .05; if (++tick === (small ? 45 : 100)) { if (slow > 30 && ease > .5 && !calm) { ease *= .75; gl.setPixelRatio(Math.min(devicePixelRatio, sharp()) * ease); } tick = 0; } // ease the resolution on slower machines
    }
    requestAnimationFrame(draw);
  }
}
