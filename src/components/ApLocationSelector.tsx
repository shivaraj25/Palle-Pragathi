"use client";

import { useEffect, useMemo, useState } from "react";
import { Info, MapPin, Search } from "lucide-react";
import { usePanchayat } from "@/context/PanchayatContext";

interface PanchayatNode {
  name: string;
  nameTe?: string;
  wards: string[];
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

interface ApLocationsData {
  meta: {
    districtsCount: number;
    mandalsCount: number;
    panchayatsCount: number;
    wardsCount?: number;
    villagesCount: number;
  };
  districts: DistrictNode[];
}

export interface ApLocationValue {
  district: string;
  mandal: string;
  panchayat: string;
  ward: string;
  village: string;
}

let cachedApData: ApLocationsData | null = null;

export function ApLocationSelector({
  value,
  onChange,
  required = true,
}: {
  value: ApLocationValue;
  onChange: (next: ApLocationValue) => void;
  required?: boolean;
}) {
  const { lang, t } = usePanchayat();
  const [data, setData] = useState<ApLocationsData | null>(cachedApData);
  const [loading, setLoading] = useState(!cachedApData);
  const [quickQuery, setQuickQuery] = useState("");
  const [customVillageMode, setCustomVillageMode] = useState(false);

  useEffect(() => {
    if (cachedApData) return;
    let active = true;
    fetch("/data/ap-panchayats.json")
      .then((res) => res.json())
      .then((json: ApLocationsData) => {
        cachedApData = json;
        if (active) {
          setData(json);
          setLoading(false);
        }
      })
      .catch(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const mandals = useMemo(() => {
    if (!data || !value.district) return [];
    return data.districts.find((d) => d.name === value.district)?.mandals ?? [];
  }, [data, value.district]);

  const panchayats = useMemo(() => {
    if (!value.mandal) return [];
    return mandals.find((m) => m.name === value.mandal)?.panchayats ?? [];
  }, [mandals, value.mandal]);

  const selectedPanchayat = useMemo(() => {
    if (!value.panchayat) return null;
    return panchayats.find((p) => p.name === value.panchayat) ?? null;
  }, [panchayats, value.panchayat]);

  const wards = useMemo(() => selectedPanchayat?.wards ?? [], [selectedPanchayat]);
  const villages = useMemo(() => selectedPanchayat?.villages ?? [], [selectedPanchayat]);

  const quickMatches = useMemo(() => {
    const q = quickQuery.trim().toLowerCase();
    if (!data || q.length < 3) return [];
    const results: ApLocationValue[] = [];
    for (const d of data.districts) {
      for (const m of d.mandals) {
        for (const p of m.panchayats) {
          if (p.name.toLowerCase().includes(q)) {
            results.push({
              district: d.name,
              mandal: m.name,
              panchayat: p.name,
              ward: p.wards[0] ?? "Ward 1",
              village: p.villages[0] ?? p.name,
            });
            if (results.length >= 12) return results;
          }
          for (const v of p.villages) {
            if (v.toLowerCase().includes(q)) {
              results.push({
                district: d.name,
                mandal: m.name,
                panchayat: p.name,
                ward: p.wards[0] ?? "Ward 1",
                village: v,
              });
              if (results.length >= 12) return results;
            }
          }
        }
      }
    }
    return results;
  }, [data, quickQuery]);

  if (loading) {
    return (
      <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm text-slate-500">
        {t.grievancePage.loadingLocations}
      </div>
    );
  }

  return (
    <div className="rounded-xl border border-emerald-200/80 bg-emerald-50/40 p-4 space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-xs font-semibold text-emerald-900 uppercase tracking-wide">
          <MapPin className="h-4 w-4 text-emerald-700" />
          <span>{t.grievancePage.apBadge}</span>
        </div>
      </div>

      {/* Quick Village/Panchayat Search */}
      <div className="relative">
        <Search className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
        <input
          type="text"
          value={quickQuery}
          onChange={(e) => setQuickQuery(e.target.value)}
          placeholder={t.grievancePage.quickSearchPlaceholder}
          className="w-full rounded-xl border border-slate-200 bg-white pl-9 pr-3.5 py-2 text-sm focus:border-emerald-500 focus:outline-none"
        />
        {quickMatches.length > 0 && (
          <div className="absolute z-20 mt-1 w-full max-h-56 overflow-y-auto rounded-xl border border-slate-200 bg-white shadow-lg divide-y divide-slate-100">
            {quickMatches.map((match, idx) => (
              <button
                key={`${match.district}-${match.mandal}-${match.panchayat}-${match.village}-${idx}`}
                type="button"
                onClick={() => {
                  onChange(match);
                  setQuickQuery("");
                }}
                className="w-full text-left px-3.5 py-2 text-xs hover:bg-emerald-50 transition-colors cursor-pointer"
              >
                <span className="font-semibold text-slate-900">{match.village}</span>
                <span className="text-slate-500">
                  {" "}
                  — GP: {match.panchayat}, {match.mandal} (M), {match.district} (Dist)
                </span>
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Cascading Dropdowns: District -> Mandal -> Gram Panchayat -> Village & Ward */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">
            {t.grievancePage.district}
          </label>
          <select
            required={required}
            value={value.district}
            onChange={(e) =>
              onChange({
                district: e.target.value,
                mandal: "",
                panchayat: "",
                ward: "",
                village: "",
              })
            }
            className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm focus:border-emerald-500 focus:outline-none"
          >
            <option value="">{t.grievancePage.selectDistrict}</option>
            {data?.districts.map((d) => (
              <option key={d.name} value={d.name}>
                {lang === "te" ? d.nameTe || d.name : d.name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">
            {t.grievancePage.mandal}
          </label>
          <select
            required={required}
            disabled={!value.district}
            value={value.mandal}
            onChange={(e) =>
              onChange({
                ...value,
                mandal: e.target.value,
                panchayat: "",
                ward: "",
                village: "",
              })
            }
            className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm disabled:bg-slate-100 disabled:text-slate-400 focus:border-emerald-500 focus:outline-none"
          >
            <option value="">{t.grievancePage.selectMandal}</option>
            {mandals.map((m) => (
              <option key={m.name} value={m.name}>
                {lang === "te" ? m.nameTe || m.name : m.name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">
            {t.grievancePage.panchayat}
          </label>
          <select
            required={required}
            disabled={!value.mandal}
            value={value.panchayat}
            onChange={(e) => {
              const pName = e.target.value;
              const pObj = panchayats.find((p) => p.name === pName);
              onChange({
                ...value,
                panchayat: pName,
                ward: pObj?.wards[0] ?? "",
                village: pObj && pObj.villages.length === 1 ? pObj.villages[0] : "",
              });
            }}
            className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm disabled:bg-slate-100 disabled:text-slate-400 focus:border-emerald-500 focus:outline-none"
          >
            <option value="">{t.grievancePage.selectPanchayat}</option>
            {panchayats.map((p) => (
              <option key={p.name} value={p.name}>
                {lang === "te" ? p.nameTe || p.name : p.name}
              </option>
            ))}
          </select>
        </div>

        <div className="sm:col-span-2 lg:col-span-2">
          <div className="flex items-center justify-between mb-1">
            <label className="block text-xs font-semibold text-slate-700">
              {t.grievancePage.village}
              {selectedPanchayat && (
                <span className="ml-1.5 text-emerald-700 font-semibold">
                  ({selectedPanchayat.villages.length}{" "}
                  {lang === "te"
                    ? "గ్రామాలు"
                    : selectedPanchayat.villages.length === 1
                    ? "LGD Village"
                    : "LGD Villages"}
                  )
                </span>
              )}
            </label>
            {value.panchayat && (
              <button
                type="button"
                onClick={() => {
                  setCustomVillageMode((m) => !m);
                  onChange({ ...value, village: "" });
                }}
                className="text-xs font-semibold text-emerald-700 hover:text-emerald-900 underline cursor-pointer"
              >
                {customVillageMode ? t.grievancePage.chooseFromList : t.grievancePage.villageNotListed}
              </button>
            )}
          </div>

          {customVillageMode ? (
            <input
              required={required}
              type="text"
              value={value.village}
              onChange={(e) => onChange({ ...value, village: e.target.value })}
              placeholder={t.grievancePage.customVillagePlaceholder}
              className="w-full rounded-xl border border-emerald-400 bg-white px-3 py-2 text-sm focus:border-emerald-600 focus:outline-none"
            />
          ) : (
            <select
              required={required}
              disabled={!value.panchayat}
              value={villages.includes(value.village) ? value.village : ""}
              onChange={(e) => {
                if (e.target.value === "__OTHER__") {
                  setCustomVillageMode(true);
                  onChange({ ...value, village: "" });
                } else {
                  onChange({ ...value, village: e.target.value });
                }
              }}
              className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm disabled:bg-slate-100 disabled:text-slate-400 focus:border-emerald-500 focus:outline-none"
            >
              <option value="">{t.grievancePage.selectVillage}</option>
              {villages.map((v, idx) => (
                <option key={v} value={v}>
                  {lang === "te" ? selectedPanchayat?.villagesTe?.[idx] || v : v}
                </option>
              ))}
              {value.panchayat && (
                <option value="__OTHER__">{t.grievancePage.otherHabitationOption}</option>
              )}
            </select>
          )}
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">
            {t.grievancePage.ward}
            {selectedPanchayat && (
              <span className="ml-1.5 text-emerald-700 font-semibold">
                ({selectedPanchayat.wards.length})
              </span>
            )}
          </label>
          <select
            required={required}
            disabled={!value.panchayat}
            value={value.ward}
            onChange={(e) => onChange({ ...value, ward: e.target.value })}
            className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm disabled:bg-slate-100 disabled:text-slate-400 focus:border-emerald-500 focus:outline-none"
          >
            <option value="">{t.grievancePage.selectWard}</option>
            {wards.map((w) => (
              <option key={w} value={w}>
                {lang === "te" ? w.replace(/^Ward\s+/i, "వార్డు ") : w}
              </option>
            ))}
          </select>
        </div>
      </div>

      {selectedPanchayat && (
        <div className="rounded-xl bg-white/80 px-3.5 py-2.5 border border-emerald-100 space-y-2">
          <div className="flex items-center gap-2 text-xs text-emerald-900">
            <Info className="h-3.5 w-3.5 text-emerald-700 shrink-0" />
            <span>
              <strong>
                {lang === "te"
                  ? selectedPanchayat.nameTe || selectedPanchayat.name
                  : selectedPanchayat.name}
              </strong>{" "}
              {lang === "te" ? (
                <>
                  గ్రామ పంచాయతీలో <strong>{selectedPanchayat.villages.length}</strong> LGD రెవెన్యూ
                  గ్రామాలు మరియు <strong>{selectedPanchayat.wards.length}</strong> వార్డులు ఉన్నాయి:
                </>
              ) : (
                <>
                  Gram Panchayat has <strong>{selectedPanchayat.villages.length}</strong> LGD
                  revenue{" "}
                  {selectedPanchayat.villages.length === 1 ? "village" : "villages"} and{" "}
                  <strong>{selectedPanchayat.wards.length}</strong> wards (if your habitation is
                  not listed, choose <em>&ldquo;Other / Habitation not listed&rdquo;</em> to type
                  it):
                </>
              )}
            </span>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {selectedPanchayat.villages.map((v, idx) => {
              const selected = value.village === v;
              const label = lang === "te" ? selectedPanchayat.villagesTe?.[idx] || v : v;
              return (
                <button
                  key={v}
                  type="button"
                  onClick={() => {
                    setCustomVillageMode(false);
                    onChange({ ...value, village: v });
                  }}
                  className={`px-2.5 py-1 rounded-full text-xs font-medium border transition-colors cursor-pointer ${
                    selected
                      ? "bg-emerald-700 text-white border-emerald-700"
                      : "bg-emerald-50 text-emerald-900 border-emerald-200 hover:bg-emerald-100"
                  }`}
                >
                  {label}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
