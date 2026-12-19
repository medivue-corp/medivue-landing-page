"use client";

import { useEffect, useRef } from "react";
import { CarouselNav, useSnapCarousel } from "../ui/carousel";
import { useCardDeal } from "../ui/useCardDeal";
import { StepIcon } from "../resq/ClinicalThread";

export const CARDS = [
  ["01", "Sense", "On-body sensing", "Wearable devices that stay with you through the day and read vital signals quietly in the background."],
  ["02", "Assess", "Understandable insight", "Signals become clear, early insight that people and their families can actually act on."],
  ["03", "Everyday", "Made for everyday life", "Simple to wear and simple to read, designed for anyone, anywhere, not only for specialists."],
] as const;

/** One animated icon per card. The first two are ResQ's; the third is a heart with a pulse running through it. */
export function PillarIcon({ type }: { type: string }) {
  if (type !== "Everyday") return <StepIcon type={type} />;
  return (
    <svg className="step-icon" viewBox="0 0 48 48" aria-hidden="true">
      <path d="M24 40S7 30 7 18.5a8.5 8.5 0 0 1 17-2 8.5 8.5 0 0 1 17 2C41 30 24 40 24 40Z" />
      <path className="si-line" d="M11 25h7l3-6 4.5 11 3-5H37" pathLength={100} />
    </svg>
  );
}

/**
 * The three ideas behind NOVA, dealt in as you scroll: the same pinned, curled glass cards as ResQ's
 * "A single clinical thread" and the About page's "Our purpose" (the motion is `useCardDeal`).
 */
export default function NovaPillars() {
  const sectionRef = useRef<HTMLElement>(null);
  const hostRef = useRef<HTMLDivElement>(null);
  const gridRef = useRef<HTMLDivElement>(null);
  const phone = useSnapCarousel(gridRef);

  useCardDeal(hostRef);

  // The section starts high, under the hero, so its heading is already close when the glow finishes rising. It stays
  // invisible until the glow has started, then fades in as the glow grows over it.
  useEffect(() => {
    const section = sectionRef.current;
    const hero = document.querySelector<HTMLElement>(".nova-reveal .sgr__track");
    if (!section || !hero) return;
    const clamp = (v: number) => Math.min(1, Math.max(0, v));
    const update = () => {
      if (window.innerWidth < 900) {
        section.style.opacity = "";
        section.style.pointerEvents = "";
        return;
      }
      const rect = hero.getBoundingClientRect();
      const progress = clamp(-rect.top / Math.max(1, rect.height - window.innerHeight));
      section.style.opacity = clamp((progress - 0.3) / 0.25).toFixed(3);
      // While it is still invisible it sits over the bottom of the hero; it must not swallow clicks meant for the button.
      section.style.pointerEvents = progress < 0.3 ? "none" : "";
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, []);

  return (
    <section ref={sectionRef} className="workflow workflow--pillars" aria-labelledby="pillars-title">
      <div ref={hostRef} className="workflow__track">
        <div className="workflow__frame">
          <div className="nova-backdrop" aria-hidden="true" />
          <div className="workflow__glow" data-glow aria-hidden="true" />
          <div className="section-shell workflow__intro" data-intro>
            <p className="eyebrow">What is NOVA</p>
            <h2 id="pillars-title">Insight that lives on the body.</h2>
            <p>Three ideas shape everything we build under NOVA.</p>
          </div>
          <div className="section-shell workflow__grid snap-row" ref={gridRef}>
            {CARDS.map(([number, icon, title, description]) => (
              <article className="workflow__card" data-card key={number}>
                <div className="workflow__top">
                  <div className="workflow__icon"><PillarIcon type={icon} /></div>
                  <span>{number}</span>
                </div>
                <div>
                  <h3>{title}</h3>
                  <p>{description}</p>
                </div>
              </article>
            ))}
          </div>
          <CarouselNav count={CARDS.length} index={phone.index} onSelect={phone.goTo} label="The ideas behind NOVA" />
        </div>
      </div>
    </section>
  );
}

/**
 * Phones: the same three cards as a swipeable row, with their heading, for the end of the hero (the pinned, dealt-in
 * version above is desktop only). Heading and card sit together in the middle of the screen.
 */
export function NovaPhoneCards() {
  const gridRef = useRef<HTMLDivElement>(null);
  const phone = useSnapCarousel(gridRef);

  return (
    <div className="nova-after">
      <div className="nova-after__head">
        <p className="eyebrow">What is NOVA</p>
        <h2>Insight that lives on the body.</h2>
        <p>Three ideas shape everything we build under NOVA.</p>
      </div>
      <div className="section-shell workflow__grid snap-row" ref={gridRef}>
        {CARDS.map(([number, icon, title, description]) => (
          <article className="workflow__card" key={number}>
            <div className="workflow__top">
              <div className="workflow__icon"><PillarIcon type={icon} /></div>
              <span>{number}</span>
            </div>
            <div>
              <h3>{title}</h3>
              <p>{description}</p>
            </div>
          </article>
        ))}
      </div>
      <CarouselNav count={CARDS.length} index={phone.index} onSelect={phone.goTo} label="The ideas behind NOVA" />
    </div>
  );
}
