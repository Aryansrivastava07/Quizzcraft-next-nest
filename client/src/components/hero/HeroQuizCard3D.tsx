"use client";

import React, { useState, useEffect, useRef, useCallback, useMemo } from "react";
import { Timer, CheckCircle2, XCircle, Circle, Trophy, Flame } from "lucide-react";
import { trackClarityEvent } from "@/components/analytics/ClarityAnalytics";

interface Option {
  id: string;
  letter: string;
  text: string;
  isCorrect: boolean;
}

interface HeroQuestion {
  id: string;
  topic: string;
  rigor: string;
  timer: string;
  statement: string;
  explanation?: string;
  options: Option[];
  rewardXp: number;
  multiplier: string;
}

const FALLBACK_QUESTIONS: HeroQuestion[] = [
  {
    id: "q-1",
    topic: "PHYSICS & STEM // JEE PREP",
    rigor: "Exam Core",
    timer: "15s Blitz",
    statement: "In ΔE = hν = hc/λ, what happens to a photon's energy if its wavelength λ is halved?",
    explanation: "Energy is inversely proportional to wavelength (E ∝ 1/λ), so halving λ doubles energy.",
    options: [
      { id: "opt-1a", letter: "A", text: "Energy drops to 0.5× (halves)", isCorrect: false },
      { id: "opt-1b", letter: "B", text: "Energy increases to 2× (doubles)", isCorrect: true },
      { id: "opt-1c", letter: "C", text: "Energy increases to 4× (quadruples)", isCorrect: false },
    ],
    rewardXp: 450,
    multiplier: "Streak: 4x Multiplier",
  },
  {
    id: "q-2",
    topic: "ORGANIC CHEMISTRY // NEET",
    rigor: "High Yield",
    timer: "20s Blitz",
    statement: "Which reaction intermediate drives an SN1 nucleophilic substitution reaction?",
    explanation: "SN1 proceeds in two steps where the slow step forms a planar carbocation.",
    options: [
      { id: "opt-2a", letter: "A", text: "Planar Carbocation Intermediate", isCorrect: true },
      { id: "opt-2b", letter: "B", text: "Pentavalent Transition State", isCorrect: false },
      { id: "opt-2c", letter: "C", text: "Radical Anion Complex", isCorrect: false },
    ],
    rewardXp: 500,
    multiplier: "Streak: 5x Multiplier",
  },
  {
    id: "q-3",
    topic: "ALGORITHMS & CS",
    rigor: "Interview",
    timer: "15s Blitz",
    statement: "What is the worst-case time complexity of binary search on a sorted array of n items?",
    explanation: "Each step halves the remaining search interval, giving O(log n) worst-case time.",
    options: [
      { id: "opt-3a", letter: "A", text: "O(n log n)", isCorrect: false },
      { id: "opt-3b", letter: "B", text: "O(log n)", isCorrect: true },
      { id: "opt-3c", letter: "C", text: "O(1) amortized", isCorrect: false },
    ],
    rewardXp: 400,
    multiplier: "Streak: 3x Multiplier",
  },
  {
    id: "q-4",
    topic: "CALCULUS & APPLIED MATH",
    rigor: "Advanced",
    timer: "18s Blitz",
    statement: "For f(x) = e^(3x), what is the second derivative f''(x)?",
    explanation: "Applying the chain rule twice brings down 3 twice: 3 · 3 · e^(3x) = 9e^(3x).",
    options: [
      { id: "opt-4a", letter: "A", text: "9e^(3x)", isCorrect: true },
      { id: "opt-4b", letter: "B", text: "3e^(3x)", isCorrect: false },
      { id: "opt-4c", letter: "C", text: "6xe^(3x)", isCorrect: false },
    ],
    rewardXp: 550,
    multiplier: "Streak: 4x Multiplier",
  },
  {
    id: "q-5",
    topic: "MOLECULAR BIOLOGY",
    rigor: "Exam Core",
    timer: "18s Blitz",
    statement: "Which enzyme synthesizes mRNA from a DNA template strand during transcription?",
    explanation: "RNA Polymerase II binds the promoter and elongates mRNA in the 5' → 3' direction.",
    options: [
      { id: "opt-5a", letter: "A", text: "DNA Ligase III", isCorrect: false },
      { id: "opt-5b", letter: "B", text: "RNA Polymerase II", isCorrect: true },
      { id: "opt-5c", letter: "C", text: "DNA Gyrase", isCorrect: false },
    ],
    rewardXp: 500,
    multiplier: "Streak: 4x Multiplier",
  },
];

interface AshParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  aspect: number;
  rotation: number;
  vRot: number;
  alpha: number;
  decay: number;
  colorPrefix: string;
}

export default function HeroQuizCard3D() {
  const [questions, setQuestions] = useState<HeroQuestion[]>(FALLBACK_QUESTIONS);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [selectedOptionId, setSelectedOptionId] = useState<string | null>(null);
  const [showXpToast, setShowXpToast] = useState(false);
  const [xpCounterText, setXpCounterText] = useState("+450 XP Ready");
  const [isCorrectState, setIsCorrectState] = useState<boolean | null>(null);
  const [isDisintegrating, setIsDisintegrating] = useState(false);
  const [isLocked, setIsLocked] = useState(false);

  const [sessionXp, setSessionXp] = useState(0);
  const [streak, setStreak] = useState(0);
  const [answeredCount, setAnsweredCount] = useState(0);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const cardContainerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    let isMounted = true;
    fetch("/api/hero-quiz")
      .then((res) => res.json())
      .then((json) => {
        if (isMounted && json?.data && Array.isArray(json.data) && json.data.length > 0) {
          setQuestions(json.data);
        }
      })
      .catch(() => {
        // Fallback already in place
      });
    return () => {
      isMounted = false;
    };
  }, []);

  const currentQ = questions[currentIdx] || FALLBACK_QUESTIONS[0];
  const nextQ = questions[(currentIdx + 1) % questions.length] || FALLBACK_QUESTIONS[0];

  const miniLeaderboard = useMemo(() => {
    const entries = [
      { id: "peer-1", name: "Ananya", xp: 900, isYou: false },
      { id: "peer-2", name: "Rohan", xp: 450, isYou: false },
      { id: "you", name: "You (Demo)", xp: sessionXp, isYou: true },
    ];
    return entries.sort((a, b) => {
      if (b.xp !== a.xp) return b.xp - a.xp;
      return a.isYou ? -1 : 1;
    });
  }, [sessionXp]);

  const yourRank = miniLeaderboard.findIndex((e) => e.isYou) + 1;

  // Original Ash Blow Disintegration Physics Animation
  const triggerAshBlow = useCallback(() => {
    const canvas = canvasRef.current;
    const card = cardContainerRef.current;
    if (!canvas || !card) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const rect = card.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    const w = rect.width + 120;
    const h = rect.height + 120;
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    ctx.scale(dpr, dpr);

    const particles: AshParticle[] = [];
    const colors = [
      "rgba(220, 226, 245, ",
      "rgba(165, 175, 200, ",
      "rgba(255, 180, 70, ",
      "rgba(180, 140, 255, ",
    ];

    for (let i = 0; i < 120; i++) {
      const px = 40 + Math.random() * rect.width;
      const py = 40 + Math.random() * rect.height;
      const vx = 3.0 + Math.random() * 5.0;
      const vy = -1.5 - Math.random() * 4.0;
      const color = colors[Math.floor(Math.random() * colors.length)];

      particles.push({
        x: px,
        y: py,
        vx,
        vy,
        size: 1.5 + Math.random() * 4.0,
        aspect: 0.4 + Math.random() * 0.6,
        rotation: Math.random() * Math.PI * 2,
        vRot: (Math.random() - 0.5) * 0.15,
        alpha: 0.85 + Math.random() * 0.15,
        decay: 0.024 + Math.random() * 0.025,
        colorPrefix: color,
      });
    }

    const startTime = performance.now();

    const renderAsh = (now: number) => {
      ctx.clearRect(0, 0, w, h);
      let aliveCount = 0;

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        if (p.alpha <= 0) continue;

        aliveCount++;
        p.x += p.vx + Math.sin(p.y * 0.04 + now * 0.005) * 0.8;
        p.y += p.vy;
        p.vy -= 0.04;
        p.vx *= 0.985;
        p.rotation += p.vRot;
        p.alpha -= p.decay;

        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rotation);
        ctx.fillStyle = p.colorPrefix + Math.max(0, p.alpha) + ")";
        ctx.beginPath();
        ctx.ellipse(0, 0, p.size, p.size * p.aspect, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      if (aliveCount > 0 && now - startTime < 750) {
        requestAnimationFrame(renderAsh);
      } else {
        ctx.clearRect(0, 0, w, h);
      }
    };

    requestAnimationFrame(renderAsh);
  }, []);

  const handleSelectOption = useCallback(
    (opt: Option) => {
      if (isLocked) return;
      setIsLocked(true);
      setSelectedOptionId(opt.id);
      setIsCorrectState(opt.isCorrect);
      setAnsweredCount((c) => c + 1);

      trackClarityEvent("hero_demo_answered", {
        topic: currentQ.topic,
        correct: String(opt.isCorrect),
      });

      if (opt.isCorrect) {
        const nextStreak = streak + 1;
        const gainedXp = currentQ.rewardXp + (nextStreak > 1 ? 150 : 0);
        setStreak(nextStreak);
        setSessionXp((prev) => prev + gainedXp);
        setXpCounterText(`+${gainedXp} XP 🔥`);
        setShowXpToast(true);
      } else {
        setStreak(0);
        setXpCounterText("+0 XP");
        setShowXpToast(false);
      }

      const nextIndex = (currentIdx + 1) % questions.length;
      const nextReward = questions[nextIndex]?.rewardXp || 450;

      setTimeout(() => {
        setIsDisintegrating(true);
        triggerAshBlow();

        setTimeout(() => {
          setCurrentIdx(nextIndex);
          setSelectedOptionId(null);
          setIsCorrectState(null);
          setShowXpToast(false);
          setXpCounterText(`+${nextReward} XP Ready`);
          setIsDisintegrating(false);
          setIsLocked(false);
        }, 550);
      }, 900);
    },
    [isLocked, currentQ, streak, questions, currentIdx, triggerAshBlow]
  );

  return (
    <div className="w-full flex justify-center items-center py-2 sm:py-4 relative">
      {/* Responsive Card Deck - Original 3D Silhouette Stack + Ash Blow Transition */}
      <div
        ref={cardContainerRef}
        className="w-full max-w-[360px] sm:max-w-md relative select-none"
      >
        <canvas
          ref={canvasRef}
          className="absolute -inset-14 w-[calc(100%+112px)] h-[calc(100%+112px)] pointer-events-none z-40"
        />

        {/* Back Depth Card 2 */}
        <div
          aria-hidden="true"
          className="absolute inset-0 glass-kage rounded-2xl p-5 border border-primary/20 pointer-events-none transform -rotate-3 -translate-x-2.5 -translate-y-3 scale-95 opacity-30"
        />

        {/* Back Depth Card 1 (Only reveals preview text while disintegrating so nothing bleeds through Front Card) */}
        <div
          aria-hidden="true"
          className={`absolute inset-0 glass-kage rounded-2xl p-5 border border-tertiary/30 pointer-events-none transform transition-all duration-500 ease-out ${
            isDisintegrating
              ? "rotate-0 translate-x-0 translate-y-0 scale-100 opacity-95 border-primary/40 shadow-2xl"
              : "rotate-2 translate-x-2 -translate-y-1.5 scale-[0.98] opacity-55"
          }`}
        >
          <div className={`transition-opacity duration-200 ${isDisintegrating ? "opacity-100" : "opacity-0"}`}>
            <div className="flex items-center justify-end border-b border-outline-variant/30 pb-3 mb-4 opacity-70">
              <div className="text-label-code text-xs text-primary">{nextQ.timer}</div>
            </div>
            <p className="text-xs text-on-surface-variant font-label-code uppercase tracking-wider mb-2">
              {nextQ.topic}
            </p>
            <h4 className="text-white text-base font-bold line-clamp-2 opacity-80">
              {nextQ.statement}
            </h4>
          </div>
        </div>

        {/* Front Active Interactive Quiz Card (Solid rich cosmic fill prevents back bleed-through) */}
        <div
          className={`relative z-10 rounded-2xl p-5 sm:p-6 bg-[#0b1020] border border-primary/45 shadow-2xl shadow-primary-container/20 transform transition-all duration-500 ease-out ${
            isDisintegrating
              ? "opacity-0 translate-x-12 -translate-y-8 rotate-3 scale-95 blur-[4px] brightness-125 pointer-events-none"
              : "opacity-100 translate-x-0 translate-y-0 rotate-0 scale-100 blur-0 brightness-100"
          }`}
        >
          {/* Card Header */}
          <div className="flex items-center justify-between border-b border-outline-variant/30 pb-3 mb-4 gap-2">
            <div className="flex items-center gap-2 text-[11px] font-label-code">
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-amber-accent/15 text-amber-accent border border-amber-accent/30 font-bold">
                <Flame className="w-3 h-3" aria-hidden="true" />
                {streak}x
              </span>
              <span className="text-on-surface-variant font-semibold">
                {sessionXp.toLocaleString()} XP
              </span>
            </div>

            <div className="flex items-center gap-1.5 bg-surface-container px-2.5 py-1 rounded-md text-label-code text-xs text-primary border border-primary/20">
              <Timer className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{currentQ.timer}</span>
            </div>
          </div>

          {/* Question Area (min height keeps deck stable across question switches) */}
          <div className="space-y-1.5 mb-4 select-none">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-label-code text-amber-accent uppercase tracking-wider truncate">
                {currentQ.topic}
              </span>
              <span className="text-xs font-label-code text-outline shrink-0">
                {currentIdx + 1}/{questions.length} • {currentQ.rigor}
              </span>
            </div>
            <h3 className="text-headline-sm text-white text-base sm:text-lg font-bold leading-snug min-h-[54px]">
              {currentQ.statement}
            </h3>
          </div>

          {/* Interactive Choices Container */}
          <div className="space-y-2 mb-3 relative">
            {currentQ.options.map((opt) => {
              const isSelected = selectedOptionId === opt.id;
              const showCorrectHighlight =
                isLocked && opt.isCorrect && !isSelected && isCorrectState === false;

              let btnStyle =
                "bg-surface-container/85 border-outline-variant/40 hover:border-primary/70 hover:bg-surface-container text-on-surface";

              if (isSelected) {
                btnStyle = opt.isCorrect
                  ? "border-tertiary bg-tertiary/20 text-tertiary shadow-lg shadow-tertiary/20 font-semibold"
                  : "border-error bg-error/20 text-error shadow-lg shadow-error/20 font-semibold";
              } else if (showCorrectHighlight) {
                btnStyle = "border-tertiary/50 bg-tertiary/10 text-tertiary/90";
              }

              return (
                <button
                  key={opt.id}
                  type="button"
                  disabled={isLocked}
                  onClick={() => handleSelectOption(opt)}
                  className={`w-full text-left p-3 rounded-xl border transition-colors duration-150 flex items-center justify-between text-xs sm:text-sm cursor-pointer select-none touch-manipulation active:scale-[0.99] disabled:cursor-default ${btnStyle}`}
                >
                  <span className="font-medium pr-2">
                    <strong className="text-tertiary mr-1.5">{opt.letter}.</strong> {opt.text}
                  </span>
                  {isSelected ? (
                    opt.isCorrect ? (
                      <CheckCircle2 className="w-4 h-4 text-tertiary shrink-0" aria-hidden="true" />
                    ) : (
                      <XCircle className="w-4 h-4 text-error shrink-0" aria-hidden="true" />
                    )
                  ) : showCorrectHighlight ? (
                    <CheckCircle2 className="w-4 h-4 text-tertiary/80 shrink-0" aria-hidden="true" />
                  ) : (
                    <Circle className="w-4 h-4 text-outline shrink-0" aria-hidden="true" />
                  )}
                </button>
              );
            })}

            {showXpToast && (
              <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 px-4 py-2 rounded-xl bg-black/90 border border-amber-accent text-amber-accent font-stat-counter font-bold text-sm shadow-2xl backdrop-blur-md pointer-events-none z-50 animate-bounce">
                {xpCounterText} • RANK #{yourRank}!
              </div>
            )}
          </div>

          {/* Pre-allocated Fixed Height Feedback Row (prevents height jump & hero copy shift!) */}
          <div className="h-[42px] mb-3 px-3 rounded-xl bg-surface-container/75 border border-outline-variant/25 flex items-center overflow-hidden">
            {isLocked && currentQ.explanation ? (
              <p className="text-[11px] text-on-surface-variant line-clamp-2 leading-snug">
                <strong className={isCorrectState ? "text-tertiary" : "text-error"}>
                  {isCorrectState ? "Why: " : "Correct Answer: "}
                </strong>
                {currentQ.explanation}
              </p>
            ) : (
              <p className="text-[11px] font-label-code text-on-surface-variant truncate">
                Interactive 3D Card • Tap any option to test &amp; climb rank
              </p>
            )}
          </div>

          {/* Footer Mini-Leaderboard & Reward Telemetry */}
          <div className="pt-3 border-t border-outline-variant/30 space-y-2 select-none">
            <div className="flex items-center justify-between text-[11px] font-label-code">
              <span className="flex items-center gap-1.5 text-on-surface-variant font-semibold">
                <Trophy className="w-3.5 h-3.5 text-amber-accent" aria-hidden="true" />
                Live Standings {answeredCount > 0 ? `(Rank #${yourRank})` : "(Demo peers)"}
              </span>
              <span
                className={`font-bold tracking-wider ${
                  isCorrectState === true
                    ? "text-amber-accent"
                    : isCorrectState === false
                    ? "text-outline"
                    : "text-tertiary"
                }`}
              >
                {xpCounterText}
              </span>
            </div>

            <div className="grid grid-cols-3 gap-1.5">
              {miniLeaderboard.map((entry, idx) => (
                <div
                  key={entry.id}
                  className={`px-2 py-1.5 rounded-lg border text-[10px] font-label-code transition-all duration-300 ${
                    entry.isYou
                      ? "bg-primary/15 border-primary/50 text-white shadow-sm"
                      : "bg-surface-container/60 border-white/5 text-on-surface-variant"
                  }`}
                >
                  <div className="flex items-center justify-between font-bold">
                    <span className={entry.isYou ? "text-primary" : "text-outline"}>#{idx + 1}</span>
                    <span className={entry.isYou ? "text-amber-accent" : "text-on-surface-variant"}>
                      {entry.xp}
                    </span>
                  </div>
                  <div className="truncate mt-0.5 text-[10px]">{entry.name}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
