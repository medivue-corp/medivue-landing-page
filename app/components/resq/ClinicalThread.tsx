"use client";

import { useEffect, useRef } from "react";
import { CarouselNav, useSnapCarousel } from "../ui/carousel";

const STEPS = [
  ["01", "Sense", "Capture multimodal physiological signals in one placement."],
  ["02", "Assess", "Surface early risk indicators for faster triage decisions."],
  ["03", "Alert", "Share the same case with EMS, ambulance, and hospital."],
  ["04", "Handoff", "Continue the record—without starting over."],
] as const;

/** One small animated icon per step. The motion is CSS (see .step-icon in globals.css). */
function StepIcon({ type }: { type: string }) {
  return (
    <svg className={`step-icon step-icon--${type}`} viewBox="0 0 48 48" aria-hidden="true">
      {type === "Sense" && (
        <>
          <circle className="si-ring" cx="24" cy="24" r="8" />
          <circle className="si-ring si-ring--late" cx="24" cy="24" r="8" />
          <path className="si-line" d="M5 25h9l3.5-9 6 18 4.5-12 2.5 3H43" pathLength={100} />
        </>
      )}
      {type === "Assess" && (
        <>
          <rect className="si-bar" x="9" y="26" width="7" height="14" rx="2" />
          <rect className="si-bar si-bar--2" x="20.5" y="16" width="7" height="24" rx="2" />
          <rect className="si-bar si-bar--3" x="32" y="21" width="7" height="19" rx="2" />
          <path className="si-scan" d="M6 11h36" />
        </>
      )}
      {type === "Alert" && (
        <>
          <g className="si-bell">
            <path d="M24 9c-6 0-10 4.4-10 10.5v6.2L10.5 32h27L34 25.7v-6.2C34 13.4 30 9 24 9Z" />
            <path d="M20.5 37a3.5 3.5 0 0 0 7 0" />
          </g>
          <path className="si-wave" d="M8 17c-1.6 2-2.4 4.4-2.4 7M40 17c1.6 2 2.4 4.4 2.4 7" />
          <path className="si-wave si-wave--late" d="M5 13c-2.6 3-4 6.6-4 11M43 13c2.6 3 4 6.6 4 11" />
        </>
      )}
      {type === "Handoff" && (
        <>
          <circle className="si-node" cx="9" cy="24" r="5" />
          <circle className="si-node si-node--2" cx="39" cy="24" r="5" />
          <path className="si-track" d="M15 24h18" />
          <circle className="si-packet" cx="15" cy="24" r="3" />
        </>
      )}
    </svg>
  );
}

const clamp = (v: number, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v));
const smooth = (t: number) => t * t * (3 - 2 * t);

/** Where each card starts landing (0 to 1 of the scroll), and how long it takes. */
const LAND_START = 0.04;
const LAND_STEP = 0.13;
const LAND_SPAN = 0.28;
/** Where the cards start leaving again, and how long they take. */
const LEAVE_START = 0.8;
const LEAVE_STEP = 0.04;
const LEAVE_SPAN = 0.16;

/**
 * "A single clinical thread": the four steps are dealt in as you scroll. Each card rises from a lower corner nearly
 * edge on, curled like a sheet of paper, then untwists and settles flat as the next one lands; a light behind them
 * grows with every card. Near the end of the section they lift away again, so the page can move on.
 * On phones and with reduced motion nothing is pinned and the cards simply sit in a grid.
 */
export default function ClinicalThread() {
  const hostRef = useRef<HTMLDivElement>(null);
  const gridRef = useRef<HTMLDivElement>(null);
  const phone = useSnapCarousel(gridRef);

  useEffect(() => {
    const host = hostRef.current!;
    const cards = Array.from(host.querySelectorAll<HTMLElement>("[data-card]"));
    const glow = host.querySelector<HTMLElement>("[data-glow]")!;
    const intro = host.querySelector<HTMLElement>("[data-intro]")!;

    if (matchMedia("(prefers-reduced-motion: reduce), (max-width: 899px)").matches) return;

    const apply = (p: number) => {
      let landed = 0;
      let leaving = 0;
      cards.forEach((card, i) => {
        const u = clamp((p - LAND_START - i * LAND_STEP) / LAND_SPAN);
        const settled = 1 - (1 - u) ** 3;
        const rise = 1 - settled;
        const v = smooth(clamp((p - LEAVE_START - i * LEAVE_STEP) / LEAVE_SPAN));
        const side = i % 2 === 0 ? -1 : 1;
        landed += settled;
        leaving += v;

        card.style.opacity = (clamp(u * 5) * (1 - clamp(v * 1.15))).toFixed(3);
        card.style.transform =
          `translate3d(${(side * rise * 26).toFixed(2)}vw, ${(rise * 78 - v * 62).toFixed(2)}svh, 0) ` +
          `rotateX(${(rise * 68 - v * 48).toFixed(2)}deg) rotateY(${(-side * rise * 40).toFixed(2)}deg) ` +
          `rotateZ(${(-side * rise * rise * 16 + side * v * 9).toFixed(2)}deg) scale(${(0.78 + 0.22 * settled - v * 0.14).toFixed(3)})`;
        card.style.setProperty("--curl", Math.max(rise, v).toFixed(3));
      });

      const g = (landed / cards.length) * (1 - leaving / cards.length);
      // The heading steps aside with the cards.
      const away = clamp(leaving / cards.length * 1.6);
      intro.style.opacity = (1 - away).toFixed(3);
      intro.style.transform = `translateY(${(-away * 24).toFixed(1)}px)`;
      glow.style.opacity = (0.1 + 0.9 * g).toFixed(3);
      glow.style.transform = `translate(-50%, -50%) scale(${(0.55 + 0.55 * g).toFixed(3)})`;
    };

    let queued = 0;
    const update = () => {
      queued = 0;
      const bounds = host.getBoundingClientRect();
      apply(clamp(-bounds.top / Math.max(1, bounds.height - window.innerHeight)));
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

  return (
    <section className="workflow" aria-labelledby="thread-title">
      {/* On desktop the section follows the dark pinned hero, so it melts in from that dark before it pins. */}
      <div className="workflow__blend" aria-hidden="true" />
      <div ref={hostRef} className="workflow__track">
        <div className="workflow__frame">
          <div className="workflow__glow" data-glow aria-hidden="true" />
          <div className="section-shell workflow__intro" data-intro>
            <p className="eyebrow">A single clinical thread</p>
            <h2 id="thread-title">Sense. Assess. Alert. Handoff.</h2>
            <p>ResQ supports triage and coordination. It does not replace clinical judgment or present autonomous diagnoses.</p>
          </div>
          <div className="section-shell workflow__grid snap-row" ref={gridRef}>
            {STEPS.map(([number, title, description]) => (
              <article className="workflow__card" data-card key={number}>
                <div className="workflow__top">
                  <div className="workflow__icon"><StepIcon type={title} /></div>
                  <span>{number}</span>
                </div>
                <div>
                  <h3>{title}</h3>
                  <p>{description}</p>
                </div>
              </article>
            ))}
          </div>
          <CarouselNav count={STEPS.length} index={phone.index} onSelect={phone.goTo} label="Steps of a case" />
        </div>
      </div>
    </section>
  );
}
