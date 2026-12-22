"use client";

import { useRef } from "react";
import { StepIcon } from "../resq/ClinicalThread";
import { CarouselNav, useSnapCarousel } from "../ui/carousel";
import { useCardDeal } from "../ui/useCardDeal";

// Number, moment, headline, what we do in it, and which of the ResQ step icons goes with it.
const CARDS = [
  ["01", "Before", "See the risk coming.", "Early insight while there is still time to act. Steady is being built to predict the critical time of a fall.", "Alert"],
  ["02", "During", "Make the moment clear.", "ResQ captures vital signals at the scene, to support responders as they triage and decide.", "Sense"],
  ["03", "After", "Keep care connected.", "One continuous record travels from responder to ambulance to hospital, so no one has to start over.", "Handoff"],
] as const;

/**
 * "What we do" on the home page, between the hero and "Who we are": the dealt-in glass cards of ResQ's
 * "A single clinical thread", on a plain dark background.
 */
export default function WhatWeDoSection() {
  const hostRef = useRef<HTMLDivElement>(null);
  const gridRef = useRef<HTMLDivElement>(null);
  const phone = useSnapCarousel(gridRef);

  useCardDeal(hostRef, { leave: false });

  return (
    <section className="workflow workflow--dark workflow--what" id="what-we-do" aria-labelledby="what-title">
      <div ref={hostRef} className="workflow__track">
        <div className="workflow__frame">
          <div className="workflow__glow" data-glow aria-hidden="true" />
          <div className="section-shell workflow__intro" data-intro>
            <p className="eyebrow eyebrow--light">What we do</p>
            <h2 id="what-title">Protecting life at every critical moment.</h2>
            <p>We build technology for what happens before, during, and after the moment that counts.</p>
          </div>
          <div className="section-shell workflow__grid snap-row" ref={gridRef}>
            {CARDS.map(([number, label, title, description, icon]) => (
              <article className="workflow__card" data-card key={number}>
                <div className="workflow__top">
                  <div className="workflow__icon"><StepIcon type={icon} /></div>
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
          <CarouselNav count={CARDS.length} index={phone.index} onSelect={phone.goTo} label="What we do" tone="dark" />
        </div>
      </div>
    </section>
  );
}
