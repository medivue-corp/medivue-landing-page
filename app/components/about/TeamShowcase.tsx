"use client";

import Image from "next/image";
import { useState } from "react";

export type Founder = {
  image: string;
  name: string;
  role: string;
  school?: string;
  /** Personal site; the name links to it when present. */
  href?: string;
  objectPosition: string;
};

/* Magazine-style founders block: a staggered photo grid beside a name list.
   Photos sit in muted greyscale; pointing at a name (or a photo) brings that
   person into colour and quiets the rest. */
export default function TeamShowcase({ members }: { members: Founder[] }) {
  const [active, setActive] = useState<number | null>(null);
  const select = (index: number | null) => () => setActive(index);

  return (
    <div className="tsh" onMouseLeave={select(null)}>
      <div className="tsh__photos">
        {members.map((member, i) => (
          <div className={`tsh__col tsh__col--${i + 1}`} key={member.name}>
            <button
              type="button"
              className="tsh__photo"
              data-state={active === null ? "idle" : active === i ? "active" : "dim"}
              aria-label={member.name}
              onMouseEnter={select(i)}
              onFocus={select(i)}
              onBlur={select(null)}
              onClick={select(i)}
            >
              <Image
                src={member.image}
                alt={`${member.name}, ${member.role}`}
                fill
                sizes="(max-width: 900px) 30vw, 220px"
                unoptimized
                style={{ objectPosition: member.objectPosition }}
              />
            </button>
          </div>
        ))}
      </div>

      <ul className="tsh__list">
        {members.map((member, i) => (
          <li
            key={member.name}
            data-state={active === null ? "idle" : active === i ? "active" : "dim"}
            onMouseEnter={select(i)}
            onFocus={select(i)}
            onBlur={select(null)}
            onClick={select(i)}
            tabIndex={0}
          >
            <span className="tsh__marker" aria-hidden="true" />
            <div>
              <h3>
                {member.href ? (
                  <a className="tsh__link" href={member.href} target="_blank" rel="noopener noreferrer">
                    {member.name}
                    <span className="tsh__arrow" aria-hidden="true">↗</span>
                    <span className="sr-only"> (opens in a new tab)</span>
                  </a>
                ) : (
                  member.name
                )}
              </h3>
              <p className="tsh__role">{member.role}</p>
              {member.school ? <p className="tsh__school">{member.school}</p> : null}
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
