import { forwardRef, useEffect, useImperativeHandle, useRef } from "react";
import { BODIES, MAX_ORBIT, SUN_RADIUS, bodyPos, type Body } from "../data/bodies";

const TAU = Math.PI * 2;
const BASE_DPS = 30;

export interface CanvasApi {
  zoomBy: (factor: number) => void;
}

interface Props {
  playing: boolean;
  speed: number;
  selectedId: string | null;
  showOrbits: boolean;
  showLabels: boolean;
  focusNonce: number;
  onSelect: (id: string | null) => void;
  onHover: (id: string | null) => void;
  onElapsed: (days: number) => void;
}

interface Star {
  x: number;
  y: number;
  r: number;
  base: number;
  phase: number;
  speed: number;
  tint: string;
}

interface Rock {
  orbit: number;
  angle0: number;
  period: number;
  size: number;
  alpha: number;
}

interface Sim {
  cam: { x: number; y: number; zoom: number };
  tCam: { x: number; y: number; zoom: number };
  followId: string | null;
  elapsed: number;
  stars: Star[];
  belt: Rock[];
  shoot: { x: number; y: number; vx: number; vy: number; life: number; max: number } | null;
  shootIn: number;
  hover: string | null;
  drag: { px: number; py: number; cx: number; cy: number; moved: boolean } | null;
  t: number;
  fit: number;
  w: number;
  h: number;
  dpr: number;
  lastEmit: number;
}

const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));

function makeBelt(): Rock[] {
  const arr: Rock[] = [];
  for (let i = 0; i < 260; i++) {
    arr.push({
      orbit: 150 + Math.pow(Math.random(), 1.15) * 22,
      angle0: Math.random() * TAU,
      period: 1300 + Math.random() * 1400,
      size: 0.5 + Math.random() * 1.1,
      alpha: 0.14 + Math.random() * 0.42,
    });
  }
  return arr;
}

function makeStars(w: number, h: number): Star[] {
  const n = clamp(Math.round((w * h) / 2600), 140, 460);
  const tints = ["#cdd8f6", "#cdd8f6", "#cdd8f6", "#ffe9c4", "#a9c3ff"];
  const arr: Star[] = [];
  for (let i = 0; i < n; i++) {
    arr.push({
      x: Math.random() * w,
      y: Math.random() * h,
      r: 0.3 + Math.random() * 1.15,
      base: 0.2 + Math.random() * 0.6,
      phase: Math.random() * TAU,
      speed: 0.4 + Math.random() * 1.6,
      tint: tints[(Math.random() * tints.length) | 0],
    });
  }
  return arr;
}

const SolarSystemCanvas = forwardRef<CanvasApi, Props>(function SolarSystemCanvas(props, ref) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const propsRef = useRef(props);
  propsRef.current = props;

  const sim = useRef<Sim>({
    cam: { x: 0, y: 0, zoom: 0.4 },
    tCam: { x: 0, y: 0, zoom: 1 },
    followId: null,
    elapsed: 0,
    stars: [],
    belt: makeBelt(),
    shoot: null,
    shootIn: 5,
    hover: null,
    drag: null,
    t: 0,
    fit: 1,
    w: 0,
    h: 0,
    dpr: 1,
    lastEmit: 0,
  });

  useImperativeHandle(ref, () => ({
    zoomBy(factor: number) {
      const s = sim.current;
      const nz = clamp(s.tCam.zoom * factor, s.fit * 0.55, s.fit * 34);
      s.cam.zoom = s.tCam.zoom = nz;
    },
  }));

  /* перефокусировка камеры при смене выбора */
  useEffect(() => {
    const s = sim.current;
    const id = props.selectedId;
    if (!id) {
      s.followId = null;
      s.tCam.x = 0;
      s.tCam.y = 0;
      s.tCam.zoom = s.fit;
    } else if (id === "sun") {
      s.followId = null;
      s.tCam.x = 0;
      s.tCam.y = 0;
      s.tCam.zoom = clamp(s.fit * 2.6, 0.8, s.fit * 34);
    } else {
      const b = BODIES.find((p) => p.id === id);
      if (!b) return;
      s.followId = b.id;
      const minDim = Math.min(s.w || 900, s.h || 700);
      s.tCam.zoom = clamp((minDim * 0.5) / b.orbitR, s.fit * 1.7, s.fit * 14);
      const p = bodyPos(b, s.elapsed);
      s.tCam.x = p.x;
      s.tCam.y = p.y;
    }
  }, [props.selectedId, props.focusNonce]);

  useEffect(() => {
    const canvas = canvasRef.current!;
    const ctx = canvas.getContext("2d")!;
    const s = sim.current;
    let raf = 0;
    let last = performance.now();

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      s.w = rect.width;
      s.h = rect.height;
      s.dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(rect.width * s.dpr);
      canvas.height = Math.round(rect.height * s.dpr);
      s.fit = (Math.min(s.w, s.h) / 2 - 26) / (MAX_ORBIT + 22);
      s.stars = makeStars(s.w, s.h);
      if (!propsRef.current.selectedId) {
        s.tCam.x = 0;
        s.tCam.y = 0;
        s.tCam.zoom = s.fit;
      }
    };
    resize();
    if (s.cam.zoom <= 0.001) s.cam.zoom = s.fit * 0.5;
    window.addEventListener("resize", resize);

    const toScreen = (wx: number, wy: number) => ({
      x: s.w / 2 + (wx - s.cam.x) * s.cam.zoom,
      y: s.h / 2 + (wy - s.cam.y) * s.cam.zoom,
    });

    const bodyAt = (mx: number, my: number): string | null => {
      let best: string | null = null;
      let bestD = Infinity;
      for (const b of BODIES) {
        const p = bodyPos(b, s.elapsed);
        const sp = toScreen(p.x, p.y);
        const d = Math.hypot(mx - sp.x, my - sp.y);
        const hit = Math.max(b.radius * s.cam.zoom + 5, 12);
        if (d < hit && d < bestD) {
          best = b.id;
          bestD = d;
        }
      }
      const ss = toScreen(0, 0);
      const dSun = Math.hypot(mx - ss.x, my - ss.y);
      if (dSun < Math.max(SUN_RADIUS * s.cam.zoom + 5, 14) && dSun < bestD) best = "sun";
      return best;
    };

    /* --- указатель: панорамирование, клики, наведение --- */
    const onDown = (e: PointerEvent) => {
      if (e.pointerType === "mouse" && e.button !== 0) return;
      canvas.setPointerCapture(e.pointerId);
      s.drag = { px: e.clientX, py: e.clientY, cx: s.cam.x, cy: s.cam.y, moved: false };
    };
    const onMove = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      const mx = e.clientX - rect.left;
      const my = e.clientY - rect.top;
      if (s.drag) {
        const dx = e.clientX - s.drag.px;
        const dy = e.clientY - s.drag.py;
        if (Math.hypot(dx, dy) > 4) s.drag.moved = true;
        if (s.drag.moved) {
          s.followId = null;
          s.cam.x = s.tCam.x = s.drag.cx - dx / s.cam.zoom;
          s.cam.y = s.tCam.y = s.drag.cy - dy / s.cam.zoom;
          canvas.style.cursor = "grabbing";
        }
        return;
      }
      const h = bodyAt(mx, my);
      if (h !== s.hover) {
        s.hover = h;
        propsRef.current.onHover(h);
      }
      canvas.style.cursor = h ? "pointer" : "grab";
    };
    const onUp = (e: PointerEvent) => {
      if (!s.drag) return;
      const wasClick = !s.drag.moved;
      s.drag = null;
      canvas.style.cursor = s.hover ? "pointer" : "grab";
      if (wasClick) {
        const rect = canvas.getBoundingClientRect();
        propsRef.current.onSelect(bodyAt(e.clientX - rect.left, e.clientY - rect.top));
      }
    };
    const onLeave = () => {
      s.hover = null;
      s.drag = null;
      propsRef.current.onHover(null);
      canvas.style.cursor = "grab";
    };
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      const rect = canvas.getBoundingClientRect();
      const mx = e.clientX - rect.left;
      const my = e.clientY - rect.top;
      const wx = s.cam.x + (mx - s.w / 2) / s.cam.zoom;
      const wy = s.cam.y + (my - s.h / 2) / s.cam.zoom;
      const nz = clamp(s.cam.zoom * Math.exp(-e.deltaY * 0.00125), s.fit * 0.55, s.fit * 34);
      s.followId = null;
      s.cam.x = s.tCam.x = wx - (mx - s.w / 2) / nz;
      s.cam.y = s.tCam.y = wy - (my - s.h / 2) / nz;
      s.cam.zoom = s.tCam.zoom = nz;
    };
    canvas.addEventListener("pointerdown", onDown);
    canvas.addEventListener("pointermove", onMove);
    canvas.addEventListener("pointerup", onUp);
    canvas.addEventListener("pointercancel", onLeave);
    canvas.addEventListener("pointerleave", onLeave);
    canvas.addEventListener("wheel", onWheel, { passive: false });

    /* --- отрисовка --- */
    const drawPlanet = (b: Body, px: number, py: number, pr: number, sunX: number, sunY: number) => {
      const d = Math.hypot(px - sunX, py - sunY) || 1;
      const lx = (sunX - px) / d;
      const ly = (sunY - py) / d;

      if (b.rings) {
        const rot = -0.42;
        ctx.save();
        ctx.strokeStyle = "rgba(226,196,140,0.5)";
        ctx.lineWidth = Math.max(pr * 0.62, 1.4);
        ctx.beginPath();
        ctx.ellipse(px, py, pr * 2.15, pr * 0.62, rot, Math.PI, TAU);
        ctx.stroke();
        ctx.restore();
      }

      const g = ctx.createRadialGradient(
        px + lx * pr * 0.5,
        py + ly * pr * 0.5,
        pr * 0.12,
        px,
        py,
        pr * 1.28
      );
      g.addColorStop(0, b.light);
      g.addColorStop(0.52, b.color);
      g.addColorStop(1, b.dark);
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(px, py, pr, 0, TAU);
      ctx.fill();

      if (b.bands && pr > 4.5) {
        ctx.save();
        ctx.beginPath();
        ctx.arc(px, py, pr, 0, TAU);
        ctx.clip();
        for (let i = 1; i <= 4; i++) {
          const yy = py - pr + (2 * pr * i) / 5;
          ctx.fillStyle = i % 2 ? "rgba(74,46,22,0.24)" : "rgba(255,238,205,0.16)";
          ctx.fillRect(px - pr, yy - pr * 0.085, pr * 2, pr * 0.17);
        }
        if (b.id === "jupiter" && pr > 13) {
          ctx.fillStyle = "rgba(178,64,38,0.55)";
          ctx.beginPath();
          ctx.ellipse(px + pr * 0.34, py + pr * 0.3, pr * 0.22, pr * 0.12, 0, 0, TAU);
          ctx.fill();
        }
        ctx.restore();
      }

      if (b.rings) {
        const rot = -0.42;
        ctx.strokeStyle = "rgba(240,214,160,0.75)";
        ctx.lineWidth = Math.max(pr * 0.62, 1.4);
        ctx.beginPath();
        ctx.ellipse(px, py, pr * 2.15, pr * 0.62, rot, 0, Math.PI);
        ctx.stroke();
        ctx.strokeStyle = "rgba(30,22,12,0.35)";
        ctx.lineWidth = Math.max(pr * 0.16, 0.6);
        ctx.beginPath();
        ctx.ellipse(px, py, pr * 2.15, pr * 0.62, rot, 0, Math.PI);
        ctx.stroke();
      }
    };

    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const P = propsRef.current;
      s.t += dt;
      if (P.playing) s.elapsed += dt * BASE_DPS * P.speed;

      const { w, h, cam } = s;
      const z = cam.zoom;
      ctx.setTransform(s.dpr, 0, 0, s.dpr, 0, 0);

      /* фон */
      const bg = ctx.createLinearGradient(0, 0, 0, h);
      bg.addColorStop(0, "#05070f");
      bg.addColorStop(0.55, "#070b1b");
      bg.addColorStop(1, "#04050e");
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, w, h);

      const neb1 = ctx.createRadialGradient(w * 0.16, h * 0.22, 0, w * 0.16, h * 0.22, w * 0.5);
      neb1.addColorStop(0, "rgba(63,92,178,0.11)");
      neb1.addColorStop(1, "rgba(63,92,178,0)");
      ctx.fillStyle = neb1;
      ctx.fillRect(0, 0, w, h);
      const neb2 = ctx.createRadialGradient(w * 0.86, h * 0.78, 0, w * 0.86, h * 0.78, w * 0.45);
      neb2.addColorStop(0, "rgba(186,110,74,0.06)");
      neb2.addColorStop(1, "rgba(186,110,74,0)");
      ctx.fillStyle = neb2;
      ctx.fillRect(0, 0, w, h);

      /* звёзды */
      for (const st of s.stars) {
        const a = st.base * (0.55 + 0.45 * Math.sin(s.t * st.speed + st.phase));
        ctx.globalAlpha = a;
        ctx.fillStyle = st.tint;
        ctx.beginPath();
        ctx.arc(st.x, st.y, st.r, 0, TAU);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      /* падающая звезда */
      s.shootIn -= dt;
      if (s.shootIn <= 0 && !s.shoot) {
        const dir = Math.random() > 0.5 ? 1 : -1;
        s.shoot = {
          x: w * (0.15 + Math.random() * 0.7),
          y: h * (0.05 + Math.random() * 0.3),
          vx: dir * (420 + Math.random() * 260),
          vy: 240 + Math.random() * 160,
          life: 0,
          max: 0.85 + Math.random() * 0.4,
        };
        s.shootIn = 4 + Math.random() * 6;
      }
      if (s.shoot) {
        const sh = s.shoot;
        sh.life += dt;
        sh.x += sh.vx * dt;
        sh.y += sh.vy * dt;
        const k = Math.sin((sh.life / sh.max) * Math.PI);
        const tail = ctx.createLinearGradient(sh.x, sh.y, sh.x - sh.vx * 0.16, sh.y - sh.vy * 0.16);
        tail.addColorStop(0, `rgba(255,255,255,${0.85 * k})`);
        tail.addColorStop(1, "rgba(255,255,255,0)");
        ctx.strokeStyle = tail;
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(sh.x, sh.y);
        ctx.lineTo(sh.x - sh.vx * 0.16, sh.y - sh.vy * 0.16);
        ctx.stroke();
        if (sh.life >= sh.max) s.shoot = null;
      }

      const sun = toScreen(0, 0);

      /* орбиты */
      if (P.showOrbits || P.selectedId) {
        for (const b of BODIES) {
          const sel = P.selectedId === b.id;
          if (!sel && !P.showOrbits) continue;
          ctx.strokeStyle = sel ? b.color : "rgba(148,163,215,0.16)";
          ctx.globalAlpha = sel ? 0.75 : 1;
          ctx.lineWidth = sel ? 1.4 : 1;
          ctx.beginPath();
          ctx.arc(sun.x, sun.y, b.orbitR * z, 0, TAU);
          ctx.stroke();
        }
        ctx.globalAlpha = 1;
      }

      /* пояс астероидов */
      ctx.fillStyle = "#9aa0b8";
      for (const r of s.belt) {
        const a = r.angle0 + (TAU * s.elapsed) / r.period;
        const wx = Math.cos(a) * r.orbit;
        const wy = -Math.sin(a) * r.orbit;
        const sp = toScreen(wx, wy);
        if (sp.x < -8 || sp.x > w + 8 || sp.y < -8 || sp.y > h + 8) continue;
        ctx.globalAlpha = r.alpha * clamp(z / s.fit, 0.45, 1);
        ctx.beginPath();
        ctx.arc(sp.x, sp.y, Math.max(r.size * z, 0.55), 0, TAU);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      /* Солнце */
      const pulse = 1 + Math.sin(s.t * 1.7) * 0.05;
      const sr = SUN_RADIUS * z;
      const g1 = ctx.createRadialGradient(sun.x, sun.y, sr * 0.4, sun.x, sun.y, sr * 5.4 * pulse);
      g1.addColorStop(0, "rgba(255,176,84,0.16)");
      g1.addColorStop(1, "rgba(255,176,84,0)");
      ctx.fillStyle = g1;
      ctx.beginPath();
      ctx.arc(sun.x, sun.y, sr * 5.4 * pulse, 0, TAU);
      ctx.fill();
      const g2 = ctx.createRadialGradient(sun.x, sun.y, sr * 0.2, sun.x, sun.y, sr * 2.3);
      g2.addColorStop(0, "rgba(255,214,138,0.4)");
      g2.addColorStop(1, "rgba(255,171,63,0)");
      ctx.fillStyle = g2;
      ctx.beginPath();
      ctx.arc(sun.x, sun.y, sr * 2.3, 0, TAU);
      ctx.fill();
      const core = ctx.createRadialGradient(sun.x - sr * 0.2, sun.y - sr * 0.2, sr * 0.1, sun.x, sun.y, sr);
      core.addColorStop(0, "#fff7e0");
      core.addColorStop(0.45, "#ffd98a");
      core.addColorStop(0.85, "#ffab3f");
      core.addColorStop(1, "#f0821e");
      ctx.fillStyle = core;
      ctx.beginPath();
      ctx.arc(sun.x, sun.y, sr, 0, TAU);
      ctx.fill();

      /* планеты */
      const positions: { b: Body; x: number; y: number; pr: number }[] = [];
      for (const b of BODIES) {
        const p = bodyPos(b, s.elapsed);
        const sp = toScreen(p.x, p.y);
        const pr = Math.max(b.radius * z, 2.6);
        positions.push({ b, x: sp.x, y: sp.y, pr });

        /* подсветка наведения */
        if (s.hover === b.id && P.selectedId !== b.id) {
          ctx.strokeStyle = b.color;
          ctx.globalAlpha = 0.65;
          ctx.lineWidth = 1.4;
          ctx.beginPath();
          ctx.arc(sp.x, sp.y, pr + 6, 0, TAU);
          ctx.stroke();
          ctx.globalAlpha = 1;
        }

        drawPlanet(b, sp.x, sp.y, pr, sun.x, sun.y);

        /* Луна у Земли */
        if (b.hasMoon) {
          const ma = s.elapsed / 27.3 * TAU;
          const mr = 13 * z;
          const mx = sp.x + Math.cos(ma) * mr;
          const my = sp.y - Math.sin(ma) * mr;
          if (z > s.fit * 2.2) {
            ctx.strokeStyle = "rgba(148,163,215,0.18)";
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.arc(sp.x, sp.y, mr, 0, TAU);
            ctx.stroke();
          }
          ctx.fillStyle = "#c9cedd";
          ctx.beginPath();
          ctx.arc(mx, my, Math.max(1.7 * z, 1.1), 0, TAU);
          ctx.fill();
        }

        /* выделение выбранного */
        if (P.selectedId === b.id) {
          ctx.strokeStyle = "rgba(255,200,110,0.4)";
          ctx.setLineDash([3, 5]);
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(sun.x, sun.y);
          ctx.lineTo(sp.x, sp.y);
          ctx.stroke();
          ctx.setLineDash([]);

          ctx.strokeStyle = b.color;
          ctx.globalAlpha = 0.9;
          ctx.lineWidth = 1.6;
          ctx.setLineDash([5, 5]);
          ctx.lineDashOffset = -s.t * 22;
          ctx.beginPath();
          ctx.arc(sp.x, sp.y, pr + 8 + Math.sin(s.t * 3) * 1.6, 0, TAU);
          ctx.stroke();
          ctx.setLineDash([]);
          ctx.lineDashOffset = 0;
          ctx.globalAlpha = 1;
        }
      }

      /* подписи */
      ctx.textAlign = "center";
      ctx.textBaseline = "alphabetic";
      ctx.shadowColor = "rgba(0,0,0,0.85)";
      ctx.shadowBlur = 5;
      const labelFor = (name: string, x: number, y: number, active: boolean, color: string) => {
        ctx.font = `500 ${active ? 12 : 11}px "Golos Text", sans-serif`;
        ctx.fillStyle = active ? color : "rgba(226,232,252,0.82)";
        ctx.fillText(name, x, y);
      };
      for (const { b, x, y, pr } of positions) {
        const active = P.selectedId === b.id || s.hover === b.id;
        if (P.showLabels || active) {
          labelFor(b.name, x, y - pr - (b.rings ? pr * 0.9 : 0) - 9, active, b.light);
        }
      }
      if (P.showLabels || P.selectedId === "sun" || s.hover === "sun") {
        const active = P.selectedId === "sun" || s.hover === "sun";
        labelFor("Солнце", sun.x, sun.y - sr - 10, active, "#ffd98a");
      }
      ctx.shadowBlur = 0;

      /* виньетка */
      const vg = ctx.createRadialGradient(w / 2, h / 2, Math.min(w, h) * 0.36, w / 2, h / 2, Math.max(w, h) * 0.74);
      vg.addColorStop(0, "rgba(2,4,10,0)");
      vg.addColorStop(1, "rgba(2,4,10,0.5)");
      ctx.fillStyle = vg;
      ctx.fillRect(0, 0, w, h);

      /* камера: следование + плавность */
      if (s.followId) {
        const b = BODIES.find((p) => p.id === s.followId);
        if (b) {
          const p = bodyPos(b, s.elapsed);
          s.tCam.x = p.x;
          s.tCam.y = p.y;
        }
      }
      const kPos = 1 - Math.exp(-dt * 5.2);
      const kZoom = 1 - Math.exp(-dt * 4.6);
      s.cam.x += (s.tCam.x - s.cam.x) * kPos;
      s.cam.y += (s.tCam.y - s.cam.y) * kPos;
      s.cam.zoom += (s.tCam.zoom - s.cam.zoom) * kZoom;

      if (now - s.lastEmit > 200) {
        s.lastEmit = now;
        P.onElapsed(s.elapsed);
      }
    };
    raf = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
      canvas.removeEventListener("pointerdown", onDown);
      canvas.removeEventListener("pointermove", onMove);
      canvas.removeEventListener("pointerup", onUp);
      canvas.removeEventListener("pointercancel", onLeave);
      canvas.removeEventListener("pointerleave", onLeave);
      canvas.removeEventListener("wheel", onWheel);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="absolute inset-0 h-full w-full touch-none"
      style={{ cursor: "grab" }}
      aria-label="Карта Солнечной системы"
    />
  );
});

export default SolarSystemCanvas;
