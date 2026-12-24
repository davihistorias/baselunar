// Morro da Esperança: a big favela with a football court, built to run on a phone.
// Everything still is merged into one mesh per material, the shadows are drawn once, and the hill behind is plain boxes.
function FAVELA_CENA() {
  titulo = 'Morro da Esperança · Altamar';
  bounds = { x0: -31, x1: 31, z0: -39, z1: 31 }; inicio = [0, 28];
  ren.setPixelRatio(Math.min(devicePixelRatio, 1.35)); ren.toneMappingExposure = 1.02;
  const V = (x, y, z) => new T.Vector3(x, y, z), sorteia = a => a[Math.floor(rnd() * a.length)];

  // ---- evening sky, warm low sun, haze ----
  scene.background = new T.Color(0xf3b98a); scene.fog = new T.Fog(0xe9b493, 55, 190);
  const ceu = new T.Mesh(new T.SphereGeometry(400, 24, 16), new T.ShaderMaterial({ side: T.BackSide, fog: false, depthWrite: false,
    vertexShader: 'varying vec3 p; void main(){ p = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: 'varying vec3 p; void main(){ float h = max(p.y, 0.0); vec3 c = mix(vec3(1.0,0.72,0.48), vec3(0.93,0.50,0.52), smoothstep(0.02,0.16,h)); c = mix(c, vec3(0.20,0.32,0.62), smoothstep(0.14,0.55,h)); float s = max(dot(p, normalize(vec3(-0.75,0.22,-0.45))), 0.0); c += vec3(1.0,0.75,0.4) * (pow(s, 600.0) * 1.4 + pow(s, 12.0) * 0.35); gl_FragColor = vec4(c, 1.0); }' }));
  scene.add(ceu);
  scene.add(new T.HemisphereLight(0xbcd0ff, 0x8a5a3c, 1.15));
  const sol = new T.DirectionalLight(0xffc58a, 2.7); sol.position.set(-34, 30, 16); sol.castShadow = true; sol.shadow.mapSize.set(2048, 2048);
  Object.assign(sol.shadow.camera, { left: -48, right: 48, top: 48, bottom: -48, near: 1, far: 120 }); sol.shadow.bias = -0.0006; sol.shadow.normalBias = 0.05; scene.add(sol);

  // ---- textures, painted once ----
  const sujo = (g, w, h, n, a) => { grain(g, w, h, n, a); for (let i = 0; i < 26; i++) { const x = rnd() * w, y = rnd() * h * 0.6, gr = g.createLinearGradient(0, y, 0, y + 60 + rnd() * 120); gr.addColorStop(0, `rgba(40,28,18,${0.05 + rnd() * 0.12})`); gr.addColorStop(1, 'rgba(40,28,18,0)'); g.fillStyle = gr; g.fillRect(x, y, 3 + rnd() * 14, 190); } };
  const tijolos = (g, x0, y0, w, h) => { g.save(); g.beginPath(); g.rect(x0, y0, w, h); g.clip(); g.fillStyle = '#b9a692'; g.fillRect(x0, y0, w, h); for (let r = 0, y = y0; y < y0 + h; y += 22, r++) for (let x = x0 - (r % 2) * 26; x < x0 + w; x += 52) { g.fillStyle = `hsl(${13 + rnd() * 9},${48 + rnd() * 14}%,${36 + rnd() * 14}%)`; g.fillRect(x + 2, y + 2, 48, 18); g.fillStyle = 'rgba(60,25,10,.35)'; g.fillRect(x + 8, y + 7, 36, 3); } g.restore(); };
  const tijolo = tex(512, 512, (g, w, h) => { tijolos(g, 0, 0, w, h); sujo(g, w, h, 9000, 0.14); });
  const reboco = cor => tex(512, 512, (g, w, h) => { g.fillStyle = cor; g.fillRect(0, 0, w, h); sujo(g, w, h, 14000, 0.1);
    for (let k = 0; k < 2; k++) { const x = 40 + rnd() * 380, y = 240 + rnd() * 220, r = 26 + rnd() * 40; g.save(); g.beginPath(); for (let i = 0; i <= 14; i++) { const a = i / 14 * 6.283, q = r * (0.55 + rnd() * 0.65); g.lineTo(x + Math.cos(a) * q * 1.4, y + Math.sin(a) * q); } g.closePath(); g.clip(); tijolos(g, x - r * 2, y - r * 2, r * 4, r * 4); g.restore(); }
    const gr = g.createLinearGradient(0, h - 90, 0, h); gr.addColorStop(0, 'rgba(60,45,30,0)'); gr.addColorStop(1, 'rgba(60,45,30,.35)'); g.fillStyle = gr; g.fillRect(0, h - 90, w, 90); });
  const concreto = tex(512, 512, (g, w, h) => { g.fillStyle = '#a39d93'; g.fillRect(0, 0, w, h); grain(g, w, h, 26000, 0.16); g.strokeStyle = 'rgba(50,45,40,.45)'; g.lineWidth = 2; for (let i = 0; i < 9; i++) { let x = rnd() * w, y = rnd() * h; g.beginPath(); g.moveTo(x, y); for (let j = 0; j < 7; j++) { x += rnd() * 50 - 25; y += rnd() * 50 - 25; g.lineTo(x, y); } g.stroke(); } });
  const asfalto = tex(512, 512, (g, w, h) => { g.fillStyle = '#5e5a55'; g.fillRect(0, 0, w, h); grain(g, w, h, 34000, 0.22); for (let i = 0; i < 14; i++) { g.fillStyle = `rgba(30,28,25,${0.1 + rnd() * 0.2})`; g.beginPath(); g.ellipse(rnd() * w, rnd() * h, 8 + rnd() * 34, 5 + rnd() * 20, rnd() * 3, 0, 7); g.fill(); } });
  const zinco = tex(256, 256, (g, w, h) => { for (let x = 0; x < w; x += 16) { const gr = g.createLinearGradient(x, 0, x + 16, 0); gr.addColorStop(0, '#6f767c'); gr.addColorStop(0.5, '#c3c9cd'); gr.addColorStop(1, '#6f767c'); g.fillStyle = gr; g.fillRect(x, 0, 16, h); } for (let i = 0; i < 30; i++) { g.fillStyle = `rgba(140,70,25,${rnd() * 0.5})`; g.fillRect(rnd() * w, rnd() * h, 6 + rnd() * 20, 8 + rnd() * 40); } });
  const janelaT = (vid, aro) => tex(128, 128, g => { g.fillStyle = aro; g.fillRect(0, 0, 128, 128); const gr = g.createLinearGradient(0, 0, 128, 128); gr.addColorStop(0, vid[0]); gr.addColorStop(0.55, vid[1]); gr.addColorStop(1, vid[0]); g.fillStyle = gr; g.fillRect(9, 9, 110, 110); g.fillStyle = aro; g.fillRect(60, 9, 8, 110); g.fillStyle = '#2b2b2e'; for (let x = 22; x < 120; x += 19) g.fillRect(x, 6, 4, 116); g.fillRect(6, 62, 116, 4); });
  const portaT = cor => tex(128, 256, g => { g.fillStyle = cor; g.fillRect(0, 0, 128, 256); g.strokeStyle = 'rgba(0,0,0,.4)'; g.lineWidth = 6; g.strokeRect(4, 4, 120, 248); g.strokeRect(20, 22, 88, 92); g.strokeRect(20, 136, 88, 96); g.fillStyle = '#d9b45a'; g.beginPath(); g.arc(102, 130, 6, 0, 7); g.fill(); grain(g, 128, 256, 1500, 0.2); });

  const L = (map, o = {}) => new T.MeshLambertMaterial(Object.assign({ map }, o)), C = c => new T.MeshLambertMaterial({ color: c });
  const PAREDES = ['#e8785a', '#3f9fd8', '#f4c64f', '#6fb58c', '#e0699a', '#8f7ad6', '#f0e3c8', '#38b0b0'].map(c => L(reboco(c)));
  const MT = { tijolo: L(tijolo), concreto: L(concreto), asfalto: L(asfalto), zinco: L(zinco), dia: L(janelaT(['#21384c', '#8fb4cc'], '#e9e4da')), luz: new T.MeshBasicMaterial({ map: janelaT(['#c98a35', '#ffe09a'], '#6b4a30') }),
    p1: L(portaT('#6d4126')), p2: L(portaT('#2f6b4d')), p3: L(portaT('#2b4f7d')), ferro: C(0x34363b), caixa: C(0x2b7fd0), tampa: C(0x1f5f9e), branco: C(0xece7dc), preto: C(0x1b1c20) };

  // ---- merging: every still piece goes into the bucket of its material ----
  const baldes = new Map(), baseBox = new T.BoxGeometry(1, 1, 1).toNonIndexed(), baseCil = new T.CylinderGeometry(0.5, 0.5, 1, 12).toNonIndexed(), basePlano = new T.PlaneGeometry(1, 1).toNonIndexed();
  const mtx = new T.Matrix4(), q = new T.Quaternion(), e = new T.Euler(), v = V(0, 0, 0), n = V(0, 0, 0), nm = new T.Matrix3();
  function poe(geo, m, x, y, z, sx, sy, sz, ry = 0, sombraF = true, rx = 0, plano = false) {
    q.setFromEuler(e.set(rx, ry, 0, 'YXZ')); mtx.compose(V(x, y, z), q, V(sx, sy, sz)); nm.getNormalMatrix(mtx);
    const k = m.uuid + (sombraF ? 's' : ''); let b = baldes.get(k); if (!b) baldes.set(k, b = { m, s: sombraF, p: [], n: [], u: [] });
    const p = geo.attributes.position, no = geo.attributes.normal, uv = geo.attributes.uv;
    for (let i = 0; i < p.count; i++) {
      v.fromBufferAttribute(p, i).applyMatrix4(mtx); n.fromBufferAttribute(no, i).applyMatrix3(nm).normalize();
      b.p.push(v.x, v.y, v.z); b.n.push(n.x, n.y, n.z);
      if (plano) b.u.push(uv.getX(i), uv.getY(i));
      else if (Math.abs(n.y) > 0.6) b.u.push(v.x / 3, v.z / 3); else if (Math.abs(n.x) > Math.abs(n.z)) b.u.push(v.z / 3, v.y / 3); else b.u.push(v.x / 3, v.y / 3);
    }
  }
  const cx = (w, h, d, m, x, y, z, ry, s) => poe(baseBox, m, x, y, z, w, h, d, ry, s);
  const cil = (r, h, m, x, y, z, s) => poe(baseCil, m, x, y, z, r * 2, h, r * 2, 0, s);
  const placaP = (w, h, m, x, y, z, ry, rx = 0) => poe(basePlano, m, x, y, z, w, h, 1, ry, false, rx, true);
  const fios = [], fio = (a, b, barriga = 0.35) => { let ant = a; for (let i = 1; i <= 8; i++) { const t = i / 8, p = a.clone().lerp(b, t); p.y -= Math.sin(t * Math.PI) * barriga; fios.push(ant.x, ant.y, ant.z, p.x, p.y, p.z); ant = p; } };

  // ---- a house: floors of different sizes, windows, door, balcony, roof things. face: the side that looks at the street ----
  function casa(x, z, w, d, andares, face, detalhe = true) {
    const fx = Math.sin(face), fz = Math.cos(face), lx = Math.cos(face), lz = -Math.sin(face);   // front and right of the house
    let y = 0, W = w, D = d; const alt = 2.7, cor = sorteia(PAREDES);
    for (let a = 0; a < andares; a++) {
      const m = rnd() < 0.22 ? MT.tijolo : (rnd() < 0.7 ? cor : sorteia(PAREDES)), ox = a ? (rnd() - 0.5) * 0.5 : 0, oz = a ? (rnd() - 0.5) * 0.5 : 0;
      cx(W, alt, D, m, x + ox, y + alt / 2, z + oz, face, detalhe); cx(W + 0.3, 0.16, D + 0.3, MT.concreto, x + ox, y + alt + 0.08, z + oz, face, detalhe);
      if (detalhe) {
        const frente = (lado, alto, fora = 0.03) => [x + ox + fx * (D / 2 + fora) + lx * lado, y + alto, z + oz + fz * (D / 2 + fora) + lz * lado];
        const esq = -W * 0.24, dir = W * 0.24;
        if (a === 0) { placaP(1.05, 2.15, sorteia([MT.p1, MT.p2, MT.p3]), ...frente(esq, 1.08), face); cx(1.35, 0.1, 0.35, MT.concreto, ...frente(esq, 2.3, 0.14), face, false); cx(1.3, 0.12, 0.5, MT.concreto, ...frente(esq, 0.06, 0.2), face, false); }
        for (const lado of a === 0 ? [dir] : [esq, dir]) { placaP(1.15, 1.05, rnd() < 0.3 ? MT.luz : MT.dia, ...frente(lado, 1.55), face); cx(1.3, 0.09, 0.22, MT.branco, ...frente(lado, 0.99, 0.08), face, false); if (rnd() < 0.18) cx(0.75, 0.45, 0.35, MT.branco, ...frente(lado, 0.62, 0.18), face, false); }
        if (a && rnd() < 0.4) { cx(W * 0.9, 0.12, 0.95, MT.concreto, ...frente(0, 0.02, 0.45), face, false); for (let i = -4; i <= 4; i++) cx(0.05, 0.9, 0.05, MT.ferro, ...frente(i * W * 0.11, 0.5, 0.9), face, false); cx(W * 0.9, 0.07, 0.07, MT.ferro, ...frente(0, 0.98, 0.9), face, false); }
        // the two sides get a window too
        for (const s of [-1, 1]) if (rnd() < 0.55) placaP(1, 0.95, MT.dia, x + ox + lx * s * (W / 2 + 0.03), y + 1.55, z + oz + lz * s * (W / 2 + 0.03), face + s * Math.PI / 2);
        if (rnd() < 0.3) cil(0.05, alt, MT.ferro, ...frente(W * 0.46, alt / 2, 0.08), false);
      }
      y += alt + 0.16; W *= 0.93; D *= 0.93;
    }
    if (rnd() < 0.6) { const tx = x + lx * W * 0.18, tz = z + lz * W * 0.18; cil(0.55, 0.85, MT.caixa, tx, y + 0.45, tz, detalhe); cil(0.6, 0.1, MT.tampa, tx, y + 0.92, tz, false); }
    else if (rnd() < 0.5) poe(baseBox, MT.zinco, x, y + 1.35, z, W * 0.95, 0.07, D * 0.95, face, detalhe, 0.09), [-1, 1].forEach(s => cil(0.05, 1.3, MT.ferro, x + lx * s * W * 0.42, y + 0.65, z + lz * s * W * 0.42, false));
    if (detalhe && rnd() < 0.5) { const ax = x - lx * W * 0.3, az = z - lz * W * 0.3; cil(0.025, 1.6, MT.ferro, ax, y + 0.8, az, false); for (let i = 0; i < 3; i++) cx(0.8 - i * 0.2, 0.03, 0.03, MT.ferro, ax, y + 1.2 + i * 0.18, az, face, false); }
    return y;
  }
  const lote = (x, z, w, d, andares, face) => { casa(x, z, w, d, andares, face); const g = Math.abs(Math.sin(face)) > 0.5; trava(x, z, g ? d : w, g ? w : d); };

  // ---- the ground, the main street and the cross street ----
  chao(400, 400, tex(512, 512, (g, w, h) => { g.fillStyle = '#8b6f55'; g.fillRect(0, 0, w, h); grain(g, w, h, 30000, 0.22); }, 90, 90), 1, 0, 0, -0.03);
  cx(64, 0.04, 72, MT.concreto, 0, -0.012, -4, 0, false);
  cx(7, 0.04, 74, MT.asfalto, 0, 0.012, -4, 0, false); cx(62, 0.042, 5.4, MT.asfalto, 0, 0.014, -4, 0, false);
  for (const s of [-1, 1]) cx(0.25, 0.14, 74, MT.branco, s * 3.6, 0.05, -4, 0, false);

  // ---- houses along the streets ----
  for (let z = 28; z > 2; z -= 5.3) lote(-6.6, z, 4.6, 4.4, 1 + Math.floor(rnd() * 3), Math.PI / 2);           // left of the entrance
  for (let z = 28; z > 2; z -= 6.4) lote(-18, z, 5, 4.6, 1 + Math.floor(rnd() * 3), -Math.PI / 2);
  for (let z = 27; z > 3; z -= 6) lote(-27, z, 4.8, 4.8, 2 + Math.floor(rnd() * 2), Math.PI / 2);
  for (let z = -10.5; z > -31; z -= 5.3) { lote(-6.6, z, 4.6, 4.4, 1 + Math.floor(rnd() * 3), Math.PI / 2); lote(6.6, z, 4.6, 4.4, 1 + Math.floor(rnd() * 3), -Math.PI / 2); }
  for (const s of [-1, 1]) for (let x = 14; x < 30; x += 5.6) { lote(s * x, -10.2, 4.8, 4.6, 1 + Math.floor(rnd() * 3), 0); lote(s * (x + 1), -21, 4.8, 5, 2 + Math.floor(rnd() * 2), 0); lote(s * x, -31, 5, 5, 2 + Math.floor(rnd() * 3), 0); }
  for (const x of [8, 14, 20, 26]) lote(x, 28.3, 5, 4.6, 1 + Math.floor(rnd() * 3), Math.PI);

  // ---- the court ----
  const QX = 18, QZ = 13, QW = 22, QD = 15;
  const piso = tex(1024, 700, (g, w, h) => { g.fillStyle = '#2c6f8f'; g.fillRect(0, 0, w, h); g.fillStyle = '#c0633c'; g.fillRect(70, 60, w - 140, h - 120); grain(g, w, h, 30000, 0.14); g.strokeStyle = '#f4f1e8'; g.lineWidth = 8; g.strokeRect(70, 60, w - 140, h - 120); g.beginPath(); g.moveTo(w / 2, 60); g.lineTo(w / 2, h - 60); g.stroke(); g.beginPath(); g.arc(w / 2, h / 2, 92, 0, 7); g.stroke(); for (const [x, a0, a1] of [[70, -1.57, 1.57], [w - 70, 1.57, 4.71]]) { g.beginPath(); g.arc(x, h / 2, 170, a0, a1); g.stroke(); } g.fillStyle = 'rgba(244,241,232,.85)'; g.font = '900 46px system-ui,sans-serif'; g.textAlign = 'center'; g.save(); g.translate(w / 2 - 190, h / 2); g.rotate(-1.57); g.fillText('ALTAMAR', 0, 0); g.restore(); });
  const qp = chao(QW + 2, QD + 2, piso, 0.9, QX, QZ, 0.045); qp.receiveShadow = true;
  const rede = tex(64, 64, (g, w, h) => { g.clearRect(0, 0, w, h); g.strokeStyle = '#d7dbe0'; g.lineWidth = 3; g.beginPath(); g.moveTo(0, 0); g.lineTo(64, 64); g.moveTo(64, 0); g.lineTo(0, 64); g.stroke(); });
  const tela = (w, h, x, y, z, ry, rx, ryt) => { const t = rede.clone(); t.repeat.set(rx, ryt); t.needsUpdate = true; const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ map: t, transparent: true, alphaTest: 0.3, side: T.DoubleSide, color: 0xb9c0c8 })); m.position.set(x, y, z); m.rotation.y = ry; scene.add(m); };
  const x0 = QX - QW / 2 - 1, x1 = QX + QW / 2 + 1, z0 = QZ - QD / 2 - 1, z1 = QZ + QD / 2 + 1;
  tela(x1 - x0, 3.6, QX, 1.8, z0, 0, 60, 9); tela(x1 - x0, 3.6, QX, 1.8, z1, 0, 60, 9); tela(z1 - z0, 3.6, x1, 1.8, QZ, Math.PI / 2, 44, 9);
  tela(6, 3.6, x0, 1.8, z0 + 3, Math.PI / 2, 15, 9); tela(6, 3.6, x0, 1.8, z1 - 3, Math.PI / 2, 15, 9);   // the gate faces the street
  for (let x = x0; x <= x1 + 0.1; x += (x1 - x0) / 6) for (const z of [z0, z1]) cil(0.07, 3.7, MT.ferro, x, 1.85, z);
  for (const z of [z0, z0 + 6, z1 - 6, z1]) cil(0.07, 3.7, MT.ferro, x0, 1.85, z);
  trava(QX, z0, x1 - x0, 0.1); trava(QX, z1, x1 - x0, 0.1); trava(x1, QZ, 0.1, z1 - z0); trava(x0, z0 + 3, 0.1, 6); trava(x0, z1 - 3, 0.1, 6);
  for (const s of [-1, 1]) { const gx = QX + s * (QW / 2 - 0.3); for (const dz of [-1.6, 1.6]) { cil(0.07, 2.2, MT.branco, gx, 1.1, QZ + dz); trava(gx, QZ + dz, 0.1, 0.1); } cx(0.14, 0.14, 3.34, MT.branco, gx, 2.2, QZ); tela(3.2, 2.2, gx + s * 0.8, 1.1, QZ, Math.PI / 2, 12, 8); }
  for (let l = 0; l < 3; l++) cx(QW - 2, 0.45, 0.8, MT.concreto, QX, 0.22 + l * 0.42, z1 + 1 + l * 0.75);
  trava(QX, z1 + 1.8, QW - 2, 2.3);
  for (const x of [x0 - 0.5, x1 + 0.5]) for (const z of [z0 - 0.5, z1 + 0.5]) { cil(0.12, 8, MT.ferro, x, 4, z); cx(1.1, 0.5, 0.2, new T.MeshBasicMaterial({ color: 0xfff2cc }), x, 8, z, Math.atan2(QX - x, QZ - z), false); }

  // ---- the chief's place at the top of the street ----
  cx(13, 7.5, 2, MT.tijolo, 0, 3.75, -39); trava(0, -39, 13, 2);
  cx(7, 0.3, 4, MT.concreto, 0, 0.15, -35.6); cx(5.6, 0.3, 3, MT.concreto, 0, 0.45, -36);
  const imagem = (arq, w, h, x, y, z, ry) => { const t = new T.TextureLoader().load(arq, () => { ren.shadowMap.needsUpdate = true; }); t.colorSpace = T.SRGBColorSpace; const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshLambertMaterial({ map: t })); m.position.set(x, y, z); m.rotation.y = ry; scene.add(m); };
  imagem('../eras/era8.jpg', 3.4, 3.4, 0, 5.1, -37.96, 0);
  for (const s of [-1, 1]) { cil(0.45, 1.1, C(0x7a3b22), s * 4.6, 0.55, -36.6); add(new T.ConeGeometry(0.34, 0.8, 9), new T.MeshBasicMaterial({ color: 0xff8a2a }), s * 4.6, 1.5, -36.6).castShadow = false; }

  // ---- graffiti ----
  const mural = (txt, c1, c2) => new T.MeshLambertMaterial({ transparent: true, map: tex(1024, 320, (g, w, h) => { g.clearRect(0, 0, w, h); for (let i = 0; i < 90; i++) { g.fillStyle = `hsla(${rnd() * 360},90%,58%,.5)`; g.beginPath(); g.arc(80 + rnd() * 860, 60 + rnd() * 200, 8 + rnd() * 46, 0, 7); g.fill(); } g.font = 'italic 900 120px system-ui,sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.lineWidth = 26; g.strokeStyle = '#141414'; g.strokeText(txt, 512, 165, 960); const gr = g.createLinearGradient(0, 100, 0, 230); gr.addColorStop(0, c1); gr.addColorStop(1, c2); g.fillStyle = gr; g.fillText(txt, 512, 165, 960); }) });
  placaP(9, 2.6, mural('MORRO DA ESPERANÇA', '#ffe66b', '#ff5d8f'), QX, 1.7, z0 - 0.06, Math.PI);
  placaP(4, 1.5, mural('PALHAXOTAS', '#ff5a5a', '#7a0b0b'), -4.2, 2.4, -37.95, 0);
  placaP(5, 1.6, mural('PAZ NO MORRO', '#8cffc1', '#1f8f6a'), -25.6, 1.6, -4 - 2.9, 0);

  // ---- the bar, poles, wires, bunting, clothes, street things ----
  cx(5, 0.1, 2.4, C(0xc0392b), -12.5, 2.7, 1.2); for (const x of [-14.8, -10.2]) cil(0.06, 2.7, MT.ferro, x, 1.35, 2.3);
  cx(4.2, 1.05, 0.6, L(tex(512, 128, g => { g.fillStyle = '#f4c64f'; g.fillRect(0, 0, 512, 128); g.fillStyle = '#7a1f12'; g.font = '900 64px system-ui'; g.textAlign = 'center'; g.fillText('BOTECO DO MORRO', 256, 86, 490); })), -12.5, 0.55, 0.3); trava(-12.5, 0.3, 4.2, 0.6);
  for (const [x, z] of [[-13.8, 4.6], [-10.8, 5.6]]) { cil(0.55, 0.06, MT.branco, x, 0.78, z); cil(0.05, 0.78, MT.ferro, x, 0.39, z); for (const s of [-1, 1]) { cx(0.45, 0.08, 0.45, C(0xd8362f), x + s * 0.85, 0.46, z); cx(0.45, 0.5, 0.07, C(0xd8362f), x + s * 1.05, 0.72, z, Math.PI / 2); cil(0.18, 0.44, MT.ferro, x + s * 0.85, 0.22, z); } trava(x, z, 1.9, 0.8); }
  const postes = []; for (let z = 29; z > -36; z -= 9) for (const s of [-1, 1]) { const x = s * 3.85; cil(0.11, 6.6, C(0x5c4433), x, 3.3, z); cx(1.1, 0.09, 0.09, MT.ferro, x, 6.2, z); trava(x, z, 0.15, 0.15); postes.push(V(x, 6.3, z)); }
  for (let i = 0; i + 2 < postes.length; i++) { fio(postes[i], postes[i + 2], 0.45); if (rnd() < 0.6) fio(postes[i], postes[i + 2].clone().add(V(0, -0.5, 0)), 0.7); }
  for (let i = 0; i + 1 < postes.length; i += 2) fio(postes[i], postes[i + 1], 0.3);
  for (let i = 0; i < postes.length; i++) fio(postes[i], postes[i].clone().add(V(Math.sign(postes[i].x) * (2 + rnd() * 3), -0.8 - rnd() * 1.6, rnd() * 4 - 2)), 0.25);
  const BC = [0xe74c3c, 0xf1c40f, 0x2ecc71, 0x3498db, 0xff6b9d, 0xffffff].map(c => new T.MeshBasicMaterial({ color: c, side: T.DoubleSide })), tri = new T.ConeGeometry(0.5, 1, 3).toNonIndexed();
  for (let z = 24; z > -33; z -= 7.5) { fio(V(-4.3, 4.6, z), V(4.3, 4.6, z), 0.3); for (let i = 0; i <= 22; i++) { const t = i / 22; poe(tri, BC[i % 6], -4.3 + t * 8.6, 4.43 - Math.sin(t * Math.PI) * 0.3, z, 0.24, 0.3, 0.05, 0, false, Math.PI); } }
  for (const [x, z] of [[-12, 13], [-12, 21], [-12, -16], [12, -16], [-22.5, 9]]) { fio(V(x - 2.6, 3, z), V(x + 2.6, 3, z), 0.2); for (const s of [-1, 1]) cil(0.05, 3, MT.ferro, x + s * 2.6, 1.5, z); for (let i = -2; i <= 2; i++) cx(0.7, 0.75 + rnd() * 0.3, 0.03, C(sorteia([0xf2f2f2, 0xd9534f, 0x3b82c4, 0xf0c04a, 0x2f8f6b])), x + i * 0.9, 2.35, z); }
  for (const [x, z] of [[4.4, 20], [-4.4, -13], [4.4, -28], [-4.4, 9], [24, -6.4]]) { cil(0.34, 0.85, C(0x2e7d4f), x, 0.43, z); cil(0.34, 0.85, C(0x8a3b2a), x, 0.43, z + 0.75); for (let i = 0; i < 4; i++) cx(0.35, 0.28, 0.35, C(0x1d1f22), x + rnd() * 0.6 - 0.3, 0.14, z - 0.7 - rnd() * 0.5, rnd() * 3); trava(x, z + 0.3, 0.7, 1.6); }
  for (const [x, z, cor] of [[2.9, 16, 0xd63a2f], [-2.9, -19, 0x2b5fb8], [2.9, -8.4, 0x222222]]) { for (const dz of [-0.62, 0.62]) { poe(baseCil, MT.preto, x, 0.33, z + dz, 0.66, 0.16, 0.66, Math.PI / 2, true, Math.PI / 2); } cx(0.3, 0.3, 1.05, C(cor), x, 0.66, z); cx(0.28, 0.1, 0.55, MT.preto, x, 0.86, z - 0.25); cil(0.03, 0.55, MT.ferro, x, 0.95, z + 0.6); cx(0.6, 0.05, 0.05, MT.ferro, x, 1.22, z + 0.6); trava(x, z, 0.4, 1.4); }

  // ---- the hill all around: rows of houses climbing, plain and cheap ----
  for (let anel = 0; anel < 6; anel++) {
    const dx = 38 + anel * 8.5, zf = 38 + anel * 8.5, zt = -46 - anel * 8.5, sobe = anel * 4.2;
    const aqui = (x, z, face) => { const h = sobe + rnd() * 1.6; if (h > 0.5) cx(6.4, h, 6.4, anel % 2 ? MT.tijolo : MT.concreto, x, h / 2 - 0.02, z, 0, false);
      const antes = baldes, andares = 1 + Math.floor(rnd() * 3); let y = h; for (let a = 0; a < andares; a++) { const m = rnd() < 0.3 ? MT.tijolo : sorteia(PAREDES), w = 5.2 - a * 0.5; cx(w, 2.7, w, m, x, y + 1.35, z, 0, false); cx(w + 0.3, 0.15, w + 0.3, MT.concreto, x, y + 2.78, z, 0, false);
        for (const s of [-1, 1]) placaP(1.1, 1, rnd() < 0.35 ? MT.luz : MT.dia, x + Math.sin(face) * (w / 2 + 0.04) + Math.cos(face) * s * 1.1, y + 1.45, z + Math.cos(face) * (w / 2 + 0.04) - Math.sin(face) * s * 1.1, face); y += 2.86; }
      if (rnd() < 0.6) cil(0.6, 0.9, MT.caixa, x + rnd() - 0.5, y + 0.45, z + rnd() - 0.5, false); };
    for (let x = -dx; x <= dx; x += 6.6) { aqui(x + rnd() * 1.4, zt + rnd() * 2, 0); if (anel < 3) aqui(x + rnd() * 1.4, zf + rnd() * 2, Math.PI); }
    for (let z = zt + 7; z < zf - 6; z += 6.8) { aqui(-dx + rnd() * 2, z, Math.PI / 2); aqui(dx - rnd() * 2, z, -Math.PI / 2); }
  }

  // ---- everything merged ----
  for (const b of baldes.values()) {
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(b.p, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(b.n, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(b.u, 2));
    const m = new T.Mesh(g, b.m); m.castShadow = b.s; m.receiveShadow = true; m.matrixAutoUpdate = false; scene.add(m);
  }
  const fg = new T.BufferGeometry(); fg.setAttribute('position', new T.Float32BufferAttribute(fios, 3)); scene.add(new T.LineSegments(fg, new T.LineBasicMaterial({ color: 0x17171a })));

  // ---- people: soft shadows that walk with them ----
  const somb = tex(64, 64, g => { const r = g.createRadialGradient(32, 32, 3, 32, 32, 31); r.addColorStop(0, 'rgba(0,0,0,.55)'); r.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); });
  const sombraM = new T.MeshBasicMaterial({ map: somb, transparent: true, depthWrite: false }), disco = new T.PlaneGeometry(1.1, 1.1);
  // only who is in front of the camera and close enough gets drawn
  const vistos = [], olho = V(0, 0, 0);
  ANIM.push(() => { cam.getWorldDirection(olho); for (const a of vistos) { const dx = a.o.position.x - cam.position.x, dz = a.o.position.z - cam.position.z, d = Math.hypot(dx, dz), v = d < 4 || (d < 36 && (dx * olho.x + dz * olho.z) / d > 0.45); a.o.visible = v; a.s.visible = v; if (a.t) a.t.visible = v; } });
  const segue = (o, chaoY = 0) => { const s = new T.Mesh(disco, sombraM); s.rotation.x = -Math.PI / 2; scene.add(s); const a = { o, s }; vistos.push(a); ANIM.push(() => s.position.set(o.position.x, chaoY + 0.07, o.position.z)); return a; };
  const gente = (k, x, z, yaw, o = {}) => { const P = pessoa(k, x, z, yaw, o); P.g.children[0].castShadow = false; segue(P.g); return P; };
  // the match
  const bola = add(new T.SphereGeometry(0.17, 16, 12), new T.MeshLambertMaterial({ color: 0xffffff }), QX, 0.22, QZ); bola.castShadow = false; segue(bola);
  const jog = [];
  for (let i = 0; i < 6; i++) { const x = QX - 7 + (i % 3) * 6 + rnd(), z = QZ - 4 + Math.floor(i / 3) * 7; const P = gente(i, x, z, 0, { path: [[x, z], [x + 4, z + (i < 3 ? 3 : -3)], [x - 2, QZ + rnd() * 2 - 1], [x + 1, z]], sp: 1.7 + rnd() * 0.9 }); P.g.scale.setScalar(0.82); jog.push(P); }
  let dono = 0, passe = 0, de = V(QX, 0.22, QZ);
  ANIM.push(t => { const f = Math.min(1, (t - passe) / 1.1), a = jog[dono].g, alvo = V(a.position.x + Math.sin(a.rotation.y) * 0.5, 0.22, a.position.z + Math.cos(a.rotation.y) * 0.5);
    bola.position.lerpVectors(de, alvo, f); bola.position.y = 0.22 + Math.sin(f * Math.PI) * 0.9 * (f < 1 ? 1 : 0); bola.rotation.x = t * 6;
    if (t - passe > 2.6) { passe = t; de = bola.position.clone(); dono = (dono + 1 + Math.floor(Math.random() * 5)) % 6; } });
  for (let i = 0; i < 9; i++) { const x = QX - 9 + i * 2.2, l = i % 3; gente((i * 2) % 6, x, z1 + 1 + l * 0.75, Math.PI, { sit: true, y: 0.45 + l * 0.42, clap: rnd() < 0.6 }); }
  // people living their day
  gente(2, -13.8, 3.7, 0, { talk: true }); gente(4, -12.6, 1.2, 0); gente(5, -5, 12, 1.8, { talk: true }); gente(1, -4.6, -24, 1.4);
  gente(3, -2.4, 26, 0, { path: [[-2.4, 27], [-2.4, -2], [-20, -3], [-2.4, -3]], sp: 1.05 }); gente(0, 20, -4, 1.57, { path: [[24, -3], [3, -3], [3, -5], [24, -5]], sp: 0.95 });

  // ---- the gang ----
  const RANK = { verm: ['BAIXA', '#ff4040'], amar: ['MÉDIA', '#ffd23f'], verd: ['ALTA', '#3ddc6a'], mestre: ['MESTRE', '#ffffff'] };
  const bonde = [['mestre', 0, -36.2, 0, 0.6], ['verd1', -2.2, -33.4, 0.2], ['verd2', 2.2, -33.4, -0.2], ['amar1', -3, -6, 0.7], ['amar2', 2.6, -16, -0.7, 0, [[1.6, -14], [1.6, -27], [-1.6, -27], [-1.6, -14]]],
    ['verm1', 4.6, 6.4, -1.2], ['verm2', -1.8, 14, 0.4, 0, [[-1.8, 22], [-1.8, 2], [0, 2], [0, 22]]], ['verm3', 2.4, 24, -0.5]];
  const loader = new window.GLTFLoader();
  window.__bonde = 0;
  for (const [nome, x, z, yaw, y = 0, rota] of bonde) loader.load('../gang/' + nome + '.glb', g => {
    const m = g.scene; m.position.set(x, y, z); m.rotation.y = yaw; m.traverse(o => { if (o.isMesh) { o.frustumCulled = false; o.castShadow = false; } }); scene.add(m); const visto = segue(m, y);
    const mx = new T.AnimationMixer(m), clip = g.animations.find(a => a.name === (rota ? 'andar' : 'parado')); if (clip) { const a = mx.clipAction(clip); a.play(); a.time = Math.random() * clip.duration; }
    const [pat, cor] = RANK[nome.replace(/\d/, '')], tag = new T.Sprite(new T.SpriteMaterial({ map: placa(pat, cor, '#0c0c0c', 256, 72), depthWrite: false })); tag.scale.set(0.62, 0.175, 1); scene.add(tag); visto.t = tag;
    let i = 0, antes = null;
    ANIM.push(t => {
      const dt = antes === null ? 0 : Math.min(0.05, t - antes); antes = t; if (m.visible) mx.update(dt);
      if (rota) { const p = rota[i], dx = p[0] - m.position.x, dz = p[1] - m.position.z, d = Math.hypot(dx, dz); if (d < 0.15) i = (i + 1) % rota.length; else { m.position.x += dx / d * 0.8 * dt; m.position.z += dz / d * 0.8 * dt; m.rotation.y = Math.atan2(dx, dz); } }
      tag.position.set(m.position.x, m.position.y + 2.1, m.position.z);
    });
    window.__bonde++;
  }, undefined, e => console.warn('gang', nome, e));

  // shadows drawn once (nothing that casts them moves); if the phone struggles, draw with fewer pixels
  ren.shadowMap.autoUpdate = false; ren.shadowMap.needsUpdate = true;
  let soma = 0, quadros = 0, ult = 0, baixou = 0;
  ANIM.push(t => { if (ult) { soma += t - ult; quadros++; } ult = t; if (soma > 3) { if (soma / quadros > 0.04 && baixou < 2) { baixou++; ren.setPixelRatio(Math.min(devicePixelRatio, baixou === 1 ? 1 : 0.8)); ren.setSize(innerWidth, innerHeight); } soma = 0; quadros = 0; } });
  window.__favStats = () => ({ calls: ren.info.render.calls, tris: ren.info.render.triangles });
}
