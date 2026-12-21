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
      q.tx = p.x; q.tz = p.z; q.ty = p.y; q.tr = p.r; q.m = p.m ? 1 : 0; q.s = !!p.s;
    });
    Object.keys(NET.peers).forEach(function (id) {
      if (seen[id]) return;
      var q = NET.peers[id]; C.scene.remove(q.a.g); delete NET.peers[id];
    });
  }
  /* chamado pela cidade a cada quadro */
  NET.tick = function (dt) {
    var C = window.CITY; if (!C) return;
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
    if (!inMap || NET.leaving) return;
    sendT += dt; if (sendT < 0.2) return; sendT = 0;
    var P = C.pose(), key = [P.x.toFixed(1), P.z.toFixed(1), P.r.toFixed(2), P.s ? 1 : 0].join(',');
    if (key === lastSent) { if (!NET._idleT || performance.now() - NET._idleT > 8000) NET._idleT = performance.now(); else return; }
    lastSent = key;
    post({ t: 'pose', x: +P.x.toFixed(2), z: +P.z.toFixed(2), y: +P.y.toFixed(2), r: +P.r.toFixed(3), m: P.m ? 1 : 0, s: P.s ? 1 : 0 });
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
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', ui); else ui();
  NET.ready = function () { post({ t: 'ready' }); };
})();
