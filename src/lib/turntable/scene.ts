import type { BuildModel } from "./types";

type Three = typeof import("three");

/**
 * The lit 3D pack built from a turntable model, framed like its photo: a narrow lens looking very slightly
 * down so the lid's top shows. Shared by the full viewer and the small card spinners.
 */
export function createPackScene(THREE: Three, m: BuildModel, anisotropy = 1) {
  const s = 1 / 100; // photo px → world units
  const half = (m.size / 2) * s;
  const yOf = (py: number) => (m.size / 2 - py) * s;
  const yTop = yOf(m.top), yBot = yOf(m.bottom);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(14, 1, 1, 100);
  const dist = half / Math.tan(THREE.MathUtils.degToRad(7));
  // Looking down a little, so the lid's round top face shows.
  const elev = THREE.MathUtils.degToRad(10);
  camera.position.set(0, Math.sin(elev) * dist, Math.cos(elev) * dist);
  camera.lookAt(0, 0, 0);

  // Lighting: soft studio fill, a key from front-left, a warm fill from the right and a rim from behind.
  scene.add(new THREE.HemisphereLight(0xffffff, 0xe9e3d3, 1.55));
  const key = new THREE.DirectionalLight(0xffffff, 1.9);
  key.position.set(-4, 3, 6);
  const fill = new THREE.DirectionalLight(0xfff1dc, 0.45);
  fill.position.set(5, 1, 3);
  const rim = new THREE.DirectionalLight(0xffffff, 1.1);
  rim.position.set(3, 4, -6);
  scene.add(key, fill, rim);

  // The pack: a surface of revolution following its measured outline, wrapped in the unwrapped label.
  // Round the lid's top edge (a quarter-circle fillet) and soften the base, so the pack never ends in a hard,
  // boxy corner.
  const rAt = (py: number) => {
    let best = m.profileR[0];
    for (let i = 0; i < m.profileY.length; i++) if (m.profileY[i] <= py) best = m.profileR[i];
    return best;
  };
  const fTop = Math.max(5, rAt(m.top + 12) * 0.09);
  const fBot = Math.max(3, rAt(m.bottom - 12) * 0.05);
  const rTop = rAt(m.top + fTop), rBot = rAt(m.bottom - fBot);
  const shaped = m.profileY.map((py, i) => {
    let r = m.profileR[i];
    if (py < m.top + fTop) {
      const d = m.top + fTop - py; // 0 at the start of the fillet, fTop at the very top
      r = Math.min(r, rTop - fTop + Math.sqrt(Math.max(0, fTop * fTop - d * d)));
    } else if (py > m.bottom - fBot) {
      const d = py - (m.bottom - fBot);
      r = Math.min(r, rBot - fBot + Math.sqrt(Math.max(0, fBot * fBot - d * d)));
    }
    return r;
  });
  // Extra points along the fillets so their curve is smooth.
  const extraTop: [number, number][] = [], extraBot: [number, number][] = [];
  for (let t = 1; t < 8; t++) {
    const a = (t / 8) * (Math.PI / 2);
    extraTop.push([m.top + fTop - fTop * Math.sin(a), rTop - fTop + fTop * Math.cos(a)]);
    extraBot.push([m.bottom - fBot + fBot * Math.sin(a), rBot - fBot + fBot * Math.cos(a)]);
  }
  const all = m.profileY.map((py, i) => [py, shaped[i]] as [number, number]).filter(([py]) => py >= m.top + fTop && py <= m.bottom - fBot);
  const outline = [[m.top, rTop - fTop] as [number, number], ...extraTop.reverse(), ...all, ...extraBot, [m.bottom, rBot - fBot] as [number, number]];
  const pts = outline.map(([py, r]) => new THREE.Vector2(Math.max(r * s, 0.002), yOf(py))).reverse();
  const body = new THREE.LatheGeometry(pts, 160);
  const pos = body.getAttribute("position");
  const uv = body.getAttribute("uv");
  for (let i = 0; i < pos.count; i++) uv.setY(i, (yTop - pos.getY(i)) / (yTop - yBot));
  uv.needsUpdate = true;

  const label = new THREE.DataTexture(m.pixels, m.width, m.height, THREE.RGBAFormat);
  label.colorSpace = THREE.SRGBColorSpace;
  label.wrapS = THREE.RepeatWrapping;
  label.generateMipmaps = true;
  label.minFilter = THREE.LinearMipmapLinearFilter;
  label.magFilter = THREE.LinearFilter;
  label.anisotropy = anisotropy;
  label.needsUpdate = true;

  const skin = new THREE.MeshPhysicalMaterial({
    map: label,
    emissive: 0xffffff,
    emissiveMap: label,
    emissiveIntensity: 0.32,
    roughness: 0.48,
    metalness: 0,
    clearcoat: 0.55,
    clearcoatRoughness: 0.28,
    side: THREE.DoubleSide,
  });
  const pack = new THREE.Group();
  pack.add(new THREE.Mesh(body, skin));

  // The lid's top face: a disc with a soft radial highlight and a rim ring, so it reads as round.
  const capR = Math.max((rTop - fTop) * s, 0.01);
  const capGeo = new THREE.CircleGeometry(capR, 128);
  capGeo.rotateX(-Math.PI / 2);
  const capMat = new THREE.MeshPhysicalMaterial({ roughness: 0.45, clearcoat: 0.5, clearcoatRoughness: 0.25 });
  let capTex: import("three").CanvasTexture | null = null;
  if (typeof document !== "undefined") {
    const c = document.createElement("canvas");
    c.width = c.height = 256;
    const g = c.getContext("2d");
    if (g) {
      // The lid's colour, averaged all round its side (just below the rim) from the unwrapped label.
      let sr = 0, sg = 0, sb = 0, n = 0;
      const y0 = Math.floor(m.height * 0.03), y1 = Math.max(y0 + 1, Math.floor(m.height * 0.07));
      for (let y = y0; y < y1; y++) for (let x = 0; x < m.width; x += 4) {
        const o = (y * m.width + x) * 4;
        sr += m.pixels[o]; sg += m.pixels[o + 1]; sb += m.pixels[o + 2]; n++;
      }
      const [r, gr, b] = n ? [sr / n, sg / n, sb / n] : m.capColor.map((v) => v * 255);
      const tone = (k: number) => `rgb(${Math.min(255, Math.round(r * k))},${Math.min(255, Math.round(gr * k))},${Math.min(255, Math.round(b * k))})`;
      const grad = g.createRadialGradient(110, 100, 8, 128, 128, 128);
      grad.addColorStop(0, tone(1.12));
      grad.addColorStop(0.75, tone(1.04));
      grad.addColorStop(1, tone(0.92));
      g.fillStyle = grad;
      g.fillRect(0, 0, 256, 256);
      g.strokeStyle = tone(0.95);
      g.lineWidth = 3;
      g.beginPath();
      g.arc(128, 128, 104, 0, Math.PI * 2);
      g.stroke();
      capTex = new THREE.CanvasTexture(c);
      capTex.colorSpace = THREE.SRGBColorSpace;
      capMat.map = capTex;
      // Same gentle self-light as the label, so the top matches the sides' brightness.
      capMat.emissive.set(0xffffff);
      capMat.emissiveMap = capTex;
      capMat.emissiveIntensity = 0.42;
    }
  }
  if (!capTex) capMat.color.setRGB(m.capColor[0], m.capColor[1], m.capColor[2], THREE.SRGBColorSpace);
  const cap = new THREE.Mesh(capGeo, capMat);
  cap.position.y = yTop;
  pack.add(cap);
  scene.add(pack);

  /** Keeps the whole photo square in view whatever the box shape. */
  const fit = (w: number, h: number) => {
    camera.aspect = w / h;
    camera.fov = w >= h ? 14 : THREE.MathUtils.radToDeg(2 * Math.atan(Math.tan(THREE.MathUtils.degToRad(7)) / camera.aspect));
    camera.updateProjectionMatrix();
  };

  const dispose = () => {
    body.dispose(); capGeo.dispose(); skin.dispose(); capMat.dispose(); label.dispose(); capTex?.dispose();
  };

  return { scene, camera, pack, fit, dispose };
}
