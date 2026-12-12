// Clădirea în care suntem: Halo Events Center, halele D1 și D2 de la Romexpo.
// Conturul: © OpenStreetMap contributors (ODbL), way/202691012.
import zonesData from "@/data/zones.geojson";

export type XY = { x: number; y: number }; // metri, spre est și spre sud

const ORIGIN = { lat: 44.4769299, lng: 26.0620266 };
const M_PER_LAT = 111_200;
const M_PER_LNG = 111_320 * Math.cos((ORIGIN.lat * Math.PI) / 180);

export function toMeters({ lat, lng }: { lat: number; lng: number }): XY {
  return { x: (lng - ORIGIN.lng) * M_PER_LNG, y: (ORIGIN.lat - lat) * M_PER_LAT };
}

/** Coordonate GeoJSON, adică [lng, lat]. */
const ring = (positions: number[][]) => positions.map(([lng, lat]) => toMeters({ lat, lng }));

export const building = ring([
  [26.0620266, 44.4768194],
  [26.0624697, 44.4769299],
  [26.0626628, 44.4765165],
  [26.0628721, 44.4765682],
  [26.0630384, 44.4762466],
  [26.0625768, 44.4761273],
  [26.0623839, 44.4765165],
  [26.0621908, 44.4764725],
]);

// Etichetele stau lipite de peretele fiecărui loc și urmează înclinarea clădirii.
const labels: Record<string, XY & { angle: number }> = {
  main: { x: 18.5, y: 12, angle: -19.5 },
  food: { x: 39, y: 64, angle: 70.5 },
  chill: { x: 68.5, y: 59.5, angle: 70.5 },
};

export const zones = zonesData.features.map(({ properties, geometry }) => {
  const id = String(properties?.id);
  return {
    id,
    name: String(properties?.name),
    corners: ring(geometry.coordinates[0]),
    label: labels[id],
  };
});

/** Ce se vede pe hartă: clădirea și câțiva metri în jurul ei. */
export const view = { x: -10, y: -6, width: 100, height: 102 };

export function isInView({ x, y }: XY): boolean {
  return x >= view.x && x <= view.x + view.width && y >= view.y && y <= view.y + view.height;
}
