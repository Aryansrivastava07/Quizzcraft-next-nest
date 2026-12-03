import { NextResponse } from "next/server";

export interface HeroQuestion {
  id: string;
  topic: string;
  rigor: string;
  timer: string;
  statement: string;
  explanation: string;
  options: {
    id: string;
    letter: string;
    text: string;
    isCorrect: boolean;
  }[];
  rewardXp: number;
  multiplier: string;
}

const QUESTION_POOL: HeroQuestion[] = [
  {
    id: "q-1",
    topic: "PHYSICS & STEM // JEE PREP",
    rigor: "Exam Core",
    timer: "15s Blitz",
    statement: "In ΔE = hν = hc/λ, what happens to a photon's energy if its wavelength λ is halved?",
    explanation: "Energy E is inversely proportional to wavelength (E ∝ 1/λ), so halving λ doubles the photon energy.",
    options: [
      { id: "opt-1a", letter: "A", text: "Energy drops to 0.5× (halves)", isCorrect: false },
      { id: "opt-1b", letter: "B", text: "Energy increases to 2× (doubles)", isCorrect: true },
      { id: "opt-1c", letter: "C", text: "Energy increases to 4× (quadruples)", isCorrect: false },
    ],
    rewardXp: 450,
    multiplier: "Formula Recall",
  },
  {
    id: "q-2",
    topic: "ORGANIC CHEMISTRY // NEET",
    rigor: "High Yield",
    timer: "20s Blitz",
    statement: "Which reaction intermediate drives an SN1 nucleophilic substitution reaction?",
    explanation: "SN1 proceeds via a two-step mechanism where the rate-determining step forms a planar carbocation.",
    options: [
      { id: "opt-2a", letter: "A", text: "Planar Carbocation Intermediate", isCorrect: true },
      { id: "opt-2b", letter: "B", text: "Pentavalent Backside Transition State", isCorrect: false },
      { id: "opt-2c", letter: "C", text: "Radical Anion Complex", isCorrect: false },
    ],
    rewardXp: 500,
    multiplier: "Mechanism Check",
  },
  {
    id: "q-3",
    topic: "ALGORITHMS & CS",
    rigor: "Interview",
    timer: "15s Blitz",
    statement: "What is the tight worst-case time complexity of binary search on a sorted array of n items?",
    explanation: "Each comparison halves the remaining search interval, giving O(log n) worst-case complexity.",
    options: [
      { id: "opt-3a", letter: "A", text: "O(n log n)", isCorrect: false },
      { id: "opt-3b", letter: "B", text: "O(log n)", isCorrect: true },
      { id: "opt-3c", letter: "C", text: "O(1) amortized", isCorrect: false },
    ],
    rewardXp: 400,
    multiplier: "CS Core",
  },
  {
    id: "q-4",
    topic: "CALCULUS & APPLIED MATH",
    rigor: "Advanced",
    timer: "18s Blitz",
    statement: "For f(x) = e^(3x), what is the second derivative f''(x)?",
    explanation: "Applying the chain rule twice brings down a factor of 3 each time: 3 · 3 · e^(3x) = 9e^(3x).",
    options: [
      { id: "opt-4a", letter: "A", text: "9e^(3x)", isCorrect: true },
      { id: "opt-4b", letter: "B", text: "3e^(3x)", isCorrect: false },
      { id: "opt-4c", letter: "C", text: "6xe^(3x)", isCorrect: false },
    ],
    rewardXp: 550,
    multiplier: "Chain Rule",
  },
  {
    id: "q-5",
    topic: "MOLECULAR BIOLOGY",
    rigor: "Exam Core",
    timer: "18s Blitz",
    statement: "Which enzyme complex synthesizes mRNA from a DNA template strand during transcription?",
    explanation: "RNA Polymerase II binds the promoter and elongates the nascent mRNA strand in the 5' → 3' direction.",
    options: [
      { id: "opt-5a", letter: "A", text: "DNA Ligase III", isCorrect: false },
      { id: "opt-5b", letter: "B", text: "RNA Polymerase II", isCorrect: true },
      { id: "opt-5c", letter: "C", text: "DNA Gyrase", isCorrect: false },
    ],
    rewardXp: 500,
    multiplier: "Bio Recall",
  },
];

export async function GET() {
  return NextResponse.json({
    success: true,
    data: QUESTION_POOL,
    count: QUESTION_POOL.length,
    timestamp: new Date().toISOString(),
  });
}
