"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { CarouselNav, useSnapCarousel } from "../ui/carousel";

/**
 * The four screen recordings of the app. Each is compressed for the web, in public/generated/resq/app_videos:
 * 540px wide, 30 fps, H.264 at about 650 kbps and no sound, so each file is around half a megabyte, and a poster frame (webp).
 */
const STEPS = [
  {
    id: "respond",
    title: "Open a case",
    caption: "One secure case, started.",
    description:
      "Start one secure case at the point of collapse. A guided first look covers responsiveness, airway, breathing, and visible findings.",
  },
  {
    id: "sense",
    title: "Capture signals",
    caption: "Every signal, one placement.",
    description:
      "Place the device on the upper chest. ECG, pulse oximetry, auscultation, respiration, temperature, and perfusion are captured in one placement, then shown live.",
  },
  {
    id: "assess",
    title: "Assess and alert",
    caption: "Priority, made legible.",
    description:
      "A risk level and the findings behind it appear as triage support, never an autonomous diagnosis. One tap alerts EMS dispatch, the ambulance team, and the receiving hospital.",
  },
  {
    id: "handoff",
    title: "Hand over",
    caption: "The record travels on.",
    description:
      "The ambulance team scans a code and confirms the handoff. The same case, with its timeline and vitals, carries on without starting over.",
  },
] as const;

const VIDEO_BASE = "/generated/resq/app_videos";
const clamp = (v: number, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v));

/**
 * One screen recording. It only downloads once it is wanted (the active step, or the next one), shows its poster
 * until then, plays while it is active and rests at the first frame otherwise. With reduced motion it never autoplays.
 */
function PhoneVideo({ id, active, preload = false }: { id: string; active: boolean; preload?: boolean }) {
  const ref = useRef<HTMLVideoElement>(null);
  const [wanted, setWanted] = useState(false);
  // Once it has been wanted it stays loaded, so going back to a step is instant.
  if (active && !wanted) setWanted(true);
  const load = wanted || preload;

  useEffect(() => {
    const video = ref.current;
    if (!video) return;
    if (active && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
      video.play().catch(() => {});
    } else {
      video.pause();
      if (!active) video.currentTime = 0;
    }
  }, [active, load]);

  return (
    <video
      ref={ref}
      className="phone-video"
      src={load ? `${VIDEO_BASE}/${id}.mp4` : undefined}
      poster={`${VIDEO_BASE}/${id}.webp`}
      muted
      loop
      playsInline
      preload={load ? "auto" : "none"}
      aria-hidden="true"
      tabIndex={-1}
    />
  );
}

/**
 * "The ResQ App": a pinned screen that follows the case through the app. The steps are listed on the left,
 * the phone in the middle plays that step's screen recording, and a short line on the right says what it is.
 * Scrolling moves from one step to the next. On phones every step is simply shown, one under the other.
 */
export default function PlatformShowcase() {
  const hostRef = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  const current = useRef(0);
  const listRef = useRef<HTMLOListElement>(null);
  const phone = useSnapCarousel(listRef);

  useEffect(() => {
    const host = hostRef.current!;
    let queued = 0;
    const update = () => {
      queued = 0;
      if (matchMedia("(max-width: 899px)").matches) return;
      const bounds = host.getBoundingClientRect();
      const progress = clamp(-bounds.top / Math.max(1, bounds.height - window.innerHeight));
      const next = Math.min(STEPS.length - 1, Math.floor(progress * STEPS.length));
      if (next !== current.current) {
        current.current = next;
        setActive(next);
      }
    };
    const request = () => {
      if (!queued) queued = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", request, { passive: true });
    window.addEventListener("resize", request);
    return () => {
      cancelAnimationFrame(queued);
      window.removeEventListener("scroll", request);
      window.removeEventListener("resize", request);
    };
  }, []);

  /** Choosing a step in the list scrolls to the point where it takes over. */
  const goTo = useCallback((index: number) => {
    const host = hostRef.current!;
    const range = host.offsetHeight - window.innerHeight;
    window.scrollTo({ top: host.getBoundingClientRect().top + window.scrollY + ((index + 0.5) / STEPS.length) * range, behavior: "smooth" });
  }, []);

  return (
    <section className="platform" id="platform" aria-labelledby="platform-title">
      <div className="platform__blend platform__blend--top" aria-hidden="true" />
      <div className="section-shell platform__header" data-reveal>
        <div>
          <p className="eyebrow eyebrow--light">The ResQ App</p>
        </div>
        <h2 id="platform-title">From the first tap to the handoff, in one app.</h2>
      </div>

      <div ref={hostRef} className="platform-story" style={{ "--steps": STEPS.length } as React.CSSProperties}>
        <div className="platform-story__frame">
          <div className="section-shell platform-story__grid">
            <ol className="platform-steps" aria-label="The steps of a ResQ case">
              {STEPS.map((step, i) => (
                <li key={step.id} data-active={active === i}>
                  <button type="button" onClick={() => goTo(i)} aria-current={active === i ? "step" : undefined}>
                    <strong>{step.title}</strong>
                  </button>
                  <p>{step.description}</p>
                </li>
              ))}
            </ol>

            <div className="platform-phone" aria-hidden="true">
              <div className="platform-phone__glow" />
              <div className="platform-phone__body">
                {STEPS.map((step, i) => (
                  <div className="platform-phone__screen" data-active={active === i} key={step.id}>
                    <PhoneVideo id={step.id} active={active === i} preload={i === 1 && active === 0} />
                  </div>
                ))}
              </div>
            </div>

            <div className="platform-caption" aria-live="polite">
              {STEPS.map((step, i) => (
                <p data-active={active === i} key={step.id}>{step.caption}</p>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Phones: no pinning, each step shows its own recording as it comes into view. */}
      <ol className="platform-list snap-row" ref={listRef}>
        {STEPS.map((step) => (
          <li key={step.id}>
            <PhoneListItem id={step.id} title={step.title} caption={step.caption} description={step.description} />
          </li>
        ))}
      </ol>
      <CarouselNav count={STEPS.length} index={phone.index} onSelect={phone.goTo} label="Steps in the app" tone="dark" />
      <div className="platform__blend platform__blend--bottom" aria-hidden="true" />
    </section>
  );
}

function PhoneListItem({ id, title, caption, description }: { id: string; title: string; caption: string; description: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current!;
    if (!matchMedia("(max-width: 899px)").matches) return;
    const io = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting), { threshold: 0.5 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <div ref={ref}>
      <h3>{title}</h3>
      <p className="platform-list__caption">{caption}</p>
      <div className="platform-phone__body platform-phone__body--list" aria-hidden="true">
        <div className="platform-phone__screen" data-active="true">
          <PhoneVideo id={id} active={visible} />
        </div>
      </div>
      <p>{description}</p>
    </div>
  );
}
