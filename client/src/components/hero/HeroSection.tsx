"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  FileText,
  Zap,
  ArrowRight,
  GraduationCap,
  ShieldCheck,
  Sparkles,
  Users,
} from "lucide-react";
import HeroQuizCard3D from "./HeroQuizCard3D";
import ParallaxReveal from "../ui/ParallaxReveal";
import { trackClarityEvent } from "../analytics/ClarityAnalytics";

type HeroMode = "student" | "educator";

export default function HeroSection() {
  const router = useRouter();
  const [heroMode, setHeroMode] = useState<HeroMode>("student");
  const [pin, setPin] = useState("");
  const [pinFeedback, setPinFeedback] = useState<string | null>(null);

  const handleQuickPinJoin = () => {
    const cleanPin = pin.replace(/\D/g, "").slice(0, 6);
    if (!cleanPin) {
      router.push("/join");
      return;
    }

    trackClarityEvent("quick_pin_join", { source: "hero" });
    setPinFeedback(`Verifying [${cleanPin}]...`);
    setTimeout(() => {
      router.push(`/join?pin=${encodeURIComponent(cleanPin)}`);
    }, 250);
  };

  return (
    <section
      className="relative pt-32 pb-16 md:pt-40 md:pb-24 px-gutter-mobile md:px-gutter-desktop max-w-max-width-canvas mx-auto z-10"
      id="hero"
    >
      {/* items-start keeps left hero headline completely steady when interacting with the 3D card */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
        {/* Left Copy Column with Parallax Reveal */}
        <div className="lg:col-span-7 flex flex-col items-start gap-5 lg:pt-2">
          {/* Audience Tab Switcher */}
          <ParallaxReveal direction="up" distance={20} delay={80} duration={700}>
            <div className="inline-flex p-1 rounded-full bg-surface-container/90 border border-outline-variant/40 backdrop-blur-md shadow-md">
              <button
                type="button"
                onClick={() => setHeroMode("student")}
                className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-headline-sm font-semibold transition-all cursor-pointer ${
                  heroMode === "student"
                    ? "bg-primary-container text-white shadow-sm"
                    : "text-on-surface-variant hover:text-white"
                }`}
              >
                <GraduationCap className="w-3.5 h-3.5" aria-hidden="true" />
                <span>For Students</span>
              </button>
              <button
                type="button"
                onClick={() => setHeroMode("educator")}
                className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-headline-sm font-semibold transition-all cursor-pointer ${
                  heroMode === "educator"
                    ? "bg-tertiary/20 text-tertiary border border-tertiary/30 shadow-sm"
                    : "text-on-surface-variant hover:text-white"
                }`}
              >
                <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
                <span>For Teachers &amp; Cohorts</span>
              </button>
            </div>
          </ParallaxReveal>

          <ParallaxReveal direction="up" distance={30} delay={150} duration={800}>
            {heroMode === "student" ? (
              <>
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 border border-primary/30 text-primary text-xs font-semibold uppercase tracking-wider mb-2">
                  <FileText className="w-3.5 h-3.5" aria-hidden="true" />
                  AI PDF &amp; Formula Study Engine
                </div>
                <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-[52px] lg:leading-[1.15] font-display-hero font-extrabold tracking-tight text-white">
                  Turn Any Textbook PDF or Notes into a{" "}
                  <span className="text-primary drop-shadow-[0_0_25px_rgba(208,188,255,0.35)]">
                    3D Practice Arena
                  </span>{" "}
                  in 10 Seconds
                </h1>
              </>
            ) : (
              <>
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-tertiary/10 border border-tertiary/30 text-tertiary text-xs font-semibold uppercase tracking-wider mb-2">
                  <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
                  AI Exam &amp; Cohort Engine for STEM Faculty
                </div>
                <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-[52px] lg:leading-[1.15] font-display-hero font-extrabold tracking-tight text-white">
                  Turn Syllabus PDFs into{" "}
                  <span className="text-tertiary drop-shadow-[0_0_25px_rgba(47,230,199,0.35)]">
                    Proctored 3D Exams
                  </span>{" "}
                  &amp; Class Cohorts
                </h1>
              </>
            )}
          </ParallaxReveal>

          <ParallaxReveal direction="up" distance={25} delay={250} duration={800}>
            {heroMode === "student" ? (
              <p className="text-body-lg text-on-surface-variant max-w-2xl text-base sm:text-lg leading-relaxed">
                Built for STEM, JEE, NEET, university exams, and coding interviews. Upload messy PDFs or paste lecture notes—test yourself on formulas right away with zero signup, earn XP streaks, or challenge friends via 6-digit PIN.
              </p>
            ) : (
              <p className="text-body-lg text-on-surface-variant max-w-2xl text-base sm:text-lg leading-relaxed">
                Parse complex equations from curriculum PDFs, enforce fullscreen &amp; tab-switch proctoring, run synchronized 6-digit PIN live sessions, and manage isolated institutional cohorts with automated gradebooks.
              </p>
            )}
          </ParallaxReveal>

          {/* Action Cluster */}
          <ParallaxReveal direction="up" distance={25} delay={350} duration={800} className="w-full">
            <div className="w-full flex flex-col sm:flex-row items-stretch sm:items-center gap-3 pt-1">
              {heroMode === "student" ? (
                <a
                  href="#try-now"
                  className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-primary-container hover:bg-primary-container/90 text-white font-headline-sm text-sm font-semibold shadow-lg shadow-primary-container/25 hover:scale-[1.02] active:scale-95 transition-all cursor-pointer border border-white/10 shrink-0"
                >
                  <Sparkles className="w-4 h-4" aria-hidden="true" />
                  <span>Try 5-Question PDF Demo</span>
                </a>
              ) : (
                <Link
                  href="/institutions"
                  className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-primary-container hover:bg-primary-container/90 text-white font-headline-sm text-sm font-semibold shadow-lg shadow-primary-container/25 hover:scale-[1.02] active:scale-95 transition-all cursor-pointer border border-white/10 shrink-0"
                >
                  <Users className="w-4 h-4" aria-hidden="true" />
                  <span>Institutional Suite</span>
                </Link>
              )}

              {/* Direct 6-Digit Player PIN Join Box */}
              <div className="relative flex-1 min-w-[220px]">
                <input
                  className="w-full bg-surface-container/90 border border-outline-variant/70 rounded-xl px-4 py-3 pr-24 text-on-surface placeholder:text-outline focus:outline-none focus:border-tertiary focus:ring-2 focus:ring-tertiary/30 font-label-code text-sm transition-all"
                  value={pin}
                  onChange={(e) => setPin(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && handleQuickPinJoin()}
                  placeholder={pinFeedback || "Enter 6-Digit Room PIN"}
                  aria-label="Enter 6-digit Live Arena PIN"
                  type="text"
                />
                <button
                  type="button"
                  onClick={handleQuickPinJoin}
                  className="absolute right-1.5 top-1.5 bottom-1.5 px-3 rounded-lg bg-surface-bright text-tertiary hover:bg-tertiary hover:text-surface-container-lowest transition-colors flex items-center gap-1 text-xs font-semibold cursor-pointer"
                >
                  <span>Join</span>
                  <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              </div>
            </div>

            <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-on-surface-variant">
              <Link
                href="/create"
                className="inline-flex items-center gap-1 text-primary hover:text-white transition-colors font-medium"
              >
                <Zap className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Open Full Quiz Studio</span>
              </Link>
              <span>•</span>
              <Link href="/pricing" className="hover:text-white transition-colors">
                Free Limits &amp; Pricing →
              </Link>
            </div>
          </ParallaxReveal>

          {/* Verifiable Product Specs (Original 3-column stat bar aesthetic, real facts) */}
          <ParallaxReveal direction="up" distance={20} delay={450} duration={800} className="w-full">
            <div className="grid grid-cols-3 gap-4 sm:gap-6 pt-4 border-t border-outline-variant/20 w-full mt-1">
              <div className="transition-transform hover:scale-105 duration-200">
                <div className="font-stat-counter text-lg sm:text-2xl font-bold text-primary">
                  Zero Signup
                </div>
                <div className="text-on-surface-variant text-xs sm:text-sm">
                  5-Q Trial Below
                </div>
              </div>
              <div className="transition-transform hover:scale-105 duration-200">
                <div className="font-stat-counter text-lg sm:text-2xl font-bold text-tertiary">
                  50MB PDFs
                </div>
                <div className="text-on-surface-variant text-xs sm:text-sm">
                  LaTeX &amp; Formulas
                </div>
              </div>
              <div className="transition-transform hover:scale-105 duration-200">
                <Link href="/pricing" className="block group">
                  <div className="font-stat-counter text-lg sm:text-2xl font-bold text-amber-accent group-hover:underline">
                    100% Free
                  </div>
                  <div className="text-on-surface-variant text-xs sm:text-sm">
                    Core Study Tier
                  </div>
                </Link>
              </div>
            </div>
          </ParallaxReveal>
        </div>

        {/* Right 3D Perspective Card Rig */}
        <ParallaxReveal direction="left" variant="slide" distance={36} delay={200} duration={800} className="lg:col-span-5 w-full">
          <HeroQuizCard3D />
        </ParallaxReveal>
      </div>
    </section>
  );
}
