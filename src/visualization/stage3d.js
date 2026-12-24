import * as T from 'three';
import { textUnits, wrapFace } from './focus.js';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';

const FONT = '"Noto Sans KR", "Jua", system-ui, sans-serif';
const INK = '#26323a';

// three 0.128의 sRGB 색을 조명 계산에 쓰는 선형 색으로 변환한다.
export const lin = color => new T.Color(color).convertSRGBToLinear();

export function createStage(canvas) {
  const R = new T.WebGLRenderer({ canvas, antialias: true, alpha: true });
  R.setPixelRatio(Math.min(devicePixelRatio, 2));
  R.shadowMap.enabled = true; R.shadowMap.type = T.PCFSoftShadowMap;
  R.outputEncoding = T.sRGBEncoding;
  R.toneMapping = T.ACESFilmicToneMapping; R.toneMappingExposure = .95;

  const sc = new T.Scene();
  sc.fog = new T.Fog(lin(0x22384f), 60, 140); // 사이트 3D와 같은 어두운 남색 하늘(바탕은 CSS 그라데이션)
  const cam = new T.PerspectiveCamera(36, 1, .1, 400);
  const controls = new OrbitControls(cam, canvas);
  controls.enableDamping = !matchMedia('(prefers-reduced-motion: reduce)').matches; controls.minDistance = 6; controls.maxDistance = 90; controls.maxPolarAngle = 1.38;

  sc.add(new T.HemisphereLight(0xeaf4ff, 0xc9b99a, .8));
  const sun = new T.DirectionalLight(0xfff3e2, 1.05);
  sun.position.set(-9, 22, 14); sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -.0004; sun.shadow.normalBias = .03; sun.shadow.radius = 4;
  sc.add(sun); sc.add(sun.target);
  const fill = new T.DirectionalLight(0xd6ecff, .28); fill.position.set(12, 8, -6); sc.add(fill);
  return { R, sc, cam, controls, sun };
}

// 점들이 모두 화면 안에 들어오는 가장 가까운 카메라 자리. 가운데도 함께 맞춰서 위쪽 하늘만 비는 일을 막는다.
// direction은 바라보는 곳에서 카메라 쪽으로 향하는 단위 벡터, pad는 화면 가장자리에서 비워 둘 비율(단추 자리).
export function fitPoints(cam, direction, points, { minDistance = 8, padX = .05, padTop = .1, padBottom = .05 } = {}) {
  const side = new T.Vector3().crossVectors(cam.up, direction).normalize(), upper = new T.Vector3().crossVectors(direction, side);
  const tan = Math.tan(T.MathUtils.degToRad(cam.fov / 2));
  const tx = tan * cam.aspect * (1 - 2 * padX), above = tan * (1 - 2 * padTop), below = tan * (1 - 2 * padBottom);
  const p = new T.Vector3();
  let right = -Infinity, left = Infinity, high = -Infinity, low = Infinity, near = -Infinity, far = Infinity;
  for (const { x, y, z } of points) {
    p.set(x, y, z);
    const s = p.dot(side), u = p.dot(upper), d = p.dot(direction);
    right = Math.max(right, s + d * tx); left = Math.min(left, s - d * tx);
    high = Math.max(high, u + d * above); low = Math.min(low, u - d * below);
    near = Math.max(near, d); far = Math.min(far, d);
  }
  const depth = (near + far) / 2;
  const reach = Math.max((right - left) / (2 * tx), (high - low) / (above + below), depth + minDistance);
  const target = new T.Vector3()
    .addScaledVector(side, (right + left) / 2)
    .addScaledVector(upper, (high - reach * above + low + reach * below) / 2)
    .addScaledVector(direction, depth);
  return { target, pos: target.clone().addScaledVector(direction, reach - depth) };
}

export function canvasTex(w, h, draw) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new T.CanvasTexture(c); t.encoding = T.sRGBEncoding; t.anisotropy = 8; return t;
}
// 블록 앞면: 새긴 듯한 숫자. 앞면 비율(가로 > 세로)에 맞춰 그린다.
export function faceTex(text, hot) {
  return canvasTex(300, 200, (g, w, h) => {
    g.textAlign = 'center'; g.textBaseline = 'middle';
    const s = String(text);
    g.font = `700 ${Math.round(Math.min(150, 262 / textUnits(s)))}px ${FONT}`;
    g.fillStyle = hot ? 'rgba(120,30,0,.45)' : 'rgba(255,255,255,.9)'; g.fillText(s, w / 2 + 3, h / 2 + 10, w - 30);
    g.fillStyle = hot ? '#ffffff' : INK; g.fillText(s, w / 2, h / 2 + 6, w - 30);
  });
}

// 격자 칸 윗면: 긴 글자는 가장 크게 보이는 줄 수로 나눠 정사각형 안에 쓴다.
export function wrappedFaceTex(text, light) {
  return canvasTex(256, 256, (g, w, h) => {
    const { lines, size } = wrapFace(text);
    const px = size * w, gap = px * 1.12;
    g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `700 ${Math.round(px)}px ${FONT}`;
    g.fillStyle = light ? '#ffffff' : INK;
    lines.forEach((line, i) => g.fillText(line, w / 2, h / 2 + (i - (lines.length - 1) / 2) * gap + px * .04, w - 10));
  });
}

export function createStageTip(host, canvas) {
  const node = document.createElement('div');
  node.className = 'lab3d-tip';
  node.hidden = true;
  host.append(node);
  return {
    show(text, event) {
      if (!text) { node.hidden = true; return; }
      const rect = canvas.getBoundingClientRect();
      if (node.dataset.text !== text) {
        node.dataset.text = text;
        node.replaceChildren(...text.split('\n').map((line, i) => {
          const element = document.createElement(i ? 'span' : 'b');
          element.textContent = line;
          return element;
        }));
      }
      node.hidden = false;
      node.style.left = Math.max(8, Math.min(event.clientX - rect.left + 16, rect.width - node.offsetWidth - 8)) + 'px';
      node.style.top = Math.max(8, event.clientY - rect.top - node.offsetHeight - 12) + 'px';
    },
    hide() { node.hidden = true; },
    remove() { node.remove(); },
  };
}

export function createEnvironment(scene, world, dispose) {
  const std = (c, o = {}) => new T.MeshStandardMaterial({ color: lin(c), roughness: .62, metalness: .02, ...o });
  const lump = (g, m, shadow = true) => { const o = new T.Mesh(g, m); o.castShadow = shadow; o.receiveShadow = true; return o; };
  function tree(x, z, k) {
    const g = new T.Group();
    const trunk = lump(new T.CylinderGeometry(.09 * k, .13 * k, .7 * k, 6), std(0x9a6b47)); trunk.position.y = .35 * k; g.add(trunk);
    const c1 = lump(new T.IcosahedronGeometry(.55 * k, 0), std(0x5fbf72, { flatShading: true })); c1.position.y = k; g.add(c1);
    const c2 = lump(new T.IcosahedronGeometry(.38 * k, 0), std(0x77cf84, { flatShading: true })); c2.position.set(.22 * k, 1.35 * k, .1 * k); g.add(c2);
    g.position.set(x, 0, z); return g;
  }

  const clouds = [];
  for (let i = 0; i < 5; i++) {
    const c = new T.Group(), m = std(0xffffff, { roughness: 1 });
    for (let k = 0; k < 4; k++) { const b = new T.Mesh(new T.SphereGeometry(.7 + (k % 2) * .35, 10, 8), m); b.position.set(k * .8 - 1.2, (k % 2) * .25, (k % 3) * .2); c.add(b); }
    c.position.set(-26 + i * 13, 7 + (i % 3) * 2.4, -20 - (i % 2) * 6); c.scale.setScalar(1.1 + (i % 3) * .3);
    scene.add(c); clouds.push(c);
  }
  let island = null, signature;
  return {
    fit(w, d, x = 0, z = 0) {
      const size = w.toFixed(1) + 'x' + d.toFixed(1);
      if (signature !== size) {
        if (island) dispose(island);
        island = new T.Group();
        signature = size;
        const top = lump(new RoundedBoxGeometry(w, .5, d, 4, .24), std(0x9fdc8c)); top.position.y = -.25; island.add(top);
        const soil = lump(new RoundedBoxGeometry(w - .3, .9, d - .3, 4, .3), std(0xc79a6a)); soil.position.y = -.85; island.add(soil);
        const rock = lump(new T.ConeGeometry(Math.min(w, d) * .48, 3.2, 7, 1), std(0x9c8a7a, { flatShading: true }));
        rock.scale.set(w / Math.min(w, d), 1, d / Math.min(w, d)); rock.rotation.x = Math.PI; rock.position.y = -2.85; island.add(rock);
        for (const [x, z, k] of [[-w / 2 + .9, -d / 2 + .9, 1], [w / 2 - .9, -d / 2 + 1.1, .8], [w / 2 - .7, d / 2 - .8, .6], [-w / 2 + .8, d / 2 - .9, .7]]) island.add(tree(x, z, k));
        for (const [x, z] of [[-w / 2 + .6, d / 2 - .6 - 1.4], [w / 2 - 1.6, -d / 2 + .5], [-w / 2 + 1.8, -d / 2 + .4]]) { const b = lump(new T.DodecahedronGeometry(.28, 0), std(0xb8b2a8, { flatShading: true })); b.position.set(x, .12, z); island.add(b); }
        for (let i = 0; i < 9; i++) { const f = lump(new T.SphereGeometry(.07, 6, 4), std([0xffd36e, 0xff9fb2, 0xffffff][i % 3]), false); f.position.set((i * 1.37 % 1 - .5) * (w - 1), .03, (i % 2 ? 1 : -1) * (d / 2 - .35)); island.add(f); }
        world.add(island);
      }
      island.position.set(x, 0, z);
    },
    moveClouds(dt) {
      for (const cloud of clouds) {
        cloud.position.x += dt * .35;
        if (cloud.position.x > 40) cloud.position.x = -40;
      }
    },
  };
}

export function createRobot() {
  const robot = new T.Group();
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
  return { robot, body, head, eyes, eyeMat, coreMat, arms: [armL, armR], legs: [legL, legR] };
}
