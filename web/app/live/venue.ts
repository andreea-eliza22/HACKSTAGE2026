// Harta desenată a locului (Halo Events Center) și legătura ei cu coordonatele GPS.
import zonesData from "@/data/zones.geojson";
import eventMap from "./event-map.webp";

export type XY = { x: number; y: number }; // pixeli pe hartă

export const map = { src: eventMap.src, width: eventMap.width, height: eventMap.height };

// Potrivite pe colțurile clădirii din OpenStreetMap (way/202691012). Desenul nu e perfect la scară,
// de aceea x și y au scări diferite; față de clădirea reală, abaterea e de cel mult 2 m.
const ORIGIN = { lat: 44.4769299, lng: 26.0620266, x: 1.5, y: 12.4 };
const PX_PER_M = { x: 14.54, y: 13.55 };
const M_PER_LAT = 111_200;
const M_PER_LNG = 111_320 * Math.cos((ORIGIN.lat * Math.PI) / 180);

export function toMap({ lat, lng }: { lat: number; lng: number }): XY {
  return {
    x: ORIGIN.x + (lng - ORIGIN.lng) * M_PER_LNG * PX_PER_M.x,
    y: ORIGIN.y + (ORIGIN.lat - lat) * M_PER_LAT * PX_PER_M.y,
  };
}

/** Metri în pixeli, pentru distanțe. */
export const toPixels = (meters: number) => (meters * (PX_PER_M.x + PX_PER_M.y)) / 2;

export const zones = zonesData.features.map(({ properties }) => ({
  id: String(properties?.id),
  name: String(properties?.name),
}));

export function isOnMap({ x, y }: XY): boolean {
  return x >= 0 && x <= map.width && y >= 0 && y <= map.height;
}
