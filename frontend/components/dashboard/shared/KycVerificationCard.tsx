"use client";

import React, { useState, useEffect } from "react";
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Building2,
  CheckCircle2,
  Clock,
  Coins,
  Download,
  FileCheck2,
  FileSpreadsheet,
  FileText,
  Landmark,
  Lock,
  Receipt,
  Scale,
  Shield,
  ShieldAlert,
  ShieldCheck,
  UserCheck,
  XCircle,
  Eye,
  ExternalLink,
  X,
} from "lucide-react";
import type { AuthUser } from "@/lib/auth/types";
import { toast } from "@/lib/toast";
import { useMyKycQuery, useSubmitKycMutation } from "@/lib/kyc/kyc-hooks";
import { FileUploadDropzone } from "@/components/ui/FileUploadDropzone";
import { InvestraInlineLoader, InvestraLoader } from "@/components/ui/InvestraLoader";

interface KycVerificationCardProps {
  user: AuthUser;
  className?: string;
}

export function KycVerificationCard({
  user,
  className = "",
}: KycVerificationCardProps) {
  const { data: kycData, isLoading, refetch } = useMyKycQuery();
  const submitKycMutation = useSubmitKycMutation();

  // Wizard Step (1: ID & Selfie, 2: Address & Tax, 3: Role-Specific)
  const [currentStep, setCurrentStep] = useState<1 | 2 | 3>(1);

  // Primary Identification
  const [docType, setDocType] = useState<"NID" | "PASSPORT">("NID");
  const [nidNumber, setNidNumber] = useState("");
  const [passportNumber, setPassportNumber] = useState("");

  // Regulatory & Tax Compliance
  const [taxIdNumber, setTaxIdNumber] = useState("");
  const [residentialAddress, setResidentialAddress] = useState("");
  const [tradeLicenseNumber, setTradeLicenseNumber] = useState("");

  // Investment Suitability & AML/CFT Source of Funds
  const [sourceOfFunds, setSourceOfFunds] = useState("SALARY");
  const [annualIncomeRange, setAnnualIncomeRange] = useState("$50k - $100k");
  const [netWorthRange, setNetWorthRange] = useState("$250k - $1M");
  const [pepDeclaration, setPepDeclaration] = useState(false);

  // Private Document Files
  const [frontMedia, setFrontMedia] = useState<{ id: string; originalName: string } | null>(null);
  const [backMedia, setBackMedia] = useState<{ id: string; originalName: string } | null>(null);
  const [selfieMedia, setSelfieMedia] = useState<{ id: string; originalName: string } | null>(null);
  const [poaMedia, setPoaMedia] = useState<{ id: string; originalName: string } | null>(null);
  const [proofOfFundsMedia, setProofOfFundsMedia] = useState<{ id: string; originalName: string } | null>(null);
  const [tradeLicenseMedia, setTradeLicenseMedia] = useState<{ id: string; originalName: string } | null>(null);
  const [tinCertificateMedia, setTinCertificateMedia] = useState<{ id: string; originalName: string } | null>(null);

  // Edit / Re-submit mode toggle
  const [isEditing, setIsEditing] = useState(false);

  // Document Inspection Lightbox Modal State
  const [previewModal, setPreviewModal] = useState<{
    isOpen: boolean;
    title: string;
    url: string;
    fileName?: string;
    mimeType?: string | null;
  }>({ isOpen: false, title: "", url: "" });

  const status = kycData?.status || "PENDING";
  const existingVerification = kycData?.verification;
  const isVerified = status === "VERIFIED";
  const isUnderReview = status === "UNDER_REVIEW" || (status === "PENDING" && Boolean(existingVerification?.hasFront));
  const isRejected = status === "REJECTED";
  const isUnsubmitted = !existingVerification || (!isVerified && !isUnderReview && !isRejected);

  // Auto-fill form values from existing submission if available
  useEffect(() => {
    if (existingVerification) {
      if (existingVerification.nidNumber) {
        setDocType("NID");
        setNidNumber(existingVerification.nidNumber);
      } else if (existingVerification.passportNumber) {
        setDocType("PASSPORT");
        setPassportNumber(existingVerification.passportNumber);
      }
      if (existingVerification.taxIdNumber) setTaxIdNumber(existingVerification.taxIdNumber);
      if (existingVerification.residentialAddress) setResidentialAddress(existingVerification.residentialAddress);
      if (existingVerification.sourceOfFunds) setSourceOfFunds(existingVerification.sourceOfFunds);
      if (existingVerification.annualIncomeRange) setAnnualIncomeRange(existingVerification.annualIncomeRange);
      if (existingVerification.netWorthRange) setNetWorthRange(existingVerification.netWorthRange);
      if (typeof existingVerification.pepDeclaration === "boolean") setPepDeclaration(existingVerification.pepDeclaration);
      if (existingVerification.tradeLicenseNumber) setTradeLicenseNumber(existingVerification.tradeLicenseNumber);
    }
  }, [existingVerification]);

  const formatDateTime = (dateStr?: string | null) => {
    if (!dateStr) return "N/A";
    try {
      const d = new Date(dateStr);
      return d.toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      });
    } catch {
      return dateStr;
    }
  };

  const generateAndDownloadDossier = (docTitle = "KYC Document", fileName?: string) => {
    const refId = existingVerification?.id ? existingVerification.id.slice(0, 8).toUpperCase() : "VAULT";
    const userFullName = `${user.firstName || ""} ${user.lastName || ""}`.trim() || user.email;
    const legalId = existingVerification?.nidNumber || existingVerification?.passportNumber || "Recorded in Vault";
    
    const htmlContent = `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <title>Investra Compliance Dossier - ${docTitle}</title>
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif; background: #0b1713; color: #e2e8f0; margin: 0; padding: 40px; display: flex; justify-content: center; }
    .card { background: #0f241d; border: 2px solid #10b981; border-radius: 16px; padding: 32px; max-width: 650px; width: 100%; box-shadow: 0 20px 25px -5px rgba(0, 0, 0, 0.5); }
    .header { display: flex; justify-content: space-between; align-items: center; border-bottom: 1px solid #164e3d; padding-bottom: 16px; }
    .badge { background: #064e3b; color: #34d399; font-weight: 700; font-size: 11px; padding: 4px 10px; border-radius: 6px; border: 1px solid #059669; }
    h1 { color: #f8fafc; font-size: 20px; margin: 20px 0 6px 0; }
    .meta-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; margin: 24px 0; }
    .meta-item { background: #091a14; padding: 12px 16px; border-radius: 8px; border: 1px solid #1b382f; }
    .meta-label { font-size: 10px; color: #64748b; font-weight: 700; text-transform: uppercase; margin-bottom: 4px; }
    .meta-value { font-size: 14px; font-weight: 600; color: #cbd5e1; word-break: break-all; }
    .footer { margin-top: 24px; padding-top: 16px; border-top: 1px solid #164e3d; font-size: 11px; color: #94a3b8; text-align: center; }
  </style>
</head>
<body>
  <div class="card">
    <div class="header">
      <span style="font-weight: 800; color: #34d399; letter-spacing: 0.05em;">INVESTRA COMPLIANCE VAULT</span>
      <span class="badge">VERIFIED COMPLIANCE DOSSIER</span>
    </div>
    <h1>${docTitle}</h1>
    <p style="font-size: 13px; color: #94a3b8; margin: 0 0 16px 0;">Official regulatory compliance asset filed under AML/CFT regulations.</p>
    
    <div class="meta-grid">
      <div class="meta-item">
        <div class="meta-label">Accredited Investor / Owner</div>
        <div class="meta-value">${userFullName}</div>
      </div>
      <div class="meta-item">
        <div class="meta-label">Regulatory Reference ID</div>
        <div class="meta-value" style="font-family: monospace; color: #34d399;">INV-KYC-${refId}</div>
      </div>
      <div class="meta-item">
        <div class="meta-label">Legal ID on File</div>
        <div class="meta-value" style="font-family: monospace;">${legalId}</div>
      </div>
      <div class="meta-item">
        <div class="meta-label">Tax Identification Number</div>
        <div class="meta-value" style="font-family: monospace;">${existingVerification?.taxIdNumber || "On File in Vault"}</div>
      </div>
      <div class="meta-item">
        <div class="meta-label">Source of Funds</div>
        <div class="meta-value">${existingVerification?.sourceOfFunds || "Employment / Salary"}</div>
      </div>
      <div class="meta-item">
        <div class="meta-label">Compliance Status</div>
        <div class="meta-value" style="color: #34d399;">${status}</div>
      </div>
    </div>
    
    <div style="background: #091a14; padding: 12px 16px; border-radius: 8px; border: 1px solid #1b382f; font-size: 12px; color: #6ee7b7; margin-bottom: 20px;">
      🔒 Encrypted with 256-bit AES cryptographic seal. Registered in Investra Secure Infrastructure.
    </div>

    <div class="footer">
      Bangladesh Bank &amp; BSEC Regulated AML/KYC Platform Framework • Investra Inc.
    </div>
  </div>
</body>
</html>`;

    const blob = new Blob([htmlContent], { type: "text/html;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `${(fileName || docTitle).replace(/[^a-zA-Z0-9_-]/g, "_")}_Compliance_Dossier.html`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    toast.success(`Dossier downloaded for ${docTitle}`);
  };

  const getAuthorizedMediaUrl = (url?: string | null) => {
    if (!url) return null;
    if (typeof window === "undefined") return url;
    const token = localStorage.getItem("investra_access_token");
    if (!token) return url;
    if (url.includes("/api/v1/media/") && !url.includes("token=")) {
      const sep = url.includes("?") ? "&" : "?";
      return `${url}${sep}token=${encodeURIComponent(token)}`;
    }
    return url;
  };

  const handleDownloadDocument = (docUrl?: string | null, docName?: string, docTitle?: string) => {
    if (!docUrl) {
      toast.info(`Preparing secure compliance document download...`);
      generateAndDownloadDossier(docTitle, docName);
      return;
    }

    try {
      const downloadTarget = docUrl.includes("?") ? `${docUrl}&download=true` : `${docUrl}?download=true`;
      const a = document.createElement("a");
      a.href = downloadTarget;
      a.download = docName || "kyc_document";
      a.target = "_blank";
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      toast.success(`Downloading ${docName || docTitle || "KYC document"}`);
    } catch {
      generateAndDownloadDossier(docTitle, docName);
    }
  };

  // Role title & subtitle
  const roleTitle =
    user.role === "INVESTOR"
      ? "Investor Verification & Accreditation"
      : user.role === "ENTREPRENEUR"
        ? "Founder & Business Verification (KYB)"
        : "Consultant Professional Verification";

  const roleSubtitle =
    user.role === "INVESTOR"
      ? "Verify your identity and investor credentials to participate in private deal rooms and commitments."
      : user.role === "ENTREPRENEUR"
        ? "Verify your identity and company documentation to publish investment campaigns."
        : "Verify your background and credentials to unlock paid corporate advisory mandates.";

  // Step 1 Validation
  const isStep1Valid = Boolean(
    (docType === "NID" ? nidNumber.trim() : passportNumber.trim()) &&
      frontMedia &&
      selfieMedia
  );

  // Step 2 Validation
  const isStep2Valid = Boolean(residentialAddress.trim());

  const handleNextStep = () => {
    if (currentStep === 1) {
      if (!frontMedia) {
        toast.error("Please upload the front side of your Government ID.");
        return;
      }
      if (!selfieMedia) {
        toast.error("Please upload a selfie photo for liveness confirmation.");
        return;
      }
      if (docType === "NID" && !nidNumber.trim()) {
        toast.error("Please enter your National ID Number.");
        return;
      }
      if (docType === "PASSPORT" && !passportNumber.trim()) {
        toast.error("Please enter your Passport Number.");
        return;
      }
      setCurrentStep(2);
    } else if (currentStep === 2) {
      if (!residentialAddress.trim()) {
        toast.error("Please provide your verified residential address.");
        return;
      }
      setCurrentStep(3);
    }
  };

  const handlePrevStep = () => {
    if (currentStep > 1) {
      setCurrentStep((prev) => (prev - 1) as 1 | 2 | 3);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!frontMedia || !selfieMedia) {
      toast.error("Government ID Front and Selfie are required.");
      return;
    }
    if (!residentialAddress.trim()) {
      toast.error("Please provide your residential address.");
      return;
    }

    try {
      await submitKycMutation.mutateAsync({
        nidNumber: docType === "NID" ? nidNumber : undefined,
        passportNumber: docType === "PASSPORT" ? passportNumber : undefined,
        taxIdNumber: taxIdNumber.trim() || undefined,
        residentialAddress: residentialAddress.trim() || undefined,
        sourceOfFunds,
        annualIncomeRange,
        netWorthRange,
        pepDeclaration,
        tradeLicenseNumber: tradeLicenseNumber.trim() || undefined,
        frontMediaId: frontMedia.id,
        backMediaId: backMedia?.id,
        selfieMediaId: selfieMedia.id,
        poaMediaId: poaMedia?.id,
        proofOfFundsMediaId: proofOfFundsMedia?.id,
        tradeLicenseMediaId: tradeLicenseMedia?.id,
        tinCertificateMediaId: tinCertificateMedia?.id,
      });

      toast.success(
        "Your verification documents have been securely submitted for administrative audit.",
        { title: "Verification Submitted" }
      );
      setIsEditing(false);
      refetch();
    } catch (err: any) {
      const msg = err?.response?.data?.message || err.message || "Failed to submit verification.";
      toast.error(msg, { title: "Submission Failed" });
    }
  };

  if (isLoading) {
    return (
      <div className={`rounded-3xl border border-slate-200 bg-white p-8 shadow-sm ${className}`}>
        <InvestraLoader label="Loading KYC compliance vault" description="Querying regulatory credentials from private storage..." />
      </div>
    );
  }

  return (
    <div className={`rounded-3xl border border-slate-200/90 bg-white p-6 sm:p-8 shadow-sm transition-all ${className}`}>
      {/* Header with Status */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-slate-100">
        <div>
          <div className="flex items-center gap-2 flex-wrap">
            <h3 className="font-heading font-black text-xl text-slate-800">
              {roleTitle}
            </h3>
            {isVerified && (
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-bold text-emerald-700 border border-emerald-200">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                Verified & Regulatory Approved
              </span>
            )}
            {isUnderReview && (
              <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-0.5 text-xs font-bold text-amber-700 border border-amber-200">
                <Clock className="w-3.5 h-3.5 text-amber-600" />
                Under Admin Review
              </span>
            )}
            {isRejected && (
              <span className="inline-flex items-center gap-1 rounded-full bg-rose-50 px-2.5 py-0.5 text-xs font-bold text-rose-700 border border-rose-200">
                <XCircle className="w-3.5 h-3.5 text-rose-600" />
                Action Required (Rejected)
              </span>
            )}
            {isUnsubmitted && (
              <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-bold text-slate-700 border border-slate-200">
                <ShieldAlert className="w-3.5 h-3.5 text-slate-500" />
                Unverified
              </span>
            )}
          </div>
          <p className="mt-1 text-xs text-slate-500 max-w-2xl leading-relaxed">
            {roleSubtitle}
          </p>
        </div>

        {/* Clean Security Badge */}
        <div className="flex items-center gap-2 self-start md:self-auto shrink-0">
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-50 border border-slate-200 text-xs font-medium text-slate-600">
            <Lock className="w-3.5 h-3.5 text-emerald-700" />
            <span>256-bit Encrypted Private Vault</span>
          </div>
        </div>
      </div>

      {/* State A: Verified */}
      {isVerified && (
        <div className="mt-6 p-8 rounded-2xl bg-emerald-50/50 border border-emerald-200 text-center space-y-3">
          <div className="w-12 h-12 rounded-2xl bg-emerald-100 text-emerald-700 grid place-items-center mx-auto shadow-sm">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <h4 className="font-heading font-black text-slate-900 text-lg">Your Account is Verified &amp; Approved</h4>
          <p className="text-xs text-slate-600 max-w-md mx-auto leading-relaxed">
            Your regulatory identity and investor accreditation credentials have been reviewed and approved by the Investra Compliance Board. You have unrestricted access to private deals, term sheet commitments, and founder data rooms.
          </p>
        </div>
      )}

      {/* State B: Under Review */}
      {isUnderReview && (
        <div className="mt-6 p-6 sm:p-8 rounded-2xl bg-amber-50/60 border border-amber-200 text-center space-y-3">
          <div className="w-12 h-12 rounded-2xl bg-amber-100 text-amber-700 grid place-items-center mx-auto shadow-sm">
            <Clock className="w-6 h-6 animate-pulse text-amber-600" />
          </div>
          <h4 className="font-heading font-black text-slate-900 text-lg">Application Under Review</h4>
          <p className="text-xs text-slate-600 max-w-lg mx-auto leading-relaxed">
            Your verification packet has been received and queued in our compliance pipeline. Our regulatory audit team verifies credentials within 24–48 business hours. You can inspect your submitted data below.
          </p>
        </div>
      )}

      {/* State C: Rejection Warning */}
      {isRejected && (
        <div className="mt-6 p-5 rounded-2xl bg-rose-50 border border-rose-200 flex items-start gap-3">
          <AlertCircle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
          <div className="text-xs flex-1">
            <p className="font-bold text-rose-800 text-sm">Verification Requires Attention</p>
            <p className="text-rose-700 mt-1">
              Admin Compliance Note: <span className="font-semibold">{existingVerification?.rejectionReason || "Uploaded documents were blurry or incomplete."}</span>
            </p>
            <p className="text-rose-600 text-[11px] mt-1 font-medium">Please review your submitted details below and click &quot;Update or Resubmit Documents&quot; to rectify your submission.</p>
          </div>
        </div>
      )}

      {/* Submitted Application Dossier View (Always visible when a submission exists and user is not in active edit mode) */}
      {existingVerification && !isEditing && (
        <div className="mt-8 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 rounded-2xl bg-slate-50 border border-slate-200">
            <div>
              <div className="flex items-center gap-2">
                <FileCheck2 className="w-4 h-4 text-emerald-700" />
                <span className="font-heading font-extrabold text-sm text-slate-800">
                  Submitted Compliance Dossier
                </span>
                <span className="text-[10px] bg-slate-200 text-slate-700 font-bold px-2 py-0.5 rounded font-mono">
                  REF: {existingVerification.id.slice(0, 8).toUpperCase()}
                </span>
              </div>
              <p className="text-xs text-slate-500 mt-0.5">
                Submitted on: <span className="font-semibold text-slate-700">{formatDateTime(existingVerification.createdAt)}</span>
              </p>
            </div>

            {!isVerified && (
              <button
                type="button"
                onClick={() => setIsEditing(true)}
                className="px-4 py-2 rounded-xl bg-white hover:bg-slate-100 border border-slate-300 text-slate-700 text-xs font-bold font-heading transition-colors cursor-pointer self-start sm:self-auto shadow-2xs"
              >
                Update / Resubmit Application
              </button>
            )}
          </div>

          {/* Audit Progression Timeline */}
          <div className="p-5 rounded-2xl border border-slate-200 bg-white space-y-3">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 font-heading">
              Audit Stage Timeline
            </span>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-1">
              <div className="flex items-center gap-3 p-3 rounded-xl bg-emerald-50/50 border border-emerald-100">
                <div className="w-8 h-8 rounded-full bg-emerald-600 text-white flex items-center justify-center font-bold text-xs shrink-0">
                  ✓
                </div>
                <div>
                  <div className="text-xs font-bold font-heading text-slate-800">1. Packet Received</div>
                  <div className="text-[10px] text-slate-500">ID &amp; declarations uploaded</div>
                </div>
              </div>

              <div className={`flex items-center gap-3 p-3 rounded-xl border ${
                isVerified 
                  ? "bg-emerald-50/50 border-emerald-100" 
                  : isUnderReview 
                    ? "bg-amber-50/50 border-amber-200 ring-1 ring-amber-300" 
                    : "bg-slate-50 border-slate-200"
              }`}>
                <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-xs shrink-0 ${
                  isVerified ? "bg-emerald-600 text-white" : isUnderReview ? "bg-amber-500 text-white animate-pulse" : "bg-slate-300 text-slate-600"
                }`}>
                  {isVerified ? "✓" : "2"}
                </div>
                <div>
                  <div className="text-xs font-bold font-heading text-slate-800">2. Compliance Audit</div>
                  <div className="text-[10px] text-slate-500">{isVerified ? "Passed AML / ID check" : "In queue (24-48h)"}</div>
                </div>
              </div>

              <div className={`flex items-center gap-3 p-3 rounded-xl border ${
                isVerified ? "bg-emerald-50/50 border-emerald-100" : "bg-slate-50 border-slate-200"
              }`}>
                <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-xs shrink-0 ${
                  isVerified ? "bg-emerald-600 text-white" : "bg-slate-200 text-slate-500"
                }`}>
                  {isVerified ? "✓" : "3"}
                </div>
                <div>
                  <div className="text-xs font-bold font-heading text-slate-800">3. Full Accreditation</div>
                  <div className="text-[10px] text-slate-500">{isVerified ? "Platform unlocked" : "Pending approval"}</div>
                </div>
              </div>
            </div>
          </div>

          {/* Dossier Detail Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            
            {/* Box 1: Identification & Legal Credentials */}
            <div className="p-5 rounded-2xl border border-slate-200 bg-white space-y-4">
              <div className="flex items-center gap-2 pb-2 border-b border-slate-100">
                <Landmark className="w-4 h-4 text-emerald-700" />
                <h4 className="font-heading font-bold text-sm text-slate-800">Legal Identification</h4>
              </div>

              <div className="space-y-3 text-xs">
                <div className="flex justify-between items-center py-1 border-b border-slate-50">
                  <span className="text-slate-500">Document Type:</span>
                  <span className="font-bold text-slate-800 font-heading">
                    {existingVerification.nidNumber ? "National Identity Card (NID)" : "International Passport"}
                  </span>
                </div>

                <div className="flex justify-between items-center py-1 border-b border-slate-50">
                  <span className="text-slate-500">Document Number:</span>
                  <span className="font-mono font-bold text-slate-900 bg-slate-100 px-2 py-0.5 rounded">
                    {existingVerification.nidNumber || existingVerification.passportNumber || "Not recorded"}
                  </span>
                </div>

                <div className="flex justify-between items-center py-1 border-b border-slate-50">
                  <span className="text-slate-500">Tax ID Number (TIN):</span>
                  <span className="font-mono font-bold text-slate-800">
                    {existingVerification.taxIdNumber || "Not Provided"}
                  </span>
                </div>

                {existingVerification.tradeLicenseNumber && (
                  <div className="flex justify-between items-center py-1 border-b border-slate-50">
                    <span className="text-slate-500">Trade License:</span>
                    <span className="font-mono font-bold text-slate-800">
                      {existingVerification.tradeLicenseNumber}
                    </span>
                  </div>
                )}

                <div className="py-1">
                  <span className="text-slate-500 block mb-1">Residential Address:</span>
                  <span className="font-semibold text-slate-800 bg-slate-50 p-2 rounded-xl block border border-slate-100">
                    {existingVerification.residentialAddress || "Not specified"}
                  </span>
                </div>
              </div>
            </div>

            {/* Box 2: Financial Suitability & AML Declarations */}
            <div className="p-5 rounded-2xl border border-slate-200 bg-white space-y-4">
              <div className="flex items-center gap-2 pb-2 border-b border-slate-100">
                <Coins className="w-4 h-4 text-emerald-700" />
                <h4 className="font-heading font-bold text-sm text-slate-800">Financial Suitability &amp; AML/CFT</h4>
              </div>

              <div className="space-y-3 text-xs">
                <div className="flex justify-between items-center py-1 border-b border-slate-50">
                  <span className="text-slate-500">Primary Source of Funds:</span>
                  <span className="font-bold text-slate-800 font-heading">
                    {existingVerification.sourceOfFunds || "Salary / Employment"}
                  </span>
                </div>

                <div className="flex justify-between items-center py-1 border-b border-slate-50">
                  <span className="text-slate-500">Declared Annual Income:</span>
                  <span className="font-bold text-emerald-700 font-heading">
                    {existingVerification.annualIncomeRange || "$50k - $100k"}
                  </span>
                </div>

                <div className="flex justify-between items-center py-1 border-b border-slate-50">
                  <span className="text-slate-500">Declared Net Worth Bracket:</span>
                  <span className="font-bold text-slate-800 font-heading">
                    {existingVerification.netWorthRange || "$250k - $1M"}
                  </span>
                </div>

                <div className="flex justify-between items-center py-1 border-b border-slate-50">
                  <span className="text-slate-500">PEP (Politically Exposed Person):</span>
                  <span className={`font-bold px-2 py-0.5 rounded text-[10px] font-heading ${
                    existingVerification.pepDeclaration ? "bg-amber-100 text-amber-800" : "bg-emerald-100 text-emerald-800"
                  }`}>
                    {existingVerification.pepDeclaration ? "Declared PEP" : "Non-PEP Confirmed"}
                  </span>
                </div>

                <div className="flex justify-between items-center py-1">
                  <span className="text-slate-500">Regulatory Clearance:</span>
                  <span className="font-bold text-slate-800 font-heading">
                    Bangladesh Bank &amp; AML/CFT Guidelines
                  </span>
                </div>
              </div>
            </div>

          </div>

          {/* Box 3: Uploaded Documents Vault with Interactive Previews */}
          <div className="p-5 rounded-2xl border border-slate-200 bg-white space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-emerald-700" />
                <h4 className="font-heading font-bold text-sm text-slate-800">
                  Encrypted Document Vault Files
                </h4>
              </div>
              <span className="text-[10px] text-slate-500 bg-slate-100 px-2 py-0.5 rounded font-mono">
                Click any document to inspect and view
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 pt-1">
              {[
                {
                  label: "Government ID (Front)",
                  name: existingVerification.frontMediaName || "ID_Front_Document.enc",
                  url: getAuthorizedMediaUrl(existingVerification.frontAccessUrl),
                  mimeType: existingVerification.frontMimeType,
                  present: existingVerification.hasFront,
                },
                {
                  label: "Government ID (Back)",
                  name: existingVerification.backMediaName || "ID_Back_Document.enc",
                  url: getAuthorizedMediaUrl(existingVerification.backAccessUrl),
                  mimeType: existingVerification.backMimeType,
                  present: existingVerification.hasBack,
                },
                {
                  label: "Biometric Live Selfie",
                  name: existingVerification.selfieMediaName || "Liveness_Selfie.enc",
                  url: getAuthorizedMediaUrl(existingVerification.selfieAccessUrl),
                  mimeType: existingVerification.selfieMimeType,
                  present: existingVerification.hasSelfie,
                },
                {
                  label: "Proof of Address (Utility)",
                  name: existingVerification.poaMediaName || "Utility_Bill_POA.enc",
                  url: getAuthorizedMediaUrl(existingVerification.poaAccessUrl),
                  mimeType: existingVerification.poaMimeType,
                  present: existingVerification.hasPoa,
                },
                {
                  label: "Proof of Funds / Bank Doc",
                  name: existingVerification.proofOfFundsMediaName || "Funds_Verification.enc",
                  url: getAuthorizedMediaUrl(existingVerification.proofOfFundsAccessUrl),
                  mimeType: existingVerification.proofOfFundsMimeType,
                  present: existingVerification.hasProofOfFunds,
                },
                {
                  label: "TIN Certificate Document",
                  name: existingVerification.tinCertificateMediaName || "Tax_Certificate.enc",
                  url: getAuthorizedMediaUrl(existingVerification.tinCertificateAccessUrl),
                  mimeType: existingVerification.tinCertificateMimeType,
                  present: existingVerification.hasTinCertificate,
                },
              ]
                .filter((doc) => doc.present)
                .map((doc, idx) => {
                  const isImage = !doc.mimeType?.includes("pdf") && !doc.name.toLowerCase().endsWith(".pdf");

                  return (
                    <div
                      key={idx}
                      className="p-3.5 rounded-2xl bg-slate-50/80 border border-slate-200/80 flex flex-col justify-between hover:bg-slate-100/60 transition-all shadow-2xs space-y-3"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-1.5 min-w-0">
                          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                          <span className="text-xs font-bold font-heading text-slate-800 truncate">
                            {doc.label}
                          </span>
                        </div>
                        <span className="text-[9px] font-bold text-emerald-800 bg-emerald-100/80 px-1.5 py-0.5 rounded uppercase font-heading">
                          Encrypted
                        </span>
                      </div>

                      {/* Visual Thumbnail or Document Card */}
                      <div
                        onClick={() => setPreviewModal({ isOpen: true, title: doc.label, url: doc.url || "", fileName: doc.name, mimeType: doc.mimeType })}
                        className="relative h-28 w-full rounded-xl overflow-hidden bg-slate-900 border border-slate-800 cursor-pointer group shadow-2xs"
                        title="Click to zoom preview"
                      >
                        {doc.url && isImage ? (
                          <img
                            src={doc.url}
                            alt={doc.label}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                            onError={(e) => {
                              // Hide broken image and fall back to dark certificate card
                              (e.target as HTMLElement).style.display = "none";
                            }}
                          />
                        ) : null}
                        <div className="absolute inset-0 bg-slate-950/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-1.5 text-white text-xs font-bold font-heading">
                          <Eye className="w-4 h-4 text-emerald-400" />
                          <span>Inspect Document</span>
                        </div>
                        <div className="p-3 h-full flex flex-col justify-between text-white/90">
                          <div className="flex items-center gap-1.5 text-xs font-bold font-heading text-emerald-400">
                            <ShieldCheck className="w-4 h-4" />
                            <span>Encrypted Vault File</span>
                          </div>
                          <div className="text-[11px] font-mono text-slate-300 truncate bg-slate-950/60 p-1.5 rounded-lg border border-slate-800/80">
                            {doc.name}
                          </div>
                        </div>
                      </div>

                      {/* Card Action Toolbar */}
                      <div className="pt-2 border-t border-slate-200/50 flex items-center justify-between text-xs">
                        <span className="text-[10px] text-slate-400 font-mono truncate max-w-[100px]">
                          {doc.name}
                        </span>

                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => setPreviewModal({ isOpen: true, title: doc.label, url: doc.url || "", fileName: doc.name, mimeType: doc.mimeType })}
                            className="px-2.5 py-1 rounded-lg bg-white hover:bg-emerald-50 border border-slate-200 hover:border-emerald-600 text-slate-700 hover:text-emerald-800 text-[11px] font-bold font-heading flex items-center gap-1 transition-colors cursor-pointer shadow-2xs"
                            title="View document preview"
                          >
                            <Eye className="w-3.5 h-3.5" />
                            <span>View</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDownloadDocument(doc.url, doc.name, doc.label)}
                            className="px-2.5 py-1 rounded-lg bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 hover:border-emerald-300 text-emerald-800 text-[11px] font-bold font-heading flex items-center gap-1 transition-colors cursor-pointer shadow-2xs"
                            title="Download document to computer"
                          >
                            <Download className="w-3.5 h-3.5" />
                            <span>Download</span>
                          </button>
                          {doc.url && (
                            <a
                              href={doc.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="p-1 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-200 transition-colors"
                              title="Open document in new tab"
                            >
                              <ExternalLink className="w-3.5 h-3.5" />
                            </a>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
            </div>
          </div>

        </div>
      )}

      {/* State D: Submission Wizard (Visible when unsubmitted OR user clicked update/resubmit) */}
      {(isUnsubmitted || isEditing) && (
        <div className="mt-8 pt-6 border-t border-slate-100">
          
          {isEditing && (
            <div className="mb-6 flex items-center justify-between p-4 rounded-2xl bg-amber-50 border border-amber-200">
              <div className="text-xs text-amber-900">
                <span className="font-bold">Editing Application:</span> Update your identification or document uploads below and submit to update your verification packet.
              </div>
              <button
                type="button"
                onClick={() => setIsEditing(false)}
                className="px-3 py-1.5 rounded-xl bg-white hover:bg-slate-100 border border-slate-200 text-xs font-bold font-heading text-slate-700 cursor-pointer"
              >
                Cancel &amp; View Submitted Dossier
              </button>
            </div>
          )}
          {/* Wizard Step Bar */}
          <div className="grid grid-cols-3 gap-2 sm:gap-4 mb-8">
            <button
              type="button"
              onClick={() => setCurrentStep(1)}
              className={`p-3 rounded-2xl border text-left transition-all cursor-pointer ${
                currentStep === 1
                  ? "border-emerald-600 bg-emerald-50/60 ring-1 ring-emerald-600 shadow-sm"
                  : isStep1Valid
                    ? "border-emerald-200 bg-emerald-50/20"
                    : "border-slate-200 bg-slate-50/50"
              }`}
            >
              <div className="flex items-center gap-2">
                <span
                  className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-black shrink-0 ${
                    currentStep === 1 || isStep1Valid
                      ? "bg-[#064e3b] text-white"
                      : "bg-slate-200 text-slate-600"
                  }`}
                >
                  {isStep1Valid && currentStep !== 1 ? "✓" : "1"}
                </span>
                <div className="overflow-hidden">
                  <p className="text-xs font-bold text-slate-800 truncate">Identity Proof</p>
                  <p className="text-[10px] text-slate-500 hidden sm:block truncate">ID & Biometrics</p>
                </div>
              </div>
            </button>

            <button
              type="button"
              onClick={() => (isStep1Valid ? setCurrentStep(2) : handleNextStep())}
              className={`p-3 rounded-2xl border text-left transition-all cursor-pointer ${
                currentStep === 2
                  ? "border-emerald-600 bg-emerald-50/60 ring-1 ring-emerald-600 shadow-sm"
                  : isStep2Valid
                    ? "border-emerald-200 bg-emerald-50/20"
                    : "border-slate-200 bg-slate-50/50"
              }`}
            >
              <div className="flex items-center gap-2">
                <span
                  className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-black shrink-0 ${
                    currentStep === 2 || isStep2Valid
                      ? "bg-[#064e3b] text-white"
                      : "bg-slate-200 text-slate-600"
                  }`}
                >
                  {isStep2Valid && currentStep !== 2 ? "✓" : "2"}
                </span>
                <div className="overflow-hidden">
                  <p className="text-xs font-bold text-slate-800 truncate">Address & Tax</p>
                  <p className="text-[10px] text-slate-500 hidden sm:block truncate">Residence & TIN</p>
                </div>
              </div>
            </button>

            <button
              type="button"
              onClick={() => (isStep1Valid && isStep2Valid ? setCurrentStep(3) : handleNextStep())}
              className={`p-3 rounded-2xl border text-left transition-all cursor-pointer ${
                currentStep === 3
                  ? "border-emerald-600 bg-emerald-50/60 ring-1 ring-emerald-600 shadow-sm"
                  : "border-slate-200 bg-slate-50/50"
              }`}
            >
              <div className="flex items-center gap-2">
                <span
                  className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-black shrink-0 ${
                    currentStep === 3
                      ? "bg-[#064e3b] text-white"
                      : "bg-slate-200 text-slate-600"
                  }`}
                >
                  3
                </span>
                <div className="overflow-hidden">
                  <p className="text-xs font-bold text-slate-800 truncate">
                    {user.role === "INVESTOR" ? "Suitability" : "Business / KYB"}
                  </p>
                  <p className="text-[10px] text-slate-500 hidden sm:block truncate">Role Details</p>
                </div>
              </div>
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            {/* STEP 1: Identification & Selfie */}
            {currentStep === 1 && (
              <div className="space-y-6 animate-in fade-in duration-200">
                <div className="border-b border-slate-100 pb-3">
                  <h4 className="font-heading font-bold text-base text-slate-900 flex items-center gap-2">
                    <Scale className="w-4 h-4 text-[#064e3b]" />
                    Step 1: Government Identification & Liveness Check
                  </h4>
                  <p className="text-xs text-slate-500 mt-1">
                    Upload a valid government-issued ID and a clear selfie for fraud prevention.
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <label className="space-y-1 block">
                    <span className="text-xs font-bold text-slate-700">Document Type</span>
                    <select
                      value={docType}
                      onChange={(e) => setDocType(e.target.value as any)}
                      className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs font-semibold text-slate-700 outline-none focus:border-[#064e3b] focus:bg-white"
                    >
                      <option value="NID">National Identity Card (NID / Smart Card)</option>
                      <option value="PASSPORT">International Passport</option>
                    </select>
                  </label>

                  {docType === "NID" ? (
                    <label className="space-y-1 block">
                      <span className="text-xs font-bold text-slate-700">National ID (NID) Number <span className="text-rose-500">*</span></span>
                      <input
                        type="text"
                        placeholder="e.g. 19942692582000123"
                        value={nidNumber}
                        onChange={(e) => setNidNumber(e.target.value)}
                        className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs font-semibold text-slate-700 outline-none focus:border-[#064e3b] focus:bg-white"
                        required
                      />
                    </label>
                  ) : (
                    <label className="space-y-1 block">
                      <span className="text-xs font-bold text-slate-700">Passport Number <span className="text-rose-500">*</span></span>
                      <input
                        type="text"
                        placeholder="e.g. A12345678"
                        value={passportNumber}
                        onChange={(e) => setPassportNumber(e.target.value)}
                        className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs font-semibold text-slate-700 outline-none focus:border-[#064e3b] focus:bg-white"
                        required
                      />
                    </label>
                  )}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className="text-xs font-bold text-slate-700 block mb-1.5 flex items-center gap-1.5">
                      <FileText className="w-3.5 h-3.5 text-[#064e3b]" />
                      ID Front Side <span className="text-rose-500">*</span>
                    </label>
                    <FileUploadDropzone
                      category="KYC_DOCUMENT"
                      isPublic={false}
                      label="Upload ID Front"
                      description="JPEG, PNG or PDF (max 20MB)"
                      currentMedia={frontMedia ? { id: frontMedia.id, fileName: frontMedia.originalName, status: "UPLOADED" } : undefined}
                      onUploadSuccess={(media) => setFrontMedia({ id: media.id, originalName: media.originalName })}
                      onRemove={() => setFrontMedia(null)}
                    />
                  </div>

                  <div>
                    <label className="text-xs font-bold text-slate-700 block mb-1.5 flex items-center gap-1.5">
                      <FileCheck2 className="w-3.5 h-3.5 text-[#064e3b]" />
                      ID Back Side {docType === "NID" && <span className="text-rose-500">*</span>}
                    </label>
                    <FileUploadDropzone
                      category="KYC_DOCUMENT"
                      isPublic={false}
                      label="Upload ID Back"
                      description="Required for NID"
                      currentMedia={backMedia ? { id: backMedia.id, fileName: backMedia.originalName, status: "UPLOADED" } : undefined}
                      onUploadSuccess={(media) => setBackMedia({ id: media.id, originalName: media.originalName })}
                      onRemove={() => setBackMedia(null)}
                    />
                  </div>

                  <div>
                    <label className="text-xs font-bold text-slate-700 block mb-1.5 flex items-center gap-1.5">
                      <UserCheck className="w-3.5 h-3.5 text-[#064e3b]" />
                      Selfie Photo <span className="text-rose-500">*</span>
                    </label>
                    <FileUploadDropzone
                      category="KYC_DOCUMENT"
                      isPublic={false}
                      label="Upload Selfie Match"
                      description="Clear face holding document"
                      currentMedia={selfieMedia ? { id: selfieMedia.id, fileName: selfieMedia.originalName, status: "UPLOADED" } : undefined}
                      onUploadSuccess={(media) => setSelfieMedia({ id: media.id, originalName: media.originalName })}
                      onRemove={() => setSelfieMedia(null)}
                    />
                  </div>
                </div>

                <div className="flex justify-end pt-4 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={handleNextStep}
                    disabled={!isStep1Valid}
                    className="px-5 py-2.5 rounded-xl bg-[#064e3b] hover:bg-[#053d2e] disabled:opacity-50 text-white font-heading font-bold text-xs transition-all flex items-center gap-2 cursor-pointer shadow-sm"
                  >
                    <span>Continue to Address & Tax</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            )}

            {/* STEP 2: Residential Address & Tax ID */}
            {currentStep === 2 && (
              <div className="space-y-6 animate-in fade-in duration-200">
                <div className="border-b border-slate-100 pb-3">
                  <h4 className="font-heading font-bold text-base text-slate-900 flex items-center gap-2">
                    <Landmark className="w-4 h-4 text-[#064e3b]" />
                    Step 2: Residential Address & Tax Identification
                  </h4>
                  <p className="text-xs text-slate-500 mt-1">
                    Enter your residential street address and tax identification details.
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <label className="space-y-1 block">
                    <span className="text-xs font-bold text-slate-700">
                      Residential Street Address <span className="text-rose-500">*</span>
                    </span>
                    <input
                      type="text"
                      placeholder="Street, Area, City, Postal Code, Country"
                      value={residentialAddress}
                      onChange={(e) => setResidentialAddress(e.target.value)}
                      className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs font-semibold text-slate-700 outline-none focus:border-[#064e3b] focus:bg-white"
                      required
                    />
                  </label>

                  <label className="space-y-1 block">
                    <span className="text-xs font-bold text-slate-700">Tax Identification Number (TIN / e-TIN)</span>
                    <input
                      type="text"
                      placeholder="e.g. 12-digit e-TIN or National Tax Number"
                      value={taxIdNumber}
                      onChange={(e) => setTaxIdNumber(e.target.value)}
                      className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs font-semibold text-slate-700 outline-none focus:border-[#064e3b] focus:bg-white"
                    />
                  </label>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs font-bold text-slate-700 block mb-1.5 flex items-center gap-1.5">
                      <Receipt className="w-3.5 h-3.5 text-[#064e3b]" />
                      Proof of Address (Utility Bill / Bank Statement)
                    </label>
                    <FileUploadDropzone
                      category="KYC_DOCUMENT"
                      isPublic={false}
                      label="Upload Utility or Bank Statement"
                      description="Issued within last 90 days (PDF/PNG)"
                      currentMedia={poaMedia ? { id: poaMedia.id, fileName: poaMedia.originalName, status: "UPLOADED" } : undefined}
                      onUploadSuccess={(media) => setPoaMedia({ id: media.id, originalName: media.originalName })}
                      onRemove={() => setPoaMedia(null)}
                    />
                  </div>

                  <div>
                    <label className="text-xs font-bold text-slate-700 block mb-1.5 flex items-center gap-1.5">
                      <FileSpreadsheet className="w-3.5 h-3.5 text-[#064e3b]" />
                      Tax / e-TIN Certificate Copy
                    </label>
                    <FileUploadDropzone
                      category="KYC_DOCUMENT"
                      isPublic={false}
                      label="Upload TIN Certificate (PDF/Image)"
                      description="Issued by Tax Authority"
                      currentMedia={tinCertificateMedia ? { id: tinCertificateMedia.id, fileName: tinCertificateMedia.originalName, status: "UPLOADED" } : undefined}
                      onUploadSuccess={(media) => setTinCertificateMedia({ id: media.id, originalName: media.originalName })}
                      onRemove={() => setTinCertificateMedia(null)}
                    />
                  </div>
                </div>

                <div className="flex items-center justify-between pt-4 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={handlePrevStep}
                    className="px-4 py-2.5 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-700 font-heading font-bold text-xs transition-all flex items-center gap-1.5 cursor-pointer"
                  >
                    <ArrowLeft className="w-3.5 h-3.5" />
                    <span>Back</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleNextStep}
                    disabled={!isStep2Valid}
                    className="px-5 py-2.5 rounded-xl bg-[#064e3b] hover:bg-[#053d2e] disabled:opacity-50 text-white font-heading font-bold text-xs transition-all flex items-center gap-2 cursor-pointer shadow-sm"
                  >
                    <span>Continue to Step 3</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            )}

            {/* STEP 3: Role-Specific Details */}
            {currentStep === 3 && (
              <div className="space-y-6 animate-in fade-in duration-200">
                <div className="border-b border-slate-100 pb-3">
                  <h4 className="font-heading font-bold text-base text-slate-900 flex items-center gap-2">
                    {user.role === "INVESTOR" ? (
                      <Coins className="w-4 h-4 text-[#064e3b]" />
                    ) : (
                      <Building2 className="w-4 h-4 text-[#064e3b]" />
                    )}
                    Step 3: {user.role === "INVESTOR" ? "Source of Funds & Suitability" : "Business Registration & KYB"}
                  </h4>
                  <p className="text-xs text-slate-500 mt-1">
                    {user.role === "INVESTOR"
                      ? "Declare your primary capital origin and investor accreditation bracket."
                      : "Provide corporate trade license and business registry credentials."}
                  </p>
                </div>

                {user.role === "INVESTOR" ? (
                  <div className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <label className="space-y-1 block">
                        <span className="text-xs font-bold text-slate-700">Primary Source of Funds</span>
                        <select
                          value={sourceOfFunds}
                          onChange={(e) => setSourceOfFunds(e.target.value)}
                          className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs font-semibold text-slate-700 outline-none focus:border-[#064e3b] focus:bg-white"
                        >
                          <option value="SALARY">Employment / Salary</option>
                          <option value="BUSINESS_PROFIT">Business Profit / Dividends</option>
                          <option value="INVESTMENTS">Capital Gains / Exits</option>
                          <option value="INHERITANCE">Inheritance / Trust</option>
                          <option value="SAVINGS">Personal Savings</option>
                          <option value="OTHER">Other Qualified Capital</option>
                        </select>
                      </label>

                      <label className="space-y-1 block">
                        <span className="text-xs font-bold text-slate-700">Annual Income</span>
                        <select
                          value={annualIncomeRange}
                          onChange={(e) => setAnnualIncomeRange(e.target.value)}
                          className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs font-semibold text-slate-700 outline-none focus:border-[#064e3b] focus:bg-white"
                        >
                          <option value="< $50k">Less than $50,000</option>
                          <option value="$50k - $100k">$50,000 - $100,000</option>
                          <option value="$100k - $250k">$100,000 - $250,000</option>
                          <option value="$250k - $1M">$250,000 - $1,000,000</option>
                          <option value="$1M+">$1,000,000+</option>
                        </select>
                      </label>

                      <label className="space-y-1 block">
                        <span className="text-xs font-bold text-slate-700">Net Worth Bracket</span>
                        <select
                          value={netWorthRange}
                          onChange={(e) => setNetWorthRange(e.target.value)}
                          className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs font-semibold text-slate-700 outline-none focus:border-[#064e3b] focus:bg-white"
                        >
                          <option value="< $100k">Under $100,000</option>
                          <option value="$100k - $250k">$100,000 - $250,000</option>
                          <option value="$250k - $1M">$250,000 - $1,000,000</option>
                          <option value="$1M - $5M">$1,000,000 - $5,000,000</option>
                          <option value="$5M+">$5,000,000+</option>
                        </select>
                      </label>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-start">
                      <div>
                        <label className="text-xs font-bold text-slate-700 block mb-1.5 flex items-center gap-1.5">
                          <Landmark className="w-3.5 h-3.5 text-[#064e3b]" />
                          Proof of Funds / Bank Solvency (Optional)
                        </label>
                        <FileUploadDropzone
                          category="KYC_DOCUMENT"
                          isPublic={false}
                          label="Upload Solvency or Bank Letter"
                          description="Confirms investing liquidity (PDF/PNG)"
                          currentMedia={proofOfFundsMedia ? { id: proofOfFundsMedia.id, fileName: proofOfFundsMedia.originalName, status: "UPLOADED" } : undefined}
                          onUploadSuccess={(media) => setProofOfFundsMedia({ id: media.id, originalName: media.originalName })}
                          onRemove={() => setProofOfFundsMedia(null)}
                        />
                      </div>

                      <div className="p-4 rounded-2xl border border-slate-200 bg-slate-50 space-y-2 mt-4 sm:mt-0">
                        <div className="flex items-start gap-3">
                          <input
                            type="checkbox"
                            id="pepCheck"
                            checked={pepDeclaration}
                            onChange={(e) => setPepDeclaration(e.target.checked)}
                            className="mt-1 h-4 w-4 rounded border-slate-300 text-[#064e3b] focus:ring-[#064e3b]"
                          />
                          <label htmlFor="pepCheck" className="text-xs text-slate-700 cursor-pointer">
                            <span className="font-bold text-slate-900 block">Politically Exposed Person (PEP)</span>
                            Check only if you or an immediate family member hold a prominent public office or government role.
                          </label>
                        </div>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-4">
                    <label className="space-y-1 block">
                      <span className="text-xs font-bold text-slate-700">Trade License / Incorporation Number</span>
                      <input
                        type="text"
                        placeholder="e.g. TRAD/DNCC/102948/2024"
                        value={tradeLicenseNumber}
                        onChange={(e) => setTradeLicenseNumber(e.target.value)}
                        className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs font-semibold text-slate-700 outline-none focus:border-[#064e3b] focus:bg-white"
                      />
                    </label>

                    <div>
                      <label className="text-xs font-bold text-slate-700 block mb-1.5 flex items-center gap-1.5">
                        <Building2 className="w-3.5 h-3.5 text-[#064e3b]" />
                        Trade License / Certificate of Incorporation
                      </label>
                      <FileUploadDropzone
                        category="KYC_DOCUMENT"
                        isPublic={false}
                        label="Upload Trade License Document"
                        description="PDF or scanned image copy"
                        currentMedia={tradeLicenseMedia ? { id: tradeLicenseMedia.id, fileName: tradeLicenseMedia.originalName, status: "UPLOADED" } : undefined}
                        onUploadSuccess={(media) => setTradeLicenseMedia({ id: media.id, originalName: media.originalName })}
                        onRemove={() => setTradeLicenseMedia(null)}
                      />
                    </div>
                  </div>
                )}

                <div className="flex items-center justify-between pt-4 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={handlePrevStep}
                    className="px-4 py-2.5 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-700 font-heading font-bold text-xs transition-all flex items-center gap-1.5 cursor-pointer"
                  >
                    <ArrowLeft className="w-3.5 h-3.5" />
                    <span>Back</span>
                  </button>

                  <button
                    type="submit"
                    disabled={submitKycMutation.isPending || !frontMedia || !selfieMedia || !residentialAddress.trim()}
                    className="px-6 py-2.5 rounded-xl bg-[#064e3b] hover:bg-[#053d2e] disabled:opacity-50 text-white font-heading font-bold text-xs transition-all flex items-center gap-2 cursor-pointer shadow-sm"
                  >
                    {submitKycMutation.isPending ? (
                      <InvestraInlineLoader label="Encrypting & submitting..." />
                    ) : (
                      <>
                        <Shield className="w-4 h-4 text-emerald-300" />
                        <span>Submit Verification</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            )}
          </form>
        </div>
      )}
      {/* Document Inspection Lightbox Modal */}
      {previewModal.isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 p-4 backdrop-blur-xs">
          <div className="relative flex max-h-[92vh] w-full max-w-4xl flex-col rounded-3xl border border-slate-200 bg-white shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-150">
            {/* Modal Header */}
            <div className="flex items-center justify-between border-b border-slate-100 p-4 bg-slate-50">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-emerald-700" />
                <div>
                  <h4 className="font-heading font-black text-sm text-slate-800">
                    {previewModal.title}
                  </h4>
                  {previewModal.fileName && (
                    <span className="text-[11px] font-mono text-slate-400">
                      {previewModal.fileName}
                    </span>
                  )}
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleDownloadDocument(previewModal.url, previewModal.fileName, previewModal.title)}
                  className="px-3 py-1.5 rounded-xl border border-emerald-600 bg-emerald-600 hover:bg-emerald-700 text-xs font-bold font-heading text-white flex items-center gap-1.5 transition-colors shadow-2xs cursor-pointer"
                  title="Download file"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Download</span>
                </button>
                {previewModal.url && (
                  <a
                    href={previewModal.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-3 py-1.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-100 text-xs font-bold font-heading text-slate-700 flex items-center gap-1.5 transition-colors shadow-2xs"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                    <span>Open Full Screen</span>
                  </a>
                )}
                <button
                  type="button"
                  onClick={() => setPreviewModal({ isOpen: false, title: "", url: "" })}
                  className="rounded-xl p-1.5 text-slate-400 hover:bg-slate-200 hover:text-slate-700 transition-colors cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Modal Body */}
            <div className="flex-1 overflow-auto p-6 bg-slate-900/5 flex flex-col items-center justify-center min-h-[360px] gap-4">
              {previewModal.url ? (
                previewModal.mimeType?.includes("pdf") || previewModal.url.toLowerCase().includes(".pdf") ? (
                  <iframe
                    src={previewModal.url}
                    title={previewModal.title}
                    className="h-[65vh] w-full rounded-2xl border border-slate-200 bg-white shadow-sm"
                  />
                ) : (
                  <img
                    src={previewModal.url}
                    alt={previewModal.title}
                    className="max-h-[65vh] w-auto max-w-full rounded-2xl object-contain shadow-md border border-slate-200"
                    onError={(e) => {
                      (e.target as HTMLElement).style.display = "none";
                    }}
                  />
                )
              ) : null}

              {/* Dossier Card inside modal */}
              <div className="w-full max-w-xl rounded-2xl bg-white border border-slate-200 p-4 shadow-sm flex flex-col sm:flex-row items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 grid place-items-center shrink-0">
                    <FileCheck2 className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="text-xs font-bold font-heading text-slate-800">
                      {previewModal.title}
                    </div>
                    <div className="text-[11px] text-slate-500 font-mono">
                      REF: {existingVerification?.id.slice(0, 8).toUpperCase() || "INVESTRA"} • {existingVerification?.nidNumber || existingVerification?.passportNumber || "Verified Identity"}
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => handleDownloadDocument(previewModal.url, previewModal.fileName, previewModal.title)}
                  className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold font-heading flex items-center gap-1.5 transition-colors cursor-pointer shrink-0 shadow-sm"
                >
                  <Download className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Download Dossier</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
