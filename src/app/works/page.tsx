"use client";

import { useEffect, useMemo, useState } from "react";
import {
  Camera,
  CheckCircle2,
  Clock,
  ExternalLink,
  Hammer,
  IndianRupee,
  Landmark,
  Receipt,
  RefreshCw,
  Search,
  TrendingUp,
} from "lucide-react";
import { usePanchayat } from "@/context/PanchayatContext";
import type { NormalizedFinanceResponse } from "@/app/api/panchayat/[lgdCode]/finance/route";

interface PanchayatNode {
  name: string;
  nameTe?: string;
  lgdCode?: string;
}

interface MandalNode {
  name: string;
  nameTe?: string;
  panchayats: PanchayatNode[];
}

interface DistrictNode {
  name: string;
  nameTe?: string;
  mandals: MandalNode[];
}

interface ApData {
  districts: DistrictNode[];
}

const FINANCIAL_YEARS = ["2025-2026", "2024-2025", "2026-2027"];

export default function WorksPage() {
  const { lang, t, works: localWorks, grievances } = usePanchayat();

  const [apData, setApData] = useState<ApData | null>(null);
  const [district, setDistrict] = useState("Alluri Sitharama Raju");
  const [mandal, setMandal] = useState("Dumbriguda");
  const [gpName, setGpName] = useState("Sagara");
  const [lgdCode, setLgdCode] = useState("211938");
  const [fy, setFy] = useState("2025-2026");

  const [finance, setFinance] = useState<NormalizedFinanceResponse | null>(null);
  const [loadingFinance, setLoadingFinance] = useState(true);

  const [activeTab, setActiveTab] = useState<"works" | "vouchers" | "local">("works");
  const [statusFilter, setStatusFilter] = useState<string>("All");
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    fetch("/data/ap-panchayats.json")
      .then((r) => r.json())
      .then((json: ApData) => setApData(json))
      .catch(() => {});
  }, []);

  const mandals = useMemo(() => {
    if (!apData) return [];
    return apData.districts.find((d) => d.name === district)?.mandals ?? [];
  }, [apData, district]);

  const panchayats = useMemo(() => {
    return mandals.find((m) => m.name === mandal)?.panchayats ?? [];
  }, [mandals, mandal]);

  useEffect(() => {
    if (!lgdCode) return;
    let active = true;
    setLoadingFinance(true);
    const params = new URLSearchParams({
      fy,
      gpName,
      mandal,
      district,
    });
    fetch(`/api/panchayat/${encodeURIComponent(lgdCode)}/finance?${params.toString()}`)
      .then((r) => r.json())
      .then((json: NormalizedFinanceResponse) => {
        if (active) {
          setFinance(json);
          setLoadingFinance(false);
        }
      })
      .catch(() => {
        if (active) setLoadingFinance(false);
      });
    return () => {
      active = false;
    };
  }, [lgdCode, fy, gpName, mandal, district]);

  const formatINR = (n: number) =>
    new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(n);

  const STATUS_LABELS: Record<string, { en: string; te: string }> = {
    All: { en: "All", te: "అన్నీ" },
    Completed: { en: "Completed", te: "పూర్తయింది" },
    Ongoing: { en: "Ongoing", te: "కొనసాగుతోంది" },
    Approved: { en: "Approved", te: "ఆమోదించబడింది" },
    Paid: { en: "Paid", te: "చెల్లించబడింది" },
    Processing: { en: "Processing", te: "ప్రాసెసింగ్‌లో ఉంది" },
  };

  const filteredGpWorks = useMemo(() => {
    if (!finance) return [];
    const q = searchQuery.trim().toLowerCase();
    return finance.works.filter((w) => {
      const matchStatus = statusFilter === "All" || w.status === statusFilter;
      const matchSearch =
        !q ||
        w.title.en.toLowerCase().includes(q) ||
        w.title.te.toLowerCase().includes(q) ||
        w.workCode.toLowerCase().includes(q) ||
        w.scheme.en.toLowerCase().includes(q) ||
        w.scheme.te.toLowerCase().includes(q);
      return matchStatus && matchSearch;
    });
  }, [finance, statusFilter, searchQuery]);

  const filteredVouchers = useMemo(() => {
    if (!finance) return [];
    const q = searchQuery.trim().toLowerCase();
    return finance.vouchers.filter(
      (v) =>
        !q ||
        v.voucherNo.toLowerCase().includes(q) ||
        v.vendor.en.toLowerCase().includes(q) ||
        v.vendor.te.toLowerCase().includes(q) ||
        v.scheme.en.toLowerCase().includes(q) ||
        v.scheme.te.toLowerCase().includes(q)
    );
  }, [finance, searchQuery]);

  const syncDateFormatted = finance
    ? new Date(finance.lastSyncedAt).toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      })
    : "—";

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Header & Sync Badge */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">{t.worksPage.title}</h1>
          <p className="text-slate-600 mt-1">{t.worksPage.subtitle}</p>
        </div>
        <div className="flex flex-wrap items-center gap-2 self-start lg:self-auto">
          <div className="inline-flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2 text-xs font-medium text-emerald-900">
            <RefreshCw className={`h-3.5 w-3.5 text-emerald-700 ${loadingFinance ? "animate-spin" : ""}`} />
            <span>
              {t.worksPage.lastSynced} <strong>{syncDateFormatted}</strong>
            </span>
            {finance?.isVerifiedImport ? (
              <span className="rounded bg-emerald-700 px-1.5 py-0.5 text-[10px] font-bold text-white">
                {lang === "te" ? "అధికారిక దిగుమతి" : "OFFICIAL IMPORT"}
              </span>
            ) : finance?.cacheHit ? (
              <span className="rounded bg-emerald-700 px-1.5 py-0.5 text-[10px] font-bold text-white">
                {t.worksPage.cached24h}
              </span>
            ) : null}
          </div>
          <a
            href="https://egramswaraj.gov.in/"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            <span>{lang === "te" ? "e-GramSwaraj ↗" : "e-GramSwaraj"}</span>
            <ExternalLink className="h-3.5 w-3.5" />
          </a>
          <a
            href="https://nrega.nic.in/"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            <span>MGNREGS</span>
            <ExternalLink className="h-3.5 w-3.5" />
          </a>
        </div>
      </div>

      {/* Cascading Location & Financial Year Filter Bar */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-emerald-800">
            <Landmark className="h-4 w-4" />
            <span>{t.worksPage.selectGpHeading}</span>
          </div>
          <span className="font-mono text-xs font-semibold rounded-md bg-slate-100 px-2.5 py-1 text-slate-700">
            {t.worksPage.gpLgdCode}: {lgdCode}
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">
              {t.worksPage.district}
            </label>
            <select
              value={district}
              onChange={(e) => {
                const nextD = e.target.value;
                setDistrict(nextD);
                const firstM = apData?.districts.find((d) => d.name === nextD)?.mandals[0];
                if (firstM) {
                  setMandal(firstM.name);
                  const firstP = firstM.panchayats[0];
                  if (firstP) {
                    setGpName(firstP.name);
                    setLgdCode(firstP.lgdCode || "200001");
                  }
                }
              }}
              className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm focus:border-emerald-500 focus:outline-none"
            >
              {apData ? (
                apData.districts.map((d) => (
                  <option key={d.name} value={d.name}>
                    {lang === "te" ? d.nameTe || d.name : d.name}
                  </option>
                ))
              ) : (
                <option value={district}>{district}</option>
              )}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">
              {t.worksPage.mandalBlock}
            </label>
            <select
              value={mandal}
              onChange={(e) => {
                const nextM = e.target.value;
                setMandal(nextM);
                const firstP = mandals.find((m) => m.name === nextM)?.panchayats[0];
                if (firstP) {
                  setGpName(firstP.name);
                  setLgdCode(firstP.lgdCode || "200001");
                }
              }}
              className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm focus:border-emerald-500 focus:outline-none"
            >
              {mandals.length > 0 ? (
                mandals.map((m) => (
                  <option key={m.name} value={m.name}>
                    {lang === "te" ? m.nameTe || m.name : m.name}
                  </option>
                ))
              ) : (
                <option value={mandal}>{mandal}</option>
              )}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">
              {t.worksPage.gramPanchayat}
            </label>
            <select
              value={gpName}
              onChange={(e) => {
                const nextGp = e.target.value;
                setGpName(nextGp);
                const found = panchayats.find((p) => p.name === nextGp);
                if (found?.lgdCode) setLgdCode(found.lgdCode);
              }}
              className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm focus:border-emerald-500 focus:outline-none"
            >
              {panchayats.length > 0 ? (
                panchayats.map((p) => (
                  <option key={p.name} value={p.name}>
                    {lang === "te" ? p.nameTe || p.name : p.name}
                  </option>
                ))
              ) : (
                <option value={gpName}>{gpName}</option>
              )}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">
              {t.worksPage.financialYear}
            </label>
            <select
              value={fy}
              onChange={(e) => setFy(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm focus:border-emerald-500 focus:outline-none"
            >
              {FINANCIAL_YEARS.map((y) => (
                <option key={y} value={y}>
                  FY {y}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Top Row: KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="flex items-center gap-2 text-xs font-medium text-slate-500 mb-2">
            <IndianRupee className="h-4 w-4 text-emerald-700" />
            {t.worksPage.totalSanctioned}
          </div>
          <div className="text-2xl font-bold text-slate-900">
            {finance ? formatINR(finance.summary.totalAllocated) : "—"}
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="flex items-center gap-2 text-xs font-medium text-slate-500 mb-2">
            <TrendingUp className="h-4 w-4 text-amber-600" />
            {t.worksPage.totalSpent}
          </div>
          <div className="text-2xl font-bold text-slate-900">
            {finance ? formatINR(finance.summary.totalExpenditure) : "—"}
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="flex items-center gap-2 text-xs font-medium text-slate-500 mb-2">
            <Clock className="h-4 w-4 text-blue-600" />
            {t.worksPage.utilizationRate}
          </div>
          <div className="text-2xl font-bold text-slate-900">
            {finance ? `${finance.summary.utilizationPercent}%` : "—"}
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="flex items-center gap-2 text-xs font-medium text-slate-500 mb-2">
            <CheckCircle2 className="h-4 w-4 text-emerald-600" />
            {t.worksPage.activeGpdpWorks}
          </div>
          <div className="text-2xl font-bold text-slate-900">
            {finance ? `${finance.summary.activeWorks} / ${finance.works.length}` : "—"}
          </div>
        </div>
      </div>

      {/* Middle Row: Interactive Donut Chart + Scheme Breakdown */}
      {finance && (
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs space-y-5">
          <h2 className="text-lg font-bold text-slate-900">
            {t.worksPage.schemeBreakdownTitle} ({gpName} GP • FY {fy})
          </h2>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-center">
            {/* SVG Donut Chart */}
            <div className="flex flex-col items-center justify-center p-4 rounded-xl bg-slate-50/70 border border-slate-100">
              {(() => {
                const colors = ["#059669", "#0284c7", "#d97706", "#7c3aed"];
                const total = finance.schemeBreakdown.reduce((s, x) => s + x.spent, 0) || 1;
                let cumulative = 0;
                const radius = 54;
                const circumference = 2 * Math.PI * radius;
                return (
                  <>
                    <svg width="150" height="150" viewBox="0 0 140 140" className="-rotate-90">
                      {finance.schemeBreakdown.map((item, idx) => {
                        const fraction = item.spent / total;
                        const dash = fraction * circumference;
                        const offset = cumulative * circumference;
                        cumulative += fraction;
                        return (
                          <circle
                            key={item.scheme.en}
                            cx="70"
                            cy="70"
                            r={radius}
                            fill="transparent"
                            stroke={colors[idx % colors.length]}
                            strokeWidth="20"
                            strokeDasharray={`${dash} ${circumference}`}
                            strokeDashoffset={-offset}
                          />
                        );
                      })}
                      <circle cx="70" cy="70" r="36" fill="white" />
                    </svg>
                    <div className="mt-3 text-center">
                      <div className="text-xs text-slate-500">{t.worksPage.utilizationRate}</div>
                      <div className="text-xl font-bold text-emerald-800">
                        {finance.summary.utilizationPercent}%
                      </div>
                    </div>
                  </>
                );
              })()}
            </div>

            {/* Scheme Bars */}
            <div className="lg:col-span-2 grid grid-cols-1 md:grid-cols-2 gap-4">
              {finance.schemeBreakdown.map((item, idx) => {
                const colors = ["bg-emerald-600", "bg-sky-600", "bg-amber-600", "bg-violet-600"];
                const pct =
                  item.allocated > 0 ? Math.round((item.spent / item.allocated) * 100) : 0;
                return (
                  <div
                    key={item.scheme.en}
                    className="rounded-xl border border-slate-100 bg-slate-50/70 p-4 space-y-2"
                  >
                    <div className="flex items-center justify-between gap-2 text-sm">
                      <span className="font-semibold text-slate-800">{item.scheme[lang]}</span>
                      <span className="font-mono text-xs font-bold text-emerald-800">{pct}%</span>
                    </div>
                    <div className="h-2.5 w-full rounded-full bg-slate-200 overflow-hidden">
                      <div
                        className={`h-full rounded-full ${colors[idx % colors.length]}`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                    <div className="flex justify-between text-xs text-slate-500">
                      <span>
                        {t.worksPage.spent}: {formatINR(item.spent)}
                      </span>
                      <span>
                        {t.worksPage.allocated}: {formatINR(item.allocated)}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Ward-wise Grievance & Resolution Summary */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs space-y-4">
        <h2 className="text-lg font-bold text-slate-900">
          {lang === "te" ? "వార్డుల వారీగా ఫిర్యాదుల స్థితి" : "Ward-wise Grievance Summary"}
        </h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          {["Ward 1", "Ward 2", "Ward 3", "Ward 4", "Ward 5", "Ward 6"].map((wardName) => {
            const wardGrvs = grievances.filter((g) => g.ward === wardName);
            const resolved = wardGrvs.filter((g) => g.status === "Resolved").length;
            const open = wardGrvs.length - resolved;
            return (
              <div
                key={wardName}
                className="rounded-xl border border-slate-100 bg-slate-50/80 p-3.5 text-center space-y-1"
              >
                <div className="text-xs font-bold text-slate-800">
                  {lang === "te" ? wardName.replace("Ward ", "వార్డు ") : wardName}
                </div>
                <div className="text-xs text-amber-700 font-semibold">
                  {open} {lang === "te" ? "పెండింగ్" : "Open"}
                </div>
                <div className="text-xs text-emerald-700 font-semibold">
                  {resolved} {lang === "te" ? "పరిష్కారం" : "Resolved"}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Bottom Row: Tabs + Search + Tables */}
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-200 pb-3">
          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => setActiveTab("works")}
              className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold cursor-pointer transition-colors ${
                activeTab === "works"
                  ? "bg-emerald-700 text-white"
                  : "bg-white border border-slate-200 text-slate-700 hover:bg-slate-50"
              }`}
            >
              <Hammer className="h-4 w-4" />
              {t.worksPage.tabGpdpWorks} ({finance?.works.length ?? 0})
            </button>
            <button
              onClick={() => setActiveTab("vouchers")}
              className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold cursor-pointer transition-colors ${
                activeTab === "vouchers"
                  ? "bg-emerald-700 text-white"
                  : "bg-white border border-slate-200 text-slate-700 hover:bg-slate-50"
              }`}
            >
              <Receipt className="h-4 w-4" />
              {t.worksPage.tabPfmsVouchers} ({finance?.vouchers.length ?? 0})
            </button>
            <button
              onClick={() => setActiveTab("local")}
              className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold cursor-pointer transition-colors ${
                activeTab === "local"
                  ? "bg-emerald-700 text-white"
                  : "bg-white border border-slate-200 text-slate-700 hover:bg-slate-50"
              }`}
            >
              <Landmark className="h-4 w-4" />
              {t.worksPage.tabLocalWorks} ({localWorks.length})
            </button>
          </div>

          <div className="relative w-full sm:w-72">
            <Search className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={t.worksPage.searchPlaceholder}
              className="w-full rounded-xl border border-slate-200 bg-white pl-9 pr-3 py-2 text-sm focus:border-emerald-500 focus:outline-none"
            />
          </div>
        </div>

        {/* GPDP Works Tab */}
        {activeTab === "works" && (
          <div className="space-y-4">
            <div className="flex flex-wrap gap-2">
              {["All", "Completed", "Ongoing", "Approved"].map((st) => (
                <button
                  key={st}
                  onClick={() => setStatusFilter(st)}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-semibold cursor-pointer transition-colors ${
                    statusFilter === st
                      ? "bg-emerald-700 text-white"
                      : "bg-white border border-slate-200 text-slate-600 hover:bg-slate-50"
                  }`}
                >
                  {STATUS_LABELS[st]?.[lang] ?? st}
                </button>
              ))}
            </div>

            <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-xs">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-50 text-xs uppercase text-slate-500 border-b border-slate-200">
                  <tr>
                    <th className="px-4 py-3">{t.worksPage.colWorkCode}</th>
                    <th className="px-4 py-3">{t.worksPage.colWorkTitle}</th>
                    <th className="px-4 py-3">{t.worksPage.colEstimated}</th>
                    <th className="px-4 py-3">{t.worksPage.colSpent}</th>
                    <th className="px-4 py-3">{t.worksPage.colVerification}</th>
                    <th className="px-4 py-3">{t.worksPage.colStatus}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredGpWorks.map((w) => (
                    <tr key={w.workCode} className="hover:bg-slate-50/70">
                      <td className="px-4 py-3.5 font-mono text-xs font-bold text-slate-600">
                        {w.workCode}
                      </td>
                      <td className="px-4 py-3.5">
                        <div className="font-semibold text-slate-900">{w.title[lang]}</div>
                        <div className="text-xs text-slate-500 mt-0.5">{w.scheme[lang]}</div>
                      </td>
                      <td className="px-4 py-3.5 font-medium text-slate-800">
                        {formatINR(w.estimatedCost)}
                      </td>
                      <td className="px-4 py-3.5 font-semibold text-emerald-800">
                        {formatINR(w.amountSpent)}
                      </td>
                      <td className="px-4 py-3.5">
                        {w.geoTagged ? (
                          <span className="inline-flex items-center gap-1 rounded-md bg-emerald-50 px-2 py-0.5 text-xs font-medium text-emerald-800">
                            <Camera className="h-3 w-3" />
                            {t.worksPage.gpsPhoto}
                          </span>
                        ) : (
                          <span className="text-xs text-slate-400">{t.worksPage.pending}</span>
                        )}
                      </td>
                      <td className="px-4 py-3.5">
                        <span
                          className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                            w.status === "Completed"
                              ? "bg-emerald-50 text-emerald-800"
                              : w.status === "Ongoing"
                              ? "bg-amber-50 text-amber-800"
                              : "bg-blue-50 text-blue-800"
                          }`}
                        >
                          {STATUS_LABELS[w.status]?.[lang] ?? w.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* PFMS Vouchers Tab */}
        {activeTab === "vouchers" && (
          <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-xs">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase text-slate-500 border-b border-slate-200">
                <tr>
                  <th className="px-4 py-3">{t.worksPage.colVoucherNo}</th>
                  <th className="px-4 py-3">{t.worksPage.colDate}</th>
                  <th className="px-4 py-3">{t.worksPage.colVendor}</th>
                  <th className="px-4 py-3">{t.worksPage.colScheme}</th>
                  <th className="px-4 py-3">{t.worksPage.colAmount}</th>
                  <th className="px-4 py-3">{t.worksPage.colPfmsStatus}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredVouchers.map((v) => (
                  <tr key={v.voucherNo} className="hover:bg-slate-50/70">
                    <td className="px-4 py-3.5 font-mono text-xs font-bold text-slate-700">
                      {v.voucherNo}
                    </td>
                    <td className="px-4 py-3.5 text-xs text-slate-500">{v.date}</td>
                    <td className="px-4 py-3.5 font-medium text-slate-900">{v.vendor[lang]}</td>
                    <td className="px-4 py-3.5 text-xs text-slate-600">{v.scheme[lang]}</td>
                    <td className="px-4 py-3.5 font-semibold text-slate-900">
                      {formatINR(v.amount)}
                    </td>
                    <td className="px-4 py-3.5">
                      <span
                        className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                          v.pfmsStatus === "Paid"
                            ? "bg-emerald-50 text-emerald-800"
                            : "bg-amber-50 text-amber-800"
                        }`}
                      >
                        {STATUS_LABELS[v.pfmsStatus]?.[lang] ?? v.pfmsStatus}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Admin / Locally Imported Works Tab */}
        {activeTab === "local" && (
          <div className="space-y-3">
            {localWorks.map((work) => (
              <div
                key={work.id}
                className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-3"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <div className="text-xs text-slate-500">
                      {work.id} • {work.ward} • {work.category}
                    </div>
                    <h3 className="font-bold text-slate-900">{work.title[lang]}</h3>
                  </div>
                  <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-800">
                    {work.status} ({work.progress}%)
                  </span>
                </div>
                <div className="text-xs text-slate-600">
                  Sanctioned: {formatINR(work.sanctionedAmount)} • Spent:{" "}
                  {formatINR(work.spentAmount)} • Agency: {work.contractor}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
