"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import ShaderBackground from "../components/ShaderBackground";
import ClinicalThread from "../components/resq/ClinicalThread";
import DeviceShowcase from "../components/resq/DeviceShowcase";
import UsageShowcase from "../components/resq/UsageShowcase";
import PlatformShowcase from "../components/resq/PlatformShowcase";
import ScrollGradientReveal from "../components/ui/scroll-gradient-reveal";
import SiteHeader from "../components/SiteHeader";
import SiteFooter from "../components/SiteFooter";
import { ArrowIcon as Arrow } from "../components/icons";
import ContactForm from "../components/ContactForm";

gsap.registerPlugin(ScrollTrigger);

const JOURNEY_STEPS = [
  ["01", "scene", "Scene", "Case initiated"],
  ["02", "ambulance", "Ambulance", "Assessment continued"],
  ["03", "hospital", "Hospital", "Team prepared"],
] as const;

function JourneyIcon({ type }: { type: "scene" | "ambulance" | "hospital" }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 32 32">
      {type === "scene" && (
        <>
          <path d="M16 28s9-8.2 9-16a9 9 0 1 0-18 0c0 7.8 9 16 9 16Z" />
          <circle cx="16" cy="12" r="3.4" />
        </>
      )}
      {type === "ambulance" && (
        <>
          <path d="M3.5 10.5h15v12h-15zM18.5 15h5l5 5v2.5h-10z" />
          <path d="M9 13v5M6.5 15.5h5M23 18.5h3" />
          <circle cx="9" cy="24" r="2.5" /><circle cx="24" cy="24" r="2.5" />
        </>
      )}
      {type === "hospital" && (
        <>
          <path d="M5 28V8h14v20M19 14h8v14M2.5 28h27" />
          <path d="M10 13h4M12 11v4M9 19h2M14 19h2M9 23h2M14 23h2M23 19h1M23 23h1" />
        </>
      )}
    </svg>
  );
}

/** "The missing link": where the dark hero lands on desktop, and a regular section on phones. */
function MissingLink() {
  return (
    <>
      <div className="section-shell thesis__grid">
        <div>
          <p className="eyebrow">The missing link</p>
        </div>
        <div>
          <h2>Emergency care should not restart at every door.</h2>
          <p className="lead">
            Today, valuable context can disappear between the scene, the ambulance,
            and the emergency department. ResQ keeps the case moving with the patient.
          </p>
        </div>
      </div>
      <div className="continuity section-shell">
        <div className="continuity-line"><span className="continuity-line__fill" /></div>
        {JOURNEY_STEPS.map(([number, icon, title, text]) => (
          <article key={number}>
            <div className="continuity-icon"><JourneyIcon type={icon} /></div>
            <span className="continuity__number">{number}</span>
            <h3>{title}</h3>
            <p>{text}</p>
          </article>
        ))}
      </div>
    </>
  );
}

export default function ResQExperience() {
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia();

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.utils.toArray<HTMLElement>("[data-reveal]").forEach((element) => {
          gsap.fromTo(
            element,
            { opacity: 0, y: 14 },
            {
              opacity: 1,
              y: 0,
              duration: 0.55,
              ease: "power2.out",
              scrollTrigger: { trigger: element, start: "top 88%", once: true },
            },
          );
        });
      });

      return () => {
        mm.revert();
      };
    }, rootRef);

    return () => ctx.revert();
  }, []);

  return (
    <div ref={rootRef}>
      <SiteHeader />

      <main>
        <ScrollGradientReveal
          className="rq-hero"
          label="ResQ"
          gradient={["#a6f3dc", "#44cdb9", "#17858f", "#0b4452"]}
          afterColor="#061714"
          scrollLength={4}
          phoneScrollLength={3.4}
          afterContent={
            <div className="rq-after" id="why-pinned">
              <MissingLink />
            </div>
          }
          background={
            <>
              <ShaderBackground className="rq-hero__shader" />
              <div className="rq-hero__wash" aria-hidden="true" />
            </>
          }
        >
          <div className="rq-hero__inner" id="top">
            <h1>
              From the first touch <em>to the last handoff.</em>
            </h1>
            <p className="rq-hero__copy">ResQ turns the first assessment into one continuous emergency record.</p>
            <div className="rq-hero__actions">
              <a className="button button--dark" href="#platform">Explore the system <Arrow direction="down" /></a>
            </div>
            <div className="rq-hero__visual">
              <div className="rq-hero__item rq-hero__item--phone">
                <Image
                  src="/generated/resq/resq-app-phone.webp"
                  alt="The ResQ app showing a connected device and an emergency assessment ready to start"
                  width={1024}
                  height={1536}
                  sizes="(max-width: 900px) 44vw, 340px"
                  unoptimized
                  preload
                />
              </div>
              <div className="rq-hero__item rq-hero__item--device">
                <Image
                  src="/generated/resq/resq-device.webp"
                  alt="The Medivue sensing device"
                  width={1024}
                  height={1536}
                  sizes="(max-width: 900px) 44vw, 340px"
                  unoptimized
                  preload
                />
              </div>
            </div>
          </div>
        </ScrollGradientReveal>

        <ClinicalThread />

        <PlatformShowcase />

        <DeviceShowcase />

        <UsageShowcase />

        <section className="about-closing company-contact" id="contact" style={{ scrollMarginTop: 110 }}>
          <ShaderBackground className="company-contact__shader" />
          <div className="company-contact__wash" aria-hidden="true" />
          <div className="section-shell">
            <p className="eyebrow" data-reveal>Contact Us</p>
            <h2 data-reveal>Using innovation to build health technology to solve real human problems.</h2>
            <div data-reveal>
              <ContactForm />
            </div>
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
