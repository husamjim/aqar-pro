import { NextResponse } from "next/server";
import db from "@/lib/db";

const SUDAN_DEMO_DATA = {
  users: [
    {
      id: "sd-owner-001",
      name: "أحمد محمد العقاري",
      email: "ahmed@aqarpro-sd.com",
      password: "demo123",
      phone: "+249 91 234 5678",
      role: "OWNER" as const,
      isVerified: true,
      badgeType: "VERIFIED_OWNER" as const,
      rating: 4.8,
      subscription: "PRO" as const,
      city: "الخرطوم",
    },
    {
      id: "sd-office-001",
      name: "مكتب العاصمة للعقارات",
      email: "capital@aqarpro-sd.com",
      password: "demo123",
      phone: "+249 18 765 4321",
      role: "OWNER" as const,
      isVerified: true,
      badgeType: "VERIFIED_OFFICE" as const,
      rating: 4.9,
      subscription: "OFFICE" as const,
      city: "الخرطوم",
    },
    {
      id: "sd-buyer-001",
      name: "محمد علي (مشتري)",
      email: "moh@buyer-sd.com",
      password: "demo123",
      phone: "+249 92 111 2222",
      role: "BUYER" as const,
      isVerified: false,
      badgeType: "NONE" as const,
      rating: 4.5,
      subscription: "FREE" as const,
      city: "أم درمان",
    },
    {
      id: "sd-lawyer-001",
      name: "الأستاذ علي التوم (مستشار قانوني)",
      email: "lawyer@aqarpro-sd.com",
      password: "demo123",
      phone: "+249 912 345 678",
      role: "BUYER" as const,
      isVerified: true,
      badgeType: "VERIFIED_BROKER" as const,
      rating: 4.8,
      subscription: "FREE" as const,
      city: "الخرطوم",
    },
    {
      id: "sd-engineer-001",
      name: "المهندس عمر الجزولي (فحص مباني)",
      email: "engineer@aqarpro-sd.com",
      password: "demo123",
      phone: "+249 183 456 789",
      role: "BUYER" as const,
      isVerified: true,
      badgeType: "VERIFIED_BROKER" as const,
      rating: 4.9,
      subscription: "FREE" as const,
      city: "أم درمان",
    },
    {
      id: "sd-movers-001",
      name: "سودان إكسبريس لنقل الأثاث",
      email: "movers@aqarpro-sd.com",
      password: "demo123",
      phone: "+249 900 123 456",
      role: "BUYER" as const,
      isVerified: true,
      badgeType: "VERIFIED_BROKER" as const,
      rating: 4.6,
      subscription: "FREE" as const,
      city: "الخرطوم بحري",
    },
    {
      id: "sd-maintenance-001",
      name: "مهندس الصيانة والدعم",
      email: "maintenance@aqarpro-sd.com",
      password: "maintenance123",
      phone: "+249 91 999 8888",
      role: "MAINTENANCE" as any,
      isVerified: true,
      badgeType: "NONE" as any,
      rating: 5.0,
      subscription: "FREE" as any,
      city: "الخرطوم",
    },
  ],
  properties: [
    {
      title: "فيلا فاخرة في حي المنشية - الخرطوم",
      titleEn: "Luxury Villa in Al-Manshia - Khartoum",
      description: "فيلا بتصميم عصري راقٍ في حي المنشية بالخرطوم. تتميز بمساحات مفتوحة، حديقة خاصة، نظام تكييف مركزي ذكي، وموقف لسيارتين. تشطيبات فاخرة وموقع هادئ قريب من الخدمات.",
      descriptionEn: "A high-end modern villa in Al-Manshia, Khartoum. Features open spaces, a private garden, smart central AC, and double parking. Luxurious finishes in a peaceful neighborhood.",
      price: 450000,
      area: 400,
      rooms: 5,
      bathrooms: 4,
      type: "VILLA" as const,
      status: "SALE" as const,
      isFurnished: false,
      photos: JSON.stringify([
        "https://images.unsplash.com/photo-1613977257363-707ba9348227?auto=format&fit=crop&w=800&q=80",
        "https://images.unsplash.com/photo-1613490493576-7fde63acd811?auto=format&fit=crop&w=800&q=80",
        "https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=800&q=80",
      ]),
      lat: 15.5882,
      lng: 32.5342,
      isApproved: true,
      viewsCount: 342,
      isFeatured: true,
      isUrgent: false,
      isTopSearch: true,
      city: "الخرطوم",
      region: "المنشية",
      ownerId: "sd-owner-001",
    },
    {
      title: "شقة مميزة في حي الكلاكلة - الخرطوم",
      titleEn: "Premium Apartment in Al-Kalakla - Khartoum",
      description: "شقة مودرن رائعة بإطلالة جميلة في حي الكلاكلة. تحتوي على ثلاث غرف نوم، صالة واسعة، مطبخ حديث مكتمل، وحمامين. مناسبة للعائلات الصغيرة والمتوسطة.",
      descriptionEn: "Beautiful modern apartment in Al-Kalakla with 3 bedrooms, a spacious living room, fully equipped modern kitchen, and 2 bathrooms. Ideal for small to medium families.",
      price: 85000,
      area: 160,
      rooms: 3,
      bathrooms: 2,
      type: "APARTMENT" as const,
      status: "SALE" as const,
      isFurnished: false,
      photos: JSON.stringify([
        "https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&w=800&q=80",
        "https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?auto=format&fit=crop&w=800&q=80",
      ]),
      lat: 15.5032,
      lng: 32.5598,
      isApproved: true,
      viewsCount: 215,
      isFeatured: true,
      isUrgent: false,
      isTopSearch: false,
      city: "الخرطوم",
      region: "الكلاكلة",
      ownerId: "sd-office-001",
    },
    {
      title: "شقة للإيجار في حي أبو روف - أم درمان",
      titleEn: "Apartment for Rent in Abu Rouf - Omdurman",
      description: "شقة هادئة للإيجار السنوي في حي أبو روف بأم درمان. تتكون من غرفتين نوم، صالة، مطبخ وحمام. قريبة من الخدمات والمواصلات وسوق أم درمان.",
      descriptionEn: "Quiet apartment for annual rent in Abu Rouf, Omdurman. Consists of 2 bedrooms, living room, kitchen and bathroom. Close to services, transportation and Omdurman market.",
      price: 24000,
      area: 110,
      rooms: 2,
      bathrooms: 1,
      type: "APARTMENT" as const,
      status: "RENT" as const,
      isFurnished: false,
      photos: JSON.stringify([
        "https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?auto=format&fit=crop&w=800&q=80",
        "https://images.unsplash.com/photo-1484154218962-a197022b5858?auto=format&fit=crop&w=800&q=80",
      ]),
      lat: 15.6382,
      lng: 32.4891,
      isApproved: true,
      viewsCount: 187,
      isFeatured: false,
      isUrgent: true,
      isTopSearch: false,
      city: "أم درمان",
      region: "أبو روف",
      ownerId: "sd-owner-001",
    },
    {
      title: "أرض سكنية في حي الشجرة - الخرطوم",
      titleEn: "Residential Land in Al-Shajara - Khartoum",
      description: "أرض سكنية بموقع ممتاز في حي الشجرة، مساحة 500 متر مربع، موقع ركني، جميع الخدمات متاحة. فرصة استثمارية مميزة لا تفوت.",
      descriptionEn: "Residential land with an excellent location in Al-Shajara, 500 sqm, corner plot, all utilities available. An outstanding investment opportunity not to be missed.",
      price: 180000,
      area: 500,
      rooms: 0,
      bathrooms: 0,
      type: "LAND" as const,
      status: "SALE" as const,
      isFurnished: false,
      photos: JSON.stringify([
        "https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=800&q=80",
      ]),
      lat: 15.5611,
      lng: 32.5501,
      isApproved: true,
      viewsCount: 98,
      isFeatured: false,
      isUrgent: false,
      isTopSearch: false,
      city: "الخرطوم",
      region: "الشجرة",
      ownerId: "sd-office-001",
    },
    {
      title: "مكتب تجاري مجهز بالكامل - بورتسودان",
      titleEn: "Fully Equipped Commercial Office - Port Sudan",
      description: "مكتب تجاري فاخر مجهز بالكامل في مركز بورتسودان. يشمل غرفة اجتماعات، مكاتب خاصة، استقبال، وجميع التجهيزات. مناسب للشركات والمكاتب التجارية.",
      descriptionEn: "Luxury fully equipped commercial office in Port Sudan center. Includes meeting room, private offices, reception, and all equipment. Ideal for companies and commercial offices.",
      price: 48000,
      area: 200,
      rooms: 5,
      bathrooms: 2,
      type: "OFFICE" as const,
      status: "RENT" as const,
      isFurnished: true,
      photos: JSON.stringify([
        "https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=800&q=80",
        "https://images.unsplash.com/photo-1497366811353-6870744d04b2?auto=format&fit=crop&w=800&q=80",
      ]),
      lat: 19.6173,
      lng: 37.2164,
      isApproved: true,
      viewsCount: 134,
      isFeatured: true,
      isUrgent: false,
      isTopSearch: true,
      city: "بورتسودان",
      region: "المركز التجاري",
      ownerId: "sd-office-001",
    },
    {
      title: "بيت عربي تراثي للبيع - مدني",
      titleEn: "Traditional Heritage House for Sale - Wad Medani",
      description: "بيت عربي تراثي أصيل في قلب مدني. فناء داخلي واسع، غرف كبيرة، تهوية طبيعية ممتازة. مساحة ممتازة 350 متر مربع، موروث ثقافي يمزج الأصالة بإمكانية التجديد.",
      descriptionEn: "Authentic traditional Arabic house in the heart of Wad Medani. Wide interior courtyard, large rooms, excellent natural ventilation. 350 sqm, blending heritage with renovation potential.",
      price: 95000,
      area: 350,
      rooms: 6,
      bathrooms: 3,
      type: "VILLA" as const,
      status: "SALE" as const,
      isFurnished: false,
      photos: JSON.stringify([
        "https://images.unsplash.com/photo-1570129477492-45c003edd2be?auto=format&fit=crop&w=800&q=80",
        "https://images.unsplash.com/photo-1605276374104-dee2a0ed3cd6?auto=format&fit=crop&w=800&q=80",
      ]),
      lat: 14.4016,
      lng: 33.5197,
      isApproved: true,
      viewsCount: 76,
      isFeatured: false,
      isUrgent: false,
      isTopSearch: false,
      city: "مدني (ود مدني)",
      region: "وسط المدينة",
      ownerId: "sd-owner-001",
    },
  ],
};

export async function GET() {
  try {
    const results: string[] = [];

    // Upsert demo users
    for (const u of SUDAN_DEMO_DATA.users) {
      const existing = await db.user.findUnique({ where: { id: u.id } });
      if (existing) {
        results.push(`⏭️ مستخدم موجود: ${u.name}`);
        continue;
      }
      await db.user.create({ data: u });
      results.push(`✅ مستخدم: ${u.name}`);
    }

    // Add demo properties (only if sudan properties don't exist yet)
    const sudanProps = await db.property.findMany({
      where: { city: { in: ["الخرطوم", "أم درمان", "بورتسودان", "مدني (ود مدني)"] } }
    });

    if (sudanProps.length > 0) {
      results.push(`⏭️ العقارات السودانية موجودة بالفعل (${sudanProps.length} عقار)`);
    } else {
      for (const prop of SUDAN_DEMO_DATA.properties) {
        await db.property.create({ data: prop });
        results.push(`✅ عقار: ${prop.title}`);
      }
    }

    // Add Sudanese Service Profiles
    const serviceProfiles = [
      {
        userId: "sd-lawyer-001",
        category: "LAWYER",
        title: "مكتب الأستاذ علي التوم للمحاماة والاستشارات العقارية",
        titleEn: "Ali Al-Toum Law & Real Estate Consultation Firm",
        description: "صياغة ومراجعة العقود العقارية، تسجيل الأراضي وتوثيق الملكية في السودان، وحل النزاعات العقارية أمام المحاكم. خبرة واسعة في قانون المعاملات المدنية والقوانين المنظمة للأراضي والملكيات بالسودان.",
        descriptionEn: "Drafting and reviewing real estate contracts, land registration and title verification in Sudan. Extensive experience in Sudanese civil transactions law and land regulations.",
        rating: 4.8,
        reviews: JSON.stringify([
          { reviewer: "طه البشير", rating: 5, text: "تعامل راقي وفهم عميق بالقوانين السودانية، ساعدنا في توثيق ملكية فيلا المنشية." },
          { reviewer: "شركة المقرن العقارية", rating: 4, text: "مستشار ممتاز ودقة متناهية في صياغة العقود." }
        ]),
      },
      {
        userId: "sd-engineer-001",
        category: "ENGINEER",
        title: "مكتب النيل للاستشارات الهندسية وفحص العقارات",
        titleEn: "Al-Neel Engineering Consultation & Property Inspection",
        description: "فحص إنشائي وهندسي متكامل للمباني والفلل السكنية قبل الشراء. تقارير فنية معتمدة تشمل فحص التصدعات، أساسات المبنى، السباكة والكهرباء، وجودة التشطيب والخرسانة في الخرطوم والمدن السودانية.",
        descriptionEn: "Structural and engineering inspection of residential buildings and villas before purchase in Khartoum and other cities. Reports cover plumbing, electricity, and concrete quality.",
        rating: 4.9,
        reviews: JSON.stringify([
          { reviewer: "عبد الرحمن الصادق", rating: 5, text: "فحص فني دقيق جداً كشف لنا عيوب خفية في أساسات المبنى قبل الشراء، ووفر علينا مبالغ ضخمة." }
        ]),
      },
      {
        userId: "sd-movers-001",
        category: "MOVING",
        title: "سودان إكسبريس لخدمات الترحيل ونقل الأثاث المتكامل",
        titleEn: "Sudan Express Furniture Moving & Packaging Services",
        description: "أفضل خدمة لنقل وترحيل العفش والأثاث المنزلي والمكتبي داخل الخرطوم وإلى جميع الولايات السودانية. فك، تعبئة، تركيب، وسيارات مغلقة لحماية الممتلكات بأسعار مناسبة وضمان سلامة العفش.",
        descriptionEn: "Best packaging and moving services for household and office furniture inside Khartoum and all Sudan states. Dismantling, packaging, installation with safety guarantee.",
        rating: 4.6,
        reviews: JSON.stringify([
          { reviewer: "محمد ود البشير", rating: 5, text: "سريعون جداً وأثاثنا وصل سليم تماماً من الخرطوم لبورتسودان. العمالة محترفة للغاية." }
        ]),
      },
    ];

    for (const sp of serviceProfiles) {
      const existingSp = await db.serviceProfile.findUnique({ where: { userId: sp.userId } });
      if (!existingSp) {
        await db.serviceProfile.create({ data: sp });
        results.push(`✅ ملف خدمة: ${sp.title}`);
      } else {
        results.push(`⏭️ ملف خدمة موجود: ${sp.title}`);
      }
    }

    return NextResponse.json({
      success: true,
      message: "تم تهيئة بيانات السودان التجريبية ✅",
      results,
    });
  } catch (error: any) {
    console.error("Sudan seed error:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
