import * as T from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { createEnvironment, createRobot, createStage, createStageTip, faceTex, fitPoints, lin, wrappedFaceTex } from './stage3d.js';
import { cleanFocus, extentOf, faceAngle, faceLabels, islandOf, robotSpot, silhouette, textUnits, union } from './focus.js';

/* ---------- three.js 장면: 떠 있는 섬과 도우미 로봇 ---------- */
export function createScene(host, canvas){
  const controller = new AbortController();
  const { R, sc, cam, controls, sun } = createStage(canvas);
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* 도우미: 둥근 상자, 재질 */
  const sharedGeometries = new Set();
  const mat = (c, o = {}) => new T.MeshStandardMaterial({color:lin(c), roughness:.62, metalness:.02, ...o});
  const geoCache = new Map();
  function rbox(w, h, d, r = .14){
    const k = [w, h, d, r].map(v => v.toFixed(2)).join();
    if (geoCache.has(k)) return geoCache.get(k);
    r = Math.min(r, w / 2 - .01, h / 2 - .01, d / 2 - .01);
    const g = new RoundedBoxGeometry(w, h, d, 4, r);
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
  const environment = createEnvironment(sc, world, removeNode);
  let islandW = 9, islandD = 7.2, fixedExtent = null, fixedPoints = null;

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
    const t = new T.CanvasTexture(c); t.anisotropy = 4; t.encoding = T.sRGBEncoding;
    const r = {t, a:w/(h + 8)}; tex.set(k, r); return r;
  }
  function pill(x, l, t, w, h, r){ x.beginPath(); x.moveTo(l + r, t); x.arcTo(l + w, t, l + w, t + h, r); x.arcTo(l + w, t + h, l, t + h, r); x.arcTo(l, t + h, l, t, r); x.arcTo(l, t, l + w, t, r); x.closePath(); }
  function sprite(text, kind){
    const L = label(text, kind), s = new T.Sprite(new T.SpriteMaterial({map:L.t, depthWrite:false, depthTest:false, transparent:true, toneMapped:false}));
    const hh = kind === 'big' ? 1.05 : kind === 'flag' ? .5 : .62; s.scale.set(hh*L.a, hh, 1); s.userData.base = s.scale.clone(); s.renderOrder = 3; return s;
  }

  const valuePlane = new T.PlaneGeometry(1, 1);
  sharedGeometries.add(valuePlane);
  function setValueFace(object, value, color) {
    const text = String(value ?? '');
    const long = [...text].length > 4, wrapped = long && object.kind === 'cube';
    if (!text || (long && !wrapped && !(object.kind === 'node' && textUnits(text) <= 3.2))) {
      if (object.face) { removeNode(object.face); object.face = null; }
      return;
    }
    const lightInk = color.r * .2126 + color.g * .7152 + color.b * .0722 < .23;
    const key = (wrapped ? 'wrap|' : 'face|') + lightInk + '|' + text;
    if (!tex.has(key)) tex.set(key, { t: (wrapped ? wrappedFaceTex : faceTex)(text, lightInk) });
    if (!object.face) {
      const face = new T.Mesh(valuePlane, new T.MeshBasicMaterial({ transparent: true, depthWrite: false, toneMapped: false }));
      if (object.kind === 'node') {
        face.rotation.x = -Math.PI / 2;
        face.position.y = .183;
        face.scale.set(.88, .59, 1);
      } else if (object.kind === 'cube') {
        face.rotation.x = -Math.PI / 2;
        face.position.y = .465;
      } else {
        face.position.z = .463;
        face.scale.set(.8, .72, 1);
      }
      object.node.add(face);
      object.face = face;
    }
    const map = tex.get(key).t;
    if (object.face.material.map !== map) {
      object.face.material.map = map;
      object.face.material.needsUpdate = true;
    }
  }

  /* 도우미 로봇 '비트' */
  const { robot: bot, body, head, arms, legs, eyes, eyeMat, coreMat } = createRobot();
  const bubble = sprite('!', 'err'); bubble.visible = false; bot.add(bubble);
  bot.position.set(0, 0, 2.4); sc.add(bot);
  const B = {tx:0, tz:2.4, look:null, vy:0, y:0, act:'idle', actT:0, blink:2, spin:0, shake:0};

  /* 물체들 */
  const objs = new Map(), tiles = new Map(), confetti = [];
  const tileGeo = rbox(1.2, .16, 1.2, .07), tileMats = new Map();
  const tileMat = c => { if (!tileMats.has(c)) tileMats.set(c, mat(c)); return tileMats.get(c); };
  const BASE = '#9aa5ae';
  let pickIds = null, onPick = null, hovered = null, hoverCache = null;
  function setPick(ids, cb){ pickIds = ids ? new Set(ids) : null; onPick = cb || null; for (const [id, o] of objs) o.pk = !!(pickIds && pickIds.has(id)); host.classList.toggle('picking', !!pickIds); hoverCache = null; wake(); }
  function nope(){ B.shake = 1; }

  const CREAM = 0xf6f0e4;
  function set(items, meta = {}){
    hovered = null;
    hoverCache = null;
    wake();
    tip.hide();
    const keep = new Set(), slots = new Map();
    let minX = 0, maxX = 0, minZ = 0, maxZ = 0, topY = 2, barTop = 0;
    /* 블록은 발판 위에 빈틈없이 쌓는다. 이름표는 그 칸의 맨 위에 붙인다 */
    const CUBE = .9, TILE = .16, idxOf = it => Math.max(0, Math.round((it.y - .5) / 1.05));
    const colTop = new Map(), key = x => x.toFixed(2);
    for (const it of items) {
      if (it.free || it.node || it.arrow || it.flag || it.doll) continue;
      if (!it.tag && !it.bar) colTop.set(key(it.x), Math.max(colTop.get(key(it.x)) || TILE, TILE + (idxOf(it) + 1) * CUBE));
      if (it.bar) { colTop.set(key(it.x), Math.max(colTop.get(key(it.x)) || 0, it.h + TILE)); barTop = Math.max(barTop, it.h + TILE); }
    }
    /* 격자 칸(납작한 블록)과 같은 자리에 뜬 짧은 이름표는 칸 윗면 숫자로 옮겨 이름표가 겹치지 않게 한다 */
    const { topText, onFace } = faceLabels(items);
    /* 이름 깃발은 물체 앞 바닥에 낮게 꽂아 앞면 숫자를 가리지 않는다. 앞으로 나온 물체가 있으면 그 앞에 꽂는다 */
    const flagZ = it => Math.max(1.4, ...items.filter(o => !o.tag && !o.arrow && !o.flag && (o.z || 0) > .8 && (o.z || 0) < 2.4 && Math.abs(o.x - it.x) < .5).map(o => o.z + 1)) + (-.8 - it.y) * .9;
    for (const it of items) {
      if (onFace.has(it)) continue;
      keep.add(it.id);
      if (!it.arrow) { minX = Math.min(minX, it.x); maxX = Math.max(maxX, it.x); }
      const iz = it.z || 0; minZ = Math.min(minZ, iz); maxZ = Math.max(maxZ, iz);
      if (it.doll) topY = Math.max(topY, 1.15 * (it.s || 1) + .6);
      if (it.node || it.arrow || it.flag || it.doll) { placeRing(it); continue; }
      let o = objs.get(it.id);
      const kind = it.tag ? (it.big ? 'big' : it.y < 0 ? 'flag' : 'tag') : it.bar ? 'bar' : 'cube';
      if (!o) {
        o = {kind, node:null};
        if (kind === 'flag') { o.node = flag(it.tag); o.node.position.set(it.x, 0, flagZ(it) + iz); }
        else if (kind === 'big' || kind === 'tag') { o.node = sprite(it.tag, kind); o.node.position.set(it.x, it.y, iz); o.pop = 0; }
        else {
          const c = it.color === BASE && it.bar ? CREAM : it.color;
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
      else if (kind === 'tag' || kind === 'big') { const top = kind === 'big' && barTop ? barTop : colTop.get(key(it.x)); ty = top != null ? top + (kind === 'big' ? 1.05 : .62) + (kind === 'big' && items.some(o => o.tag && !o.big && key(o.x) === key(it.x)) ? .75 : 0) : kind === 'big' && barTop ? barTop + 1.3 : kind === 'big' ? TILE + .9 : it.y; topY = Math.max(topY, ty + .6); }
      if (kind === 'big' && !barTop && !it.free) slots.set(key(it.x), {x:it.x, c:'#00a862'});
      const tz = kind === 'flag' ? flagZ(it) + iz : iz;
      const to = new T.Vector3(it.x, kind === 'cube' ? (it.free ? it.y - .5 + .44 * (it.sy || 1) : TILE + CUBE/2 + idxOf(it) * CUBE) : ty, tz);
      if (kind === 'cube') o.node.scale.set(it.sx || 1, it.sy || 1, it.sz || 1);
      if (!o.to || o.to.distanceTo(to) > .001) { o.from = o.node.position.clone(); o.to = to; o.t = 0; o.arc = Math.abs(o.from.x - to.x) > .6 && (kind === 'bar' || kind === 'cube') ? 1.4 : 0; }
      if (kind === 'bar') {
        if (o.lab && o.val !== it.val) { const L = label(String(it.val), 'tag'); o.lab.material.map = L.t; o.lab.scale.set(.62*L.a, .62, 1); o.lab.userData.base = o.lab.scale.clone(); o.val = it.val; }
        o.h = it.h; o.tc = lin(it.color === BASE ? CREAM : it.color);
        setValueFace(o, it.val, o.tc);
        o.glow = it.color === BASE ? 0 : .35;
        if (o.lab) o.lp = new T.Vector3(it.x, it.h + .55, 0);
        slots.set(it.x.toFixed(2), {x:it.x, c:it.color});
        topY = Math.max(topY, it.h);
      }
      if (kind === 'cube') {
        o.val = topText.get(it.id);
        setValueFace(o, o.val, lin(it.color));
        if (o.face) { const a = [...String(o.val)].length > 4 ? 1 : 1.5, fw = Math.min(.88 * (it.sx || 1), .88 * (it.sz || 1) * a) * (a === 1 ? .98 : .86); o.face.scale.set(fw / (it.sx || 1), fw / a / (it.sz || 1), 1); }
      }
      if (kind === 'cube' && it.free) { o.tc = lin(it.color); if (!it.notile && !it.z) slots.set(it.x.toFixed(2), {x:it.x, c:BASE}); topY = Math.max(topY, it.y + (it.sy || 1) * .88); }
      else if (kind === 'cube') { o.tc = lin(it.color); slots.set(it.x.toFixed(2), {x:it.x, c:BASE}); topY = Math.max(topY, TILE + (idxOf(it) + 1) * CUBE); }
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
    /* 로봇은 배열이나 그래프 앞을 가리지 않도록 옆에서 안내한다. */
    const act = meta.act || 'idle';
    const focus = cleanFocus(meta.focus);
    const spot = robotSpot(items, meta, { minX, maxX, minZ, maxZ, topY });
    /* 문제 풀이에서는 로봇이 안내자라 작게, 0단계에서는 주인공이라 크게 선다 */
    bot.scale.setScalar(meta.aside ? .6 : .78);
    B.tx = spot.x; B.tz = spot.z; B.look = spot.look;
    /* 섬과 전체 보기 범위: 문제 전체 단계 범위(setExtent)가 있으면 그것으로 고정해 단계마다 흔들리지 않게 한다 */
    const here = union({ minX, maxX, minZ, maxZ, topY }, { minX: B.tx - .7, maxX: B.tx + .7, minZ: B.tz - .65, maxZ: B.tz + .65, topY: 2.85 });
    const frameExt = fixedExtent ? union(fixedExtent, here) : here;
    ({ w: islandW, d: islandD } = islandOf(frameExt, { x: B.tx, z: B.tz }));
    environment.fit(islandW, islandD);
    const shadowSize = Math.max(islandW, islandD) / 2 + 3;
    Object.assign(sun.shadow.camera, { left: -shadowSize, right: shadowSize, top: shadowSize, bottom: -shadowSize, near: 1, far: 100 });
    sun.shadow.camera.updateProjectionMatrix();

    outline = fixedPoints ?? silhouette([{ items, meta }]);
    cameraFocus = spot ? spot.look : typeof focus === 'number' ? { x: focus, z: 0 } : focus;
    if (!cameraMoved) aim();
    B.act = act; B.actT = 0;
    if (act === 'swap' || act === 'print') B.vy = reduce ? 0 : 3.2;
    if (act === 'err') B.shake = 1;
    bubble.visible = act === 'err';
    coreMat.color.copy(lin(act === 'err' ? 0xe5484d : act === 'swap' ? 0xf08a24 : act === 'read' ? 0x63b9ff : 0xff6a2b));
    coreMat.emissive.copy(coreMat.color);
    eyeMat.color.copy(lin(act === 'err' ? 0xff8a8a : 0x8ff4ff));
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
      o.ts = it.s || 1; o.open = !!it.open; o.node.userData.body.color.copy(lin(it.color || '#ffb37f'));
    } else if (it.node) {
      if (!o || o.kind !== 'node') {
        if (o) { removeEntry(o); }
        o = {kind:'node'}; o.node = mesh(nodeGeo, mat(CREAM)); o.node.position.set(it.x, 4, it.z);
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
      o.sz = it.small ? .62 : it.big ? 1.5 : 1;
      o.tc = lin(it.color === BASE ? CREAM : it.color);
      setValueFace(o, it.val, o.tc);
      o.glow = it.color === BASE || it.color === '#00a862' ? 0 : .35;
    } else if (it.arrow) {
      if (!o) { o = {kind:'arrow', mat:mat(it.color, {roughness:.4})}; o.node = new T.Group(); world.add(o.node); objs.set(it.id, o); o.cur = {from:[...it.from], to:[...it.to]}; o.built = null; }
      o.goal = {from:it.from, to:it.to}; o.mat.color.copy(lin(it.color));
      if (o.directed !== it.directed) o.built = false;
      if (o.flat !== !!it.flat) o.built = false;
      o.directed = it.directed; o.flat = !!it.flat;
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
    const ux = dx / L, uz = dz / L, pad = o.flat ? .25 : 0; // flat: 큰 원판(big)을 잇는 낮은 선
    const a = new T.Vector3(ax + ux * (.55 + pad), .34, az + uz * (.55 + pad)), b = new T.Vector3(bx - ux * (.78 + pad), .34, bz - uz * (.78 + pad));
    const mid = new T.Vector3((a.x + b.x) / 2, .34 + (o.flat ? Math.min(.5, L * .07) : Math.min(1.3, L * .2)), (a.z + b.z) / 2);
    const curve = new T.QuadraticBezierCurve3(a, mid, b);
    const tube = mesh(new T.TubeGeometry(curve, 18, .08, 8, false), o.mat);
    o.node.add(tube);
    if (o.directed === false) return;
    const tan = curve.getTangent(1), head = mesh(coneGeo, o.mat);
    head.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), tan); head.position.copy(b).addScaledVector(tan, .1);
    o.node.add(head);
  }
  function flag(text){
    const g = new T.Group();
    const pole = mesh(new T.CylinderGeometry(.03, .03, .4, 6), mat(0x7a5a3a)); pole.position.y = .2; g.add(pole);
    const s = sprite(text, 'flag'); s.position.set(0, .5, 0); g.add(s);
    const base = mesh(new T.CylinderGeometry(.12, .15, .08, 10), mat(0x7a5a3a)); base.position.y = .04; g.add(base);
    return g;
  }
  /* 꽃가루 조각은 지오메트리 하나와 색 다섯 개를 함께 쓴다 */
  const confettiGeo = new T.BoxGeometry(.12, .04, .2);
  const confettiMats = [0x00a862, 0x2f6fed, 0xf08a24, 0xffd66b, 0xff93b8].map(color => new T.MeshBasicMaterial({color}));
  function celebrate(){
    if (reduce) return;
    B.vy = 4.2; B.spin = 1;
    for (let i = 0; i < 70; i++) {
      const m = new T.Mesh(confettiGeo, confettiMats[i % confettiMats.length]);
      m.position.set((Math.random() - .5) * 2, 3 + Math.random(), (Math.random() - .5) * 2);
      m.userData.v = new T.Vector3((Math.random() - .5) * 7, 4 + Math.random() * 4, (Math.random() - .5) * 5);
      m.userData.r = new T.Vector3(Math.random() * 8, Math.random() * 8, 0); m.userData.life = 2.6;
      sc.add(m); confetti.push(m);
    }
  }
  function pruneCaches(){
    const inUse = new Set([tileGeo, valuePlane]);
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
    fixedExtent = null; fixedPoints = null;
    objs.forEach(removeEntry);
    objs.clear();
    for (const tile of tiles.values()) world.remove(tile);
    tiles.clear();
    confetti.forEach(m => sc.remove(m));
    confetti.length = 0;
    pruneCaches();
  }
  const cameraOffset = new T.Vector3(-.22, .67, 1).normalize();
  let outline = [{ x: -4, z: -2, top: 3 }, { x: 4, z: 3, top: 3 }];
  let cameraFocus, destination, cameraMoved = false, follow = false;
  function aim(useFocus = follow, instant = false) {
    const focus = useFocus && cameraFocus;
    let target, pos;
    if (focus) {
      target = new T.Vector3(focus.x, 1, focus.z + .6);
      pos = target.clone().addScaledVector(cameraOffset, Math.max(14, 13 / cam.aspect));
    } else {
      /* 위쪽은 카메라 단추 자리(약 56px)를 비운다. 섬 가장자리는 조금 잘려도 된다 */
      const corners = outline.flatMap(({ x, z, top }) => [{ x, y: 0, z: z + .5 }, { x, y: top, z }]);
      ({ target, pos } = fitPoints(cam, cameraOffset, corners, { minDistance: 7.5, padTop: Math.min(.2, 56 / (host.clientHeight || 440)) }));
    }
    controls.maxDistance = Math.max(90, pos.distanceTo(target) * 1.3);
    if (instant || reduce) {
      controls.target.copy(target);
      cam.position.copy(pos);
      controls.update();
      destination = null;
    } else destination = { target, pos };
  }
  function overview() {
    cameraMoved = false;
    aim(false, true);
    wake();
  }
  function setFollow(enabled) {
    follow = enabled;
    cameraMoved = false;
    aim();
    wake();
  }
  /* 문제 전체 단계([{items, meta}])로 섬·카메라 범위를 한 번 정한다. null이면 단계마다 계산 */
  function setExtent(frames) {
    fixedExtent = frames?.length ? extentOf(frames) : null;
    fixedPoints = frames?.length ? silhouette(frames) : null;
  }
  function setView(v) {
    const width = Math.max(4, (v?.r ?? 14) * .28);
    outline = [-width, width].flatMap(x => [-2, 3].map(z => ({ x, z, top: 3 })));
    cameraFocus = null;
    cameraMoved = false;
    aim(false, true);
    wake();
  }
  function stopTracking() {
    cameraMoved = true;
    destination = null;
  }

  /* 매 프레임 */
  const ease = t => t < .5 ? 4*t*t*t : 1 - (-2*t + 2) ** 3 / 2;
  let last = null, time = 0, pressed = null, animationFrame = null;
  let inViewport = typeof IntersectionObserver !== "function";
  /* 바뀔 때만 그린다: 단계·카메라·마우스 변화가 있으면 잠깐 깨어 있고, 움직임이 끝나면 멈춘다 */
  let awakeUntil = 0;
  const canRender = () => inViewport && !document.hidden && !controller.signal.aborted && performance.now() < awakeUntil;
  function wake(seconds = 2.5){
    awakeUntil = Math.max(awakeUntil, performance.now() + seconds * 1000);
    syncVisibility();
  }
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
        o.node.material.emissive.copy(o.node.material.color).multiplyScalar(o.glow * (.7 + .3 * Math.sin(time * 6)) + (o.pk ? .28 + .22 * Math.sin(time * 7) : 0) + (o === hovered ? .22 : 0));
        o.lab.position.set(o.node.position.x, o.node.position.y + .18 * k + .45, o.node.position.z);
        o.lab.scale.copy(o.lab.userData.base).multiplyScalar(.6 + .4 * k);
        o.lab.visible = !o.face || cam.position.y < o.node.position.y + 4;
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
        o.node.material.emissive.copy(o.node.material.color).multiplyScalar(o.glow * (.7 + .3 * Math.sin(time * 6)) + (o.pk ? .28 + .22 * Math.sin(time * 7) : 0) + (o === hovered ? .22 : 0));
        if (o.face) {
          /* 숫자 판은 막대의 자식이라 막대 높이(s.y)만큼 같이 늘어난다. 세로 배율을 되돌려 글자 비율(3:2)을 지킨다. */
          /* 아래쪽 .14는 발판에 가려지므로 보이는 부분의 가운데에 쓴다. 낮은 막대는 위에 이름표로 보여 준다. */
          const shown = s.y - .14, faceH = Math.min(.54, shown * .95);
          o.face.scale.set(faceH * 1.5, faceH / Math.max(s.y, .01), 1);
          o.face.position.y = .07 / Math.max(s.y, .01);
          o.face.visible = shown >= .36 && cam.position.z > o.node.position.z + 1;
        }
        if (o.lab) o.lab.visible = !o.face?.visible;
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
    const step = Math.min(dist, reduce ? dist : dt * 6.5);
    if (dist > .02) { bot.position.x += dx / dist * step; bot.position.z += dz / dist * step; }
    const moving = dist > .08;
    B.vy -= dt * 14; B.y = Math.max(0, B.y + B.vy * dt); if (B.y === 0) B.vy = Math.max(0, B.vy);
    bot.position.y = B.y + (moving && !reduce ? Math.abs(Math.sin(time * 14)) * .12 : 0) + (reduce ? 0 : Math.sin(time * 2.4) * .03);
    let face = Math.atan2(cam.position.x - bot.position.x, cam.position.z - bot.position.z) * .6;
    if (moving) face = Math.atan2(dx, dz);
    else if (B.look != null && typeof B.look === 'object') { const toward = faceAngle(bot.position, B.look); if (toward != null) face = toward + Math.sin(time * 3) * .05; }
    else if (B.look != null && B.act !== 'idle') face = Math.PI + Math.atan2(B.look - bot.position.x, 2.7) * .4 + Math.sin(time * 3) * .05;
    if (B.spin > 0) { B.spin = Math.max(0, B.spin - dt * 1.2); face += (1 - B.spin) * Math.PI * 4; }
    let dr = face - bot.rotation.y; dr = Math.atan2(Math.sin(dr), Math.cos(dr)); bot.rotation.y += dr * Math.min(1, dt * 10);
    if (B.shake > 0) { B.shake = Math.max(0, B.shake - dt * 1.3); head.rotation.y = Math.sin(time * 26) * .35 * B.shake; } else head.rotation.y *= .9;
    head.rotation.x = B.act === 'read' ? .18 : 0;
    const up = B.act === 'swap' || B.act === 'print' || B.spin > 0;
    arms.forEach((a, i) => { const sd = i ? 1 : -1; const tgt = up ? 2.4 * sd : moving ? .25 * sd + Math.sin(time * 14 + i * Math.PI) * .4 : .25 * sd; a.rotation.z += (tgt - a.rotation.z) * .2; });
    B.blink -= dt; const bl = B.blink < .12 ? .15 : 1; if (B.blink < 0) B.blink = 2 + Math.random() * 3;
    eyes.forEach(e => { e.scale.y = reduce ? 1 : bl; });
    legs.forEach((leg, i) => {
      leg.rotation.x = moving && !reduce ? Math.sin(time * 14 + i * Math.PI) * .5 : 0;
    });
    body.position.y = reduce ? 0 : Math.sin(time * 1.7) * .03;
    bubble.position.y = 3.75 + (reduce ? 0 : Math.sin(time * 5) * .05);
    /* 꽃가루 */
    for (let i = confetti.length - 1; i >= 0; i--) {
      const m = confetti[i], u = m.userData; u.life -= dt;
      u.v.y -= 9 * dt; u.v.multiplyScalar(.985); m.position.addScaledVector(u.v, dt); m.rotation.x += u.r.x * dt; m.rotation.y += u.r.y * dt;
      if (u.life < 0 || m.position.y < -3) { sc.remove(m); confetti.splice(i, 1); }
    }
    if (!reduce) environment.moveClouds(dt);
    if (destination) {
      const factor = 1 - Math.exp(-dt * 8);
      controls.target.lerp(destination.target, factor);
      cam.position.lerp(destination.pos, factor);
      if (cam.position.distanceToSquared(destination.pos) < .0001) destination = null;
    }
    controls.update();
    R.render(sc, cam);
    const busy = pickIds || confetti.length || destination || dist > .02 || B.y > 0 || B.spin > 0 || B.shake > 0
      || [...objs.values()].some(o => o.to && o.t < 1);
    if (busy) awakeUntil = Math.max(awakeUntil, performance.now() + 600);
    syncVisibility();
  }
  const fit = () => {
    const w = host.clientWidth, h = host.clientHeight;
    if (!w || !h) return;
    R.setSize(w, h, false);
    cam.aspect = w / h;
    cam.fov = w / h < 1 ? 46 : 36;
    cam.updateProjectionMatrix();
    if (!cameraMoved) aim(follow, true);
    wake(.5);
  };
  const ro = new ResizeObserver(fit); ro.observe(host); fit();
  const cv = R.domElement;
  const listen = (target, name, fn) => target.addEventListener(name, fn, { signal: controller.signal });
  listen(cv, 'wheel', stopTracking);
  controls.addEventListener('change', () => wake(1));
  listen(cv, 'pointerdown', e => {
    if (!e.isPrimary) { pressed = null; stopTracking(); return; }
    pressed = { id: e.pointerId, button: e.button, x: e.clientX, y: e.clientY };
  });
  const tip = createStageTip(host, canvas);
  const ray = new T.Raycaster(), ndc = new T.Vector2();
  let lastHover = -Infinity;
  /* 광선 검사 후보는 장면이 바뀔 때만 다시 모은다(set·setPick에서 비움) */
  function hoverTargets(candidates){
    if (hoverCache && hoverCache.key === candidates) return hoverCache.list;
    const list = [];
    for (const [id, o] of objs) {
      if (candidates ? !candidates.has(id) : o.val == null && !o.text) continue;
      for (const n of [o.node, o.lab]) if (n) { n.traverse(c => { c.userData.pid = id; }); list.push(n); }
    }
    hoverCache = { key: candidates, list };
    return list;
  }
  function hitId(e, candidates = null){
    const r = cv.getBoundingClientRect();
    if (!r.width || !r.height) return null;
    ndc.set((e.clientX - r.left) / r.width * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(ndc, cam);
    const cands = hoverTargets(candidates).filter(n => n.visible);
    const h = ray.intersectObjects(cands, true).find(hit => hit.object.visible);
    return h ? h.object.userData.pid : null;
  }
  listen(cv, 'pointerup', e => {
    const click = pressed?.id === e.pointerId && pressed.button === 0 && Math.hypot(e.clientX - pressed.x, e.clientY - pressed.y) < 6;
    pressed = null;
    if (click && onPick) { const id = hitId(e, pickIds); if (id != null) onPick(id); }
  });
  listen(cv, 'pointermove', e => {
    if (pressed?.id === e.pointerId && Math.hypot(e.clientX - pressed.x, e.clientY - pressed.y) >= 6) {
      pressed = null;
      stopTracking();
    }
    if (e.buttons) { hovered = null; tip.hide(); return; }
    if (e.timeStamp - lastHover < 40) return; // 마우스 이동마다가 아니라 0.04초에 한 번만 검사
    lastHover = e.timeStamp;
    const id = hitId(e, pickIds);
    const now = objs.get(id) ?? null;
    if (now !== hovered) wake(1);
    hovered = now;
    cv.style.cursor = pickIds && id != null ? 'pointer' : 'grab';
    const value = hovered?.val ?? hovered?.text;
    tip.show(value == null ? null : String(value), e);
  });
  listen(cv, 'pointercancel', () => { pressed = null; });
  listen(cv, 'pointerleave', () => { pressed = null; hovered = null; tip.hide(); });
  listen(document, 'visibilitychange', () => wake(1));
  const intersection = inViewport ? null : new IntersectionObserver(([entry]) => {
    inViewport = Boolean(entry?.isIntersecting && entry.intersectionRatio > 0);
    wake(1);
  });
  intersection?.observe(host);
  environment.fit(islandW, islandD);
  syncVisibility();
  function dispose(){
    controller.abort();
    syncVisibility();
    controls.dispose();
    tip.remove();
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
    geometries.add(confettiGeo);
    confettiMats.forEach(material => materials.add(material));
    geometries.forEach(geometry => geometry.dispose());
    materials.forEach(material => material.dispose());
    tex.forEach(({t: texture}) => texture.dispose());
    sun.shadow.dispose?.();
    R.dispose();
  }
  return {set, clear, view:setView, setExtent, setPick, nope, overview, setFollow, dispose};
}
