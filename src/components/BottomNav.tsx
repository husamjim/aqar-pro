"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useLanguage } from "@/context/LanguageContext";
import { useAuth } from "@/context/AuthContext";
import { Home, Search, Wrench, User, Building, TrendingUp } from "lucide-react";

export default function BottomNav() {
  const { language } = useLanguage();
  const { user } = useAuth();
  const pathname = usePathname();

  const isActive = (path: string) => {
    if (path === "/") {
      return pathname === "/";
    }
    return pathname.startsWith(path);
  };

  // Determine user role and generate items
  const isOwner = user && user.role === "OWNER";
  const isAdmin = user && user.role === "ADMIN";
  const isMaintenance = user && user.role === "MAINTENANCE";

  const adminItems = [
    { href: "/dashboard/admin", labelAr: "الإدارة", labelEn: "Admin", icon: User },
    { href: "/properties", labelAr: "العقارات", labelEn: "Explore", icon: Search },
    { href: "/services", labelAr: "الخدمات", labelEn: "Services", icon: Wrench },
    { href: "/", labelAr: "الرئيسية", labelEn: "Home", icon: Home },
  ];

  const maintenanceItems = [
    { href: "/dashboard/maintenance", labelAr: "الصيانة", labelEn: "Maintenance", icon: Wrench },
    { href: "/properties", labelAr: "العقارات", labelEn: "Explore", icon: Search },
    { href: "/", labelAr: "الرئيسية", labelEn: "Home", icon: Home },
  ];

  const ownerItems = [
    { href: "/dashboard/owner", labelAr: "عقاراتي", labelEn: "Listings", icon: Building },
    { href: "/dashboard/owner/crm", labelAr: "العملاء", labelEn: "CRM", icon: TrendingUp },
    { href: "/services", labelAr: "الخدمات", labelEn: "Services", icon: Wrench },
    { href: "/", labelAr: "الموقع العام", labelEn: "Public View", icon: Home },
  ];

  const buyerItems = [
    { href: "/", labelAr: "الرئيسية", labelEn: "Home", icon: Home },
    { href: "/properties", labelAr: "استكشف", labelEn: "Explore", icon: Search },
    { href: "/services", labelAr: "الخدمات", labelEn: "Services", icon: Wrench },
    { 
      href: user ? "/dashboard/buyer" : "/login", 
      labelAr: user ? "طلباتي" : "دخول", 
      labelEn: user ? "Requests" : "Login", 
      icon: User 
    },
  ];

  let navItems = buyerItems;
  if (isAdmin) {
    navItems = adminItems;
  } else if (isMaintenance) {
    navItems = maintenanceItems;
  } else if (isOwner) {
    navItems = ownerItems;
  }

  return (
    <div className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/90 dark:bg-gray-950/90 border-t border-gray-200 dark:border-gray-800 backdrop-blur-lg px-2 py-2 shadow-xl pb-[max(0.5rem,env(safe-area-inset-bottom))] transition-colors duration-300">
      <div className="flex justify-around items-center max-w-md mx-auto">
        {navItems.map((item) => {
          const Icon = item.icon;
          const active = isActive(item.href);
          const label = language === "ar" ? item.labelAr : item.labelEn;

          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex flex-col items-center gap-1.5 py-1 px-3.5 rounded-xl transition-all duration-200 ${
                active
                  ? "text-blue-600 dark:text-blue-400 scale-105 font-bold"
                  : "text-gray-400 hover:text-gray-650 dark:hover:text-gray-300"
              }`}
            >
              <div className={`p-1.5 rounded-lg transition-colors ${
                active ? "bg-blue-50 dark:bg-blue-900/35" : ""
              }`}>
                <Icon className="h-5 w-5" />
              </div>
              <span className="text-[10px] tracking-wide font-medium leading-none">
                {label}
              </span>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
