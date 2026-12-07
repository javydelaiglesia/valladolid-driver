import * as THREE from "three";

export class PlayerVehicle {
  constructor(scene, quality = "mobile") {
    this.scene = scene;
    this.quality = quality;

    // Estado físico del coche
    this.position = new THREE.Vector3(0, 0, 0);
    this.heading = Math.PI; // radianes (0 = -Z Norte, PI = +Z Sur)
    this.speed = 0; // m/s
    this.steerAngle = 0;
    this.angularVelocity = 0;

    // Parámetros de conducción ágil estilo GTA urbano
    this.maxSpeedForward = 38; // ~137 km/h
    this.maxSpeedReverse = -14; // ~50 km/h
    this.acceleration = 24;
    this.brakeForce = 42;
    this.friction = 7.5;
    this.maxSteer = 0.65;

    // Cámara en tercera persona (0: Chase dinámico, 1: Lejana, 2: Capó)
    this.cameraMode = 0;
    this.camPos = new THREE.Vector3(0, 8, -15);
    this.camLook = new THREE.Vector3(0, 1.5, 0);

    this.wheels = [];
    this.frontWheelPivots = [];
    this.brakeLights = [];
    this.headLights = [];

    this.mesh = this.buildCarMesh();
    this.scene.add(this.mesh);
  }

  buildCarMesh() {
    const car = new THREE.Group();

    // Carrocería principal deportiva (rojo burdeos / metálico)
    const bodyMat = new THREE.MeshStandardMaterial({
      color: 0xdc2626,
      metalness: 0.55,
      roughness: 0.25
    });

    const darkTrimMat = new THREE.MeshStandardMaterial({
      color: 0x111827,
      roughness: 0.7
    });

    const glassMat = new THREE.MeshStandardMaterial({
      color: 0x0f172a,
      metalness: 0.9,
      roughness: 0.1
    });

    // Chasis inferior
    const chassis = new THREE.Mesh(new THREE.BoxGeometry(2.05, 0.65, 4.45), bodyMat);
    chassis.position.y = 0.65;
    chassis.castShadow = this.quality === "high";
    car.add(chassis);

    // Cabina / Habitáculo
    const cabin = new THREE.Mesh(new THREE.BoxGeometry(1.78, 0.58, 2.35), glassMat);
    cabin.position.set(0, 1.22, -0.2);
    cabin.castShadow = this.quality === "high";
    car.add(cabin);

    // Techo pintado
    const roof = new THREE.Mesh(new THREE.BoxGeometry(1.74, 0.08, 2.15), bodyMat);
    roof.position.set(0, 1.52, -0.22);
    car.add(roof);

    // Parachoques delantero y trasero + alerón sutil
    const frontBumper = new THREE.Mesh(new THREE.BoxGeometry(2.08, 0.35, 0.35), darkTrimMat);
    frontBumper.position.set(0, 0.45, 2.15);
    car.add(frontBumper);

    const rearBumper = new THREE.Mesh(new THREE.BoxGeometry(2.08, 0.35, 0.35), darkTrimMat);
    rearBumper.position.set(0, 0.45, -2.15);
    car.add(rearBumper);

    const spoiler = new THREE.Mesh(new THREE.BoxGeometry(1.85, 0.08, 0.28), darkTrimMat);
    spoiler.position.set(0, 1.06, -2.05);
    car.add(spoiler);

    // Faros delanteros LED
    const headMat = new THREE.MeshBasicMaterial({ color: 0xfef9c3 });
    const hlLeft = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.16, 0.08), headMat);
    hlLeft.position.set(0.68, 0.72, 2.24);
    const hlRight = hlLeft.clone();
    hlRight.position.x = -0.68;
    car.add(hlLeft, hlRight);
    this.headLights.push(hlLeft, hlRight);

    // Pilotos traseros de freno
    const tailMat = new THREE.MeshBasicMaterial({ color: 0x7f1d1d });
    const tlLeft = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.16, 0.08), tailMat);
    tlLeft.position.set(0.66, 0.74, -2.24);
    const tlRight = tlLeft.clone();
    tlRight.position.x = -0.66;
    car.add(tlLeft, tlRight);
    this.brakeLights.push(tlLeft, tlRight);

    // 4 Ruedas con llantas
    const tireGeo = new THREE.CylinderGeometry(0.38, 0.38, 0.28, 16);
    tireGeo.rotateZ(Math.PI / 2);
    const tireMat = new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.85 });

    const rimGeo = new THREE.CylinderGeometry(0.22, 0.22, 0.3, 10);
    rimGeo.rotateZ(Math.PI / 2);
    const rimMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.8, roughness: 0.2 });

    const wheelCoords = [
      { x: 0.98, z: 1.38, front: true },
      { x: -0.98, z: 1.38, front: true },
      { x: 0.98, z: -1.38, front: false },
      { x: -0.98, z: -1.38, front: false }
    ];

    for (const wc of wheelCoords) {
      const pivot = new THREE.Group();
      pivot.position.set(wc.x, 0.38, wc.z);

      const wheelGroup = new THREE.Group();
      const tire = new THREE.Mesh(tireGeo, tireMat);
      const rim = new THREE.Mesh(rimGeo, rimMat);
      wheelGroup.add(tire, rim);

      pivot.add(wheelGroup);
      car.add(pivot);

      this.wheels.push(wheelGroup);
      if (wc.front) this.frontWheelPivots.push(pivot);
    }

    return car;
  }

  spawnAt(x, z, heading) {
    this.position.set(x, 0, z);
    this.heading = heading;
    this.speed = 0;
    this.steerAngle = 0;
    this.syncMesh();

    // Posicionar cámara inmediatamente detrás
    const backX = Math.sin(this.heading);
    const backZ = Math.cos(this.heading);
    this.camPos.set(x - backX * 9.5, 4.4, z - backZ * 9.5);
    this.camLook.set(x + backX * 4, 1.4, z + backZ * 4);
  }

  update(dt, input, colliders) {
    // 1. Aceleración y frenado
    const braking = input.brake || input.handbrake;

    if (input.forward) {
      if (this.speed < 0) {
        this.speed += this.brakeForce * dt;
      } else {
        this.speed += this.acceleration * dt;
      }
    } else if (input.brake) {
      if (this.speed > 0.5) {
        this.speed -= this.brakeForce * dt;
      } else {
        this.speed -= this.acceleration * 0.72 * dt;
      }
    } else {
      // Rozamiento natural al soltar acelerador
      if (Math.abs(this.speed) < 0.2) {
        this.speed = 0;
      } else {
        this.speed -= Math.sign(this.speed) * this.friction * dt;
      }
    }

    if (input.handbrake) {
      this.speed -= Math.sign(this.speed) * this.brakeForce * 1.15 * dt;
      if (Math.abs(this.speed) < 0.4) this.speed = 0;
    }

    // Limitar velocidades
    this.speed = Math.max(this.maxSpeedReverse, Math.min(this.maxSpeedForward, this.speed));

    // Luces de freno dinámicas
    const brakeColor = braking && Math.abs(this.speed) > 0.2 ? 0xff2222 : 0x7f1d1d;
    for (const bl of this.brakeLights) {
      bl.material.color.setHex(brakeColor);
    }

    // 2. Dirección progresiva (más suave a alta velocidad para control cómodo en móvil/PC)
    const speedFactor = Math.min(1, Math.abs(this.speed) / 4.5);
    const highSpeedDamp = 1 - Math.min(0.45, Math.abs(this.speed) / 65);
    const targetSteer = (input.left ? 1 : 0) - (input.right ? 1 : 0);

    this.steerAngle += (targetSteer * this.maxSteer * highSpeedDamp - this.steerAngle) * Math.min(1, dt * 10);

    const reverseDir = this.speed >= 0 ? 1 : -1;
    const driftBonus = input.handbrake ? 1.32 : 1.0;
    this.heading += this.steerAngle * speedFactor * 2.45 * reverseDir * driftBonus * dt;

    // 3. Desplazamiento y resolución de colisiones contra edificios de Valladolid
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
      this.speed *= 0.45; // Deslizamiento lateral sin quedarse atascado
    }

    // Límites del mapa jugable de Valladolid
    this.position.x = Math.max(-650, Math.min(650, this.position.x));
    this.position.z = Math.max(-680, Math.min(820, this.position.z));

    // 4. Animación de ruedas
    for (const p of this.frontWheelPivots) {
      p.rotation.y = this.steerAngle * 0.65;
    }
    const wheelSpin = (this.speed * dt) / 0.38;
    for (const w of this.wheels) {
      w.rotation.x += wheelSpin;
    }

    this.syncMesh();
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
    const speedBoost = Math.min(2.8, Math.abs(this.speed) * 0.08);

    let dist = 9.2 + speedBoost;
    let height = 4.1 + speedBoost * 0.25;
    let lookAhead = 5.5;

    if (this.cameraMode === 1) {
      // Cámara panorámica lejana
      dist = 14.5 + speedBoost;
      height = 7.2;
      lookAhead = 7.0;
    } else if (this.cameraMode === 2) {
      // Cámara capó / inmersiva
      dist = -0.35;
      height = 1.62;
      lookAhead = 14.0;
    }

    const desiredPos = new THREE.Vector3(
      this.position.x - fwdX * dist,
      this.position.y + height,
      this.position.z - fwdZ * dist
    );

    const desiredLook = new THREE.Vector3(
      this.position.x + fwdX * lookAhead,
      this.position.y + 1.35,
      this.position.z + fwdZ * lookAhead
    );

    const smooth = this.cameraMode === 2 ? 1 : Math.min(1, dt * 8.5);
    this.camPos.lerp(desiredPos, smooth);
    this.camLook.lerp(desiredLook, Math.min(1, dt * 12));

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
