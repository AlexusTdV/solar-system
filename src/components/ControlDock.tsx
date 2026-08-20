interface Props {
  playing: boolean;
  speed: number;
  showOrbits: boolean;
  showLabels: boolean;
  onTogglePlay: () => void;
  onSpeed: (v: number) => void;
  onToggleOrbits: () => void;
  onToggleLabels: () => void;
  onZoomIn: () => void;
  onZoomOut: () => void;
  onOverview: () => void;
}

export const SPEEDS = [0.5, 1, 2, 5, 10];

const chip =
  "flex items-center gap-1.5 rounded-xl border border-white/10 bg-[#0a0f22]/90 px-2 py-1.5 shadow-[0_10px_30px_rgba(0,0,0,0.4)] backdrop-blur-md";

export default function ControlDock({
  playing,
  speed,
  showOrbits,
  showLabels,
  onTogglePlay,
  onSpeed,
  onToggleOrbits,
  onToggleLabels,
  onZoomIn,
  onZoomOut,
  onOverview,
}: Props) {
  return (
    <div className="pointer-events-none absolute inset-x-0 bottom-3 z-20 flex flex-col items-center gap-2 px-2">
      <p className="hidden text-[11px] text-[#67729a] md:block">
        Клик по планете — карточка · колесо мыши — масштаб · перетаскивание — перемещение ·
        <span className="text-[#8b96bd]"> пробел</span> — пауза · <span className="text-[#8b96bd]">1–8</span> — планеты ·
        <span className="text-[#8b96bd]"> Esc</span> — обзор
      </p>

      <div className="pointer-events-auto flex max-w-[97vw] flex-wrap items-center justify-center gap-2">
        {/* транспорт */}
        <div className={chip}>
          <button
            onClick={onTogglePlay}
            aria-label={playing ? "Пауза" : "Воспроизвести"}
            className="relative flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-[#ffd98a] to-[#ff9a2e] text-[#2a1600] shadow-[0_4px_18px_rgba(255,171,63,0.4)] transition hover:brightness-110 active:scale-95"
          >
            {playing && <span className="live-dot absolute inset-0 rounded-full text-[#ffab3f]" />}
            {playing ? (
              <svg className="relative h-4 w-4" viewBox="0 0 24 24" fill="currentColor">
                <rect x="6" y="5" width="4.4" height="14" rx="1.2" />
                <rect x="13.6" y="5" width="4.4" height="14" rx="1.2" />
              </svg>
            ) : (
              <svg className="relative ml-0.5 h-4 w-4" viewBox="0 0 24 24" fill="currentColor">
                <path d="M8 5.5v13a1 1 0 0 0 1.53.85l10-6.5a1 1 0 0 0 0-1.7l-10-6.5A1 1 0 0 0 8 5.5z" />
              </svg>
            )}
          </button>

          <div className="flex items-center overflow-hidden rounded-lg bg-white/[0.05] p-0.5">
            {SPEEDS.map((v) => (
              <button
                key={v}
                onClick={() => onSpeed(v)}
                className={`tabular rounded-md px-2.5 py-1.5 text-xs font-bold transition active:scale-95 ${
                  speed === v
                    ? "bg-[#ffab3f] text-[#2a1600] shadow-[0_2px_10px_rgba(255,171,63,0.35)]"
                    : "text-[#aab6dd] hover:bg-white/[0.06] hover:text-white"
                }`}
              >
                ×{v}
              </button>
            ))}
          </div>

          <span className="tabular hidden pl-1 pr-1 text-[11px] font-medium text-[#7d88ad] sm:block">
            1 с ≈ {Math.round(30 * speed)} сут
          </span>
        </div>

        {/* камера */}
        <div className={chip}>
          <button
            onClick={onZoomOut}
            aria-label="Отдалить"
            className="flex h-8 w-8 items-center justify-center rounded-lg text-[#aab6dd] transition hover:bg-white/[0.07] hover:text-white active:scale-90"
          >
            <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
              <path d="M5 12h14" />
            </svg>
          </button>
          <button
            onClick={onOverview}
            className="flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-bold text-[#ffd98a] transition hover:bg-white/[0.06] active:scale-95"
          >
            <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
              <circle cx="12" cy="12" r="2.6" />
              <path d="M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3" />
            </svg>
            Обзор
          </button>
          <button
            onClick={onZoomIn}
            aria-label="Приблизить"
            className="flex h-8 w-8 items-center justify-center rounded-lg text-[#aab6dd] transition hover:bg-white/[0.07] hover:text-white active:scale-90"
          >
            <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
              <path d="M12 5v14M5 12h14" />
            </svg>
          </button>
        </div>

        {/* слои */}
        <div className={chip}>
          <button
            onClick={onToggleOrbits}
            className={`flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-bold transition active:scale-95 ${
              showOrbits ? "bg-white/[0.08] text-white" : "text-[#7d88ad] hover:text-[#c6cfe9]"
            }`}
          >
            <span className={`h-1.5 w-1.5 rounded-full ${showOrbits ? "bg-[#8fb7ff]" : "bg-[#3a4364]"}`} />
            Орбиты
          </button>
          <button
            onClick={onToggleLabels}
            className={`flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-bold transition active:scale-95 ${
              showLabels ? "bg-white/[0.08] text-white" : "text-[#7d88ad] hover:text-[#c6cfe9]"
            }`}
          >
            <span className={`h-1.5 w-1.5 rounded-full ${showLabels ? "bg-[#8fb7ff]" : "bg-[#3a4364]"}`} />
            Подписи
          </button>
          <span className="hidden pr-1 text-[10px] text-[#5d6890] lg:block">масштаб условный</span>
        </div>
      </div>
    </div>
  );
}
