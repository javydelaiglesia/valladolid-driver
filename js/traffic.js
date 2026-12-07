import * as THREE from "three";
import { geoToLocal } from "./map-data.js";

// Rutas reales de tráfico en Valladolid para vehículos IA
const TRAFFIC_ROUTES = [
  // Circuito Paseo de Zorrilla - Plaza Zorrilla - Acera de Recoletos - Plaza Colón - Filipinos
  [
    [41.6484, -4.7288],
    [41.6462, -4.7301],
    [41.6442, -4.7311],
    [41.6442, -4.7266],
    [41.6448, -4.7261],
    [41.6468, -4.7273],
    [41.6485, -4.7283]
  ],
  // Eje Calle Miguel Íscar - Plaza Madrid - Calle Gamazo - Plaza Colón
  [
    [41.6489, -4.7282],
    [41.6495, -4.7252],
    [41.6476, -4.7254],
    [41.6450, -4.7265],
    [41.6474, -4.7277]
  ],
  // Eje María de Molina - Paseo Isabel la Católica - San Ildefonso
  [
    [41.6489, -4.7292],
    [41.6515, -4.7305],
    [41.6514, -4.7322],
    [41.6476, -4.7330],
    [41.6487, -4.7292]
  ]
];

// Paseos peatonales reales (Calle Santiago, Plaza Mayor, Campo Grande, Acera de Recoletos)
const PEDESTRIAN_PATHS = [
  [
    [41.6518, -4.7283],
    [41.6502, -4.7284],
    [41.6492, -4.7285]
  ],
  [
    [41.6480, -4.7276],
    [41.6465, -4.7269],
    [41.6452, -4.7263]
  ],
  [
    [41.6474, -4.7295],
    [41.6462, -4.7302],
    [41.6452, -4.7292]
  ]
];

export class TrafficSystem {
  constructor(scene, quality = "mobile") {
    this.scene = scene;
    this.quality = quality;
    this.cars = [];
    this.pedestrians = [];
    this.trafficEnabled = true;
    this.pedestriansEnabled = true;

    this.initTraffic();
    this.initPedestrians();
  }

  initTraffic() {
    const carColors = [0xf8fafc, 0x334155, 0x0284c7, 0xeab308, 0x475569, 0x16a34a];
    const bodyGeo = new THREE.BoxGeometry(1.9, 0.7, 4.1);
    const cabinGeo = new THREE.BoxGeometry(1.6, 0.52, 2.0);
    const cabinMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.2 });

    const countPerRoute = this.quality === "mobile" ? 2 : 3;

    TRAFFIC_ROUTES.forEach((routeCoords, rIdx) => {
      const waypoints = routeCoords.map(([lat, lon]) => geoToLocal(lat, lon));
      for (let i = 0; i < countPerRoute; i++) {
        const group = new THREE.Group();
        const mat = new THREE.MeshStandardMaterial({
          color: carColors[(rIdx * 3 + i) % carColors.length],
          roughness: 0.4,
          metalness: 0.4
        });

        const body = new THREE.Mesh(bodyGeo, mat);
        body.position.y = 0.6;
        const cabin = new THREE.Mesh(cabinGeo, cabinMat);
        cabin.position.set(0, 1.15, -0.15);
        group.add(body, cabin);

        const startIdx = (i * 2) % waypoints.length;
        const startPt = waypoints[startIdx];
        group.position.set(startPt.x, 0, startPt.z);
        this.scene.add(group);

        this.cars.push({
          mesh: group,
          waypoints,
          targetIdx: (startIdx + 1) % waypoints.length,
          speed: 9 + (i % 3) * 2.2
        });
      }
    });
  }

  initPedestrians() {
    const shirtColors = [0x38bdf8, 0xf97316, 0xa855f7, 0x22c55e, 0xf43f5e, 0xfacc15];
    const legMat = new THREE.MeshStandardMaterial({ color: 0x1e293b });
    const headMat = new THREE.MeshStandardMaterial({ color: 0xfde68a });

    const countPerPath = this.quality === "mobile" ? 3 : 5;

    PEDESTRIAN_PATHS.forEach((pathCoords, pIdx) => {
      const waypoints = pathCoords.map(([lat, lon]) => geoToLocal(lat, lon));
      for (let i = 0; i < countPerPath; i++) {
        const ped = new THREE.Group();
        const torsoMat = new THREE.MeshStandardMaterial({
          color: shirtColors[(pIdx + i) % shirtColors.length]
        });

        const legs = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.8, 0.24), legMat);
        legs.position.y = 0.4;
        const torso = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.65, 0.26), torsoMat);
        torso.position.y = 1.1;
        const head = new THREE.Mesh(new THREE.SphereGeometry(0.18, 8, 8), headMat);
        head.position.y = 1.62;

        ped.add(legs, torso, head);

        const startPt = waypoints[i % waypoints.length];
        const offset = (i - 1) * 1.4;
        ped.position.set(startPt.x + offset, 0.05, startPt.z + offset);
        this.scene.add(ped);

        this.pedestrians.push({
          mesh: ped,
          waypoints,
          targetIdx: (i + 1) % waypoints.length,
          dir: 1,
          speed: 1.35 + (i % 2) * 0.35,
          offset
        });
      }
    });
  }

  setTrafficVisible(visible) {
    this.trafficEnabled = visible;
    for (const c of this.cars) c.mesh.visible = visible;
  }

  setPedestriansVisible(visible) {
    this.pedestriansEnabled = visible;
    for (const p of this.pedestrians) p.mesh.visible = visible;
  }

  update(dt, playerPos) {
    if (this.trafficEnabled) {
      for (const car of this.cars) {
        const target = car.waypoints[car.targetIdx];
        const dx = target.x - car.mesh.position.x;
        const dz = target.z - car.mesh.position.z;
        const dist = Math.hypot(dx, dz);

        if (dist < 4.5) {
          car.targetIdx = (car.targetIdx + 1) % car.waypoints.length;
          continue;
        }

        // Frenar si el jugador está muy cerca delante
        const distToPlayer = Math.hypot(
          playerPos.x - car.mesh.position.x,
          playerPos.z - car.mesh.position.z
        );
        const currentSpeed = distToPlayer < 11 ? 0 : car.speed;

        if (currentSpeed > 0) {
          const nx = dx / dist;
          const nz = dz / dist;
          // Desplazar ligeramente al carril derecho
          const rightX = -nz * 2.4;
          const rightZ = nx * 2.4;

          car.mesh.position.x += nx * currentSpeed * dt;
          car.mesh.position.z += nz * currentSpeed * dt;
          car.mesh.rotation.y = Math.atan2(nx, nz);
          car.mesh.position.x += (rightX - (car.lastRightX || 0));
          car.mesh.position.z += (rightZ - (car.lastRightZ || 0));
          car.lastRightX = rightX;
          car.lastRightZ = rightZ;
        }
      }
    }

    if (this.pedestriansEnabled) {
      for (const ped of this.pedestrians) {
        const target = ped.waypoints[ped.targetIdx];
        const tx = target.x + ped.offset;
        const tz = target.z + ped.offset;
        const dx = tx - ped.mesh.position.x;
        const dz = tz - ped.mesh.position.z;
        const dist = Math.hypot(dx, dz);

        if (dist < 1.2) {
          ped.targetIdx += ped.dir;
          if (ped.targetIdx >= ped.waypoints.length) {
            ped.targetIdx = ped.waypoints.length - 2;
            ped.dir = -1;
          } else if (ped.targetIdx < 0) {
            ped.targetIdx = 1;
            ped.dir = 1;
          }
          continue;
        }

        ped.mesh.position.x += (dx / dist) * ped.speed * dt;
        ped.mesh.position.z += (dz / dist) * ped.speed * dt;
        ped.mesh.rotation.y = Math.atan2(dx, dz);
      }
    }
  }
}
