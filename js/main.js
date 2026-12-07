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
    this.sunLight.shadow.camera.right = d
    
