"use client";

export interface AdvisoryDeliverable {
  id: string;
  title: string;
  isCompleted: boolean;
  dueDate?: string;
  submittedAt?: string;
  fileUrl?: string;
}

export interface AdvisoryMandate {
  id: string;
  consultantId?: string;
  clientName: string;
  clientEmail?: string;
  startupName: string;
  sector: string;
  mandateTitle: string;
  scope: string;
  feeType: "FIXED_RETAINER" | "MILESTONE_FEE" | "HOURLY";
  feeAmount: number;
  status: "IN_PROGRESS" | "UNDER_REVIEW" | "COMPLETED";
  progressPercent: number;
  startDate: string;
  dueDate: string;
  deliverables: AdvisoryDeliverable[];
}

export interface DiligenceAssessment {
  dealSlug: string;
  score: number;
  verdict: "INVESTOR_READY" | "FAVORABLE" | "NEUTRAL" | "ACTION_REQUIRED";
  strengths: string[];
  risks: string[];
  notes: string;
  checklist: Record<string, boolean>;
  updatedAt: string;
}

export interface AdvisoryReport {
  id: string;
  title: string;
  clientOrDeal: string;
  reportType: "DILIGENCE_MEMO" | "VALUATION_AUDIT" | "CAP_TABLE_REVIEW" | "ESG_ASSESSMENT";
  generatedDate: string;
  status: "FINALIZED" | "DRAFT";
  fileSize: string;
}

const DEFAULT_MANDATES: AdvisoryMandate[] = [
  {
    id: "man-1",
    clientName: "Tariqul Islam",
    clientEmail: "tariqul@apexfintech.io",
    startupName: "Apex FinTech Core Banking",
    sector: "FinTech",
    mandateTitle: "Series A Diligence & Cap Table Restructuring",
    scope: "Restructure institutional ESOP allocation, build cross-border remittance sensitivity model, and prepare virtual data room for institutional lead VC.",
    feeType: "FIXED_RETAINER",
    feeAmount: 4500,
    status: "IN_PROGRESS",
    progressPercent: 75,
    startDate: "2026-09-15",
    dueDate: "2026-11-20",
    deliverables: [
      { id: "del-1", title: "Institutional Cap Table Dilution Model", isCompleted: true, submittedAt: "2026-10-04" },
      { id: "del-2", title: "Unit Economics & LTV/CAC Audit", isCompleted: true, submittedAt: "2026-10-18" },
      { id: "del-3", title: "Regulatory Central Bank Compliance Memo", isCompleted: true, submittedAt: "2026-10-29" },
      { id: "del-4", title: "Final Investment Committee Presentation Deck", isCompleted: false, dueDate: "2026-11-15" },
    ],
  },
  {
    id: "man-2",
    clientName: "Farhana Rahman",
    clientEmail: "farhana@solargrid.io",
    startupName: "SolarGrid Bangladesh Ltd",
    sector: "Clean Energy",
    mandateTitle: "Commercial PPA Valuation & ESG Ledger Audit",
    scope: "Audit 12MW solar array commercial power purchase agreements and build greenhouse gas abatement credit audit methodology for climate funds.",
    feeType: "MILESTONE_FEE",
    feeAmount: 6000,
    status: "IN_PROGRESS",
    progressPercent: 60,
    startDate: "2026-10-01",
    dueDate: "2026-12-05",
    deliverables: [
      { id: "del-5", title: "PPA Tariff & Revenue Projections Audit", isCompleted: true, submittedAt: "2026-10-14" },
      { id: "del-6", title: "Carbon Offset Verification Framework", isCompleted: true, submittedAt: "2026-10-28" },
      { id: "del-7", title: "Substation Battery Storage Capex Model", isCompleted: false, dueDate: "2026-11-22" },
    ],
  },
  {
    id: "man-3",
    clientName: "Mahmudul Hasan",
    clientEmail: "mahmud@cropsense.ai",
    startupName: "CropSense AI Precision Farming",
    sector: "AgriTech",
    mandateTitle: "Hyperspectral Drone Commercial Readiness",
    scope: "Review satellite telemetry diagnostic accuracy benchmarks and structure B2B cooperative distributor revenue-sharing agreements.",
    feeType: "FIXED_RETAINER",
    feeAmount: 3500,
    status: "UNDER_REVIEW",
    progressPercent: 90,
    startDate: "2026-09-01",
    dueDate: "2026-11-10",
    deliverables: [
      { id: "del-8", title: "Satellite AI Diagnostic Efficacy Audit", isCompleted: true, submittedAt: "2026-09-25" },
      { id: "del-9", title: "Cooperative Dealer Distribution Agreement", isCompleted: true, submittedAt: "2026-10-20" },
      { id: "del-10", title: "Farmer Churn & Seasonal Retention Analysis", isCompleted: true, submittedAt: "2026-10-31" },
    ],
  },
  {
    id: "man-4",
    clientName: "DevOps Enterprise Leads",
    clientEmail: "founder@cloudflow.io",
    startupName: "CloudFlow DevOps Automation",
    sector: "SaaS",
    mandateTitle: "SOC 2 Type II Readiness & SaaS Metrics Audit",
    scope: "Audit AWS/GCP cost telemetry engine and certify enterprise SLA guardrails for tier-1 US customers.",
    feeType: "FIXED_RETAINER",
    feeAmount: 4000,
    status: "COMPLETED",
    progressPercent: 100,
    startDate: "2026-08-10",
    dueDate: "2026-10-25",
    deliverables: [
      { id: "del-11", title: "Enterprise SLA Compliance Review", isCompleted: true, submittedAt: "2026-09-02" },
      { id: "del-12", title: "Kubernetes Rightsizing Savings Verification", isCompleted: true, submittedAt: "2026-09-28" },
      { id: "del-13", title: "SOC 2 Policy & Access Control Pack", isCompleted: true, submittedAt: "2026-10-24" },
    ],
  },
];

const DEFAULT_REPORTS: AdvisoryReport[] = [
  {
    id: "rep-1",
    title: "Apex FinTech Series A Diligence Memo & Cap Table Model",
    clientOrDeal: "Apex FinTech Core Banking API",
    reportType: "DILIGENCE_MEMO",
    generatedDate: "2026-10-30",
    status: "FINALIZED",
    fileSize: "3.4 MB",
  },
  {
    id: "rep-2",
    title: "SolarGrid Bangladesh 12MW Technical PPA Audit Report",
    clientOrDeal: "SolarGrid Bangladesh Ltd",
    reportType: "VALUATION_AUDIT",
    generatedDate: "2026-10-28",
    status: "FINALIZED",
    fileSize: "5.8 MB",
  },
  {
    id: "rep-3",
    title: "CropSense Precision Agriculture Satellite Telemetry Benchmark",
    clientOrDeal: "CropSense AI Precision Farming",
    reportType: "ESG_ASSESSMENT",
    generatedDate: "2026-10-21",
    status: "FINALIZED",
    fileSize: "2.1 MB",
  },
  {
    id: "rep-4",
    title: "CloudFlow Enterprise Cloud Waste Reduction Verification",
    clientOrDeal: "CloudFlow DevOps Automation Engine",
    reportType: "CAP_TABLE_REVIEW",
    generatedDate: "2026-10-15",
    status: "FINALIZED",
    fileSize: "1.9 MB",
  },
];

const STORAGE_KEYS = {
  MANDATES: "investra_consultant_mandates",
  ASSESSMENTS: "investra_consultant_deal_assessments",
  REPORTS: "investra_consultant_reports",
};

export const consultantWorkspaceStore = {
  getMandates(): AdvisoryMandate[] {
    if (typeof window === "undefined") return DEFAULT_MANDATES;
    const stored = localStorage.getItem(STORAGE_KEYS.MANDATES);
    if (!stored) {
      localStorage.setItem(STORAGE_KEYS.MANDATES, JSON.stringify(DEFAULT_MANDATES));
      return DEFAULT_MANDATES;
    }
    try {
      return JSON.parse(stored);
    } catch {
      return DEFAULT_MANDATES;
    }
  },

  saveMandate(mandate: Omit<AdvisoryMandate, "id"> & { id?: string }): AdvisoryMandate {
    const list = this.getMandates();
    const newMandate: AdvisoryMandate = {
      ...mandate,
      id: mandate.id || `man-${Date.now()}`,
    };
    const index = list.findIndex((m) => m.id === newMandate.id);
    let updated: AdvisoryMandate[];
    if (index >= 0) {
      updated = [...list];
      updated[index] = newMandate;
    } else {
      updated = [newMandate, ...list];
    }
    if (typeof window !== "undefined") {
      localStorage.setItem(STORAGE_KEYS.MANDATES, JSON.stringify(updated));
    }
    return newMandate;
  },

  deleteMandate(id: string): void {
    const list = this.getMandates().filter((m) => m.id !== id);
    if (typeof window !== "undefined") {
      localStorage.setItem(STORAGE_KEYS.MANDATES, JSON.stringify(list));
    }
  },

  getAssessments(): Record<string, DiligenceAssessment> {
    if (typeof window === "undefined") return {};
    const stored = localStorage.getItem(STORAGE_KEYS.ASSESSMENTS);
    if (!stored) return {};
    try {
      return JSON.parse(stored);
    } catch {
      return {};
    }
  },

  saveAssessment(assessment: DiligenceAssessment): void {
    const map = this.getAssessments();
    map[assessment.dealSlug] = assessment;
    if (typeof window !== "undefined") {
      localStorage.setItem(STORAGE_KEYS.ASSESSMENTS, JSON.stringify(map));
    }
  },

  getReports(): AdvisoryReport[] {
    if (typeof window === "undefined") return DEFAULT_REPORTS;
    const stored = localStorage.getItem(STORAGE_KEYS.REPORTS);
    if (!stored) {
      localStorage.setItem(STORAGE_KEYS.REPORTS, JSON.stringify(DEFAULT_REPORTS));
      return DEFAULT_REPORTS;
    }
    try {
      return JSON.parse(stored);
    } catch {
      return DEFAULT_REPORTS;
    }
  },
};
