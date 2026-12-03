"use client";

import { Landmark, Printer, QrCode, X } from "lucide-react";
import { usePanchayat } from "@/context/PanchayatContext";

export interface SlipData {
  kind: "grievance" | "certificate";
  id: string;
  title: string;
  citizenName: string;
  phone: string;
  location: string;
  status: string;
  date: string;
  details: string;
}

export function PrintableSlipModal({
  slip,
  onClose,
}: {
  slip: SlipData | null;
  onClose: () => void;
}) {
  const { lang, t } = usePanchayat();
  if (!slip) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-xs print:bg-white print:p-0">
      <div className="w-full max-w-lg rounded-2xl bg-white p-6 sm:p-8 shadow-2xl space-y-5 border border-slate-200 print:shadow-none print:border-0">
        <div className="flex items-start justify-between gap-4 print:hidden">
          <span className="text-xs font-semibold uppercase tracking-wider text-emerald-700">
            {slip.kind === "grievance"
              ? lang === "te"
                ? "ఫిర్యాదు రసీదు"
                : "Grievance Acknowledgement Slip"
              : lang === "te"
              ? "ధృవీకరణ పత్రం ప్రివ్యూ"
              : "Certificate Request Slip"}
          </span>
          <button
            onClick={onClose}
            className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="border-2 border-emerald-800/30 rounded-xl p-5 space-y-4">
          <div className="flex items-center justify-between border-b border-slate-200 pb-3">
            <div className="flex items-center gap-2.5">
              <div className="h-10 w-10 rounded-lg bg-emerald-700 text-white flex items-center justify-center">
                <Landmark className="h-5 w-5" />
              </div>
              <div>
                <div className="font-bold text-slate-900">{t.siteTitle}</div>
                <div className="text-xs text-slate-500">{t.siteSubtitle}</div>
              </div>
            </div>
            <div className="text-right">
              <div className="font-mono text-xs font-bold text-emerald-800">{slip.id}</div>
              <div className="text-[11px] text-slate-500">{slip.date}</div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 text-xs">
            <div>
              <span className="text-slate-500 block">
                {lang === "te" ? "పౌరుని పేరు" : "Applicant / Citizen"}
              </span>
              <span className="font-semibold text-slate-900">{slip.citizenName}</span>
            </div>
            <div>
              <span className="text-slate-500 block">
                {lang === "te" ? "మొబైల్ నంబర్" : "Mobile"}
              </span>
              <span className="font-semibold text-slate-900">{slip.phone}</span>
            </div>
            <div className="col-span-2">
              <span className="text-slate-500 block">
                {lang === "te" ? "ప్రాంతం" : "Location"}
              </span>
              <span className="font-semibold text-slate-900">{slip.location}</span>
            </div>
            <div>
              <span className="text-slate-500 block">
                {lang === "te" ? "అంశం" : "Subject / Type"}
              </span>
              <span className="font-semibold text-slate-900">{slip.title}</span>
            </div>
            <div>
              <span className="text-slate-500 block">
                {lang === "te" ? "ప్రస్తుత స్థితి" : "Current Status"}
              </span>
              <span className="font-bold text-emerald-800">{slip.status}</span>
            </div>
          </div>

          <div className="rounded-lg bg-slate-50 p-3 text-xs text-slate-700">
            <strong className="block text-slate-900 mb-0.5">
              {lang === "te" ? "వివరాలు:" : "Details:"}
            </strong>
            {slip.details}
          </div>

          <div className="flex items-center justify-between pt-2 border-t border-dashed border-slate-200 text-[11px] text-slate-500">
            <div className="flex items-center gap-2">
              <QrCode className="h-8 w-8 text-slate-700" />
              <span>
                {lang === "te"
                  ? "డిజిటల్ ధృవీకరణ కోడ్"
                  : "Digital Verification Reference"}
                <br />
                <strong className="font-mono text-slate-700">{slip.id}</strong>
              </span>
            </div>
            <div className="text-right">
              <div>{lang === "te" ? "పంచాయతీ కార్యదర్శి" : "Panchayat Secretary"}</div>
              <div className="text-emerald-700 font-semibold">e-GP Verified</div>
            </div>
          </div>
        </div>

        <div className="flex gap-3 print:hidden">
          <button
            type="button"
            onClick={() => window.print()}
            className="flex-1 inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-semibold py-2.5 text-sm cursor-pointer"
          >
            <Printer className="h-4 w-4" />
            {lang === "te" ? "ప్రింట్ / PDF సేవ్" : "Print / Save PDF"}
          </button>
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-slate-200 px-5 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
          >
            {t.schemesPage.close}
          </button>
        </div>
      </div>
    </div>
  );
}
