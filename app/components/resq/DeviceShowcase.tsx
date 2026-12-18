"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { CarouselNav, useSnapCarousel } from "../ui/carousel";

type ViewId = "front" | "rear" | "side";

/** The device seen from three sides. Each is a cut-out with a transparent background. */
const VIEWS: Record<ViewId, { src: string; width: number; height: number; alt: string }> = {
  front: { src: "/generated/resq/resq-device.webp", width: 1024, height: 1536, alt: "The ResQ device, seen from the front" },
  rear: { src: "/generated/resq/resq-rear-view.webp", width: 450, height: 803, alt: "The ResQ device, seen from the back" },
  side: { src: "/generated/resq/resq-side-view.webp", width: 132, height: 807, alt: "The ResQ device, seen from the side" },
};

/**
 * The parts of the device. `at` is where the part sits on its picture (0 to 1 across and down), `marks` are the spots
 * that pulse when it is chosen, and `zoom` is how close the picture moves in on it.
 */
const PARTS = [
  { id: "led", name: "Status LED", view: "front", at: [0.485, 0.174], marks: [[0.485, 0.174]], zoom: 2, text: "Shows the state of the device at a glance." },
  { id: "ecg", name: "Dry ECG electrodes", view: "front", at: [0.489, 0.195], marks: [[0.322, 0.195], [0.656, 0.195]], zoom: 1.4, text: "Two dry contacts read the heart’s electrical activity, with no gel needed." },
  { id: "port", name: "Auscultation port", view: "front", at: [0.473, 0.384], marks: [[0.473, 0.384]], zoom: 1.9, text: "Listens to heart and lung sounds, so they stay with the case." },
  { id: "ppg", name: "SpO₂ / PPG sensor", view: "front", at: [0.472, 0.524], marks: [[0.472, 0.524]], zoom: 1.9, text: "An optical sensor for the pulse and blood oxygen." },
  { id: "pad", name: "Contact pressure pad", view: "front", at: [0.469, 0.641], marks: [[0.469, 0.641]], zoom: 1.6, text: "Tracks contact pressure and motion, so each reading can be trusted." },
  { id: "temp", name: "Temperature sensor", view: "front", at: [0.467, 0.775], marks: [[0.467, 0.775]], zoom: 2, text: "Measures skin temperature." },
  { id: "magsafe", name: "MagSafe magnet ring", view: "rear", at: [0.496, 0.359], marks: [[0.496, 0.359]], zoom: 1.5, text: "A magnetic ring on the back snaps the device onto a compatible phone." },
  { id: "pogo", name: "Pogo charging contacts", view: "rear", at: [0.496, 0.883], marks: [[0.496, 0.883]], zoom: 2.1, text: "Gold contacts on the back, for charging." },
  { id: "usbc", name: "USB-C charging / data", view: "side", at: [0.492, 0.382], marks: [[0.492, 0.382]], zoom: 2.7, text: "Charges the device and moves data over one cable." },
  { id: "power", name: "Power button", view: "side", at: [0.492, 0.563], marks: [[0.492, 0.563]], zoom: 2.7, text: "Switches the device on and off." },
] as const;

const CAPABILITIES = [
  {
    icon: "ecg",
    title: "ECG sensing",
    description: "Captures the heart’s electrical activity as a raw waveform for rapid physiological assessment.",
    direct: ["ECG waveform"],
    derived: ["Heart Rate", "Cardiac rhythm indication", "HRV / R–R metrics", "Signal quality"],
  },
  {
    icon: "pulse",
    title: "Pulse & oxygen sensing",
    description: "Uses the optical pulse signal to surface oxygenation and peripheral perfusion information.",
    direct: ["PPG waveform", "SpO₂"],
    derived: ["Heart Rate", "Perfusion Index", "Pulse strength", "Signal quality"],
  },
  {
    icon: "sound",
    title: "Heart & lung acoustics",
    description: "Records acoustic waveforms so heart and lung sounds remain available with the emergency case.",
    direct: ["Heart / lung acoustic waveform"],
    derived: ["Respiratory Rate", "Signal quality"],
  },
  {
    icon: "touch",
    title: "Contact-aware measurement",
    description: "Measures skin temperature while tracking pressure and motion that can affect acquisition reliability.",
    direct: ["Skin temperature", "Contact pressure / motion"],
    derived: ["Signal quality"],
  },
] as const;

function CapabilityIcon({ type }: { type: (typeof CAPABILITIES)[number]["icon"] }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 32 32" className="dv-card__icon">
      {type === "ecg" && <path d="M3 17h6l3-8 5 15 4-10 2 3h6" />}
      {type === "pulse" && (
        <>
          <path d="M16 28c-6-4.6-10-8.8-10-13.6C6 10.6 8.6 8 12 8c1.8 0 3.2.8 4 2 .8-1.2 2.200-2 4-2 3.400 0 6 2.600 6 6.400 0 4.800-4 9-10 13.600Z" />
          <path d="M9.500 16h3l1.500-3 2 6 1.500-3h4" />
        </>
      )}
      {type === "sound" && <path d="M5 13v6M9.500 9v14M14 5v22M18.500 10v12M23 7.500v17M27 13v6" />}
      {type === "touch" && (
        <>
          <rect x="6" y="6" width="20" height="20" rx="5" />
          <circle cx="16" cy="16" r="3" />
          <path d="M16 6v3M16 23v3M6 16h3M23 16h3" />
        </>
      )}
    </svg>
  );
}

const AUTOPLAY_MS = 5200;
/** After a part is chosen by hand, the tour waits this many beats before it carries on. */
const BEATS_TO_WAIT = 3;

/**
 * "The ResQ device": the parts of the device are listed on the left, and choosing one brings that part into close view,
 * with a pulse marking it. Parts on the back and the side turn the device around. Left alone, it tours the parts by itself.
 * Under it, the four things the device senses.
 */
export default function DeviceShowcase() {
  const [active, setActive] = useState(0);
  const sectionRef = useRef<HTMLElement>(null);
  const waiting = useRef(0);
  const visible = useRef(false);
  const cardsRef = useRef<HTMLDivElement>(null);
  const phone = useSnapCarousel(cardsRef);

  useEffect(() => {
    const el = sectionRef.current!;
    const io = new IntersectionObserver(([entry]) => (visible.current = entry.isIntersecting), { threshold: 0.25 });
    io.observe(el);
    const timer = window.setInterval(() => {
      if (waiting.current > 0) {
        waiting.current -= 1;
        return;
      }
      if (!visible.current || document.hidden) return;
      if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      setActive((current) => (current + 1) % PARTS.length);
    }, AUTOPLAY_MS);
    return () => {
      io.disconnect();
      window.clearInterval(timer);
    };
  }, []);

  const choose = (index: number) => {
    waiting.current = BEATS_TO_WAIT;
    setActive(index);
  };

  const part = PARTS[active];

  return (
    <section ref={sectionRef} className="dv" id="device" aria-labelledby="device-title">
      <div className="section-shell dv__header" data-reveal>
        <p className="eyebrow">The ResQ device</p>
        <h2 id="device-title">Multiple signals. One placement.</h2>
        <p>A compact, connected sensing device designed to capture multimodal physiological data at the patient’s side.</p>
      </div>

      <div className="section-shell dv__stage">
        <ul className="dv__parts" aria-label="Parts of the device">
          {PARTS.map((item, i) => (
            <li key={item.id} data-active={active === i}>
              <button type="button" aria-expanded={active === i} onClick={() => choose(i)}>
                <span>{item.name}</span>
                <i aria-hidden="true" />
              </button>
              <div className="dv__part-text"><p>{item.text}</p></div>
            </li>
          ))}
        </ul>

        <div className="dv__visual" role="img" aria-label={`${part.name}: ${part.text}`}>
          <div className="dv__glow" aria-hidden="true" />
          {(Object.keys(VIEWS) as ViewId[]).map((id) => {
            const view = VIEWS[id];
            const on = part.view === id;
            return (
              <div
                className="dv__view"
                data-on={on}
                data-view={id}
                key={id}
                style={{
                  aspectRatio: `${view.width} / ${view.height}`,
                  "--x": on ? part.at[0] : 0.5,
                  "--y": on ? part.at[1] : 0.5,
                  "--z": on ? part.zoom : 1,
                } as React.CSSProperties}
              >
                <Image src={view.src} alt="" width={view.width} height={view.height} sizes="(max-width: 900px) 70vw, 420px" unoptimized />
                {on &&
                  part.marks.map(([mx, my]) => (
                    <span className="dv__mark" style={{ left: `${mx * 100}%`, top: `${my * 100}%` }} key={`${mx}-${my}`} aria-hidden="true" />
                  ))}
              </div>
            );
          })}
        </div>
      </div>

      <div className="section-shell dv__cards snap-row" ref={cardsRef}>
        {CAPABILITIES.map((item) => (
          <article className="dv-card" key={item.title}>
            <CapabilityIcon type={item.icon} />
            <h3>{item.title}</h3>
            <p>{item.description}</p>
            <dl>
              <div><dt>Directly measured</dt><dd>{item.direct.join(" · ")}</dd></div>
              <div><dt>Derived</dt><dd>{item.derived.join(" · ")}</dd></div>
            </dl>
          </article>
        ))}
      </div>
      <CarouselNav count={CAPABILITIES.length} index={phone.index} onSelect={phone.goTo} label="What the device senses" />
    </section>
  );
}
