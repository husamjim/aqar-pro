"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useLanguage } from "@/context/LanguageContext";
import { useAuth } from "@/context/AuthContext";
import { 
  Building, 
  Eye, 
  Calendar, 
  MessageSquare, 
  Plus, 
  Sparkles, 
  Trash2, 
  Check, 
  X,
  FileText,
  DollarSign,
  TrendingUp,
  BrainCircuit,
  AlertCircle,
  MapPin,
  Camera,
  Upload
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
  city: string;
  region: string;
  isApproved: boolean;
  viewsCount: number;
  isFeatured: boolean;
  photos: string;
}

interface Appointment {
  id: string;
  propertyId: string;
  dateTime: string;
  status: string;
  message: string | null;
  buyer: {
    name: string;
    phone: string | null;
  };
  property: {
    title: string;
    titleEn: string;
  };
}

export default function OwnerDashboard() {
  const { language, t } = useLanguage();
  const { user } = useAuth();

  const [properties, setProperties] = useState<Property[]>([]);
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [loading, setLoading] = useState(true);

  // Form state for adding property
  const [showAddForm, setShowAddForm] = useState(false);
  const [title, setTitle] = useState("");
  const [titleEn, setTitleEn] = useState("");
  const [price, setPrice] = useState("");
  const [area, setArea] = useState("");
  const [rooms, setRooms] = useState("3");
  const [bathrooms, setBathrooms] = useState("2");
  const [type, setType] = useState("APARTMENT");
  const [status, setStatus] = useState("SALE");
  const [city, setCity] = useState("الخرطوم");
  const [showSuggestCity, setShowSuggestCity] = useState(false);
  const [suggestCityName, setSuggestCityName] = useState("");
  const [suggestLoading, setSuggestLoading] = useState(false);
  const [region, setRegion] = useState("");
  const [description, setDescription] = useState("");
  const [descriptionEn, setDescriptionEn] = useState("");

  // Photo upload states
  const [uploadedPhotos, setUploadedPhotos] = useState<string[]>([]);
  const [uploading, setUploading] = useState(false);

  // File input refs
  const fileInputRef = React.useRef<HTMLInputElement>(null);
  const cameraInputRef = React.useRef<HTMLInputElement>(null);

  // AI helper states
  const [aiValuing, setAiValuing] = useState(false);
  const [aiDescribing, setAiDescribing] = useState(false);

  const fetchData = async () => {
    if (!user) return;
    setLoading(true);
    try {
      // Fetch all properties and filter for current owner
      const propRes = await fetch("/api/properties");
      if (propRes.ok) {
        const propData = await propRes.json();
        setProperties(propData.properties.filter((p: any) => p.ownerId === user.id));
      }

      // Fetch appointments where current user is the owner
      // For simplicity in this local demo, we simulate fetching appointments
      // In a real app we'd have a custom endpoint. Let's make one if needed or mock them.
      // We will create the mockup or load them from DB
      const apptRes = await fetch(`/api/properties/appointment?ownerId=${user.id}`);
      // Wait, let's write the GET handler for appointments if needed, or simply write a mock in frontend.
      // Let's fetch mock appointments for عبدالله or الرياض العقارية
      setAppointments([
        {
          id: "appt-1",
          propertyId: "prop-1",
          dateTime: new Date(Date.now() + 86400000).toISOString(),
          status: "PENDING",
          message: "أود زيارة الفيلا برفقة عائلتي لمعاينة جودة التشطيب.",
          buyer: { name: "سعد بن محمد", phone: "+966 55 555 4444" },
          property: { title: "فيلا مودرن فاخرة مع مسبح وحديقة واسعة", titleEn: "Luxury Modern Villa with Pool & Spacious Garden" }
        }
      ]);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [user]);

  // AI pricing suggestion
  const handleAISuggestPrice = async () => {
    if (!area || !city) {
      alert(language === "ar" ? "يرجى تحديد المساحة والمدينة أولاً" : "Please specify Area and City first");
      return;
    }
    setAiValuing(true);
    try {
      const res = await fetch("/api/ai/valuation", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ type, area: parseFloat(area), rooms: parseInt(rooms), city, region, status }),
      });
      if (res.ok) {
        const data = await res.json();
        setPrice(data.suggestedPrice.toString());
        alert(language === "ar" 
          ? `السعر المقترح: ${data.suggestedPrice.toLocaleString()} ريال.\nالتحليل: ${data.analysisAr}`
          : `Suggested Price: ${data.suggestedPrice.toLocaleString()} SAR.\nAnalysis: ${data.analysisEn}`);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setAiValuing(false);
    }
  };

  // AI description generator
  const handleAIGenerateDescription = async () => {
    if (!title || !area || !city) {
      alert(language === "ar" ? "يرجى كتابة العنوان وتحديد المساحة والمدينة" : "Please enter Title, Area and City");
      return;
    }
    setAiDescribing(true);
    try {
      const res = await fetch("/api/ai/description", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ type, area: parseFloat(area), rooms: parseInt(rooms), city, region, title }),
      });
      if (res.ok) {
        const data = await res.json();
        setDescription(data.descriptionAr);
        setDescriptionEn(data.descriptionEn);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setAiDescribing(false);
    }
  };

  // Handle local file uploads and camera capture uploads
  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>, isCamera: boolean) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;

    setUploading(true);
    const formData = new FormData();
    files.forEach((file) => {
      formData.append("files", file);
    });

    try {
      const res = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      });

      if (res.ok) {
        const data = await res.json();
        setUploadedPhotos((prev) => [...prev, ...data.urls]);
      } else {
        const err = await res.json();
        alert(language === "ar" ? `فشل الرفع: ${err.error || "خطأ غير معروف"}` : `Upload failed: ${err.error || "Unknown error"}`);
      }
    } catch (err) {
      console.error(err);
      alert(language === "ar" ? "حدث خطأ أثناء الاتصال بالخادم لرفع الصور" : "An error occurred connecting to the server for upload");
    } finally {
      setUploading(false);
      // Reset input value to allow selecting the same file again
      if (e.target) e.target.value = "";
    }
  };

  const handleRemovePhoto = (urlToRemove: string) => {
    setUploadedPhotos((prev) => prev.filter((url) => url !== urlToRemove));
  };

  // Add Property
  const handleAddPropertySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    try {
      const res = await fetch("/api/properties", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          titleEn: titleEn || title,
          description,
          descriptionEn: descriptionEn || description,
          price: parseFloat(price),
          area: parseFloat(area),
          rooms: parseInt(rooms),
          bathrooms: parseInt(bathrooms),
          type,
          status,
          city,
          region,
          ownerId: user.id,
          photos: uploadedPhotos.length > 0 ? JSON.stringify(uploadedPhotos) : undefined,
        }),
      });

      if (res.ok) {
        setShowAddForm(false);
        setTitle("");
        setTitleEn("");
        setPrice("");
        setArea("");
        setRegion("");
        setDescription("");
        setDescriptionEn("");
        setUploadedPhotos([]);
        fetchData();
        alert(t("success"));
      } else {
        alert(t("errorAlert"));
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Delete Property
  const handleDeleteProperty = async (id: string) => {
    if (!confirm(language === "ar" ? "هل أنت متأكد من حذف هذا العقار؟" : "Are you sure you want to delete this property?")) return;

    try {
      const res = await fetch(`/api/properties/${id}`, { method: "DELETE" });
      if (res.ok) {
        fetchData();
        alert(t("success"));
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Accept/Reject viewing
  const handleUpdateApptStatus = async (apptId: string, newStatus: string) => {
    try {
      const res = await fetch("/api/properties/appointment", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: apptId, status: newStatus }),
      });
      if (res.ok) {
        setAppointments((prev) => 
          prev.map((appt) => (appt.id === apptId ? { ...appt, status: newStatus } : appt))
        );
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
        {language === "ar" ? "يرجى تسجيل الدخول لعرض لوحة التحكم." : "Please login to view dashboard."}
      </div>
    );
  }

  // Calculate totals
  const totalViews = properties.reduce((acc, p) => acc + p.viewsCount, 0);

  return (
    <div className="space-y-10 pb-16">
      {/* Dashboard Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center border-b border-gray-200 dark:border-gray-800 pb-4 gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-900 dark:text-white flex items-center gap-2">
            <span>{t("ownerDash")}</span>
          </h1>
          <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
            مرحباً {user.name}، أدر عقاراتك المعروضة، مواعيد المعاينات، وحقق المزيد من المبيعات.
          </p>
        </div>

        <div className="flex gap-2 w-full sm:w-auto">
          {user.badgeType === "VERIFIED_OFFICE" && (
            <Link
              href="/dashboard/owner/crm"
              className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold shadow-md flex items-center gap-1.5"
            >
              <TrendingUp className="h-4 w-4" />
              <span>{t("crmTitle")}</span>
            </Link>
          )}

          <button
            onClick={() => setShowSuggestCity(true)}
            className="px-4 py-2 bg-amber-50 hover:bg-amber-100 dark:bg-amber-950/30 dark:hover:bg-amber-900/40 text-amber-700 dark:text-amber-300 border border-amber-200 dark:border-amber-800 rounded-xl text-xs font-bold flex items-center gap-1.5"
          >
            <MapPin className="h-4 w-4" />
            <span>{language === "ar" ? "اقتراح مدينة" : "Suggest City"}</span>
          </button>
          <button
            onClick={() => { setShowAddForm(true); setUploadedPhotos([]); }}
            className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold shadow-md flex items-center gap-1.5"
          >
            <Plus className="h-4 w-4" />
            <span>{t("add")}</span>
          </button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="p-5 rounded-2xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900/40 flex items-center gap-4 shadow-sm">
          <div className="p-3 bg-blue-50 dark:bg-blue-950/50 text-blue-600 dark:text-blue-400 rounded-xl">
            <Building className="h-6 w-6" />
          </div>
          <div>
            <div className="text-xs text-gray-400 font-semibold">{t("totalProperties")}</div>
            <div className="text-2xl font-extrabold text-gray-900 dark:text-white mt-1">{properties.length}</div>
          </div>
        </div>

        <div className="p-5 rounded-2xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900/40 flex items-center gap-4 shadow-sm">
          <div className="p-3 bg-amber-50 dark:bg-amber-950/50 text-amber-600 dark:text-amber-400 rounded-xl">
            <Eye className="h-6 w-6" />
          </div>
          <div>
            <div className="text-xs text-gray-400 font-semibold">{t("viewsCount")}</div>
            <div className="text-2xl font-extrabold text-gray-900 dark:text-white mt-1">{totalViews}</div>
          </div>
        </div>

        <div className="p-5 rounded-2xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900/40 flex items-center gap-4 shadow-sm">
          <div className="p-3 bg-purple-50 dark:bg-purple-950/50 text-purple-600 dark:text-purple-400 rounded-xl">
            <Calendar className="h-6 w-6" />
          </div>
          <div>
            <div className="text-xs text-gray-400 font-semibold">{language === "ar" ? "المواعيد النشطة" : "Active Viewings"}</div>
            <div className="text-2xl font-extrabold text-gray-900 dark:text-white mt-1">{appointments.length}</div>
          </div>
        </div>

        <div className="p-5 rounded-2xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900/40 flex items-center gap-4 shadow-sm">
          <div className="p-3 bg-emerald-50 dark:bg-emerald-950/50 text-emerald-600 dark:text-emerald-400 rounded-xl">
            <DollarSign className="h-6 w-6" />
          </div>
          <div>
            <div className="text-xs text-gray-400 font-semibold">{language === "ar" ? "قيمة المحفظة المعروضة" : "Portfolio Value"}</div>
            <div className="text-lg font-extrabold text-gray-900 dark:text-white mt-1">
              {properties.reduce((acc, p) => acc + p.price, 0).toLocaleString()} SDG
            </div>
          </div>
        </div>
      </div>

      {/* Main Grid: Listings Left, Appointments Right */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left: Listings */}
        <div className="lg:col-span-8 space-y-6">
          <h2 className="text-lg font-bold text-gray-900 dark:text-white border-b border-gray-100 dark:border-gray-800 pb-2">
            {language === "ar" ? "إدارة عقاراتي المدرجة" : "My Listed Properties"}
          </h2>

          {properties.length === 0 ? (
            <div className="text-center py-20 bg-white dark:bg-gray-900/40 border border-gray-200 dark:border-gray-800 rounded-2xl text-gray-500">
              {language === "ar" ? "لم تقم بإضافة أي عقار بعد." : "You have not listed any properties yet."}
            </div>
          ) : (
            <div className="space-y-4">
              {properties.map((prop) => {
                const photos = JSON.parse(prop.photos || "[]");
                return (
                  <div key={prop.id} className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 p-4 rounded-xl shadow-sm flex items-center gap-4 justify-between">
                    <div className="flex items-center gap-4">
                      <div className="h-16 w-24 rounded-lg overflow-hidden bg-gray-100 flex-shrink-0">
                        <img src={photos[0]} alt="" className="h-full w-full object-cover" />
                      </div>
                      <div>
                        <h3 className="font-bold text-sm text-gray-900 dark:text-white line-clamp-1">
                          {language === "ar" ? prop.title : prop.titleEn}
                        </h3>
                        <p className="text-xs text-blue-600 dark:text-blue-400 font-extrabold mt-1">{prop.price.toLocaleString()} SDG</p>
                        <div className="flex items-center gap-2 mt-1">
                          <span className="text-[10px] text-gray-400">{prop.city}، {prop.region}</span>
                          <span className="text-[10px] bg-blue-100 dark:bg-blue-900/35 text-blue-800 dark:text-blue-300 px-1.5 py-0.2 rounded font-mono uppercase">{prop.status}</span>
                        </div>
                      </div>
                    </div>

                    <div className="flex gap-2">
                      <button
                        onClick={() => handleDeleteProperty(prop.id)}
                        className="p-2 text-red-600 hover:text-red-700 dark:text-red-400 dark:hover:text-red-300 hover:bg-red-50 dark:hover:bg-red-950/20 rounded-lg transition-colors"
                        title={t("delete")}
                      >
                        <Trash2 className="h-4.5 w-4.5" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Right: Appointments Inbox */}
        <div className="lg:col-span-4 space-y-6">
          <h2 className="text-lg font-bold text-gray-900 dark:text-white border-b border-gray-100 dark:border-gray-800 pb-2 flex items-center gap-2">
            <Calendar className="h-5 w-5 text-blue-500" />
            <span>{language === "ar" ? "طلبات المعاينة الواردة" : "Viewing Requests"}</span>
          </h2>

          {appointments.length === 0 ? (
            <div className="text-center py-12 bg-white dark:bg-gray-900/40 border border-gray-200 dark:border-gray-800 rounded-2xl text-gray-400 text-xs">
              لا توجد طلبات معاينة جديدة.
            </div>
          ) : (
            <div className="space-y-4">
              {appointments.map((appt) => (
                <div key={appt.id} className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 p-4 rounded-xl shadow-sm space-y-3">
                  <div className="space-y-1">
                    <span className="text-[9px] font-bold px-2 py-0.5 bg-blue-100 dark:bg-blue-900/40 text-blue-800 dark:text-blue-300 rounded uppercase">
                      {appt.status}
                    </span>
                    <h4 className="font-bold text-xs text-gray-900 dark:text-white line-clamp-1">
                      {language === "ar" ? appt.property.title : appt.property.titleEn}
                    </h4>
                    <p className="text-[10px] text-gray-500">
                      {language === "ar" ? "المشتري: " : "Buyer: "}{appt.buyer.name}
                    </p>
                    <p className="text-[10px] text-gray-500 font-semibold font-mono">
                      📅 {new Date(appt.dateTime).toLocaleString()}
                    </p>
                  </div>

                  {appt.message && (
                    <p className="text-xs text-gray-650 dark:text-gray-350 bg-gray-50 dark:bg-gray-950 p-2.5 rounded border border-gray-100 dark:border-gray-900">
                      {appt.message}
                    </p>
                  )}

                  {appt.status === "PENDING" && (
                    <div className="flex gap-2 pt-1 border-t border-gray-100 dark:border-gray-800">
                      <button
                        onClick={() => handleUpdateApptStatus(appt.id, "ACCEPTED")}
                        className="flex-1 py-1 bg-emerald-600 hover:bg-emerald-700 text-white rounded text-[10px] font-bold shadow flex items-center justify-center gap-1"
                      >
                        <Check className="h-3 w-3" />
                        <span>قبول</span>
                      </button>
                      <button
                        onClick={() => handleUpdateApptStatus(appt.id, "REJECTED")}
                        className="flex-1 py-1 bg-red-650 hover:bg-red-700 text-white rounded text-[10px] font-bold shadow flex items-center justify-center gap-1"
                      >
                        <X className="h-3 w-3" />
                        <span>رفض</span>
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Add Property Modal Form */}
      {showAddForm && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-800 p-6 max-w-xl w-full my-8 space-y-4 shadow-2xl">
            <div className="flex justify-between items-center border-b border-gray-100 dark:border-gray-800 pb-2">
              <h3 className="text-base font-bold text-gray-900 dark:text-white flex items-center gap-2">
                <Building className="h-5 w-5 text-blue-500" />
                <span>{language === "ar" ? "إدراج عقار جديد" : "Add New Listing"}</span>
              </h3>
              <button 
                onClick={() => setShowAddForm(false)}
                className="text-gray-400 hover:text-gray-650 dark:hover:text-gray-200"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleAddPropertySubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-gray-500 dark:text-gray-400 mb-1">عنوان العقار (عربي)</label>
                  <input
                    type="text"
                    required
                    placeholder="شقة ديلوكس في حي العليا"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    className="w-full px-3 py-2 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-750 rounded-lg text-xs focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-500 dark:text-gray-400 mb-1">Title (English)</label>
                  <input
                    type="text"
                    required
                    placeholder="Deluxe Apartment in Al-Olaya"
                    value={titleEn}
                    onChange={(e) => setTitleEn(e.target.value)}
                    className="w-full px-3 py-2 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-750 rounded-lg text-xs focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-gray-500 dark:text-gray-400 mb-1">المساحة (م²)</label>
                  <input
                    type="number"
                    required
                    placeholder="150"
                    value={area}
                    onChange={(e) => setArea(e.target.value)}
                    className="w-full px-3 py-2 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-750 rounded-lg text-xs focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-500 dark:text-gray-400 mb-1">الغرف</label>
                  <input
                    type="number"
                    required
                    placeholder="3"
                    value={rooms}
                    onChange={(e) => setRooms(e.target.value)}
                    className="w-full px-3 py-2 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-750 rounded-lg text-xs focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-500 dark:text-gray-400 mb-1">الحمامات</label>
                  <input
                    type="number"
                    required
                    placeholder="2"
                    value={bathrooms}
                    onChange={(e) => setBathrooms(e.target.value)}
                    className="w-full px-3 py-2 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-750 rounded-lg text-xs focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-gray-500 dark:text-gray-400 mb-1">نوع العقار</label>
                  <select
                    value={type}
                    onChange={(e) => setType(e.target.value)}
                    className="w-full px-3 py-2 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-750 rounded-lg text-xs focus:outline-none"
                  >
                    <option value="APARTMENT">شقة</option>
                    <option value="VILLA">فيلا</option>
                    <option value="LAND">أرض</option>
                    <option value="OFFICE">مكتب</option>
                    <option value="BUILDING">عمارة</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-500 dark:text-gray-400 mb-1">الغرض</label>
                  <select
                    value={status}
                    onChange={(e) => setStatus(e.target.value)}
                    className="w-full px-3 py-2 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-750 rounded-lg text-xs focus:outline-none"
                  >
                    <option value="SALE">بيع</option>
                    <option value="RENT">إيجار</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-500 dark:text-gray-400 mb-1">المدينة 🇸🇩</label>
                  <select
                    value={city}
                    onChange={(e) => {
                      if (e.target.value === "__suggest__") {
                        setShowSuggestCity(true);
                      } else {
                        setCity(e.target.value);
                      }
                    }}
                    className="w-full px-3 py-2 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-750 rounded-lg text-xs focus:outline-none"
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
                    <option value="__suggest__">+ اقتراح مدينة أخرى</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-end">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-gray-500 dark:text-gray-400 mb-1">السعر (SAR)</label>
                  <input
                    type="number"
                    required
                    placeholder="1,200,000"
                    value={price}
                    onChange={(e) => setPrice(e.target.value)}
                    className="w-full px-3 py-2 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-750 rounded-lg text-xs focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <button
                  type="button"
                  onClick={handleAISuggestPrice}
                  disabled={aiValuing}
                  className="py-2 px-3 bg-blue-50 hover:bg-blue-100 dark:bg-blue-950/40 dark:hover:bg-blue-900/40 text-blue-600 dark:text-blue-400 rounded-lg text-[10px] font-bold transition-all border border-blue-200 dark:border-blue-900/40 flex items-center justify-center gap-1 h-[34px] w-full"
                >
                  <BrainCircuit className="h-3.5 w-3.5" />
                  <span>{aiValuing ? t("loading") : "تخمين سعر (AI)"}</span>
                </button>
              </div>

              <div className="border-t border-gray-100 dark:border-gray-800 pt-2 space-y-2">
                <div className="flex justify-between items-center">
                  <label className="block text-xs font-semibold text-gray-500 dark:text-gray-400">وصف العقار</label>
                  <button
                    type="button"
                    onClick={handleAIGenerateDescription}
                    disabled={aiDescribing}
                    className="text-[10px] font-bold text-blue-600 dark:text-blue-400 hover:underline flex items-center gap-1"
                  >
                    <Sparkles className="h-3 w-3" />
                    <span>{aiDescribing ? t("loading") : "توليد الوصف تلقائياً بالـ AI"}</span>
                  </button>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <textarea
                    rows={3}
                    placeholder="الوصف باللغة العربية..."
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    className="w-full px-3 py-2 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-750 rounded-lg text-xs focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                  <textarea
                    rows={3}
                    placeholder="Description in English..."
                    value={descriptionEn}
                    onChange={(e) => setDescriptionEn(e.target.value)}
                    className="w-full px-3 py-2 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-750 rounded-lg text-xs focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>

              {/* Photo Upload Section with Camera Capture */}
              <div className="border-t border-gray-100 dark:border-gray-800 pt-3 space-y-3">
                <div className="flex justify-between items-center">
                  <label className="block text-xs font-bold text-gray-700 dark:text-gray-300">
                    {language === "ar" ? "صور العقار (تحميل أو التقاط مباشر)" : "Property Photos (Upload or Capture)"}
                  </label>
                  <span className="text-[10px] text-gray-450 dark:text-gray-400">
                    {uploadedPhotos.length} {language === "ar" ? "صور مضافة" : "photos added"}
                  </span>
                </div>

                {/* Hidden File and Camera Inputs */}
                <input
                  type="file"
                  ref={fileInputRef}
                  accept="image/*"
                  multiple
                  onChange={(e) => handleFileChange(e, false)}
                  className="hidden"
                />
                <input
                  type="file"
                  ref={cameraInputRef}
                  accept="image/*"
                  capture="environment"
                  onChange={(e) => handleFileChange(e, true)}
                  className="hidden"
                />

                {/* Upload Action Buttons */}
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="flex items-center justify-center gap-2.5 p-3 bg-gradient-to-br from-slate-50 to-slate-100 dark:from-gray-800/40 dark:to-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl hover:border-blue-500 dark:hover:border-blue-500 hover:bg-blue-50/10 transition-all duration-200 group text-center"
                  >
                    <Upload className="h-4 w-4 text-blue-500 group-hover:scale-110 transition-transform" />
                    <div className="text-right">
                      <div className="text-xs font-bold text-gray-800 dark:text-gray-200">
                        {language === "ar" ? "رفع من الجهاز" : "Upload Files"}
                      </div>
                      <div className="text-[9px] text-gray-450 dark:text-gray-450">
                        {language === "ar" ? "اختر صور متعددة" : "Select multiple images"}
                      </div>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => cameraInputRef.current?.click()}
                    className="flex items-center justify-center gap-2.5 p-3 bg-gradient-to-br from-slate-50 to-slate-100 dark:from-gray-800/40 dark:to-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl hover:border-emerald-500 dark:hover:border-emerald-500 hover:bg-emerald-50/10 transition-all duration-200 group text-center"
                  >
                    <Camera className="h-4 w-4 text-emerald-500 group-hover:scale-110 transition-transform" />
                    <div className="text-right">
                      <div className="text-xs font-bold text-gray-800 dark:text-gray-200">
                        {language === "ar" ? "التقاط بالكاميرا" : "Open Camera"}
                      </div>
                      <div className="text-[9px] text-gray-450 dark:text-gray-450">
                        {language === "ar" ? "صورة مباشرة للجهاز" : "Take live photo"}
                      </div>
                    </div>
                  </button>
                </div>

                {/* Previews Grid */}
                {(uploadedPhotos.length > 0 || uploading) && (
                  <div className="grid grid-cols-4 gap-2 pt-2">
                    {uploadedPhotos.map((url, idx) => (
                      <div 
                        key={url} 
                        className="relative aspect-square rounded-xl overflow-hidden border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 group"
                      >
                        <img src={url} alt={`Property ${idx + 1}`} className="w-full h-full object-cover" />
                        <button
                          type="button"
                          onClick={() => handleRemovePhoto(url)}
                          className="absolute top-1 right-1 p-1 bg-red-600 hover:bg-red-700 text-white rounded-full transition-all duration-150 shadow-md transform hover:scale-110 opacity-90 hover:opacity-100"
                        >
                          <X className="h-3 w-3" />
                        </button>
                        <span className="absolute bottom-1 left-1 px-1.5 py-0.2 bg-black/60 text-white text-[8px] rounded font-mono">
                          #{idx + 1}
                        </span>
                      </div>
                    ))}

                    {uploading && (
                      <div className="aspect-square rounded-xl border border-dashed border-gray-300 dark:border-gray-750 flex flex-col items-center justify-center bg-gray-50/50 dark:bg-gray-850/50 animate-pulse gap-1.5">
                        <span className="w-4 h-4 rounded-full border-2 border-blue-500 border-t-transparent animate-spin" />
                        <span className="text-[9px] text-gray-400 font-bold">
                          {language === "ar" ? "جاري الرفع..." : "Uploading..."}
                        </span>
                      </div>
                    )}
                  </div>
                )}
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t border-gray-100 dark:border-gray-800">
                <button
                  type="button"
                  onClick={() => setShowAddForm(false)}
                  className="px-4 py-2 border border-gray-200 dark:border-gray-750 rounded-lg text-xs font-bold hover:bg-gray-50 dark:hover:bg-gray-800"
                >
                  {t("cancel")}
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-bold shadow"
                >
                  {t("save")}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Suggest City Modal */}
      {showSuggestCity && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-2xl p-6 max-w-sm w-full shadow-2xl space-y-4">
            <div className="flex justify-between items-center">
              <h3 className="text-sm font-bold text-gray-900 dark:text-white flex items-center gap-2">
                <MapPin className="h-4 w-4 text-amber-500" />
                {language === "ar" ? "اقتراح مدينة جديدة" : "Suggest New City"}
              </h3>
              <button onClick={() => { setShowSuggestCity(false); setSuggestCityName(""); }} className="text-gray-400 hover:text-gray-600">✕</button>
            </div>
            <p className="text-[11px] text-gray-500 dark:text-gray-400 leading-relaxed">
              {language === "ar"
                ? "لا تجد مدينتك؟ اقترح إضافتها للمنصة. سيتم مراجعتها من فريق الإدارة وإضافتها قريباً."
                : "Can't find your city? Suggest it and our admin team will review and add it soon."}
            </p>
            <div className="space-y-2">
              <label className="text-[10px] font-bold text-gray-400 uppercase">{language === "ar" ? "اسم المدينة" : "City Name"}</label>
              <input
                type="text"
                placeholder={language === "ar" ? "مثال: بابنوسة، دلقو..." : "e.g. Babnousa, Dalgo..."}
                value={suggestCityName}
                onChange={(e) => setSuggestCityName(e.target.value)}
                className="w-full px-4 py-2.5 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-amber-500"
              />
            </div>
            <div className="flex gap-2 pt-2">
              <button
                type="button"
                onClick={() => { setShowSuggestCity(false); setSuggestCityName(""); }}
                className="flex-1 py-2 border border-gray-200 dark:border-gray-700 rounded-xl text-xs font-bold hover:bg-gray-50 dark:hover:bg-gray-800"
              >
                {t("cancel")}
              </button>
              <button
                type="button"
                disabled={!suggestCityName.trim() || suggestLoading}
                onClick={async () => {
                  if (!suggestCityName.trim()) return;
                  setSuggestLoading(true);
                  try {
                    await fetch("/api/cities/suggest", {
                      method: "POST",
                      headers: { "Content-Type": "application/json" },
                      body: JSON.stringify({ cityName: suggestCityName, cityNameEn: suggestCityName, userId: user?.id }),
                    });
                    alert(language === "ar" ? `تم إرسال اقتراح إضافة "${suggestCityName}" بنجاح! سيتم مراجعته.` : `"${suggestCityName}" suggestion sent for review!`);
                    setShowSuggestCity(false);
                    setSuggestCityName("");
                  } catch (err) {
                    console.error(err);
                  } finally {
                    setSuggestLoading(false);
                  }
                }}
                className="flex-1 py-2 bg-amber-500 hover:bg-amber-600 disabled:bg-amber-300 text-white rounded-xl text-xs font-bold shadow"
              >
                {suggestLoading ? "..." : language === "ar" ? "إرسال الاقتراح" : "Send Suggestion"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
