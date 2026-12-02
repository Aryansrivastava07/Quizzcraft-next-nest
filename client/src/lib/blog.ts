import type { Metadata } from "next";
import { notFound } from "next/navigation";

export const site = "https://quizzcraft.app";
export interface Summary {
  slug: string;
  title: string;
  description: string;
  author: string;
  publishedAt: string;
  updatedAt: string;
}
export interface Article extends Summary {
  body: string;
  coverImage?: string;
}
const origin =
  process.env.BACKEND_URL ||
  process.env.NEXT_PUBLIC_BACKEND_URL ||
  "http://localhost:5000";
async function read<T>(path: string): Promise<T> {
  const response = await fetch(origin + "/api/blog/posts" + path, {
    cache: "no-store",
  });
  if (response.status === 404 && path) notFound();
  if (!response.ok) throw new Error("Could not load published articles");
  return (await response.json()).data;
}
export const articles = () => read<Summary[]>("");
export const article = (slug: string) =>
  read<Article>("/" + encodeURIComponent(slug));
export function blogMetadata(
  title: string,
  description: string,
  slug?: string,
  coverImage?: string,
): Metadata {
  const url = site + "/blog" + (slug ? "/" + slug : "");
  const image = new URL(coverImage || "/images/logo-icon.png", site).href;
  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: {
      type: slug ? "article" : "website",
      siteName: "Quizz Craft",
      title,
      description,
      url,
      images: [image],
    },
    twitter: { card: "summary", title, description, images: [image] },
  };
}
export function displayDate(date: string) {
  return new Intl.DateTimeFormat("en", {
    dateStyle: "long",
    timeZone: "UTC",
  }).format(new Date(date));
}
