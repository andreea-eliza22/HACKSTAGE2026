// Lasă `import zones from "@/data/zones.geojson"`. Regula care îl citește e în next.config.ts.
declare module "*.geojson" {
  const collection: import("geojson").FeatureCollection<import("geojson").Polygon>;
  export default collection;
}
