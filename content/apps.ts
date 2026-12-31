import type { StaticImageData } from "next/image";
import bansalPoster from "../public/apps/bansal-smart.webp";

export type MobileApp = {
  slug: string;
  name: string;
  type: string;
  description: string;
  features: string[];
  /** Icon tile: a short mark on the app's own colours. */
  mark: string;
  colors: { background: string; ink: string };
  /** Screen recordings without sound (H.264 MP4 in /public/apps). */
  ios?: Recording;
  android?: Recording;
  /** Store pages. The badge becomes a link once its address is filled in. */
  appStore?: string;
  playStore?: string;
};
export type Recording = {
  src: string;
  poster: StaticImageData;
  /** Clock shown in the status bar. */
  time?: string;
};

export const appStack = ["Flutter", "React", "Next.js", "Supabase"];

const basics = [
  "High performance",
  "Beautiful UI/UX",
  "Secure & scalable",
  "Cross-platform support",
];

export const apps: MobileApp[] = [
  {
    slug: "bansal-smart",
    name: "Bansal Smart",
    type: "Learning app",
    description:
      "A learning app for Bansal Classes students. They can open their courses, take part tests and full syllabus tests, buy books and track their weekly progress.",
    features: ["Courses", "Online tests", "Book store", "Progress tracking"],
    mark: "B",
    colors: {
      background: "linear-gradient(140deg, #ff8a1f, #ff5a00)",
      ink: "#1c0d04",
    },
    ios: {
      src: "/apps/bansal-smart.mp4",
      poster: bansalPoster,
      time: "3:42",
    },
  },
  {
    slug: "vidhigya",
    name: "Vidhigya",
    type: "Mobile app",
    description:
      "One of the apps I’ve built for Android and iOS, with the same smooth experience on both platforms.",
    features: basics,
    mark: "V",
    colors: {
      background: "linear-gradient(140deg, #5b1a8c, #8e2a7d 55%, #ff6a3d)",
      ink: "#fff",
    },
  },
  {
    slug: "doctylia",
    name: "Doctylia",
    type: "Clinic management app",
    description:
      "Doctylia helps doctors run their clinic, with online appointments, queue management, GST billing and digital patient records.",
    features: ["Appointments", "Live queue", "GST billing", "Patient records"],
    mark: "D",
    colors: {
      background: "linear-gradient(140deg, #8b4df0, #5a22c4)",
      ink: "#fff",
    },
  },
  {
    slug: "bizgrow-360",
    name: "BizGrow 360",
    type: "Mobile app",
    description:
      "One of the apps I’ve built for Android and iOS, with the same smooth experience on both platforms.",
    features: basics,
    mark: "360",
    colors: {
      background: "linear-gradient(140deg, #2b2622, #0d0b0a)",
      ink: "#ffb21a",
    },
  },
];
