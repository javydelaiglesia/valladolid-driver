import * as THREE from "three";
import { fetchValladolidOSM, geoToLocal, SPAWN_POINTS } from "./map-data.js";
import { ValladolidCity } from "./city-builder.js";
import { PlayerVehicle } from "./vehicle.js";
import { TrafficSystem } from "./traffic.js";
import { GameUI } from "./ui.js";

function createSkyTexture(isNight = false) {
  const canvas = document.createElement("canvas");
  canvas.width = 64;
  canvas.height = 256;
  const ctx = canvas.getContext("2d");

  const grad = ctx.createLinearGradient(0, 0, 0, 256);
  if (isNight) {
    grad.addColorStop(0.0, "#050811");
    grad.addColorStop(0.55, "#0f172a");
    grad.addColorStop(0.85, "#1e293b");
    grad.addColorStop(1.0, "#1e1b4b");
  } else {
    grad.addColorStop(0.0, "#1d4ed8");
    grad.addColorStop(0.45, "#38bdf8");
    grad.addColorStop(0.82, "#bae6fd");
    grad.addColorStop(1.0, "#fef3c7");
  }

  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 64, 256);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

class ValladolidDriverGame {
  constructor() {
    this.canvas = document.getElementById("game-canvas");
    this.quality = "mobile";
    this.isNight = false;
    this.isPaused = false;
    this.osmData = null;

    this.initRenderer();
    this.initScene();
    this.setupUIEvents();
    this.loadWorld();
  }

  initRenderer() {
    this.renderer = new THREE.WebGLRenderer({
      canvas: this.canvas,
      antialias: true,
      powerPreference: "high-performance"
    });
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.08;
    this.applyQualitySettings(this.quality);

    window.addEventListener("resize", () => {
      this.camera.aspect = window.innerWidth / window.innerHeight;
      this.camera.updateProjectionMatrix();
      this.renderer.setSize(window.innerWidth, window.innerHeight);
    });
  }

  applyQualitySettings(quality) {
    this.quality = quality;
    if (!this.renderer) return;

    if (quality === "mobile") {
      this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.35));
      this.renderer.shadowMap.enabled = false;
    } else if (quality === "medium") {
      this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.75));
      this.renderer.shadowMap.enabled = false;
    } else {
      this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
      this.renderer.shadowMap.enabled = true;
      this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    }
  }

  buildEnvironmentMap() {
    if (this.envRT) {
      this.envRT.dispose();
    }
    const pmrem = new THREE.PMREMGenerator(this.renderer);
    const envScene = new THREE.Scene();
    envScene.background = createSkyTexture(this.isNight);

    const sunOrb = new THREE.Mesh(
      new THREE.SphereGeometry(4, 12, 12),
      new THREE.MeshBasicMaterial({ color: this.isNight ? 0x94a3b8 : 0xfffbeb })
    );
    sunOrb.position.set(16, 22, 14);
    envScene.add(sunOrb);

    this.envRT = pmrem.fromScene(envScene, 0.04);
    this.scene.environment = this.envRT.texture;
    this.scene.environmentIntensity = this.isNight ? 0.25 : 0.75;
    pmrem.dispose();
  }

  initScene() {
    this.scene = new THREE.Scene();
    this.scene.background = createSkyTexture(false);
    this.scene.fog = new THREE.FogExp2(0xdbeafe, 0.00125);

    this.camera = new THREE.PerspectiveCamera(
      62,
      window.innerWidth / window.innerHeight,
      0.5,
      950
    );

    this.hemiLight = new THREE.HemisphereLight(0xe0f2fe, 0x78716c, 1.05);
    this.scene.add(this.hemiLight);

    this.sunLight = new THREE.DirectionalLight(0xfffbeb, 1.75);
    this.sunLight.position.set(160, 260, 140);
    this.sunLight.castShadow = true;
    this.sunLight.shadow.mapSize.width = 1024;
    this.sunLight.shadow.mapSize.height = 1024;
    this.sunLight.shadow.camera.near = 20;
    this.sunLight.shadow.camera.far = 700;
    const d = 220;
    this.sunLight.shadow.camera.left = -d;
    this.sunLight.shadow.camera.right = d;
    this.sunLight.shadow.camera.top = d;
    this.sunLight.shadow.camera.bottom = -d;
    this.scene.add(this.sunLight);

    this.buildEnvironmentMap();
  }

  toggleDayNight() {
    this.isNight = !this.isNight;
    const btn = document.getElementById("btn-lights");
    if (this.scene.background && this.scene.background.dispose) {
      this.scene.background.dispose();
    }
    this.scene.background = createSkyTexture(this.isNight);

    if (this.isNight) {
      this.scene.fog.color.setHex(0x090d16);
      this.hemiLight.intensity = 0.35;
      this.sunLight.intensity = 0.28;
      if (btn) btn.textContent = "🌙";
    } else {
      this.scene.fog.color.setHex(0xdbeafe);
      this.hemiLight.intensity = 1.05;
      this.sunLight.intensity = 1.75;
      if (btn) btn.textContent = "☀️";
    }
    this.buildEnvironmentMap();
  }

  setProgress(pct, text) {
    const bar = document.getElementById("progress-bar");
    const status = document.getElementById("loading-status");
    if (bar) bar.style.width = `${pct}%`;
    if (status) status.textContent = text;
  }

  async loadWorld() {
    this.setProgress(15, "Cargando coordenadas reales de Valladolid...");
    this.osmData = await fetchValladolidOSM((pct, msg) => this.setProgress(pct, msg));

    this.setProgress(75, "Construyendo calles, plazas y edificios 3D...");
    this.city = new ValladolidCity(this.scene, this.quality);
    this.city.build(this.osmData);

    this.setProgress(90, "Preparando vehículo y tráfico urbano...");
    this.vehicle = new PlayerVehicle(this.scene, this.quality);
    this.traffic = new TrafficSystem(this.scene, this.quality);
    this.ui = new GameUI();

    this.spawnAtKey("zorrilla");

    const sourceLabel =
      this.osmData.source === "osm+embedded"
        ? `Cartografía real OpenStreetMap cargada (${this.osmData.buildings.length} edificios)`
        : "Cartografía real integrada de Valladolid lista";

    this.setProgress(100, sourceLabel);

    const startBtn = document.getElementById("btn-start");
    startBtn.disabled = false;
    startBtn.textContent = "CONDUCIR POR VALLADOLID";
  }

  spawnAtKey(key) {
    const sp = SPAWN_POINTS[key] || SPAWN_POINTS.zorrilla;
    const local = geoToLocal(sp.lat, sp.lon);
    this.vehicle.spawnAt(local.x, local.z, sp.heading);
  }

  setupUIEvents() {
    document.querySelectorAll(".q-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        document.querySelectorAll(".q-btn").forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        this.quality = btn.dataset.quality;
        this.applyQualitySettings(this.quality);
        const optQual = document.getElementById("opt-quality");
        if (optQual) optQual.value = this.quality;
      });
    });

    document.getElementById("btn-start").addEventListener("click", () => {
      const spawnKey = document.getElementById("spawn-select").value;
      this.spawnAtKey(spawnKey);
      document.getElementById("loading-screen").classList.add("hidden");
      document.getElementById("hud").classList.remove("hidden");
      this.startLoop();
    });

    document.getElementById("btn-camera").addEventListener("click", () => {
      if (this.vehicle) this.vehicle.cycleCamera();
    });

    document.getElementById("btn-respawn").addEventListener("click", () => {
      if (!this.vehicle) return;
      this.vehicle.spawnAt(this.vehicle.position.x, this.vehicle.position.z, this.vehicle.heading);
    });

    document.getElementById("btn-lights").addEventListener("click", () => {
      this.toggleDayNight();
    });

    const settingsModal = document.getElementById("settings-modal");
    document.getElementById("btn-settings").addEventListener("click", () => {
      this.isPaused = true;
      settingsModal.classList.remove("hidden");
    });

    document.getElementById("btn-close-settings").addEventListener("click", () => {
      this.isPaused = false;
      settingsModal.classList.add("hidden");
    });

    document.getElementById("opt-quality").addEventListener("change", (e) => {
      this.applyQualitySettings(e.target.value);
    });

    document.getElementById("opt-traffic").addEventListener("change", (e) => {
      if (this.traffic) this.traffic.setTrafficVisible(e.target.checked);
    });

    document.getElementById("opt-pedestrians").addEventListener("change", (e) => {
      if (this.traffic) this.traffic.setPedestriansVisible(e.target.checked);
    });

    document.getElementById("opt-touch").addEventListener("change", (e) => {
      const tc = document.getElementById("touch-controls");
      if (tc) tc.style.display = e.target.checked ? "flex" : "none";
    });

    document.getElementById("btn-teleport-go").addEventListener("click", () => {
      const targetKey = document.getElementById("opt-teleport").value;
      this.spawnAtKey(targetKey);
      this.isPaused = false;
      settingsModal.classList.add("hidden");
    });

    window.addEventListener("keydown", (e) => {
      if (e.code === "KeyC" && this.vehicle) this.vehicle.cycleCamera();
      if (e.code === "KeyL") this.toggleDayNight();
      if (e.code === "KeyR" && this.vehicle) {
        this.vehicle.spawnAt(this.vehicle.position.x, this.vehicle.position.z, this.vehicle.heading);
      }
    });
  }

  startLoop() {
    let lastTime = performance.now();
    let frameCount = 0;
    let fpsTimer = 0;
    let currentFps = 60;

    const animate = (now) => {
      requestAnimationFrame(animate);

      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      frameCount++;
      fpsTimer += dt;
      if (fpsTimer >= 0.5) {
        currentFps = Math.round(frameCount / fpsTimer);
        frameCount = 0;
        fpsTimer = 0;
      }

      if (!this.isPaused) {
        this.vehicle.update(dt, this.ui.input, this.city.colliders);
        this.vehicle.updateCamera(this.camera, dt);
        this.traffic.update(dt, this.vehicle.position);

        const streetInfo = this.city.getNearestStreet(
          this.vehicle.position.x,
          this.vehicle.position.z
        );
        this.ui.updateHUD(this.vehicle, streetInfo, currentFps);
        this.ui.renderMinimap(
          this.vehicle.position,
          this.vehicle.heading,
          this.city.allRoads
        );
      }

      this.renderer.render(this.scene, this.camera);
    };

    requestAnimationFrame(animate);
  }
}

window.addEventListener("DOMContentLoaded", () => {
  new ValladolidDriverGame();
});
