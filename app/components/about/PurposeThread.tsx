"use client";

import { useRef } from "react";
import { CarouselNav, useSnapCarousel } from "../ui/carousel";
import { useCardDeal } from "../ui/useCardDeal";

const CARDS = [
  ["01", "Vision", "Healthcare people can understand.", "A world where health technology is easy to use, easy to trust, and within reach of anyone, anywhere."],
  ["02", "Mission", "Technology built around people.", "To create human-centric devices and software that turn complex health signals into clear insight, at the moment it matters."],
  ["03", "Approach", "Start with the human problem.", "Every product, from ResQ to Steady, begins with a real need, and is made simple, careful, and useful in everyday life."],
] as const;

/** One small animated icon per card; the motion reuses the step-icon keyframes from the ResQ page. */
function PurposeIcon({ type }: { type: string }) {
  return (
    <svg className="step-icon" viewBox="0 0 48 48" aria-hidden="true">
      {type === "Vision" && (
        <>
          <path d="M4 24c5-9 12-13 20-13s15 4 20 13c-5 9-12 13-20 13S9 33 4 24Z" />
          <circle className="si-ring" cx="24" cy="24" r="7" />
          <circle className="si-ring si-ring--late" cx="24" cy="24" r="7" />
          <circle cx="24" cy="24" r="4.5" />
        </>
      )}
      {type === "Mission" && (
        <>
          <circle cx="24" cy="24" r="16" />
          <circle cx="24" cy="24" r="9" />
          <circle className="si-ring" cx="24" cy="24" r="5" />
          <circle className="si-ring si-ring--late" cx="24" cy="24" r="5" />
          <circle className="si-packet-dot" cx="24" cy="24" r="2.6" fill="currentColor" stroke="none" />
        </>
      )}
      {type === "Approach" && (
        <>
          <path d="M24 40S7 30 7 18.5a8.5 8.5 0 0 1 17-2 8.5 8.5 0 0 1 17 2C41 30 24 40 24 40Z" />
          <path className="si-line" d="M11 25h7l3-6 4.5 11 3-5H37" pathLength={100} />
        </>
      )}
    </svg>
  );
}

/**
 * "Our purpose" on the About page: the same dealt-in glass cards as ResQ's "A single clinical thread",
 * on the dark section that follows the founders.
 */
export default function PurposeThread() {
  const hostRef = useRef<HTMLDivElement>(null);
  const gridRef = useRef<HTMLDivElement>(null);
  const phone = useSnapCarousel(gridRef);

  useCardDeal(hostRef);

  return (
    <section className="workflow workflow--dark workflow--purpose" aria-labelledby="purpose-title">
      <div ref={hostRef} className="workflow__track">
        <div className="workflow__frame">
          <div className="workflow__glow" data-glow aria-hidden="true" />
          <div className="section-shell workflow__intro" data-intro>
            <p className="eyebrow eyebrow--light">Our purpose</p>
            <h2 id="purpose-title">Healthcare that starts with the human.</h2>
            <p>What we are working toward, and the way we choose to build.</p>
          </div>
          <div className="section-shell workflow__grid snap-row" ref={gridRef}>
            {CARDS.map(([number, label, title, description]) => (
              <article className="workflow__card" data-card key={number}>
                <div className="workflow__top">
                  <div className="workflow__icon"><PurposeIcon type={label} /></div>
                  <span>{number}</span>
                </div>
                <div>
                  <p className="workflow__label">{label}</p>
                  <h3>{title}</h3>
                  <p>{description}</p>
                </div>
              </article>
            ))}
          </div>
          <CarouselNav count={CARDS.length} index={phone.index} onSelect={phone.goTo} label="Our purpose" tone="dark" />
        </div>
      </div>
    </section>
  );
}
