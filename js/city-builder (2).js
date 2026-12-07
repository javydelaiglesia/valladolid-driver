import * as THREE from "three";
import {
  geoToLocal,
  EMBEDDED_ROADS,
  ROUNDABOUTS,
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

  wctx.fillStyle = "#e2e8f0";
  wctx.fillRect(0, 0, 512, 1024);
  bctx.fillStyle = "#808080";
  bctx.fillRect(0, 0, 512, 1024);

  for (let y = 0; y < 1024; y += 128) {
    wctx.fillStyle = "#cbd5e1";
    wctx.fillRect(0, y, 512, 10);
    bctx.fillStyle = "#e5e7eb";
    bctx.fillRect(0, y, 512, 12);
  }

  for (let y = 24; y < 984; y += 128) {
    for (let x = 28; x < 476; x += 116) {
      wctx.fillStyle = "#1e293b";
      wctx.fillRect(x - 4, y - 4, 76, 92);
      bctx.fillStyle = "#d4d4d8";
      bctx.fillRect(x - 4, y - 4, 76, 92);

      const grad = wctx.createLinearGradient(x, y, x + 68, y + 84);
      const lit = (x + y) % 4 === 0;
      if (lit) {
        grad.addColorStop(0, "#fef08a");
        grad.addColorStop(1, "#f59e0b");
      } else {
        grad.addColorStop(0, "#0284c7");
        grad.addColorStop(0.5, "#0f172a");
        grad.addColorStop(1, "#1e3a8a");
      }
      wctx.fillStyle = grad;
      wctx.fillRect(x, y, 68, 84);
      bctx.fillStyle = "#3f3f46";
      bctx.fillRect(x, y, 68, 84);

      wctx.fillStyle = "rgba(255,255,255,0.22)";
      wctx.beginPath();
      wctx.moveTo(x + 6, y + 84);
      wctx.lineTo(x + 36, y);
      wctx.lineTo(x + 50, y);
      wctx.lineTo(x + 20, y + 84);
      wctx.closePath();
      wctx.fill();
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

  rctx.fillStyle = "#1e2229";
  rctx.fillRect(0, 0, 512, 512);
  rbctx.fillStyle = "#808080";
  rbctx.fillRect(0, 0, 512, 512);

  for (let i = 0; i < 20000; i++) {
    const rx = Math.random() * 512;
    const ry = Math.random() * 512;
    const shade = 24 + Math.floor(Math.random() * 26);
    rctx.fillStyle = `rgb(${shade},${shade + 2},${shade + 5})`;
    rctx.fillRect(rx, ry, 2, 2);

    const bShade = 95 + Math.floor(Math.random() * 65);
    rbctx.fillStyle = `rgb(${bShade},${bShade},${bShade})`;
    rbctx.fillRect(rx, ry, 2, 2);
  }

  rctx.fillStyle = "#e2e8f0";
  rctx.fillRect(14, 0, 8, 512);
  rctx.fillRect(490, 0, 8, 512);

  rctx.fillStyle = "#facc15";
  rctx.fillRect(252, 0, 8, 512);

  const roadTex = new THREE.CanvasTexture(roadCanvas);
  roadTex.wrapS = THREE.RepeatWrapping;
  roadTex.wrapT = THREE.RepeatWrapping;
  roadTex.colorSpace = THREE.SRGBColorSpace;
  roadTex.anisotropy = 8;

  const roadBump = new THREE.CanvasTexture(roadBumpCanvas);
  roadBump.wrapS = THREE.RepeatWrapping;
  roadBump.wrapT = THREE.RepeatWrapping;

  const swCanvas = document.createElement("canvas");
  swCanvas.width = 256;
  swCanvas.height = 256;
  const sctx = swCanvas.getContext("2d");
  sctx.fillStyle = "#cbd5e1";
  sctx.fillRect(0, 0, 256, 256);

  for (let y = 0; y < 256; y += 32) {
    for (let x = 0; x < 256; x += 32) {
      const tone = 185 + ((x + y) % 3) * 8;
      sctx.fillStyle = `rgb(${tone},${tone + 2},${tone + 5})`;
      sctx.fillRect(x + 1, y + 1, 30, 30);
    }
  }
  const sidewalkTex = new THREE.CanvasTexture(swCanvas);
  sidewalkTex.wrapS = THREE.RepeatWrapping;
  sidewalkTex.wrapT = THREE.RepeatWrapping;
  sidewalkTex.colorSpace = THREE.SRGBColorSpace;

  return { facadeTex, facadeBump, roadTex, roadBump, sidewalkTex };
}

export class ValladolidCity {
  constructor(scene, quality = "mobile") {
    this.scene = scene;
    this.quality = quality;
    this.textures = createProceduralPBRTextures();
    this.colliders = [];
    this.roadSegments = [];
    this.allRoads = [];
    this.waterJets = [];
  }

  build(osmData) {
    this.buildGround();
    this.buildParks();

    const knownNames = new Set(EMBEDDED_ROADS.map((r) => r.name.toLowerCase()));
    const extraRoads = ((osmData && osmData.extraRoads) || []).filter(
      (r) => r.name && !knownNames.has(r.name.toLowerCase())
    );
    this.allRoads = [...EMBEDDED_ROADS, ...extraRoads];

    this.buildRoadNetwork(this.allRoads);
    this.buildRoundabouts();
    this.buildPlazasAndMonuments();
    this.buildLandmarks();

    if (osmData && osmData.buildings && osmData.buildings.length > 25) {
      this.buildOSMBuildings(osmData.buildings);
    } else {
      this.buildModernValladolidBlocks();
    }

    this.buildTreesAndStreetlamps();
  }

  buildGround() {
    const tex = this.textures.sidewalkTex.clone();
    tex.needsUpdate = true;
    tex.repeat.set(360, 360);

    const groundGeo = new THREE.PlaneGeometry(5400, 5400);
    const groundMat = new THREE.MeshStandardMaterial({
      map: tex,
      color: 0xcbd5e1,
      roughness: 0.88,
      metalness: 0.05
    });
    const ground = new THREE.Mesh(groundGeo, groundMat);
    ground.rotation.x = -Math.PI / 2;
    ground.position.y = -0.04;
    ground.receiveShadow = this.quality === "high";
    this.scene.add(ground);
  }

  buildParks() {
    const grassMat = new THREE.MeshStandardMaterial({
      color: 0x2e7d32,
      roughness: 0.92
    });

    for (const park of PARK_AREAS) {
      const shape = new THREE.Shape();
      park.coords.forEach(([lat, lon], idx) => {
        const pt = geoToLocal(lat, lon);
        if (idx === 0) shape.moveTo(pt.x, -pt.z);
        else shape.lineTo(pt.x, -pt.z);
      });
      shape.closePath();

      const geo = new THREE.ShapeGeometry(shape);
      const mesh = new THREE.Mesh(geo, grassMat);
      mesh.rotation.x = -Math.PI / 2;
      mesh.position.y = 0.03;
      mesh.receiveShadow = this.quality === "high";
      this.scene.add(mesh);
    }
  }

  buildRoadNetwork(roads) {
    const sidewalkMat = new THREE.MeshStandardMaterial({
      map: this.textures.sidewalkTex,
      color: 0xe2e8f0,
      roughness: 0.85
    });

    const bikeLaneMat = new THREE.MeshStandardMaterial({
      color: 0x16a34a,
      roughness: 0.65
    });

    const medianMat = new THREE.MeshStandardMaterial({
      color: 0x4d7c0f,
      roughness: 0.85
    });

    const zebraMat = new THREE.MeshStandardMaterial({
      color: 0xf8fafc,
      roughness: 0.6
    });

    for (const road of roads) {
      const pts = road.coords.map(([lat, lon]) => geoToLocal(lat, lon));
      const width = road.width || 14;

      for (let i = 0; i < pts.length - 1; i++) {
        const a = pts[i];
        const b = pts[i + 1];
        const dx = b.x - a.x;
        const dz = b.z - a.z;
        const len = Math.hypot(dx, dz);
        if (len < 1) continue;

        const midX = (a.x + b.x) * 0.5;
        const midZ = (a.z + b.z) * 0.5;
        const angle = Math.atan2(dx, dz);

        this.roadSegments.push({
          name: road.name,
          zone: road.zone || "Valladolid 2026",
          ax: a.x,
          az: a.z,
          bx: b.x,
          bz: b.z,
          width
        });

        const swGeo = new THREE.BoxGeometry(width + 6.5, 0.16, len + 2.4);
        const swMesh = new THREE.Mesh(swGeo, sidewalkMat);
        swMesh.rotation.y = angle;
        swMesh.position.set(midX, 0.05, midZ);
        swMesh.receiveShadow = this.quality === "high";
        this.scene.add(swMesh);

        const texClone = this.textures.roadTex.clone();
        texClone.needsUpdate = true;
        texClone.repeat.set(1, Math.max(1, Math.round(len / 14)));

        const segMat = new THREE.MeshStandardMaterial({
          map: texClone,
          bumpMap: this.textures.roadBump,
          bumpScale: 0.03,
          roughness: 0.68,
          metalness: 0.18
        });

        const geo = new THREE.PlaneGeometry(width, len + 1.6);
        const mesh = new THREE.Mesh(geo, segMat);
        mesh.rotation.x = -Math.PI / 2;
        mesh.rotation.z = -angle;
        mesh.position.set(midX, 0.14, midZ);
        mesh.receiveShadow = this.quality === "high";
        this.scene.add(mesh);

        if (road.bikeLane) {
          const lane = new THREE.Mesh(
            new THREE.PlaneGeometry(1.5, len + 1.2),
            bikeLaneMat
          );
          lane.rotation.x = -Math.PI / 2;
          lane.rotation.z = -angle;
          lane.position.set(
            midX + Math.cos(angle) * (width * 0.5 - 1.1),
            0.15,
            midZ - Math.sin(angle) * (width * 0.5 - 1.1)
          );
          this.scene.add(lane);
        }

        if (width >= 18 && len > 25) {
          const median = new THREE.Mesh(
            new THREE.BoxGeometry(0.9, 0.22, len * 0.72),
            medianMat
          );
          median.rotation.y = angle;
          median.position.set(midX, 0.18, midZ);
          this.scene.add(median);
        }

        if (len > 36) {
          const ux = dx / len;
          const uz = dz / len;
          const zx = a.x + ux * 6;
          const zz = a.z + uz * 6;
          const zebraGroup = new THREE.Group();
          zebraGroup.position.set(zx, 0.16, zz);
          zebraGroup.rotation.y = angle;

          for (let sx = -width * 0.36; sx <= width * 0.36; sx += 1.5) {
            const stripe = new THREE.Mesh(new THREE.PlaneGeometry(0.75, 3.2), zebraMat);
            stripe.rotation.x = -Math.PI / 2;
            stripe.position.x = sx;
            zebraGroup.add(stripe);
          }
          this.scene.add(zebraGroup);
        }
      }
    }
  }

  buildRoundabouts() {
    const curbMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.75 });
    const grassMat = new THREE.MeshStandardMaterial({ color: 0x3f8f3b, roughness: 0.9 });

    for (const rb of ROUNDABOUTS) {
      const pos = geoToLocal(rb.lat, rb.lon);
      const r = rb.radius || 14;

      const outerRing = new THREE.Mesh(
        new THREE.CylinderGeometry(r * 0.55, r * 0.58, 0.28, 28),
        curbMat
      );
      outerRing.position.set(pos.x, 0.18, pos.z);

      const centerGrass = new THREE.Mesh(
        new THREE.CylinderGeometry(r * 0.46, r * 0.5, 0.34, 28),
        grassMat
      );
      centerGrass.position.set(pos.x, 0.22, pos.z);

      this.scene.add(outerRing, centerGrass);
      this.addCollider(pos.x, pos.z, r * 0.85, r * 0.85, rb.name);
    }
  }

  buildPlazasAndMonuments() {
    const stoneMat = new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.6 });
    const bronzeMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.82, roughness: 0.28 });

    const pmCenter = geoToLocal(41.6521, -4.7285);
    const pmFloor = new THREE.Mesh(
      new THREE.BoxGeometry(84, 0.16, 96),
      new THREE.MeshStandardMaterial({ color: 0x991b1b, roughness: 0.82 })
    );
    pmFloor.position.set(pmCenter.x, 0.08, pmCenter.z);
    pmFloor.receiveShadow = this.quality === "high";
    this.scene.add(pmFloor);

    const pedestal = new THREE.Mesh(new THREE.BoxGeometry(4.2, 3.8, 4.2), stoneMat);
    pedestal.position.set(pmCenter.x, 1.9, pmCenter.z);
    const statue = new THREE.Mesh(new THREE.CylinderGeometry(0.85, 1.1, 3.2, 12), bronzeMat);
    statue.position.set(pmCenter.x, 5.3, pmCenter.z);
    this.scene.add(pedestal, statue);
    this.addCollider(pmCenter.x, pmCenter.z, 5.5, 5.5, "Monumento Conde Ansúrez");

    const pzCenter = geoToLocal(41.64875, -4.7287);
    const waterMat = new THREE.MeshPhysicalMaterial({
      color: 0x0284c7,
      roughness: 0.08,
      metalness: 0.25,
      transparent: true,
      opacity: 0.88
    });

    const outerRim = new THREE.Mesh(new THREE.CylinderGeometry(11.6, 12.0, 0.9, 32), stoneMat);
    outerRim.position.set(pzCenter.x, 0.45, pzCenter.z);
    const waterPool = new THREE.Mesh(new THREE.CylinderGeometry(11.0, 11.0, 0.95, 32), waterMat);
    waterPool.position.set(pzCenter.x, 0.48, pzCenter.z);
    const midTier = new THREE.Mesh(new THREE.CylinderGeometry(5.5, 6.0, 1.8, 24), stoneMat);
    midTier.position.set(pzCenter.x, 0.9, pzCenter.z);
    const topCup = new THREE.Mesh(new THREE.CylinderGeometry(2.6, 1.6, 1.4, 20), stoneMat);
    topCup.position.set(pzCenter.x, 2.3, pzCenter.z);

    this.scene.add(outerRim, waterPool, midTier, topCup);

    const foamMat = new THREE.MeshBasicMaterial({ color: 0xf0f9ff, transparent: true, opacity: 0.85 });
    const centerJet = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.55, 4.2, 12), foamMat);
    centerJet.position.set(pzCenter.x, 4.2, pzCenter.z);
    this.scene.add(centerJet);
    this.waterJets.push(centerJet);

    this.addCollider(pzCenter.x, pzCenter.z, 22, 22, "Fuente Plaza de Zorrilla");
  }

  buildLandmarks() {
    const roofMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.72, metalness: 0.25 });

    for (const lm of LANDMARK_BUILDINGS) {
      const pos = geoToLocal(lm.lat, lm.lon);
      let color = 0x38bdf8;
      if (lm.style === "ayuntamiento") color = 0xb91c1c;
      else if (lm.style === "stadium") color = 0x15803d;
      else if (lm.style === "modern_tower") color = 0x0ea5e9;
      else if (lm.style === "modern_glass") color = 0x64748b;

      const mat = new THREE.MeshStandardMaterial({
        color,
        map: this.textures.facadeTex,
        bumpMap: this.textures.facadeBump,
        bumpScale: 0.05,
        roughness: 0.45,
        metalness: 0.25
      });

      const buildingGroup = new THREE.Group();
      buildingGroup.position.set(pos.x, 0, pos.z);
      buildingGroup.rotation.y = lm.rotation;

      const body = new THREE.Mesh(new THREE.BoxGeometry(lm.width, lm.height, lm.depth), mat);
      body.position.y = lm.height * 0.5;
      body.castShadow = this.quality === "high";
      body.receiveShadow = this.quality === "high";
      buildingGroup.add(body);

      const roof = new THREE.Mesh(new THREE.BoxGeometry(lm.width + 0.8, 1.0, lm.depth + 0.8), roofMat);
      roof.position.y = lm.height + 0.5;
      buildingGroup.add(roof);

      const acUnit = new THREE.Mesh(new THREE.BoxGeometry(4.5, 2.2, 3.5), roofMat);
      acUnit.position.set(0, lm.height + 2.0, 0);
      buildingGroup.add(acUnit);

      this.scene.add(buildingGroup);
      const maxDim = Math.max(lm.width, lm.depth);
      this.addCollider(pos.x, pos.z, maxDim * 0.85, maxDim * 0.85, lm.name);
    }
  }

  buildOSMBuildings(buildings) {
    const palette = [0xe2e8f0, 0x94a3b8, 0x38bdf8, 0xf1f5f9, 0x64748b, 0x0284c7];

    for (const b of buildings) {
      const pts = b.coords.map(([lat, lon]) => geoToLocal(lat, lon));
      let cx = 0;
      let cz = 0;
      for (const p of pts) {
        cx += p.x;
        cz += p.z;
      }
      cx /= pts.length;
      cz /= pts.length;

      if (this.isPointOnRoad(cx, cz, 10)) continue;

      const shape = new THREE.Shape();
      pts.forEach((p, idx) => {
        if (idx === 0) shape.moveTo(p.x, -p.z);
        else shape.lineTo(p.x, -p.z);
      });
      shape.closePath();

      const extrudeGeo = new THREE.ExtrudeGeometry(shape, {
        depth: b.height,
        bevelEnabled: false
      });

      const color = palette[b.id % palette.length];
      const mat = new THREE.MeshStandardMaterial({
        color,
        map: this.textures.facadeTex,
        bumpMap: this.textures.facadeBump,
        bumpScale: 0.04,
        roughness: b.modern ? 0.35 : 0.65,
        metalness: b.modern ? 0.35 : 0.1
      });

      const mesh = new THREE.Mesh(extrudeGeo, mat);
      mesh.rotation.x = -Math.PI / 2;
      mesh.position.y = 0.05;
      if (this.quality === "high") {
        mesh.castShadow = true;
        mesh.receiveShadow = true;
      }
      this.scene.add(mesh);

      let minX = Infinity, maxX = -Infinity, minZ = Infinity, maxZ = -Infinity;
      for (const p of pts) {
        if (p.x < minX) minX = p.x;
        if (p.x > maxX) maxX = p.x;
        if (p.z < minZ) minZ = p.z;
        if (p.z > maxZ) maxZ = p.z;
      }
      if (maxX - minX > 3 && maxZ - minZ > 3) {
        this.colliders.push({
          minX,
          maxX,
          minZ,
          maxZ,
          name: b.name || "Edificio Valladolid"
        });
      }
    }
  }

  buildModernValladolidBlocks() {
    const palette = [0xe2e8f0, 0x94a3b8, 0x38bdf8, 0xf8fafc, 0x475569, 0x0ea5e9];
    const parapetMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.65, metalness: 0.2 });

    let seed = 23;
    const rand = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };

    for (let x = -3200; x <= 1800; x += 64) {
      for (let z = -2400; z <= 2400; z += 64) {
        if (this.isPointOnRoad(x, z, 28)) continue;
        if (this.isNearRoundabout(x, z, 26)) continue;

        const w = 24 + rand() * 14;
        const d = 24 + rand() * 14;
        const h = 14 + rand() * 24;
        const color = palette[Math.floor(rand() * palette.length)];

        const tex = this.textures.facadeTex.clone();
        tex.needsUpdate = true;
        tex.repeat.set(Math.max(1, Math.round(w / 11)), Math.max(1, Math.round(h / 11)));

        const mat = new THREE.MeshStandardMaterial({
          color,
          map: tex,
          bumpMap: this.textures.facadeBump,
          bumpScale: 0.04,
          roughness: 0.4,
          metalness: 0.25
        });

        const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
        mesh.position.set(x, h * 0.5, z);
        if (this.quality === "high") {
          mesh.castShadow = true;
          mesh.receiveShadow = true;
        }
        this.scene.add(mesh);

        const roofRim = new THREE.Mesh(new THREE.BoxGeometry(w + 0.6, 1.1, d + 0.6), parapetMat);
        roofRim.position.set(x, h + 0.55, z);
        this.scene.add(roofRim);

        this.addCollider(x, z, w, d, "Bloque Moderno Valladolid");
      }
    }
  }

  buildTreesAndStreetlamps() {
    const trunkMat = new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.85 });
    const crownMat = new THREE.MeshStandardMaterial({ color: 0x2e7d32, roughness: 0.8 });

    const trunkGeo = new THREE.CylinderGeometry(0.32, 0.48, 3.6, 8);
    const crownGeo = new THREE.IcosahedronGeometry(3.0, 1);

    const treeGroup = new THREE.Group();
    const cgMin = geoToLocal(41.6482, -4.7322);
    const cgMax = geoToLocal(41.6446, -4.7272);

    let count = 0;
    const maxTrees = this.quality === "mobile" ? 90 : 180;

    for (let x = cgMin.x; x <= cgMax.x; x += 22) {
      for (let z = cgMin.z; z <= cgMax.z; z += 22) {
        if (count >= maxTrees) break;
        const jx = x + ((x * 13) % 9) - 4;
        const jz = z + ((z * 17) % 9) - 4;
        if (this.isPointOnRoad(jx, jz, 12)) continue;

        const trunk = new THREE.Mesh(trunkGeo, trunkMat);
        trunk.position.set(jx, 1.8, jz);
        treeGroup.add(trunk);

        const crown = new THREE.Mesh(crownGeo, crownMat);
        crown.position.set(jx, 4.9, jz);
        crown.scale.set(1, 1.15, 1);
        treeGroup.add(crown);
        count++;
      }
    }
    this.scene.add(treeGroup);

    const poleMat = new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.75, roughness: 0.3 });
    const ledMat = new THREE.MeshBasicMaterial({ color: 0xe0f2fe });
    const poleGeo = new THREE.CylinderGeometry(0.11, 0.16, 6.8, 8);
    const armGeo = new THREE.BoxGeometry(1.8, 0.14, 0.22);
    const ledGeo = new THREE.BoxGeometry(0.9, 0.1, 0.35);

    for (const seg of this.roadSegments) {
      if (seg.width < 14) continue;
      const dx = seg.bx - seg.ax;
      const dz = seg.bz - seg.az;
      const len = Math.hypot(dx, dz);
      if (len < 30) continue;

      const nx = -dz / len;
      const nz = dx / len;
      const sideOffset = seg.width * 0.5 + 1.5;

      for (let d = 16; d < len - 10; d += 36) {
        const t = d / len;
        const px = seg.ax + dx * t + nx * sideOffset;
        const pz = seg.az + dz * t + nz * sideOffset;

        const pole = new THREE.Mesh(poleGeo, poleMat);
        pole.position.set(px, 3.4, pz);

        const arm = new THREE.Mesh(armGeo, poleMat);
        arm.position.set(px - nx * 0.7, 6.8, pz - nz * 0.7);
        arm.rotation.y = Math.atan2(dx, dz);

        const led = new THREE.Mesh(ledGeo, ledMat);
        led.position.set(px - nx * 1.2, 6.72, pz - nz * 1.2);
        led.rotation.y = Math.atan2(dx, dz);

        this.scene.add(pole, arm, led);
      }
    }
  }

  addCollider(cx, cz, width, depth, name) {
    this.colliders.push({
      minX: cx - width * 0.5,
      maxX: cx + width * 0.5,
      minZ: cz - depth * 0.5,
      maxZ: cz + depth * 0.5,
      name
    });
  }

  isPointOnRoad(x, z, margin = 12) {
    for (const seg of this.roadSegments) {
      const dist = pointToSegmentDist(x, z, seg.ax, seg.az, seg.bx, seg.bz);
      if (dist < seg.width * 0.5 + margin) return true;
    }
    return false;
  }

  isNearRoundabout(x, z, margin = 24) {
    for (const rb of ROUNDABOUTS) {
      const pos = geoToLocal(rb.lat, rb.lon);
      if (Math.hypot(x - pos.x, z - pos.z) < (rb.radius || 14) + margin) {
        return true;
      }
    }
    return false;
  }

  getNearestStreet(x, z) {
    for (const rb of ROUNDABOUTS) {
      const pos = geoToLocal(rb.lat, rb.lon);
      if (Math.hypot(x - pos.x, z - pos.z) < (rb.radius || 14) + 12) {
        return { name: rb.name, zone: "Rotonda · Valladolid 2026" };
      }
    }

    let bestDist = Infinity;
    let bestRoad = { name: "Centro de Valladolid", zone: "Valladolid 2026" };

    for (const seg of this.roadSegments) {
      const d = pointToSegmentDist(x, z, seg.ax, seg.az, seg.bx, seg.bz);
      if (d < bestDist) {
        bestDist = d;
        bestRoad = seg;
      }
    }

    return {
      name: bestRoad.name,
      zone: bestRoad.zone || "Valladolid 2026"
    };
  }
}

export function pointToSegmentDist(px, pz, ax, az, bx, bz) {
  const vx = bx - ax;
  const vz = bz - az;
  const wx = px - ax;
  const wz = pz - az;

  const c1 = vx * wx + vz * wz;
  if (c1 <= 0) return Math.hypot(px - ax, pz - az);

  const c2 = vx * vx + vz * vz;
  if (c2 <= c1) return Math.hypot(px - bx, pz - bz);

  const b = c1 / c2;
  const pbx = ax + b * vx;
  const pbz = az + b * vz;
  return Math.hypot(px - pbx, pz - pbz);
}
