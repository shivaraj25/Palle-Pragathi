"use client";

import Link from "next/link";
import {
  AlertCircle,
  ArrowRight,
  Bell,
  Building2,
  CheckCircle2,
  FileText,
  Hammer,
  HeartHandshake,
  IndianRupee,
  MessageSquareWarning,
  Phone,
  Users,
} from "lucide-react";
import { usePanchayat } from "@/context/PanchayatContext";
import { VillageSnapshotSection } from "@/components/VillageSnapshotSection";

export default function HomePage() {
  const { lang, t, notices, works, grievances, selectedGp, gpOfficers } = usePanchayat();

  const totalSpent = works.reduce((sum, w) => sum + w.spentAmount, 0);
  const resolvedCount = grievances.filter((g) => g.status === "Resolved").length;
  const urgentNotice = notices.find((n) => n.urgent);

  const formatCroresOrLakhs = (amt: number) => {
    return `₹${(amt / 100000).toFixed(1)}L`;
  };

  return (
    <div className="space-y-12 pb-16">
      {/* Urgent Notice Bar */}
      {urgentNotice && (
        <div className="bg-amber-50 border-b border-amber-200">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2.5 flex items-center gap-3 text-sm text-amber-950">
            <span className="inline-flex items-center gap-1 rounded-full bg-amber-600 px-2.5 py-0.5 text-xs font-semibold text-white shrink-0">
              <AlertCircle className="h-3.5 w-3.5" />
              {lang === "te" ? "అత్యవసరం" : "URGENT"}
            </span>
            <p className="font-medium truncate">{urgentNotice.title[lang]}</p>
            <span className="text-xs text-amber-700 ml-auto shrink-0 hidden sm:inline">
              {urgentNotice.date}
            </span>
          </div>
        </div>
      )}

      {/* Hero Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6">
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-emerald-900 via-emerald-800 to-teal-900 text-white p-8 sm:p-12 shadow-xl">
          <div className="relative z-10 max-w-3xl">
            <div className="inline-flex items-center gap-2 rounded-full bg-emerald-700/60 border border-emerald-500/40 px-3.5 py-1 text-xs font-semibold tracking-wide text-emerald-100 mb-5">
              <span>{t.hero.badge}</span>
            </div>
            <h1 className="text-3xl sm:text-5xl font-bold tracking-tight leading-tight mb-4">
              {t.hero.title}
            </h1>
            <p className="text-base sm:text-lg text-emerald-100/90 leading-relaxed mb-8">
              {t.hero.subtitle}
            </p>
            <div className="flex flex-wrap gap-3">
              <Link
                href="/grievances"
                className="inline-flex items-center gap-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-semibold px-5 py-3 text-sm transition-colors shadow-sm"
              >
                <MessageSquareWarning className="h-4 w-4" />
                {t.hero.ctaGrievance}
              </Link>
              <Link
                href="/works"
                className="inline-flex items-center gap-2 rounded-xl bg-white/15 hover:bg-white/25 text-white border border-white/20 font-semibold px-5 py-3 text-sm transition-colors"
              >
                <IndianRupee className="h-4 w-4" />
                {t.hero.ctaWorks}
              </Link>
              <Link
                href="/schemes"
                className="inline-flex items-center gap-2 rounded-xl bg-emerald-700/70 hover:bg-emerald-700 text-emerald-50 font-semibold px-5 py-3 text-sm transition-colors"
              >
                {t.hero.ctaSchemes}
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
          {/* Subtle decorative circle */}
          <div className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full bg-emerald-500/20 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-24 right-20 h-64 w-64 rounded-full bg-amber-400/10 blur-3xl" />
        </div>
      </section>

      {/* Key Village Stats */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
          <StatCard
            icon={<Users className="h-5 w-5 text-emerald-700" />}
            label={t.stats.population}
            value="4,820"
          />
          <StatCard
            icon={<Building2 className="h-5 w-5 text-emerald-700" />}
            label={t.stats.households}
            value="1,145"
          />
          <StatCard
            icon={<IndianRupee className="h-5 w-5 text-amber-600" />}
            label={t.stats.budgetUtilized}
            value={formatCroresOrLakhs(totalSpent)}
          />
          <StatCard
            icon={<Hammer className="h-5 w-5 text-blue-700" />}
            label={t.stats.worksActive}
            value={`${works.length}`}
          />
          <StatCard
            icon={<CheckCircle2 className="h-5 w-5 text-emerald-700" />}
            label={t.stats.grievancesResolved}
            value={`${resolvedCount}/${grievances.length}`}
          />
        </div>
      </section>

      {/* Interactive Village Selection: Population & Developments */}
      <VillageSnapshotSection />

      {/* Citizen Quick Services */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <h2 className="text-2xl font-bold text-slate-900 mb-6">{t.sections.quickServices}</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          <ServiceCard
            href="/grievances"
            icon={<MessageSquareWarning className="h-6 w-6 text-amber-600" />}
            bg="bg-amber-50"
            title={t.services.grievanceTitle}
            desc={t.services.grievanceDesc}
          />
          <ServiceCard
            href="/grievances?tab=cert"
            icon={<FileText className="h-6 w-6 text-blue-600" />}
            bg="bg-blue-50"
            title={t.services.certTitle}
            desc={t.services.certDesc}
          />
          <ServiceCard
            href="/schemes"
            icon={<HeartHandshake className="h-6 w-6 text-emerald-700" />}
            bg="bg-emerald-50"
            title={t.services.schemesTitle}
            desc={t.services.schemesDesc}
          />
          <ServiceCard
            href="/works"
            icon={<Hammer className="h-6 w-6 text-purple-700" />}
            bg="bg-purple-50"
            title={t.services.worksTitle}
            desc={t.services.worksDesc}
          />
        </div>
      </section>

      {/* Public Notices & Leadership Grid */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Notices */}
        <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
          <div className="flex items-center justify-between mb-5">
            <div className="flex items-center gap-2.5">
              <Bell className="h-5 w-5 text-emerald-700" />
              <h2 className="text-xl font-bold text-slate-900">{t.sections.latestNotices}</h2>
            </div>
            <span className="text-xs font-medium text-slate-500">
              {notices.length} {lang === "te" ? "ప్రకటనలు" : "active"}
            </span>
          </div>
          <div className="divide-y divide-slate-100">
            {notices.map((notice) => (
              <div key={notice.id} className="py-4 first:pt-0 last:pb-0">
                <div className="flex flex-wrap items-center gap-2 mb-1.5">
                  <span className="inline-flex items-center rounded-md bg-emerald-50 px-2 py-0.5 text-xs font-medium text-emerald-800">
                    {lang === "te"
                      ? {
                          "Gram Sabha": "గ్రామ సభ",
                          "Water Supply": "నీటి సరఫరా",
                          Tax: "పన్ను",
                          Health: "ఆరోగ్యం",
                          General: "సాధారణం",
                        }[notice.category] ?? notice.category
                      : notice.category}
                  </span>
                  {notice.urgent && (
                    <span className="inline-flex items-center rounded-md bg-red-50 px-2 py-0.5 text-xs font-semibold text-red-700">
                      {lang === "te" ? "అత్యవసరం" : "Urgent"}
                    </span>
                  )}
                  <span className="text-xs text-slate-400 ml-auto">{notice.date}</span>
                </div>
                <h3 className="font-semibold text-slate-900 mb-1">{notice.title[lang]}</h3>
                <p className="text-sm text-slate-600 leading-relaxed">{notice.body[lang]}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Leadership for Selected Gram Panchayat ONLY */}
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
          <div className="mb-5">
            <h2 className="text-xl font-bold text-slate-900">{t.sections.leadership}</h2>
            <span className="inline-block mt-1.5 rounded-full bg-emerald-50 border border-emerald-200 px-3 py-0.5 text-xs font-semibold text-emerald-800">
              {lang === "te"
                ? `${selectedGp.panchayatTe || selectedGp.panchayat} గ్రామ పంచాయతీ (LGD: ${selectedGp.lgdCode})`
                : `${selectedGp.panchayat} Gram Panchayat (LGD: ${selectedGp.lgdCode})`}
            </span>
          </div>
          <div className="space-y-4">
            {gpOfficers.map((person, idx) => (
              <div
                key={idx}
                className="flex items-start justify-between gap-3 rounded-xl border border-slate-100 bg-slate-50/70 p-3.5"
              >
                <div>
                  <span className="inline-block text-xs font-semibold uppercase tracking-wide text-emerald-700">
                    {person.role[lang]}
                  </span>
                  <div className="font-semibold text-slate-900 mt-0.5">{person.name[lang]}</div>
                  <div className="text-xs text-slate-500">{person.ward[lang]}</div>
                </div>
                <a
                  href={`tel:${person.phone}`}
                  className="inline-flex items-center gap-1 rounded-lg bg-white border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-emerald-50 hover:text-emerald-800 transition-colors shrink-0"
                >
                  <Phone className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">{lang === "te" ? "కాల్" : "Call"}</span>
                </a>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}

function StatCard({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
}) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
      <div className="flex items-center gap-2 text-slate-500 text-xs font-medium mb-2">
        {icon}
        <span className="truncate">{label}</span>
      </div>
      <div className="text-2xl font-bold text-slate-900">{value}</div>
    </div>
  );
}

function ServiceCard({
  href,
  icon,
  bg,
  title,
  desc,
}: {
  href: string;
  icon: React.ReactNode;
  bg: string;
  title: string;
  desc: string;
}) {
  return (
    <Link
      href={href}
      className="group rounded-2xl border border-slate-200 bg-white p-5 shadow-sm hover:border-emerald-300 hover:shadow-md transition-all flex flex-col"
    >
      <div className={`h-11 w-11 rounded-xl ${bg} flex items-center justify-center mb-4`}>
        {icon}
      </div>
      <h3 className="font-bold text-slate-900 mb-1.5 group-hover:text-emerald-800 transition-colors">
        {title}
      </h3>
      <p className="text-sm text-slate-600 leading-relaxed flex-1">{desc}</p>
      <div className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-emerald-700">
        <span>{usePanchayat().lang === "te" ? "తెరవండి" : "Open"}</span>
        <ArrowRight className="h-3.5 w-3.5 group-hover:translate-x-0.5 transition-transform" />
      </div>
    </Link>
  );
}
