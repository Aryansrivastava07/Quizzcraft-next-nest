import { ArrowLeft, BookOpen } from "lucide-react";
import Link from "next/link";
import { article, blogMetadata, displayDate, site } from "@/lib/blog";
import ArticleBody from "@/components/blog/ArticleBody";

type Props = { params: Promise<{ slug: string }> };
export async function generateMetadata({ params }: Props) {
  const post = await article((await params).slug);
  return blogMetadata(
    post.title + " | Quizz Craft",
    post.description,
    post.slug,
    post.coverImage,
  );
}
export default async function PublishedArticle({ params }: Props) {
  const post = await article((await params).slug);
  const json = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: post.title,
    description: post.description,
    author: {
      "@type":
        post.author === "Quizz Craft Editorial Team"
          ? "Organization"
          : "Person",
      name: post.author,
    },
    datePublished: post.publishedAt,
    dateModified: post.updatedAt,
    ...(post.coverImage && { image: new URL(post.coverImage, site).href }),
    mainEntityOfPage: site + "/blog/" + post.slug,
  };
  return (
    <article className="mx-auto max-w-3xl rounded-3xl border border-outline-variant bg-surface-container-low p-5 shadow-xl sm:p-10">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(json).replace(/</g, "\\u003c"),
        }}
      />
      <Link className="inline-flex items-center gap-2 text-sm text-primary hover:underline" href="/blog">
        <ArrowLeft size={16} aria-hidden /> Quizz Craft Blog
      </Link>
      <header className="my-8 border-b border-outline-variant pb-7">
        <BookOpen size={26} className="mb-4 text-tertiary" aria-hidden />
        <h1 className="font-headline-sm text-4xl sm:text-5xl font-bold">
          {post.title}
        </h1>
        <p className="mt-4 text-lg leading-relaxed text-on-surface-variant">{post.description}</p>
        <p className="mt-5 text-sm text-on-surface-variant">
          By {post.author} ·{" "}
          <time dateTime={post.publishedAt}>
            {displayDate(post.publishedAt)}
          </time>
        </p>
      </header>
      <ArticleBody body={post.body} />
    </article>
  );
}
