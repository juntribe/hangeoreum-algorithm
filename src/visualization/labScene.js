import * as T from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { canvasTex, createEnvironment, createRobot, createStage, createStageTip, faceTex, fitPoints, lin } from './stage3d.js';

/*
  자료구조 실험실과 '왜 자료구조를 쓸까?'의 도형 및 애니메이션.
  밝은 무대 위에 값이 새겨진 입체 블록, 굵은 관, 층 단, 큰 로봇을 그린다.
  무엇을 어디에 둘지는 실험실마다 view 함수(src/learning/lab/labViews.js)가 정하고, 여기서는 그 설명대로 그리고 움직이기만 한다.

  view = {
    platforms: [{ id, x, z, w, d, h, color }]   땅(y=0)부터 h 높이까지 서 있는 단
    plates:    [{ id, text, x, y, z }]          단 옆에 비스듬히 선 이름판 (예: "0층 · 맨 위")
    marks:     [{ id, text, x, y, z, size? }]   앞을 보는 작은 글자판 (예: 칸 번호 "[3]"), size는 높이(기본 .6)
    blocks:    [{ id, text, x, y, z, hot, tip }] 값 블록. y는 블록 바닥 높이, hot이면 주황
    pipes:     [{ id, from, to, hot, arch, low, foot }] 두 블록(id)을 잇는 관. arch만큼 가운데를 들어 올려 다른 블록 위로 넘기고, low면 바닥에 붙인다. foot이면 부모 블록 앞 바닥에서 나와 단을 타고 내려가 앞면 숫자를 가리지 않는다
    bars:      [{ id, x, z, w, d, h, color, text, name }] 높이가 자라는 막대(시간 복잡도 단원). text는 막대 위, name은 막대 앞
    robot:     { x, y, z } | null               로봇이 설 자리
    focus:     { x, y, z, box } | null          카메라 따라가기가 다가갈 곳. box: 이때 화면에 함께 담을 점 [{x,y,z}]
    bounds:    { minX, maxX, minZ, maxZ, maxY }  전체 보기에 담을 범위
    fitBounds: true면 블록이 드나들어도 카메라가 흔들리지 않게 늘 bounds 전체를 담는다
  }
*/

export const BLOCK = { w: 1.75, h: 1.15 };
const HOT = 0xff5a1f, CREAM = 0xf6f0e4, PIPE = 0x3f5f66;
const FONT = '"Noto Sans KR", "Jua", system-ui, sans-serif';

export function createLabScene(host, canvas) {
  const controller = new AbortController();
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const { R, sc, cam, controls, sun } = createStage(canvas);


  /* ---------- 글자 텍스처 ---------- */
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
  const environment = createEnvironment(sc, world, dispose);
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
      if (!o || o.text !== m.text || o.size !== m.size) {
        if (o) dispose(o.node);
        const { t, a } = chipTex(m.text);
        const h = m.size ?? .6, node = new T.Mesh(new T.PlaneGeometry(h * a, h), new T.MeshBasicMaterial({ map: t, transparent: true, toneMapped: false }));
        world.add(node); o = { node, text: m.text, size: m.size }; marks.set(m.id, o);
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

  /* ---------- 막대(시간 복잡도 단원) ---------- */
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
        const n = new T.Mesh(new T.PlaneGeometry(1.15 * a, 1.15), new T.MeshBasicMaterial({ map: t, transparent: true, toneMapped: false }));
        n.position.set(b.x, .75, b.z + b.d / 2 + .9); world.add(n); o.nameNode = n; o.name = b.name;
      }
      if (o.text !== b.text) {
        if (o.valNode) dispose(o.valNode);
        const { t, a } = chipTex(b.text, { font: 64, mono: false, bg: 'rgba(255,255,255,.95)' });
        const n = new T.Mesh(new T.PlaneGeometry(1.15 * a, 1.15), new T.MeshBasicMaterial({ map: t, transparent: true, toneMapped: false }));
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
  function anchor(id, low) { const o = blocks.get(id); return o ? o.node.position.clone().setY(o.node.position.y - BLOCK.h / 2 + (low ? .1 : .32)) : null; }
  // a: 부모, b: 자식(한 단 아래 앞쪽). 부모 앞면 발치 → 단 모서리 → 자식 뒷면 위쪽
  function footPath(a, b) {
    const lean = Math.max(-.6, Math.min(.6, (b.x - a.x) * .25)), half = BLOCK.w / 2, floor = a.y - .2;
    const start = new T.Vector3(a.x + lean, floor, a.z + half - .05), end = new T.Vector3(b.x, b.y + .45, b.z - half + .1);
    const edge = new T.Vector3(start.x + (end.x - start.x) * .4, floor + .02, start.z + (end.z - start.z) * .5);
    const drop = new T.Vector3(start.x + (end.x - start.x) * .8, (floor + end.y) / 2 + .1, start.z + (end.z - start.z) * .85);
    return [start, edge, drop, end];
  }
  function drawPipes() {
    const want = new Set();
    for (const p of pipeList) {
      const a = anchor(p.from, p.low), b = anchor(p.to, p.low);
      if (!a || !b) continue;
      want.add(p.id);
      const up = p.arch ?? 0;
      const pts = p.foot ? footPath(a, b) : [a, new T.Vector3(a.x + (b.x - a.x) * .35, a.y + up, a.z + (b.z - a.z) * .35), new T.Vector3(b.x - (b.x - a.x) * .35, b.y + (p.low ? 0 : .15) + up, b.z - (b.z - a.z) * .3), b];
      const geo = new T.TubeGeometry(new T.CatmullRomCurve3(pts, false, 'centripetal'), 32, .12, 10);
      let m = pipeNodes.get(p.id);
      if (!m) { m = new T.Mesh(geo, pipeMat); m.castShadow = true; m.receiveShadow = true; world.add(m); pipeNodes.set(p.id, m); }
      else { m.geometry.dispose(); m.geometry = geo; }
      m.material = p.hot ? pipeHot : pipeMat;
    }
    for (const [k, m] of pipeNodes) if (!want.has(k)) { dispose(m); pipeNodes.delete(k); }
  }

  /* ---------- 로봇 ---------- */
  const { robot, body, head, eyes, coreMat, arms: [armL, armR], legs: [legL, legR] } = createRobot();
  sc.add(robot);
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
  // 위쪽은 카메라 단추, 아래쪽은 안내 글 자리를 비운다.
  const pads = () => { const h = host.clientHeight || 440; return { padTop: Math.min(.2, 56 / h), padBottom: Math.min(.12, 34 / h) }; };
  function overviewPose() {
    const b = view?.bounds ?? { minX: -6, maxX: 6, minZ: -4, maxZ: 4, maxY: 3 };
    // 그림이 실제로 차지하는 점(블록·막대·로봇·글자판)이 있으면 그것으로, 없으면 범위 상자로 맞춘다.
    const points = [];
    const box = (x, y, z, w, h, d) => { for (const sx of [-w / 2, w / 2]) for (const sy of [0, h]) for (const sz of [-d / 2, d / 2]) points.push({ x: x + sx, y: y + sy, z: z + sz }); };
    if (view?.fitBounds) {
      box((b.minX + b.maxX) / 2, 0, b.maxZ, b.maxX - b.minX, 0, 0);
      box((b.minX + b.maxX) / 2, b.maxY, b.minZ, b.maxX - b.minX, 0, 0);
      return fitPoints(cam, OFF, points, { minDistance: 13, ...pads() });
    }
    for (const o of view?.blocks ?? []) box(o.x, o.y, o.z, BLOCK.w + .3, BLOCK.h, BLOCK.w + .3);
    for (const o of view?.marks ?? []) { const size = o.size ?? .6; box(o.x, o.y - size / 2, o.z, size * (1 + o.text.length * .6), size, 0); }
    for (const o of view?.plates ?? []) box(o.x, o.y - .5, o.z, 3, 1, .6);
    if (view?.robot) box(view.robot.x, view.robot.y ?? 0, view.robot.z, 1.9, 3.1, 1);
    // 막대는 다 자랐을 때 높이(bounds.maxY)까지 비워 둬서 자라는 동안 카메라가 흔들리지 않게 한다.
    for (const o of view?.bars ?? []) box(o.x, 0, o.z, o.w + 2.6, b.maxY, o.d + 1.8);
    if (!points.length) box((b.minX + b.maxX) / 2, 0, (b.minZ + b.maxZ) / 2, b.maxX - b.minX, b.maxY, b.maxZ - b.minZ);
    return fitPoints(cam, OFF, points, { minDistance: 13, ...pads() });
  }
  function flyTo(pose, instant = false) {
    if (instant || reduce) { controls.target.copy(pose.target); cam.position.copy(pose.pos); fly = null; return; }
    fly = { t: 0, t0: controls.target.clone(), c0: cam.position.clone(), pose };
  }
  function focusPose(f) {
    return fitPoints(cam, OFF, f.box?.length ? f.box : [f], { minDistance: 16, ...pads() });
  }
  function aim(instant) { if (!view) return; userMoved = false; flyTo(follow && view.focus ? focusPose(view.focus) : overviewPose(), instant); }
  controls.addEventListener('start', () => { fly = null; userMoved = true; });

  /* ---------- 호버 말풍선 ---------- */
  const tip = createStageTip(host, canvas);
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
    tip.show(o?.tip, e);
  });
  listen(canvas, 'pointerleave', () => { setHovered(null); tip.hide(); });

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
      environment.fit(iw, id, (b.minX + b.maxX) / 2, (b.minZ + b.maxZ) / 2);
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
      o.valNode.position.set(o.x, .35 + h + 1, o.z + o.d / 2 + .1);
    }
    if (!reduce) environment.moveClouds(dt);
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
