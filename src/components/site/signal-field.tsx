import { useEffect, useRef } from "react";

type Signal = {
  path: Array<[number, number]>; // grid points, in px
  seg: number; // current segment index
  t: number; // 0..1 along current segment
  speed: number; // px per frame
  trail: Array<[number, number]>;
  done: number; // frames since arrival, for the landing ring
};

const PALETTE = {
  light: { line: "221,224,228", dot: "176,182,191", accent: "0,102,253", ring: "20,30,48" },
  dark: { line: "43,51,64", dot: "70,80,96", accent: "111,178,233", ring: "245,243,240" },
};

/**
 * A quiet grid of hairlines and nodes. New inquiries appear as small blue
 * signals at the edge and route along the grid toward a target point (the
 * product in the hero), leaving a short trail. Nodes near the pointer light
 * up. Pauses off-screen; with reduced motion it draws the still grid only.
 */
export function SignalField({
  target = [0.72, 0.5],
  spacing = 72,
  dark = false,
  className,
}: {
  target?: [number, number];
  spacing?: number;
  dark?: boolean;
  className?: string;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [targetX, targetY] = target;

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    const colors = dark ? PALETTE.dark : PALETTE.light;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let width = 0;
    let height = 0;
    let dpr = 1;
    let frame = 0;
    let running = false;
    let visible = true;
    let lastSpawn = 0;
    const pointer = { x: -9999, y: -9999 };
    const signals: Signal[] = [];

    const snap = (v: number) => Math.round(v / spacing) * spacing;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = rect.width;
      height = rect.height;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (!running) draw(performance.now());
    };

    const spawn = () => {
      const tx = snap(width * targetX);
      const ty = snap(height * targetY);
      // Start on the top, right or bottom edge, on the target's side of the
      // canvas, so signals never cross the text on the other side.
      const edge = Math.random();
      const sideX = () => snap(width * (targetX - 0.3 + Math.random() * (1.3 - targetX)));
      let x = edge < 0.4 ? sideX() : edge < 0.75 ? snap(width) : sideX();
      let y = edge < 0.4 ? 0 : edge < 0.75 ? snap(Math.random() * height) : snap(height);
      const path: Array<[number, number]> = [[x, y]];
      // Manhattan route with a few random turns, ending at the target.
      let guard = 0;
      while ((x !== tx || y !== ty) && guard < 40) {
        guard += 1;
        const horizontal = x !== tx && (y === ty || Math.random() < 0.55);
        if (horizontal) {
          const dir = Math.sign(tx - x);
          const steps = 1 + Math.floor(Math.random() * Math.max(1, Math.abs(tx - x) / spacing));
          x += dir * Math.min(steps * spacing, Math.abs(tx - x));
        } else {
          const dir = Math.sign(ty - y);
          const steps = 1 + Math.floor(Math.random() * Math.max(1, Math.abs(ty - y) / spacing));
          y += dir * Math.min(steps * spacing, Math.abs(ty - y));
        }
        path.push([x, y]);
      }
      signals.push({ path, seg: 0, t: 0, speed: 2.2 + Math.random() * 1.4, trail: [], done: 0 });
    };

    const draw = (now: number) => {
      ctx.clearRect(0, 0, width, height);

      // Grid lines, faded toward the edges with a radial falloff.
      const cx = width * targetX;
      const cy = height * targetY;
      const maxD = Math.hypot(Math.max(cx, width - cx), Math.max(cy, height - cy));
      ctx.lineWidth = 1;
      for (let x = 0; x <= width; x += spacing) {
        const a = 0.55 * (1 - Math.abs(x - cx) / (width * 0.9));
        ctx.strokeStyle = `rgba(${colors.line},${Math.max(0.12, a)})`;
        ctx.beginPath();
        ctx.moveTo(x + 0.5, 0);
        ctx.lineTo(x + 0.5, height);
        ctx.stroke();
      }
      for (let y = 0; y <= height; y += spacing) {
        const a = 0.55 * (1 - Math.abs(y - cy) / (height * 1.1));
        ctx.strokeStyle = `rgba(${colors.line},${Math.max(0.12, a)})`;
        ctx.beginPath();
        ctx.moveTo(0, y + 0.5);
        ctx.lineTo(width, y + 0.5);
        ctx.stroke();
      }

      // Nodes at intersections; brighter near the pointer.
      for (let x = 0; x <= width; x += spacing) {
        for (let y = 0; y <= height; y += spacing) {
          const d = Math.hypot(x - pointer.x, y - pointer.y);
          const near = Math.max(0, 1 - d / 180);
          const base = 0.35 * (1 - Math.hypot(x - cx, y - cy) / maxD) + 0.1;
          if (near > 0) {
            ctx.fillStyle = `rgba(${colors.accent},${0.25 + near * 0.6})`;
            ctx.beginPath();
            ctx.arc(x + 0.5, y + 0.5, 1.4 + near * 1.6, 0, Math.PI * 2);
            ctx.fill();
          } else {
            ctx.fillStyle = `rgba(${colors.dot},${base})`;
            ctx.fillRect(x - 0.5, y - 0.5, 2, 2);
          }
        }
      }

      if (reduced) return;

      // Spawn and advance signals.
      if (width >= 768 && now - lastSpawn > 900 && signals.length < 6) {
        spawn();
        lastSpawn = now;
      }
      for (let i = signals.length - 1; i >= 0; i -= 1) {
        const s = signals[i]!;
        const end = s.path[s.path.length - 1]!;
        if (s.seg < s.path.length - 1) {
          const [x1, y1] = s.path[s.seg]!;
          const [x2, y2] = s.path[s.seg + 1]!;
          const len = Math.hypot(x2 - x1, y2 - y1) || 1;
          s.t += s.speed / len;
          if (s.t >= 1) {
            s.t = 0;
            s.seg += 1;
          }
          const [ax, ay] = s.path[s.seg]!;
          const [bx, by] = s.path[Math.min(s.seg + 1, s.path.length - 1)]!;
          const px = ax + (bx - ax) * s.t;
          const py = ay + (by - ay) * s.t;
          s.trail.push([px, py]);
          if (s.trail.length > 26) s.trail.shift();
        } else {
          s.done += 1;
          s.trail.shift();
        }

        // Trail
        for (let k = 1; k < s.trail.length; k += 1) {
          const [x1, y1] = s.trail[k - 1]!;
          const [x2, y2] = s.trail[k]!;
          ctx.strokeStyle = `rgba(${colors.accent},${(k / s.trail.length) * 0.7})`;
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.moveTo(x1 + 0.5, y1 + 0.5);
          ctx.lineTo(x2 + 0.5, y2 + 0.5);
          ctx.stroke();
        }
        // Head
        const head = s.trail[s.trail.length - 1];
        if (head && s.seg < s.path.length - 1) {
          ctx.fillStyle = `rgba(${colors.accent},1)`;
          ctx.beginPath();
          ctx.arc(head[0] + 0.5, head[1] + 0.5, 2.6, 0, Math.PI * 2);
          ctx.fill();
        }
        // Landing ring
        if (s.done > 0) {
          const r = 4 + s.done * 0.9;
          ctx.strokeStyle = `rgba(${colors.accent},${Math.max(0, 0.6 - s.done / 50)})`;
          ctx.lineWidth = 1.25;
          ctx.beginPath();
          ctx.arc(end[0] + 0.5, end[1] + 0.5, r, 0, Math.PI * 2);
          ctx.stroke();
        }
        if (s.done > 40) signals.splice(i, 1);
      }
    };

    const loop = (now: number) => {
      draw(now);
      frame = window.requestAnimationFrame(loop);
    };
    const start = () => {
      if (running || reduced || !visible || document.hidden) return;
      running = true;
      frame = window.requestAnimationFrame(loop);
    };
    const stop = () => {
      running = false;
      window.cancelAnimationFrame(frame);
    };

    const onPointer = (event: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      pointer.x = event.clientX - rect.left;
      pointer.y = event.clientY - rect.top;
      if (reduced) draw(performance.now());
    };
    const onLeave = () => {
      pointer.x = -9999;
      pointer.y = -9999;
    };
    const onVisibility = () => (document.hidden ? stop() : start());

    const host = canvas.parentElement ?? canvas;
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);
    const io = new IntersectionObserver(([entry]) => {
      visible = Boolean(entry?.isIntersecting);
      if (visible) start();
      else stop();
    });
    io.observe(canvas);
    host.addEventListener("pointermove", onPointer);
    host.addEventListener("pointerleave", onLeave);
    document.addEventListener("visibilitychange", onVisibility);
    resize();
    start();

    return () => {
      stop();
      ro.disconnect();
      io.disconnect();
      host.removeEventListener("pointermove", onPointer);
      host.removeEventListener("pointerleave", onLeave);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [dark, spacing, targetX, targetY]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 h-full w-full ${className ?? ""}`}
    />
  );
}
