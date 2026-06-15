"use client";

import React, { useState, useEffect, use } from "react";
import Link from "next/link";
import { useLanguage } from "@/context/LanguageContext";
import { useAuth } from "@/context/AuthContext";
import VirtualTour from "@/components/VirtualTour";
import InteractiveMap from "@/components/InteractiveMap";
import MortgageCalculator from "@/components/MortgageCalculator";
import { 
  MapPin, 
  Sparkles, 
  Calendar, 
  MessageSquare, 
  PhoneCall, 
  ShieldCheck, 
  ChevronLeft,
  ChevronRight,
  Send,
  Building,
  User as UserIcon,
  CheckCircle,
  Eye
} from "lucide-react";

interface Property {
  id: string;
  title: string;
  titleEn: string;
  description: string;
  descriptionEn: string;
  price: number;
  area: number;
  rooms: number;
  bathrooms: number;
  type: string;
  status: string;
  isFurnished: boolean;
  photos: string;
  videoUrl: string | null;
  virtualTourUrl: string | null;
  lat: number;
  lng: number;
  viewsCount: number;
  isFeatured: boolean;
  isUrgent: boolean;
  city: string;
  region: string;
  ownerId: string;
  owner: {
    id: string;
    name: string;
    email: string;
    phone: string | null;
    isVerified: boolean;
    badgeType: string;
    rating: number;
  };
}

export default function PropertyDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const { language, t } = useLanguage();
  const { user } = useAuth();

  const [property, setProperty] = useState<Property | null>(null);
  const [similarProperties, setSimilarProperties] = useState<Property[]>([]);
  const [loading, setLoading] = useState(true);

  // Gallery state
  const [activePhoto, setActivePhoto] = useState("");

  // Contact States
  const [showBookingModal, setShowBookingModal] = useState(false);
  const [bookingDate, setBookingDate] = useState("");
  const [bookingTime, setBookingTime] = useState("");
  const [bookingMsg, setBookingMsg] = useState("");
  const [bookingLoading, setBookingLoading] = useState(false);

  // Call request state
  const [callRequested, setCallRequested] = useState(false);

  // Chat Simulation States
  const [chatOpen, setChatOpen] = useState(false);
  const [chatMessages, setChatMessages] = useState<Array<{ sender: string; text: string; time: string }>>([]);
  const [chatInput, setChatInput] = useState("");

  useEffect(() => {
    const fetchDetail = async () => {
      try {
        const res = await fetch(`/api/properties/${id}`);
        if (res.ok) {
          const data = await res.json();
          setProperty(data.property);
          const photos = JSON.parse(data.property.photos || "[]");
          if (photos.length > 0) setActivePhoto(photos[0]);

          // Fetch similar
          const similarRes = await fetch(`/api/properties?type=${data.property.type}`);
          if (similarRes.ok) {
            const simData = await similarRes.json();
            setSimilarProperties(simData.properties.filter((p: any) => p.id !== id).slice(0, 3));
          }
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchDetail();
  }, [id]);

  // Handle viewing booking
  const handleBookingSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      alert(language === "ar" ? "يرجى تسجيل الدخول أولاً" : "Please login first");
      return;
    }
    if (!property) return;

    setBookingLoading(true);
    try {
      const res = await fetch("/api/properties/appointment", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          propertyId: property.id,
          buyerId: user.id,
          ownerId: property.ownerId,
          dateTime: `${bookingDate}T${bookingTime}:00Z`,
          message: bookingMsg,
        }),
      });

      if (res.ok) {
        setBookingDate("");
        setBookingTime("");
        setBookingMsg("");
        setShowBookingModal(false);
        alert(language === "ar" ? "تم إرسال طلب موعد المعاينة بنجاح!" : "Viewing appointment requested successfully!");
      } else {
        alert(t("errorAlert"));
      }
    } catch (err) {
      console.error(err);
    } finally {
      setBookingLoading(false);
    }
  };

  // Mock chat start and bot reply
  const handleOpenChat = () => {
    setChatOpen(true);
    if (chatMessages.length === 0 && property) {
      setChatMessages([
        {
          sender: "owner",
          text: language === "ar" 
            ? `مرحباً بك! أنا ${property.owner.name}. كيف يمكنني مساعدتك بخصوص العقار "${property.title}"؟` 
            : `Hello! I am ${property.owner.name}. How can I help you regarding "${property.titleEn}"?`,
          time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        }
      ]);
    }
  };

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatInput.trim()) return;

    const userMessage = {
      sender: "user",
      text: chatInput,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setChatMessages((prev) => [...prev, userMessage]);
    setChatInput("");

    // Simulate owner reply after 1.5 seconds
    setTimeout(() => {
      setChatMessages((prev) => [
        ...prev,
        {
          sender: "owner",
          text: language === "ar" 
            ? "شكراً لاستفسارك الكريم! لقد تلقيت رسالتك وسأقوم بالرد عليك هاتفياً أو عبر الواتساب في أقرب فرصة ممكنة لتزويدك بكافة التفاصيل وتنسيق زيارة."
            : "Thank you for your inquiry! I have received your message and will get back to you via phone or WhatsApp as soon as possible with details.",
          time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        }
      ]);
    }, 1500);
  };

  if (loading) {
    return (
      <div className="text-center py-32 text-gray-500 font-semibold">
        {t("loading")}
      </div>
    );
  }

  if (!property) {
    return (
      <div className="text-center py-32 text-red-500 font-semibold">
        {language === "ar" ? "العقار غير موجود." : "Property not found."}
      </div>
    );
  }

  const photos = JSON.parse(property.photos || "[]");

  return (
    <div className="space-y-10 pb-16">
      {/* Back Button */}
      <Link href="/properties" className="inline-flex items-center gap-1 text-xs font-bold text-blue-600 dark:text-blue-400 hover:underline">
        {language === "ar" ? "← العودة لقائمة العقارات" : "← Back to Properties"}
      </Link>

      {/* Main Grid: Info and Interactive Tools */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left 8 Columns: Detail, Gallery, 360 view */}
        <div className="lg:col-span-8 space-y-8">
          
          {/* Gallery Block */}
          <div className="space-y-4">
            <div className="relative h-64 sm:h-96 rounded-2xl overflow-hidden border border-gray-250 dark:border-gray-800 bg-gray-100 dark:bg-gray-850">
              <img
                src={activePhoto}
                alt={property.title}
                className="h-full w-full object-cover"
              />
              <div className="absolute top-4 right-4 flex gap-2">
                <span className="bg-blue-600 text-white font-extrabold text-xs px-3 py-1 rounded-full uppercase shadow-md">
                  {t(property.status.toLowerCase())}
                </span>
                {property.isFeatured && (
                  <span className="bg-amber-500 text-white font-extrabold text-xs px-3 py-1 rounded-full shadow-md flex items-center gap-1">
                    <Sparkles className="h-3.5 w-3.5" />
                    {t("featured")}
                  </span>
                )}
              </div>

              <div className="absolute bottom-4 left-4 bg-black/60 text-white text-xs px-3 py-1.5 rounded-lg backdrop-blur-md flex items-center gap-1.5 pointer-events-none">
                <Eye className="h-4 w-4" />
                <span>{property.viewsCount} {language === "ar" ? "مشاهدة" : "Views"}</span>
              </div>
            </div>

            {/* Thumbnail Selectors */}
            {photos.length > 1 && (
              <div className="flex gap-2 overflow-x-auto pb-1">
                {photos.map((p: string, idx: number) => (
                  <button
                    key={idx}
                    onClick={() => setActivePhoto(p)}
                    className={`h-16 w-24 rounded-lg overflow-hidden border-2 flex-shrink-0 transition-all ${
                      activePhoto === p ? "border-blue-600 shadow" : "border-gray-200 dark:border-gray-800 opacity-70 hover:opacity-100"
                    }`}
                  >
                    <img src={p} alt="Thumbnail" className="h-full w-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Core Info */}
          <div className="space-y-4 bg-white dark:bg-gray-900/45 p-6 rounded-2xl border border-gray-150 dark:border-gray-800">
            <div className="flex items-center text-xs font-semibold text-gray-500 dark:text-gray-400 gap-1">
              <MapPin className="h-4 w-4 text-blue-500" />
              <span>{property.city}، {property.region}</span>
            </div>
            
            <h1 className="text-xl sm:text-2xl font-extrabold text-gray-900 dark:text-white leading-tight">
              {language === "ar" ? property.title : property.titleEn}
            </h1>

            <div className="text-2xl font-extrabold text-blue-650 dark:text-blue-400">
              {property.price.toLocaleString()} {language === "ar" ? "ج.س" : "SDG"}
            </div>

            {/* Specs Summary Row */}
            <div className="grid grid-cols-4 gap-4 py-4 border-y border-gray-100 dark:border-gray-800/80 text-center">
              <div>
                <div className="text-xs text-gray-400">{t("area")}</div>
                <div className="text-sm font-extrabold text-gray-800 dark:text-gray-200 mt-1">{property.area} {language === "ar" ? "م²" : "sqm"}</div>
              </div>
              <div>
                <div className="text-xs text-gray-400">{t("rooms")}</div>
                <div className="text-sm font-extrabold text-gray-800 dark:text-gray-200 mt-1">{property.rooms}</div>
              </div>
              <div>
                <div className="text-xs text-gray-400">{t("bathrooms")}</div>
                <div className="text-sm font-extrabold text-gray-800 dark:text-gray-200 mt-1">{property.bathrooms}</div>
              </div>
              <div>
                <div className="text-xs text-gray-400">{language === "ar" ? "التأثيث" : "Furnished"}</div>
                <div className="text-sm font-extrabold text-gray-800 dark:text-gray-200 mt-1">{property.isFurnished ? t("yes") : t("no")}</div>
              </div>
            </div>

            {/* Description */}
            <div className="space-y-2">
              <h3 className="text-sm font-extrabold text-gray-900 dark:text-white uppercase tracking-wider">{language === "ar" ? "تفاصيل العقار" : "Description"}</h3>
              <p className="text-sm text-gray-700 dark:text-gray-300 leading-relaxed whitespace-pre-wrap">
                {language === "ar" ? property.description : property.descriptionEn}
              </p>
            </div>
          </div>

          {/* Interactive 360° Virtual Tour simulator */}
          {property.virtualTourUrl && (
            <div className="space-y-4">
              <h3 className="text-base font-bold text-gray-900 dark:text-white flex items-center gap-1.5">
                <Sparkles className="h-5 w-5 text-amber-500 animate-pulse" />
                <span>{t("virtualTour")}</span>
              </h3>
              <VirtualTour />
            </div>
          )}

          {/* Interactive Map locator */}
          <div className="space-y-4">
            <h3 className="text-base font-bold text-gray-900 dark:text-white">
              {language === "ar" ? "موقع العقار على الخريطة" : "Property Location Map"}
            </h3>
            <InteractiveMap 
              properties={[{
                id: property.id,
                title: property.title,
                titleEn: property.titleEn,
                price: property.price,
                lat: property.lat,
                lng: property.lng,
                type: t(property.type.toLowerCase()),
              }]}
              center={{ lat: property.lat, lng: property.lng }}
            />
          </div>

          {/* Mortgage Calculator */}
          {property.status === "SALE" && (
            <MortgageCalculator initialPrice={property.price} />
          )}

        </div>

        {/* Right 4 Columns: Contact, Booking and Chat panel */}
        <div className="lg:col-span-4 space-y-6 lg:sticky lg:top-24">
          
          {/* Owner Info and Action Card */}
          <div className="rounded-2xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900/60 p-6 shadow-md space-y-6">
            <div className="border-b border-gray-100 dark:border-gray-800 pb-4">
              <div className="text-xs text-gray-400 mb-1">{t("ownerInfo")}</div>
              <div className="flex items-center gap-3">
                <div className="p-2.5 bg-blue-50 dark:bg-blue-900/35 text-blue-600 dark:text-blue-400 rounded-full">
                  <UserIcon className="h-5 w-5" />
                </div>
                <div>
                  <div className="flex items-center gap-1.5">
                    <span className="font-bold text-sm text-gray-900 dark:text-white">{property.owner.name}</span>
                    {property.owner.isVerified && (
                      <CheckCircle className="h-4 w-4 text-green-500" />
                    )}
                  </div>
                  <div className="text-[11px] text-gray-400 mt-0.5">⭐ {property.owner.rating} / 5.0 (تقييم العملاء)</div>
                </div>
              </div>
            </div>

            {/* Actions */}
            <div className="space-y-2.5">
              {/* Request Call Button */}
              <button
                onClick={() => {
                  setCallRequested(true);
                  alert(language === "ar" 
                    ? "تم إرسال طلب الاتصال للمالك بنجاح، سيتواصل معك في أقرب وقت!" 
                    : "Call request sent successfully! The owner will call you shortly.");
                }}
                disabled={callRequested}
                className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold shadow-md transition-all duration-200 flex items-center justify-center gap-1.5"
              >
                <PhoneCall className="h-4 w-4" />
                <span>{callRequested ? (language === "ar" ? "تم طلب الاتصال" : "Call Requested") : (language === "ar" ? "طلب مكالمة هاتفية" : "Request Call")}</span>
              </button>

              {/* Book Appointment Button */}
              <button
                onClick={() => setShowBookingModal(true)}
                className="w-full py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold shadow-md transition-all duration-200 flex items-center justify-center gap-1.5"
              >
                <Calendar className="h-4 w-4" />
                <span>{t("requestViewing")}</span>
              </button>

              {/* Instant Chat Button */}
              <button
                onClick={handleOpenChat}
                className="w-full py-2.5 bg-gray-100 hover:bg-gray-200 dark:bg-gray-800 dark:hover:bg-gray-750 text-gray-800 dark:text-gray-200 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 border border-gray-200 dark:border-gray-700"
              >
                <MessageSquare className="h-4 w-4 text-blue-500" />
                <span>{t("chatNow")}</span>
              </button>
            </div>
          </div>

          {/* Chat Panel Simulation */}
          {chatOpen && (
            <div className="rounded-2xl border border-blue-500/20 bg-white dark:bg-gray-900 shadow-2xl overflow-hidden transition-all duration-300">
              {/* Header */}
              <div className="bg-blue-600 text-white px-4 py-3 flex justify-between items-center">
                <div className="flex items-center gap-2">
                  <div className="h-2 w-2 bg-green-400 rounded-full animate-ping"></div>
                  <span className="text-xs font-bold">{property.owner.name} ({language === "ar" ? "متصل" : "Online"})</span>
                </div>
                <button 
                  onClick={() => setChatOpen(false)}
                  className="text-white hover:text-blue-100 text-xs p-1"
                >
                  ✕
                </button>
              </div>

              {/* Messages viewport */}
              <div className="h-56 overflow-y-auto p-4 space-y-3 bg-gray-50 dark:bg-gray-950 text-xs flex flex-col">
                {chatMessages.map((msg, idx) => {
                  const isUser = msg.sender === "user";
                  return (
                    <div 
                      key={idx}
                      className={`max-w-[80%] rounded-2xl px-3.5 py-2 space-y-0.5 ${
                        isUser 
                          ? "bg-blue-600 text-white rounded-br-none self-end ml-auto text-left" 
                          : "bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 text-gray-800 dark:text-gray-200 rounded-bl-none self-start mr-auto text-right"
                      }`}
                    >
                      <p className="leading-relaxed">{msg.text}</p>
                      <div className="text-[9px] opacity-75 text-right">{msg.time}</div>
                    </div>
                  );
                })}
              </div>

              {/* Chat Input */}
              <form onSubmit={handleSendMessage} className="p-2.5 border-t border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 flex gap-1.5">
                <input
                  type="text"
                  placeholder={language === "ar" ? "اكتب رسالتك..." : "Type your message..."}
                  value={chatInput}
                  onChange={(e) => setChatInput(e.target.value)}
                  className="flex-1 px-3 py-1.5 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-750 rounded-lg text-xs focus:outline-none focus:ring-1 focus:ring-blue-500"
                />
                <button
                  type="submit"
                  className="p-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors"
                >
                  <Send className="h-3.5 w-3.5" />
                </button>
              </form>
            </div>
          )}

        </div>
      </div>

      {/* Appointment Booking Modal */}
      {showBookingModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-800 p-6 max-w-md w-full space-y-4 shadow-2xl">
            <div className="flex justify-between items-center border-b border-gray-100 dark:border-gray-800 pb-2">
              <h4 className="font-bold text-gray-900 dark:text-white">
                {t("requestViewing")}
              </h4>
              <button 
                onClick={() => setShowBookingModal(false)}
                className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-200"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleBookingSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-gray-500 dark:text-gray-400 mb-1">تاريخ المعاينة</label>
                  <input
                    type="date"
                    required
                    value={bookingDate}
                    onChange={(e) => setBookingDate(e.target.value)}
                    className="w-full px-3 py-2 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-750 rounded-lg text-xs focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-500 dark:text-gray-400 mb-1">وقت المعاينة</label>
                  <input
                    type="time"
                    required
                    value={bookingTime}
                    onChange={(e) => setBookingTime(e.target.value)}
                    className="w-full px-3 py-2 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-750 rounded-lg text-xs focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-500 dark:text-gray-400 mb-1">رسالة اختيارية للمالك</label>
                <textarea
                  rows={3}
                  value={bookingMsg}
                  onChange={(e) => setBookingMsg(e.target.value)}
                  placeholder="أريد معاينة العقار في التاريخ المحدد..."
                  className="w-full px-3 py-2 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-750 rounded-lg text-xs focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowBookingModal(false)}
                  className="px-4 py-2 border border-gray-200 dark:border-gray-750 rounded-lg text-xs font-bold hover:bg-gray-50 dark:hover:bg-gray-800"
                >
                  {t("cancel")}
                </button>
                <button
                  type="submit"
                  disabled={bookingLoading}
                  className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-bold shadow"
                >
                  {bookingLoading ? t("loading") : t("save")}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
