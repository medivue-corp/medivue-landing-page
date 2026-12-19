"use client";

import Link from "next/link";
import ScrollGradientReveal from "../ui/scroll-gradient-reveal";
import { ParticleAgent } from "../ui/particle-agent";
import { ArrowIcon } from "../icons";
import { NOVA } from "../../lib/products";
import { NovaPhoneCards } from "./NovaPillars";

/**
 * The NOVA hero and the turn into the page. It is the same scroll-driven "rising hill" as the ResQ hero, run the
 * other way: a dark hero with the particle figure, a teal glow that rises from the bottom as you scroll, and then
 * the light "What is NOVA" statement on the finished colour.
 */
export default function NovaReveal() {
  return (
    <ScrollGradientReveal
      className="nova-reveal"
      label="NOVA"
      invertTone
      gradient={["#1d7f88", "#4aa3aa", "#9fd2d3", "#d5ebe8"]}
      afterColor="#edf2ea"
      scrollLength={1.5}
      phoneScrollLength={1.9}
      background={<div className="nova-hero__bg" aria-hidden="true" />}
      // The finished backdrop is the very one the cards sit on (see NovaPillars), so the hand-over has no seam.
      afterContent={
        <>
          <div className="nova-backdrop" aria-hidden="true" />
          {/* Phones only: the pinned cards below are desktop-only, so the heading and the cards end the hero here. */}
          <NovaPhoneCards />
        </>
      }
    >
      <div className="nova-hero" aria-labelledby="nova-title">
        <ParticleAgent className="nova-hero__figure" state="idle" />
        <div className="section-shell nova-hero__copy">
          <p className="eyebrow eyebrow--light">{NOVA.name}</p>
          <h1 id="nova-title">{NOVA.fullName}</h1>
          <p>Health that stays with you. On-body technology that turns vital signals into early, understandable insight.</p>
          <Link className="button button--light" href="#products">
            Meet the products <ArrowIcon direction="down" />
          </Link>
        </div>
      </div>
    </ScrollGradientReveal>
  );
}
