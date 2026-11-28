"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import {
  Bell,
  Check,
  ChevronRight,
  Clock,
  DollarSign,
  Eye,
  EyeOff,
  Globe,
  KeyRound,
  Laptop,
  Lock,
  Save,
  Shield,
  ShieldAlert,
  ShieldCheck,
  SlidersHorizontal,
  User,
  ArrowRight,
  FileCheck2,
} from "lucide-react";
import type { AuthUser } from "@/lib/auth/types";
import { toast } from "@/lib/toast";
import { useChangePasswordMutation } from "@/lib/auth/auth-hooks";
import { useMyProfileQuery, useUpdateMyProfileMutation } from "@/lib/profile/profile-hooks";
import { useMyKycQuery } from "@/lib/kyc/kyc-hooks";
import { InvestraInlineLoader } from "@/components/ui/InvestraLoader";

interface SettingsPageProps {
  user: AuthUser;
}

type SettingsTab = "security" | "notifications" | "preferences" | "account" | "compliance";

export function SettingsPage({ user }: SettingsPageProps) {
  const [activeTab, setActiveTab] = useState<SettingsTab>("security");

  // Profile data & mutation
  const profileQuery = useMyProfileQuery();
  const updateProfileMutation = useUpdateMyProfileMutation();
  const kycQuery = useMyKycQuery();

  // Account Form State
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

  // Security Form State
  const changePasswordMutation = useChangePasswordMutation();
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showCurrentPass, setShowCurrentPass] = useState(false);
  const [showNewPass, setShowNewPass] = useState(false);

  // Notification Preferences (Persisted locally)
  const [notifications, setNotifications] = useState({
    dealAlerts: true,
    termSheetUpdates: true,
    quarterlyEsgReports: true,
    founderUpdates: false,
    securityAlerts: true,
  });

  // Regional Preferences (Persisted locally)
  const [preferences, setPreferences] = useState({
    currency: "USD",
    timezone: "Asia/Dhaka",
    dateFormat: "DD/MM/YYYY",
    digestFrequency: "weekly",
  });

  useEffect(() => {
    try {
      const savedNotifs = localStorage.getItem("investra_investor_notifications");
      if (savedNotifs) setNotifications(JSON.parse(savedNotifs));
      const savedPrefs = localStorage.getItem("investra_investor_preferences");
      if (savedPrefs) setPreferences(JSON.parse(savedPrefs));
    } catch {
      // ignore
    }
  }, []);

  const handleSaveNotifications = () => {
    localStorage.setItem("investra_investor_notifications", JSON.stringify(notifications));
    toast.success("Notification preferences updated successfully.", { title: "Preferences Saved" });
  };

  const handleSavePreferences = () => {
    localStorage.setItem("investra_investor_preferences", JSON.stringify(preferences));
    toast.success("Platform regional preferences updated.", { title: "Settings Saved" });
  };

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await updateProfileMutation.mutateAsync({
        firstName: firstName.trim(),
        lastName: lastName.trim(),
        phone: phone.trim() || undefined,
      });
      toast.success("Account contact details updated successfully.", { title: "Profile Updated" });
    } catch (err: any) {
      toast.error(err?.response?.data?.message || err.message || "Failed to update profile.");
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentPassword) {
      toast.error("Please enter your current password.");
      return;
    }
    if (newPassword.length < 12) {
      toast.error("New password must be at least 12 characters long.");
      return;
    }
    if (!/(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9])/.test(newPassword)) {
      toast.error("New password must include uppercase, lowercase, numbers, and symbols.");
      return;
    }
    if (newPassword !== confirmPassword) {
      toast.error("New passwords do not match.");
      return;
    }

    try {
      await changePasswordMutation.mutateAsync({
        currentPassword,
        newPassword,
      });
      toast.success("Your password has been changed. Please remember your new credentials.", {
        title: "Password Updated",
      });
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
    } catch (err: any) {
      const msg = err?.response?.data?.message || err.message || "Failed to change password. Please verify current password.";
      toast.error(msg, { title: "Update Failed" });
    }
  };

  const kycStatus = kycQuery.data?.status || "PENDING";
  const isKycVerified = kycStatus === "VERIFIED";

  const navigationItems = [
    { id: "security" as SettingsTab, label: "Security & Access", icon: Lock, desc: "Password & active session protection" },
    { id: "notifications" as SettingsTab, label: "Deal Alerts & Notifications", icon: Bell, desc: "Campaign alerts & term sheet updates" },
    { id: "preferences" as SettingsTab, label: "Regional & Platform", icon: SlidersHorizontal, desc: "Currency, timezone & formatting" },
    { id: "account" as SettingsTab, label: "Personal Information", icon: User, desc: "Name & contact credentials" },
    { id: "compliance" as SettingsTab, label: "Compliance & Privacy", icon: ShieldCheck, desc: "KYC accreditation & data privacy" },
  ];

  return (
    <div className="space-y-6">
      
      {/* Settings Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-slate-100">
        <div>
          <h2 className="text-xl sm:text-2xl font-black font-heading text-slate-900 tracking-tight">
            Investor Account Settings
          </h2>
          <p className="text-xs text-slate-500 font-body mt-0.5">
            Manage your login security, deal notification channels, currency display, and verified credentials.
          </p>
        </div>

        <div className="flex items-center gap-2 self-start sm:self-auto">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-emerald-50 border border-emerald-200 text-xs font-bold font-heading text-emerald-800">
            <Shield className="w-3.5 h-3.5 text-emerald-600" />
            <span>256-bit Encrypted Vault</span>
          </span>
        </div>
      </div>

      {/* Main Settings Layout */}
      <div className="grid gap-6 xl:grid-cols-[280px_minmax(0,1fr)]">
        
        {/* Left Navigation Bar */}
        <aside className="space-y-4">
          <nav aria-label="Settings sections" className="rounded-2xl border border-slate-200/90 bg-white p-2.5 shadow-xs space-y-1">
            {navigationItems.map(({ id, label, icon: Icon, desc }) => {
              const isActive = activeTab === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => setActiveTab(id)}
                  className={`flex w-full items-start gap-3 rounded-xl p-3 text-left transition-all cursor-pointer ${
                    isActive
                      ? "bg-emerald-50/80 text-emerald-900 ring-1 ring-emerald-600/40 shadow-2xs font-bold"
                      : "text-slate-600 hover:bg-slate-50 hover:text-slate-900 font-medium"
                  }`}
                >
                  <span className={`grid h-7 w-7 place-items-center rounded-lg shrink-0 mt-0.5 ${
                    isActive ? "bg-emerald-600 text-white" : "bg-slate-100 text-slate-500"
                  }`}>
                    <Icon className="h-4 w-4" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <span className="block text-xs font-heading">{label}</span>
                    <span className="block text-[10px] text-slate-400 font-body leading-tight truncate">{desc}</span>
                  </div>
                  <ChevronRight className={`h-4 w-4 shrink-0 mt-1 transition-transform ${isActive ? "text-emerald-700 translate-x-0.5" : "text-slate-300"}`} />
                </button>
              );
            })}
          </nav>

          {/* Quick Accreditation Box */}
          <div className="rounded-2xl border border-emerald-100 bg-gradient-to-br from-emerald-50/70 to-emerald-50/20 p-4">
            <div className="flex items-center gap-2">
              <ShieldCheck className="h-5 w-5 text-emerald-700 shrink-0" />
              <strong className="text-xs font-bold font-heading text-slate-800">
                {isKycVerified ? "Accredited Investor" : "Verification In Progress"}
              </strong>
            </div>
            <p className="mt-1.5 text-[11px] leading-relaxed text-slate-600 font-body">
              {isKycVerified
                ? "Your KYC documents and investor accreditation status are approved."
                : "Complete or inspect your compliance dossier in the KYC Vault."}
            </p>
            <Link
              href="/dashboard/investor/kyc"
              className="mt-3 inline-flex items-center gap-1.5 text-xs font-bold font-heading text-emerald-700 hover:text-emerald-900 hover:underline"
            >
              <span>Open KYC Vault</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </aside>

        {/* Right Content Area */}
        <main className="space-y-6">
          
          {/* TAB 1: Security & Password */}
          {activeTab === "security" && (
            <div className="space-y-6">
              
              {/* Change Password Card */}
              <div className="rounded-2xl border border-slate-200/90 bg-white p-6 sm:p-7 shadow-xs space-y-6">
                <div>
                  <div className="flex items-center gap-2">
                    <KeyRound className="w-5 h-5 text-emerald-700" />
                    <h3 className="text-base font-black font-heading text-slate-900">
                      Update Account Password
                    </h3>
                  </div>
                  <p className="text-xs text-slate-500 font-body mt-1">
                    Ensure your account is protected by a strong password containing letters, numbers, and symbols.
                  </p>
                </div>

                <form onSubmit={handleChangePassword} className="space-y-4 max-w-xl">
                  {/* Current Password */}
                  <div>
                    <label className="block text-xs font-bold font-heading text-slate-700 mb-1.5">
                      Current Password
                    </label>
                    <div className="relative">
                      <input
                        type={showCurrentPass ? "text" : "password"}
                        value={currentPassword}
                        onChange={(e) => setCurrentPassword(e.target.value)}
                        placeholder="••••••••••••"
                        className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 pr-10 text-xs font-medium text-slate-800 outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100 transition"
                      />
                      <button
                        type="button"
                        onClick={() => setShowCurrentPass(!showCurrentPass)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
                      >
                        {showCurrentPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>

                  {/* New Password */}
                  <div>
                    <label className="block text-xs font-bold font-heading text-slate-700 mb-1.5">
                      New Password (Minimum 12 characters)
                    </label>
                    <div className="relative">
                      <input
                        type={showNewPass ? "text" : "password"}
                        value={newPassword}
                        onChange={(e) => setNewPassword(e.target.value)}
                        placeholder="At least 12 characters, uppercase, numbers & symbols"
                        className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 pr-10 text-xs font-medium text-slate-800 outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100 transition"
                      />
                      <button
                        type="button"
                        onClick={() => setShowNewPass(!showNewPass)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
                      >
                        {showNewPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>

                  {/* Confirm Password */}
                  <div>
                    <label className="block text-xs font-bold font-heading text-slate-700 mb-1.5">
                      Confirm New Password
                    </label>
                    <input
                      type="password"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder="Repeat new password"
                      className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs font-medium text-slate-800 outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100 transition"
                    />
                  </div>

                  <div className="pt-2">
                    <button
                      type="submit"
                      disabled={changePasswordMutation.isPending || !currentPassword || !newPassword}
                      className="px-5 py-2.5 rounded-xl bg-[#064e3b] hover:bg-[#053d2e] disabled:opacity-50 text-white font-heading font-bold text-xs transition-colors flex items-center gap-2 cursor-pointer shadow-xs"
                    >
                      {changePasswordMutation.isPending ? (
                        <InvestraInlineLoader label="Updating password..." />
                      ) : (
                        <>
                          <Save className="w-3.5 h-3.5" />
                          <span>Update Password</span>
                        </>
                      )}
                    </button>
                  </div>
                </form>
              </div>

              {/* Active Session & Access Security Card */}
              <div className="rounded-2xl border border-slate-200/90 bg-white p-6 sm:p-7 shadow-xs space-y-4">
                <div className="flex items-center gap-2">
                  <Laptop className="w-5 h-5 text-emerald-700" />
                  <h3 className="text-base font-black font-heading text-slate-900">
                    Active Login Session &amp; Device
                  </h3>
                </div>

                <div className="p-4 rounded-xl border border-emerald-100 bg-emerald-50/50 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="w-2 h-2 rounded-full bg-emerald-600 animate-pulse" />
                      <strong className="font-heading font-bold text-slate-800">Current Web Session (Active)</strong>
                      <span className="bg-emerald-100 text-emerald-800 text-[10px] font-bold px-2 py-0.5 rounded font-mono">
                        SECURE SESSION
                      </span>
                    </div>
                    <p className="text-slate-500 text-[11px] font-body">
                      Signed in as <span className="font-semibold text-slate-700">{user.email}</span> with Verified Investor role.
                    </p>
                  </div>

                  <span className="text-[11px] text-emerald-700 font-bold self-start sm:self-auto">
                    Secure HTTPS Connection
                  </span>
                </div>
              </div>

            </div>
          )}

          {/* TAB 2: Deal Alerts & Notifications */}
          {activeTab === "notifications" && (
            <div className="rounded-2xl border border-slate-200/90 bg-white p-6 sm:p-7 shadow-xs space-y-6">
              <div>
                <div className="flex items-center gap-2">
                  <Bell className="w-5 h-5 text-emerald-700" />
                  <h3 className="text-base font-black font-heading text-slate-900">
                    Deal Flow &amp; Portfolio Alerts
                  </h3>
                </div>
                <p className="text-xs text-slate-500 font-body mt-1">
                  Choose which alerts and investment updates you wish to receive on your registered email.
                </p>
              </div>

              <div className="divide-y divide-slate-100 text-xs">
                {/* Notification Item 1 */}
                <div className="py-4 first:pt-0 flex items-start justify-between gap-4">
                  <div>
                    <strong className="block font-heading font-bold text-slate-800">New Verified Campaign Alerts</strong>
                    <p className="text-slate-500 font-body text-[11px] mt-0.5">
                      Receive immediate notifications when new climate, agritech, or green ventures open for investment.
                    </p>
                  </div>
                  <input
                    type="checkbox"
                    checked={notifications.dealAlerts}
                    onChange={(e) => setNotifications({ ...notifications, dealAlerts: e.target.checked })}
                    className="w-4 h-4 rounded text-emerald-600 focus:ring-emerald-500 mt-1 cursor-pointer accent-[#064e3b]"
                  />
                </div>

                {/* Notification Item 2 */}
                <div className="py-4 flex items-start justify-between gap-4">
                  <div>
                    <strong className="block font-heading font-bold text-slate-800">Term Sheet &amp; Commitment Milestones</strong>
                    <p className="text-slate-500 font-body text-[11px] mt-0.5">
                      Get alerted when a founder accepts your term sheet, requests revisions, or reaches a funding target.
                    </p>
                  </div>
                  <input
                    type="checkbox"
                    checked={notifications.termSheetUpdates}
                    onChange={(e) => setNotifications({ ...notifications, termSheetUpdates: e.target.checked })}
                    className="w-4 h-4 rounded text-emerald-600 focus:ring-emerald-500 mt-1 cursor-pointer accent-[#064e3b]"
                  />
                </div>

                {/* Notification Item 3 */}
                <div className="py-4 flex items-start justify-between gap-4">
                  <div>
                    <strong className="block font-heading font-bold text-slate-800">Quarterly ESG &amp; Impact Audits</strong>
                    <p className="text-slate-500 font-body text-[11px] mt-0.5">
                      Receive verified environmental outcome reports (CO₂ offset, clean MWh, rural nodes supported).
                    </p>
                  </div>
                  <input
                    type="checkbox"
                    checked={notifications.quarterlyEsgReports}
                    onChange={(e) => setNotifications({ ...notifications, quarterlyEsgReports: e.target.checked })}
                    className="w-4 h-4 rounded text-emerald-600 focus:ring-emerald-500 mt-1 cursor-pointer accent-[#064e3b]"
                  />
                </div>

                {/* Notification Item 4 */}
                <div className="py-4 flex items-start justify-between gap-4">
                  <div>
                    <strong className="block font-heading font-bold text-slate-800">Security &amp; Compliance Vault Notices</strong>
                    <p className="text-slate-500 font-body text-[11px] mt-0.5">
                      Critical notices regarding KYC accreditation expiration, password changes, and legal disclosures.
                    </p>
                  </div>
                  <input
                    type="checkbox"
                    checked={notifications.securityAlerts}
                    onChange={(e) => setNotifications({ ...notifications, securityAlerts: e.target.checked })}
                    className="w-4 h-4 rounded text-emerald-600 focus:ring-emerald-500 mt-1 cursor-pointer accent-[#064e3b]"
                  />
                </div>
              </div>

              <div className="pt-2">
                <button
                  type="button"
                  onClick={handleSaveNotifications}
                  className="px-5 py-2.5 rounded-xl bg-[#064e3b] hover:bg-[#053d2e] text-white font-heading font-bold text-xs transition-colors flex items-center gap-2 cursor-pointer shadow-xs"
                >
                  <Save className="w-3.5 h-3.5" />
                  <span>Save Notification Preferences</span>
                </button>
              </div>
            </div>
          )}

          {/* TAB 3: Regional & Platform Preferences */}
          {activeTab === "preferences" && (
            <div className="rounded-2xl border border-slate-200/90 bg-white p-6 sm:p-7 shadow-xs space-y-6">
              <div>
                <div className="flex items-center gap-2">
                  <SlidersHorizontal className="w-5 h-5 text-emerald-700" />
                  <h3 className="text-base font-black font-heading text-slate-900">
                    Regional &amp; Currency Preferences
                  </h3>
                </div>
                <p className="text-xs text-slate-500 font-body mt-1">
                  Customize the financial currency and regional formatting used across your dashboard portfolios.
                </p>
              </div>

              <div className="grid gap-5 sm:grid-cols-2 max-w-2xl">
                {/* Primary Currency */}
                <div>
                  <label className="block text-xs font-bold font-heading text-slate-700 mb-1.5">
                    Primary Display Currency
                  </label>
                  <select
                    value={preferences.currency}
                    onChange={(e) => setPreferences({ ...preferences, currency: e.target.value })}
                    className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs font-semibold text-slate-800 outline-none focus:border-emerald-600 transition"
                  >
                    <option value="USD">USD ($) - US Dollar</option>
                    <option value="BDT">BDT (৳) - Bangladeshi Taka</option>
                  </select>
                  <span className="block text-[10px] text-slate-400 mt-1">
                    All portfolio calculations and commitments will display in this denomination.
                  </span>
                </div>

                {/* Timezone */}
                <div>
                  <label className="block text-xs font-bold font-heading text-slate-700 mb-1.5">
                    Regional Timezone
                  </label>
                  <select
                    value={preferences.timezone}
                    onChange={(e) => setPreferences({ ...preferences, timezone: e.target.value })}
                    className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs font-semibold text-slate-800 outline-none focus:border-emerald-600 transition"
                  >
                    <option value="Asia/Dhaka">Asia/Dhaka (GMT+6)</option>
                    <option value="UTC">UTC (Universal Coordinated Time)</option>
                    <option value="America/New_York">America/New York (EST)</option>
                    <option value="Europe/London">Europe/London (GMT)</option>
                    <option value="Asia/Singapore">Asia/Singapore (SGT)</option>
                  </select>
                </div>

                {/* Date Format */}
                <div>
                  <label className="block text-xs font-bold font-heading text-slate-700 mb-1.5">
                    Date Format
                  </label>
                  <select
                    value={preferences.dateFormat}
                    onChange={(e) => setPreferences({ ...preferences, dateFormat: e.target.value })}
                    className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs font-semibold text-slate-800 outline-none focus:border-emerald-600 transition"
                  >
                    <option value="DD/MM/YYYY">DD/MM/YYYY (e.g. 28/11/2026)</option>
                    <option value="MM/DD/YYYY">MM/DD/YYYY (e.g. 11/28/2026)</option>
                  </select>
                </div>

                {/* Email Digest Frequency */}
                <div>
                  <label className="block text-xs font-bold font-heading text-slate-700 mb-1.5">
                    Portfolio Digest Frequency
                  </label>
                  <select
                    value={preferences.digestFrequency}
                    onChange={(e) => setPreferences({ ...preferences, digestFrequency: e.target.value })}
                    className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs font-semibold text-slate-800 outline-none focus:border-emerald-600 transition"
                  >
                    <option value="daily">Daily Summary</option>
                    <option value="weekly">Weekly Digest (Recommended)</option>
                    <option value="monthly">Monthly Audit Statement Only</option>
                  </select>
                </div>
              </div>

              <div className="pt-2">
                <button
                  type="button"
                  onClick={handleSavePreferences}
                  className="px-5 py-2.5 rounded-xl bg-[#064e3b] hover:bg-[#053d2e] text-white font-heading font-bold text-xs transition-colors flex items-center gap-2 cursor-pointer shadow-xs"
                >
                  <Save className="w-3.5 h-3.5" />
                  <span>Save Regional Preferences</span>
                </button>
              </div>
            </div>
          )}

          {/* TAB 4: Personal Information & Contact */}
          {activeTab === "account" && (
            <div className="rounded-2xl border border-slate-200/90 bg-white p-6 sm:p-7 shadow-xs space-y-6">
              <div>
                <div className="flex items-center gap-2">
                  <User className="w-5 h-5 text-emerald-700" />
                  <h3 className="text-base font-black font-heading text-slate-900">
                    Personal Contact Information
                  </h3>
                </div>
                <p className="text-xs text-slate-500 font-body mt-1">
                  Keep your investor name and phone number accurate for official commitment term sheets.
                </p>
              </div>

              <form onSubmit={handleUpdateProfile} className="space-y-4 max-w-xl">
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs font-bold font-heading text-slate-700 mb-1.5">
                      First Name
                    </label>
                    <input
                      type="text"
                      value={firstName}
                      onChange={(e) => setFirstName(e.target.value)}
                      placeholder="e.g. Syed"
                      className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs font-medium text-slate-800 outline-none focus:border-emerald-600 transition"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold font-heading text-slate-700 mb-1.5">
                      Last Name
                    </label>
                    <input
                      type="text"
                      value={lastName}
                      onChange={(e) => setLastName(e.target.value)}
                      placeholder="e.g. Hasan"
                      className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs font-medium text-slate-800 outline-none focus:border-emerald-600 transition"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold font-heading text-slate-700 mb-1.5">
                    Email Address (Registered Account ID)
                  </label>
                  <input
                    type="email"
                    value={user.email}
                    disabled
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs font-semibold text-slate-500 cursor-not-allowed"
                  />
                  <span className="text-[10px] text-slate-400 mt-1 block">
                    Account email is verified with your KYC credentials and cannot be modified directly.
                  </span>
                </div>

                <div>
                  <label className="block text-xs font-bold font-heading text-slate-700 mb-1.5">
                    Contact Phone Number
                  </label>
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="e.g. +880 1700 000000"
                    className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs font-medium text-slate-800 outline-none focus:border-emerald-600 transition"
                  />
                </div>

                <div className="pt-2">
                  <button
                    type="submit"
                    disabled={updateProfileMutation.isPending}
                    className="px-5 py-2.5 rounded-xl bg-[#064e3b] hover:bg-[#053d2e] disabled:opacity-50 text-white font-heading font-bold text-xs transition-colors flex items-center gap-2 cursor-pointer shadow-xs"
                  >
                    {updateProfileMutation.isPending ? (
                      <InvestraInlineLoader label="Saving changes..." />
                    ) : (
                      <>
                        <Save className="w-3.5 h-3.5" />
                        <span>Save Contact Information</span>
                      </>
                    )}
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* TAB 5: Compliance & Privacy */}
          {activeTab === "compliance" && (
            <div className="space-y-6">
              
              <div className="rounded-2xl border border-slate-200/90 bg-white p-6 sm:p-7 shadow-xs space-y-5">
                <div>
                  <div className="flex items-center gap-2">
                    <FileCheck2 className="w-5 h-5 text-emerald-700" />
                    <h3 className="text-base font-black font-heading text-slate-900">
                      Regulatory Compliance &amp; KYC Accreditation
                    </h3>
                  </div>
                  <p className="text-xs text-slate-500 font-body mt-1">
                    Your account compliance status under Bangladesh Bank AML/CFT and Securities regulatory frameworks.
                  </p>
                </div>

                <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <strong className="text-sm font-heading font-bold text-slate-900">
                        Accredited Investor Dossier
                      </strong>
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded font-heading ${
                        isKycVerified ? "bg-emerald-100 text-emerald-800" : "bg-amber-100 text-amber-800"
                      }`}>
                        {isKycVerified ? "VERIFIED & APPROVED" : "UNDER AUDIT / PENDING"}
                      </span>
                    </div>
                    <p className="text-xs text-slate-500 font-body">
                      Government ID, liveness biometric confirmation, and AML/CFT declarations.
                    </p>
                  </div>

                  <Link
                    href="/dashboard/investor/kyc"
                    className="px-4 py-2 rounded-xl bg-[#064e3b] hover:bg-[#053d2e] text-white text-xs font-bold font-heading transition-colors flex items-center gap-2 shrink-0 shadow-xs"
                  >
                    <span>Manage Compliance Vault</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>

                <div className="border-t border-slate-100 pt-4 space-y-2 text-xs text-slate-600 font-body">
                  <p className="font-bold text-slate-800 font-heading">
                    Data Confidentiality Guarantee:
                  </p>
                  <p className="leading-relaxed text-[11px] text-slate-500">
                    Investra operates on a <strong>Zero Data Leakage Protocol</strong>. Your tax ID numbers, source of funds, and national identity documents are stored in encrypted private vaults and are never exposed to startups or third parties without explicit authorization.
                  </p>
                </div>
              </div>

            </div>
          )}

        </main>
      </div>

    </div>
  );
}
