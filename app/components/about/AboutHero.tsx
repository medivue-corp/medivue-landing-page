"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";
import ShaderBackground from "../ShaderBackground";

/* The memory photos; the 12 floating slots reuse the first few until there are enough. */
const SOURCES = [
  { src: "/about/memories/6-aboutus.webp", w: 900, h: 1201, alt: "The Medivue team together" },
  { src: "/about/memories/1-aboutus.webp", w: 900, h: 675, alt: "The Medivue team at work" },
  { src: "/about/memories/3-aboutus.webp", w: 900, h: 675, alt: "A moment from the Medivue journey" },
  { src: "/about/memories/5-aboutus.webp", w: 900, h: 676, alt: "Medivue founders" },
  { src: "/about/memories/4-aboutus.webp", w: 900, h: 675, alt: "Behind the scenes at Medivue" },
  { src: "/about/memories/7-aboutus.webp", w: 900, h: 600, alt: "The Medivue team on the road" },
  { src: "/about/memories/8-aboutus.webp", w: 900, h: 1201, alt: "Medivue memories" },
];

/* Fly-through: photos float at different depths around the heading inside a
   perspective stage. Scrolling pushes the camera forward, so they rush toward
   the viewer, grow, fade and clear the frame. x/y = centre (% of the stage),
   photo = index into SOURCES, w = width (vw), z = starting depth in px (negative = further away),
   o = resting opacity (far photos are paler, like Suna). */
const SLOTS = [
  { photo: 6, x: 9, y: 30, w: 13, z: 0, o: 1 },
  { photo: 0, x: 22, y: 16, w: 10, z: -350, o: 0.45 },
  { photo: 1, x: 38, y: 11, w: 9, z: -650, o: 0.3 },
  { photo: 3, x: 62, y: 13, w: 10, z: -450, o: 0.4 },
  { photo: 4, x: 80, y: 22, w: 12, z: -100, o: 0.85 },
  { photo: 5, x: 92, y: 45, w: 10, z: -550, o: 0.3 },
  { photo: 2, x: 88, y: 76, w: 14, z: 0, o: 1 },
  { photo: 4, x: 68, y: 86, w: 10, z: -300, o: 0.5 },
  { photo: 5, x: 46, y: 90, w: 9, z: -700, o: 0.3 },
  { photo: 3, x: 26, y: 85, w: 11, z: -200, o: 0.65 },
  { photo: 0, x: 8, y: 72, w: 12, z: -500, o: 0.4 },
  { photo: 1, x: 3, y: 56, w: 8, z: -300, o: 0.55 },
];

const Z_TRAVEL = 2000; // how far the camera pushes forward over the whole pin
const Z_FADE_START = 150; // depth where a photo begins to fade out
const Z_FADE_END = 800; // depth where it has fully cleared
const DARK_FROM = 0.5; // scroll progress where the dark wash starts rising
const DARK_TO = 1; // …and where it has covered the frame

export default function AboutHero() {
  const hostRef = useRef<HTMLElement>(null);
  const photoRefs = useRef<(HTMLElement | null)[]>([]);

  useEffect(() => {
    const host = hostRef.current;
    if (!host || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const update = () => {
      if (window.innerWidth < 900) return; // phones get the auto-scrolling strip instead
      const range = Math.max(host.offsetHeight - window.innerHeight, 1);
      const p = Math.min(Math.max(-host.getBoundingClientRect().top / range, 0), 1);
      // Once the photos are mostly gone, the frame sinks into the dark "Our purpose" section.
      const t = Math.min(Math.max((p - DARK_FROM) / (DARK_TO - DARK_FROM), 0), 1);
      host.style.setProperty("--dark-rise", String(t));
      // Lets the floating header switch to its light-on-dark look once the dark wash reaches it.
      host.dataset.toneDark = t > 0.8 ? "true" : "false";
      SLOTS.forEach((slot, i) => {
        const el = photoRefs.current[i];
        if (!el) return;
        const z = slot.z + p * Z_TRAVEL;
        const fade = 1 - Math.min(Math.max((z - Z_FADE_START) / (Z_FADE_END - Z_FADE_START), 0), 1);
        el.style.transform = `translate(-50%, -50%) translate3d(0, 0, ${z}px)`;
        el.style.opacity = String(fade * slot.o);
        el.style.visibility = fade <= 0 ? "hidden" : "visible";
      });
    };
    // Runs in the scroll event itself so the header (which re-reads its backdrop in the next
    // animation frame) always sees the tone flag for this exact scroll position.
    const onScroll = update;
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  return (
    <section className="about-hero" ref={hostRef}>
      <div className="about-hero__frame">
        <ShaderBackground className="company-contact__shader" />
        <div className="company-contact__wash about-hero__wash" aria-hidden="true" />

        <div className="about-hero__dark" aria-hidden="true" />

        <div className="about-hero__photos">
          {SLOTS.map((slot, i) => {
            const photo = SOURCES[slot.photo];
            return (
              <figure
                key={i}
                ref={(node) => {
                  photoRefs.current[i] = node;
                }}
                className="ah-photo"
                style={
                  {
                    "--x": `${slot.x}%`,
                    "--y": `${slot.y}%`,
                    "--w": `${slot.w}vw`,
                    "--z": `${slot.z}px`,
                    "--o": slot.o,
                    "--ar": `${photo.w} / ${photo.h}`,
                    "--i": i,
                  } as React.CSSProperties
                }
              >
                <Image src={photo.src} alt={photo.alt} width={photo.w} height={photo.h} unoptimized loading="eager" />
              </figure>
            );
          })}
        </div>

        {/* Phones: an endless, slowly drifting strip of the same photos under the heading. */}
        <div className="about-hero__marquee" aria-hidden="true">
          <div className="about-hero__marquee-track">
            {[0, 1].map((copy) =>
              SOURCES.map((photo) => (
                <figure className="ah-marq" key={`${copy}-${photo.src}`}>
                  <Image src={photo.src} alt="" width={photo.w} height={photo.h} unoptimized loading="eager" />
                </figure>
              )),
            )}
          </div>
        </div>

        <div className="section-shell about-hero__inner">
          <h1>The people behind Medivue.</h1>
          <p className="about-hero__copy">
            Three founders from different backgrounds are building
            medical technology that starts with the human problem.
          </p>
        </div>
      </div>
    </section>
  );
}
