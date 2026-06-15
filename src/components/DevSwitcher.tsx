"use client";

import React, { useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { useLanguage } from "@/context/LanguageContext";
import { Terminal, Users, User, ArrowRightLeft, ChevronUp, ChevronDown } from "lucide-react";

export default function DevSwitcher() {
  const { user, allMockUsers, switchUser } = useAuth();
  const { t } = useLanguage();
  const [isOpen, setIsOpen] = useState(true);

  if (allMockUsers.length === 0) return null;

  return (
    <div className="fixed bottom-4 left-4 z-50 max-w-sm rounded-xl border border-blue-500/30 bg-gray-900/90 text-white shadow-2xl backdrop-blur-md transition-all duration-300 overflow-hidden font-sans">
      {/* Toggle Header */}
      <button 
        onClick={() => setIsOpen(!isOpen)}
        className="w-full flex items-center justify-between px-4 py-2.5 bg-blue-950/40 border-b border-gray-800 text-xs font-semibold tracking-wider uppercase text-blue-400 hover:bg-blue-950/60 transition-colors"
      >
        <span className="flex items-center gap-1.5">
          <Terminal className="h-3.5 w-3.5" />
          {t("developerTools")}
        </span>
        {isOpen ? <ChevronDown className="h-3.5 w-3.5" /> : <ChevronUp className="h-3.5 w-3.5" />}
      </button>

      {/* Switcher Body */}
      {isOpen && (
        <div className="p-3.5 space-y-3">
          <div className="text-xs text-gray-400">
            انقر للتبديل الفوري بين أدوار المستخدمين لتجربة لوحات التحكم والصلاحيات المختلفة:
          </div>

          <div className="grid grid-cols-2 gap-1.5">
            {/* Guest Option */}
            <button
              onClick={() => switchUser("guest")}
              className={`flex items-center justify-start gap-2 px-2.5 py-2 rounded-lg text-xs font-medium transition-all text-left ${
                !user
                  ? "bg-blue-600 text-white shadow"
                  : "bg-gray-800/60 hover:bg-gray-800 text-gray-300"
              }`}
            >
              <User className="h-3.5 w-3.5" />
              <div className="truncate text-right w-full">
                <div className="font-semibold">زائر (بدون دخول)</div>
                <div className="text-[10px] opacity-75">GUEST</div>
              </div>
            </button>

            {/* Seeded Users */}
            {allMockUsers.map((u) => {
              const isSelected = user?.id === u.id;
              let roleColor = "bg-gray-700";
              if (u.role === "ADMIN") roleColor = "bg-purple-900/50 text-purple-200 border border-purple-500/30";
              if (u.role === "OWNER" && u.badgeType === "VERIFIED_OFFICE") roleColor = "bg-emerald-900/50 text-emerald-200 border border-emerald-500/30";
              if (u.role === "OWNER" && u.badgeType === "VERIFIED_OWNER") roleColor = "bg-amber-900/50 text-amber-200 border border-amber-500/30";

              return (
                <button
                  key={u.id}
                  onClick={() => switchUser(u.id)}
                  className={`flex items-center justify-start gap-2 px-2 py-1.5 rounded-lg text-xs font-medium transition-all text-left ${
                    isSelected
                      ? "bg-blue-600 text-white shadow ring-2 ring-blue-400"
                      : "bg-gray-800/60 hover:bg-gray-800 text-gray-300"
                  }`}
                >
                  <Users className="h-3.5 w-3.5" />
                  <div className="truncate text-right w-full">
                    <div className="font-semibold truncate">{u.name.split(" ")[0]}</div>
                    <div className={`text-[9px] px-1 py-0.2 rounded mt-0.5 inline-block font-mono ${roleColor}`}>
                      {u.role === "OWNER" ? (u.badgeType === "VERIFIED_OFFICE" ? "OFFICE" : "OWNER") : u.role}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>

          {user && (
            <div className="mt-2 pt-2 border-t border-gray-800 flex items-center justify-between text-[11px] text-gray-400">
              <span>المستخدم الحالي:</span>
              <span className="font-semibold text-blue-400">{user.name} ({user.role})</span>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
