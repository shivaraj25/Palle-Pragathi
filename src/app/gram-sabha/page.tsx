"use client";

import { CalendarDays, CheckCircle2, Clock, MapPin, Users } from "lucide-react";
import { usePanchayat } from "@/context/PanchayatContext";

export default function GramSabhaPage() {
  const { lang, meetings } = usePanchayat();

  const upcoming = meetings.filter((m) => m.status === "Upcoming");
  const past = meetings.filter((m) => m.status === "Completed");

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10">
      <div>
        <h1 className="text-3xl font-bold text-slate-900">
          {lang === "te" ? "గ్రామ సభ క్యాలెండర్ & తీర్మానాలు" : "Gram Sabha Calendar & Minutes"}
        </h1>
        <p className="text-slate-600 mt-1">
          {lang === "te"
            ? "రాబోయే గ్రామ సభ సమావేశాల షెడ్యూల్, ఎజెండా మరియు గత సమావేశాల తీర్మానాలు."
            : "Upcoming Gram Sabha schedules, public agendas, attendance records, and approved resolutions."}
        </p>
      </div>

      {/* Upcoming Meetings */}
      <section className="space-y-4">
        <h2 className="text-lg font-bold text-emerald-900 flex items-center gap-2">
          <CalendarDays className="h-5 w-5 text-emerald-700" />
          {lang === "te" ? "రాబోయే సమావేశాలు" : "Upcoming Gram Sabha"}
        </h2>
        <div className="space-y-4">
          {upcoming.map((m) => (
            <div
              key={m.id}
              className="rounded-2xl border-2 border-emerald-200 bg-emerald-50/40 p-6 shadow-xs space-y-3"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-mono text-xs font-bold text-emerald-800 bg-emerald-100 px-2.5 py-1 rounded-md">
                  {m.id}
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold text-amber-900">
                  <Clock className="h-3.5 w-3.5" />
                  {m.date} • {m.time}
                </span>
              </div>
              <h3 className="text-xl font-bold text-slate-900">{m.title[lang]}</h3>
              <p className="text-sm text-slate-700 leading-relaxed">{m.agenda[lang]}</p>
              <div className="flex items-center gap-2 text-xs font-medium text-emerald-800">
                <MapPin className="h-4 w-4" />
                <span>{m.venue[lang]}</span>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Past Meetings & Resolutions */}
      <section className="space-y-4">
        <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
          <CheckCircle2 className="h-5 w-5 text-emerald-700" />
          {lang === "te" ? "గత సమావేశాలు & తీర్మానాలు" : "Past Meetings & Approved Resolutions"}
        </h2>
        <div className="space-y-4">
          {past.map((m) => (
            <div
              key={m.id}
              className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs space-y-3"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="font-mono text-xs font-bold text-slate-500">{m.id}</span>
                  <span className="text-xs text-slate-500">
                    {m.date} • {m.venue[lang]}
                  </span>
                </div>
                {m.attendance && (
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-700">
                    <Users className="h-3.5 w-3.5" />
                    {m.attendance} {lang === "te" ? "హాజరు" : "Citizens Attended"}
                  </span>
                )}
              </div>
              <h3 className="text-lg font-bold text-slate-900">{m.title[lang]}</h3>
              <p className="text-sm text-slate-600">{m.agenda[lang]}</p>
              {m.resolutions && (
                <div className="rounded-xl bg-emerald-50/70 border border-emerald-100 p-3.5 text-sm text-emerald-900">
                  <strong className="block text-xs uppercase tracking-wide text-emerald-700 mb-1">
                    {lang === "te" ? "ఆమోదించిన తీర్మానాలు" : "Approved Resolutions"}
                  </strong>
                  {m.resolutions[lang]}
                </div>
              )}
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
