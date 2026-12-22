import { useEffect, type RefObject } from "react";

const clamp = (v: number, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v));
const smooth = (t: number) => t * t * (3 - 2 * t);

/** Where each card starts landing (0 to 1 of the scroll), and how long it takes. */
const LAND_START = 0.04;
const LAND_STEP = 0.13;
const LAND_SPAN = 0.28;
/** Where the cards start leaving again, and how long they take. */
const LEAVE_START = 0.8;
const LEAVE_STEP = 0.04;
const LEAVE_SPAN = 0.16;

/**
 * Deals the `[data-card]` elements of a pinned `.workflow` section in as you scroll: each card rises from a lower
 * corner nearly edge on, curled like a sheet of paper, then untwists and settles flat as the next one lands; a light
 * behind them (`[data-glow]`) grows with every card, and near the end everything lifts away again.
 * With `leave: false` they stay put and scroll away with the section, so the next one follows with no empty stretch.
 * On phones and with reduced motion nothing is pinned and the cards simply sit in a grid.
 */
export function useCardDeal(hostRef: RefObject<HTMLDivElement | null>, { leave = true } = {}) {
  useEffect(() => {
    const host = hostRef.current!;
    const cards = Array.from(host.querySelectorAll<HTMLElement>("[data-card]"));
    const glow = host.querySelector<HTMLElement>("[data-glow]")!;
    const intro = host.querySelector<HTMLElement>("[data-intro]")!;

    if (matchMedia("(prefers-reduced-motion: reduce), (max-width: 899px)").matches) return;

    const apply = (p: number) => {
      let landed = 0;
      let leaving = 0;
      cards.forEach((card, i) => {
        const u = clamp((p - LAND_START - i * LAND_STEP) / LAND_SPAN);
        const settled = 1 - (1 - u) ** 3;
        const rise = 1 - settled;
        const v = leave ? smooth(clamp((p - LEAVE_START - i * LEAVE_STEP) / LEAVE_SPAN)) : 0;
        const side = i % 2 === 0 ? -1 : 1;
        landed += settled;
        leaving += v;

        card.style.opacity = (clamp(u * 5) * (1 - clamp(v * 1.15))).toFixed(3);
        card.style.transform =
          `translate3d(${(side * rise * 26).toFixed(2)}vw, ${(rise * 78 - v * 62).toFixed(2)}svh, 0) ` +
          `rotateX(${(rise * 68 - v * 48).toFixed(2)}deg) rotateY(${(-side * rise * 40).toFixed(2)}deg) ` +
          `rotateZ(${(-side * rise * rise * 16 + side * v * 9).toFixed(2)}deg) scale(${(0.78 + 0.22 * settled - v * 0.14).toFixed(3)})`;
        card.style.setProperty("--curl", Math.max(rise, v).toFixed(3));
      });

      const g = (landed / cards.length) * (1 - leaving / cards.length);
      // The heading steps aside with the cards.
      const away = clamp(leaving / cards.length * 1.6);
      intro.style.opacity = (1 - away).toFixed(3);
      intro.style.transform = `translateY(${(-away * 24).toFixed(1)}px)`;
      glow.style.opacity = (0.1 + 0.9 * g).toFixed(3);
      glow.style.transform = `translate(-50%, -50%) scale(${(0.55 + 0.55 * g).toFixed(3)})`;
    };

    let queued = 0;
    const update = () => {
      queued = 0;
      const bounds = host.getBoundingClientRect();
      apply(clamp(-bounds.top / Math.max(1, bounds.height - window.innerHeight)));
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
  }, [hostRef, leave]);

}
