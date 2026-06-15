"use client";

import React, { useState, useEffect, useRef } from "react";
import { useLanguage } from "@/context/LanguageContext";
import { MapPin, Compass } from "lucide-react";

interface PropertyMarker {
  id: string;
  title: string;
  titleEn: string;
  price: number;
  lat: number;
  lng: number;
  type: string;
}

interface InteractiveMapProps {
  properties: PropertyMarker[];
  onSelectProperty?: (id: string) => void;
  center?: { lat: number; lng: number };
}

export default function InteractiveMap({ properties, onSelectProperty, center }: InteractiveMapProps) {
  const { language } = useLanguage();
  const [mapLoaded, setMapLoaded] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<any>(null);

  // Khartoum center default: lat = 15.5882, lng = 32.5342
  const mapCenter = center || { lat: 15.5882, lng: 32.5342 };

  // Set up global click bridge for Leaflet popups
  useEffect(() => {
    (window as any).selectMapProperty = (id: string) => {
      if (onSelectProperty) {
        onSelectProperty(id);
      }
    };
    return () => {
      delete (window as any).selectMapProperty;
    };
  }, [onSelectProperty]);

  // Load Leaflet assets dynamically from CDN to avoid Next.js SSR errors
  useEffect(() => {
    if ((window as any).L) {
      setMapLoaded(true);
      return;
    }

    // Inject CSS
    const link = document.createElement("link");
    link.rel = "stylesheet";
    link.href = "https://unpkg.com/leaflet@1.9.4/dist/leaflet.css";
    link.crossOrigin = "";
    document.head.appendChild(link);

    // Inject Script
    const script = document.createElement("script");
    script.src = "https://unpkg.com/leaflet@1.9.4/dist/leaflet.js";
    script.crossOrigin = "";
    script.onload = () => {
      setMapLoaded(true);
    };
    document.head.appendChild(script);

    return () => {
      // Clean up script/style injections if unmounted
    };
  }, []);

  // Initialize and update map markers
  useEffect(() => {
    if (!mapLoaded || !containerRef.current) return;

    const L = (window as any).L;
    if (!L) return;

    // Destroy existing instance to reinitialize
    if (mapRef.current) {
      mapRef.current.remove();
    }

    // Determine center: if properties exist, average them or use center
    let activeCenter = [mapCenter.lat, mapCenter.lng];
    if (properties.length > 0) {
      const validProps = properties.filter(p => p.lat && p.lng);
      if (validProps.length > 0) {
        const sumLat = validProps.reduce((sum, p) => sum + p.lat, 0);
        const sumLng = validProps.reduce((sum, p) => sum + p.lng, 0);
        activeCenter = [sumLat / validProps.length, sumLng / validProps.length];
      }
    }

    // Create Map
    const map = L.map(containerRef.current, {
      center: activeCenter,
      zoom: properties.length > 0 ? 11 : 12,
      zoomControl: true,
    });
    mapRef.current = map;

    // Load tiles (OpenStreetMap)
    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      maxZoom: 19,
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
    }).addTo(map);

    // Add properties markers
    properties.forEach((prop) => {
      if (!prop.lat || !prop.lng) return;

      // Custom icon using HTML/CSS for a modern red/blue bubble look
      const customIcon = L.divIcon({
        className: "custom-leaflet-pin",
        html: `
          <div class="relative flex items-center justify-center">
            <div class="bg-blue-600 text-white font-extrabold text-[10px] py-1 px-2 rounded-lg shadow-lg border border-white whitespace-nowrap">
              ${(prop.price / 1000).toLocaleString()}${prop.price >= 1000000 ? (language === "ar" ? " م" : "M") : (language === "ar" ? " ك" : "k")}
            </div>
            <div class="absolute -bottom-1 left-1/2 transform -translate-x-1/2 w-2 h-2 bg-blue-600 rotate-45 border-r border-b border-white"></div>
          </div>
        `,
        iconSize: [50, 25],
        iconAnchor: [25, 25],
        popupAnchor: [0, -25]
      });

      const marker = L.marker([prop.lat, prop.lng], { icon: customIcon }).addTo(map);

      // Custom Popup HTML
      const popupHtml = `
        <div style="font-family: system-ui, -apple-system, sans-serif; direction: rtl; text-align: right; min-width: 180px; padding: 4px;">
          <div style="font-size: 10px; font-weight: bold; color: #2563eb; margin-bottom: 2px;">
            ${prop.type}
          </div>
          <h4 style="font-size: 13px; font-weight: bold; color: #1f2937; margin: 0 0 6px 0; line-clamp: 1;">
            ${language === "ar" ? prop.title : prop.titleEn}
          </h4>
          <div style="font-size: 12px; font-weight: 800; color: #2563eb; margin-bottom: 8px;">
            ${prop.price.toLocaleString()} SDG
          </div>
          <button 
            onclick="window.selectMapProperty('${prop.id}')"
            style="width: 100%; border: none; background: linear-gradient(135deg, #2563eb, #1d4ed8); color: white; font-weight: bold; padding: 6px 12px; border-radius: 6px; cursor: pointer; font-size: 11px; text-align: center; box-shadow: 0 2px 4px rgba(37,99,235,0.2);"
          >
            ${language === "ar" ? "عرض التفاصيل 🔍" : "View Details 🔍"}
          </button>
        </div>
      `;

      marker.bindPopup(popupHtml);
    });

    return () => {
      if (mapRef.current) {
        mapRef.current.remove();
        mapRef.current = null;
      }
    };
  }, [mapLoaded, properties, language, mapCenter.lat, mapCenter.lng]);

  return (
    <div className="relative rounded-2xl overflow-hidden border border-gray-200 dark:border-gray-800 h-[350px] sm:h-[450px] w-full bg-slate-100 dark:bg-slate-900 shadow-inner z-0">
      
      {/* Loading Fallback Layout */}
      {!mapLoaded && (
        <div className="absolute inset-0 flex flex-col items-center justify-center bg-slate-100 dark:bg-slate-900 text-gray-400 dark:text-gray-600">
          <Compass className="h-10 w-10 animate-spin text-blue-500 mb-3" />
          <p className="text-sm font-bold">
            {language === "ar" ? "جاري تحميل الخريطة التفاعلية..." : "Loading interactive map..."}
          </p>
        </div>
      )}

      {/* Map Target Container */}
      <div ref={containerRef} className="w-full h-full" />

      {/* Status Badge */}
      {mapLoaded && (
        <div className="absolute bottom-4 left-4 bg-white/95 dark:bg-gray-950/95 backdrop-blur-md px-3 py-1.5 rounded-lg border border-gray-200 dark:border-gray-800 text-[10px] text-gray-600 dark:text-gray-400 font-bold pointer-events-none flex items-center gap-1.5 z-[1000]">
          <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></span>
          <span>
            {language === "ar" ? "خرائط السودان التفاعلية الحية" : "Live Sudan Interactive Map"}
          </span>
        </div>
      )}

      {/* CSS Injection for custom pin styling */}
      <style jsx global>{`
        .custom-leaflet-pin {
          background: transparent !important;
          border: none !important;
        }
        .leaflet-popup-content-wrapper {
          border-radius: 12px !important;
          padding: 4px !important;
          border: 1px solid #e5e7eb;
        }
        .dark .leaflet-popup-content-wrapper {
          background-color: #111827 !important;
          color: white !important;
          border: 1px solid #374151;
        }
        .leaflet-popup-tip {
          border: 1px solid #e5e7eb;
        }
        .dark .leaflet-popup-tip {
          background-color: #111827 !important;
        }
      `}</style>
    </div>
  );
}
