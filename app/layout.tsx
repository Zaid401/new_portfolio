import "@fontsource/anton/latin.css";
import "@fontsource/caveat/latin-500.css";
import "@fontsource-variable/manrope";
import "./globals.css";
import { origin } from "@/lib/search";

export const metadata = { metadataBase: new URL(origin) };
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-IN">
      <body>{children}</body>
    </html>
  );
}
