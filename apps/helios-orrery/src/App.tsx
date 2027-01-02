import { useEffect, useRef, useState } from "react";
import Starfield from "./components/Starfield";
import SolarSystem from "./components/SolarSystem";
import DetailsPanel from "./components/DetailsPanel";
import { PlanetDock, TransportConsole, ViewToggles } from "./components/Controls";
import { BASE_DAYS_PER_SECOND, formatNumber, formatSimTime, PLANETS, SUN } from "./data/planets";

export default function App() {
  const [simDays, setSimDays] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [speed, setSpeed] = useState(1);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [showOrbits, setShowOrbits] = useState(true);
  const [showLabels, setShowLabels] = useState(false);

  const simRef = useRef(0);
  const playingRef = useRef(true);
  const speedRef = useRef(1);
  playingRef.current = playing;
  speedRef.current = speed;

  /* simulation clock */
  useEffect(() => {
    let raf = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.1);
      last = now;
      if (playingRef.current) {
        simRef.current += dt * BASE_DAYS_PER_SECOND * speedRef.current;
        setSimDays(simRef.current);
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  /* keyboard: space = play/pause, 1–8 = pick planet, esc = deselect */
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA") return;
      if (e.code === "Space" && tag !== "BUTTON") {
        e.preventDefault();
        setPlaying((p) => !p);
      } else if (e.key === "Escape") {
        setSelectedId(null);
      } else if (/^[1-8]$/.test(e.key)) {
        setSelectedId(PLANETS[Number(e.key) - 1].id);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const resetEpoch = () => {
    simRef.current = 0;
    setSimDays(0);
  };

  const handleSelect = (id: string | null) => setSelectedId(id || null);
  const selectedBody = selectedId === "sun" ? SUN : PLANETS.find((p) => p.id === selectedId) ?? null;

  return (
    <div className="relative flex h-full flex-col overflow-hidden">
      <Starfield />

      {/* ── mission header ─────────────────────────────── */}
      <header
        className="rise-in relative z-30 flex h-[52px] shrink-0 items-center justify-between border-b border-[var(--line)] bg-[#050811]/70 px-4 backdrop-blur-md"
        style={{ animationDelay: "80ms" }}
      >
        <div className="flex items-center gap-3">
          <svg viewBox="0 0 32 32" className="h-7 w-7" fill="none" aria-hidden="true">
            <circle cx="16" cy="16" r="4.5" fill="#f2b83c" />
            <ellipse cx="16" cy="16" rx="13.5" ry="6" stroke="#8b98b8" strokeOpacity="0.7" strokeDasharray="2.5 3" transform="rotate(-20 16 16)" />
            <circle cx="27" cy="10.5" r="2" fill="#5b9be6" />
            <circle cx="6.5" cy="21.5" r="1.4" fill="#e06b3d" />
          </svg>
          <div className="leading-none">
            <div className="font-display text-[15px] font-bold tracking-[0.08em] text-[var(--text)]">
              HELIOS<span className="text-[var(--gold)]">·</span>ORRERY
            </div>
            <div className="font-data mt-1 text-[8.5px] uppercase tracking-[0.28em] text-[var(--dim)]">
              Interactive solar system · 8 bodies
            </div>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <div className="hidden text-right sm:block">
            <div className="font-data text-[8.5px] uppercase tracking-[0.24em] text-[var(--dim)]">Mission clock</div>
            <div className="font-data mt-0.5 text-[13px] font-medium tracking-wider text-[var(--gold-soft)]">
              T+{formatSimTime(simDays)}
              <span className="ml-2 text-[10.5px] text-[var(--dim)]">{formatNumber(Math.floor(simDays))} d</span>
            </div>
          </div>
          <div
            className={`flex items-center gap-2 border px-2.5 py-1.5 ${
              playing ? "border-[#2c5c46]/70" : "border-[#6b5324]/70"
            }`}
            title={playing ? "Simulation running" : "Simulation paused"}
          >
            <span
              className={`led h-1.5 w-1.5 rounded-full ${playing ? "bg-[#46d394] text-[#46d394]" : "bg-[var(--gold)] text-[var(--gold)]"}`}
              style={{ animationPlayState: playing ? "running" : "paused" }}
            />
            <span className={`font-data text-[9.5px] tracking-[0.2em] ${playing ? "text-[#46d394]" : "text-[var(--gold)]"}`}>
              {playing ? "RUNNING" : "HOLD"}
            </span>
          </div>
        </div>
      </header>

      {/* ── stage ──────────────────────────────────────── */}
      <main className="relative min-h-0 flex-1">
        <SolarSystem
          simDays={simDays}
          selectedId={selectedId}
          onSelect={handleSelect}
          showOrbits={showOrbits}
          showLabels={showLabels}
        />

        {/* view toggles */}
        <div className="absolute left-3 top-3 z-20">
          <ViewToggles
            showOrbits={showOrbits}
            showLabels={showLabels}
            onOrbits={() => setShowOrbits((v) => !v)}
            onLabels={() => setShowLabels((v) => !v)}
          />
        </div>

        {/* transport */}
        <div className="absolute right-3 top-3 z-20">
          <TransportConsole
            playing={playing}
            speed={speed}
            onTogglePlay={() => setPlaying((p) => !p)}
            onSpeed={setSpeed}
            onReset={resetEpoch}
          />
        </div>

        {/* details — desktop */}
        <div className="pointer-events-none absolute bottom-3 right-3 top-[96px] z-20 hidden w-[344px] md:block">
          <DetailsPanel body={selectedBody} onClose={() => setSelectedId(null)} onSelect={handleSelect} />
        </div>

        {/* details — mobile sheet */}
        {selectedBody && (
          <div className="pointer-events-none absolute inset-x-2 bottom-[86px] z-30 h-[44%] max-h-[380px] md:hidden">
            <DetailsPanel body={selectedBody} onClose={() => setSelectedId(null)} onSelect={handleSelect} />
          </div>
        )}

        {/* scale note */}
        <div className="pointer-events-none absolute bottom-3 left-3 z-10 hidden flex-col gap-1 lg:flex">
          <span className="font-data text-[9px] uppercase tracking-[0.2em] text-[var(--dim)]/80">
            Orbits compressed · sizes enlarged
          </span>
          <span className="font-data text-[9px] uppercase tracking-[0.2em] text-[var(--dim)]/80">
            Click a body · Space = pause · 1–8 = jump
          </span>
        </div>

        {/* planet dock */}
        <div className="pointer-events-none absolute bottom-3 left-1/2 z-20 -translate-x-1/2">
          <PlanetDock selectedId={selectedId} onSelect={handleSelect} />
        </div>
      </main>
    </div>
  );
}
