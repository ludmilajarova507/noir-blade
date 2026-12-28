"use client";

import { useEffect, useRef } from "react";
import { Crosshair, Minus, Plus } from "lucide-react";
import type { Map as LeafletMap } from "leaflet";
import { SHOP_INFO } from "@/lib/mock-data";

const OYBEK_COORDS: [number, number] = [41.29832, 69.27378];
const MING_URIK_COORDS: [number, number] = [41.2971, 69.2753];
const DEFAULT_ZOOM = 15;

export function TashkentMap() {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<LeafletMap | null>(null);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    let cancelled = false;
    let instance: LeafletMap | null = null;

    import("leaflet").then((L) => {
      if (cancelled || !containerRef.current) return;

      const shopCoords: [number, number] = [SHOP_INFO.lat, SHOP_INFO.lng];

      instance = L.map(containerRef.current, {
        center: shopCoords,
        zoom: DEFAULT_ZOOM,
        zoomControl: false,
        scrollWheelZoom: false,
        attributionControl: true,
      });

      L.tileLayer(
        "https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png",
        {
          attribution: "&copy; OpenStreetMap &copy; CARTO",
          subdomains: "abcd",
          maxZoom: 20,
        },
      ).addTo(instance);

      // Subtle dashed brass walking line from Ming Urik / Oybek metro node
      L.polyline([OYBEK_COORDS, shopCoords], {
        color: "#C9A46B",
        weight: 1.5,
        opacity: 0.55,
        dashArray: "4 6",
      }).addTo(instance);

      // Landmark metro pins
      const createMetroIcon = (label: string) =>
        L.divIcon({
          className: "",
          html: `<div class="nb-metro-pin"><span class="nb-metro-dot"></span><span>${label}</span></div>`,
          iconSize: [0, 0],
          iconAnchor: [42, 10],
        });

      L.marker(OYBEK_COORDS, {
        icon: createMetroIcon("Метро Ойбек"),
        interactive: false,
      }).addTo(instance);

      L.marker(MING_URIK_COORDS, {
        icon: createMetroIcon("Минг Урик"),
        interactive: false,
      }).addTo(instance);

      // Main pulsing brass pin for NOIR & BLADE
      const shopIcon = L.divIcon({
        className: "",
        html: `<div class="nb-map-pin-wrap"><span class="nb-map-pin-ring"></span><span class="nb-map-pin-core"></span></div>`,
        iconSize: [44, 44],
        iconAnchor: [22, 22],
        popupAnchor: [0, -18],
      });

      const marker = L.marker(shopCoords, { icon: shopIcon }).addTo(instance);
      marker.bindPopup(
        `<div style="min-width:190px;line-height:1.45;">
          <p style="font-family:'JetBrains Mono',monospace;font-size:9px;letter-spacing:0.2em;text-transform:uppercase;color:#C9A46B;margin:0 0 4px;">NOIR &amp; BLADE</p>
          <p style="font-size:13px;color:#EDE6D6;margin:0 0 4px;">${SHOP_INFO.address}</p>
          <p style="font-family:'JetBrains Mono',monospace;font-size:10px;color:#8E867B;margin:0;">${SHOP_INFO.hours}</p>
        </div>`,
      );

      mapRef.current = instance;
      // Ensure tiles align cleanly inside responsive flex containers
      window.setTimeout(() => {
        instance?.invalidateSize();
      }, 150);
    });

    return () => {
      cancelled = true;
      mapRef.current = null;
      if (instance) {
        instance.remove();
      }
    };
  }, []);

  const handleZoomIn = () => mapRef.current?.zoomIn();
  const handleZoomOut = () => mapRef.current?.zoomOut();
  const handleRecenter = () => {
    mapRef.current?.flyTo([SHOP_INFO.lat, SHOP_INFO.lng], DEFAULT_ZOOM, {
      duration: 0.7,
    });
  };

  return (
    <div className="relative h-full w-full">
      <div
        ref={containerRef}
        aria-label={`Интерактивная карта: ${SHOP_INFO.address}`}
        className="nb-leaflet-map absolute inset-0 z-0 h-full w-full"
      />

      {/* Soft chiaroscuro vignette framing the real tiles */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-[5] bg-[radial-gradient(ellipse_at_50%_50%,transparent_48%,rgba(5,5,5,0.68)_100%)]"
      />

      {/* Custom smoked-glass zoom & recenter controls */}
      <div className="absolute right-4 top-16 z-20 flex flex-col border border-white/15 bg-black/75 backdrop-blur-xl sm:right-6">
        <button
          type="button"
          onClick={handleZoomIn}
          aria-label="Приблизить карту"
          className="inline-flex h-9 w-9 items-center justify-center border-b border-white/12 text-[#EDE6D6] transition-colors hover:bg-[#C9A46B] hover:text-[#050505]"
        >
          <Plus className="h-3.5 w-3.5" />
        </button>
        <button
          type="button"
          onClick={handleZoomOut}
          aria-label="Отдалить карту"
          className="inline-flex h-9 w-9 items-center justify-center border-b border-white/12 text-[#EDE6D6] transition-colors hover:bg-[#C9A46B] hover:text-[#050505]"
        >
          <Minus className="h-3.5 w-3.5" />
        </button>
        <button
          type="button"
          onClick={handleRecenter}
          aria-label="Показать барбершоп в центре"
          title="Вернуть к ателье"
          className="inline-flex h-9 w-9 items-center justify-center text-[#C9A46B] transition-colors hover:bg-[#C9A46B] hover:text-[#050505]"
        >
          <Crosshair className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  );
}
