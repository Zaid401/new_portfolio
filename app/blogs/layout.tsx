import Activity from "@/components/Activity";
import { Action } from "@/components/Links";
import "./journal.css";
export const metadata = { title: "Field notes · Lakshay Saxena" };
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <main className="journal">
      <Activity />
      <div className="mast">
        <a href="/">← Portfolio</a>
        <a href="/blogs" className="wordmark">
          Field notes<span>.</span>
        </a>
        <Action href="/blogs/apply" text="Write with us" />
      </div>
      {children}
    </main>
  );
}
