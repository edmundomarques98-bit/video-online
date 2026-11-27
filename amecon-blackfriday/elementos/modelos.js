// Modelos 3D dos produtos e formas de pagamento citados no vídeo (three.js, procedurais).
// Nenhuma marca de terceiros: embalagens lisas, sem texto inventado.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

const box = (w, h, d, m, r = 0.04, seg = 4) => { const o = new THREE.Mesh(new RoundedBoxGeometry(w, h, d, seg, r), m); o.castShadow = o.receiveShadow = true; return o; };
const cyl = (rt, rb, h, m, seg = 48, open = false) => { const o = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg, 1, open), m); o.castShadow = o.receiveShadow = true; return o; };
const at = (o, x, y, z) => (o.position.set(x, y, z), o);

function canvasTex(w, h, draw) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}
const GOLD = ['#FFEBA8', '#E8BE52', '#B8862A'];
function goldGrad(ctx, y0, y1) { const g = ctx.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, GOLD[0]); g.addColorStop(.5, GOLD[1]); g.addColorStop(1, GOLD[2]); return g; }

const goldMat = () => new THREE.MeshPhysicalMaterial({ color: 0xf0c45a, metalness: 1, roughness: 0.16, clearcoat: 0.6, envMapIntensity: 1.8 });

// ---------- saco de cimento ----------
export function cimento() {
  const g = new THREE.Group();
  const m = new THREE.MeshStandardMaterial({ color: 0x7f7a70, roughness: 0.93 });
  const fold = new THREE.MeshStandardMaterial({ color: 0x6c675e, roughness: 0.95 });
  const mk = () => {
    const geo = new RoundedBoxGeometry(1.5, 0.4, 0.95, 8, 0.18);
    const p = geo.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), y = p.getY(i), z = p.getZ(i);
      p.setY(i, y * (1.2 - Math.pow(Math.abs(x) / 0.75, 3) * 0.55) * (1 - Math.pow(z / 0.475, 2) * 0.2));
    }
    geo.computeVertexNormals();
    const b = new THREE.Group(); const bag = new THREE.Mesh(geo, m); bag.castShadow = bag.receiveShadow = true; b.add(bag);
    for (const sx of [1, -1]) { const f = box(0.16, 0.1, 0.9, fold, 0.04); f.position.set(sx * 0.7, 0, 0); b.add(f); }   // dobra/costura
    return b;
  };
  const b1 = mk(); g.add(b1);
  const b2 = mk(); b2.position.set(0.08, 0.42, -0.04); b2.rotation.y = 0.22; g.add(b2);
  g.rotation.set(0.42, -0.55, 0.04); g.position.y = -0.2;
  return { obj: g, scale: 1.0 };
}

// ---------- lata/balde de tinta ----------
export function tinta() {
  const g = new THREE.Group();
  const white = new THREE.MeshPhysicalMaterial({ color: 0xf6f6f4, roughness: 0.35, clearcoat: 0.6 });
  const paint = new THREE.MeshPhysicalMaterial({ color: 0xe8b23c, roughness: 0.15, clearcoat: 1, clearcoatRoughness: 0.05 });
  g.add(at(cyl(0.62, 0.55, 1.15, white), 0, 0, 0));
  g.add(at(cyl(0.66, 0.66, 0.1, white), 0, 0.6, 0));                       // borda da tampa
  for (const y of [-0.3, 0.35]) g.add(at(new THREE.Mesh(new THREE.TorusGeometry(0.6 - (y + 0.3) * 0.0, 0.018, 8, 64), white), 0, y, 0).rotateX(Math.PI / 2));
  // faixa de cor (amostra da tinta) sem rótulo
  g.add(at(cyl(0.605, 0.585, 0.38, paint, 64, true), 0, -0.02, 0));
  // tinta escorrendo da tampa
  const lid = at(cyl(0.6, 0.6, 0.04, paint), 0, 0.665, 0); g.add(lid);
  for (const [a, l] of [[0.5, 0.55], [1.0, 0.3], [1.5, 0.42], [2.2, 0.22], [3.4, 0.5], [4.6, 0.36]]) {
    const r = 0.625 - 0.07 * (l / 2) / 1.15;
    const d = cyl(0.04, 0.032, l, paint, 16); d.position.set(Math.cos(a) * r, 0.6 - l / 2, Math.sin(a) * r); g.add(d);
    const tip = new THREE.Mesh(new THREE.SphereGeometry(0.045, 16, 12), paint); tip.scale.y = 1.4; tip.position.set(Math.cos(a) * r, 0.6 - l, Math.sin(a) * r); g.add(tip);
  }
  g.add(at(new THREE.Mesh(new THREE.TorusGeometry(0.64, 0.045, 12, 64), paint), 0, 0.61, 0).rotateX(Math.PI / 2));
  // alça
  const handle = new THREE.Mesh(new THREE.TorusGeometry(0.64, 0.022, 8, 48, Math.PI), new THREE.MeshStandardMaterial({ color: 0x2a2a2a, metalness: 0.8, roughness: 0.3 }));
  handle.position.y = 0.55; handle.rotation.y = 0.6; g.add(handle);
  g.rotation.set(0.28, 0, -0.06);
  return { obj: g, scale: 0.95 };
}

// ---------- cerâmica (pilha de pisos) ----------
export function ceramica() {
  const g = new THREE.Group();
  const tex = canvasTex(512, 512, (c, w, h) => {
    const gr = c.createLinearGradient(0, 0, w, h); gr.addColorStop(0, '#f3efe8'); gr.addColorStop(1, '#ddd5c8'); c.fillStyle = gr; c.fillRect(0, 0, w, h);
    let s = 7; const r = () => ((s = (s * 16807) % 2147483647) / 2147483647);
    c.strokeStyle = 'rgba(120,105,85,.35)'; c.lineCap = 'round';
    for (let i = 0; i < 14; i++) { c.lineWidth = 0.6 + r() * 2.2; c.beginPath(); let x = r() * w, y = r() * h; c.moveTo(x, y);
      for (let k = 0; k < 8; k++) { x += (r() - .3) * 90; y += (r() - .5) * 70; c.lineTo(x, y); } c.stroke(); }
    c.strokeStyle = 'rgba(200,160,70,.5)'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(0, h * .7); c.bezierCurveTo(w * .3, h * .5, w * .6, h * .9, w, h * .55); c.stroke();
  });
  const face = new THREE.MeshPhysicalMaterial({ map: tex, roughness: 0.08, clearcoat: 1, clearcoatRoughness: 0.03 });
  const edge = new THREE.MeshStandardMaterial({ color: 0xc9b8a0, roughness: 0.7 });
  for (let i = 0; i < 4; i++) {
    const t = new THREE.Mesh(new RoundedBoxGeometry(1.2, 0.07, 1.2, 2, 0.015), [edge, edge, face, edge, edge, edge]);
    t.castShadow = t.receiveShadow = true; t.position.set(i * 0.03, i * 0.075, -i * 0.025); t.rotation.y = i * 0.06; g.add(t);
  }
  // um piso em pé, encostado
  const st = new THREE.Mesh(new RoundedBoxGeometry(1.2, 0.07, 1.2, 2, 0.015), [edge, edge, face, edge, edge, edge]);
  st.castShadow = true; st.rotation.set(1.15, Math.PI, 0); st.position.set(0.15, 0.55, -0.55); g.add(st);
  g.rotation.set(0.42, -0.6, 0);
  return { obj: g, scale: 1.0 };
}

// ---------- fechadura (maçaneta de alavanca) ----------
export function fechadura() {
  const g = new THREE.Group();
  const metal = goldMat();
  const dark = new THREE.MeshStandardMaterial({ color: 0x141414, roughness: 0.4 });
  g.add(at(box(0.42, 1.5, 0.08, metal, 0.12, 6), 0, 0, 0));                  // espelho
  const rose = cyl(0.14, 0.16, 0.12, metal); rose.rotation.x = Math.PI / 2; g.add(at(rose, 0, 0.35, 0.09));
  const neck = cyl(0.06, 0.06, 0.22, metal); neck.rotation.x = Math.PI / 2; g.add(at(neck, 0, 0.35, 0.22));
  const lever = box(0.9, 0.12, 0.14, metal, 0.06, 6); g.add(at(lever, 0.42, 0.35, 0.32));
  // tambor da chave
  const cylk = cyl(0.11, 0.11, 0.06, metal); cylk.rotation.x = Math.PI / 2; g.add(at(cylk, 0, -0.42, 0.07));
  g.add(at(box(0.04, 0.13, 0.03, dark, 0.01), 0, -0.42, 0.1));
  // chave
  const key = new THREE.Group();
  key.add(at(box(0.06, 0.42, 0.02, metal, 0.01), 0, -0.25, 0));
  const bow = new THREE.Mesh(new THREE.TorusGeometry(0.12, 0.04, 12, 32), metal); key.add(at(bow, 0, -0.55, 0));
  key.position.set(0, -0.42, 0.12); key.rotation.z = 0.0; g.add(key);
  g.rotation.set(0.1, -0.55, 0);
  return { obj: g, scale: 1.0 };
}

// ---------- dinheiro (maços genéricos, sem imitar cédula real) ----------
export function dinheiro() {
  const g = new THREE.Group();
  const top = canvasTex(512, 256, (c, w, h) => {
    c.fillStyle = '#cfe0c4'; c.fillRect(0, 0, w, h);
    c.strokeStyle = '#7ea36f'; c.lineWidth = 8; c.strokeRect(14, 14, w - 28, h - 28);
    c.lineWidth = 2; for (let i = 0; i < 6; i++) { c.beginPath(); c.ellipse(w * .3, h / 2, 40 + i * 9, 30 + i * 7, 0, 0, Math.PI * 2); c.stroke(); }
    c.fillStyle = '#4f7a42'; c.font = 'bold 120px Anton, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('R$', w * .7, h / 2 + 6);
  });
  const paper = new THREE.MeshStandardMaterial({ color: 0xc4d6b8, roughness: 0.85 });
  const face = new THREE.MeshStandardMaterial({ map: top, roughness: 0.8 });
  const band = new THREE.MeshPhysicalMaterial({ color: 0xe0b44c, roughness: 0.3, metalness: 0.4 });
  const stacks = [[0, 0, 0, 0], [0.05, 0.27, 0.02, 0.18], [-0.04, 0.54, -0.02, -0.12]];
  for (const [x, y, z, ry] of stacks) {
    const s = new THREE.Group();
    s.add(at(new THREE.Mesh(new RoundedBoxGeometry(1.4, 0.25, 0.7, 2, 0.02), [paper, paper, face, paper, paper, paper]), 0, 0, 0));
    s.add(at(box(0.26, 0.27, 0.72, band, 0.02), 0, 0, 0));
    s.children.forEach(c => c.castShadow = true);
    s.position.set(x, y, z); s.rotation.y = ry; g.add(s);
  }
  g.rotation.set(0.5, -0.4, 0.05);
  return { obj: g, scale: 0.95 };
}

// ---------- cartão (preto e dourado, "10X", sem bandeira) ----------
export function cartao() {
  const g = new THREE.Group();
  const face = canvasTex(1024, 640, (c, w, h) => {
    const bg = c.createLinearGradient(0, 0, w, h); bg.addColorStop(0, '#1d1a14'); bg.addColorStop(.55, '#0b0a08'); bg.addColorStop(1, '#2a2216'); c.fillStyle = bg; c.fillRect(0, 0, w, h);
    c.strokeStyle = 'rgba(232,190,82,.25)'; c.lineWidth = 3; for (let i = 0; i < 9; i++) { c.beginPath(); c.arc(w * 1.05, h * 1.2, 300 + i * 55, 0, Math.PI * 2); c.stroke(); }
    // chip
    const cg = c.createLinearGradient(110, 230, 250, 340); cg.addColorStop(0, GOLD[0]); cg.addColorStop(1, GOLD[2]);
    c.fillStyle = cg; c.beginPath(); c.roundRect(110, 220, 150, 115, 18); c.fill();
    c.strokeStyle = 'rgba(90,60,10,.6)'; c.lineWidth = 4; c.beginPath(); c.moveTo(110, 278); c.lineTo(260, 278); c.moveTo(185, 220); c.lineTo(185, 335); c.stroke();
    // aproximação
    c.strokeStyle = GOLD[1]; c.lineWidth = 7; c.lineCap = 'round'; for (let i = 0; i < 3; i++) { c.beginPath(); c.arc(300, 278, 22 + i * 18, -0.8, 0.8); c.stroke(); }
    // 10X
    c.fillStyle = goldGrad(c, 330, 590); c.font = '300px Anton, sans-serif'; c.textAlign = 'right'; c.textBaseline = 'alphabetic'; c.fillText('10X', w - 70, h - 60);
  });
  const faceM = new THREE.MeshPhysicalMaterial({ map: face, roughness: 0.25, metalness: 0.3, clearcoat: 1, clearcoatRoughness: 0.1 });
  const edgeM = new THREE.MeshPhysicalMaterial({ color: 0xd4a640, roughness: 0.2, metalness: 1 });
  const backM = new THREE.MeshPhysicalMaterial({ color: 0x15130f, roughness: 0.3, clearcoat: 1 });
  const card = new THREE.Mesh(new RoundedBoxGeometry(1.6, 1.0, 0.035, 4, 0.016), [edgeM, edgeM, edgeM, edgeM, faceM, backM]);
  card.castShadow = true; g.add(card);
  g.rotation.set(-0.18, -0.35, 0.08);
  return { obj: g, scale: 1.15 };
}

// ---------- carnê ----------
export function carne() {
  const g = new THREE.Group();
  const cover = canvasTex(512, 768, (c, w, h) => {
    c.fillStyle = '#121110'; c.fillRect(0, 0, w, h);
    c.fillStyle = goldGrad(c, 0, 120); c.fillRect(0, 0, w, 120);
    c.fillStyle = '#121110'; c.font = '86px Anton, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('CARNÊ', w / 2, 64);
    c.strokeStyle = 'rgba(232,190,82,.55)'; c.lineWidth = 3;
    for (let i = 0; i < 5; i++) { const y = 190 + i * 110; c.strokeRect(40, y, w - 80, 86);
      c.fillStyle = GOLD[1]; c.font = '44px Anton, sans-serif'; c.textAlign = 'left'; c.fillText(`${i + 1}ª`, 62, y + 46);
      c.fillStyle = 'rgba(232,190,82,.35)'; c.fillRect(150, y + 30, w - 240, 6); c.fillRect(150, y + 52, w - 300, 6); }
  });
  const coverM = new THREE.MeshPhysicalMaterial({ map: cover, roughness: 0.35, clearcoat: 0.6 });
  const pages = new THREE.MeshStandardMaterial({ color: 0xf3efe4, roughness: 0.9 });
  const book = new THREE.Mesh(new RoundedBoxGeometry(0.95, 1.4, 0.16, 2, 0.02), [pages, pages, pages, pages, coverM, pages]);
  book.castShadow = true; g.add(book);
  // grampos dourados no topo
  for (const x of [-0.25, 0.25]) g.add(at(box(0.12, 0.03, 0.2, goldMat(), 0.01), x, 0.66, 0));
  g.rotation.set(-0.12, -0.45, 0.06);
  return { obj: g, scale: 1.0 };
}

export const MODELOS = { cimento, tinta, ceramica, fechadura, dinheiro, cartao, carne };
