import fs from 'node:fs/promises';
import path from 'node:path';

// Natural Earth country boundaries are public domain. Store the small, projected
// subset locally so the interactive map never depends on a third-party request.
const source = 'https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson/ne_110m_admin_0_countries.geojson';
const response = await fetch(source);
if (!response.ok) throw new Error(`Map download failed: ${response.status}`);
const collection = await response.json();
const bounds = { west: 8, east: 34, south: 46, north: 62 };
const width = 640, height = 600, padding = 18;
const radians = value => value * Math.PI / 180;
const mercator = latitude => Math.log(Math.tan(Math.PI / 4 + radians(latitude) / 2));
const left = radians(bounds.west), right = radians(bounds.east);
const top = mercator(bounds.north), bottom = mercator(bounds.south);
const scale = Math.min((width - padding * 2) / (right - left), (height - padding * 2) / (top - bottom));
const xOffset = (width - (right - left) * scale) / 2;
const yOffset = (height - (top - bottom) * scale) / 2;
const project = ([longitude, latitude]) => [xOffset + (radians(longitude) - left) * scale, yOffset + (top - mercator(latitude)) * scale];
const markets = new Set(['PL', 'CZ', 'SK', 'LT', 'LV', 'EE']);
const centres = { PL: [19.1, 52], CZ: [15.3, 49.8], SK: [19.5, 48.8], LT: [23.8, 55.3], LV: [24.9, 57], EE: [25.6, 58.8] };

function clipPolygon(points) {
  // Sutherland–Hodgman clipping keeps even the Russia context small and local.
  const edges = [
    { axis: 0, boundary: bounds.west, inside: p => p[0] >= bounds.west },
    { axis: 0, boundary: bounds.east, inside: p => p[0] <= bounds.east },
    { axis: 1, boundary: bounds.south, inside: p => p[1] >= bounds.south },
    { axis: 1, boundary: bounds.north, inside: p => p[1] <= bounds.north },
  ];
  let output = points;
  for (const { axis, boundary, inside } of edges) {
    const input = output;
    output = [];
    if (!input.length) break;
    let previous = input.at(-1);
    for (const point of input) {
      if (inside(point) !== inside(previous)) {
        const ratio = (boundary - previous[axis]) / (point[axis] - previous[axis]);
        output.push(previous.map((coordinate, index) => index === axis ? boundary : coordinate + ratio * (point[index] - coordinate)));
      }
      if (inside(point)) output.push(point);
      previous = point;
    }
  }
  return output;
}

const shapes = [];
for (const feature of collection.features) {
  const { geometry, properties } = feature;
  if (!['Polygon', 'MultiPolygon'].includes(geometry.type)) continue;
  const polygons = geometry.type === 'Polygon' ? [geometry.coordinates] : geometry.coordinates;
  const rings = polygons.flatMap(polygon => polygon.map(clipPolygon)).filter(ring => ring.length >= 3);
  if (!rings.length) continue;
  const code = properties.ISO_A2_EH || properties.ISO_A2;
  const d = rings.map(ring => ring.map((point, index) => `${index ? 'L' : 'M'}${project(point).map(value => value.toFixed(1)).join(',')}`).join('') + 'Z').join('');
  shapes.push({ code, name: properties.NAME_EN || properties.NAME, active: markets.has(code), d, ...(centres[code] ? { centre: project(centres[code]).map(value => Math.round(value)) } : {}) });
}
for (const code of markets) if (!shapes.some(shape => shape.code === code)) throw new Error(`Missing market shape: ${code}`);
const output = { width, height, source, attribution: 'Natural Earth · public domain', shapes };
await fs.mkdir(path.resolve('src/data'), { recursive: true });
await fs.writeFile(path.resolve('src/data/market-map.json'), JSON.stringify(output));
console.log(`Prepared ${shapes.length} country outlines, including all six Grace Pro markets.`);
