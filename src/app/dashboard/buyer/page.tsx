"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useLanguage } from "@/context/LanguageContext";
import { useAuth } from "@/context/AuthContext";
import {
  Calendar,
  FileText,
  Plus,
  Building,
  CheckCircle,
  XCircle,
  Clock,
  DollarSign,
  MapPin,
  Tag,
  Briefcase,
  Layers,
  Sparkles,
  Inbox
} from "lucide-react";

interface Offer {
  id: string;
  price: number;
  message: string;
  status: string;
  property: {
    id: string;
    title: string;
    titleEn: string;
    city: string;
    region: string;
  };
}

interface PropertyRequest {
  id: string;
  city: string;
  budget: number;
  specs: string;
  createdAt: string;
  offers: Offer[];
}

interface Appointment {
  id: string;
  dateTime: string;
  status: string;
  message: string | null;
  property: {
    title: string;
    titleEn: string;
    city: string;
    region: string;
  };
}

export default function BuyerDashboard() {
  const { language, t } = useLanguage();
  const { user } = useAuth();

  const [requests, setRequests] = useState<PropertyRequest[]>([]);
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [loading, setLoading] = useState(true);

  // Form State for Request
  const [showAddForm, setShowAddForm] = useState(false);
  const [city, setCity] = useState("الخرطوم");
  const [budget, setBudget] = useState("");
  const [specs, setSpecs] = useState("");

  const fetchData = async () => {
    if (!user) return;
    setLoading(true);
    try {
      // 1. Fetch Requests & filter for current buyer
      const reqRes = await fetch("/api/requests");
      if (reqRes.ok) {
        const reqData = await reqRes.json();
        setRequests(reqData.requests.filter((r: any) => r.userId === user.id));
      }

      // 2. Fetch viewing appointments for this buyer
      const apptRes = await fetch(`/api/properties/appointment?buyerId=${user.id}`);
      if (apptRes.ok) {
        const apptData = await apptRes.json();
        setAppointments(apptData.appointments);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [user]);

  const handlePostRequest = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !budget || !specs) return;

    try {
      const res = await fetch("/api/requests", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          city,
          budget: parseFloat(budget),
          specs,
          userId: user.id,
        }),
      });

      if (res.ok) {
        setShowAddForm(false);
        setBudget("");
        setSpecs("");
        fetchData();
        alert(t("success"));
      } else {
        alert(t("errorAlert"));
      }
    } catch (err) {
      console.error(err);
    }
  };

  if (!user) {
    return (
      <div className="text-center py-20 text-red-500 font-bold">
        {language === "ar" ? "يرجى تسجيل الدخول لعرض لوحة تحكم المشتري." : "Please login to view buyer dashboard."}
      </div>
    );
  }

  return (
    <div className="space-y-10 pb-16">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center border-b border-gray-200 dark:border-gray-800 pb-4 gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-900 dark:text-white flex items-center gap-2">
            <span>{t("buyerDash")}</span>
          </h1>
          <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
            مرحباً {user.name}، تابع طلباتك العقارية الخاصة، العروض المستلمة من الملاك، وحجوزات معاينة العقارات.
          </p>
        </div>

        <button
          onClick={() => setShowAddForm(true)}
          className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold shadow-md flex items-center gap-1.5"
        >
          <Plus className="h-4 w-4" />
          <span>{t("postReqBtn")}</span>
        </button>
      </div>

      {/* Main Content Grid */}
      {loading ? (
        <div className="text-center py-20 text-xs text-gray-400">{t("loading")}</div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* Left: Requests list */}
          <div className="lg:col-span-8 space-y-6">
            <h2 className="text-lg font-bold text-gray-900 dark:text-white border-b border-gray-150 dark:border-gray-800 pb-2 flex items-center gap-2">
              <Inbox className="h-5 w-5 text-blue-500" />
              <span>{language === "ar" ? "طلباتي العقارية الخاصة" : "My Custom Property Requests"}</span>
            </h2>

            {requests.length === 0 ? (
              <div className="text-center py-16 bg-white dark:bg-gray-900/40 border border-gray-200 dark:border-gray-800 rounded-2xl text-gray-500 text-xs">
                {language === "ar" ? "لم تقم بنشر أي طلب عقاري حتى الآن." : "You haven't posted any custom requests yet."}
              </div>
            ) : (
              <div className="space-y-4">
                {requests.map((req) => (
                  <div
                    key={req.id}
                    className="p-5 bg-white dark:bg-gray-900 border border-gray-250/60 dark:border-gray-800 rounded-2xl shadow-sm space-y-4"
                  >
                    <div className="flex justify-between items-start">
                      <div>
                        <span className="text-[9px] bg-blue-100 dark:bg-blue-900/40 text-blue-800 dark:text-blue-300 px-2 py-0.5 rounded font-mono font-bold uppercase">
                          📍 {req.city}
                        </span>
                        <p className="text-xs text-gray-650 dark:text-gray-300 mt-2 font-semibold leading-relaxed">
                          {req.specs}
                        </p>
                      </div>
                      <div className="text-right">
                        <span className="block text-[9px] text-gray-450 uppercase">{language === "ar" ? "الميزانية" : "Budget"}</span>
                        <span className="text-sm font-black text-blue-600 dark:text-blue-400 font-mono">
                          {req.budget.toLocaleString()} SDG
                        </span>
                      </div>
                    </div>

                    {/* Offers received */}
                    <div className="border-t border-gray-100 dark:border-gray-800 pt-3 space-y-3">
                      <h4 className="text-xs font-bold text-gray-900 dark:text-white">
                        {language === "ar" ? `العروض المستلمة (${req.offers.length})` : `Offers Received (${req.offers.length})`}
                      </h4>

                      {req.offers.length === 0 ? (
                        <p className="text-[10px] text-gray-400 italic">
                          {language === "ar" ? "لا توجد عروض مقدمة بعد. جاري إشعار الملاك المعتمدين..." : "No offers yet. Notifying certified owners..."}
                        </p>
                      ) : (
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          {req.offers.map((offer) => (
                            <div
                              key={offer.id}
                              className="p-3 bg-gray-50 dark:bg-gray-950/60 border border-gray-150 dark:border-gray-850 rounded-xl space-y-2 text-[11px]"
                            >
                              <div className="flex justify-between items-center">
                                <span className="font-bold text-gray-900 dark:text-white line-clamp-1">
                                  {language === "ar" ? offer.property.title : offer.property.titleEn}
                                </span>
                                <span className="font-mono font-bold text-emerald-600 dark:text-emerald-400">
                                  {offer.price.toLocaleString()} SDG
                                </span>
                              </div>
                              <p className="text-gray-500 leading-relaxed">{offer.message}</p>
                              <div className="flex justify-between items-center pt-1">
                                <Link
                                  href={`/properties/${offer.property.id}`}
                                  className="text-[10px] text-blue-500 hover:underline font-bold"
                                >
                                  {language === "ar" ? "عرض العقار المقترح ←" : "View Property ←"}
                                </Link>
                                <span className="text-[9px] bg-blue-100 dark:bg-blue-900/40 text-blue-800 dark:text-blue-300 px-1.5 py-0.2 rounded font-mono font-bold uppercase">
                                  {offer.status}
                                </span>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Right: Appointments list */}
          <div className="lg:col-span-4 space-y-6">
            <h2 className="text-lg font-bold text-gray-900 dark:text-white border-b border-gray-150 dark:border-gray-800 pb-2 flex items-center gap-2">
              <Calendar className="h-5 w-5 text-emerald-500" />
              <span>{language === "ar" ? "حجوزات المعاينة الخاصة بي" : "My Viewing Bookings"}</span>
            </h2>

            {appointments.length === 0 ? (
              <div className="text-center py-12 bg-white dark:bg-gray-900/40 border border-gray-200 dark:border-gray-800 rounded-2xl text-gray-400 text-xs">
                {language === "ar" ? "لا توجد مواعيد معاينة محجوزة." : "No viewing appointments booked."}
              </div>
            ) : (
              <div className="space-y-4">
                {appointments.map((appt) => (
                  <div
                    key={appt.id}
                    className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 p-4 rounded-xl shadow-sm space-y-3"
                  >
                    <div className="space-y-1">
                      <div className="flex justify-between items-center">
                        <span className={`text-[8px] font-bold px-2 py-0.5 rounded uppercase ${
                          appt.status === "ACCEPTED" ? "bg-emerald-100 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-300" :
                          appt.status === "REJECTED" ? "bg-red-100 dark:bg-red-950/40 text-red-800 dark:text-red-300" :
                          "bg-amber-100 dark:bg-amber-950/40 text-amber-800 dark:text-amber-300"
                        }`}>
                          {appt.status}
                        </span>
                        <span className="text-[9px] text-gray-400 font-mono">
                          📅 {new Date(appt.dateTime).toLocaleDateString()}
                        </span>
                      </div>

                      <h4 className="font-bold text-xs text-gray-900 dark:text-white line-clamp-1 mt-1">
                        {language === "ar" ? appt.property.title : appt.property.titleEn}
                      </h4>
                      <p className="text-[9px] text-gray-500 font-mono font-semibold">
                        ⏰ {new Date(appt.dateTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </p>
                    </div>

                    {appt.message && (
                      <p className="text-[10px] text-gray-500 bg-gray-50 dark:bg-gray-950 p-2 rounded border border-gray-100 dark:border-gray-900 leading-relaxed">
                        {appt.message}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Add Request Modal */}
      {showAddForm && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-2xl p-6 max-w-md w-full space-y-4 shadow-2xl relative">
            <button
              onClick={() => setShowAddForm(false)}
              className="absolute top-4 right-4 text-gray-400 hover:text-gray-650 dark:hover:text-gray-200 font-bold"
            >
              ✕
            </button>

            <h3 className="text-base font-bold text-gray-900 dark:text-white flex items-center gap-1.5">
              <Inbox className="h-5 w-5 text-blue-500" />
              <span>{language === "ar" ? "نشر طلب عقاري مخصص" : "Post Custom Real Estate Request"}</span>
            </h3>

            <form onSubmit={handlePostRequest} className="space-y-4 text-xs">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="block font-semibold text-gray-500 mb-1">المدينة المفضلة</label>
                  <select
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    className="w-full px-3 py-2 bg-gray-50 dark:bg-gray-850 border border-gray-200 dark:border-gray-750 rounded-lg text-xs focus:outline-none"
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
                <div className="space-y-1">
                  <label className="block font-semibold text-gray-500 mb-1">الميزانية التقريبية (SDG)</label>
                  <input
                    type="number"
                    required
                    placeholder="500,000"
                    value={budget}
                    onChange={(e) => setBudget(e.target.value)}
                    className="w-full px-3 py-2 bg-gray-50 dark:bg-gray-850 border border-gray-200 dark:border-gray-750 rounded-lg text-xs focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="block font-semibold text-gray-500 mb-1">المواصفات المطلوبة بالتفصيل</label>
                <textarea
                  rows={4}
                  required
                  placeholder="مثال: أبحث عن شقة تمليك 3 غرف وصالة في حي الملقا أو الياسمين، يتوفر بها موقف سيارة خاص ومصعد..."
                  value={specs}
                  onChange={(e) => setSpecs(e.target.value)}
                  className="w-full px-3 py-2 bg-gray-50 dark:bg-gray-850 border border-gray-200 dark:border-gray-750 rounded-lg text-xs focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t border-gray-100 dark:border-gray-800">
                <button
                  type="button"
                  onClick={() => setShowAddForm(false)}
                  className="px-4 py-2 border border-gray-200 dark:border-gray-750 rounded-lg font-bold hover:bg-gray-50 dark:hover:bg-gray-800"
                >
                  {t("cancel")}
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-bold shadow"
                >
                  {language === "ar" ? "نشر الطلب الآن" : "Publish Request"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
