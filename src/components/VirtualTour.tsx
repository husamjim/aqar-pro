"use client";

import React, { useRef, useState, useEffect } from "react";
import { useLanguage } from "@/context/LanguageContext";
import { Move, Compass, Eye, RotateCw } from "lucide-react";

export default function VirtualTour() {
  const { language } = useLanguage();
  const containerRef = useRef<HTMLDivElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [startX, setStartX] = useState(0);
  const [backgroundPos, setBackgroundPos] = useState(0);
  const [autoRotate, setAutoRotate] = useState(true);

  // Auto rotate the 360 panorama
  useEffect(() => {
    if (!autoRotate || isDragging) return;
    const interval = setInterval(() => {
      setBackgroundPos((prev) => (prev + 0.1) % 100);
    }, 30);
    return () => clearInterval(interval);
  }, [autoRotate, isDragging]);

  const handleMouseDown = (e: React.MouseEvent) => {
    setIsDragging(true);
    setStartX(e.clientX);
    setAutoRotate(false);
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDragging || !containerRef.current) return;
    const deltaX = e.clientX - startX;
    setStartX(e.clientX);
    // Adjust background position percentage
    setBackgroundPos((prev) => {
      let newPos = prev - deltaX * 0.1;
      if (newPos < 0) newPos += 100;
      return newPos % 100;
    });
  };

  const handleMouseUpOrLeave = () => {
    setIsDragging(false);
  };

  // Touch handlers for mobile devices
  const handleTouchStart = (e: React.TouchEvent) => {
    setIsDragging(true);
    setStartX(e.touches[0].clientX);
    setAutoRotate(false);
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (!isDragging) return;
    const deltaX = e.touches[0].clientX - startX;
    setStartX(e.touches[0].clientX);
    setBackgroundPos((prev) => {
      let newPos = prev - deltaX * 0.1;
      if (newPos < 0) newPos += 100;
      return newPos % 100;
    });
  };

  return (
    <div className="relative rounded-2xl overflow-hidden shadow-lg border border-gray-200 dark:border-gray-800 bg-gray-950">
      {/* 360 Viewer Canvas */}
      <div
        ref={containerRef}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUpOrLeave}
        onMouseLeave={handleMouseUpOrLeave}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleMouseUpOrLeave}
        style={{
          backgroundImage: "url('https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1500&q=80')",
          backgroundSize: "cover",
          backgroundPositionX: `${backgroundPos}%`,
          backgroundPositionY: "center",
          cursor: isDragging ? "grabbing" : "grab",
        }}
        className="h-80 w-full sm:h-96 relative flex items-center justify-center select-none transition-all duration-75"
      >
        {/* Dark overlay with instructions */}
        <div className="absolute inset-0 bg-black/10 pointer-events-none"></div>

        {/* Center UI Overlay */}
        <div className="absolute bg-black/60 backdrop-blur-md rounded-full px-4 py-2 text-xs font-semibold text-white pointer-events-none flex items-center gap-1.5 shadow-lg animate-bounce">
          <Move className="h-4 w-4" />
          <span>
            {language === "ar"
              ? "اسحب الماوس للتدوير 360°"
              : "Drag to look around 360°"}
          </span>
        </div>

        {/* Top Floating Badges */}
        <div className="absolute top-4 left-4 right-4 flex justify-between items-center pointer-events-none">
          <span className="bg-red-600 text-white font-bold text-xs uppercase px-2.5 py-1 rounded-full flex items-center gap-1 shadow-md">
            <Compass className="h-3.5 w-3.5 animate-spin" />
            LIVE 360°
          </span>
          <button
            onClick={(e) => {
              e.stopPropagation();
              setAutoRotate(!autoRotate);
            }}
            className="pointer-events-auto p-2 bg-white/20 dark:bg-black/40 hover:bg-white/40 backdrop-blur-md text-white rounded-lg transition-all"
            title="Auto Rotate / تدوير تلقائي"
          >
            <RotateCw className={`h-4 w-4 ${autoRotate ? "animate-spin" : ""}`} />
          </button>
        </div>
      </div>
    </div>
  );
}
