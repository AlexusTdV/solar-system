import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import SolarSystemCanvas, { type CanvasApi } from "./components/SolarSystemCanvas";
import InfoPanel, { type Selection } from "./components/InfoPanel";
import ControlDock from "./components/ControlDock";
import BodyNav from "./components/BodyNav";
import { BODIES } from "./data/bodies";

function formatElapsed(days: number) {
  const years = Math.floor(days / 365.25);
  const rest = Math.floor(days - years * 365.25);
  if (years <= 0) return `${Math.floor(days)} сут`;
  return `${years.toLocaleString("ru-RU")} г. ${rest} сут`;
}

export default function App() {
  const [playing, setPlaying] = useState(true);
  const [speed, setSpeed] = useState(1);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [showOrbits, setShowOrbits] = useState(true);
  const [showLabels, setShowLabels] = useState(false);
  const [focusNonce, setFocusNonce] = useState(0);
  const [elapsed, setElapsed] = useState(0);
  const api = useRef<CanvasApi>(null);

  const selection: Selection | null = useMemo(() => {
    if (selectedId === "sun") return { kind: "sun" };
    const body = BODIES.find((b) => b.id === selectedId);
    return body ? { kind: "planet", body } : null;
  }, [selectedId]);

  const select = useCallback((id: string | null) => {
    setSelectedId(id);
    if (id) setFocusNonce((n) => n + 1);
  }, []);

  const onElapsed = useCallback((d: number) => setElapsed(d), []);
  const onHover = useCallback((id: string | null) => setHoveredId(id), []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA") return;
      if (e.code === "Space") {
        if (tag === "BUTTON") return;
        e.preventDefault();
        setPlaying((p) => !p);
      } else if (e.key === "Escape") {
        setSelectedId(null);
      } else if (/^[0-8]$/.test(e.key)) {
        const n = Number(e.key);
        select(n === 0 ? "sun" : BODIES[n - 1].id);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [select]);

  return (
    <div className="fixed inset-0 overflow-hidden bg-[#04060f] font-[family-name:var(--font-body)]">
      <SolarSystemCanvas
        ref={api}
        playing={playing}
        speed={speed}
        selectedId={selectedId}
        showOrbits={showOrbits}
        showLabels={showLabels}
        focusNonce={focusNonce}
        onSelect={select}
        onHover={onHover}
        onElapsed={onElapsed}
      />

      {/* заголовок */}
      <header className="anim-rise pointer-events-none absolute left-3 top-3 z-20 md:left-5 md:top-4">
        <div className="text-[10px] font-bold uppercase tracking-[0.32em] text-[#ffab3f]">
          Интерактивная модель
        </div>
        <h1 className="font-display mt-1 text-[21px] font-bold leading-none text-[#f2f5ff] md:text-[26px]">
          Солнечная<span className="text-[#ffab3f]"> система</span>
        </h1>
        <div className="mt-2.5 inline-flex items-center gap-2.5 rounded-lg border border-white/10 bg-[#0a0f22]/85 py-1.5 pl-3 pr-3.5 shadow-lg backdrop-blur-md">
          <svg className="h-4 w-4 text-[#ffc25e]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
            <circle cx="12" cy="13" r="8" />
            <path d="M12 9v4l2.8 2M9.5 2.5h5" />
          </svg>
          <div className="leading-tight">
            <div className="text-[9.5px] font-semibold uppercase tracking-[0.18em] text-[#7d88ad]">
              Симуляция времени
            </div>
            <div className="tabular text-[13px] font-bold text-white">
              {formatElapsed(elapsed)}
              <span className="ml-2 inline-flex items-center gap-1 text-[10px] font-semibold">
                <span
                  className={`live-dot relative inline-block h-1.5 w-1.5 rounded-full ${
                    playing ? "bg-[#6ee7a0] text-[#6ee7a0]" : "bg-[#8b96bd] text-transparent"
                  }`}
                />
                <span className={playing ? "text-[#6ee7a0]" : "text-[#8b96bd]"}>
                  {playing ? "идёт время" : "пауза"}
                </span>
              </span>
            </div>
          </div>
        </div>
      </header>

      <BodyNav selectedId={selectedId} hoveredId={hoveredId} onSelect={(id) => select(id)} />

      {selection && (
        <InfoPanel
          key={selectedId}
          sel={selection}
          onClose={() => setSelectedId(null)}
          onFollow={() => setFocusNonce((n) => n + 1)}
        />
      )}

      <ControlDock
        playing={playing}
        speed={speed}
        showOrbits={showOrbits}
        showLabels={showLabels}
        onTogglePlay={() => setPlaying((p) => !p)}
        onSpeed={setSpeed}
        onToggleOrbits={() => setShowOrbits((v) => !v)}
        onToggleLabels={() => setShowLabels((v) => !v)}
        onZoomIn={() => api.current?.zoomBy(1.4)}
        onZoomOut={() => api.current?.zoomBy(1 / 1.4)}
        onOverview={() => setSelectedId(null)}
      />
    </div>
  );
}
