/** Brand colors used across the repo (footer, logo SVG, nav, contact). */
export const BRAND_ORANGE = "#f04d23";
export const BRAND_NAVY = "#2e3192";

const ROAD_SURFACE = "#ffffff";
const ROAD_CASING = "#d6d6d2";
const ROAD_MINOR = "#f2f2ef";
const BUILDING_FILL = "#ebe9e4";
const BUILDING_OUTLINE = "#c9c5be";

const setPaint = (map, layerId, property, value) => {
  if (!map.getLayer(layerId)) return;
  try {
    map.setPaintProperty(layerId, property, value);
  } catch (e) {
    // Layer may not support this paint property.
  }
};

const setLayout = (map, layerId, property, value) => {
  if (!map.getLayer(layerId)) return;
  try {
    map.setLayoutProperty(layerId, property, value);
  } catch (e) {
    // Layer may not support this layout property.
  }
};

const hideLayers = (map, layerIds) => {
  layerIds.forEach((layerId) => {
    setLayout(map, layerId, "visibility", "none");
  });
};

const muteRoads = (map) => {
  const roadSurfaces = [
    "highway-motorway",
    "highway-motorway-link",
    "highway-trunk",
    "highway-primary",
    "highway-secondary-tertiary",
    "tunnel-motorway",
    "tunnel-motorway-link",
    "bridge-motorway",
    "bridge-motorway-link",
  ];
  const roadCasings = [
    "highway-motorway-casing",
    "highway-motorway-link-casing",
    "highway-trunk-casing",
    "highway-primary-casing",
    "highway-secondary-tertiary-casing",
    "highway-minor-casing",
    "tunnel-motorway-casing",
    "tunnel-motorway-link-casing",
    "bridge-motorway-casing",
    "bridge-motorway-link-casing",
  ];

  roadSurfaces.forEach((layerId) => {
    setPaint(map, layerId, "line-color", ROAD_SURFACE);
  });
  roadCasings.forEach((layerId) => {
    setPaint(map, layerId, "line-color", ROAD_CASING);
  });
  ["highway-minor", "highway-link"].forEach((layerId) => {
    setPaint(map, layerId, "line-color", ROAD_MINOR);
  });
};

const refineBuildings = (map) => {
  ["building", "building-top"].forEach((layerId) => {
    setPaint(map, layerId, "fill-color", BUILDING_FILL);
  });
  setPaint(map, "building", "fill-outline-color", BUILDING_OUTLINE);
  setPaint(map, "building-top", "fill-outline-color", BUILDING_OUTLINE);
};

/**
 * Real-estate map look: Bright base (parks, water) without POI clutter
 * or driving-map yellow roads; clearer building footprints.
 */
export const applyCubicalMapTheme = (map) => {
  if (!map || !map.isStyleLoaded()) return;

  hideLayers(map, ["poi_r20", "poi_r7", "poi_r1"]);

  muteRoads(map);
  refineBuildings(map);
};

export const whenStyleReady = (map, callback) => {
  if (map.isStyleLoaded()) {
    callback(map);
    return;
  }
  map.once("load", () => callback(map));
};