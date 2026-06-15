"use client";

import React from "react";
import { useLanguage } from "@/context/LanguageContext";
import { X, ArrowRightLeft, Scale } from "lucide-react";

interface Property {
  id: string;
  title: string;
  titleEn: string;
  price: number;
  area: number;
  rooms: number;
  bathrooms: number;
  type: string;
  status: string;
  isFurnished: boolean;
  city: string;
  region: string;
}

interface CompareSectionProps {
  selectedProperties: Property[];
  onRemove: (id: string) => void;
  onClear: () => void;
}

export default function CompareSection({ selectedProperties, onRemove, onClear }: CompareSectionProps) {
  const { language, t } = useLanguage();

  if (selectedProperties.length === 0) return null;

  return (
    <div className="rounded-2xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900/60 p-6 shadow-md transition-colors duration-300">
      <div className="flex justify-between items-center border-b border-gray-150 dark:border-gray-800 pb-4 mb-6">
        <h3 className="text-lg font-bold flex items-center gap-2 text-gray-900 dark:text-white">
          <Scale className="h-5 w-5 text-blue-500" />
          <span>{t("compareBtn")} ({selectedProperties.length}/4)</span>
        </h3>
        <button
          onClick={onClear}
          className="text-xs text-red-600 hover:text-red-700 dark:text-red-400 font-semibold"
        >
          {language === "ar" ? "مسح الكل" : "Clear All"}
        </button>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[600px] border-collapse text-sm">
          <thead>
            <tr className="border-b border-gray-200 dark:border-gray-800">
              <th className="p-3 text-right rtl:text-right ltr:text-left text-gray-400 font-semibold w-1/5">
                {language === "ar" ? "المقارنة" : "Comparison"}
              </th>
              {selectedProperties.map((prop) => (
                <th key={prop.id} className="p-3 text-center w-1/5 relative">
                  <button
                    onClick={() => onRemove(prop.id)}
                    className="absolute top-2 right-2 p-1 bg-red-100 hover:bg-red-200 dark:bg-red-950/40 dark:hover:bg-red-950/80 text-red-600 dark:text-red-400 rounded-full transition-colors"
                    title={t("removeFromCompare")}
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                  <div className="pt-4 font-bold text-gray-900 dark:text-white line-clamp-1">
                    {language === "ar" ? prop.title : prop.titleEn}
                  </div>
                </th>
              ))}
              {/* Fill remaining slots */}
              {Array.from({ length: 4 - selectedProperties.length }).map((_, idx) => (
                <th key={`empty-${idx}`} className="p-3 text-center w-1/5 text-gray-300 dark:text-gray-700 italic border-dashed border border-gray-200 dark:border-gray-800 rounded-lg">
                  {language === "ar" ? "فارغ" : "Empty Slot"}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {/* Price */}
            <tr className="border-b border-gray-100 dark:border-gray-800/40">
              <td className="p-3 font-semibold text-gray-500 dark:text-gray-400">
                {t("price")}
              </td>
              {selectedProperties.map((prop) => (
                <td key={prop.id} className="p-3 text-center font-extrabold text-blue-600 dark:text-blue-400">
                  {prop.price.toLocaleString()} SDG {prop.status === "RENT" ? `(${language === "ar" ? "سنوياً" : "yearly"})` : ""}
                </td>
              ))}
              {Array.from({ length: 4 - selectedProperties.length }).map((_, idx) => (
                <td key={`empty-price-${idx}`} className="p-3"></td>
              ))}
            </tr>

            {/* Area */}
            <tr className="border-b border-gray-100 dark:border-gray-800/40">
              <td className="p-3 font-semibold text-gray-500 dark:text-gray-400">
                {t("area")}
              </td>
              {selectedProperties.map((prop) => (
                <td key={prop.id} className="p-3 text-center text-gray-900 dark:text-white font-medium">
                  {prop.area} {language === "ar" ? "متر مربع" : "sqm"}
                </td>
              ))}
              {Array.from({ length: 4 - selectedProperties.length }).map((_, idx) => (
                <td key={`empty-area-${idx}`} className="p-3"></td>
              ))}
            </tr>

            {/* Rooms */}
            <tr className="border-b border-gray-100 dark:border-gray-800/40">
              <td className="p-3 font-semibold text-gray-500 dark:text-gray-400">
                {t("rooms")}
              </td>
              {selectedProperties.map((prop) => (
                <td key={prop.id} className="p-3 text-center text-gray-900 dark:text-white">
                  {prop.rooms}
                </td>
              ))}
              {Array.from({ length: 4 - selectedProperties.length }).map((_, idx) => (
                <td key={`empty-rooms-${idx}`} className="p-3"></td>
              ))}
            </tr>

            {/* Bathrooms */}
            <tr className="border-b border-gray-100 dark:border-gray-800/40">
              <td className="p-3 font-semibold text-gray-500 dark:text-gray-400">
                {t("bathrooms")}
              </td>
              {selectedProperties.map((prop) => (
                <td key={prop.id} className="p-3 text-center text-gray-900 dark:text-white">
                  {prop.bathrooms}
                </td>
              ))}
              {Array.from({ length: 4 - selectedProperties.length }).map((_, idx) => (
                <td key={`empty-baths-${idx}`} className="p-3"></td>
              ))}
            </tr>

            {/* Type */}
            <tr className="border-b border-gray-100 dark:border-gray-800/40">
              <td className="p-3 font-semibold text-gray-500 dark:text-gray-400">
                {t("propertyType")}
              </td>
              {selectedProperties.map((prop) => (
                <td key={prop.id} className="p-3 text-center text-gray-900 dark:text-white">
                  {t(prop.type.toLowerCase())}
                </td>
              ))}
              {Array.from({ length: 4 - selectedProperties.length }).map((_, idx) => (
                <td key={`empty-type-${idx}`} className="p-3"></td>
              ))}
            </tr>

            {/* Location */}
            <tr className="border-b border-gray-100 dark:border-gray-800/40">
              <td className="p-3 font-semibold text-gray-500 dark:text-gray-400">
                {language === "ar" ? "الموقع" : "Location"}
              </td>
              {selectedProperties.map((prop) => (
                <td key={prop.id} className="p-3 text-center text-gray-900 dark:text-white text-xs">
                  {prop.city}، {prop.region}
                </td>
              ))}
              {Array.from({ length: 4 - selectedProperties.length }).map((_, idx) => (
                <td key={`empty-loc-${idx}`} className="p-3"></td>
              ))}
            </tr>

            {/* Furnished */}
            <tr>
              <td className="p-3 font-semibold text-gray-500 dark:text-gray-400">
                {language === "ar" ? "التأثيث" : "Furnishing"}
              </td>
              {selectedProperties.map((prop) => (
                <td key={prop.id} className="p-3 text-center text-gray-900 dark:text-white text-xs">
                  {prop.isFurnished ? t("furnished") : t("unfurnished")}
                </td>
              ))}
              {Array.from({ length: 4 - selectedProperties.length }).map((_, idx) => (
                <td key={`empty-furn-${idx}`} className="p-3"></td>
              ))}
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  );
}
