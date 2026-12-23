import "@fontsource/anton/latin.css";
import "@fontsource/caveat/latin-500.css";
import "@fontsource-variable/manrope";
import "./globals.css";
import { origin } from "@/lib/search";

export const metadata = {
  metadataBase: new URL(origin),
  // Bing Webmaster Tools ownership; keep it after verification.
  verification: { other: { "msvalidate.01": "8B050F70A85CF2DEE9599A81FD8D9B62" } },
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-IN">
      <body>{children}</body>
    </html>
  );
}
