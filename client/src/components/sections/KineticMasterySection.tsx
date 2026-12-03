import React from "react";
import { FileText, Zap, Share2, ShieldCheck, LucideIcon } from "lucide-react";
import GlassCard from "../ui/GlassCard";
import ParallaxReveal from "../ui/ParallaxReveal";

interface FeatureItem {
  icon: LucideIcon;
  iconBg: string;
  iconColor: string;
  title: string;
  description: string;
  badge: string;
  badgeColor: string;
}

const features: FeatureItem[] = [
  {
    icon: FileText,
    iconBg: "bg-primary-container/20 border-primary/30",
    iconColor: "text-primary",
    title: "PDF & LaTeX Formula Engine",
    description:
      "Upload 50MB textbook PDFs, lecture slides, diagrams, or handwritten formulas. Generates Bloom-calibrated questions for JEE, NEET, STEM, and coding prep.",
    badge: "Math & Science Native",
    badgeColor: "text-primary",
  },
  {
    icon: Zap,
    iconBg: "bg-amber-accent/15 border-amber-accent/30",
    iconColor: "text-amber-accent",
    title: "Interactive 3D Practice & XP",
    description:
      "Replace flat flashcards with interactive 3D cards, per-question pacing telemetry, step-by-step explanations, and XP streaks.",
    badge: "Solo Study Mode",
    badgeColor: "text-amber-accent",
  },
  {
    icon: Share2,
    iconBg: "bg-tertiary-container/20 border-tertiary/30",
    iconColor: "text-tertiary",
    title: "6-Digit PIN Friend Arenas",
    description:
      "Turn any self-study quiz into a synchronized or async leaderboard race. Drop a 6-digit PIN in your study group and compare accuracy & speed.",
    badge: "Instant Multiplayer",
    badgeColor: "text-tertiary",
  },
  {
    icon: ShieldCheck,
    iconBg: "bg-emerald-500/15 border-emerald-500/30",
    iconColor: "text-emerald-400",
    title: "Optional Proctoring & Cohorts",
    description:
      "When teachers run formal exams, enable fullscreen lockdown, tab-switch telemetry, isolated /[orgSlug] portals, and automated cohort gradebooks.",
    badge: "For Teachers & Orgs",
    badgeColor: "text-emerald-400",
  },
];

export default function KineticMasterySection() {
  return (
    <section
      className="py-20 px-gutter-mobile md:px-gutter-desktop max-w-max-width-canvas mx-auto relative z-10"
      id="ch-03"
    >
      <ParallaxReveal direction="up" distance={30} duration={750}>
        <div className="flex flex-col items-center text-center max-w-2xl mx-auto mb-12">
          <h2 className="text-2xl sm:text-3xl md:text-4xl text-white font-headline-xl font-bold">
            Built for High-Impact Learning
          </h2>
          <p className="text-body-md text-on-surface-variant max-w-xl mt-2 text-sm sm:text-base">
            From solo midnight exam prep to synchronized study groups and classroom cohorts.
          </p>
        </div>
      </ParallaxReveal>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {features.map((feat, idx) => {
          const Icon = feat.icon;
          return (
            <ParallaxReveal
              key={feat.title}
              direction="up"
              distance={38}
              depth={-135}
              pitch={8.5}
              delay={idx * 110}
              duration={850}
              parallaxSpeed={0.014}
              ambientFloat={true}
              floatDelay={idx * 0.35}
              className="h-full"
            >
              <GlassCard
                hoverEffect
                className="p-6 rounded-2xl border-outline-variant/30 flex flex-col justify-between h-full transition-all duration-300 hover:border-tertiary/40"
              >
                <div>
                  <div
                    className={`w-11 h-11 rounded-xl flex items-center justify-center mb-4 border ${feat.iconBg} ${feat.iconColor}`}
                  >
                    <Icon className="w-5 h-5" aria-hidden="true" />
                  </div>
                  <h3 className="text-headline-sm text-white text-base sm:text-lg font-semibold mb-2">
                    {feat.title}
                  </h3>
                  <p className="text-body-sm text-on-surface-variant text-xs sm:text-sm leading-relaxed">
                    {feat.description}
                  </p>
                </div>
                <div className="mt-5 pt-3 border-t border-outline-variant/20">
                  <span className={`font-label-code text-xs font-semibold ${feat.badgeColor}`}>
                    {feat.badge}
                  </span>
                </div>
              </GlassCard>
            </ParallaxReveal>
          );
        })}
      </div>
    </section>
  );
}
