import * as T from 'three';

/* ---------- three.js 장면: 떠 있는 섬과 도우미 로봇 ---------- */
export function createScene(host, canvas){
  const controller = new AbortController();
  const R = new T.WebGLRenderer({canvas, antialias:true, alpha:true});
  R.setPixelRatio(Math.min(devicePixelRatio, 2));
  R.shadowMap.enabled = true; R.shadowMap.type = T.PCFSoftShadowMap;
  const sc = new T.Scene(), cam = new T.PerspectiveCamera(38, 1, .1, 300);
  sc.fog = new T.Fog(0x22384f, 45, 100);
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* 빛 */
  sc.add(new T.HemisphereLight(0xeaf6ff, 0xb59b7a, .85));
  const sun = new T.DirectionalLight(0xfff1dc, .95);
  sun.position.set(7, 14, 9); sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024); sun.shadow.radius = 4; sun.shadow.bias = -.0008;
  Object.assign(sun.shadow.camera, {left:-14, right:14, top:14, bottom:-14, near:1, far:45});
  sc.add(sun);

  /* 도우미: 둥근 상자, 재질 */
  const sharedGeometries = new Set();
  const mat = (c, o = {}) => new T.MeshStandardMaterial({color:c, roughness:.62, metalness:.02, ...o});
  const geoCache = new Map();
  function rbox(w, h, d, r = .14){
    const k = [w, h, d, r].map(v => v.toFixed(2)).join();
    if (geoCache.has(k)) return geoCache.get(k);
    r = Math.min(r, w/2 - .01, h/2 - .01, d/2 - .01);
    const s = new T.Shape(), x = -w/2 + r, y = -h/2 + r, W = w - 2*r, H = h - 2*r, q = Math.min(.04, W/2, H/2);
    s.moveTo(x, y + q); s.lineTo(x, y + H - q); s.quadraticCurveTo(x, y + H, x + q, y + H); s.lineTo(x + W - q, y + H);
    s.quadraticCurveTo(x + W, y + H, x + W, y + H - q); s.lineTo(x + W, y + q); s.quadraticCurveTo(x + W, y, x + W - q, y); s.lineTo(x + q, y); s.quadraticCurveTo(x, y, x, y + q);
    const g = new T.ExtrudeGeometry(s, {depth:Math.max(.001, d - 2*r), bevelEnabled:true, bevelThickness:r, bevelSize:r, bevelSegments:4, curveSegments:4});
    g.translate(0, 0, -(d - 2*r)/2); g.computeVertexNormals();
    geoCache.set(k, g); sharedGeometries.add(g); return g;
  }
  const mesh = (g, m, shadow = true) => { const o = new T.Mesh(g, m); o.castShadow = shadow; o.receiveShadow = true; return o; };

  function removeNode(node){
    node.parent?.remove(node);
    const geometries = new Set(), materials = new Set();
    node.traverse(({geometry, material}) => {
      if (geometry && !sharedGeometries.has(geometry)) geometries.add(geometry);
      if (material) materials.add(material);
    });
    geometries.forEach(geometry => geometry.dispose());
    materials.forEach(material => material.dispose());
  }

  function removeEntry(entry){
    if (entry.kind === "arrow" && !entry.node.children.length) entry.mat.dispose();
    removeNode(entry.node);
    if (entry.lab) removeNode(entry.lab);
  }

  /* 섬 */
  const world = new T.Group(); sc.add(world);
  let island = null, islandW = 0;
  let islandD = 7.2;
  function buildIsland(w, d = 7.2){
    if (island && Math.abs(w - islandW) < .5 && Math.abs(d - islandD) < .5) return;
    if (island) removeNode(island);
    islandW = w; islandD = d; island = new T.Group();
    const top = mesh(rbox(w, .5, d, .24), mat(0x9fdc8c)); top.position.y = -.25; island.add(top);
    const soil = mesh(rbox(w - .3, .9, d - .3, .3), mat(0xc79a6a)); soil.position.y = -.85; island.add(soil);
    const rock = mesh(new T.ConeGeometry(Math.min(w, d) * .48, 3.2, 7, 1), mat(0x9c8a7a, {flatShading:true}));
    rock.scale.set(w / Math.min(w, d), 1, d / Math.min(w, d)); rock.rotation.x = Math.PI; rock.position.y = -2.85; island.add(rock);
    for (const [x, z, s] of [[-w/2 + .9, -d/2 + .9, 1], [w/2 - .9, -d/2 + 1.1, .8], [w/2 - .7, d/2 - .8, .6]]) island.add(tree(x, z, s));
    for (const [x, z] of [[-w/2 + .6, d/2 - .6], [w/2 - 1.6, -d/2 + .5], [-w/2 + 1.8, -d/2 + .4]]) { const b = mesh(new T.DodecahedronGeometry(.28, 0), mat(0xb8b2a8, {flatShading:true})); b.position.set(x, .12, z); island.add(b); }
    for (let i = 0; i < 9; i++) { const f = mesh(new T.SphereGeometry(.07, 6, 4), mat([0xffd36e, 0xff9fb2, 0xffffff][i % 3]), false); f.position.set((i * 1.37 % 1 - .5) * (w - 1), .03, (i % 2 ? 1 : -1) * (d/2 - .35)); island.add(f); }
    const bits = [[-w/2 - 1.2, -2.2, .5], [w/2 + 1.4, -3, .4], [w/2 + .6, -1.6, .25]];
    for (const [x, y, s] of bits) { const r = mesh(new T.DodecahedronGeometry(s, 0), mat(0xa79686, {flatShading:true})); r.position.set(x, y, -1); r.userData.float = Math.random() * 6; island.add(r); }
    world.add(island);
  }
  function tree(x, z, s){
    const g = new T.Group();
    const trunk = mesh(new T.CylinderGeometry(.09*s, .13*s, .7*s, 6), mat(0x9a6b47)); trunk.position.y = .35*s; g.add(trunk);
    const c1 = mesh(new T.IcosahedronGeometry(.55*s, 0), mat(0x5fbf72, {flatShading:true})); c1.position.y = 1*s; g.add(c1);
    const c2 = mesh(new T.IcosahedronGeometry(.38*s, 0), mat(0x77cf84, {flatShading:true})); c2.position.set(.22*s, 1.35*s, .1*s); g.add(c2);
    g.position.set(x, 0, z); return g;
  }
  /* 구름 */
  const clouds = [];
  for (let i = 0; i < 5; i++) {
    const c = new T.Group(), m = mat(0xffffff, {roughness:1});
    for (let k = 0; k < 4; k++) { const b = new T.Mesh(new T.SphereGeometry(.7 + (k % 2) * .35, 10, 8), m); b.position.set(k * .8 - 1.2, (k % 2) * .25, (k % 3) * .2); c.add(b); }
    c.position.set(-22 + i * 11, 6 + (i % 3) * 2.2, -14 - (i % 2) * 6); c.scale.setScalar(.8 + (i % 3) * .25);
    sc.add(c); clouds.push(c);
  }

  /* 글자 배지 */
  const tex = new Map();
  function label(text, kind){
    const k = kind + '|' + text; if (tex.has(k)) return tex.get(k);
    const c = document.createElement('canvas'), x = c.getContext('2d'), f = kind === 'big' ? 64 : kind === 'flag' ? 46 : 44;
    const font = `${f}px Jua, "Noto Sans KR", sans-serif`;
    x.font = font;
    const w = Math.ceil(x.measureText(text).width) + 48, h = f + 34;
    c.width = w; c.height = h + 8;
    const bg = kind === 'big' ? '#00a862' : kind === 'err' ? '#e5484d' : '#ffffff', fg = kind === 'big' || kind === 'err' ? '#ffffff' : '#20303a';
    x.fillStyle = 'rgba(20,40,60,.18)'; pill(x, 4, 8, w - 8, h - 4, h/2); x.fill();
    x.fillStyle = bg; pill(x, 4, 2, w - 8, h - 4, h/2); x.fill();
    x.font = font; x.fillStyle = fg; x.textBaseline = 'middle'; x.textAlign = 'center'; x.fillText(text, w/2, h/2 + 3);
    const t = new T.CanvasTexture(c); t.anisotropy = 4;
    const r = {t, a:w/(h + 8)}; tex.set(k, r); return r;
  }
  function pill(x, l, t, w, h, r){ x.beginPath(); x.moveTo(l + r, t); x.arcTo(l + w, t, l + w, t + h, r); x.arcTo(l + w, t + h, l, t + h, r); x.arcTo(l, t + h, l, t, r); x.arcTo(l, t, l + w, t, r); x.closePath(); }
  function sprite(text, kind){
    const L = label(text, kind), s = new T.Sprite(new T.SpriteMaterial({map:L.t, depthTest:false, transparent:true}));
    const hh = kind === 'big' ? 1.05 : kind === 'flag' ? .5 : .62; s.scale.set(hh*L.a, hh, 1); s.userData.base = s.scale.clone(); s.renderOrder = 3; return s;
  }

  /* 도우미 로봇 '비트' */
  const bot = new T.Group(), body = new T.Group(); bot.add(body);
  const white = mat(0xf7f9fb, {roughness:.35}), teal = mat(0x19b38a, {roughness:.4}), dark = mat(0x1d2b36, {roughness:.3});
  const torso = mesh(new T.SphereGeometry(.42, 24, 18), white); torso.scale.set(1, 1.05, .9); torso.position.y = .62; body.add(torso);
  const belly = mesh(new T.CircleGeometry(.16, 20), teal, false); belly.position.set(0, .6, .38); body.add(belly);
  const head = new T.Group(); head.position.y = 1.28; body.add(head);
  const skull = mesh(rbox(.9, .66, .72, .26), white); head.add(skull);
  const face = mesh(rbox(.7, .46, .1, .05), dark, false); face.position.z = .34; head.add(face);
  const eyeG = new T.SphereGeometry(.07, 12, 10);
  const eyeM = new T.MeshBasicMaterial({color:0x6ff5c6});
  const eyes = [-.15, .15].map(x => { const e = new T.Mesh(eyeG, eyeM); e.position.set(x, .03, .4); e.scale.set(1, 1.5, 1); head.add(e); return e; });
  const mouth = new T.Mesh(new T.TorusGeometry(.07, .018, 6, 16, Math.PI), eyeM); mouth.rotation.z = Math.PI; mouth.position.set(0, -.1, .4); head.add(mouth);
  const ant = mesh(new T.CylinderGeometry(.02, .02, .25, 6), dark); ant.position.y = .45; head.add(ant);
  const bulbM = new T.MeshStandardMaterial({color:0x19b38a, emissive:0x19b38a, emissiveIntensity:.6});
  const bulb = mesh(new T.SphereGeometry(.08, 12, 10), bulbM); bulb.position.y = .6; head.add(bulb);
  const arms = [-1, 1].map(sd => { const a = new T.Group(); a.position.set(.44*sd, .78, 0); const m = mesh(new T.CylinderGeometry(.08, .08, .44, 8), teal); m.position.y = -.2; a.add(m); a.rotation.z = .25*sd; body.add(a); return a; });
  [-1, 1].forEach(sd => { const f = mesh(new T.SphereGeometry(.13, 12, 10), teal); f.scale.set(1, .6, 1.2); f.position.set(.2*sd, .12, .03); body.add(f); });
  const bubble = sprite('!', 'err'); bubble.visible = false; bubble.position.y = 2.25; bot.add(bubble);
  bot.position.set(0, 0, 2.4); sc.add(bot);
  const B = {tx:0, tz:2.4, look:null, vy:0, y:0, act:'idle', actT:0, blink:2, spin:0, shake:0};

  /* 물체들 */
  const objs = new Map(), tiles = new Map(), confetti = [];
  const tileGeo = rbox(1.2, .16, 1.2, .07), tileMats = new Map();
  const tileMat = c => { if (!tileMats.has(c)) tileMats.set(c, mat(c)); return tileMats.get(c); };
  const PAST = [0x7fb8ff, 0xffb37f, 0xb79cff, 0xff93b8, 0x6fd3c8, 0xffd66b, 0x9be07c, 0xff8f8f];
  const pastel = id => PAST[[...String(id)].reduce((a, c) => a * 31 + c.charCodeAt(0) >>> 0, 7) % PAST.length];
  const BASE = '#9aa5ae';
  let pickIds = null, onPick = null;
  function setPick(ids, cb){ pickIds = ids ? new Set(ids) : null; onPick = cb || null; for (const [id, o] of objs) o.pk = !!(pickIds && pickIds.has(id)); host.classList.toggle('picking', !!pickIds); }
  function nope(){ B.shake = 1; }

  /* plain: 색이 뜻을 가질 때(실험실·경주) 보통 값은 모두 같은 회색으로 둔다. 아니면 물체마다 파스텔 색을 준다 */
  let plain = false;
  const baseColor = id => plain ? BASE : pastel(id);
  function set(items, meta = {}){
    const keep = new Set(), slots = new Map();
    plain = !!meta.plain;
    let minX = 0, maxX = 0, minZ = 0, maxZ = 0, topY = 2, barTop = 0;
    /* 블록은 발판 위에 빈틈없이 쌓는다. 이름표는 그 칸의 맨 위에 붙인다 */
    const CUBE = .9, TILE = .16, idxOf = it => Math.max(0, Math.round((it.y - .5) / 1.05));
    const colTop = new Map(), key = x => x.toFixed(2);
    for (const it of items) {
      if (it.free || it.node || it.arrow || it.flag || it.doll) continue;
      if (!it.tag && !it.bar) colTop.set(key(it.x), Math.max(colTop.get(key(it.x)) || TILE, TILE + (idxOf(it) + 1) * CUBE));
      if (it.bar) { colTop.set(key(it.x), Math.max(colTop.get(key(it.x)) || 0, it.h + TILE)); barTop = Math.max(barTop, it.h + TILE); }
    }
    for (const it of items) {
      keep.add(it.id);
      if (!it.arrow) { minX = Math.min(minX, it.x); maxX = Math.max(maxX, it.x); }
      const iz = it.z || 0; minZ = Math.min(minZ, iz); maxZ = Math.max(maxZ, iz);
      if (it.doll) topY = Math.max(topY, 1.15 * (it.s || 1) + .6);
      if (it.node || it.arrow || it.flag || it.doll) { placeRing(it); continue; }
      let o = objs.get(it.id);
      const kind = it.tag ? (it.big ? 'big' : it.y < 0 ? 'flag' : 'tag') : it.bar ? 'bar' : 'cube';
      if (!o) {
        o = {kind, node:null};
        if (kind === 'flag') { o.node = flag(it.tag); o.node.position.set(it.x, 0, 1.05 + (-.8 - it.y) * .9); }
        else if (kind === 'big' || kind === 'tag') { o.node = sprite(it.tag, kind); o.node.position.set(it.x, it.y, iz); o.pop = 0; }
        else {
          const c = new T.Color(it.color === BASE && it.bar ? baseColor(it.id) : it.color);
          o.node = mesh(kind === 'bar' ? rbox(.92, 1, .92, .2) : rbox(.88, .88, .88, .18), mat(c));
          o.node.position.set(it.x, (it.bar ? 0 : it.y) + 5, iz); o.node.scale.set(1, kind === 'bar' ? .01 : 1, 1);
          if (it.bar) { o.lab = sprite(String(it.val), 'tag'); o.lab.position.set(it.x, 6, iz); sc.add(o.lab); o.val = it.val; }
          o.pop = 0;
        }
        o.text = it.tag; world.add(o.node); objs.set(it.id, o);
        o.pk = !!(pickIds && pickIds.has(it.id));
      } else if (it.tag && o.text !== it.tag) {
        if (kind === 'flag') { removeNode(o.node); o.node = flag(it.tag); world.add(o.node); }
        else { const L = label(it.tag, kind); o.node.material.map = L.t; const hh = kind === 'big' ? 1.05 : .62; o.node.scale.set(hh*L.a, hh, 1); o.node.userData.base = o.node.scale.clone(); o.pop = 0; }
        o.text = it.tag;
      }
      let ty = kind === 'bar' ? 0 : kind === 'flag' ? 0 : it.y;
      if ((kind === 'tag' || kind === 'big') && it.free) topY = Math.max(topY, it.y + .6);
      else if (kind === 'tag' || kind === 'big') { const top = colTop.get(key(it.x)); ty = top != null ? top + (kind === 'big' ? 1.05 : .62) + (kind === 'big' && items.some(o => o.tag && !o.big && key(o.x) === key(it.x)) ? .75 : 0) : kind === 'big' && barTop ? barTop + 1.3 : kind === 'big' ? TILE + .9 : it.y; topY = Math.max(topY, ty + .6); }
      if (kind === 'big' && !barTop && !it.free) slots.set(key(it.x), {x:it.x, c:'#00a862'});
      const tz = kind === 'flag' ? 1.05 + (-.8 - it.y) * .9 + iz : iz;
      const to = new T.Vector3(it.x, kind === 'cube' ? (it.free ? it.y - .5 + .44 * (it.sy || 1) : TILE + CUBE/2 + idxOf(it) * CUBE) : ty, tz);
      if (kind === 'cube') o.node.scale.set(it.sx || 1, it.sy || 1, it.sz || 1);
      if (!o.to || o.to.distanceTo(to) > .001) { o.from = o.node.position.clone(); o.to = to; o.t = 0; o.arc = Math.abs(o.from.x - to.x) > .6 && (kind === 'bar' || kind === 'cube') ? 1.4 : 0; }
      if (kind === 'bar') {
        if (o.lab && o.val !== it.val) { const L = label(String(it.val), 'tag'); o.lab.material.map = L.t; o.lab.scale.set(.62*L.a, .62, 1); o.lab.userData.base = o.lab.scale.clone(); o.val = it.val; }
        o.h = it.h; o.tc = new T.Color(it.color === BASE ? baseColor(it.id) : it.color);
        o.glow = it.color === BASE ? 0 : .35;
        if (o.lab) o.lp = new T.Vector3(it.x, it.h + .55, 0);
        slots.set(it.x.toFixed(2), {x:it.x, c:it.color});
        topY = Math.max(topY, it.h);
      }
      if (kind === 'cube' && it.free) { o.tc = new T.Color(it.color); if (!it.notile && !it.z) slots.set(it.x.toFixed(2), {x:it.x, c:BASE}); topY = Math.max(topY, it.y + (it.sy || 1) * .88); }
      else if (kind === 'cube') { o.tc = new T.Color(it.color); slots.set(it.x.toFixed(2), {x:it.x, c:BASE}); topY = Math.max(topY, TILE + (idxOf(it) + 1) * CUBE); }
    }
    for (const [id, o] of objs) if (!keep.has(id)) { removeEntry(o); objs.delete(id); }
    /* 발판 */
    const want = new Set(slots.keys());
    for (const [k, t] of tiles) if (!want.has(k)) { world.remove(t); tiles.delete(k); }
    for (const [k, s] of slots) {
      let t = tiles.get(k);
      if (!t) { t = mesh(tileGeo, tileMat(0xfff7e6), false); t.position.set(s.x, .08, 0); world.add(t); tiles.set(k, t); }
      t.material = tileMat(s.c === BASE ? 0xfff7e6 : s.c === '#00a862' ? 0xbff0cf : s.c === '#2f6fed' ? 0xcfe0ff : s.c === '#f08a24' ? 0xffdcb8 : 0xfff7e6);
    }
    buildIsland(Math.max(8, maxX - minX + 4.5), Math.max(7.2, maxZ - minZ + 4.2));
    view.fit = Math.max(maxX - minX + 4, maxZ - minZ + 5, topY * 1.55, 7);
    view.cy = Math.min(topY * .45, 3.4);
    /* 로봇 */
    const act = meta.act || 'idle';
    const fz = maxZ > .5 ? maxZ + 1.1 : 0;
    const ringOn = items.some(i => i.node);
    if (meta.focus != null && typeof meta.focus === 'object') { B.tx = meta.focus.x; B.tz = meta.focus.z; B.look = meta.focus; }
    /* plain 장면에서는 로봇이 나무·그래프 한가운데 서서 점을 가리지 않게 섬 오른쪽 앞에 비켜선다 */
    else if (ringOn && plain) { B.tx = Math.min(maxX + 1.6, islandW/2 - .8); B.tz = Math.min(maxZ + .8, islandD/2 - .8); B.look = null; }
    else if (ringOn) { B.tx = 0; B.tz = 0; B.look = null; }
    else if (meta.focus != null) { B.tx = meta.focus; B.tz = 2.7 + fz; B.look = meta.focus; } else { B.tx = Math.min(maxX + 1.8, islandW/2 - .8); B.tz = 1.6 + fz; B.look = null; }
    B.act = act; B.actT = 0;
    if (act === 'swap' || act === 'print') B.vy = reduce ? 0 : 3.2;
    if (act === 'err') B.shake = 1;
    bubble.visible = act === 'err';
    bulbM.color.set(act === 'err' ? 0xe5484d : act === 'swap' ? 0xf08a24 : act === 'read' ? 0x2f6fed : 0x19b38a); bulbM.emissive.copy(bulbM.color);
    eyeM.color.set(act === 'err' ? 0xff8a8a : 0x6ff5c6);
    if (meta.celebrate) celebrate();
    if (tex.size > 128 || geoCache.size > 48) pruneCaches();
  }
  /* 원형 연결 리스트용: 노드(원판), 화살표(next), 자리 깃발 */
  const nodeGeo = new T.CylinderGeometry(.48, .52, .36, 28), coneGeo = new T.ConeGeometry(.13, .28, 12);
  sharedGeometries.add(nodeGeo);
  sharedGeometries.add(coneGeo);
  /* 마트료시카 인형: 위쪽 반이 열리는 러시아 인형 */
  function buildDoll(){
    const g = new T.Group(), body = mat('#ffb37f', {roughness:.45, side:T.DoubleSide}), skin = mat(0xffe3c4), dark = mat(0x2a2a2a), red = mat(0xe5484d);
    const V = a => a.map(p => new T.Vector2(p[0], p[1]));
    const low = mesh(new T.LatheGeometry(V([[0,0],[.42,.02],[.58,.22],[.62,.48],[.55,.78]]), 24), body);
    const top = new T.Group(); top.position.y = .78;
    const up = mesh(new T.LatheGeometry(V([[.55,0],[.6,.14],[.52,.42],[.4,.7],[.2,.9],[0,.98]]), 24), body);
    const face = mesh(new T.SphereGeometry(.27, 16, 12), skin); face.scale.set(1, 1.1, .55); face.position.set(0, .5, .36);
    const e1 = mesh(new T.SphereGeometry(.04, 8, 8), dark, false), e2 = e1.clone(); e1.position.set(-.1, .56, .5); e2.position.set(.1, .56, .5);
    const fl = mesh(new T.SphereGeometry(.1, 10, 8), red, false); fl.scale.z = .4; fl.position.set(0, .4, .6);
    top.add(up, face, e1, e2); g.add(low, top, fl);
    g.userData = {top, body};
    return g;
  }
  function placeRing(it){
    let o = objs.get(it.id);
    if (it.doll) {
      if (!o || o.kind !== 'doll') {
        if (o) { removeEntry(o); }
        o = {kind:'doll', lift:0}; o.node = buildDoll(); o.node.position.set(it.x, 4, it.z); o.node.scale.setScalar(.2); world.add(o.node); objs.set(it.id, o);
      }
      const to = new T.Vector3(it.x, .16, it.z);
      if (!o.to || o.to.distanceTo(to) > .001) { o.from = o.node.position.clone(); o.to = to; o.t = 0; o.arc = 0; }
      o.ts = it.s || 1; o.open = !!it.open; o.node.userData.body.color.set(it.color || '#ffb37f');
    } else if (it.node) {
      if (!o || o.kind !== 'node') {
        if (o) { removeEntry(o); }
        o = {kind:'node'}; o.node = mesh(nodeGeo, mat(baseColor(it.id))); o.node.position.set(it.x, 4, it.z);
        o.lab = sprite(String(it.val), 'tag'); o.lab.position.set(it.x, 5, it.z); sc.add(o.lab); world.add(o.node); objs.set(it.id, o);
        o.val = it.val;
      } else if (o.val !== it.val) {
        const next = label(String(it.val), 'tag');
        o.lab.material.map = next.t;
        o.lab.userData.base.set(.62 * next.a, .62, 1);
        o.val = it.val;
      }
      const to = new T.Vector3(it.x, 0, it.z);
      if (!o.to || o.to.distanceTo(to) > .001) { o.from = o.node.position.clone(); o.to = to; o.t = 0; o.arc = o.from.distanceTo(to) > 1.5 ? 1.6 : 0; }
      o.sz = it.small ? .62 : 1;
      o.tc = new T.Color(it.color === BASE ? baseColor(it.id) : it.color);
      o.glow = it.color === BASE || it.color === '#00a862' ? 0 : .35;
    } else if (it.arrow) {
      if (!o) { o = {kind:'arrow', mat:mat(it.color, {roughness:.4})}; o.node = new T.Group(); world.add(o.node); objs.set(it.id, o); o.cur = {from:[...it.from], to:[...it.to]}; o.built = null; }
      o.goal = {from:it.from, to:it.to}; o.mat.color.set(it.color);
      if (o.directed !== it.directed) o.built = false;
      o.directed = it.directed;
    } else {
      if (!o || o.text !== it.tag) { if (o) removeEntry(o); o = {kind:'flagz', text:it.tag}; o.node = flag(it.tag); o.node.position.set(it.x, 0, it.z); world.add(o.node); objs.set(it.id, o); }
      const to = new T.Vector3(it.x, 0, it.z);
      if (!o.to || o.to.distanceTo(to) > .001) { o.from = o.node.position.clone(); o.to = to; o.t = 0; o.arc = 0; }
    }
  }
  function buildArrow(o){
    for (const c of [...o.node.children]) { o.node.remove(c); if (c.geometry !== coneGeo) c.geometry.dispose(); }
    const [ax, az] = o.cur.from, [bx, bz] = o.cur.to, dx = bx - ax, dz = bz - az, L = Math.hypot(dx, dz);
    if (L < 1.15) return;
    const ux = dx / L, uz = dz / L;
    const a = new T.Vector3(ax + ux * .55, .34, az + uz * .55), b = new T.Vector3(bx - ux * .78, .34, bz - uz * .78);
    const mid = new T.Vector3((a.x + b.x) / 2, .34 + Math.min(1.3, L * .2), (a.z + b.z) / 2);
    const curve = new T.QuadraticBezierCurve3(a, mid, b);
    const tube = mesh(new T.TubeGeometry(curve, 18, .045, 6, false), o.mat);
    o.node.add(tube);
    if (o.directed === false) return;
    const tan = curve.getTangent(1), head = mesh(coneGeo, o.mat);
    head.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), tan); head.position.copy(b).addScaledVector(tan, .1);
    o.node.add(head);
  }
  function flag(text){
    const g = new T.Group();
    const pole = mesh(new T.CylinderGeometry(.03, .03, .9, 6), mat(0x7a5a3a)); pole.position.y = .45; g.add(pole);
    const s = sprite(text, 'flag'); s.position.set(0, 1.08, 0); g.add(s);
    const base = mesh(new T.CylinderGeometry(.12, .15, .08, 10), mat(0x7a5a3a)); base.position.y = .04; g.add(base);
    return g;
  }
  function celebrate(){
    if (reduce) return;
    B.vy = 4.2; B.spin = 1;
    const cols = [0x00a862, 0x2f6fed, 0xf08a24, 0xffd66b, 0xff93b8];
    for (let i = 0; i < 70; i++) {
      const m = new T.Mesh(new T.BoxGeometry(.12, .04, .2), new T.MeshBasicMaterial({color:cols[i % cols.length]}));
      m.position.set((Math.random() - .5) * 2, 3 + Math.random(), (Math.random() - .5) * 2);
      m.userData.v = new T.Vector3((Math.random() - .5) * 7, 4 + Math.random() * 4, (Math.random() - .5) * 5);
      m.userData.r = new T.Vector3(Math.random() * 8, Math.random() * 8, 0); m.userData.life = 2.6;
      sc.add(m); confetti.push(m);
    }
  }
  function pruneCaches(){
    const inUse = new Set([tileGeo]);
    sc.traverse(({geometry, material}) => {
      if (geometry) inUse.add(geometry);
      if (material?.map) inUse.add(material.map);
    });
    for (const [key, {t}] of tex) {
      if (!inUse.has(t)) { t.dispose(); tex.delete(key); }
    }
    for (const [key, geometry] of geoCache) {
      if (!inUse.has(geometry)) { geometry.dispose(); geoCache.delete(key); sharedGeometries.delete(geometry); }
    }
  }
  function clear(){
    objs.forEach(removeEntry);
    objs.clear();
    for (const tile of tiles.values()) world.remove(tile);
    tiles.clear();
    confetti.forEach(removeNode);
    confetti.length = 0;
    pruneCaches();
  }
  const view = {th:-.42, ph:.36, fit:10, cy:2, r:14};
  function setView(v){ view.fit = v.r * .7; }

  /* 매 프레임 */
  const ease = t => t < .5 ? 4*t*t*t : 1 - (-2*t + 2) ** 3 / 2;
  let last = null, time = 0, drag = null, animationFrame = null;
  let inViewport = typeof IntersectionObserver !== "function";
  const canRender = () => inViewport && !document.hidden && !controller.signal.aborted;
  function syncVisibility(){
    if (canRender()) {
      if (animationFrame === null) animationFrame = requestAnimationFrame(frame);
    } else {
      if (animationFrame !== null) cancelAnimationFrame(animationFrame);
      animationFrame = null;
      last = null;
    }
  }
  function frame(now){
    animationFrame = null;
    if (!canRender()) { last = null; return; }
    const dt = last === null ? 1 / 60 : Math.max(0, Math.min(.05, (now - last) / 1000));
    last = now;
    time += dt;
    for (const o of objs.values()) {
      if (o.to) {
        o.t = reduce ? 1 : Math.min(1, o.t + dt / .42);
        const e = ease(o.t);
        o.node.position.lerpVectors(o.from, o.to, e);
        if (o.arc) o.node.position.y += Math.sin(Math.PI * e) * o.arc;
      }
      if (o.kind === 'doll') {
        const k = o.node.scale.x + (o.ts - o.node.scale.x) * (reduce ? 1 : .15); o.node.scale.setScalar(k);
        o.lift += ((o.open ? 1 : 0) - o.lift) * (reduce ? 1 : .15);
        const tp = o.node.userData.top; tp.position.y = .78 + o.lift * .75; tp.position.x = o.lift * .3; tp.rotation.z = -o.lift * .55;
        o.node.userData.body.emissive.copy(o.node.userData.body.color).multiplyScalar(o.pk ? .28 + .22 * Math.sin(time * 7) : 0);
      }
      if (o.kind === 'node') {
        const k = o.node.scale.x + ((o.sz || 1) - o.node.scale.x) * (reduce ? 1 : .15);
        o.node.scale.setScalar(k); o.node.position.y += .18 * k;
        o.node.material.color.lerp(o.tc, .18);
        o.node.material.emissive.copy(o.node.material.color).multiplyScalar(o.glow * (.7 + .3 * Math.sin(time * 6)) + (o.pk ? .28 + .22 * Math.sin(time * 7) : 0));
        o.lab.position.set(o.node.position.x, o.node.position.y + .18 * k + .45, o.node.position.z);
        o.lab.scale.copy(o.lab.userData.base).multiplyScalar(.6 + .4 * k);
      }
      if (o.kind === 'arrow') {
        const g = o.goal, c = o.cur, f = reduce ? 1 : .16; let moved = false;
        for (const key of ['from', 'to']) for (const i of [0, 1]) { const d = g[key][i] - c[key][i]; if (Math.abs(d) > .002) { c[key][i] += d * f; moved = true; } else c[key][i] = g[key][i]; }
        if (moved || !o.built) { buildArrow(o); o.built = true; }
      }
      if (o.kind === 'bar') {
        const s = o.node.scale; s.y += (o.h - s.y) * (reduce ? 1 : .18);
        o.node.position.y += s.y / 2;
        o.node.material.color.lerp(o.tc, .18);
        o.node.material.emissive.copy(o.node.material.color).multiplyScalar(o.glow * (.7 + .3 * Math.sin(time * 6)) + (o.pk ? .28 + .22 * Math.sin(time * 7) : 0));
        if (o.lab && o.lp) { o.lab.position.x = o.node.position.x; o.lab.position.z = o.node.position.z; o.lab.position.y += (o.node.position.y + s.y / 2 + .5 - o.lab.position.y) * .3; }
      } else if (o.kind === 'cube') {
        o.node.material.color.lerp(o.tc, .18);
        o.node.material.emissive.copy(o.node.material.color).multiplyScalar(o.pk ? .28 + .22 * Math.sin(time * 7) : 0);
      }
      if ((o.kind === 'big' || o.kind === 'tag') && o.pop < 1) {
        o.pop = Math.min(1, o.pop + dt * 3.5); const k = reduce ? 1 : 1 + Math.sin(o.pop * Math.PI) * .35;
        o.node.scale.copy(o.node.userData.base).multiplyScalar(k);
      }
      if (o.kind === 'tag' && !reduce) o.node.position.y += Math.sin(time * 2 + o.node.position.x) * .002;
    }
    /* 로봇 걷기 */
    const dx = B.tx - bot.position.x, dz = B.tz - bot.position.z, dist = Math.hypot(dx, dz);
    const step = Math.min(dist, dt * 6.5);
    if (dist > .02) { bot.position.x += dx / dist * step; bot.position.z += dz / dist * step; }
    const moving = dist > .08;
    B.vy -= dt * 14; B.y = Math.max(0, B.y + B.vy * dt); if (B.y === 0) B.vy = Math.max(0, B.vy);
    bot.position.y = B.y + (moving && !reduce ? Math.abs(Math.sin(time * 14)) * .12 : 0) + (reduce ? 0 : Math.sin(time * 2.4) * .03);
    let face = Math.atan2(cam.position.x - bot.position.x, cam.position.z - bot.position.z) * .6;
    if (moving) face = Math.atan2(dx, dz);
    else if (B.look != null && typeof B.look === 'object') face = Math.atan2(B.look.x, B.look.z) + Math.sin(time * 3) * .05;
    else if (B.look != null && B.act !== 'idle') face = Math.PI + Math.atan2(B.look - bot.position.x, 2.7) * .4 + Math.sin(time * 3) * .05;
    if (B.spin > 0) { B.spin = Math.max(0, B.spin - dt * 1.2); face += (1 - B.spin) * Math.PI * 4; }
    let dr = face - bot.rotation.y; dr = Math.atan2(Math.sin(dr), Math.cos(dr)); bot.rotation.y += dr * Math.min(1, dt * 10);
    if (B.shake > 0) { B.shake = Math.max(0, B.shake - dt * 1.3); head.rotation.y = Math.sin(time * 26) * .35 * B.shake; } else head.rotation.y *= .9;
    head.rotation.x = B.act === 'read' ? .18 : 0;
    const up = B.act === 'swap' || B.act === 'print' || B.spin > 0;
    arms.forEach((a, i) => { const sd = i ? 1 : -1; const tgt = up ? 2.4 * sd : moving ? .25 * sd + Math.sin(time * 14 + i * Math.PI) * .4 : .25 * sd; a.rotation.z += (tgt - a.rotation.z) * .2; });
    B.blink -= dt; const bl = B.blink < .12 ? .15 : 1; if (B.blink < 0) B.blink = 2 + Math.random() * 3;
    eyes.forEach(e => e.scale.y = 1.5 * bl);
    bubble.position.y = 2.25 + Math.sin(time * 5) * .05;
    /* 꽃가루 */
    for (let i = confetti.length - 1; i >= 0; i--) {
      const m = confetti[i], u = m.userData; u.life -= dt;
      u.v.y -= 9 * dt; u.v.multiplyScalar(.985); m.position.addScaledVector(u.v, dt); m.rotation.x += u.r.x * dt; m.rotation.y += u.r.y * dt;
      if (u.life < 0 || m.position.y < -3) { removeNode(m); confetti.splice(i, 1); }
    }
    /* 구름, 섬 흔들림 */
    if (!reduce) {
      for (const c of clouds) { c.position.x += dt * .35; if (c.position.x > 30) c.position.x = -30; }
      world.position.y = Math.sin(time * .8) * .06;
      if (island) island.children.forEach(ch => { if (ch.userData.float != null) ch.position.y += Math.sin(time + ch.userData.float) * .002; });
    }
    /* 카메라 */
    view.r += (Math.max(11, view.fit * 1.35) - view.r) * .06;
    const th = view.th + (drag || reduce ? 0 : Math.sin(time * .25) * .06);
    cam.position.set(view.r * Math.sin(th) * Math.cos(view.ph), view.cy + view.r * Math.sin(view.ph), view.r * Math.cos(th) * Math.cos(view.ph));
    cam.lookAt(0, view.cy, 0);
    R.render(sc, cam);
    syncVisibility();
  }
  const fit = () => { const w = host.clientWidth, h = host.clientHeight; if (!w || !h) return; R.setSize(w, h, false); cam.aspect = w / h; cam.fov = w / h < 1 ? 50 : 38; cam.updateProjectionMatrix(); };
  const ro = new ResizeObserver(fit); ro.observe(host); fit();
  const cv = R.domElement;
  const listen = (target, name, fn) => target.addEventListener(name, fn, {signal:controller.signal});
  listen(cv, 'pointerdown', e => {
    if (drag || !e.isPrimary || e.button !== 0) return;
    drag = {id:e.pointerId, x:e.clientX, y:e.clientY, th:view.th, ph:view.ph, m:e.pointerType === 'mouse'};
    cv.setPointerCapture(e.pointerId);
    cv.style.cursor = 'grabbing';
  });
  listen(cv, 'pointermove', e => {
    if (drag?.id !== e.pointerId) return;
    view.th = drag.th - (e.clientX - drag.x) * .008;
    if (drag.m) view.ph = Math.max(.08, Math.min(1.2, drag.ph + (e.clientY - drag.y) * .005));
  });
  const end = e => { if (drag?.id === e.pointerId) { drag = null; cv.style.cursor = 'grab'; } };
  const ray = new T.Raycaster(), ndc = new T.Vector2();
  function hitId(e){
    if (!pickIds) return null;
    const r = cv.getBoundingClientRect();
    if (!r.width || !r.height) return null;
    ndc.set((e.clientX - r.left) / r.width * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(ndc, cam);
    const cands = [];
    for (const [id, o] of objs) {
      if (!pickIds.has(id)) continue;
      for (const n of [o.node, o.lab]) if (n) { n.traverse(c => { c.userData.pid = id; }); cands.push(n); }
    }
    const h = ray.intersectObjects(cands, true)[0];
    return h ? h.object.userData.pid : null;
  }
  listen(cv, 'pointerup', e => {
    const click = drag?.id === e.pointerId && Math.hypot(e.clientX - drag.x, e.clientY - drag.y) < 6;
    end(e);
    if (click && onPick) { const id = hitId(e); if (id != null) onPick(id); }
  });
  listen(cv, 'pointermove', e => { if (!drag && pickIds) cv.style.cursor = hitId(e) != null ? 'pointer' : 'grab'; });
  listen(cv, 'pointercancel', end);
  listen(cv, 'lostpointercapture', end);
  listen(document, 'visibilitychange', syncVisibility);
  const intersection = inViewport ? null : new IntersectionObserver(([entry]) => {
    inViewport = Boolean(entry?.isIntersecting && entry.intersectionRatio > 0);
    syncVisibility();
  });
  intersection?.observe(host);
  buildIsland(9);
  syncVisibility();
  function dispose(){
    controller.abort();
    syncVisibility();
    ro.disconnect();
    intersection?.disconnect();
    setPick(null);
    clear();
    const geometries = new Set(sharedGeometries), materials = new Set();
    sc.traverse(({geometry, material}) => {
      if (geometry) geometries.add(geometry);
      for (const entry of [].concat(material || [])) materials.add(entry);
    });
    tileMats.forEach(material => materials.add(material));
    geometries.forEach(geometry => geometry.dispose());
    materials.forEach(material => material.dispose());
    tex.forEach(({t: texture}) => texture.dispose());
    sun.shadow.dispose?.();
    R.dispose();
  }
  return {set, clear, view:setView, setPick, nope, dispose};
}
