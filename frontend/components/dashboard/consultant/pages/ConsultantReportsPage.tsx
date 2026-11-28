"use client";

import React, { useState } from "react";
import {
  FileBarChart,
  Search,
  Download,
  FileText,
  CheckCircle2,
  Calendar,
  Sparkles,
  ArrowRight,
  ShieldCheck,
} from "lucide-react";
import type { AuthUser } from "@/lib/auth/types";
import { consultantWorkspaceStore } from "@/lib/consultant-workspace/consultant-workspace-store";
import { toast } from "@/lib/toast";

export function ConsultantReportsPage({ user }: { user: AuthUser }) {
  const [searchQuery, setSearchQuery] = useState("");
  const reports = consultantWorkspaceStore.getReports();

  const filteredReports = reports.filter(
    (r) =>
      r.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      r.clientOrDeal.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white border border-slate-200/80 rounded-2xl p-6 shadow-xs">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-50 text-emerald-800 text-xs font-bold font-heading uppercase tracking-wider mb-2">
            <FileBarChart className="w-3.5 h-3.5 text-emerald-700" />
            <span>Advisory Deliverables &amp; Diligence Reports</span>
          </div>
          <h1 className="font-heading text-2xl font-black text-slate-900">
            Advisory Reports &amp; Memos
          </h1>
          <p className="text-slate-600 text-sm mt-1">
            Access, download, and review investment committee memos, cap table models, and audit packs generated for clients.
          </p>
        </div>
      </div>

      {/* Search */}
      <div className="bg-white border border-slate-200/80 rounded-2xl p-4 shadow-xs">
        <div className="relative w-full sm:w-96">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search reports by title or venture name..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-9 pr-4 py-2 text-xs font-medium text-slate-700 focus:outline-none focus:border-emerald-600"
          />
        </div>
      </div>

      {/* Reports List */}
      <div className="bg-white border border-slate-200/80 rounded-2xl divide-y divide-slate-100 shadow-xs overflow-hidden">
        {filteredReports.map((report) => (
          <div
            key={report.id}
            className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-slate-50/50 transition"
          >
            <div className="flex items-start gap-4">
              <div className="rounded-2xl bg-emerald-50 p-3 text-emerald-700 border border-emerald-100 shrink-0">
                <FileText className="w-6 h-6" />
              </div>
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="text-[10px] font-bold font-heading uppercase bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded-full">
                    {report.reportType.replace("_", " ")}
                  </span>
                  <span className="text-xs text-slate-400 font-body">
                    • Generated {report.generatedDate}
                  </span>
                </div>
                <h3 className="font-heading font-extrabold text-sm md:text-base text-slate-900">
                  {report.title}
                </h3>
                <p className="text-xs text-slate-500 font-body">
                  Associated Entity: <strong className="text-slate-700">{report.clientOrDeal}</strong>
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3 shrink-0 self-end sm:self-center">
              <span className="text-xs text-slate-400 font-heading font-medium">
                {report.fileSize}
              </span>
              <button
                onClick={() => toast.success(`Downloading report: ${report.title}`)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-[#064e3b] hover:bg-[#043c2e] text-white rounded-xl text-xs font-bold font-heading transition shadow-2xs cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Download Report</span>
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
