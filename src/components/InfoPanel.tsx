import type { ReactNode } from "react";
import { SUN, fmtInt, type Body } from "../data/bodies";

export type Selection = { kind: "sun" } | { kind: "planet"; body: Body };

interface Props {
  sel: Selection;
  onClose: () => void;
  onFollow: () => void;
}

const ic = "h-4 w-4 shrink-0";

const IconDiameter = () => (
  <svg className={ic} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
    <path d="M4 9V5h4M20 15v4h-4M4 5l16 14" />
  </svg>
);
const IconDistance = () => (
  <svg className={ic} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
    <circle cx="12" cy="12" r="3.2" />
    <path d="M20.3 8.5c1.8 1 2.7 2.2 2.7 3.5 0 2.8-4.9 5-11 5S1 14.8 1 12c0-1.3.9-2.5 2.7-3.5" transform="translate(0 0) scale(0.92) translate(1 1)" />
  </svg>
);
const IconOrbit = () => (
  <svg className={ic} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
    <circle cx="12" cy="12" r="8.5" />
    <path d="M12 12l5.5-5.5" />
    <circle cx="12" cy="12" r="1.4" fill="currentColor" stroke="none" />
  </svg>
);
const IconSpin = () => (
  <svg className={ic} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d="M20 12a8 8 0 1 1-2.3-5.6M20 3v4h-4" />
  </svg>
);
const IconMoon = () => (
  <svg className={ic} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d="M20 13.5A8.5 8.5 0 0 1 10.5 4 8.5 8.5 0 1 0 20 13.5z" />
  </svg>
);
const IconTemp = () => (
  <svg className={ic} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
    <path d="M10 4a2 2 0 1 1 4 0v9.3a4.5 4.5 0 1 1-4 0z" />
    <circle cx="12" cy="17" r="1.6" fill="currentColor" stroke="none" />
  </svg>
);

function Row({ icon, label, value }: { icon: ReactNode; label: string; value: string }) {
  return (
    <div className="flex items-center gap-3 rounded-lg px-2 py-2 transition-colors hover:bg-white/[0.04]">
      <span className="flex h-8 w-8 items-center justify-center rounded-md bg-white/[0.06] text-[#aab6dd]">
        {icon}
      </span>
      <div className="min-w-0">
        <div className="text-[10.5px] font-medium uppercase tracking-[0.14em] text-[#7d88ad]">{label}</div>
        <div className="text-sm font-semibold leading-snug text-[#eef1fb]">{value}</div>
      </div>
    </div>
  );
}

export default function InfoPanel({ sel, onClose, onFollow }: Props) {
  const isSun = sel.kind === "sun";
  const b = isSun ? null : sel.body;
  const name = isSun ? SUN.name : b!.name;
  const type = isSun ? SUN.type : b!.type;
  const color = isSun ? SUN.color : b!.color;
  const light = isSun ? SUN.light : b!.light;
  const dark = isSun ? SUN.dark : b!.dark;

  const earthRatio = b ? b.diameter / 12756 : 109;
  const barPct = b ? Math.sqrt(b.diameter / 142984) * 100 : 100;
  const barNote = b
    ? earthRatio >= 1
        ? `в ${earthRatio.toLocaleString("ru-RU", { maximumFractionDigits: 1 })} раз(а) больше Земли`
        : `${earthRatio.toLocaleString("ru-RU", { maximumFractionDigits: 2 })} диаметра Земли`
    : "в 109 раз больше Земли";

  return (
    <aside
      className="anim-rise absolute inset-x-2 bottom-[104px] z-30 max-h-[52vh] overflow-hidden rounded-xl border border-white/10 bg-[#0a0f22]/95 shadow-[0_24px_70px_rgba(0,0,0,0.55)] backdrop-blur-md md:inset-x-auto md:bottom-24 md:right-4 md:top-4 md:max-h-none md:w-[344px]"
      role="dialog"
      aria-label={`Информация: ${name}`}
    >
      <div className="slim-scroll h-full overflow-y-auto p-4 md:p-5">
        {/* шапка */}
        <div className="flex items-start gap-4">
          <div className="relative h-16 w-16 shrink-0">
            <div
              className="h-16 w-16 rounded-full"
              style={{
                background: `radial-gradient(circle at 32% 30%, ${light}, ${color} 52%, ${dark})`,
                boxShadow: `0 0 26px ${color}55, inset -6px -6px 14px rgba(0,0,0,0.35)`,
              }}
            />
            {b?.rings && (
              <div
                className="pointer-events-none absolute left-1/2 top-1/2 h-[46%] w-[150%] -translate-x-1/2 -translate-y-1/2 rounded-[50%] border-2"
                style={{ borderColor: `${b.color}aa`, transform: "translate(-50%,-50%) rotate(-24deg)" }}
              />
            )}
          </div>
          <div className="min-w-0 pt-0.5">
            <div
              className="font-display text-[22px] font-bold leading-tight"
              style={{ textShadow: `0 0 24px ${color}66` }}
            >
              {name}
            </div>
            <div className="mt-1 inline-block rounded-full border px-2.5 py-0.5 text-[10.5px] font-semibold uppercase tracking-[0.12em] text-[#b9c2de]"
              style={{ borderColor: `${color}55`, background: `color-mix(in srgb, ${color} 10%, transparent)` }}
            >
              {type}
            </div>
          </div>
          <button
            onClick={onClose}
            aria-label="Закрыть"
            className="ml-auto -mr-1 -mt-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-[#7d88ad] transition hover:bg-white/[0.07] hover:text-white"
          >
            <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
              <path d="M6 6l12 12M18 6L6 18" />
            </svg>
          </button>
        </div>

        {/* характеристики */}
        <div className="mt-4 space-y-0.5">
          {isSun ? (
            <>
              <Row icon={<IconDiameter />} label="Диаметр" value={`${fmtInt(SUN.diameter)} км`} />
              <Row icon={<IconTemp />} label="Температура поверхности" value={SUN.tempLabel} />
              <Row icon={<IconTemp />} label="Температура ядра" value={SUN.coreTemp} />
              <Row icon={<IconOrbit />} label="Масса" value={SUN.massShare} />
              <Row icon={<IconSpin />} label="Возраст" value={SUN.age} />
              <Row icon={<IconDistance />} label="Расстояние до Земли" value="149,6 млн км · 1 а.е." />
            </>
          ) : (
            <>
              <Row icon={<IconDiameter />} label="Диаметр" value={`${fmtInt(b!.diameter)} км`} />
              <Row icon={<IconDistance />} label="Расстояние от Солнца" value={`${b!.distanceMkm} млн км · ${b!.au} а.е.`} />
              <Row icon={<IconOrbit />} label="Орбитальный период" value={b!.periodLabel} />
              <Row icon={<IconSpin />} label="Сутки (оборот вокруг оси)" value={b!.rotationLabel} />
              <Row icon={<IconMoon />} label="Спутники" value={String(b!.moons)} />
              <Row icon={<IconTemp />} label="Температура" value={b!.tempLabel} />
            </>
          )}
        </div>

        {/* сравнение размеров */}
        <div className="mt-4 rounded-lg border border-white/[0.07] bg-white/[0.03] p-3">
          <div className="flex items-baseline justify-between gap-2">
            <span className="text-[10.5px] font-medium uppercase tracking-[0.14em] text-[#7d88ad]">
              {isSun ? "Масштаб" : "Размер среди планет"}
            </span>
            <span className="tabular text-[11px] font-semibold" style={{ color: light }}>
              {barNote}
            </span>
          </div>
          <div className="mt-2 h-2 overflow-hidden rounded-full bg-white/[0.08]">
            <div
              className="h-full rounded-full transition-[width] duration-700 ease-out"
              style={{
                width: `${barPct}%`,
                background: `linear-gradient(90deg, ${dark}, ${color} 60%, ${light})`,
              }}
            />
          </div>
          <div className="mt-1.5 flex justify-between text-[10px] text-[#5d6890]">
            <span>Меркурий</span>
            <span>Юпитер — максимум</span>
          </div>
        </div>

        {/* факт */}
        <div
          className="mt-4 rounded-r-lg border-l-2 p-3 text-[13px] leading-relaxed text-[#cfd7ee]"
          style={{
            borderColor: color,
            background: `color-mix(in srgb, ${color} 8%, transparent)`,
          }}
        >
          <span className="font-display text-[10px] font-semibold uppercase tracking-[0.16em]" style={{ color: light }}>
            Знаете ли вы?
          </span>
          <p className="mt-1">{isSun ? SUN.fact : b!.fact}</p>
        </div>

        {/* действия */}
        <div className="mt-4 flex gap-2">
          <button
            onClick={onFollow}
            className="flex-1 rounded-lg px-3 py-2.5 text-sm font-bold text-[#241300] transition hover:brightness-110 active:scale-[0.98]"
            style={{ background: `linear-gradient(135deg, ${light}, ${color})`, boxShadow: `0 6px 20px ${color}44` }}
          >
            {isSun ? "Приблизить Солнце" : "Следить за планетой"}
          </button>
          <button
            onClick={onClose}
            className="rounded-lg border border-white/15 px-3 py-2.5 text-sm font-semibold text-[#b9c2de] transition hover:bg-white/[0.06] hover:text-white active:scale-[0.98]"
          >
            Вся система
          </button>
        </div>
      </div>
    </aside>
  );
}
