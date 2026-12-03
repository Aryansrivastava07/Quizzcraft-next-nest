"use client";

import { FormEvent, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { quizService } from "@/lib/api/quiz-service";
import { formatApiError } from "@/lib/api/client";
import type { Organization, Quiz } from "@/lib/api/types";
import { useAuth } from "@/lib/auth/auth-context";

export default function LiveArenaSettings({ quiz, organization }: { quiz: Quiz; organization?: Organization }) {
  const router = useRouter();
  const { user } = useAuth();
  const learner = user?.role === "ORG_STD" || user?.role === "ORG_USER";
  const [duration, setDuration] = useState(60);
  const [listed, setListed] = useState(false);
  const [shuffle, setShuffle] = useState(true);
  const [proctor, setProctor] = useState(true);
  const [starting, setStarting] = useState(false);
  const [error, setError] = useState("");
  const heading = useRef<HTMLHeadingElement>(null);

  useEffect(() => { heading.current?.focus(); }, []);

  async function start(event: FormEvent) {
    event.preventDefault();
    if (starting) return;
    setError("");
    setStarting(true);
    try {
      await quizService.deployQuiz(quiz.quizId, {
        deploymentType: "LIVE",
        liveDurationMinutes: duration,
        accessMode: organization ? "ORGANIZATION" : listed && !learner ? "PUBLIC" : "PRIVATE",
        organizationDomain: organization?.allowedEmailDomain || undefined,
        isPractice: false,
        antiCheat: proctor,
        fullScreenLock: proctor,
        shuffleChoices: shuffle,
      });
      router.replace(`/quiz/review/${encodeURIComponent(quiz.quizId)}`);
    } catch (err) {
      setError(formatApiError(err));
      setStarting(false);
    }
  }

  return <form onSubmit={start} className="mx-auto max-w-2xl rounded-2xl glass-kage border border-white/10 p-6 shadow-xl sm:p-8">
    <h2 ref={heading} tabIndex={-1} className="font-headline-sm text-2xl font-bold text-white">Live room settings</h2>
    <p className="mt-2 text-sm text-on-surface-variant">{quiz.title} &middot; {quiz.questions.length} questions</p>
    <fieldset disabled={starting} className="mt-6 space-y-5 border-t border-outline-variant/50 pt-5">
      <label className="block text-sm font-semibold text-on-surface">Room duration
        <select value={duration} onChange={e => setDuration(Number(e.target.value))} className="mt-2 block w-full rounded-lg border border-outline-variant bg-surface-container px-3 py-2 text-white">
          {[15, 30, 45, 60, 90, 120].map(minutes => <option key={minutes} value={minutes}>{minutes} minutes</option>)}
        </select>
      </label>
      <p className="text-sm text-on-surface-variant">The timer starts when you open the room. Share the PIN from the host screen.</p>
      {organization ? <p className="text-sm text-tertiary">Room access: {organization.name}</p> : !learner && (
        <label className="flex items-center gap-3 text-sm"><input type="checkbox" checked={listed} onChange={e => setListed(e.target.checked)} />List in Explore Arenas</label>
      )}
      <label className="flex items-center gap-3 text-sm"><input type="checkbox" checked={shuffle} onChange={e => setShuffle(e.target.checked)} />Shuffle answer choices for each player</label>
      <label className="flex items-center gap-3 text-sm"><input type="checkbox" checked={proctor} onChange={e => setProctor(e.target.checked)} />Enable proctoring and fullscreen prompts</label>
      {error && <p role="alert" className="rounded-lg border border-error/40 bg-error/10 p-3 text-sm text-error">{error}</p>}
      <button type="submit" className="rounded-xl bg-primary-container px-5 py-3 text-sm font-semibold text-white disabled:opacity-60">
        {starting ? "Starting live arena..." : "Start live arena"}
      </button>
    </fieldset>
  </form>;
}
