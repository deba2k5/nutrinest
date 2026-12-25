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
  const elev = THREE.MathUtils.degToRad(6);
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
  const pts = m.profileY.map((py, i) => new THREE.Vector2(Math.max(m.profileR[i] * s, 0.002), yOf(py))).reverse();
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

  // The lid's top face.
  const capGeo = new THREE.CircleGeometry(Math.max(m.profileR[0] * s, 0.01), 96);
  capGeo.rotateX(-Math.PI / 2);
  const capMat = new THREE.MeshPhysicalMaterial({ roughness: 0.5, clearcoat: 0.4, clearcoatRoughness: 0.3 });
  capMat.color.setRGB(m.capColor[0], m.capColor[1], m.capColor[2], THREE.SRGBColorSpace);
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
    body.dispose(); capGeo.dispose(); skin.dispose(); capMat.dispose(); label.dispose();
  };

  return { scene, camera, pack, fit, dispose };
}
