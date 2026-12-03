"use client";

import { useState } from "react";
import { CheckCircle2, HeartHandshake, Info, Search, X } from "lucide-react";
import { usePanchayat } from "@/context/PanchayatContext";
import { SchemeItem } from "@/data/panchayatData";

const CATEGORIES = [
  { id: "All", en: "All Categories", te: "అన్ని వర్గాలు" },
  { id: "Agriculture", en: "Agriculture", te: "వ్యవసాయం" },
  { id: "Housing", en: "Housing", te: "గృహ నిర్మాణం" },
  { id: "Employment", en: "Employment", te: "ఉపాధి" },
  { id: "Pension", en: "Pension", te: "పెన్షన్" },
  { id: "Sanitation", en: "Sanitation", te: "పారిశుధ్యం" },
  { id: "Women & Child", en: "Women & Child", te: "మహిళా & శిశు సంక్షేమం" },
] as const;

const CAT_MAP: Record<string, { en: string; te: string }> = Object.fromEntries(
  CATEGORIES.map((c) => [c.id, { en: c.en, te: c.te }])
);

export default function SchemesPage() {
  const { lang, t, schemes } = usePanchayat();
  const [selectedCat, setSelectedCat] = useState<string>("All");
  const [search, setSearch] = useState("");
  const [activeScheme, setActiveScheme] = useState<SchemeItem | null>(null);

  const filtered = schemes.filter((s) => {
    const matchCat = selectedCat === "All" || s.category === selectedCat;
    const q = search.trim().toLowerCase();
    const matchSearch =
      !q ||
      s.name.en.toLowerCase().includes(q) ||
      s.name.te.toLowerCase().includes(q) ||
      s.summary.en.toLowerCase().includes(q) ||
      s.summary.te.toLowerCase().includes(q);
    return matchCat && matchSearch;
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">{t.schemesPage.title}</h1>
          <p className="text-slate-600 mt-1">{t.schemesPage.subtitle}</p>
        </div>
        <div className="relative w-full md:w-72">
          <Search className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={lang === "te" ? "పథకాలను వెతకండి..." : "Search schemes..."}
            className="w-full rounded-xl border border-slate-200 bg-white pl-10 pr-4 py-2.5 text-sm focus:border-emerald-500 focus:outline-none"
          />
        </div>
      </div>

      {/* Category Pills */}
      <div className="flex flex-wrap gap-2">
        {CATEGORIES.map((cat) => (
          <button
            key={cat.id}
            onClick={() => setSelectedCat(cat.id)}
            className={`px-4 py-2 rounded-full text-sm font-medium transition-colors cursor-pointer ${
              selectedCat === cat.id
                ? "bg-emerald-700 text-white shadow-sm"
                : "bg-white border border-slate-200 text-slate-700 hover:bg-slate-50"
            }`}
          >
            {cat[lang]}
          </button>
        ))}
      </div>

      {/* Schemes Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filtered.map((scheme) => (
          <div
            key={scheme.id}
            className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm flex flex-col justify-between hover:border-emerald-300 transition-colors"
          >
            <div>
              <div className="flex items-center justify-between gap-2 mb-3">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-800">
                  <HeartHandshake className="h-3.5 w-3.5" />
                  {CAT_MAP[scheme.category]?.[lang] ?? scheme.category}
                </span>
                <span className="text-xs font-mono text-slate-400">{scheme.id}</span>
              </div>
              <h2 className="text-lg font-bold text-slate-900 mb-2">{scheme.name[lang]}</h2>
              <p className="text-sm text-slate-600 leading-relaxed mb-4">{scheme.summary[lang]}</p>
              <div className="rounded-xl bg-slate-50 p-3 text-xs text-slate-700 space-y-1">
                <div className="font-semibold text-emerald-800">{t.schemesPage.benefits}:</div>
                <div>{scheme.benefits[lang]}</div>
              </div>
            </div>

            <button
              onClick={() => setActiveScheme(scheme)}
              className="mt-5 w-full inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-800 font-semibold py-2.5 text-sm transition-colors cursor-pointer"
            >
              <Info className="h-4 w-4" />
              {t.schemesPage.viewDetails}
            </button>
          </div>
        ))}
      </div>

      {/* Modal */}
      {activeScheme && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs">
          <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-xl space-y-5">
            <div className="flex items-start justify-between gap-4">
              <div>
                <span className="inline-block rounded-full bg-emerald-100 px-3 py-0.5 text-xs font-semibold text-emerald-800 mb-2">
                  {CAT_MAP[activeScheme.category]?.[lang] ?? activeScheme.category}
                </span>
                <h3 className="text-xl font-bold text-slate-900">{activeScheme.name[lang]}</h3>
              </div>
              <button
                onClick={() => setActiveScheme(null)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600 cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <p className="text-sm text-slate-600">{activeScheme.summary[lang]}</p>

            <div className="space-y-3 text-sm">
              <div className="rounded-xl bg-slate-50 p-3.5">
                <div className="font-semibold text-slate-900 mb-1 flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                  {t.schemesPage.eligibility}
                </div>
                <p className="text-slate-600">{activeScheme.eligibility[lang]}</p>
              </div>

              <div className="rounded-xl bg-emerald-50/70 p-3.5">
                <div className="font-semibold text-emerald-900 mb-1">{t.schemesPage.benefits}</div>
                <p className="text-emerald-800">{activeScheme.benefits[lang]}</p>
              </div>

              <div className="rounded-xl bg-amber-50/70 p-3.5">
                <div className="font-semibold text-amber-900 mb-1">{t.schemesPage.howToApply}</div>
                <p className="text-amber-800">{activeScheme.howToApply[lang]}</p>
              </div>
            </div>

            <button
              onClick={() => setActiveScheme(null)}
              className="w-full rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-semibold py-2.5 text-sm transition-colors cursor-pointer"
            >
              {t.schemesPage.close}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
