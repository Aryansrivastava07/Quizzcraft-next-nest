import Link from "next/link";
import { ArrowRight, BookOpen, ChartNoAxesColumn, Check, FileText, ListChecks, PencilLine, Radio, UserRound } from "lucide-react";
import { articles, blogMetadata, displayDate } from "@/lib/blog";
import type { Summary } from "@/lib/blog";

const description = "Practical guides to creating quizzes, studying with practice questions, and running a live classroom arena.";
export const metadata = blogMetadata("Quiz guides | Quizz Craft Blog", description);
export const dynamic = "force-dynamic";

const guideIcons = {
  "how-to-use-practice-quizzes-to-study": BookOpen,
  "how-to-run-a-live-quiz-for-your-class": Radio,
  "how-to-write-better-multiple-choice-questions": ListChecks,
  "how-to-review-a-quiz-attempt": ChartNoAxesColumn,
};

function Byline({ post }: { post: Summary }) {
  return <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-on-surface-variant">
    <span className="inline-flex items-center gap-1.5"><UserRound size={14} aria-hidden />{post.author}</span>
    <time dateTime={post.publishedAt}>{displayDate(post.publishedAt)}</time>
  </div>;
}

function FeaturedGuide({ post }: { post: Summary }) {
  return <article className="overflow-hidden rounded-3xl border border-outline-variant bg-surface-container-low shadow-xl">
    <Link href={"/blog/" + post.slug} className="group grid focus-visible:outline-offset-[-4px] md:grid-cols-[1.15fr_1fr]">
      <div className="flex flex-col items-start justify-center p-6 sm:p-9">
        <span className="inline-flex items-center gap-2 font-label-code text-xs uppercase tracking-wider text-tertiary"><FileText size={15} aria-hidden />Featured guide</span>
        <h2 className="my-4 max-w-lg font-headline-sm text-3xl font-bold tracking-tight text-white sm:text-4xl">{post.title}</h2>
        <p className="mb-5 max-w-lg leading-relaxed text-on-surface-variant">{post.description}</p>
        <Byline post={post} />
        <span className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-primary group-hover:underline">Read guide <ArrowRight size={16} aria-hidden /></span>
      </div>
      <div aria-hidden="true" className="flex items-center justify-center bg-gradient-to-br from-secondary-container/40 via-surface-container-high to-tertiary/15 p-6 sm:p-10">
        <div className="w-full max-w-sm rounded-2xl border border-primary/30 bg-surface-container-low p-5 shadow-xl">
          <div className="flex items-center gap-2 border-b border-outline-variant pb-3 text-xs font-label-code text-primary"><FileText size={16} />Water cycle.pdf</div>
          <p className="my-4 font-headline-sm font-semibold text-white">What forms the droplets on a cold glass?</p>
          <div className="flex items-center justify-between rounded-lg border border-tertiary/40 bg-tertiary/10 px-3 py-2 text-sm text-tertiary">Condensation <Check size={15} /></div>
          <div className="mt-2 rounded-lg border border-outline-variant bg-surface-container px-3 py-2 text-sm text-on-surface-variant">Evaporation</div>
        </div>
      </div>
    </Link>
  </article>;
}

export default async function Blog() {
  const posts = await articles();
  const featured = posts.find(post => post.slug === "how-to-turn-a-pdf-into-a-quiz");
  return <div className="mx-auto max-w-6xl">
    <header className="mb-8 flex flex-wrap items-end justify-between gap-5">
      <div><h1 className="font-headline-sm text-4xl font-extrabold tracking-tight text-white sm:text-5xl">Quizz Craft <span className="text-primary">Blog</span></h1>
        <p className="mt-3 max-w-2xl leading-relaxed text-on-surface-variant">{description}</p></div>
      <Link href="/blog/write" className="inline-flex items-center gap-2 rounded-xl border border-primary/40 bg-primary-container px-4 py-2.5 text-sm font-semibold text-white hover:bg-primary-container/90"><PencilLine size={16} aria-hidden />Write for us</Link>
    </header>
    {featured && <FeaturedGuide post={featured} />}
    <div className="mt-6 grid gap-5 sm:grid-cols-2">
      {posts.filter(post => post !== featured).map(post => {
        const Icon = guideIcons[post.slug as keyof typeof guideIcons] ?? BookOpen;
        return <article key={post.slug} className="rounded-2xl border border-outline-variant/80 bg-surface-container-low hover:border-primary/50">
          <Link href={"/blog/" + post.slug} className="flex h-full flex-col rounded-2xl p-6">
            <div className="mb-4 flex items-center justify-between"><span className="rounded-xl border border-tertiary/25 bg-tertiary/10 p-2.5 text-tertiary"><Icon size={21} aria-hidden /></span><ArrowRight size={18} className="text-primary" aria-hidden /></div>
            <h2 className="font-headline-sm text-xl font-semibold leading-snug text-white">{post.title}</h2>
            <p className="mb-5 mt-2 flex-1 text-sm leading-relaxed text-on-surface-variant">{post.description}</p>
            <div className="border-t border-outline-variant/60 pt-4"><Byline post={post} /></div>
          </Link>
        </article>;
      })}
    </div>
    {!posts.length && <p>No articles have been published yet.</p>}
  </div>;
}
