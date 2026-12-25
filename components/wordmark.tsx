// The XAAN wordmark. Both A's are tote bags. Each letter is a <g> so it can move on its own.
const TOTE =
  "M0 240 14 94H38V84a67 84 0 0 1 134 0V94H196L210 240H140V198a35 32 0 0 0-70 0V240ZM76 94V84a29 41 0 0 1 58 0V94Z";
const LETTERS = {
  X: "M0 0H68L104 72 140 0H208L142 118 210 240H142L104 164 66 240H-2L66 118Z",
  A: TOTE,
  N: "M0 240V0H62L146 128V0H208V240H148L62 110V240Z",
};

const ROWS = {
  line: { box: "-2 0 878 240", at: [["X", 0, 0], ["A", 219, 0], ["A", 440, 0], ["N", 667, 0]] },
  stack: { box: "-2 0 432 492", at: [["X", 0, 0], ["A", 219, 0], ["A", 0, 252], ["N", 221, 252]] },
} as const;

export function Wordmark({ layout = "line", className, animate = false }: { layout?: keyof typeof ROWS; className?: string; animate?: boolean }) {
  const { box, at } = ROWS[layout];
  return (
    <svg viewBox={box} className={className} fill="currentColor" aria-hidden="true">
      {at.map(([letter, x, y], i) => (
        <g key={i} transform={`translate(${x} ${y})`}>
          <path d={LETTERS[letter]} fillRule="evenodd" className={animate ? "letter-in" : undefined} style={animate ? { animationDelay: `${i * 70}ms` } : undefined} />
        </g>
      ))}
    </svg>
  );
}

export function ToteShape({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 210 240" className={className} fill="currentColor" aria-hidden="true">
      <path d={TOTE} fillRule="evenodd" />
    </svg>
  );
}
