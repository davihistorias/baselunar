/* ===================================================================
   Ponte da cidade com o mapa da Eurásia
   - recebe do mapa quem é o jogador e onde estão os amigos;
   - manda a posição do jogador umas 5 vezes por segundo;
   - desenha os amigos andando, com o nome em cima;
   - avisa o mapa quando o jogador sai da cidade andando.
   Cada cidade preenche window.CITY (cena, posição, boneco, portões).
   Sem o mapa por perto (página aberta sozinha) nada disso aparece.
   =================================================================== */
(function () {
  'use strict';
  var inMap = window.parent && window.parent !== window;
  var NET = window.CITYNET = { me: null, peers: {}, inMap: inMap, leaving: false };
  var sendT = 0, lastSent = '';
  function post(m) { if (inMap) try { window.parent.postMessage(Object.assign({ eurasiaCity: true }, m), '*'); } catch (e) {} }

  function tagTexture(text, color) {
    var c = document.createElement('canvas'); c.width = 256; c.height = 64;
    var g = c.getContext('2d');
    g.font = 'bold 30px system-ui,sans-serif';
    var w = Math.min(248, g.measureText(text).width + 30);
    g.fillStyle = 'rgba(10,20,34,.78)';
    var x0 = (256 - w) / 2;
    g.beginPath(); if (g.roundRect) g.roundRect(x0, 8, w, 46, 23); else g.rect(x0, 8, w, 46); g.fill();
    g.fillStyle = color || '#ffd166'; g.fillRect(x0 + 12, 25, 10, 10);
    g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, 128 + 8, 32);
    var t = new THREE.CanvasTexture(c); if (THREE.SRGBColorSpace) t.colorSpace = THREE.SRGBColorSpace; return t;
  }
  /* visitante com o boneco do Caramelo; onde os bonecos olham para -z, o corpo vira */
  function meuBoneco(C) {
    var a = window.avatarCaramelo(1.75);
    a.face = C.face || (C.yawOffset ? 1 : -1);
    if (a.face < 0) a.gente.m.rotation.y = Math.PI;
    return a;
  }
  /* NPC: vai e volta na frente de onde a gente chega, parando um pouco em cada ponta */
  var npc = null, npcT = 0;
  function npcTick(C, dt) {
    if (!window.avatarCaramelo) return;
    npcT += dt; if (npcT < 3) return;
    var chao = function (x, z, y) { return C.camFloor ? C.camFloor(x, z) - 0.6 : y; };
    if (!npc) {
      var P = C.pose(), fx = -Math.sin(P.r), fz = -Math.cos(P.r);
      var A = { x: P.x + fx * 4.5 - fz * 1.2, z: P.z + fz * 4.5 + fx * 1.2 }, B = { x: P.x + fx * 10 - fz * 1.2, z: P.z + fz * 10 + fx * 1.2 };
      A.y = chao(A.x, A.z, P.y); B.y = chao(B.x, B.z, P.y);
      var anda = Math.abs(A.y - P.y) < 1.2 && Math.abs(B.y - A.y) < 1.2;   /* sem água nem barranco no caminho */
      npc = { a: meuBoneco(C), A: A, B: B, anda: anda, y0: P.y, f: 0, d: 1, espera: 2, ph: 0, r: P.r + Math.PI };
      C.scene.add(npc.a.g);
    }
    var n = npc, a = n.a, andando = false;
    if (n.espera > 0) n.espera -= dt;
    else if (n.anda) {
      andando = true; n.f += n.d * dt * 1.1 / 5.5;
      if (n.f >= 1 || n.f <= 0) { n.f = Math.max(0, Math.min(1, n.f)); n.d = -n.d; n.espera = 4; }
      n.r = Math.atan2(-(n.B.x - n.A.x) * n.d, -(n.B.z - n.A.z) * n.d);
    }
    var x = n.A.x + (n.B.x - n.A.x) * n.f, z = n.A.z + (n.B.z - n.A.z) * n.f;
    a.g.position.set(x, chao(x, z, n.y0), z); a.g.rotation.y = n.r + C.yawOffset;
    n.ph += dt * 7; var s = andando ? Math.sin(n.ph) * 0.45 : 0;
    a.legL.rotation.x = s; a.legR.rotation.x = -s; a.armL.rotation.x = -s * 0.7; a.armR.rotation.x = s * 0.7;
  }
  function makePeer(id, p) {
    var C = window.CITY, col = parseInt(String(p.c || '#ffd166').replace('#', ''), 16) || 0xffd166;
    var a = C.avatar(col);
    var spr = new THREE.Sprite(new THREE.SpriteMaterial({ map: tagTexture(p.n || id, p.c), depthTest: false, transparent: true }));
    spr.scale.set(C.tagScale * 4, C.tagScale, 1); spr.position.y = C.tagY; spr.renderOrder = 10;
    a.g.add(spr); C.scene.add(a.g);
    return { a: a, x: p.x, z: p.z, y: p.y, r: p.r, tx: p.x, tz: p.z, ty: p.y, tr: p.r, ph: 0, m: 0, n: p.n };
  }
  function setPeers(list) {
    var C = window.CITY; if (!C) return;
    var seen = {};
    (list || []).forEach(function (p) {
      if (!p || !p.id) return; seen[p.id] = 1;
      var q = NET.peers[p.id];
      if (!q) q = NET.peers[p.id] = makePeer(p.id, p);
      q.tx = p.x; q.tz = p.z; q.ty = p.y; q.tr = p.r; q.m = p.m ? 1 : 0; q.s = !!p.s; q.g = p.g || ''; q.gs = p.gs || 0;
    });
    Object.keys(NET.peers).forEach(function (id) {
      if (seen[id]) return;
      var q = NET.peers[id]; C.scene.remove(q.a.g); delete NET.peers[id];
    });
  }
  /* chamado pela cidade a cada quadro */
  NET.tick = function (dt) {
    var C = window.CITY; if (!C) return;
    npcTick(C, dt);
    Object.keys(NET.peers).forEach(function (id) {
      var q = NET.peers[id], k = Math.min(1, dt * 6);
      var dx = q.tx - q.x, dz = q.tz - q.z;
      if (dx * dx + dz * dz > 900) { q.x = q.tx; q.z = q.tz; q.y = q.ty; } // longe demais: pula
      q.x += dx * k; q.z += dz * k; q.y += (q.ty - q.y) * k;
      var dr = q.tr - q.r; while (dr > Math.PI) dr -= 2 * Math.PI; while (dr < -Math.PI) dr += 2 * Math.PI; q.r += dr * k;
      q.a.g.position.set(q.x, q.y, q.z); q.a.g.rotation.y = q.r + C.yawOffset;
      var sp = Math.hypot(dx, dz);
      if (q.s) { q.a.legL.rotation.x = q.a.legR.rotation.x = -1.35; q.a.armL.rotation.x = q.a.armR.rotation.x = -0.4; }
      else if (q.m || sp > 0.05) { q.ph += dt * 9; var s = Math.sin(q.ph) * 0.55; q.a.legL.rotation.x = s; q.a.legR.rotation.x = -s; q.a.armL.rotation.x = -s * 0.8; q.a.armR.rotation.x = s * 0.8; }
      else { q.a.legL.rotation.x = q.a.legR.rotation.x = q.a.armL.rotation.x = q.a.armR.rotation.x = 0; }
    });
    peersGest();
    if (!inMap || NET.leaving) return;
    sendT += dt; if (sendT < 0.2) return; sendT = 0;
    var P = C.pose(), G = NET.gest, key = [P.x.toFixed(1), P.z.toFixed(1), P.r.toFixed(2), P.s ? 1 : 0, G ? G.id + G.gs : ''].join(',');
    if (key === lastSent) { if (!NET._idleT || performance.now() - NET._idleT > 8000) NET._idleT = performance.now(); else return; }
    lastSent = key;
    post({ t: 'pose', x: +P.x.toFixed(2), z: +P.z.toFixed(2), y: +P.y.toFixed(2), r: +P.r.toFixed(3), m: P.m ? 1 : 0, s: P.s ? 1 : 0, g: G ? G.id : '', gs: G ? G.gs : 0 });
  };
  /* saiu andando pela beira da cidade: o mapa assume daqui */
  NET.exit = function (dx, dz) {
    if (!inMap || NET.leaving) return false;
    NET.leaving = true;
    var f = document.getElementById('cityFade'); if (f) f.classList.add('on');
    setTimeout(function () { post({ t: 'exit', dx: dx, dz: dz }); }, 450);
    return true;
  };
  NET.toMap = function () { if (!inMap) return; NET.leaving = true; post({ t: 'exit', dx: 0, dz: 0, menu: 1 }); };

  window.addEventListener('message', function (e) {
    var m = e.data; if (!m || !m.eurasiaMap) return;
    if (m.t === 'init') {
      NET.me = m.me || null;
      var C = window.CITY;
      if (C && m.from && (m.from.dx || m.from.dz)) {
        /* veio andando do continente: aparece no portão daquele lado */
        var best = null, bd = -9;
        C.gates.forEach(function (g) { var d = g.dx * m.from.dx + g.dz * m.from.dz; if (d > bd) { bd = d; best = g; } });
        if (best) C.spawn(best.x, best.z, best.yaw);
      }
      if (C && C.hello) C.hello(m.me);
    } else if (m.t === 'peers') setPeers(m.list);
  });

  /* botão de voltar e véu de saída */
  function ui() {
    if (!inMap) return;
    var st = document.createElement('style');
    st.textContent = '#cityFade{position:fixed;inset:0;z-index:70;background:#050b14;opacity:0;pointer-events:none;transition:opacity .45s}#cityFade.on{opacity:1}' +
      '#cityEdge{position:fixed;z-index:61;left:50%;top:42%;transform:translate(-50%,-50%);background:rgba(10,24,44,.82);color:#fff;border-radius:14px;padding:10px 16px;font:600 14px system-ui,sans-serif;text-align:center;display:none;pointer-events:none}';
    document.head.appendChild(st);
    var f = document.createElement('div'); f.id = 'cityFade'; document.body.appendChild(f);
    var g = document.createElement('div'); g.id = 'cityEdge'; g.innerHTML = 'Saindo da cidade…<br><small>continue andando para ir ao continente</small>'; document.body.appendChild(g);
  }
  /* empurrando a beira da cidade: depois de um instante, sai */
  var edgeT = 0;
  NET.edge = function (pushing, dx, dz, dt) {
    if (!inMap) return;
    var el = document.getElementById('cityEdge');
    if (!pushing) { edgeT = Math.max(0, edgeT - dt * 2); if (el && edgeT === 0) el.style.display = 'none'; return; }
    edgeT += dt; if (el) el.style.display = 'block';
    if (edgeT > 0.9) { edgeT = -99; NET.exit(dx, dz); }
  };

  /* =================== GESTOS: 5 gestos e 5 danças, vistos pelos amigos =================== */
  var GL = [
    ['dedo', '🖕', 'Dedo do meio', 3], ['acenar', '👋', 'Acenar', 3], ['negar', '☝️', 'Negar', 3], ['positivo', '👍', 'Positivo', 3], ['apontar', '👉', 'Apontar', 3],
    ['balanco', '💃', 'Dança: Balanço', 6], ['pulinho', '🙌', 'Dança: Pulinho', 6], ['robo', '🤖', 'Dança: Robô', 6], ['giro', '🌀', 'Dança: Giro', 6], ['passinho', '🕺', 'Dança: Passinho', 6]
  ];
  var GD = {}; GL.forEach(function (g) { GD[g[0]] = g; });
  NET.gest = null;   /* {id, gs (hora em que começou, para os amigos), t (segundos desde o começo)} */
  function face() { var C = window.CITY; return C && C.face ? C.face : (C && C.yawOffset ? 1 : -1); }
  function handY(arm) { if (arm._hy != null) return arm._hy; var m = arm.children[0]; m.geometry.computeBoundingBox(); arm._hy = m.geometry.boundingBox.min.y; return arm._hy; }
  var fingerGeo, fingerMat;
  function finger(arm, kind) {
    if (!fingerGeo) { fingerGeo = new THREE.CylinderGeometry(0.042, 0.048, 0.24, 7); fingerGeo.translate(0, 0.12, 0); fingerMat = new THREE.MeshStandardMaterial({ color: 0xd9a37a, roughness: 0.8 }); }
    if (!arm._f) { arm._f = new THREE.Mesh(fingerGeo, fingerMat); arm.add(arm._f); }
    var f = arm._f, hy = handY(arm); f.visible = !!kind; f.userData.k = kind; f.scale.set(1, kind === 'dedo' ? 1.5 : 1, 1);
    if (!arm._fist) { arm._fist = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.11, 0.12), fingerMat); arm.add(arm._fist); }
    arm._fist.visible = kind === 'dedo'; if (kind === 'dedo') arm._fist.position.set(0, hy - 0.02, 0);
    if (!kind) return;
    f.position.set(0, hy + 0.06, 0);
    if (kind === 'up') { f.rotation.set(0, 0, 0); f.position.y = hy + 0.02; f.rotation.x = Math.PI; }        /* continua o braço */
    else if (kind === 'dedo') { f.rotation.set(Math.PI / 2 * face(), 0, 0); f.position.set(0, hy - 0.02, 0.02 * face()); }   /* punho fechado e o dedo do meio para cima */
    else { f.rotation.set(Math.PI / 2 * face(), 0, 0); f.position.y = hy + 0.08; }                          /* polegar para cima */
  }
  /* rig: {g, legL, legR, armL, armR}; t em segundos; volta true enquanto o gesto dura */
  function pose(rig, id, t) {
    var G = GD[id]; if (!G) return false;
    var F = face(), R = F > 0 ? rig.armL : rig.armR, L = F > 0 ? rig.armR : rig.armL, sR = R.position.x > 0 ? 1 : -1, sL = -sR;
    var arms = [rig.armL, rig.armR], legs = [rig.legL, rig.legR], k = Math.min(1, t * 5) * Math.min(1, Math.max(0, (G[3] - t) * 4));
    arms.forEach(function (a) { a.rotation.set(0, 0, 0); finger(a, null); }); rig.g.rotation.x = 0; legs.forEach(function (l) { l.rotation.set(0, 0, 0); });
    var w = function (v) { return v * k; }, sn = Math.sin, PI = Math.PI;
    switch (id) {
      case 'dedo': R.rotation.x = w(-F * 1.5) + sn(t * 7) * 0.05 * k; R.rotation.z = w(sR * 0.12); finger(R, 'dedo'); rig.g.rotation.x = w(-0.04); break;
      case 'acenar': R.rotation.z = w(sR * (2.55 + 0.35 * sn(t * 11))); break;
      case 'negar': R.rotation.x = w(-F * 1.9); R.rotation.z = w(sR * 0.25 * sn(t * 12)); finger(R, 'up'); rig.g.rotation.y += w(0.18 * sn(t * 9)); break;
      case 'positivo': R.rotation.x = w(-F * 1.45); finger(R, 'thumb'); rig.g.position.y += w(0.03 * Math.abs(sn(t * 5))); break;
      case 'apontar': R.rotation.x = w(-F * 1.55); R.rotation.z = w(sR * 0.08); finger(R, 'up'); break;
      case 'balanco': { var b = sn(t * 6); rig.g.position.x += w(0.09 * b * Math.cos(rig.g.rotation.y)); rig.g.rotation.z = w(0.12 * b); R.rotation.z = w(sR * (1.2 + 0.5 * b)); L.rotation.z = w(sL * (1.2 - 0.5 * b)); legs[0].rotation.z = w(0.15 * b); legs[1].rotation.z = w(0.15 * b); break; }
      case 'pulinho': { var j = Math.abs(sn(t * 6)); rig.g.position.y += w(0.45 * j); R.rotation.z = w(sR * (2.6 + 0.3 * j)); L.rotation.z = w(sL * (2.6 + 0.3 * j)); legs[0].rotation.x = legs[1].rotation.x = w(-F * 0.35 * (1 - j)); break; }
      case 'robo': { var st = Math.floor(t * 3) % 4, a1 = [1.57, 0, 1.57, 0.8][st], a2 = [0, 1.57, 0.8, 1.57][st]; R.rotation.x = w(-F * a1); L.rotation.x = w(-F * a2); rig.g.rotation.y += w([0.3, -0.3, 0, 0][st]); legs[st % 2].rotation.x = w(-F * 0.4); rig.g.position.y += w(st % 2 ? 0.04 : 0); break; }
      case 'giro': rig.g.rotation.y += w(t * 7); R.rotation.z = w(sR * 1.5); L.rotation.z = w(sL * 1.5); rig.g.position.y += w(0.06 * Math.abs(sn(t * 7))); break;
      case 'passinho': { var p = sn(t * 8), q = Math.cos(t * 8); legs[0].rotation.x = w(-F * Math.max(0, p) * 0.9); legs[1].rotation.x = w(-F * Math.max(0, -p) * 0.9); legs[0].rotation.z = w(-0.25 * Math.max(0, p)); legs[1].rotation.z = w(0.25 * Math.max(0, -p));
        R.rotation.x = w(-F * (1.1 + 0.6 * q)); L.rotation.x = w(-F * (1.1 - 0.6 * q)); rig.g.position.y += w(0.08 * Math.abs(p)); rig.g.rotation.z = w(0.06 * q); break; }
    }
    return t < G[3];
  }
  NET.gestPose = pose;
  function clearRig(rig) { [rig.armL, rig.armR, rig.legL, rig.legR].forEach(function (a) { a.rotation.z = 0; if (a._f) a._f.visible = false; }); rig.g.rotation.z = 0; }
  /* amigos: chamado no fim do tick, depois de posicionar cada um */
  function peersGest() {
    var now = performance.now();
    Object.keys(NET.peers).forEach(function (id) {
      var q = NET.peers[id], key = q.g ? q.g + ':' + q.gs : '';
      if (key !== q.gk) { q.gk = key; q.gt0 = now; }
      if (key && pose(q.a, q.g, (now - q.gt0) / 1000)) q.gon = true;
      else if (q.gon) { q.gon = false; clearRig(q.a); }
    });
  }
  /* eu: um boneco meu aparece e a câmera vira de frente para ver o gesto */
  var meRig = null, myCol = 0xffd166;
  NET.applyMe = function () {
    var C = window.CITY; if (!C || !NET.gest) return;
    var G = NET.gest, t = (performance.now() - G.t0) / 1000, P = C.pose();
    if (!C.meRig && !meRig) { meRig = C.avatar(myCol); C.scene.add(meRig.g); }
    var rig = C.meRig ? C.meRig() : meRig;
    if ((P.m && t > 0.4) || P.s || t > GD[G.id][3]) { NET.stopGest(); return; }
    rig.g.visible = true;
    if (!C.meRig) { rig.g.position.set(P.x, P.y, P.z); rig.g.rotation.set(0, P.r + C.yawOffset, 0); [rig.legL, rig.legR, rig.armL, rig.armR].forEach(function (a) { a.rotation.x = 0; }); }
    var ry = rig.g.rotation.y, bx = rig.g.position.x, by = rig.g.position.y, bz = rig.g.position.z;
    pose(rig, G.id, t);
    var cam = C.camera; if (!cam) return;
    var F = face(), fx = Math.sin(ry) * F, fz = Math.cos(ry) * F, sc = rig.g.scale.y || 1, d = 3.4 * sc, k = Math.min(1, t * 3);
    var cx = bx + fx * d + fz * 0.9 * sc, cz = bz + fz * d - fx * 0.9 * sc, cy = by + 1.6 * sc;
    if (!NET._camFrom) NET._camFrom = cam.position.clone();
    if (C.camFloor) cy = Math.max(cy, C.camFloor(cx, cz)); cam.position.set(NET._camFrom.x + (cx - NET._camFrom.x) * k, NET._camFrom.y + (cy - NET._camFrom.y) * k, NET._camFrom.z + (cz - NET._camFrom.z) * k);
    cam.lookAt(bx, by + 1.15 * sc, bz);
  };
  NET.stopGest = function () {
    var C = window.CITY, rig = C && (C.meRig ? C.meRig() : meRig);
    if (rig) { clearRig(rig); [rig.armL, rig.armR, rig.legL, rig.legR].forEach(function (a) { a.rotation.x = 0; }); if (!C.meRig) rig.g.visible = false; }
    if (C && C.gestEnd) C.gestEnd();
    NET.gest = null; NET._camFrom = null; lastSent = '';
  };
  NET.startGest = function (id) {
    var C = window.CITY; if (!C || !GD[id]) return;
    if (NET.gest) NET.stopGest();
    if (NET.me && NET.me.color) myCol = parseInt(String(NET.me.color).replace('#', ''), 16) || myCol;
    if (meRig && !C.meRig) { C.scene.remove(meRig.g); meRig = null; }
    NET.gest = { id: id, gs: Date.now(), t0: performance.now() };
    if (C.gestStart) C.gestStart();
    lastSent = '';
  };
  function gestUI() {
    var st = document.createElement('style');
    st.textContent = '#gestB{position:fixed;z-index:60;right:12px;top:calc(50% + 34px);width:56px;height:56px;border-radius:50%;border:2px solid rgba(255,255,255,.6);background:rgba(10,24,44,.78);color:#fff;font-size:26px;line-height:1;display:none;touch-action:manipulation}' +
      '#gestB.on{display:block}#gestM{position:fixed;z-index:62;left:50%;bottom:calc(env(safe-area-inset-bottom,0px) + 16px);transform:translateX(-50%);width:min(460px,calc(100% - 20px));background:rgba(8,20,36,.95);border:1px solid rgba(255,209,102,.55);border-radius:16px;padding:12px;color:#fff;font:600 14px system-ui,sans-serif;display:none}' +
      '#gestM.on{display:block}#gestM h4{margin:0 0 8px;color:#ffd166;font-size:16px}#gestM .g{display:grid;grid-template-columns:repeat(5,1fr);gap:6px}#gestM .g button{min-height:62px;border:0;border-radius:12px;background:#1c3a55;color:#fff;font:600 11px system-ui,sans-serif;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;padding:4px}' +
      '#gestM .g button b{font-size:24px;font-weight:400}#gestM .x{width:100%;margin-top:8px;min-height:40px;border:0;border-radius:10px;background:#2a3f55;color:#fff;font-weight:700}';
    document.head.appendChild(st);
    var b = document.createElement('button'); b.id = 'gestB'; b.textContent = '🙌'; b.title = 'Gestos'; document.body.appendChild(b);
    setTimeout(function () { var C = window.CITY; if (C && C.gestTop) b.style.top = C.gestTop; }, 0);
    var m = document.createElement('div'); m.id = 'gestM';
    m.innerHTML = '<h4>Gestos e danças</h4><div class="g">' + GL.map(function (g) { return '<button data-g="' + g[0] + '"><b>' + g[1] + '</b>' + g[2].replace('Dança: ', '') + '</button>'; }).join('') + '</div><button class="x">Fechar</button>';
    document.body.appendChild(m);
    ['pointerdown', 'touchstart', 'mousedown'].forEach(function (ev) { b.addEventListener(ev, function (e) { e.stopPropagation(); }); m.addEventListener(ev, function (e) { e.stopPropagation(); }); });
    b.addEventListener('click', function (e) { e.stopPropagation(); m.classList.toggle('on'); });
    m.addEventListener('click', function (e) { e.stopPropagation(); var x = e.target.closest('button'); if (!x) return; m.classList.remove('on'); if (x.dataset.g) NET.startGest(x.dataset.g); });
    /* o botão aparece quando a cidade está jogando (canvas visível e sem menu por cima) */
    setInterval(function () { b.classList.toggle('on', !!window.CITY && (!window.CITY.playing || window.CITY.playing())); }, 500);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', gestUI); else gestUI();
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', ui); else ui();
  NET.ready = function () { post({ t: 'ready' }); };
})();
