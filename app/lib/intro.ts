/**
 * Whether the home page plays its scroll intro ("Medivue. Protecting life at every critical moment." opening onto the photograph).
 * The state lives on <html data-intro="play|skip">. The server sets it from a session cookie, so the first paint is right:
 * it plays on the first visit of a browser session, and again when the logo is clicked.
 */
const listeners = new Set<() => void>();

export const subscribeIntro = (listener: () => void) => {
  listeners.add(listener);
  return () => void listeners.delete(listener);
};
export const isIntroPlaying = () => document.documentElement.dataset.intro !== "skip";
export const setIntroMode = (mode: "play" | "skip") => {
  document.documentElement.dataset.intro = mode;
  listeners.forEach((listener) => listener());
};

/** A session cookie (gone when the browser closes): set once the home page has been opened. */
export const INTRO_COOKIE = "medivue-intro-seen";
export const markIntroSeen = () => {
  document.cookie = `${INTRO_COOKIE}=1; path=/; SameSite=Lax`;
};
