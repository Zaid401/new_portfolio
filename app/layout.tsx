import "@fontsource/anton/latin.css";
import "@fontsource/caveat/latin-500.css";
import "@fontsource-variable/manrope";
import "./globals.css";
import { profile } from "../content/portfolio";

export const metadata = {
  title: profile.name + " — Full Stack Developer & AI Automation",
  description:
    "Lakshay Saxena is a freelance developer in Kota, Rajasthan, India offering tech consultation, content strategy, AI automation, custom web apps and React Native mobile apps.",
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
