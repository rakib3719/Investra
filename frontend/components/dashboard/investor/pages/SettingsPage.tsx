"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import {
  Bell,
  Building2,
  Check,
  CheckCircle2,
  AlertCircle,
  Loader2,
  ChevronRight,
  CircleUserRound,
  CreditCard,
  Eye,
  EyeOff,
  Fingerprint,
  KeyRound,
  Lock,
  ShieldCheck,
  SlidersHorizontal,
  ArrowRight,
  X,
} from "lucide-react";
import type { AuthUser } from "@/lib/auth/types";
import { toast } from "@/lib/toast";
import { Panel, PrimaryButton, SecondaryButton, SectionHeading, StatusPill } from "../InvestorUI";
import { authApi } from "@/lib/auth/auth-api";
import { useChangePasswordMutation } from "@/lib/auth/auth-hooks";
import { useMyProfileQuery, useUpdateMyProfileMutation } from "@/lib/profile/profile-hooks";
import { useMyKycQuery } from "@/lib/kyc/kyc-hooks";
import { InvestraInlineLoader } from "@/components/ui/InvestraLoader";

const settingsNavigation = [
  { id: "all", label: "All settings", icon: SlidersHorizontal },
  { id: "personal", label: "Personal information", icon: CircleUserRound },
  { id: "security", label: "Security & Access", icon: Lock },
  { id: "preferences", label: "Investment preferences", icon: SlidersHorizontal },
  { id: "notifications", label: "Notifications & Alerts", icon: Bell },
  { id: "payout", label: "Payout & Distribution", icon: CreditCard },
];

export function SettingsPage({ user }: { user: AuthUser }) {
  const [activeTab, setActiveTab] = useState<string>("all");

  // Real user profile data & mutation
  const profileQuery = useMyProfileQuery();
  const updateProfileMutation = useUpdateMyProfileMutation();
  const kycQuery = useMyKycQuery();

  // Profile Form state
  const [firstName, setFirstName] = useState(user.firstName || "");
  const [lastName, setLastName] = useState(user.lastName || "");
  const [phone, setPhone] = useState(user.phone || "");

  useEffect(() => {
    if (profileQuery.data?.account) {
      if (profileQuery.data.account.firstName) setFirstName(profileQuery.data.account.firstName);
      if (profileQuery.data.account.lastName) setLastName(profileQuery.data.account.lastName);
      if (profileQuery.data.account.phone) setPhone(profileQuery.data.account.phone);
    }
  }, [profileQuery.data]);

  // Security & Password state
  const changePasswordMutation = useChangePasswordMutation();
  const [isChangingPassword, setIsChangingPassword] = useState(false);
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showCurrentPass, setShowCurrentPass] = useState(false);
  const [showNewPass, setShowNewPass] = useState(false);
  const [showConfirmPass, setShowConfirmPass] = useState(false);
  const [isVerifyingCurrent, setIsVerifyingCurrent] = useState(false);
  const [currentPasswordStatus, setCurrentPasswordStatus] = useState<"idle" | "valid" | "invalid">("idle");
  const [currentPasswordError, setCurrentPasswordError] = useState("");

  const handleVerifyCurrentPassword = async () => {
    if (!currentPassword) {
      toast.error("Please enter your current password first.");
      return;
    }
    setIsVerifyingCurrent(true);
    setCurrentPasswordError("");
    try {
      const res = await authApi.verifyCurrentPassword(currentPassword);
      if (res.isValid) {
        setCurrentPasswordStatus("valid");
        toast.success("Current password verified. You can now set your new password.");
      } else {
        setCurrentPasswordStatus("invalid");
        setCurrentPasswordError(res.message || "Current password does not match our records.");
        toast.error(res.message || "Current password does not match.");
      }
    } catch (err: any) {
      setCurrentPasswordStatus("invalid");
      const msg = err?.response?.data?.message || err?.message || "Current password is incorrect.";
      setCurrentPasswordError(msg);
      toast.error(msg);
    } finally {
      setIsVerifyingCurrent(false);
    }
  };

  // Investment preferences state
  const [riskTolerance, setRiskTolerance] = useState("Balanced growth");
  const [minInvestment, setMinInvestment] = useState("$5,000");
  const [preferredStage, setPreferredStage] = useState("Series A to Growth");
  const [targetReturn, setTargetReturn] = useState("12% – 20%");
  const [selectedThemes, setSelectedThemes] = useState<string[]>([
    "Clean energy",
    "Climate agriculture",
    "Inclusive health",
    "Circular economy",
  ]);

  // Notifications state
  const [dealAlerts, setDealAlerts] = useState(true);
  const [termSheetUpdates, setTermSheetUpdates] = useState(true);
  const [quarterlyEsgReports, setQuarterlyEsgReports] = useState(true);

  // Load saved preferences from localStorage if available
  useEffect(() => {
    try {
      const savedPrefs = localStorage.getItem("investra_investor_prefs");
      if (savedPrefs) {
        const parsed = JSON.parse(savedPrefs);
        if (parsed.riskTolerance) setRiskTolerance(parsed.riskTolerance);
        if (parsed.minInvestment) setMinInvestment(parsed.minInvestment);
        if (parsed.preferredStage) setPreferredStage(parsed.preferredStage);
        if (parsed.targetReturn) setTargetReturn(parsed.targetReturn);
        if (parsed.selectedThemes) setSelectedThemes(parsed.selectedThemes);
      }

      const savedNotifs = localStorage.getItem("investra_investor_notifs");
      if (savedNotifs) {
        const parsed = JSON.parse(savedNotifs);
        if (typeof parsed.dealAlerts === "boolean") setDealAlerts(parsed.dealAlerts);
        if (typeof parsed.termSheetUpdates === "boolean") setTermSheetUpdates(parsed.termSheetUpdates);
        if (typeof parsed.quarterlyEsgReports === "boolean") setQuarterlyEsgReports(parsed.quarterlyEsgReports);
      }
    } catch {
      // ignore
    }
  }, []);

  // Handlers
  const handleSaveProfile = async () => {
    try {
      await updateProfileMutation.mutateAsync({
        firstName: firstName.trim(),
        lastName: lastName.trim(),
        phone: phone.trim() || undefined,
      });
      toast.success("Personal information updated successfully.", { title: "Profile Saved" });
    } catch (err: any) {
      toast.error(err?.response?.data?.message || err.message || "Failed to update profile.");
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setCurrentPasswordError("");

    if (!currentPassword) {
      setCurrentPasswordError("Please enter your current password.");
      toast.error("Please enter your current password.");
      return;
    }

    // Step 1: Check old password against database first!
    if (currentPasswordStatus !== "valid") {
      setIsVerifyingCurrent(true);
      try {
        const verifyRes = await authApi.verifyCurrentPassword(currentPassword);
        if (!verifyRes.isValid) {
          setCurrentPasswordStatus("invalid");
          setCurrentPasswordError(verifyRes.message || "Current password does not match.");
          toast.error(verifyRes.message || "Current password does not match.");
          setIsVerifyingCurrent(false);
          return;
        }
        setCurrentPasswordStatus("valid");
      } catch (err: any) {
        setCurrentPasswordStatus("invalid");
        const msg = err?.response?.data?.message || err?.message || "Current password is incorrect.";
        setCurrentPasswordError(msg);
        toast.error(msg);
        setIsVerifyingCurrent(false);
        return;
      } finally {
        setIsVerifyingCurrent(false);
      }
    }

    // Step 2: Validate new password requirements
    if (newPassword.length < 12) {
      toast.error("New password must be at least 12 characters long.");
      return;
    }
    if (!/(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9])/.test(newPassword)) {
      toast.error("New password must include uppercase, lowercase, numbers, and symbols.");
      return;
    }
    if (newPassword === currentPassword) {
      toast.error("New password must be different from your current password.");
      return;
    }
    if (newPassword !== confirmPassword) {
      toast.error("New passwords do not match.");
      return;
    }

    // Step 3: Perform secure backend change
    try {
      await changePasswordMutation.mutateAsync({
        currentPassword,
        newPassword,
      });
      toast.success("Your password has been changed successfully.", { title: "Password Changed" });
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      setCurrentPasswordStatus("idle");
      setCurrentPasswordError("");
      setIsChangingPassword(false);
    } catch (err: any) {
      const msg = err?.response?.data?.message || err.message || "Failed to change password. Please verify current password.";
      if (msg.toLowerCase().includes("current password")) {
        setCurrentPasswordStatus("invalid");
        setCurrentPasswordError(msg);
      }
      toast.error(msg);
    }
  };

  const handleToggleTheme = (theme: string) => {
    if (selectedThemes.includes(theme)) {
      if (selectedThemes.length > 1) {
        setSelectedThemes(selectedThemes.filter((t) => t !== theme));
      } else {
        toast.info("Please keep at least one priority theme selected.");
      }
    } else {
      setSelectedThemes([...selectedThemes, theme]);
    }
  };

  const handleSavePreferences = () => {
    localStorage.setItem(
      "investra_investor_prefs",
      JSON.stringify({ riskTolerance, minInvestment, preferredStage, targetReturn, selectedThemes })
    );
    toast.success("Investment preferences updated successfully.", { title: "Preferences Saved" });
  };

  const handleSaveNotifications = () => {
    localStorage.setItem(
      "investra_investor_notifs",
      JSON.stringify({ dealAlerts, termSheetUpdates, quarterlyEsgReports })
    );
    toast.success("Notification preferences updated.", { title: "Settings Saved" });
  };

  const kycStatus = kycQuery.data?.status || "PENDING";
  const isKycVerified = kycStatus === "VERIFIED";

  // Password requirements calculation
  const hasMinLength = newPassword.length >= 12;
  const hasUpper = /[A-Z]/.test(newPassword);
  const hasLower = /[a-z]/.test(newPassword);
  const hasNumber = /\d/.test(newPassword);
  const hasSpecial = /[^A-Za-z0-9]/.test(newPassword);
  const isDifferentFromCurrent = currentPassword ? newPassword !== currentPassword : true;
  const isConfirmMatch = Boolean(confirmPassword && newPassword === confirmPassword);
  const isAllNewValid = hasMinLength && hasUpper && hasLower && hasNumber && hasSpecial && isDifferentFromCurrent;

  const initials = `${firstName?.[0] ?? user.firstName?.[0] ?? user.email[0]}${lastName?.[0] ?? user.lastName?.[0] ?? ""}`.toUpperCase();

  const showPersonal = activeTab === "all" || activeTab === "personal";
  const showSecurity = activeTab === "all" || activeTab === "security";
  const showPreferences = activeTab === "all" || activeTab === "preferences";
  const showNotifications = activeTab === "all" || activeTab === "notifications";
  const showPayout = activeTab === "all" || activeTab === "payout";

  return (
    <div className="grid gap-5 xl:grid-cols-[260px_minmax(0,1fr)]">
      
      {/* Left Sidebar Navigation */}
      <Panel className="h-fit p-3">
        <nav aria-label="Settings sections" className="space-y-1">
          {settingsNavigation.map(({ id, label, icon: Icon }) => {
            const isActive = activeTab === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => setActiveTab(id)}
                className={`flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left text-xs font-bold transition cursor-pointer ${
                  isActive ? "bg-emerald-50 text-emerald-800" : "text-slate-600 hover:bg-slate-50"
                }`}
              >
                <Icon className="h-4 w-4" />
                <span className="flex-1">{label}</span>
                <ChevronRight className="h-3.5 w-3.5" />
              </button>
            );
          })}
        </nav>

        <div className="mt-3 rounded-xl border border-emerald-100 bg-emerald-50/60 p-4">
          <ShieldCheck className="h-5 w-5 text-emerald-700" />
          <strong className="mt-3 block text-xs text-slate-800">Account protected</strong>
          <p className="mt-1 text-[11px] leading-4 text-slate-500">
            256-bit encrypted session active.
          </p>
        </div>
      </Panel>

      {/* Right Column Stacked Settings Panels */}
      <div className="space-y-6">
        
        {/* Panel 1: Personal Information */}
        {showPersonal && (
          <Panel className="p-5 sm:p-6">
            <SectionHeading
              title="Personal information"
              description="Used for legal investment records, term sheets, and investor onboarding"
              action={
                <StatusPill tone={isKycVerified ? "green" : "amber"}>
                  {isKycVerified ? "Verified Investor" : "Accreditation Pending"}
                </StatusPill>
              }
            />

            <div className="mt-6 flex flex-col gap-6 sm:flex-row">
              <div className="grid h-20 w-20 shrink-0 place-items-center rounded-full bg-emerald-100 text-xl font-bold text-emerald-800 shadow-2xs">
                {initials}
              </div>

              <div className="grid flex-1 gap-4 sm:grid-cols-2">
                <Field
                  label="First name"
                  value={firstName}
                  onChange={(v) => setFirstName(v)}
                  placeholder="First name"
                />
                <Field
                  label="Last name"
                  value={lastName}
                  onChange={(v) => setLastName(v)}
                  placeholder="Last name"
                />
                <Field
                  label="Email address"
                  value={user.email}
                  disabled
                  helperText="Verified account ID"
                />
                <Field
                  label="Phone number"
                  value={phone}
                  onChange={(v) => setPhone(v)}
                  placeholder="e.g. +880 1700 000000"
                />
                <Field
                  label="Country of residence"
                  value="Bangladesh"
                  disabled
                />
                <Field
                  label="Investor type"
                  value={isKycVerified ? "Accredited Angel / Private" : "General Investor"}
                  disabled
                />
              </div>
            </div>

            <div className="mt-6 flex justify-end">
              <div onClick={handleSaveProfile} className="cursor-pointer">
                <PrimaryButton>
                  {updateProfileMutation.isPending ? "Saving..." : "Save profile"}
                </PrimaryButton>
              </div>
            </div>
          </Panel>
        )}

        {/* Panel 2: Security & Authentication */}
        {showSecurity && (
          <Panel className="p-5 sm:p-6">
            <SectionHeading
              title="Security & Access"
              description="Protect access to your investments, term sheets, and personal documents"
            />

            <div className="mt-5 divide-y divide-slate-100">
              
              {/* Row 1: Password */}
              <div className="py-4 first:pt-0">
                <div className="flex flex-wrap items-center gap-4">
                  <span className="grid h-10 w-10 place-items-center rounded-xl bg-emerald-50 text-emerald-700 shrink-0">
                    <KeyRound className="h-4 w-4" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <strong className="block text-sm text-slate-800">Password</strong>
                    <span className="text-xs text-slate-500">
                      Standard cryptographic hashed password
                    </span>
                  </span>
                  <button
                    type="button"
                    onClick={() => setIsChangingPassword(!isChangingPassword)}
                    className="text-xs font-bold text-emerald-700 hover:text-emerald-900 cursor-pointer"
                  >
                    {isChangingPassword ? "Cancel" : "Change password"}
                  </button>
                </div>

                {/* Inline Password Change Expander */}
                {isChangingPassword && (
                  <form onSubmit={handleChangePassword} className="mt-4 pt-4 border-t border-slate-100 space-y-4 max-w-xl">
                    {/* Step 1: Current Password Verification */}
                    <div className="rounded-2xl border border-slate-200/80 bg-slate-50/50 p-3.5 space-y-2">
                      <div className="flex items-center justify-between">
                        <label className="text-xs font-bold text-slate-700">
                          Current password <span className="text-rose-500">*</span>
                        </label>
                        {currentPasswordStatus === "valid" && (
                          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-700 border border-emerald-200">
                            <CheckCircle2 className="w-3 h-3 text-emerald-600" /> Verified
                          </span>
                        )}
                      </div>

                      <div className="relative flex items-center">
                        <input
                          type={showCurrentPass ? "text" : "password"}
                          value={currentPassword}
                          onChange={(e) => {
                            setCurrentPassword(e.target.value);
                            if (currentPasswordStatus !== "idle") {
                              setCurrentPasswordStatus("idle");
                              setCurrentPasswordError("");
                            }
                          }}
                          placeholder="Enter your current password"
                          className={`w-full rounded-xl border bg-white px-3.5 py-2.5 pr-24 text-xs font-medium text-slate-800 outline-none transition ${
                            currentPasswordStatus === "valid"
                              ? "border-emerald-500 ring-1 ring-emerald-500"
                              : currentPasswordStatus === "invalid"
                              ? "border-rose-400 bg-rose-50/20"
                              : "border-slate-200 focus:border-emerald-500"
                          }`}
                        />
                        <div className="absolute right-2 flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => setShowCurrentPass(!showCurrentPass)}
                            className="p-1 text-slate-400 hover:text-slate-600 transition"
                            title={showCurrentPass ? "Hide password" : "Show password"}
                          >
                            {showCurrentPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                          </button>
                          <button
                            type="button"
                            onClick={handleVerifyCurrentPassword}
                            disabled={!currentPassword || isVerifyingCurrent || currentPasswordStatus === "valid"}
                            className="rounded-lg bg-slate-800 hover:bg-slate-900 disabled:opacity-40 text-[11px] font-semibold text-white px-2.5 py-1.5 transition flex items-center gap-1 cursor-pointer"
                          >
                            {isVerifyingCurrent ? (
                              <>
                                <Loader2 className="w-3 h-3 animate-spin" />
                                <span>Checking...</span>
                              </>
                            ) : currentPasswordStatus === "valid" ? (
                              <span>Verified</span>
                            ) : (
                              <span>Check</span>
                            )}
                          </button>
                        </div>
                      </div>

                      {/* Current Password Status Feedback */}
                      {currentPasswordStatus === "valid" ? (
                        <p className="flex items-center gap-1.5 text-[11px] font-medium text-emerald-700">
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                          Current password matches our database. Enter your new password below.
                        </p>
                      ) : currentPasswordStatus === "invalid" ? (
                        <p className="flex items-center gap-1.5 text-[11px] font-medium text-rose-600">
                          <AlertCircle className="w-3.5 h-3.5 text-rose-500 shrink-0" />
                          {currentPasswordError || "Current password is incorrect. Please verify and try again."}
                        </p>
                      ) : (
                        <p className="text-[11px] text-slate-500">
                          We verify your existing password before updating to keep your account safe.
                        </p>
                      )}
                    </div>

                    {/* Step 2: New Password */}
                    <div className="space-y-2">
                      <label className="block text-xs font-bold text-slate-700">
                        New password <span className="text-rose-500">*</span>
                      </label>
                      <div className="relative">
                        <input
                          type={showNewPass ? "text" : "password"}
                          value={newPassword}
                          onChange={(e) => setNewPassword(e.target.value)}
                          placeholder="Create a strong, unique password"
                          className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 pr-10 text-xs font-medium text-slate-800 outline-none focus:border-emerald-500"
                        />
                        <button
                          type="button"
                          onClick={() => setShowNewPass(!showNewPass)}
                          className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition"
                        >
                          {showNewPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                        </button>
                      </div>

                      {/* Real-time Password Strength Criteria Checklist */}
                      <div className="grid grid-cols-2 gap-1.5 pt-1 text-[11px]">
                        <span className={`inline-flex items-center gap-1.5 ${hasMinLength ? "text-emerald-700 font-semibold" : "text-slate-400"}`}>
                          <span className={`h-1.5 w-1.5 rounded-full ${hasMinLength ? "bg-emerald-600" : "bg-slate-300"}`} />
                          12+ characters
                        </span>
                        <span className={`inline-flex items-center gap-1.5 ${hasUpper && hasLower ? "text-emerald-700 font-semibold" : "text-slate-400"}`}>
                          <span className={`h-1.5 w-1.5 rounded-full ${hasUpper && hasLower ? "bg-emerald-600" : "bg-slate-300"}`} />
                          Upper &amp; lowercase
                        </span>
                        <span className={`inline-flex items-center gap-1.5 ${hasNumber ? "text-emerald-700 font-semibold" : "text-slate-400"}`}>
                          <span className={`h-1.5 w-1.5 rounded-full ${hasNumber ? "bg-emerald-600" : "bg-slate-300"}`} />
                          At least 1 number
                        </span>
                        <span className={`inline-flex items-center gap-1.5 ${hasSpecial ? "text-emerald-700 font-semibold" : "text-slate-400"}`}>
                          <span className={`h-1.5 w-1.5 rounded-full ${hasSpecial ? "bg-emerald-600" : "bg-slate-300"}`} />
                          1 special symbol (!@#$)
                        </span>
                        {currentPassword && (
                          <span className={`col-span-2 inline-flex items-center gap-1.5 ${isDifferentFromCurrent ? "text-emerald-700 font-semibold" : "text-rose-500 font-semibold"}`}>
                            <span className={`h-1.5 w-1.5 rounded-full ${isDifferentFromCurrent ? "bg-emerald-600" : "bg-rose-500"}`} />
                            {isDifferentFromCurrent ? "Different from current password" : "Must not match current password"}
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Step 3: Confirm Password */}
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between">
                        <label className="text-xs font-bold text-slate-700">
                          Confirm new password <span className="text-rose-500">*</span>
                        </label>
                        {confirmPassword && (
                          <span className={`text-[11px] font-semibold ${isConfirmMatch ? "text-emerald-700" : "text-rose-500"}`}>
                            {isConfirmMatch ? "✓ Passwords match" : "✕ Passwords do not match"}
                          </span>
                        )}
                      </div>
                      <div className="relative">
                        <input
                          type={showConfirmPass ? "text" : "password"}
                          value={confirmPassword}
                          onChange={(e) => setConfirmPassword(e.target.value)}
                          placeholder="Re-type your new password"
                          className={`w-full rounded-xl border bg-white px-3.5 py-2.5 pr-10 text-xs font-medium text-slate-800 outline-none transition ${
                            confirmPassword && !isConfirmMatch
                              ? "border-rose-300 focus:border-rose-500"
                              : confirmPassword && isConfirmMatch
                              ? "border-emerald-500 focus:border-emerald-500"
                              : "border-slate-200 focus:border-emerald-500"
                          }`}
                        />
                        <button
                          type="button"
                          onClick={() => setShowConfirmPass(!showConfirmPass)}
                          className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition"
                        >
                          {showConfirmPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                        </button>
                      </div>
                    </div>

                    {/* Action buttons */}
                    <div className="pt-2 flex items-center gap-3">
                      <button
                        type="submit"
                        disabled={changePasswordMutation.isPending || isVerifyingCurrent || !currentPassword || !isAllNewValid || !isConfirmMatch}
                        className="rounded-xl bg-[#065f46] hover:bg-[#044c38] px-5 py-2.5 text-xs font-bold text-white transition disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer flex items-center gap-2 shadow-sm"
                      >
                        {changePasswordMutation.isPending ? (
                          <>
                            <Loader2 className="w-3.5 h-3.5 animate-spin" />
                            <span>Updating password...</span>
                          </>
                        ) : (
                          <span>Save new password</span>
                        )}
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setIsChangingPassword(false);
                          setCurrentPassword("");
                          setNewPassword("");
                          setConfirmPassword("");
                          setCurrentPasswordStatus("idle");
                          setCurrentPasswordError("");
                        }}
                        className="text-xs font-semibold text-slate-500 hover:text-slate-800 px-3 py-2 transition"
                      >
                        Cancel
                      </button>
                    </div>
                  </form>
                )}
              </div>

              {/* Row 2: Two-Factor Authentication */}
              <div className="flex flex-wrap items-center gap-4 py-4">
                <span className="grid h-10 w-10 place-items-center rounded-xl bg-emerald-50 text-emerald-700 shrink-0">
                  <Fingerprint className="h-4 w-4" />
                </span>
                <span className="min-w-0 flex-1">
                  <strong className="block text-sm text-slate-800">Two-factor authentication</strong>
                  <span className="text-xs text-slate-500">
                    Biometric &amp; JWT session verification enabled
                  </span>
                </span>
                <StatusPill tone="green">Active</StatusPill>
              </div>

              {/* Row 3: Identity Verification */}
              <div className="flex flex-wrap items-center gap-4 py-4 last:pb-0">
                <span className="grid h-10 w-10 place-items-center rounded-xl bg-emerald-50 text-emerald-700 shrink-0">
                  <ShieldCheck className="h-4 w-4" />
                </span>
                <span className="min-w-0 flex-1">
                  <strong className="block text-sm text-slate-800">Identity &amp; KYC accreditation</strong>
                  <span className="text-xs text-slate-500">
                    {isKycVerified
                      ? "Government ID and AML/CFT compliance verified"
                      : "Regulatory packet submitted in review"}
                  </span>
                </span>
                <Link
                  href="/dashboard/investor/kyc"
                  className="text-xs font-bold text-emerald-700 hover:text-emerald-900 flex items-center gap-1"
                >
                  <span>View status</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>

            </div>
          </Panel>
        )}

        {/* Panel 3: Investment Preferences */}
        {showPreferences && (
          <Panel className="p-5 sm:p-6">
            <SectionHeading
              title="Investment preferences"
              description="Used to personalize deal discovery, deal room alerts, and portfolio allocation"
            />

            <div className="mt-5 grid gap-5 sm:grid-cols-2">
              <Preference
                title="Risk tolerance"
                value={riskTolerance}
                onChange={setRiskTolerance}
                options={["Conservative", "Balanced growth", "Growth / Venture"]}
              />
              <Preference
                title="Minimum investment"
                value={minInvestment}
                onChange={setMinInvestment}
                options={["$1,000", "$5,000", "$10,000+", "$25,000+"]}
              />
              <Preference
                title="Preferred stages"
                value={preferredStage}
                onChange={setPreferredStage}
                options={["Seed", "Series A to Growth", "Clean Energy Funds"]}
              />
              <Preference
                title="Target annual return"
                value={targetReturn}
                onChange={setTargetReturn}
                options={["8% – 12%", "12% – 20%", "20%+"]}
              />
            </div>

            <div className="mt-6">
              <p className="text-xs font-bold text-slate-700">Priority impact themes</p>
              <div className="mt-3 flex flex-wrap gap-2">
                {[
                  "Clean energy",
                  "Climate agriculture",
                  "Inclusive health",
                  "Circular economy",
                ].map((theme) => {
                  const isSelected = selectedThemes.includes(theme);
                  return (
                    <button
                      key={theme}
                      type="button"
                      onClick={() => handleToggleTheme(theme)}
                      className={`inline-flex items-center gap-2 rounded-full border px-3 py-2 text-xs font-bold transition cursor-pointer ${
                        isSelected
                          ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                          : "border-slate-200 bg-white text-slate-500 hover:border-slate-300"
                      }`}
                    >
                      {isSelected && <Check className="h-3.5 w-3.5" />}
                      {theme}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="mt-6 flex justify-end">
              <div onClick={handleSavePreferences} className="cursor-pointer">
                <PrimaryButton>Update preferences</PrimaryButton>
              </div>
            </div>
          </Panel>
        )}

        {/* Panel 4: Notification Settings */}
        {showNotifications && (
          <Panel className="p-5 sm:p-6">
            <SectionHeading
              title="Notifications & Alerts"
              description="Manage which email and platform notifications you receive about deal flow and commitments"
            />

            <div className="mt-5 divide-y divide-slate-100 text-xs">
              <div className="py-3.5 first:pt-0 flex items-start justify-between gap-4">
                <div>
                  <strong className="block text-slate-800 text-sm font-bold">New Verified Campaign Alerts</strong>
                  <p className="text-slate-500 mt-0.5 text-xs">Receive email when new climate, agritech, or green ventures open for funding.</p>
                </div>
                <input
                  type="checkbox"
                  checked={dealAlerts}
                  onChange={(e) => setDealAlerts(e.target.checked)}
                  className="w-4 h-4 rounded text-emerald-600 focus:ring-emerald-500 mt-1 cursor-pointer accent-[#065f46]"
                />
              </div>

              <div className="py-3.5 flex items-start justify-between gap-4">
                <div>
                  <strong className="block text-slate-800 text-sm font-bold">Term Sheet Updates &amp; Responses</strong>
                  <p className="text-slate-500 mt-0.5 text-xs">Receive instant updates when a founder accepts or responds to your commitment.</p>
                </div>
                <input
                  type="checkbox"
                  checked={termSheetUpdates}
                  onChange={(e) => setTermSheetUpdates(e.target.checked)}
                  className="w-4 h-4 rounded text-emerald-600 focus:ring-emerald-500 mt-1 cursor-pointer accent-[#065f46]"
                />
              </div>

              <div className="py-3.5 last:pb-0 flex items-start justify-between gap-4">
                <div>
                  <strong className="block text-slate-800 text-sm font-bold">Quarterly ESG &amp; Impact Digest</strong>
                  <p className="text-slate-500 mt-0.5 text-xs">Summary of verified carbon offset, clean energy produced, and rural livelihoods supported.</p>
                </div>
                <input
                  type="checkbox"
                  checked={quarterlyEsgReports}
                  onChange={(e) => setQuarterlyEsgReports(e.target.checked)}
                  className="w-4 h-4 rounded text-emerald-600 focus:ring-emerald-500 mt-1 cursor-pointer accent-[#065f46]"
                />
              </div>
            </div>

            <div className="mt-6 flex justify-end">
              <div onClick={handleSaveNotifications} className="cursor-pointer">
                <PrimaryButton>Save notifications</PrimaryButton>
              </div>
            </div>
          </Panel>
        )}

        {/* Panel 5: Linked Bank / Distribution Account */}
        {showPayout && (
          <Panel className="p-5 sm:p-6">
            <SectionHeading
              title="Linked distribution account"
              description="Designated channel to receive capital returns and term sheet dividend distributions"
            />

            <div className="mt-5 flex flex-wrap items-center gap-4 rounded-xl border border-slate-100 bg-slate-50/60 p-4">
              <span className="grid h-11 w-11 place-items-center rounded-xl bg-white text-emerald-700 shadow-sm shrink-0">
                <Building2 className="h-5 w-5" />
              </span>
              <span className="flex-1 min-w-[200px]">
                <strong className="block text-sm text-slate-800">
                  Primary Capital Distribution Account
                </strong>
                <span className="text-xs text-slate-500">
                  Designated for electronic wire &amp; dividend distribution · Verified
                </span>
              </span>
              <StatusPill tone="green">Primary</StatusPill>
            </div>
          </Panel>
        )}

      </div>
    </div>
  );
}

function Field({
  label,
  value,
  onChange,
  disabled = false,
  placeholder = "",
  helperText,
}: {
  label: string;
  value: string;
  onChange?: (v: string) => void;
  disabled?: boolean;
  placeholder?: string;
  helperText?: string;
}) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-[11px] font-bold text-slate-500">
        {label}
        {helperText && <span className="ml-1 text-slate-400 font-normal">({helperText})</span>}
      </span>
      <input
        type="text"
        value={value}
        onChange={(e) => onChange && onChange(e.target.value)}
        disabled={disabled}
        placeholder={placeholder}
        className={`w-full rounded-xl border border-slate-200 px-3.5 py-3 text-xs font-semibold outline-none transition ${
          disabled
            ? "bg-slate-50 text-slate-500 cursor-not-allowed"
            : "bg-white text-slate-700 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
        }`}
      />
    </label>
  );
}

function Preference({
  title,
  value,
  onChange,
  options,
}: {
  title: string;
  value: string;
  onChange: (v: string) => void;
  options: string[];
}) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-[11px] font-bold text-slate-500">{title}</span>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-3 text-xs font-semibold text-slate-700 outline-none focus:border-emerald-500"
      >
        {options.map((option) => (
          <option key={option} value={option}>
            {option}
          </option>
        ))}
      </select>
    </label>
  );
}
