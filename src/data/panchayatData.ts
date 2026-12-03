export interface NoticeItem {
  id: string;
  date: string;
  urgent: boolean;
  category: "Gram Sabha" | "Water Supply" | "Tax" | "Health" | "General";
  title: { en: string; te: string };
  body: { en: string; te: string };
}

export interface SchemeItem {
  id: string;
  category: "Agriculture" | "Housing" | "Pension" | "Employment" | "Sanitation" | "Women & Child";
  name: { en: string; te: string };
  summary: { en: string; te: string };
  eligibility: { en: string; te: string };
  benefits: { en: string; te: string };
  howToApply: { en: string; te: string };
}

export interface WorkItem {
  id: string;
  ward: string;
  category: "Roads & Drains" | "Water Supply" | "Street Lights" | "Education & Health" | "Sanitation";
  title: { en: string; te: string };
  sanctionedAmount: number;
  spentAmount: number;
  progress: number;
  status: "Completed" | "In Progress" | "Sanctioned";
  contractor: string;
  startDate: string;
}

export interface GrievanceItem {
  id: string;
  citizenName: string;
  phone: string;
  district?: string;
  mandal?: string;
  panchayat?: string;
  village?: string;
  ward: string;
  category: string;
  description: string;
  photoUrl?: string;
  gpsLat?: number;
  gpsLng?: number;
  status: "Pending" | "In Progress" | "Resolved";
  createdAt: string;
  remark?: string;
}

export interface CertificateRequest {
  id: string;
  type: "Birth Certificate" | "Death Certificate" | "Residence Certificate" | "House Tax Receipt" | "Trade License";
  applicantName: string;
  phone: string;
  district?: string;
  mandal?: string;
  panchayat?: string;
  village?: string;
  ward: string;
  purpose: string;
  status: "Pending" | "Approved" | "Issued" | "Rejected";
  createdAt: string;
}

export const INITIAL_NOTICES: NoticeItem[] = [
  {
    id: "NTC-01",
    date: "2026-12-05",
    urgent: true,
    category: "Gram Sabha",
    title: {
      en: "Special Gram Sabha Meeting on Annual Budget & MGNREGS Works",
      te: "వార్షిక బడ్జెట్ & ఉపాధి హామీ పనులపై ప్రత్యేక గ్రామ సభ సమావేశం",
    },
    body: {
      en: "All villagers are invited to attend the Gram Sabha at the Panchayat Bhavan on 10th Dec at 10:30 AM to review 2026-27 development proposals.",
      te: "2026-27 అభివృద్ధి ప్రతిపాదనలను సమీక్షించడానికి డిసెంబర్ 10న ఉదయం 10:30 గంటలకు పంచాయతీ భవనంలో జరిగే గ్రామ సభకు గ్రామస్తులందరూ హాజరు కావాలని కోరుతున్నాము.",
    },
  },
  {
    id: "NTC-02",
    date: "2026-12-02",
    urgent: false,
    category: "Water Supply",
    title: {
      en: "Overhead Tank Cleaning & Chlorination Schedule (Wards 1–4)",
      te: "ఓవర్‌హెడ్ ట్యాంక్ శుభ్రపరచడం & క్లోరినేషన్ షెడ్యూల్ (వార్డులు 1–4)",
    },
    body: {
      en: "Water supply in Wards 1 to 4 will be paused on Friday between 11:00 AM and 3:00 PM for routine tank maintenance.",
      te: "ట్యాంక్ నిర్వహణ కారణంగా శుక్రవారం ఉదయం 11:00 నుండి మధ్యాహ్నం 3:00 గంటల వరకు వార్డులు 1 నుండి 4 వరకు నీటి సరఫరా నిలిపివేయబడుతుంది.",
    },
  },
  {
    id: "NTC-03",
    date: "2026-11-28",
    urgent: false,
    category: "Tax",
    title: {
      en: "House Tax & Water Cess Early Payment Rebate (5% Discount)",
      te: "ఇంటి పన్ను & నీటి పన్ను ముందస్తు చెల్లింపుపై 5% రాయితీ",
    },
    body: {
      en: "Citizens paying annual house tax before December 31st are eligible for a 5% rebate at the Panchayat e-Counter.",
      te: "డిసెంబర్ 31 లోపు వార్షిక ఇంటి పన్ను చెల్లించే పౌరులకు పంచాయతీ ఇ-కౌంటర్ వద్ద 5% రాయితీ వర్తిస్తుంది.",
    },
  },
  {
    id: "NTC-04",
    date: "2026-11-22",
    urgent: false,
    category: "Health",
    title: {
      en: "Free Eye & General Health Checkup Camp at ZPHS Grounds",
      te: "జడ్పీహెచ్ఎస్ మైదానంలో ఉచిత కంటి & సాధారణ ఆరోగ్య శిబిరం",
    },
    body: {
      en: "District Health Department & Palle Pragathi GP are organizing a free medical camp this Sunday from 9:00 AM to 2:00 PM.",
      te: "జిల్లా వైద్య శాఖ మరియు పల్లె ప్రగతి గ్రామ పంచాయతీ ఆధ్వర్యంలో ఈ ఆదివారం ఉదయం 9:00 నుండి మధ్యాహ్నం 2:00 వరకు ఉచిత వైద్య శిబిరం నిర్వహించబడుతుంది.",
    },
  },
];

export const INITIAL_SCHEMES: SchemeItem[] = [
  {
    id: "SCH-01",
    category: "Agriculture",
    name: {
      en: "Rythu Bharosa / PM-KISAN Crop Investment Support",
      te: "రైతు భరోసా / పీఎం-కిసాన్ పంట పెట్టుబడి సహాయం",
    },
    summary: {
      en: "Direct financial assistance per acre to support seasonal seed, fertilizer, and cultivation expenses.",
      te: "విత్తనాలు, ఎరువులు మరియు సాగు ఖర్చుల కోసం ఎకరాకు నేరుగా ఆర్థిక సహాయం.",
    },
    eligibility: {
      en: "Small and marginal farmers holding valid Pattadar Passbook in the Gram Panchayat.",
      te: "గ్రామ పంచాయతీలో చెల్లుబాటు అయ్యే పట్టాదార్ పాస్‌బుక్ ఉన్న చిన్న మరియు సన్నకారు రైతులు.",
    },
    benefits: {
      en: "₹12,000 – ₹15,000 per acre annually via Direct Benefit Transfer (DBT).",
      te: "డిబిటి ద్వారా ఏటా ఎకరాకు ₹12,000 – ₹15,000 ఆర్థిక సహాయం.",
    },
    howToApply: {
      en: "Submit Aadhaar, Passbook & Bank details to the Village Agriculture Extension Officer (AEO).",
      te: "ఆధార్, పాస్‌బుక్ మరియు బ్యాంక్ వివరాలను గ్రామ వ్యవసాయ విస్తరణ అధికారి (AEO)కి సమర్పించండి.",
    },
  },
  {
    id: "SCH-02",
    category: "Housing",
    name: {
      en: "Indiramma Indlu / PMAY-G Rural Housing Scheme",
      te: "ఇందిరమ్మ ఇండ్లు / పీఎంఏవై-జి గ్రామీణ గృహ నిర్మాణ పథకం",
    },
    summary: {
      en: "Financial grant for constructing pucca houses for houseless and kutcha-house families.",
      te: "ఇల్లు లేని మరియు కచ్చా ఇళ్లలో నివసించే కుటుంబాలకు పక్కా ఇళ్ల నిర్మాణానికి ఆర్థిక సహాయం.",
    },
    eligibility: {
      en: "BPL families without a pucca house, verified during Gram Sabha survey.",
      te: "గ్రామ సభ సర్వేలో ధృవీకరించబడిన పక్కా ఇల్లు లేని బిపిఎల్ కుటుంబాలు.",
    },
    benefits: {
      en: "Up to ₹5,00,000 assistance released in 4 construction stages.",
      te: "నిర్మాణ దశల వారీగా 4 విడతలలో ₹5,00,000 వరకు ఆర్థిక సహాయం.",
    },
    howToApply: {
      en: "Apply at the Gram Panchayat Office with Ration Card, Aadhaar, and site documents.",
      te: "రేషన్ కార్డు, ఆధార్ మరియు స్థల పత్రాలతో గ్రామ పంచాయతీ కార్యాలయంలో దరఖాస్తు చేసుకోండి.",
    },
  },
  {
    id: "SCH-03",
    category: "Employment",
    name: {
      en: "MGNREGS Rural Wage Employment Guarantee",
      te: "మహాత్మా గాంధీ జాతీయ గ్రామీణ ఉపాధి హామీ పథకం",
    },
    summary: {
      en: "Guarantees 100 days of unskilled wage employment per financial year to rural households.",
      te: "గ్రామీణ కుటుంబాలకు ఆర్థిక సంవత్సరంలో 100 రోజుల వేతన ఉపాధి హామీ.",
    },
    eligibility: {
      en: "Adult members of any rural household willing to do unskilled manual work.",
      te: "శారీరక శ్రమ చేయడానికి సిద్ధంగా ఉన్న గ్రామీణ కుటుంబంలోని వయోజన సభ్యులు.",
    },
    benefits: {
      en: "Daily wage credited directly to bank/post office account within 15 days.",
      te: "15 రోజుల్లోగా బ్యాంక్/పోస్టాఫీసు ఖాతాలో రోజువారీ వేతనం జమ.",
    },
    howToApply: {
      en: "Request a Job Card from the Panchayat Field Assistant.",
      te: "పంచాయతీ ఫీల్డ్ అసిస్టెంట్ నుండి జాబ్ కార్డ్ కోసం దరఖాస్తు చేసుకోండి.",
    },
  },
  {
    id: "SCH-04",
    category: "Pension",
    name: {
      en: "Cheyutha / Aasara Social Security Pensions",
      te: "చేయూత / ఆసరా సామాజిక భద్రతా పెన్షన్లు",
    },
    summary: {
      en: "Monthly financial pension for senior citizens, widows, differently-abled, and single women.",
      te: "వృద్ధులు, వితంతువులు, దివ్యాంగులు మరియు ఒంటరి మహిళలకు నెలవారీ ఆర్థిక పెన్షన్.",
    },
    eligibility: {
      en: "Age 57+ (elderly), certified disability (40%+), or widowed/single women in BPL households.",
      te: "57+ సంవత్సరాలు నిండిన వృద్ధులు, 40%+ దివ్యాంగులు లేదా బిపిఎల్ కుటుంబాలలోని వితంతువులు.",
    },
    benefits: {
      en: "₹2,016 to ₹4,016 monthly pension credited directly to beneficiary account.",
      te: "లబ్ధిదారుని ఖాతాలో నెలకు ₹2,016 నుండి ₹4,016 వరకు పెన్షన్ జమ.",
    },
    howToApply: {
      en: "Submit application with Aadhaar, age/disability proof at MeeSeva or GP Office.",
      te: "మీసేవ లేదా గ్రామ పంచాయతీ కార్యాలయంలో ఆధార్, వయస్సు/వైకల్య ధృవీకరణ పత్రంతో దరఖాస్తు చేయండి.",
    },
  },
  {
    id: "SCH-05",
    category: "Sanitation",
    name: {
      en: "Swachh Bharat Mission (Gramin) – IHHL & Waste Management",
      te: "స్వచ్ఛ భారత్ మిషన్ (గ్రామీణ) – వ్యక్తిగత మరుగుదొడ్లు & వ్యర్థాల నిర్వహణ",
    },
    summary: {
      en: "Incentive for individual household latrines and daily door-to-door dry/wet waste collection.",
      te: "వ్యక్తిగత మరుగుదొడ్ల నిర్మాణానికి ప్రోత్సాహకం మరియు ఇంటింటికీ చెత్త సేకరణ.",
    },
    eligibility: {
      en: "Rural households without an existing sanitary toilet.",
      te: "ఇంట్లో మరుగుదొడ్డి సౌకర్యం లేని గ్రామీణ కుటుంబాలు.",
    },
    benefits: {
      en: "₹12,000 construction incentive + free Panchayat tractor waste collection.",
      te: "నిర్మాణానికి ₹12,000 ప్రోత్సాహకం + ఉచిత పంచాయతీ ట్రాక్టర్ చెత్త సేకరణ.",
    },
    howToApply: {
      en: "Register with the Panchayat Sanitation Coordinator or Ward Member.",
      te: "పంచాయతీ పారిశుధ్య సమన్వయకర్త లేదా వార్డు సభ్యుని వద్ద నమోదు చేసుకోండి.",
    },
  },
  {
    id: "SCH-06",
    category: "Women & Child",
    name: {
      en: "Mahila Shakti SHG Interest-Free Loans & Nutrition Support",
      te: "మహిళా శక్తి స్వయం సహాయక సంఘాల వడ్డీ లేని రుణాలు & పోషకాహారం",
    },
    summary: {
      en: "Empowering women self-help groups (SHGs) with bank linkage, micro-enterprise grants, and Anganwadi nutrition.",
      te: "మహిళా స్వయం సహాయక సంఘాలకు బ్యాంకు లింకేజీ, సూక్ష్మ వ్యాపార రుణాలు మరియు అంగన్‌వాడీ పోషకాహారం.",
    },
    eligibility: {
      en: "Registered Women SHG members residing in Palle Pragathi Gram Panchayats.",
      te: "పల్లె ప్రగతి గ్రామ పంచాయతీలలో నమోదైన మహిళా స్వయం సహాయక సంఘ సభ్యులు.",
    },
    benefits: {
      en: "Interest-free SHG loans up to ₹10 Lakhs per group + skill training.",
      te: "సంఘానికి ₹10 లక్షల వరకు వడ్డీ లేని రుణాలు + నైపుణ్య శిక్షణ.",
    },
    howToApply: {
      en: "Contact the Village Organization Assistant (VOA) at the Mahila Samakhya Bhavan.",
      te: "మహిళా సమాఖ్య భవనంలో గ్రామ సంఘం సహాయకురాలు (VOA)ని సంప్రదించండి.",
    },
  },
];

export const INITIAL_WORKS: WorkItem[] = [
  {
    id: "WRK-2026-01",
    ward: "Ward 2",
    category: "Roads & Drains",
    title: {
      en: "CC Road & Underground Drainage from Main Junction to SC Colony",
      te: "ప్రధాన కూడలి నుండి ఎస్సీ కాలనీ వరకు సీసీ రోడ్డు & భూగర్భ డ్రైనేజీ",
    },
    sanctionedAmount: 1450000,
    spentAmount: 1450000,
    progress: 100,
    status: "Completed",
    contractor: "Sri Sai Rural Infra",
    startDate: "2026-06-15",
  },
  {
    id: "WRK-2026-02",
    ward: "Ward 4",
    category: "Water Supply",
    title: {
      en: "Mission Bhagiratha Pipeline Extension & 40,000L Overhead Tank",
      te: "మిషన్ భగీరథ పైప్‌లైన్ విస్తరణ & 40,000 లీటర్ల ఓవర్‌హెడ్ ట్యాంక్",
    },
    sanctionedAmount: 1800000,
    spentAmount: 1350000,
    progress: 75,
    status: "In Progress",
    contractor: "Telangana Water Grid Works",
    startDate: "2026-08-10",
  },
  {
    id: "WRK-2026-03",
    ward: "All Wards",
    category: "Street Lights",
    title: {
      en: "Installation of 85 Solar LED Street Lights & Smart Timers",
      te: "85 సోలార్ ఎల్‌ఈడీ వీధి దీపాలు & స్మార్ట్ టైమర్ల ఏర్పాటు",
    },
    sanctionedAmount: 680000,
    spentAmount: 544000,
    progress: 80,
    status: "In Progress",
    contractor: "GreenVolt Energy Solutions",
    startDate: "2026-09-01",
  },
  {
    id: "WRK-2026-04",
    ward: "Ward 1",
    category: "Education & Health",
    title: {
      en: "ZPHS Digital Classroom & Compound Wall Renovation",
      te: "జడ్పీహెచ్ఎస్ డిజిటల్ తరగతి గది & ప్రహరీ గోడ ఆధునీకరణ",
    },
    sanctionedAmount: 920000,
    spentAmount: 920000,
    progress: 100,
    status: "Completed",
    contractor: "Panchayat Engineering Wing",
    startDate: "2026-05-20",
  },
  {
    id: "WRK-2026-05",
    ward: "Ward 5",
    category: "Sanitation",
    title: {
      en: "Segregation Shed & Vermicompost Unit Upgrade (Swachhata Complex)",
      te: "చెత్త వేర్పాటు షెడ్ & వర్మీకంపోస్ట్ యూనిట్ అప్‌గ్రేడ్",
    },
    sanctionedAmount: 550000,
    spentAmount: 110000,
    progress: 20,
    status: "In Progress",
    contractor: "Mana GP Works Committee",
    startDate: "2026-11-05",
  },
  {
    id: "WRK-2026-06",
    ward: "Ward 3",
    category: "Roads & Drains",
    title: {
      en: "BT Road Resurfacing near Rythu Vedika & Anganwadi Center",
      te: "రైతు వేదిక & అంగన్‌వాడీ కేంద్రం వద్ద బీటీ రోడ్డు పునరుద్ధరణ",
    },
    sanctionedAmount: 1100000,
    spentAmount: 0,
    progress: 0,
    status: "Sanctioned",
    contractor: "Pending Tender",
    startDate: "2026-12-20",
  },
];

export const INITIAL_GRIEVANCES: GrievanceItem[] = [
  {
    id: "GRV-2026-101",
    citizenName: "Ramesh Goud",
    phone: "9848012345",
    ward: "Ward 3",
    category: "Street Lights",
    description: "3 LED street lights near Hanuman Temple lane have not been working for 4 days.",
    status: "Resolved",
    createdAt: "2026-11-24",
    remark: "Replaced faulty timer switch and 2 bulbs on 26-Nov.",
  },
  {
    id: "GRV-2026-102",
    citizenName: "Lakshmi Narayana",
    phone: "9912345678",
    ward: "Ward 2",
    category: "Water Supply",
    description: "Low water pressure in the morning supply near School Road.",
    status: "In Progress",
    createdAt: "2026-11-30",
    remark: "Lineman inspecting gate valve leakage.",
  },
  {
    id: "GRV-2026-103",
    citizenName: "Padma Kumari",
    phone: "9440112233",
    ward: "Ward 5",
    category: "Sanitation & Drainage",
    description: "Open drain needs desilting before winter rains near Anganwadi.",
    status: "Pending",
    createdAt: "2026-12-02",
  },
];

export const INITIAL_CERTIFICATES: CertificateRequest[] = [
  {
    id: "CERT-2026-201",
    type: "Residence Certificate",
    applicantName: "Srinivas Rao",
    phone: "9849055443",
    ward: "Ward 1",
    purpose: "College scholarship verification",
    status: "Issued",
    createdAt: "2026-11-26",
  },
  {
    id: "CERT-2026-202",
    type: "Birth Certificate",
    applicantName: "Kavitha Reddy",
    phone: "9701234567",
    ward: "Ward 4",
    purpose: "School admission for daughter",
    status: "Pending",
    createdAt: "2026-12-01",
  },
];

export const LEADERSHIP = [
  {
    role: { en: "Sarpanch", te: "సర్పంచ్" },
    name: { en: "Smt. Anitha Devi", te: "శ్రీమతి అనితా దేవి" },
    ward: { en: "Gram Panchayat Head", te: "గ్రామ పంచాయతీ అధ్యక్షులు" },
    phone: "+91 98480 22110",
  },
  {
    role: { en: "Upa-Sarpanch", te: "ఉప-సర్పంచ్" },
    name: { en: "Sri Venkat Reddy", te: "శ్రీ వెంకట్ రెడ్డి" },
    ward: { en: "Ward 2 Representative", te: "వార్డు 2 ప్రతినిధి" },
    phone: "+91 98480 22111",
  },
  {
    role: { en: "Panchayat Secretary", te: "పంచాయతీ కార్యదర్శి" },
    name: { en: "Sri K. Prabhakar", te: "శ్రీ కె. ప్రభాకర్" },
    ward: { en: "Administrative Officer", te: "పరిపాలనా అధికారి" },
    phone: "+91 98480 22112",
  },
  {
    role: { en: "Sanitation & Water Lead", te: "పారిశుధ్య & నీటి విభాగం" },
    name: { en: "Sri M. Raju", te: "శ్రీ ఎం. రాజు" },
    ward: { en: "GP Technical Assistant", te: "జీపీ టెక్నికల్ అసిస్టెంట్" },
    phone: "+91 98480 22113",
  },
];

export const SACHIVALAYAM_STAFF = [
  {
    role: { en: "Panchayat Secretary", te: "పంచాయతీ కార్యదర్శి" },
    name: { en: "Sri K. Prabhakar", te: "శ్రీ కె. ప్రభాకర్" },
    dept: { en: "Administration & Certificates", te: "పరిపాలన & ధృవీకరణ పత్రాలు" },
    phone: "+91 98480 22112",
  },
  {
    role: { en: "Digital Assistant", te: "డిజిటల్ అసిస్టెంట్" },
    name: { en: "Smt. Sowmya Reddy", te: "శ్రీమతి సౌమ్య రెడ్డి" },
    dept: { en: "e-Services & Citizen Applications", te: "ఇ-సేవలు & పౌర దరఖాస్తులు" },
    phone: "+91 98480 22114",
  },
  {
    role: { en: "Engineering Assistant", te: "ఇంజనీరింగ్ అసిస్టెంట్" },
    name: { en: "Sri Harish Babu", te: "శ్రీ హరీష్ బాబు" },
    dept: { en: "Roads, Drains & GPDP Works", te: "రోడ్లు, డ్రైనేజీ & GPDP పనులు" },
    phone: "+91 98480 22115",
  },
  {
    role: { en: "Village Revenue Officer (VRO)", te: "గ్రామ రెవెన్యూ అధికారి (VRO)" },
    name: { en: "Sri Narasimha Rao", te: "శ్రీ నరసింహారావు" },
    dept: { en: "Land Records & House Tax", te: "భూ రికార్డులు & ఇంటి పన్ను" },
    phone: "+91 98480 22116",
  },
  {
    role: { en: "ANM / Health Worker", te: "ఏఎన్ఎం / ఆరోగ్య కార్యకర్త" },
    name: { en: "Smt. Padmavathi", te: "శ్రీమతి పద్మావతి" },
    dept: { en: "Maternal & Child Health", te: "మాతా శిశు ఆరోగ్యం" },
    phone: "+91 98480 22117",
  },
  {
    role: { en: "Village Agriculture Assistant", te: "గ్రామ వ్యవసాయ సహాయకులు" },
    name: { en: "Sri Ramesh Naik", te: "శ్రీ రమేష్ నాయక్" },
    dept: { en: "Rythu Bharosa & Seeds", te: "రైతు భరోసా & విత్తనాలు" },
    phone: "+91 98480 22118",
  },
  {
    role: { en: "Electricity Lineman", te: "విద్యుత్ లైన్‌మన్" },
    name: { en: "Sri Srinivasulu", te: "శ్రీ శ్రీనివాసులు" },
    dept: { en: "Street Lights & Power Supply", te: "వీధి దీపాలు & విద్యుత్ సరఫరా" },
    phone: "+91 98480 22119",
  },
];

export const VILLAGE_FACILITIES = [
  {
    type: { en: "Grama Sachivalayam", te: "గ్రామ సచివాలయం" },
    name: { en: "Palle Pragathi Sachivalayam Bhavan", te: "పల్లె ప్రగతి సచివాలయ భవనం" },
    hours: { en: "Mon–Sat, 10:00 AM – 5:00 PM", te: "సోమ–శని, ఉ. 10:00 – సా. 5:00" },
    location: { en: "Main Road, Ward 1", te: "ప్రధాన రహదారి, వార్డు 1" },
  },
  {
    type: { en: "Primary Health Sub-Center", te: "ప్రాథమిక ఆరోగ్య ఉప-కేంద్రం" },
    name: { en: "Village Health Clinic (YSR Health Clinic)", te: "గ్రామ ఆరోగ్య కేంద్రం" },
    hours: { en: "Mon–Sat, 9:00 AM – 4:00 PM", te: "సోమ–శని, ఉ. 9:00 – సా. 4:00" },
    location: { en: "Near ZPHS, Ward 2", te: "జడ్పీహెచ్ఎస్ వద్ద, వార్డు 2" },
  },
  {
    type: { en: "Rythu Bharosa Kendra (RBK)", te: "రైతు భరోసా కేంద్రం (RBK)" },
    name: { en: "Agri Input & Soil Testing Center", te: "వ్యవసాయ ఇన్‌పుట్ & భూసార పరీక్షా కేంద్రం" },
    hours: { en: "Mon–Sat, 9:30 AM – 5:00 PM", te: "సోమ–శని, ఉ. 9:30 – సా. 5:00" },
    location: { en: "Panchayat Tank Road, Ward 3", te: "చెరువు రోడ్డు, వార్డు 3" },
  },
  {
    type: { en: "Fair Price (Ration) Shop", te: "రేషన్ దుకాణం" },
    name: { en: "FP Shop No. 14 (PDS)", te: "చౌక ధరల దుకాణం నం. 14" },
    hours: { en: "1st–15th of Month, 8:00 AM – 12:00 PM", te: "నెల 1–15 తేదీలు, ఉ. 8:00 – మ. 12:00" },
    location: { en: "Temple Street, Ward 4", te: "గుడి వీధి, వార్డు 4" },
  },
];
