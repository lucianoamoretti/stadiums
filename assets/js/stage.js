// Palco 3D: um único canvas fixo que mostra o estádio da seção visível.
import {
  WebGLRenderer, Scene, PerspectiveCamera, Group, Mesh, PlaneGeometry, ShadowMaterial,
  DirectionalLight, HemisphereLight, SpotLight, Vector3, Box3, PMREMGenerator, NeutralToneMapping,
  PCFShadowMap, Sprite, SpriteMaterial, CanvasTexture, AdditiveBlending, GLTFLoader, MeshoptDecoder, RoomEnvironment,
} from '../vendor/three.bundle.min.js?v=4';

const RAD = Math.PI / 180;
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const smooth = (t) => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
const TRAVEL = 46; // quanto o modelo anda na vertical ao trocar de estádio

export function createStage(canvas, stadiums, { reducedMotion, onState }) {
  const renderer = new WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'high-performance' });
  renderer.toneMapping = NeutralToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = PCFShadowMap;
  renderer.shadowMap.autoUpdate = false;

  const scene = new Scene();
  const pmrem = new PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  const camera = new PerspectiveCamera(20, 1, 1, 400);

  const key = new DirectionalLight(0xfff1dc, 2.6);
  key.position.set(-26, 40, 22);
  key.castShadow = true;
  key.shadow.mapSize.set(2048, 2048);
  Object.assign(key.shadow.camera, { left: -26, right: 26, top: 26, bottom: -26, near: 5, far: 110 });
  key.shadow.bias = -0.0006;
  key.shadow.normalBias = 0.03;
  key.shadow.radius = 5;
  const fill = new HemisphereLight(0xffffff, 0xb9c4d0, 0.5);
  scene.add(key, fill);

  // versão com LED: uma luz por refletor da miniatura
  const LID = 4.15; // curso de cada folha do teto retrátil, em cm
  const STAND = 1.36; // altura que o stand acrescenta, em cm
  const floods = [0, 1, 2, 3].map(() => {
    const l = new SpotLight(0xfff3dd, 0, 70, 1.02, 0.85, 1.25);
    l.visible = false;
    scene.add(l, l.target);
    return l;
  });
  const glowCanvas = document.createElement('canvas');
  glowCanvas.width = glowCanvas.height = 128;
  const gx = glowCanvas.getContext('2d');
  const gr = gx.createRadialGradient(64, 64, 0, 64, 64, 64);
  gr.addColorStop(0, 'rgba(255,250,235,1)'); gr.addColorStop(0.12, 'rgba(255,242,214,.55)'); gr.addColorStop(0.4, 'rgba(255,232,190,.13)'); gr.addColorStop(1, 'rgba(255,225,180,0)');
  gx.fillStyle = gr; gx.fillRect(0, 0, 128, 128);
  const glowTexture = new CanvasTexture(glowCanvas);

  const floorMat = new ShadowMaterial({ opacity: 0.2 });
  const floor = new Mesh(new PlaneGeometry(300, 300), floorMat);
  floor.rotation.x = -Math.PI / 2;
  floor.position.y = -0.01;
  floor.receiveShadow = true;
  scene.add(floor);

  const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
  const models = new Map();
  // com muitos estádios, só os últimos vistos ficam na memória
  const KEEP = 5;
  function trim() {
    for (const [id, m] of models) {
      if (models.size < KEEP) break;
      if (!m.loaded || m.root.visible || id === active) continue;
      m.root.traverse((o) => {
        if (o.isMesh) o.geometry.dispose();
        if (o.material) o.material.dispose();
      });
      scene.remove(m.root);
      models.delete(id);
    }
  }
  function load(id) {
    if (models.has(id)) { const hit = models.get(id); models.delete(id); models.set(id, hit); return hit.ready; }
    trim();
    const st = stadiums.find((s) => s.id === id);
    const m = { id, st, root: new Group(), layers: {}, loaded: false, y: -TRAVEL, settle: 0 };
    m.root.visible = false;
    scene.add(m.root);
    models.set(id, m);
    m.ready = loader.loadAsync(`assets/models/${id}.glb?v=7`).then((gltf) => {
      for (const name of Object.keys(st.lift)) {
        const holder = new Group();
        // o teto retrátil são duas folhas que correm nos trilhos
        if (name === 'lid') {
          m.lids = ['lida', 'lidb'].map((n) => { const leaf = new Group(); leaf.add(gltf.scene.getObjectByName(n)); holder.add(leaf); return leaf; });
        } else holder.add(gltf.scene.getObjectByName(name));
        m.layers[name] = holder;
        m.root.add(holder);
      }
      m.stand = gltf.scene.getObjectByName('stand');
      m.root.add(m.stand);
      m.leds = [];
      for (let i = 0; i < st.led.n; i++) {
        const lamp = gltf.scene.getObjectByName(`led${i}`);
        m.layers[st.led.layer].add(lamp);
        lamp.traverse((o) => { if (o.isMesh) { o.material.emissive.set(0xfff0d6); m.lampMaterial = o.material; } });
        const at = new Box3().setFromObject(lamp).getCenter(new Vector3());
        const glow = new Sprite(new SpriteMaterial({ map: glowTexture, blending: AdditiveBlending, transparent: true, depthWrite: false, toneMapped: false, opacity: 0 }));
        glow.position.copy(at);
        glow.position.y -= 0.05;
        glow.scale.setScalar(st.id === 'baixada' ? 2.6 : 3.8);
        m.layers[st.led.layer].add(glow);
        m.leds.push({ lamp, glow, at });
      }
      m.root.traverse((o) => {
        if (!o.isMesh) return;
        const glass = o.material.name.startsWith('glass');
        o.castShadow = !glass;
        o.receiveShadow = true;
        if (glass) {
          o.material.opacity = 0.42;
          o.material.depthWrite = false;
          o.material.envMapIntensity = 1.6;
        }
      });
      m.loaded = true;
      shadowDirty = true;
      wake();
    }).catch((e) => { models.delete(id); scene.remove(m.root); throw e; });
    return m.ready;
  }

  // estado alvo e atual
  const cam = { az: 58, el: 22, d: 70, x: 0, y: 2, z: 0, ox: 0, oy: 0 };
  const goal = { ...cam };
  let active = null;
  let direction = 1;
  let explode = 0, explodeGoal = 0;
  let night = 0, nightGoal = 0;
  let spin = !reducedMotion;
  let calm = false;       // galeria visível: sem giro automático
  let lastDrag = -1e9;
  let drift = 0;          // giro acumulado pelo usuário e pela apresentação
  let exploring = false;
  let W = 1, H = 1;
  let shadowDirty = true;
  const hidden = new Set();
  let lidOn = false, lid = 0;

  function fit() {
    // afasta a câmera em telas estreitas para o estádio caber inteiro
    const a = W / H;
    return a >= 1.5 ? 1 : a >= 1 ? 1.5 / a : 1.5 / Math.max(a, 0.62) * (a < 0.62 ? Math.pow(0.62 / a, 0.75) : 1);
  }

  function setView(view, { ox = 0, oy = 0, zoom = 1, keepDrift = false } = {}) {
    const [az, el] = view.a;
    if (!keepDrift) {
      // guarda o ângulo atual e segue pelo caminho mais curto
      const now = cam.az;
      drift = 0;
      goal.az = az + 360 * Math.round((now - az) / 360);
    }
    goal.el = el;
    goal.d = view.d * zoom;
    goal.x = view.t[0]; goal.y = view.t[2]; goal.z = -view.t[1];
    goal.ox = ox; goal.oy = oy;
    wake();
  }

  function show(id, dir = 1) {
    if (active === id) return;
    direction = dir;
    active = id;
    const start = () => {
      const m = models.get(id);
      if (!m || active !== id) return;
      if (Math.abs(m.y) > TRAVEL * 0.9 || !m.root.visible) m.y = -direction * TRAVEL;
      m.settle = reducedMotion ? 1 : Math.min(m.settle, 0);
      if (reducedMotion) m.y = 0;
      onState?.({ loading: false });
      wake();
    };
    if (!models.get(id)?.loaded) onState?.({ loading: true });
    load(id).then(start).catch(() => onState?.({ loading: false, failed: true }));
    wake();
  }

  // a página inicial não usa o palco: o modelo sai de cena
  function hide(dir = 1) { direction = dir; active = null; onState?.({ loading: false }); wake(); }

  function resize() {
    W = window.innerWidth; H = window.innerHeight;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, W < 800 ? 1.6 : 1.75));
    renderer.setSize(W, H, false);
    camera.aspect = W / H;
    wake();
  }

  let raf = 0, prev = 0, idle = 0;
  function wake() { idle = 0; if (!raf && !document.hidden) { prev = performance.now(); raf = requestAnimationFrame(tick); } }

  function step(dt) {
    let moving = false;
    const k = 1 - Math.exp(-dt * (exploring ? 7 : 3.6));
    const now = performance.now();
    if (spin && !calm && now - lastDrag > 2500) { drift += dt * (exploring ? 9 : 5); moving = true; }
    for (const p of ['el', 'd', 'x', 'y', 'z', 'ox', 'oy']) {
      const diff = goal[p] - cam[p];
      cam[p] += diff * k;
      if (Math.abs(diff) > 0.002) moving = true;
    }
    const azDiff = goal.az + drift - cam.az;
    cam.az += azDiff * k;
    if (Math.abs(azDiff) > 0.01) moving = true;

    if (Math.abs(explodeGoal - explode) > 0.0005) { explode += (explodeGoal - explode) * (1 - Math.exp(-dt * 5)); shadowDirty = true; moving = true; }
    if (lid !== (lidOn ? 1 : 0)) { lid = lidOn ? Math.min(1, lid + dt / 1.6) : Math.max(0, lid - dt / 1.6); moving = true; }
    if (Math.abs(nightGoal - night) > 0.002) { night += (nightGoal - night) * (1 - Math.exp(-dt * 4)); shadowDirty = true; moving = true; }

    for (const m of models.values()) {
      if (!m.loaded) continue;
      const on = m.id === active;
      const target = on ? 0 : direction * TRAVEL;
      const wasVisible = m.root.visible;
      if (on) {
        m.root.visible = true;
        m.y += (0 - m.y) * (1 - Math.exp(-dt * 4.2));
        if (Math.abs(m.y) < 0.01) m.y = 0;
        if (m.settle < 1) { m.settle = Math.min(1, m.settle + dt / 2.1); }
      } else if (m.root.visible) {
        m.y += (target - m.y) * (1 - Math.exp(-dt * 3.4));
        if (Math.abs(target - m.y) < TRAVEL * 0.08) { m.root.visible = false; m.settle = 0; }
      }
      if (!m.root.visible && !wasVisible) continue;
      m.root.position.y = m.y + STAND * night;
      m.stand.visible = night > 0.02;
      if (m.lampMaterial) m.lampMaterial.emissiveIntensity = 7 * night;
      m.leds.forEach((l) => { l.lamp.visible = night > 0.02; l.glow.visible = night > 0.05; l.glow.material.opacity = night; });
      if (m.lids && m.slid !== lid) {
        m.lids[0].position.z = LID * smooth(lid); m.lids[1].position.z = -LID * smooth(lid);
        m.slid = lid; shadowDirty = true; moving = true;
      }
      Object.entries(m.st.lift).forEach(([name, h], i) => {
        // montagem: cada andar desce um pouco depois do anterior
        const t = on ? smooth((m.settle * 1.7) - i * 0.14) : 1;
        const y = h * (explode + (1 - t) * 1.1);
        const g = m.layers[name];
        if (Math.abs(g.position.y - y) > 0.0005) { g.position.y = y; shadowDirty = true; moving = true; }
        const vis = !(on && hidden.has(name));
        if (g.visible !== vis) { g.visible = vis; shadowDirty = true; }
      });
      if (m.y !== 0 || m.settle < 1 || wasVisible !== m.root.visible) { shadowDirty = true; moving = true; }
    }

    key.intensity = 2.6 - 2.3 * night;
    fill.intensity = 0.5 - 0.42 * night;
    scene.environmentIntensity = 0.62 - 0.46 * night;
    const lit = models.get(active);
    floods.forEach((f, i) => {
      const led = lit?.loaded && night > 0.01 ? lit.leds[i] : null;
      f.visible = !!led;
      if (!led) return;
      led.lamp.parent.updateWorldMatrix(true, false);
      f.position.copy(led.at).applyMatrix4(led.lamp.parent.matrixWorld);
      f.target.position.set(led.at.x * -0.12, lit.root.position.y + 0.3 + lit.st.lift[lit.st.led.layer] * explode * 0.25, led.at.z * -0.12);
      f.intensity = (lit.leds.length === 2 ? 130 : 84) * Math.pow(led.at.length() / 8, 1.1) * night;
    });
    floorMat.opacity = 0.2 + 0.2 * night;
    return moving;
  }

  const target = new Vector3();
  function render() {
    const f = fit();
    // com os andares abertos a câmera recua e sobe junto
    const m = active && models.get(active);
    const lift = m ? Math.max(...Object.values(m.st.lift)) * explode : 0;
    const d = (cam.d + lift * 2.9) * f;
    const az = cam.az * RAD, el = cam.el * RAD;
    target.set(cam.x, cam.y + STAND * night * 0.6 + lift * 0.45, cam.z);
    camera.position.set(
      target.x + Math.cos(el) * Math.sin(az) * d,
      Math.max(0.35, target.y + Math.sin(el) * d),
      target.z + Math.cos(el) * Math.cos(az) * d,
    );
    camera.lookAt(target);
    camera.setViewOffset(W, H, -cam.ox * W, -cam.oy * H, W, H);
    if (shadowDirty) { renderer.shadowMap.needsUpdate = true; shadowDirty = false; }
    renderer.render(scene, camera);
  }

  function tick(t) {
    raf = 0;
    const dt = Math.min(0.05, (t - prev) / 1000 || 0.016);
    prev = t;
    const moving = step(dt);
    render();
    idle = moving ? 0 : idle + 1;
    if (idle < 3 && !document.hidden) raf = requestAnimationFrame(tick);
  }
  document.addEventListener('visibilitychange', wake);
  window.addEventListener('resize', resize);
  resize();

  // arrastar para girar
  const pointers = new Map();
  let pinch = 0;
  function bindDrag(el, { zoom = () => false } = {}) {
    el.addEventListener('pointerdown', (e) => {
      if (e.target.closest('button, a, input, .glass')) return;
      pointers.set(e.pointerId, [e.clientX, e.clientY]);
      el.setPointerCapture?.(e.pointerId);
      el.classList.add('dragging');
    });
    el.addEventListener('pointermove', (e) => {
      const p = pointers.get(e.pointerId);
      if (!p) return;
      const dx = e.clientX - p[0], dy = e.clientY - p[1];
      p[0] = e.clientX; p[1] = e.clientY;
      if (pointers.size === 2 && zoom()) {
        const [a, b] = [...pointers.values()];
        const dist = Math.hypot(a[0] - b[0], a[1] - b[1]);
        if (pinch) goal.d = clamp(goal.d * pinch / dist, 9, 110);
        pinch = dist;
      } else {
        drift -= dx * 0.28;
        if (zoom() || e.pointerType === 'mouse') goal.el = clamp(goal.el + dy * 0.2, 3, 89);
      }
      lastDrag = performance.now();
      wake();
    });
    const end = (e) => { pointers.delete(e.pointerId); pinch = 0; if (!pointers.size) el.classList.remove('dragging'); };
    el.addEventListener('pointerup', end);
    el.addEventListener('pointercancel', end);
    el.addEventListener('wheel', (e) => {
      if (!zoom()) return;
      e.preventDefault();
      goal.d = clamp(goal.d * Math.exp(e.deltaY * 0.0011), 9, 110);
      lastDrag = performance.now();
      wake();
    }, { passive: false });
  }

  return {
    load, show, hide, setView, bindDrag, wake,
    setExplode(v) { explodeGoal = v; wake(); },
    setNight(v) { nightGoal = v ? 1 : 0; wake(); },
    setSpin(v) { spin = v; lastDrag = -1e9; wake(); },
    setCalm(v) { if (calm !== v) { calm = v; wake(); } },
    setExploring(v) { exploring = v; wake(); },
    setLayer(name, on) { if (name === 'lid') lidOn = on; else on ? hidden.delete(name) : hidden.add(name); wake(); },
    nudge(dx, dy, dz) { drift += dx; goal.el = clamp(goal.el + dy, 3, 89); goal.d = clamp(goal.d * dz, 9, 110); lastDrag = performance.now(); wake(); },
    get spinning() { return spin; },
    // usado nos testes
    _advance(s) { for (let i = 0; i < s * 30; i++) step(1 / 30); shadowDirty = true; render(); },
  };
}
