/** Two interlocking snakes, shared by the header and interpreter screen. */
export function PythonMark({ size = 32 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" aria-hidden="true">
      <g stroke="#292638" strokeWidth="1.8" strokeLinejoin="round" strokeLinecap="round">
        <path d="M10 11V8Q10 2 20 2T30 8V14Q30 20 24 20H16Q10 20 10 26V29H8Q2 29 2 20T8 11H20" fill="#94bffa" />
        <path d="M30 29V32Q30 38 20 38T10 32V26Q10 20 16 20H24Q30 20 30 14V11H32Q38 11 38 20T32 29H20" fill="#ffda77" />
      </g>
      <circle cx="15.5" cy="7" r="1.5" fill="#292638" />
      <circle cx="24.5" cy="33" r="1.5" fill="#292638" />
    </svg>
  );
}
