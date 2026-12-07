const REF_LAT = 41.6521;
const REF_LON = -4.7285;
const METERS_PER_DEG_LAT = 111132.92;
const METERS_PER_DEG_LON = Math.cos((REF_LAT * Math.PI) / 180) * 111319.49;

export function geoToLocal(lat, lon) {
  return {
    x: (lon - REF_LON) * METERS_PER_DEG_LON,
    z: -(lat - REF_LAT) * METERS_PER_DEG_LAT
  };
}

export const SPAWN_POINTS = {
  zorrilla: {
    label: "Plaza de Zorrilla · Paseo Zorrilla",
    lat: 41.64875,
    lon: -4.7287,
    heading: 3.14
  },
  mayor: {
    label: "Plaza Mayor · Centro",
    lat: 41.6521,
    lon: -4.7285,
    heading: 0
  },
  colon: {
    label: "Plaza de Colón · Campo Grande",
    lat: 41.6446,
    lon: -4.7264,
    heading: 2.35
  },
  stadium: {
    label: "Estadio José Zorrilla · Mundial 82",
    lat: 41.6439,
    lon: -4.7613,
    heading: 1.57
  },
  parquesol: {
    label: "Avenida de Salamanca · Parquesol",
    lat: 41.6512,
    lon: -4.7545,
    heading: -1.57
  }
};

export const EMBEDDED_ROADS = [
  {
    name: "Paseo de Zorrilla",
    zone: "Eje Sur · Valladolid 2026",
    width: 22,
    bikeLane: true,
    coords: [
      [41.64875, -4.7287],
      [41.6458, -4.7318],
      [41.6415, -4.7365],
      [41.6368, -4.7422],
      [41.6324, -4.7478]
    ]
  },
  {
    name: "Acera de Recoletos",
    zone: "Centro Moderno · Valladolid",
    width: 18,
    bikeLane: true,
    coords: [
      [41.64875, -4.7287],
      [41.6466, -4.7275],
      [41.6446, -4.7264]
    ]
  },
  {
    name: "Paseo de Isabel la Católica",
    zone: "Ribera del Pisuerga",
    width: 18,
    bikeLane: true,
    coords: [
      [41.6548, -4.7345],
      [41.6518, -4.7368],
      [41.6482, -4.7395],
      [41.6445, -4.7422]
    ]
  },
  {
    name: "Puente Colgante y Av. Mundial 82",
    zone: "Estadio · Poniente",
    width: 20,
    bikeLane: true,
    coords: [
      [41.6445, -4.7422],
      [41.6442, -4.7495],
      [41.6440, -4.7562],
      [41.6439, -4.7613],
      [41.6436, -4.7685]
    ]
  },
  {
    name: "Avenida de Salamanca",
    zone: "Parquesol · Villa del Prado",
    width: 20,
    bikeLane: true,
    coords: [
      [41.6548, -4.7345],
      [41.6534, -4.7435],
      [41.6518, -4.7510],
      [41.6502, -4.7585],
      [41.6485, -4.7650]
    ]
  },
  {
    name: "Calle de Santiago y Plaza Mayor",
    zone: "Centro Peatonal / Comercial",
    width: 14,
    bikeLane: false,
    coords: [
      [41.64875, -4.7287],
      [41.6504, -4.7286],
      [41.6521, -4.7285],
      [41.6542, -4.7282]
    ]
  },
  {
    name: "Paseo de Filipinos",
    zone: "Estación · Centro",
    width: 16,
    bikeLane: true,
    coords: [
      [41.6446, -4.7264],
      [41.6442, -4.7225],
      [41.6438, -4.7182]
    ]
  }
];

export const ROUNDABOUTS = [
  {
    name: "Rotonda Plaza de Zorrilla",
    lat: 41.64875,
    lon: -4.7287,
    radius: 14
  },
  {
    name: "Rotonda Plaza de Colón",
    lat: 41.6446,
    lon: -4.7264,
    radius: 13
  },
  {
    name: "Rotonda Puente Colgante",
    lat: 41.6445,
    lon: -4.7422,
    radius: 15
  },
  {
    name: "Rotonda Estadio José Zorrilla",
    lat: 41.6439,
    lon: -4.7613,
    radius: 16
  }
];

export const PARK_AREAS = [
  {
    name: "Parque del Campo Grande",
    coords: [
      [41.6482, -4.7322],
      [41.6482, -4.7272],
      [41.6446, -4.7264],
      [41.6446, -4.7322]
    ]
  },
  {
    name: "Ribera del Pisuerga",
    coords: [
      [41.6525, -4.7395],
      [41.6525, -4.7362],
      [41.6455, -4.7385],
      [41.6455, -4.7422]
    ]
  }
];

export const LANDMARK_BUILDINGS = [
  {
    name: "Ayuntamiento de Valladolid",
    lat: 41.6528,
    lon: -4.7286,
    width: 28,
    depth: 18,
    height: 19,
    rotation: 0,
    style: "ayuntamiento"
  },
  {
    name: "Estadio José Zorrilla",
    lat: 41.6446,
    lon: -4.7615,
    width: 66,
    depth: 54,
    height: 21,
    rotation: 0.12,
    style: "stadium"
  },
  {
    name: "Torre Residencial Moderna · Zorrilla",
    lat: 41.6425,
    lon: -4.7358,
    width: 22,
    depth: 22,
    height: 36,
    rotation: 0.55,
    style: "modern_tower"
  },
  {
    name: "Centro Comercial / Glass Hub",
    lat: 41.6515,
    lon: -4.7525,
    width: 34,
    depth: 26,
    height: 15,
    rotation: -0.2,
    style: "modern_glass"
  }
];

export async function fetchValladolidOSM(onProgress) {
  if (onProgress) onProgress(35, "Consultando geometría urbana de Valladolid...");
  const query = `
    [out:json][timeout:10];
    (
      way["highway"~"primary|secondary|tertiary|residential"](41.640,-4.768,41.657,-4.718);
      way["building"](41.641,-4.766,41.656,-4.720);
    );
    out body;
    >;
    out skel qt;
  `;

  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 4500);
    const resp = await fetch("https://overpass-api.de/api/interpreter", {
      method: "POST",
      body: query,
      signal: controller.signal
    });
    clearTimeout(timer);

    if (!resp.ok) throw new Error("Overpass HTTP error");
    const data = await resp.json();
    if (onProgress) onProgress(65, "Procesando calles y edificios modernos...");

    const nodes = new Map();
    for (const el of data.elements || []) {
      if (el.type === "node") {
        nodes.set(el.id, [el.lat, el.lon]);
      }
    }

    const extraRoads = [];
    const buildings = [];
    let bId = 1;

    for (const el of data.elements || []) {
      if (el.type !== "way" || !Array.isArray(el.nodes)) continue;
      const coords = el.nodes.map((nid) => nodes.get(nid)).filter(Boolean);
      if (coords.length < 2) continue;

      const tags = el.tags || {};
      if (tags.highway && tags.name) {
        const w =
          tags.highway === "primary" ? 18 : tags.highway === "secondary" ? 15 : 12;
        extraRoads.push({
          name: tags.name,
          zone: "Valladolid · OSM",
          width: w,
          bikeLane: tags.highway === "primary" || tags.highway === "secondary",
          coords
        });
      } else if (tags.building && coords.length >= 3) {
        const levels = parseInt(tags["building:levels"], 10);
        const height =
          Number.isFinite(levels) && levels > 0
            ? Math.min(44, Math.max(8, levels * 3.4))
            : 12 + ((bId * 7) % 18);
        buildings.push({
          id: bId++,
          name: tags.name || "Edificio Valladolid",
          height,
          modern: height >= 20 || bId % 3 === 0,
          coords
        });
      }
    }

    return {
      source: buildings.length > 25 ? "osm+embedded" : "modern-embedded",
      extraRoads: extraRoads.slice(0, 80),
      buildings: buildings.slice(0, 260)
    };
  } catch (_) {
    if (onProgress) onProgress(65, "Cargando red urbana moderna de Valladolid...");
    return {
      source: "modern-embedded",
      extraRoads: [],
      buildings: []
    };
  }
}
