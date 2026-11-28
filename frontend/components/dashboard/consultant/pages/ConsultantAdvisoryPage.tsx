"use client";

import React, { useState, useEffect } from "react";
import {
  Handshake,
  Plus,
  Search,
  Filter,
  CheckCircle2,
  Clock,
  Calendar,
  DollarSign,
  AlertCircle,
  FileText,
  Upload,
  ArrowRight,
  ExternalLink,
  Trash2,
  Building2,
  Sparkles,
  ChevronDown,
  ChevronUp,
} from "lucide-react";
import type { AuthUser } from "@/lib/auth/types";
import {
  consultantWorkspaceStore,
  type AdvisoryMandate,
  type AdvisoryDeliverable,
} from "@/lib/consultant-workspace/consultant-workspace-store";
import { toast } from "@/lib/toast";

export function ConsultantAdvisoryPage({ user }: { user: AuthUser }) {
  const [mandates, setMandates] = useState<AdvisoryMandate[]>([]);
  const [statusFilter, setStatusFilter] = useState<string>("ALL");
  const [searchQuery, setSearchQuery] = useState("");
  const [expandedMandateId, setExpandedMandateId] = useState<string | null>("man-1");

  // New Mandate Modal State
  const [isNewMandateModalOpen, setIsNewMandateModalOpen] = useState(false);
  const [mandateForm, setMandateForm] = useState({
    clientName: "",
    clientEmail: "",
    startupName: "",
    sector: "FinTech",
    mandateTitle: "",
    scope: "",
    feeType: "FIXED_RETAINER" as "FIXED_RETAINER" | "MILESTONE_FEE" | "HOURLY",
    feeAmount: 3000,
    dueDate: "",
  });

  // New Deliverable Inline Form
  const [activeDeliverableMandateId, setActiveDeliverableMandateId] = useState<string | null>(null);
  const [newDeliverableTitle, setNewDeliverableTitle] = useState("");

  useEffect(() => {
    setMandates(consultantWorkspaceStore.getMandates());
  }, []);

  const handleToggleDeliverable = (mandateId: string, delId: string) => {
    const list = mandates.map((m) => {
      if (m.id !== mandateId) return m;
      const updatedDel = m.deliverables.map((d) => {
        if (d.id === delId) {
          return {
            ...d,
            isCompleted: !d.isCompleted,
            submittedAt: !d.isCompleted ? new Date().toISOString().split("T")[0] : undefined,
          };
        }
        return d;
      });
      const completedCount = updatedDel.filter((d) => d.isCompleted).length;
      const progressPercent = Math.round((completedCount / (updatedDel.length || 1)) * 100);
      const status: AdvisoryMandate["status"] =
        progressPercent === 100 ? "COMPLETED" : progressPercent > 70 ? "UNDER_REVIEW" : "IN_PROGRESS";

      const updated = { ...m, deliverables: updatedDel, progressPercent, status };
      consultantWorkspaceStore.saveMandate(updated);
      return updated;
    });

    setMandates(list);
    toast.success("Deliverable status updated.");
  };

  const handleAddDeliverable = (mandateId: string) => {
    if (!newDeliverableTitle.trim()) return;
    const list = mandates.map((m) => {
      if (m.id !== mandateId) return m;
      const newDel: AdvisoryDeliverable = {
        id: `del-${Date.now()}`,
        title: newDeliverableTitle.trim(),
        isCompleted: false,
      };
      const updatedDel = [...m.deliverables, newDel];
      const completedCount = updatedDel.filter((d) => d.isCompleted).length;
      const progressPercent = Math.round((completedCount / (updatedDel.length || 1)) * 100);
      const updated = { ...m, deliverables: updatedDel, progressPercent };
      consultantWorkspaceStore.saveMandate(updated);
      return updated;
    });

    setMandates(list);
    setNewDeliverableTitle("");
    setActiveDeliverableMandateId(null);
    toast.success("New deliverable added.");
  };

  const handleCreateMandate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!mandateForm.startupName || !mandateForm.mandateTitle) {
      toast.error("Please provide startup name and mandate title.");
      return;
    }

    const newMandate: AdvisoryMandate = {
      id: `man-${Date.now()}`,
      clientName: mandateForm.clientName || "Startup Founder",
      clientEmail: mandateForm.clientEmail,
      startupName: mandateForm.startupName,
      sector: mandateForm.sector,
      mandateTitle: mandateForm.mandateTitle,
      scope: mandateForm.scope || "Strategic advisory and venture diligence deliverables.",
      feeType: mandateForm.feeType,
      feeAmount: Number(mandateForm.feeAmount) || 0,
      status: "IN_PROGRESS",
      progressPercent: 20,
      startDate: new Date().toISOString().split("T")[0],
      dueDate: mandateForm.dueDate || new Date(Date.now() + 30 * 86400000).toISOString().split("T")[0],
      deliverables: [
        { id: `del-init-1`, title: "Initial Scope & Diligence Kickoff", isCompleted: true, submittedAt: new Date().toISOString().split("T")[0] },
        { id: `del-init-2`, title: "Unit Economics & Financial Model Audit", isCompleted: false },
        { id: `del-init-3`, title: "Final Investment Memo & Recommendations", isCompleted: false },
      ],
    };

    const saved = consultantWorkspaceStore.saveMandate(newMandate);
    setMandates([saved, ...mandates]);
    setIsNewMandateModalOpen(false);
    setMandateForm({
      clientName: "",
      clientEmail: "",
      startupName: "",
      sector: "FinTech",
      mandateTitle: "",
      scope: "",
      feeType: "FIXED_RETAINER",
      feeAmount: 3000,
      dueDate: "",
    });
    setExpandedMandateId(saved.id);
    toast.success("New advisory mandate created!");
  };

  const handleDeleteMandate = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (confirm("Are you sure you want to remove this advisory mandate?")) {
      consultantWorkspaceStore.deleteMandate(id);
      setMandates(mandates.filter((m) => m.id !== id));
      toast.success("Mandate removed.");
    }
  };

  const filteredMandates = mandates.filter((m) => {
    const matchesStatus = statusFilter === "ALL" || m.status === statusFilter;
    const matchesQuery =
      m.mandateTitle.toLowerCase().includes(searchQuery.toLowerCase()) ||
      m.startupName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      m.sector.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesStatus && matchesQuery;
  });

  // Calculate metrics
  const totalContractValue = mandates.reduce((sum, m) => sum + (m.feeAmount || 0), 0);
  const activeCount = mandates.filter((m) => m.status === "IN_PROGRESS").length;
  const reviewCount = mandates.filter((m) => m.status === "UNDER_REVIEW").length;
  const completedCount = mandates.filter((m) => m.status === "COMPLETED").length;

  return (
    <div className="space-y-6">
      {/* Top Header & New Mandate Button */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white border border-slate-200/80 rounded-2xl p-6 shadow-xs">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-50 text-emerald-800 text-xs font-bold font-heading uppercase tracking-wider mb-2">
            <Handshake className="w-3.5 h-3.5 text-emerald-700" />
            <span>Consulting Retainers &amp; Mandates</span>
          </div>
          <h1 className="font-heading text-2xl font-black text-slate-900">
            Advisory Work &amp; Mandates
          </h1>
          <p className="text-slate-600 text-sm mt-1">
            Track structured consulting contracts, track milestone deliverables, and manage client advisory sign-offs.
          </p>
        </div>

        <button
          onClick={() => setIsNewMandateModalOpen(true)}
          className="inline-flex items-center gap-2 bg-[#064e3b] hover:bg-[#043c2e] text-white text-xs font-bold font-heading px-4 py-2.5 rounded-xl shadow-xs hover:shadow-md transition cursor-pointer self-start sm:self-auto shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>New Advisory Mandate</span>
        </button>
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500 font-heading">
              Active Mandates
            </span>
            <div className="rounded-xl bg-emerald-50 p-2 text-emerald-700">
              <Clock className="w-4 h-4" />
            </div>
          </div>
          <h3 className="text-2xl font-black text-slate-900 mt-2 font-heading">
            {activeCount}
          </h3>
          <p className="text-xs text-slate-400 mt-0.5">Currently in execution</p>
        </div>

        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500 font-heading">
              Total Contract Value
            </span>
            <div className="rounded-xl bg-blue-50 p-2 text-blue-700">
              <DollarSign className="w-4 h-4" />
            </div>
          </div>
          <h3 className="text-2xl font-black text-slate-900 mt-2 font-heading">
            ${totalContractValue.toLocaleString()}
          </h3>
          <p className="text-xs text-slate-400 mt-0.5">Retainer &amp; milestone value</p>
        </div>

        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500 font-heading">
              Pending Review
            </span>
            <div className="rounded-xl bg-amber-50 p-2 text-amber-700">
              <AlertCircle className="w-4 h-4" />
            </div>
          </div>
          <h3 className="text-2xl font-black text-slate-900 mt-2 font-heading">
            {reviewCount}
          </h3>
          <p className="text-xs text-slate-400 mt-0.5">Awaiting client sign-off</p>
        </div>

        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500 font-heading">
              Completed Mandates
            </span>
            <div className="rounded-xl bg-purple-50 p-2 text-purple-700">
              <CheckCircle2 className="w-4 h-4" />
            </div>
          </div>
          <h3 className="text-2xl font-black text-slate-900 mt-2 font-heading">
            {completedCount}
          </h3>
          <p className="text-xs text-slate-400 mt-0.5">Successfully delivered</p>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 bg-white border border-slate-200/80 rounded-2xl p-4 shadow-xs">
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search mandates, clients, or sectors..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-9 pr-4 py-2 text-xs font-medium text-slate-700 focus:outline-none focus:border-emerald-600"
          />
        </div>

        <div className="flex items-center gap-2 overflow-x-auto w-full sm:w-auto">
          <span className="text-xs font-bold text-slate-500 font-heading mr-1 shrink-0">Status:</span>
          {["ALL", "IN_PROGRESS", "UNDER_REVIEW", "COMPLETED"].map((st) => (
            <button
              key={st}
              onClick={() => setStatusFilter(st)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold font-heading whitespace-nowrap transition cursor-pointer ${
                statusFilter === st
                  ? "bg-[#064e3b] text-white shadow-xs"
                  : "bg-slate-100 hover:bg-slate-200 text-slate-700"
              }`}
            >
              {st === "ALL" ? "All Mandates" : st.replace("_", " ")}
            </button>
          ))}
        </div>
      </div>

      {/* Mandates List */}
      <div className="space-y-4">
        {filteredMandates.length === 0 ? (
          <div className="bg-white border border-slate-200/80 rounded-2xl p-12 text-center space-y-3">
            <Handshake className="w-10 h-10 text-slate-300 mx-auto" />
            <h3 className="font-heading font-bold text-base text-slate-800">
              No advisory mandates found
            </h3>
            <p className="text-xs text-slate-500 max-w-sm mx-auto">
              You can log a new consulting agreement or contract using the "New Advisory Mandate" button above.
            </p>
          </div>
        ) : (
          filteredMandates.map((m) => {
            const isExpanded = expandedMandateId === m.id;
            return (
              <div
                key={m.id}
                className="bg-white border border-slate-200/80 rounded-2xl overflow-hidden shadow-xs hover:border-emerald-500/30 transition-all"
              >
                {/* Mandate Header */}
                <div
                  onClick={() => setExpandedMandateId(isExpanded ? null : m.id)}
                  className="p-5 sm:p-6 flex flex-col md:flex-row md:items-center justify-between gap-4 cursor-pointer hover:bg-slate-50/50 transition"
                >
                  <div className="space-y-1.5 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="bg-emerald-50 text-emerald-800 text-[10px] font-bold font-heading px-2.5 py-0.5 rounded-full uppercase tracking-wider">
                        {m.sector}
                      </span>
                      <span
                        className={`text-[10px] font-bold font-heading px-2.5 py-0.5 rounded-full uppercase tracking-wider ${
                          m.status === "COMPLETED"
                            ? "bg-purple-100 text-purple-800"
                            : m.status === "UNDER_REVIEW"
                            ? "bg-amber-100 text-amber-800"
                            : "bg-blue-100 text-blue-800"
                        }`}
                      >
                        {m.status.replace("_", " ")}
                      </span>
                      <span className="text-xs font-bold text-slate-400 font-heading">
                        • Due {m.dueDate}
                      </span>
                    </div>

                    <h3 className="font-heading font-extrabold text-base md:text-lg text-slate-900">
                      {m.mandateTitle}
                    </h3>
                    <p className="text-xs text-slate-500 font-body">
                      Client: <strong className="text-slate-800">{m.clientName}</strong> ({m.startupName})
                    </p>
                  </div>

                  {/* Right Side: Fee & Progress */}
                  <div className="flex items-center gap-6 shrink-0">
                    <div className="text-right">
                      <p className="text-xs font-bold text-slate-500 font-heading uppercase">
                        {m.feeType.replace("_", " ")}
                      </p>
                      <p className="font-heading font-black text-lg text-[#064e3b]">
                        ${m.feeAmount.toLocaleString()}
                      </p>
                    </div>

                    <div className="w-28 space-y-1">
                      <div className="flex justify-between text-[10px] font-bold font-heading text-slate-500">
                        <span>Progress</span>
                        <span>{m.progressPercent}%</span>
                      </div>
                      <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                        <div
                          className="bg-emerald-600 h-full rounded-full transition-all duration-500"
                          style={{ width: `${m.progressPercent}%` }}
                        />
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        onClick={(e) => handleDeleteMandate(m.id, e)}
                        className="p-1.5 text-slate-400 hover:text-rose-600 rounded-lg hover:bg-rose-50 transition"
                        title="Delete mandate"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                      <div className="text-slate-400 p-1">
                        {isExpanded ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Expanded Details & Deliverables Checklist */}
                {isExpanded && (
                  <div className="px-6 pb-6 pt-2 border-t border-slate-100 bg-slate-50/40 space-y-5">
                    {/* Scope Narrative */}
                    <div className="space-y-1 pt-2">
                      <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 font-heading">
                        Engagement Scope &amp; Deliverables
                      </h4>
                      <p className="text-xs text-slate-700 leading-relaxed font-body">
                        {m.scope}
                      </p>
                    </div>

                    {/* Deliverables Checklist */}
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <h4 className="text-xs font-bold uppercase tracking-wider text-slate-700 font-heading">
                          Milestone Deliverables ({m.deliverables.filter((d) => d.isCompleted).length}/{m.deliverables.length})
                        </h4>
                        <button
                          onClick={() => setActiveDeliverableMandateId(m.id)}
                          className="text-xs font-bold text-emerald-700 hover:text-emerald-900 inline-flex items-center gap-1 font-heading cursor-pointer"
                        >
                          <Plus className="w-3.5 h-3.5" />
                          <span>Add Deliverable</span>
                        </button>
                      </div>

                      <div className="space-y-2">
                        {m.deliverables.map((del) => (
                          <div
                            key={del.id}
                            className="bg-white border border-slate-200/80 rounded-xl p-3.5 flex items-center justify-between gap-3 shadow-2xs hover:border-slate-300 transition"
                          >
                            <label className="flex items-center gap-3 cursor-pointer flex-1">
                              <input
                                type="checkbox"
                                checked={del.isCompleted}
                                onChange={() => handleToggleDeliverable(m.id, del.id)}
                                className="w-4 h-4 rounded text-emerald-600 focus:ring-emerald-500"
                              />
                              <span
                                className={`text-xs font-medium ${
                                  del.isCompleted ? "line-through text-slate-400" : "text-slate-800"
                                }`}
                              >
                                {del.title}
                              </span>
                            </label>

                            <div className="flex items-center gap-3 shrink-0">
                              {del.submittedAt && (
                                <span className="text-[10px] font-bold text-emerald-700 font-heading bg-emerald-50 px-2 py-0.5 rounded-full">
                                  Delivered {del.submittedAt}
                                </span>
                              )}
                              {del.dueDate && !del.isCompleted && (
                                <span className="text-[10px] font-bold text-slate-400 font-heading">
                                  Due {del.dueDate}
                                </span>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>

                      {/* Add Deliverable Inline Form */}
                      {activeDeliverableMandateId === m.id && (
                        <div className="bg-white border border-emerald-300 rounded-xl p-3 flex items-center gap-2">
                          <input
                            type="text"
                            placeholder="Enter deliverable title (e.g., Final Cap Table Audit Memo)..."
                            value={newDeliverableTitle}
                            onChange={(e) => setNewDeliverableTitle(e.target.value)}
                            className="flex-1 text-xs px-3 py-1.5 border border-slate-200 rounded-lg focus:outline-none focus:border-emerald-600"
                            autoFocus
                          />
                          <button
                            onClick={() => handleAddDeliverable(m.id)}
                            className="bg-[#064e3b] text-white text-xs font-bold px-3 py-1.5 rounded-lg cursor-pointer"
                          >
                            Save
                          </button>
                          <button
                            onClick={() => {
                              setActiveDeliverableMandateId(null);
                              setNewDeliverableTitle("");
                            }}
                            className="text-xs text-slate-500 px-2 py-1.5 cursor-pointer"
                          >
                            Cancel
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>

      {/* New Mandate Modal */}
      {isNewMandateModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-8 space-y-6 shadow-2xl border border-slate-100 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <div className="p-2 rounded-xl bg-emerald-100 text-[#064e3b]">
                  <Handshake className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-heading font-black text-lg text-slate-900">
                    New Advisory Mandate
                  </h3>
                  <p className="text-xs text-slate-500">Log a consulting retainer or deliverable project</p>
                </div>
              </div>
              <button
                onClick={() => setIsNewMandateModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 p-1 rounded-lg"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleCreateMandate} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 font-heading mb-1">
                    Startup Name *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Apex FinTech Solutions"
                    value={mandateForm.startupName}
                    onChange={(e) => setMandateForm({ ...mandateForm, startupName: e.target.value })}
                    className="w-full text-xs border border-slate-200 rounded-xl px-3 py-2 text-slate-800 focus:outline-none focus:border-emerald-600"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 font-heading mb-1">
                    Sector
                  </label>
                  <select
                    value={mandateForm.sector}
                    onChange={(e) => setMandateForm({ ...mandateForm, sector: e.target.value })}
                    className="w-full text-xs border border-slate-200 rounded-xl px-3 py-2 text-slate-800 focus:outline-none focus:border-emerald-600"
                  >
                    <option value="FinTech">FinTech</option>
                    <option value="Clean Energy">Clean Energy</option>
                    <option value="AgriTech">AgriTech</option>
                    <option value="SaaS">SaaS &amp; AI</option>
                    <option value="HealthTech">HealthTech</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 font-heading mb-1">
                  Mandate Title *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Series A Valuation & Diligence Prep"
                  value={mandateForm.mandateTitle}
                  onChange={(e) => setMandateForm({ ...mandateForm, mandateTitle: e.target.value })}
                  className="w-full text-xs border border-slate-200 rounded-xl px-3 py-2 text-slate-800 focus:outline-none focus:border-emerald-600"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 font-heading mb-1">
                    Client Founder Name
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Tariqul Islam"
                    value={mandateForm.clientName}
                    onChange={(e) => setMandateForm({ ...mandateForm, clientName: e.target.value })}
                    className="w-full text-xs border border-slate-200 rounded-xl px-3 py-2 text-slate-800 focus:outline-none focus:border-emerald-600"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 font-heading mb-1">
                    Client Email
                  </label>
                  <input
                    type="email"
                    placeholder="founder@company.com"
                    value={mandateForm.clientEmail}
                    onChange={(e) => setMandateForm({ ...mandateForm, clientEmail: e.target.value })}
                    className="w-full text-xs border border-slate-200 rounded-xl px-3 py-2 text-slate-800 focus:outline-none focus:border-emerald-600"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 font-heading mb-1">
                    Fee Structure
                  </label>
                  <select
                    value={mandateForm.feeType}
                    onChange={(e) => setMandateForm({ ...mandateForm, feeType: e.target.value as any })}
                    className="w-full text-xs border border-slate-200 rounded-xl px-3 py-2 text-slate-800 focus:outline-none focus:border-emerald-600"
                  >
                    <option value="FIXED_RETAINER">Fixed Retainer</option>
                    <option value="MILESTONE_FEE">Milestone-Based</option>
                    <option value="HOURLY">Hourly Advisory</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 font-heading mb-1">
                    Contract Value ($ USD)
                  </label>
                  <input
                    type="number"
                    min="100"
                    step="50"
                    value={mandateForm.feeAmount}
                    onChange={(e) => setMandateForm({ ...mandateForm, feeAmount: Number(e.target.value) })}
                    className="w-full text-xs border border-slate-200 rounded-xl px-3 py-2 text-slate-800 focus:outline-none focus:border-emerald-600"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 font-heading mb-1">
                  Target Completion Date
                </label>
                <input
                  type="date"
                  value={mandateForm.dueDate}
                  onChange={(e) => setMandateForm({ ...mandateForm, dueDate: e.target.value })}
                  className="w-full text-xs border border-slate-200 rounded-xl px-3 py-2 text-slate-800 focus:outline-none focus:border-emerald-600"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 font-heading mb-1">
                  Mandate Scope &amp; Description
                </label>
                <textarea
                  rows={3}
                  placeholder="Detail the deliverables, objectives, and milestones agreed with the client..."
                  value={mandateForm.scope}
                  onChange={(e) => setMandateForm({ ...mandateForm, scope: e.target.value })}
                  className="w-full text-xs border border-slate-200 rounded-xl p-3 text-slate-800 focus:outline-none focus:border-emerald-600"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsNewMandateModalOpen(false)}
                  className="px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-100 rounded-xl cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="bg-[#064e3b] hover:bg-[#043c2e] text-white text-xs font-bold font-heading px-5 py-2.5 rounded-xl shadow-xs cursor-pointer"
                >
                  Create Mandate
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
