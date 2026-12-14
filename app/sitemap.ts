import type { MetadataRoute } from "next";
import { absolute } from "@/lib/search";
import { posts } from "@/lib/posts";
export const dynamic = "force-dynamic";
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  return [
    ...["/", "/contact", "/blogs", "/blogs/apply"].map((path) => ({
      url: absolute(path),
    })),
    ...(await posts()).map((post) => ({
      url: absolute("/blogs/" + post.id),
      lastModified: new Date(Math.max(post.updated, post.published!)),
    })),
  ];
}
