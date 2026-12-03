import fs from "fs";
import path from "path";
import {
  CertificateRequest,
  GrievanceItem,
  INITIAL_CERTIFICATES,
  INITIAL_GRIEVANCES,
  INITIAL_NOTICES,
  INITIAL_WORKS,
  NoticeItem,
  WorkItem,
} from "@/data/panchayatData";

export interface GramSabhaMeeting {
  id: string;
  date: string;
  time: string;
  venue: { en: string; te: string };
  title: { en: string; te: string };
  agenda: { en: string; te: string };
  status: "Upcoming" | "Completed";
  attendance?: number;
  resolutions?: { en: string; te: string };
}

export interface NotificationLog {
  id: string;
  recipientPhone: string;
  channel: "SMS" | "WhatsApp";
  refId: string;
  message: { en: string; te: string };
  sentAt: string;
}

export interface ImportedGpWork {
  workCode: string;
  title: { en: string; te: string };
  scheme: { en: string; te: string };
  estimatedCost: number;
  amountSpent: number;
  status: "Completed" | "Ongoing" | "Approved";
  geoTagged: boolean;
}

export interface GpOverrideData {
  gpName: string;
  updatedAt: string;
  sourceFile: string;
  works: ImportedGpWork[];
}

export interface PanchayatDbState {
  notices: NoticeItem[];
  works: WorkItem[];
  grievances: GrievanceItem[];
  certificates: CertificateRequest[];
  meetings: GramSabhaMeeting[];
  notifications: NotificationLog[];
  gpOverrides: Record<string, GpOverrideData>;
}

export const INITIAL_MEETINGS: GramSabhaMeeting[] = [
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

const DB_PATH = path.join(process.cwd(), ".data", "panchayat-db.json");

export function readServerDb(): PanchayatDbState {
  try {
    if (fs.existsSync(DB_PATH)) {
      const raw = fs.readFileSync(DB_PATH, "utf-8");
      const parsed = JSON.parse(raw);
      return {
        notices: parsed.notices ?? INITIAL_NOTICES,
        works: parsed.works ?? INITIAL_WORKS,
        grievances: parsed.grievances ?? INITIAL_GRIEVANCES,
        certificates: parsed.certificates ?? INITIAL_CERTIFICATES,
        meetings: parsed.meetings ?? INITIAL_MEETINGS,
        notifications: parsed.notifications ?? [],
        gpOverrides: parsed.gpOverrides ?? {},
      };
    }
  } catch {
    // fallback to defaults
  }
  return {
    notices: INITIAL_NOTICES,
    works: INITIAL_WORKS,
    grievances: INITIAL_GRIEVANCES,
    certificates: INITIAL_CERTIFICATES,
    meetings: INITIAL_MEETINGS,
    notifications: [],
    gpOverrides: {},
  };
}

export function writeServerDb(data: PanchayatDbState): void {
  try {
    fs.mkdirSync(path.dirname(DB_PATH), { recursive: true });
    fs.writeFileSync(DB_PATH, JSON.stringify(data, null, 2), "utf-8");
  } catch {
    // ignore read-only fs errors
  }
}
