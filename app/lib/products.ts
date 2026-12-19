export type SubProduct = {
  name: string;
  summary: string;
  detail: string;
  /** Where its own page lives, once it has one. Without it the product is listed as coming soon. */
  href?: string;
  /** Short label/value pairs shown beside the product, e.g. ["Built for", "Older adults"]. */
  facts?: Array<[string, string]>;
  image?: { src: string; width: number; height: number; alt: string };
};

export const RESQ = {
  name: "ResQ",
  href: "/resq",
  summary: "Emergency responder device",
  detail:
    "A connected sensing device and app that capture multimodal physiological signals at the scene and keep one continuous record from responder to ambulance to hospital.",
};

export const NOVA = {
  name: "NOVA",
  href: "/nova",
  fullName: "Next-Gen On-Body Vital Assistant",
  detail:
    "NOVA is Medivue’s intelligence line: on-body sensing that turns vital signals into early, understandable insight.",
};

/** The NOVA product we are focused on first. */
export const STEADY: SubProduct = {
  name: "Steady",
  summary: "Fall-risk prediction for the elderly",
  detail:
    "Predicts the critical time of a fall before it happens. A software app paired with a wearable band.",
  facts: [
    ["Built for", "Older adults"],
    ["Predicts", "The critical time of a fall"],
    ["Includes", "An app and a wearable band"],
  ],
  image: {
    src: "/generated/nova-steady.webp",
    width: 1536,
    height: 1024,
    alt: "The Steady app showing a caregiver portal, next to the Steady wearable band",
  },
};

export const NOVA_PRODUCTS: SubProduct[] = [STEADY];
