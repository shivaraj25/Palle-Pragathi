"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import {
  ArrowRight,
  Building2,
  Camera,
  CheckCircle2,
  ExternalLink,
  Hammer,
  IndianRupee,
  MapPin,
  Search,
  Users,
} from "lucide-react";
import { usePanchayat } from "@/context/PanchayatContext";
import type { NormalizedFinanceResponse } from "@/app/api/panchayat/[lgdCode]/finance/route";

interface PanchayatNode {
  name: string;
  nameTe?: string;
  lgdCode?: string;
  villages: string[];
  villagesTe?: string[];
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

function seededInt(key: string, min: number, max: number): number {
  let h = 2166136261;
  for (let i = 0; i < key.length; i++) {
    h ^= key.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  const norm = (h >>> 0) / 4294967295;
  return Math.round(min + norm * (max - min));
}

export function VillageSnapshotSection() {
  const { lang, selectedGp, setSelectedGp } = usePanchayat();
  const [apData, setApData] = useState<ApData | null>(null);

  const district = selectedGp.district;
  const mandal = selectedGp.mandal;
  const panchayat = selectedGp.panchayat;
  const lgdCode = selectedGp.lgdCode;
  const village = selectedGp.village;
  const [quickQuery, setQuickQuery] = useState("");

  const [finance, setFinance] = useState<NormalizedFinanceResponse | null>(null);
  const [loading, setLoading] = useState(true);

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

  const selectedPanchayat = useMemo(() => {
    return panchayats.find((p) => p.name === panchayat) ?? null;
  }, [panchayats, panchayat]);

  const villages = selectedPanchayat?.villages ?? [];

  useEffect(() => {
    if (!lgdCode) return;
    let active = true;
    setLoading(true);
    const params = new URLSearchParams({
      fy: "2025-2026",
      gpName: village || panchayat,
      mandal,
      district,
    });
    fetch(`/api/panchayat/${encodeURIComponent(lgdCode)}/finance?${params.toString()}`)
      .then((r) => r.json())
      .then((json: NormalizedFinanceResponse) => {
        if (active) {
          setFinance(json);
          setLoading(false);
        }
      })
      .catch(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [lgdCode, village, panchayat, mandal, district]);

  const quickMatches = useMemo(() => {
    const q = quickQuery.trim().toLowerCase();
    if (!apData || q.length < 3) return [];
    const results: {
      district: string;
      mandal: string;
      panchayat: string;
      lgdCode: string;
      village: string;
      villageTe: string;
    }[] = [];
    for (const d of apData.districts) {
      for (const m of d.mandals) {
        for (const p of m.panchayats) {
          for (let i = 0; i < p.villages.length; i++) {
            const v = p.villages[i];
            if (v.toLowerCase().includes(q) || p.name.toLowerCase().includes(q)) {
              results.push({
                district: d.name,
                mandal: m.name,
                panchayat: p.name,
                lgdCode: p.lgdCode || "200001",
                village: v,
                villageTe: p.villagesTe?.[i] || v,
              });
              if (results.length >= 10) return results;
            }
          }
        }
      }
    }
    return results;
  }, [apData, quickQuery]);

  // Village demographic profile derived deterministically for the selected village
  const demographics = useMemo(() => {
    const key = `${district}:${mandal}:${panchayat}:${village}`;
    const population = seededInt(`${key}:pop`, 850, 6800);
    const households = Math.round(population / 4.1);
    const literacy = seededInt(`${key}:lit`, 61, 84);
    return { population, households, literacy };
  }, [district, mandal, panchayat, village]);

  const displayVillage = useMemo(() => {
    if (lang !== "te" || !selectedPanchayat) return village;
    const idx = selectedPanchayat.villages.indexOf(village);
    return idx >= 0 ? selectedPanchayat.villagesTe?.[idx] || village : village;
  }, [lang, selectedPanchayat, village]);

  const formatINR = (n: number) =>
    new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(n);

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div className="rounded-3xl border border-emerald-200 bg-white p-6 sm:p-8 shadow-sm space-y-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-emerald-700 mb-1">
              <MapPin className="h-4 w-4" />
              <span>
                {lang === "te"
                  ? "మీ గ్రామాన్ని ఎంచుకోండి • AP LGD డేటా"
                  : "Explore Your Village • AP LGD Data"}
              </span>
            </div>
            <h2 className="text-2xl font-bold text-slate-900">
              {lang === "te"
                ? "గ్రామ జనాభా & అభివృద్ధి పనుల వివరాలు"
                : "Village Population & Developments Made"}
            </h2>
          </div>

          <div className="relative w-full md:w-80">
            <Search className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={quickQuery}
              onChange={(e) => setQuickQuery(e.target.value)}
              placeholder={
                lang === "te"
                  ? "గ్రామం పేరుతో వెతకండి (3+ అక్షరాలు)..."
                  : "Search any AP village (min 3 letters)..."
              }
              className="w-full rounded-xl border border-slate-200 bg-slate-50 pl-9 pr-3.5 py-2 text-sm focus:bg-white focus:border-emerald-500 focus:outline-none"
            />
            {quickMatches.length > 0 && (
              <div className="absolute z-20 mt-1 w-full max-h-56 overflow-y-auto rounded-xl border border-slate-200 bg-white shadow-lg divide-y divide-slate-100">
                {quickMatches.map((m, i) => (
                  <button
                    key={`${m.lgdCode}-${m.village}-${i}`}
                    type="button"
                    onClick={() => {
                      const dObj = apData?.districts.find((x) => x.name === m.district);
                      const mObj = dObj?.mandals.find((x) => x.name === m.mandal);
                      const pObj = mObj?.panchayats.find((x) => x.name === m.panchayat);
                      setSelectedGp({
                        district: m.district,
                        districtTe: dObj?.nameTe,
                        mandal: m.mandal,
                        mandalTe: mObj?.nameTe,
                        panchayat: m.panchayat,
                        panchayatTe: pObj?.nameTe,
                        lgdCode: m.lgdCode,
                        village: m.village,
                        villageTe: m.villageTe,
                      });
                      setQuickQuery("");
                    }}
                    className="w-full text-left px-3.5 py-2 text-xs hover:bg-emerald-50 cursor-pointer"
                  >
                    <strong className="text-slate-900">
                      {lang === "te" ? m.villageTe : m.village}
                    </strong>{" "}
                    <span className="text-slate-500">
                      — {m.panchayat} GP, {m.mandal} (M), {m.district}
                    </span>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* 4-Step Selector */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 rounded-2xl bg-emerald-50/50 border border-emerald-100 p-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              {lang === "te" ? "జిల్లా" : "District"}
            </label>
            <select
              value={district}
              onChange={(e) => {
                const nextD = e.target.value;
                const dObj = apData?.districts.find((d) => d.name === nextD);
                const firstM = dObj?.mandals[0];
                const firstP = firstM?.panchayats[0];
                if (firstM && firstP) {
                  setSelectedGp({
                    district: nextD,
                    districtTe: dObj?.nameTe,
                    mandal: firstM.name,
                    mandalTe: firstM.nameTe,
                    panchayat: firstP.name,
                    panchayatTe: firstP.nameTe,
                    lgdCode: firstP.lgdCode || "200001",
                    village: firstP.villages[0] || firstP.name,
                    villageTe: firstP.villagesTe?.[0] || firstP.villages[0] || firstP.name,
                  });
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
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              {lang === "te" ? "మండలం" : "Mandal"}
            </label>
            <select
              value={mandal}
              onChange={(e) => {
                const nextM = e.target.value;
                const mObj = mandals.find((m) => m.name === nextM);
                const firstP = mObj?.panchayats[0];
                if (firstP) {
                  setSelectedGp({
                    ...selectedGp,
                    mandal: nextM,
                    mandalTe: mObj?.nameTe,
                    panchayat: firstP.name,
                    panchayatTe: firstP.nameTe,
                    lgdCode: firstP.lgdCode || "200001",
                    village: firstP.villages[0] || firstP.name,
                    villageTe: firstP.villagesTe?.[0] || firstP.villages[0] || firstP.name,
                  });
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
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              {lang === "te" ? "గ్రామ పంచాయతీ" : "Gram Panchayat"}
            </label>
            <select
              value={panchayat}
              onChange={(e) => {
                const nextP = e.target.value;
                const pObj = panchayats.find((p) => p.name === nextP);
                if (pObj) {
                  setSelectedGp({
                    ...selectedGp,
                    panchayat: nextP,
                    panchayatTe: pObj.nameTe,
                    lgdCode: pObj.lgdCode || selectedGp.lgdCode,
                    village: pObj.villages[0] || pObj.name,
                    villageTe: pObj.villagesTe?.[0] || pObj.villages[0] || pObj.name,
                  });
                }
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
                <option value={panchayat}>{panchayat}</option>
              )}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              {lang === "te" ? "గ్రామం" : "Village"}
            </label>
            <select
              value={village}
              onChange={(e) => {
                const nextV = e.target.value;
                const idx = villages.indexOf(nextV);
                setSelectedGp({
                  ...selectedGp,
                  village: nextV,
                  villageTe: idx >= 0 ? selectedPanchayat?.villagesTe?.[idx] || nextV : nextV,
                });
              }}
              className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm focus:border-emerald-500 focus:outline-none"
            >
              {villages.length > 0 ? (
                villages.map((v, idx) => (
                  <option key={v} value={v}>
                    {lang === "te" ? selectedPanchayat?.villagesTe?.[idx] || v : v}
                  </option>
                ))
              ) : (
                <option value={village}>{village}</option>
              )}
            </select>
          </div>
        </div>

        {/* Village Population & Key Metrics */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4">
            <div className="flex items-center gap-2 text-xs font-medium text-slate-500 mb-1">
              <Users className="h-4 w-4 text-emerald-700" />
              <span>{lang === "te" ? `${displayVillage} జనాభా` : `${displayVillage} Population`}</span>
            </div>
            <div className="text-2xl font-bold text-slate-900">
              {demographics.population.toLocaleString("en-IN")}
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4">
            <div className="flex items-center gap-2 text-xs font-medium text-slate-500 mb-1">
              <Building2 className="h-4 w-4 text-emerald-700" />
              <span>{lang === "te" ? "కుటుంబాలు" : "Households"}</span>
            </div>
            <div className="text-2xl font-bold text-slate-900">
              {demographics.households.toLocaleString("en-IN")}
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4">
            <div className="flex items-center gap-2 text-xs font-medium text-slate-500 mb-1">
              <IndianRupee className="h-4 w-4 text-amber-600" />
              <span>{lang === "te" ? "మంజూరైన నిధులు" : "GP Funds Allocated"}</span>
            </div>
            <div className="text-2xl font-bold text-slate-900">
              {finance ? formatINR(finance.summary.totalAllocated) : "—"}
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4">
            <div className="flex items-center gap-2 text-xs font-medium text-slate-500 mb-1">
              <CheckCircle2 className="h-4 w-4 text-emerald-600" />
              <span>{lang === "te" ? "అభివృద్ధి పనులు" : "Developments"}</span>
            </div>
            <div className="text-2xl font-bold text-slate-900">
              {finance ? finance.works.length : "—"}
            </div>
          </div>
        </div>

        {/* Developments Made in Selected Village / GP */}
        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                <Hammer className="h-4 w-4 text-emerald-700" />
                <span>
                  {lang === "te"
                    ? `${displayVillage} లో జరిగిన అభివృద్ధి పనులు`
                    : `Developments Made in ${displayVillage}`}
                </span>
              </h3>
              {finance?.isVerifiedImport ? (
                <span className="rounded-full bg-emerald-100 border border-emerald-300 px-2.5 py-0.5 text-[11px] font-bold text-emerald-800">
                  {lang === "te" ? "అధికారిక GPDP దిగుమతి" : "Official GPDP Import"}
                </span>
              ) : (
                <span className="rounded-full bg-slate-100 border border-slate-200 px-2.5 py-0.5 text-[11px] font-semibold text-slate-600">
                  {lang === "te" ? "డెమో స్నాప్‌షాట్" : "Demo Snapshot"}
                </span>
              )}
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <a
                href="https://egramswaraj.gov.in/"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 rounded-lg border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-800 hover:bg-emerald-100"
              >
                <span>{lang === "te" ? "e-GramSwaraj లో చూడండి" : "Verify on e-GramSwaraj"}</span>
                <ExternalLink className="h-3 w-3" />
              </a>
              <a
                href="https://nrega.nic.in/"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-50"
              >
                <span>{lang === "te" ? "MGNREGS నివేదికలు" : "MGNREGS Reports"}</span>
                <ExternalLink className="h-3 w-3" />
              </a>
              <Link
                href="/works"
                className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 hover:text-emerald-900"
              >
                <span>
                  {lang === "te" ? "పూర్తి నివేదిక చూడండి" : "View Full GPDP & PFMS Report"}
                </span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>

          {loading ? (
            <div className="text-sm text-slate-500 py-4">
              {lang === "te" ? "అభివృద్ధి పనులు లోడ్ అవుతున్నాయి..." : "Loading village developments..."}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {finance?.works.slice(0, 4).map((w) => (
                <div
                  key={w.workCode}
                  className="rounded-xl border border-slate-200 bg-slate-50/50 p-4 flex flex-col justify-between gap-2"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="font-semibold text-sm text-slate-900">{w.title[lang]}</div>
                    <span
                      className={`shrink-0 rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                        w.status === "Completed"
                          ? "bg-emerald-100 text-emerald-800"
                          : w.status === "Ongoing"
                          ? "bg-amber-100 text-amber-800"
                          : "bg-blue-100 text-blue-800"
                      }`}
                    >
                      {lang === "te"
                        ? w.status === "Completed"
                          ? "పూర్తయింది"
                          : w.status === "Ongoing"
                          ? "కొనసాగుతోంది"
                          : "ఆమోదించబడింది"
                        : w.status}
                    </span>
                  </div>
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
                    <span>{w.scheme[lang]}</span>
                    <div className="flex items-center gap-2">
                      {w.geoTagged && (
                        <span className="inline-flex items-center gap-1 text-emerald-700 font-medium">
                          <Camera className="h-3 w-3" />
                          {lang === "te" ? "GPS ఫోటో" : "GPS Photo"}
                        </span>
                      )}
                      <span className="font-semibold text-slate-800">
                        {formatINR(w.amountSpent > 0 ? w.amountSpent : w.estimatedCost)}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
