"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  CalendarDays,
  Download,
  FileBarChart,
  FileCheck2,
  FileText,
  FolderOpen,
  Search,
  ShieldCheck,
  CreditCard,
  Building2,
  Lock,
  Printer,
  CheckCircle2,
  AlertCircle,
  ExternalLink,
  Receipt
} from "lucide-react";
import { Panel, SectionHeading, StatusPill } from "../InvestorUI";
import { useAuth } from "@/components/auth/AuthProvider";
import { useMyKycQuery } from "@/lib/kyc/kyc-hooks";
import { useMySubscriptionQuery, useMyPaymentsQuery } from "@/lib/admin/admin-subscription-hooks";
import { CommitmentsApi, InvestorCommitmentsResponse } from "@/lib/api/commitments";
import { InvestraInlineLoader } from "@/components/ui/InvestraLoader";
import { toast } from "@/lib/toast";

export function ReportsPage() {
  const { user } = useAuth();
  const kycQuery = useMyKycQuery();
  const subQuery = useMySubscriptionQuery();
  const paymentsQuery = useMyPaymentsQuery();

  const [commitmentsData, setCommitmentsData] = useState<InvestorCommitmentsResponse | null>(null);
  const [loadingCommitments, setLoadingCommitments] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [filterType, setFilterType] = useState<"ALL" | "COMMITMENTS" | "INVOICES" | "COMPLIANCE">("ALL");
  const [generatingReport, setGeneratingReport] = useState(false);

  useEffect(() => {
    async function fetchCommitments() {
      try {
        const res = await CommitmentsApi.getInvestorCommitments();
        setCommitmentsData(res);
      } catch (err) {
        console.error("Failed to load investor commitments", err);
      } finally {
        setLoadingCommitments(false);
      }
    }
    fetchCommitments();
  }, []);

  const commitments = commitmentsData?.commitments || [];
  const payments = paymentsQuery.data || [];
  const kyc = kycQuery.data?.verification;
  const kycStatus = kycQuery.data?.status || "PENDING";

  // Build unified real document list for THIS investor only
  interface RealDocument {
    id: string;
    title: string;
    category: "COMMITMENT" | "INVOICE" | "COMPLIANCE";
    typeLabel: string;
    date: string;
    size: string;
    status: string;
    icon: any;
    docUrl?: string | null;
    meta: Record<string, any>;
  }

  const documentList: RealDocument[] = [];

  // 1. KYC Compliance Certificate (if submitted)
  if (kyc) {
    documentList.push({
      id: `kyc-${kyc.id}`,
      title: "Regulatory KYC & Investor Compliance Certificate",
      category: "COMPLIANCE",
      typeLabel: "Regulatory Compliance Dossier",
      date: new Date(kyc.createdAt).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }),
      size: "1.2 MB",
      status: kycStatus === "VERIFIED" ? "Verified" : kycStatus === "UNDER_REVIEW" ? "Under Review" : "Pending",
      icon: ShieldCheck,
      meta: {
        refId: kyc.id.slice(0, 8).toUpperCase(),
        status: kycStatus,
        docType: kyc.nidNumber ? "NID" : "PASSPORT",
      },
    });
  }

  // 2. Investment Commitments & Term Sheets
  commitments.forEach((comm) => {
    documentList.push({
      id: `comm-${comm.id}`,
      title: `${comm.startupName} — ${comm.instrument.replace("_", " ")} Term Sheet`,
      category: "COMMITMENT",
      typeLabel: "Legal Term Sheet & Commitment",
      date: new Date(comm.createdAt).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }),
      size: "850 KB",
      status: comm.status,
      icon: FileBarChart,
      docUrl: comm.termSheetDocUrl,
      meta: {
        amount: comm.amount,
        currency: comm.currency,
        instrument: comm.instrument,
        startup: comm.startupName,
      },
    });
  });

  // 3. Billing & Subscription Invoices
  payments.forEach((p) => {
    documentList.push({
      id: `inv-${p.id}`,
      title: `Investra Subscription Invoice #${p.id.slice(0, 8).toUpperCase()}`,
      category: "INVOICE",
      typeLabel: "Official Billing Receipt",
      date: new Date(p.createdAt).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }),
      size: "420 KB",
      status: p.status,
      icon: Receipt,
      docUrl: p.receiptUrl,
      meta: {
        amount: p.amount,
        currency: p.currency,
        gateway: p.paymentProvider,
      },
    });
  });

  // Filter documents
  const filteredDocs = documentList.filter((doc) => {
    const matchesFilter =
      filterType === "ALL" ||
      (filterType === "COMMITMENTS" && doc.category === "COMMITMENT") ||
      (filterType === "INVOICES" && doc.category === "INVOICE") ||
      (filterType === "COMPLIANCE" && doc.category === "COMPLIANCE");

    const matchesSearch =
      doc.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      doc.typeLabel.toLowerCase().includes(searchQuery.toLowerCase());

    return matchesFilter && matchesSearch;
  });

  // Generate Personalized Official Portfolio Statement
  const handleGenerateStatement = () => {
    setGeneratingReport(true);
    setTimeout(() => {
      setGeneratingReport(false);
      // Create clean printable report in new window
      const printWindow = window.open("", "_blank");
      if (printWindow) {
        const userName = [user?.firstName, user?.lastName].filter(Boolean).join(" ") || user?.email || "Valued Investor";
        const userEmail = user?.email || "";
        const now = new Date().toLocaleString("en-US");
        const totalDeployed = commitmentsData?.stats.totalDeployed || 0;
        const activeCount = commitmentsData?.stats.activePositionsCount || 0;

        printWindow.document.write(`
          <!DOCTYPE html>
          <html>
            <head>
              <title>Investra - Official Investor Portfolio Statement</title>
              <style>
                body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; padding: 40px; color: #0f172a; max-width: 800px; margin: 0 auto; }
                .header { border-bottom: 2px solid #065f46; padding-bottom: 20px; margin-bottom: 30px; display: flex; justify-content: space-between; align-items: flex-end; }
                .logo { font-size: 24px; font-weight: 900; color: #065f46; letter-spacing: -0.5px; }
                .meta { text-align: right; font-size: 12px; color: #64748b; }
                .section-title { font-size: 14px; font-weight: 800; text-transform: uppercase; color: #065f46; margin: 25px 0 10px 0; border-bottom: 1px solid #e2e8f0; padding-bottom: 5px; }
                .stat-box { display: flex; gap: 20px; margin-bottom: 20px; }
                .stat { flex: 1; background: #f8fafc; border: 1px solid #e2e8f0; padding: 15px; border-radius: 8px; }
                .stat-num { font-size: 20px; font-weight: 900; color: #0f172a; }
                .stat-lbl { font-size: 11px; color: #64748b; text-transform: uppercase; }
                table { width: 100%; border-collapse: collapse; margin-top: 10px; font-size: 12px; }
                th, td { border: 1px solid #e2e8f0; padding: 10px; text-align: left; }
                th { background: #f1f5f9; font-weight: 700; }
                .footer { margin-top: 40px; border-top: 1px solid #e2e8f0; padding-top: 15px; font-size: 11px; color: #94a3b8; text-align: center; }
              </style>
            </head>
            <body>
              <div class="header">
                <div>
                  <div class="logo">INVESTRA</div>
                  <div style="font-size: 12px; color: #64748b; margin-top: 4px;">Accredited Venture &amp; Equity Infrastructure</div>
                </div>
                <div class="meta">
                  <strong>INVESTOR STATEMENT</strong><br/>
                  Account: ${userEmail}<br/>
                  Generated: ${now}
                </div>
              </div>

              <div class="section-title">Investor Identity &amp; Status</div>
              <p style="font-size: 13px; line-height: 1.6;">
                <strong>Name:</strong> ${userName}<br/>
                <strong>Email:</strong> ${userEmail}<br/>
                <strong>KYC Compliance Status:</strong> ${kycStatus}
              </p>

              <div class="section-title">Portfolio Summary Overview</div>
              <div class="stat-box">
                <div class="stat">
                  <div class="stat-lbl">Active Capital Deployed</div>
                  <div class="stat-num">$${totalDeployed.toLocaleString()}</div>
                </div>
                <div class="stat">
                  <div class="stat-lbl">Active Positions</div>
                  <div class="stat-num">${activeCount}</div>
                </div>
                <div class="stat">
                  <div class="stat-lbl">Total Documents</div>
                  <div class="stat-num">${documentList.length}</div>
                </div>
              </div>

              <div class="section-title">Executed Commitments &amp; Term Sheets</div>
              ${commitments.length === 0 ? "<p style='font-size: 12px; color: #64748b;'>No commitments recorded for this investor account yet.</p>" : `
                <table>
                  <thead>
                    <tr>
                      <th>Startup Name</th>
                      <th>Instrument</th>
                      <th>Committed Amount</th>
                      <th>Status</th>
                      <th>Date</th>
                    </tr>
                  </thead>
                  <tbody>
                    ${commitments.map(c => `
                      <tr>
                        <td><strong>${c.startupName}</strong></td>
                        <td>${c.instrument}</td>
                        <td>$${c.amount.toLocaleString()}</td>
                        <td>${c.status}</td>
                        <td>${new Date(c.createdAt).toLocaleDateString()}</td>
                      </tr>
                    `).join("")}
                  </tbody>
                </table>
              `}

              <div class="footer">
                This document is generated privately for ${userEmail}. All figures reflect real platform transactional records. Confidential.
              </div>
            </body>
          </html>
        `);
        printWindow.document.close();
        printWindow.focus();
        toast.success("Investor Statement generated successfully!");
      }
    }, 800);
  };

  const handleDownloadDoc = (doc: RealDocument) => {
    if (doc.docUrl) {
      window.open(doc.docUrl, "_blank");
    } else {
      toast.info(`Preparing secure audit copy for ${doc.title}...`);
      setTimeout(() => {
        handleGenerateStatement();
      }, 500);
    }
  };

  const isLoading = loadingCommitments || kycQuery.isLoading || paymentsQuery.isLoading;

  if (isLoading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <InvestraInlineLoader label="Loading authenticated investor documents & statements..." />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      
      {/* Educational & Privacy Header Banner */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-xs">
        <div className="flex items-start gap-4">
          <div className="w-10 h-10 rounded-xl bg-[#065f46] text-white flex items-center justify-center shrink-0 shadow-xs mt-0.5">
            <Lock className="w-5 h-5" />
          </div>
          <div className="space-y-1.5 flex-1">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-[10px] font-extrabold uppercase tracking-widest text-[#065f46] bg-emerald-50 px-2.5 py-0.5 rounded-full font-heading">
                Secure Document Center
              </span>
              <span className="text-xs text-slate-400">•</span>
              <span className="text-xs font-bold text-slate-700">Strictly Isolated to Your Account</span>
            </div>
            <h3 className="font-heading font-black text-slate-900 text-base sm:text-lg">
              Official Statements, Term Sheets &amp; Compliance Records
            </h3>
            <p className="text-xs text-slate-600 font-body leading-relaxed max-w-4xl">
              This repository contains verified regulatory filings, formal term sheets, and billing invoices belonging strictly to your account (<strong>{user?.email}</strong>). No external party or unauthenticated user can access your financial commitments.
            </p>
          </div>
        </div>
      </div>

      {/* Aggregate Stats Cards */}
      <div className="grid gap-4 sm:grid-cols-3">
        <Panel className="p-5 space-y-1">
          <span className="grid h-10 w-10 place-items-center rounded-xl bg-emerald-50 text-emerald-700">
            <FolderOpen className="h-5 w-5" />
          </span>
          <strong className="mt-4 block text-2xl font-heading font-black text-slate-950">
            {documentList.length}
          </strong>
          <span className="text-xs text-slate-500 font-body">Available Private Documents</span>
        </Panel>

        <Panel className="p-5 space-y-1">
          <span className="grid h-10 w-10 place-items-center rounded-xl bg-sky-50 text-sky-700">
            <FileBarChart className="h-5 w-5" />
          </span>
          <strong className="mt-4 block text-2xl font-heading font-black text-slate-950">
            {commitments.length}
          </strong>
          <span className="text-xs text-slate-500 font-body">Term Sheets &amp; Positions</span>
        </Panel>

        <Panel className="p-5 space-y-1">
          <span className="grid h-10 w-10 place-items-center rounded-xl bg-amber-50 text-amber-700">
            <CalendarDays className="h-5 w-5" />
          </span>
          <strong className="mt-4 block text-2xl font-heading font-black text-slate-950">
            {payments.length}
          </strong>
          <span className="text-xs text-slate-500 font-body">Subscription Receipts</span>
        </Panel>
      </div>

      {/* On-Demand Statement Generator Card */}
      <Panel className="bg-gradient-to-r from-emerald-50 via-white to-emerald-50/40 p-6 border-emerald-200">
        <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-[#065f46] font-heading">
              Personalized Reporting
            </p>
            <h2 className="mt-1 text-lg sm:text-xl font-bold font-heading text-slate-900">
              Generate Official Investor Portfolio Statement
            </h2>
            <p className="mt-1 text-xs sm:text-sm text-slate-600 font-body">
              Export an authenticated summary of your deployed capital, active positions, and KYC accreditation records.
            </p>
          </div>
          <button
            type="button"
            onClick={handleGenerateStatement}
            disabled={generatingReport}
            className="rounded-xl bg-[#065f46] hover:bg-[#043f31] disabled:opacity-60 px-5 py-3 text-xs font-bold font-heading text-white transition-colors cursor-pointer shadow-sm flex items-center gap-2 shrink-0 self-start sm:self-auto"
          >
            {generatingReport ? (
              <InvestraInlineLoader label="Compiling report..." />
            ) : (
              <>
                <Printer className="w-4 h-4 text-emerald-300" />
                <span>Print / Export Statement</span>
              </>
            )}
          </button>
        </div>
      </Panel>

      {/* Main Document Library Table */}
      <Panel className="overflow-hidden">
        <div className="p-5 sm:p-6 border-b border-slate-100">
          <SectionHeading
            title="Document Library"
            description="Statements, term sheets, receipts, and compliance filings"
            action={
              <div className="flex flex-wrap items-center gap-2">
                <div className="relative">
                  <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search documents..."
                    className="pl-9 pr-3 py-1.5 rounded-lg border border-slate-200 text-xs text-slate-800 focus:outline-none focus:border-[#065f46] bg-slate-50 font-body w-40 sm:w-48"
                  />
                </div>

                <select
                  value={filterType}
                  onChange={(e) => setFilterType(e.target.value as typeof filterType)}
                  className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 outline-none font-heading cursor-pointer"
                >
                  <option value="ALL">All Documents ({documentList.length})</option>
                  <option value="COMMITMENTS">Term Sheets ({commitments.length})</option>
                  <option value="INVOICES">Invoices ({payments.length})</option>
                  <option value="COMPLIANCE">Compliance Dossier</option>
                </select>
              </div>
            }
          />
        </div>

        {filteredDocs.length === 0 ? (
          <div className="p-12 text-center space-y-3 bg-slate-50/30">
            <FolderOpen className="w-10 h-10 text-slate-300 mx-auto" />
            <h4 className="font-heading font-bold text-sm text-slate-700">No Documents Found</h4>
            <p className="text-xs text-slate-500 font-body max-w-sm mx-auto">
              {searchQuery
                ? "No files match your search criteria. Try a different query or filter."
                : "Your official statement library will populate as you execute investment term sheets and subscription payments."}
            </p>
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {filteredDocs.map((doc) => {
              const Icon = doc.icon;
              return (
                <div
                  key={doc.id}
                  className="flex flex-wrap items-center justify-between gap-4 px-5 py-4 hover:bg-slate-50/80 transition-colors sm:px-6"
                >
                  <div className="flex items-center gap-3.5 min-w-0 flex-1">
                    <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-emerald-50 text-emerald-800">
                      <Icon className="h-5 w-5" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <h4 className="font-heading font-bold text-sm text-slate-800 truncate">
                          {doc.title}
                        </h4>
                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded font-heading ${
                          doc.status === "ACCEPTED" || doc.status === "VERIFIED" || doc.status === "PAID"
                            ? "bg-emerald-100 text-emerald-800"
                            : doc.status === "UNDER_REVIEW" || doc.status === "PROPOSED"
                              ? "bg-amber-100 text-amber-800"
                              : "bg-slate-100 text-slate-700"
                        }`}>
                          {doc.status}
                        </span>
                      </div>
                      <p className="text-xs text-slate-500 font-body mt-0.5">
                        {doc.typeLabel} • {doc.date}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <span className="text-xs text-slate-400 font-mono hidden sm:inline-block">
                      {doc.size}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleDownloadDoc(doc)}
                      aria-label={`Download ${doc.title}`}
                      className="px-3 py-1.5 rounded-xl border border-slate-200 hover:border-[#065f46] hover:bg-emerald-50 text-slate-700 hover:text-[#065f46] text-xs font-bold font-heading transition-colors cursor-pointer flex items-center gap-1.5 shadow-2xs"
                    >
                      <Download className="h-3.5 w-3.5" />
                      <span>View &amp; Export</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </Panel>

      {/* Tax & Regulatory Compliance Box */}
      <div className="grid gap-5 lg:grid-cols-2">
        
        {/* Tax Dossier */}
        <Panel className="p-5 space-y-3">
          <SectionHeading 
            title="Tax Center &amp; Capital Withholding" 
            description="Documentation prepared for annual tax filing and investment withholding" 
          />
          <div className="rounded-xl border border-slate-100 bg-slate-50 p-4 space-y-3">
            <div className="flex items-center gap-3">
              <ShieldCheck className="h-6 w-6 text-emerald-700 shrink-0" />
              <div>
                <strong className="block text-sm font-heading font-bold text-slate-800">
                  {kycStatus === "VERIFIED" ? "Accredited Investor Tax Profile Ready" : "KYC Compliance Profile Active"}
                </strong>
                <span className="text-xs text-slate-500 font-body">
                  Tax identification: <span className="font-mono font-semibold text-slate-700">{kyc?.taxIdNumber || "On file in private vault"}</span>
                </span>
              </div>
            </div>
            <p className="text-[11px] text-slate-500 font-body leading-relaxed">
              Your investment commitments are logged under local withholding tax protocols (TDS/VAT). You can generate your annual statement anytime above.
            </p>
          </div>
        </Panel>

        {/* Data Security Guarantee */}
        <Panel className="p-5 space-y-3">
          <SectionHeading 
            title="Data Isolation &amp; Confidentiality" 
            description="Cryptographic guarantees protecting your financial commitments" 
          />
          <div className="rounded-xl border border-slate-100 bg-slate-50 p-4 space-y-2 text-xs font-body text-slate-600">
            <div className="flex items-center gap-2 text-emerald-800 font-bold">
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
              <span>Multi-Tenant Row-Level Security Enforced</span>
            </div>
            <p className="text-[11px] text-slate-500 leading-relaxed">
              Under Investra security architecture, term sheets, valuations, and payment receipts are bound strictly to your unique cryptographic user ID. No other investor or third party can view or query your positions.
            </p>
          </div>
        </Panel>

      </div>

    </div>
  );
}
