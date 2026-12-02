import { useEffect, useRef } from "react";

// Cursor animations: soft ring + dot that follows the mouse, a trail of hearts and
// petals, a petal burst on click/tap, and a 3D tilt + glare on every ".tilt" element.
// Skipped entirely when the guest prefers reduced motion.
const COLORS = ["#f48fb1", "#f8bbd0", "#ec6f95", "#ffc2d4", "#e3b45a"];
const HOVER = "a, button, input, textarea, label, [role='button'], .cf-i, .lw, .sw";

export default function CursorFX() {
  const cv = useRef(null);
  const ring = useRef(null);
  const dot = useRef(null);

  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const fine = matchMedia("(hover: hover) and (pointer: fine)").matches;
    const c = cv.current;
    const ctx = c.getContext("2d");
    let w = 0, h = 0, dpr = 1, raf = 0;
    const fit = () => {
      dpr = Math.min(2, devicePixelRatio || 1);
      w = innerWidth; h = innerHeight;
      c.width = w * dpr; c.height = h * dpr;
    };
    fit();
    addEventListener("resize", fit);

    const m = { x: w / 2, y: h / 2 };
    const r = { x: w / 2, y: h / 2, s: 1 };
    const st = { hover: false, press: false, lastX: -99, lastY: -99, tilt: null };
    let parts = [];
    if (fine) document.documentElement.classList.add("fx-on");

    const rnd = (a, b) => a + Math.random() * (b - a);
    const make = (x, y, o = {}) => {
      const life = o.life ?? rnd(40, 70);
      return {
        x, y,
        vx: o.vx ?? rnd(-0.5, 0.5), vy: o.vy ?? rnd(0.2, 0.8), g: o.g ?? 0.012,
        life, max: life, size: o.size ?? rnd(7, 13),
        rot: rnd(0, 6), vr: rnd(-0.12, 0.12),
        c: COLORS[(Math.random() * COLORS.length) | 0],
        kind: Math.random() < 0.45 ? "heart" : "petal",
      };
    };

    const draw = (p) => {
      ctx.globalAlpha = Math.max(0, p.life / p.max);
      ctx.fillStyle = p.c;
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      if (p.kind === "heart") {
        ctx.font = p.size * 1.5 + "px serif";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText("♥", 0, 0);
      } else {
        ctx.beginPath();
        ctx.ellipse(0, 0, p.size * 0.5, p.size * 0.9, 0, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    };

    const loop = () => {
      raf = 0;
      r.x += (m.x - r.x) * 0.16;
      r.y += (m.y - r.y) * 0.16;
      const target = st.press ? 0.7 : st.hover ? 1.9 : 1;
      r.s += (target - r.s) * 0.18;
      if (fine) {
        ring.current.style.transform = `translate3d(${r.x}px,${r.y}px,0) scale(${r.s})`;
        dot.current.style.transform = `translate3d(${m.x}px,${m.y}px,0) scale(${st.hover ? 0.4 : 1})`;
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);
      parts = parts.filter((p) => p.life > 0);
      for (const p of parts) {
        p.x += p.vx; p.y += p.vy; p.vy += p.g; p.vx *= 0.99;
        p.rot += p.vr; p.life -= 1;
        draw(p);
      }
      ctx.globalAlpha = 1;
      const moving = Math.abs(m.x - r.x) + Math.abs(m.y - r.y) > 0.3 || Math.abs(target - r.s) > 0.01;
      if (parts.length || (fine && moving)) raf = requestAnimationFrame(loop);
    };
    const kick = () => { if (!raf) raf = requestAnimationFrame(loop); };

    const setTilt = (el, e) => {
      if (st.tilt && st.tilt !== el) {
        st.tilt.style.setProperty("--rx", "0deg");
        st.tilt.style.setProperty("--ry", "0deg");
        st.tilt.classList.remove("hot");
      }
      st.tilt = el;
      if (!el) return;
      const b = el.getBoundingClientRect();
      const px = (e.clientX - b.left) / b.width, py = (e.clientY - b.top) / b.height;
      el.style.setProperty("--ry", ((px - 0.5) * 14).toFixed(2) + "deg");
      el.style.setProperty("--rx", ((0.5 - py) * 14).toFixed(2) + "deg");
      el.style.setProperty("--gx", px * 100 + "%");
      el.style.setProperty("--gy", py * 100 + "%");
      el.classList.add("hot");
    };

    const onMove = (e) => {
      if (e.pointerType !== "mouse") return;
      m.x = e.clientX; m.y = e.clientY;
      st.hover = !!e.target.closest?.(HOVER);
      setTilt(e.target.closest?.(".tilt") || null, e);
      const d = Math.hypot(m.x - st.lastX, m.y - st.lastY);
      if (d > 20) {
        st.lastX = m.x; st.lastY = m.y;
        parts.push(make(m.x + rnd(-6, 6), m.y + rnd(-6, 6)));
        if (parts.length > 240) parts.splice(0, parts.length - 240);
      }
      kick();
    };
    const onDown = (e) => {
      st.press = true;
      for (let i = 0; i < 16; i++) {
        const a = (i / 16) * Math.PI * 2 + rnd(-0.2, 0.2), s = rnd(1.4, 3.6);
        parts.push(make(e.clientX, e.clientY, { vx: Math.cos(a) * s, vy: Math.sin(a) * s - 1, g: 0.06, life: rnd(45, 75), size: rnd(8, 15) }));
      }
      if (parts.length > 240) parts.splice(0, parts.length - 240);
      kick();
    };
    const onUp = () => { st.press = false; kick(); };
    const onLeave = () => { setTilt(null); };

    addEventListener("pointermove", onMove, { passive: true });
    addEventListener("pointerdown", onDown, { passive: true });
    addEventListener("pointerup", onUp, { passive: true });
    document.addEventListener("pointerleave", onLeave);
    return () => {
      cancelAnimationFrame(raf);
      removeEventListener("resize", fit);
      removeEventListener("pointermove", onMove);
      removeEventListener("pointerdown", onDown);
      removeEventListener("pointerup", onUp);
      document.removeEventListener("pointerleave", onLeave);
      document.documentElement.classList.remove("fx-on");
    };
  }, []);

  return (
    <>
      <canvas ref={cv} className="fx-cv" aria-hidden="true" />
      <i ref={ring} className="cur-ring" aria-hidden="true" />
      <i ref={dot} className="cur-dot" aria-hidden="true" />
    </>
  );
}
