import * as THREE from "three";
import {
  geoToLocal,
  EMBEDDED_ROADS,
  PARK_AREAS,
  LANDMARK_BUILDINGS
} from "./map-data.js";

function createProceduralPBRTextures() {
  const winCanvas = document.createElement("canvas");
  winCanvas.width = 512;
  winCanvas.height = 1024;
  const wctx = winCanvas.getContext("2d");

  const bumpCanvas = document.createElement("canvas");
  bumpCanvas.width = 512;
  bumpCanvas.height = 1024;
  const bctx = bumpCanvas.getContext("2d");

  wctx.fillStyle = "#dfd6c7";
  wctx.fillRect(0, 0, 512, 1024);
  bctx.fillStyle = "#808080";
  bctx.fillRect(0, 0, 512, 1024);

  for (let i = 0; i < 12000; i++) {
    const x = Math.random() * 512;
    const y = Math.random() * 1024;
    const v = 200 + Math.floor(Math.random() * 35);
    wctx.fillStyle = `rgba(${v},${v - 8},${v - 20},0.22)`;
    wctx.fillRect(x, y, 2, 2);
  }

  for (let y = 0; y < 1024; y += 128) {
    wctx.fillStyle = "#bfb29e";
    wctx.fillRect(0, y, 512, 12);
    wctx.fillStyle = "#f3ede2";
    wctx.fillRect(0, y + 12, 512, 6);

    bctx.fillStyle = "#ffffff";
    bctx.fillRect(0, y, 512, 14);
  }

  for (let y = 28; y < 980; y += 128) {
    for (let x = 36; x < 460; x += 112) {
      wctx.fillStyle = "rgba(30, 27, 24, 0.25)";
      wctx.fillRect(x - 10, y + 84, 84, 14);

      wctx.fillStyle = "#f7f3eb";
      wctx.fillRect(x - 6, y - 6, 76, 92);
      bctx.fillStyle = "#dcdcdc";
      bctx.fillRect(x - 6, y - 6, 76, 92);

      bctx.fillStyle = "#252525";
      bctx.fillRect(x, y, 64, 80);

      const grad = wctx.createLinearGradient(x, y, x + 64, y + 80);
      const lit = (x + y) % 5 === 0;
      if (lit) {
        grad.addColorStop(0, "#fef08a");
        grad.addColorStop(1, "#d97706");
      } else {
        grad.addColorStop(0, "#1e293b");
        grad.addColorStop(0.45, "#475569");
        grad.addColorStop(1, "#0f172a");
      }
      wctx.fillStyle = grad;
      wctx.fillRect(x, y, 64, 80);

      wctx.fillStyle = "#78716c";
      wctx.fillRect(x, y, 64, 18);

      wctx.fillStyle = "#f1f5f9";
      wctx.fillRect(x + 30, y, 4, 80);
      wctx.fillRect(x, y + 38, 64, 4);

      wctx.fillStyle = "#18181b";
      wctx.fillRect(x - 10, y + 54, 84, 4);
      wctx.fillRect(x - 10, y + 82, 84, 5);
      for (let bx = x - 8; bx <= x + 72; bx += 8) {
        wctx.fillRect(bx, y + 54, 2.5, 30);
      }
    }
  }

  const facadeTex = new THREE.CanvasTexture(winCanvas);
  facadeTex.wrapS = THREE.RepeatWrapping;
  facadeTex.wrapT = THREE.RepeatWrapping;
  facadeTex.colorSpace = THREE.SRGBColorSpace;
  facadeTex.anisotropy = 8;

  const facadeBump = new THREE.CanvasTexture(bumpCanvas);
  facadeBump.wrapS = THREE.RepeatWrapping;
  facadeBump.wrapT = THREE.RepeatWrapping;

  const roadCanvas = document.createElement("canvas");
  roadCanvas.width = 512;
  roadCanvas.height = 512;
  const rctx = roadCanvas.getContext("2d");

  const roadBumpCanvas = document.createElement("canvas");
  roadBumpCanvas.width = 512;
  roadBumpCanvas.height = 512;
  const rbctx = roadBumpCanvas.getContext("2d");

  rctx.fillStyle = "#25282e";
  rctx.fillRect(0, 0, 512, 512);
  rbctx.fillStyle = "#808080";
  rbctx.fillRect(0, 0, 512, 512);

  for (let i = 0; i < 24000; i++) {
    const rx = Math.random() * 512;
    const ry = Math.random() * 512;
    const shade = 26 + Math.floor(Math.random() * 34);
    rctx.fillStyle = `rgb(${shade},${shade + 2},${shade + 4})`;
    rctx.fillRect(rx, ry, 2, 2);

    const bShade = 90 + Math.floor(Math.random() * 80);
    rbctx.fillStyle = `rgb(${bShade},${bShade},${bShade})`;
    rbctx.fillRect(rx, ry, 2, 2);
  }

  rctx.fillStyle = "rgba(12, 14, 18, 0.34)";
  rctx.fillRect(84, 0, 96, 512);
  rctx.fillRect(332, 0, 96, 512);

  rctx.fillStyle = "#e2e8f0";
  rctx.fillRect(18, 0, 8, 512);
  rctx.fillRect(486, 0, 8, 512);

  rctx.fillStyle = "#f8fafc";
  rctx.fillRect(250, 36, 12, 168);
  rctx.fillRect(250, 292, 12, 168);

  const roadTex = new THREE.CanvasTexture(roadCanvas);
  roadTex.wrapS = THREE.RepeatWrapping;
  roadTex.wrapT = THREE.RepeatWrapping;
