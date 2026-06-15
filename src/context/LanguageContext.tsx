"use client";

import React, { createContext, useContext, useState, useEffect } from "react";

type Language = "ar" | "en";

interface LanguageContextProps {
  language: Language;
  setLanguage: (lang: Language) => void;
  dir: "rtl" | "ltr";
  t: (key: string) => string;
}

const translations: Record<Language, Record<string, string>> = {
  ar: {
    // Navigation
    logo: "عقار برو",
    home: "الرئيسية",
    properties: "العقارات",
    auctions: "المزادات",
    services: "سوق الخدمات",
    dashboard: "لوحة التحكم",
    adminPanel: "لوحة المدير",
    buyerDash: "حساب المشتري",
    ownerDash: "حساب المالك",
    officeDash: "الـ CRM والمكاتب",
    login: "تسجيل الدخول",
    logout: "تسجيل الخروج",
    signup: "حساب جديد",
    profile: "الملف الشخصي",
    developerTools: "أدوات المطور لتبديل المستخدمين",

    // Common
    search: "بحث",
    loading: "جاري التحميل...",
    save: "حفظ",
    delete: "حذف",
    cancel: "إلغاء",
    edit: "تعديل",
    add: "إضافة جديد",
    status: "الحالة",
    action: "الإجراء",
    price: "السعر",
    area: "المساحة",
    rooms: "الغرف",
    bathrooms: "الحمامات",
    city: "المدينة",
    region: "المنطقة",
    yes: "نعم",
    no: "لا",
    verified: "موثق",
    featured: "مميز",
    urgent: "عاجل",
    unfurnished: "غير مفروش",
    furnished: "مفروش",
    sale: "للبيع",
    rent: "للإيجار",

    // Search Page
    advancedSearch: "البحث المتقدم عن العقارات",
    keyword: "الكلمة المفتاحية",
    minPrice: "الحد الأدنى للسعر",
    maxPrice: "الحد الأقصى للسعر",
    propertyType: "نوع العقار",
    allTypes: "كل الأنواع",
    apartment: "شقة",
    villa: "فيلا",
    land: "أرض",
    office: "مكتب",
    building: "عمارة",
    any: "الكل",
    searchMap: "البحث عبر الخريطة التفاعلية",
    compareBtn: "مقارنة المحددة",
    addToCompare: "إضافة للمقارنة",
    removeFromCompare: "إزالة من المقارنة",
    resultsCount: "عقارات تم العثور عليها",

    // Detail Page
    virtualTour: "جولة افتراضية 360°",
    videoShowcase: "فيديو المعاينة",
    ownerInfo: "معلومات المعلن",
    mortgageCalc: "حاسبة التمويل العقاري",
    loanDuration: "مدة التمويل (سنوات)",
    interestRate: "نسبة الفائدة السنوية (%)",
    downPayment: "الدفعة المقدمة (ج.س)",
    monthlyInstallment: "القسط الشهري التقريبي",
    contactOwner: "اتصل بالمالك",
    chatNow: "محادثة فورية",
    requestViewing: "حجز موعد معاينة",
    similarProperties: "عقارات مشابهة قد تعجبك",
    specs: "المواصفات والتجهيزات",

    // Request Property
    reqPropertyTitle: "طلب عقار بمواصفات خاصة",
    postReqBtn: "نشر طلب عقاري جديد",
    reqBudget: "الميزانية المتاحة",
    reqSpecs: "المواصفات المطلوبة بالتفصيل",
    offersReceived: "العروض المقدمة على طلبك",
    noOffers: "لا توجد عروض مقدمة بعد",
    submitOffer: "تقديم عرض على هذا الطلب",

    // Owner Dashboard & CRM
    totalProperties: "إجمالي العقارات",
    viewsCount: "عدد المشاهدات",
    leadsCount: "إجمالي العملاء",
    dealsCount: "الصفقات المكتملة",
    crmTitle: "نظام إدارة العملاء (CRM)",
    pipeline: "مراحل المبيعات (Pipeline)",
    stageNew: "عميل جديد",
    stageContact: "جاري التواصل",
    stageViewing: "معاينة العقار",
    stageNegotiate: "مرحلة التفاوض",
    stageWon: "صفقة ناجحة",
    stageLost: "صفقة مرفوضة",
    addLead: "إضافة عميل محتمل",
    tasksReminders: "المهام والتذكيرات",
    dealValue: "قيمة الصفقة",
    commission: "العمولة المتوقعة",

    // AI Features
    aiTools: "أدوات الذكاء الاصطناعي العقاري",
    aiValuation: "تخمين السعر الذكي (AI)",
    aiSuggestPrice: "اقتراح السعر بالذكاء الاصطناعي",
    aiGenerateDesc: "إنشاء وصف تلقائي احترافي",
    aiGenerating: "جاري التحليل وتوليد النصوص...",
    aiPriceResult: "السعر المقترح من الذكاء الاصطناعي:",

    // Auctions
    activeAuctions: "المزادات العقارية المباشرة",
    endsIn: "ينتهي خلال:",
    startingBid: "الحد الأدنى للمزاد",
    currentBid: "المزايدة الحالية",
    placeBid: "تقديم مزايدة جديدة",
    bidsHistory: "سجل المزايدات العلنية",
    noBids: "لا توجد مزايدات بعد. كن أول المزايدين!",
    minBidError: "يجب أن تكون المزايدة أكبر من المزايدة الحالية.",

    // Services
    servicesMarket: "سوق الخدمات العقارية المساندة",
    lawyers: "محامون ومستشارون",
    engineers: "مهندسون وفحص عقاري",
    movers: "شركات نقل أثاث وشحن",
    finishing: "شركات تشطيب وتصميم",
    cleaners: "شركات تنظيف وصيانة",
    valuators: "مقيمون عقاريون معتمدون",
    providerProfile: "ملف مقدم الخدمة والتقييمات",
    ratingLabel: "التقييم العام:",
    reviewsLabel: "آراء العملاء",

    // Admin Dashboard
    userManagement: "إدارة المستخدمين والحسابات",
    propertyApproval: "مراجعة واعتماد الإعلانات",
    reportsFlagged: "بلاغات المحتوى والاحتيال",
    cityConfig: "إعدادات المدن والمناطق",
    subscriptionPlans: "باقات الاشتراكات وعمولات الدفع",
    verifyAccount: "توثيق الحساب",
    banUser: "حظر الحساب",
    approveProperty: "موافقة",
    rejectProperty: "رفض الإعلان",

    // Toast & Alerts
    success: "تمت العملية بنجاح!",
    errorAlert: "حدث خطأ ما، يرجى المحاولة لاحقاً.",
  },
  en: {
    // Navigation
    logo: "AqarPro",
    home: "Home",
    properties: "Properties",
    auctions: "Auctions",
    services: "Services Market",
    dashboard: "Dashboard",
    adminPanel: "Admin Panel",
    buyerDash: "Buyer Account",
    ownerDash: "Owner Dashboard",
    officeDash: "CRM & Agencies",
    login: "Login",
    logout: "Logout",
    signup: "Sign Up",
    profile: "Profile",
    developerTools: "Developer Tools (User Switcher)",

    // Common
    search: "Search",
    loading: "Loading...",
    save: "Save",
    delete: "Delete",
    cancel: "Cancel",
    edit: "Edit",
    add: "Add New",
    status: "Status",
    action: "Action",
    price: "Price",
    area: "Area",
    rooms: "Rooms",
    bathrooms: "Bathrooms",
    city: "City",
    region: "Region",
    yes: "Yes",
    no: "No",
    verified: "Verified",
    featured: "Featured",
    urgent: "Urgent",
    unfurnished: "Unfurnished",
    furnished: "Furnished",
    sale: "For Sale",
    rent: "For Rent",

    // Search Page
    advancedSearch: "Advanced Property Search",
    keyword: "Keyword",
    minPrice: "Min Price",
    maxPrice: "Max Price",
    propertyType: "Property Type",
    allTypes: "All Types",
    apartment: "Apartment",
    villa: "Villa",
    land: "Land",
    office: "Office",
    building: "Building",
    any: "Any",
    searchMap: "Interactive Map Search",
    compareBtn: "Compare Selected",
    addToCompare: "Add to Compare",
    removeFromCompare: "Remove Compare",
    resultsCount: "properties found",

    // Detail Page
    virtualTour: "360° Virtual Tour",
    videoShowcase: "Video Showcase",
    ownerInfo: "Advertiser Info",
    mortgageCalc: "Mortgage Calculator",
    loanDuration: "Duration (years)",
    interestRate: "Annual Interest (%)",
    downPayment: "Down Payment (SDG)",
    monthlyInstallment: "Est. Monthly Payment",
    contactOwner: "Contact Owner",
    chatNow: "Instant Chat",
    requestViewing: "Book Viewing",
    similarProperties: "Similar Properties You May Like",
    specs: "Specifications & Amenities",

    // Request Property
    reqPropertyTitle: "Post Custom Property Request",
    postReqBtn: "Post New Request",
    reqBudget: "Available Budget",
    reqSpecs: "Detailed Requirements",
    offersReceived: "Offers Submitted on Your Request",
    noOffers: "No offers submitted yet",
    submitOffer: "Submit an Offer on this Request",

    // Owner Dashboard & CRM
    totalProperties: "Total Listings",
    viewsCount: "Total Views",
    leadsCount: "Total Leads",
    dealsCount: "Deals Closed",
    crmTitle: "Customer Relationship Management (CRM)",
    pipeline: "Sales Pipeline Stages",
    stageNew: "New Lead",
    stageContact: "Contacting",
    stageViewing: "Viewing",
    stageNegotiate: "Negotiating",
    stageWon: "Closed Won",
    stageLost: "Closed Lost",
    addLead: "Add Prospect Lead",
    tasksReminders: "Tasks & Reminders",
    dealValue: "Deal Value",
    commission: "Est. Commission",

    // AI Features
    aiTools: "Real Estate AI Assistant",
    aiValuation: "Smart AI Pricing",
    aiSuggestPrice: "Suggest Price with AI",
    aiGenerateDesc: "Generate Auto Description",
    aiGenerating: "Analyzing data and generating copy...",
    aiPriceResult: "Suggested price from AI:",

    // Auctions
    activeAuctions: "Active Public Auctions",
    endsIn: "Ends in:",
    startingBid: "Starting Bid",
    currentBid: "Current Bid",
    placeBid: "Place a New Bid",
    bidsHistory: "Public Bidding History",
    noBids: "No bids placed yet. Be the first!",
    minBidError: "Bid must be greater than current bid.",

    // Services
    servicesMarket: "Real Estate Services Directory",
    lawyers: "Lawyers & Legal",
    engineers: "Engineers & Inspectors",
    movers: "Movers & Packers",
    finishing: "Interior & Finishing",
    cleaners: "Cleaning & Maintenance",
    valuators: "Certified Valuators",
    providerProfile: "Provider Profile & Reviews",
    ratingLabel: "Average Rating:",
    reviewsLabel: "Customer Reviews",

    // Admin Dashboard
    userManagement: "Users & Accounts Directory",
    propertyApproval: "Review & Approve Ads",
    reportsFlagged: "Flagged Content & Fraud Reports",
    cityConfig: "Manage Cities & Districts",
    subscriptionPlans: "Subscription Plans & Fees",
    verifyAccount: "Verify Account",
    banUser: "Ban User",
    approveProperty: "Approve",
    rejectProperty: "Reject",

    // Toast & Alerts
    success: "Operation completed successfully!",
    errorAlert: "An error occurred, please try again later.",
  },
};

const LanguageContext = createContext<LanguageContextProps | undefined>(undefined);

export const LanguageProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [language, setLanguageState] = useState<Language>("ar");

  useEffect(() => {
    const savedLang = localStorage.getItem("language") as Language;
    if (savedLang) {
      setLanguageState(savedLang);
    }
  }, []);

  const setLanguage = (lang: Language) => {
    setLanguageState(lang);
    localStorage.setItem("language", lang);
  };

  const dir = language === "ar" ? "rtl" : "ltr";

  useEffect(() => {
    document.documentElement.dir = dir;
    document.documentElement.lang = language;
  }, [dir, language]);

  const t = (key: string): string => {
    return translations[language][key] || key;
  };

  return (
    <LanguageContext.Provider value={{ language, setLanguage, dir, t }}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = () => {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error("useLanguage must be used within a LanguageProvider");
  }
  return context;
};
