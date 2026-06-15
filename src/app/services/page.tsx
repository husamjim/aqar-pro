"use client";

import React, { useState, useEffect } from "react";
import { useLanguage } from "@/context/LanguageContext";
import { Wrench, Star, Phone, Mail, Award, CheckCircle, ShieldCheck } from "lucide-react";

interface ServiceProfile {
  id: string;
  category: string;
  title: string;
  titleEn: string;
  description: string;
  descriptionEn: string;
  rating: number;
  reviews: string; // JSON
  user: {
    name: string;
    email: string;
    phone: string | null;
    isVerified: boolean;
    badgeType: string;
  };
}

export default function ServicesPage() {
  const { language, t } = useLanguage();
  const [services, setServices] = useState<ServiceProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeCategory, setActiveCategory] = useState("all");
  const [expandedReviews, setExpandedReviews] = useState<Record<string, boolean>>({});

  const fetchServices = async (category: string) => {
    setLoading(true);
    try {
      const url = category === "all" ? "/api/services" : `/api/services?category=${category.toUpperCase()}`;
      const res = await fetch(url);
      if (res.ok) {
        const data = await res.json();
        setServices(data.services);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchServices(activeCategory);
  }, [activeCategory]);

  const categories = [
    { id: "all", label: language === "ar" ? "الكل" : "All" },
    { id: "lawyer", label: t("lawyers") },
    { id: "engineer", label: t("engineers") },
    { id: "moving", label: t("movers") },
  ];

  return (
    <div className="space-y-10 pb-16">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center border-b border-gray-200 dark:border-gray-800 pb-4 gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-900 dark:text-white flex items-center gap-2">
            <Wrench className="h-7 w-7 text-blue-500 animate-pulse" />
            <span>{t("servicesMarket")}</span>
          </h1>
          <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
            دليل الخدمات العقارية والمساندة لإنهاء صفقاتك وعقودك ونقل أثاثك وفحص المباني بيسر وأمان.
          </p>
        </div>

        {/* Category Selectors */}
        <div className="flex bg-gray-100 dark:bg-gray-900 p-1 rounded-xl w-full sm:w-auto overflow-x-auto">
          {categories.map((cat) => (
            <button
              key={cat.id}
              onClick={() => setActiveCategory(cat.id)}
              className={`px-4 py-2 rounded-lg text-xs font-bold transition-all whitespace-nowrap ${
                activeCategory === cat.id
                  ? "bg-white dark:bg-gray-800 text-blue-600 dark:text-blue-400 shadow-sm"
                  : "text-gray-500 hover:text-gray-900 dark:text-gray-400 dark:hover:text-white"
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="text-center py-20 text-sm text-gray-500">{t("loading")}</div>
      ) : services.length === 0 ? (
        <div className="text-center py-20 bg-white dark:bg-gray-900/40 border border-gray-200 dark:border-gray-800 rounded-2xl text-gray-500">
          {language === "ar" ? "لا يوجد مقدمو خدمات في هذا القسم حالياً." : "No service providers found in this section."}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-start">
          {services.map((service) => {
            const reviewsList = JSON.parse(service.reviews || "[]");
            const isReviewsExpanded = expandedReviews[service.id] || false;

            return (
              <div key={service.id} className="bg-white dark:bg-gray-900/60 border border-gray-200 dark:border-gray-800 rounded-2xl p-6 shadow-sm hover:shadow transition-all duration-300 space-y-5 flex flex-col justify-between h-full">
                <div className="space-y-4">
                  {/* Provider Header */}
                  <div className="flex justify-between items-start gap-2">
                    <div className="space-y-1">
                      <div className="flex items-center gap-1.5">
                        <span className="text-[10px] font-extrabold px-2 py-0.5 bg-blue-100 dark:bg-blue-900/40 text-blue-800 dark:text-blue-300 rounded uppercase">
                          {t(service.category.toLowerCase())}
                        </span>
                        {service.user.isVerified && (
                          <span className="bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300 text-[9px] px-1.5 py-0.2 rounded-full font-bold flex items-center gap-0.5">
                            <CheckCircle className="h-3 w-3" />
                            {t("verified")}
                          </span>
                        )}
                      </div>
                      <h3 className="text-base font-bold text-gray-900 dark:text-white">
                        {language === "ar" ? service.title : service.titleEn}
                      </h3>
                      <div className="flex items-center gap-1.5 text-xs text-amber-500 font-bold">
                        <Star className="h-4 w-4 fill-current" />
                        <span>{service.rating} / 5.0</span>
                        <span className="text-gray-400 font-normal">({reviewsList.length} {language === "ar" ? "تقييم" : "reviews"})</span>
                      </div>
                    </div>

                    <div className="p-3 bg-blue-50 dark:bg-blue-950/30 text-blue-600 dark:text-blue-400 rounded-2xl">
                      <Award className="h-6 w-6" />
                    </div>
                  </div>

                  {/* Description */}
                  <p className="text-sm text-gray-650 dark:text-gray-300 leading-relaxed border-t border-gray-100 dark:border-gray-800/80 pt-3">
                    {language === "ar" ? service.description : service.descriptionEn}
                  </p>

                  {/* Reviews Collapsible */}
                  {reviewsList.length > 0 && (
                    <div className="space-y-2 border-t border-gray-100 dark:border-gray-800/80 pt-3">
                      <button
                        onClick={() => 
                          setExpandedReviews((prev) => ({ ...prev, [service.id]: !isReviewsExpanded }))
                        }
                        className="text-xs font-bold text-blue-600 dark:text-blue-400 hover:underline flex items-center gap-1"
                      >
                        <span>{t("reviewsLabel")} ({reviewsList.length})</span>
                        <span>{isReviewsExpanded ? "▲" : "▼"}</span>
                      </button>

                      {isReviewsExpanded && (
                        <div className="space-y-2.5 max-h-44 overflow-y-auto pt-2 pl-1">
                          {reviewsList.map((rev: any, idx: number) => (
                            <div key={idx} className="bg-gray-50 dark:bg-gray-950 p-3 rounded-xl text-xs border border-gray-100 dark:border-gray-850">
                              <div className="flex justify-between items-center mb-1">
                                <span className="font-bold text-gray-800 dark:text-gray-200">{rev.reviewer}</span>
                                <span className="text-amber-500 font-bold">★ {rev.rating}</span>
                              </div>
                              <p className="text-gray-600 dark:text-gray-400 leading-relaxed">{rev.text}</p>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  )}
                </div>

                {/* Contact Footer */}
                <div className="flex gap-3 border-t border-gray-100 dark:border-gray-800/80 pt-4">
                  <a
                    href={`tel:${service.user.phone || ""}`}
                    className="flex-1 flex justify-center items-center gap-1.5 px-3 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold shadow transition-all duration-200"
                  >
                    <Phone className="h-3.5 w-3.5" />
                    <span>{language === "ar" ? "اتصال هاتفي" : "Call"}</span>
                  </a>
                  <a
                    href={`mailto:${service.user.email}`}
                    className="flex-1 flex justify-center items-center gap-1.5 px-3 py-2 bg-gray-100 hover:bg-gray-200 dark:bg-gray-800 dark:hover:bg-gray-750 text-gray-800 dark:text-gray-200 rounded-xl text-xs font-bold transition-all border border-gray-200 dark:border-gray-700"
                  >
                    <Mail className="h-3.5 w-3.5 text-blue-500" />
                    <span>{language === "ar" ? "مراسلة بريدية" : "Email"}</span>
                  </a>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
