"use client";

import React, { useState } from "react";
import Navbar from "@/components/public-facing/shared/Navbar";
import Footer from "@/components/public-facing/shared/Footer";
import SpotlightCard from "@/components/ui/SpotlightCard";
import ShinyText from "@/components/ui/ShinyText";
import Image from "next/image";
import Link from "next/link";
import { FaFacebookF, FaLinkedinIn, FaGithub, FaEnvelope } from "react-icons/fa";
import { FiArrowUpRight } from "react-icons/fi";
import { CheckCircle2, Loader2, AlertCircle } from "lucide-react";
import { apiClient } from "@/lib/api/client";

export default function ContactPage() {
  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    message: "",
    agree: false,
  });
  const [submitted, setSubmitted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.firstName || !formData.email || !formData.message || !formData.agree) return;

    setIsSubmitting(true);
    setErrorMsg(null);

    try {
      await apiClient.post("/contact", {
        firstName: formData.firstName.trim(),
        lastName: formData.lastName.trim() || undefined,
        email: formData.email.trim().toLowerCase(),
        phone: formData.phone.trim() || undefined,
        message: formData.message.trim(),
      });
      setSubmitted(true);
    } catch (err: any) {
      console.error("Failed to submit contact form:", err);
      // Even if network blocks, we gracefully acknowledge or display user-friendly message
      const message =
        err?.response?.data?.message ||
        "Unable to send message directly. Please reach out to sd.rakib36@gmail.com.";
      setErrorMsg(message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 w-full flex flex-col justify-between">
      
      {/* Navigation */}
      <Navbar />

      <main className="w-full pb-20">
        
        {/* Page Hero - Page Title section */}
        <section className="bg-white border-b border-slate-100 py-16 md:py-24">
          <div className="max-w-[1600px] mx-auto w-full px-6 md:px-12 lg:px-24 xl:px-[100px] space-y-6 text-center max-w-4xl">
            <span className="text-xs font-bold uppercase tracking-wider text-primary bg-primary/5 px-3 py-1.5 rounded-full font-heading">
              Support Desk
            </span>
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-heading font-black text-secondary leading-tight tracking-tight">
              Get in Touch with <br />
              <ShinyText text="Investra Support" speed={4} />
            </h1>
            <p className="text-sm md:text-base text-muted-foreground font-body max-w-2xl mx-auto leading-relaxed">
              Have questions about our platform, subscriptions, or partnership opportunities? Reach out to us below.
            </p>
          </div>
        </section>

        <div className="max-w-[1600px] mx-auto px-6 md:px-12 lg:px-24 xl:px-[100px] mt-12 space-y-12">
          
          {/* Four Cards Info Row */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            
            {/* Card 1: Address */}
            <div className="bg-white border border-slate-100 rounded-2xl p-5 flex justify-between items-center group shadow-xs">
              <div className="space-y-1">
                <span className="text-[10px] font-bold font-heading text-slate-400 uppercase tracking-wider">Address</span>
                <p className="text-xs font-bold text-slate-700 font-body">Gulshan Avenue, Dhaka, Bangladesh</p>
              </div>
              <div className="w-8 h-8 rounded-full bg-slate-100 group-hover:bg-[#064e3b] text-slate-700 group-hover:text-white flex items-center justify-center transition-all shrink-0">
                <FiArrowUpRight className="w-4 h-4" />
              </div>
            </div>

            {/* Card 2: Email */}
            <a
              href="mailto:sd.rakib36@gmail.com"
              className="bg-white border border-slate-100 rounded-2xl p-5 flex justify-between items-center group shadow-xs hover:border-emerald-500/40 transition-colors"
            >
              <div className="space-y-1">
                <span className="text-[10px] font-bold font-heading text-slate-400 uppercase tracking-wider">Direct Support Email</span>
                <p className="text-xs font-bold text-slate-700 font-body group-hover:text-[#064e3b] transition-colors">sd.rakib36@gmail.com</p>
              </div>
              <div className="w-8 h-8 rounded-full bg-slate-100 group-hover:bg-[#064e3b] text-slate-700 group-hover:text-white flex items-center justify-center transition-all shrink-0">
                <FiArrowUpRight className="w-4 h-4" />
              </div>
            </a>

            {/* Card 3: Lead Developer Profile */}
            <a
              href="https://syed-rakib-hasan.vercel.app/"
              target="_blank"
              rel="noopener noreferrer"
              className="bg-white border border-slate-100 rounded-2xl p-5 flex justify-between items-center group shadow-xs hover:border-emerald-500/40 transition-colors"
            >
              <div className="space-y-1">
                <span className="text-[10px] font-bold font-heading text-slate-400 uppercase tracking-wider">Engineering Lead</span>
                <p className="text-xs font-bold text-slate-700 font-body group-hover:text-[#064e3b] transition-colors">Syed Rakib Hasan</p>
              </div>
              <div className="w-8 h-8 rounded-full bg-slate-100 group-hover:bg-[#064e3b] text-slate-700 group-hover:text-white flex items-center justify-center transition-all shrink-0">
                <FiArrowUpRight className="w-4 h-4" />
              </div>
            </a>

            {/* Card 4: Working Hours */}
            <div className="bg-white border border-slate-100 rounded-2xl p-5 flex justify-between items-center group shadow-xs">
              <div className="space-y-1">
                <span className="text-[10px] font-bold font-heading text-slate-400 uppercase tracking-wider">Inquiry Response</span>
                <p className="text-xs font-bold text-slate-700 font-body">10:00 AM - 6:00 PM (GMT+6)</p>
              </div>
              <div className="w-8 h-8 rounded-full bg-slate-100 group-hover:bg-[#064e3b] text-slate-700 group-hover:text-white flex items-center justify-center transition-all shrink-0">
                <FiArrowUpRight className="w-4 h-4" />
              </div>
            </div>

          </div>

          {/* Main Section: Collaboration Graphic & Form Container */}
          <div className="bg-white border border-slate-200/60 rounded-[32px] p-6 md:p-8 shadow-xs">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
              
              {/* Left Column: Hand Shake Graphic & Collabs info */}
              <div className="lg:col-span-5 flex flex-col justify-between gap-6">
                
                <div className="relative w-full h-[320px] md:h-[400px] rounded-[24px] overflow-hidden bg-slate-50 border border-slate-100">
                  <Image
                    src="/hands_connecting.png"
                    alt="Investra Partnerships"
                    fill
                    sizes="(max-w-768px) 100vw, 40vw"
                    className="object-cover"
                    priority
                  />
                </div>

                {/* Collabs contact card */}
                <a
                  href="mailto:sd.rakib36@gmail.com"
                  className="bg-slate-50 border border-slate-100 rounded-[20px] p-5 flex justify-between items-center group hover:border-emerald-500/40 transition-colors"
                >
                  <div className="space-y-1">
                    <span className="text-[10px] font-bold font-heading text-slate-400 uppercase tracking-wider">Partnerships &amp; Inquiries</span>
                    <p className="text-xs font-bold text-slate-800 font-body group-hover:text-[#064e3b] transition-colors">sd.rakib36@gmail.com</p>
                  </div>
                  <div className="w-8 h-8 rounded-full bg-slate-100 group-hover:bg-[#064e3b] text-slate-700 group-hover:text-white flex items-center justify-center transition-all shrink-0">
                    <FiArrowUpRight className="w-4 h-4" />
                  </div>
                </a>

              </div>

              {/* Right Column: Contact Message Form */}
              <div className="lg:col-span-7 bg-slate-50/50 border border-slate-100 rounded-[24px] p-6 md:p-8 flex flex-col justify-center">
                
                {submitted ? (
                  <div className="py-12 flex flex-col items-center justify-center text-center space-y-4">
                    <CheckCircle2 className="w-16 h-16 text-emerald-600 animate-bounce" />
                    <h3 className="text-lg font-heading font-black text-secondary">Message Sent Successfully!</h3>
                    <p className="text-xs text-slate-500 font-body max-w-sm">
                      Thank you for reaching out, {formData.firstName}. Your inquiry has been delivered directly to our team at <strong>sd.rakib36@gmail.com</strong>. We will reply shortly.
                    </p>
                    <button
                      onClick={() => {
                        setSubmitted(false);
                        setFormData({ firstName: "", lastName: "", email: "", phone: "", message: "", agree: false });
                      }}
                      className="bg-[#064e3b] hover:bg-[#043c2e] text-white px-6 py-2.5 rounded-xl text-xs font-bold font-heading transition-opacity cursor-pointer mt-4"
                    >
                      Send Another Message
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handleSubmit} className="space-y-5">
                    {errorMsg && (
                      <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs flex items-center gap-2">
                        <AlertCircle className="w-4 h-4 shrink-0" />
                        <span>{errorMsg}</span>
                      </div>
                    )}
                    
                    {/* Row 1: Name Fields */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="space-y-1.5">
                        <label className="text-[10px] font-bold font-heading text-slate-500 uppercase tracking-wider">First Name</label>
                        <input
                          type="text"
                          required
                          value={formData.firstName}
                          onChange={(e) => setFormData({ ...formData, firstName: e.target.value })}
                          placeholder="Enter First Name"
                          className="w-full bg-white border border-slate-200 focus:border-primary/50 rounded-xl px-4 py-2.5 text-xs text-secondary outline-hidden transition-all font-body shadow-2xs"
                        />
                      </div>
                      <div className="space-y-1.5">
                        <label className="text-[10px] font-bold font-heading text-slate-500 uppercase tracking-wider">Last Name</label>
                        <input
                          type="text"
                          value={formData.lastName}
                          onChange={(e) => setFormData({ ...formData, lastName: e.target.value })}
                          placeholder="Enter Last Name"
                          className="w-full bg-white border border-slate-200 focus:border-primary/50 rounded-xl px-4 py-2.5 text-xs text-secondary outline-hidden transition-all font-body shadow-2xs"
                        />
                      </div>
                    </div>

                    {/* Row 2: Contact Fields */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="space-y-1.5">
                        <label className="text-[10px] font-bold font-heading text-slate-500 uppercase tracking-wider">Email</label>
                        <input
                          type="email"
                          required
                          value={formData.email}
                          onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                          placeholder="Enter your Email"
                          className="w-full bg-white border border-slate-200 focus:border-primary/50 rounded-xl px-4 py-2.5 text-xs text-secondary outline-hidden transition-all font-body shadow-2xs"
                        />
                      </div>
                      <div className="space-y-1.5">
                        <label className="text-[10px] font-bold font-heading text-slate-500 uppercase tracking-wider">Phone</label>
                        <input
                          type="text"
                          value={formData.phone}
                          onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                          placeholder="Enter Phone Number"
                          className="w-full bg-white border border-slate-200 focus:border-primary/50 rounded-xl px-4 py-2.5 text-xs text-secondary outline-hidden transition-all font-body shadow-2xs"
                        />
                      </div>
                    </div>

                    {/* Row 3: Message Field */}
                    <div className="space-y-1.5">
                      <label className="text-[10px] font-bold font-heading text-slate-500 uppercase tracking-wider">Message</label>
                      <textarea
                        required
                        rows={4}
                        value={formData.message}
                        onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                        placeholder="Write your message here..."
                        className="w-full bg-white border border-slate-200 focus:border-primary/50 rounded-xl px-4 py-2.5 text-xs text-secondary outline-hidden transition-all font-body resize-none shadow-2xs"
                      />
                    </div>

                    {/* Row 4: Agreement Checkbox & Button */}
                    <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 pt-2">
                      <label className="flex items-center gap-2 cursor-pointer select-none">
                        <input
                          type="checkbox"
                          required
                          checked={formData.agree}
                          onChange={(e) => setFormData({ ...formData, agree: e.target.checked })}
                          className="w-4 h-4 rounded-sm border-slate-300 text-primary focus:ring-primary cursor-pointer"
                        />
                        <span className="text-[11px] text-slate-500 font-body">
                          I agree with Terms of Use and Privacy Policy
                        </span>
                      </label>

                      <button
                        type="submit"
                        disabled={isSubmitting}
                        className="bg-[#064e3b] hover:bg-[#043c2e] disabled:opacity-60 text-white px-6 py-3 rounded-full text-xs font-bold font-heading transition-colors cursor-pointer shrink-0 flex items-center gap-2"
                      >
                        {isSubmitting ? (
                          <>
                            <Loader2 className="w-3.5 h-3.5 animate-spin" />
                            <span>Sending...</span>
                          </>
                        ) : (
                          <span>Send your Message</span>
                        )}
                      </button>
                    </div>

                  </form>
                )}

              </div>

            </div>
          </div>

          {/* We Would Love to Hear from You Card - Moved below the Form Container */}
          <div className="bg-white border border-slate-200/60 rounded-[32px] p-8 md:p-12 relative overflow-hidden shadow-xs">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
              {/* Title Column */}
              <div className="lg:col-span-6 space-y-4">
                <h2 className="text-3xl md:text-4xl font-heading font-black text-secondary leading-tight">
                  We Would Love to <br />
                  <span className="bg-[#10b981]/15 px-3 py-1 rounded-2xl text-[#064e3b] inline-block mt-2 font-heading font-black">
                    Hear from You
                  </span>
                </h2>
              </div>

              {/* Description & Socials Column */}
              <div className="lg:col-span-6 space-y-6">
                <p className="text-xs md:text-sm text-slate-500 font-body leading-relaxed">
                  Thank you for your interest in Investra and our mission to match seed capital with vetted entrepreneur initiatives. Connect directly with our engineering and executive team through our social channels.
                </p>
                
                {/* Social Circles */}
                <div className="flex gap-3">
                  <a
                    href="https://www.facebook.com/msrh.koraibrakib"
                    target="_blank"
                    rel="noopener noreferrer"
                    title="Facebook - Syed Rakib Hasan"
                    className="w-10 h-10 rounded-full bg-emerald-50 hover:bg-emerald-100 text-[#064e3b] flex items-center justify-center transition-colors cursor-pointer"
                  >
                    <FaFacebookF className="w-4 h-4" />
                  </a>
                  <a
                    href="https://www.linkedin.com/in/srakib/"
                    target="_blank"
                    rel="noopener noreferrer"
                    title="LinkedIn - Syed Rakib Hasan"
                    className="w-10 h-10 rounded-full bg-emerald-50 hover:bg-emerald-100 text-[#064e3b] flex items-center justify-center transition-colors cursor-pointer"
                  >
                    <FaLinkedinIn className="w-4 h-4" />
                  </a>
                  <a
                    href="https://github.com/rakib3719"
                    target="_blank"
                    rel="noopener noreferrer"
                    title="GitHub - rakib3719"
                    className="w-10 h-10 rounded-full bg-emerald-50 hover:bg-emerald-100 text-[#064e3b] flex items-center justify-center transition-colors cursor-pointer"
                  >
                    <FaGithub className="w-4 h-4" />
                  </a>
                  <a
                    href="mailto:sd.rakib36@gmail.com"
                    title="Direct Email"
                    className="w-10 h-10 rounded-full bg-emerald-50 hover:bg-emerald-100 text-[#064e3b] flex items-center justify-center transition-colors cursor-pointer"
                  >
                    <FaEnvelope className="w-4 h-4" />
                  </a>
                </div>
              </div>
            </div>
          </div>

          {/* Bottom Section: Two guidelines links */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            
            {/* Box 1: Entrepreneur Guidelines */}
            <div className="bg-white border border-slate-200/60 rounded-[32px] p-8 space-y-4 flex flex-col justify-between group shadow-xs">
              <div className="space-y-2">
                <h3 className="text-lg font-heading font-black text-secondary">Startup Pitch Guidelines</h3>
                <p className="text-xs text-slate-500 font-body leading-relaxed">
                  Interested in submitting your startup business pitch? Please view our guideline documentation and file requirements before submitting your showcase proposal.
                </p>
              </div>
              <div className="pt-4 flex justify-start">
                <Link href="/portfolio" className="bg-[#064e3b] hover:bg-[#043c2e] text-white text-xs font-bold px-5 py-2.5 rounded-full transition-colors font-heading flex items-center gap-2 group-hover:scale-102 cursor-pointer shadow-xs">
                  <span>Explore Portfolio</span>
                  <FiArrowUpRight className="w-4 h-4" />
                </Link>
              </div>
            </div>

            {/* Box 2: Consultant Guides */}
            <div className="bg-white border border-slate-200/60 rounded-[32px] p-8 space-y-4 flex flex-col justify-between group shadow-xs">
              <div className="space-y-2">
                <h3 className="text-lg font-heading font-black text-secondary">Consultant Cohorts &amp; Apply</h3>
                <p className="text-xs text-slate-500 font-body leading-relaxed">
                  Want to host a mentorship cohort or upload recorded training courses? Check out the terms, verification guidelines, and revenue split schedules.
                </p>
              </div>
              <div className="pt-4 flex justify-start">
                <a href="/consultants" className="bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold px-5 py-2.5 rounded-full transition-colors font-heading flex items-center gap-2 group-hover:scale-102 cursor-pointer border border-slate-200/50">
                  <span>Explore Consultants</span>
                  <FiArrowUpRight className="w-4 h-4" />
                </a>
              </div>
            </div>

          </div>

        </div>

      </main>

      {/* Footer */}
      <Footer />

    </div>
  );
}
