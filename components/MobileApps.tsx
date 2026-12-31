"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { LazyMotion, MotionConfig, useInView } from "motion/react";
import * as m from "motion/react-m";
import {
  RiAndroidFill,
  RiAppleFill,
  RiArrowLeftLine,
  RiArrowRightLine,
  RiGooglePlayFill,
  RiPauseFill,
  RiPlayFill,
} from "@remixicon/react";
import {
  apps,
  appStack,
  type MobileApp,
  type Recording,
} from "../content/apps";
import { Action } from "./Links";
import "./mobileApps.css";

const loadFeatures = () => import("./motionFeatures").then((f) => f.default);
const ease = [0.22, 0.7, 0.25, 1] as const;

function Icon({ app }: { app: MobileApp }) {
  if ("src" in app.icon)
    return (
      <span className="app-icon" data-image aria-hidden>
        <Image src={app.icon} alt="" sizes="128px" />
      </span>
    );
  const { mark, background, ink } = app.icon;
  return (
    <span
      className="app-icon"
      data-long={mark.length > 1 || undefined}
      style={{ background, color: ink }}
      aria-hidden
    >
      {mark}
    </span>
  );
}

function Robot() {
  return (
    <svg viewBox="0 0 100 116" fill="currentColor" aria-hidden>
      <path d="M22 37a28 26 0 0 1 56 0ZM39 23a3 3 0 1 0 0 6 3 3 0 0 0 0-6Zm22 0a3 3 0 1 0 0 6 3 3 0 0 0 0-6Z" />
      <path d="M22 41h56v39a7 7 0 0 1-7 7H29a7 7 0 0 1-7-7Z" />
      <path
        d="m35 14-5-9M65 14l5-9"
        stroke="currentColor"
        strokeWidth="3"
        strokeLinecap="round"
      />
      <path
        d="M12 48v23M88 48v23M39 84v20M61 84v20"
        stroke="currentColor"
        strokeWidth="12"
        strokeLinecap="round"
      />
    </svg>
  );
}

/** The poster is a lazy image; the video is only fetched when it should play. */
function Clip({
  recording,
  label,
  play,
}: {
  recording: Recording;
  label: string;
  play: boolean;
}) {
  const video = useRef<HTMLVideoElement>(null);
  const [started, setStarted] = useState(false);
  useEffect(() => {
    const el = video.current;
    if (!el) return;
    // A browser may refuse autoplay (e.g. battery saver): the poster stays.
    if (play) el.play().catch(() => {});
    else el.pause();
  }, [play]);
  return (
    <>
      <Image
        src={recording.poster}
        alt={label}
        sizes="(max-width: 800px) 56vw, 24vw"
      />
      <video
        ref={video}
        src={recording.src}
        className={started ? "started" : undefined}
        onPlaying={() => setStarted(true)}
        preload="none"
        muted
        loop
        playsInline
        disablePictureInPicture
        tabIndex={-1}
        aria-hidden
      />
      {recording.time && (
        <span className="clock" aria-hidden>
          {recording.time}
        </span>
      )}
    </>
  );
}

/** The phone in front shows the recording: Android when that is all there is. */
const lead = (app: MobileApp) =>
  app.android && !app.ios ? "android" : ("ios" as const);

function Phone({
  position,
  active,
  play,
}: {
  position: "front" | "back";
  active: number;
  play: boolean;
}) {
  const platformOf = (app: MobileApp) =>
    position === "front" ? lead(app) : lead(app) === "ios" ? "android" : "ios";
  return (
    <div className={"phone " + platformOf(apps[active])}>
      <div className="screen">
        {apps.map((app, i) => {
          const platform = platformOf(app);
          const recording = app[platform];
          return (
            <m.div
              key={app.slug}
              className="view"
              aria-hidden={i !== active}
              initial={false}
              animate={{
                opacity: i === active ? 1 : 0,
                scale: i === active ? 1 : 1.06,
              }}
              transition={{ duration: 0.5, ease }}
            >
              {recording ? (
                <Clip
                  recording={recording}
                  label={app.name + " running on a phone"}
                  play={play && i === active}
                />
              ) : (
                <div className={"splash " + platform}>
                  {platform === "android" ? (
                    <Robot />
                  ) : (
                    <>
                      <Icon app={app} />
                      <strong>{app.name}</strong>
                    </>
                  )}
                </div>
              )}
            </m.div>
          );
        })}
        <i className="camera" />
      </div>
    </div>
  );
}

const stores = [
  {
    platform: "Android",
    store: "Google Play",
    hint: "Get it on",
    link: "playStore",
    Mark: RiGooglePlayFill,
    Plain: RiAndroidFill,
  },
  {
    platform: "iOS",
    store: "App Store",
    hint: "Download on the",
    link: "appStore",
    Mark: RiAppleFill,
    Plain: RiAppleFill,
  },
] as const;

function Platforms({ app }: { app: MobileApp }) {
  return (
    <ul className="app-stores" aria-label="Platforms">
      {stores.map(({ platform, store, hint, link, Mark, Plain }) => {
        const href = app[link];
        return (
          <li key={platform}>
            {href ? (
              <a
                className="glass"
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={hint + " " + store + ": " + app.name}
              >
                <Mark aria-hidden />
                <span>
                  <small>{hint}</small>
                  {store}
                </span>
              </a>
            ) : (
              <span className="glass">
                <Plain aria-hidden />
                {platform}
              </span>
            )}
          </li>
        );
      })}
    </ul>
  );
}

export default function MobileApps() {
  const devices = useRef<HTMLDivElement>(null);
  const visible = useInView(devices, { amount: 0.3 });
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) setPaused(true);
  }, []);
  const go = (step: number) =>
    setActive((i) => (i + step + apps.length) % apps.length);
  const current = apps[active];
  const hasClip = Boolean(current.ios || current.android);

  return (
    <LazyMotion features={loadFeatures} strict>
      <MotionConfig reducedMotion="user">
        <section
          id="apps"
          className="section mobile-apps"
          aria-labelledby="apps-title"
        >
          <div className="apps-heading" data-rise>
            <h2 id="apps-title">
              Android & iOS
              <br />
              applications<span>.</span>
            </h2>
          </div>

          {/* Panels share one grid cell, so switching never changes the height. */}
          <div className="app-panels" aria-live="polite">
            {apps.map((app, i) => (
              <m.article
                key={app.slug}
                className={i === active ? "current" : undefined}
                inert={i !== active}
                initial={false}
                animate={
                  i === active ? { opacity: 1, y: 0 } : { opacity: 0, y: 24 }
                }
                transition={{ duration: i === active ? 0.55 : 0, ease }}
              >
                <h3>
                  {app.name}
                  <small>{app.type}</small>
                </h3>
                <p>{app.description}</p>
                <ul className="app-features" aria-label="Features">
                  {app.features.map((f) => (
                    <li key={f}>{f}</li>
                  ))}
                </ul>
                <p className="app-stack">
                  <span>Built with</span> {appStack.join(" · ")}
                </p>
                <Platforms app={app} />
              </m.article>
            ))}
          </div>

          <div className="app-devices" ref={devices}>
            <svg className="orbit" viewBox="0 0 600 220" aria-hidden>
              <ellipse cx="300" cy="110" rx="296" ry="104" />
            </svg>
            <m.div
              className="device back"
              initial={{ x: "-14%", y: 60, rotate: 0 }}
              whileInView={{ x: 0, y: 0, rotate: 7 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 1.1, ease }}
            >
              <Phone
                position="back"
                active={active}
                play={visible && !paused}
              />
            </m.div>
            <m.div
              className="device front"
              initial={{ y: 90, rotate: 0 }}
              whileInView={{ y: 0, rotate: -3 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 1.1, ease }}
            >
              <Phone
                position="front"
                active={active}
                play={visible && !paused}
              />
            </m.div>
            {hasClip && (
              <button
                type="button"
                className="glass clip-toggle"
                aria-label={paused ? "Play app video" : "Pause app video"}
                onClick={() => setPaused(!paused)}
              >
                {paused ? <RiPlayFill /> : <RiPauseFill />}
              </button>
            )}
          </div>

          <div className="app-picker" role="group" aria-label="My mobile apps">
            <div className="app-picker-top">
              <span>My mobile apps</span>
              <button
                type="button"
                className="glass"
                aria-label="Previous app"
                onClick={() => go(-1)}
              >
                <RiArrowLeftLine />
              </button>
              <button
                type="button"
                className="glass"
                aria-label="Next app"
                onClick={() => go(1)}
              >
                <RiArrowRightLine />
              </button>
            </div>
            <ul>
              {apps.map((app, i) => (
                <li key={app.slug}>
                  <button
                    type="button"
                    aria-pressed={i === active}
                    onClick={() => setActive(i)}
                  >
                    <span className="tile">
                      <Icon app={app} />
                    </span>
                    {app.name}
                  </button>
                </li>
              ))}
            </ul>
          </div>
          <div className="app-cta">
            <Action
              text="Build an app with me"
              href={
                "/contact?service=" + encodeURIComponent("iOS & Android apps")
              }
            />
          </div>
        </section>
      </MotionConfig>
    </LazyMotion>
  );
}
