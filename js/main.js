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
    this.renderer.setSize(window.innerWidth,
