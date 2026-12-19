import Image from "next/image";

const SHOTS = [
  { src: "/generated/resq/1-usage.webp", alt: "A paramedic places the ResQ device on a patient's chest in an ambulance" },
  { src: "/generated/resq/2-usage.webp", alt: "ResQ in use during an assessment" },
  { src: "/generated/resq/3-usage.webp", alt: "A clinician holds the ResQ device on a patient's chest in a hospital" },
  { src: "/generated/resq/4-usage.webp", alt: "ResQ resting against the patient while the case is recorded" },
  { src: "/generated/resq/5-usage.webp", alt: "ResQ used by an emergency team" },
] as const;

/**
 * "ResQ in use": an endless strip of photographs that drifts sideways on its own. The set is laid out three times (enough to
 * cover very wide screens) and the strip slides by exactly one set, so the loop has no seam (the CSS is `.usage__track` in globals.css).
 */
export default function UsageShowcase() {
  return (
    <section className="usage" id="in-use" aria-labelledby="usage-title">
      <div className="section-shell usage__header" data-reveal>
        <p className="eyebrow">ResQ in use</p>
        <h2 id="usage-title">One placement, right where the patient is.</h2>
        <p>From the ambulance to the emergency room, ResQ rests on the chest and starts capturing the first assessment.</p>
      </div>

      <div className="usage__frame" data-reveal>
        <div className="usage__track">
          {[0, 1, 2].map((copy) =>
            SHOTS.map((shot) => (
              <figure className="usage__card" key={`${copy}-${shot.src}`} aria-hidden={copy > 0}>
                <Image src={shot.src} alt={copy === 0 ? shot.alt : ""} width={1400} height={788} sizes="(max-width: 900px) 70vw, 520px" unoptimized loading="eager" draggable={false} />
              </figure>
            )),
          )}
        </div>
      </div>

      <p className="usage__patent" data-reveal>
        <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
          <path d="M12 3 5 6v5c0 4.4 2.9 8.3 7 10 4.1-1.7 7-5.6 7-10V6l-7-3Z" />
          <path d="m9 12 2.2 2.2L15.5 10" />
        </svg>
        Patent registration for ResQ is currently in progress.
      </p>
    </section>
  );
}
