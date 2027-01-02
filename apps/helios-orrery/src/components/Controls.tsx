import { PLANETS, SPEEDS } from "../data/planets";

/* ---------------------------------- icons ---------------------------------- */

function PlayIcon() {
  return (
    <svg viewBox="0 0 14 14" className="ml-0.5 h-4 w-4" fill="currentColor" aria-hidden="true">
      <path d="M3 1.5l9 5.5-9 5.5z" />
    </svg>
  );
}
function PauseIcon() {
  return (
    <svg viewBox="0 0 14 14" className="h-4 w-4" fill="currentColor" aria-hidden="true">
      <path d="M3 2h3v10H3zM8 2h3v10H8z" />
    </svg>
  );
}
function ResetIcon() {
  return (
    <svg viewBox="0 0 16 16" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" aria-hidden="true">
      <path d="M3 8a5 5 0 1 0 1.7-3.75" />
      <path d="M4.5 1.5v3h3" strokeLinejoin="round" />
    </svg>
  );
}

/* ---------------------------- transport console ---------------------------- */

interface TransportProps {
  playing: boolean;
  speed: number;
  onTogglePlay: () => void;
  onSpeed: (s: number) => void;
  onReset: () => void;
}

export function TransportConsole({ playing, speed, onTogglePlay, onSpeed, onReset }: TransportProps) {
  return (
    <div className="rise-in pointer-events-auto flex items-center gap-2 border border-[var(--line)] bg-[#070c18]/85 px-2.5 py-2 backdrop-blur-md" style={{ animationDelay: "350ms" }}>
      <button
        onClick={onTogglePlay}
        aria-label={playing ? "Pause simulation" : "Play simulation"}
        title={playing ? "Pause (Space)" : "Play (Space)"}
        className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[var(--gold)] text-[#1a1204] shadow-[0_0_18px_rgba(242,184,60,0.35)] transition-transform hover:scale-105 active:scale-95"
      >
        {playing ? <PauseIcon /> : <PlayIcon />}
      </button>

      <div className="flex flex-col gap-1">
        <span className="font-data pl-0.5 text-[8.5px] uppercase tracking-[0.22em] text-[var(--dim)]">Warp speed</span>
        <div className="flex overflow-hidden border border-[var(--line)]">
          {SPEEDS.map((s, i) => (
            <button
              key={s}
              onClick={() => onSpeed(s)}
              aria-pressed={speed === s}
              className={`font-data px-2 py-1 text-[10.5px] transition-colors ${i > 0 ? "border-l border-[var(--line)]" : ""} ${
                speed === s
                  ? "bg-[var(--gold)] font-semibold text-[#1a1204]"
                  : "bg-transparent text-[var(--dim)] hover:bg-[#131b30] hover:text-[var(--text)]"
              }`}
            >
              {s < 1 ? "½" : s}×
            </button>
          ))}
        </div>
      </div>

      <button
        onClick={onReset}
        aria-label="Reset simulation clock"
        title="Reset epoch (T-0)"
        className="ml-1 flex h-8 w-8 items-center justify-center border border-[var(--line)] text-[var(--dim)] transition-colors hover:border-[#8b98b8]/70 hover:text-[var(--gold)] active:scale-95"
      >
        <ResetIcon />
      </button>
    </div>
  );
}

/* -------------------------------- planet dock ------------------------------ */

interface DockProps {
  selectedId: string | null;
  onSelect: (id: string) => void;
}

export function PlanetDock({ selectedId, onSelect }: DockProps) {
  return (
    <nav
      aria-label="Planets"
      className="rise-in pointer-events-auto no-scrollbar flex max-w-[94vw] items-center gap-1.5 overflow-x-auto border border-[var(--line)] bg-[#070c18]/85 px-2.5 py-2 backdrop-blur-md"
      style={{ animationDelay: "500ms" }}
    >
      <span className="font-data mr-1 hidden shrink-0 text-[8.5px] uppercase tracking-[0.22em] text-[var(--dim)] sm:inline">
        Survey
      </span>
      {PLANETS.map((p, i) => {
        const active = selectedId === p.id;
        return (
          <button
            key={p.id}
            onClick={() => onSelect(active ? "" : p.id)}
            aria-pressed={active}
            title={`${p.name} — ${p.distanceAU} AU`}
            className={`group flex shrink-0 items-center gap-2 border px-2.5 py-1.5 transition-all duration-200 ${
              active
                ? "-translate-y-0.5 border-transparent"
                : "border-transparent hover:-translate-y-0.5 hover:border-[var(--line)] hover:bg-[#0d1526]"
            }`}
            style={active ? { borderColor: p.accent, background: `${p.color}1a` } : undefined}
          >
            <span className="font-data text-[9px] text-[var(--dim)]">{String(i + 1).padStart(2, "0")}</span>
            <span
              className="h-2.5 w-2.5 rounded-full transition-transform group-hover:scale-125"
              style={{ background: p.color, boxShadow: `0 0 8px ${p.color}99` }}
            />
            <span
              className={`font-data text-[10.5px] tracking-wider transition-colors ${
                active ? "text-[var(--text)]" : "text-[var(--dim)] group-hover:text-[var(--text)]"
              }`}
            >
              {p.name.toUpperCase()}
            </span>
          </button>
        );
      })}
    </nav>
  );
}

/* -------------------------------- view toggles ----------------------------- */

interface ToggleProps {
  showOrbits: boolean;
  showLabels: boolean;
  onOrbits: () => void;
  onLabels: () => void;
}

export function ViewToggles({ showOrbits, showLabels, onOrbits, onLabels }: ToggleProps) {
  const Toggle = ({ on, label, onClick }: { on: boolean; label: string; onClick: () => void }) => (
    <button
      onClick={onClick}
      aria-pressed={on}
      className={`flex items-center gap-2 border px-2.5 py-1.5 transition-colors ${
        on ? "border-[var(--line)] bg-[#0d1526]" : "border-transparent hover:border-[var(--line)]"
      }`}
    >
      <span
        className={`led h-1.5 w-1.5 rounded-full ${on ? "bg-[var(--ice)] text-[var(--ice)]" : "bg-[#3a4763] text-transparent"}`}
        style={{ animationPlayState: on ? "running" : "paused" }}
      />
      <span className={`font-data text-[10px] uppercase tracking-[0.18em] ${on ? "text-[var(--text)]" : "text-[var(--dim)]"}`}>
        {label}
      </span>
    </button>
  );

  return (
    <div className="rise-in pointer-events-auto flex items-center gap-1 border border-[var(--line)] bg-[#070c18]/85 p-1 backdrop-blur-md" style={{ animationDelay: "350ms" }}>
      <Toggle on={showOrbits} label="Orbits" onClick={onOrbits} />
      <Toggle on={showLabels} label="Labels" onClick={onLabels} />
    </div>
  );
}
