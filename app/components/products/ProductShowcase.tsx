"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowIcon } from "../icons";
import ShaderBackground from "../ShaderBackground";
import { NOVA, RESQ, STEADY } from "../../lib/products";

type Item = {
  id: string;
  name: string;
  tag?: string;
  lead: string;
  detail: string;
  facts: Array<[string, string]>;
  image: { src: string; width: number; height: number };
  cta: { label: string; href?: string };
};

const ITEMS: Item[] = [
  {
    id: "resq",
    name: RESQ.name,
    lead: RESQ.summary,
    detail: RESQ.detail,
    facts: [
      ["Built for", "Emergency response"],
      ["Captures", "Multimodal vital signals"],
      ["Keeps", "One continuous record"],
    ],
    image: { src: "/generated/resq.webp", width: 1536, height: 1024 },
    cta: { label: "Discover ResQ", href: RESQ.href },
  },
  {
    id: "steady",
    name: STEADY.name,
    tag: NOVA.name,
    lead: STEADY.summary,
    detail: STEADY.detail,
    facts: [
      ["Built for", "Older adults"],
      ["Predicts", "The critical time of a fall"],
      ["Includes", "An app and a wearable band"],
    ],
    image: { src: "/generated/nova-steady.webp", width: 1536, height: 1024 },
    cta: { label: "Coming soon" },
  },
];

const clamp = (v: number, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v));

/**
 * "Our products": one product at a time, large and floating. The other waits in the corner.
 * Scrolling does the switching: the section pins, and as you keep scrolling the current product shrinks into
 * the corner while the next one grows into the middle. Below 900px the products are simply listed one under the other.
 */
export default function ProductShowcase() {
  const hostRef = useRef<HTMLElement>(null);
  const current = useRef(0);
  const [active, setActive] = useState(0);
  const [moved, setMoved] = useState(0);

  useEffect(() => {
    const host = hostRef.current!;
    const phone = matchMedia("(max-width: 899px)");
    let queued = 0;

    const update = () => {
      queued = 0;
      if (phone.matches) return;
      const bounds = host.getBoundingClientRect();
      const progress = clamp(-bounds.top / Math.max(1, bounds.height - window.innerHeight));
      const next = Math.min(ITEMS.length - 1, Math.floor(progress * ITEMS.length));
      if (next !== current.current) {
        current.current = next;
        setActive(next);
        setMoved((n) => n + 1);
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

  /** Picking the waiting product scrolls to the point where it takes over. */
  const show = useCallback((index: number) => {
    const host = hostRef.current!;
    const range = host.offsetHeight - window.innerHeight;
    window.scrollTo({ top: host.getBoundingClientRect().top + window.scrollY + ((index + 0.5) / ITEMS.length) * range, behavior: "smooth" });
  }, []);

  return (
    <section
      ref={hostRef}
      className="showcase"
      id="products"
      aria-labelledby="products-title"
      style={{ "--items": ITEMS.length } as React.CSSProperties}
    >
      <div className="showcase__blend" aria-hidden="true" />
      <div className="showcase__frame">
      <ShaderBackground className="showcase__shader" />
      <div className="showcase__wash" aria-hidden="true" />
      {ITEMS.map((item, i) => (
        <div className="showcase__tint" data-tint={item.id} data-on={active === i} aria-hidden="true" key={item.id} />
      ))}

      <div className="section-shell showcase__inner">
        <div className="showcase__heading">
          <p className="eyebrow">Our products</p>
          <h2 id="products-title">
            <span>Healthcare technology that is human-centric;</span> <span>easy to use, for anyone, anywhere.</span>
          </h2>
        </div>

        <div className="showcase__stage">
          {ITEMS.map((item, i) => {
            const isActive = active === i;
            return (
              <article className="showcase__item" data-active={isActive} key={item.id}>
                <div className="showcase__copy">
                  {item.tag && <span className="showcase__tag">{item.tag}</span>}
                  <h3>{item.name}</h3>
                  <p className="showcase__lead">{item.lead}</p>
                  <p>{item.detail}</p>
                  {item.cta.href ? (
                    <Link className="button button--dark" href={item.cta.href} tabIndex={isActive ? 0 : -1}>
                      {item.cta.label} <ArrowIcon />
                    </Link>
                  ) : (
                    <span className="showcase__soon">{item.cta.label}</span>
                  )}
                </div>

                <dl className="showcase__facts">
                  {item.facts.map(([label, value]) => (
                    <div key={label}>
                      <dt>{label}</dt>
                      <dd>{value}</dd>
                    </div>
                  ))}
                </dl>

                <div
                  className="showcase__visual"
                  data-shape={item.id}
                  data-arriving={isActive && moved > 0 ? moved : undefined}
                  role={isActive ? undefined : "button"}
                  tabIndex={isActive ? -1 : 0}
                  aria-label={isActive ? undefined : `Show ${item.name}`}
                  onClick={isActive ? undefined : () => show(i)}
                  onKeyDown={isActive ? undefined : (e) => (e.key === "Enter" || e.key === " ") && show(i)}
                >
                  <Image src={item.image.src} alt={isActive ? `${item.name}: ${item.lead}` : ""} width={item.image.width} height={item.image.height} sizes="(max-width: 900px) 90vw, 600px" unoptimized priority={i === 0} />
                </div>
              </article>
            );
          })}
        </div>
      </div>
      </div>
    </section>
  );
}
