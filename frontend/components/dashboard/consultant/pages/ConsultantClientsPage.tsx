"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  Users,
  Search,
  Mail,
  Calendar,
  Handshake,
  DollarSign,
  Building2,
  ExternalLink,
  Sparkles,
  ArrowRight,
  ShieldCheck,
} from "lucide-react";
import type { AuthUser } from "@/lib/auth/types";
import { consultantWorkspaceStore } from "@/lib/consultant-workspace/consultant-workspace-store";
import { toast } from "@/lib/toast";

export function ConsultantClientsPage({ user }: { user: AuthUser }) {
  const [searchQuery, setSearchQuery] = useState("");
  const mandates = consultantWorkspaceStore.getMandates();

  const clients = [
    {
      id: "cl-1",
      name: "Tariqul Islam",
      email: "tariqul@apexfintech.io",
      company: "Apex FinTech Core Banking API",
      sector: "FinTech",
      status: "ACTIVE_ENGAGEMENT",
      totalBilled: "$4,500",
      activeProjects: 1,
      lastInteraction: "Today, 10:30 AM",
    },
    {
      id: "cl-2",
      name: "Farhana Rahman",
      email: "farhana@solargrid.io",
      company: "SolarGrid Bangladesh Ltd",
      sector: "Clean Energy",
      status: "ACTIVE_ENGAGEMENT",
      totalBilled: "$6,000",
      activeProjects: 1,
      lastInteraction: "Yesterday",
    },
    {
      id: "cl-3",
      name: "Mahmudul Hasan",
      email: "mahmud@cropsense.ai",
      company: "CropSense AI Precision Farming",
      sector: "AgriTech",
      status: "ACTIVE_ENGAGEMENT",
      totalBilled: "$3,500",
      activeProjects: 1,
      lastInteraction: "Oct 31, 2026",
    },
    {
      id: "cl-4",
      name: "CloudFlow DevOps Team",
      email: "founder@cloudflow.io",
      company: "CloudFlow DevOps Automation Engine",
      sector: "SaaS",
      status: "PAST_CLIENT",
      totalBilled: "$4,000",
      activeProjects: 0,
      lastInteraction: "Oct 25, 2026",
    },
  ];

  const filteredClients = clients.filter(
    (c) =>
      c.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.company.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.sector.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white border border-slate-200/80 rounded-2xl p-6 shadow-xs">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-50 text-emerald-800 text-xs font-bold font-heading uppercase tracking-wider mb-2">
            <Users className="w-3.5 h-3.5 text-emerald-700" />
            <span>Advisory Client Directory</span>
          </div>
          <h1 className="font-heading text-2xl font-black text-slate-900">
            Client Workspace
          </h1>
          <p className="text-slate-600 text-sm mt-1">
            Manage startup client relationships, track engagement histories, and launch communication channels.
          </p>
        </div>

        <Link
          href="/dashboard/consultant/calendar"
          className="inline-flex items-center gap-2 bg-[#064e3b] hover:bg-[#043c2e] text-white text-xs font-bold font-heading px-4 py-2.5 rounded-xl shadow-xs transition"
        >
          <Calendar className="w-4 h-4" />
          <span>Manage Session Slots</span>
        </Link>
      </div>

      {/* Search */}
      <div className="bg-white border border-slate-200/80 rounded-2xl p-4 shadow-xs">
        <div className="relative w-full sm:w-96">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search clients by founder name, company, or sector..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-9 pr-4 py-2 text-xs font-medium text-slate-700 focus:outline-none focus:border-emerald-600"
          />
        </div>
      </div>

      {/* Client Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filteredClients.map((client) => (
          <div
            key={client.id}
            className="bg-white border border-slate-200/80 rounded-2xl p-6 space-y-4 shadow-xs hover:border-emerald-500/40 transition"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-2xl bg-emerald-100/70 text-[#064e3b] font-heading font-black flex items-center justify-center text-sm shadow-2xs">
                  {client.name.slice(0, 2).toUpperCase()}
                </div>
                <div>
                  <h3 className="font-heading font-extrabold text-base text-slate-900">
                    {client.name}
                  </h3>
                  <p className="text-xs text-slate-500 font-body">{client.company}</p>
                </div>
              </div>

              <span
                className={`text-[10px] font-bold font-heading px-2.5 py-0.5 rounded-full uppercase tracking-wider ${
                  client.status === "ACTIVE_ENGAGEMENT"
                    ? "bg-emerald-100 text-emerald-800"
                    : "bg-slate-100 text-slate-600"
                }`}
              >
                {client.status === "ACTIVE_ENGAGEMENT" ? "Active Client" : "Past Client"}
              </span>
            </div>

            <div className="grid grid-cols-3 gap-2 py-2 border-y border-slate-100 text-center">
              <div>
                <p className="text-[10px] font-bold uppercase text-slate-400 font-heading">Sector</p>
                <p className="text-xs font-bold text-slate-800 mt-0.5">{client.sector}</p>
              </div>
              <div>
                <p className="text-[10px] font-bold uppercase text-slate-400 font-heading">Total Billed</p>
                <p className="text-xs font-black text-[#064e3b] mt-0.5">{client.totalBilled}</p>
              </div>
              <div>
                <p className="text-[10px] font-bold uppercase text-slate-400 font-heading">Projects</p>
                <p className="text-xs font-bold text-slate-800 mt-0.5">{client.activeProjects} Active</p>
              </div>
            </div>

            <div className="flex items-center justify-between gap-2 pt-1">
              <span className="text-[11px] text-slate-400 font-body">
                Last activity: {client.lastInteraction}
              </span>

              <div className="flex items-center gap-2">
                <Link
                  href="/dashboard/consultant/advisory"
                  className="px-3 py-1.5 rounded-xl border border-slate-200 hover:border-emerald-600 text-xs font-bold text-slate-700 hover:text-emerald-800 transition"
                >
                  View Mandate
                </Link>
                <Link
                  href="/dashboard/consultant/messages"
                  className="px-3 py-1.5 rounded-xl bg-[#064e3b] hover:bg-[#043c2e] text-white text-xs font-bold transition inline-flex items-center gap-1"
                >
                  <Mail className="w-3.5 h-3.5" />
                  <span>Message</span>
                </Link>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
