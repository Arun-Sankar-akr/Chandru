import { useMemo } from "react";

// Soft blurred colour blobs + drifting petals. Pure CSS animation, no JS per frame.
const N = 14;

export default function HeroBackground() {
  const items = useMemo(
    () =>
      Array.from({ length: N }, (_, i) => ({
        left: (i * 37 + 6) % 96,
        size: 10 + ((i * 7) % 11),
        dur: 13 + ((i * 5) % 9),
        delay: -((i * 3.3) % 15),
        sway: 24 + ((i * 11) % 40),
        h: i % 3,
      })),
    []
  );
  return (
    <div className="hx-bg" aria-hidden="true">
      <i className="hx-blob b1" />
      <i className="hx-blob b2" />
      <i className="hx-blob b3" />
      {items.map((p, i) => (
        <b
          key={i}
          className={"hx-petal h" + p.h}
          style={{ left: p.left + "%", width: p.size, height: p.size, animationDuration: p.dur + "s", animationDelay: p.delay + "s", "--sway": p.sway + "px" }}
        />
      ))}
    </div>
  );
}