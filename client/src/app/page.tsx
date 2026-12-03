"use client";

import React from "react";
import CosmicCanvas from "@/components/canvas/CosmicCanvas";
import Navbar from "@/components/layout/Navbar";
import HeroSection from "@/components/hero/HeroSection";
import InstantStudyTrialSection from "@/components/sections/InstantStudyTrialSection";
import SacredSynthesisSection from "@/components/sections/SacredSynthesisSection";
import KineticMasterySection from "@/components/sections/KineticMasterySection";
import GuildsSection from "@/components/sections/GuildsSection";
import AfterlightSection from "@/components/sections/AfterlightSection";
import Footer from "@/components/layout/Footer";
import { useScrollSpy } from "@/hooks/useScrollSpy";

const sectionIds = ["hero", "try-now", "how-it-works", "ch-03", "ch-04", "ch-05"];

export default function Home() {
  const { activeSection } = useScrollSpy(sectionIds);

  return (
    <main className="min-h-screen relative overflow-x-hidden">
      {/* Cosmic Multi-layer Parallax Stars Canvas */}
      <CosmicCanvas />

      {/* Persistent Floating Header with Clean Nav */}
      <Navbar activeChapter={activeSection} />

      {/* Hero // Student-First Positioning + Interactive 3D Quiz & Mini-Leaderboard */}
      <HeroSection />

      {/* Zero-Signup Instant PDF / Notes 5-Question Trial */}
      <InstantStudyTrialSection />

      {/* How It Works */}
      <SacredSynthesisSection />

      {/* Core Capabilities */}
      <KineticMasterySection />

      {/* Solo Students, Educators & Institutional Cohorts */}
      <GuildsSection />

      {/* Final CTA & Free Limits */}
      <AfterlightSection />

      {/* Footer */}
      <Footer />
    </main>
  );
}
