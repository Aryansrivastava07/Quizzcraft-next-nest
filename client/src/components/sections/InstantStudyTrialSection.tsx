"use client";

import React, { useState, useRef } from "react";
import Link from "next/link";
import {
  Upload,
  FileText,
  Sparkles,
  CheckCircle2,
  XCircle,
  ArrowRight,
  Flame,
  Trophy,
  RotateCcw,
  Zap,
  Loader2,
  X,
} from "lucide-react";
import ChapterBadge from "../ui/ChapterBadge";
import GlassCard from "../ui/GlassCard";
import ParallaxReveal from "../ui/ParallaxReveal";
import { quizService } from "@/lib/api/quiz-service";
import { formatApiError } from "@/lib/api/client";
import { useAuth } from "@/lib/auth/auth-context";
import { trackClarityEvent } from "@/components/analytics/ClarityAnalytics";

interface PreviewQuestion {
  questionId: string;
  question: string;
  options: string[];
  answer: string;
  explanation?: string;
  level?: string;
  xp?: number;
}

interface PreviewQuizPayload {
  title: string;
  topic: string;
  coverImage?: string;
  questions: PreviewQuestion[];
}

const PRESET_TOPICS = [
  "JEE Physics: Gauss's Law & Capacitors",
  "NEET Chemistry: Chemical Bonding & Hybridization",
  "CS Algorithms: Dynamic Programming",
];

function isOptionCorrect(optText: string, optIdx: number, rawAnswer: string): boolean {
  const cleanAns = String(rawAnswer ?? "").trim().toLowerCase();
  if (!cleanAns) return false;
  if (optText.trim().toLowerCase() === cleanAns) return true;
  if (String(optIdx) === cleanAns) return true;
  const letter = ["a", "b", "c", "d", "e"][optIdx];
  return Boolean(letter && letter === cleanAns);
}

export default function InstantStudyTrialSection() {
  const { user } = useAuth();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [pdfFile, setPdfFile] = useState<File | null>(null);
  const [notesPrompt, setNotesPrompt] = useState("");
  const [isDragging, setIsDragging] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const [previewQuiz, setPreviewQuiz] = useState<PreviewQuizPayload | null>(null);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [selectedIdx, setSelectedIdx] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [earnedXp, setEarnedXp] = useState(0);
  const [streak, setStreak] = useState(0);
  const [isFinished, setIsFinished] = useState(false);

  const handleFilePick = (files: FileList | null) => {
    setErrorMsg(null);
    const file = files?.[0];
    if (!file) return;

    const lower = file.name.toLowerCase();
    if (!lower.endsWith(".pdf") && !lower.endsWith(".txt") && !lower.endsWith(".docx")) {
      setErrorMsg("Please select a .pdf, .docx, or .txt study file.");
      return;
    }
    if (file.size > 15 * 1024 * 1024) {
      setErrorMsg("Guest trial supports files up to 15MB (50MB after free sign-up).");
      return;
    }
    setPdfFile(file);
  };

  const handleGenerateTrial = async (customPrompt?: string) => {
    setErrorMsg(null);
    const activePrompt = (customPrompt ?? notesPrompt).trim();

    if (!pdfFile && !activePrompt) {
      setErrorMsg("Drop a PDF or paste your notes/topic to generate 5 practice questions.");
      return;
    }

    if (customPrompt) {
      setNotesPrompt(customPrompt);
    }

    setIsGenerating(true);
    trackClarityEvent("zero_signup_generate_started", {
      hasPdf: String(Boolean(pdfFile)),
    });

    try {
      const res = await quizService.generatePreviewQuiz({
        prompt: activePrompt || undefined,
        pdf: pdfFile || undefined,
        difficulty: "Intermediate",
      });

      const preview = res?.data?.preview;
      if (!preview || !Array.isArray(preview.questions) || preview.questions.length === 0) {
        throw new Error("Could not generate trial questions from that input. Try adding more detail.");
      }

      setPreviewQuiz(preview as PreviewQuizPayload);
      setCurrentIdx(0);
      setSelectedIdx(null);
      setScore(0);
      setEarnedXp(0);
      setStreak(0);
      setIsFinished(false);

      trackClarityEvent("zero_signup_generate_success", {
        topic: preview.topic || "unknown",
      });
    } catch (err: any) {
      setErrorMsg(formatApiError(err));
    } finally {
      setIsGenerating(false);
    }
  };

  const handleSelectOption = (optIdx: number) => {
    if (!previewQuiz || selectedIdx !== null) return;
    const question = previewQuiz.questions[currentIdx];
    const optText = question.options[optIdx] || "";
    const correct = isOptionCorrect(optText, optIdx, question.answer);

    setSelectedIdx(optIdx);
    if (correct) {
      setScore((s) => s + 1);
      const qXp = Number(question.xp) || 200;
      setEarnedXp((x) => x + qXp);
      setStreak((st) => st + 1);
    } else {
      setStreak(0);
    }
  };

  const handleNextQuestion = () => {
    if (!previewQuiz) return;
    if (currentIdx + 1 >= previewQuiz.questions.length) {
      setIsFinished(true);
      trackClarityEvent("zero_signup_completed", {
        score: String(score),
        total: String(previewQuiz.questions.length),
      });
    } else {
      setCurrentIdx((i) => i + 1);
      setSelectedIdx(null);
    }
  };

  const resetTrial = () => {
    setPreviewQuiz(null);
    setCurrentIdx(0);
    setSelectedIdx(null);
    setScore(0);
    setEarnedXp(0);
    setStreak(0);
    setIsFinished(false);
    setErrorMsg(null);
  };

  const currentQuestion = previewQuiz?.questions[currentIdx];

  return (
    <section
      className="py-20 px-gutter-mobile md:px-gutter-desktop max-w-max-width-canvas mx-auto relative z-10"
      id="try-now"
    >
      <ParallaxReveal direction="up" distance={30} duration={750}>
        <div className="flex flex-col items-center text-center max-w-2xl mx-auto mb-10">
          <ChapterBadge title="INSTANT INGESTION • ZERO SIGNUP" variant="tertiary" />
          <h2 className="text-2xl sm:text-3xl md:text-4xl text-white font-headline-xl font-bold">
            Drop Any Document. Play 5 Questions Now.
          </h2>
          <p className="text-body-md text-on-surface-variant max-w-xl mt-2 text-sm sm:text-base">
            Feed a textbook PDF or paste lecture notes and test yourself right here—no login wall. Sign up only if you want to save XP, unlock 30-question PDFs, or share a 6-digit PIN.
          </p>
        </div>
      </ParallaxReveal>

      <ParallaxReveal direction="up" distance={35} delay={120} duration={850} parallaxSpeed={0.02}>
        <GlassCard className="rounded-3xl border-outline-variant/40 p-6 md:p-10 shadow-2xl relative overflow-hidden transition-all duration-300 hover:border-primary/40">
          {!previewQuiz ? (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
              {/* Drop Target Area (Original laser scanner aesthetic) */}
              <div className="lg:col-span-5 flex flex-col">
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".pdf,.txt,.docx"
                  className="hidden"
                  onChange={(e) => handleFilePick(e.target.files)}
                />
                <div
                  onClick={() => fileInputRef.current?.click()}
                  onDragOver={(e) => {
                    e.preventDefault();
                    setIsDragging(true);
                  }}
                  onDragLeave={() => setIsDragging(false)}
                  onDrop={(e) => {
                    e.preventDefault();
                    setIsDragging(false);
                    handleFilePick(e.dataTransfer.files);
                  }}
                  className={`relative flex-1 flex flex-col items-center justify-center border-2 border-dashed rounded-2xl p-8 transition-all cursor-pointer group text-center overflow-hidden min-h-[250px] active:scale-[0.99] ${
                    isDragging
                      ? "border-tertiary bg-tertiary/10"
                      : pdfFile
                      ? "border-emerald-400/60 bg-emerald-500/5"
                      : "border-tertiary/40 hover:border-tertiary bg-surface-container/40 hover:bg-surface-container/70"
                  }`}
                >
                  {/* Scanning Laser */}
                  <div className="absolute left-0 right-0 h-[2px] bg-tertiary laser-scanner pointer-events-none" />

                  <div className="w-14 h-14 rounded-2xl bg-surface-container-high border border-tertiary/40 flex items-center justify-center mb-3 group-hover:scale-110 transition-transform shadow-inner shadow-tertiary/20 text-tertiary">
                    {pdfFile ? (
                      <FileText className="w-7 h-7 text-emerald-400" aria-hidden="true" />
                    ) : (
                      <Upload className="w-7 h-7" aria-hidden="true" />
                    )}
                  </div>

                  {pdfFile ? (
                    <div className="space-y-2">
                      <h4 className="text-headline-sm text-white font-semibold text-base break-all px-2">
                        {pdfFile.name}
                      </h4>
                      <p className="text-body-sm text-emerald-400 font-label-code text-xs">
                        Ready ({(pdfFile.size / (1024 * 1024)).toFixed(2)} MB)
                      </p>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setPdfFile(null);
                        }}
                        className="inline-flex items-center gap-1 px-3 py-1 rounded-lg bg-white/10 hover:bg-white/20 text-xs text-white transition-colors"
                      >
                        <X className="w-3.5 h-3.5" />
                        <span>Remove file</span>
                      </button>
                    </div>
                  ) : (
                    <>
                      <h4 className="text-headline-sm text-white font-semibold text-base sm:text-lg mb-1">
                        Drop syllabus.pdf or notes
                      </h4>
                      <p className="text-body-sm text-on-surface-variant text-xs mb-4">
                        Supports PDF, DOCX, TXT up to 15MB (50MB signed in)
                      </p>
                      <div className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-surface-bright text-white font-headline-sm text-xs group-hover:bg-tertiary-container transition-all shadow-md group-hover:scale-105">
                        <Upload className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Choose File or Drag Here</span>
                      </div>
                    </>
                  )}
                </div>
              </div>

              {/* Right: Notes / Topic + Presets */}
              <div className="lg:col-span-7 flex flex-col justify-between gap-4">
                <div className="space-y-3">
                  <label className="block text-xs font-label-code uppercase tracking-wider text-tertiary font-semibold">
                    Or Paste Lecture Notes / Exam Topic
                  </label>
                  <textarea
                    rows={4}
                    value={notesPrompt}
                    onChange={(e) => setNotesPrompt(e.target.value)}
                    placeholder="Paste formulas, notes, or type e.g. 'Thermodynamics Carnot Cycle & Entropy for Physics Exam'..."
                    className="w-full rounded-2xl bg-surface-container/80 border border-outline-variant/50 focus:border-primary focus:ring-2 focus:ring-primary/25 p-4 text-sm text-white placeholder:text-outline resize-none outline-none transition-all"
                  />

                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-[11px] font-label-code text-outline">Try sample:</span>
                    {PRESET_TOPICS.map((preset) => (
                      <button
                        key={preset}
                        type="button"
                        disabled={isGenerating}
                        onClick={() => handleGenerateTrial(preset)}
                        className="px-2.5 py-1 rounded-full bg-surface-container-high hover:bg-primary/20 border border-outline-variant/40 hover:border-primary/50 text-[11px] text-on-surface hover:text-white transition-all cursor-pointer disabled:opacity-50"
                      >
                        {preset}
                      </button>
                    ))}
                  </div>
                </div>

                {errorMsg && (
                  <div className="p-3 rounded-xl bg-error/15 border border-error/40 text-error text-xs">
                    {errorMsg}
                  </div>
                )}

                <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 pt-1">
                  <div className="text-xs text-on-surface-variant flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-tertiary shrink-0" />
                    <span>Plays 5 interactive questions right here—zero signup.</span>
                  </div>

                  <button
                    type="button"
                    disabled={isGenerating}
                    onClick={() => handleGenerateTrial()}
                    className="px-6 py-3 rounded-xl bg-primary-container hover:bg-primary-container/90 text-white font-headline-sm text-sm font-bold shadow-lg shadow-primary-container/25 hover:scale-[1.02] active:scale-95 transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60 border border-white/10 shrink-0"
                  >
                    {isGenerating ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        <span>Parsing &amp; Crafting 5 Questions...</span>
                      </>
                    ) : (
                      <>
                        <Zap className="w-4 h-4" />
                        <span>Generate 5 Free Questions</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>
          ) : isFinished ? (
            <div className="max-w-2xl mx-auto text-center space-y-5 py-4">
              <div className="w-14 h-14 rounded-2xl bg-amber-accent/15 border border-amber-accent/40 text-amber-accent flex items-center justify-center mx-auto">
                <Trophy className="w-7 h-7" />
              </div>

              <div>
                <span className="text-xs font-label-code uppercase tracking-wider text-tertiary font-bold">
                  Trial Practice Complete • {previewQuiz.topic}
                </span>
                <h3 className="text-2xl sm:text-3xl font-headline-xl font-bold text-white mt-1">
                  You Scored {score}/{previewQuiz.questions.length} (
                  {Math.round((score / previewQuiz.questions.length) * 100)}%)
                </h3>
                <p className="text-sm text-on-surface-variant mt-2">
                  You earned <strong className="text-amber-accent">+{earnedXp} XP</strong> on &ldquo;{previewQuiz.title}&rdquo;.
                </p>
              </div>

              <div className="p-5 rounded-2xl bg-surface-container/80 border border-primary/30 text-left space-y-3">
                <h4 className="text-sm font-bold text-white">
                  Save your streak or challenge your study group
                </h4>
                <p className="text-xs text-on-surface-variant leading-relaxed">
                  Create a free account in seconds to save XP &amp; attempt history, upload full 50MB textbook PDFs (up to 30 questions per quiz), and host a live 6-digit PIN arena for friends.
                </p>
                <div className="flex flex-col sm:flex-row gap-3 pt-1">
                  <Link
                    href={user ? "/create" : "/auth?mode=register"}
                    className="flex-1 py-3 px-5 rounded-xl bg-primary-container hover:bg-primary-container/90 text-white font-headline-sm text-xs sm:text-sm font-bold flex items-center justify-center gap-2 shadow-lg transition-all border border-white/10"
                  >
                    <Sparkles className="w-4 h-4" />
                    <span>
                      {user ? "Open Full 30-Question Studio" : "Sign Up Free to Save Progress & Share PIN"}
                    </span>
                  </Link>
                  <button
                    type="button"
                    onClick={resetTrial}
                    className="py-3 px-4 rounded-xl bg-surface-container-high hover:bg-surface-bright border border-outline-variant/40 text-on-surface hover:text-white font-headline-sm text-xs font-semibold flex items-center justify-center gap-1.5 transition-all cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Try Another PDF / Topic</span>
                  </button>
                </div>
              </div>
            </div>
          ) : currentQuestion ? (
            <div className="max-w-3xl mx-auto space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-outline-variant/30">
                <div>
                  <span className="text-[11px] font-label-code uppercase text-tertiary font-bold">
                    {previewQuiz.topic} • Question {currentIdx + 1} of {previewQuiz.questions.length}
                  </span>
                  <h3 className="text-base sm:text-lg font-bold text-white">{previewQuiz.title}</h3>
                </div>

                <div className="flex items-center gap-2 text-xs font-label-code">
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-amber-accent/15 border border-amber-accent/30 text-amber-accent font-bold">
                    <Flame className="w-3.5 h-3.5" />
                    {streak}x
                  </span>
                  <span className="px-2.5 py-1 rounded-lg bg-primary/15 border border-primary/30 text-primary font-bold">
                    {earnedXp} XP
                  </span>
                  <button
                    type="button"
                    onClick={resetTrial}
                    className="px-2.5 py-1 rounded-lg bg-surface-container hover:bg-surface-bright border border-outline-variant/40 text-on-surface-variant hover:text-white text-xs cursor-pointer"
                  >
                    New Trial
                  </button>
                </div>
              </div>

              <div className="w-full h-1.5 rounded-full bg-surface-container-highest overflow-hidden">
                <div
                  className="h-full bg-tertiary transition-all duration-300"
                  style={{
                    width: `${
                      ((currentIdx + (selectedIdx !== null ? 1 : 0)) / previewQuiz.questions.length) * 100
                    }%`,
                  }}
                />
              </div>

              <div className="space-y-3">
                <div className="flex items-center gap-2 text-[11px] font-label-code">
                  <span className="px-2 py-0.5 rounded bg-surface-container-high border border-white/10 text-on-surface-variant uppercase">
                    {currentQuestion.level || "MEDIUM"}
                  </span>
                  <span className="text-amber-accent">+{currentQuestion.xp || 200} XP</span>
                </div>
                <p className="text-base sm:text-xl font-bold text-white leading-snug">
                  {currentQuestion.question}
                </p>
              </div>

              <div className="space-y-2.5">
                {currentQuestion.options.map((opt, idx) => {
                  const isChosen = selectedIdx === idx;
                  const isRight = isOptionCorrect(opt, idx, currentQuestion.answer);
                  const revealed = selectedIdx !== null;

                  let style =
                    "bg-surface-container/80 border-outline-variant/40 hover:border-primary/70 text-on-surface";
                  if (revealed) {
                    if (isRight) {
                      style = "border-emerald-400 bg-emerald-500/15 text-emerald-300 font-semibold";
                    } else if (isChosen) {
                      style = "border-error bg-error/15 text-error font-semibold";
                    } else {
                      style = "bg-surface-container/40 border-outline-variant/20 text-on-surface-variant opacity-60";
                    }
                  }

                  return (
                    <button
                      key={idx}
                      type="button"
                      disabled={revealed}
                      onClick={() => handleSelectOption(idx)}
                      className={`w-full text-left p-3.5 rounded-xl border transition-all flex items-center justify-between text-sm cursor-pointer disabled:cursor-default ${style}`}
                    >
                      <span>
                        <strong className="text-tertiary mr-2">
                          {["A", "B", "C", "D", "E"][idx] || idx + 1}.
                        </strong>
                        {opt}
                      </span>
                      {revealed && isRight && <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />}
                      {revealed && isChosen && !isRight && <XCircle className="w-4 h-4 text-error shrink-0" />}
                    </button>
                  );
                })}
              </div>

              {selectedIdx !== null && (
                <div className="pt-2 space-y-4 animate-fadeIn">
                  {currentQuestion.explanation && (
                    <div className="p-4 rounded-xl bg-surface-container-highest/60 border border-white/10 text-xs text-on-surface-variant leading-relaxed">
                      <strong className="text-white">Explanation: </strong>
                      {currentQuestion.explanation}
                    </div>
                  )}

                  <div className="flex justify-end">
                    <button
                      type="button"
                      onClick={handleNextQuestion}
                      className="px-5 py-2.5 rounded-xl bg-primary-container hover:bg-primary-container/90 text-white font-headline-sm text-xs sm:text-sm font-bold flex items-center gap-1.5 shadow-md cursor-pointer border border-white/10"
                    >
                      <span>
                        {currentIdx + 1 >= previewQuiz.questions.length
                          ? "View Trial Score & XP"
                          : "Next Question"}
                      </span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              )}
            </div>
          ) : null}
        </GlassCard>
      </ParallaxReveal>
    </section>
  );
}
