"use client";

import React, { useState, useEffect } from "react";
import { useLanguage } from "@/context/LanguageContext";
import { Calculator, Percent, Calendar, DollarSign, Wallet } from "lucide-react";

interface MortgageCalculatorProps {
  initialPrice: number;
}

export default function MortgageCalculator({ initialPrice }: MortgageCalculatorProps) {
  const { language, t } = useLanguage();
  const [price, setPrice] = useState(initialPrice);
  const [downPayment, setDownPayment] = useState(initialPrice * 0.1); // 10% default
  const [duration, setDuration] = useState(20); // 20 years default
  const [interestRate, setInterestRate] = useState(4.5); // 4.5% default
  const [monthlyInstallment, setMonthlyInstallment] = useState(0);

  useEffect(() => {
    setPrice(initialPrice);
    setDownPayment(initialPrice * 0.1);
  }, [initialPrice]);

  useEffect(() => {
    const principal = price - downPayment;
    if (principal <= 0) {
      setMonthlyInstallment(0);
      return;
    }
    const monthlyRate = interestRate / 100 / 12;
    const numberOfPayments = duration * 12;
    
    if (monthlyRate === 0) {
      setMonthlyInstallment(principal / numberOfPayments);
    } else {
      const installment = 
        (principal * monthlyRate * Math.pow(1 + monthlyRate, numberOfPayments)) / 
        (Math.pow(1 + monthlyRate, numberOfPayments) - 1);
      setMonthlyInstallment(installment);
    }
  }, [price, downPayment, duration, interestRate]);

  return (
    <div className="rounded-2xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900/60 p-6 shadow-md transition-colors duration-300">
      <h3 className="text-lg font-bold flex items-center gap-2 mb-6 text-gray-900 dark:text-white border-b border-gray-100 dark:border-gray-800 pb-3">
        <Calculator className="h-5 w-5 text-blue-500" />
        <span>{t("mortgageCalc")}</span>
      </h3>

      <div className="space-y-5">
        {/* Property Price */}
        <div>
          <label className="flex justify-between text-xs font-semibold text-gray-500 dark:text-gray-400 mb-1.5">
            <span>{language === "ar" ? "سعر العقار" : "Property Price"}</span>
            <span className="text-blue-600 dark:text-blue-400 font-bold">{price.toLocaleString()} {language === "ar" ? "ج.س" : "SDG"}</span>
          </label>
          <input
            type="range"
            min={initialPrice * 0.5}
            max={initialPrice * 2}
            step={50000}
            value={price}
            onChange={(e) => setPrice(parseFloat(e.target.value))}
            className="w-full h-1.5 bg-gray-200 dark:bg-gray-700 rounded-lg appearance-none cursor-pointer accent-blue-600"
          />
        </div>

        {/* Down Payment */}
        <div>
          <label className="flex justify-between text-xs font-semibold text-gray-500 dark:text-gray-400 mb-1.5">
            <span>{t("downPayment")}</span>
            <span className="text-blue-600 dark:text-blue-400 font-bold">{downPayment.toLocaleString()} {language === "ar" ? "ج.س" : "SDG"}</span>
          </label>
          <input
            type="range"
            min={0}
            max={price * 0.9}
            step={10000}
            value={downPayment}
            onChange={(e) => setDownPayment(parseFloat(e.target.value))}
            className="w-full h-1.5 bg-gray-200 dark:bg-gray-700 rounded-lg appearance-none cursor-pointer accent-blue-600"
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          {/* Duration */}
          <div>
            <label className="block text-xs font-semibold text-gray-500 dark:text-gray-400 mb-1.5">
              {t("loanDuration")}
            </label>
            <div className="relative">
              <Calendar className="absolute top-2.5 right-3 h-4 w-4 text-gray-400 pointer-events-none" />
              <input
                type="number"
                min={1}
                max={40}
                value={duration}
                onChange={(e) => setDuration(parseInt(e.target.value) || 1)}
                className="w-full px-3 py-2 pr-9 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-750 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>

          {/* Interest Rate */}
          <div>
            <label className="block text-xs font-semibold text-gray-500 dark:text-gray-400 mb-1.5">
              {t("interestRate")}
            </label>
            <div className="relative">
              <Percent className="absolute top-2.5 right-3 h-4 w-4 text-gray-400 pointer-events-none" />
              <input
                type="number"
                step={0.1}
                min={0.1}
                max={20}
                value={interestRate}
                onChange={(e) => setInterestRate(parseFloat(e.target.value) || 0.1)}
                className="w-full px-3 py-2 pr-9 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-750 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>
        </div>

        {/* Calculation Result */}
        <div className="mt-6 p-4 rounded-xl bg-blue-50 dark:bg-blue-950/40 border border-blue-100 dark:border-blue-900/30 text-center transition-colors">
          <div className="text-xs text-gray-500 dark:text-gray-400 font-semibold mb-1">
            {t("monthlyInstallment")}
          </div>
          <div className="text-2xl sm:text-3xl font-extrabold text-blue-600 dark:text-blue-400">
            {monthlyInstallment > 0 ? Math.round(monthlyInstallment).toLocaleString() : 0} <span className="text-sm font-normal">{language === "ar" ? "ج.س" : "SDG"} / {language === "ar" ? "شهرياً" : "mo"}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
