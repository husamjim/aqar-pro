"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useLanguage } from "@/context/LanguageContext";
import { useAuth } from "@/context/AuthContext";
import InteractiveMap from "@/components/InteractiveMap";
import CompareSection from "@/components/CompareSection";
import { 
  Search, 
  MapPin, 
  Compass, 
  Scale, 
  SlidersHorizontal, 
  Sparkles, 
  ChevronRight, 
  Plus, 
  Send,
  CheckCircle,
  Building,
  BrainCircuit,
  Calculator,
  MessageSquare
} from "lucide-react";

interface Property {
  id: string;
  title: string;
  titleEn: string;
  description: string;
  descriptionEn: string;
  price: number;
  area: number;
  rooms: number;
  bathrooms: number;
  type: string;
  status: string;
  isFurnished: boolean;
  photos: string;
  city: string;
  region: string;
  isFeatured: boolean;
  isUrgent: boolean;
  isTopSearch: boolean;
  lat: number;
  lng: number;
  owner: {
    name: string;
    phone: string | null;
    rating: number;
  };
}

interface PropertyRequest {
  id: string;
  city: string;
  budget: number;
  specs: string;
  user: {
    name: string;
    email: string;
  };
  offers: any[];
}

export default function PropertiesPage() {
  const { language, t } = useLanguage();
  const { user } = useAuth();
  const router = useRouter();
  
  // Tabs: "browse" | "request" | "ai"
  const [activeTab, setActiveTab] = useState("browse");

  // Property Browse States
  const [properties, setProperties] = useState<Property[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [city, setCity] = useState("");
  const [type, setType] = useState("");
  const [status, setStatus] = useState("");
  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [rooms, setRooms] = useState("");

  // Compare List (up to 4)
  const [compareList, setCompareList] = useState<Property[]>([]);

  // Property Request States
  const [requests, setRequests] = useState<PropertyRequest[]>([]);
  const [reqCity, setReqCity] = useState("");
  const [reqBudget, setReqBudget] = useState("");
  const [reqSpecs, setReqSpecs] = useState("");
  const [reqPosting, setReqPosting] = useState(false);
  const [activeRequestForOffer, setActiveRequestForOffer] = useState<PropertyRequest | null>(null);
  const [offerPrice, setOfferPrice] = useState("");
  const [offerMessage, setOfferMessage] = useState("");
  const [offerSubmitting, setOfferSubmitting] = useState(false);

  // AI Valuator States
  const [aiType, setAiType] = useState("APARTMENT");
  const [aiArea, setAiArea] = useState("");
  const [aiRooms, setAiRooms] = useState("");
  const [aiCity, setAiCity] = useState("الخرطوم");
  const [aiRegion, setAiRegion] = useState("");
  const [aiStatus, setAiStatus] = useState("SALE");
  const [aiLoading, setAiLoading] = useState(false);
  const [aiValuationResult, setAiValuationResult] = useState<{
    suggestedPrice: number;
    analysisAr: string;
    analysisEn: string;
  } | null>(null);

  // Read URL query parameters on mount to parse tab, search, city, and status
  useEffect(() => {
    if (typeof window !== "undefined") {
      const params = new URLSearchParams(window.location.search);
      const tabParam = params.get("tab");
      if (tabParam && ["browse", "request", "ai"].includes(tabParam)) {
        setActiveTab(tabParam);
      }
      
      const searchParam = params.get("search");
      if (searchParam) setSearch(searchParam);
      
      const cityParam = params.get("city");
      if (cityParam) setCity(cityParam);
      
      const statusParam = params.get("status");
      if (statusParam) setStatus(statusParam);
    }
  }, []);

  // Fetch properties helper
  const fetchProperties = async () => {
    setLoading(true);
    try {
      const q = new URLSearchParams();
      if (search) q.append("search", search);
      if (city) q.append("city", city);
      if (type) q.append("type", type);
      if (status) q.append("status", status);
      if (minPrice) q.append("minPrice", minPrice);
      if (maxPrice) q.append("maxPrice", maxPrice);
      if (rooms) q.append("rooms", rooms);

      const res = await fetch(`/api/properties?${q.toString()}`);
      if (res.ok) {
        const data = await res.json();
        setProperties(data.properties);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  // Fetch requests helper
  const fetchRequests = async () => {
    try {
      const res = await fetch("/api/requests");
      if (res.ok) {
        const data = await res.json();
        setRequests(data.requests);
      }
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    if (activeTab === "browse") {
      fetchProperties();
    } else if (activeTab === "request") {
      fetchRequests();
    }
  }, [activeTab, city, type, status, rooms]);

  // Handle Search Trigger
  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    fetchProperties();
  };

  // Compare controls
  const handleToggleCompare = (prop: Property) => {
    if (compareList.some((p) => p.id === prop.id)) {
      setCompareList(compareList.filter((p) => p.id !== prop.id));
    } else {
      if (compareList.length >= 4) {
        alert(language === "ar" ? "يمكنك مقارنة 4 عقارات كحد أقصى" : "You can compare up to 4 properties max");
        return;
      }
      setCompareList([...compareList, prop]);
    }
  };

  // Post Property Request
  const handlePostRequest = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      alert(language === "ar" ? "يرجى تسجيل الدخول أولاً" : "Please login first");
      return;
    }
    setReqPosting(true);
    try {
      const res = await fetch("/api/requests", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          city: reqCity,
          budget: parseFloat(reqBudget),
          specs: reqSpecs,
          userId: user.id,
        }),
      });

      if (res.ok) {
        setReqCity("");
        setReqBudget("");
        setReqSpecs("");
        fetchRequests();
        alert(t("success"));
      } else {
        alert(t("errorAlert"));
      }
    } catch (err) {
      console.error(err);
    } finally {
      setReqPosting(false);
    }
  };

  // Submit Offer on Request
  const handleSubmitOffer = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !activeRequestForOffer) return;
    
    // Find a property of this owner to offer
    // For demo purposes, we will link it to the first property in our list
    const ownerProperty = properties.find(p => p.owner.name.includes(user.name.split(" ")[0]));
    if (!ownerProperty) {
      alert(language === "ar" ? "يجب أن تملك عقاراً مضافاً لتقديمه كعرض" : "You must own a listed property to offer it");
      return;
    }

    setOfferSubmitting(true);
    try {
      const res = await fetch("/api/requests/offer", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          propertyId: ownerProperty.id,
          requestId: activeRequestForOffer.id,
          price: parseFloat(offerPrice),
          message: offerMessage,
        }),
      });

      if (res.ok) {
        setOfferPrice("");
        setOfferMessage("");
        setActiveRequestForOffer(null);
        fetchRequests();
        alert(t("success"));
      } else {
        alert(t("errorAlert"));
      }
    } catch (err) {
      console.error(err);
    } finally {
      setOfferSubmitting(false);
    }
  };

  // Run AI Valuation
  const handleAIValuation = async (e: React.FormEvent) => {
    e.preventDefault();
    setAiLoading(true);
    setAiValuationResult(null);
    try {
      const res = await fetch("/api/ai/valuation", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type: aiType,
          area: parseFloat(aiArea),
          rooms: parseInt(aiRooms) || 0,
          city: aiCity,
          region: aiRegion,
          status: aiStatus,
        }),
      });
      if (res.ok) {
        const data = await res.json();
        setAiValuationResult(data);
      } else {
        alert(t("errorAlert"));
      }
    } catch (err) {
      console.error(err);
    } finally {
      setAiLoading(false);
    }
  };

  return (
    <div className="space-y-8 pb-12">
      {/* Page Header Tabs */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center border-b border-gray-200 dark:border-gray-800 pb-4 gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-900 dark:text-white">
            {language === "ar" ? "استكشف وتقييم العقارات" : "Explore & Valuate Properties"}
          </h1>
          <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
            البحث الذكي المتقدم، منصة الطلبات المخصصة، والمقيم العقاري المطور الذكاء الاصطناعي.
          </p>
        </div>

        <div className="flex bg-gray-100 dark:bg-gray-900 p-1 rounded-xl w-full sm:w-auto">
          <button
            onClick={() => setActiveTab("browse")}
            className={`flex-1 sm:flex-none px-4 py-2 rounded-lg text-xs font-bold transition-all ${
              activeTab === "browse" 
                ? "bg-white dark:bg-gray-800 text-blue-600 dark:text-blue-400 shadow-sm"
                : "text-gray-500 hover:text-gray-900 dark:text-gray-400 dark:hover:text-white"
            }`}
          >
            {language === "ar" ? "تصفح العقارات" : "Browse"}
          </button>
          <button
            onClick={() => setActiveTab("request")}
            className={`flex-1 sm:flex-none px-4 py-2 rounded-lg text-xs font-bold transition-all ${
              activeTab === "request"
                ? "bg-white dark:bg-gray-800 text-blue-600 dark:text-blue-400 shadow-sm"
                : "text-gray-500 hover:text-gray-900 dark:text-gray-400 dark:hover:text-white"
            }`}
          >
            {language === "ar" ? "طلب عقار مخصص" : "Request Property"}
          </button>
          <button
            onClick={() => setActiveTab("ai")}
            className={`flex-1 sm:flex-none px-4 py-2 rounded-lg text-xs font-bold transition-all ${
              activeTab === "ai"
                ? "bg-white dark:bg-gray-800 text-blue-600 dark:text-blue-400 shadow-sm"
                : "text-gray-500 hover:text-gray-900 dark:text-gray-400 dark:hover:text-white"
            }`}
          >
            {t("aiValuation")}
          </button>
        </div>
      </div>

      {/* TAB 1: BROWSE PROPERTIES */}
      {activeTab === "browse" && (
        <div className="space-y-8">
          {/* Advanced Search Form */}
          <form onSubmit={handleSearchSubmit} className="bg-white dark:bg-gray-900/60 border border-gray-200 dark:border-gray-800 p-5 rounded-2xl shadow-sm space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {/* Search text */}
              <div>
                <label className="block text-xs font-semibold text-gray-500 dark:text-gray-400 mb-1">{t("keyword")}</label>
                <div className="relative">
                  <Search className="absolute top-2.5 right-3 h-4 w-4 text-gray-400" />
                  <input
                    type="text"
                    placeholder={t("searchPlaceholder")}
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    className="w-full px-3 py-2 pr-9 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-750 rounded-lg text-xs focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>

              {/* City */}
              <div>
                <label className="block text-xs font-semibold text-gray-500 dark:text-gray-400 mb-1">{t("city")}</label>
                <select
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className="w-full px-3 py-2 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-750 rounded-lg text-xs focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="">{language === "ar" ? "كل مدن السودان 🇸🇩" : "All Sudan Cities 🇸🇩"}</option>
                  <option value="الخرطوم">الخرطوم</option>
                  <option value="أم درمان">أم درمان</option>
                  <option value="الخرطوم بحري">الخرطوم بحري</option>
                  <option value="مدني (ود مدني)">مدني (ود مدني)</option>
                  <option value="كسلا">كسلا</option>
                  <option value="عطبرة">عطبرة</option>
                  <option value="شندي">شندي</option>
                  <option value="بورتسودان">بورتسودان</option>
                  <option value="دنقلا">دنقلا</option>
                  <option value="وادي حلفا">وادي حلفا</option>
                  <option value="الأبيض">الأبيض</option>
                  <option value="القضارف">القضارف</option>
                  <option value="ربك">ربك</option>
                  <option value="سنار">سنار</option>
                </select>
              </div>

              {/* Type */}
              <div>
                <label className="block text-xs font-semibold text-gray-500 dark:text-gray-400 mb-1">{t("propertyType")}</label>
                <select
                  value={type}
                  onChange={(e) => setType(e.target.value)}
                  className="w-full px-3 py-2 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-750 rounded-lg text-xs focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="">{t("allTypes")}</option>
                  <option value="VILLA">{t("villa")}</option>
                  <option value="APARTMENT">{t("apartment")}</option>
                  <option value="LAND">{t("land")}</option>
                  <option value="OFFICE">{t("office")}</option>
                  <option value="BUILDING">{t("building")}</option>
                </select>
              </div>

              {/* Status */}
              <div>
                <label className="block text-xs font-semibold text-gray-500 dark:text-gray-400 mb-1">{t("status")}</label>
                <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value)}
                  className="w-full px-3 py-2 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-750 rounded-lg text-xs focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="">{language === "ar" ? "الغرض (الكل)" : "Purpose (Any)"}</option>
                  <option value="SALE">{t("sale")}</option>
                  <option value="RENT">{t("rent")}</option>
                </select>
              </div>
            </div>

            {/* Collapsible advanced filters */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2 border-t border-gray-100 dark:border-gray-800/60">
              <div>
                <label className="block text-xs font-semibold text-gray-500 dark:text-gray-400 mb-1">{t("minPrice")}</label>
                <input
                  type="number"
                  placeholder="0 SDG"
                  value={minPrice}
                  onChange={(e) => setMinPrice(e.target.value)}
                  className="w-full px-3 py-2 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-750 rounded-lg text-xs focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-500 dark:text-gray-400 mb-1">{t("maxPrice")}</label>
                <input
                  type="number"
                  placeholder="9,999,999+ SDG"
                  value={maxPrice}
                  onChange={(e) => setMaxPrice(e.target.value)}
                  className="w-full px-3 py-2 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-750 rounded-lg text-xs focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div className="flex items-end gap-2">
                <div className="flex-1">
                  <label className="block text-xs font-semibold text-gray-500 dark:text-gray-400 mb-1">{t("rooms")}</label>
                  <select
                    value={rooms}
                    onChange={(e) => setRooms(e.target.value)}
                    className="w-full px-3 py-2 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-750 rounded-lg text-xs focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="">{t("any")}</option>
                    <option value="1">1</option>
                    <option value="2">2</option>
                    <option value="3">3</option>
                    <option value="4">4</option>
                    <option value="5">5+</option>
                  </select>
                </div>
                <button
                  type="submit"
                  className="px-6 py-2 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-lg text-xs flex items-center gap-1.5 transition-colors h-[34px]"
                >
                  <SlidersHorizontal className="h-3.5 w-3.5" />
                  <span>{t("search")}</span>
                </button>
              </div>
            </div>
          </form>

          {/* Double Column Layout: Left Listings, Right Map */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Left Column: Properties Cards */}
            <div className="lg:col-span-7 space-y-6">
              <div className="flex justify-between items-center">
                <h3 className="text-sm font-bold text-gray-400 uppercase tracking-wider">
                  {properties.length} {t("resultsCount")}
                </h3>
              </div>

              {loading ? (
                <div className="text-center py-20 text-sm text-gray-500">{t("loading")}</div>
              ) : properties.length === 0 ? (
                <div className="text-center py-20 bg-white dark:bg-gray-900/40 border border-gray-200 dark:border-gray-800 rounded-2xl text-gray-500">
                  {language === "ar" ? "لا توجد عقارات مطابقة للفلاتر المعطاة." : "No properties match the chosen filters."}
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  {properties.map((prop) => {
                    const photos = JSON.parse(prop.photos || "[]");
                    const isComparing = compareList.some((p) => p.id === prop.id);

                    return (
                      <div key={prop.id} className="group rounded-xl overflow-hidden border border-gray-250 dark:border-gray-800 bg-white dark:bg-gray-900 shadow-sm hover:shadow transition-all duration-300 flex flex-col">
                        <div className="relative h-44 w-full overflow-hidden bg-gray-150">
                          <img
                            src={photos[0]}
                            alt={prop.title}
                            className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-500"
                          />
                          <div className="absolute top-2.5 right-2.5 flex flex-col gap-1 items-end">
                            <span className="bg-blue-600 text-white font-bold text-[9px] px-2 py-0.5 rounded-full uppercase shadow">
                              {t(prop.status.toLowerCase())}
                            </span>
                            {prop.isFeatured && (
                              <span className="bg-amber-500 text-white font-bold text-[9px] px-2 py-0.5 rounded-full shadow flex items-center gap-0.5">
                                <Sparkles className="h-2.5 w-2.5" />
                                {t("featured")}
                              </span>
                            )}
                          </div>

                          {/* Compare Checkbox */}
                          <div className="absolute bottom-2.5 left-2.5">
                            <button
                              type="button"
                              onClick={() => handleToggleCompare(prop)}
                              className={`p-1.5 rounded-lg border backdrop-blur text-xs font-semibold shadow-md flex items-center gap-1 transition-all ${
                                isComparing 
                                  ? "bg-blue-600 border-blue-500 text-white" 
                                  : "bg-white/80 dark:bg-black/60 border-white/20 text-gray-700 dark:text-white hover:bg-white dark:hover:bg-black"
                              }`}
                            >
                              <Scale className="h-3 w-3" />
                              <span>{isComparing ? t("removeFromCompare") : t("addToCompare")}</span>
                            </button>
                          </div>
                        </div>

                        <div className="p-4 flex-1 flex flex-col justify-between space-y-3">
                          <div>
                            <div className="flex items-center text-[10px] text-gray-500 dark:text-gray-400 gap-1.5">
                              <MapPin className="h-3 w-3 text-blue-500" />
                              <span>{prop.city}، {prop.region}</span>
                            </div>
                            <h4 className="text-sm font-bold text-gray-900 dark:text-white line-clamp-1 mt-1">
                              {language === "ar" ? prop.title : prop.titleEn}
                            </h4>
                          </div>

                          <div className="flex justify-between items-center text-[11px] text-gray-400 border-t border-gray-100 dark:border-gray-800/60 pt-2.5">
                            <span>{prop.area} {language === "ar" ? "م²" : "sqm"}</span>
                            <span>{prop.rooms} {language === "ar" ? "غرف" : "Rooms"}</span>
                            <span>{prop.bathrooms} {language === "ar" ? "حمامات" : "Baths"}</span>
                          </div>

                          <div className="flex justify-between items-center pt-1.5">
                            <span className="text-sm font-extrabold text-blue-600 dark:text-blue-400">
                              {prop.price.toLocaleString()} SDG
                            </span>
                            <Link
                              href={`/properties/${prop.id}`}
                              className="px-2.5 py-1 bg-gray-50 hover:bg-blue-50 dark:bg-gray-800 dark:hover:bg-blue-950/30 text-gray-850 dark:text-gray-200 border border-gray-200 dark:border-gray-750 rounded-lg text-xs font-bold transition-all"
                            >
                              {language === "ar" ? "التفاصيل" : "Details"}
                            </Link>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Right Column: Interactive Map Widget */}
            <div className="lg:col-span-5 lg:sticky lg:top-24">
              <div className="space-y-4">
                <div className="flex items-center gap-1.5">
                  <Compass className="h-5 w-5 text-blue-500" />
                  <h3 className="text-base font-bold text-gray-900 dark:text-white">{t("searchMap")}</h3>
                </div>
                <InteractiveMap 
                  properties={properties.map((p) => ({
                    id: p.id,
                    title: p.title,
                    titleEn: p.titleEn,
                    price: p.price,
                    lat: p.lat,
                    lng: p.lng,
                    type: t(p.type.toLowerCase()),
                  }))}
                  onSelectProperty={(id) => router.push(`/properties/${id}`)}
                />
              </div>
            </div>
          </div>

          {/* Comparison Matrix Area */}
          <CompareSection 
            selectedProperties={compareList}
            onRemove={(id) => setCompareList(compareList.filter((p) => p.id !== id))}
            onClear={() => setCompareList([])}
          />
        </div>
      )}

      {/* TAB 2: POST CUSTOM PROPERTY REQUEST */}
      {activeTab === "request" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Post Form */}
          <div className="lg:col-span-5 bg-white dark:bg-gray-900/60 border border-gray-200 dark:border-gray-800 p-6 rounded-2xl shadow-sm space-y-4">
            <h3 className="text-lg font-bold text-gray-900 dark:text-white border-b border-gray-100 dark:border-gray-800 pb-2 flex items-center gap-2">
              <Plus className="h-5 w-5 text-blue-500" />
              <span>{t("reqPropertyTitle")}</span>
            </h3>

            <form onSubmit={handlePostRequest} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-gray-500 dark:text-gray-400 mb-1">{t("city")}</label>
                <select
                  required
                  value={reqCity}
                  onChange={(e) => setReqCity(e.target.value)}
                  className="w-full px-3 py-2 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-750 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="">{language === "ar" ? "اختر مدينتك 🇸🇩" : "Select Your City 🇸🇩"}</option>
                  <option value="الخرطوم">الخرطوم</option>
                  <option value="أم درمان">أم درمان</option>
                  <option value="الخرطوم بحري">الخرطوم بحري</option>
                  <option value="مدني (ود مدني)">مدني (ود مدني)</option>
                  <option value="كسلا">كسلا</option>
                  <option value="عطبرة">عطبرة</option>
                  <option value="شندي">شندي</option>
                  <option value="بورتسودان">بورتسودان</option>
                  <option value="دنقلا">دنقلا</option>
                  <option value="وادي حلفا">وادي حلفا</option>
                  <option value="الأبيض">الأبيض</option>
                  <option value="القضارف">القضارف</option>
                  <option value="ربك">ربك</option>
                  <option value="سنار">سنار</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-500 dark:text-gray-400 mb-1">{t("reqBudget")} (SDG)</label>
                <input
                  type="number"
                  required
                  placeholder="500,000"
                  value={reqBudget}
                  onChange={(e) => setReqBudget(e.target.value)}
                  className="w-full px-3 py-2 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-750 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-500 dark:text-gray-400 mb-1">{t("reqSpecs")}</label>
                <textarea
                  required
                  rows={4}
                  placeholder={language === "ar" ? "اكتب المواصفات كالمساحة، الغرف، والحي المفضل..." : "Describe area, rooms, preferred districts..."}
                  value={reqSpecs}
                  onChange={(e) => setReqSpecs(e.target.value)}
                  className="w-full px-3 py-2 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-750 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <button
                type="submit"
                disabled={reqPosting}
                className="w-full py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-sm font-bold shadow transition-all duration-200 flex items-center justify-center gap-1.5"
              >
                <Send className="h-4 w-4" />
                <span>{reqPosting ? t("loading") : t("postReqBtn")}</span>
              </button>
            </form>
          </div>

          {/* List of active requests */}
          <div className="lg:col-span-7 space-y-6">
            <h3 className="text-base font-bold text-gray-400 uppercase tracking-wider">
              {language === "ar" ? "طلبات المشترين النشطة" : "Active Buyer Requests"}
            </h3>

            {requests.length === 0 ? (
              <div className="text-center py-20 bg-white dark:bg-gray-900/40 border border-gray-200 dark:border-gray-800 rounded-2xl text-gray-500">
                {language === "ar" ? "لا توجد طلبات معروضة حالياً." : "No requests posted yet."}
              </div>
            ) : (
              <div className="space-y-4">
                {requests.map((req) => (
                  <div key={req.id} className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 p-5 rounded-2xl shadow-sm space-y-3">
                    <div className="flex justify-between items-start">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="bg-blue-100 text-blue-800 dark:bg-blue-900/40 dark:text-blue-300 text-xs font-semibold px-2.5 py-0.5 rounded">
                            {req.city}
                          </span>
                          <span className="text-sm font-extrabold text-green-600 dark:text-green-400">
                            {req.budget.toLocaleString()} SDG
                          </span>
                        </div>
                        <div className="text-xs text-gray-400 mt-1">
                          {language === "ar" ? "بواسطة: " : "By: "}{req.user.name}
                        </div>
                      </div>

                      {user && user.role === "OWNER" && (
                        <button
                          onClick={() => {
                            setActiveRequestForOffer(req);
                            setOfferPrice(req.budget.toString());
                          }}
                          className="px-3 py-1.5 bg-blue-50 hover:bg-blue-600 dark:bg-blue-950/30 dark:hover:bg-blue-600 text-blue-600 hover:text-white dark:text-blue-400 dark:hover:text-white rounded-lg text-xs font-bold transition-all border border-blue-100 dark:border-blue-900/30"
                        >
                          {t("submitOffer")}
                        </button>
                      )}
                    </div>

                    <p className="text-sm text-gray-750 dark:text-gray-300 leading-relaxed bg-gray-50 dark:bg-gray-950 p-3 rounded-lg border border-gray-100 dark:border-gray-900">
                      {req.specs}
                    </p>

                    {/* Offers received */}
                    <div className="space-y-2">
                      <div className="text-xs font-bold text-gray-450">{t("offersReceived")} ({req.offers?.length || 0}):</div>
                      {req.offers && req.offers.map((off: any) => (
                        <div key={off.id} className="bg-emerald-50/50 dark:bg-emerald-950/10 border border-emerald-100 dark:border-emerald-950/40 p-3 rounded-xl text-xs space-y-1">
                          <div className="flex justify-between items-center">
                            <span className="font-extrabold text-emerald-600 dark:text-emerald-400">{off.price.toLocaleString()} SDG</span>
                            <span className="text-[10px] bg-emerald-100 dark:bg-emerald-900/30 text-emerald-800 dark:text-emerald-300 px-1.5 py-0.2 rounded font-mono uppercase">{off.status}</span>
                          </div>
                          <p className="text-gray-650 dark:text-gray-350">{off.message}</p>
                          {off.property && (
                            <div className="pt-1 text-[10px] text-blue-500 font-semibold">
                              <Link href={`/properties/${off.property.id}`} className="hover:underline">
                                🏠 {language === "ar" ? off.property.title : off.property.titleEn}
                              </Link>
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 3: AI SMART VALUATION */}
      {activeTab === "ai" && (
        <div className="max-w-4xl mx-auto grid grid-cols-1 md:grid-cols-12 gap-8 items-stretch">
          {/* Valuation Form */}
          <div className="md:col-span-5 bg-white dark:bg-gray-900/60 border border-gray-200 dark:border-gray-800 p-6 rounded-2xl shadow-sm flex flex-col justify-between">
            <div className="space-y-4">
              <h3 className="text-lg font-bold text-gray-900 dark:text-white border-b border-gray-100 dark:border-gray-800 pb-2 flex items-center gap-2">
                <BrainCircuit className="h-5 w-5 text-blue-500 animate-pulse" />
                <span>{t("aiValuation")}</span>
              </h3>

              <form onSubmit={handleAIValuation} className="space-y-3.5">
                <div>
                  <label className="block text-xs font-semibold text-gray-500 dark:text-gray-400 mb-1">{t("propertyType")}</label>
                  <select
                    value={aiType}
                    onChange={(e) => setAiType(e.target.value)}
                    className="w-full px-3 py-2 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-750 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="APARTMENT">{t("apartment")}</option>
                    <option value="VILLA">{t("villa")}</option>
                    <option value="LAND">{t("land")}</option>
                    <option value="OFFICE">{t("office")}</option>
                    <option value="BUILDING">{t("building")}</option>
                  </select>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-gray-500 dark:text-gray-400 mb-1">{t("area")} (م²)</label>
                    <input
                      type="number"
                      required
                      placeholder="150"
                      value={aiArea}
                      onChange={(e) => setAiArea(e.target.value)}
                      className="w-full px-3 py-2 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-750 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-gray-500 dark:text-gray-400 mb-1">{t("rooms")}</label>
                    <input
                      type="number"
                      placeholder="3"
                      value={aiRooms}
                      onChange={(e) => setAiRooms(e.target.value)}
                      className="w-full px-3 py-2 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-750 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-gray-500 dark:text-gray-400 mb-1">{t("city")}</label>
                    <select
                      value={aiCity}
                      onChange={(e) => setAiCity(e.target.value)}
                      className="w-full px-3 py-2 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-750 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                      <option value="الخرطوم">الخرطوم</option>
                      <option value="أم درمان">أم درمان</option>
                      <option value="الخرطوم بحري">الخرطوم بحري</option>
                      <option value="مدني (ود مدني)">مدني (ود مدني)</option>
                      <option value="كسلا">كسلا</option>
                      <option value="عطبرة">عطبرة</option>
                      <option value="شندي">شندي</option>
                      <option value="بورتسودان">بورتسودان</option>
                      <option value="دنقلا">دنقلا</option>
                      <option value="وادي حلفا">وادي حلفا</option>
                      <option value="الأبيض">الأبيض</option>
                      <option value="القضارف">القضارف</option>
                      <option value="ربك">ربك</option>
                      <option value="سنار">سنار</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-gray-500 dark:text-gray-400 mb-1">{t("region")}</label>
                    <input
                      type="text"
                      placeholder="الخرطوم وسط"
                      value={aiRegion}
                      onChange={(e) => setAiRegion(e.target.value)}
                      className="w-full px-3 py-2 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-750 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-gray-500 dark:text-gray-400 mb-1">{t("status")}</label>
                  <select
                    value={aiStatus}
                    onChange={(e) => setAiStatus(e.target.value)}
                    className="w-full px-3 py-2 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-750 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="SALE">{t("sale")}</option>
                    <option value="RENT">{t("rent")}</option>
                  </select>
                </div>

                <button
                  type="submit"
                  disabled={aiLoading}
                  className="w-full mt-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-sm font-bold shadow transition-all duration-200 flex items-center justify-center gap-1.5"
                >
                  <BrainCircuit className="h-4 w-4" />
                  <span>{aiLoading ? t("aiGenerating") : t("aiSuggestPrice")}</span>
                </button>
              </form>
            </div>
          </div>

          {/* Valuation Output */}
          <div className="md:col-span-7 rounded-2xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900/60 p-6 flex flex-col justify-center items-center text-center">
            {aiLoading ? (
              <div className="space-y-4">
                <BrainCircuit className="h-12 w-12 text-blue-500 animate-spin mx-auto" />
                <p className="text-sm text-gray-500 dark:text-gray-400 font-semibold">{t("aiGenerating")}</p>
              </div>
            ) : aiValuationResult ? (
              <div className="w-full space-y-6">
                <div className="p-3 bg-blue-100/50 dark:bg-blue-950/30 text-blue-600 dark:text-blue-400 rounded-full w-fit mx-auto">
                  <BrainCircuit className="h-8 w-8" />
                </div>
                <div className="space-y-2">
                  <div className="text-xs font-bold text-gray-400 uppercase tracking-wider">{t("aiPriceResult")}</div>
                  <div className="text-3xl sm:text-4xl font-extrabold text-blue-600 dark:text-blue-400">
                    {aiValuationResult.suggestedPrice.toLocaleString()} SDG
                  </div>
                </div>

                <div className="border-t border-gray-100 dark:border-gray-800/80 pt-4 text-right">
                  <h4 className="text-xs font-bold text-gray-500 dark:text-gray-400 mb-2">
                    {language === "ar" ? "تحليل الذكاء الاصطناعي للسوق:" : "AI Market Analysis:"}
                  </h4>
                  <p className="text-sm text-gray-755 dark:text-gray-300 leading-relaxed bg-gray-50 dark:bg-gray-950 p-4 rounded-xl border border-gray-100 dark:border-gray-900">
                    {language === "ar" ? aiValuationResult.analysisAr : aiValuationResult.analysisEn}
                  </p>
                </div>
              </div>
            ) : (
              <div className="space-y-3 text-gray-400 dark:text-gray-600 p-8">
                <Calculator className="h-16 w-16 mx-auto stroke-1" />
                <p className="text-sm font-semibold">
                  {language === "ar" 
                    ? "أدخل مواصفات العقار واضغط على زر التقييم للحصول على السعر المقترح وتحليل السوق بالذكاء الاصطناعي."
                    : "Enter property specs and click evaluate to receive price suggestions and AI analysis."}
                </p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Submit Offer Modal */}
      {activeRequestForOffer && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-800 p-6 max-w-md w-full space-y-4 shadow-2xl">
            <div className="flex justify-between items-center border-b border-gray-100 dark:border-gray-800 pb-2">
              <h4 className="font-bold text-gray-900 dark:text-white">
                {t("submitOffer")}
              </h4>
              <button 
                onClick={() => setActiveRequestForOffer(null)}
                className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-200"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSubmitOffer} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-gray-500 dark:text-gray-400 mb-1">السعر المعروض (SDG)</label>
                <input
                  type="number"
                  required
                  value={offerPrice}
                  onChange={(e) => setOfferPrice(e.target.value)}
                  className="w-full px-3 py-2 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-750 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-500 dark:text-gray-400 mb-1">تفاصيل الرسالة والعرض</label>
                <textarea
                  required
                  rows={3}
                  value={offerMessage}
                  onChange={(e) => setOfferMessage(e.target.value)}
                  className="w-full px-3 py-2 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-750 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setActiveRequestForOffer(null)}
                  className="px-4 py-2 border border-gray-200 dark:border-gray-750 rounded-lg text-xs font-bold hover:bg-gray-50 dark:hover:bg-gray-800"
                >
                  {t("cancel")}
                </button>
                <button
                  type="submit"
                  disabled={offerSubmitting}
                  className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-bold shadow"
                >
                  {offerSubmitting ? t("loading") : t("save")}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
