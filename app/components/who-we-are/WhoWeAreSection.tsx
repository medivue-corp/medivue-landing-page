"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { ArrowIcon } from "../icons";
import { buildEcg } from "./ecg";

const clamp = (v: number, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v));
const smooth = (t: number) => t * t * (3 - 2 * t);

const ECG = buildEcg(4);

/**
 * "Who we are": told one line at a time as you scroll, with a heartbeat trace that draws itself along the bottom.
 * The second line ends with a link to the About page.
 * On phones and with reduced motion nothing is pinned; both lines are shown, one under the other.
 */
export default function WhoWeAreSection() {
  const hostRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const host = hostRef.current!;
    const trace = host.querySelector<SVGPathElement>("[data-ecg]")!;
    const scenes = Array.from(host.querySelectorAll<HTMLElement>("[data-scene]"));

    const still = matchMedia("(prefers-reduced-motion: reduce), (max-width: 899px)");
    if (still.matches) {
      trace.style.strokeDashoffset = "0";
      return;
    }

    // `lift` raises the first line while the section is still scrolling in, closing the gap to the section above.
    const apply = (p: number, lift: number) => {
      trace.style.strokeDashoffset = (1 - clamp(p / 0.95)).toFixed(4);

      scenes.forEach((scene, i) => {
        const s = p * scenes.length - i;
        // The first line is already there as the section scrolls in, so no blank screen follows "What we do".
        const fadeIn = i === 0 ? 1 : smooth(clamp(s / 0.3));
        const fadeOut = i < scenes.length - 1 ? 1 - smooth(clamp((s - 0.75) / 0.25)) : 1;
        scene.style.opacity = (fadeIn * fadeOut).toFixed(3);
        const rise = i === 0 ? lift : 0;
        scene.style.transform = `translateY(${((1 - fadeIn) * 36 - (1 - fadeOut) * 36 - rise).toFixed(1)}px)`;
        scene.style.visibility = fadeIn * fadeOut > 0.001 ? "visible" : "hidden";
      });
    };

    let queued = 0;
    const update = () => {
      queued = 0;
      const bounds = host.getBoundingClientRect();
      const p = clamp(-bounds.top / Math.max(1, bounds.height - window.innerHeight), 0, 0.9999);
      apply(p, clamp(bounds.top, 0, window.innerHeight * 0.5) * 0.35);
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

  return (
    <section ref={hostRef} className="who" id="who-we-are" aria-labelledby="who-title">
      <div className="who__frame">
        <div className="section-shell who__stage">
          <div className="who__scene who__scene--head" data-scene>
            <p className="eyebrow eyebrow--light">Who we are</p>
            <h2 id="who-title">A medical technology company that starts with the human problem.</h2>
          </div>

          <div className="who__scene who__scene--close" data-scene>
            <p>
              Devices, software, and intelligence for the real health challenges people face, today in emergency
              response and fall prevention, with more to come.
            </p>
            <Link className="button button--light" href="/about">About us <ArrowIcon /></Link>
          </div>
        </div>

        <div className="section-shell who__trace">
          <svg viewBox={`0 0 ${ECG.width} ${ECG.height}`} preserveAspectRatio="xMidYMid meet" aria-hidden="true">
            <defs>
              <linearGradient id="ecg-gradient" x1="0" x2="1" y1="0" y2="0">
                <stop offset="0" stopColor="#9bd4ff" />
                <stop offset="1" stopColor="#b8ffdb" />
              </linearGradient>
            </defs>
            <path className="who__ecg-ghost" d={ECG.d} />
            <path data-ecg className="who__ecg-line" d={ECG.d} pathLength={1} />
          </svg>
        </div>
      </div>
    </section>
  );
}
