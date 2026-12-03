"use client";

import { useState } from "react";
import {
  Bell,
  CheckCircle2,
  FileText,
  Hammer,
  KeyRound,
  LogOut,
  MessageSquareWarning,
  Plus,
  ShieldCheck,
  Trash2,
} from "lucide-react";
import { usePanchayat } from "@/context/PanchayatContext";
import { CertificateRequest, GrievanceItem, NoticeItem, WorkItem } from "@/data/panchayatData";

export default function AdminPage() {
  const {
    lang,
    t,
    isAdmin,
    loginAdmin,
    logoutAdmin,
    grievances,
    updateGrievanceStatus,
    certificates,
    updateCertificateStatus,
    notices,
    addNotice,
    deleteNotice,
    works,
    addWork,
    updateWorkProgress,
    notifications,
    selectedGp,
  } = usePanchayat();

  const [pin, setPin] = useState("");
  const [loginError, setLoginError] = useState(false);
  const [tab, setTab] = useState<"grievances" | "certs" | "notices" | "works" | "alerts">("grievances");
  const [remarks, setRemarks] = useState<Record<string, string>>({});

  // Notice form
  const [nTitleEn, setNTitleEn] = useState("");
  const [nTitleTe, setNTitleTe] = useState("");
  const [nBodyEn, setNBodyEn] = useState("");
  const [nBodyTe, setNBodyTe] = useState("");
  const [nCategory, setNCategory] = useState<NoticeItem["category"]>("General");
  const [nUrgent, setNUrgent] = useState(false);

  // Work form
  const [wTitleEn, setWTitleEn] = useState("");
  const [wTitleTe, setWTitleTe] = useState("");
  const [wWard, setWWard] = useState("Ward 1");
  const [wCategory, setWCategory] = useState<WorkItem["category"]>("Roads & Drains");
  const [wAmount, setWAmount] = useState("500000");
  const [importStatus, setImportStatus] = useState<string | null>(null);
  const [targetLgdCode, setTargetLgdCode] = useState(selectedGp.lgdCode);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (!loginAdmin(pin)) {
      setLoginError(true);
    } else {
      setLoginError(false);
      setPin("");
    }
  };

  if (!isAdmin) {
    return (
      <div className="max-w-md mx-auto px-4 py-16">
        <div className="rounded-2xl border border-slate-200 bg-white p-8 shadow-sm space-y-6">
          <div className="flex items-center gap-3">
            <div className="h-11 w-11 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center">
              <ShieldCheck className="h-6 w-6" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-slate-900">{t.adminPage.loginTitle}</h1>
              <p className="text-xs text-slate-500">{t.siteTitle}</p>
            </div>
          </div>

          <p className="text-sm text-slate-600">{t.adminPage.loginSubtitle}</p>

          <form onSubmit={handleLogin} className="space-y-4">
            <div className="relative">
              <KeyRound className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="password"
                value={pin}
                onChange={(e) => setPin(e.target.value)}
                placeholder={t.adminPage.pinPlaceholder}
                className="w-full rounded-xl border border-slate-200 pl-10 pr-4 py-2.5 text-sm focus:border-emerald-500 focus:outline-none"
              />
            </div>
            {loginError && (
              <p className="text-xs text-red-600 font-medium">Invalid PIN. Try demo PIN: 1234</p>
            )}
            <button
              type="submit"
              className="w-full rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-semibold py-2.5 text-sm transition-colors cursor-pointer"
            >
              {t.adminPage.loginBtn}
            </button>
          </form>

          <button
            type="button"
            onClick={() => loginAdmin("1234")}
            className="w-full rounded-xl border border-emerald-200 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 font-semibold py-2.5 text-sm transition-colors cursor-pointer"
          >
            {t.adminPage.demoBtn}
          </button>
        </div>
      </div>
    );
  }

  const pendingGrievances = grievances.filter((g) => g.status !== "Resolved").length;
  const pendingCerts = certificates.filter((c) => c.status === "Pending").length;
  const ongoingWorks = works.filter((w) => w.status === "In Progress").length;

  const handleAddNotice = (e: React.FormEvent) => {
    e.preventDefault();
    if (!nTitleEn.trim() || !nBodyEn.trim()) return;
    addNotice({
      category: nCategory,
      urgent: nUrgent,
      title: { en: nTitleEn.trim(), te: nTitleTe.trim() || nTitleEn.trim() },
      body: { en: nBodyEn.trim(), te: nBodyTe.trim() || nBodyEn.trim() },
    });
    setNTitleEn("");
    setNTitleTe("");
    setNBodyEn("");
    setNBodyTe("");
    setNUrgent(false);
  };

  const handleAddWork = (e: React.FormEvent) => {
    e.preventDefault();
    if (!wTitleEn.trim()) return;
    addWork({
      ward: wWard,
      category: wCategory,
      title: { en: wTitleEn.trim(), te: wTitleTe.trim() || wTitleEn.trim() },
      sanctionedAmount: Number(wAmount) || 0,
      spentAmount: 0,
      progress: 0,
      status: "Sanctioned",
      contractor: "Panchayat Engineering Wing",
      startDate: new Date().toISOString().slice(0, 10),
    });
    setWTitleEn("");
    setWTitleTe("");
  };

  const handleImportWorksFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const importedWorks: {
        workCode: string;
        title: { en: string; te: string };
        scheme: { en: string; te: string };
        estimatedCost: number;
        amountSpent: number;
        status: "Completed" | "Ongoing" | "Approved";
        geoTagged: boolean;
      }[] = [];

      if (file.name.endsWith(".json")) {
        const parsed = JSON.parse(text);
        const list = Array.isArray(parsed) ? parsed : parsed.works ?? [];
        list.forEach((item: Record<string, unknown>, idx: number) => {
          if (item.title) {
            const est = Number(item.estimatedCost ?? item.sanctionedAmount ?? 0);
            const spent = Number(item.amountSpent ?? item.spentAmount ?? 0);
            const pct = est > 0 ? Math.min(100, Math.round((spent / est) * 100)) : 0;
            const titleObj =
              typeof item.title === "string"
                ? { en: item.title, te: item.title }
                : (item.title as { en: string; te: string });
            const schemeName = String(item.scheme || "GPDP Imported Scheme");
            importedWorks.push({
              workCode: String(item.workCode || `${targetLgdCode}-${idx + 1}`),
              title: titleObj,
              scheme: { en: schemeName, te: schemeName },
              estimatedCost: est,
              amountSpent: spent,
              status: pct === 100 ? "Completed" : pct > 0 ? "Ongoing" : "Approved",
              geoTagged: Boolean(item.geoTagged),
            });
          }
        });
      } else {
        // CSV: title,scheme,estimatedCost,amountSpent
        const lines = text.split(/\r?\n/).filter((l) => l.trim());
        lines.slice(1).forEach((line, idx) => {
          const [title, scheme = "GPDP CSV Import", estStr = "0", spentStr = "0"] = line
            .split(",")
            .map((s) => s.trim());
          if (!title) return;
          const est = Number(estStr) || 0;
          const spent = Number(spentStr) || 0;
          const pct = est > 0 ? Math.min(100, Math.round((spent / est) * 100)) : 0;
          importedWorks.push({
            workCode: `${targetLgdCode}-${idx + 1}`,
            title: { en: title, te: title },
            scheme: { en: scheme, te: scheme },
            estimatedCost: est,
            amountSpent: spent,
            status: pct === 100 ? "Completed" : pct > 0 ? "Ongoing" : "Approved",
            geoTagged: false,
          });
        });
      }

      if (importedWorks.length > 0) {
        const res = await fetch("/api/store");
        const db = await res.json();
        const nextOverrides = {
          ...(db.gpOverrides ?? {}),
          [targetLgdCode.trim() || selectedGp.lgdCode]: {
            gpName: selectedGp.panchayat,
            updatedAt: new Date().toISOString(),
            sourceFile: file.name,
            works: importedWorks,
          },
        };
        await fetch("/api/store", {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ gpOverrides: nextOverrides }),
        });
      }

      setImportStatus(
        `Saved ${importedWorks.length} official work(s) for LGD ${targetLgdCode} from ${file.name}`
      );
    } catch {
      setImportStatus("Failed to parse file. Please upload a valid GPDP JSON or CSV.");
    }
    e.target.value = "";
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">{t.adminPage.title}</h1>
          <p className="text-slate-600 mt-1">{t.adminPage.subtitle}</p>
        </div>
        <button
          onClick={logoutAdmin}
          className="inline-flex items-center gap-2 self-start rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
        >
          <LogOut className="h-4 w-4" />
          {t.adminPage.logout}
        </button>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <AdminKpi label={t.adminPage.kpiOpenGrievances} value={pendingGrievances} accent="text-amber-600" />
        <AdminKpi label={t.adminPage.kpiPendingCerts} value={pendingCerts} accent="text-blue-600" />
        <AdminKpi label={t.adminPage.kpiActiveNotices} value={notices.length} accent="text-emerald-700" />
        <AdminKpi label={t.adminPage.kpiOngoingWorks} value={ongoingWorks} accent="text-purple-700" />
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-slate-200 pb-3">
        {[
          { id: "grievances", label: t.adminPage.tabGrievances, icon: MessageSquareWarning },
          { id: "certs", label: t.adminPage.tabCerts, icon: FileText },
          { id: "notices", label: t.adminPage.tabNotices, icon: Bell },
          { id: "works", label: t.adminPage.tabWorks, icon: Hammer },
          { id: "alerts", label: lang === "te" ? `SMS / WhatsApp (${notifications.length})` : `SMS / WhatsApp (${notifications.length})`, icon: MessageSquareWarning },
        ].map((item) => {
          const Icon = item.icon;
          const active = tab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setTab(item.id as typeof tab)}
              className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition-colors cursor-pointer ${
                active
                  ? "bg-emerald-700 text-white"
                  : "bg-white border border-slate-200 text-slate-700 hover:bg-slate-50"
              }`}
            >
              <Icon className="h-4 w-4" />
              {item.label}
            </button>
          );
        })}
      </div>

      {/* Grievances Tab */}
      {tab === "grievances" && (
        <div className="space-y-4">
          {grievances.map((g) => (
            <div
              key={g.id}
              className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-3"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="font-mono text-xs font-bold bg-slate-100 px-2.5 py-1 rounded-md">
                    {g.id}
                  </span>
                  <span className="text-sm font-semibold text-slate-900">{g.citizenName}</span>
                  <span className="text-xs text-slate-500">
                    ({g.phone}) • {g.ward} • {g.category}
                  </span>
                </div>
                <select
                  value={g.status}
                  onChange={(e) =>
                    updateGrievanceStatus(
                      g.id,
                      e.target.value as GrievanceItem["status"],
                      remarks[g.id] ?? g.remark
                    )
                  }
                  className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-800"
                >
                  <option value="Pending">Pending</option>
                  <option value="In Progress">In Progress</option>
                  <option value="Resolved">Resolved</option>
                </select>
              </div>
              <p className="text-sm text-slate-700">{g.description}</p>
              {g.panchayat && (
                <p className="text-xs text-slate-500">
                  <strong>AP Location:</strong> {g.village}, GP {g.panchayat}, {g.mandal} (M),{" "}
                  {g.district} (Dist)
                  {g.gpsLat && g.gpsLng && (
                    <span className="ml-2 font-mono text-emerald-700">
                      📍 {g.gpsLat}, {g.gpsLng}
                    </span>
                  )}
                </p>
              )}
              {g.photoUrl && (
                <img
                  src={g.photoUrl}
                  alt="Citizen upload"
                  className="h-24 w-36 object-cover rounded-lg border border-slate-200"
                />
              )}
              <div className="flex flex-col sm:flex-row gap-2">
                <input
                  type="text"
                  value={remarks[g.id] ?? g.remark ?? ""}
                  onChange={(e) => setRemarks((prev) => ({ ...prev, [g.id]: e.target.value }))}
                  placeholder={t.adminPage.remarksPlaceholder}
                  className="flex-1 rounded-xl border border-slate-200 px-3 py-2 text-xs focus:border-emerald-500 focus:outline-none"
                />
                <button
                  onClick={() => updateGrievanceStatus(g.id, g.status, remarks[g.id] ?? g.remark)}
                  className="rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white px-4 py-2 text-xs font-semibold cursor-pointer"
                >
                  {t.adminPage.saveRemark}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Certificates Tab */}
      {tab === "certs" && (
        <div className="space-y-3">
          {certificates.map((c) => (
            <div
              key={c.id}
              className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4"
            >
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-mono text-xs font-bold text-slate-500">{c.id}</span>
                  <span className="font-semibold text-slate-900">{c.type}</span>
                </div>
                <div className="text-sm text-slate-600 mt-1">
                  {c.applicantName} ({c.phone}) • {c.ward} — {c.purpose}
                </div>
                {c.panchayat && (
                  <div className="text-xs text-slate-500 mt-0.5">
                    {c.village}, GP {c.panchayat}, {c.mandal} (M), {c.district} (Dist)
                  </div>
                )}
              </div>
              <div className="flex items-center gap-2">
                {(["Pending", "Approved", "Issued", "Rejected"] as CertificateRequest["status"][]).map(
                  (st) => (
                    <button
                      key={st}
                      onClick={() => updateCertificateStatus(c.id, st)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold border cursor-pointer transition-colors ${
                        c.status === st
                          ? "bg-emerald-700 text-white border-emerald-700"
                          : "bg-white text-slate-600 border-slate-200 hover:bg-slate-50"
                      }`}
                    >
                      {st}
                    </button>
                  )
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Notices Tab */}
      {tab === "notices" && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <form
            onSubmit={handleAddNotice}
            className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs space-y-4 h-fit"
          >
            <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
              <Plus className="h-5 w-5 text-emerald-700" />
              {t.adminPage.addNotice}
            </h2>
            <input
              required
              type="text"
              value={nTitleEn}
              onChange={(e) => setNTitleEn(e.target.value)}
              placeholder={t.adminPage.noticeTitleEn}
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-emerald-500 focus:outline-none"
            />
            <input
              type="text"
              value={nTitleTe}
              onChange={(e) => setNTitleTe(e.target.value)}
              placeholder={t.adminPage.noticeTitleTe}
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-emerald-500 focus:outline-none"
            />
            <textarea
              required
              rows={3}
              value={nBodyEn}
              onChange={(e) => setNBodyEn(e.target.value)}
              placeholder={t.adminPage.noticeBodyEn}
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-emerald-500 focus:outline-none"
            />
            <textarea
              rows={2}
              value={nBodyTe}
              onChange={(e) => setNBodyTe(e.target.value)}
              placeholder={t.adminPage.noticeBodyTe}
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-emerald-500 focus:outline-none"
            />
            <div className="flex items-center justify-between gap-4">
              <select
                value={nCategory}
                onChange={(e) => setNCategory(e.target.value as NoticeItem["category"])}
                className="rounded-xl border border-slate-200 px-3 py-2 text-sm bg-white"
              >
                {["General", "Gram Sabha", "Water Supply", "Tax", "Health"].map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
              <label className="inline-flex items-center gap-2 text-sm text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={nUrgent}
                  onChange={(e) => setNUrgent(e.target.checked)}
                  className="rounded border-slate-300 text-emerald-700"
                />
                {t.adminPage.urgentFlag}
              </label>
            </div>
            <button
              type="submit"
              className="w-full rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-semibold py-2.5 text-sm cursor-pointer"
            >
              {t.adminPage.publishBtn}
            </button>
          </form>

          <div className="space-y-3">
            {notices.map((n) => (
              <div
                key={n.id}
                className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs flex items-start justify-between gap-3"
              >
                <div>
                  <div className="text-xs text-slate-400">
                    {n.category} • {n.date} {n.urgent ? "• URGENT" : ""}
                  </div>
                  <div className="font-semibold text-slate-900 mt-0.5">{n.title[lang]}</div>
                  <div className="text-xs text-slate-600 mt-1">{n.body[lang]}</div>
                </div>
                <button
                  onClick={() => deleteNotice(n.id)}
                  className="rounded-lg p-2 text-slate-400 hover:bg-red-50 hover:text-red-600 cursor-pointer"
                  aria-label="Delete notice"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Works Tab */}
      {tab === "works" && (
        <div className="space-y-6">
          <div className="rounded-2xl border border-emerald-200 bg-emerald-50/50 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="text-xs text-emerald-950">
              <div className="font-bold text-sm">{t.adminPage.importTitle}</div>
              <p className="text-emerald-800/80 mt-0.5">{t.adminPage.importDesc}</p>
              {importStatus && (
                <p className="mt-1 font-semibold text-emerald-800">{importStatus}</p>
              )}
            </div>
            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <input
                type="text"
                value={targetLgdCode}
                onChange={(e) => setTargetLgdCode(e.target.value)}
                placeholder="GP LGD Code"
                className="w-28 rounded-xl border border-emerald-300 bg-white px-3 py-2 text-xs font-mono font-semibold text-slate-800 focus:outline-none"
              />
              <label className="inline-flex items-center gap-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white px-4 py-2 text-xs font-semibold cursor-pointer">
                <span>{t.adminPage.uploadBtn}</span>
                <input
                  type="file"
                  accept=".csv,.json"
                  onChange={handleImportWorksFile}
                  className="hidden"
                />
              </label>
            </div>
          </div>

          <form
            onSubmit={handleAddWork}
            className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs grid grid-cols-1 md:grid-cols-5 gap-3 items-end"
          >
            <div className="md:col-span-2">
              <label className="block text-xs font-medium text-slate-600 mb-1">
                {t.adminPage.workTitleEn}
              </label>
              <input
                required
                type="text"
                value={wTitleEn}
                onChange={(e) => setWTitleEn(e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">
                {t.adminPage.workTitleTe}
              </label>
              <input
                type="text"
                value={wTitleTe}
                onChange={(e) => setWTitleTe(e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">
                {t.adminPage.sanctionedAmt}
              </label>
              <input
                type="number"
                value={wAmount}
                onChange={(e) => setWAmount(e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
              />
            </div>
            <div className="flex gap-2">
              <select
                value={wWard}
                onChange={(e) => setWWard(e.target.value)}
                className="rounded-xl border border-slate-200 px-2.5 py-2 text-sm bg-white"
              >
                {["Ward 1", "Ward 2", "Ward 3", "Ward 4", "Ward 5", "All Wards"].map((w) => (
                  <option key={w} value={w}>
                    {w}
                  </option>
                ))}
              </select>
              <button
                type="submit"
                className="flex-1 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-semibold px-3 py-2 text-sm cursor-pointer"
              >
                {t.adminPage.addBtn}
              </button>
            </div>
          </form>

          <div className="space-y-3">
            {works.map((w) => (
              <div
                key={w.id}
                className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4"
              >
                <div>
                  <div className="text-xs text-slate-500">
                    {w.id} • {w.ward} • ₹{w.sanctionedAmount.toLocaleString("en-IN")}
                  </div>
                  <div className="font-semibold text-slate-900">{w.title[lang]}</div>
                </div>
                <div className="flex flex-wrap items-center gap-3">
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-slate-500">Progress:</span>
                    <input
                      type="range"
                      min={0}
                      max={100}
                      step={5}
                      value={w.progress}
                      onChange={(e) => {
                        const pct = Number(e.target.value);
                        const spent = Math.round((w.sanctionedAmount * pct) / 100);
                        const st: WorkItem["status"] =
                          pct === 100 ? "Completed" : pct > 0 ? "In Progress" : "Sanctioned";
                        updateWorkProgress(w.id, pct, spent, st);
                      }}
                      className="accent-emerald-700"
                    />
                    <span className="text-xs font-bold w-9">{w.progress}%</span>
                  </div>
                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-800">
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    {w.status}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* SMS / WhatsApp Notification Logs Tab */}
      {tab === "alerts" && (
        <div className="space-y-3">
          {notifications.length === 0 ? (
            <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
              {lang === "te"
                ? "ఇంకా SMS / WhatsApp నోటిఫికేషన్‌లు పంపబడలేదు."
                : "No SMS / WhatsApp notifications logged yet. Submit or update a grievance or certificate to trigger alerts."}
            </div>
          ) : (
            notifications.map((n) => (
              <div
                key={n.id}
                className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-2"
              >
                <div>
                  <div className="flex items-center gap-2 text-xs">
                    <span className="rounded bg-emerald-100 px-2 py-0.5 font-bold text-emerald-800">
                      {n.channel}
                    </span>
                    <span className="font-mono font-semibold text-slate-700">{n.refId}</span>
                    <span className="text-slate-500">→ {n.recipientPhone}</span>
                  </div>
                  <p className="text-sm text-slate-800 mt-1">{n.message[lang]}</p>
                </div>
                <span className="text-xs text-slate-400 shrink-0">{n.sentAt}</span>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}

function AdminKpi({ label, value, accent }: { label: string; value: number; accent: string }) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
      <div className="text-xs font-medium text-slate-500">{label}</div>
      <div className={`text-2xl font-bold mt-1 ${accent}`}>{value}</div>
    </div>
  );
}
