import { createMotionActivity } from "./use-motion-activity";

/** A small solid model. Nothing is loaded until the switch is mounted. */
export async function createWallSwitchRenderer(canvas: HTMLCanvasElement, button: HTMLButtonElement) {
  const THREE = await import("three");
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
  renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
  renderer.setClearColor(0x000000, 0);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.08;
  const scene = new THREE.Scene();
  const camera = new THREE.OrthographicCamera(-60, 60, 60, -60, .1, 500);
  camera.position.set(9, 14, 200); camera.lookAt(0, 0, 3);
  const plastic = new THREE.MeshPhysicalMaterial({ color: 0xe9e6dd, roughness: .29, metalness: 0, clearcoat: .32, clearcoatRoughness: .24 });
  const rockerPlastic = new THREE.MeshPhysicalMaterial({ color: 0xf4f1e8, roughness: .25, metalness: 0, clearcoat: .38, clearcoatRoughness: .2 });
  const edgePlastic = new THREE.MeshStandardMaterial({ color: 0xbcb9af, roughness: .44 });
  const recessMaterial = new THREE.MeshStandardMaterial({ color: 0x41413c, roughness: .82 });
  const marker = new THREE.LineBasicMaterial({ color: 0x939087, transparent: true, opacity: .9 });
  const indicatorMaterial = new THREE.MeshStandardMaterial({ color: 0x77786e, roughness: .26, emissive: 0x000000 });
  function outline(width: number, height: number, radius: number) {
    const shape = new THREE.Shape(), x = -width / 2, y = -height / 2;
    shape.moveTo(x + radius, y); shape.lineTo(x + width - radius, y);
    shape.quadraticCurveTo(x + width, y, x + width, y + radius);
    shape.lineTo(x + width, y + height - radius); shape.quadraticCurveTo(x + width, y + height, x + width - radius, y + height);
    shape.lineTo(x + radius, y + height); shape.quadraticCurveTo(x, y + height, x, y + height - radius);
    shape.lineTo(x, y + radius); shape.quadraticCurveTo(x, y, x + radius, y);
    return shape;
  }
  function slab(width: number, height: number, depth: number, radius: number, bevel: number, material: InstanceType<typeof THREE.MeshStandardMaterial>, opening?: [number, number, number]) {
    const shape = outline(width, height, radius);
    if (opening) shape.holes.push(new THREE.Path(outline(...opening).getPoints(32).reverse()));
    const geometry = new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: bevel > 0, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 8, curveSegments: 24, steps: 1 });
    const mesh = new THREE.Mesh(geometry, material); mesh.castShadow = true; mesh.receiveShadow = true;
    return mesh;
  }
  const backing = slab(80, 80, 1.2, 5, .5, edgePlastic); backing.position.z = -.8; scene.add(backing);
  const plate = slab(81, 81, 3.7, 4.7, 1.3, plastic, [48, 67, 2.8]); scene.add(plate);
  const recess = slab(48, 67, .8, 2.8, .15, recessMaterial); recess.position.z = 1; scene.add(recess);
  const collar = slab(46.2, 65.2, .7, 2.3, .38, edgePlastic, [44.6, 63.6, 1.9]); collar.position.z = 2; scene.add(collar);
  const hinge = new THREE.Group(); hinge.position.z = 3.65; scene.add(hinge);
  const rocker = slab(41.8, 61, 2.6, 2.3, 1, rockerPlastic);
  const crown = (y: number) => .85 * Math.max(0, 1 - (y / 31.5) ** 2);
  const vertices = rocker.geometry.getAttribute("position");
  for (let index = 0; index < vertices.count; index++) {
    const z = vertices.getZ(index);
    vertices.setZ(index, z + crown(vertices.getY(index)) * Math.min(1, Math.max(0, z / 3.6)));
  }
  vertices.needsUpdate = true; rocker.geometry.computeVertexNormals(); hinge.add(rocker);
  const upperMark = new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(0, 19, 3.64 + crown(19)), new THREE.Vector3(0, 15.5, 3.64 + crown(15.5))]), marker); hinge.add(upperMark);
  const circle = new THREE.EllipseCurve(0, -19, 1.9, 1.9, 0, Math.PI * 2, false, 0);
  const lowerMark = new THREE.Line(new THREE.BufferGeometry().setFromPoints(circle.getPoints(40).map(point => new THREE.Vector3(point.x, point.y, 3.64 + crown(point.y)))), marker); hinge.add(lowerMark);
  const indicatorSocket = slab(6, 1.35, .08, .5, .12, recessMaterial); indicatorSocket.position.set(0, 24, 3.6 + crown(24)); hinge.add(indicatorSocket);
  const indicator = slab(5.2, .65, .08, .3, .05, indicatorMaterial); indicator.position.set(0, 24, 3.76 + crown(24)); hinge.add(indicator);
  const wallShadow = new THREE.Mesh(new THREE.PlaneGeometry(160, 160), new THREE.ShadowMaterial({ opacity: .17 })); wallShadow.position.z = -2.4; wallShadow.receiveShadow = true; scene.add(wallShadow);
  const light = new THREE.DirectionalLight(0xfff9ec, 2.8); light.position.set(-90, 120, 200); light.castShadow = true;
  light.shadow.mapSize.set(2048, 2048); light.shadow.camera.left = -54; light.shadow.camera.right = 54; light.shadow.camera.top = 54; light.shadow.camera.bottom = -54;
  light.shadow.normalBias = .08; light.shadow.bias = -.00004; light.shadow.radius = 5; scene.add(light);
  scene.add(new THREE.HemisphereLight(0xffffff, 0x8f8b7e, 1.6));
  const fillLight = new THREE.DirectionalLight(0xe1eaff, .55); fillLight.position.set(80, -20, 95); scene.add(fillLight);
  let destroyed = false, reduced = false, contextAvailable = true, target = 0, dirty = true;
  const checked = () => button.dataset.state === "checked";
  function synchronize() {
    target = checked() ? -.095 : .095;
    indicatorMaterial.color.set(checked() ? 0xe8ae5d : 0x77786e);
    indicatorMaterial.emissive.set(checked() ? 0x9b4809 : 0x000000);
    if (reduced) hinge.rotation.x = target;
    dirty = true;
  }
  synchronize(); hinge.rotation.x = target;
  function paint() { if (!destroyed && contextAvailable) { renderer.render(scene, camera); dirty = false; } }
  function resize() {
    const bounds = canvas.getBoundingClientRect(), width = Math.max(1, Math.round(bounds.width)), height = Math.max(1, Math.round(bounds.height));
    const extent = 43 * width / Math.max(1, button.getBoundingClientRect().width);
    camera.left = -extent; camera.right = extent; camera.top = extent * height / width; camera.bottom = -camera.top; camera.updateProjectionMatrix();
    renderer.setSize(width, height, false); paint();
  }
  const observer = new MutationObserver(() => { synchronize(); if (reduced) paint(); }); observer.observe(button, { attributes: true, attributeFilter: ["data-state"] });
  const sizing = new ResizeObserver(resize); sizing.observe(button); resize();
  function contextLost(event: Event) { event.preventDefault(); contextAvailable = false; button.dataset.renderer = "fallback"; }
  function contextRestored() { contextAvailable = true; synchronize(); resize(); button.dataset.renderer = "webgl"; }
  canvas.addEventListener("webglcontextlost", contextLost); canvas.addEventListener("webglcontextrestored", contextRestored);
  const activity = createMotionActivity(button, {
    onStatus(status) { reduced = status === "reduced"; if (reduced) { hinge.rotation.x = target; paint(); } },
    onFrame({ delta }) {
      const difference = target - hinge.rotation.x;
      if (Math.abs(difference) > .00005) { hinge.rotation.x += difference * (1 - Math.exp(-delta / 70)); dirty = true; }
      if (dirty) paint();
    },
  });
  button.dataset.renderer = "webgl";
  return {
    destroy() {
      if (destroyed) return; destroyed = true;
      activity.destroy(); observer.disconnect(); sizing.disconnect();
      canvas.removeEventListener("webglcontextlost", contextLost); canvas.removeEventListener("webglcontextrestored", contextRestored);
      const geometries = new Set<InstanceType<typeof THREE.BufferGeometry>>(), materials = new Set<InstanceType<typeof THREE.Material>>();
      scene.traverse(object => { if (object instanceof THREE.Mesh || object instanceof THREE.Line) { geometries.add(object.geometry); (Array.isArray(object.material) ? object.material : [object.material]).forEach(material => materials.add(material)); } });
      geometries.forEach(geometry => geometry.dispose()); materials.forEach(material => material.dispose()); renderer.dispose(); renderer.forceContextLoss();
      button.dataset.renderer = "fallback";
    },
  };
}
