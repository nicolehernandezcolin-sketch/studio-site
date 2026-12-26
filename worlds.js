// The landscape around each door. Each world matches the site behind it.
window.WORLDS = (T, small) => {
  const TAU = Math.PI * 2;
  let seed = 7; const rnd = (a = 0, b = 1) => { seed = (seed * 16807) % 2147483647; return a + (b - a) * (seed / 2147483647); };
  const G = { ball: new T.SphereGeometry(1, 28, 20), low: new T.SphereGeometry(1, 14, 10), cyl: new T.CylinderGeometry(1, 1, 1, 28), box: new T.BoxGeometry(1, 1, 1), plane: new T.PlaneGeometry(1, 1), dome: new T.SphereGeometry(1, 36, 18, 0, TAU, 0, Math.PI / 2) };
  const shared = new Set(Object.values(G));
  const clay = (c, o = {}) => new T.MeshStandardMaterial({ color: c, roughness: .72, ...o });
  const lit = (c, o = {}) => new T.MeshBasicMaterial({ color: c, ...o });
  const put = (g, geo, m, x = 0, y = 0, z = 0, sx = 1, sy = sx, sz = sx) => { const o = new T.Mesh(geo, m); o.position.set(x, y, z); o.scale.set(sx, sy, sz); o.castShadow = o.receiveShadow = !m.isMeshBasicMaterial && !m.isShaderMaterial; g.add(o); return o; };
  const group = (g, x = 0, y = 0, z = 0, s = 1) => { const o = new T.Group(); o.position.set(x, y, z); o.scale.setScalar(s); g.add(o); return o; };
  const canvas = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return t; };
  const glowTex = canvas(128, 128, x => { const g = x.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(.25, 'rgba(255,255,255,.42)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 128, 128); });
  // big glows lie flat against the sky so they never slice through it when the view tilts
  const glow = (g, c, x, y, z, s, o = .8) => { const k = { map: glowTex, color: c, transparent: true, opacity: o, depthWrite: false, blending: T.AdditiveBlending, fog: false }, p = s > 4 ? new T.Mesh(G.plane, new T.MeshBasicMaterial(k)) : new T.Sprite(new T.SpriteMaterial(k)); p.position.set(x, y, z); p.scale.setScalar(s); g.add(p); return p; };
  // eight lip petals live in one sheet, four across and two down
  let sheet; const lips = (g, x, y, z, s, kinds) => {
    sheet ||= new T.MeshStandardMaterial({ map: Object.assign(new T.TextureLoader().load('img/petals.webp'), { colorSpace: T.SRGBColorSpace, anisotropy: 4 }), emissive: '#fff', emissiveIntensity: .42, roughness: .35, alphaTest: .45, side: T.DoubleSide, fog: false }); sheet.emissiveMap = sheet.map;
    const pos = [], uv = [], idx = [], o = new T.Object3D(), v = new T.Vector3(); let n = 0;
    [[8, 0, 1, .28], [6, .4, .78, .62], [4, .2, .5, 1]].forEach(([count, turn, len, lift], ring) => { for (let i = 0; i < count; i++) {
      const cell = kinds[(i + ring) % kinds.length], cx = cell % 4, cy = cell >> 2, base = pos.length / 3;
      o.position.set(0, 0, ring * .05 + (i % 2) * .02); o.rotation.set(0, 0, (i + turn) / count * TAU); o.updateMatrix();
      for (let a = 0; a <= 6; a++) for (let b = 0; b <= 4; b++) { const l = a / 6, w = b / 4 - .5; v.set(w * len * .84, l * len * Math.cos(lift * .8) + .02, Math.sin(l * 1.9) * len * lift * .55 + (.25 - w * w) * .32 * len).applyMatrix4(o.matrix); pos.push(v.x, v.y, v.z); uv.push((cx + b / 4) / 4, 1 - (cy + 1 - l) / 2); }
      for (let a = 0; a < 6; a++) for (let b = 0; b < 4; b++) { const p = base + a * 5 + b; idx.push(p, p + 1, p + 5, p + 1, p + 6, p + 5); } n++;
    } });
    const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); geo.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); geo.setIndex(idx); geo.computeVertexNormals();
    const m = put(g, geo, sheet, x, y, z, s); m.castShadow = m.receiveShadow = false; return m;
  };
  const motes = (g, n, c, size, box, drift) => { const a = new Float32Array(n * 3); for (let i = 0; i < n; i++) { a[i * 3] = rnd(-box[0], box[0]); a[i * 3 + 1] = rnd(box[1], box[2]); a[i * 3 + 2] = rnd(box[3], box[4]); } const b = new T.BufferGeometry(); b.setAttribute('position', new T.BufferAttribute(a, 3)); const p = new T.Points(b, new T.PointsMaterial({ map: glowTex, color: c, size, transparent: true, depthWrite: false, blending: T.AdditiveBlending, fog: false })); p.userData.drift = drift; g.add(p); return p; };
  const scatter = (g, geo, m, n, place) => { const o = new T.InstancedMesh(geo, m, n), d = new T.Object3D(), k = new T.Color(); for (let i = 0; i < n; i++) { const c = place(d, i); d.updateMatrix(); o.setMatrixAt(i, d.matrix); if (c) o.setColorAt(i, k.set(c)); } o.receiveShadow = true; g.add(o); return o; };
  const cluster = (g, m, x, y, z, s, n = 6, flat = .7) => { const o = group(g, x, y, z, s); for (let i = 0; i < n; i++) { const t = i / n * TAU; put(o, G.ball, m, Math.cos(t) * rnd(.7, 1.1), Math.sin(t) * .45 * flat, rnd(-.3, .3), rnd(.5, .85), rnd(.45, .7)); } put(o, G.ball, m, 0, .2, 0, 1, .85); return o; };
  const rim = (c, inner, power = 2.2) => new T.ShaderMaterial({ uniforms: { c: { value: new T.Color(c) }, i: { value: new T.Color(inner) }, p: { value: power } }, vertexShader: 'varying vec3 n,v;void main(){vec4 m=modelViewMatrix*vec4(position,1.);n=normalize(normalMatrix*normal);v=normalize(-m.xyz);gl_Position=projectionMatrix*m;}', fragmentShader: 'uniform vec3 c,i;uniform float p;varying vec3 n,v;void main(){float f=pow(1.-abs(dot(normalize(n),normalize(v))),p);gl_FragColor=vec4(mix(i,c,f),1.);\n#include <colorspace_fragment>\n}' });
  const hill = (g, m, z, base, amp, k, ph) => { const s = new T.Shape(); s.moveTo(-30, -1); for (let x = -30; x <= 30; x += .75) s.lineTo(x, Math.max(.02, base + Math.sin(x * k + ph) * amp + Math.sin(x * k * 2.3 + ph * 2) * amp * .4) * Math.min(1, Math.max(0, (Math.abs(x) - 2) / 2.4)) - (Math.abs(x) < 2.1 ? .25 : 0)); s.lineTo(30, -1); const o = put(g, new T.ExtrudeGeometry(s, { depth: .3, bevelEnabled: true, bevelSize: .1, bevelThickness: .1, bevelSegments: 2 }), m, 0, 0, z); o.castShadow = false; return o; };
  const flower = (g, petal, heart, x, y, z, s, n = 7) => { const f = group(g, x, y, z, s); for (let i = 0; i < n; i++) { const t = i / n * TAU, p = put(f, G.low, petal, Math.cos(t) * .55, Math.sin(t) * .55, 0, .5, .27, .14); p.rotation.z = t; } put(f, G.low, heart, 0, 0, .1, .3, .3, .2); return f; };
  const face = (g, y, z, s) => { const k = clay('#3a1e18', { roughness: .35 }), b = clay('#f59aa0'); for (const e of [-1, 1]) { put(g, G.low, k, e * .3 * s, y, z, .075 * s, .1 * s, .05 * s); put(g, G.low, b, e * .48 * s, y - .16 * s, z - .05 * s, .1 * s, .06 * s, .04 * s); } const m = put(g, new T.TorusGeometry(.12, .025, 8, 16, Math.PI), k, 0, y - .06 * s, z + .01, s); m.rotation.z = Math.PI; };
  const along = (outline, kind, grow, n) => outline(kind, grow).getSpacedPoints(n).filter(p => p.y > .12);

  return {
    G, shared, glow, along, put, group, clay, lit, canvas,
    pixie: {
      sky: ['#1f5a4c', '#5c9a68', '#ffe9a0'], ground: '#6fab45', fog: '#d9e08a', hemi: ['#fff3d0', '#5d8a3c', 1.9], sun: ['#ffe2a6', 2.7],
      leaf: '#3d9d92', inset: '#318379', frame: '#f0dcb8', knob: '#ffc145', glow: '#fff2a8', ink: '#fff5da',
      dress(g, outline, kind) {
        const pts = along(outline, kind, .3, 40), pet = [clay('#ffd7de'), clay('#fff6e8'), clay('#ff9fb0')], heart = clay('#ffc145'), leaf = clay('#4f9440');
        pts.forEach((p, i) => { put(g, G.low, leaf, p.x + rnd(-.06, .06), p.y + rnd(-.06, .06), .16, .19, .13, .1).rotation.z = rnd(0, 3); if (i % 2) flower(g, pet[i % 3], heart, p.x, p.y, .27, rnd(.17, .27), 6); });
      },
      make(g) {
        const cream = clay('#fff2dc'), red = clay('#dd3d2e', { roughness: .5 }), bark = clay('#a8683a'), moss = clay('#5d9c3f'), leafs = ['#3f8a4a', '#5aa650', '#79b955', '#2f7446'].map(c => clay(c)), pink = clay('#ffc4cf'), white = clay('#fff6ea'), heart = clay('#ffc145');
        hill(g, clay('#4f9a4c'), .1, 1.5, .5, .5, 1); hill(g, clay('#66ab48'), .55, .7, .35, .7, 3);
        for (const [x, z, r, s] of [[-7.6, 2.2, .95, 1], [-4.9, .9, .5, .8], [6.7, 2, .95, 1], [4.7, .9, .45, .75], [10.5, 1.2, .8, 1]]) {
          const t = put(g, new T.CylinderGeometry(.72, 1.15, 11, 24), bark, x, 5.4, z, r, 1, r); t.rotation.z = x * .006;
          for (let i = 0; i < 5; i++) { const a = i / 5 * TAU + x; put(g, G.ball, bark, x + Math.cos(a) * r, .1, z + Math.sin(a) * r, .6 * r, .42 * r, .6 * r); }
          for (let i = 0; i < 4; i++) cluster(g, leafs[(i + Math.abs(x | 0)) % 4], x + rnd(-1.6, 1.6), 6 + rnd(-.2, 1.7), z + rnd(-.3, .8), rnd(.8, 1.25) * s, 6);
          cluster(g, moss, x + (x < 0 ? .5 : -.5) * r, .35, z + r, .42, 5);
        }
        for (const [x, z, s, f] of [[-3.15, 1.8, 1, 1], [-2.2, 3, .48, 1], [3.05, 1.7, .85, 1], [2.3, 3.1, .42, 1], [5.1, 3.1, 1.15, 1], [-5.6, 3.4, 1.1, 1], [-4, 4.4, .4, 0], [3.8, 4.5, .36, 0]]) {
          const m = group(g, x, 0, z, s); m.rotation.y = -x * .07; put(m, new T.CylinderGeometry(.62, .95, 1, 28), cream, 0, .62, 0, .52, 1.25, .52); put(m, G.ball, cream, 0, .18, 0, .56, .3, .56);
          put(m, G.dome, red, 0, 1.12, 0, 1.08, .92, 1.08); put(m, G.cyl, clay('#f5dcc0'), 0, 1.13, 0, 1.03, .06, 1.03);
          for (let i = 0; i < 9; i++) { const a = i * 2.4, p = i < 2 ? .25 : .95 + (i % 2) * .25; put(m, G.low, cream, Math.cos(a) * Math.sin(p) * 1.06, 1.12 + Math.cos(p) * .92, Math.sin(a) * Math.sin(p) * 1.06, .17, .12, .17); }
          if (f) face(m, .72, .42, .8);
        }
        const greens = ['#6fb043', '#86c04c', '#5b9c3c', '#9fce5a'];
        const blades = scatter(g, new T.ConeGeometry(.045, 1, 5), clay('#fff'), small ? 700 : 1700, d => { let x; do x = rnd(-12, 12); while (Math.abs(x) < 1.25); const z = rnd(.5, 9.5), h = rnd(.16, .5) * (Math.abs(x) < 2.6 ? .6 : 1); d.position.set(x, h / 2, z); d.scale.set(1, h, 1); d.rotation.set(rnd(-.25, .25), 0, rnd(-.3, .3)); return greens[rnd(0, 4) | 0]; }); blades.frustumCulled = false;
        for (let i = 0; i < 9; i++) { const p = put(g, G.ball, clay('#f1dfb4'), Math.sin(i * 1.3) * .38, .01, .9 + i * 1.0, .62, .07, .36); p.castShadow = false; }
        for (let i = 0; i < 22; i++) { const s = i % 2 ? 1 : -1, x = s * rnd(1.5, 7.5), z = rnd(1.8, 7), h = rnd(.35, .75); put(g, G.cyl, moss, x, h / 2, z, .025, h, .025); flower(g, [pink, white, pink][i % 3], heart, x, h, z + .03, rnd(.2, .34), 6).rotation.x = -.35; }
        for (const [x, y, z] of [[-2.6, 5.4, 1.4], [2.7, 5.1, 1.5], [-3.6, 4.6, 2.2], [3.8, 4.4, 2.4]]) { put(g, G.cyl, moss, x, y + 2.2, z, .018, 4.4, .018); const f = flower(g, x < 0 ? pink : white, heart, x, y, z, .42, 8); f.userData.sway = x; }
        motes(g, small ? 40 : 80, '#ffe98a', .26, [9, .4, 5.5, 1, 8], .35); glow(g, '#fff0a0', 0, 2.2, .3, 9, .35);
      }
    },
    flea: {
      sky: ['#2f86e0', '#7cc4f8', '#ffeebc'], ground: '#36a653', fog: '#d8ecf2', hemi: ['#ffffff', '#8fb6a0', 2], sun: ['#fff1d8', 2.5],
      leaf: '#7d1fe8', inset: '#6512c4', frame: '#ffdc3a', knob: '#ffffff', glow: '#fff1c2', ink: '#ffffff',
      dress(g, outline, kind) { along(outline, kind, .13, 44).forEach((p, i) => { const b = put(g, G.low, lit('#fff6c8'), p.x, p.y, .22, .062); b.userData.blink = i; }); },
      make(g) {
        const cols = ['#ff4fa3', '#ffd83a', '#1f9a4c', '#7d1fe8', '#ffffff', '#ff7a3d'], white = clay('#fff', { emissive: '#dfe6ff', emissiveIntensity: .25 }), dark = clay('#1f2a33'), wood = clay('#c98b52');
        for (const [x, y, s] of [[-6.6, 6.1, 1.15], [-3.6, 7.4, .7], [6.4, 6.6, 1.25], [9.6, 4.9, .9], [-10, 4.6, 1], [3.4, 7.7, .55]]) cluster(g, white, x, y, .5, s, 7, .5).userData.cloud = x;
        hill(g, clay('#2d9449'), .1, .55, .2, .5, 2);
        const stripe = (a, b) => canvas(512, 8, (x, w) => { for (let i = 0; i < 16; i++) { x.fillStyle = i % 2 ? b : a; x.fillRect(i * w / 16, 0, w / 16 + 1, 8); } });
        const tents = [[-3.8, 1.7, 1.15, '#ff4fa3'], [3.9, 1.7, 1.15, '#1f9a4c'], [-7.3, 2.3, 1.35, '#ffd83a'], [7.5, 2.4, 1.35, '#7d1fe8']];
        for (const [x, z, s, c] of tents) {
          const t = group(g, x, 0, z, s), m = clay('#fff', { map: stripe(c, '#fffaf0'), side: T.DoubleSide }); t.rotation.y = -x * .035;
          for (const i of [-1, 1]) for (const k of [-1, 1]) put(t, G.cyl, white, i * .92, .95, k * .6, .045, 1.9, .045);
          put(t, new T.ConeGeometry(1.42, .95, 40, 1, true), m, 0, 2.5, 0, 1, 1, .8); put(t, new T.CylinderGeometry(1.42, 1.42, .3, 40, 1, true), m, 0, 1.9, 0, 1, 1, .8);
          for (let i = 0; i < 16; i++) { const a = (i + .5) / 16 * TAU; put(t, G.low, clay(i % 2 ? '#fffaf0' : c), Math.sin(a) * 1.42, 1.75, Math.cos(a) * 1.42 * .8, .24, .1, .06).rotation.y = a; }
          put(t, G.low, clay('#ffd400'), 0, 3.02, 0, .1);
          put(t, G.box, wood, 0, .42, .45, 1.75, .84, .6); put(t, G.box, clay(c), 0, .5, .76, 1.6, .5, .02);
          for (let i = 0; i < 9; i++) put(t, G.low, clay(['#ff8a3d', '#e23b2e', '#ffd400', '#8ccf4d', '#7b4fc9'][(i + (x | 0) + 20) % 5]), -.68 + (i % 5) * .34, .95 + (i > 4 ? .2 : 0), .45 + (i > 4 ? -.05 : 0), .15);
        }
        for (const [x, z, h] of [[-5.5, 1, 5.2], [5.7, 1, 5.6], [-9.6, 1.4, 4.6], [10, 1.4, 4.8]]) {
          const p = group(g, x, 0, z), b = x < 0 ? 1 : -1; for (let i = 0; i < 9; i++) { const k = i / 8; put(p, G.cyl, dark, b * k * k * .8, k * h, 0, .19 - k * .07, h / 8 + .12, .19 - k * .07).rotation.z = -b * k * .22; }
          for (let i = 0; i < 9; i++) { const a = i / 9 * TAU, f = group(p, b * .8, h + .1, 0); f.rotation.y = a; for (let j = 0; j < 4; j++) { const l = put(f, G.low, i % 2 ? dark : clay('#205a3c'), .4 + j * .48, .16 - j * j * .15, 0, .42, .06, .24 - j * .045); l.rotation.z = -.05 - j * .33; } }
        }
        const tri = new T.Shape(); tri.moveTo(-.22, 0); tri.lineTo(.22, 0); tri.lineTo(0, -.52); const flag = new T.ExtrudeGeometry(tri, { depth: .02, bevelEnabled: false });
        for (const [y, z, k] of [[6.55, 1.1, .5], [5.95, 2.2, .42]]) for (let i = 0; i < 37; i++) { const x = (i - 18) * .6, o = put(g, flag, clay(cols[i % 6], { side: T.DoubleSide }), x, y - Math.abs(Math.sin(x * k)) * .75, z); o.userData.sway = i; o.castShadow = i % 2 === 0; }
        scatter(g, new T.ConeGeometry(.04, 1, 4), clay('#fff'), small ? 400 : 900, d => { let x; do x = rnd(-12, 12); while (Math.abs(x) < 1.5); const h = rnd(.08, .24); d.position.set(x, h / 2, rnd(.6, 9)); d.scale.set(1, h, 1); d.rotation.set(0, 0, rnd(-.3, .3)); return ['#3fb45c', '#2d9449', '#56c46b'][rnd(0, 3) | 0]; });
        const path = put(g, G.plane, clay('#8f8aa8'), 0, .006, 4.6, 2.5, 9, 1); path.rotation.x = -Math.PI / 2; for (let i = 0; i < 6; i++) { const l = put(g, G.plane, clay('#fff'), 0, .012, 1 + i * 1.5, .14, .8, 1); l.rotation.x = -Math.PI / 2; }
      }
    },
    samsara: {
      sky: ['#060304', '#1e070d', '#4a1220'], ground: '#0c0406', fog: '#1e070d', hemi: ['#ffd9d2', '#2a0a10', .9], sun: ['#ffe3da', 1.3], mirror: .72,
      leaf: '#5a1020', inset: '#33080f', frame: '#26131a', knob: '#ffd9c4', glow: '#ffb3a6', ink: '#fbeeea', neon: '#ff8f86',
      dress(g) { for (let i = 0; i < 24; i++) { const a = i / 24 * TAU; put(g, G.ball, lit('#ffb3a6'), Math.cos(a) * 2.5, 2.02 + Math.sin(a) * 2.5, .1, i % 2 ? .02 : .04); } },
      leafArt(g, hx) { const f = lips(g, hx, 2.02, .2, 1.02, [1, 4, 3, 7]); f.userData.spin = .06; },
      make(g) { // lips from the site's own artwork, folded into flowers
        [[-3.9, 2.5, 1.3, 1.2, [0, 4]], [3.95, 2.9, 1.2, 1.25, [2]], [-6.6, 4.5, 1, 1.15, [7]], [6.9, 1.6, 1.6, 1.1, [3]], [-2.6, .8, 3.2, .5, [2, 1]], [2.7, .75, 3.3, .46, [5]], [-6.5, 1.25, 2.2, .85, [6]], [6.5, 5.3, .9, .95, [0]], [-9.6, 2.7, 1.2, 1.35, [2]], [9.9, 3.8, 1.1, 1.3, [5]], [-3.7, 5.9, .8, .65, [3]], [3.4, 6, .8, .6, [1]]].forEach(([x, y, z, s, kinds], k) => {
          const f = lips(g, x, y, z, s, kinds); f.rotation.y = -x * .05; f.userData.spin = k % 2 ? .11 : -.09;
        });
        motes(g, small ? 160 : 320, '#ffd9d2', .07, [18, .1, 13, .3, 9], .06); motes(g, 30, '#ff8f86', .2, [16, 1, 11, .3, 3], .05);
        glow(g, '#c21d3c', -7, 4, .4, 16, .26); glow(g, '#a83a2a', 7, 3, .4, 15, .22); glow(g, '#ff6a5e', 0, 2, .3, 12, .16);
      }
    },
    music: {
      sky: ['#081231', '#0f2f80', '#2f6fe0'], ground: '#0d3a96', fog: '#1b4bb0', hemi: ['#a9c6ff', '#0b2a70', 1.25], sun: ['#cfe0ff', 1.7], mirror: .84,
      leaf: '#fbf3e0', inset: '#efe2c4', frame: '#7a4a2a', knob: '#1b4db8', glow: '#ffe6b8', ink: '#fff6e2',
      dress(g, outline, kind) { const m = clay('#fffaf0'); along(outline, kind, .34, 62).forEach(p => put(g, G.low, m, p.x, p.y, .1, .1, .1, .07)); },
      make(g) {
        const wood = [clay('#8a5230', { roughness: .45 }), clay('#6f3f24', { roughness: .45 }), clay('#a3653b', { roughness: .45 })], bezel = clay('#e6dcc6', { roughness: .4 }), chrome = clay('#d8dde6', { roughness: .25, metalness: .3 });
        const rr = (w, h, r) => { const s = new T.Shape(); s.absarc(w - r, h - r, r, 0, Math.PI / 2); s.absarc(-w + r, h - r, r, Math.PI / 2, Math.PI); s.absarc(-w + r, -h + r, r, Math.PI, Math.PI * 1.5); s.absarc(w - r, -h + r, r, Math.PI * 1.5, TAU); return s; };
        const ext = (s, d, b) => new T.ExtrudeGeometry(s, { depth: d, bevelEnabled: true, bevelSize: b, bevelThickness: b, bevelSegments: 3 });
        const body = ext(rr(1, .7, .14), .9, .05), bez = ext(rr(.68, .56, .16), .06, .03), glass = ext(rr(.57, .45, .15), .02, .05);
        const screen = k => canvas(256, 200, (x, w, h) => { const q = x.createRadialGradient(w * .4, h * .35, 10, w / 2, h / 2, 170); q.addColorStop(0, ['#9fc6ff', '#d3e4ff', '#6fa6ff'][k % 3]); q.addColorStop(1, '#0a2a72'); x.fillStyle = q; x.fillRect(0, 0, w, h); x.fillStyle = 'rgba(255,255,255,.10)'; for (let i = 0; i < h; i += 5) x.fillRect(0, i, w, 1.5); });
        [[-3.75, 0, 1.5, 1.25, .28], [-3.6, 1.86, 1.4, .95, -.06], [3.75, 0, 1.5, 1.1, -.28], [6.1, 0, 1.9, 1.45, -.32], [6, 2.16, 1.7, 1.02, .02], [-2.45, 0, 3.4, .48, .5], [-6.8, 0, 1.9, 1.55, .3], [3.6, 1.64, 1.4, .72, -.1], [2.5, 0, 3.5, .42, -.5]].forEach(([x, y, z, s, r], k) => {
          const v = group(g, x, y + .75 * s, z, s); v.rotation.y = r; put(v, body, wood[k % 3]); put(v, bez, bezel, -.24, 0, .93);
          const st = screen(k); st.wrapS = st.wrapT = T.ClampToEdgeWrapping; st.repeat.set(1 / 1.24, 1 / 1); st.offset.set(.5, .5); const sc = put(v, glass, lit('#fff', { map: st }), -.24, 0, .99); sc.userData.tv = k;
          put(v, G.cyl, chrome, .72, .36, .98, .13, .07, .13).rotation.x = Math.PI / 2; put(v, G.cyl, chrome, .72, .03, .98, .13, .07, .13).rotation.x = Math.PI / 2; for (let i = 0; i < 4; i++) put(v, G.box, wood[1], .72, -.24 - i * .08, .97, .24, .025, .02);
          if (!(k % 2) || k > 5) for (const a of [-1, 1]) { put(v, G.cyl, chrome, a * .26, 1.12, .45, .014, .9, .014).rotation.z = -a * .55; put(v, G.low, chrome, a * .5, 1.5, .45, .035); }
          glow(v, '#6fa6ff', -.24, 0, 1.2, 2.5, .3);
        });
        const moon = put(g, G.ball, lit('#fff6dc'), 6.1, 6.6, .3, .62); moon.renderOrder = 0; glow(g, '#bcd3ff', 6.1, 6.6, .6, 5, .55);
        motes(g, small ? 120 : 240, '#dfeaff', .09, [18, 2.6, 13, .2, .6], .02);
        const dash = scatter(g, G.plane, lit('#bcd6ff', { transparent: true, opacity: .55, depthWrite: false }), small ? 90 : 200, d => { d.position.set(rnd(-13, 13), .02, rnd(.5, 10)); d.rotation.set(-Math.PI / 2, 0, 0); d.scale.set(rnd(.12, .7), .02, 1); }); dash.userData.tide = 1;
        glow(g, '#5f9dff', 0, .4, .3, 16, .35);
      }
    },
    nexus: {
      sky: ['#030507', '#050b0a', '#062015'], ground: '#040907', fog: '#04110b', hemi: ['#b6ffcf', '#03110a', .5], sun: ['#caffdc', .8], mirror: .74,
      leaf: '#0f3a24', inset: '#092416', frame: '#0c2417', knob: '#3dff7c', glow: '#7dffa8', ink: '#4bff86', neon: '#3dff7c',
      dress(g, outline, kind) { for (const [k, o] of [[.42, .5], [.58, .25]]) { const s = outline(kind, k); s.holes.push(outline(kind, k - .018, new T.Path())); put(g, new T.ShapeGeometry(s, 40), lit('#3dff7c', { transparent: true, opacity: o, fog: false }), 0, 0, .06); } },
      make(g) {
        const planet = rim('#5cff93', '#04160c', 2.4), wire = new T.LineBasicMaterial({ color: '#3dff7c', transparent: true, opacity: .22, fog: false }), net = new T.EdgesGeometry(new T.SphereGeometry(1.004, 18, 12), 1);
        [[-3.9, 2.9, 1.5, 1.1, 1], [3.9, 1.8, 1.7, .82, 1], [-2.7, .85, 3.3, .36, 0], [6.7, 4.6, 1.4, 1.25, 1], [-7.2, 1.7, 1.9, 1, 1], [2.75, 5.4, 1.2, .34, 0], [-6.6, 5.7, 1, .5, 0], [2.7, .7, 3.4, .28, 0], [9.8, 1.7, 1.4, .9, 1]].forEach(([x, y, z, s, r], k) => {
          const p = group(g, x, y, z, s); p.rotation.set(.35, 0, .4 - k * .13); p.userData.bob = k + 1; put(p, G.ball, planet); const l = new T.LineSegments(net, wire); p.add(l); l.userData.turn = .12 + k * .02; glow(p, '#2bff70', 0, 0, -.2, 3.6, .3);
          if (r) { for (const [d, o] of [[1.55, .95], [1.72, .4]]) { const t = put(p, new T.TorusGeometry(d, .014, 8, 90), lit('#6dffa0', { transparent: true, opacity: o, fog: false })); t.rotation.x = Math.PI / 2 - .2; } put(p, G.low, lit('#d8ffe2'), 1.55, 0, 0, .07); glow(p, '#7dffa8', 1.55, 0, .1, .7, .9); }
        });
        const grid = new T.GridHelper(60, 50, '#3dff7c', '#3dff7c'); grid.material.transparent = true; grid.material.opacity = .2; grid.material.depthWrite = false; grid.position.set(0, .012, 6); g.add(grid);
        motes(g, small ? 200 : 420, '#c9ffdb', .08, [18, .1, 13, .3, 9], .05); motes(g, 26, '#3dff7c', .22, [15, .6, 10, .3, 5], .12);
      }
    },
    yours: c => {
      const k = i => new T.Color(c.sky[i]), dark = k(0).getHSL({}).l < .3;
      return {
        sky: c.sky, ground: c.ground, fog: c.sky[2], hemi: [k(1).lerp(new T.Color('#fff'), .75), c.ground, 1.9], sun: ['#ffe9cf', 2.3],
        leaf: c.door, inset: '#' + new T.Color(c.door).multiplyScalar(.8).getHexString(), frame: '#' + new T.Color(c.door).lerp(new T.Color('#fff'), .72).getHexString(), knob: '#fff6e6', glow: '#fff3c9', ink: c.ink,
        dress(g, outline, kind) { const m = clay('#fff6e6'); along(outline, kind, .13, 30).forEach(p => put(g, G.low, m, p.x, p.y, .2, .045)); },
        make(g) {
          const a = k(1), b = k(2), gr = new T.Color(c.ground), puff = clay(b.clone().lerp(new T.Color('#fff'), .45), { emissive: b, emissiveIntensity: .3 });
          glow(g, c.sky[2], 0, 2.4, .1, 15, .5);
          hill(g, clay(a.clone().lerp(b, .35)), .06, 2, .7, .35, 1.2); hill(g, clay(a.clone().lerp(gr, .5)), .5, 1.1, .5, .5, 4); hill(g, clay(gr.clone().lerp(b, .12)), 1, .4, .3, .7, 2);
          for (const [x, y, s] of [[-3.1, 5.9, .6], [5.4, 6.2, 1.15], [9.4, 4.6, .9], [2.6, 7.4, .45]]) cluster(g, puff, x, y, .7, s, 7, .5).userData.cloud = x;
          const petal = [clay(c.door), clay('#fff6e6'), clay(b)], stem = clay(gr.clone().multiplyScalar(.7)), heart = clay('#ffc845');
          for (let i = 0; i < 46; i++) { const s = i % 2 ? 1 : -1, x = s * (1.55 + rnd(0, 1) ** 1.4 * 6.5), z = rnd(1.4, 5), h = rnd(.35, 1.25); put(g, G.cyl, stem, x, h / 2, z, .022, h, .022); const f = flower(g, petal[i % 3], heart, x, h, z + .03, rnd(.2, .42), 7); f.rotation.x = -.25; f.userData.sway = i; }
          for (let i = 0; i < 7; i++) put(g, G.ball, clay(gr.clone().lerp(new T.Color('#fff'), .35)), Math.sin(i * 1.4) * .3, .01, .9 + i, .6, .06, .34).castShadow = false;
          motes(g, dark ? 160 : 60, '#fff3c9', dark ? .1 : .2, [10, .4, dark ? 12 : 6, .6, 7], .25);
        }
      };
    }
  };
};
