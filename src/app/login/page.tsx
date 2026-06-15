"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useLanguage } from "@/context/LanguageContext";
import { useAuth } from "@/context/AuthContext";
import {
  Mail,
  Lock,
  User,
  Phone,
  ArrowRight,
  Sparkles,
  Building,
  Key,
  AlertCircle,
  Search,
  Home,
  MapPin,
  Plus,
  CheckCircle,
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

type RoleType = "BUYER" | "OWNER";

export default function LoginPage() {
  const { language, t } = useLanguage();
  const { login } = useAuth();
  const router = useRouter();

  const [activeTab, setActiveTab] = useState<"login" | "signup">("login");
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  // Read URL query parameters to check if user was redirected to sign up directly
  useEffect(() => {
    if (typeof window !== "undefined") {
      const params = new URLSearchParams(window.location.search);
      const tabParam = params.get("tab");
      if (tabParam === "signup") {
        setActiveTab("signup");
      }
    }
  }, []);

  // Login Form
  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");

  // Signup Form
  const [name, setName] = useState("");
  const [signupEmail, setSignupEmail] = useState("");
  const [signupPassword, setSignupPassword] = useState("");
  const [phone, setPhone] = useState("");
  const [role, setRole] = useState<RoleType>("BUYER");
  const [city, setCity] = useState("الخرطوم");
  const [customCity, setCustomCity] = useState("");
  const [showCustomCity, setShowCustomCity] = useState(false);
  const [step, setStep] = useState<1 | 2>(1); // step 1 = role selection, step 2 = details

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");
    setLoading(true);

    try {
      const success = await login(loginEmail, loginPassword);
      if (success) {
        const res = await fetch("/api/auth/users");
        if (res.ok) {
          const data = await res.json();
          const cleanEmail = loginEmail.trim().toLowerCase();
          const authenticatedUser = data.users.find(
            (u: any) => u.email === cleanEmail
          );
          if (authenticatedUser) {
            if (authenticatedUser.role === "ADMIN") {
              router.push("/dashboard/admin");
            } else if (authenticatedUser.role === "MAINTENANCE") {
              router.push("/dashboard/maintenance");
            } else if (authenticatedUser.role === "OWNER") {
              router.push("/dashboard/owner");
            } else {
              router.push("/");
            }
          } else {
            router.push("/");
          }
        } else {
          router.push("/");
        }
      } else {
        setErrorMsg(
          language === "ar"
            ? "البريد الإلكتروني أو كلمة المرور غير صحيحة."
            : "Invalid email or password credentials."
        );
      }
    } catch (err) {
      console.error(err);
      setErrorMsg(t("errorAlert"));
    } finally {
      setLoading(false);
    }
  };

  const handleSignupSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");
    setLoading(true);

    const finalCity = showCustomCity && customCity ? customCity : city;

    try {
      const res = await fetch("/api/auth/users", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          email: signupEmail,
          password: signupPassword,
          phone: phone || null,
          role,
          city: finalCity,
        }),
      });

      // If custom city was entered, suggest it
      if (showCustomCity && customCity) {
        await fetch("/api/cities/suggest", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            cityName: customCity,
            cityNameEn: customCity,
          }),
        }).catch(() => {}); // Non-blocking
      }

      if (res.ok) {
        const loginSuccess = await login(signupEmail, signupPassword);
        if (loginSuccess) {
          if (role === "OWNER") {
            router.push("/dashboard/owner");
          } else {
            router.push("/");
          }
        } else {
          setActiveTab("login");
          setStep(1);
          alert(
            language === "ar"
              ? "تم إنشاء الحساب بنجاح! يرجى تسجيل الدخول."
              : "Account created successfully! Please login."
          );
        }
      } else {
        const errData = await res.json();
        setErrorMsg(
          language === "ar"
            ? errData.error === "User already exists"
              ? "هذا البريد الإلكتروني مسجل بالفعل."
              : "فشل إنشاء الحساب. يرجى مراجعة البيانات."
            : errData.error || "Failed to register account."
        );
      }
    } catch (err) {
      console.error(err);
      setErrorMsg(t("errorAlert"));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[85vh] flex items-center justify-center py-10 px-4 bg-gradient-to-br from-slate-50 via-white to-blue-50/30 dark:from-gray-950 dark:via-gray-900 dark:to-blue-950/20">
      <div className="w-full max-w-md space-y-0">

        {/* Card */}
        <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-3xl shadow-2xl overflow-hidden relative">

          {/* Top gradient bar */}
          <div className="h-1.5 bg-gradient-to-r from-blue-500 via-indigo-500 to-emerald-500" />

          {/* Decorative glows */}
          <div className="absolute top-0 right-0 w-48 h-48 bg-blue-500/5 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute bottom-0 left-0 w-48 h-48 bg-emerald-500/5 rounded-full blur-3xl pointer-events-none" />

          <div className="p-6 sm:p-8 space-y-6 relative">

            {/* Brand */}
            <div className="text-center space-y-2">
              <div className="inline-flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-2xl shadow-lg shadow-blue-500/20">
                <Building className="h-5 w-5" />
                <span className="font-black text-sm tracking-wide">عقار برو</span>
              </div>
              <p className="text-[11px] text-gray-500 dark:text-gray-400">
                {language === "ar"
                  ? "المنصة العقارية الأولى في السودان"
                  : "Sudan's Premier Real Estate Platform"}
              </p>
            </div>

            {/* Tabs */}
            <div className="flex bg-gray-100 dark:bg-gray-800 p-1 rounded-2xl gap-1">
              {(["login", "signup"] as const).map((tab) => (
                <button
                  key={tab}
                  onClick={() => {
                    setActiveTab(tab);
                    setErrorMsg("");
                    setStep(1);
                  }}
                  className={`flex-1 py-2.5 text-xs font-bold rounded-xl transition-all duration-200 ${
                    activeTab === tab
                      ? "bg-white dark:bg-gray-900 text-blue-600 dark:text-blue-400 shadow-sm"
                      : "text-gray-500 dark:text-gray-400 hover:text-gray-800 dark:hover:text-white"
                  }`}
                >
                  {tab === "login"
                    ? language === "ar" ? "تسجيل الدخول" : "Login"
                    : language === "ar" ? "حساب جديد" : "Sign Up"}
                </button>
              ))}
            </div>

            {/* Error */}
            {errorMsg && (
              <div className="p-3 bg-rose-50 dark:bg-rose-950/20 border border-rose-200 dark:border-rose-900/50 rounded-xl text-rose-700 dark:text-rose-400 text-xs font-semibold flex items-center gap-2">
                <AlertCircle className="h-4 w-4 flex-shrink-0" />
                <span>{errorMsg}</span>
              </div>
            )}

            {/* ===================== LOGIN FORM ===================== */}
            {activeTab === "login" && (
              <form onSubmit={handleLoginSubmit} className="space-y-4">
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">
                    {language === "ar" ? "البريد الإلكتروني" : "Email Address"}
                  </label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                    <input
                      type="email"
                      required
                      placeholder="name@email.com"
                      value={loginEmail}
                      onChange={(e) => setLoginEmail(e.target.value)}
                      className="w-full pl-9 pr-4 py-2.5 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-blue-500 transition"
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <div className="flex justify-between items-center">
                    <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">
                      {language === "ar" ? "كلمة المرور" : "Password"}
                    </label>
                    <button
                      type="button"
                      onClick={() =>
                        alert(
                          language === "ar"
                            ? "بيانات التجربة: admin123 | owner123 | office123 | buyer123"
                            : "Demo passwords: admin123 | owner123 | office123 | buyer123"
                        )
                      }
                      className="text-[9px] text-blue-500 hover:underline"
                    >
                      {language === "ar" ? "نسيت كلمة المرور؟" : "Forgot Password?"}
                    </button>
                  </div>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                    <input
                      type="password"
                      required
                      placeholder="••••••••"
                      value={loginPassword}
                      onChange={(e) => setLoginPassword(e.target.value)}
                      className="w-full pl-9 pr-4 py-2.5 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-blue-500 transition"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-3 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 disabled:opacity-60 text-white rounded-xl text-sm font-bold shadow-lg shadow-blue-500/20 transition-all flex items-center justify-center gap-2"
                >
                  <span>{loading ? t("loading") : t("login")}</span>
                  <ArrowRight className="h-4 w-4" />
                </button>

                {/* Demo credentials */}
                <div className="p-3.5 bg-gray-50 dark:bg-gray-950/60 border border-gray-150 dark:border-gray-800 rounded-2xl text-[10px] space-y-1.5 text-gray-500 dark:text-gray-400">
                  <p className="font-bold flex items-center gap-1 text-gray-700 dark:text-gray-300">
                    <Key className="h-3.5 w-3.5 text-blue-500" />
                    <span>{language === "ar" ? "بيانات الدخول التجريبية (السودان):" : "Demo Credentials (Sudan):"}</span>
                  </p>
                  <ul className="list-disc list-inside font-mono space-y-0.5">
                    <li>Admin: <span className="underline">admin@aqarpro.com</span> (admin123)</li>
                    <li>Owner: <span className="underline">ahmed@aqarpro-sd.com</span> (demo123)</li>
                    <li>Office/CRM: <span className="underline">capital@aqarpro-sd.com</span> (demo123)</li>
                    <li>Buyer: <span className="underline">moh@buyer-sd.com</span> (demo123)</li>
                    <li>Maintenance: <span className="underline">maintenance@aqarpro-sd.com</span> (maintenance123)</li>
                  </ul>
                </div>
              </form>
            )}

            {/* ===================== SIGNUP FORM ===================== */}
            {activeTab === "signup" && (
              <div>
                {/* Step 1: Role Selection */}
                {step === 1 && (
                  <div className="space-y-5">
                    <div className="text-center space-y-1">
                      <h2 className="text-base font-black text-gray-900 dark:text-white">
                        {language === "ar" ? "اختر نوع حسابك" : "Choose Your Account Type"}
                      </h2>
                      <p className="text-[11px] text-gray-500 dark:text-gray-400">
                        {language === "ar"
                          ? "سيتم توجيهك للواجهة المناسبة بناءً على اختيارك"
                          : "You'll be directed to the right interface based on your choice"}
                      </p>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      {/* Buyer Card */}
                      <button
                        type="button"
                        onClick={() => { setRole("BUYER"); setStep(2); }}
                        className="group relative p-5 rounded-2xl border-2 text-center space-y-3 transition-all duration-200 hover:border-blue-500 hover:shadow-lg hover:shadow-blue-500/10 border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800/50 hover:bg-blue-50 dark:hover:bg-blue-950/20"
                      >
                        <div className="mx-auto w-12 h-12 rounded-2xl bg-blue-100 dark:bg-blue-950/60 flex items-center justify-center group-hover:scale-110 transition-transform">
                          <Search className="h-6 w-6 text-blue-600 dark:text-blue-400" />
                        </div>
                        <div>
                          <p className="font-black text-sm text-gray-900 dark:text-white">
                            {language === "ar" ? "مشتري" : "Buyer"}
                          </p>
                          <p className="text-[10px] text-gray-500 dark:text-gray-400 mt-0.5 leading-relaxed">
                            {language === "ar" ? "ابحث واستأجر أو اشتري عقارك المثالي" : "Search, rent or buy your ideal property"}
                          </p>
                        </div>
                        <span className="absolute top-2 right-2 text-[9px] bg-blue-100 dark:bg-blue-900/50 text-blue-600 dark:text-blue-300 px-1.5 py-0.5 rounded font-bold uppercase">
                          {language === "ar" ? "مستأجر" : "Tenant"}
                        </span>
                      </button>

                      {/* Owner Card */}
                      <button
                        type="button"
                        onClick={() => { setRole("OWNER"); setStep(2); }}
                        className="group relative p-5 rounded-2xl border-2 text-center space-y-3 transition-all duration-200 hover:border-emerald-500 hover:shadow-lg hover:shadow-emerald-500/10 border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800/50 hover:bg-emerald-50 dark:hover:bg-emerald-950/20"
                      >
                        <div className="mx-auto w-12 h-12 rounded-2xl bg-emerald-100 dark:bg-emerald-950/60 flex items-center justify-center group-hover:scale-110 transition-transform">
                          <Home className="h-6 w-6 text-emerald-600 dark:text-emerald-400" />
                        </div>
                        <div>
                          <p className="font-black text-sm text-gray-900 dark:text-white">
                            {language === "ar" ? "مالك عقار" : "Owner"}
                          </p>
                          <p className="text-[10px] text-gray-500 dark:text-gray-400 mt-0.5 leading-relaxed">
                            {language === "ar" ? "أعلن عن عقاراتك وأدر صفقاتك بسهولة" : "List your properties and manage deals easily"}
                          </p>
                        </div>
                        <span className="absolute top-2 right-2 text-[9px] bg-emerald-100 dark:bg-emerald-900/50 text-emerald-600 dark:text-emerald-300 px-1.5 py-0.5 rounded font-bold uppercase">
                          {language === "ar" ? "وسيط" : "Broker"}
                        </span>
                      </button>
                    </div>

                    <p className="text-center text-[10px] text-gray-400">
                      {language === "ar"
                        ? "يمكنك تغيير نوع حسابك لاحقاً من إعدادات ملفك الشخصي"
                        : "You can change your account type later from profile settings"}
                    </p>
                  </div>
                )}

                {/* Step 2: Details Form */}
                {step === 2 && (
                  <form onSubmit={handleSignupSubmit} className="space-y-4">

                    {/* Role badge + back */}
                    <div className="flex items-center justify-between">
                      <button
                        type="button"
                        onClick={() => setStep(1)}
                        className="text-[10px] text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 flex items-center gap-1"
                      >
                        ← {language === "ar" ? "تغيير النوع" : "Change Type"}
                      </button>
                      <span className={`text-[10px] px-3 py-1 rounded-full font-bold ${
                        role === "BUYER"
                          ? "bg-blue-100 dark:bg-blue-900/40 text-blue-600 dark:text-blue-300"
                          : "bg-emerald-100 dark:bg-emerald-900/40 text-emerald-600 dark:text-emerald-300"
                      }`}>
                        {role === "BUYER"
                          ? language === "ar" ? "🔍 مشتري / مستأجر" : "🔍 Buyer / Tenant"
                          : language === "ar" ? "🏠 مالك عقار / وسيط" : "🏠 Owner / Broker"}
                      </span>
                    </div>

                    {/* Name */}
                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">
                        {language === "ar" ? "الاسم الكامل" : "Full Name"}
                      </label>
                      <div className="relative">
                        <User className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                        <input
                          type="text"
                          required
                          placeholder={language === "ar" ? "محمد أحمد علي" : "Mohamed Ahmed Ali"}
                          value={name}
                          onChange={(e) => setName(e.target.value)}
                          className="w-full pl-9 pr-4 py-2.5 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-blue-500 transition"
                        />
                      </div>
                    </div>

                    {/* Email */}
                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">
                        {language === "ar" ? "البريد الإلكتروني" : "Email"}
                      </label>
                      <div className="relative">
                        <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                        <input
                          type="email"
                          required
                          placeholder="name@email.com"
                          value={signupEmail}
                          onChange={(e) => setSignupEmail(e.target.value)}
                          className="w-full pl-9 pr-4 py-2.5 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-blue-500 transition"
                        />
                      </div>
                    </div>

                    {/* Phone + City in a grid */}
                    <div className="grid grid-cols-2 gap-3">
                      {/* Phone */}
                      <div className="space-y-1">
                        <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">
                          {language === "ar" ? "رقم الهاتف" : "Phone"}
                        </label>
                        <div className="relative">
                          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-[10px] font-bold text-gray-500 dark:text-gray-400">
                            🇸🇩
                          </span>
                          <input
                            type="tel"
                            placeholder="+249 91 234 5678"
                            value={phone}
                            onChange={(e) => setPhone(e.target.value)}
                            className="w-full pl-8 pr-2 py-2.5 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-blue-500 transition"
                          />
                        </div>
                      </div>

                      {/* City */}
                      <div className="space-y-1">
                        <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">
                          {language === "ar" ? "مدينتك" : "Your City"}
                        </label>
                        <div className="relative">
                          <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-gray-400" />
                          <select
                            value={showCustomCity ? "__other__" : city}
                            onChange={(e) => {
                              if (e.target.value === "__other__") {
                                setShowCustomCity(true);
                                setCity("");
                              } else {
                                setShowCustomCity(false);
                                setCity(e.target.value);
                              }
                            }}
                            className="w-full pl-8 pr-2 py-2.5 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-blue-500 transition appearance-none"
                          >
                            {SUDAN_CITIES.map((c) => (
                              <option key={c.ar} value={c.ar}>
                                {language === "ar" ? c.ar : c.en}
                              </option>
                            ))}
                            <option value="__other__">
                              {language === "ar" ? "+ مدينة أخرى" : "+ Other City"}
                            </option>
                          </select>
                        </div>
                      </div>
                    </div>

                    {/* Custom city input */}
                    {showCustomCity && (
                      <div className="space-y-1">
                        <label className="text-[10px] font-bold text-amber-500 uppercase tracking-wider flex items-center gap-1">
                          <Plus className="h-3 w-3" />
                          {language === "ar" ? "اقتراح مدينة جديدة" : "Suggest New City"}
                        </label>
                        <input
                          type="text"
                          required
                          placeholder={language === "ar" ? "اكتب اسم المدينة..." : "Enter city name..."}
                          value={customCity}
                          onChange={(e) => setCustomCity(e.target.value)}
                          className="w-full px-4 py-2.5 bg-amber-50 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-800 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-amber-500 transition"
                        />
                        <p className="text-[9px] text-amber-600 dark:text-amber-400">
                          {language === "ar"
                            ? "سيتم إرسال اقتراحك للمراجعة وإضافتها للمنصة قريباً"
                            : "Your suggestion will be reviewed and added to the platform soon"}
                        </p>
                      </div>
                    )}

                    {/* Password */}
                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">
                        {language === "ar" ? "كلمة المرور" : "Password"}
                      </label>
                      <div className="relative">
                        <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                        <input
                          type="password"
                          required
                          minLength={6}
                          placeholder="••••••••"
                          value={signupPassword}
                          onChange={(e) => setSignupPassword(e.target.value)}
                          className="w-full pl-9 pr-4 py-2.5 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-blue-500 transition"
                        />
                      </div>
                      <p className="text-[9px] text-gray-400">{language === "ar" ? "6 أحرف على الأقل" : "Minimum 6 characters"}</p>
                    </div>

                    {/* Terms */}
                    <p className="text-[9px] text-gray-400 leading-relaxed text-center">
                      {language === "ar"
                        ? "بإنشاء حساب، أنت توافق على شروط الاستخدام وسياسة الخصوصية الخاصة بمنصة عقار برو."
                        : "By creating an account, you agree to AqarPro's Terms of Service and Privacy Policy."}
                    </p>

                    <button
                      type="submit"
                      disabled={loading}
                      className={`w-full py-3 disabled:opacity-60 text-white rounded-xl text-sm font-bold shadow-lg transition-all flex items-center justify-center gap-2 ${
                        role === "BUYER"
                          ? "bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 shadow-blue-500/20"
                          : "bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 shadow-emerald-500/20"
                      }`}
                    >
                      <span>{loading ? t("loading") : language === "ar" ? "إنشاء الحساب" : "Create Account"}</span>
                      <CheckCircle className="h-4 w-4" />
                    </button>
                  </form>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Footer note */}
        <p className="text-center text-[10px] text-gray-400 mt-4">
          {language === "ar"
            ? "🇸🇩 عقار برو — المنصة العقارية الرائدة في السودان"
            : "🇸🇩 AqarPro — Sudan's Leading Real Estate Platform"}
        </p>
      </div>
    </div>
  );
}
