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
  platerias: {
    label: "Calle Platerías · Centro Histórico",
    lat: 41.6538,
    lon: -4.7255,
    heading: 1.57
  },
  victoria: {
    label: "Barrio de La Victoria · Av. Gijón",
    lat: 41.6665,
    lon: -4.7325,
    heading: 0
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
    name: "Calle Platerías y Rinconada",
    zone: "Centro Histórico · Valladolid",
    width: 14,
    bikeLane: false,
    coords: [
      [41.6521, -4.7285],
      [41.6534, -4.7268],
      [41.6538, -4.7255],
      [41.6546, -4.7238]
    ]
  },
  {
    name: "Paseo de Isabel la Católica",
    zone: "Ribera del Pisuerga",
    width: 18,
    bikeLane: true,
    coords: [
      [41.6585, -4.7315],
      [41.6548, -4.7345],
      [41.6518, -4.7368],
      [41.6482, -4.7395],
      [41.6445, -4.7422]
    ]
  },
  {
    name: "Puente Mayor y Barrio de La Victoria",
    zone: "Barrio de La Victoria · Norte",
    width: 18,
    bikeLane: true,
    coords: [
      [41.6548, -4.7345],
      [41.6588, -4.7318],
      [41.6625, -4.7312],
      [41.6665, -4.7325],
      [41.6708, -4.7348]
    ]
  },
  {
    name: "Avenida de Gijón",
    zone: "Barrio de La Victoria",
    width: 20,
    bikeLane: true,
    coords: [
      [41.6625, -4.7312],
      [41.6662, -4.7365],
      [41.6698, -4.7425],
      [41.6735, -4.7485]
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
    name: "Paseo de Filipinos y Estación",
    zone: "Estación · Delicias",
    width: 18,
    bikeLane: true,
    coords: [
      [41.6446, -4.7264],
      [41.6435, -4.7215],
      [41.6418, -4.7165],
      [41.6385, -4.7125]
    ]
  }
];

export const ROUNDABOUTS = [
  {
    name: "Rotonda Plaza de Zorrilla",
    lat: 41.64875,
    lon: -4.7287,
    radius: 13
  },
  {
    name: "Rotonda Plaza de Colón",
    lat: 41.6446,
    lon: -4.7264,
    radius: 12
  },
  {
    name: "Rotonda Puente Colgante",
    lat: 41.6445,
    lon: -4.7422,
    radius: 14
  },
  {
    name: "Rotonda Estadio José Zorrilla",
    lat: 41.6439,
    lon: -4.7613,
    radius: 15
  },
  {
    name: "Rotonda Barrio de La Victoria",
    lat: 41.6665,
    lon: -4.7325,
    radius: 14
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
      [41.6635, -4.7355],
      [41.6635, -4.7318],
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
    name: "Iglesia de Santa María la Antigua / Platerías",
    lat: 41.6542,
    lon: -4.7248,
    width: 24,
    depth: 16,
    height: 22,
    rotation: 0.25,
    style: "modern_glass"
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
  if (onProgress) onProgress(35, "Consultando cartografía completa de Valladolid...");
  const query = `
    [out:json][timeout:12];
    (
      way["highway"~"primary|secondary|tertiary|residential"](41.628,-4.775,41.676,-4.708);
      way["building"](41.630,-4.772,41.674,-4.712);
    );
    out body;
    >;
    out skel qt;
  `;

  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 5500);
    const resp = await fetch("https://overpass-api.de/api/interpreter", {
      method: "POST",
      body: query,
      signal: controller.signal
    });
    clearTimeout(timer);

    if (!resp.ok) throw new Error("Overpass HTTP error");
    const data = await resp.json();
    if (onProgress) onProgress(65, "Procesando calles y edificios de toda la ciudad...");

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
      extraRoads: extraRoads.slice(0, 140),
      buildings: buildings.slice(0, 380)
    };
  } catch (_) {
    if (onProgress) onProgress(65, "Cargando red urbana completa de Valladolid...");
    return {
      source: "modern-embedded",
      extraRoads: [],
      buildings: []
    };
  }
}
