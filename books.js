// The portfolio books. Each project is a grand volume on a gilded stand. Picked, it glides out, turns, opens in a burst of light
// and flips its pages until the website is on the spread. library.js places them and calls update() every frame.
window.BOOKS = (T, kit) => {
  const { canvas, std, gold, ivory, box, plane, glowTex, add, PICTURES, rnd, clamp, mix, smooth, calm } = kit;
  const PW0 = 2, PH0 = 2.5; // a page, and the paper left showing around the website: MX, MY
  const MX = .15, MY = .17, SW = PW0 - MX, SH = PH0 - MY * 2, PW = PW0, PH = PH0, TH = .72, SEG = 14, FLIPS = 11, GAP = .98, TOP = 1.3, Z = -4.2; // page width and height, thickness, stand top and depth
  const part = (p, a, b) => smooth(clamp((p - a) / (b - a)));
  const group = new T.Group();

  // ── the stand ──
  const L = GAP * PROJECTS.length + .5, stand = new T.Group(), slab = (w, h, d, m, y, z = 0) => { const o = new T.Mesh(box, m); o.scale.set(w, h, d); o.position.set(0, y, Z + z); stand.add(o); return o; };
  slab(L, .9, 1.7, ivory, .62, -.4); slab(L + .3, .16, 2, ivory, .08, -.4); slab(L + .3, .12, 2, ivory, 1.2, -.4); slab(L + .34, .035, 2.04, gold, 1.275, -.4); slab(L + .34, .035, 2.04, gold, 1.12, -.4); slab(L + .34, .04, 2.04, gold, .18, -.4);
  for (let i = 0; i <= PROJECTS.length; i++) { const o = new T.Mesh(box, gold); o.scale.set(.05, .86, .06); o.position.set((i - PROJECTS.length / 2) * GAP, .63, Z + .46); stand.add(o); }
  for (const s of [-1, 1]) { const o = new T.Mesh(new T.LatheGeometry([[.3, 0], [.3, .08], [.12, .16], [.08, .5], [.16, .62], [.08, .74], [.1, 1], [.26, 1.12], [.3, 1.2], [0, 1.2]].map(p => new T.Vector2(...p)), 28), gold); o.position.set(s * (L / 2 + .55), 0, Z - .2); const f = new T.Mesh(new T.SphereGeometry(.17, 20, 14), new T.MeshBasicMaterial({ color: '#ffe3a6', toneMapped: false })); f.position.set(o.position.x, 1.4, Z - .2); const h = new T.Sprite(new T.SpriteMaterial({ map: glowTex, color: '#ffae55', transparent: true, opacity: .8, depthWrite: false, blending: T.AdditiveBlending })); h.position.copy(f.position); h.scale.setScalar(3); stand.add(o, f); group.add(h); }
  group.add(stand);
  for (const x of [-1.6, 1.6]) { const o = new T.PointLight('#ffd9a0', 11, 7, 1.5); o.position.set(x, 3.4, Z + 2.6); group.add(o); }

  // ── paper ──
  const paperTex = canvas(256, 314, (x, w, h) => { x.fillStyle = '#fff3da'; x.fillRect(0, 0, w, h); x.strokeStyle = '#d9a550'; x.lineWidth = 3; x.strokeRect(16, 16, w - 32, h - 32); x.fillStyle = 'rgba(80,35,60,.4)'; for (let y = 104; y < h - 34; y += 13) x.fillRect(32, y, w - 64 - (y * 7 % 40), 4); x.fillStyle = '#a8324c'; x.beginPath(); x.arc(w / 2, 62, 24, 0, 7); x.fill(); x.fillStyle = '#f0b850'; x.beginPath(); x.arc(w / 2, 62, 14, 0, 7); x.fill(); });
  const marginTex = canvas(512, 640, (x, w, h) => { x.fillStyle = '#fbe9c6'; x.fillRect(0, 0, w, h); const g = x.createLinearGradient(0, 0, 150, 0); g.addColorStop(0, 'rgba(90,40,50,.5)'); g.addColorStop(1, 'rgba(90,40,50,0)'); x.fillStyle = g; x.fillRect(0, 0, w, h); x.fillStyle = '#d99a32'; x.fillRect(0, 32, w - 27, h - 64); }); // paper, with a gold line around the picture
  const edgeTex = canvas(64, 64, (x, w, h) => { x.fillStyle = '#f7dfae'; x.fillRect(0, 0, w, h); x.fillStyle = 'rgba(150,95,30,.45)'; for (let i = 0; i < w; i += 4) x.fillRect(i, 0, 1.6, h); });
  const paper = side => new T.MeshStandardMaterial({ map: paperTex, side, roughness: .9, emissive: '#ffd9a0', emissiveMap: paperTex, emissiveIntensity: .3 }), edge = std('#fff', { map: edgeTex, emissive: '#c98c3a', emissiveIntensity: .25 }), sheetF = paper(T.FrontSide), sheetB = paper(T.BackSide); sheetB.map = sheetB.emissiveMap = paperTex;
  const curl = (geo, turn, bend) => { // a page as a chain of short straight pieces, so it bows while it turns
    const p = geo.attributes.position; let x = 0, z = 0; for (let i = 0; i <= SEG; i++) { p.setX(i, x); p.setX(i + SEG + 1, x); p.setZ(i, z); p.setZ(i + SEG + 1, z); const a = turn + bend * (.5 - i / SEG); x += Math.cos(a) * PW * .97 / SEG; z += Math.sin(a) * PW * .97 / SEG; } p.needsUpdate = true; geo.computeVertexNormals();
  };
  const fit = (x, text, font, max, size) => { do { x.font = font.replace('1em', size + 'px'); size -= 4; } while (x.measureText(text).width > max && size > 20); };
  const loader = new T.TextureLoader();

  const books = PROJECTS.map((p, i) => {
    const o = new T.Group(), [bg, fg, ac] = p.panel, home = (i - (PROJECTS.length - 1) / 2) * GAP; group.add(o);
    const leather = (x, w, h) => { x.fillStyle = bg; x.fillRect(0, 0, w, h); for (let k = 0; k < 2600; k++) { x.fillStyle = rnd() < .5 ? 'rgba(0,0,0,.07)' : 'rgba(255,255,255,.05)'; x.fillRect(rnd() * w, rnd() * h, 3, 3); } };
    const emblem = (x, cx, cy, r) => { x.save(); x.beginPath(); x.arc(cx, cy, r, 0, 7); x.clip(); x.fillStyle = p.glass[1]; x.fillRect(cx - r, cy - r, r * 2, r * 2); x.translate(cx, cy); x.scale(r / 262, r / 262); PICTURES[p.glass[0]](x, p.glass.slice(1)); x.restore(); x.beginPath(); x.arc(cx, cy, r, 0, 7); x.lineWidth = r * .09; x.strokeStyle = '#f0b850'; x.stroke(); };
    const paint = () => ({
      spine: canvas(288, 980, (x, w, h) => { leather(x, w, h); const g = x.createLinearGradient(0, 0, w, 0); g.addColorStop(0, 'rgba(0,0,0,.45)'); g.addColorStop(.3, 'rgba(255,255,255,.14)'); g.addColorStop(.7, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,.45)'); x.fillStyle = '#f0b850'; for (const y of [26, 44, 262, 280, h - 60, h - 42]) x.fillRect(0, y, w, 9); emblem(x, w / 2, 158, 82);
        x.save(); x.translate(w / 2, (290 + h - 66) / 2); x.rotate(Math.PI / 2); x.fillStyle = fg; x.textAlign = 'center'; x.textBaseline = 'middle'; fit(x, p.name, p.font, h - 400, 132); x.fillText(p.name, 0, 4); if (p.id === 'music') { x.lineWidth = 2.5; x.strokeStyle = fg; x.strokeText(p.name, 0, 4); } x.restore(); x.fillStyle = g; x.fillRect(0, 0, w, h); }),
      cover: canvas(800, 980, (x, w, h) => { leather(x, w, h); x.strokeStyle = '#f0b850'; for (const [m, l] of [[34, 12], [58, 4]]) { x.lineWidth = l; x.strokeRect(m, m, w - m * 2, h - m * 2); } for (const [a, b] of [[58, 58], [w - 58, 58], [58, h - 58], [w - 58, h - 58]]) { x.beginPath(); x.arc(a, b, 46, 0, 7); x.fillStyle = '#f0b850'; x.fill(); x.beginPath(); x.arc(a, b, 28, 0, 7); x.fillStyle = ac; x.fill(); } emblem(x, w / 2, 420, 236); x.fillStyle = fg; x.textAlign = 'center'; x.textBaseline = 'middle'; fit(x, p.name, p.font, w - 190, 120); x.fillText(p.name, w / 2, 790); })
    });
    const art = paint(), sM = std('#fff', { map: art.spine, roughness: .5 }), cM = std('#fff', { map: art.cover, roughness: .5 }), plain = std(bg, { roughness: .6 });
    document.fonts?.load(p.font.replace('1em', '90px'), p.name).then(() => { const a = paint(); sM.map = a.spine; cM.map = a.cover; }).catch(() => {});
    const mesh = (g, m, to = o) => { const k = new T.Mesh(g, m); k.castShadow = k.receiveShadow = !m.isMeshBasicMaterial; to.add(k); return k; };
    const H2 = PH + .2, W2 = PW + .1;
    // resting state in its own frame: spine along x = 0, front cover toward +z
    const backC = mesh(box, plain); backC.scale.set(W2, H2, .05); backC.position.set(W2 / 2, 0, 0);
    const spine = mesh(box, [plain, sM, plain, plain, plain, plain]); spine.position.x = -.02;
    const front = new T.Group(); o.add(front); const fc = mesh(box, [plain, plain, plain, plain, cM, plain], front); fc.scale.set(W2, H2, .05); fc.position.x = W2 / 2;
    const right = mesh(box, edge), left = mesh(box, edge, front);
    const shot = new T.MeshBasicMaterial({ color: '#fff3da', toneMapped: false }), shotL = shot.clone(); // the website's picture, half on each page
    loader.load(`img/${p.id}-d.webp?v=3`, t => { t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; for (const [m, u] of [[shotL, 0], [shot, .5]]) { const k = t.clone(); k.repeat.set(.5, Math.min(1, 1.6 / (SW * 2 / SH))); k.offset.set(u, 1 - k.repeat.y); k.needsUpdate = true; m.map = k; m.color.set('#fff'); m.needsUpdate = true; } });
    const margin = new T.MeshBasicMaterial({ map: marginTex, toneMapped: false }), rPage = mesh(plane, margin), lPage = mesh(plane, margin); rPage.scale.set(PW, PH, 1); lPage.scale.set(-PW, PH, 1);
    const rTop = mesh(plane, shot); rTop.scale.set(SW, SH, 1);
    const lTop = mesh(plane, shotL); lTop.scale.set(SW, SH, 1);
    const flips = []; for (let k = 0; k < FLIPS; k++) { const g = new T.PlaneGeometry(PW, PH * .985, SEG, 1), f = new T.Group(); f.add(new T.Mesh(g, sheetF), new T.Mesh(g, sheetB)); f.userData.g = g; o.add(f); flips.push(f); }
    const light = new T.PointLight(ac, 0, 7, 1.5); light.position.set(0, 0, 1.2); o.add(light);
    const halo = new T.Sprite(new T.SpriteMaterial({ map: glowTex, color: ac, transparent: true, opacity: 0, depthWrite: false, blending: T.AdditiveBlending })); halo.scale.set(9, 7, 1); halo.position.z = -.3; o.add(halo);
    const flash = new T.Sprite(new T.SpriteMaterial({ map: glowTex, color: '#fff0c8', transparent: true, opacity: 0, depthWrite: false, depthTest: false, blending: T.AdditiveBlending })); flash.scale.set(6, 6, 1); flash.position.z = .6; o.add(flash);
    return { p, o, home, front, spine, right, left, rTop, lTop, rPage, lPage, flips, light, halo, flash, t: 0, want: 0, lift: 0 };
  });

  // ── gold dust that spirals out of the open book ──
  const N = 420, seeds = new Float32Array(N * 4), pos = new Float32Array(N * 3); for (let i = 0; i < N * 4; i++) seeds[i] = rnd(); const dg = new T.BufferGeometry(); dg.setAttribute('position', new T.BufferAttribute(pos, 3)); dg.setAttribute('s', new T.BufferAttribute(seeds, 4));
  const dustM = new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, uniforms: { t: { value: 0 }, amt: { value: 0 }, c: { value: new T.Color() }, px: { value: 1 } }, vertexShader: 'attribute vec4 s;uniform float t,amt,px;varying float a;varying float k;void main(){float l=fract(s.x+t*(.09+s.y*.1)),r=.5+l*(2.+s.z*2.2),g=s.w*6.283+t*.35+l*4.;vec3 p=vec3(cos(g)*r*1.15,sin(g)*r*.62+l*l*1.5-.2,.3+sin(g*2.+s.z*6.)*.7+l);a=amt*sin(l*3.1416)*(.5+.5*sin(t*4.+s.y*40.));k=s.z;vec4 m=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*m;gl_PointSize=px*(5.+s.y*17.)/-m.z;}', fragmentShader: 'uniform vec3 c;varying float a,k;void main(){float d=length(gl_PointCoord-.5)*2.;gl_FragColor=vec4(mix(vec3(1.,.86,.5),c,k*.7),a*pow(max(0.,1.-d),2.2));}' });
  const dust = new T.Points(dg, dustM); dust.frustumCulled = false; group.add(dust);

  // t runs 0 (on the stand) to 1 (open): out, around, cover, pages
  function pose(b, spot, i) {
    const t = b.t, out = part(t, 0, .4), turn = part(t, .1, .44), cover = part(t, .36, .6), done = part(t, .84, .97), o = b.o;
    o.position.set(mix(b.home, spot.x - PW / 2 * (1 - cover), out), mix(TOP + PH / 2 + .07, spot.y, out) + Math.sin(out * Math.PI) * .5, mix(Z + .3 + b.lift * .34, spot.z, out)); o.rotation.set(0, (1 - turn) * Math.PI / 2, 0); o.position.x -= TH / 2 * (1 - turn);
    let turned = 0; b.flips.forEach((f, k) => {
      const a = .47 + k * .037, q = smooth(clamp((t - a) / .15)); turned += q; f.visible = q > 0 && q < 1; if (f.visible) { curl(f.userData.g, q * Math.PI, Math.sin(q * Math.PI) * -1.5); f.position.z = TH / 2 + .06 + (q < .5 ? FLIPS - k : k) * .003; }
    });
    const share = turned / FLIPS * .5, tr = TH * .86 * (1 - share), tl = TH * .86 * share + .012, a = cover * Math.PI, zc = mix(TH, .02, cover);
    b.right.scale.set(PW, PH, tr); b.right.position.set(PW / 2, 0, .03 + tr / 2); b.rPage.position.set(PW / 2, 0, .035 + tr); b.rTop.position.set(SW / 2, 0, .042 + tr); b.rTop.visible = b.rPage.visible = cover > .02;
    b.front.position.z = zc; b.front.rotation.y = -a; b.left.scale.set(PW, PH, tl); b.left.position.set(PW / 2, 0, -.03 - tl / 2); b.left.visible = cover > .5;
    b.lPage.position.set(-PW / 2, 0, zc + .045 + tl); b.lTop.position.set(-SW / 2, 0, zc + .052 + tl); b.lTop.visible = b.lPage.visible = done > 0 && cover === 1;
    b.spine.scale.set(.05, PH + .14, Math.max(.05, zc + .05)); b.spine.position.z = zc / 2;
    b.halo.material.opacity = part(t, .3, .7) * .28; b.light.intensity = part(t, .34, .6) * 9 + b.lift * 2; const f = (t - .36) / .34; b.flash.material.opacity = b.want && f > 0 && f < 1 ? Math.sin(f * Math.PI) * .85 : 0;
    b.face = Math.max(.042 + tr, zc + .052 + tl);
  }
  return {
    group, stand, books, PW, PH, SW, SH, TOP, Z, GAP, L,
    show(i, cut) { books.forEach((b, k) => { b.want = k === i ? 1 : 0; if (cut) b.t = b.want && calm ? 1 : 0; }); },
    update(dt, t, hov, spot, px) {
      let on = -1; books.forEach((b, i) => { b.t = calm ? b.want : clamp(b.t + dt * (b.want ? 1 / 3.4 : -1 / 1.5)); b.lift += ((hov === i && !b.want ? 1 : 0) - b.lift) * (1 - Math.exp(-dt * 7)); pose(b, spot, i); if (b.want) on = i; });
      const k = on >= 0 ? on : hov, b = books[k]; dustM.uniforms.t.value = t; dustM.uniforms.px.value = px; dustM.uniforms.amt.value += ((on >= 0 ? part(b.t, .3, .6) : hov >= 0 ? .55 : 0) - dustM.uniforms.amt.value) * (1 - Math.exp(-dt * 3)); if (b) { dust.position.copy(b.o.position); if (on < 0) dust.scale.set(.32, .8, .5); else dust.scale.setScalar(1); dustM.uniforms.c.value.set(b.p.panel[2]); }
      return on;
    }
  };
};
