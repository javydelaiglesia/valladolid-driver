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
  roadTex.colorSpace = THREE.SRGBColorSpace;
  roadTex.anisotropy = 8;

  const roadBump = new THREE.CanvasTexture(roadBumpCanvas);
  roadBump.wrapS = THREE.RepeatWrapping;
  roadBump.wrapT = THREE.RepeatWrapping;

  const swCanvas = document.createElement("canvas");
  swCanvas.width = 256;
  swCanvas.height = 256;
  const sctx = swCanvas.getContext("2d");
  sctx.fillStyle = "#a8a29e";
  sctx.fillRect(0, 0, 256, 256);

  for (let y = 0; y < 256; y += 32) {
    for (let x = 0; x < 256; x += 32) {
      const tone = 152 + ((x + y) % 3) * 8;
      sctx.fillStyle = `rgb(${tone},${tone - 4},${tone - 9})`;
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
    this.buildPlazasAndMonuments();
    this.buildLandmarks();

    if (osmData && osmData.buildings && osmData.buildings.length > 25) {
      this.buildOSMBuildings(osmData.buildings);
    } else {
      this.buildProceduralValladolidBlocks();
    }

    this.buildTreesAndStreetlamps();
  }

  buildGround() {
    const tex = this.textures.sidewalkTex.clone();
    tex.needsUpdate = true;
    tex.repeat.set(220, 220);

    const groundGeo = new THREE.PlaneGeometry(2400, 2400);
    const groundMat = new THREE.MeshStandardMaterial({
      map: tex,
      color: 0xbcb6ae,
      roughness: 0.9,
      metalness: 0.04
    });
    const ground = new THREE.Mesh(groundGeo, groundMat);
    ground.rotation.x = -Math.PI / 2;
    ground.position.y = -0.04;
    ground.receiveShadow = this.quality === "high";
    this.scene.add(ground);
  }

  buildParks() {
    const grassMat = new THREE.MeshStandardMaterial({
      color: 0x366e32,
      roughness: 0.95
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
      mesh.position.y = 0.02;
      mesh.receiveShadow = this.quality === "high";
      this.scene.add(mesh);
    }
  }

  buildRoadNetwork(roads) {
    const sidewalkMat = new THREE.MeshStandardMaterial({
      map: this.textures.sidewalkTex,
      color: 0xd6d3d1,
      roughness: 0.88
    });

    const zebraMat = new THREE.MeshStandardMaterial({
      color: 0xf8fafc,
      roughness: 0.6
    });

    for (const road of roads) {
      const pts = road.coords.map(([lat, lon]) => geoToLocal(lat, lon));
      const width = road.width || 12;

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
          zone: road.zone || "Valladolid",
          ax: a.x,
          az: a.z,
          bx: b.x,
          bz: b.z,
          width
        });

        const swGeo = new THREE.BoxGeometry(width + 5.2, 0.14, len + 2.4);
        const swMesh = new THREE.Mesh(swGeo, sidewalkMat);
        swMesh.rotation.y = angle;
        swMesh.position.set(midX, 0.04, midZ);
        swMesh.receiveShadow = this.quality === "high";
        this.scene.add(swMesh);

        const texClone = this.textures.roadTex.clone();
        texClone.needsUpdate = true;
        texClone.repeat.set(1, Math.max(1, Math.round(len / 14)));

        const segMat = new THREE.MeshStandardMaterial({
          map: texClone,
          bumpMap: this.textures.roadBump,
          bumpScale: 0.03,
          roughness: 0.72,
          metalness: 0.15
        });

        const geo = new THREE.PlaneGeometry(width, len + 1.6);
        const mesh = new THREE.Mesh(geo, segMat);
        mesh.rotation.x = -Math.PI / 2;
        mesh.rotation.z = -angle;
        mesh.position.set(midX, 0.12, midZ);
        mesh.receiveShadow = this.quality === "high";
        this.scene.add(mesh);

        if (len > 38) {
          const ux = dx / len;
          const uz = dz / len;
          const zx = a.x + ux * 6;
          const zz = a.z + uz * 6;
          const zebraGroup = new THREE.Group();
          zebraGroup.position.set(zx, 0.13, zz);
          zebraGroup.rotation.y = angle;

          for (let sx = -width * 0.38; sx <= width * 0.38; sx += 1.4) {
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

  buildPlazasAndMonuments() {
    const stoneMat = new THREE.MeshStandardMaterial({ color: 0xe7e5e4, roughness: 0.65 });
    const bronzeMat = new THREE.MeshStandardMaterial({ color: 0x292524, metalness: 0.78, roughness: 0.3 });
    const arcadeRedMat = new THREE.MeshStandardMaterial({
      color: 0x991b1b,
      map: this.textures.facadeTex,
      bumpMap: this.textures.facadeBump,
      bumpScale: 0.05,
      roughness: 0.72
    });

    const pmCenter = geoToLocal(41.6521, -4.7285);
    const pmFloor = new THREE.Mesh(
      new THREE.BoxGeometry(84, 0.14, 96),
      new THREE.MeshStandardMaterial({ color: 0x881337, roughness: 0.85 })
    );
    pmFloor.position.set(pmCenter.x, 0.06, pmCenter.z);
    pmFloor.receiveShadow = this.quality === "high";
    this.scene.add(pmFloor);

    const buildArcadeSide = (cx, cz, length, isHorizontal) => {
      const group = new THREE.Group();
      const depth = 7;
      const height = 16;

      const upper = new THREE.Mesh(
        new THREE.BoxGeometry(isHorizontal ? length : depth, height - 4.5, isHorizontal ? depth : length),
        arcadeRedMat
      );
      upper.position.set(0, 4.5 + (height - 4.5) * 0.5, 0);
      group.add(upper);

      const roof = new THREE.Mesh(
        new THREE.BoxGeometry(isHorizontal ? length + 1 : depth + 1, 1.4, isHorizontal ? depth + 1 : length + 1),
        new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.8 })
      );
      roof.position.set(0, height + 0.6, 0);
      group.add(roof);

      const step = 5.5;
      for (let offset = -length * 0.46; offset <= length * 0.46; offset += step) {
        const col = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.38, 4.5, 10), stoneMat);
        if (isHorizontal) col.position.set(offset, 2.25, depth * 0.42);
        else col.position.set(depth * 0.42, 2.25, offset);
        group.add(col);
      }

      group.position.set(cx, 0, cz);
      this.scene.add(group);
      this.addCollider(
        cx,
        cz,
        isHorizontal ? length : depth,
        isHorizontal ? depth : length,
        "Soportales Plaza Mayor"
      );
    };

    buildArcadeSide(pmCenter.x + 43, pmCenter.z, 86, false);
    buildArcadeSide(pmCenter.x - 43, pmCenter.z, 86, false);
    buildArcadeSide(pmCenter.x, pmCenter.z + 48, 86, true);

    const pedestal = new THREE.Mesh(new THREE.BoxGeometry(4.2, 3.8, 4.2), stoneMat);
    pedestal.position.set(pmCenter.x, 1.9, pmCenter.z);
    const statue = new THREE.Mesh(new THREE.CylinderGeometry(0.85, 1.1, 3.2, 12), bronzeMat);
    statue.position.set(pmCenter.x, 5.3, pmCenter.z);
    this.scene.add(pedestal, statue);
    this.addCollider(pmCenter.x, pmCenter.z, 5.5, 5.5, "Monumento Conde Ansúrez");

    const pzCenter = geoToLocal(41.64875, -4.7287);
    const waterMat = new THREE.MeshPhysicalMaterial({
      color: 0x0ea5e9,
      roughness: 0.08,
      metalness: 0.2,
      transmission: 0.5,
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

    for (let a = 0; a < Math.PI * 2; a += Math.PI / 4) {
      const subJet = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.26, 2.4, 8), foamMat);
      subJet.position.set(pzCenter.x + Math.cos(a) * 4.2, 2.4, pzCenter.z + Math.sin(a) * 4.2);
      subJet.rotation.z = -Math.cos(a) * 0.22;
      subJet.rotation.x = Math.sin(a) * 0.22;
      this.scene.add(subJet);
      this.waterJets.push(subJet);
    }

    this.addCollider(pzCenter.x, pzCenter.z, 23, 23, "Fuente Plaza de Zorrilla");

    const colCenter = geoToLocal(41.6446, -4.7264);
    const colBase = new THREE.Mesh(new THREE.CylinderGeometry(7.2, 8.2, 2.4, 20), stoneMat);
    colBase.position.set(colCenter.x, 1.2, colCenter.z);
    const colPillar = new THREE.Mesh(new THREE.CylinderGeometry(1.7, 2.5, 11.5, 16), stoneMat);
    colPillar.position.set(colCenter.x, 7.6, colCenter.z);
    const colGlobe = new THREE.Mesh(new THREE.SphereGeometry(1.9, 16, 16), bronzeMat);
    colGlobe.position.set(colCenter.x, 14.2, colCenter.z);
    this.scene.add(colBase, colPillar, colGlobe);
    this.addCollider(colCenter.x, colCenter.z, 15, 15, "Monumento a Colón");
  }

  buildLandmarks() {
    const roofMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.78 });

    for (const lm of LANDMARK_BUILDINGS) {
      const pos = geoToLocal(lm.lat, lm.lon);
      let color = 0xd6c7b2;
      if (lm.style === "ayuntamiento") color = 0x991b1b;
      else if (lm.style === "palacio") color = 0xb45309;
      else if (lm.style === "station") color = 0x9a3412;
      else if (lm.style === "pavilion") color = 0x166534;

      const mat = new THREE.MeshStandardMaterial({
        color,
        map: this.textures.facadeTex,
        bumpMap: this.textures.facadeBump,
        bumpScale: 0.05,
        roughness: 0.7
      });

      const buildingGroup = new THREE.Group();
      buildingGroup.position.set(pos.x, 0, pos.z);
      buildingGroup.rotation.y = lm.rotation;

      const body = new THREE.Mesh(new THREE.BoxGeometry(lm.width, lm.height, lm.depth), mat);
      body.position.y = lm.height * 0.5;
      body.castShadow = this.quality === "high";
      body.receiveShadow = this.quality === "high";
      buildingGroup.add(body);

      const roof = new THREE.Mesh(new THREE.BoxGeometry(lm.width + 1.2, 1.2, lm.depth + 1.2), roofMat);
      roof.position.y = lm.height + 0.6;
      buildingGroup.add(roof);

      if (lm.style === "ayuntamiento") {
        const tower = new THREE.Mesh(new THREE.BoxGeometry(7.5, 14, 7.5), mat);
        tower.position.set(0, lm.height + 7, 0);
        const clockFace = new THREE.Mesh(
          new THREE.CylinderGeometry(1.8, 1.8, 0.4, 20),
          new THREE.MeshBasicMaterial({ color: 0xfef9c3 })
        );
        clockFace.rotation.x = Math.PI / 2;
        clockFace.position.set(0, lm.height + 10, 3.8);
        buildingGroup.add(tower, clockFace);
      }

      if (lm.style === "palacio") {
        const cornerOffsets = [
          [lm.width * 0.46, lm.depth * 0.46],
          [-lm.width * 0.46, lm.depth * 0.46],
          [lm.width * 0.46, -lm.depth * 0.46],
          [-lm.width * 0.46, -lm.depth * 0.46]
        ];
        for (const [ox, oz] of cornerOffsets) {
          const turret = new THREE.Mesh(new THREE.CylinderGeometry(3.2, 3.5, lm.height + 7, 12), mat);
          turret.position.set(ox, (lm.height + 7) * 0.5, oz);
          const spire = new THREE.Mesh(new THREE.ConeGeometry(3.6, 5.5, 12), roofMat);
          spire.position.set(ox, lm.height + 9.5, oz);
          buildingGroup.add(turret, spire);
        }
      }

      this.scene.add(buildingGroup);
      const maxDim = Math.max(lm.width, lm.depth);
      this.addCollider(pos.x, pos.z, maxDim * 0.85, maxDim * 0.85, lm.name);
    }
  }

  buildOSMBuildings(buildings) {
    const palette = [0xe6dccb, 0xd8ccb8, 0xcbc0ac, 0xe0d4c3, 0xd4c5b0, 0xc9b39b];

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

      if (this.isPointOnRoad(cx, cz, 7)) continue;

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
        roughness: 0.76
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

  buildProceduralValladolidBlocks() {
    const palette = [0xe6dccb, 0xd8ccb8, 0xcbc0ac, 0xdfd3c2, 0xd1c2ad, 0xc8b298];
    const tileRoofMat = new THREE.MeshStandardMaterial({ color: 0x7c2d12, roughness: 0.85 });

    let seed = 17;
    const rand = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };

    for (let x = -460; x <= 460; x += 42) {
      for (let z = -520; z <= 680; z += 42) {
        if (this.isPointOnRoad(x, z, 24)) continue;
        if (this.isInsidePark(x, z)) continue;

        const w = 22 + rand() * 10;
        const d = 22 + rand() * 10;
        const h = 14 + rand() * 16;
        const color = palette[Math.floor(rand() * palette.length)];

        const tex = this.textures.facadeTex.clone();
        tex.needsUpdate = true;
        tex.repeat.set(Math.max(1, Math.round(w / 10)), Math.max(1, Math.round(h / 12)));

        const mat = new THREE.MeshStandardMaterial({
          color,
          map: tex,
          bumpMap: this.textures.facadeBump,
          bumpScale: 0.04,
          roughness: 0.76
        });

        const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
        mesh.position.set(x, h * 0.5, z);
        if (this.quality === "high") {
          mesh.castShadow = true;
          mesh.receiveShadow = true;
        }
        this.scene.add(mesh);

        const roof = new THREE.Mesh(new THREE.ConeGeometry(Math.max(w, d) * 0.72, 3.2, 4), tileRoofMat);
        roof.position.set(x, h + 1.6, z);
        roof.rotation.y = Math.PI / 4;
        this.scene.add(roof);

        this.addCollider(x, z, w, d, "Manzana Valladolid");
      }
    }
  }

  buildTreesAndStreetlamps() {
    const trunkMat = new THREE.MeshStandardMaterial({ color: 0x4a3525, roughness: 0.9 });
    const crownMat1 = new THREE.MeshStandardMaterial({ color: 0x2d6a32, roughness: 0.82 });
    const crownMat2 = new THREE.MeshStandardMaterial({ color: 0x3f7d3a, roughness: 0.82 });

    const trunkGeo = new THREE.CylinderGeometry(0.38, 0.58, 3.8, 8);
    const crownGeo = new THREE.IcosahedronGeometry(3.2, 1);

    const treeGroup = new THREE.Group();
    const cgMin = geoToLocal(41.6482, -4.7322);
    const cgMax = geoToLocal(41.6446, -4.7272);

    let count = 0;
    const maxTrees = this.quality === "mobile" ? 95 : 180;

    for (let x = cgMin.x; x <= cgMax.x; x += 21) {
      for (let z = cgMin.z; z <= cgMax.z; z += 21) {
        if (count >= maxTrees) break;
        const jx = x + ((x * 13) % 9) - 4;
        const jz = z + ((z * 17) % 9) - 4;
        if (this.isPointOnRoad(jx, jz, 11)) continue;

        const trunk = new THREE.Mesh(trunkGeo, trunkMat);
        trunk.position.set(jx, 1.9, jz);
        treeGroup.add(trunk);

        const crown = new THREE.Mesh(crownGeo, count % 2 === 0 ? crownMat1 : crownMat2);
        crown.position.set(jx, 5.1, jz);
        crown.scale.set(1, 1.15, 1);
        treeGroup.add(crown);
        count++;
      }
    }
    this.scene.add(treeGroup);

    const poleMat = new THREE.MeshStandardMaterial({ color: 0x18181b, metalness: 0.7, roughness: 0.35 });
    const bulbMat = new THREE.MeshBasicMaterial({ color: 0xfef3c7 });
    const poleGeo = new THREE.CylinderGeometry(0.11, 0.18, 6.2, 8);
    const lanternGeo = new THREE.SphereGeometry(0.34, 10, 10);

    for (const seg of this.roadSegments) {
      if (seg.width < 13) continue;
      const dx = seg.bx - seg.ax;
      const dz = seg.bz - seg.az;
      const len = Math.hypot(dx, dz);
      if (len < 30) continue;

      const nx = -dz / len;
      const nz = dx / len;
      const sideOffset = seg.width * 0.5 + 1.4;

      for (let d = 15; d < len - 10; d += 34) {
        const t = d / len;
        const px = seg.ax + dx * t + nx * sideOffset;
        const pz = seg.az + dz * t + nz * sideOffset;

        const pole = new THREE.Mesh(poleGeo, poleMat);
        pole.position.set(px, 3.1, pz);
        const bulb = new THREE.Mesh(lanternGeo, bulbMat);
        bulb.position.set(px, 6.3, pz);
        this.scene.add(pole, bulb);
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

  isInsidePark(x, z) {
    return x > -340 && x < 90 && z > 20 && z < 510;
  }

  getNearestStreet(x, z) {
    let bestDist = Infinity;
    let bestRoad = { name: "Centro de Valladolid", zone: "Valladolid" };

    for (const seg of this.roadSegments) {
      const d = pointToSegmentDist(x, z, seg.ax, seg.az, seg.bx, seg.bz);
      if (d < bestDist) {
        bestDist = d;
        bestRoad = seg;
      }
    }

    if (bestDist > 65 && this.isInsidePark(x, z)) {
      return { name: "Parque del Campo Grande", zone: "Pulmón Verde · Valladolid" };
    }

    return {
      name: bestRoad.name,
      zone: bestRoad.zone || "Valladolid"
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
