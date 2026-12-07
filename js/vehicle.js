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
    car.add
    
