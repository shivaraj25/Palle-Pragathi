"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Landmark, Languages, Menu, X, ShieldCheck } from "lucide-react";
import { usePanchayat } from "@/context/PanchayatContext";

export function Navbar() {
  const pathname = usePathname();
  const { lang, toggleLang, t, isAdmin } = usePanchayat();
  const [mobileOpen, setMobileOpen] = useState(false);

  const navLinks = [
    { href: "/", label: t.nav.home },
    { href: "/schemes", label: t.nav.schemes },
    { href: "/works", label: t.nav.works },
    { href: "/grievances", label: t.nav.grievances },
    { href: "/gram-sabha", label: lang === "te" ? "గ్రామ సభ" : "Gram Sabha" },
    { href: "/tax-calculator", label: lang === "te" ? "పన్ను కాలిక్యులేటర్" : "Tax Calculator" },
    { href: "/directory", label: lang === "te" ? "డైరెక్టరీ" : "Directory" },
    { href: "/admin", label: t.nav.admin, isAdminLink: true },
  ];

  return (
    <header className="sticky top-0 z-40 border-b border-emerald-900/10 bg-white/95 backdrop-blur supports-[backdrop-filter]:bg-white/85">
      {/* Top civic strip */}
      <div className="bg-emerald-900 text-emerald-50 text-xs py-1.5 px-4">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-2">
          <span className="font-medium tracking-wide">{t.mandalDistrict}</span>
          <span className="hidden sm:inline text-emerald-200">{t.footer.officeHours}</span>
        </div>
      </div>

      {/* Main Nav */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between gap-4">
          <Link href="/" className="flex items-center gap-3 group">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-700 text-white shadow-sm group-hover:bg-emerald-800 transition-colors">
              <Landmark className="h-5 w-5" />
            </div>
            <div>
              <div className="text-lg font-bold tracking-tight text-slate-900 leading-tight">
                {t.siteTitle}
              </div>
              <div className="text-xs text-slate-500 leading-tight">{t.siteSubtitle}</div>
            </div>
          </Link>

          {/* Desktop links */}
          <nav className="hidden md:flex items-center gap-1">
            {navLinks.map((link) => {
              const active = pathname === link.href;
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`px-3.5 py-2 rounded-lg text-sm font-medium transition-colors flex items-center gap-1.5 ${
                    active
                      ? "bg-emerald-50 text-emerald-800 font-semibold"
                      : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                  }`}
                >
                  {link.isAdminLink && (
                    <ShieldCheck
                      className={`h-4 w-4 ${isAdmin ? "text-emerald-600" : "text-amber-600"}`}
                    />
                  )}
                  {link.label}
                </Link>
              );
            })}
          </nav>

          {/* Actions */}
          <div className="flex items-center gap-2">
            <button
              onClick={toggleLang}
              type="button"
              aria-label="Toggle language"
              className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-200 bg-emerald-50/70 px-3 py-1.5 text-sm font-semibold text-emerald-800 hover:bg-emerald-100 transition-colors cursor-pointer"
            >
              <Languages className="h-4 w-4" />
              <span>{lang === "en" ? "తెలుగు" : "English"}</span>
            </button>

            <button
              type="button"
              onClick={() => setMobileOpen((o) => !o)}
              className="md:hidden inline-flex items-center justify-center rounded-lg p-2 text-slate-600 hover:bg-slate-100"
              aria-label="Toggle menu"
            >
              {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Nav */}
      {mobileOpen && (
        <div className="md:hidden border-t border-slate-100 bg-white px-4 py-3 space-y-1">
          {navLinks.map((link) => {
            const active = pathname === link.href;
            return (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setMobileOpen(false)}
                className={`block px-3 py-2.5 rounded-lg text-sm font-medium ${
                  active
                    ? "bg-emerald-50 text-emerald-800 font-semibold"
                    : "text-slate-700 hover:bg-slate-50"
                }`}
              >
                {link.label}
              </Link>
            );
          })}
        </div>
      )}
    </header>
  );
}
