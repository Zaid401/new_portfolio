import localFont from "next/font/local";
import "./globals.css";
import { origin } from "@/lib/search";

// next/font preloads these and adds size-matched fallbacks, so text doesn't
// jump when the web fonts arrive.
const anton = localFont({
  src: "../node_modules/@fontsource/anton/files/anton-latin-400-normal.woff2",
  weight: "400",
  variable: "--font-anton",
  fallback: ["Impact", "sans-serif"],
});
const manrope = localFont({
  src: "../node_modules/@fontsource-variable/manrope/files/manrope-latin-wght-normal.woff2",
  weight: "200 800",
  variable: "--font-manrope",
  fallback: ["sans-serif"],
});

export const metadata = { metadataBase: new URL(origin) };
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-IN" className={anton.variable + " " + manrope.variable}>
      <body>{children}</body>
    </html>
  );
}
