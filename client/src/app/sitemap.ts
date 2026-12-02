import type { MetadataRoute } from "next";
import { articles, site } from "@/lib/blog";
export const dynamic = "force-dynamic";
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const posts = await articles();
  return [
    { url: site },
    { url: site + "/blog" },
    ...posts.map((post) => ({
      url: site + "/blog/" + post.slug,
      lastModified: post.updatedAt,
    })),
  ];
}
