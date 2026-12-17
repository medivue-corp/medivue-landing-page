"use client";

import { useEffect, useRef, type RefObject } from "react";

const PARTICLES = 1100;
const BUCKETS = 5;

const clamp = (v: number, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v));
const smoothstep = (a: number, b: number, v: number) => {
  const t = clamp((v - a) / (b - a));
  return t * t * (3 - 2 * t);
};

/** Soft blue at the edge of the field, turning green as the impulses near the dot. */
const bucketColor = (bucket: number) => `hsl(${200 - bucket * 14} 90% ${66 + bucket * 2}%)`;

type Props = {
  /** The element the impulses flow into: the dot of the "i". */
  targetRef: RefObject<HTMLElement | null>;
  className?: string;
};

/**
 * A quiet field of small electric impulses. They drift in slow spirals and merge into the dot of the "i", which is
 * how that dot comes to be. The first seconds are sparse; the current builds, and keeps feeding the dot.
 */
export default function EnergyField({ targetRef, className = "" }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current!;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;

    // Per-particle constants. Seeded so the field looks the same on every load.
    let seed = 11;
    const rand = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };
    const radius = new Float32Array(PARTICLES); // where the impulse starts its journey (0..1 of the stage)
    const angle = new Float32Array(PARTICLES);
    const swirl = new Float32Array(PARTICLES); // how far it spirals on the way in
    const speed = new Float32Array(PARTICLES); // journeys per second
    const phase = new Float32Array(PARTICLES);
    const size = new Float32Array(PARTICLES);
    const bucket = new Uint8Array(PARTICLES);
    for (let i = 0; i < PARTICLES; i += 1) {
      radius[i] = 0.3 + 0.7 * Math.sqrt(rand());
      angle[i] = rand() * Math.PI * 2;
      swirl[i] = 0.35 + rand() * 0.5;
      speed[i] = 0.16 + rand() * 0.14;
      phase[i] = rand();
      size[i] = 0.7 + rand() * 0.9;
      bucket[i] = clamp(Math.floor(radius[i] * BUCKETS), 0, BUCKETS - 1);
    }
    const order = Array.from({ length: PARTICLES }, (_, i) => i).sort((a, b) => bucket[a] - bucket[b]);

    const px = new Float32Array(PARTICLES);
    const py = new Float32Array(PARTICLES);
    const alpha = new Float32Array(PARTICLES);
    const flare = new Float32Array(PARTICLES); // brightens an impulse as it merges into the dot

    let width = 1;
    let height = 1;
    let dpr = 1;
    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      width = Math.max(1, Math.round(rect.width * dpr));
      height = Math.max(1, Math.round(rect.height * dpr));
      canvas.width = width;
      canvas.height = height;
    };
    resize();
    const resizeObserver = new ResizeObserver(() => {
      resize();
      if (reduced) draw(30);
    });
    resizeObserver.observe(canvas);

    function draw(t: number) {
      if (!ctx) return;
      // Fade the previous frame rather than clearing it, so each impulse leaves a soft trail.
      ctx.globalCompositeOperation = "destination-out";
      ctx.fillStyle = reduced ? "rgba(0,0,0,1)" : "rgba(0,0,0,0.34)";
      ctx.fillRect(0, 0, width, height);
      ctx.globalCompositeOperation = "lighter";

      // The flow is centred on the dot of the "i" wherever the layout puts it.
      const rect = canvas.getBoundingClientRect();
      const target = targetRef.current?.getBoundingClientRect();
      const cx = target ? (target.left + target.width / 2 - rect.left) * dpr : width / 2;
      const cy = target ? (target.top + target.height / 2 - rect.top) * dpr : height / 2;
      const rx = width * 0.55;
      const ry = height * 0.6;
      const base = Math.max(1.1 * dpr, Math.min(width, height) * 0.0015);

      // A few impulses at first; the rest join over the first seconds.
      const intro = reduced ? 1 : clamp(t / 2);
      const active = Math.floor(PARTICLES * (0.05 + 0.95 * intro * intro));

      for (let i = 0; i < PARTICLES; i += 1) {
        if (i >= active) {
          alpha[i] = 0;
          continue;
        }
        // Journey: 0 = far edge, 1 = merged into the dot. Slow when far, drawn faster as it nears.
        const journey = (t * speed[i] + phase[i]) % 1;
        const rho = radius[i] * (1 - journey) ** 1.5;
        const theta = angle[i] + journey * swirl[i] * 2.4 + Math.sin(t * 1.2 + phase[i] * 6.28) * 0.05;
        px[i] = cx + Math.cos(theta) * rho * rx;
        py[i] = cy + Math.sin(theta) * rho * ry;
        // Fade in gently from nothing, and out as the impulse is absorbed.
        alpha[i] = smoothstep(0, 0.2, journey) * (1 - smoothstep(0.93, 1, journey)) * 0.55;
        flare[i] = smoothstep(0.82, 0.97, journey);
      }

      let current = -1;
      for (const i of order) {
        if (alpha[i] <= 0.02) continue;
        if (bucket[i] !== current) {
          current = bucket[i];
          ctx.fillStyle = bucketColor(current);
        }
        ctx.globalAlpha = alpha[i];
        ctx.beginPath();
        ctx.arc(px[i], py[i], base * size[i] * (1 + flare[i] * 0.8), 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    }

    if (reduced) {
      draw(30);
      return () => resizeObserver.disconnect();
    }

    let frame = 0;
    let running = false;
    let onScreen = true;
    let elapsed = 0; // seconds of animation played, so a paused hero resumes in place
    let last = 0;
    const loop = (now: number) => {
      if (document.hidden || !onScreen) {
        running = false;
        return;
      }
      elapsed += Math.min(0.05, (now - last) / 1000);
      last = now;
      draw(elapsed);
      frame = requestAnimationFrame(loop);
    };
    const wake = () => {
      if (running || document.hidden || !onScreen) return;
      running = true;
      last = performance.now();
      frame = requestAnimationFrame(loop);
    };
    const io = new IntersectionObserver(([entry]) => {
      onScreen = entry.isIntersecting;
      if (onScreen) wake();
    });
    io.observe(canvas);
    document.addEventListener("visibilitychange", wake);
    wake();

    return () => {
      cancelAnimationFrame(frame);
      io.disconnect();
      resizeObserver.disconnect();
      document.removeEventListener("visibilitychange", wake);
    };
  }, [targetRef]);

  return <canvas ref={canvasRef} className={className} aria-hidden="true" />;
}
