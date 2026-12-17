export type SubProduct = {
  name: string;
  summary: string;
  detail: string;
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
};

export const NOVA_PRODUCTS: SubProduct[] = [STEADY];
