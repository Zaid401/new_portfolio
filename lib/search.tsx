import type { Metadata } from "next";
import { profile, socials, services } from "@/content/portfolio";
// Link previews, canonical links, the sitemap and emails all use this address.
// The live site always uses the real domain: a stale Vercel address here breaks
// the preview image when the link is shared.
const host =
  process.env.VERCEL_ENV === "production"
    ? "https://www.iamzaid.me"
    : process.env.SITE_URL ||
      process.env.VERCEL_URL ||
      "http://localhost:3000";
export const origin = new URL(host.includes("://") ? host : "https://" + host)
  .origin;
export const absolute = (path: string) => new URL(path, origin).href;
export const person = {
  "@type": "Person",
  "@id": absolute("/#zaid-khan"),
  name: profile.name,
  url: absolute("/"),
  image: absolute("/hero-section-portrait.png"),
  jobTitle: "Freelance full stack developer and AI automation specialist",
  address: {
    "@type": "PostalAddress",
    addressLocality: "Kota",
    addressRegion: "Rajasthan",
    addressCountry: "IN",
  },
  sameAs: socials.map((s) => s.href),
  knowsAbout: services.map(([name]) => name),
};
export const website = {
  "@type": "WebSite",
  "@id": absolute("/#site"),
  name: profile.name,
  url: absolute("/"),
  publisher: { "@id": person["@id"] },
  inLanguage: "en-IN",
};
export function meta(
  path: string,
  title: string,
  description: string,
  cover = "/share",
): Metadata {
  const url = absolute(path),
    images = [absolute(cover)];
  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: {
      title,
      description,
      url,
      siteName: profile.name,
      locale: "en_IN",
      type: "website",
      images,
    },
    twitter: {
      card: "summary_large_image",
      creator: "@findinglakshay",
      title,
      description,
      images,
    },
  };
}
export function Schema({ nodes }: { nodes: object[] }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{
        __html: JSON.stringify({
          "@context": "https://schema.org",
          "@graph": [person, website, ...nodes],
        }).replace(/</g, "\\u003c"),
      }}
    />
  );
}
export function trail(...links: [string, string][]) {
  return {
    "@type": "BreadcrumbList",
    itemListElement: [["Portfolio", "/"], ...links].map(
      ([name, path], index) => ({
        "@type": "ListItem",
        position: index + 1,
        name,
        item: absolute(path),
      }),
    ),
  };
}
export function pageNode(type: string, path: string, name: string) {
  return {
    "@type": type,
    url: absolute(path),
    name,
    isPartOf: { "@id": website["@id"] },
    inLanguage: "en-IN",
  };
}
