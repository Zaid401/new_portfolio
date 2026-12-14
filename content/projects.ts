import type { StaticImageData } from "next/image";
import social from "../public/work/social.webp";
import sales from "../public/work/sales.webp";
import hostylia from "../public/work/hostylia.webp";
import doctylia from "../public/work/doctylia.webp";
import bansal from "../public/work/bansal.webp";
import dapperrdrift from "../public/work/dapperrdrift.webp";
import skoolsetu from "../public/work/skoolsetu.webp";
export type Project = {
  slug: string;
  title: string;
  type: string;
  description: string;
  brief: string;
  url?: string;
  banner: StaticImageData;
  steps?: [string, string][];
};

export const projects: Project[] = [
  {
    slug: "social",
    banner: social,
    title: "Social Media Automation",
    type: "Multi-platform publishing",
    description:
      "I automated scheduling and publishing across a brand’s social channels. The team saved about 14 hours a week and kept a consistent posting schedule.",
    brief:
      "I’d like to schedule content across multiple social accounts, publish posts automatically and reduce the time my team spends posting by hand.",
    steps: [
      [
        "Plan",
        "Organise each post with its content, destination accounts and publishing time.",
      ],
      [
        "Schedule",
        "Queue the posts by platform so the team can plan a week of content together.",
      ],
      [
        "Publish",
        "Distribute each post to its chosen channels at the scheduled time.",
      ],
    ],
  },
  {
    slug: "sales",
    banner: sales,
    title: "Sales Pipeline Automation",
    type: "Lead generation & outreach",
    description:
      "I automated prospecting, outreach and follow-ups through to deal tracking. The team saved 70–80 hours a week and cut monthly operating costs by lakhs of rupees.",
    brief:
      "I’d like to collect prospects, personalise email outreach, automate follow-ups and track lead status, meetings and closed deals in Google Sheets.",
    steps: [
      [
        "Collect leads",
        "Gather prospect details and track each lead in Google Sheets.",
      ],
      [
        "Follow up",
        "Send personalised introductions and schedule follow-up emails.",
      ],
      [
        "Book meetings",
        "Arrange Google Meet calls and update lead status in real time.",
      ],
      ["Track deals", "Record which conversations turned into closed deals."],
    ],
  },
  {
    slug: "hostylia",
    banner: hostylia,
    title: "Hostylia",
    type: "Residential management platform",
    url: "https://www.hostylia.com/",
    description:
      "I led engineering for a platform that brings room and bed allocation, attendance, billing, complaints and gate passes together for hostels, PGs and boarding schools.",
    brief:
      "I need a residential management platform to allocate rooms and beds, record attendance, manage billing and handle complaints and digital gate passes.",
  },
  {
    slug: "doctylia",
    banner: doctylia,
    title: "Doctylia",
    type: "Clinic management platform",
    url: "https://doctylia.com/",
    description:
      "I led engineering for a clinic platform that gives doctors a branded website, online appointments, queue management, GST billing and digital patient records.",
    brief:
      "I’d like a branded clinic website with online appointment booking, queue management, GST invoices and patient records.",
  },
  {
    slug: "bansal",
    banner: bansal,
    title: "Bansal Classes Pvt Ltd",
    type: "Coaching website",
    url: "https://www.bansal.ac.in/",
    description:
      "As lead engineer, I built a website where students and parents can compare JEE and NEET programmes, find centres and explore scholarship tests and admissions.",
    brief:
      "I’d like a coaching website with programme pages, a centre finder, scholarship test information and a clear admissions enquiry process.",
  },
  {
    slug: "dapperrdrift",
    banner: dapperrdrift,
    title: "DapperrDrift",
    type: "Streetwear e-commerce",
    url: "https://dapperrdrift.com/",
    description:
      "I designed, built and launched Kota’s first streetwear store online, including inventory controls, Shiprocket tracking and Razorpay payments. Sales rose 12% in month one and nearly 45% in month two.",
    brief:
      "I’m planning an online store with a product catalogue, an inventory dashboard, Razorpay checkout and Shiprocket order tracking.",
  },
  {
    slug: "skoolsetu",
    banner: skoolsetu,
    title: "SkoolSetu",
    type: "School management ERP",
    url: "https://skoolsetu.com/contact",
    description:
      "I led development of a school ERP that helps Indian schools manage attendance, fee collection, examinations and communication with parents.",
    brief:
      "I’m looking for a school ERP to manage attendance, fees, examinations and communication between teachers and parents.",
  },
];
