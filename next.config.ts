export default {
  env: { NEXT_PUBLIC_HOSTED: process.env.VERCEL === "1" ? "yes" : "no" },
  serverExternalPackages: ["postgres"],
  experimental: { serverActions: { bodySizeLimit: "4mb" } },
  devIndicators: false,
  images: {
    qualities: [75, 90],
    // Cover and avatar URLs carry a ?v= version; other local images do not.
    localPatterns: [
      { pathname: "/blogs/*/cover" },
      { pathname: "/avatars/*" },
      { pathname: "/**", search: "" },
    ],
  },
};
