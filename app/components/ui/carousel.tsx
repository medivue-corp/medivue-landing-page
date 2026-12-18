"use client";

import { useCallback, useEffect, useState, type RefObject } from "react";
import { ArrowIcon } from "../icons";

/**
 * A swipeable row for phones: the container scrolls sideways and snaps to each item (the CSS is `.snap-row` in globals.css;
 * on wider screens the same element keeps its normal layout). This hook reports which item is in front and can scroll to one.
 */
export function useSnapCarousel<T extends HTMLElement>(ref: RefObject<T | null>) {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let queued = 0;
    const update = () => {
      queued = 0;
      const items = Array.from(el.children) as HTMLElement[];
      if (!items.length || el.scrollWidth <= el.clientWidth + 1) return;
      const middle = el.scrollLeft + el.clientWidth / 2;
      let best = 0;
      let distance = Infinity;
      items.forEach((item, i) => {
        const d = Math.abs(item.offsetLeft + item.offsetWidth / 2 - middle);
        if (d < distance) {
          distance = d;
          best = i;
        }
      });
      setIndex(best);
    };
    const request = () => {
      if (!queued) queued = requestAnimationFrame(update);
    };
    el.addEventListener("scroll", request, { passive: true });
    window.addEventListener("resize", request);
    return () => {
      cancelAnimationFrame(queued);
      el.removeEventListener("scroll", request);
      window.removeEventListener("resize", request);
    };
  }, [ref]);

  const goTo = useCallback((i: number) => {
    const el = ref.current;
    if (!el) return;
    const items = Array.from(el.children) as HTMLElement[];
    const item = items[Math.max(0, Math.min(items.length - 1, i))];
    if (item) el.scrollTo({ left: item.offsetLeft - (el.clientWidth - item.offsetWidth) / 2, behavior: "smooth" });
  }, [ref]);

  return { index, goTo };
}

/** Previous and next buttons with a dot per item. Phones only (hidden by CSS elsewhere). */
export function CarouselNav({
  count,
  index,
  onSelect,
  label,
  tone = "light",
}: {
  count: number;
  index: number;
  onSelect: (index: number) => void;
  label: string;
  tone?: "light" | "dark";
}) {
  return (
    <div className={`carousel-nav carousel-nav--${tone}`} role="group" aria-label={label}>
      <button type="button" aria-label="Previous" disabled={index === 0} onClick={() => onSelect(index - 1)}>
        <ArrowIcon direction="left" />
      </button>
      <div className="carousel-nav__dots">
        {Array.from({ length: count }, (_, i) => (
          <button type="button" key={i} aria-label={`Show item ${i + 1} of ${count}`} aria-current={i === index} onClick={() => onSelect(i)} />
        ))}
      </div>
      <button type="button" aria-label="Next" disabled={index === count - 1} onClick={() => onSelect(index + 1)}>
        <ArrowIcon />
      </button>
    </div>
  );
}
