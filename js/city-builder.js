import * as THREE from "three";
import {
  geoToLocal,
  EMBEDDED_ROADS,
  PARK_AREAS,
  LANDMARK_BUILDINGS
} from "./map-data.js";

function createTextures() {
  const winCanvas = document.createElement("canvas");
  winCanvas.width = 128;
  winCanvas.height = 256;
  const wctx = winCanvas.getContext("2d");
  wctx.fillStyle = "#d6cfc2";
  wctx.fillRect(0, 0, 128, 256);

  wctx.fillStyle = "#bfb5a4";
  for (let y = 0; y < 256; y += 32) {
    wctx.fillRect(0, y, 128, 4);
  }

  for (let y = 8; y < 248; y += 32) {
    for (let x = 10; x < 118; x += 28) {
      const lit = (x + y) % 3 === 0;
      wctx.fillStyle = lit ? "#fef08a" : "#1e293b";
      wctx.fillRect(x, y, 16, 20);
      wctx.strokeStyle = "#78716c";
      wctx.lineWidth = 1.5;
      wctx.strokeRect(x, y, 16, 20);
    }
  }

  const facadeTex = new THREE.CanvasTexture(winCanvas);
  facadeTex.wrapS = THREE.RepeatWrapping;
  facadeTex.wrapT = THREE.RepeatWrapping;
  facadeTex.colorSpace = THREE.SRGBColorSpace;

  const roadCanvas = document.createElement("canvas");
  roadCanvas.width = 128;
  roadCanvas.height = 128;
  const rctx = roadCanvas.getContext("2d");
  rctx.fillStyle = "#262930";
  rctx.fillRect(0, 0, 128, 128);

  rctx.fillStyle = "#cbd5e1";
  rctx.fillRect(4, 0, 3, 128);
  rctx.fillRect(121, 0, 3, 128);

  rctx.fillStyle = "#f8fafc";
  rctx.fillRect(62, 12, 4, 42);
  rctx.fillRect(62, 76, 4, 42);

  const roadTex = new THREE.CanvasTexture(roadCanvas);
  roadTex.wrapS = THREE.RepeatWrapping;
  roadTex.wrapT = THREE.RepeatWrapping;
  roadTex.colorSpace = THREE.SRGBColorSpace;

  return { facadeTex, roadTex };
}

export class ValladolidCity {
  constructor(scene, quality = "mobile") {
    this.scene = scene;
    this.quality = quality;
    this.textures = createTextures();
    this.colliders = [];
    this.roadSegments = [];
    this.allRoads = [];
    this.buildingMeshes = [];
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

    this.buildTreesAndStreetFurniture();
  }

  buildGround() {
    const groundGeo = new THREE.PlaneGeometry(2400, 2400);
    const groundMat = new THREE.MeshStandardMaterial({
      color: 0xcbd5e1,
      roughness: 0.92,
      metalness: 0.05
    });
    const ground = new THREE.Mesh(groundGeo, groundMat);
    ground.rotation.x = -Math.PI / 2;
    ground.position.y = -0.05;
    ground.receiveShadow = this.quality === "high";
    this.scene.add(ground);
  }

  buildParks() {
    const grassMat = new THREE.MeshStandardMaterial({
      color: 0x3f7d3a,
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
    const roadMat = new THREE.MeshStandardMaterial({
      map: this.textures.roadTex,
      roughness: 0.85,
      metalness: 0.08
    });

    const sidewalkMat = new THREE.MeshStandardMaterial({
      color: 0x94a3b8,
      roughness: 0.9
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

        const swGeo = new THREE.PlaneGeometry(width + 4.5, len + 2);
        const swMesh = new THREE.Mesh(swGeo, sidewalkMat);
        swMesh.rotation.x = -Math.PI / 2;
        swMesh.rotation.z = -angle;
        swMesh.position.set(midX, 0.03, midZ);
        this.scene.add(swMesh);

        const texClone = this.textures.roadTex.clone();
        texClone.needsUpdate = true;
        texClone.repeat.set(1, Math.max(1, Math.round(len / 14)));

        const segMat = roadMat.clone();
        segMat.map = texClone;

        const geo = new THREE.PlaneGeometry(width, len + 1.5);
        const mesh = new THREE.Mesh(geo, segMat);
        mesh.rotation.x = -Math.PI / 2;
        mesh.rotation.z = -angle;
        mesh.position.set(midX, 0.06, midZ);
        mesh.receiveShadow = this.quality === "high";
        this.scene.add(mesh);
      }
    }
  }

  buildPlazasAndMonuments() {
    const pmCenter = geoToLocal(41.6521, -4.7285);
    const pmGeo = new THREE.BoxGeometry(82, 0.12, 92);
    const pmMat = new THREE.MeshStandardMaterial({
      color: 0x991b1b,
      roughness: 0.85
    });
    const pmFloor = new THREE.Mesh(pmGeo, pmMat);
    pmFloor.position.set(pmCenter.x, 0.05, pmCenter.z);
    this.scene.add(pmFloor);

    const pedGeo = new THREE.CylinderGeometry(2.2, 2.8, 3.6, 12);
    const stoneMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.7 });
    const pedestal = new THREE.Mesh(pedGeo, stoneMat);
    pedestal.position.set(pmCenter.x, 1.8, pmCenter.z);
    this.scene.add(pedestal);

    const statueGeo = new THREE.CylinderGeometry(0.9, 1.1, 2.8, 10);
    const bronzeMat = new THREE.MeshStandardMaterial({ color: 0x3f3f46, metalness: 0.7, roughness: 0.35 });
    const statue = new THREE.Mesh(statueGeo, bronzeMat);
    statue.position.set(pmCenter.x, 4.9, pmCenter.z);
    this.scene.add(statue);

    this.addCollider(pmCenter.x, pmCenter.z, 5.5, 5.5, "Monumento Conde Ansúrez");

    const pzCenter = geoToLocal(41.64875, -4.7287);
    const basinGeo = new THREE.CylinderGeometry(11, 11.5, 1.1, 24);
    const waterMat = new THREE.MeshStandardMaterial({
      color: 0x0284c7,
      roughness: 0.15,
      metalness: 0.6
    });
    const basin = new THREE.Mesh(basinGeo, waterMat);
    basin.position.set(pzCenter.x, 0.55, pzCenter.z);
    this.scene.add(basin);

    const jetGeo = new THREE.ConeGeometry(3.5, 5.5, 16);
    const jetMat = new THREE.MeshStandardMaterial({
      color: 0xe0f2fe,
      transparent: true,
      opacity: 0.85
    });
    const jet = new THREE.Mesh(jetGeo, jetMat);
    jet.position.set(pzCenter.x, 3.2, pzCenter.z);
    this.scene.add(jet);

    this.addCollider(pzCenter.x, pzCenter.z, 22, 22, "Fuente Plaza de Zorrilla");

    const colCenter = geoToLocal(41.6446, -4.7264);
    const colBase = new THREE.Mesh(new THREE.CylinderGeometry(7, 8, 2.2, 16), stoneMat);
    colBase.position.set(colCenter.x, 1.1, colCenter.z);
    this.scene.add(colBase);

    const colTower = new THREE.Mesh(new THREE.CylinderGeometry(1.6, 2.4, 11, 12), stoneMat);
    colTower.position.set(colCenter.x, 7.2, colCenter.z);
    this.scene.add(colTower);

    this.addCollider(colCenter.x, colCenter.z, 15, 15, "Monumento a Colón");
  }

  buildLandmarks() {
    for (const lm of LANDMARK_BUILDINGS) {
      const pos = geoToLocal(lm.lat, lm.lon);
      let color = 0xd6c7b2;
      if (lm.style === "ayuntamiento") color = 0xb91c1c;
      else if (lm.style === "palacio") color = 0xd97706;
      else if (lm.style === "station") color = 0xc2410c;
      else if (lm.style === "pavilion") color = 0x15803d;

      const mat = new THREE.MeshStandardMaterial({
        color,
        map: this.textures.facadeTex,
        roughness: 0.75
      });

      const geo = new THREE.BoxGeometry(lm.width, lm.height, lm.depth);
      const mesh = new THREE.Mesh(geo, mat);
      mesh.position.set(pos.x, lm.height * 0.5, pos.z);
      mesh.rotation.y = lm.rotation;
      mesh.castShadow = this.quality === "high";
      mesh.receiveShadow = this.quality === "high";
      this.scene.add(mesh);

      if (lm.style === "ayuntamiento") {
        const tower = new THREE.Mesh(
          new THREE.BoxGeometry(7, 13, 7),
          new THREE.MeshStandardMaterial({ color: 0x991b1b, roughness: 0.7 })
        );
        tower.position.set(pos.x, lm.height + 6.5, pos.z);
        this.scene.add(tower);
      }

      const maxDim = Math.max(lm.width, lm.depth);
      this.addCollider(pos.x, pos.z, maxDim * 0.85, maxDim * 0.85, lm.name);
    }
  }

  buildOSMBuildings(buildings) {
    const palette = [0xe2d9c8, 0xd6cbb8, 0xc9beaa, 0xdfd3c3, 0xd4c4b0];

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
        roughness: 0.8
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
    const palette = [0xe2d9c8, 0xd6cbb8, 0xcabca6, 0xd9cbb8, 0xc7b9a5];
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
        const h = 13 + rand() * 15;
        const color = palette[Math.floor(rand() * palette.length)];

        const mat = new THREE.MeshStandardMaterial({
          color,
          map: this.textures.facadeTex,
          roughness: 0.82
        });

        const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
        mesh.position.set(x, h * 0.5, z);
        if (this.quality === "high") {
          mesh.castShadow = true;
          mesh.receiveShadow = true;
        }
        this.scene.add(mesh);

        this.addCollider(x, z, w, d, "Manzana Valladolid");
      }
    }
  }

  buildTreesAndStreetFurniture() {
    const trunkMat = new THREE.MeshStandardMaterial({ color: 0x5c4033, roughness: 0.9 });
    const crownMat = new THREE.MeshStandardMaterial({ color: 0x2d6a32, roughness: 0.85 });

    const trunkGeo = new THREE.CylinderGeometry(0.45, 0.65, 3.8, 6);
    const crownGeo = new THREE.DodecahedronGeometry(3.4, 1);

    const treeGroup = new THREE.Group();
    const cgMin = geoToLocal(41.6482, -4.7322);
    const cgMax = geoToLocal(41.6446, -4.7272);

    let count = 0;
    const maxTrees = this.quality === "mobile" ? 95 : 180;

    for (let x = cgMin.x; x <= cgMax.x; x += 22) {
      for (let z = cgMin.z; z <= cgMax.z; z += 22) {
        if (count >= maxTrees) break;
        const jx = x + ((x * 13) % 9) - 4;
        const jz = z + ((z * 17) % 9) - 4;
        if (this.isPointOnRoad(jx, jz, 11)) continue;

        const trunk = new THREE.Mesh(trunkGeo, trunkMat);
        trunk.position.set(jx, 1.9, jz);
        treeGroup.add(trunk);

        const crown = new THREE.Mesh(crownGeo, crownMat);
        crown.position.set(jx, 5.2, jz);
        treeGroup.add(crown);
        count++;
      }
    }
    this.scene.add(treeGroup);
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
