"use client";

import React from "react";
import Link from "next/link";
import { Zap, Gamepad2 } from "lucide-react";
import ParallaxReveal from "../ui/ParallaxReveal";

export default function AfterlightSection() {
  return (
    <section
      className="py-20 px-gutter-mobile md:px-gutter-desktop max-w-max-width-canvas mx-auto relative z-10"
      id="ch-05"
    >
      <ParallaxReveal
        direction="up"
        distance={42}
        depth={-140}
        pitch={8}
        duration={900}
        parallaxSpeed={0.018}
        ambientFloat={true}
        floatDelay={0.2}
      >
        <div className="relative rounded-3xl overflow-hidden p-8 sm:p-12 md:p-14 bg-surface-container-low/80 backdrop-blur-2xl border border-white/10 shadow-2xl">
          <div className="relative z-10 max-w-2xl mx-auto text-center space-y-5">
            <h2 className="text-3xl sm:text-4xl md:text-5xl font-headline-xl font-extrabold text-white leading-tight">
              Turn Tonight&apos;s Chapter Into Tomorrow&apos;s Top Score
            </h2>

            <p className="text-body-md text-on-surface-variant text-sm sm:text-base max-w-xl mx-auto">
              Upload up to 50MB PDFs or lecture slides, practice in 3D active recall, or share a 6-digit PIN with your study group.
            </p>

            <div className="flex flex-col sm:flex-row justify-center items-center gap-3 pt-2">
              <Link
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-8 py-3.5 rounded-xl bg-primary-container hover:bg-primary-container/90 text-white font-headline-sm font-semibold shadow-sm border border-white/10 active:scale-95 transition-all cursor-pointer"
                href="/create"
              >
                <Zap className="w-4 h-4" aria-hidden="true" />
                <span>Create a Quiz Free</span>
              </Link>

              <Link
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-xl border border-outline-variant/60 text-on-surface hover:text-white font-headline-sm text-sm hover:border-tertiary bg-surface-container/60 transition-all cursor-pointer"
                href="/join"
              >
                <Gamepad2 className="w-4 h-4" aria-hidden="true" />
                <span>Join by 6-Digit PIN</span>
              </Link>
            </div>

            <div className="pt-2 text-xs text-outline flex flex-wrap items-center justify-center gap-4">
              <span className="flex items-center gap-1 text-on-surface-variant">
                <span className="text-tertiary">✓</span> No credit card required
              </span>
              <span>•</span>
              <span className="flex items-center gap-1 text-on-surface-variant">
                <span className="text-tertiary">✓</span> Free for students &amp; educators
              </span>
              <span>•</span>
              <Link href="/pricing" className="text-primary hover:underline font-medium">
                View full free limits →
              </Link>
            </div>
          </div>
        </div>
      </ParallaxReveal>
    </section>
  );
}
