import { NextResponse } from "next/server";

export async function POST(request: Request) {
  try {
    const { type, area, rooms, city, region, isFurnished } = await request.json();

    if (!type || !area || !city) {
      return NextResponse.json(
        { error: "Missing parameters" },
        { status: 400 }
      );
    }

    const typeArMap: Record<string, string> = {
      VILLA: "فيلا فاخرة",
      APARTMENT: "شقة أنيقة",
      LAND: "أرض استثمارية ممتازة",
      OFFICE: "مكتب إداري راقٍ",
      BUILDING: "عمارة استثمارية",
    };

    const typeEnMap: Record<string, string> = {
      VILLA: "Luxury Villa",
      APARTMENT: "Elegant Apartment",
      LAND: "Premium Investment Land",
      OFFICE: "Sleek Corporate Office",
      BUILDING: "Commercial Building",
    };

    const typeAr = typeArMap[type] || "عقار مميز";
    const typeEn = typeEnMap[type] || "Premium Property";
    const furnishedAr = isFurnished ? "مؤثثة بالكامل بأفخم التجهيزات" : "غير مؤثثة لتناسب خياراتكم الخاصة";
    const furnishedEn = isFurnished ? "fully furnished with premium furniture" : "unfurnished, allowing you to customize it to your taste";

    // Generate simulated AI description
    const descriptionAr = `فرصة استثنائية لامتلاك ${typeAr} في حي ${region || "المميز"} بمدينة ${city}. يمتد هذا العقار على مساحة ${area} متر مربع ويحتوي على ${rooms || 3} غرف مصممة بعناية فائقة. العقار ${furnishedAr}. يتميز بموقع استراتيجي بالقرب من المراكز التجارية الحيوية والمدارس والمرافق الخدمية الرئيسية، مما يجعله خياراً مثالياً للسكن العائلي أو الاستثمار الواعد في المملكة.`;
    
    const descriptionEn = `An exceptional opportunity to own this ${typeEn} located in the sought-after ${region || "premium"} district of ${city}. Spanning an area of ${area} sqm and featuring ${rooms || 3} beautifully designed rooms. The property is ${furnishedEn}. Strategically situated close to major shopping centers, top-rated schools, and key public facilities, making it the perfect choice for family living or a high-yielding investment in Saudi Arabia.`;

    // Simulate network delay
    await new Promise((resolve) => setTimeout(resolve, 800));

    return NextResponse.json({
      descriptionAr,
      descriptionEn,
    });
  } catch (error: any) {
    console.error("API Error [POST /api/ai/description]:", error);
    return NextResponse.json(
      { error: "Internal Server Error", message: error.message },
      { status: 500 }
    );
  }
}
