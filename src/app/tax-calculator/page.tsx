"use client";

import { useState } from "react";
import { Calculator, CheckCircle2, IndianRupee } from "lucide-react";
import { usePanchayat } from "@/context/PanchayatContext";

export default function TaxCalculatorPage() {
  const { lang } = usePanchayat();
  const [assessmentNo, setAssessmentNo] = useState("");
  const [areaSqFt, setAreaSqFt] = useState("800");
  const [buildingType, setBuildingType] = useState<"rcc" | "tiled" | "commercial">("rcc");
  const [waterTap, setWaterTap] = useState(true);
  const [earlyPay, setEarlyPay] = useState(true);

  const area = Math.max(0, Number(areaSqFt) || 0);
  const ratePerSqFt = buildingType === "commercial" ? 2.5 : buildingType === "rcc" ? 1.25 : 0.75;
  const baseHouseTax = Math.round(area * ratePerSqFt);
  const waterCess = waterTap ? 360 : 0;
  const grossTotal = baseHouseTax + waterCess;
  const rebate = earlyPay ? Math.round(baseHouseTax * 0.05) : 0;
  const netPayable = Math.max(0, grossTotal - rebate);

  const formatINR = (n: number) =>
    new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(
      n
    );

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-slate-900">
          {lang === "te"
            ? "ఇంటి పన్ను & నీటి పన్ను కాలిక్యులేటర్"
            : "House Tax & Water Cess Calculator"}
        </h1>
        <p className="text-slate-600 mt-1">
          {lang === "te"
            ? "మీ వార్షిక పంచాయతీ ఇంటి పన్ను, నీటి పన్ను మరియు 5% ముందస్తు చెల్లింపు రాయితీని లెక్కించండి."
            : "Estimate your annual Gram Panchayat House Tax, Water Cess, and 5% early-payment rebate."}
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs space-y-4">
          <div className="flex items-center gap-2 text-sm font-bold text-emerald-800">
            <Calculator className="h-4 w-4" />
            <span>{lang === "te" ? "ఆస్తి వివరాలు" : "Property Details"}</span>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              {lang === "te" ? "అసెస్‌మెంట్ / ఇంటి నంబర్ (ఐచ్ఛికం)" : "Assessment / Door No (Optional)"}
            </label>
            <input
              type="text"
              value={assessmentNo}
              onChange={(e) => setAssessmentNo(e.target.value)}
              placeholder="e.g. 2-45/A"
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-emerald-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              {lang === "te" ? "ప్లింత్ ఏరియా (చదరపు అడుగులు)" : "Plinth Area (Sq. Ft.)"}
            </label>
            <input
              type="number"
              min={100}
              value={areaSqFt}
              onChange={(e) => setAreaSqFt(e.target.value)}
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-emerald-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              {lang === "te" ? "భవన రకం" : "Building Type"}
            </label>
            <select
              value={buildingType}
              onChange={(e) => setBuildingType(e.target.value as typeof buildingType)}
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm bg-white focus:border-emerald-500 focus:outline-none"
            >
              <option value="rcc">
                {lang === "te" ? "నివాస RCC భవనం (₹1.25/sq.ft)" : "Residential RCC (₹1.25 / sq.ft)"}
              </option>
              <option value="tiled">
                {lang === "te" ? "పెంకుటిల్లు / సాధారణ ఇల్లు (₹0.75/sq.ft)" : "Tiled / Semi-Pucca (₹0.75 / sq.ft)"}
              </option>
              <option value="commercial">
                {lang === "te" ? "వాణిజ్య / దుకాణం (₹2.50/sq.ft)" : "Commercial / Shop (₹2.50 / sq.ft)"}
              </option>
            </select>
          </div>

          <div className="space-y-2 pt-2">
            <label className="flex items-center gap-2 text-sm text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                checked={waterTap}
                onChange={(e) => setWaterTap(e.target.checked)}
                className="rounded border-slate-300 text-emerald-700"
              />
              <span>
                {lang === "te"
                  ? "నల్లా కనెక్షన్ (వార్షిక నీటి పన్ను ₹360)"
                  : "Domestic Water Tap Connection (₹360/year)"}
              </span>
            </label>

            <label className="flex items-center gap-2 text-sm text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                checked={earlyPay}
                onChange={(e) => setEarlyPay(e.target.checked)}
                className="rounded border-slate-300 text-emerald-700"
              />
              <span>
                {lang === "te"
                  ? "డిసెంబర్ 31 లోపు ముందస్తు చెల్లింపు (5% రాయితీ)"
                  : "Early Payment before Dec 31 (5% Rebate)"}
              </span>
            </label>
          </div>
        </div>

        {/* Summary Card */}
        <div className="rounded-2xl border border-emerald-200 bg-gradient-to-br from-emerald-900 to-teal-900 text-white p-6 shadow-md flex flex-col justify-between space-y-6">
          <div className="space-y-4">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-emerald-200">
              <IndianRupee className="h-4 w-4" />
              <span>{lang === "te" ? "అంచనా పన్ను వివరాలు" : "Estimated Annual Tax Summary"}</span>
            </div>

            {assessmentNo && (
              <div className="text-xs text-emerald-200">
                {lang === "te" ? "ఇంటి నంబర్:" : "Assessment No:"}{" "}
                <strong className="font-mono text-white">{assessmentNo}</strong>
              </div>
            )}

            <div className="space-y-2.5 text-sm border-y border-white/15 py-4">
              <div className="flex justify-between">
                <span className="text-emerald-100">
                  {lang === "te" ? "ఇంటి పన్ను" : "Base House Tax"}
                </span>
                <span className="font-semibold">{formatINR(baseHouseTax)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-emerald-100">
                  {lang === "te" ? "నీటి పన్ను" : "Water Cess"}
                </span>
                <span className="font-semibold">{formatINR(waterCess)}</span>
              </div>
              <div className="flex justify-between text-amber-300">
                <span>{lang === "te" ? "5% ముందస్తు రాయితీ" : "Early Payment Rebate (5%)"}</span>
                <span className="font-semibold">-{formatINR(rebate)}</span>
              </div>
            </div>

            <div className="flex items-baseline justify-between pt-1">
              <span className="text-sm font-medium text-emerald-100">
                {lang === "te" ? "చెల్లించాల్సిన మొత్తం" : "Net Annual Payable"}
              </span>
              <span className="text-3xl font-bold text-white">{formatINR(netPayable)}</span>
            </div>
          </div>

          <div className="rounded-xl bg-white/10 p-3.5 text-xs text-emerald-100 flex items-start gap-2">
            <CheckCircle2 className="h-4 w-4 text-emerald-300 shrink-0 mt-0.5" />
            <span>
              {lang === "te"
                ? "గ్రామ పంచాయతీ ఇ-కౌంటర్ వద్ద UPI లేదా నగదు ద్వారా చెల్లించి రసీదు పొందండి."
                : "Pay via UPI or cash at the Gram Panchayat e-Counter to receive an official digital receipt."}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
