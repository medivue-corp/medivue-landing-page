"use client";

import Image from "next/image";
import Link from "next/link";
import ShaderBackground from "./ShaderBackground";
import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import styles from "./CurrentStage.module.css";

gsap.registerPlugin(ScrollTrigger);

const stage = {
  label: "Funding",
  title: "Pre-seed",
  status: "Open to investment",
  heading: "Early stage. Shared ambition.",
  description:
    "Medivue is at the pre-seed stage and open to investment. We welcome conversations with investors who share our ambition to connect the first assessment with the care that follows.",
  cta: "Discuss investment",
};

/** How far the card tips toward the pointer, in degrees at the very edge. */
const TILT = 9;

/** A card that tips toward the pointer, with its contents floating at different depths (the "3D card" pattern). */
function TiltCard() {
  const card = useRef<HTMLDivElement>(null);

  const move = (event: React.PointerEvent<HTMLDivElement>) => {
    if (event.pointerType !== "mouse") return;
    const el = card.current!;
    const box = el.getBoundingClientRect();
    const x = (event.clientX - box.left) / box.width - 0.5;
    const y = (event.clientY - box.top) / box.height - 0.5;
    el.style.transform = `rotateY(${(x * TILT * 2).toFixed(2)}deg) rotateX(${(-y * TILT * 2).toFixed(2)}deg)`;
    el.dataset.lifted = "true";
  };
  const leave = () => {
    const el = card.current!;
    el.style.transform = "";
    el.dataset.lifted = "false";
  };

  return (
    <div className={styles.stage} onPointerMove={move} onPointerLeave={leave}>
      <div ref={card} className={styles.card} data-lifted="false">
        <div className={styles.cardTop}>
          <span className={styles.label}>{stage.label}</span>
          <span className={styles.status}><i aria-hidden="true" />{stage.status}</span>
        </div>
        <div className={styles.photo}>
          <Image src="/about/memories/2-aboutus.webp" alt="The Medivue team at work" fill sizes="(max-width: 900px) 80vw, 380px" unoptimized />
        </div>
        <strong className={styles.cardTitle}>{stage.title}</strong>
      </div>
    </div>
  );
}

export default function CurrentStage() {
  const section = useRef<HTMLElement>(null);

  useEffect(() => {
    const media = gsap.matchMedia();
    media.add("(prefers-reduced-motion: no-preference)", () => {
      section.current?.querySelectorAll<HTMLElement>("[data-stage-fade]").forEach((element) => {
        gsap.timeline({
          scrollTrigger: {
            trigger: element, start: "top 98%", end: "bottom 4%",
            scrub: 0.2, invalidateOnRefresh: true,
          },
        })
          .fromTo(element, { opacity: 0 }, { opacity: 1, duration: 0.14, ease: "none" })
          .to(element, { opacity: 1, duration: 0.72 })
          .to(element, { opacity: 0, duration: 0.14, ease: "none" });
      });
    });
    return () => media.revert();
  }, []);

  return (
    <section ref={section} className={styles.section} id="current-stage" aria-labelledby="stage-heading">
      <ShaderBackground className="company-contact__shader" />
      <div className={styles.wash} aria-hidden="true" />
      <div className={styles.blend} aria-hidden="true" />
      <div className="section-shell">
        <div className={styles.heading}>
          <p data-stage-fade className="eyebrow">Our current stage</p>
          <h2 data-stage-fade id="stage-heading">At the beginning. For what comes next.</h2>
          <p data-stage-fade>An early-stage company with a clear purpose. Here is where Medivue stands today.</p>
        </div>
        <div className={styles.board}>
          <div data-stage-fade><TiltCard /></div>
          <div data-stage-fade className={styles.detail}>
            <span className={styles.label}>{stage.label} / Current status</span>
            <h3>{stage.heading}</h3>
            <p className={styles.description}>{stage.description}</p>
            <Link className={`button button--dark ${styles.cta}`} href="/contact">{stage.cta}<span aria-hidden="true">↗</span></Link>
          </div>
        </div>
      </div>
    </section>
  );
}
