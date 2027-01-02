import { Body, formatNumber, PLANETS } from "../data/planets";

interface Props {
  body: Body | null;
  onClose: () => void;
  onSelect: (id: string) => void;
}

function Stat({ label, value, sub }: { label: string; value: string; sub?: string }) {
  return (
    <div className="border border-[var(--line)] bg-[#0a101f]/60 px-3 py-2.5">
      <div className="font-data text-[9.5px] uppercase tracking-[0.18em] text-[var(--dim)]">{label}</div>
      <div className="mt-1 text-[15px] font-semibold leading-tight text-[var(--text)]">{value}</div>
      {sub && <div className="font-data mt-0.5 text-[10.5px] text-[var(--dim)]">{sub}</div>}
    </div>
  );
}

export default function DetailsPanel({ body, onClose, onSelect }: Props) {
  if (!body) {
    return (
      <div className="rise-in pointer-events-auto flex h-full flex-col items-center justify-center border border-dashed border-[var(--line)] bg-[#070c18]/55 px-6 text-center backdrop-blur-[2px]">
        <svg viewBox="0 0 48 48" className="mb-4 h-14 w-14" fill="none" aria-hidden="true">
          <circle cx="24" cy="24" r="5" fill="#f2b83c" />
          <ellipse cx="24" cy="24" rx="19" ry="8.5" stroke="#8b98b8" strokeOpacity="0.5" strokeDasharray="3 4" transform="rotate(-18 24 24)" />
          <circle cx="39.5" cy="17.5" r="2.4" fill="#5b9be6" />
        </svg>
        <p className="font-display text-sm font-semibold tracking-wide text-[var(--text)]">No body in scope</p>
        <p className="mt-2 max-w-[220px] text-[12.5px] leading-relaxed text-[var(--dim)]">
          Click any planet on the map — or the Sun — to pull up its survey data.
        </p>
        <div className="mt-5 grid w-full grid-cols-4 gap-1.5">
          {PLANETS.map((p) => (
            <button
              key={p.id}
              onClick={() => onSelect(p.id)}
              title={p.name}
              className="group flex flex-col items-center gap-1.5 border border-[var(--line)] py-2 transition-colors hover:border-[#8b98b8]/60 hover:bg-[#0d1526]"
              aria-label={`Select ${p.name}`}
            >
              <span
                className="h-3 w-3 rounded-full transition-transform group-hover:scale-125"
                style={{ background: p.color, boxShadow: `0 0 8px ${p.color}88` }}
              />
              <span className="font-data text-[8.5px] tracking-wider text-[var(--dim)] group-hover:text-[var(--text)]">
                {p.name.slice(0, 3).toUpperCase()}
              </span>
            </button>
          ))}
        </div>
      </div>
    );
  }

  const isSun = body.id === "sun";
  const earthRatio = body.diameterKm / 12742;
  const barWidth = Math.min(100, (earthRatio / 10.97) * 100);
  const earthMark = (1 / 10.97) * 100;
  const lightMinutes = body.distanceMkm / 17.987; // million km → light-minutes

  const periodLabel = isSun
    ? "—"
    : body.orbitalPeriodDays < 1000
      ? `${formatNumber(Math.round(body.orbitalPeriodDays))} days`
      : `${formatNumber(Math.round(body.orbitalPeriodDays))} days`;
  const periodSub = isSun
    ? "planets orbit it"
    : `≈ ${(body.orbitalPeriodDays / 365.25).toFixed(1)} Earth years`;

  return (
    <div key={body.id} className="panel-in pointer-events-auto flex h-full flex-col overflow-hidden border border-[var(--line)] bg-[#070c18]/85 backdrop-blur-md">
      {/* header */}
      <div className="relative border-b border-[var(--line)] px-5 pb-4 pt-4" style={{ background: `linear-gradient(135deg, ${body.color}1f, transparent 55%)` }}>
        <button
          onClick={onClose}
          aria-label="Close details"
          className="absolute right-3 top-3 flex h-7 w-7 items-center justify-center border border-[var(--line)] text-[var(--dim)] transition-colors hover:border-[#8b98b8]/70 hover:text-[var(--text)]"
        >
          <svg viewBox="0 0 12 12" className="h-3 w-3" stroke="currentColor" strokeWidth="1.5" fill="none">
            <path d="M2 2l8 8M10 2l-8 8" />
          </svg>
        </button>
        <div className="font-data text-[9.5px] uppercase tracking-[0.22em]" style={{ color: body.accent }}>
          {isSun ? "System Primary" : `Body 0${PLANETS.findIndex((p) => p.id === body.id) + 1} · ${body.kind}`}
        </div>
        <div className="mt-1.5 flex items-center gap-3">
          <span
            className="inline-block h-8 w-8 shrink-0 rounded-full"
            style={{ background: `radial-gradient(circle at 34% 30%, ${body.colorLight}, ${body.color} 55%, ${body.colorDark})`, boxShadow: `0 0 18px ${body.color}66` }}
          />
          <h2 className="font-display text-[22px] font-bold leading-none tracking-wide text-[var(--text)]">{body.name}</h2>
        </div>
      </div>

      {/* scrollable body */}
      <div className="panel-scroll min-h-0 flex-1 overflow-y-auto px-5 py-4">
        <div className="fade-swap grid grid-cols-2 gap-2" key={`${body.id}-stats`}>
          <Stat label="Diameter" value={`${formatNumber(body.diameterKm)} km`} sub={`${earthRatio >= 1 ? earthRatio.toFixed(1) : earthRatio.toFixed(2)}× Earth`} />
          <Stat
            label="Dist. from Sun"
            value={isSun ? "0 km" : `${formatNumber(body.distanceMkm)} M km`}
            sub={isSun ? "center of system" : `${body.distanceAU} AU`}
          />
          <Stat label="Orbital period" value={periodLabel} sub={periodSub} />
          <Stat
            label="Day length"
            value={`${formatNumber(Math.abs(body.dayLengthHours))} h`}
            sub={body.retrograde ? "retrograde spin" : isSun ? "equatorial rotation" : "one full spin"}
          />
          <Stat label="Moons" value={String(body.moons)} sub={typeof body.moons === "number" ? "confirmed" : "in orbit"} />
          <Stat label="Mean temp" value={`${body.meanTempC}°C`} sub={isSun ? "photosphere" : "surface / cloud top"} />
        </div>

        {/* size comparison */}
        <div className="mt-5">
          <div className="flex items-baseline justify-between">
            <span className="font-data text-[9.5px] uppercase tracking-[0.2em] text-[var(--dim)]">Size vs. Jupiter</span>
            <span className="font-data text-[10.5px]" style={{ color: body.accent }}>
              {earthRatio >= 1 ? `${earthRatio.toFixed(1)}×` : `${earthRatio.toFixed(2)}×`} Earth
            </span>
          </div>
          <div className="relative mt-2 h-3 w-full overflow-hidden border border-[var(--line)] bg-[#0a101f]">
            <div
              className="h-full transition-all duration-700 ease-out"
              style={{
                width: `${isSun ? 100 : barWidth}%`,
                background: `linear-gradient(90deg, ${body.colorDark}, ${body.color}, ${body.colorLight})`,
              }}
            />
            {!isSun && (
              <div className="absolute top-0 h-full w-px bg-[#e7ecf8]/70" style={{ left: `${earthMark}%` }} title="Earth" />
            )}
          </div>
          <div className="mt-1 flex justify-between font-data text-[9px] tracking-wider text-[var(--dim)]">
            <span>{isSun ? "109× Earth — off the chart" : "0"}</span>
            {!isSun && <span>│ Earth</span>}
            <span>Jupiter</span>
          </div>
        </div>

        {/* sunlight travel */}
        {!isSun && (
          <div className="mt-4 flex items-center gap-2.5 border border-[var(--line)] bg-[#0a101f]/60 px-3 py-2.5">
            <svg viewBox="0 0 20 20" className="h-4 w-4 shrink-0" fill="none" aria-hidden="true">
              <circle cx="10" cy="10" r="3.2" fill="#f2b83c" />
              <g stroke="#f2b83c" strokeWidth="1.2" strokeLinecap="round">
                <path d="M10 2.5v2M10 15.5v2M2.5 10h2M15.5 10h2M4.7 4.7l1.4 1.4M13.9 13.9l1.4 1.4M15.3 4.7l-1.4 1.4M6.1 13.9l-1.4 1.4" />
              </g>
            </svg>
            <p className="text-[12px] leading-snug text-[var(--dim)]">
              Sunlight needs{" "}
              <span className="font-data text-[var(--text)]">
                {lightMinutes < 60 ? `${lightMinutes.toFixed(1)} min` : `${(lightMinutes / 60).toFixed(1)} h`}
              </span>{" "}
              to reach {body.name}.
            </p>
          </div>
        )}

        {/* fact */}
        <div className="mt-4 border-l-2 py-1 pl-3" style={{ borderColor: body.accent }}>
          <div className="font-data text-[9.5px] uppercase tracking-[0.2em] text-[var(--dim)]">Field note</div>
          <p className="mt-1.5 text-[13px] leading-relaxed text-[#c6d0e6]">{body.fact}</p>
        </div>
      </div>

      {/* footer nav */}
      {!isSun && (
        <div className="border-t border-[var(--line)] px-5 py-3">
          {(() => {
            const idx = PLANETS.findIndex((p) => p.id === body.id);
            const prev = PLANETS[(idx + PLANETS.length - 1) % PLANETS.length];
            const next = PLANETS[(idx + 1) % PLANETS.length];
            return (
              <div className="flex items-center justify-between">
                <button
                  onClick={() => onSelect(prev.id)}
                  className="group flex items-center gap-2 font-data text-[10.5px] tracking-wider text-[var(--dim)] transition-colors hover:text-[var(--text)]"
                >
                  <svg viewBox="0 0 8 10" className="h-2.5 w-2.5 transition-transform group-hover:-translate-x-0.5" fill="currentColor">
                    <path d="M7 0L0 5l7 5z" />
                  </svg>
                  {prev.name.toUpperCase()}
                </button>
                <button
                  onClick={() => onSelect(next.id)}
                  className="group flex items-center gap-2 font-data text-[10.5px] tracking-wider text-[var(--dim)] transition-colors hover:text-[var(--text)]"
                >
                  {next.name.toUpperCase()}
                  <svg viewBox="0 0 8 10" className="h-2.5 w-2.5 transition-transform group-hover:translate-x-0.5" fill="currentColor">
                    <path d="M1 0l7 5-7 5z" />
                  </svg>
                </button>
              </div>
            );
          })()}
        </div>
      )}
      {isSun && (
        <div className="border-t border-[var(--line)] px-5 py-3">
          <button
            onClick={() => onSelect(PLANETS[0].id)}
            className="group flex w-full items-center justify-center gap-2 font-data text-[10.5px] tracking-wider text-[var(--dim)] transition-colors hover:text-[var(--text)]"
          >
            SURVEY MERCURY — INNERMOST PLANET
            <svg viewBox="0 0 8 10" className="h-2.5 w-2.5 transition-transform group-hover:translate-x-0.5" fill="currentColor">
              <path d="M1 0l7 5-7 5z" />
            </svg>
          </button>
        </div>
      )}
    </div>
  );
}
