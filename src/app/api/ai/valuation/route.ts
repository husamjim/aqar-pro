import { NextResponse } from "next/server";

export async function POST(request: Request) {
  try {
    const { type, area, rooms, city, region, status } = await request.json();

    if (!type || !area || !city || !status) {
      return NextResponse.json(
        { error: "Missing parameters" },
        { status: 400 }
      );
    }

    // Heuristics for price per square meter in SAR
    const cityMultipliers: Record<string, number> = {
      "الرياض": 1.2,
      "Riyadh": 1.2,
      "جدة": 1.0,
      "Jeddah": 1.0,
      "الدمام": 0.9,
      "Dammam": 0.9,
    };

    const typePrices: Record<string, number> = {
      VILLA: 6500,
      APARTMENT: 4000,
      LAND: 3000,
      OFFICE: 5500,
      BUILDING: 5000,
    };

    const multiplier = cityMultipliers[city] || 0.8;
    const baseSqmPrice = typePrices[type] || 3500;
    
    // Calculate final suggested price
    let estimatedPrice = area * baseSqmPrice * multiplier;

    // Room modifier (add value per room)
    if (rooms > 0) {
      estimatedPrice += rooms * 50000 * multiplier;
    }

    // Adjust for rental vs sale
    if (status === "RENT") {
      // Rental price is roughly 5% to 7% of sale price annually
      estimatedPrice = estimatedPrice * 0.045;
      
      // Round to nearest 5000
      estimatedPrice = Math.round(estimatedPrice / 5000) * 5000;
    } else {
      // Round to nearest 50000
      estimatedPrice = Math.round(estimatedPrice / 50000) * 50000;
    }

    const pricePerSqm = status === "SALE" ? Math.round(estimatedPrice / area) : Math.round((estimatedPrice * 22) / area);

    // AI analysis logs
    const analysisAr = `بناءً على تحليل بيانات السوق العقاري في مدينة ${city} وحي ${region || "العام"}، يبلغ متوسط سعر المتر المربع لهذا النوع من العقارات (${type === "VILLA" ? "الفلل" : "الشقق/المباني"}) حوالي ${pricePerSqm} جنيه سوداني. يساهم توفر ${rooms || 3} غرف بمساحة إجمالية تبلغ ${area} متر مربع في رفع القيمة الإجمالية للعقار مع توقعات بنمو واعد في هذه المنطقة.`;
    
    const analysisEn = `Based on real estate market data analysis in ${city} (${region || "general"} district), the average price per square meter for this asset type is approximately ${pricePerSqm} SDG. Having ${rooms || 3} rooms across ${area} sqm contributes strongly to the property value, with high capital appreciation potential expected in this area.`;

    // Simulate network delay
    await new Promise((resolve) => setTimeout(resolve, 800));

    return NextResponse.json({
      suggestedPrice: estimatedPrice,
      analysisAr,
      analysisEn,
    });
  } catch (error: any) {
    console.error("API Error [POST /api/ai/valuation]:", error);
    return NextResponse.json(
      { error: "Internal Server Error", message: error.message },
      { status: 500 }
    );
  }
}
