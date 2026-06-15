"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useLanguage } from "@/context/LanguageContext";
import { useAuth } from "@/context/AuthContext";
import {
  TrendingUp,
  Plus,
  Check,
  Calendar,
  User,
  Mail,
  Phone,
  ArrowRight,
  ArrowLeft,
  DollarSign,
  AlertCircle,
  FileText,
  Trash2,
  CheckSquare,
  Square,
  ChevronRight,
  ChevronLeft,
  Briefcase,
  Layers,
  Percent
} from "lucide-react";

interface Task {
  text: string;
  done: boolean;
  date: string;
}

interface Lead {
  id: string;
  officeId: string;
  name: string;
  email: string | null;
  phone: string | null;
  type: string;
  stage: string;
  value: number;
  commission: number;
  notes: string | null;
  tasks: string; // JSON string of Task[]
  createdAt: string;
}

export default function CrmDashboard() {
  const { language, t } = useLanguage();
  const { user } = useAuth();

  const [leads, setLeads] = useState<Lead[]>([]);
  const [loading, setLoading] = useState(true);

  // Modals
  const [showAddModal, setShowAddModal] = useState(false);
  const [selectedLead, setSelectedLead] = useState<Lead | null>(null);

  // Form State for Add Lead
  const [newName, setNewName] = useState("");
  const [newEmail, setNewEmail] = useState("");
  const [newPhone, setNewPhone] = useState("");
  const [newType, setNewType] = useState("LEAD");
  const [newStage, setNewStage] = useState("NEW");
  const [newValue, setNewValue] = useState("");
  const [newCommission, setNewCommission] = useState("");
  const [newNotes, setNewNotes] = useState("");

  // Task Form State (within selected lead details)
  const [newTaskText, setNewTaskText] = useState("");

  const fetchLeads = async () => {
    if (!user) return;
    setLoading(true);
    try {
      const res = await fetch(`/api/crm?officeId=${user.id}`);
      if (res.ok) {
        const data = await res.json();
        setLeads(data.leads);
      }
    } catch (err) {
      console.error("Failed to fetch CRM leads", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLeads();
  }, [user]);

  const handleAddLead = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !newName) return;

    try {
      const res = await fetch("/api/crm", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          officeId: user.id,
          name: newName,
          email: newEmail || null,
          phone: newPhone || null,
          type: newType,
          stage: newStage,
          value: newValue ? parseFloat(newValue) : 0,
          commission: newCommission ? parseFloat(newCommission) : 0,
          notes: newNotes || null,
          tasks: "[]",
        }),
      });

      if (res.ok) {
        setShowAddModal(false);
        // Reset fields
        setNewName("");
        setNewEmail("");
        setNewPhone("");
        setNewType("LEAD");
        setNewStage("NEW");
        setNewValue("");
        setNewCommission("");
        setNewNotes("");
        fetchLeads();
        alert(t("success"));
      } else {
        alert(t("errorAlert"));
      }
    } catch (err) {
      console.error(err);
      alert(t("errorAlert"));
    }
  };

  const handleUpdateStage = async (leadId: string, newStage: string) => {
    try {
      const res = await fetch("/api/crm", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: leadId,
          stage: newStage,
        }),
      });

      if (res.ok) {
        // Update local state
        setLeads((prev) =>
          prev.map((lead) => (lead.id === leadId ? { ...lead, stage: newStage } : lead))
        );
        if (selectedLead && selectedLead.id === leadId) {
          setSelectedLead((prev) => prev ? { ...prev, stage: newStage } : null);
        }
      } else {
        alert(t("errorAlert"));
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleUpdateLeadTasks = async (lead: Lead, updatedTasks: Task[]) => {
    try {
      const tasksStr = JSON.stringify(updatedTasks);
      const res = await fetch("/api/crm", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: lead.id,
          tasks: tasksStr,
        }),
      });

      if (res.ok) {
        const updated = { ...lead, tasks: tasksStr };
        setLeads((prev) => prev.map((l) => (l.id === lead.id ? updated : l)));
        setSelectedLead(updated);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleAddTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedLead || !newTaskText.trim()) return;

    const currentTasks: Task[] = JSON.parse(selectedLead.tasks || "[]");
    const updatedTasks: Task[] = [
      ...currentTasks,
      { text: newTaskText, done: false, date: new Date().toISOString() },
    ];
    handleUpdateLeadTasks(selectedLead, updatedTasks);
    setNewTaskText("");
  };

  const handleToggleTask = (taskIndex: number) => {
    if (!selectedLead) return;

    const currentTasks: Task[] = JSON.parse(selectedLead.tasks || "[]");
    const updatedTasks = currentTasks.map((t, idx) =>
      idx === taskIndex ? { ...t, done: !t.done } : t
    );
    handleUpdateLeadTasks(selectedLead, updatedTasks);
  };

  const handleUpdateNotes = async (leadId: string, updatedNotes: string) => {
    try {
      const res = await fetch("/api/crm", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: leadId,
          notes: updatedNotes,
        }),
      });

      if (res.ok) {
        setLeads((prev) =>
          prev.map((l) => (l.id === leadId ? { ...l, notes: updatedNotes } : l))
        );
        if (selectedLead && selectedLead.id === leadId) {
          setSelectedLead((prev) => prev ? { ...prev, notes: updatedNotes } : null);
        }
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Kanban setup
  const stages = [
    { key: "NEW", titleAr: "عميل جديد", titleEn: "New Lead", color: "bg-blue-500/15 text-blue-500 border-blue-500/20" },
    { key: "CONTACTING", titleAr: "جاري التواصل", titleEn: "Contacting", color: "bg-amber-500/15 text-amber-500 border-amber-500/20" },
    { key: "VIEWING", titleAr: "معاينة العقار", titleEn: "Viewing", color: "bg-purple-500/15 text-purple-500 border-purple-500/20" },
    { key: "NEGOTIATING", titleAr: "مفاوضات", titleEn: "Negotiating", color: "bg-indigo-500/15 text-indigo-500 border-indigo-500/20" },
    { key: "WON", titleAr: "صفقة ناجحة 🎉", titleEn: "Won Deal 🎉", color: "bg-emerald-500/15 text-emerald-500 border-emerald-500/20" },
    { key: "LOST", titleAr: "صفقة ضائعة", titleEn: "Lost Deal", color: "bg-rose-500/15 text-rose-500 border-rose-500/20" },
  ];

  if (!user) {
    return (
      <div className="text-center py-20 text-red-500 font-bold">
        {language === "ar" ? "يرجى تسجيل الدخول كصاحب مكتب عقاري لعرض الـ CRM." : "Please login as a real estate office to view the CRM."}
      </div>
    );
  }

  // Statistics calculation
  const totalLeads = leads.length;
  const activeLeads = leads.filter((l) => l.stage !== "WON" && l.stage !== "LOST");
  const totalPipelineValue = activeLeads.reduce((acc, l) => acc + l.value, 0);
  const totalEstCommission = activeLeads.reduce((acc, l) => acc + l.commission, 0);
  const closedWonValue = leads.filter((l) => l.stage === "WON").reduce((acc, l) => acc + l.value, 0);
  const closedWonCommission = leads.filter((l) => l.stage === "WON").reduce((acc, l) => acc + l.commission, 0);

  return (
    <div className="space-y-8 pb-16">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center border-b border-gray-200 dark:border-gray-800 pb-4 gap-4">
        <div>
          <div className="flex items-center gap-2">
            <Link
              href="/dashboard/owner"
              className="text-xs text-blue-600 dark:text-blue-400 hover:underline flex items-center gap-1"
            >
              {language === "ar" ? "← العودة للوحة التحكم" : "← Back to Dashboard"}
            </Link>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-900 dark:text-white mt-1 flex items-center gap-2">
            <TrendingUp className="h-6 w-6 text-emerald-500" />
            <span>{language === "ar" ? "إدارة علاقات العملاء والصفقات (CRM)" : "CRM & Deal Pipeline"}</span>
          </h1>
          <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
            {language === "ar"
              ? `مكتب: ${user.name} | تتبع مراحل مبيعاتك وعملائك لزيادة الأرباح الكلية والعمولات.`
              : `Office: ${user.name} | Track customer pipelines, tasks, and maximize active commissions.`}
          </p>
        </div>

        <button
          onClick={() => setShowAddModal(true)}
          className="px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold shadow-lg flex items-center gap-1.5 transition-all transform hover:-translate-y-0.5"
        >
          <Plus className="h-4 w-4" />
          <span>{language === "ar" ? "إضافة عميل محتمل" : "Add New Lead"}</span>
        </button>
      </div>

      {/* Stats Widget Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <div className="p-5 rounded-2xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900/40 flex items-center gap-4 shadow-sm">
          <div className="p-3 bg-blue-50 dark:bg-blue-950/50 text-blue-600 dark:text-blue-400 rounded-xl">
            <User className="h-6 w-6" />
          </div>
          <div>
            <div className="text-[10px] text-gray-400 font-bold uppercase">{language === "ar" ? "إجمالي العملاء" : "Total Leads"}</div>
            <div className="text-2xl font-black text-gray-900 dark:text-white mt-0.5">{totalLeads}</div>
            <div className="text-[10px] text-gray-500 mt-0.5">{activeLeads.length} نشطين حالياً</div>
          </div>
        </div>

        <div className="p-5 rounded-2xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900/40 flex items-center gap-4 shadow-sm">
          <div className="p-3 bg-emerald-50 dark:bg-emerald-950/50 text-emerald-600 dark:text-emerald-400 rounded-xl">
            <Briefcase className="h-6 w-6" />
          </div>
          <div>
            <div className="text-[10px] text-gray-400 font-bold uppercase">{language === "ar" ? "قيمة خط المبيعات النشط" : "Active Pipeline Value"}</div>
            <div className="text-xl font-black text-gray-900 dark:text-white mt-0.5">
              {totalPipelineValue.toLocaleString()} SDG
            </div>
            <div className="text-[10px] text-gray-500 mt-0.5">من غير الصفقات المكتملة</div>
          </div>
        </div>

        <div className="p-5 rounded-2xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900/40 flex items-center gap-4 shadow-sm">
          <div className="p-3 bg-indigo-50 dark:bg-indigo-950/50 text-indigo-600 dark:text-indigo-400 rounded-xl">
            <Percent className="h-6 w-6" />
          </div>
          <div>
            <div className="text-[10px] text-gray-400 font-bold uppercase">{language === "ar" ? "العمولات المتوقعة (النشطة)" : "Est. Active Commissions"}</div>
            <div className="text-xl font-black text-gray-900 dark:text-white mt-0.5">
              {totalEstCommission.toLocaleString()} SDG
            </div>
            <div className="text-[10px] text-gray-500 mt-0.5">متوسط نسبة العمولة: 2.5%</div>
          </div>
        </div>

        <div className="p-5 rounded-2xl border border-emerald-200 dark:border-emerald-900/60 bg-emerald-500/5 dark:bg-emerald-950/20 flex items-center gap-4 shadow-sm">
          <div className="p-3 bg-emerald-100 dark:bg-emerald-900/40 text-emerald-700 dark:text-emerald-300 rounded-xl">
            <Check className="h-6 w-6" />
          </div>
          <div>
            <div className="text-[10px] text-emerald-755 dark:text-emerald-400 font-bold uppercase">{language === "ar" ? "الصفقات المكتملة الناجحة" : "Won Closed Deals"}</div>
            <div className="text-lg font-black text-emerald-700 dark:text-emerald-300 mt-0.5">
              {closedWonValue.toLocaleString()} SDG
            </div>
            <div className="text-[10px] text-emerald-650 dark:text-emerald-450 mt-0.5">عمولات مستلمة: {closedWonCommission.toLocaleString()} SDG</div>
          </div>
        </div>
      </div>

      {/* Kanban Pipeline Board */}
      <div className="overflow-x-auto pb-4">
        <div className="flex gap-4 min-w-[1200px] items-start">
          {stages.map((stage) => {
            const stageLeads = leads.filter((l) => l.stage === stage.key);
            return (
              <div
                key={stage.key}
                className="flex-1 min-w-[220px] bg-gray-50/70 dark:bg-gray-900/25 border border-gray-200 dark:border-gray-800 rounded-2xl p-3 space-y-4"
              >
                {/* Column Title */}
                <div className={`p-2.5 rounded-xl border font-bold text-xs flex justify-between items-center ${stage.color}`}>
                  <span>{language === "ar" ? stage.titleAr : stage.titleEn}</span>
                  <span className="px-2 py-0.5 bg-black/10 dark:bg-white/10 rounded-full font-mono text-[10px]">
                    {stageLeads.length}
                  </span>
                </div>

                {/* Cards Container */}
                <div className="space-y-3 min-h-[400px]">
                  {stageLeads.length === 0 ? (
                    <div className="text-center py-12 text-[10px] text-gray-400 border-2 border-dashed border-gray-200 dark:border-gray-800/80 rounded-xl">
                      {language === "ar" ? "اسحب أو أضف عميلاً هنا" : "Empty column"}
                    </div>
                  ) : (
                    stageLeads.map((lead) => {
                      const tasksList: Task[] = JSON.parse(lead.tasks || "[]");
                      const pendingTasks = tasksList.filter((t) => !t.done).length;

                      return (
                        <div
                          key={lead.id}
                          onClick={() => setSelectedLead(lead)}
                          className="p-3.5 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-850 rounded-xl shadow-sm hover:shadow-md hover:border-blue-500/40 dark:hover:border-blue-500/40 cursor-pointer transition-all space-y-3 relative group"
                        >
                          {/* Client details */}
                          <div className="space-y-1">
                            <div className="flex justify-between items-start gap-1">
                              <h4 className="font-bold text-xs text-gray-900 dark:text-white line-clamp-1">
                                {lead.name}
                              </h4>
                              <span className="text-[8px] bg-gray-100 dark:bg-gray-800 text-gray-500 px-1 py-0.2 rounded font-mono uppercase font-bold">
                                {lead.type}
                              </span>
                            </div>

                            {lead.phone && (
                              <p className="text-[10px] text-gray-500 font-mono flex items-center gap-1">
                                <Phone className="h-3 w-3 text-gray-400" />
                                <span>{lead.phone}</span>
                              </p>
                            )}
                          </div>

                          {/* Valuation details */}
                          <div className="flex justify-between items-center text-[10px] border-t border-b border-gray-100 dark:border-gray-800 py-1.5">
                            <div>
                              <span className="text-gray-400 block text-[8px] uppercase">{language === "ar" ? "الصفقة" : "Value"}</span>
                              <span className="font-bold text-gray-800 dark:text-gray-200">{lead.value.toLocaleString()} SDG</span>
                            </div>
                            <div className="text-right">
                              <span className="text-gray-400 block text-[8px] uppercase">{language === "ar" ? "العمولة" : "Comm."}</span>
                              <span className="font-bold text-emerald-600 dark:text-emerald-400">{lead.commission.toLocaleString()} SDG</span>
                            </div>
                          </div>

                          {/* Bottom info */}
                          <div className="flex justify-between items-center">
                            <span className="text-[9px] text-gray-400">
                              📅 {new Date(lead.createdAt).toLocaleDateString()}
                            </span>

                            {pendingTasks > 0 && (
                              <span className="text-[9px] bg-amber-500/10 text-amber-500 px-1.5 py-0.5 rounded-full font-bold">
                                {pendingTasks} {language === "ar" ? "مهام معلقة" : "pending tasks"}
                              </span>
                            )}
                          </div>

                          {/* Quick Stage shifting Buttons */}
                          <div className="absolute top-1/2 -translate-y-1/2 right-1.5 opacity-0 group-hover:opacity-100 flex flex-col gap-1 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 p-1 rounded-lg shadow-md transition-opacity">
                            {stages.map((stg, index) => {
                              const currentStageIdx = stages.findIndex((s) => s.key === lead.stage);
                              // Allow moving to adjacent stages easily
                              if (Math.abs(index - currentStageIdx) === 1) {
                                const isForward = index > currentStageIdx;
                                return (
                                  <button
                                    key={stg.key}
                                    title={`Move to ${stg.key}`}
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      handleUpdateStage(lead.id, stg.key);
                                    }}
                                    className="p-1 hover:bg-gray-150 dark:hover:bg-gray-800 rounded text-gray-500 dark:text-gray-400 transition-colors"
                                  >
                                    {isForward ? (
                                      language === "ar" ? <ArrowLeft className="h-3 w-3" /> : <ArrowRight className="h-3 w-3" />
                                    ) : (
                                      language === "ar" ? <ArrowRight className="h-3 w-3" /> : <ArrowLeft className="h-3 w-3" />
                                    )}
                                  </button>
                                );
                              }
                              return null;
                            })}
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Details & Tasks Modal */}
      {selectedLead && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-2xl p-6 max-w-2xl w-full max-h-[85vh] overflow-y-auto space-y-6 shadow-2xl relative">
            <button
              onClick={() => setSelectedLead(null)}
              className="absolute top-4 right-4 text-gray-400 hover:text-gray-650 dark:hover:text-gray-200 font-bold"
            >
              ✕
            </button>

            {/* Modal Header */}
            <div>
              <div className="flex items-center gap-2">
                <span className="text-[10px] bg-blue-100 dark:bg-blue-900/35 text-blue-800 dark:text-blue-300 px-2 py-0.5 rounded font-mono uppercase font-bold">
                  {selectedLead.type}
                </span>
                <span className="text-[10px] bg-emerald-100 dark:bg-emerald-900/35 text-emerald-800 dark:text-emerald-300 px-2 py-0.5 rounded font-mono uppercase font-bold">
                  {selectedLead.stage}
                </span>
              </div>
              <h2 className="text-xl font-extrabold text-gray-900 dark:text-white mt-1.5 flex items-center gap-2">
                <User className="h-5 w-5 text-blue-500" />
                <span>{selectedLead.name}</span>
              </h2>
            </div>

            {/* Details Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 border-t border-b border-gray-100 dark:border-gray-800 py-4">
              <div className="space-y-2.5">
                <h3 className="font-bold text-xs text-gray-400 uppercase">{language === "ar" ? "بيانات الاتصال" : "Contact Details"}</h3>
                <div className="space-y-1.5 text-xs text-gray-600 dark:text-gray-300">
                  {selectedLead.phone && (
                    <p className="flex items-center gap-1.5 font-mono">
                      <Phone className="h-4 w-4 text-gray-400" />
                      <span>{selectedLead.phone}</span>
                    </p>
                  )}
                  {selectedLead.email && (
                    <p className="flex items-center gap-1.5">
                      <Mail className="h-4 w-4 text-gray-400" />
                      <span>{selectedLead.email}</span>
                    </p>
                  )}
                  <p className="text-gray-400">
                    {language === "ar" ? "تاريخ الإضافة: " : "Created: "}{new Date(selectedLead.createdAt).toLocaleString()}
                  </p>
                </div>
              </div>

              <div className="space-y-2.5">
                <h3 className="font-bold text-xs text-gray-400 uppercase">{language === "ar" ? "الجانب المالي للعميل" : "Financial Projection"}</h3>
                <div className="grid grid-cols-2 gap-2 text-xs">
                  <div className="p-2.5 bg-gray-50 dark:bg-gray-950 rounded-lg border border-gray-150 dark:border-gray-850">
                    <span className="text-gray-455 block text-[9px]">{language === "ar" ? "حجم الصفقة" : "Deal Value"}</span>
                    <span className="font-black text-gray-900 dark:text-white mt-1 block">
                      {selectedLead.value.toLocaleString()} SDG
                    </span>
                  </div>
                  <div className="p-2.5 bg-emerald-500/5 dark:bg-emerald-950/20 rounded-lg border border-emerald-200/50 dark:border-emerald-950/60">
                    <span className="text-emerald-600 dark:text-emerald-455 block text-[9px]">{language === "ar" ? "العمولة المقدرة" : "Est. Commission"}</span>
                    <span className="font-black text-emerald-600 dark:text-emerald-400 mt-1 block">
                      {selectedLead.commission.toLocaleString()} SDG
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Stages Shifter */}
            <div className="space-y-2">
              <h3 className="font-bold text-xs text-gray-450 uppercase">{language === "ar" ? "تغيير مرحلة العميل" : "Update Stage Pipeline"}</h3>
              <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
                {stages.map((stg) => (
                  <button
                    key={stg.key}
                    onClick={() => handleUpdateStage(selectedLead.id, stg.key)}
                    className={`py-2 text-[10px] font-bold rounded-lg border transition-all ${
                      selectedLead.stage === stg.key
                        ? "bg-blue-600 text-white border-blue-600 shadow-sm"
                        : "bg-gray-50 dark:bg-gray-950 hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-500 border-gray-200 dark:border-gray-800"
                    }`}
                  >
                    {language === "ar" ? stg.titleAr.replace(" 🎉", "") : stg.titleEn.replace(" 🎉", "")}
                  </button>
                ))}
              </div>
            </div>

            {/* CRM Notes & Tasks Panel */}
            <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
              {/* Tasks List */}
              <div className="md:col-span-7 space-y-4">
                <h3 className="font-bold text-sm text-gray-900 dark:text-white flex items-center gap-1">
                  <CheckSquare className="h-4.5 w-4.5 text-blue-500" />
                  <span>{language === "ar" ? "المهام والتذكيرات" : "Tasks & Reminders"}</span>
                </h3>

                {/* Add Task Form */}
                <form onSubmit={handleAddTask} className="flex gap-2">
                  <input
                    type="text"
                    required
                    placeholder={language === "ar" ? "إضافة مهمة جديدة..." : "Add new reminder task..."}
                    value={newTaskText}
                    onChange={(e) => setNewTaskText(e.target.value)}
                    className="flex-1 px-3 py-1.5 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-750 rounded-lg text-xs focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                  <button
                    type="submit"
                    className="px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-bold shadow"
                  >
                    {language === "ar" ? "إضافة" : "Add"}
                  </button>
                </form>

                {/* Tasks Iterator */}
                <div className="space-y-2 max-h-[200px] overflow-y-auto pr-1">
                  {JSON.parse(selectedLead.tasks || "[]").length === 0 ? (
                    <p className="text-center text-xs text-gray-400 py-6 border border-dashed border-gray-100 dark:border-gray-800 rounded-lg">
                      {language === "ar" ? "لا توجد مهام حالياً. خطط ليومك!" : "No tasks added yet."}
                    </p>
                  ) : (
                    JSON.parse(selectedLead.tasks || "[]").map((task: Task, idx: number) => (
                      <div
                        key={idx}
                        onClick={() => handleToggleTask(idx)}
                        className={`flex items-start gap-2.5 p-2.5 rounded-lg border cursor-pointer transition-all ${
                          task.done
                            ? "bg-gray-50 dark:bg-gray-950/40 text-gray-400 border-gray-100 dark:border-gray-900 line-through"
                            : "bg-white dark:bg-gray-900 border-gray-200 dark:border-gray-800 hover:border-blue-500/20"
                        }`}
                      >
                        <button className="pt-0.5">
                          {task.done ? (
                            <CheckSquare className="h-4.5 w-4.5 text-emerald-500" />
                          ) : (
                            <Square className="h-4.5 w-4.5 text-gray-400" />
                          )}
                        </button>
                        <div className="text-xs space-y-0.5">
                          <p className="font-semibold">{task.text}</p>
                          <p className="text-[9px] text-gray-400 font-mono">
                            📅 {new Date(task.date).toLocaleDateString()}
                          </p>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>

              {/* CRM Notes */}
              <div className="md:col-span-5 space-y-3">
                <h3 className="font-bold text-sm text-gray-900 dark:text-white flex items-center gap-1">
                  <FileText className="h-4.5 w-4.5 text-blue-500" />
                  <span>{language === "ar" ? "ملاحظات تفصيلية" : "Client Notes"}</span>
                </h3>
                <textarea
                  rows={6}
                  placeholder={language === "ar" ? "اكتب هنا تفاصيل العميل، الاتفاقيات، المتطلبات الخاصة..." : "Type custom requirements, details or notes..."}
                  defaultValue={selectedLead.notes || ""}
                  onBlur={(e) => handleUpdateNotes(selectedLead.id, e.target.value)}
                  className="w-full p-3 bg-gray-50 dark:bg-gray-850 border border-gray-200 dark:border-gray-750 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
                <p className="text-[9px] text-gray-400 text-center">
                  * يتم حفظ الملاحظات تلقائياً عند الخروج من صندوق الكتابة.
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Add Lead Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-2xl p-6 max-w-lg w-full my-8 space-y-4 shadow-2xl">
            <div className="flex justify-between items-center border-b border-gray-100 dark:border-gray-800 pb-2">
              <h3 className="text-base font-bold text-gray-900 dark:text-white flex items-center gap-2">
                <User className="h-5 w-5 text-emerald-500" />
                <span>{language === "ar" ? "تسجيل عميل محتمل جديد" : "Create New CRM Lead"}</span>
              </h3>
              <button
                onClick={() => setShowAddModal(false)}
                className="text-gray-400 hover:text-gray-650 dark:hover:text-gray-200"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleAddLead} className="space-y-4 text-xs">
              <div className="space-y-1">
                <label className="block font-semibold text-gray-500 dark:text-gray-400 mb-1">اسم العميل بالكامل *</label>
                <input
                  type="text"
                  required
                  placeholder="محمد بن عبد الرحمن"
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  className="w-full px-3 py-2 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-750 rounded-lg text-xs focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="block font-semibold text-gray-500 dark:text-gray-400 mb-1">رقم الجوال</label>
                  <input
                    type="text"
                    placeholder="+249 91 234 5678"
                    value={newPhone}
                    onChange={(e) => setNewPhone(e.target.value)}
                    className="w-full px-3 py-2 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-750 rounded-lg text-xs focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>
                <div className="space-y-1">
                  <label className="block font-semibold text-gray-500 dark:text-gray-400 mb-1">البريد الإلكتروني</label>
                  <input
                    type="email"
                    placeholder="client@email.com"
                    value={newEmail}
                    onChange={(e) => setNewEmail(e.target.value)}
                    className="w-full px-3 py-2 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-750 rounded-lg text-xs focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="block font-semibold text-gray-500 dark:text-gray-400 mb-1">نوع المعاملة</label>
                  <select
                    value={newType}
                    onChange={(e) => setNewType(e.target.value)}
                    className="w-full px-3 py-2 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-750 rounded-lg text-xs focus:outline-none"
                  >
                    <option value="LEAD">مشتري محتمل (Lead)</option>
                    <option value="PROSPECT">مستثمر (Prospect)</option>
                    <option value="BUYER">مشتري عقار (Buyer)</option>
                    <option value="TENANT">مستأجر عقار (Tenant)</option>
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="block font-semibold text-gray-500 dark:text-gray-400 mb-1">المرحلة الابتدائية</label>
                  <select
                    value={newStage}
                    onChange={(e) => setNewStage(e.target.value)}
                    className="w-full px-3 py-2 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-750 rounded-lg text-xs focus:outline-none"
                  >
                    <option value="NEW">عميل جديد (NEW)</option>
                    <option value="CONTACTING">جاري التواصل (CONTACTING)</option>
                    <option value="VIEWING">معاينة العقار (VIEWING)</option>
                    <option value="NEGOTIATING">التفاوض (NEGOTIATING)</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="block font-semibold text-gray-500 dark:text-gray-400 mb-1">قيمة الصفقة الإجمالية (SDG)</label>
                  <input
                    type="number"
                    placeholder="1,500,000"
                    value={newValue}
                    onChange={(e) => setNewValue(e.target.value)}
                    className="w-full px-3 py-2 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-750 rounded-lg text-xs focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>
                <div className="space-y-1">
                  <label className="block font-semibold text-gray-500 dark:text-gray-400 mb-1">العمولة المتوقعة (SDG)</label>
                  <input
                    type="number"
                    placeholder="37,500"
                    value={newCommission}
                    onChange={(e) => setNewCommission(e.target.value)}
                    className="w-full px-3 py-2 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-750 rounded-lg text-xs focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="block font-semibold text-gray-500 dark:text-gray-400 mb-1">ملاحظات واحتياجات العميل</label>
                <textarea
                  rows={3}
                  placeholder="يبحث عن شقة 3 غرف في حي المنشية بالخرطوم بميزانية محددة..."
                  value={newNotes}
                  onChange={(e) => setNewNotes(e.target.value)}
                  className="w-full px-3 py-2 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-750 rounded-lg text-xs focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t border-gray-100 dark:border-gray-800">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 border border-gray-200 dark:border-gray-750 rounded-lg font-bold hover:bg-gray-50 dark:hover:bg-gray-800"
                >
                  {t("cancel")}
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg font-bold shadow"
                >
                  {t("save")}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
