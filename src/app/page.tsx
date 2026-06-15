"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useLanguage } from "@/context/LanguageContext";
import { useAuth } from "@/context/AuthContext";
import {
  Search,
  MapPin,
  Home as HomeIcon,
  TrendingUp,
  Sparkles,
  Wrench,
  ShieldCheck,
  Users,
  ArrowRight,
  Building,
  Star,
} from "lucide-react";

const SUDAN_CITIES = [
  { ar: "الخرطوم", en: "Khartoum" },
  { ar: "أم درمان", en: "Omdurman" },
  { ar: "الخرطوم بحري", en: "Khartoum North" },
  { ar: "مدني (ود مدني)", en: "Wad Medani" },
  { ar: "كسلا", en: "Kassala" },
  { ar: "عطبرة", en: "Atbara" },
  { ar: "شندي", en: "Shendi" },
  { ar: "بورتسودان", en: "Port Sudan" },
  { ar: "دنقلا", en: "Dongola" },
  { ar: "وادي حلفا", en: "Wadi Halfa" },
  { ar: "الأبيض", en: "El-Obeid" },
  { ar: "القضارف", en: "Gedaref" },
  { ar: "ربك", en: "Rabak" },
  { ar: "سنار", en: "Sennar" },
];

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
  photos: string;
  city: string;
  region: string;
  isFeatured: boolean;
}

export default function HomePage() {
  const { language, t } = useLanguage();
  const { user } = useAuth();
  const router = useRouter();

  const [searchQuery, setSearchQuery] = useState("");
  const [city, setCity] = useState("");
  const [status, setStatus] = useState("");

  const [properties, setProperties] = useState<Property[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchProps = async () => {
      try {
        const res = await fetch("/api/properties?isFeatured=true");
        if (res.ok) {
          const data = await res.json();
          setProperties(data.properties.slice(0, 3));
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchProps();
  }, []);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (searchQuery) params.append("search", searchQuery);
    if (city) params.append("city", city);
    if (status) params.append("status", status);
    router.push(`/properties?${params.toString()}`);
  };

  return (
    <div className="space-y-16 pb-12">

      {/* ===== 1. HERO ===== */}
      <section className="relative rounded-3xl overflow-hidden text-white shadow-2xl">
        {/* Background gradient */}
        <div className="absolute inset-0 bg-gradient-to-br from-slate-900 via-blue-950 to-indigo-950" />
        <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1582407947304-fd86f028f716?auto=format&fit=crop&w=1500&q=80')] bg-cover bg-center opacity-10" />
        {/* Floating glow orbs */}
        <div className="absolute top-10 right-10 w-72 h-72 bg-blue-500/20 rounded-full blur-3xl" />
        <div className="absolute bottom-10 left-10 w-72 h-72 bg-indigo-500/20 rounded-full blur-3xl" />

        <div className="relative px-6 py-16 sm:px-12 sm:py-24">
          <div className="max-w-3xl mx-auto text-center space-y-6">

            {/* Badge */}
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/10 border border-white/20 text-xs font-semibold text-blue-200 backdrop-blur-sm">
              <span>🇸🇩</span>
              <span>{language === "ar" ? "المنصة العقارية الأولى في السودان" : "Sudan's Premier Real Estate Platform"}</span>
              <Sparkles className="h-3.5 w-3.5 text-amber-400 animate-pulse" />
            </div>

            <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight leading-tight">
              {language === "ar"
                ? "ابحث عن عقار أحلامك في السودان"
                : "Find Your Dream Property in Sudan"}
            </h1>
            <p className="text-base sm:text-lg text-gray-300 max-w-2xl mx-auto leading-relaxed">
              {language === "ar"
                ? "بيع، شراء، إيجار — كل ذلك في منصة واحدة تخدم جميع مدن السودان مع نظام إدارة علاقات العملاء للمكاتب العقارية."
                : "Buy, sell, rent — all in one platform serving all Sudanese cities with a built-in CRM for real estate offices."}
            </p>

            {/* Search Bar */}
            <form onSubmit={handleSearch} className="bg-white/95 dark:bg-gray-900/95 p-2.5 rounded-2xl shadow-2xl backdrop-blur-md text-gray-800 dark:text-gray-100 flex flex-col md:flex-row gap-2 items-stretch mt-8 border border-white/10">
              <div className="flex-1 min-w-[150px] relative">
                <Search className="absolute top-3 right-3 h-4 w-4 text-gray-400" />
                <input
                  type="text"
                  placeholder={language === "ar" ? "ابحث عن شقة، فيلا، أرض..." : "Search apartment, villa, land..."}
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-3 pr-9 py-2.5 bg-transparent focus:outline-none text-sm placeholder-gray-400"
                />
              </div>

              <div className="border-t md:border-t-0 md:border-l border-gray-200 dark:border-gray-700" />

              <select
                value={city}
                onChange={(e) => setCity(e.target.value)}
                className="px-3 py-2.5 bg-transparent text-sm focus:outline-none cursor-pointer min-w-[140px]"
              >
                <option value="">{language === "ar" ? "كل المدن 🇸🇩" : "All Cities 🇸🇩"}</option>
                {SUDAN_CITIES.map((c) => (
                  <option key={c.ar} value={c.ar}>
                    {language === "ar" ? c.ar : c.en}
                  </option>
                ))}
              </select>

              <div className="border-t md:border-t-0 md:border-l border-gray-200 dark:border-gray-700" />

              <select
                value={status}
                onChange={(e) => setStatus(e.target.value)}
                className="px-3 py-2.5 bg-transparent text-sm focus:outline-none cursor-pointer"
              >
                <option value="">{language === "ar" ? "الغرض (الكل)" : "Purpose (Any)"}</option>
                <option value="SALE">{t("sale")}</option>
                <option value="RENT">{t("rent")}</option>
              </select>

              <button
                type="submit"
                className="px-6 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-sm font-bold flex items-center justify-center gap-1.5 shadow-lg transition-all"
              >
                <Search className="h-4 w-4" />
                <span>{t("search")}</span>
              </button>
            </form>

            {/* Quick city links */}
            <div className="flex flex-wrap justify-center gap-2 pt-2">
              {["الخرطوم", "بورتسودان", "مدني (ود مدني)", "كسلا", "عطبرة"].map((c) => (
                <button
                  key={c}
                  onClick={() => { setCity(c); router.push(`/properties?city=${c}`); }}
                  className="px-3 py-1 bg-white/10 hover:bg-white/20 border border-white/20 rounded-full text-xs font-semibold text-white/80 hover:text-white transition-all"
                >
                  📍 {c}
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ===== 2. ROLES / FEATURES ===== */}
      <section className="space-y-6">
        <div className="text-center space-y-2">
          <h2 className="text-2xl sm:text-3xl font-extrabold text-gray-900 dark:text-white">
            {language === "ar" ? "خدمات متكاملة لكل المهتمين بالعقار" : "Integrated Services for Everyone"}
          </h2>
          <p className="text-sm text-gray-500 dark:text-gray-400">
            {language === "ar" ? "منصة واحدة تخدم الملاك والمشترين والوسطاء في كل أرجاء السودان" : "One platform for owners, buyers, brokers across all of Sudan"}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Buyer */}
          <div className="group p-6 rounded-2xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900/40 hover:border-blue-500/50 hover:shadow-lg hover:shadow-blue-500/5 transition-all duration-300 space-y-4">
            <div className="p-3 bg-blue-50 dark:bg-blue-950/50 text-blue-600 dark:text-blue-400 rounded-xl w-fit group-hover:scale-110 transition-transform">
              <HomeIcon className="h-6 w-6" />
            </div>
            <h3 className="text-lg font-bold text-gray-900 dark:text-white">
              {language === "ar" ? "للمشترين والمستأجرين" : "For Buyers & Tenants"}
            </h3>
            <p className="text-xs text-gray-500 dark:text-gray-400 leading-relaxed">
              {language === "ar"
                ? "ابحث عن العقارات في جميع مدن السودان، قارن بين الخيارات، جرّب الجولات الافتراضية، وتواصل مع الملاك مباشرة."
                : "Search properties across Sudan, compare options, try virtual tours, and contact owners directly."}
            </p>
            <Link href="/properties" className="inline-flex items-center gap-1 text-xs font-bold text-blue-600 dark:text-blue-400 hover:underline">
              {language === "ar" ? "استكشف العقارات الآن" : "Explore properties now"}
              <ArrowRight className="h-3 w-3" />
            </Link>
          </div>

          {/* Owner */}
          <div className="group p-6 rounded-2xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900/40 hover:border-emerald-500/50 hover:shadow-lg hover:shadow-emerald-500/5 transition-all duration-300 space-y-4">
            <div className="p-3 bg-emerald-50 dark:bg-emerald-950/50 text-emerald-600 dark:text-emerald-400 rounded-xl w-fit group-hover:scale-110 transition-transform">
              <TrendingUp className="h-6 w-6" />
            </div>
            <h3 className="text-lg font-bold text-gray-900 dark:text-white">
              {language === "ar" ? "للملاك والمكاتب العقارية" : "For Owners & Agencies"}
            </h3>
            <p className="text-xs text-gray-500 dark:text-gray-400 leading-relaxed">
              {language === "ar"
                ? "أضف عقاراتك وعزز ظهورها، أدر مواعيد المعاينات، واستخدم نظام CRM المتقدم لإدارة عملائك وصفقاتك."
                : "List properties, manage viewings, and use advanced CRM to handle clients and deals professionally."}
            </p>
            <Link href={user ? "/dashboard/owner" : "/login"} className="inline-flex items-center gap-1 text-xs font-bold text-emerald-600 dark:text-emerald-400 hover:underline">
              {language === "ar" ? "دخول لوحة تحكم المالك" : "Access Owner Dashboard"}
              <ArrowRight className="h-3 w-3" />
            </Link>
          </div>

          {/* Services */}
          <div className="group p-6 rounded-2xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900/40 hover:border-purple-500/50 hover:shadow-lg hover:shadow-purple-500/5 transition-all duration-300 space-y-4">
            <div className="p-3 bg-purple-50 dark:bg-purple-950/50 text-purple-600 dark:text-purple-400 rounded-xl w-fit group-hover:scale-110 transition-transform">
              <Wrench className="h-6 w-6" />
            </div>
            <h3 className="text-lg font-bold text-gray-900 dark:text-white">
              {language === "ar" ? "سوق الخدمات المساندة" : "Home Services Directory"}
            </h3>
            <p className="text-xs text-gray-500 dark:text-gray-400 leading-relaxed">
              {language === "ar"
                ? "تصفح خدمات المحاماة والاستشارات العقارية، الفحص الهندسي، نقل الأثاث، والصيانة المنزلية."
                : "Browse legal services, engineering inspection, furniture moving, and home maintenance."}
            </p>
            <Link href="/services" className="inline-flex items-center gap-1 text-xs font-bold text-purple-600 dark:text-purple-400 hover:underline">
              {language === "ar" ? "زيارة سوق الخدمات" : "Explore Services"}
              <ArrowRight className="h-3 w-3" />
            </Link>
          </div>
        </div>
      </section>

      {/* ===== 3. FEATURED PROPERTIES ===== */}
      <section className="space-y-6">
        <div className="flex justify-between items-end">
          <div className="space-y-1">
            <h2 className="text-xl sm:text-2xl font-extrabold text-gray-900 dark:text-white flex items-center gap-1.5">
              <Sparkles className="h-5 w-5 text-amber-500 animate-pulse" />
              <span>{language === "ar" ? "عقارات مميزة وموصى بها" : "Featured & Recommended"}</span>
            </h2>
            <p className="text-xs text-gray-500 dark:text-gray-400">
              {language === "ar" ? "أبرز الفرص العقارية الحصرية في السودان" : "Exclusive hand-picked listings across Sudan"}
            </p>
          </div>
          <Link href="/properties" className="text-xs font-bold text-blue-600 dark:text-blue-400 hover:underline">
            {language === "ar" ? "عرض جميع العقارات" : "View All Properties"}
          </Link>
        </div>

        {loading ? (
          <div className="text-center py-12 text-sm text-gray-500">{t("loading")}</div>
        ) : properties.length === 0 ? (
          <div className="text-center py-16 bg-gray-50 dark:bg-gray-900/40 rounded-2xl border border-gray-200 dark:border-gray-800">
            <Building className="h-10 w-10 text-gray-300 dark:text-gray-700 mx-auto mb-3" />
            <p className="text-sm text-gray-500 dark:text-gray-400">
              {language === "ar" ? "لا توجد عقارات مميزة بعد. قريباً!" : "No featured listings yet. Coming soon!"}
            </p>
            <Link href="/properties" className="mt-4 inline-block px-4 py-2 bg-blue-600 text-white text-xs font-bold rounded-xl">
              {language === "ar" ? "تصفح كل العقارات" : "Browse All Properties"}
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {properties.map((prop) => {
              const photos = JSON.parse(prop.photos || "[]");
              return (
                <div key={prop.id} className="group rounded-2xl overflow-hidden border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 shadow-sm hover:shadow-xl hover:shadow-blue-500/5 transition-all duration-300 flex flex-col">
                  <div className="relative h-48 w-full overflow-hidden bg-gray-100 dark:bg-gray-800">
                    <img
                      src={photos[0] || "https://images.unsplash.com/photo-1582407947304-fd86f028f716?auto=format&fit=crop&w=800&q=80"}
                      alt={prop.title}
                      className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    <div className="absolute top-3 right-3 flex gap-1.5">
                      <span className="bg-blue-600 text-white font-bold text-[10px] uppercase px-2 py-0.5 rounded-full shadow-md">
                        {t(prop.status.toLowerCase())}
                      </span>
                      {prop.isFeatured && (
                        <span className="bg-amber-500 text-white font-bold text-[10px] uppercase px-2 py-0.5 rounded-full shadow-md flex items-center gap-0.5">
                          <Sparkles className="h-3 w-3" />
                          {t("featured")}
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="p-4 flex-1 flex flex-col justify-between space-y-3">
                    <div className="space-y-1.5">
                      <div className="flex items-center text-xs text-gray-500 dark:text-gray-400 gap-1">
                        <MapPin className="h-3.5 w-3.5 text-blue-500" />
                        <span>🇸🇩 {prop.city}، {prop.region}</span>
                      </div>
                      <h3 className="text-sm font-bold text-gray-900 dark:text-white line-clamp-1 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                        {language === "ar" ? prop.title : prop.titleEn}
                      </h3>
                    </div>

                    <div className="flex justify-between items-center text-xs text-gray-500 dark:text-gray-400 border-t border-gray-100 dark:border-gray-800 pt-3">
                      <span>{prop.area} {language === "ar" ? "م²" : "sqm"}</span>
                      <span>{prop.rooms} {language === "ar" ? "غرف" : "rooms"}</span>
                      <span>{prop.bathrooms} {language === "ar" ? "حمامات" : "baths"}</span>
                    </div>

                    <div className="flex justify-between items-center pt-1">
                      <span className="text-base font-extrabold text-blue-600 dark:text-blue-400">
                        {prop.price.toLocaleString()} SDG
                      </span>
                      <Link
                        href={`/properties/${prop.id}`}
                        className="px-3.5 py-1.5 bg-gray-100 hover:bg-blue-600 dark:bg-gray-800 dark:hover:bg-blue-600 text-gray-800 hover:text-white dark:text-gray-200 dark:hover:text-white rounded-lg text-xs font-bold transition-all"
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
      </section>

      {/* ===== 4. STATS STRIP ===== */}
      <section className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { num: "500+", label: language === "ar" ? "عقار مدرج" : "Listed Properties" },
          { num: "14", label: language === "ar" ? "مدينة سودانية" : "Sudanese Cities" },
          { num: "1,200+", label: language === "ar" ? "مستخدم نشط" : "Active Users" },
          { num: "98%", label: language === "ar" ? "رضا العملاء" : "Customer Satisfaction" },
        ].map((stat) => (
          <div key={stat.label} className="p-5 rounded-2xl bg-gradient-to-br from-blue-600 to-indigo-700 text-white text-center shadow-lg shadow-blue-500/20">
            <div className="text-2xl font-extrabold">{stat.num}</div>
            <div className="text-[11px] text-blue-200 mt-1">{stat.label}</div>
          </div>
        ))}
      </section>

      {/* ===== 5. AI VALUATOR CTA ===== */}
      <section className="rounded-3xl border border-blue-500/20 bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-950/30 dark:to-indigo-950/30 p-6 sm:p-10 flex flex-col md:flex-row items-center justify-between gap-8">
        <div className="space-y-4 max-w-xl">
          <div className="flex items-center gap-2 text-blue-600 dark:text-blue-400 font-bold text-sm">
            <Sparkles className="h-5 w-5 animate-pulse" />
            <span>{t("aiTools")}</span>
          </div>
          <h2 className="text-2xl font-extrabold text-gray-900 dark:text-white">
            {language === "ar" ? "هل ترغب في معرفة السعر العادل لعقارك؟" : "Want to know the fair price of your property?"}
          </h2>
          <p className="text-xs sm:text-sm text-gray-600 dark:text-gray-300 leading-relaxed">
            {language === "ar"
              ? "محرك التقييم العقاري الذكي يحلل المساحة، الغرف، المدينة، والمنطقة في السودان ليقدم لك تسعيراً فورياً دقيقاً."
              : "Our AI pricing engine analyzes area, rooms, city, and region across Sudan to give you an instant accurate valuation."}
          </p>
        </div>
        <Link
          href="/properties?tab=ai"
          className="px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-sm font-bold shadow-md whitespace-nowrap transition-all flex items-center gap-2"
        >
          <Sparkles className="h-4 w-4" />
          {t("aiValuation")}
        </Link>
      </section>

      {/* ===== 6. CTA FOR NON-LOGGED IN ===== */}
      {!user && (
        <section className="rounded-3xl bg-gradient-to-r from-gray-900 to-slate-900 text-white p-8 sm:p-12 text-center space-y-6 shadow-2xl">
          <ShieldCheck className="h-12 w-12 text-blue-400 mx-auto" />
          <h2 className="text-2xl sm:text-3xl font-extrabold">
            {language === "ar" ? "انضم إلى منصة عقار برو اليوم" : "Join AqarPro Today"}
          </h2>
          <p className="text-gray-300 text-sm max-w-lg mx-auto">
            {language === "ar"
              ? "سجّل مجاناً كمشتري أو مالك عقار وابدأ تجربتك العقارية في السودان بكل سهولة وأمان."
              : "Register free as a buyer or property owner and start your real estate journey across Sudan safely and easily."}
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Link href="/login?tab=signup" className="px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-sm font-bold shadow-lg transition-all">
              {language === "ar" ? "إنشاء حساب مجاني" : "Create Free Account"}
            </Link>
            <Link href="/properties" className="px-6 py-3 bg-white/10 hover:bg-white/20 border border-white/20 text-white rounded-xl text-sm font-bold transition-all">
              {language === "ar" ? "تصفح العقارات" : "Browse Properties"}
            </Link>
          </div>
        </section>
      )}
    </div>
  );
}
