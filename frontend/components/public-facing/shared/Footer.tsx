"use client";

import Link from "next/link";
import Image from "next/image";
import React from "react";
import { FaLinkedin, FaGithub, FaFacebookF, FaEnvelope, FaGlobe } from "react-icons/fa";
import { ChevronUp, Send, Code, ExternalLink } from "lucide-react";
import WavyBackground from "@/components/ui/WavyBackground";

export default function Footer() {
  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <footer className="w-full bg-[#080d16] text-slate-300 relative overflow-hidden rounded-t-[40px] md:rounded-t-[60px] pt-16 pb-8 border-t border-slate-900 z-10">
      
      {/* Animated Canvas Wavy Background behind the footer items */}
      <WavyBackground 
        colors={["var(--primary)", "var(--accent)", "#047857"]}
        waveWidth={1}
        backgroundFill="#080d16"
        waveOpacity={0.12}
        speed="slow"
      />

      <div className="max-w-[1600px] mx-auto w-full px-6 md:px-12 lg:px-24 xl:px-[100px] space-y-12 relative z-20">
        
        {/* Top Grid: Logo/Socials, Newsletter registration */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
          
          {/* Column 1: Logo & Social Links (4/12 span) */}
          <div className="md:col-span-4 space-y-6">
            <Link href="/" className="flex items-center gap-2" aria-label="Investra home">
              <Image
                src="/investra-logo.png"
                alt="Investra"
                width={1254}
                height={1254}
                className="h-10 w-10 object-contain"
              />
              <span className="font-serif text-[27px] font-bold tracking-tight text-emerald-400">
                Investra
              </span>
            </Link>
            
            <p className="text-[11px] leading-relaxed text-slate-400 font-body max-w-sm">
              Connecting Investors, Entrepreneurs, and Consultants in a secure subscription-based ecosystem.
            </p>

            <div className="space-y-3">
              <h4 className="text-[11px] font-heading font-black tracking-wider uppercase text-slate-200">
                Connect With Us
              </h4>
              <div className="flex gap-3">
                <a
                  href="https://www.linkedin.com/in/srakib/"
                  target="_blank"
                  rel="noopener noreferrer"
                  title="LinkedIn - Syed Rakib Hasan"
                  className="w-8.5 h-8.5 rounded-full border border-slate-800 flex items-center justify-center text-slate-400 hover:text-emerald-400 hover:border-emerald-500/50 transition-colors bg-slate-900/40"
                >
                  <FaLinkedin className="w-3.5 h-3.5" />
                </a>
                <a
                  href="https://www.facebook.com/msrh.koraibrakib"
                  target="_blank"
                  rel="noopener noreferrer"
                  title="Facebook - Syed Rakib Hasan"
                  className="w-8.5 h-8.5 rounded-full border border-slate-800 flex items-center justify-center text-slate-400 hover:text-emerald-400 hover:border-emerald-500/50 transition-colors bg-slate-900/40"
                >
                  <FaFacebookF className="w-3.5 h-3.5" />
                </a>
                <a
                  href="https://github.com/rakib3719"
                  target="_blank"
                  rel="noopener noreferrer"
                  title="GitHub - rakib3719"
                  className="w-8.5 h-8.5 rounded-full border border-slate-800 flex items-center justify-center text-slate-400 hover:text-emerald-400 hover:border-emerald-500/50 transition-colors bg-slate-900/40"
                >
                  <FaGithub className="w-3.5 h-3.5" />
                </a>
                <a
                  href="mailto:sd.rakib36@gmail.com"
                  title="Email - sd.rakib36@gmail.com"
                  className="w-8.5 h-8.5 rounded-full border border-slate-800 flex items-center justify-center text-slate-400 hover:text-emerald-400 hover:border-emerald-500/50 transition-colors bg-slate-900/40"
                >
                  <FaEnvelope className="w-3.5 h-3.5" />
                </a>
                <a
                  href="https://syed-rakib-hasan.vercel.app/"
                  target="_blank"
                  rel="noopener noreferrer"
                  title="Portfolio - Syed Rakib Hasan"
                  className="w-8.5 h-8.5 rounded-full border border-slate-800 flex items-center justify-center text-slate-400 hover:text-emerald-400 hover:border-emerald-500/50 transition-colors bg-slate-900/40"
                >
                  <FaGlobe className="w-3.5 h-3.5" />
                </a>
              </div>
            </div>
          </div>

          {/* Column 2: Newsletter Header (4/12 span) */}
          <div className="md:col-span-4 flex items-center md:h-full">
            <h2 className="text-2xl md:text-3xl font-heading font-black text-white leading-tight">
              Register For Our <br /> Updates!
            </h2>
          </div>

          {/* Column 3: Newsletter Input & Terms checkbox (4/12 span) */}
          <div className="md:col-span-4 space-y-4">
            {/* Input box */}
            <div className="flex bg-slate-900/40 border border-slate-800 rounded-xl overflow-hidden focus-within:border-emerald-500/50 transition-colors p-1 backdrop-blur-xs">
              <input
                type="email"
                placeholder="Enter your email address"
                className="bg-transparent text-xs text-white px-4 py-2.5 w-full focus:outline-none placeholder-slate-500 font-body"
              />
              <button className="bg-[#064e3b] hover:bg-[#043c2e] text-white p-2 rounded-lg transition-colors flex items-center justify-center shrink-0">
                <Send className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* Checkbox */}
            <label className="flex items-start gap-2.5 cursor-pointer select-none">
              <input 
                type="checkbox" 
                className="mt-0.5 rounded border-slate-800 bg-slate-900 text-emerald-500 focus:ring-0 focus:ring-offset-0 w-3.5 h-3.5" 
              />
              <span className="text-[10px] text-slate-400 leading-normal font-body">
                I acknowledge all the Terms & Conditions
              </span>
            </label>
          </div>

        </div>

        {/* Middle Grid: Nav Links columns */}
        <div className="grid grid-cols-2 md:grid-cols-3 gap-8 pt-10 border-t border-slate-900/60 text-[11px]">
          
          {/* Link Col 1: Platform & Ventures */}
          <div className="space-y-4">
            <h3 className="font-heading font-black text-xs uppercase tracking-wider text-white">
              Platform & Ventures
            </h3>
            <ul className="space-y-2.5 text-slate-400 font-body">
              <li><Link href="/platform" className="hover:text-emerald-400 transition-colors">Services & Platform</Link></li>
              <li><Link href="/funds" className="hover:text-emerald-400 transition-colors">Investment Funds</Link></li>
              <li><Link href="/compare" className="hover:text-emerald-400 transition-colors">Business Comparison</Link></li>
              <li><Link href="/portfolio" className="hover:text-emerald-400 transition-colors">Portfolio Directory</Link></li>
              <li><Link href="/portfolio/detail" className="hover:text-emerald-400 transition-colors">Pitch Showcase</Link></li>
              <li><Link href="/consultants" className="hover:text-emerald-400 transition-colors">Verified Consultants</Link></li>
            </ul>
          </div>

          {/* Link Col 2: Company & Insights */}
          <div className="space-y-4">
            <h3 className="font-heading font-black text-xs uppercase tracking-wider text-white">
              Company & Academy
            </h3>
            <ul className="space-y-2.5 text-slate-400 font-body">
              <li><Link href="/about" className="hover:text-emerald-400 transition-colors">About Investra</Link></li>
              <li><Link href="/advisors" className="hover:text-emerald-400 transition-colors">Advisory Board</Link></li>
              <li><Link href="/impact" className="hover:text-emerald-400 transition-colors">Impact & Governance</Link></li>
              <li><Link href="/courses" className="hover:text-emerald-400 transition-colors">Courses & Masterclasses</Link></li>
              <li><Link href="/faq" className="hover:text-emerald-400 transition-colors">Frequently Asked Questions</Link></li>
              <li><Link href="/subscription" className="hover:text-emerald-400 transition-colors">Subscription Plans</Link></li>
            </ul>
          </div>

          {/* Link Col 3: Developer Info & Direct Access */}
          <div className="space-y-4 col-span-2 md:col-span-1">
            <h3 className="font-heading font-black text-xs uppercase tracking-wider text-white flex items-center gap-1.5">
              <Code className="w-3.5 h-3.5 text-emerald-400" />
              Developer & Support
            </h3>
            <div className="p-3.5 rounded-xl bg-slate-900/60 border border-slate-800 space-y-2 text-[11px]">
              <p className="font-bold text-slate-200">Syed Rakib Hasan</p>
              <p className="text-[10px] text-slate-400">Full-Stack Interface & Cloud Systems</p>
              <div className="space-y-1.5 pt-1 text-[10px] text-slate-300">
                <p>
                  <span className="text-slate-500">Email:</span>{" "}
                  <a href="mailto:sd.rakib36@gmail.com" className="text-emerald-400 hover:underline">
                    sd.rakib36@gmail.com
                  </a>
                </p>
                <p>
                  <span className="text-slate-500">GitHub:</span>{" "}
                  <a href="https://github.com/rakib3719" target="_blank" rel="noopener noreferrer" className="text-emerald-400 hover:underline inline-flex items-center gap-1">
                    rakib3719 <ExternalLink className="w-2.5 h-2.5" />
                  </a>
                </p>
                <p>
                  <span className="text-slate-500">LinkedIn:</span>{" "}
                  <a href="https://www.linkedin.com/in/srakib/" target="_blank" rel="noopener noreferrer" className="text-emerald-400 hover:underline inline-flex items-center gap-1">
                    srakib <ExternalLink className="w-2.5 h-2.5" />
                  </a>
                </p>
                <p>
                  <span className="text-slate-500">Facebook:</span>{" "}
                  <a href="https://www.facebook.com/msrh.koraibrakib" target="_blank" rel="noopener noreferrer" className="text-emerald-400 hover:underline inline-flex items-center gap-1">
                    msrh.koraibrakib <ExternalLink className="w-2.5 h-2.5" />
                  </a>
                </p>
              </div>
            </div>
            <div className="flex gap-4 pt-1 text-[10px]">
              <Link href="/contact" className="text-emerald-400 hover:underline">Support Desk</Link>
              <span className="text-slate-600">•</span>
              <Link href="/login" className="text-slate-400 hover:text-white">Account Login</Link>
              <span className="text-slate-600">•</span>
              <Link href="/register" className="text-slate-400 hover:text-white">Sign Up</Link>
            </div>
          </div>

        </div>

        {/* Bottom Bar: Copyright and Scroll To Top */}
        <div className="pt-8 border-t border-slate-900/60 flex flex-col sm:flex-row justify-between items-center gap-4 text-[10px] text-slate-500 font-body relative">
          <p>© {new Date().getFullYear()} Investra. Designed & Developed by Syed Rakib Hasan.</p>
          
          <div className="flex items-center gap-8">
            <div className="flex gap-4">
              <Link href="/about" className="hover:text-slate-300 transition-colors">About</Link>
              <span>|</span>
              <Link href="/faq" className="hover:text-slate-300 transition-colors">FAQ</Link>
              <span>|</span>
              <Link href="/contact" className="hover:text-slate-300 transition-colors">Contact</Link>
            </div>
            
            {/* Circular Scroll-to-Top Button */}
            <button
              onClick={scrollToTop}
              className="bg-[#064e3b] hover:bg-[#043c2e] text-white p-2.5 rounded-xl transition-all duration-300 shadow-md hover:shadow-lg hover:-translate-y-0.5 active:translate-y-0"
              aria-label="Scroll to top"
            >
              <ChevronUp className="w-4 h-4" strokeWidth={2.5} />
            </button>
          </div>
        </div>

      </div>
    </footer>
  );
}
