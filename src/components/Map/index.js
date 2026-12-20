import React, { useCallback, useEffect, useRef } from "react";
import { Map, Marker } from "react-leaflet";
import { icon } from "leaflet";

import "maplibre-gl/dist/maplibre-gl.css";

import styles from "./map.module.scss";
import iconUrl from "../../img/location.svg";
import { applyCubicalMapTheme, whenStyleReady } from "./applyCubicalMapTheme";

const OPENFREEMAP_STYLE = "https://tiles.openfreemap.org/styles/bright";
const OPENFREEMAP_ATTRIBUTION =
  '<a href="https://openfreemap.org" target="_blank" rel="noopener noreferrer">OpenFreeMap</a> <a href="https://www.openmaptiles.org/" target="_blank" rel="noopener noreferrer">© OpenMapTiles</a> Data from <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">OpenStreetMap</a>';

const MAX_BOUNDS = [
  [180, -Infinity],
  [-180, Infinity],
];

const CubicalMap = ({ coords, zoom }) => {
  const mapRef = useRef(null);
  const basemapLayerRef = useRef(null);

  const attachOpenFreeMap = useCallback(() => {
    if (typeof window === "undefined") return;

    const leafletMap = mapRef.current && mapRef.current.leafletElement;
    if (!leafletMap || basemapLayerRef.current) return;

    Promise.all([
      import("leaflet"),
      import("maplibre-gl"),
      import("@maplibre/maplibre-gl-leaflet"),
    ]).then(([leafletMod, maplibreMod]) => {
      if (basemapLayerRef.current || !mapRef.current) return;

      const maplibregl = maplibreMod.default;
      // eslint-disable-next-line import/no-webpack-loader-syntax, global-require
      maplibregl.workerUrl = require("file-loader!maplibre-gl/dist/maplibre-gl-csp-worker.js");

      const L = leafletMod.default;
      basemapLayerRef.current = L.maplibreGL({
        style: OPENFREEMAP_STYLE,
        attribution: OPENFREEMAP_ATTRIBUTION,
      }).addTo(leafletMap);

      const maplibreMap = basemapLayerRef.current.getMaplibreMap();
      whenStyleReady(maplibreMap, applyCubicalMapTheme);
    });
  }, []);

  useEffect(
    () => () => {
      const leafletMap = mapRef.current && mapRef.current.leafletElement;
      if (leafletMap && basemapLayerRef.current) {
        leafletMap.removeLayer(basemapLayerRef.current);
        basemapLayerRef.current = null;
      }
    },
    []
  );

  return (
    <div className={styles.map}>
      <Map
        ref={mapRef}
        center={coords}
        zoom={zoom}
        minZoom={1}
        maxBounds={MAX_BOUNDS}
        maxBoundsViscosity={1}
        whenReady={attachOpenFreeMap}
      >
        {typeof window !== "undefined" && (
          <Marker
            position={coords}
            icon={icon({ iconUrl, iconSize: [50, 50] })}
          />
        )}
      </Map>
    </div>
  );
};

export default CubicalMap;