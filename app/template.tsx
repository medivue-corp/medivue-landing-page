/**
 * A template (unlike a layout) mounts afresh on every navigation, which is what lets the page fade in each time.
 * The text entrances are plain CSS (see "Page transitions" in globals.css).
 */
export default function Template({ children }: { children: React.ReactNode }) {
  return <div className="page-enter">{children}</div>;
}
