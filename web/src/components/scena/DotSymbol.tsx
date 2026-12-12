// Un simbol din puncte, de pus oriunde: pe site ca pictogramă, în video ca desen mare.
import type { CSSProperties } from "react";
import { SYMBOLS, type SymbolName } from "./symbols";

type Props = {
  name: SymbolName;
  color?: string;
  /** Cât din simbol s-a aprins, 0..1; se umple de jos în sus. */
  lit?: number;
  /** Cât e de înclinat, în grade. */
  tilt?: number;
  className?: string;
  style?: CSSProperties;
};

export function DotSymbol({ name, color = "currentColor", lit = 1, tilt = -10, className, style }: Props) {
  const picture = SYMBOLS[name];
  const rows = picture.length;
  return (
    <svg viewBox={`0 0 ${picture[0].length} ${rows}`} aria-hidden className={className} style={{ rotate: `${tilt}deg`, ...style }} fill={color}>
      {picture.flatMap((line, y) =>
        [...line].map((cell, x) => {
          const on = Math.min(1, Math.max(0, lit * (rows + 3) - (rows - y)) / 2);
          return cell === "#" && on > 0 ? <circle key={`${x}-${y}`} cx={x + 0.5} cy={y + 0.5} r={0.36 * on} /> : null;
        }),
      )}
    </svg>
  );
}
