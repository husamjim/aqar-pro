"use client";

import React from "react";
import Link from "next/link";
import { Wrench, ArrowLeft, Shield } from "lucide-react";

export default function MaintenancePage() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-[#030712] text-gray-100 font-sans p-4 relative overflow-hidden">
      {/* Background decorations */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-blue-500/10 rounded-full blur-3xl pointer-events-none"></div>
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none"></div>

      <div className="max-w-md w-full bg-[#1f2937]/30 border border-gray-800 rounded-3xl p-8 text-center space-y-6 backdrop-blur-xl shadow-2xl relative z-10">
        
        {/* Animated wrench icon */}
        <div className="h-20 w-20 rounded-full bg-blue-550/10 border border-blue-500/20 flex items-center justify-center mx-auto text-blue-400">
          <Wrench className="h-10 w-10 animate-bounce" />
        </div>

        {/* Message */}
        <div className="space-y-3">
          <h1 className="text-xl sm:text-2xl font-black text-white">المنصة قيد أعمال الصيانة 🛠️</h1>
          <p className="text-sm font-semibold text-blue-400">عقار برو - السودان</p>
          <p className="text-xs text-gray-400 leading-relaxed max-w-sm mx-auto">
            نعتذر عن الإزعاج! نقوم حالياً بإجراء تحديثات وتحسينات تقنية مخططة ومجدولة لنظام عقار برو لنقدم لكم أفضل تجربة تسوق عقارية في السودان.
          </p>
        </div>

        {/* Custom progress indicators */}
        <div className="pt-2 space-y-2 max-w-xs mx-auto">
          <div className="flex justify-between text-[10px] font-bold text-gray-500">
            <span>تحسين أداء النظام</span>
            <span>90% مكتمل</span>
          </div>
          <div className="w-full h-1.5 bg-gray-850 rounded-full overflow-hidden">
            <div className="bg-blue-650 h-full rounded-full w-[90%] animate-pulse" />
          </div>
        </div>

        {/* Home button / redirect check */}
        <div className="pt-4">
          <Link
            href="/"
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-gray-900 border border-gray-800 hover:bg-gray-800 text-white rounded-xl text-xs font-bold transition-all shadow-sm"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>إعادة فحص الاتصال</span>
          </Link>
        </div>
      </div>

      {/* Staff Login Link */}
      <div className="mt-8 text-center relative z-10">
        <Link
          href="/login"
          className="text-[10px] text-gray-600 hover:text-blue-500 flex items-center gap-1 mx-auto transition-colors justify-center font-medium"
        >
          <Shield className="h-3 w-3" />
          <span>بوابة دخول المهندسين والموظفين</span>
        </Link>
      </div>
    </div>
  );
}
