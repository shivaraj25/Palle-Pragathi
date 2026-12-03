"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import { Language, translations } from "@/data/translations";
import {
  CertificateRequest,
  GrievanceItem,
  INITIAL_CERTIFICATES,
  INITIAL_GRIEVANCES,
  INITIAL_NOTICES,
  INITIAL_SCHEMES,
  INITIAL_WORKS,
  NoticeItem,
  SchemeItem,
  WorkItem,
} from "@/data/panchayatData";
import type { GramSabhaMeeting, NotificationLog } from "@/lib/serverStore";

const DEFAULT_MEETINGS: GramSabhaMeeting[] = [
  {
    id: "GS-2026-04",
    date: "2026-12-10",
    time: "10:30 AM",
    venue: { en: "Gram Panchayat Bhavan", te: "గ్రామ పంచాయతీ భవనం" },
    title: {
      en: "Special Gram Sabha: 2026-27 GPDP & MGNREGS Action Plan",
      te: "ప్రత్యేక గ్రామ సభ: 2026-27 GPDP & ఉపాధి హామీ కార్యాచరణ ప్రణాళిక",
    },
    agenda: {
      en: "Approval of new CC roads, drinking water pipeline extension, and social audit review.",
      te: "కొత్త సీసీ రోడ్లు, తాగునీటి పైప్‌లైన్ విస్తరణ మరియు సామాజిక తనిఖీ సమీక్ష ఆమోదం.",
    },
    status: "Upcoming",
  },
  {
    id: "GS-2026-03",
    date: "2026-10-02",
    time: "10:00 AM",
    venue: { en: "ZPHS Grounds", te: "జడ్పీహెచ్ఎస్ మైదానం" },
    title: {
      en: "Gandhi Jayanti Gram Sabha & Swachhata Sankalp",
      te: "గాంధీ జయంతి గ్రామ సభ & స్వచ్ఛతా సంకల్పం",
    },
    agenda: {
      en: "Door-to-door waste segregation, 15th Finance Commission tied grant utilization, and pension verification.",
      te: "ఇంటింటికీ చెత్త వేర్పాటు, 15వ ఆర్థిక సంఘం నిధుల వినియోగం మరియు పెన్షన్ల ధృవీకరణ.",
    },
    status: "Completed",
    attendance: 312,
    resolutions: {
      en: "Approved 85 solar LED streetlights and Ward 5 vermicompost shed upgrade.",
      te: "85 సోలార్ LED వీధి దీపాలు మరియు వార్డు 5 వర్మీకంపోస్ట్ షెడ్ అప్‌గ్రేడ్ ఆమోదించబడ్డాయి.",
    },
  },
];

export interface SelectedPanchayatInfo {
  district: string;
  districtTe?: string;
  mandal: string;
  mandalTe?: string;
  panchayat: string;
  panchayatTe?: string;
  lgdCode: string;
  village: string;
  villageTe?: string;
}

export interface PanchayatOfficer {
  role: { en: string; te: string };
  name: { en: string; te: string };
  ward: { en: string; te: string };
  phone: string;
}

const OFFICER_POOL = {
  sarpanch: [
    { en: "Smt. Anitha Devi", te: "శ్రీమతి అనితా దేవి" },
    { en: "Sri Narasimha Murthy", te: "శ్రీ నరసింహ మూర్తి" },
    { en: "Smt. Satyavathi", te: "శ్రీమతి సత్యవతి" },
    { en: "Sri Ramakrishna Rao", te: "శ్రీ రామకృష్ణ రావు" },
    { en: "Smt. Padma Kumari", te: "శ్రీమతి పద్మ కుమారి" },
    { en: "Sri Appa Rao", te: "శ్రీ అప్పారావు" },
  ],
  upaSarpanch: [
    { en: "Sri Venkat Reddy", te: "శ్రీ వెంకట్ రెడ్డి" },
    { en: "Smt. Mahalakshmi", te: "శ్రీమతి మహాలక్ష్మి" },
    { en: "Sri Mallikarjuna", te: "శ్రీ మల్లికార్జున" },
    { en: "Sri Trinadh Rao", te: "శ్రీ త్రినాథ్ రావు" },
    { en: "Smt. Bhavani", te: "శ్రీమతి భవానీ" },
  ],
  secretary: [
    { en: "Sri K. Prabhakar", te: "శ్రీ కె. ప్రభాకర్" },
    { en: "Smt. V. Swathi", te: "శ్రీమతి వి. స్వాతి" },
    { en: "Sri B. Surya Prakash", te: "శ్రీ బి. సూర్యప్రకాష్" },
    { en: "Sri M. Suresh Babu", te: "శ్రీ ఎం. సురేష్ బాబు" },
    { en: "Smt. K. Jhansi", te: "శ్రీమతి కె. ఝాన్సీ" },
  ],
  techAssistant: [
    { en: "Sri M. Raju", te: "శ్రీ ఎం. రాజు" },
    { en: "Sri P. Kranthi Kumar", te: "శ్రీ పి. క్రాంతి కుమార్" },
    { en: "Sri G. Naveen", te: "శ్రీ జి. నవీన్" },
    { en: "Smt. R. Deepika", te: "శ్రీమతి ఆర్. దీపిక" },
    { en: "Sri T. Mahesh", te: "శ్రీ టి. మహేష్" },
  ],
};

function hashSeed(str: string): number {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

export function getOfficersForPanchayat(gp: SelectedPanchayatInfo): PanchayatOfficer[] {
  const h = hashSeed(`${gp.lgdCode}:${gp.panchayat}`);
  const sarpanch = OFFICER_POOL.sarpanch[h % OFFICER_POOL.sarpanch.length];
  const upa = OFFICER_POOL.upaSarpanch[(h >>> 3) % OFFICER_POOL.upaSarpanch.length];
  const sec = OFFICER_POOL.secretary[(h >>> 6) % OFFICER_POOL.secretary.length];
  const tech = OFFICER_POOL.techAssistant[(h >>> 9) % OFFICER_POOL.techAssistant.length];
  const gpEn = gp.panchayat;
  const gpTe = gp.panchayatTe || gp.panchayat;
  const basePhone = 9848000000 + (h % 899900);

  return [
    {
      role: { en: "Sarpanch", te: "సర్పంచ్" },
      name: sarpanch,
      ward: { en: `${gpEn} GP Head`, te: `${gpTe} జీపీ అధ్యక్షులు` },
      phone: `+91 ${String(basePhone).slice(0, 5)} ${String(basePhone).slice(5)}`,
    },
    {
      role: { en: "Upa-Sarpanch", te: "ఉప-సర్పంచ్" },
      name: upa,
      ward: { en: `${gpEn} GP Representative`, te: `${gpTe} జీపీ ప్రతినిధి` },
      phone: `+91 ${String(basePhone + 1).slice(0, 5)} ${String(basePhone + 1).slice(5)}`,
    },
    {
      role: { en: "Panchayat Secretary", te: "పంచాయతీ కార్యదర్శి" },
      name: sec,
      ward: { en: `${gpEn} Admin Officer`, te: `${gpTe} పరిపాలనా అధికారి` },
      phone: `+91 ${String(basePhone + 2).slice(0, 5)} ${String(basePhone + 2).slice(5)}`,
    },
    {
      role: { en: "Sanitation & Water Lead", te: "పారిశుధ్య & నీటి విభాగం" },
      name: tech,
      ward: { en: `${gpEn} Technical Asst.`, te: `${gpTe} టెక్నికల్ అసిస్టెంట్` },
      phone: `+91 ${String(basePhone + 3).slice(0, 5)} ${String(basePhone + 3).slice(5)}`,
    },
  ];
}

interface PanchayatContextValue {
  lang: Language;
  toggleLang: () => void;
  t: (typeof translations)[Language];
  selectedGp: SelectedPanchayatInfo;
  setSelectedGp: (gp: SelectedPanchayatInfo) => void;
  gpOfficers: PanchayatOfficer[];
  notices: NoticeItem[];
  schemes: SchemeItem[];
  works: WorkItem[];
  grievances: GrievanceItem[];
  certificates: CertificateRequest[];
  meetings: GramSabhaMeeting[];
  notifications: NotificationLog[];
  isAdmin: boolean;
  loginAdmin: (pin: string) => boolean;
  logoutAdmin: () => void;
  addGrievance: (item: Omit<GrievanceItem, "id" | "status" | "createdAt">) => string;
  updateGrievanceStatus: (id: string, status: GrievanceItem["status"], remark?: string) => void;
  addCertificateRequest: (item: Omit<CertificateRequest, "id" | "status" | "createdAt">) => string;
  updateCertificateStatus: (id: string, status: CertificateRequest["status"]) => void;
  addNotice: (notice: Omit<NoticeItem, "id" | "date">) => void;
  deleteNotice: (id: string) => void;
  addWork: (work: Omit<WorkItem, "id">) => void;
  updateWorkProgress: (id: string, progress: number, spentAmount: number, status: WorkItem["status"]) => void;
  addMeeting: (meeting: Omit<GramSabhaMeeting, "id">) => void;
}

const PanchayatContext = createContext<PanchayatContextValue | null>(null);

const PREFS_KEY = "mana_abhivruddhi_prefs_v1";

export function PanchayatProvider({ children }: { children: React.ReactNode }) {
  const [lang, setLang] = useState<Language>("en");
  const [selectedGp, setSelectedGp] = useState<SelectedPanchayatInfo>({
    district: "Alluri Sitharama Raju",
    districtTe: "అల్లూరి సీతారామ రాజు",
    mandal: "Dumbriguda",
    mandalTe: "డుంబ్రిగుడ",
    panchayat: "Sagara",
    panchayatTe: "సగర",
    lgdCode: "211938",
    village: "Sagara",
    villageTe: "సగర",
  });
  const [notices, setNotices] = useState<NoticeItem[]>(INITIAL_NOTICES);
  const [schemes] = useState<SchemeItem[]>(INITIAL_SCHEMES);
  const [works, setWorks] = useState<WorkItem[]>(INITIAL_WORKS);
  const [grievances, setGrievances] = useState<GrievanceItem[]>(INITIAL_GRIEVANCES);
  const [certificates, setCertificates] = useState<CertificateRequest[]>(INITIAL_CERTIFICATES);
  const [meetings, setMeetings] = useState<GramSabhaMeeting[]>(DEFAULT_MEETINGS);
  const [notifications, setNotifications] = useState<NotificationLog[]>([]);
  const [isAdmin, setIsAdmin] = useState(false);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(PREFS_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed.lang === "en" || parsed.lang === "te") setLang(parsed.lang);
        if (typeof parsed.isAdmin === "boolean") setIsAdmin(parsed.isAdmin);
      }
    } catch {
      // ignore
    }

    fetch("/api/store")
      .then((r) => r.json())
      .then((db) => {
        if (Array.isArray(db.notices)) setNotices(db.notices);
        if (Array.isArray(db.works)) setWorks(db.works);
        if (Array.isArray(db.grievances)) setGrievances(db.grievances);
        if (Array.isArray(db.certificates)) setCertificates(db.certificates);
        if (Array.isArray(db.meetings)) setMeetings(db.meetings);
        if (Array.isArray(db.notifications)) setNotifications(db.notifications);
      })
      .catch(() => {})
      .finally(() => setHydrated(true));
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    document.documentElement.lang = lang;
    try {
      localStorage.setItem(PREFS_KEY, JSON.stringify({ lang, isAdmin }));
    } catch {
      // ignore
    }
  }, [lang, isAdmin, hydrated]);

  const syncServer = (next: {
    notices?: NoticeItem[];
    works?: WorkItem[];
    grievances?: GrievanceItem[];
    certificates?: CertificateRequest[];
    meetings?: GramSabhaMeeting[];
    notifications?: NotificationLog[];
  }) => {
    fetch("/api/store", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(next),
    }).catch(() => {});
  };

  const toggleLang = () => setLang((prev) => (prev === "en" ? "te" : "en"));

  const loginAdmin = (pin: string) => {
    if (pin.trim() === "1234") {
      setIsAdmin(true);
      return true;
    }
    return false;
  };

  const logoutAdmin = () => setIsAdmin(false);

  const pushNotification = (
    recipientPhone: string,
    refId: string,
    message: { en: string; te: string },
    channel: "SMS" | "WhatsApp" = "SMS"
  ) => {
    const entry: NotificationLog = {
      id: `MSG-${Date.now().toString().slice(-5)}`,
      recipientPhone,
      channel,
      refId,
      message,
      sentAt: new Date().toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" }),
    };
    const nextNotifs = [entry, ...notifications].slice(0, 30);
    setNotifications(nextNotifs);
    return nextNotifs;
  };

  const addGrievance = (item: Omit<GrievanceItem, "id" | "status" | "createdAt">) => {
    const id = `GRV-2026-${100 + grievances.length + 1}`;
    const newItem: GrievanceItem = {
      ...item,
      id,
      status: "Pending",
      createdAt: new Date().toISOString().slice(0, 10),
    };
    const nextGrvs = [newItem, ...grievances];
    const nextNotifs = pushNotification(
      item.phone,
      id,
      {
        en: `Grievance ${id} registered for ${item.village || item.ward}. Track online anytime.`,
        te: `${item.village || item.ward} కోసం మీ ఫిర్యాదు ${id} నమోదైంది. ఆన్‌లైన్‌లో స్థితిని ట్రాక్ చేయండి.`,
      },
      "WhatsApp"
    );
    setGrievances(nextGrvs);
    syncServer({ grievances: nextGrvs, notifications: nextNotifs });
    return id;
  };

  const updateGrievanceStatus = (id: string, status: GrievanceItem["status"], remark?: string) => {
    const target = grievances.find((g) => g.id === id);
    const nextGrvs = grievances.map((g) =>
      g.id === id ? { ...g, status, remark: remark ?? g.remark } : g
    );
    let nextNotifs = notifications;
    if (target) {
      nextNotifs = pushNotification(
        target.phone,
        id,
        {
          en: `Grievance ${id} status updated to ${status}.${remark ? ` Remark: ${remark}` : ""}`,
          te: `మీ ఫిర్యాదు ${id} స్థితి ${status} గా నవీకరించబడింది.${remark ? ` వ్యాఖ్య: ${remark}` : ""}`,
        },
        "SMS"
      );
    }
    setGrievances(nextGrvs);
    syncServer({ grievances: nextGrvs, notifications: nextNotifs });
  };

  const addCertificateRequest = (item: Omit<CertificateRequest, "id" | "status" | "createdAt">) => {
    const id = `CERT-2026-${200 + certificates.length + 1}`;
    const newReq: CertificateRequest = {
      ...item,
      id,
      status: "Pending",
      createdAt: new Date().toISOString().slice(0, 10),
    };
    const nextCerts = [newReq, ...certificates];
    const nextNotifs = pushNotification(
      item.phone,
      id,
      {
        en: `Certificate request ${id} (${item.type}) received by Gram Panchayat.`,
        te: `మీ సర్టిఫికేట్ అభ్యర్థన ${id} (${item.type}) గ్రామ పంచాయతీకి అందింది.`,
      },
      "WhatsApp"
    );
    setCertificates(nextCerts);
    syncServer({ certificates: nextCerts, notifications: nextNotifs });
    return id;
  };

  const updateCertificateStatus = (id: string, status: CertificateRequest["status"]) => {
    const target = certificates.find((c) => c.id === id);
    const nextCerts = certificates.map((c) => (c.id === id ? { ...c, status } : c));
    let nextNotifs = notifications;
    if (target) {
      nextNotifs = pushNotification(
        target.phone,
        id,
        {
          en: `Certificate request ${id} is now ${status}.`,
          te: `మీ సర్టిఫికేట్ అభ్యర్థన ${id} ఇప్పుడు ${status} స్థితిలో ఉంది.`,
        },
        "SMS"
      );
    }
    setCertificates(nextCerts);
    syncServer({ certificates: nextCerts, notifications: nextNotifs });
  };

  const addNotice = (notice: Omit<NoticeItem, "id" | "date">) => {
    const newNotice: NoticeItem = {
      ...notice,
      id: `NTC-${Date.now().toString().slice(-4)}`,
      date: new Date().toISOString().slice(0, 10),
    };
    const nextNotices = [newNotice, ...notices];
    setNotices(nextNotices);
    syncServer({ notices: nextNotices });
  };

  const deleteNotice = (id: string) => {
    const nextNotices = notices.filter((n) => n.id !== id);
    setNotices(nextNotices);
    syncServer({ notices: nextNotices });
  };

  const addWork = (work: Omit<WorkItem, "id">) => {
    const newWork: WorkItem = {
      ...work,
      id: `WRK-2026-0${works.length + 1}`,
    };
    const nextWorks = [newWork, ...works];
    setWorks(nextWorks);
    syncServer({ works: nextWorks });
  };

  const updateWorkProgress = (
    id: string,
    progress: number,
    spentAmount: number,
    status: WorkItem["status"]
  ) => {
    const nextWorks = works.map((w) =>
      w.id === id ? { ...w, progress, spentAmount, status } : w
    );
    setWorks(nextWorks);
    syncServer({ works: nextWorks });
  };

  const addMeeting = (meeting: Omit<GramSabhaMeeting, "id">) => {
    const newMeeting: GramSabhaMeeting = {
      ...meeting,
      id: `GS-2026-0${meetings.length + 1}`,
    };
    const nextMeetings = [newMeeting, ...meetings];
    setMeetings(nextMeetings);
    syncServer({ meetings: nextMeetings });
  };

  const gpOfficers = getOfficersForPanchayat(selectedGp);

  return (
    <PanchayatContext.Provider
      value={{
        lang,
        toggleLang,
        t: translations[lang],
        selectedGp,
        setSelectedGp,
        gpOfficers,
        notices,
        schemes,
        works,
        grievances,
        certificates,
        meetings,
        notifications,
        isAdmin,
        loginAdmin,
        logoutAdmin,
        addGrievance,
        updateGrievanceStatus,
        addCertificateRequest,
        updateCertificateStatus,
        addNotice,
        deleteNotice,
        addWork,
        updateWorkProgress,
        addMeeting,
      }}
    >
      {children}
    </PanchayatContext.Provider>
  );
}

export function usePanchayat() {
  const ctx = useContext(PanchayatContext);
  if (!ctx) throw new Error("usePanchayat must be used inside PanchayatProvider");
  return ctx;
}
