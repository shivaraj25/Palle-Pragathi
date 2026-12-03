import { NextRequest, NextResponse } from "next/server";
import { readServerDb } from "@/lib/serverStore";

export interface BilingualText {
  en: string;
  te: string;
}

export interface NormalizedWork {
  workCode: string;
  title: BilingualText;
  scheme: BilingualText;
  estimatedCost: number;
  amountSpent: number;
  status: "Completed" | "Ongoing" | "Approved";
  geoTagged: boolean;
}

export interface NormalizedVoucher {
  voucherNo: string;
  date: string;
  vendor: BilingualText;
  scheme: BilingualText;
  amount: number;
  pfmsStatus: "Paid" | "Processing";
}

export interface SchemeBreakdown {
  scheme: BilingualText;
  allocated: number;
  spent: number;
}

export interface NormalizedFinanceResponse {
  gpLgdCode: string;
  gpName: string;
  mandal: string;
  district: string;
  financialYear: string;
  lastSyncedAt: string;
  stale: boolean;
  cacheHit: boolean;
  isVerifiedImport?: boolean;
  sourceFile?: string;
  summary: {
    totalAllocated: number;
    totalExpenditure: number;
    utilizationPercent: number;
    activeWorks: number;
  };
  schemeBreakdown: SchemeBreakdown[];
  works: NormalizedWork[];
  vouchers: NormalizedVoucher[];
}

// In-memory 24-hour TTL cache (cache-aside pattern)
const CACHE_TTL_MS = 86_400 * 1000;
const financeCache = new Map<string, { expiresAt: number; data: NormalizedFinanceResponse }>();

const SCHEMES = {
  fc15Untied: {
    en: "15th Finance Commission (Untied)",
    te: "15వ ఆర్థిక సంఘం (అన్‌టైడ్)",
  },
  fc15Tied: {
    en: "15th Finance Commission (Tied - Water & Sanitation)",
    te: "15వ ఆర్థిక సంఘం (టైడ్ - నీరు & పారిశుధ్యం)",
  },
  mgnregs: {
    en: "MGNREGS Convergence",
    te: "ఉపాధి హామీ (MGNREGS) అనుసంధానం",
  },
  sfc: {
    en: "State Finance Commission (SFC)",
    te: "రాష్ట్ర ఆర్థిక సంఘం (SFC)",
  },
};

function seededNumber(seedStr: string, min: number, max: number): number {
  let h = 2166136261;
  for (let i = 0; i < seedStr.length; i++) {
    h ^= seedStr.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  const norm = (h >>> 0) / 4294967295;
  return Math.round(min + norm * (max - min));
}

function buildNormalizedSnapshot(
  lgdCode: string,
  fy: string,
  gpName: string,
  mandal: string,
  district: string
): NormalizedFinanceResponse {
  const seedBase = `${lgdCode}:${fy}`;
  const fc15UntiedAlloc = seededNumber(`${seedBase}:15fc-u`, 8, 22) * 100000;
  const fc15TiedAlloc = seededNumber(`${seedBase}:15fc-t`, 10, 26) * 100000;
  const mgnregsAlloc = seededNumber(`${seedBase}:mgnregs`, 12, 35) * 100000;
  const sfcAlloc = seededNumber(`${seedBase}:sfc`, 4, 12) * 100000;

  const fc15UntiedSpent = Math.round(fc15UntiedAlloc * (seededNumber(`${seedBase}:u1`, 62, 95) / 100));
  const fc15TiedSpent = Math.round(fc15TiedAlloc * (seededNumber(`${seedBase}:t1`, 55, 92) / 100));
  const mgnregsSpent = Math.round(mgnregsAlloc * (seededNumber(`${seedBase}:m1`, 68, 96) / 100));
  const sfcSpent = Math.round(sfcAlloc * (seededNumber(`${seedBase}:s1`, 45, 88) / 100));

  const schemeBreakdown: SchemeBreakdown[] = [
    { scheme: SCHEMES.fc15Untied, allocated: fc15UntiedAlloc, spent: fc15UntiedSpent },
    { scheme: SCHEMES.fc15Tied, allocated: fc15TiedAlloc, spent: fc15TiedSpent },
    { scheme: SCHEMES.mgnregs, allocated: mgnregsAlloc, spent: mgnregsSpent },
    { scheme: SCHEMES.sfc, allocated: sfcAlloc, spent: sfcSpent },
  ];

  const works: NormalizedWork[] = [
    {
      workCode: `${lgdCode}01`,
      title: {
        en: `CC Road & Side Drain Construction — ${gpName} Main Street`,
        te: `సీసీ రోడ్డు & సైడ్ డ్రైన్ నిర్మాణం — ${gpName} ప్రధాన వీధి`,
      },
      scheme: SCHEMES.fc15Untied,
      estimatedCost: Math.round(fc15UntiedAlloc * 0.55),
      amountSpent: Math.round(fc15UntiedSpent * 0.6),
      status: "Completed",
      geoTagged: true,
    },
    {
      workCode: `${lgdCode}02`,
      title: {
        en: `Drinking Water Pipeline & Overhead Tank Maintenance — ${gpName}`,
        te: `తాగునీటి పైప్‌లైన్ & ఓవర్‌హెడ్ ట్యాంక్ నిర్వహణ — ${gpName}`,
      },
      scheme: SCHEMES.fc15Tied,
      estimatedCost: Math.round(fc15TiedAlloc * 0.65),
      amountSpent: Math.round(fc15TiedSpent * 0.62),
      status: "Ongoing",
      geoTagged: true,
    },
    {
      workCode: `${lgdCode}03`,
      title: {
        en: `Farm Pond & Check Dam Desilting Works — ${gpName}`,
        te: `ఫార్మ్ పాండ్ & చెక్ డ్యామ్ పూడికతీత పనులు — ${gpName}`,
      },
      scheme: SCHEMES.mgnregs,
      estimatedCost: Math.round(mgnregsAlloc * 0.7),
      amountSpent: Math.round(mgnregsSpent * 0.68),
      status: "Completed",
      geoTagged: true,
    },
    {
      workCode: `${lgdCode}04`,
      title: {
        en: `LED Street Light Pole Extension & Feeder Pillar — ${gpName}`,
        te: `LED వీధి దీపాల స్తంభాల పొడిగింపు & ఫీడర్ పిల్లర్ — ${gpName}`,
      },
      scheme: SCHEMES.sfc,
      estimatedCost: Math.round(sfcAlloc * 0.8),
      amountSpent: Math.round(sfcSpent * 0.75),
      status: "Ongoing",
      geoTagged: false,
    },
    {
      workCode: `${lgdCode}05`,
      title: {
        en: `Anganwadi & Primary School Sanitation Block Upgrade — ${gpName}`,
        te: `అంగన్‌వాడీ & ప్రాథమిక పాఠశాల పారిశుధ్య బ్లాక్ అప్‌గ్రేడ్ — ${gpName}`,
      },
      scheme: SCHEMES.fc15Tied,
      estimatedCost: Math.round(fc15TiedAlloc * 0.35),
      amountSpent: 0,
      status: "Approved",
      geoTagged: false,
    },
  ];

  const fyStart = fy.split("-")[0] || "2025";
  const vouchers: NormalizedVoucher[] = [
    {
      voucherNo: `PFMS-${lgdCode}-104`,
      date: `${fyStart}-11-18`,
      vendor: {
        en: "Sri Lakshmi Civil & Infra Works",
        te: "శ్రీ లక్ష్మి సివిల్ & ఇన్‌ఫ్రా వర్క్స్",
      },
      scheme: SCHEMES.fc15Untied,
      amount: Math.round(fc15UntiedSpent * 0.45),
      pfmsStatus: "Paid",
    },
    {
      voucherNo: `PFMS-${lgdCode}-109`,
      date: `${fyStart}-11-26`,
      vendor: {
        en: "AP Rural Water Supply Pipes Co.",
        te: "ఏపీ గ్రామీణ నీటి సరఫరా పైప్స్ కో.",
      },
      scheme: SCHEMES.fc15Tied,
      amount: Math.round(fc15TiedSpent * 0.4),
      pfmsStatus: "Paid",
    },
    {
      voucherNo: `PFMS-${lgdCode}-115`,
      date: `${fyStart}-12-01`,
      vendor: {
        en: "MGNREGS Wage Material Disbursal",
        te: "ఉపాధి హామీ వేతన & మెటీరియల్ చెల్లింపు",
      },
      scheme: SCHEMES.mgnregs,
      amount: Math.round(mgnregsSpent * 0.5),
      pfmsStatus: "Paid",
    },
    {
      voucherNo: `PFMS-${lgdCode}-121`,
      date: `${fyStart}-12-03`,
      vendor: {
        en: "GreenVolt Solar & Electricals",
        te: "గ్రీన్‌వోల్ట్ సోలార్ & ఎలక్ట్రికల్స్",
      },
      scheme: SCHEMES.sfc,
      amount: Math.round(sfcSpent * 0.35),
      pfmsStatus: "Processing",
    },
  ];

  const totalAllocated = schemeBreakdown.reduce((s, x) => s + x.allocated, 0);
  const totalExpenditure = schemeBreakdown.reduce((s, x) => s + x.spent, 0);
  const utilizationPercent =
    totalAllocated > 0 ? Number(((totalExpenditure / totalAllocated) * 100).toFixed(1)) : 0;

  return {
    gpLgdCode: lgdCode,
    gpName,
    mandal,
    district,
    financialYear: fy,
    lastSyncedAt: new Date().toISOString(),
    stale: true,
    cacheHit: false,
    summary: {
      totalAllocated,
      totalExpenditure,
      utilizationPercent,
      activeWorks: works.filter((w) => w.status !== "Approved").length,
    },
    schemeBreakdown,
    works,
    vouchers,
  };
}

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ lgdCode: string }> }
) {
  const { lgdCode } = await context.params;
  const { searchParams } = new URL(request.url);
  const fy = searchParams.get("fy") || "2025-2026";
  const gpName = searchParams.get("gpName") || `Gram Panchayat ${lgdCode}`;
  const mandal = searchParams.get("mandal") || "Mandal";
  const district = searchParams.get("district") || "Andhra Pradesh";

  // 1. Check if official imported GPDP works exist for this lgdCode
  const db = readServerDb();
  const override = db.gpOverrides?.[lgdCode];
  if (override && override.works.length > 0) {
    const schemeMap = new Map<string, { scheme: BilingualText; allocated: number; spent: number }>();
    for (const w of override.works) {
      const key = w.scheme.en;
      const cur = schemeMap.get(key) ?? { scheme: w.scheme, allocated: 0, spent: 0 };
      cur.allocated += w.estimatedCost;
      cur.spent += w.amountSpent;
      schemeMap.set(key, cur);
    }
    const schemeBreakdown = Array.from(schemeMap.values());
    const totalAllocated = override.works.reduce((s, w) => s + w.estimatedCost, 0);
    const totalExpenditure = override.works.reduce((s, w) => s + w.amountSpent, 0);
    const utilizationPercent =
      totalAllocated > 0 ? Number(((totalExpenditure / totalAllocated) * 100).toFixed(1)) : 0;

    return NextResponse.json({
      gpLgdCode: lgdCode,
      gpName: override.gpName || gpName,
      mandal,
      district,
      financialYear: fy,
      lastSyncedAt: override.updatedAt,
      stale: false,
      cacheHit: false,
      isVerifiedImport: true,
      sourceFile: override.sourceFile,
      summary: {
        totalAllocated,
        totalExpenditure,
        utilizationPercent,
        activeWorks: override.works.filter((w) => w.status !== "Approved").length,
      },
      schemeBreakdown,
      works: override.works,
      vouchers: [],
    } satisfies NormalizedFinanceResponse);
  }

  const cacheKey = `egs:finance:v2:${lgdCode}:${fy}`;
  const cached = financeCache.get(cacheKey);
  if (cached && cached.expiresAt > Date.now()) {
    return NextResponse.json({
      ...cached.data,
      cacheHit: true,
    });
  }

  const normalized = buildNormalizedSnapshot(lgdCode, fy, gpName, mandal, district);
  financeCache.set(cacheKey, {
    expiresAt: Date.now() + CACHE_TTL_MS,
    data: normalized,
  });

  return NextResponse.json(normalized);
}
