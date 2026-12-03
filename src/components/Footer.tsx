"use client";

import Link from "next/link";
import { Landmark, Phone, Mail, MapPin } from "lucide-react";
import { usePanchayat } from "@/context/PanchayatContext";

export function Footer() {
  const { t } = usePanchayat();

  return (
    <footer className="mt-auto border-t border-slate-200 bg-slate-900 text-slate-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div>
            <div className="flex items-center gap-2.5 text-white font-bold text-lg mb-2">
              <Landmark className="h-5 w-5 text-emerald-400" />
              <span>{t.siteTitle}</span>
            </div>
            <p className="text-sm text-slate-400 leading-relaxed">{t.siteSubtitle}</p>
            <p className="text-xs text-slate-500 mt-2">{t.mandalDistrict}</p>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-white uppercase tracking-wider mb-3">
              {t.sections.quickServices}
            </h3>
            <ul className="space-y-2 text-sm">
              <li>
                <Link href="/schemes" className="hover:text-emerald-400 transition-colors">
                  {t.nav.schemes}
                </Link>
              </li>
              <li>
                <Link href="/works" className="hover:text-emerald-400 transition-colors">
                  {t.nav.works}
                </Link>
              </li>
              <li>
                <Link href="/grievances" className="hover:text-emerald-400 transition-colors">
                  {t.nav.grievances}
                </Link>
              </li>
              <li>
                <Link href="/admin" className="hover:text-emerald-400 transition-colors">
                  {t.nav.admin}
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-white uppercase tracking-wider mb-3">
              {t.sections.emergencyContacts}
            </h3>
            <ul className="space-y-2 text-sm text-slate-400">
              <li className="flex items-center gap-2">
                <MapPin className="h-4 w-4 text-emerald-400 shrink-0" />
                <span>Gram Panchayat Bhavan, Main Road, Ward 1</span>
              </li>
              <li className="flex items-center gap-2">
                <Phone className="h-4 w-4 text-emerald-400 shrink-0" />
                <span>Helpline: 1800-425-1111 • GP: +91 98480 22112</span>
              </li>
              <li className="flex items-center gap-2">
                <Mail className="h-4 w-4 text-emerald-400 shrink-0" />
                <span>support@pallepragathi.ap.gov.in</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-8 pt-6 border-t border-slate-800 space-y-2 text-xs text-slate-500">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-2">
            <span>{t.footer.rights}</span>
            <span>{t.footer.officeHours}</span>
          </div>
          <p className="text-center sm:text-left text-[11px] text-slate-500/90">
            {t.footer.attribution}
          </p>
        </div>
      </div>
    </footer>
  );
}
