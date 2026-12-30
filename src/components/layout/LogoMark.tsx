/** Símbolo da Maier Web ("Traço MW"). Decorativo: use junto do nome em texto. */
export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 167 100" fill="none" aria-hidden="true" className={className}>
      <path
        d="M6.5 93.5V6.5L45 62L83.5 6.5V93.5L122 38L160.5 93.5V6.5"
        stroke="currentColor"
        strokeWidth="13"
        strokeLinejoin="round"
        strokeLinecap="round"
      />
    </svg>
  );
}
