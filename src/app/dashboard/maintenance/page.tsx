"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useLanguage } from "@/context/LanguageContext";
import { useAuth } from "@/context/AuthContext";
import {
  Wrench,
  Activity,
  HardDrive,
  Database,
  BarChart3,
  Plus,
  Trash2,
  AlertCircle,
  RefreshCw,
  LogOut,
  Home,
  ShieldAlert,
  Server
} from "lucide-react";

interface Diagnostics {
  database: string;
  databaseUsers: number;
  storage: string;
  backupsCount: number;
  system: {
    platform: string;
    nodeVersion: string;
    memoryHeapUsedMB: string;
    memoryHeapTotalMB: string;
    uptimeSeconds: number;
  };
}

export default function MaintenanceDashboard() {
  const { language, t } = useLanguage();
  const { user: currentUser, logout } = useAuth();
  const router = useRouter();

  const [isActive, setIsActive] = useState(false);
  const [diagnostics, setDiagnostics] = useState<Diagnostics | null>(null);
  const [backups, setBackups] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [toggling, setToggling] = useState(false);
  const [creatingBackup, setCreatingBackup] = useState(false);
  const [restoringBackup, setRestoringBackup] = useState<string | null>(null);

  const fetchDiagnostics = async () => {
    try {
      const res = await fetch("/api/admin/maintenance");
      if (res.ok) {
        const data = await res.json();
        setIsActive(data.active);
        if (data.health) {
          setDiagnostics(data.health);
        }
      }
    } catch (err) {
      console.error("Failed to load server diagnostics:", err);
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

  const loadAllData = async () => {
    setLoading(true);
    await Promise.all([fetchDiagnostics(), fetchBackups()]);
    setLoading(false);
  };

  useEffect(() => {
    if (currentUser && (currentUser.role === "MAINTENANCE" || currentUser.role === "ADMIN")) {
      loadAllData();
    }
  }, [currentUser]);

  // Auth Guard
  if (!currentUser || (currentUser.role !== "MAINTENANCE" && currentUser.role !== "ADMIN")) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-955 text-red-500 font-bold p-4">
        <div className="text-center max-w-md space-y-4 bg-gray-900 border border-gray-800 rounded-3xl p-8 shadow-2xl">
          <AlertCircle className="h-16 w-16 mx-auto text-rose-500" />
          <h2 className="text-xl">
            {language === "ar" ? "وصول غير مصرح به!" : "Unauthorized Access!"}
          </h2>
          <p className="text-xs text-gray-500 leading-relaxed">
            {language === "ar"
              ? "يجب تسجيل الدخول كمهندس صيانة (Maintenance) أو مدير نظام لعرض هذه الصفحة."
              : "You must be logged in as a Maintenance Engineer or Admin to view this page."}
          </p>
          <Link
            href="/"
            className="inline-block px-6 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold transition-all shadow-md"
          >
            {language === "ar" ? "العودة للرئيسية" : "Go to Home"}
          </Link>
        </div>
      </div>
    );
  }

  // Handle Maintenance mode toggle
  const handleToggleMaintenance = async () => {
    setToggling(true);
    try {
      const targetState = !isActive;
      const res = await fetch("/api/admin/maintenance", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ active: targetState }),
      });
      if (res.ok) {
        setIsActive(targetState);
        alert(
          language === "ar"
            ? targetState
              ? "تم تفعيل وضع الصيانة بنجاح. المنصة مغلقة الآن أمام الزوار العامين."
              : "تم إيقاف وضع الصيانة بنجاح. المنصة مفتوحة للعامة الآن."
            : `Maintenance mode ${targetState ? "enabled" : "disabled"} successfully.`
        );
      }
    } catch (err) {
      console.error("Failed to toggle maintenance mode:", err);
    } finally {
      setToggling(false);
    }
  };

  // Backup operations
  const handleCreateBackup = async () => {
    setCreatingBackup(true);
    try {
      const res = await fetch("/api/admin/backup", { method: "POST" });
      if (res.ok) {
        alert(language === "ar" ? "تم إنشاء النسخة الاحتياطية بنجاح!" : "Backup created successfully!");
        await Promise.all([fetchBackups(), fetchDiagnostics()]);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setCreatingBackup(false);
    }
  };

  const handleRestoreBackup = async (filename: string) => {
    if (!confirm(language === "ar" ? `هل أنت متأكد من استعادة قاعدة البيانات من الملف (${filename})؟ سيتم مسح وتجاوز البيانات الحالية بالكامل!` : `Are you sure you want to restore the database from (${filename})?`)) return;
    
    setRestoringBackup(filename);
    try {
      const res = await fetch("/api/admin/backup", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ filename }),
      });
      if (res.ok) {
        alert(language === "ar" ? "تم استعادة قاعدة البيانات بنجاح!" : "Database restored successfully!");
        window.location.reload();
      }
    } catch (err) {
      console.error(err);
    } finally {
      setRestoringBackup(null);
    }
  };

  const handleDeleteBackup = async (filename: string) => {
    if (!confirm(language === "ar" ? "هل تريد حذف ملف النسخ الاحتياطي هذا نهائياً؟" : "Delete backup file permanently?")) return;

    try {
      const res = await fetch(`/api/admin/backup?filename=${filename}`, { method: "DELETE" });
      if (res.ok) {
        setBackups((prev) => prev.filter((b) => b.filename !== filename));
        fetchDiagnostics();
      }
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-[#080b11] text-gray-100 font-sans w-full">
      
      {/* Sidebar Panel */}
      <aside className="w-full md:w-64 bg-gray-900/60 border-b md:border-b-0 md:border-r border-gray-800 p-5 flex flex-col justify-between">
        <div className="space-y-6">
          <div className="flex items-center gap-2">
            <Wrench className="h-6 w-6 text-amber-500 animate-spin-slow" />
            <span className="font-extrabold text-base tracking-tight bg-gradient-to-r from-amber-400 to-orange-400 bg-clip-text text-transparent">
              لوحة الصيانة والدعم
            </span>
          </div>

          <div className="p-3.5 bg-gray-950/60 rounded-xl border border-gray-800 flex items-center gap-3">
            <div className="h-10 w-10 rounded-full bg-amber-600/10 border border-amber-500/20 flex items-center justify-center text-amber-400 font-bold">
              MT
            </div>
            <div>
              <div className="font-bold text-xs text-white">{currentUser.name}</div>
              <div className="text-[10px] text-amber-400 font-semibold mt-0.5">
                {language === "ar" ? "مهندس النظم والصيانة" : "System Support Engineer"}
              </div>
            </div>
          </div>

          <nav className="space-y-1">
            <div className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-xs font-semibold bg-gray-850 text-white">
              <Activity className="h-4.5 w-4.5 text-amber-500" />
              <span>مراقبة حالة السيرفر</span>
            </div>
          </nav>
        </div>

        <div className="space-y-2 pt-4 border-t border-gray-850 mt-6">
          <Link
            href="/"
            className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-semibold text-gray-400 hover:text-white hover:bg-gray-850 transition-colors"
          >
            <Home className="h-4 w-4" />
            <span>عرض الموقع العام</span>
          </Link>
          <button
            onClick={() => {
              logout();
              router.push("/");
            }}
            className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-semibold text-red-400 hover:text-red-300 hover:bg-red-950/10 transition-colors text-right"
          >
            <LogOut className="h-4 w-4" />
            <span>{t("logout")}</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto px-4 py-6 md:p-8 space-y-8 max-w-7xl mx-auto w-full">
        
        {/* Header */}
        <div className="border-b border-gray-850 pb-4 flex justify-between items-center">
          <div>
            <h1 className="text-xl sm:text-2xl font-black text-white flex items-center gap-2">
              <Server className="h-6 w-6 text-amber-500" />
              <span>لوحة التحكم الفني ومراقبة سلامة السيرفر</span>
            </h1>
            <p className="text-[10px] text-gray-400 mt-1">
              متابعة الأداء، التحكم بوضع الصيانة المؤقت، وإدارة قاعدة بيانات عقار برو.
            </p>
          </div>
          <button
            onClick={loadAllData}
            disabled={loading}
            className="p-2 bg-gray-900 border border-gray-800 hover:bg-gray-800 rounded-lg text-gray-400 hover:text-white transition-all disabled:opacity-50"
            title="تحديث البيانات"
          >
            <RefreshCw className={`h-4.5 w-4.5 ${loading ? "animate-spin" : ""}`} />
          </button>
        </div>

        {loading ? (
          <div className="text-center py-20 text-xs text-gray-400">{t("loading")}</div>
        ) : (
          <div className="space-y-6">
            
            {/* Top diagnostic alert if under maintenance */}
            {isActive && (
              <div className="p-4 bg-amber-955/20 border border-amber-900/40 text-amber-300 rounded-2xl flex items-start gap-3">
                <ShieldAlert className="h-5 w-5 text-amber-500 shrink-0 mt-0.5" />
                <div>
                  <h4 className="font-bold text-xs">تنبيه: المنصة مغلقة للصيانة حالياً!</h4>
                  <p className="text-[10px] text-amber-400/80 mt-0.5">
                    الزوار العامين يتم توجيههم لصفحة مغلقة. المطورون والمهندسون فقط هم القادرون على تسجيل الدخول وفحص الموقع.
                  </p>
                </div>
              </div>
            )}

            {/* Diagnostic stats grid */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              
              {/* Database status */}
              <div className="p-5 bg-gray-900/40 border border-gray-850 rounded-2xl space-y-4">
                <div className="flex justify-between items-center">
                  <span className="text-xs font-bold text-gray-450">قاعدة البيانات SQLite</span>
                  <Database className="h-5 w-5 text-blue-500" />
                </div>
                <div className="space-y-2 pt-2">
                  <div className="flex justify-between text-xs">
                    <span className="text-gray-400">حالة الاتصال:</span>
                    <span className={`font-bold ${diagnostics?.database === "OK" ? "text-emerald-450" : "text-rose-450"}`}>
                      {diagnostics?.database === "OK" ? "مستقر (OK)" : "متوقف (ERROR)"}
                    </span>
                  </div>
                  <div className="flex justify-between text-xs">
                    <span className="text-gray-400">عدد المستخدمين المسجلين:</span>
                    <span className="font-bold font-mono text-white">{diagnostics?.databaseUsers}</span>
                  </div>
                  <div className="flex justify-between text-xs">
                    <span className="text-gray-400">إجمالي النسخ الاحتياطية:</span>
                    <span className="font-bold font-mono text-white">{diagnostics?.backupsCount}</span>
                  </div>
                </div>
              </div>

              {/* Uploads storage */}
              <div className="p-5 bg-gray-900/40 border border-gray-855 rounded-2xl space-y-4">
                <div className="flex justify-between items-center">
                  <span className="text-xs font-bold text-gray-455">حالة التخزين والرفع</span>
                  <HardDrive className="h-5 w-5 text-amber-505" />
                </div>
                <div className="space-y-2 pt-2">
                  <div className="flex justify-between text-xs">
                    <span className="text-gray-450">مجلد الرفع المحلي:</span>
                    <span className="font-bold text-white text-[10px] max-w-[150px] truncate">{diagnostics?.storage}</span>
                  </div>
                  <div className="flex justify-between text-xs">
                    <span className="text-gray-450">التخزين السحابي (Cloudinary):</span>
                    <span className="font-bold text-gray-400 font-mono text-[10px]">
                      {process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME ? "مفعل (Cloud Mode)" : "مغلق (Local Fallback)"}
                    </span>
                  </div>
                </div>
              </div>

              {/* System resources */}
              <div className="p-5 bg-gray-900/40 border border-gray-855 rounded-2xl space-y-4">
                <div className="flex justify-between items-center">
                  <span className="text-xs font-bold text-gray-455">موارد الخادم (Server OS)</span>
                  <Activity className="h-5 w-5 text-purple-500" />
                </div>
                <div className="space-y-2 pt-2 text-xs">
                  <div className="flex justify-between">
                    <span className="text-gray-450">نظام التشغيل:</span>
                    <span className="font-bold text-white capitalize">{diagnostics?.system.platform}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-450">إصدار Node.js:</span>
                    <span className="font-bold font-mono text-white">{diagnostics?.system.nodeVersion}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-455">ذاكرة الـ Heap المستخدمة:</span>
                    <span className="font-bold font-mono text-white">{diagnostics?.system.memoryHeapUsedMB} MB</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-455">مدة تشغيل العملية (Uptime):</span>
                    <span className="font-bold font-mono text-white">{(diagnostics?.system.uptimeSeconds || 0) / 60 >= 60 ? `${((diagnostics?.system.uptimeSeconds || 0) / 3600).toFixed(1)} ساعة` : `${Math.round((diagnostics?.system.uptimeSeconds || 0) / 60)} دقيقة`}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Toggle switch for maintenance mode */}
            <div className="p-6 bg-gray-900 border border-gray-855 rounded-2xl space-y-4">
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div>
                  <h3 className="font-extrabold text-sm text-white">التحكم في وضع صيانة المنصة بالكامل</h3>
                  <p className="text-[10px] text-gray-400 mt-1 max-w-xl">
                    تفعيل هذا الخيار سيقوم فوراً بإغلاق الموقع وتوجيه كل زائر عام إلى صفحة ترحيبية مغلقة. 
                    ستبقى لوحات تحكم الإدارة والصيانة شغالة للمهندسين لفحص المنصة وتحديثها بشكل طبيعي.
                  </p>
                </div>

                <button
                  onClick={handleToggleMaintenance}
                  disabled={toggling}
                  className={`px-6 py-2.5 rounded-xl text-xs font-bold transition-all shadow-md ${
                    isActive
                      ? "bg-rose-600 hover:bg-rose-700 text-white shadow-rose-600/10"
                      : "bg-amber-600 hover:bg-amber-700 text-white shadow-amber-600/10"
                  } disabled:opacity-50`}
                >
                  {toggling ? (
                    <span>جاري المعالجة...</span>
                  ) : isActive ? (
                    <span>إلغاء وضع الصيانة 🔓</span>
                  ) : (
                    <span>تفعيل وضع الصيانة 🔒</span>
                  )}
                </button>
              </div>
            </div>

            {/* SQLite database snapshot backup manager */}
            <div className="p-6 bg-gray-900 border border-gray-855 rounded-2xl space-y-4">
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div>
                  <h3 className="font-extrabold text-sm text-white flex items-center gap-1.5">
                    <Database className="h-4.5 w-4.5 text-blue-500" />
                    <span>نقاط استعادة قاعدة البيانات (Backups)</span>
                  </h3>
                  <p className="text-[10px] text-gray-400 mt-1">
                    قم بتوليد لقطات حية من قاعدة بيانات عقار برو لتتمكن من استعادة النظام في حال حدوث أي خطأ برمجي أو فقدان للبيانات.
                  </p>
                </div>
                <button
                  onClick={handleCreateBackup}
                  disabled={creatingBackup}
                  className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-bold shadow transition-all flex items-center gap-1.5 disabled:opacity-50"
                >
                  {creatingBackup ? (
                    <span>جاري النسخ...</span>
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
                        <th className="px-4 py-3 text-center">الإجراءات</th>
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

          </div>
        )}
      </main>
    </div>
  );
}
