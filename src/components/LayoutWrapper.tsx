"use client";

import React from "react";
import { usePathname } from "next/navigation";
import Navbar from "./Navbar";
import Footer from "./Footer";
import BottomNav from "./BottomNav";
import DevSwitcher from "./DevSwitcher";

interface LayoutWrapperProps {
  children: React.ReactNode;
}

export default function LayoutWrapper({ children }: LayoutWrapperProps) {
  const pathname = usePathname();
  const isAdminPath = pathname.startsWith("/dashboard/admin");

  if (isAdminPath) {
    return (
      <div className="min-h-screen flex flex-col bg-gray-950 text-gray-150 transition-colors duration-300">
        <main className="flex-1 w-full">
          {children}
        </main>
        {/* Render DevSwitcher so that we can easily switch roles when testing the admin view! */}
        <DevSwitcher />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <main className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 pb-24 md:pb-8">
        {children}
      </main>
      <Footer />
      <BottomNav />
      <DevSwitcher />
    </div>
  );
}
