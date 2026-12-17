"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";
import touch from "../../../public/generated/hero-background.webp";
import EnergyField from "./EnergyField";
import OrbBackground from "./OrbBackground";

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));
const smooth = (t: number) => t * t * (3 - 2 * t);

/** How much of the scroll is spent opening the circle, as a share of the whole hero. */
const OPEN_SHARE = 0.85;

/**
 * Hero: a field of electric impulses flows toward the centre, where the wordmark "Medivue" sits with the dot of
 * its "i" set apart as a circle. Scrolling opens that dot until it fills the screen with a photograph and what Medivue believes.
 */
export default function SignalHero() {
  const hostRef = useRef<HTMLElement>(null);
  const frameRef = useRef<HTMLDivElement>(null);
  const copyRef = useRef<HTMLDivElement>(null);
  const dotRef = useRef<HTMLSpanElement>(null);
  const layerRef = useRef<HTMLDivElement>(null);
  const photoRef = useRef<HTMLImageElement>(null);

  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const host = hostRef.current!;
    const frame = frameRef.current!;
    const copy = copyRef.current!;
    const dot = dotRef.current!;
    const layer = layerRef.current!;
    const photo = photoRef.current!;
    let queued = 0;
    let arrived = false;

    const update = () => {
      queued = 0;
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const bounds = host.getBoundingClientRect();
      const progress = clamp(-bounds.top / Math.max(1, bounds.height - vh), 0, 1);
      const k = clamp(progress / OPEN_SHARE, 0, 1);

      // The circle starts exactly on the dot of the "i" and drifts to the middle as it grows.
      const f = frame.getBoundingClientRect();
      const d = dot.getBoundingClientRect();
      const r0 = Math.max(1, d.width / 2);
      const x0 = d.left - f.left + r0;
      const y0 = d.top - f.top + d.height / 2;
      const m = smooth(k);
      const x = x0 + (vw / 2 - x0) * m;
      const y = y0 + (vh / 2 - y0) * m;
      const rEnd = Math.hypot(vw / 2, vh / 2) + 2;
      // Grows by the same share each step, so it looks even to the eye.
      // Nothing shows until the first scroll; then the photo swells out of the dot.
      const r = k === 0 ? 0 : r0 * (rEnd / r0) ** (k * 0.75 + k * k * 0.25) * smooth(clamp(k / 0.03, 0, 1));
      layer.style.clipPath = `circle(${r.toFixed(2)}px at ${x.toFixed(2)}px ${y.toFixed(2)}px)`;
      // A counter-zoom about the circle's own centre: the picture eases back as the circle opens, so it reads
      // as a window opening onto it rather than the picture being blown up.
      photo.style.transformOrigin = `${x.toFixed(1)}px ${y.toFixed(1)}px`;
      photo.style.transform = `scale(${(1.28 - 0.28 * (k * 0.6 + m * 0.4)).toFixed(4)})`;

      copy.style.opacity = (1 - clamp((k - 0.06) / 0.3, 0, 1)).toFixed(3);

      const nowArrived = progress > 0.9;
      if (nowArrived !== arrived) {
        arrived = nowArrived;
        layer.dataset.arrived = String(arrived);
        // The navigation appears once the circle has fully opened (see .signal-hero[data-arrived] in globals.css).
        host.dataset.arrived = String(arrived);
      }
    };
    const request = () => {
      if (!queued) queued = requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", request, { passive: true });
    window.addEventListener("resize", request);
    // Fonts change the wordmark's size, and with it where the dot sits.
    document.fonts?.ready.then(request);
    return () => {
      cancelAnimationFrame(queued);
      window.removeEventListener("scroll", request);
      window.removeEventListener("resize", request);
    };
  }, []);

  return (
    <section ref={hostRef} className="signal-hero" data-arrived="false">
      <div ref={frameRef} className="signal-hero__frame">
        <OrbBackground className="signal-hero__orb" />
        <EnergyField targetRef={dotRef} className="signal-hero__field" />

        <div ref={copyRef} className="signal-hero__copy">
          <h1 aria-label="Medivue. The Future in You.">
            <span className="signal-hero__wordmark" aria-hidden="true">
              Med
              <span className="signal-hero__i">
                ı<span ref={dotRef} className="signal-hero__dot" />
              </span>
              vue
            </span>
            <em aria-hidden="true">The Future in You.</em>
          </h1>
        </div>

        <div ref={layerRef} className="signal-hero__reveal" data-arrived="false" style={{ clipPath: "circle(0px at 50% 50%)" }}>
          <Image
            ref={photoRef}
            className="signal-hero__photo"
            src={touch}
            alt="A human hand and a circuit-lined hand reaching toward each other around a glowing heartbeat"
            fill
            sizes="100vw"
            quality={80}
            priority
          />
          <div className="signal-hero__shade" aria-hidden="true" />
          <div className="signal-hero__belief">
            <h2>
              <span>The future of healthcare</span> <span>begins with just one touch.</span>
            </h2>
            <p>Human-centric technology and innovations.</p>
          </div>
        </div>
      </div>
    </section>
  );
}
