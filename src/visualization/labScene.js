import * as T from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';

/*
  자료구조 실험실 전용 3D 장면. 문제 풀이 화면의 scene.js와 따로 둔다.
  밝은 무대 위에 값이 새겨진 입체 블록, 굵은 관, 층 단, 큰 로봇을 그린다.
  무엇을 어디에 둘지는 실험실마다 view 함수(src/learning/lab/labViews.js)가 정하고, 여기서는 그 설명대로 그리고 움직이기만 한다.

  view = {
    platforms: [{ id, x, z, w, d, h, color }]   땅(y=0)부터 h 높이까지 서 있는 단
    plates:    [{ id, text, x, y, z }]          단 옆에 비스듬히 선 이름판 (예: "0층 · 맨 위")
    marks:     [{ id, text, x, y, z }]          앞을 보는 작은 글자판 (예: 칸 번호 "[3]")
    blocks:    [{ id, text, x, y, z, hot, tip }] 값 블록. y는 블록 바닥 높이, hot이면 주황
    pipes:     [{ id, from, to, hot, arch }]    두 블록(id)을 잇는 관. arch만큼 가운데를 들어 올려 다른 블록 위로 넘긴다
    bars:      [{ id, x, z, w, d, h, color, text, name }] 높이가 자라는 막대(경주). text는 막대 위, name은 막대 앞
    robot:     { x, y, z } | null               로봇이 설 자리
    focus:     { x, y, z } | null               카메라 따라가기가 다가갈 곳
    bounds:    { minX, maxX, minZ, maxZ, maxY }  전체 보기에 담을 범위
  }
*/

export const BLOCK = { w: 1.75, h: 1.15 };
const HOT = 0xff5a1f, CREAM = 0xf6f0e4, PIPE = 0x3f5f66, INK = '#26323a';
const FONT = '"Noto Sans KR", "Jua", system-ui, sans-serif';
// three 0.128은 색 값을 선형으로 받는다. 화면 출력은 sRGB이므로 sRGB 색을 선형으로 바꿔 넣어야 디자인한 색 그대로 보인다.
const lin = c => new T.Color(c).convertSRGBToLinear();

export function createLabScene(host, canvas) {
  const controller = new AbortController();
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const R = new T.WebGLRenderer({ canvas, antialias: true, alpha: true });
  R.setPixelRatio(Math.min(devicePixelRatio, 2));
  R.shadowMap.enabled = true; R.shadowMap.type = T.PCFSoftShadowMap;
  R.outputEncoding = T.sRGBEncoding;
  R.toneMapping = T.ACESFilmicToneMapping; R.toneMappingExposure = .95;

  const sc = new T.Scene();
  sc.fog = new T.Fog(lin(0x22384f), 60, 140); // 사이트 3D와 같은 어두운 남색 하늘(바탕은 CSS 그라데이션)
  const cam = new T.PerspectiveCamera(36, 1, .1, 400);
  const controls = new OrbitControls(cam, canvas);
  controls.enableDamping = true; controls.minDistance = 6; controls.maxDistance = 90; controls.maxPolarAngle = 1.38;

  sc.add(new T.HemisphereLight(0xeaf4ff, 0xc9b99a, .8));
  const sun = new T.DirectionalLight(0xfff3e2, 1.05);
  sun.position.set(-9, 22, 14); sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -.0004; sun.shadow.normalBias = .03; sun.shadow.radius = 4;
  sc.add(sun); sc.add(sun.target);
  const fill = new T.DirectionalLight(0xd6ecff, .28); fill.position.set(12, 8, -6); sc.add(fill);


  /* ---------- 글자 텍스처 ---------- */
  function canvasTex(w, h, draw) {
    const c = document.createElement('canvas'); c.width = w; c.height = h;
    draw(c.getContext('2d'), w, h);
    const t = new T.CanvasTexture(c); t.encoding = T.sRGBEncoding; t.anisotropy = 8; return t;
  }
  // 블록 앞면: 새긴 듯한 숫자. 앞면 비율(가로 > 세로)에 맞춰 그린다.
  function faceTex(text, hot) {
    return canvasTex(300, 200, (g, w, h) => {
      g.textAlign = 'center'; g.textBaseline = 'middle';
      const s = String(text);
      g.font = `700 ${s.length > 3 ? 104 : s.length > 2 ? 124 : 150}px ${FONT}`;
      g.fillStyle = hot ? 'rgba(120,30,0,.45)' : 'rgba(255,255,255,.9)'; g.fillText(s, w / 2 + 3, h / 2 + 10);
      g.fillStyle = hot ? '#ffffff' : INK; g.fillText(s, w / 2, h / 2 + 6);
    });
  }
  function chipTex(text, { bg = 'rgba(255,255,255,.88)', fg = '#24363a', font = 60, mono = true } = {}) {
    const probe = document.createElement('canvas').getContext('2d');
    const f = `${mono ? 600 : 700} ${font}px ${mono ? 'ui-monospace, Menlo, Consolas, monospace' : FONT}`;
    probe.font = f;
    const w = Math.ceil(probe.measureText(text).width) + 56, h = font + 40;
    const t = canvasTex(w, h, (g) => {
      g.fillStyle = bg; g.beginPath(); roundRect(g, 4, 4, w - 8, h - 8, (h - 8) / 2.6); g.fill();
      g.fillStyle = fg; g.font = f; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, w / 2, h / 2 + 3);
    });
    return { t, a: w / h };
  }
  function roundRect(g, x, y, w, h, r) { g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }

  function dispose(node) {
    node.parent?.remove(node);
    node.traverse(o => {
      if (o.geometry && !o.geometry.userData.shared) o.geometry.dispose();
      const ms = Array.isArray(o.material) ? o.material : o.material ? [o.material] : [];
      for (const m of ms) { m.map?.dispose(); if (!m.userData.shared) m.dispose(); }
    });
  }
  const shared = g => { g.userData.shared = true; return g; };

  /* ---------- 단·이름판·글자판 ---------- */
  const world = new T.Group(); sc.add(world);

  /* ---------- 사이트 3D와 같은 배경: 떠 있는 풀 섬, 나무와 돌, 구름 ---------- */
  const std = (c, o = {}) => new T.MeshStandardMaterial({ color: lin(c), roughness: .62, metalness: .02, ...o });
  const lump = (g, m, shadow = true) => { const o = new T.Mesh(g, m); o.castShadow = shadow; o.receiveShadow = true; return o; };
  let island = null, islandSig = '';
  function tree(x, z, k) {
    const g = new T.Group();
    const trunk = lump(new T.CylinderGeometry(.09 * k, .13 * k, .7 * k, 6), std(0x9a6b47)); trunk.position.y = .35 * k; g.add(trunk);
    const c1 = lump(new T.IcosahedronGeometry(.55 * k, 0), std(0x5fbf72, { flatShading: true })); c1.position.y = k; g.add(c1);
    const c2 = lump(new T.IcosahedronGeometry(.38 * k, 0), std(0x77cf84, { flatShading: true })); c2.position.set(.22 * k, 1.35 * k, .1 * k); g.add(c2);
    g.position.set(x, 0, z); return g;
  }
  function buildIsland(w, d) {
    const sig = w.toFixed(0) + 'x' + d.toFixed(0);
    if (island && sig === islandSig) return;
    if (island) dispose(island);
    islandSig = sig; island = new T.Group();
    const top = lump(new RoundedBoxGeometry(w, .5, d, 4, .24), std(0x9fdc8c)); top.position.y = -.25; island.add(top);
    const soil = lump(new RoundedBoxGeometry(w - .3, .9, d - .3, 4, .3), std(0xc79a6a)); soil.position.y = -.85; island.add(soil);
    const rock = lump(new T.ConeGeometry(Math.min(w, d) * .48, 3.2, 7, 1), std(0x9c8a7a, { flatShading: true }));
    rock.scale.set(w / Math.min(w, d), 1, d / Math.min(w, d)); rock.rotation.x = Math.PI; rock.position.y = -2.85; island.add(rock);
    for (const [x, z, k] of [[-w / 2 + .9, -d / 2 + .9, 1], [w / 2 - .9, -d / 2 + 1.1, .8], [w / 2 - .7, d / 2 - .8, .6], [-w / 2 + .8, d / 2 - .9, .7]]) island.add(tree(x, z, k));
    for (const [x, z] of [[-w / 2 + .6, d / 2 - .6 - 1.4], [w / 2 - 1.6, -d / 2 + .5], [-w / 2 + 1.8, -d / 2 + .4]]) { const b = lump(new T.DodecahedronGeometry(.28, 0), std(0xb8b2a8, { flatShading: true })); b.position.set(x, .12, z); island.add(b); }
    for (let i = 0; i < 9; i++) { const f = lump(new T.SphereGeometry(.07, 6, 4), std([0xffd36e, 0xff9fb2, 0xffffff][i % 3]), false); f.position.set((i * 1.37 % 1 - .5) * (w - 1), .03, (i % 2 ? 1 : -1) * (d / 2 - .35)); island.add(f); }
    world.add(island);
  }
  const clouds = [];
  for (let i = 0; i < 5; i++) {
    const c = new T.Group(), m = std(0xffffff, { roughness: 1 });
    for (let k = 0; k < 4; k++) { const b = new T.Mesh(new T.SphereGeometry(.7 + (k % 2) * .35, 10, 8), m); b.position.set(k * .8 - 1.2, (k % 2) * .25, (k % 3) * .2); c.add(b); }
    c.position.set(-26 + i * 13, 7 + (i % 3) * 2.4, -20 - (i % 2) * 6); c.scale.setScalar(1.1 + (i % 3) * .3);
    sc.add(c); clouds.push(c);
  }
  const platforms = new Map(), plates = new Map(), marks = new Map();
  function syncPlatforms(list = []) {
    const want = new Set();
    for (const p of list) {
      const key = p.id; want.add(key);
      const sig = [p.x, p.z, p.w, p.d, p.h, p.color].map(v => typeof v === 'number' ? v.toFixed(2) : v).join();
      const old = platforms.get(key);
      if (old && old.sig === sig) continue;
      if (old) dispose(old.node);
      const m = new T.Mesh(new RoundedBoxGeometry(p.w, p.h, p.d, 4, Math.min(.2, p.h / 2 - .01)), new T.MeshStandardMaterial({ color: lin(p.color), roughness: .85 }));
      m.position.set(p.x, p.h / 2, p.z); m.castShadow = true; m.receiveShadow = true; world.add(m);
      platforms.set(key, { sig, node: m });
    }
    for (const [k, v] of platforms) if (!want.has(k)) { dispose(v.node); platforms.delete(k); }
  }
  const plateBody = shared(new RoundedBoxGeometry(2.9, 1.05, .18, 3, .08));
  const plateMat = new T.MeshStandardMaterial({ color: lin(0x2f5a60), roughness: .5 }); plateMat.userData.shared = true;
  function syncPlates(list = []) {
    const want = new Set();
    for (const p of list) {
      want.add(p.id);
      let o = plates.get(p.id);
      if (!o || o.text !== p.text) {
        if (o) dispose(o.node);
        const g = new T.Group();
        const body = new T.Mesh(plateBody, plateMat); body.castShadow = true; g.add(body);
        const face = new T.Mesh(new T.PlaneGeometry(2.78, .93), new T.MeshStandardMaterial({ roughness: .7, map: canvasTex(360, 120, (c, w, h) => {
          c.fillStyle = '#fbfaf6'; c.beginPath(); roundRect(c, 0, 0, w, h, 22); c.fill();
          c.fillStyle = '#1d3b3f'; c.font = `700 ${p.text.length > 6 ? 54 : 62}px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(p.text, w / 2, h / 2 + 4);
        }) }));
        face.position.z = .095; g.add(face); g.rotation.x = -.62; world.add(g);
        o = { node: g, text: p.text }; plates.set(p.id, o);
      }
      o.node.position.set(p.x, p.y, p.z);
    }
    for (const [k, v] of plates) if (!want.has(k)) { dispose(v.node); plates.delete(k); }
  }
  function syncMarks(list = []) {
    const want = new Set();
    for (const m of list) {
      want.add(m.id);
      let o = marks.get(m.id);
      if (!o || o.text !== m.text) {
        if (o) dispose(o.node);
        const { t, a } = chipTex(m.text);
        const h = .6, node = new T.Mesh(new T.PlaneGeometry(h * a, h), new T.MeshBasicMaterial({ map: t, transparent: true, toneMapped: false }));
        world.add(node); o = { node, text: m.text }; marks.set(m.id, o);
      }
      o.node.position.set(m.x, m.y, m.z);
    }
    for (const [k, v] of marks) if (!want.has(k)) { dispose(v.node); marks.delete(k); }
  }

  /* ---------- 값 블록 ---------- */
  const blockGeo = shared(new RoundedBoxGeometry(BLOCK.w, BLOCK.h, BLOCK.w, 5, .2));
  const faceGeo = shared(new T.PlaneGeometry(BLOCK.w * .86, BLOCK.h * .9));
  const blocks = new Map(), leaving = [];
  const ease = t => t < .5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2;
  function syncBlocks(list = []) {
    const want = new Set();
    for (const b of list) {
      want.add(b.id);
      let o = blocks.get(b.id);
      const to = new T.Vector3(b.x, b.y + BLOCK.h / 2, b.z);
      if (!o) {
        const g = new T.Group();
        const mat = new T.MeshStandardMaterial({ color: lin(CREAM), roughness: .42, emissive: lin(0x0f6e7a), emissiveIntensity: 0 });
        const body = new T.Mesh(blockGeo, mat); body.castShadow = true; body.receiveShadow = true; g.add(body);
        const face = new T.Mesh(faceGeo, new T.MeshStandardMaterial({ transparent: true, roughness: .6 }));
        face.position.z = BLOCK.w / 2 + .004; g.add(face);
        g.position.copy(to).add(new T.Vector3(0, 4, 0)); g.scale.setScalar(.01);
        world.add(g);
        o = { node: g, body, mat, face, text: null, hot: null, lift: 0, liftT: 0, grow: 0 };
        body.userData.block = b.id;
        blocks.set(b.id, o);
      }
      if (o.text !== b.text || o.hot !== !!b.hot) {
        o.face.material.map?.dispose();
        o.face.material.map = faceTex(b.text, b.hot); o.face.material.needsUpdate = true;
        o.text = b.text; o.hot = !!b.hot;
        o.mat.color.copy(lin(b.hot ? HOT : CREAM));
      }
      o.tip = b.tip ?? null; o.slot = b.slot ?? null;
      if (!o.to || o.to.distanceTo(to) > .001) {
        o.from = o.node.position.clone().setY(o.node.position.y - o.lift); o.to = to; o.t = 0;
        const dy = Math.abs(o.from.y - to.y), dxz = Math.hypot(o.from.x - to.x, o.from.z - to.z);
        o.arc = o.grow < 1 ? 0 : dxz > .5 || dy > .5 ? 1.4 + dy * .3 : 0;
      }
    }
    for (const [k, o] of blocks) if (!want.has(k)) { blocks.delete(k); o.leave = 0; o.body.userData.block = null; leaving.push(o); }
    paintGlow();
  }

  /* ---------- 막대(경주) ---------- */
  const barGeo = shared(new RoundedBoxGeometry(1, 1, 1, 4, .06));
  const bars = new Map();
  function syncBars(list = []) {
    const want = new Set();
    for (const b of list) {
      want.add(b.id);
      let o = bars.get(b.id);
      if (!o) {
        const m = new T.Mesh(barGeo, new T.MeshStandardMaterial({ roughness: .45 })); m.castShadow = true; m.receiveShadow = true;
        m.scale.set(b.w, .01, b.d); m.position.set(b.x, .005, b.z); world.add(m);
        o = { node: m, h: .01, text: null, name: null, val: null, color: null };
        bars.set(b.id, o);
      }
      if (o.color !== b.color) { o.node.material.color.copy(lin(b.color)); o.color = b.color; }
      if (o.name !== b.name) {
        if (o.nameNode) dispose(o.nameNode);
        const { t, a } = chipTex(b.name, { font: 64, mono: false, bg: 'rgba(255,255,255,.92)' });
        const n = new T.Mesh(new T.PlaneGeometry(.8 * a, .8), new T.MeshBasicMaterial({ map: t, transparent: true, toneMapped: false }));
        n.position.set(b.x, .55, b.z + b.d / 2 + .6); world.add(n); o.nameNode = n; o.name = b.name;
      }
      if (o.text !== b.text) {
        if (o.valNode) dispose(o.valNode);
        const { t, a } = chipTex(b.text, { font: 64, mono: false, bg: 'rgba(255,255,255,.95)' });
        const n = new T.Mesh(new T.PlaneGeometry(.8 * a, .8), new T.MeshBasicMaterial({ map: t, transparent: true, toneMapped: false }));
        world.add(n); o.valNode = n; o.text = b.text;
      }
      o.target = b.h; o.x = b.x; o.z = b.z; o.w = b.w; o.d = b.d;
      if (reduce) o.h = b.h;
    }
    for (const [k, o] of bars) if (!want.has(k)) { dispose(o.node); if (o.nameNode) dispose(o.nameNode); if (o.valNode) dispose(o.valNode); bars.delete(k); }
  }

  /* ---------- 관 ---------- */
  const pipeMat = new T.MeshStandardMaterial({ color: lin(PIPE), roughness: .45, metalness: .15 });
  const pipeHot = new T.MeshStandardMaterial({ color: lin(0xff7a45), roughness: .45, metalness: .1 });
  pipeMat.userData.shared = pipeHot.userData.shared = true;
  let pipeList = [], pipeNodes = new Map(), pipesDirty = true;
  function anchor(id) { const o = blocks.get(id); return o ? o.node.position.clone().setY(o.node.position.y - BLOCK.h / 2 + .32) : null; }
  function drawPipes() {
    const want = new Set();
    for (const p of pipeList) {
      const a = anchor(p.from), b = anchor(p.to);
      if (!a || !b) continue;
      want.add(p.id);
      const up = p.arch ?? 0;
      const pts = [a, new T.Vector3(a.x + (b.x - a.x) * .35, a.y + up, a.z + (b.z - a.z) * .35), new T.Vector3(b.x - (b.x - a.x) * .35, b.y + .15 + up, b.z - (b.z - a.z) * .3), b];
      const geo = new T.TubeGeometry(new T.CatmullRomCurve3(pts, false, 'centripetal'), 32, .12, 10);
      let m = pipeNodes.get(p.id);
      if (!m) { m = new T.Mesh(geo, pipeMat); m.castShadow = true; m.receiveShadow = true; world.add(m); pipeNodes.set(p.id, m); }
      else { m.geometry.dispose(); m.geometry = geo; }
      m.material = p.hot ? pipeHot : pipeMat;
    }
    for (const [k, m] of pipeNodes) if (!want.has(k)) { dispose(m); pipeNodes.delete(k); }
  }

  /* ---------- 로봇 ---------- */
  const robot = new T.Group(); sc.add(robot);
  const white = new T.MeshStandardMaterial({ color: lin(0xfbfbf8), roughness: .28, metalness: .05 });
  const teal = new T.MeshStandardMaterial({ color: lin(0x0f8b97), roughness: .4, metalness: .1 });
  const visor = new T.MeshStandardMaterial({ color: lin(0x11161c), roughness: .15, metalness: .3 });
  const eyeMat = new T.MeshBasicMaterial({ color: lin(0x8ff4ff) });
  const coreMat = new T.MeshStandardMaterial({ color: lin(0xff6a2b), emissive: lin(0xff5a1f), emissiveIntensity: 1.1 });
  const part = (geo, m, x, y, z, parent) => { const o = new T.Mesh(geo, m); o.position.set(x, y, z); o.castShadow = true; parent.add(o); return o; };
  // 캡슐: 원기둥 + 양 끝 반구
  function capsule(r, len, m, parent, y) {
    const g = new T.Group(); g.position.y = y; parent.add(g);
    part(new T.CylinderGeometry(r, r, len, 14), m, 0, 0, 0, g);
    part(new T.SphereGeometry(r, 14, 10), m, 0, len / 2, 0, g);
    part(new T.SphereGeometry(r, 14, 10), m, 0, -len / 2, 0, g);
    return g;
  }
  const body = new T.Group(); robot.add(body);
  part(new RoundedBoxGeometry(1.15, 1.0, .85, 4, .3), white, 0, 1.25, 0, body);
  part(new RoundedBoxGeometry(.6, .42, .08, 3, .08), teal, 0, 1.28, .43, body);
  part(new T.SphereGeometry(.11, 20, 16), coreMat, 0, 1.28, .48, body);
  part(new T.CylinderGeometry(.22, .26, .16, 20), teal, 0, 1.82, 0, body);
  const head = new T.Group(); head.position.y = 2.32; body.add(head);
  part(new RoundedBoxGeometry(1.5, 1.05, 1.15, 5, .38), white, 0, 0, 0, head);
  part(new RoundedBoxGeometry(1.22, .72, .2, 4, .16), visor, 0, -.02, .52, head);
  const eyes = [-.27, .27].map(x => { const e = capsule(.085, .14, eyeMat, head, .03); e.position.x = x; e.position.z = .63; return e; });
  const mouth = part(new T.TorusGeometry(.1, .025, 8, 24, Math.PI), eyeMat, 0, -.2, .63, head); mouth.rotation.z = Math.PI;
  [-.8, .8].forEach(x => { part(new T.CylinderGeometry(.17, .17, .16, 24), teal, x, 0, 0, head).rotation.z = Math.PI / 2; });
  part(new T.CylinderGeometry(.035, .035, .42, 10), visor, 0, .72, 0, head);
  part(new T.SphereGeometry(.13, 20, 16), coreMat, 0, .98, 0, head);
  const limb = (x, y, len, r) => { const piv = new T.Group(); piv.position.set(x, y, 0); body.add(piv); capsule(r, len, white, piv, -len / 2 - r); return piv; };
  const armL = limb(-.72, 1.6, .55, .14), armR = limb(.72, 1.6, .55, .14);
  [armL, armR].forEach(a => part(new T.SphereGeometry(.2, 18, 16), teal, 0, -.95, 0, a));
  const legL = limb(-.3, .78, .3, .17), legR = limb(.3, .78, .3, .17);
  [legL, legR].forEach(l => part(new RoundedBoxGeometry(.38, .18, .5, 3, .07), teal, 0, -.68, .07, l));
  robot.scale.setScalar(1.15);
  const halo = new T.Mesh(new T.RingGeometry(.7, .86, 48), new T.MeshBasicMaterial({ color: lin(0x0f8b97), transparent: true, opacity: .55 }));
  halo.rotation.x = -Math.PI / 2; sc.add(halo);
  const B = { from: new T.Vector3(), to: new T.Vector3(), t: 1, jump: 0, dur: 1, phase: 0, yaw: 0, wave: 0, blink: 2, blinkT: -1 };
  robot.position.set(6, 0, 6);
  function moveRobot(p) {
    if (!p) return;
    const to = new T.Vector3(p.x, p.y ?? 0, p.z);
    if (to.distanceTo(B.to) < .01 && B.t >= 1) { B.wave = 1; return; }
    B.from.copy(robot.position); B.to.copy(to); B.t = 0;
    const d = B.from.distanceTo(to);
    B.jump = Math.abs(B.from.y - to.y) > .3 ? Math.abs(B.from.y - to.y) + 1.4 : 0;
    B.dur = B.jump ? .8 : Math.max(.35, d / 6.5);
    if (reduce) { B.t = 1; robot.position.copy(to); }
    B.wave = 1;
  }

  /* ---------- 카메라 ---------- */
  const OFF = new T.Vector3(0, .62, 1).normalize();
  let follow = true, fly = null, view = null, userMoved = false;
  const fov = () => T.MathUtils.degToRad(cam.fov / 2);
  function overviewPose() {
    const b = view?.bounds ?? { minX: -6, maxX: 6, minZ: -4, maxZ: 4, maxY: 3 };
    const cx = (b.minX + b.maxX) / 2, cz = (b.minZ + b.maxZ) / 2;
    const halfW = (b.maxX - b.minX) / 2 + 1.5, halfD = (b.maxZ - b.minZ) / 2 + 2;
    const dist = Math.max(halfW / (Math.tan(fov()) * cam.aspect) * .92, (halfD * .6 + b.maxY * .55) / Math.tan(fov()), 10);
    const target = new T.Vector3(cx, b.maxY * .35, cz + .4);
    return { target, pos: target.clone().addScaledVector(OFF, dist) };
  }
  function flyTo(pose, instant = false) {
    if (instant || reduce) { controls.target.copy(pose.target); cam.position.copy(pose.pos); fly = null; return; }
    fly = { t: 0, t0: controls.target.clone(), c0: cam.position.clone(), pose };
  }
  function focusPose(f) {
    const narrow = Math.max(1, 1.35 / cam.aspect);
    const target = new T.Vector3(f.x, f.y + .4, f.z + 1.2);
    return { target, pos: target.clone().addScaledVector(OFF, 20 * narrow) };
  }
  function aim(instant) { if (!view) return; userMoved = false; flyTo(follow && view.focus ? focusPose(view.focus) : overviewPose(), instant); }
  controls.addEventListener('start', () => { fly = null; userMoved = true; });

  /* ---------- 호버 말풍선 ---------- */
  const tip = document.createElement('div'); tip.className = 'lab3d-tip'; tip.hidden = true; host.append(tip);
  const ray = new T.Raycaster(), mouse = new T.Vector2();
  // 마우스가 올라간 블록 하나와, 밖(변수 표·배열)에서 알려 준 칸 번호들을 같은 방식으로 들어 올려 빛낸다.
  let hovered = null, glow = new Set(), onHover = null;
  function paintGlow() {
    for (const o of blocks.values()) {
      const on = o === hovered || (o.slot != null && glow.has(o.slot));
      o.liftT = on ? .3 : 0;
      o.mat.emissiveIntensity = on && !o.hot ? .2 : 0;
    }
  }
  function setHovered(o) {
    if (hovered === o) return;
    hovered = o; paintGlow();
    onHover?.(o && o.slot != null ? o.slot : null);
  }
  const listen = (t, n, f) => t.addEventListener(n, f, { signal: controller.signal });
  listen(canvas, 'pointermove', e => {
    const r = canvas.getBoundingClientRect();
    mouse.set((e.clientX - r.left) / r.width * 2 - 1, -(e.clientY - r.top) / r.height * 2 + 1);
    ray.setFromCamera(mouse, cam);
    const hit = ray.intersectObjects([...blocks.values()].map(o => o.body), false)[0];
    const o = hit && blocks.get(hit.object.userData.block);
    setHovered(o || null);
    if (!o || !o.tip) { tip.hidden = true; return; }
    tip.textContent = ''; o.tip.split('\n').forEach((line, i) => { const el = document.createElement(i ? 'span' : 'b'); el.textContent = line; tip.append(el); });
    tip.hidden = false;
    tip.style.left = Math.min(e.clientX - r.left + 16, r.width - tip.offsetWidth - 8) + 'px';
    tip.style.top = Math.max(8, e.clientY - r.top - tip.offsetHeight - 12) + 'px';
  });
  listen(canvas, 'pointerleave', () => { setHovered(null); tip.hidden = true; });

  /* ---------- set ---------- */
  let first = true;
  function set(v) {
    view = v;
    syncPlatforms(v.platforms); syncPlates(v.plates); syncMarks(v.marks); syncBlocks(v.blocks); syncBars(v.bars);
    pipeList = v.pipes ?? []; pipesDirty = true;
    moveRobot(v.robot);
    const b = v.bounds;
    if (b) {
      const iw = Math.max(14, b.maxX - b.minX + 4), id = Math.max(10, b.maxZ - b.minZ + 4);
      buildIsland(iw, id); island.position.set((b.minX + b.maxX) / 2, 0, (b.minZ + b.maxZ) / 2);
      const s = Math.max(b.maxX - b.minX, b.maxZ - b.minZ) / 2 + 6;
      Object.assign(sun.shadow.camera, { left: -s, right: s, top: s, bottom: -s, near: 1, far: 120 }); sun.shadow.camera.updateProjectionMatrix();
      const cx = (b.minX + b.maxX) / 2, cz = (b.minZ + b.maxZ) / 2;
      sun.position.set(cx - 9, 22, cz + 14); sun.target.position.set(cx, 0, cz);
    }
    if (first) { robot.position.copy(B.to); B.t = 1; aim(true); first = false; } else aim(false);
  }

  /* ---------- 매 프레임 ---------- */
  let last = null, time = 0, raf = null;
  let inView = typeof IntersectionObserver !== 'function';
  const canRender = () => inView && !document.hidden && !controller.signal.aborted;
  function sync() {
    if (canRender()) { if (raf === null) raf = requestAnimationFrame(frame); }
    else { if (raf !== null) cancelAnimationFrame(raf); raf = null; last = null; }
  }
  function frame(now) {
    raf = null;
    if (!canRender()) { last = null; return; }
    const dt = last === null ? 1 / 60 : Math.min(.05, (now - last) / 1000); last = now; time += dt;
    tick(dt);
    sync();
  }
  function tick(dt) {
    let moving = false;
    for (const o of blocks.values()) {
      if (o.grow < 1) { o.grow = reduce ? 1 : Math.min(1, o.grow + dt * 2.6); o.node.scale.setScalar(.01 + .99 * ease(o.grow)); }
      if (o.t < 1) {
        o.t = reduce ? 1 : Math.min(1, o.t + dt / .55); const e = ease(o.t);
        o.node.position.lerpVectors(o.from, o.to, e);
        if (o.arc) o.node.position.y += Math.sin(Math.PI * e) * o.arc;
        moving = true;
      } else o.node.position.copy(o.to);
      o.lift += (o.liftT - o.lift) * Math.min(1, dt * 10); o.node.position.y += o.lift;
    }
    for (const o of bars.values()) {
      o.h += (o.target - o.h) * Math.min(1, dt * 9); if (Math.abs(o.target - o.h) < .005) o.h = o.target;
      const h = Math.max(.01, o.h); // 막대는 단(높이 .35) 위에 선다
      o.node.scale.set(o.w, h, o.d); o.node.position.set(o.x, .35 + h / 2, o.z);
      o.valNode.position.set(o.x, .35 + h + .75, o.z + o.d / 2 + .1);
    }
    if (!reduce) for (const c of clouds) { c.position.x += dt * .35; if (c.position.x > 40) c.position.x = -40; }
    for (let i = leaving.length - 1; i >= 0; i--) {
      const o = leaving[i]; o.leave += dt * 2.2;
      o.node.position.y += dt * 4; o.node.scale.setScalar(Math.max(.01, 1 - o.leave));
      if (o.leave >= 1) { dispose(o.node); leaving.splice(i, 1); }
    }
    if (moving || pipesDirty) { drawPipes(); pipesDirty = moving; }
    /* 로봇 */
    let walking = false;
    if (B.t < 1) {
      B.t = Math.min(1, B.t + dt / B.dur); const e = B.jump ? B.t : ease(B.t);
      robot.position.lerpVectors(B.from, B.to, e);
      if (B.jump) robot.position.y += Math.sin(Math.PI * B.t) * B.jump;
      walking = !B.jump;
      const dx = B.to.x - B.from.x, dz = B.to.z - B.from.z;
      if (Math.hypot(dx, dz) > .05) B.yawT = Math.atan2(dx, dz);
    } else B.yawT = Math.atan2(cam.position.x - robot.position.x, cam.position.z - robot.position.z) * .7;
    let dy = (B.yawT ?? 0) - B.yaw; dy = Math.atan2(Math.sin(dy), Math.cos(dy)); B.yaw += dy * Math.min(1, dt * 8); robot.rotation.y = B.yaw;
    if (walking) B.phase += dt * 11; else B.phase *= .85;
    const sw = Math.sin(B.phase) * (walking ? 1 : 0), hop = B.jump && B.t < 1 ? Math.sin(Math.PI * B.t) : 0;
    legL.rotation.x = sw * .6 - hop * .5; legR.rotation.x = -sw * .6 + hop * .3;
    B.wave = Math.max(0, B.wave - dt * .9);
    const w = B.t >= 1 ? Math.sin(Math.min(1, B.wave * 2) * Math.PI / 2) : 0;
    armL.rotation.x = -sw * .5; armR.rotation.x = sw * .5 - w * 2.6;
    armL.rotation.z = -.15; armR.rotation.z = .15 + w * .3 + (w ? Math.sin(time * 14) * .15 * w : 0);
    body.position.y = walking ? Math.abs(Math.sin(B.phase)) * .08 : reduce ? 0 : Math.sin(time * 1.7) * .03;
    head.rotation.z = reduce ? 0 : Math.sin(time * 1.1) * .05;
    B.blink -= dt;
    if (B.blink < 0) { B.blinkT = 0; B.blink = 2.2 + Math.random() * 2.6; }
    if (B.blinkT >= 0) { B.blinkT += dt; const k = B.blinkT < .07 ? 1 - B.blinkT / .07 : Math.min(1, (B.blinkT - .07) / .08); eyes.forEach(e => { e.scale.y = Math.max(.08, k); }); if (B.blinkT > .15) { B.blinkT = -1; eyes.forEach(e => { e.scale.y = 1; }); } }
    coreMat.emissiveIntensity = 1 + Math.sin(time * 3.3) * .4;
    halo.position.set(robot.position.x, B.to.y + .02, robot.position.z); halo.visible = !hop;
    /* 카메라 */
    if (fly) {
      fly.t = Math.min(1, fly.t + dt / 1.1); const e = ease(fly.t);
      controls.target.lerpVectors(fly.t0, fly.pose.target, e); cam.position.lerpVectors(fly.c0, fly.pose.pos, e);
      if (fly.t >= 1) fly = null;
    }
    controls.update();
    R.render(sc, cam);
  }

  const fit = () => { const w = host.clientWidth, h = host.clientHeight; if (!w || !h) return; R.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); };
  const ro = new ResizeObserver(() => { fit(); if (view && !userMoved) aim(true); }); ro.observe(host); fit();
  let io = null;
  if (typeof IntersectionObserver === 'function') {
    io = new IntersectionObserver(([e]) => { inView = e.isIntersecting; sync(); }); io.observe(host);
  }
  listen(document, 'visibilitychange', sync);
  sync();

  return {
    set,
    // 바깥(표·배열)에서 호버한 칸 번호들을 3D에 알린다. 3D에서 호버하면 setOnHover로 건 함수가 칸 번호(또는 null)를 받는다.
    setSlots(list) { glow = new Set(list); paintGlow(); },
    setOnHover(fn) { onHover = fn; },
    overview() { fly = null; flyTo(overviewPose()); },
    setFollow(on) { follow = !!on; aim(false); },
    // 테스트·캡처용: 시간을 직접 흘려 그린다.
    step(dt = 1 / 60) { tick(dt); },
    dispose() {
      controller.abort(); ro.disconnect(); io?.disconnect();
      if (raf !== null) cancelAnimationFrame(raf);
      controls.dispose(); tip.remove();
      sc.traverse(o => { o.geometry?.dispose(); const ms = Array.isArray(o.material) ? o.material : o.material ? [o.material] : []; ms.forEach(m => { m.map?.dispose(); m.dispose(); }); });
      R.dispose();
    },
  };
}
