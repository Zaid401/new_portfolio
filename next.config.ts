export default {
  env: { NEXT_PUBLIC_HOSTED: process.env.VERCEL === "1" ? "yes" : "no" },
  serverExternalPackages: ["postgres"],
  experimental: { serverActions: { bodySizeLimit: "4mb" } },
  devIndicators: false,
  images: { qualities: [75, 90] },
};
