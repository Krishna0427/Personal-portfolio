import { useEffect, useRef } from "react";

const CONFIG = {
  strands: 12,
  nodesPerStrand: 36,
  baseSpring: 0.30,
  springStep: 0.018,
  baseFriction: 0.45,
  frictionStep: 0.012,
  nodeDampening: 0.988,
  ribbonSpread: 3.4,
  baseLineWidth: 0.95,
  colorRGB: "222, 178, 114",
  idleFadeDelayMs: 110,
  fadeOutSpeed: 0.032,
  fadeInSpeed: 0.22
};

/**
 * Full-viewport non-blocking canvas rendering a multi-strand silk cursor wave.
 */
export default function CursorWave() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReducedMotion) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let width = 0;
    let height = 0;
    let dpr = 1;
    let rafId = null;
    let hasPointer = false;
    let lastMoveTime = 0;
    let masterAlpha = 0;
    let phase = 0;

    const target = { x: window.innerWidth * 0.5, y: window.innerHeight * 0.5 };

    function createStrands() {
      const list = [];
      const mid = (CONFIG.strands - 1) / 2;
      for (let i = 0; i < CONFIG.strands; i++) {
        const offset = i - mid;
        const distFromCenter = Math.abs(offset) / (mid || 1);
        const nodes = [];
        for (let j = 0; j < CONFIG.nodesPerStrand; j++) {
          nodes.push({ x: target.x, y: target.y, vx: 0, vy: 0 });
        }
        list.push({
          nodes,
          offset,
          spring: CONFIG.baseSpring + i * CONFIG.springStep,
          friction: CONFIG.baseFriction + (CONFIG.strands - 1 - i) * CONFIG.frictionStep,
          alpha: 0.24 - distFromCenter * 0.12,
          lineWidth: CONFIG.baseLineWidth * (1.1 - distFromCenter * 0.35),
          offsetAngle: offset * 0.38
        });
      }
      return list;
    }

    const strands = createStrands();

    function resize() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function snapToPointer(x, y) {
      target.x = x;
      target.y = y;
      for (const strand of strands) {
        for (const node of strand.nodes) {
          node.x = x;
          node.y = y;
          node.vx = 0;
          node.vy = 0;
        }
      }
    }

    function onPointerMove(e) {
      const x = e.clientX;
      const y = e.clientY;
      if (!hasPointer || (masterAlpha <= 0.005 && !rafId)) {
        hasPointer = true;
        snapToPointer(x, y);
      } else {
        target.x = x;
        target.y = y;
      }
      lastMoveTime = performance.now();
      if (!rafId) {
        rafId = requestAnimationFrame(render);
      }
    }

    function onTouchMove(e) {
      if (e.touches && e.touches.length > 0) {
        onPointerMove(e.touches[0]);
      }
    }

    function onPointerLeave() {
      lastMoveTime = 0;
    }

    function updateStrand(strand) {
      const nodes = strand.nodes;
      let spring = strand.spring;

      const head = nodes[0];
      const waveX = Math.cos(phase + strand.offsetAngle) * 0.35;
      const waveY = Math.sin(phase + strand.offsetAngle) * 0.35;

      head.vx += (target.x + waveX - head.x) * spring;
      head.vy += (target.y + waveY - head.y) * spring;
      head.vx *= strand.friction;
      head.vy *= strand.friction;
      head.x += head.vx;
      head.y += head.vy;

      for (let i = 1; i < nodes.length; i++) {
        const prev = nodes[i - 1];
        const curr = nodes[i];
        spring *= CONFIG.nodeDampening;

        curr.vx += (prev.x - curr.x) * spring;
        curr.vy += (prev.y - curr.y) * spring;
        curr.vx *= strand.friction;
        curr.vy *= strand.friction;
        curr.x += curr.vx;
        curr.y += curr.vy;
      }
    }

    function drawStrand(strand) {
      const nodes = strand.nodes;
      const len = nodes.length;
      const first = nodes[0];
      const last = nodes[len - 1];
      const span = Math.hypot(last.x - first.x, last.y - first.y);
      const strokeAlpha = strand.alpha * masterAlpha;

      if (strokeAlpha <= 0.004) return;

      const spreadScale = Math.min(1, span / 70) * CONFIG.ribbonSpread * strand.offset;
      const pts = new Array(len);

      for (let i = 0; i < len; i++) {
        const curr = nodes[i];
        const prev = nodes[Math.max(0, i - 1)];
        const next = nodes[Math.min(len - 1, i + 1)];
        const tx = next.x - prev.x;
        const ty = next.y - prev.y;
        const tLen = Math.hypot(tx, ty) || 1;
        const nx = -ty / tLen;
        const ny = tx / tLen;
        const t = i / (len - 1);
        const envelope = Math.sin(t * Math.PI);
        const offsetDist = spreadScale * envelope;
        pts[i] = {
          x: curr.x + nx * offsetDist,
          y: curr.y + ny * offsetDist
        };
      }

      ctx.beginPath();
      ctx.moveTo(pts[0].x, pts[0].y);
      for (let i = 1; i < len - 2; i++) {
        const xc = (pts[i].x + pts[i + 1].x) * 0.5;
        const yc = (pts[i].y + pts[i + 1].y) * 0.5;
        ctx.quadraticCurveTo(pts[i].x, pts[i].y, xc, yc);
      }
      ctx.quadraticCurveTo(pts[len - 2].x, pts[len - 2].y, pts[len - 1].x, pts[len - 1].y);

      if (span > 2) {
        const grad = ctx.createLinearGradient(pts[0].x, pts[0].y, pts[len - 1].x, pts[len - 1].y);
        grad.addColorStop(0, `rgba(${CONFIG.colorRGB}, ${strokeAlpha.toFixed(3)})`);
        grad.addColorStop(0.55, `rgba(${CONFIG.colorRGB}, ${(strokeAlpha * 0.72).toFixed(3)})`);
        grad.addColorStop(1, `rgba(${CONFIG.colorRGB}, 0)`);
        ctx.strokeStyle = grad;
      } else {
        ctx.strokeStyle = `rgba(${CONFIG.colorRGB}, ${strokeAlpha.toFixed(3)})`;
      }

      ctx.lineWidth = strand.lineWidth;
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      ctx.stroke();
    }

    function render(now) {
      phase += 0.045;
      const isMoving = now - lastMoveTime < CONFIG.idleFadeDelayMs;

      if (isMoving) {
        masterAlpha = Math.min(1, masterAlpha + CONFIG.fadeInSpeed);
      } else {
        masterAlpha = Math.max(0, masterAlpha - CONFIG.fadeOutSpeed);
      }

      ctx.clearRect(0, 0, width, height);
      ctx.save();
      ctx.globalCompositeOperation = "lighter";

      for (const strand of strands) {
        updateStrand(strand);
        drawStrand(strand);
      }

      ctx.restore();

      if (isMoving || masterAlpha > 0.005) {
        rafId = requestAnimationFrame(render);
      } else {
        ctx.clearRect(0, 0, width, height);
        rafId = null;
      }
    }

    resize();
    window.addEventListener("resize", resize);
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("touchmove", onTouchMove, { passive: true });
    document.addEventListener("mouseleave", onPointerLeave);
    window.addEventListener("blur", onPointerLeave);

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("touchmove", onTouchMove);
      document.removeEventListener("mouseleave", onPointerLeave);
      window.removeEventListener("blur", onPointerLeave);
    };
  }, []);

  return <canvas id="cursor-wave" ref={canvasRef} aria-hidden="true" />;
}
