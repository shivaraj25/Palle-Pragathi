"use client";

import { useState } from "react";
import { Building2, Clock, MapPin, Phone, Search, Users } from "lucide-react";
import { usePanchayat } from "@/context/PanchayatContext";
import { SACHIVALAYAM_STAFF, VILLAGE_FACILITIES } from "@/data/panchayatData";

export default function DirectoryPage() {
  const { lang } = usePanchayat();
  const [query, setQuery] = useState("");

  const q = query.trim().toLowerCase();
  const filteredStaff = SACHIVALAYAM_STAFF.filter(
    (s) =>
      !q ||
      s.role.en.toLowerCase().includes(q) ||
      s.role.te.toLowerCase().includes(q) ||
      s.name.en.toLowerCase().includes(q) ||
      s.name.te.toLowerCase().includes(q) ||
      s.dept.en.toLowerCase().includes(q)
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">
            {lang === "te"
              ? "గ్రామ సచివాలయ సిబ్బంది & సౌకర్యాలు"
              : "Grama Sachivalayam & Village Directory"}
          </h1>
          <p className="text-slate-600 mt-1">
            {lang === "te"
              ? "గ్రామ సచివాలయ అధికారులు, అత్యవసర నంబర్లు మరియు ప్రజా సౌకర్యాల వివరాలు."
              : "Contact details for Grama Sachivalayam officials, field staff, and public village facilities."}
          </p>
        </div>
        <div className="relative w-full md:w-72">
          <Search className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={lang === "te" ? "సిబ్బందిని వెతకండి..." : "Search staff or role..."}
            className="w-full rounded-xl border border-slate-200 bg-white pl-10 pr-4 py-2.5 text-sm focus:border-emerald-500 focus:outline-none"
          />
        </div>
      </div>

      {/* Staff Grid */}
      <section className="space-y-4">
        <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
          <Users className="h-5 w-5 text-emerald-700" />
          {lang === "te" ? "సచివాలయ అధికారులు & సిబ్బంది" : "Grama Sachivalayam Functionaries"}
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredStaff.map((person, idx) => (
            <div
              key={idx}
              className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs flex flex-col justify-between gap-4"
            >
              <div>
                <span className="inline-block rounded-md bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-800">
                  {person.role[lang]}
                </span>
                <h3 className="font-bold text-slate-900 text-lg mt-2">{person.name[lang]}</h3>
                <p className="text-xs text-slate-500 mt-0.5">{person.dept[lang]}</p>
              </div>
              <a
                href={`tel:${person.phone}`}
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50/60 hover:bg-emerald-100 text-emerald-800 font-semibold py-2 text-xs transition-colors"
              >
                <Phone className="h-3.5 w-3.5" />
                <span>{person.phone}</span>
              </a>
            </div>
          ))}
        </div>
      </section>

      {/* Public Facilities */}
      <section className="space-y-4">
        <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
          <Building2 className="h-5 w-5 text-emerald-700" />
          {lang === "te" ? "గ్రామ ప్రజా సౌకర్యాలు" : "Public Facilities & Service Centers"}
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {VILLAGE_FACILITIES.map((fac, idx) => (
            <div
              key={idx}
              className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-2"
            >
              <span className="text-xs font-semibold uppercase tracking-wide text-amber-700">
                {fac.type[lang]}
              </span>
              <h3 className="font-bold text-slate-900">{fac.name[lang]}</h3>
              <div className="flex flex-wrap gap-4 text-xs text-slate-600 pt-1">
                <span className="inline-flex items-center gap-1">
                  <Clock className="h-3.5 w-3.5 text-emerald-700" />
                  {fac.hours[lang]}
                </span>
                <span className="inline-flex items-center gap-1">
                  <MapPin className="h-3.5 w-3.5 text-emerald-700" />
                  {fac.location[lang]}
                </span>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
