import { useEffect, useRef } from "react";

var COLORS = [
  "#ffe98f", "#f5c43a", "#ffd166", "#fff6d4", "#d4b46a",
  "#ff6b8a", "#ff3d6e", "#fb7185", "#f472b6",
  "#c084fc", "#a78bfa", "#818cf8",
  "#5b8cff", "#38bdf8", "#22d3ee",
  "#2dd4bf", "#34d399", "#a3e635",
  "#ffb347", "#ff7a59", "#f97316"
];

function reduced() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function spawnBurst(pieces, cx, cy, n) {
  for (var i = 0; i < n; i++) {
    var a = (i / n) * Math.PI * 2 + Math.random() * 0.35;
    var sp = 2.8 + Math.random() * 6.2;
    var kind = i % 7;
    pieces.push({
      x: cx,
      y: cy,
      vx: Math.cos(a) * sp,
      vy: Math.sin(a) * sp - 2.4,
      w: 5 + Math.random() * 10,
      h: 7 + Math.random() * 12,
      rot: Math.random() * Math.PI * 2,
      vr: (Math.random() - 0.5) * 0.28,
      color: COLORS[(i + Math.floor(Math.random() * 6)) % COLORS.length],
      shape: kind === 0 ? "circle" : kind === 1 ? "ribbon" : "rect",
      life: 1,
      decay: 0.0024 + Math.random() * 0.0032,
      g: 0.075 + Math.random() * 0.055,
      drag: 0.991
    });
  }
}

export function ConfettiSky({ active }) {
  var canvasRef = useRef(null);

  useEffect(function () {
    if (!active) return;
    var canvas = canvasRef.current;
    if (!canvas || reduced()) return;

    var ctx = canvas.getContext("2d", { alpha: true });
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    var pieces = [];
    var running = true;
    var lastBurst = 0;
    var W = 0;
    var H = 0;
    var raf = 0;

    function resize() {
      W = window.innerWidth;
      H = window.innerHeight;
      canvas.width = Math.floor(W * dpr);
      canvas.height = Math.floor(H * dpr);
      canvas.style.width = W + "px";
      canvas.style.height = H + "px";
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function tick(t) {
      if (!running) return;
      if (!lastBurst || t - lastBurst > 720) {
        lastBurst = t;
        spawnBurst(pieces, W * (0.18 + Math.random() * 0.64), H * (0.12 + Math.random() * 0.28), 34);
        if (pieces.length > 260) pieces.splice(0, pieces.length - 260);
      }
      ctx.clearRect(0, 0, W, H);
      for (var i = pieces.length - 1; i >= 0; i--) {
        var p = pieces[i];
        p.vy += p.g;
        p.vx *= p.drag;
        p.x += p.vx;
        p.y += p.vy;
        p.rot += p.vr;
        p.life -= p.decay;
        if (p.life <= 0 || p.y > H + 48) {
          pieces.splice(i, 1);
          continue;
        }
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.globalAlpha = Math.max(0, p.life);
        ctx.fillStyle = p.color;
        if (p.shape === "circle") {
          ctx.beginPath();
          ctx.arc(0, 0, p.w * 0.42, 0, Math.PI * 2);
          ctx.fill();
        } else if (p.shape === "ribbon") {
          ctx.fillRect(-p.w * 0.18, -p.h, p.w * 0.36, p.h * 1.7);
        } else {
          ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
        }
        ctx.restore();
      }
      raf = requestAnimationFrame(tick);
    }

    resize();
    spawnBurst(pieces, W / 2, H * 0.3, 56);
    window.addEventListener("resize", resize);
    raf = requestAnimationFrame(tick);

    return function () {
      running = false;
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
    };
  }, [active]);

  return <canvas ref={canvasRef} className="thanks-confetti" aria-hidden="true" />;
}
