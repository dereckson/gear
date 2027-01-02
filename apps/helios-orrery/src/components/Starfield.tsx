import { memo, useMemo } from "react";

function mulberry32(a: number) {
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

interface StarSpec {
  left: number;
  top: number;
  size: number;
  o: number;
  d: number;
  dl: number;
}

const Starfield = memo(function Starfield() {
  const stars = useMemo<StarSpec[]>(() => {
    const rnd = mulberry32(20261);
    return Array.from({ length: 130 }, () => ({
      left: rnd() * 100,
      top: rnd() * 100,
      size: 0.8 + rnd() * 1.8,
      o: 0.15 + rnd() * 0.7,
      d: 2.5 + rnd() * 5.5,
      dl: rnd() * 6,
    }));
  }, []);

  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
      {/* deep-space wash */}
      <div
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(120% 90% at 50% 42%, #0b1328 0%, #070c1a 48%, #04060e 100%)",
        }}
      />
      {/* faint galactic band */}
      <div
        className="absolute -inset-x-1/4 top-1/2 h-[46vh] -translate-y-1/2 -rotate-[24deg]"
        style={{
          background:
            "linear-gradient(180deg, transparent, rgba(126,150,205,0.07) 42%, rgba(190,205,240,0.11) 50%, rgba(126,150,205,0.07) 58%, transparent)",
          filter: "blur(6px)",
        }}
      />
      {/* corner tints */}
      <div
        className="absolute -left-40 -top-40 h-[520px] w-[520px] rounded-full"
        style={{ background: "radial-gradient(circle, rgba(64,140,150,0.10), transparent 65%)" }}
      />
      <div
        className="absolute -bottom-48 -right-32 h-[560px] w-[560px] rounded-full"
        style={{ background: "radial-gradient(circle, rgba(226,140,52,0.09), transparent 65%)" }}
      />
      {stars.map((s, i) => (
        <span
          key={i}
          className="star"
          style={
            {
              left: `${s.left}%`,
              top: `${s.top}%`,
              width: `${s.size}px`,
              height: `${s.size}px`,
              "--o": s.o,
              "--d": `${s.d}s`,
              "--dl": `${s.dl}s`,
            } as React.CSSProperties
          }
        />
      ))}
      <span className="shoot" style={{ top: "12%", left: "8%", animationDelay: "4s" }} />
      <span className="shoot" style={{ top: "34%", left: "52%", animationDelay: "11.5s" }} />
      <div className="grain absolute inset-0" />
      {/* vignette */}
      <div
        className="absolute inset-0"
        style={{ background: "radial-gradient(90% 80% at 50% 45%, transparent 55%, rgba(2,4,10,0.6) 100%)" }}
      />
    </div>
  );
});

export default Starfield;
