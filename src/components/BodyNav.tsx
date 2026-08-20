import { BODIES, SUN } from "../data/bodies";

interface Props {
  selectedId: string | null;
  hoveredId: string | null;
  onSelect: (id: string) => void;
}

export default function BodyNav({ selectedId, hoveredId, onSelect }: Props) {
  const items = [
    { id: SUN.id, name: SUN.name, sub: "звезда", color: SUN.color },
    ...BODIES.map((b) => ({ id: b.id, name: b.name, sub: `${b.au} а.е.`, color: b.color })),
  ];

  return (
    <nav
      aria-label="Небесные тела"
      className="absolute left-0 right-0 top-[116px] z-10 flex gap-1.5 overflow-x-auto px-3 pb-1 [scrollbar-width:none] md:left-5 md:right-auto md:top-[124px] md:w-[196px] md:flex-col md:gap-1 md:overflow-visible md:px-0 md:pb-0"
    >
      {items.map((it, i) => {
        const active = selectedId === it.id;
        const hovered = hoveredId === it.id;
        return (
          <button
            key={it.id}
            onClick={() => onSelect(it.id)}
            className={`anim-rise group flex shrink-0 items-center gap-2.5 rounded-lg border px-2.5 py-1.5 text-left transition-all duration-200 md:w-full ${
              active
                ? "border-white/15 bg-white/[0.07]"
                : "border-transparent hover:border-white/10 hover:bg-white/[0.04] md:hover:translate-x-1"
            } ${hovered && !active ? "border-white/10 bg-white/[0.05]" : ""}`}
            style={{ animationDelay: `${120 + i * 45}ms` }}
          >
            <span
              className="h-2.5 w-2.5 shrink-0 rounded-full transition-transform duration-200 group-hover:scale-125"
              style={{
                background: `radial-gradient(circle at 35% 35%, ${it.color}, ${it.color}88)`,
                boxShadow: active || hovered ? `0 0 10px ${it.color}` : `0 0 5px ${it.color}66`,
              }}
            />
            <span
              className={`text-[13px] font-semibold leading-none transition-colors ${
                active ? "text-white" : "text-[#aab6dd] group-hover:text-white"
              }`}
            >
              {it.name}
            </span>
            <span className="tabular ml-auto hidden pl-2 text-[10.5px] text-[#5d6890] md:block">{it.sub}</span>
            {active && (
              <span className="ml-auto h-1.5 w-1.5 rounded-full md:hidden" style={{ background: it.color }} />
            )}
          </button>
        );
      })}
    </nav>
  );
}
