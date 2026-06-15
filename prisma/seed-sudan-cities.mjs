/**
 * سكريبت إضافة مدن السودان لقاعدة البيانات
 * Run: node prisma/seed-sudan-cities.mjs
 */
import { PrismaClient } from "@prisma/client";

const db = new PrismaClient();

const SUDAN_CITIES = [
  {
    cityName: "الخرطوم",
    cityNameEn: "Khartoum",
    regions: JSON.stringify([
      "الخرطوم وسط", "الخرطوم بحري", "أم درمان", "كرري", "جبرة",
      "الكلاكلة", "المنشية", "الدروشاب", "شمبات", "سوبا"
    ]),
  },
  {
    cityName: "أم درمان",
    cityNameEn: "Omdurman",
    regions: JSON.stringify([
      "أم درمان وسط", "الملازمين", "ود نوباوي", "كرري", "أبو روف",
      "العمدة", "الثورة", "حي الصناعة"
    ]),
  },
  {
    cityName: "الخرطوم بحري",
    cityNameEn: "Khartoum North",
    regions: JSON.stringify([
      "الخرطوم بحري وسط", "حلفا الجديدة", "شمبات", "الدروشاب",
      "طيبة", "الحارة السادسة", "الرياض"
    ]),
  },
  {
    cityName: "مدني (ود مدني)",
    cityNameEn: "Wad Medani",
    regions: JSON.stringify([
      "مدني وسط", "الحارة الأولى", "الحارة الثانية", "حي النيل",
      "المنطقة الصناعية", "الكادوك"
    ]),
  },
  {
    cityName: "كسلا",
    cityNameEn: "Kassala",
    regions: JSON.stringify([
      "كسلا وسط", "حمداييت", "الجريف", "حي المحطة", "الطوكر"
    ]),
  },
  {
    cityName: "عطبرة",
    cityNameEn: "Atbara",
    regions: JSON.stringify([
      "عطبرة وسط", "حي السكة حديد", "حي النيل", "النهر الأبيض"
    ]),
  },
  {
    cityName: "شندي",
    cityNameEn: "Shendi",
    regions: JSON.stringify([
      "شندي وسط", "المناقل", "البقير", "الشيخ حسين"
    ]),
  },
  {
    cityName: "بورتسودان",
    cityNameEn: "Port Sudan",
    regions: JSON.stringify([
      "بورتسودان وسط", "الميناء", "حي الديم", "أرقين", "المريسة",
      "طوكر", "حي الأمل"
    ]),
  },
  {
    cityName: "دنقلا",
    cityNameEn: "Dongola",
    regions: JSON.stringify([
      "دنقلا وسط", "حي النيل", "كرمة", "مروي"
    ]),
  },
  {
    cityName: "وادي حلفا",
    cityNameEn: "Wadi Halfa",
    regions: JSON.stringify([
      "وادي حلفا وسط", "أبري", "دلقو"
    ]),
  },
  {
    cityName: "الأبيض",
    cityNameEn: "El-Obeid",
    regions: JSON.stringify([
      "الأبيض وسط", "المنطقة الصناعية", "حي المحطة", "الديم الجديد"
    ]),
  },
  {
    cityName: "القضارف",
    cityNameEn: "Gedaref",
    regions: JSON.stringify([
      "القضارف وسط", "حي السوق", "المنطقة الزراعية"
    ]),
  },
  {
    cityName: "ربك",
    cityNameEn: "Rabak",
    regions: JSON.stringify(["ربك وسط", "الجريف"]),
  },
  {
    cityName: "سنار",
    cityNameEn: "Sennar",
    regions: JSON.stringify(["سنار وسط", "سنجة", "كوستي"]),
  },
];

async function main() {
  console.log("🇸🇩 إضافة مدن السودان لقاعدة البيانات...");

  for (const city of SUDAN_CITIES) {
    // Check if city already exists
    const existing = await db.cityRegion.findFirst({
      where: { cityName: city.cityName },
    });

    if (existing) {
      console.log(`⏭️  موجودة مسبقاً: ${city.cityName}`);
      continue;
    }

    await db.cityRegion.create({ data: city });
    console.log(`✅ تمت الإضافة: ${city.cityName} (${city.cityNameEn})`);
  }

  console.log("\n✅ تم إضافة جميع مدن السودان بنجاح!");
}

main()
  .catch((e) => {
    console.error("❌ خطأ:", e);
    process.exit(1);
  })
  .finally(async () => {
    await db.$disconnect();
  });
