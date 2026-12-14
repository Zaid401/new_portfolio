import Activity from "../../components/Activity";
import { SocialLinks } from "../../components/Footer";
import { ArrowLeft } from "lucide-react";
import { projects } from "../../content/projects";
import { profile, services } from "../../content/portfolio";
import Enquiry from "./Enquiry";
import "./contact.css";

export const metadata = { title: "Start a project · Lakshay Saxena" };
export default async function Contact({
  searchParams,
}: {
  searchParams: Promise<{ project?: string; service?: string }>;
}) {
  const { project, service } = await searchParams;
  const topic = services.find(([name]) => name === service)?.[0];
  const selected = projects.find((item) => item.slug === project);
  return (
    <main className="contact-page">
      <Activity />
      <a
        href={
          selected ? "/#" + selected.slug : topic ? "/#expertise" : "/#home"
        }
      >
        <ArrowLeft size={18} />
        Back to portfolio
      </a>
      <div className="contact-layout">
        <div>
          <h1>
            Tell me your idea<span>.</span>
          </h1>
          <p>
            {selected
              ? "Inspired by " + selected.title
              : (topic ??
                "What’s slowing you down? Tell me how things work today and what you’d like to change.")}
          </p>
          <a href={"mailto:" + profile.email}>{profile.email}</a>
          <address>Kota, Rajasthan, India</address>
          <SocialLinks />
        </div>
        <Enquiry
          service={topic}
          key={selected?.slug ?? topic}
          title={selected?.title}
          brief={selected?.brief}
        />
      </div>
    </main>
  );
}
