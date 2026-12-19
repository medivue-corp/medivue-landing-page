"use client";

import { useRef } from "react";
import { CarouselNav, useSnapCarousel } from "../ui/carousel";
import { useCardDeal } from "../ui/useCardDeal";

const STEPS = [
  ["01", "Sense", "Capture multimodal physiological signals in one placement."],
  ["02", "Assess", "Surface early risk indicators for faster triage decisions."],
  ["03", "Alert", "Share the same case with EMS, ambulance, and hospital."],
  ["04", "Handoff", "Continue the record—without starting over."],
] as const;

/** One small animated icon per step. The motion is CSS (see .step-icon in globals.css). */
export function StepIcon({ type }: { type: string }) {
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

  useCardDeal(hostRef);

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
