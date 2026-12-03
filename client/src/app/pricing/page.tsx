"use client";

import React from "react";
import Link from "next/link";
import {
  CheckCircle2,
  GraduationCap,
  Users,
  Building2,
  ArrowRight,
  Sparkles,
  ShieldCheck,
} from "lucide-react";
import CosmicCanvas from "@/components/canvas/CosmicCanvas";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import GlassCard from "@/components/ui/GlassCard";
import ParallaxReveal from "@/components/ui/ParallaxReveal";

const TIERS = [
  {
    name: "Solo Learner",
    badge: "MOST POPULAR FOR STUDENTS",
    price: "$0",
    cadence: "Free forever",
    icon: GraduationCap,
    accent: "text-primary",
    border: "border-primary/40",
    ctaLabel: "Start Studying Free",
    ctaHref: "/#try-now",
    description:
      "Turn textbook PDFs, lecture slides, and notes into 3D active-recall practice and friend challenges.",
    limits: [
      "Zero-signup 5-question trial directly on homepage",
      "Up to 50MB PDFs, DOCX, TXT, images & web URLs (signed in)",
      "Up to 30 AI-generated questions per quiz with explanations",
      "LaTeX & STEM formula parsing for JEE, NEET & uni courses",
      "Unlimited public arena joins & 6-digit PIN friend challenges",
      "Full XP streaks, response-time telemetry & score history",
    ],
  },
  {
    name: "Teachers & Study Hosts",
    badge: "LIVE ARENAS & PROCTORING",
    price: "$0",
    cadence: "Free core plan",
    icon: Users,
    accent: "text-tertiary",
    border: "border-tertiary/40",
    ctaLabel: "Open Quiz Studio",
    ctaHref: "/create",
    description:
      "Run live synchronized classroom arenas, schedule timed assessments, and review question-level analytics with zero per-seat fees.",
    limits: [
      "Live synchronized 6-digit PIN arenas & waitlists",
      "Scheduled launch windows & Anytime self-paced rooms",
      "Anti-cheat controls: fullscreen lock & tab-switch logs",
      "Custom Studio Editor to edit, add, or calibrate Bloom levels",
      "Duplicate/copy quizzes across Public, Private & Org spaces",
      "Real-time leaderboards & per-question failure breakdowns",
    ],
  },
  {
    name: "Institutions & Coaching",
    badge: "ISOLATED ORG WORKSPACES",
    price: "Free Pilot",
    cadence: "Custom scale",
    icon: Building2,
    accent: "text-amber-accent",
    border: "border-amber-accent/40",
    ctaLabel: "Register Organization",
    ctaHref: "/org/register",
    description:
      "Dedicated institutional workspace (/[orgSlug]) with strict data isolation, cohort discussion rooms, and automated gradebooks.",
    limits: [
      "Custom institutional URL portal (quizzcraft.app/[orgSlug])",
      "Complete isolation from public discovery feeds",
      "Unlimited class cohorts with 6-character invite codes",
      "Question-linked peer discussion rooms & pinned solutions",
      "3-tier RBAC governance (Org Admin, Partner, Learner)",
      "Email domain whitelisting & cohort-wide gradebook matrix",
    ],
  },
];

export default function PricingPage() {
  return (
    <div className="min-h-screen relative overflow-x-hidden flex flex-col justify-between">
      <CosmicCanvas />
      <Navbar />

      <main className="relative z-10 max-w-max-width-canvas mx-auto px-gutter-mobile md:px-gutter-desktop pt-28 pb-20 w-full">
        <ParallaxReveal direction="up" distance={24} duration={700}>
          <div className="text-center max-w-3xl mx-auto mb-14 space-y-3">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-tertiary/10 border border-tertiary/30 text-tertiary text-xs font-semibold uppercase tracking-wider">
              <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Transparent Limits • Zero Surprise Paywalls</span>
            </div>
            <h1 className="text-3xl sm:text-4xl md:text-5xl font-display-hero font-extrabold text-white tracking-tight">
              Clear, Honest Access for{" "}
              <span className="text-primary drop-shadow-[0_0_25px_rgba(208,188,255,0.35)]">
                Students &amp; Educators
              </span>
            </h1>
            <p className="text-sm sm:text-base text-on-surface-variant max-w-2xl mx-auto leading-relaxed">
              No credit card required to generate quizzes from 50MB PDFs, race friends via 6-digit PINs, or run classroom cohorts.
            </p>
          </div>
        </ParallaxReveal>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-stretch">
          {TIERS.map((tier, idx) => {
            const Icon = tier.icon;
            return (
              <ParallaxReveal
                key={tier.name}
                direction="up"
                distance={36}
                depth={-130}
                pitch={8}
                delay={idx * 100}
                duration={800}
                className="h-full"
              >
                <GlassCard
                  hoverEffect
                  className={`rounded-3xl p-7 border ${tier.border} flex flex-col justify-between h-full shadow-2xl`}
                >
                  <div className="space-y-4">
                    <div className="flex items-center justify-between gap-2">
                      <div className={`w-11 h-11 rounded-2xl bg-surface-container-high border border-white/10 flex items-center justify-center ${tier.accent}`}>
                        <Icon className="w-5 h-5" aria-hidden="true" />
                      </div>
                      <span className={`text-[10px] font-label-code font-bold uppercase tracking-wider ${tier.accent}`}>
                        {tier.badge}
                      </span>
                    </div>

                    <div>
                      <h2 className="text-xl font-headline-lg font-bold text-white">{tier.name}</h2>
                      <div className="flex items-baseline gap-2 mt-2">
                        <span className="text-3xl font-stat-counter font-extrabold text-white">{tier.price}</span>
                        <span className="text-xs font-label-code text-on-surface-variant">/ {tier.cadence}</span>
                      </div>
                      <p className="text-xs text-on-surface-variant mt-2 leading-relaxed">
                        {tier.description}
                      </p>
                    </div>

                    <div className="pt-4 border-t border-outline-variant/25 space-y-2.5">
                      {tier.limits.map((item) => (
                        <div key={item} className="flex items-start gap-2.5 text-xs text-on-surface">
                          <CheckCircle2 className={`w-4 h-4 shrink-0 mt-0.5 ${tier.accent}`} aria-hidden="true" />
                          <span>{item}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="pt-6 mt-6 border-t border-outline-variant/20">
                    <Link
                      href={tier.ctaHref}
                      className="w-full py-3 px-4 rounded-xl bg-primary-container hover:bg-primary-container/90 text-white font-headline-sm text-xs sm:text-sm font-bold flex items-center justify-center gap-2 transition-all border border-white/10"
                    >
                      <span>{tier.ctaLabel}</span>
                      <ArrowRight className="w-4 h-4" aria-hidden="true" />
                    </Link>
                  </div>
                </GlassCard>
              </ParallaxReveal>
            );
          })}
        </div>

        <GlassCard className="mt-12 rounded-3xl p-6 sm:p-8 border-outline-variant/30 grid grid-cols-1 md:grid-cols-3 gap-6">
          <div>
            <div className="flex items-center gap-2 text-sm font-bold text-white mb-1">
              <ShieldCheck className="w-4 h-4 text-tertiary" aria-hidden="true" />
              <span>Guest Trial Limits</span>
            </div>
            <p className="text-xs text-on-surface-variant leading-relaxed">
              Anonymous visitors can test up to 6 previews/hour (max 15MB PDF, 5 questions per preview) with zero login required.
            </p>
          </div>
          <div>
            <div className="flex items-center gap-2 text-sm font-bold text-white mb-1">
              <Sparkles className="w-4 h-4 text-primary" aria-hidden="true" />
              <span>Signed-In Free Uploads</span>
            </div>
            <p className="text-xs text-on-surface-variant leading-relaxed">
              Up to 2 PDFs (50MB each), 5 diagrams (20MB each), 1 lecture video (50MB), or any web article URL—up to 30 questions per quiz.
            </p>
          </div>
          <div>
            <div className="flex items-center gap-2 text-sm font-bold text-white mb-1">
              <Building2 className="w-4 h-4 text-amber-accent" aria-hidden="true" />
              <span>Need Cohort Onboarding?</span>
            </div>
            <p className="text-xs text-on-surface-variant leading-relaxed">
              Explore full RBAC and exam security details on our{" "}
              <Link href="/institutions" className="text-primary underline hover:text-white">
                Institutional Suite page
              </Link>
              .
            </p>
          </div>
        </GlassCard>
      </main>

      <Footer />
    </div>
  );
}
