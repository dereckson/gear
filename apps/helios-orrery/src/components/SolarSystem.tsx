import { useState } from "react";
import { Body, PLANETS, SUN } from "../data/planets";

const C = 500;

interface Props {
  simDays: number;
  selectedId: string | null;
  onSelect: (id: string | null) => void;
  showOrbits: boolean;
  showLabels: boolean;
}

function position(b: Body, simDays: number) {
  const a = b.startAngle + (simDays / b.orbitalPeriodDays) * Math.PI * 2;
  return { x: C + b.orbitRadius * Math.cos(a), y: C - b.orbitRadius * Math.sin(a) };
}

export default function SolarSystem({ simDays, selectedId, onSelect, showOrbits, showLabels }: Props) {
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const hovered = PLANETS.find((p) => p.id === hoveredId) ?? null;
  const hoverPos = hovered ? position(hovered, simDays) : null;

  const select = (id: string) => onSelect(selectedId === id ? null : id);

  return (
    <svg
      viewBox="0 0 1000 1000"
      className="h-full w-full"
      preserveAspectRatio="xMidYMid meet"
      role="img"
      aria-label="Animated map of the solar system"
    >
      <defs>
        <radialGradient id="grad-sun" cx="42%" cy="38%" r="70%">
          <stop offset="0%" stopColor="#fffbe8" />
          <stop offset="38%" stopColor="#ffe08a" />
          <stop offset="72%" stopColor="#ffab33" />
          <stop offset="100%" stopColor="#ef6c14" />
        </radialGradient>
        <radialGradient id="sun-halo" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="rgba(255,196,90,0.55)" />
          <stop offset="55%" stopColor="rgba(255,150,50,0.18)" />
          <stop offset="100%" stopColor="rgba(255,140,40,0)" />
        </radialGradient>
        {PLANETS.map((p) => (
          <radialGradient key={p.id} id={`grad-${p.id}`} cx="36%" cy="30%" r="78%">
            <stop offset="0%" stopColor={p.colorLight} />
            <stop offset="52%" stopColor={p.color} />
            <stop offset="100%" stopColor={p.colorDark} />
          </radialGradient>
        ))}
        {PLANETS.filter((p) => ["earth", "jupiter", "saturn", "neptune", "mars"].includes(p.id)).map((p) => (
          <clipPath key={p.id} id={`clip-${p.id}`}>
            <circle cx={position(p, simDays).x} cy={position(p, simDays).y} r={p.sizeRadius} />
          </clipPath>
        ))}
      </defs>

      {/* click-away background */}
      <rect x="0" y="0" width="1000" height="1000" fill="transparent" onClick={() => onSelect(null)} />

      {/* orbit paths */}
      {PLANETS.map((p, i) => {
        const active = selectedId === p.id || hoveredId === p.id;
        return (
          <circle
            key={p.id}
            cx={C}
            cy={C}
            r={p.orbitRadius}
            fill="none"
            className="orbit-path orbit-in"
            style={{ animationDelay: `${i * 70}ms`, visibility: showOrbits ? "visible" : "hidden" }}
            stroke={active ? p.accent : "#7486ad"}
            strokeOpacity={active ? 0.85 : 0.26}
            strokeWidth={active ? 1.4 : 1}
            strokeDasharray={active ? "none" : "2 6"}
          />
        );
      })}

      {/* sun */}
      <g
        className="planet-node pop-in"
        style={{ animationDelay: "120ms" }}
        onClick={(e) => {
          e.stopPropagation();
          select("sun");
        }}
        onMouseEnter={() => setHoveredId("sun")}
        onMouseLeave={() => setHoveredId(null)}
        role="button"
        tabIndex={0}
        aria-label="The Sun — click for details"
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            select("sun");
          }
        }}
      >
        <circle className="sun-halo" cx={C} cy={C} r={88} fill="url(#sun-halo)" />
        <circle
          className="spin-slower"
          cx={C}
          cy={C}
          r={46}
          fill="none"
          stroke="#f2b83c"
          strokeOpacity={selectedId === "sun" ? 0.7 : 0.32}
          strokeWidth={1}
          strokeDasharray="3 9"
        />
        <circle cx={C} cy={C} r={SUN.sizeRadius} fill="url(#grad-sun)" className="planet-body" />
        <circle className="hit-ring" cx={C} cy={C} r={44} fill="transparent" stroke="transparent" strokeWidth={1.5} />
        {selectedId === "sun" && (
          <circle
            className="sel-ring"
            cx={C}
            cy={C}
            r={54}
            fill="none"
            stroke="#f2b83c"
            strokeWidth={1.3}
            strokeDasharray="5 6"
          />
        )}
        {showLabels && (
          <text
            x={C}
            y={C + SUN.sizeRadius + 26}
            textAnchor="middle"
            className="font-data"
            fontSize="13"
            letterSpacing="3"
            fill="#f2cd7e"
            paintOrder="stroke"
            stroke="#050811"
            strokeWidth="5"
          >
            SOL
          </text>
        )}
      </g>

      {/* planets */}
      {PLANETS.map((p, i) => {
        const { x, y } = position(p, simDays);
        const active = selectedId === p.id;
        const labelOn = showLabels || hoveredId === p.id || active;
        const r = p.sizeRadius;

        return (
          <g
            key={p.id}
            className="planet-node pop-in"
            style={{ animationDelay: `${350 + i * 85}ms` }}
            onClick={(e) => {
              e.stopPropagation();
              select(p.id);
            }}
            onMouseEnter={() => setHoveredId(p.id)}
            onMouseLeave={() => setHoveredId(null)}
            role="button"
            tabIndex={0}
            aria-label={`${p.name} — click for details`}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                select(p.id);
              }
            }}
          >
            {/* hit area */}
            <circle className="hit-ring" cx={x} cy={y} r={Math.max(r + 10, 15)} fill="transparent" stroke="transparent" strokeWidth={1.5} />

            {/* rings behind body */}
            {p.ring && (
              <g transform={`rotate(${p.ring.tilt} ${x} ${y})`}>
                <ellipse
                  cx={x}
                  cy={y}
                  rx={p.ring.rx}
                  ry={p.ring.ry}
                  fill="none"
                  stroke={p.ring.color}
                  strokeOpacity={p.id === "uranus" ? 0.3 : 0.4}
                  strokeWidth={p.id === "uranus" ? 1.6 : 5}
                />
              </g>
            )}

            {/* body */}
            <circle cx={x} cy={y} r={r} fill={`url(#grad-${p.id})`} className="planet-body" />

            {/* surface detail, clipped */}
            {p.id === "earth" && (
              <g clipPath={`url(#clip-${p.id})`}>
                <ellipse cx={x - 2.6} cy={y - 1.8} rx={3.4} ry={2.4} fill="#4d9e5f" opacity={0.9} transform={`rotate(-24 ${x - 2.6} ${y - 1.8})`} />
                <ellipse cx={x + 3.1} cy={y + 2.9} rx={2.7} ry={1.7} fill="#57a866" opacity={0.85} transform={`rotate(18 ${x + 3.1} ${y + 2.9})`} />
                <circle cx={x + 1.4} cy={y - 3.6} r={1.3} fill="#4d9e5f" opacity={0.8} />
                <ellipse cx={x} cy={y - r + 1.1} rx={4.6} ry={1.3} fill="#e8f2fb" opacity={0.55} />
              </g>
            )}
            {p.id === "jupiter" && (
              <g clipPath={`url(#clip-${p.id})`}>
                <rect x={x - r} y={y - 10} width={r * 2} height={4.2} fill="#8a5a2e" opacity={0.32} />
                <rect x={x - r} y={y - 3} width={r * 2} height={5} fill="#e8c99a" opacity={0.3} />
                <rect x={x - r} y={y + 5} width={r * 2} height={3.6} fill="#9c6a38" opacity={0.35} />
                <ellipse cx={x + 6} cy={y + 6.5} rx={4.6} ry={2.7} fill="#c2543a" opacity={0.85} />
              </g>
            )}
            {p.id === "saturn" && (
              <g clipPath={`url(#clip-${p.id})`}>
                <rect x={x - r} y={y - 8} width={r * 2} height={3.4} fill="#b08f4e" opacity={0.3} />
                <rect x={x - r} y={y + 1} width={r * 2} height={4.2} fill="#f0dcae" opacity={0.28} />
                <rect x={x - r} y={y + 8} width={r * 2} height={3} fill="#b08f4e" opacity={0.3} />
              </g>
            )}
            {p.id === "neptune" && (
              <g clipPath={`url(#clip-${p.id})`}>
                <ellipse cx={x - 2} cy={y + 2.4} rx={3.4} ry={2} fill="#22317e" opacity={0.7} />
                <rect x={x - r} y={y - 4.6} width={r * 2} height={1.6} fill="#b9c6f2" opacity={0.4} />
              </g>
            )}
            {p.id === "mars" && (
              <g clipPath={`url(#clip-${p.id})`}>
                <ellipse cx={x} cy={y - r + 1} rx={2.6} ry={1} fill="#f2e8e0" opacity={0.7} />
              </g>
            )}

            {/* rings in front of body */}
            {p.ring && p.id === "saturn" && (
              <g transform={`rotate(${p.ring.tilt} ${x} ${y})`}>
                <path
                  d={`M ${x - p.ring.rx} ${y} A ${p.ring.rx} ${p.ring.ry} 0 0 0 ${x + p.ring.rx} ${y}`}
                  fill="none"
                  stroke={p.ring.color}
                  strokeOpacity={0.85}
                  strokeWidth={5}
                />
                <path
                  d={`M ${x - p.ring.rx + 3} ${y} A ${p.ring.rx - 3} ${p.ring.ry - 1} 0 0 0 ${x + p.ring.rx - 3} ${y}`}
                  fill="none"
                  stroke="#fff3d0"
                  strokeOpacity={0.28}
                  strokeWidth={1.1}
                />
              </g>
            )}

            {/* Earth's moon */}
            {p.moon && (
              <>
                <circle cx={x} cy={y} r={p.moon.radius} fill="none" stroke="#8b98b8" strokeOpacity={0.25} strokeWidth={0.6} />
                <circle
                  cx={x + p.moon.radius * Math.cos((simDays / p.moon.periodDays) * Math.PI * 2)}
                  cy={y - p.moon.radius * Math.sin((simDays / p.moon.periodDays) * Math.PI * 2)}
                  r={p.moon.size}
                  fill="#c9cfdd"
                />
              </>
            )}

            {/* hover halo + selection ring */}
            {hoveredId === p.id && !active && (
              <circle cx={x} cy={y} r={r + 5.5} fill="none" stroke={p.accent} strokeOpacity={0.5} strokeWidth={1} />
            )}
            {active && (
              <circle
                className="sel-ring"
                cx={x}
                cy={y}
                r={r + 8}
                fill="none"
                stroke={p.accent}
                strokeWidth={1.3}
                strokeDasharray="5 6"
              />
            )}

            {/* label */}
            {labelOn && (
              <text
                x={x}
                y={y + r + (p.ring && p.id === "saturn" ? 24 : 19)}
                textAnchor="middle"
                className="font-data"
                fontSize="14"
                letterSpacing="3"
                fill={active ? p.accent : "#a9b7d6"}
                paintOrder="stroke"
                stroke="#050811"
                strokeWidth="5"
              >
                {p.name.toUpperCase()}
              </text>
            )}
          </g>
        );
      })}

      {/* hover tooltip */}
      {hovered && hoverPos && (
        <g pointerEvents="none" className="fade-swap">
          {(() => {
            const w = hovered.name.length * 9 + 84;
            const tx = Math.min(Math.max(hoverPos.x, w / 2 + 8), 1000 - w / 2 - 8);
            const gap = (hovered.ring && hovered.id === "saturn" ? 30 : 18) + hovered.sizeRadius;
            let top = hoverPos.y - gap - 30;
            if (top < 8) top = hoverPos.y + gap + 8;
            return (
              <>
                <rect
                  x={tx - w / 2}
                  y={top}
                  width={w}
                  height={24}
                  rx={4}
                  fill="#0b1120"
                  fillOpacity={0.94}
                  stroke={hovered.accent}
                  strokeOpacity={0.55}
                />
                <text
                  x={tx - w / 2 + 12}
                  y={top + 16.5}
                  className="font-data"
                  fontSize="13"
                  letterSpacing="2"
                  fill="#e7ecf8"
                >
                  {hovered.name.toUpperCase()}
                </text>
                <text
                  x={tx + w / 2 - 12}
                  y={top + 16.5}
                  textAnchor="end"
                  className="font-data"
                  fontSize="12.5"
                  fill={hovered.accent}
                >
                  {hovered.distanceAU > 0 ? `${hovered.distanceAU} AU` : "STAR"}
                </text>
              </>
            );
          })()}
        </g>
      )}
    </svg>
  );
}
