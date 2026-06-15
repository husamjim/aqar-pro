"use client";

import React from "react";
import Link from "next/link";
import { useLanguage } from "@/context/LanguageContext";
import { Sparkles, Mail, Phone, MapPin, Shield } from "lucide-react";

export default function Footer() {
  const { t } = useLanguage();

  return (
    <footer className="mt-auto border-t border-gray-200 dark:border-gray-800 bg-gray-50 dark:bg-gray-950 text-gray-600 dark:text-gray-400 py-10 transition-colors duration-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Logo and Tagline */}
          <div className="md:col-span-1 space-y-4">
            <Link href="/" className="flex items-center gap-2 font-bold text-2xl text-blue-600 dark:text-blue-400">
              <Sparkles className="h-6 w-6 text-blue-500" />
              <span>{t("logo")}</span>
            </Link>
            <p className="text-sm text-gray-500 dark:text-gray-400">
              المنصة العقارية المتكاملة الرائدة لإدارة وبيع وتأجير العقارات مع تقنيات الذكاء الاصطناعي وإدارة العملاء.
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="text-sm font-semibold text-gray-900 dark:text-white uppercase tracking-wider mb-4">
              روابط سريعة
            </h3>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link href="/properties" className="hover:text-blue-600 dark:hover:text-blue-400">
                  {t("properties")}
                </Link>
              </li>
              <li>
                <Link href="/services" className="hover:text-blue-600 dark:hover:text-blue-400">
                  {t("services")}
                </Link>
              </li>
            </ul>
          </div>

          {/* Subscriptions & SaaS */}
          <div>
            <h3 className="text-sm font-semibold text-gray-900 dark:text-white uppercase tracking-wider mb-4">
              الاشتراكات والأسعار
            </h3>
            <ul className="space-y-2.5 text-sm">
              <li className="flex items-center gap-1.5">
                <span className="h-1.5 w-1.5 rounded-full bg-blue-500"></span>
                الباقة المجانية للأفراد
              </li>
              <li className="flex items-center gap-1.5">
                <span className="h-1.5 w-1.5 rounded-full bg-blue-500"></span>
                الباقة الاحترافية للملاك
              </li>
              <li className="flex items-center gap-1.5">
                <span className="h-1.5 w-1.5 rounded-full bg-blue-500"></span>
                باقة المكاتب والشركات
              </li>
            </ul>
          </div>

          {/* Contact Details */}
          <div className="space-y-3">
            <h3 className="text-sm font-semibold text-gray-900 dark:text-white uppercase tracking-wider mb-4">
              اتصل بنا
            </h3>
            <p className="flex items-center gap-2 text-sm">
              <Mail className="h-4 w-4 text-blue-500" />
              <span>support@aqarpro-sd.com</span>
            </p>
            <p className="flex items-center gap-2 text-sm">
              <Phone className="h-4 w-4 text-blue-500" />
              <span>+249 91 234 5678</span>
            </p>
            <p className="flex items-center gap-2 text-sm">
              <MapPin className="h-4 w-4 text-blue-500" />
              <span>الخرطوم، جمهورية السودان</span>
            </p>
          </div>
        </div>

        {/* Bottom copyright */}
        <div className="border-t border-gray-200 dark:border-gray-800 mt-8 pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-gray-500">
          <p>© 2026 عقار برو. جميع الحقوق محفوظة.</p>
          <div className="flex items-center gap-1.5">
            <Shield className="h-4 w-4 text-green-500" />
            <span>نظام دفع آمن وموثق 100% متوافق مع لوائح الهيئة العامة للعقار</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
