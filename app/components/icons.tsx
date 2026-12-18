const ARROW_PATHS = {
  right: "M5 12h14m-5-5 5 5-5 5",
  left: "M19 12H5m5-5-5 5 5 5",
  down: "M12 5v14m-5-5 5 5 5-5",
};

export function ArrowIcon({ direction = "right" }: { direction?: keyof typeof ARROW_PATHS }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" width="16" height="16">
      <path
        d={ARROW_PATHS[direction]}
        fill="none"
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="1.8"
      />
    </svg>
  );
}

export function ChevronIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" width="14" height="14">
      <path d="m6 9 6 6 6-6" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" />
    </svg>
  );
}
