import { geoToLocal, PARK_AREAS } from "./map-data.js";

export class GameUI {
  constructor() {
    this.input = {
      forward: false,
      brake: false,
      left: false,
      right: false,
      handbrake: false
    };

    this.speedEl = document.getElementById("speed-value");
    this.rpmBarEl = document.getElementById("rpm-bar");
    this.gearEl = document.getElementById("gear-value");
    this.fpsEl = document.getElementById("fps-counter");
    this.streetEl = document.getElementById("current-street");
    this.zoneEl = document.getElementById("current-zone");

    this.minimapCanvas = document.getElementById("minimap-canvas");
    this.mctx = this.minimapCanvas.getContext("2d");

    this.bindKeyboard();
    this.bindTouchControls();
  }

  bindKeyboard() {
    window.addEventListener("keydown", (e) => {
      switch (e.code) {
        case "KeyW":
        case "ArrowUp":
          this.input.forward = true;
          break;
        case "KeyS":
        case "ArrowDown":
          this.input.brake = true;
          break;
        case "KeyA":
        case "ArrowLeft":
          this.input.left = true;
          break;
        case "KeyD":
        case "ArrowRight":
          this.input.right = true;
          break;
        case "Space":
          this.input.handbrake = true;
          break;
      }
    });

    window.addEventListener("keyup", (e) => {
      switch (e.code) {
        case "KeyW":
        case "ArrowUp":
          this.input.forward = false;
          break;
        case "KeyS":
        case "ArrowDown":
          this.input.brake = false;
          break;
        case "KeyA":
        case "ArrowLeft":
          this.input.left = false;
          break;
        case "KeyD":
        case "ArrowRight":
          this.input.right = false;
          break;
        case "Space":
          this.input.handbrake = false;
          break;
      }
    });
  }

  bindTouchControls() {
    const bindBtn = (id, key) => {
      const el = document.getElementById(id);
      if (!el) return;

      const press = (e) => {
        e.preventDefault();
        this.input[key] = true;
        el.classList.add("pressed");
      };
      const release = (e) => {
        e.preventDefault();
        this.input[key] = false;
        el.classList.remove("pressed");
      };

      el.addEventListener("touchstart", press, { passive: false });
      el.addEventListener("touchend", release, { passive: false });
      el.addEventListener("touchcancel", release, { passive: false });
      el.addEventListener("mousedown", press);
      el.addEventListener("mouseup", release);
      el.addEventListener("mouseleave", release);
    };

    bindBtn("touch-left", "left");
    bindBtn("touch-right", "right");
    bindBtn("touch-gas", "forward");
    bindBtn("touch-brake", "brake");
    bindBtn("touch-handbrake", "handbrake");
  }

  updateHUD(vehicle, streetInfo, fps) {
    const kmh = vehicle.getSpeedKmh();
    this.speedEl.textContent = kmh;
    this.gearEl.textContent = vehicle.getGear();

    const rpmPct = Math.min(100, ((kmh % 32) / 32) * 85 + (kmh > 0 ? 15 : 0));
    this.rpmBarEl.style.width = `${rpmPct}%`;

    if (fps) {
      this.fpsEl.textContent = `${fps} FPS`;
    }

    if (streetInfo) {
      this.streetEl.textContent = streetInfo.name;
      this.zoneEl.textContent = streetInfo.zone;
    }
  }

  renderMinimap(playerPos, playerHeading, roads) {
    const ctx = this.mctx;
    const w = this.minimapCanvas.width;
    const h = this.minimapCanvas.height;
    const cx = w * 0.5;
    const cy = h * 0.5;
    const scale = 0.42; // 1 metro = 0.42 px

    ctx.clearRect(0, 0, w, h);

    // Fondo urbano oscuro
    ctx.fillStyle = "#0f172a";
    ctx.fillRect(0, 0, w, h);

    ctx.save();
    ctx.translate(cx, cy);
    // Norte siempre arriba para facilitar lectura de nombres de calles de Valladolid
    ctx.translate(-playerPos.x * scale, -playerPos.z * scale);

    // Dibujar parques (Campo Grande)
    ctx.fillStyle = "#14532d";
    for (const park of PARK_AREAS) {
      ctx.beginPath();
      park.coords.forEach(([lat, lon], idx) => {
        const pt = geoToLocal(lat, lon);
        if (idx === 0) ctx.moveTo(pt.x * scale, pt.z * scale);
        else ctx.lineTo(pt.x * scale, pt.z * scale);
      });
      ctx.closePath();
      ctx.fill();
    }

    // Dibujar calles de Valladolid
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    for (const road of roads) {
      const pts = road.coords.map(([lat, lon]) => geoToLocal(lat, lon));
      ctx.strokeStyle = road.type === "avenue" ? "#94a3b8" : "#64748b";
      ctx.lineWidth = Math.max(2.5, (road.width || 12) * scale * 0.65);

      ctx.beginPath();
      pts.forEach((p, idx) => {
        if (idx === 0) ctx.moveTo(p.x * scale, p.z * scale);
        else ctx.lineTo(p.x * scale, p.z * scale);
      });
      ctx.stroke();
    }

    // Etiquetas de lugares y calles reales
    const labels = [
      { text: "PLAZA MAYOR", lat: 41.6521, lon: -4.7285 },
      { text: "C/ SANTIAGO", lat: 41.6504, lon: -4.7286 },
      { text: "PZA. ZORRILLA", lat: 41.6487, lon: -4.7287 },
      { text: "CAMPO GRANDE", lat: 41.6463, lon: -4.7296 },
      { text: "RECOLETOS", lat: 41.6468, lon: -4.7273 },
      { text: "PASEO ZORRILLA", lat: 41.6448, lon: -4.7308 },
      { text: "PZA. COLÓN", lat: 41.6446, lon: -4.7263 }
    ];

    ctx.font = "bold 8px sans-serif";
    ctx.textAlign = "center";
    ctx.fillStyle = "#f8fafc";
    for (const lb of labels) {
      const pt = geoToLocal(lb.lat, lb.lon);
      ctx.fillText(lb.text, pt.x * scale, pt.z * scale);
    }

    ctx.restore();

    // Triángulo del jugador en el centro
    ctx.save();
    ctx.translate(cx, cy);
    // Convertir heading Three.js (0 = -Z Norte, PI = +Z Sur) a ángulo canvas
    ctx.rotate(-playerHeading + Math.PI);
    ctx.fillStyle = "#f59e0b";
    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(0, -8);
    ctx.lineTo(6, 7);
    ctx.lineTo(0, 4);
    ctx.lineTo(-6, 7);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }
}
