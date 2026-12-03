"use client";

import { Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";
import {
  Camera,
  CheckCircle2,
  FileText,
  LocateFixed,
  MessageSquareWarning,
  Printer,
  Search,
} from "lucide-react";
import { usePanchayat } from "@/context/PanchayatContext";
import { CertificateRequest } from "@/data/panchayatData";
import { ApLocationSelector, ApLocationValue } from "@/components/ApLocationSelector";
import { PrintableSlipModal, SlipData } from "@/components/PrintableSlipModal";

function GrievancesContent() {
  const { lang, t, grievances, certificates, addGrievance, addCertificateRequest } = usePanchayat();

  const ISSUE_CATS: Record<string, { en: string; te: string }> = {
    "Water Supply": { en: "Water Supply", te: "నీటి సరఫరా" },
    "Street Lights": { en: "Street Lights", te: "వీధి దీపాలు" },
    "Sanitation & Drainage": { en: "Sanitation & Drainage", te: "పారిశుధ్యం & డ్రైనేజీ" },
    Roads: { en: "Roads", te: "రోడ్లు" },
    "Pension / Ration": { en: "Pension / Ration", te: "పెన్షన్ / రేషన్" },
    Other: { en: "Other", te: "ఇతర" },
  };

  const CERT_TYPES: Record<string, { en: string; te: string }> = {
    "Birth Certificate": { en: "Birth Certificate", te: "జనన ధృవీకరణ పత్రం" },
    "Death Certificate": { en: "Death Certificate", te: "మరణ ధృవీకరణ పత్రం" },
    "Residence Certificate": { en: "Residence Certificate", te: "నివాస ధృవీకరణ పత్రం" },
    "House Tax Receipt": { en: "House Tax Receipt", te: "ఇంటి పన్ను రసీదు" },
    "Trade License": { en: "Trade License", te: "వ్యాపార లైసెన్స్" },
  };
  const searchParams = useSearchParams();
  const initialTab = searchParams.get("tab") === "cert" ? "cert" : "submit";
  const [tab, setTab] = useState<"submit" | "track" | "cert">(initialTab);

  // Grievance form
  const [citizenName, setCitizenName] = useState("");
  const [phone, setPhone] = useState("");
  const [grvLocation, setGrvLocation] = useState<ApLocationValue>({
    district: "",
    mandal: "",
    panchayat: "",
    ward: "",
    village: "",
  });
  const [category, setCategory] = useState("Water Supply");
  const [description, setDescription] = useState("");
  const [photoUrl, setPhotoUrl] = useState<string>("");
  const [gpsCoords, setGpsCoords] = useState<{ lat: number; lng: number } | null>(null);
  const [gpsLoading, setGpsLoading] = useState(false);
  const [lastGrvId, setLastGrvId] = useState<string | null>(null);
  const [activeSlip, setActiveSlip] = useState<SlipData | null>(null);

  // Track search
  const [trackQuery, setTrackQuery] = useState("");

  // Certificate form
  const [certType, setCertType] = useState<CertificateRequest["type"]>("Residence Certificate");
  const [applicantName, setApplicantName] = useState("");
  const [certPhone, setCertPhone] = useState("");
  const [certLocation, setCertLocation] = useState<ApLocationValue>({
    district: "",
    mandal: "",
    panchayat: "",
    ward: "",
    village: "",
  });
  const [purpose, setPurpose] = useState("");
  const [lastCertId, setLastCertId] = useState<string | null>(null);

  const handleSubmitGrievance = (e: React.FormEvent) => {
    e.preventDefault();
    if (!citizenName.trim() || !phone.trim() || !description.trim()) return;
    const id = addGrievance({
      citizenName: citizenName.trim(),
      phone: phone.trim(),
      district: grvLocation.district || undefined,
      mandal: grvLocation.mandal || undefined,
      panchayat: grvLocation.panchayat || undefined,
      village: grvLocation.village || undefined,
      ward: grvLocation.ward || "Ward 1",
      category,
      description: description.trim(),
      photoUrl: photoUrl || undefined,
      gpsLat: gpsCoords?.lat,
      gpsLng: gpsCoords?.lng,
    });
    setLastGrvId(id);
    setCitizenName("");
    setPhone("");
    setDescription("");
    setPhotoUrl("");
    setGpsCoords(null);
  };

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") setPhotoUrl(reader.result);
    };
    reader.readAsDataURL(file);
  };

  const handleCaptureGps = () => {
    if (!navigator.geolocation) return;
    setGpsLoading(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setGpsCoords({
          lat: Number(pos.coords.latitude.toFixed(5)),
          lng: Number(pos.coords.longitude.toFixed(5)),
        });
        setGpsLoading(false);
      },
      () => {
        // Fallback demo coordinates in AP if permission denied
        setGpsCoords({ lat: 18.2949, lng: 82.8624 });
        setGpsLoading(false);
      },
      { timeout: 6000 }
    );
  };

  const handleSubmitCert = (e: React.FormEvent) => {
    e.preventDefault();
    if (!applicantName.trim() || !certPhone.trim() || !purpose.trim()) return;
    const id = addCertificateRequest({
      type: certType,
      applicantName: applicantName.trim(),
      phone: certPhone.trim(),
      district: certLocation.district || undefined,
      mandal: certLocation.mandal || undefined,
      panchayat: certLocation.panchayat || undefined,
      village: certLocation.village || undefined,
      ward: certLocation.ward || "Ward 1",
      purpose: purpose.trim(),
    });
    setLastCertId(id);
    setApplicantName("");
    setCertPhone("");
    setPurpose("");
  };

  const trackedList = grievances.filter((g) => {
    const q = trackQuery.trim().toLowerCase();
    return !q || g.id.toLowerCase().includes(q) || g.citizenName.toLowerCase().includes(q);
  });

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-slate-900">{t.grievancePage.title}</h1>
        <p className="text-slate-600 mt-1">{t.grievancePage.subtitle}</p>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-slate-200 pb-3">
        <button
          onClick={() => setTab("submit")}
          className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition-colors cursor-pointer ${
            tab === "submit"
              ? "bg-emerald-700 text-white"
              : "bg-white border border-slate-200 text-slate-700 hover:bg-slate-50"
          }`}
        >
          <MessageSquareWarning className="h-4 w-4" />
          {t.grievancePage.tabSubmit}
        </button>
        <button
          onClick={() => setTab("track")}
          className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition-colors cursor-pointer ${
            tab === "track"
              ? "bg-emerald-700 text-white"
              : "bg-white border border-slate-200 text-slate-700 hover:bg-slate-50"
          }`}
        >
          <Search className="h-4 w-4" />
          {t.grievancePage.tabTrack}
        </button>
        <button
          onClick={() => setTab("cert")}
          className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition-colors cursor-pointer ${
            tab === "cert"
              ? "bg-emerald-700 text-white"
              : "bg-white border border-slate-200 text-slate-700 hover:bg-slate-50"
          }`}
        >
          <FileText className="h-4 w-4" />
          {t.grievancePage.tabCert}
        </button>
      </div>

      {/* Tab 1: Submit Grievance */}
      {tab === "submit" && (
        <div className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 shadow-sm">
          {lastGrvId && (
            <div className="mb-6 rounded-xl border border-emerald-200 bg-emerald-50 p-4 flex items-center gap-3 text-emerald-900">
              <CheckCircle2 className="h-5 w-5 text-emerald-700 shrink-0" />
              <div className="text-sm">
                {t.grievancePage.successMsg}{" "}
                <span className="font-mono font-bold">{lastGrvId}</span>
              </div>
            </div>
          )}

          <form onSubmit={handleSubmitGrievance} className="space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1.5">
                  {t.grievancePage.citizenName}
                </label>
                <input
                  required
                  type="text"
                  value={citizenName}
                  onChange={(e) => setCitizenName(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-emerald-500 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1.5">
                  {t.grievancePage.phone}
                </label>
                <input
                  required
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-emerald-500 focus:outline-none"
                />
              </div>
            </div>

            <ApLocationSelector value={grvLocation} onChange={setGrvLocation} />

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">
                {t.grievancePage.category}
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm bg-white focus:border-emerald-500 focus:outline-none"
              >
                {[
                  "Water Supply",
                  "Street Lights",
                  "Sanitation & Drainage",
                  "Roads",
                  "Pension / Ration",
                  "Other",
                ].map((c) => (
                  <option key={c} value={c}>
                    {ISSUE_CATS[c]?.[lang] ?? c}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">
                {t.grievancePage.description}
              </label>
              <textarea
                required
                rows={4}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-emerald-500 focus:outline-none"
              />
            </div>

            {/* Photo Upload & GPS Location */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 rounded-xl border border-slate-200 bg-slate-50/70 p-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  {lang === "te" ? "సమస్య ఫోటోను జతచేయండి (ఐచ్ఛికం)" : "Attach Issue Photo (Optional)"}
                </label>
                <label className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer">
                  <Camera className="h-4 w-4 text-emerald-700" />
                  <span>{photoUrl ? (lang === "te" ? "ఫోటో మార్చండి" : "Change Photo") : (lang === "te" ? "ఫోటో అప్‌లోడ్" : "Upload Photo")}</span>
                  <input type="file" accept="image/*" onChange={handlePhotoUpload} className="hidden" />
                </label>
                {photoUrl && (
                  <img
                    src={photoUrl}
                    alt="Issue preview"
                    className="mt-2 h-20 w-32 object-cover rounded-lg border border-slate-200"
                  />
                )}
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  {lang === "te" ? "GPS లొకేషన్" : "GPS Location Tag"}
                </label>
                <button
                  type="button"
                  onClick={handleCaptureGps}
                  disabled={gpsLoading}
                  className="inline-flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2 text-xs font-semibold text-emerald-800 hover:bg-emerald-100 cursor-pointer"
                >
                  <LocateFixed className="h-4 w-4" />
                  <span>
                    {gpsLoading
                      ? lang === "te"
                        ? "గుర్తిస్తోంది..."
                        : "Capturing..."
                      : lang === "te"
                      ? "GPS లొకేషన్ తీసుకోండి"
                      : "Capture GPS Location"}
                  </span>
                </button>
                {gpsCoords && (
                  <div className="mt-2 text-xs font-mono text-emerald-800">
                    📍 {gpsCoords.lat}, {gpsCoords.lng}
                  </div>
                )}
              </div>
            </div>

            <button
              type="submit"
              className="rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-semibold px-6 py-3 text-sm transition-colors cursor-pointer"
            >
              {t.grievancePage.submitBtn}
            </button>
          </form>
        </div>
      )}

      {/* Tab 2: Track Status */}
      {tab === "track" && (
        <div className="space-y-6">
          <div className="relative">
            <Search className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={trackQuery}
              onChange={(e) => setTrackQuery(e.target.value)}
              placeholder={t.grievancePage.trackPlaceholder}
              className="w-full rounded-xl border border-slate-200 bg-white pl-10 pr-4 py-3 text-sm focus:border-emerald-500 focus:outline-none shadow-xs"
            />
          </div>

          <div className="space-y-3">
            <h2 className="text-sm font-semibold text-slate-500 uppercase tracking-wider">
              {t.grievancePage.recentGrievances}
            </h2>
            {trackedList.map((g) => (
              <div
                key={g.id}
                className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-2"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs font-bold text-emerald-800 bg-emerald-50 px-2.5 py-1 rounded-md">
                      {g.id}
                    </span>
                    <span className="text-xs font-medium text-slate-600">
                      {g.ward} • {g.category}
                    </span>
                  </div>
                  <StatusBadge status={g.status} />
                </div>
                <p className="text-sm text-slate-800 font-medium">{g.description}</p>
                {g.panchayat && (
                  <p className="text-xs text-slate-600">
                    <strong>{t.grievancePage.locationLabel}</strong> {g.village}, GP {g.panchayat},{" "}
                    {g.mandal} (M), {g.district} (Dist)
                  </p>
                )}
                {g.remark && (
                  <p className="text-xs text-emerald-800 bg-emerald-50/70 rounded-lg px-3 py-2">
                    <strong>{t.grievancePage.gpRemarkLabel}</strong> {g.remark}
                  </p>
                )}
                <div className="flex items-center justify-between gap-2 text-xs text-slate-400 pt-1">
                  <span>
                    {g.citizenName} • {g.createdAt}
                    {g.gpsLat && g.gpsLng && (
                      <span className="ml-2 font-mono text-emerald-700">
                        📍 {g.gpsLat}, {g.gpsLng}
                      </span>
                    )}
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      setActiveSlip({
                        kind: "grievance",
                        id: g.id,
                        title: ISSUE_CATS[g.category]?.[lang] ?? g.category,
                        citizenName: g.citizenName,
                        phone: g.phone,
                        location: g.panchayat
                          ? `${g.village}, GP ${g.panchayat}, ${g.mandal} (M), ${g.district} (${g.ward})`
                          : g.ward,
                        status: g.status,
                        date: g.createdAt,
                        details: g.description,
                      })
                    }
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                  >
                    <Printer className="h-3.5 w-3.5" />
                    {lang === "te" ? "రసీదు" : "Print Slip"}
                  </button>
                </div>
                {g.photoUrl && (
                  <img
                    src={g.photoUrl}
                    alt="Attached evidence"
                    className="h-24 w-36 object-cover rounded-lg border border-slate-200"
                  />
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Tab 3: Certificate Requests */}
      {tab === "cert" && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            {lastCertId && (
              <div className="mb-5 rounded-xl border border-emerald-200 bg-emerald-50 p-4 flex items-center gap-3 text-emerald-900">
                <CheckCircle2 className="h-5 w-5 text-emerald-700 shrink-0" />
                <div className="text-sm">
                  {t.grievancePage.certSuccessMsg}{" "}
                  <span className="font-mono font-bold">{lastCertId}</span>
                </div>
              </div>
            )}

            <form onSubmit={handleSubmitCert} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1.5">
                  {t.grievancePage.certType}
                </label>
                <select
                  value={certType}
                  onChange={(e) => setCertType(e.target.value as CertificateRequest["type"])}
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm bg-white focus:border-emerald-500 focus:outline-none"
                >
                  {[
                    "Birth Certificate",
                    "Death Certificate",
                    "Residence Certificate",
                    "House Tax Receipt",
                    "Trade License",
                  ].map((ct) => (
                    <option key={ct} value={ct}>
                      {CERT_TYPES[ct]?.[lang] ?? ct}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1.5">
                  {t.grievancePage.applicantName}
                </label>
                <input
                  required
                  type="text"
                  value={applicantName}
                  onChange={(e) => setApplicantName(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-emerald-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1.5">
                  {t.grievancePage.phone}
                </label>
                <input
                  required
                  type="tel"
                  value={certPhone}
                  onChange={(e) => setCertPhone(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-emerald-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1.5">
                  {t.grievancePage.purpose}
                </label>
                <input
                  required
                  type="text"
                  value={purpose}
                  onChange={(e) => setPurpose(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-emerald-500 focus:outline-none"
                />
              </div>

              <ApLocationSelector value={certLocation} onChange={setCertLocation} />

              <button
                type="submit"
                className="w-full rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-semibold py-3 text-sm transition-colors cursor-pointer"
              >
                {t.grievancePage.applyCertBtn}
              </button>
            </form>
          </div>

          <div className="space-y-3">
            <h2 className="text-sm font-semibold text-slate-500 uppercase tracking-wider">
              {t.grievancePage.recentCerts}
            </h2>
            {certificates.map((c) => (
              <div
                key={c.id}
                className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs flex items-start justify-between gap-3"
              >
                <div>
                  <div className="font-mono text-xs font-bold text-slate-500">{c.id}</div>
                  <div className="font-semibold text-slate-900">{c.type}</div>
                  <div className="text-xs text-slate-600 mt-0.5">
                    {c.applicantName} • {c.ward} • {c.createdAt}
                  </div>
                </div>
                <div className="flex flex-col items-end gap-2">
                  <StatusBadge status={c.status} />
                  <button
                    type="button"
                    onClick={() =>
                      setActiveSlip({
                        kind: "certificate",
                        id: c.id,
                        title: CERT_TYPES[c.type]?.[lang] ?? c.type,
                        citizenName: c.applicantName,
                        phone: c.phone,
                        location: c.panchayat
                          ? `${c.village}, GP ${c.panchayat}, ${c.mandal} (M), ${c.district} (${c.ward})`
                          : c.ward,
                        status: c.status,
                        date: c.createdAt,
                        details: c.purpose,
                      })
                    }
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2 py-1 text-[11px] font-semibold text-slate-600 hover:bg-slate-50 cursor-pointer"
                  >
                    <Printer className="h-3 w-3" />
                    {lang === "te" ? "ప్రింట్" : "Print"}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
      <PrintableSlipModal slip={activeSlip} onClose={() => setActiveSlip(null)} />
    </div>
  );
}

function StatusBadge({ status }: { status: string }) {
  const { lang } = usePanchayat();
  const labels: Record<string, { en: string; te: string }> = {
    Pending: { en: "Pending", te: "పెండింగ్" },
    "In Progress": { en: "In Progress", te: "కొనసాగుతోంది" },
    Resolved: { en: "Resolved", te: "పరిష్కరించబడింది" },
    Approved: { en: "Approved", te: "ఆమోదించబడింది" },
    Issued: { en: "Issued", te: "జారీ చేయబడింది" },
    Rejected: { en: "Rejected", te: "తిరస్కరించబడింది" },
  };
  const style =
    status === "Resolved" || status === "Issued" || status === "Approved"
      ? "bg-emerald-50 text-emerald-800 border-emerald-200"
      : status === "In Progress"
      ? "bg-amber-50 text-amber-800 border-amber-200"
      : status === "Rejected"
      ? "bg-red-50 text-red-800 border-red-200"
      : "bg-slate-100 text-slate-700 border-slate-200";
  return (
    <span className={`inline-flex rounded-full border px-2.5 py-0.5 text-xs font-semibold ${style}`}>
      {labels[status]?.[lang] ?? status}
    </span>
  );
}

export default function GrievancesPage() {
  return (
    <Suspense fallback={<div className="p-10 text-center text-slate-500">Loading...</div>}>
      <GrievancesContent />
    </Suspense>
  );
}
