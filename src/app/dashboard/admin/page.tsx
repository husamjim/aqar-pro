"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useLanguage } from "@/context/LanguageContext";
import { useAuth } from "@/context/AuthContext";
import {
  Users,
  Building,
  MapPin,
  BarChart3,
  CheckCircle,
  XCircle,
  UserCheck,
  UserX,
  Trash2,
  Plus,
  Shield,
  Search,
  Check,
  AlertCircle,
  Activity,
  Layers,
  ChevronRight,
  ChevronLeft,
  DollarSign,
  LogOut,
  Home,
  Menu,
  X,
  Sparkles
} from "lucide-react";

interface User {
  id: string;
  email: string;
  name: string;
  phone: string | null;
  role: string;
  isVerified: boolean;
  badgeType: string;
  subscription: string;
  createdAt: string;
}

interface Property {
  id: string;
  title: string;
  titleEn: string;
  price: number;
  type: string;
  status: string;
  isApproved: boolean;
  city: string;
  region: string;
  createdAt: string;
  owner: {
    name: string;
    email: string;
  };
}

interface CityRegion {
  id: string;
  cityName: string;
  cityNameEn: string;
  regions: string; // JSON string of string[]
}

export default function AdminPanel() {
  const { language, t } = useLanguage();
  const { user: currentUser, logout } = useAuth();
  const router = useRouter();

  const [activeTab, setActiveTab] = useState<"users" | "properties" | "cities" | "analytics">("users");
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [users, setUsers] = useState<User[]>([]);
  const [properties, setProperties] = useState<Property[]>([]);
  const [cities, setCities] = useState<CityRegion[]>([]);
  const [loading, setLoading] = useState(true);

  // Search/Filter states
  const [userSearch, setUserSearch] = useState("");
  const [propertyFilter, setPropertyFilter] = useState<"all" | "approved" | "pending">("all");

  // City CRUD form state
  const [showCityModal, setShowCityModal] = useState(false);
  const [editingCity, setEditingCity] = useState<CityRegion | null>(null);
  const [cityNameAr, setCityNameAr] = useState("");
  const [cityNameEn, setCityNameEn] = useState("");
  const [regionsInput, setRegionsInput] = useState("");

  // Database Backup management state
  const [backups, setBackups] = useState<any[]>([]);
  const [creatingBackup, setCreatingBackup] = useState(false);
  const [restoringBackup, setRestoringBackup] = useState<string | null>(null);

  // User Creation Modal State
  const [showUserModal, setShowUserModal] = useState(false);
  const [userFormName, setUserFormName] = useState("");
  const [userFormEmail, setUserFormEmail] = useState("");
  const [userFormPassword, setUserFormPassword] = useState("");
  const [userFormPhone, setUserFormPhone] = useState("");
  const [userFormRole, setUserFormRole] = useState("OWNER");
  const [userFormCity, setUserFormCity] = useState("الخرطوم");
  const [userFormBadge, setUserFormBadge] = useState("NONE");
  const [userFormSub, setUserFormSub] = useState("FREE");

  // Maintenance state
  const [maintenanceActive, setMaintenanceActive] = useState(false);

  const openAddUser = () => {
    setUserFormName("");
    setUserFormEmail("");
    setUserFormPassword("");
    setUserFormPhone("");
    setUserFormRole("OWNER");
    setUserFormCity("الخرطوم");
    setUserFormBadge("NONE");
    setUserFormSub("FREE");
    setShowUserModal(true);
  };

  const handleSaveUser = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!userFormName || !userFormEmail || !userFormPassword) return;

    try {
      const res = await fetch("/api/auth/users", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: userFormName,
          email: userFormEmail,
          password: userFormPassword,
          phone: userFormPhone || null,
          role: userFormRole,
          city: userFormCity,
          badgeType: userFormBadge,
          subscription: userFormSub,
        }),
      });

      if (res.ok) {
        alert(language === "ar" ? "تم إنشاء الحساب بنجاح!" : "User account created successfully!");
        setShowUserModal(false);
        fetchData();
      } else {
        const data = await res.json();
        alert(language === "ar" ? `فشل إنشاء الحساب: ${data.error}` : `Failed: ${data.error}`);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleToggleMaintenanceMode = async () => {
    try {
      const targetState = !maintenanceActive;
      const res = await fetch("/api/admin/maintenance", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ active: targetState }),
      });
      if (res.ok) {
        setMaintenanceActive(targetState);
        alert(language === "ar" ? "تم تحديث وضع صيانة النظام بنجاح!" : "System maintenance mode updated successfully!");
      }
    } catch (err) {
      console.error(err);
    }
  };

  const fetchBackups = async () => {
    try {
      const res = await fetch("/api/admin/backup");
      if (res.ok) {
        const data = await res.json();
        setBackups(data.backups || []);
      }
    } catch (err) {
      console.error("Failed to fetch backups:", err);
    }
  };

  const handleCreateBackup = async () => {
    setCreatingBackup(true);
    try {
      const res = await fetch("/api/admin/backup", { method: "POST" });
      if (res.ok) {
        alert(language === "ar" ? "تم إنشاء النسخة الاحتياطية بنجاح!" : "Backup created successfully!");
        fetchBackups();
      } else {
        alert(language === "ar" ? "فشل إنشاء النسخة الاحتياطية" : "Backup creation failed");
      }
    } catch (err) {
      console.error(err);
    } finally {
      setCreatingBackup(false);
    }
  };

  const handleRestoreBackup = async (filename: string) => {
    if (!confirm(language === "ar" ? `هل أنت متأكد من استعادة قاعدة البيانات من الملف (${filename})؟ سيتم مسح وتجاوز البيانات الحالية بالكامل!` : `Are you sure you want to restore the database from (${filename})? This will overwrite current data!`)) return;
    
    setRestoringBackup(filename);
    try {
      const res = await fetch("/api/admin/backup", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ filename }),
      });
      if (res.ok) {
        alert(language === "ar" ? "تم استعادة قاعدة البيانات بنجاح! سيتم تحديث الصفحة الآن." : "Database restored successfully! Reloading page.");
        window.location.reload();
      } else {
        alert(language === "ar" ? "فشلت عملية الاستعادة" : "Restore failed");
      }
    } catch (err) {
      console.error(err);
    } finally {
      setRestoringBackup(null);
    }
  };

  const handleDeleteBackup = async (filename: string) => {
    if (!confirm(language === "ar" ? "هل تريد حذف ملف النسخ الاحتياطي هذا نهائياً؟" : "Are you sure you want to delete this backup permanently?")) return;

    try {
      const res = await fetch(`/api/admin/backup?filename=${filename}`, { method: "DELETE" });
      if (res.ok) {
        setBackups((prev) => prev.filter((b) => b.filename !== filename));
        alert(language === "ar" ? "تم الحذف بنجاح" : "Deleted successfully");
      }
    } catch (err) {
      console.error(err);
    }
  };

  const fetchData = async () => {
    setLoading(true);
    try {
      // 1. Fetch Users
      const usersRes = await fetch("/api/auth/users");
      if (usersRes.ok) {
        const usersData = await usersRes.json();
        setUsers(usersData.users);
      }

      // 2. Fetch all properties (including unapproved)
      const propRes = await fetch("/api/properties?approved=all");
      if (propRes.ok) {
        const propData = await propRes.json();
        setProperties(propData.properties);
      }

      // 3. Fetch Cities
      const citiesRes = await fetch("/api/cities");
      if (citiesRes.ok) {
        const citiesData = await citiesRes.json();
        setCities(citiesData.cities);
      }

      // 4. Fetch backups
      await fetchBackups();

      // 5. Fetch maintenance state
      const maintRes = await fetch("/api/admin/maintenance");
      if (maintRes.ok) {
        const maintData = await maintRes.json();
        setMaintenanceActive(maintData.active);
      }
    } catch (err) {
      console.error("Failed to load admin data", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (currentUser && currentUser.role === "ADMIN") {
      fetchData();
    }
  }, [currentUser]);

  // Auth Guard
  if (!currentUser || currentUser.role !== "ADMIN") {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-955 text-red-500 font-bold p-4">
        <div className="text-center max-w-md space-y-4 bg-gray-900 border border-gray-800 rounded-3xl p-8 shadow-2xl">
          <AlertCircle className="h-16 w-16 mx-auto text-rose-500" />
          <h2 className="text-xl">
            {language === "ar" ? "وصول غير مصرح به!" : "Unauthorized Access!"}
          </h2>
          <p className="text-xs text-gray-500 leading-relaxed">
            {language === "ar"
              ? "يجب تسجيل الدخول كمدير نظام (Admin) لعرض هذه لوحة التحكم."
              : "You must be logged in as an Administrator to view this control panel."}
          </p>
          <Link
            href="/"
            className="inline-block px-6 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold transition-all shadow-md shadow-blue-600/20"
          >
            {language === "ar" ? "العودة للرئيسية" : "Go to Home"}
          </Link>
        </div>
      </div>
    );
  }

  // --- USER HANDLERS ---
  const handleToggleVerifyUser = async (userId: string, currentStatus: boolean) => {
    try {
      const res = await fetch("/api/auth/users", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: userId, isVerified: !currentStatus }),
      });
      if (res.ok) {
        setUsers((prev) =>
          prev.map((u) => (u.id === userId ? { ...u, isVerified: !currentStatus } : u))
        );
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleUpdateBadge = async (userId: string, badgeType: string) => {
    try {
      const res = await fetch("/api/auth/users", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: userId, badgeType }),
      });
      if (res.ok) {
        setUsers((prev) => prev.map((u) => (u.id === userId ? { ...u, badgeType } : u)));
        alert(t("success"));
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleBanUser = async (userId: string) => {
    if (!confirm(language === "ar" ? "هل أنت متأكد من حظر وحذف هذا الحساب نهائياً؟ ستُحذف جميع إعلاناته ومواعيده." : "Are you sure you want to ban/delete this user? All listings and appointments will be purged.")) return;

    try {
      const res = await fetch(`/api/auth/users?id=${userId}`, { method: "DELETE" });
      if (res.ok) {
        setUsers((prev) => prev.filter((u) => u.id !== userId));
        // Also filter out deleted properties locally
        setProperties((prev) => prev.filter((p) => p.owner.email !== users.find(u => u.id === userId)?.email));
        alert(t("success"));
      }
    } catch (err) {
      console.error(err);
    }
  };

  // --- PROPERTY HANDLERS ---
  const handleApproveProperty = async (propertyId: string, isApproved: boolean) => {
    try {
      const res = await fetch(`/api/properties/${propertyId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isApproved }),
      });
      if (res.ok) {
        setProperties((prev) =>
          prev.map((p) => (p.id === propertyId ? { ...p, isApproved } : p))
        );
        alert(t("success"));
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteProperty = async (propertyId: string) => {
    if (!confirm(language === "ar" ? "هل أنت متأكد من حذف هذا الإعلان نهائياً؟" : "Are you sure you want to delete this listing permanently?")) return;

    try {
      const res = await fetch(`/api/properties/${propertyId}`, { method: "DELETE" });
      if (res.ok) {
        setProperties((prev) => prev.filter((p) => p.id !== propertyId));
        alert(t("success"));
      }
    } catch (err) {
      console.error(err);
    }
  };

  // --- CITY CRUD HANDLERS ---
  const handleSaveCity = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!cityNameAr || !cityNameEn) return;

    const regionsArray = regionsInput
      .split(",")
      .map((r) => r.trim())
      .filter((r) => r.length > 0);

    try {
      if (editingCity) {
        // Update
        const res = await fetch("/api/cities", {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            id: editingCity.id,
            cityName: cityNameAr,
            cityNameEn,
            regions: regionsArray,
          }),
        });

        if (res.ok) {
          fetchData();
          setShowCityModal(false);
          setEditingCity(null);
          alert(t("success"));
        }
      } else {
        // Create
        const res = await fetch("/api/cities", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            cityName: cityNameAr,
            cityNameEn,
            regions: regionsArray,
          }),
        });

        if (res.ok) {
          fetchData();
          setShowCityModal(false);
          alert(t("success"));
        }
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteCity = async (cityId: string) => {
    if (!confirm(language === "ar" ? "هل أنت متأكد من حذف هذه المدينة بالكامل؟" : "Are you sure you want to delete this city and all subregions?")) return;

    try {
      const res = await fetch(`/api/cities?id=${cityId}`, { method: "DELETE" });
      if (res.ok) {
        setCities((prev) => prev.filter((c) => c.id !== cityId));
        alert(t("success"));
      }
    } catch (err) {
      console.error(err);
    }
  };

  const openEditCity = (city: CityRegion) => {
    setEditingCity(city);
    setCityNameAr(city.cityName);
    setCityNameEn(city.cityNameEn);
    setRegionsInput(JSON.parse(city.regions || "[]").join(", "));
    setShowCityModal(true);
  };

  const openAddCity = () => {
    setEditingCity(null);
    setCityNameAr("");
    setCityNameEn("");
    setRegionsInput("");
    setShowCityModal(true);
  };

  // --- FILTERED ITERATORS ---
  const filteredUsers = users.filter(
    (u) =>
      u.name.toLowerCase().includes(userSearch.toLowerCase()) ||
      u.email.toLowerCase().includes(userSearch.toLowerCase()) ||
      (u.phone && u.phone.includes(userSearch))
  );

  const filteredProperties = properties.filter((p) => {
    if (propertyFilter === "approved") return p.isApproved;
    if (propertyFilter === "pending") return !p.isApproved;
    return true;
  });

  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-gray-955 text-gray-100 font-sans w-full">
      {/* Mobile Top Header */}
      <div className="md:hidden flex items-center justify-between px-4 py-3 bg-gray-900 border-b border-gray-800 w-full">
        <div className="flex items-center gap-2">
          <Sparkles className="h-5 w-5 text-blue-500 animate-pulse" />
          <span className="font-bold text-blue-400">AqarPro Admin</span>
        </div>
        <button
          onClick={() => setMobileSidebarOpen(!mobileSidebarOpen)}
          className="p-2 text-gray-450 hover:text-white rounded-lg focus:outline-none"
        >
          {mobileSidebarOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Sidebar Drawer Container */}
      <aside
        className={`fixed inset-y-0 z-50 flex flex-col w-64 bg-gray-900 border-r border-gray-800 p-5 transform transition-transform duration-300 md:relative md:translate-x-0 ${
          mobileSidebarOpen
            ? "translate-x-0"
            : "rtl:translate-x-full ltr:-translate-x-full md:translate-x-0"
        } ${
          language === "ar" ? "right-0 border-l border-r-0" : "left-0 border-r border-l-0"
        }`}
      >
        <div className="flex flex-col h-full justify-between">
          <div className="space-y-6">
            {/* Brand Logo */}
            <div className="flex items-center gap-2 px-2 py-1">
              <Shield className="h-6 w-6 text-blue-500" />
              <span className="font-extrabold text-lg tracking-tight bg-gradient-to-r from-blue-400 to-indigo-400 bg-clip-text text-transparent">
                AqarPro Admin
              </span>
            </div>

            {/* Profile Summary Card */}
            <div className="p-3.5 bg-gray-950/60 rounded-xl border border-gray-800/80 flex items-center gap-3">
              <div className="h-10 w-10 rounded-full bg-blue-600/10 border border-blue-500/20 flex items-center justify-center text-blue-400 font-bold">
                AD
              </div>
              <div className="truncate">
                <div className="font-bold text-xs text-white truncate">{currentUser?.name}</div>
                <div className="text-[10px] text-blue-400 font-semibold mt-0.5">
                  {language === "ar" ? "مدير النظام" : "System Administrator"}
                </div>
              </div>
            </div>

            {/* Nav Links */}
            <nav className="space-y-1">
              <button
                onClick={() => {
                  setActiveTab("users");
                  setMobileSidebarOpen(false);
                }}
                className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-xs font-semibold transition-all text-right rtl:text-right ${
                  activeTab === "users"
                    ? "bg-blue-600 text-white shadow-lg shadow-blue-600/15"
                    : "text-gray-400 hover:text-white hover:bg-gray-850"
                }`}
              >
                <Users className="h-4.5 w-4.5" />
                <span>{language === "ar" ? "المستخدمين والتوثيق" : "Users & Badging"}</span>
              </button>

              <button
                onClick={() => {
                  setActiveTab("properties");
                  setMobileSidebarOpen(false);
                }}
                className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-xs font-semibold transition-all text-right rtl:text-right ${
                  activeTab === "properties"
                    ? "bg-blue-600 text-white shadow-lg shadow-blue-600/15"
                    : "text-gray-400 hover:text-white hover:bg-gray-850"
                }`}
              >
                <Building className="h-4.5 w-4.5" />
                <span>{language === "ar" ? "مراجعة إعلانات العقارات" : "Listings Review"}</span>
              </button>

              <button
                onClick={() => {
                  setActiveTab("cities");
                  setMobileSidebarOpen(false);
                }}
                className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-xs font-semibold transition-all text-right rtl:text-right ${
                  activeTab === "cities"
                    ? "bg-blue-600 text-white shadow-lg shadow-blue-600/15"
                    : "text-gray-400 hover:text-white hover:bg-gray-850"
                }`}
              >
                <MapPin className="h-4.5 w-4.5" />
                <span>{language === "ar" ? "تهيئة المدن والمناطق" : "Cities & Regions"}</span>
              </button>

              <button
                onClick={() => {
                  setActiveTab("analytics");
                  setMobileSidebarOpen(false);
                }}
                className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-xs font-semibold transition-all text-right rtl:text-right ${
                  activeTab === "analytics"
                    ? "bg-blue-600 text-white shadow-lg shadow-blue-600/15"
                    : "text-gray-400 hover:text-white hover:bg-gray-855"
                }`}
              >
                <BarChart3 className="h-4.5 w-4.5" />
                <span>{language === "ar" ? "التحليلات والمؤشرات" : "Analytics & Logs"}</span>
              </button>
            </nav>
          </div>

          {/* Sidebar Footer Controls */}
          <div className="space-y-2 pt-4 border-t border-gray-800">
            <Link
              href="/"
              className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-semibold text-gray-400 hover:text-white hover:bg-gray-850 transition-all text-right rtl:text-right"
            >
              <Home className="h-4 w-4" />
              <span>{language === "ar" ? "عرض الموقع العام" : "Go to Main Portal"}</span>
            </Link>

            <button
              onClick={() => {
                logout();
                router.push("/");
              }}
              className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-semibold text-red-400 hover:text-red-300 hover:bg-red-950/20 transition-all text-right rtl:text-right"
            >
              <LogOut className="h-4 w-4" />
              <span>{t("logout")}</span>
            </button>
          </div>
        </div>
      </aside>

      {/* Sidebar Overlay (Mobile only) */}
      {mobileSidebarOpen && (
        <div
          onClick={() => setMobileSidebarOpen(false)}
          className="fixed inset-0 z-40 bg-black/60 backdrop-blur-xs md:hidden"
        />
      )}

      {/* Main View Area */}
      <main className="flex-1 overflow-y-auto px-4 py-6 md:p-8 space-y-8 max-w-7xl mx-auto w-full">
        {/* Dynamic header depending on the active tab */}
        <div className="border-b border-gray-850 pb-4 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h1 className="text-xl sm:text-2xl font-black text-white flex items-center gap-2">
              {activeTab === "users" && <Users className="h-6 w-6 text-blue-500" />}
              {activeTab === "properties" && <Building className="h-6 w-6 text-blue-500" />}
              {activeTab === "cities" && <MapPin className="h-6 w-6 text-blue-500" />}
              {activeTab === "analytics" && <BarChart3 className="h-6 w-6 text-blue-500" />}
              <span>
                {activeTab === "users" && (language === "ar" ? "إدارة المستخدمين وشارات التوثيق" : "Users Management & Verification")}
                {activeTab === "properties" && (language === "ar" ? "اعتماد ومراجعة العقارات المدرجة" : "Property Listings Approval")}
                {activeTab === "cities" && (language === "ar" ? "إعداد الهياكل الجغرافية للمدن" : "Geographic Cities & Regions Settings")}
                {activeTab === "analytics" && (language === "ar" ? "التحليلات ومؤشرات الأداء" : "Platform Analytics & Insights")}
              </span>
            </h1>
            <p className="text-[11px] text-gray-400 mt-1">
              {activeTab === "users" && (language === "ar" ? "تحكم بصلاحيات المستخدمين، ترقية الاشتراكات وتوثيق الحسابات بمختلف الشارات المتاحة." : "View registered accounts, verify brokerage rights, and set trust badges.")}
              {activeTab === "properties" && (language === "ar" ? "راجع تفاصيل العقارات المرفوعة من الملاك، اعتمدها للنشر العام أو احذف المخالف منها." : "Review submitted real estate details, approve them for public indexing or remove them.")}
              {activeTab === "cities" && (language === "ar" ? "أضف المدن ووزّع الأحياء لتسهيل عملية الفلترة والبحث للعملاء." : "Define supported locations, cities, and neighborhoods to power search filters.")}
              {activeTab === "analytics" && (language === "ar" ? "تتبع نمو الاشتراكات، الإحصائيات المالية المخططة وسجل الأنشطة البرمجية للموقع." : "Monitor platform activity streams, simulated subscription revenues, and logs.")}
            </p>
          </div>

          <div className="flex gap-2 items-center">
            {activeTab === "users" && (
              <button
                onClick={openAddUser}
                className="px-3.5 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 shadow-sm"
              >
                <Plus className="h-4 w-4" />
                <span>{language === "ar" ? "إضافة حساب جديد" : "Add New Account"}</span>
              </button>
            )}
            <button
              onClick={fetchData}
              className="px-3.5 py-2 bg-gray-900 hover:bg-gray-800 text-gray-200 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 border border-gray-800 shadow-sm"
            >
              <span>{language === "ar" ? "تحديث البيانات" : "Reload Data"}</span>
            </button>
          </div>
        </div>

        {/* Overview Counters */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="p-4 rounded-xl border border-gray-855 bg-gray-900/40">
            <div className="flex justify-between items-center text-gray-400">
              <span className="text-[10px] font-bold uppercase">{language === "ar" ? "إجمالي الحسابات" : "Total Users"}</span>
              <Users className="h-4 w-4" />
            </div>
            <div className="text-xl font-black text-white mt-1">{users.length}</div>
          </div>

          <div className="p-4 rounded-xl border border-gray-855 bg-gray-900/40">
            <div className="flex justify-between items-center text-gray-400">
              <span className="text-[10px] font-bold uppercase">{language === "ar" ? "إجمالي العقارات" : "Total Listings"}</span>
              <Building className="h-4 w-4" />
            </div>
            <div className="text-xl font-black text-white mt-1">{properties.length}</div>
          </div>

          <div className="p-4 rounded-xl border border-amber-900/40 bg-amber-955/10">
            <div className="flex justify-between items-center text-amber-400">
              <span className="text-[10px] font-bold uppercase">{language === "ar" ? "إعلانات معلقة" : "Pending Review"}</span>
              <Building className="h-4 w-4 text-amber-500" />
            </div>
            <div className="text-xl font-black text-amber-400 mt-1">
              {properties.filter((p) => !p.isApproved).length}
            </div>
          </div>

          <div className="p-4 rounded-xl border border-gray-855 bg-gray-900/40">
            <div className="flex justify-between items-center text-gray-400">
              <span className="text-[10px] font-bold uppercase">{language === "ar" ? "المدن المدعومة" : "Active Cities"}</span>
              <MapPin className="h-4 w-4" />
            </div>
            <div className="text-xl font-black text-white mt-1">{cities.length}</div>
          </div>
        </div>

        {/* Tab Panels */}
        {loading ? (
          <div className="text-center py-20 text-xs text-gray-400">{t("loading")}</div>
        ) : (
          <div className="space-y-6">
            {/* TAB 1: USERS */}
            {activeTab === "users" && (
              <div className="space-y-4">
                <div className="flex justify-between items-center gap-4 bg-gray-900/25 p-3 rounded-xl border border-gray-855">
                  <div className="relative flex-1 max-w-sm">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-500" />
                    <input
                      type="text"
                      placeholder={language === "ar" ? "ابحث بالاسم، البريد أو رقم الجوال..." : "Search by name, email or phone..."}
                      value={userSearch}
                      onChange={(e) => setUserSearch(e.target.value)}
                      className="w-full pl-9 pr-4 py-2 bg-gray-900 border border-gray-800 rounded-lg text-xs focus:outline-none focus:ring-2 focus:ring-blue-500 text-white"
                    />
                  </div>
                  <span className="text-[10px] text-gray-450">{filteredUsers.length} مستخدمين مطابقين للبحث</span>
                </div>

                <div className="bg-gray-900/30 border border-gray-855 rounded-2xl overflow-x-auto shadow-sm">
                  <table className="w-full text-xs text-left rtl:text-right">
                    <thead className="bg-gray-950 text-gray-450 uppercase font-semibold text-[10px]">
                      <tr>
                        <th className="px-5 py-3.5">{language === "ar" ? "الاسم والبريد" : "User Info"}</th>
                        <th className="px-5 py-3.5">{language === "ar" ? "نوع الحساب" : "Role"}</th>
                        <th className="px-5 py-3.5">{language === "ar" ? "الاشتراك" : "Subscription"}</th>
                        <th className="px-5 py-3.5">{language === "ar" ? "التوثيق" : "Verification"}</th>
                        <th className="px-5 py-3.5">{language === "ar" ? "شارة الحساب" : "Verify Badge"}</th>
                        <th className="px-5 py-3.5 text-center">{language === "ar" ? "إجراءات" : "Actions"}</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-855">
                      {filteredUsers.map((u) => (
                        <tr key={u.id} className="hover:bg-gray-800/10">
                          <td className="px-5 py-4">
                            <div className="font-bold text-white">{u.name}</div>
                            <div className="text-gray-400 font-mono text-[10px] mt-0.5">{u.email}</div>
                            {u.phone && <div className="text-gray-500 text-[10px] font-mono mt-0.2">{u.phone}</div>}
                          </td>
                          <td className="px-5 py-4">
                            <span className={`px-2 py-0.5 rounded-full text-[9px] font-bold ${
                              u.role === "ADMIN" ? "bg-red-955/40 text-red-350 border border-red-900/30" :
                              u.role === "OWNER" ? "bg-blue-955/40 text-blue-350 border border-blue-900/30" :
                              "bg-gray-850 text-gray-400 border border-gray-800/35"
                            }`}>
                              {u.role}
                            </span>
                          </td>
                          <td className="px-5 py-4 font-mono font-bold text-gray-300">{u.subscription}</td>
                          <td className="px-5 py-4">
                            <button
                              onClick={() => handleToggleVerifyUser(u.id, u.isVerified)}
                              className={`px-3 py-1 rounded-full text-[10px] font-bold transition-all ${
                                u.isVerified
                                  ? "bg-emerald-955/40 text-emerald-355 border border-emerald-900/40"
                                  : "bg-rose-955/20 text-rose-400 border border-rose-900/35"
                              }`}
                            >
                              {u.isVerified ? (language === "ar" ? "مؤكد" : "Verified") : (language === "ar" ? "غير مؤكد" : "Not Verified")}
                            </button>
                          </td>
                          <td className="px-5 py-4">
                            <select
                              value={u.badgeType}
                              onChange={(e) => handleUpdateBadge(u.id, e.target.value)}
                              className="bg-gray-900 border border-gray-800 p-1.5 rounded text-[11px] focus:outline-none text-gray-350"
                              disabled={u.role === "ADMIN"}
                            >
                              <option value="NONE">{language === "ar" ? "بدون شارة" : "No Badge"}</option>
                              <option value="VERIFIED_OWNER">{language === "ar" ? "مالك موثق" : "Verified Owner"}</option>
                              <option value="VERIFIED_BROKER">{language === "ar" ? "وسيط معتمد" : "Verified Broker"}</option>
                              <option value="VERIFIED_OFFICE">{language === "ar" ? "مكتب مرخص" : "Licensed Office"}</option>
                            </select>
                          </td>
                          <td className="px-5 py-4 text-center">
                            <button
                              onClick={() => handleBanUser(u.id)}
                              disabled={u.role === "ADMIN"}
                              className="p-1.5 text-rose-400 hover:text-rose-350 hover:bg-rose-955/20 rounded-lg transition-colors disabled:opacity-30"
                              title={language === "ar" ? "حظر وحذف الحساب" : "Ban Account"}
                            >
                              <UserX className="h-4.5 w-4.5" />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* TAB 2: PROPERTIES REVIEW */}
            {activeTab === "properties" && (
              <div className="space-y-4">
                {/* Review Filters */}
                <div className="flex gap-2 bg-gray-900/25 p-3 rounded-xl border border-gray-855">
                  <button
                    onClick={() => setPropertyFilter("all")}
                    className={`px-4 py-1.5 rounded-lg text-xs font-bold transition-all ${
                      propertyFilter === "all" ? "bg-blue-600 text-white" : "bg-gray-900 text-gray-400 hover:bg-gray-800"
                    }`}
                  >
                    {language === "ar" ? "الكل" : "All Listings"}
                  </button>
                  <button
                    onClick={() => setPropertyFilter("pending")}
                    className={`px-4 py-1.5 rounded-lg text-xs font-bold transition-all ${
                      propertyFilter === "pending" ? "bg-amber-600 text-white" : "bg-gray-900 text-gray-400 hover:bg-gray-800"
                    }`}
                  >
                    {language === "ar" ? "قيد الانتظار فقط" : "Pending Review"}
                  </button>
                  <button
                    onClick={() => setPropertyFilter("approved")}
                    className={`px-4 py-1.5 rounded-lg text-xs font-bold transition-all ${
                      propertyFilter === "approved" ? "bg-emerald-600 text-white" : "bg-gray-900 text-gray-400 hover:bg-gray-800"
                    }`}
                  >
                    {language === "ar" ? "المعتمدة فقط" : "Approved Only"}
                  </button>
                </div>

                {filteredProperties.length === 0 ? (
                  <div className="text-center py-20 bg-gray-900/40 border border-gray-855 rounded-2xl text-gray-505 text-xs">
                    لا توجد إعلانات مطابقة للتصفية المحددة.
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {filteredProperties.map((prop) => (
                      <div
                        key={prop.id}
                        className="p-4 bg-gray-900 border border-gray-855 rounded-xl flex flex-col justify-between shadow-sm space-y-4"
                      >
                        <div className="space-y-1.5">
                          <div className="flex justify-between items-start">
                            <span className={`px-2 py-0.5 rounded text-[8px] font-bold uppercase ${
                              prop.isApproved
                                ? "bg-emerald-955/45 text-emerald-355 border border-emerald-900/40"
                                : "bg-amber-955/20 text-amber-400 border border-amber-900/35"
                            }`}>
                              {prop.isApproved ? (language === "ar" ? "معتمد وموثوق" : "Approved") : (language === "ar" ? "بانتظار الموافقة" : "Pending Approval")}
                            </span>
                            <span className="text-[10px] font-mono text-blue-400 font-bold">
                              {prop.price.toLocaleString()} SDG
                            </span>
                          </div>

                          <h4 className="font-extrabold text-xs text-white line-clamp-1">
                            {language === "ar" ? prop.title : prop.titleEn}
                          </h4>

                          <div className="text-[10px] text-gray-400 space-y-0.5">
                            <p>📍 {prop.city}، {prop.region} | {prop.type} ({prop.status})</p>
                            <p>👤 المعلن: {prop.owner.name} ({prop.owner.email})</p>
                            <p className="font-mono text-[9px] text-gray-500">📅 تاريخ النشر: {new Date(prop.createdAt).toLocaleDateString()}</p>
                          </div>
                        </div>

                        {/* Approval controls */}
                        <div className="flex gap-2 pt-2 border-t border-gray-800">
                          {!prop.isApproved ? (
                            <button
                              onClick={() => handleApproveProperty(prop.id, true)}
                              className="flex-1 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded text-[10px] font-bold shadow flex items-center justify-center gap-1 transition-all"
                            >
                              <CheckCircle className="h-3.5 w-3.5" />
                              <span>موافقة وإعلان</span>
                            </button>
                          ) : (
                            <button
                              onClick={() => handleApproveProperty(prop.id, false)}
                              className="flex-1 py-1.5 bg-amber-600 hover:bg-amber-700 text-white rounded text-[10px] font-bold shadow flex items-center justify-center gap-1 transition-all"
                            >
                              <XCircle className="h-3.5 w-3.5" />
                              <span>سحب الاعتماد</span>
                            </button>
                          )}
                          <button
                            onClick={() => handleDeleteProperty(prop.id)}
                            className="px-3 py-1.5 border border-red-900 text-red-400 hover:bg-red-955/20 rounded text-[10px] font-bold flex items-center justify-center gap-1 transition-all"
                            title="حذف نهائي"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* TAB 3: CITIES AND REGIONS CONFIG */}
            {activeTab === "cities" && (
              <div className="space-y-4">
                <div className="flex justify-between items-center bg-gray-900/20 p-3 rounded-xl border border-gray-855">
                  <span className="text-xs font-bold text-gray-400">إدارة البنية الجغرافية وتصفية الفلاتر</span>
                  <button
                    onClick={openAddCity}
                    className="px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-bold shadow flex items-center gap-1 transition-all"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    <span>{language === "ar" ? "إضافة مدينة جديدة" : "Add City"}</span>
                  </button>
                </div>

                <div className="bg-gray-900/30 border border-gray-855 rounded-2xl overflow-hidden shadow-sm">
                  <table className="w-full text-xs text-left rtl:text-right">
                    <thead className="bg-gray-950 text-gray-450 uppercase font-semibold text-[10px]">
                      <tr>
                        <th className="px-5 py-3.5">المدينة (عربي)</th>
                        <th className="px-5 py-3.5">City Name (English)</th>
                        <th className="px-5 py-3.5">الأحياء / المناطق الفرعية</th>
                        <th className="px-5 py-3.5 text-center">{language === "ar" ? "إجراءات" : "Actions"}</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-855">
                      {cities.map((city) => {
                        const regions: string[] = JSON.parse(city.regions || "[]");
                        return (
                          <tr key={city.id} className="hover:bg-gray-800/10">
                            <td className="px-5 py-4 font-bold text-white">{city.cityName}</td>
                            <td className="px-5 py-4 font-mono font-semibold text-gray-300">{city.cityNameEn}</td>
                            <td className="px-5 py-4">
                              <div className="flex flex-wrap gap-1 max-w-lg">
                                {regions.map((r, idx) => (
                                  <span key={idx} className="bg-gray-850 text-gray-400 px-1.5 py-0.5 rounded text-[10px]">
                                    {r}
                                  </span>
                                ))}
                                {regions.length === 0 && <span className="text-gray-500 italic">لا توجد مناطق مدرجة بعد</span>}
                              </div>
                            </td>
                            <td className="px-5 py-4 text-center">
                              <div className="flex gap-2 justify-center">
                                <button
                                  onClick={() => openEditCity(city)}
                                  className="px-2.5 py-1 bg-blue-955/40 text-blue-400 hover:bg-blue-900/35 border border-blue-900/30 rounded text-[10px] font-bold transition-all"
                                >
                                  تعديل
                                </button>
                                <button
                                  onClick={() => handleDeleteCity(city.id)}
                                  className="p-1.5 text-rose-450 hover:bg-rose-955/20 rounded transition-colors"
                                  title="حذف"
                                >
                                  <Trash2 className="h-4 w-4" />
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* TAB 4: PLATFORM ANALYTICS */}
            {activeTab === "analytics" && (
              <>
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                <div className="lg:col-span-8 space-y-6">
                  {/* Monthly Growth Graph */}
                  <div className="p-5 bg-gray-900 border border-gray-855 rounded-xl space-y-4">
                    <h3 className="font-extrabold text-sm text-white flex items-center gap-1.5">
                      <Activity className="h-4.5 w-4.5 text-blue-500" />
                      <span>معدل نمو الحسابات العقارية شهرياً (2026)</span>
                    </h3>

                    <div className="h-48 flex items-end justify-between gap-4 pt-6 border-b border-gray-855 px-2 font-mono text-[9px] text-gray-400">
                      <div className="flex-1 flex flex-col items-center gap-2">
                        <div className="w-full bg-blue-500/10 border border-blue-500/20 h-[30px] rounded-t relative group">
                          <span className="absolute -top-6 left-1/2 -translate-x-1/2 bg-black text-white px-1.5 py-0.5 rounded opacity-0 group-hover:opacity-100 transition-opacity">120</span>
                        </div>
                        <span>Jan</span>
                      </div>
                      <div className="flex-1 flex flex-col items-center gap-2">
                        <div className="w-full bg-blue-500/10 border border-blue-500/20 h-[45px] rounded-t relative group">
                          <span className="absolute -top-6 left-1/2 -translate-x-1/2 bg-black text-white px-1.5 py-0.5 rounded opacity-0 group-hover:opacity-100 transition-opacity">180</span>
                        </div>
                        <span>Feb</span>
                      </div>
                      <div className="flex-1 flex flex-col items-center gap-2">
                        <div className="w-full bg-blue-500/10 border border-blue-500/20 h-[68px] rounded-t relative group">
                          <span className="absolute -top-6 left-1/2 -translate-x-1/2 bg-black text-white px-1.5 py-0.5 rounded opacity-0 group-hover:opacity-100 transition-opacity">270</span>
                        </div>
                        <span>Mar</span>
                      </div>
                      <div className="flex-1 flex flex-col items-center gap-2">
                        <div className="w-full bg-blue-500/10 border border-blue-500/20 h-[85px] rounded-t relative group">
                          <span className="absolute -top-6 left-1/2 -translate-x-1/2 bg-black text-white px-1.5 py-0.5 rounded opacity-0 group-hover:opacity-100 transition-opacity">340</span>
                        </div>
                        <span>Apr</span>
                      </div>
                      <div className="flex-1 flex flex-col items-center gap-2">
                        <div className="w-full bg-blue-600 h-[120px] rounded-t relative group shadow-lg">
                          <span className="absolute -top-6 left-1/2 -translate-x-1/2 bg-black text-white px-1.5 py-0.5 rounded opacity-0 group-hover:opacity-100 transition-opacity">480</span>
                        </div>
                        <span>May</span>
                      </div>
                      <div className="flex-1 flex flex-col items-center gap-2">
                        <div className="w-full bg-blue-600 h-[145px] rounded-t relative group shadow-lg">
                          <span className="absolute -top-6 left-1/2 -translate-x-1/2 bg-black text-white px-1.5 py-0.5 rounded opacity-0 group-hover:opacity-100 transition-opacity">580</span>
                        </div>
                        <span>Jun</span>
                      </div>
                    </div>
                  </div>

                  {/* Revenue Distribution */}
                  <div className="p-5 bg-gray-900 border border-gray-855 rounded-xl space-y-4">
                    <h3 className="font-extrabold text-sm text-white">توزيع عوائد الاشتراكات الشهرية</h3>

                    <div className="space-y-3">
                      <div>
                        <div className="flex justify-between text-[11px] font-bold text-gray-400 mb-1">
                          <span>مكاتب عقارية (Office Subscription - 499 SDG/mo)</span>
                          <span className="font-mono text-emerald-450">55% (Est. 45,000 SDG)</span>
                        </div>
                        <div className="w-full h-2 bg-gray-855 rounded-full overflow-hidden">
                          <div className="bg-emerald-500 h-full rounded-full" style={{ width: "55%" }} />
                        </div>
                      </div>

                      <div>
                        <div className="flex justify-between text-[11px] font-bold text-gray-400 mb-1">
                          <span>ملاك متميزين (Pro Owners - 199 SDG/mo)</span>
                          <span className="font-mono text-blue-450">30% (Est. 24,000 SDG)</span>
                        </div>
                        <div className="w-full h-2 bg-gray-855 rounded-full overflow-hidden">
                          <div className="bg-blue-500 h-full rounded-full" style={{ width: "30%" }} />
                        </div>
                      </div>

                      <div>
                        <div className="flex justify-between text-[11px] font-bold text-gray-400 mb-1">
                          <span>شركات كبرى (Enterprise - Negotiated)</span>
                          <span className="font-mono text-purple-400">15% (Est. 12,000 SDG)</span>
                        </div>
                        <div className="w-full h-2 bg-gray-855 rounded-full overflow-hidden">
                          <div className="bg-purple-500 h-full rounded-full" style={{ width: "15%" }} />
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Activity Feed */}
                <div className="lg:col-span-4 p-5 bg-gray-900 border border-gray-855 rounded-xl space-y-4">
                  <h3 className="font-extrabold text-sm text-white flex items-center gap-1.5">
                    <Activity className="h-4 w-4 text-emerald-500 animate-pulse" />
                    <span>سجل الأنشطة الحية الفوري</span>
                  </h3>

                  <div className="space-y-3.5 max-h-[360px] overflow-y-auto pr-1 text-[11px] text-gray-300">
                    <div className="border-l-2 border-emerald-500 pl-3 py-0.5 rtl:border-l-0 rtl:border-r-2 rtl:pr-3">
                      <p className="font-semibold text-white">تم توثيق حساب مكتب الرياض العقاري</p>
                      <span className="text-[9px] text-gray-550 font-mono">منذ ثانيتين بواسطة Admin</span>
                    </div>

                    <div className="border-l-2 border-blue-500 pl-3 py-0.5 rtl:border-l-0 rtl:border-r-2 rtl:pr-3">
                      <p className="font-semibold text-white">تم إدراج شقة للإيجار - حي العليا</p>
                      <span className="text-[9px] text-gray-555 font-mono">منذ 5 دقائق بواسطة مكتب الرياض</span>
                    </div>

                    <div className="border-l-2 border-purple-500 pl-3 py-0.5 rtl:border-l-0 rtl:border-r-2 rtl:pr-3">
                      <p className="font-semibold text-white">تم حجز خدمة فحص فني لعقار</p>
                      <span className="text-[9px] text-gray-555 font-mono">منذ 15 دقيقة على فيلا الياسمين</span>
                    </div>

                    <div className="border-l-2 border-amber-500 pl-3 py-0.5 rtl:border-l-0 rtl:border-r-2 rtl:pr-3">
                      <p className="font-semibold text-white">تم التسجيل بنجاح - خالد الحربي</p>
                      <span className="text-[9px] text-gray-555 font-mono">منذ ساعة بواسطة Google Login</span>
                    </div>

                    <div className="border-l-2 border-gray-500 pl-3 py-0.5 rtl:border-l-0 rtl:border-r-2 rtl:pr-3">
                      <p className="font-semibold text-white">حجز موعد معاينة - فيلا الياسمين</p>
                      <span className="text-[9px] text-gray-555 font-mono">منذ ساعتين بواسطة سعد محمد</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Global System Maintenance Mode Control */}
              <div className="mt-8 p-5 bg-gray-900 border border-gray-855 rounded-xl space-y-4">
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                  <div>
                    <h3 className="font-extrabold text-sm text-white flex items-center gap-1.5">
                      <Shield className="h-4.5 w-4.5 text-amber-500" />
                      <span>وضع صيانة المنصة العام (Maintenance Mode)</span>
                    </h3>
                    <p className="text-[10px] text-gray-400 mt-1">
                      عند تفعيل وضع الصيانة، سيتم توجيه كافة الزوار العاديين لصفحة مغلقة، بينما يتمكن المدراء والموظفون فقط من تصفح المنصة لتجربتها وفحصها.
                    </p>
                  </div>
                  <button
                    onClick={handleToggleMaintenanceMode}
                    className={`px-5 py-2.5 rounded-xl text-xs font-bold transition-all shadow-md ${
                      maintenanceActive
                        ? "bg-rose-600 hover:bg-rose-700 text-white shadow-rose-600/10"
                        : "bg-amber-600 hover:bg-amber-700 text-white shadow-amber-600/10"
                    }`}
                  >
                    {maintenanceActive ? (
                      <span>إلغاء وضع الصيانة 🔓</span>
                    ) : (
                      <span>تفعيل وضع الصيانة 🔒</span>
                    )}
                  </button>
                </div>
              </div>

              {/* Database Backup Management Section */}
              <div className="mt-8 p-5 bg-gray-900 border border-gray-855 rounded-xl space-y-4">
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                  <div>
                    <h3 className="font-extrabold text-sm text-white flex items-center gap-1.5">
                      <BarChart3 className="h-4.5 w-4.5 text-blue-500" />
                      <span>إدارة النسخ الاحتياطي لقاعدة البيانات SQLite</span>
                    </h3>
                    <p className="text-[10px] text-gray-400 mt-1">
                      يمكنك إنشاء نقطة استعادة يدوية لقاعدة البيانات الحالية أو التراجع لنسخة سابقة لحماية بيانات المنصة.
                    </p>
                  </div>
                  <button
                    onClick={handleCreateBackup}
                    disabled={creatingBackup}
                    className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-bold shadow-md transition-all flex items-center gap-1.5 disabled:opacity-50"
                  >
                    {creatingBackup ? (
                      <span>جاري النسخ الاحتياطي...</span>
                    ) : (
                      <>
                        <Plus className="h-4 w-4" />
                        <span>إنشاء نسخة احتياطية الآن</span>
                      </>
                    )}
                  </button>
                </div>

                {backups.length === 0 ? (
                  <div className="text-center py-8 text-xs text-gray-500 italic border border-dashed border-gray-800 rounded-lg">
                    لا تتوفر أي نسخ احتياطية حالياً.
                  </div>
                ) : (
                  <div className="border border-gray-855 rounded-lg overflow-hidden">
                    <table className="w-full text-xs text-left rtl:text-right">
                      <thead className="bg-gray-950 text-gray-400 uppercase font-semibold text-[10px]">
                        <tr>
                          <th className="px-4 py-3">اسم الملف</th>
                          <th className="px-4 py-3">الحجم</th>
                          <th className="px-4 py-3">تاريخ الإنشاء</th>
                          <th className="px-4 py-3 text-center font-bold">الإجراءات</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-800 bg-gray-900/10">
                        {backups.map((b) => (
                          <tr key={b.filename} className="hover:bg-gray-800/10">
                            <td className="px-4 py-3 font-mono text-gray-300 truncate max-w-xs">{b.filename}</td>
                            <td className="px-4 py-3 font-mono text-gray-400">{(b.sizeBytes / 1024).toFixed(1)} KB</td>
                            <td className="px-4 py-3 text-gray-400 font-mono text-[10px]">{new Date(b.createdAt).toLocaleString("ar-SD")}</td>
                            <td className="px-4 py-3 text-center">
                              <div className="flex gap-2 justify-center">
                                <button
                                  onClick={() => handleRestoreBackup(b.filename)}
                                  disabled={restoringBackup !== null}
                                  className="px-3 py-1 bg-amber-600/20 text-amber-400 hover:bg-amber-600/30 border border-amber-900/30 rounded text-[10px] font-bold transition-all disabled:opacity-50"
                                >
                                  {restoringBackup === b.filename ? "جاري الاستعادة..." : "استعادة 🔄"}
                                </button>
                                <button
                                  onClick={() => handleDeleteBackup(b.filename)}
                                  className="p-1 text-red-400 hover:text-red-350 hover:bg-red-955/20 rounded-md transition-colors"
                                  title="حذف"
                                >
                                  <Trash2 className="h-4 w-4" />
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </>
          )}
          </div>
        )}
      </main>

      {/* City Add/Edit Modal */}
      {showCityModal && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-gray-900 border border-gray-800 rounded-2xl p-6 max-w-md w-full space-y-4 shadow-2xl relative">
            <button
              onClick={() => setShowCityModal(false)}
              className="absolute top-4 right-4 text-gray-400 hover:text-white font-bold"
            >
              ✕
            </button>

            <h3 className="text-base font-bold text-white flex items-center gap-1.5">
              <MapPin className="h-5 w-5 text-blue-505" />
              <span>{editingCity ? "تعديل بيانات المدينة الجغرافية" : "إدراج هيكلية مدينة جديدة"}</span>
            </h3>

            <form onSubmit={handleSaveCity} className="space-y-4 text-xs text-gray-300">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="block font-semibold text-gray-400 mb-1">اسم المدينة (بالعربية)</label>
                  <input
                    type="text"
                    required
                    placeholder="مكة المكرمة"
                    value={cityNameAr}
                    onChange={(e) => setCityNameAr(e.target.value)}
                    className="w-full px-3 py-2 bg-gray-955 border border-gray-800 rounded-lg text-xs focus:outline-none focus:ring-2 focus:ring-blue-500 text-white"
                  />
                </div>
                <div className="space-y-1">
                  <label className="block font-semibold text-gray-400 mb-1">City Name (English)</label>
                  <input
                    type="text"
                    required
                    placeholder="Makkah"
                    value={cityNameEn}
                    onChange={(e) => setCityNameEn(e.target.value)}
                    className="w-full px-3 py-2 bg-gray-955 border border-gray-800 rounded-lg text-xs focus:outline-none focus:ring-2 focus:ring-blue-500 text-white"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="block font-semibold text-gray-400 mb-1">الأحياء والمناطق الفرعية (مفصولة بفاصلة ,)</label>
                <textarea
                  rows={4}
                  placeholder="الشوقية, العزيزية, العوالي, بطحاء قريش..."
                  value={regionsInput}
                  onChange={(e) => setRegionsInput(e.target.value)}
                  className="w-full px-3 py-2 bg-gray-955 border border-gray-800 rounded-lg text-xs focus:outline-none focus:ring-2 focus:ring-blue-500 text-white"
                />
                <p className="text-[9px] text-gray-500 italic mt-0.5">
                  * اكتب أسماء الأحياء مفصولة بفاصلة إنجليزية (,) ليقوم النظام بتقسيمها تلقائياً.
                </p>
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t border-gray-800">
                <button
                  type="button"
                  onClick={() => setShowCityModal(false)}
                  className="px-4 py-2 border border-gray-800 rounded-lg font-bold hover:bg-gray-850"
                >
                  {t("cancel")}
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-bold shadow transition-all"
                >
                  {t("save")}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* User Add Modal */}
      {showUserModal && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-gray-900 border border-gray-850 rounded-2xl p-6 max-w-lg w-full space-y-4 shadow-2xl relative max-h-[90vh] overflow-y-auto">
            <button
              onClick={() => setShowUserModal(false)}
              className="absolute top-4 right-4 text-gray-405 hover:text-white font-bold"
            >
              ✕
            </button>

            <h3 className="text-base font-bold text-white flex items-center gap-1.5 border-b border-gray-800 pb-3">
              <Users className="h-5 w-5 text-blue-500" />
              <span>إضافة حساب مستخدم / مكتب جديد</span>
            </h3>

            <form onSubmit={handleSaveUser} className="space-y-4 text-xs text-gray-300">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="block font-semibold text-gray-400 mb-1">الاسم الكامل / اسم المكتب</label>
                  <input
                    type="text"
                    required
                    placeholder="مثال: شركة النيل العقارية"
                    value={userFormName}
                    onChange={(e) => setUserFormName(e.target.value)}
                    className="w-full px-3 py-2 bg-gray-955 border border-gray-800 rounded-lg text-xs focus:outline-none focus:ring-2 focus:ring-blue-500 text-white"
                  />
                </div>
                <div className="space-y-1">
                  <label className="block font-semibold text-gray-400 mb-1">البريد الإلكتروني</label>
                  <input
                    type="email"
                    required
                    placeholder="office@email.com"
                    value={userFormEmail}
                    onChange={(e) => setUserFormEmail(e.target.value)}
                    className="w-full px-3 py-2 bg-gray-955 border border-gray-800 rounded-lg text-xs focus:outline-none focus:ring-2 focus:ring-blue-500 text-white"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="block font-semibold text-gray-400 mb-1">رقم الهاتف (اختياري)</label>
                  <input
                    type="text"
                    placeholder="+249 912 345 678"
                    value={userFormPhone}
                    onChange={(e) => setUserFormPhone(e.target.value)}
                    className="w-full px-3 py-2 bg-gray-955 border border-gray-800 rounded-lg text-xs focus:outline-none focus:ring-2 focus:ring-blue-500 text-white"
                  />
                </div>
                <div className="space-y-1">
                  <label className="block font-semibold text-gray-400 mb-1">كلمة المرور</label>
                  <input
                    type="password"
                    required
                    placeholder="••••••••"
                    value={userFormPassword}
                    onChange={(e) => setUserFormPassword(e.target.value)}
                    className="w-full px-3 py-2 bg-gray-955 border border-gray-800 rounded-lg text-xs focus:outline-none focus:ring-2 focus:ring-blue-500 text-white"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="block font-semibold text-gray-400 mb-1">دور المستخدم</label>
                  <select
                    value={userFormRole}
                    onChange={(e) => setUserFormRole(e.target.value)}
                    className="w-full px-3 py-2 bg-gray-955 border border-gray-800 rounded-lg text-xs focus:outline-none focus:ring-2 focus:ring-blue-500 text-white"
                  >
                    <option value="BUYER">{language === "ar" ? "مشتري / مستأجر / عميل" : "Buyer"}</option>
                    <option value="OWNER">{language === "ar" ? "مالك عقار / مكتب عقاري" : "Owner / Broker"}</option>
                    <option value="MAINTENANCE">{language === "ar" ? "موظف صيانة ودعم تقني" : "Maintenance Staff"}</option>
                    <option value="ADMIN">{language === "ar" ? "مدير نظام (Admin)" : "System Admin"}</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="block font-semibold text-gray-400 mb-1">المدينة</label>
                  <select
                    value={userFormCity}
                    onChange={(e) => setUserFormCity(e.target.value)}
                    className="w-full px-3 py-2 bg-gray-955 border border-gray-800 rounded-lg text-xs focus:outline-none focus:ring-2 focus:ring-blue-500 text-white"
                  >
                    <option value="الخرطوم">الخرطوم</option>
                    <option value="بورتسودان">بورتسودان</option>
                    <option value="مدني">مدني</option>
                    <option value="كسلا">كسلا</option>
                    <option value="عطبرة">عطبرة</option>
                    <option value="شندي">شندي</option>
                    <option value="دنقلا">دنقلا</option>
                    <option value="حلفا">حلفا</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="block font-semibold text-gray-400 mb-1">الباقة الاشتراكية</label>
                  <select
                    value={userFormSub}
                    onChange={(e) => setUserFormSub(e.target.value)}
                    className="w-full px-3 py-2 bg-gray-955 border border-gray-800 rounded-lg text-xs focus:outline-none focus:ring-2 focus:ring-blue-500 text-white"
                  >
                    <option value="FREE">FREE (باقة مجانية)</option>
                    <option value="PRO">PRO (مالك عقارات متميز)</option>
                    <option value="OFFICE">OFFICE (باقة المكاتب العقارية)</option>
                    <option value="ENTERPRISE">ENTERPRISE (باقة الشركات الكبرى)</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="block font-semibold text-gray-400 mb-1">شارة التوثيق الممنوحة</label>
                  <select
                    value={userFormBadge}
                    onChange={(e) => setUserFormBadge(e.target.value)}
                    className="w-full px-3 py-2 bg-gray-955 border border-gray-800 rounded-lg text-xs focus:outline-none focus:ring-2 focus:ring-blue-500 text-white"
                  >
                    <option value="NONE">بدون شارة توثيق (NONE)</option>
                    <option value="VERIFIED_OWNER">شارة مالك عقار موثق</option>
                    <option value="VERIFIED_BROKER">شارة وسيط عقاري معتمد</option>
                    <option value="VERIFIED_OFFICE">شارة مكتب عقاري مرخص</option>
                  </select>
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-4 border-t border-gray-850">
                <button
                  type="button"
                  onClick={() => setShowUserModal(false)}
                  className="px-4 py-2 border border-gray-800 rounded-lg font-bold hover:bg-gray-850"
                >
                  {t("cancel")}
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-bold shadow transition-all"
                >
                  {language === "ar" ? "حفظ الحساب 💾" : "Save User 💾"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
