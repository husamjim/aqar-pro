import { PrismaClient } from "@prisma/client";
import { PrismaBetterSqlite3 } from "@prisma/adapter-better-sqlite3";

const adapter = new PrismaBetterSqlite3({
  url: "file:./dev.db",
});
const prisma = new PrismaClient({ adapter });

async function main() {
  console.log("Seeding started...");

  // 1. Clean database
  await prisma.cityRegion.deleteMany({});
  await prisma.serviceProfile.deleteMany({});
  await prisma.crmLead.deleteMany({});
  await prisma.viewingAppointment.deleteMany({});
  await prisma.auction.deleteMany({});
  await prisma.offer.deleteMany({});
  await prisma.propertyRequest.deleteMany({});
  await prisma.property.deleteMany({});
  await prisma.message.deleteMany({});
  await prisma.user.deleteMany({});

  console.log("Database cleaned.");

  // 2. Create Users
  const admin = await prisma.user.create({
    data: {
      email: "admin@aqarpro.com",
      password: "admin123", // In a real app we would hash passwords, but this is a local demo
      name: "مدير النظام (Admin)",
      role: "ADMIN",
      isVerified: true,
      badgeType: "NONE",
      rating: 5.0,
      subscription: "ENTERPRISE",
    },
  });

  const owner = await prisma.user.create({
    data: {
      email: "owner@aqarpro.com",
      password: "owner123",
      name: "عبد الله أحمد (مالك عقارات)",
      phone: "+966 50 123 4567",
      role: "OWNER",
      isVerified: true,
      badgeType: "VERIFIED_OWNER",
      rating: 4.7,
      subscription: "PRO",
    },
  });

  const office = await prisma.user.create({
    data: {
      email: "office@aqarpro.com",
      password: "office123",
      name: "مكتب الرياض العقاري",
      phone: "+966 11 999 8888",
      role: "OWNER", // Can list properties and has CRM access
      isVerified: true,
      badgeType: "VERIFIED_OFFICE",
      rating: 4.9,
      subscription: "OFFICE",
    },
  });

  const buyer = await prisma.user.create({
    data: {
      email: "buyer@aqarpro.com",
      password: "buyer123",
      name: "سعد بن محمد (مشتري/مستأجر)",
      phone: "+966 55 555 4444",
      role: "BUYER",
      isVerified: false,
      badgeType: "NONE",
      rating: 4.5,
      subscription: "FREE",
    },
  });

  console.log("Users created.");

  // 3. Create Properties
  const prop1 = await prisma.property.create({
    data: {
      title: "فيلا مودرن فاخرة مع مسبح وحديقة واسعة",
      titleEn: "Luxury Modern Villa with Pool & Spacious Garden",
      description: "فيلا بتصميم عصري فخم في حي الياسمين شمال الرياض. تتميز بمساحات مفتوحة، مسبح خاص، مصعد داخلي، نظام تكييف مركزي ذكي، وموقف لسيارتين. تشطيبات الترا لوكس وموقع هادئ قريب من الخدمات.",
      descriptionEn: "A high-end modern villa located in Al-Yasmin district, North Riyadh. Features open spaces, a private pool, indoor elevator, smart central AC, and double parking. Ultra-luxurious finishes and a peaceful neighborhood.",
      price: 4500000,
      area: 450,
      rooms: 5,
      bathrooms: 6,
      type: "VILLA",
      status: "SALE",
      isFurnished: false,
      photos: JSON.stringify([
        "https://images.unsplash.com/photo-1613977257363-707ba9348227?auto=format&fit=crop&w=800&q=80",
        "https://images.unsplash.com/photo-1613490493576-7fde63acd811?auto=format&fit=crop&w=800&q=80",
        "https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=800&q=80"
      ]),
      videoUrl: "https://www.w3schools.com/html/mov_bbb.mp4",
      virtualTourUrl: "https://panoraven.com/en/slider/360-preview-sim", // Simulating 360 viewer link
      lat: 24.8124,
      lng: 46.6432,
      isApproved: true,
      viewsCount: 245,
      isFeatured: true,
      isUrgent: false,
      isTopSearch: true,
      city: "الرياض",
      region: "الياسمين",
      ownerId: owner.id,
    },
  });

  const prop2 = await prisma.property.create({
    data: {
      title: "شقة مؤثثة بالكامل بتصميم أنيق للإيجار",
      titleEn: "Fully Furnished Elegant Apartment for Rent",
      description: "شقة رائعة مؤثثة بالكامل بأثاث مودرن راقي في حي العليا بالرياض، بالقرب من برج المملكة. تحتوي على غرفتين وصالة واسعة ومطبخ متكامل بجميع الأجهزة وموقف سيارة خاص قبو.",
      descriptionEn: "Stunning fully furnished apartment with high-end modern furniture in Al-Olaya, Riyadh, near Kingdom Tower. Features 2 bedrooms, a spacious living room, fully equipped kitchen, and private basement parking.",
      price: 85000,
      area: 140,
      rooms: 3,
      bathrooms: 2,
      type: "APARTMENT",
      status: "RENT",
      isFurnished: true,
      photos: JSON.stringify([
        "https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&w=800&q=80",
        "https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?auto=format&fit=crop&w=800&q=80"
      ]),
      videoUrl: "",
      virtualTourUrl: "",
      lat: 24.7112,
      lng: 46.6745,
      isApproved: true,
      viewsCount: 512,
      isFeatured: false,
      isUrgent: true,
      isTopSearch: true,
      city: "الرياض",
      region: "العليا",
      ownerId: office.id,
    },
  });

  const prop3 = await prisma.property.create({
    data: {
      title: "شقة مطلة على البحر للإيجار السنوي - حي الحمراء",
      titleEn: "Sea View Apartment for Annual Rent - Al-Hamra",
      description: "شقة واسعة بإطلالة جانبية رائعة على البحر في حي الحمراء بجدة. تشطيب ممتاز، مطبخ راكب، تكييف سبليت راكب، حراسة على مدار الساعة وموقع متميز قريب من كورنيش جدة.",
      descriptionEn: "Spacious apartment with a beautiful side sea view in Al-Hamra, Jeddah. Excellent finish, fitted kitchen, split AC, 24/7 security, and prime location close to the Jeddah Corniche.",
      price: 65000,
      area: 160,
      rooms: 4,
      bathrooms: 3,
      type: "APARTMENT",
      status: "RENT",
      isFurnished: false,
      photos: JSON.stringify([
        "https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?auto=format&fit=crop&w=800&q=80",
        "https://images.unsplash.com/photo-1484154218962-a197022b5858?auto=format&fit=crop&w=800&q=80"
      ]),
      videoUrl: "",
      virtualTourUrl: "",
      lat: 21.5165,
      lng: 39.1611,
      isApproved: true,
      viewsCount: 189,
      isFeatured: true,
      isUrgent: false,
      isTopSearch: false,
      city: "جدة",
      region: "الحمراء",
      ownerId: owner.id,
    },
  });

  const prop4 = await prisma.property.create({
    data: {
      title: "عمارة تجارية استثمارية للدخل في الدمام",
      titleEn: "Commercial Investment Building for Sale in Dammam",
      description: "عمارة تجارية استثمارية ممتازة للبيع في حي الشاطئ بالدمام. تحتوي على 4 محلات تجارية و 12 شقة سكنية مؤجرة بالكامل بدخل سنوي ممتاز ونسبة عوائد تفوق 8.5%.",
      descriptionEn: "Excellent commercial investment building for sale in Al-Shatie, Dammam. Contains 4 retail shops and 12 residential apartments, fully leased with excellent annual income and an 8.5%+ ROI.",
      price: 9500000,
      area: 800,
      rooms: 16,
      bathrooms: 16,
      type: "BUILDING",
      status: "SALE",
      isFurnished: false,
      photos: JSON.stringify([
        "https://images.unsplash.com/photo-1582407947304-fd86f028f716?auto=format&fit=crop&w=800&q=80"
      ]),
      videoUrl: "",
      virtualTourUrl: "",
      lat: 26.4612,
      lng: 50.1245,
      isApproved: true,
      viewsCount: 89,
      isFeatured: false,
      isUrgent: false,
      isTopSearch: false,
      city: "الدمام",
      region: "الشاطئ",
      ownerId: office.id,
    },
  });

  // Property for Auction
  const propAuction = await prisma.property.create({
    data: {
      title: "بنتهاوس فاخر جداً في برج رافال للمزاد العلني",
      titleEn: "Ultra-Lux Penthouse in Burj Rafal for Public Auction",
      description: "فرصة استثمارية نادرة للمشاركة في المزاد العلني على بنتهاوس فاخر في برج رافال بالرياض. إطلالة بانورامية كاملة على المدينة، تصميم داخلي فاخر، مصعد خاص، وجاكوزي معلق.",
      descriptionEn: "A rare investment opportunity to bid on a luxury penthouse in Burj Rafal, Riyadh. 360 panoramic city views, high-end interior design, private elevator, and a suspended jacuzzi.",
      price: 5000000, // Starting / value estimate
      area: 320,
      rooms: 4,
      bathrooms: 5,
      type: "APARTMENT",
      status: "SALE",
      isFurnished: true,
      photos: JSON.stringify([
        "https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?auto=format&fit=crop&w=800&q=80",
        "https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=800&q=80"
      ]),
      lat: 24.7958,
      lng: 46.6309,
      isApproved: true,
      viewsCount: 812,
      isFeatured: true,
      city: "الرياض",
      region: "الصحافة",
      ownerId: office.id,
    },
  });

  console.log("Properties created.");

  // 4. Create Auction
  const in5Days = new Date();
  in5Days.setDate(in5Days.getDate() + 5);
  
  await prisma.auction.create({
    data: {
      propertyId: propAuction.id,
      minBid: 4000000,
      currentBid: 4250000,
      startTime: new Date(),
      endTime: in5Days,
      status: "ACTIVE",
      bids: JSON.stringify([
        { bidder: "خالد الحربي", amount: 4100000, time: new Date(Date.now() - 3600000 * 4).toISOString() },
        { bidder: "عبد العزيز الراجحي", amount: 4200000, time: new Date(Date.now() - 3600000 * 2).toISOString() },
        { bidder: "مكتب الرياض العقاري", amount: 4250000, time: new Date(Date.now() - 3600000).toISOString() }
      ]),
    },
  });

  console.log("Auctions created.");

  // 5. Create Property Request & Offers
  const req1 = await prisma.propertyRequest.create({
    data: {
      city: "الرياض",
      budget: 1500000,
      specs: "مطلوب شقة تمليك 3 غرف نوم وصالة واسعة في شمال الرياض (الياسمين أو الملقا أو العارض) بشرط توفر موقف خاص ومصعد في العمارة.",
      userId: buyer.id,
    },
  });

  await prisma.offer.create({
    data: {
      propertyId: prop2.id,
      requestId: req1.id,
      price: 1350000, // Offer price
      message: "لدينا شقة ممتازة تطابق مواصفاتكم تماماً في مشروع قريب بالملقا وبسعر منافس جداً، تتوفر معاينة يومية.",
      status: "PENDING",
    },
  });

  console.log("Requests and offers created.");

  // 6. Create CRM Leads (for Office User: office@aqarpro.com)
  await prisma.crmLead.createMany({
    data: [
      {
        officeId: office.id,
        name: "عبد المجيد القحطاني",
        phone: "+966 54 888 7777",
        email: "m.qahtani@email.com",
        type: "LEAD",
        stage: "NEW",
        value: 1200000,
        commission: 30000,
        notes: "مهتم بالبحث عن شقة تمليك 3 غرف في الياسمين. تم التواصل الهاتفي الأول في انتظار تحديد موعد معاينة.",
        tasks: JSON.stringify([
          { text: "معاودة الاتصال لتحديد موعد معاينة", done: false, date: new Date(Date.now() + 86400000).toISOString() }
        ]),
      },
      {
        officeId: office.id,
        name: "شركة أوتاد المحدودة",
        phone: "+966 11 445 5566",
        email: "info@awtad.com",
        type: "PROSPECT",
        stage: "NEGOTIATING",
        value: 8000000,
        commission: 200000,
        notes: "مفاوضات جارية لشراء أرض تجارية بالدمام. تم تقديم العرض المالي وفي انتظار موافقة مجلس الإدارة.",
        tasks: JSON.stringify([
          { text: "إرسال تعديل العقد والمخططات المحدثة", done: true, date: new Date(Date.now() - 3600000).toISOString() },
          { text: "اتصال متابعة للمفاوضات", done: false, date: new Date(Date.now() + 86400000 * 2).toISOString() }
        ]),
      },
      {
        officeId: office.id,
        name: "فهد بن سليمان",
        phone: "+966 50 444 3333",
        email: "fahad@email.com",
        type: "BUYER",
        stage: "VIEWING",
        value: 4500000,
        commission: 112500,
        notes: "تمت معاينة الفيلا في حي الياسمين (عقار رقم 1)، أبدى إعجابه الكبير بالتشطيب ولديه بعض الملاحظات البسيطة على الحديقة.",
        tasks: JSON.stringify([
          { text: "تنسيق موعد معاينة ثانية مع العائلة", done: false, date: new Date(Date.now() + 86400000 * 3).toISOString() }
        ]),
      },
      {
        officeId: office.id,
        name: "فيصل ناصر الشمري",
        phone: "+966 53 111 2222",
        email: "faisal@email.com",
        type: "TENANT",
        stage: "WON",
        value: 85000,
        commission: 4250,
        notes: "تم توقيع عقد إيجار شقة العليا واستلام الدفعة الأولى والعمولة. صفقة ناجحة.",
        tasks: JSON.stringify([]),
      }
    ],
  });

  console.log("CRM leads created.");

  // 7. Create Home Services Marketplace Profiles
  const serviceUser1 = await prisma.user.create({
    data: {
      email: "lawyer@aqarpro.com",
      password: "serviceuser123",
      name: "المحامي عادل التميمي للاستشارات العقارية",
      phone: "+966 50 111 2222",
      role: "BUYER",
      isVerified: true,
      badgeType: "VERIFIED_BROKER", // Simulating broker-like verif for services
    },
  });

  const serviceUser2 = await prisma.user.create({
    data: {
      email: "engineer@aqarpro.com",
      password: "serviceuser123",
      name: "مكتب هندسة المباني الاستشاري",
      phone: "+966 50 333 4444",
      role: "BUYER",
      isVerified: true,
      badgeType: "VERIFIED_BROKER",
    },
  });

  const serviceUser3 = await prisma.user.create({
    data: {
      email: "movers@aqarpro.com",
      password: "serviceuser123",
      name: "السرعة الفائقة لنقل الأثاث والتشطيب",
      phone: "+966 50 777 8888",
      role: "BUYER",
      isVerified: true,
      badgeType: "VERIFIED_BROKER",
    },
  });

  await prisma.serviceProfile.create({
    data: {
      userId: serviceUser1.id,
      category: "LAWYER",
      title: "مكتب المحامي عادل التميمي للمحاماة والاستشارات العقارية",
      titleEn: "Adel Al-Tamimi Law & Real Estate Consultation Firm",
      description: "متخصصون في مراجعة العقود العقارية، صياغة اتفاقيات البيع والإيجار المعقدة، والتحكيم العقاري. خبرة تزيد عن 15 عاماً في المحاكم والسوق العقاري السعودي.",
      descriptionEn: "Specialized in reviewing real estate contracts, drafting sales and rental agreements, and arbitration. Over 15 years of experience in the Saudi market.",
      rating: 4.8,
      reviews: JSON.stringify([
        { reviewer: "خالد أحمد", rating: 5, text: "دقة عالية في العمل وسرعة مراجعة العقود. أنصح به بشدة." },
        { reviewer: "مكتب المطورين", rating: 4, text: "خدمة استشارية ممتازة ومتكاملة." }
      ]),
    },
  });

  await prisma.serviceProfile.create({
    data: {
      userId: serviceUser2.id,
      category: "ENGINEER",
      title: "مكتب هندسة المباني للاستشارات الهندسية وفحص العقارات",
      titleEn: "Building Engineering Consultation & Inspection",
      description: "فحص فني متكامل للمباني والفلل الجاهزة قبل الشراء مع تقرير هندسي معتمد يوضح السلامة الإنشائية، والسباكة والكهرباء والتشطيبات.",
      descriptionEn: "Comprehensive structural and engineering inspection of buildings and villas before purchasing. Certified report covers civil, plumbing, electrical, and finishings.",
      rating: 4.9,
      reviews: JSON.stringify([
        { reviewer: "أبو محمد", rating: 5, text: "فحصوا الفيلا بشكل دقيق جداً وطلعوا ملاحظات ما كنت منتبه لها، وفروا علي آلاف الريالات." }
      ]),
    },
  });

  await prisma.serviceProfile.create({
    data: {
      userId: serviceUser3.id,
      category: "MOVING",
      title: "السرعة الفائقة لخدمات نقل الأثاث والتعبئة والتركيب",
      titleEn: "Super Fast Moving, Packaging & Installation Services",
      description: "أفضل خدمة لنقل العفش بالرياض والمدن الرئيسية. عمالة مدربة، سيارات مغلقة لحماية الأثاث، فك وتركيب غرف النوم والمطابخ والمكيفات بضمان كامل.",
      descriptionEn: "Premium furniture moving service in Riyadh and main cities. Professional staff, enclosed trucks, dismantling and installation of bedrooms and ACs with warranty.",
      rating: 4.6,
      reviews: JSON.stringify([
        { reviewer: "سلطان العتيبي", rating: 4, text: "سرعة والتزام بالمواعيد وسعر معقول." }
      ]),
    },
  });

  console.log("Services created.");

  // 8. Create Cities and Regions CRUD Data
  await prisma.cityRegion.createMany({
    data: [
      {
        cityName: "الرياض",
        cityNameEn: "Riyadh",
        regions: JSON.stringify(["الياسمين", "العليا", "الملقا", "العارض", "الصحافة", "اليرموك"]),
      },
      {
        cityName: "جدة",
        cityNameEn: "Jeddah",
        regions: JSON.stringify(["الحمراء", "النعيم", "الصفا", "الروضة", "المرجان"]),
      },
      {
        cityName: "الدمام",
        cityNameEn: "Dammam",
        regions: JSON.stringify(["الشاطئ", "الحمراء", "الفيصلية", "الزهور"]),
      }
    ],
  });

  console.log("Cities and regions created.");

  console.log("Seeding completed successfully!");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
