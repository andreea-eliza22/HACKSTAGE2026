// Harta desenată a locului (Halo Events Center) și legătura ei cu coordonatele GPS.
import booleanPointInPolygon from "@turf/boolean-point-in-polygon";
import zonesData from "@/data/zones.geojson";
import eventMap from "./event-map.webp";

export type XY = { x: number; y: number }; // pixeli pe hartă

export const map = { src: eventMap.src, width: eventMap.width, height: eventMap.height };

// Potrivite pe colțurile clădirii din OpenStreetMap (way/202691012). Desenul nu e perfect la scară,
// de aceea x și y au scări diferite; față de clădirea reală, abaterea e de cel mult 2 m.
const ORIGIN = { lat: 44.4769299, lng: 26.0620266, x: 6, y: 11.8 };
const PX_PER_M = { x: 14.47, y: 13.46 };
const M_PER_LAT = 111_200;
const M_PER_LNG = 111_320 * Math.cos((ORIGIN.lat * Math.PI) / 180);

// În fața porții, GPS-ul arată cu vreo 9 m spre sud-est (turul din 12 decembrie). Acolo nu e altceva
// decât intrarea, așa că omul apare direct în mijlocul porții.
const GATE: XY = { x: 668, y: 476 };
const entrance = zonesData.features.find(({ properties }) => properties?.id === "entrance");

export function toMap({ lat, lng }: { lat: number; lng: number }): XY {
  if (entrance && booleanPointInPolygon([lng, lat], entrance)) return GATE;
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
