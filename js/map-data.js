// Cartografía real de Valladolid (España)
// Origen local (0, 0) = Plaza de Zorrilla: lat 41.6488, lon -4.7285
// Sistema de coordenadas: +X = Este (metros), +Z = Sur (metros), +Y = Altura (metros)

export const ORIGIN = {
  lat: 41.6488,
  lon: -4.7285
};

const METERS_PER_DEG_LAT = 111068.0;
const METERS_PER_DEG_LON = 111320.0 * Math.cos((ORIGIN.lat * Math.PI) / 180);

export function geoToLocal(lat, lon) {
  return {
    x: (lon - ORIGIN.lon) * METERS_PER_DEG_LON,
    z: -(lat - ORIGIN.lat) * METERS_PER_DEG_LAT
  };
}

export function localToGeo(x, z) {
  return {
    lat: ORIGIN.lat - z / METERS_PER_DEG_LAT,
    lon: ORIGIN.lon + x / METERS_PER_DEG_LON
  };
}

// Puntos de aparición / teletransporte en ubicaciones emblemáticas reales
export const SPAWN_POINTS = {
  zorrilla: {
    name: "Plaza de Zorrilla",
    zone: "Centro · Valladolid",
    lat: 41.6484,
    lon: -4.7287,
    heading: Math.PI // mirando hacia Paseo de Zorrilla (Sur)
  },
  mayor: {
    name: "Plaza Mayor",
    zone: "Casco Histórico · Valladolid",
    lat: 41.6521,
    lon: -4.7285,
    heading: Math.PI // mirando hacia Calle Santiago (Sur)
  },
  santiago: {
    name: "Calle Santiago",
    zone: "Centro Comercial · Valladolid",
    lat: 41.6505,
    lon: -4.7286,
    heading: Math.PI
  },
  recoletos: {
    name: "Acera de Recoletos",
    zone: "Campo Grande · Valladolid",
    lat: 41.6468,
    lon: -4.7273,
    heading: Math.PI * 0.85
  },
  campogrande: {
    name: "Campo Grande (Paseo Central)",
    zone: "Pulmón Verde · Valladolid",
    lat: 41.6462,
    lon: -4.7295,
    heading: Math.PI * 0.5
  },
  paseo: {
    name: "Paseo de Zorrilla",
    zone: "Eje Norte-Sur · Valladolid",
    lat: 41.6442,
    lon: -4.7310,
    heading: 0 // mirando hacia Plaza de Zorrilla (Norte)
  },
  colon: {
    name: "Plaza de Colón",
    zone: "Estación del Norte · Valladolid",
    lat: 41.6445,
    lon: -4.7263,
    heading: -Math.PI * 0.25
  }
};

// Red viaria real de Valladolid (coordenadas GPS reales de trazados, rotondas y avenidas)
export const EMBEDDED_ROADS = [
  // Eje Plaza Mayor - Calle Santiago - Plaza de Zorrilla
  {
    name: "Plaza Mayor",
    zone: "Casco Histórico",
    width: 16,
    lanes: 2,
    type: "square",
    coords: [
      [41.6525, -4.7291],
      [41.6525, -4.7279],
      [41.6517, -4.7279],
      [41.6517, -4.7291],
      [41.6525, -4.7291]
    ]
  },
  {
    name: "Calle de Santiago",
    zone: "Centro",
    width: 13,
    lanes: 2,
    type: "primary",
    coords: [
      [41.6517, -4.7285],
      [41.6508, -4.7286],
      [41.6499, -4.7287],
      [41.6491, -4.7288]
    ]
  },
  // Rotonda real Plaza de Zorrilla
  {
    name: "Plaza de Zorrilla",
    zone: "Centro",
    width: 16,
    lanes: 3,
    type: "roundabout",
    coords: [
      [41.6491, -4.7287],
      [41.6489, -4.7282],
      [41.6485, -4.7283],
      [41.6484, -4.7288],
      [41.6487, -4.7292],
      [41.6491, -4.7287]
    ]
  },
  // Paseo de Zorrilla (gran avenida hacia el suroeste)
  {
    name: "Paseo de Zorrilla",
    zone: "Campo Grande / Sur",
    width: 24,
    lanes: 4,
    type: "avenue",
    coords: [
      [41.6484, -4.7288],
      [41.6472, -4.7295],
      [41.6458, -4.7303],
      [41.6442, -4.7311],
      [41.6425, -4.7320],
      [41.6408, -4.7329]
    ]
  },
  // Acera de Recoletos (borde este del Campo Grande)
  {
    name: "Acera de Recoletos",
    zone: "Centro / Campo Grande",
    width: 20,
    lanes: 4,
    type: "avenue",
    coords: [
      [41.6485, -4.7283],
      [41.6474, -4.7277],
      [41.6462, -4.7271],
      [41.6450, -4.7265]
    ]
  },
  // Rotonda Plaza de Colón
  {
    name: "Plaza de Colón",
    zone: "Estación / Recoletos",
    width: 15,
    lanes: 3,
    type: "roundabout",
    coords: [
      [41.6450, -4.7265],
      [41.6448, -4.7259],
      [41.6443, -4.7259],
      [41.6442, -4.7266],
      [41.6446, -4.7269],
      [41.6450, -4.7265]
    ]
  },
  // Calle de Miguel Íscar (este de Plaza Zorrilla hacia Plaza Madrid)
  {
    name: "Calle de Miguel Íscar",
    zone: "Centro",
    width: 16,
    lanes: 3,
    type: "primary",
    coords: [
      [41.6489, -4.7282],
      [41.6492, -4.7267],
      [41.6495, -4.7252]
    ]
  },
  // Plaza de Madrid
  {
    name: "Plaza de Madrid",
    zone: "Centro",
    width: 14,
    lanes: 2,
    type: "roundabout",
    coords: [
      [41.6497, -4.7252],
      [41.6495, -4.7247],
      [41.6492, -4.7248],
      [41.6493, -4.7254],
      [41.6497, -4.7252]
    ]
  },
  // Calle de Gamazo (une Plaza Madrid con Plaza de Colón)
  {
    name: "Calle de Gamazo",
    zone: "Centro / Estación",
    width: 13,
    lanes: 2,
    type: "secondary",
    coords: [
      [41.6492, -4.7250],
      [41.6476, -4.7254],
      [41.6460, -4.7258],
      [41.6448, -4.7261]
    ]
  },
  // Calle de María de Molina (oeste de Plaza Zorrilla hacia Plaza Poniente)
  {
    name: "Calle de María de Molina",
    zone: "Centro",
    width: 14,
    lanes: 2,
    type: "primary",
    coords: [
      [41.6489, -4.7292],
      [41.6502, -4.7298],
      [41.6515, -4.7305],
      [41.6527, -4.7311]
    ]
  },
  // Calle de Doctrinos / Paseo de Isabel la Católica
  {
    name: "Paseo de Isabel la Católica",
    zone: "Ribera del Pisuerga",
    width: 18,
    lanes: 4,
    type: "avenue",
    coords: [
      [41.6532, -4.7316],
      [41.6514, -4.7322],
      [41.6494, -4.7327],
      [41.6476, -4.7330]
    ]
  },
  // Calle de San Ildefonso (norte del Campo Grande)
  {
    name: "Calle de San Ildefonso",
    zone: "Campo Grande / Zorrilla",
    width: 14,
    lanes: 2,
    type: "secondary",
    coords: [
      [41.6487, -4.7292],
      [41.6481, -4.7312],
      [41.6476, -4.7330]
    ]
  },
  // Paseo del Hospital Militar (borde oeste del Campo Grande)
  {
    name: "Paseo del Hospital Militar",
    zone: "Campo Grande",
    width: 14,
    lanes: 2,
    type: "secondary",
    coords: [
      [41.6476, -4.7330],
      [41.6460, -4.7324],
      [41.6442, -4.7311]
    ]
  },
  // Calle de Duque de la Victoria / Regalado (paralela este a Santiago)
  {
    name: "Calle del Duque de la Victoria",
    zone: "Centro",
    width: 13,
    lanes: 2,
    type: "secondary",
    coords: [
      [41.6492, -4.7267],
      [41.6506, -4.7268],
      [41.6519, -4.7269]
    ]
  },
  // Calle de Ferrari (conecta Duque de la Victoria con Plaza Mayor)
  {
    name: "Calle de Ferrari",
    zone: "Casco Histórico",
    width: 12,
    lanes: 2,
    type: "secondary",
    coords: [
      [41.6519, -4.7269],
      [41.6521, -4.7279]
    ]
  },
  // Calle de Teresa Gil / Fuente Dorada
  {
    name: "Plaza de la Fuente Dorada",
    zone: "Casco Histórico",
    width: 13,
    lanes: 2,
    type: "secondary",
    coords: [
      [41.6522, -4.7269],
      [41.6528, -4.7265],
      [41.6534, -4.7260]
    ]
  },
  // Calle de la Acera / Estación del Norte
  {
    name: "Calle de la Estación",
    zone: "Estación del Norte",
    width: 16,
    lanes: 3,
    type: "primary",
    coords: [
      [41.6443, -4.7259],
      [41.6435, -4.7248],
      [41.6426, -4.7238]
    ]
  },
  // Paseo de Filipinos (sur del Campo Grande, entre Colón y Paseo Zorrilla)
  {
    name: "Paseo de Filipinos",
    zone: "Campo Grande / Sur",
    width: 16,
    lanes: 3,
    type: "primary",
    coords: [
      [41.6442, -4.7266],
      [41.6442, -4.7288],
      [41.6442, -4.7311]
    ]
  },
  // Plaza de España
  {
    name: "Plaza de España",
    zone: "Centro",
    width: 15,
    lanes: 2,
    type: "square",
    coords: [
      [41.6495, -4.7252],
      [41.6504, -4.7251],
      [41.6504, -4.7243],
      [41.6495, -4.7244],
      [41.6495, -4.7252]
    ]
  },
  // Calle de López Gómez
  {
    name: "Calle de López Gómez",
    zone: "Centro",
    width: 13,
    lanes: 2,
    type: "secondary",
    coords: [
      [41.6504, -4.7247],
      [41.6518, -4.7245],
      [41.6531, -4.7243]
    ]
  }
];

// Polígonos verdes reales (Campo Grande, Plaza Poniente, jardines)
export const PARK_AREAS = [
  {
    name: "Campo Grande",
    coords: [
      [41.6484, -4.7288],
      [41.6481, -4.7312],
      [41.6476, -4.7327],
      [41.6460, -4.7321],
      [41.6444, -4.7309],
      [41.6444, -4.7268],
      [41.6462, -4.7273],
      [41.6474, -4.7279]
    ]
  },
  {
    name: "Jardines de Poniente",
    coords: [
      [41.6530, -4.7313],
      [41.6515, -4.7318],
      [41.6515, -4.7307],
      [41.6528, -4.7303]
    ]
  }
];

// Edificios emblemáticos reales de Valladolid con su posición y proporciones reales
export const LANDMARK_BUILDINGS = [
  {
    name: "Ayuntamiento de Valladolid",
    lat: 41.6528,
    lon: -4.7285,
    width: 44,
    depth: 22,
    height: 24,
    rotation: 0,
    style: "ayuntamiento"
  },
  {
    name: "Academia de Caballería",
    lat: 41.6476,
    lon: -4.7298,
    width: 48,
    depth: 32,
    height: 21,
    rotation: -0.45,
    style: "palacio"
  },
  {
    name: "Casa Mantilla",
    lat: 41.6481,
    lon: -4.7274,
    width: 34,
    depth: 26,
    height: 23,
    rotation: -0.42,
    style: "historic"
  },
  {
    name: "Estación Valladolid-Campo Grande",
    lat: 41.6435,
    lon: -4.7252,
    width: 58,
    depth: 22,
    height: 17,
    rotation: -0.68,
    style: "station"
  },
  {
    name: "Teatro Zorrilla",
    lat: 41.6521,
    lon: -4.7274,
    width: 24,
    depth: 28,
    height: 19,
    rotation: 0,
    style: "historic"
  },
  {
    name: "Pérgola del Campo Grande",
    lat: 41.6464,
    lon: -4.7294,
    width: 18,
    depth: 18,
    height: 7,
    rotation: 0.2,
    style: "pavilion"
  }
];

// Consulta en vivo a Overpass API (OpenStreetMap) para enriquecer Valladolid con edificios y calles reales
export async function fetchValladolidOSM(onProgress) {
  const query = `
    [out:json][timeout:12];
    (
      way["building"](41.6425,-4.7335,41.6538,-4.7235);
      way["highway"~"primary|secondary|tertiary|residential|pedestrian|unclassified"](41.6425,-4.7335,41.6538,-4.7235);
    );
    out body;
    >;
    out skel qt;
  `;

  try {
    if (onProgress) onProgress(30, "Conectando con OpenStreetMap (Valladolid)...");
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 7500);

    const response = await fetch("https://overpass-api.de/api/interpreter", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded;charset=UTF-8" },
      body: "data=" + encodeURIComponent(query),
      signal: controller.signal
    });
    clearTimeout(timeoutId);

    if (!response.ok) throw new Error("Overpass HTTP " + response.status);

    if (onProgress) onProgress(55, "Procesando edificios y calles de Valladolid...");
    const data = await response.json();

    const nodes = new Map();
    for (const el of data.elements) {
      if (el.type === "node") {
        nodes.set(el.id, { lat: el.lat, lon: el.lon });
      }
    }

    const osmBuildings = [];
    const osmRoads = [];

    for (const el of data.elements) {
      if (el.type !== "way" || !el.nodes || el.nodes.length < 2) continue;
      const pts = [];
      for (const nid of el.nodes) {
        const n = nodes.get(nid);
        if (n) pts.push([n.lat, n.lon]);
      }
      if (pts.length < 2) continue;

      if (el.tags && el.tags.building && pts.length >= 4) {
        const levels = parseInt(el.tags["building:levels"] || "0", 10);
        const heightTag = parseFloat(el.tags.height || "0");
        const height = heightTag > 0 ? heightTag : levels > 0 ? levels * 3.4 : 11 + (el.id % 5) * 3;
        osmBuildings.push({
          id: el.id,
          name: el.tags.name || "",
          coords: pts,
          height: Math.min(Math.max(height, 6), 38)
        });
      } else if (el.tags && el.tags.highway && el.tags.name) {
        const hw = el.tags.highway;
        const width = hw === "primary" ? 16 : hw === "secondary" ? 13 : hw === "pedestrian" ? 10 : 10;
        osmRoads.push({
          name: el.tags.name,
          zone: "Valladolid",
          width,
          lanes: hw === "primary" ? 3 : 2,
          type: hw,
          coords: pts
        });
      }
    }

    return {
      source: "osm+embedded",
      buildings: osmBuildings,
      extraRoads: osmRoads
    };
  } catch (err) {
    console.warn("Usando cartografía local integrada de Valladolid:", err.message);
    return {
      source: "embedded",
      buildings: [],
      extraRoads: []
    };
  }
}
