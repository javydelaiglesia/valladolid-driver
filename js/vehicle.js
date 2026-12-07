import * as THREE from "three";
import { GLTFLoader } from "https://unpkg.com/three@0.160.0/examples/jsm/loaders/GLTFLoader.js";

function createContactShadowTexture() {
  const canvas = document.createElement("canvas");
  canvas.width = 128;
  canvas.height = 256;
  const ctx = canvas.getContext("2d");

  const grad = ctx.createRadialGradient(64, 128, 12, 64, 128, 62);
  grad.addColorStop(0.0, "rgba(0, 0, 0, 0.78)");
  grad.addColorStop(0.65, "rgba(0, 0, 0, 0.45)");
  grad.addColorStop(1.0, "rgba(0, 0, 0, 0.0)");

  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 128, 256);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export class PlayerVehicle {
  constructor(scene, quality = "mobile") {
    this.scene = scene;
    this.quality = quality;

    this.position = new THREE.Vector3(0, 0, 0);
    this.heading = Math.PI;
    this.speed = 0;
    this.steerAngle = 0;

    this.maxSpeedForward = 40;
    this.maxSpeedReverse = -14;
    this.acceleration = 25;
    this.brakeForce = 44;
    this.friction = 7.5;
    this.maxSteer = 0.65;

    this.cameraMode = 0;
    this.camPos = new THREE.Vector3(0, 8, -15);
    this.camLook = new THREE.Vector3(0, 1.5, 0);

    this.wheels = [];
    this.frontWheelPivots = [];
    this.brakeLights = [];
    this.headLights = [];

    this.mesh = this.buildCarMesh();
    this.scene.add(this.mesh);
    this.tryLoadOptionalGLB();
  }

  buildCarMesh() {
    const car = new THREE.Group();

    // Sombra de contacto suave bajo el coche (ancla el coche al asfalto en cualquier calidad)
    const shadowPlane = new THREE.Mesh(
      new THREE.PlaneGeometry(2.75, 5.35),
      new THREE.MeshBasicMaterial({
        map: createContactShadowTexture(),
        transparent: true,
        depthWrite: false
      })
    );
    shadowPlane.rotation.x = -Math.PI / 2;
    shadowPlane.position.y = 0.14;
    car.add(shadowPlane);

    const visualGroup = new THREE.Group();
    visualGroup.name = "procedural-car";

    const bodyMat = new THREE.MeshPhysicalMaterial({
      color: 0xc81e1e,
      metalness: 0.72,
      roughness: 0.18,
      clearcoat: 1.0,
      clearcoatRoughness: 0.06
    });

    const carbonMat = new THREE.MeshStandardMaterial({
      color: 0x111827,
      metalness: 0.45,
      roughness: 0.4
    });

    const glassMat = new THREE.MeshPhysicalMaterial({
      color: 0x090d16,
      metalness: 0.15,
      roughness: 0.04,
      transmission: 0.35,
      transparent: true,
      opacity: 0.9
    });

    const chromeMat = new THREE.MeshStandardMaterial({
      color: 0xf1f5f9,
      metalness: 0.94,
      roughness: 0.1
    });

    // Perfil lateral esculpido con biselado
    const profile = new THREE.Shape();
    profile.moveTo(-2.22, 0.34);
    profile.lineTo(2.22, 0.34);
    profile.lineTo(2.26, 0.62);
    profile.lineTo(2.05, 0.82);
    profile.lineTo(1.22, 0.92);
    profile.lineTo(0.55, 1.36);
    profile.lineTo(-0.78, 1.38);
    profile.lineTo(-1.72, 0.98);
    profile.lineTo(-2.18, 0.92);
    profile.lineTo(-2.25, 0.56);
    profile.closePath();

    const bodyGeo = new THREE.ExtrudeGeometry(profile, {
      depth: 1.76,
      bevelEnabled: true,
      bevelSegments: 4,
      steps: 1,
      bevelSize: 0.11,
      bevelThickness: 0.12
    });
    bodyGeo.center();
    bodyGeo.rotateY(Math.PI / 2);

    const chassis = new THREE.Mesh(bodyGeo, bodyMat);
    chassis.position.set(0, 0.84, 0);
    chassis.castShadow = this.quality === "high";
    chassis.receiveShadow = this.quality === "high";
    visualGroup.add(chassis);

    // Habitáculo y techo
    const cabin = new THREE.Mesh(new THREE.BoxGeometry(1.66, 0.44, 2.02), glassMat);
    cabin.position.set(0, 1.18, -0.14);
    visualGroup.add(cabin);

    const roof = new THREE.Mesh(new THREE.BoxGeometry(1.56, 0.06, 1.32), bodyMat);
    roof.position.set(0, 1.41, -0.18);
    visualGroup.add(roof);

    // Splitter, difusor y faldones
    const splitter = new THREE.Mesh(new THREE.BoxGeometry(2.02, 0.1, 0.45), carbonMat);
    splitter.position.set(0, 0.34, 2.12);
    const diffuser = new THREE.Mesh(new THREE.BoxGeometry(1.98, 0.22, 0.35), carbonMat);
    diffuser.position.set(0, 0.4, -2.14);
    const sideSkirtL = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.14, 2.5), carbonMat);
    sideSkirtL.position.set(0.98, 0.35, 0);
    const sideSkirtR = sideSkirtL.clone();
    sideSkirtR.position.x = -0.98;
    visualGroup.add(splitter, diffuser, sideSkirtL, sideSkirtR);

    // Parrilla y matrículas
    const grille = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.24, 0.08), carbonMat);
    grille.position.set(0, 0.56, 2.27);
    const plateMat = new THREE.MeshBasicMaterial({ color: 0xf8fafc });
    const frontPlate = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.11, 0.03), plateMat);
    frontPlate.position.set(0, 0.45, 2.3);
    const rearPlate = frontPlate.clone();
    rearPlate.position.set(0, 0.56, -2.29);
    visualGroup.add(grille, frontPlate, rearPlate);

    // Alerón y retrovisores
    const wing = new THREE.Mesh(new THREE.BoxGeometry(1.86, 0.06, 0.26), carbonMat);
    wing.position.set(0, 1.14, -2.06);
    const strutL = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.18, 0.16), carbonMat);
    strutL.position.set(0.55, 1.04, -2.04);
    const strutR = strutL.clone();
    strutR.position.x = -0.55;
    const mirrorL = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.11, 0.16), bodyMat);
    mirrorL.position.set(1.04, 1.04, 0.58);
    const mirrorR = mirrorL.clone();
    mirrorR.position.x = -1.04;
    visualGroup.add(wing, strutL, strutR, mirrorL, mirrorR);

    // Doble escape cromado
    const pipeGeo = new THREE.CylinderGeometry(0.065, 0.065, 0.22, 12);
    pipeGeo.rotateX(Math.PI / 2);
    const pipeL = new THREE.Mesh(pipeGeo, chromeMat);
    pipeL.position.set(0.52, 0.36, -2.26);
    const pipeR = pipeL.clone();
    pipeR.position.x = -0.52;
    visualGroup.add(pipeL, pipeR);

    // Faros y pilotos
    const headMat = new THREE.MeshBasicMaterial({ color: 0xe0f2fe });
    const hlLeft = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.11, 0.1), headMat);
    hlLeft.position.set(0.68, 0.72, 2.24);
    hlLeft.rotation.y = 0.18;
    const hlRight = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.11, 0.1), headMat);
    hlRight.position.set(-0.68, 0.72, 2.24);
    hlRight.rotation.y = -0.18;
    visualGroup.add(hlLeft, hlRight);
    this.headLights.push(hlLeft, hlRight);

    const tailMat = new THREE.MeshBasicMaterial({ color: 0x7f1d1d });
    const tlLeft = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.11, 0.08), tailMat);
    tlLeft.position.set(0.62, 0.84, -2.26);
    const tlRight = tlLeft.clone();
    tlRight.position.x = -0.62;
    visualGroup.add(tlLeft, tlRight);
    this.brakeLights.push(tlLeft, tlRight);

    // Ruedas y pinzas de freno
    const tireGeo = new THREE.CylinderGeometry(0.39, 0.39, 0.3, 24);
    tireGeo.rotateZ(Math.PI / 2);
    const tireMat = new THREE.MeshStandardMaterial({ color: 0x141417, roughness: 0.82 });

    const rimGeo = new THREE.CylinderGeometry(0.25, 0.25, 0.31, 14);
    rimGeo.rotateZ(Math.PI / 2);
    const rimMat = new THREE.MeshStandardMaterial({ color: 0xd1d5db, metalness: 0.88, roughness: 0.18 });

    const caliperGeo = new THREE.BoxGeometry(0.14, 0.16, 0.14);
    const caliperMat = new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.35 });

    const wheelCoords = [
      { x: 0.96, z: 1.38, front: true },
      { x: -0.96, z: 1.38, front: true },
      { x: 0.96, z: -1.36, front: false },
      { x: -0.96, z: -1.36, front: false }
    ];

    for (const wc of wheelCoords) {
      const pivot = new THREE.Group();
      pivot.position.set(wc.x, 0.39, wc.z);

      const caliper = new THREE.Mesh(caliperGeo, caliperMat);
      caliper.position.set(wc.x > 0 ? -0.05 : 0.05, 0.08, -0.1);
      pivot.add(caliper);

      const wheelGroup = new THREE.Group();
      const tire = new THREE.Mesh(tireGeo, tireMat);
      const rim = new THREE.Mesh(rimGeo, rimMat);
      wheelGroup.add(tire, rim);

      pivot.add(wheelGroup);
      visualGroup.add(pivot);

      this.wheels.push(wheelGroup);
      if (wc.front) this.frontWheelPivots.push(pivot);
    }

    car.add(visualGroup);
    return car;
  }

  // Si subes un modelo 3D real a assets/car.glb en el repositorio, lo reemplaza automáticamente
  tryLoadOptionalGLB() {
    const loader = new GLTFLoader();
    loader.load(
      "./assets/car.glb",
      (gltf) => {
        const model = gltf.scene;
        const box = new THREE.Box3().setFromObject(model);
        const size = new THREE.Vector3();
        box.getSize(size);
        const maxDim = Math.max(size.x, size.y, size.z);
        if (maxDim > 0) {
          const scale = 4.5 / maxDim;
          model.scale.setScalar(scale);
        }
        model.traverse((child) => {
          if (child.isMesh) {
            child.castShadow = this.quality === "high";
            child.receiveShadow = this.quality === "high";
          }
        });
        const old = this.mesh.getObjectByName("procedural-car");
        if (old) this.mesh.remove(old);
        this.mesh.add(model);
      },
      undefined,
      () => {
        // Si no existe assets/car.glb aún, mantiene el coche esculpido sin dar error
      }
    );
  }

  spawnAt(x, z, heading) {
    this.position.set(x, 0, z);
    this.heading = heading;
    this.speed = 0;
    this.steerAngle = 0;
    this.syncMesh();

    const backX = Math.sin(this.heading);
    const backZ = Math.cos(this.heading);
    this.camPos.set(x - backX * 8.8, 3.8, z - backZ * 8.8);
    this.camLook.set(x + backX * 4, 1.3, z + backZ * 4);
  }

  update(dt, input, colliders) {
    const braking = input.brake || input.handbrake;

    if (input.forward) {
      if (this.speed < 0) this.speed += this.brakeForce * dt;
      else this.speed += this.acceleration * dt;
    } else if (input.brake) {
      if (this.speed > 0.5) this.speed -= this.brakeForce * dt;
      else this.speed -= this.acceleration * 0.72 * dt;
    } else {
      if (Math.abs(this.speed) < 0.2) this.speed = 0;
      else this.speed -= Math.sign(this.speed) * this.friction * dt;
    }

    if (input.handbrake) {
      this.speed -= Math.sign(this.speed) * this.brakeForce * 1.15 * dt;
      if (Math.abs(this.speed) < 0.4) this.speed = 0;
    }

    this.speed = Math.max(this.maxSpeedReverse, Math.min(this.maxSpeedForward, this.speed));

    const brakeColor = braking && Math.abs(this.speed) > 0.2 ? 0xff1e1e : 0x7f1d1d;
    for (const bl of this.brakeLights) {
      bl.material.color.setHex(brakeColor);
    }

    const speedFactor = Math.min(1, Math.abs(this.speed) / 4.5);
    const highSpeedDamp = 1 - Math.min(0.45, Math.abs(this.speed) / 65);
    const targetSteer = (input.left ? 1 : 0) - (input.right ? 1 : 0);

    this.steerAngle += (targetSteer * this.maxSteer * highSpeedDamp - this.steerAngle) * Math.min(1, dt * 10);

    const reverseDir = this.speed >= 0 ? 1 : -1;
    const driftBonus = input.handbrake ? 1.32 : 1.0;
    this.heading += this.steerAngle * speedFactor * 2.45 * reverseDir * driftBonus * dt;

    const fwdX = Math.sin(this.heading);
    const fwdZ = Math.cos(this.heading);

    const nextX = this.position.x + fwdX * this.speed * dt;
    const nextZ = this.position.z + fwdZ * this.speed * dt;

    const radius = 1.65;
    let blockedX = false;
    let blockedZ = false;

    for (let i = 0; i < colliders.length; i++) {
      const c = colliders[i];
      if (
        nextX + radius > c.minX &&
        nextX - radius < c.maxX &&
        this.position.z + radius > c.minZ &&
        this.position.z - radius < c.maxZ
      ) {
        blockedX = true;
      }
      if (
        this.position.x + radius > c.minX &&
        this.position.x - radius < c.maxX &&
        nextZ + radius > c.minZ &&
        nextZ - radius < c.maxZ
      ) {
        blockedZ = true;
      }
    }

    if (!blockedX) this.position.x = nextX;
    if (!blockedZ) this.position.z = nextZ;

    if (blockedX || blockedZ) {
      this.speed *= 0.45;
    }

    this.position.x = Math.max(-650, Math.min(650, this.position.x));
    this.position.z = Math.max(-680, Math.min(820, this.position.z));

    for (const p of this.frontWheelPivots) {
      p.rotation.y = this.steerAngle * 0.65;
    }
    const wheelSpin = (this.speed * dt) / 0.39;
    for (const w of this.wheels) {
      w.rotation.x += wheelSpin;
    }

    this.mesh.position.copy(this.position);
    this.mesh.rotation.y = this.heading;
    this.mesh.rotation.z = -this.steerAngle * (this.speed / this.maxSpeedForward) * 0.08;
  }

  syncMesh() {
    this.mesh.position.copy(this.position);
    this.mesh.rotation.y = this.heading;
  }

  cycleCamera() {
    this.cameraMode = (this.cameraMode + 1) % 3;
  }

  updateCamera(camera, dt) {
    const fwdX = Math.sin(this.heading);
    const fwdZ = Math.cos(this.heading);
    const speedBoost = Math.min(2.6, Math.abs(this.speed) * 0.075);

    let dist = 8.4 + speedBoost;
    let height = 3.55 + speedBoost * 0.22;
    let lookAhead = 5.8;

    if (this.cameraMode === 1) {
      dist = 13.8 + speedBoost;
      height = 6.6;
      lookAhead = 7.0;
    } else if (this.cameraMode === 2) {
      dist = -0.25;
      height = 1.48;
      lookAhead = 14.0;
    }

    const desiredPos = new THREE.Vector3(
      this.position.x - fwdX * dist,
      this.position.y + height,
      this.position.z - fwdZ * dist
    );

    const desiredLook = new THREE.Vector3(
      this.position.x + fwdX * lookAhead,
      this.position.y + 1.25,
      this.position.z + fwdZ * lookAhead
    );

    const smooth = this.cameraMode === 2 ? 1 : Math.min(1, dt * 9.0);
    this.camPos.lerp(desiredPos, smooth);
    this.camLook.lerp(desiredLook, Math.min(1, dt * 13));

    camera.position.copy(this.camPos);
    camera.lookAt(this.camLook);
  }

  getSpeedKmh() {
    return Math.round(Math.abs(this.speed) * 3.6);
  }

  getGear() {
    if (this.speed < -0.5) return "R";
    const kmh = this.getSpeedKmh();
    if (kmh < 2) return "N";
    if (kmh < 30) return "1";
    if (kmh < 58) return "2";
    if (kmh < 88) return "3";
    if (kmh < 115) return "4";
    return "5";
  }
  }
