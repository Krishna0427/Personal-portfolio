import { useEffect, useState } from "react";

const WRITING_PHASE_MS = 1450;
const ARCH_HOLD_MS = 950;
const ARCH_OPEN_MS = 900;

// Graceful scalloped Mughal-style arch path normalized to 0..100 width x 0..130 height
const ARCH_PATH =
  "M 0 130 L 0 48 " +
  "C 0 36, 10 30, 17 31 " +
  "C 16 20, 26 14, 34 15 " +
  "C 36 7, 44 3, 50 0 " +
  "C 56 3, 64 7, 66 15 " +
  "C 74 14, 84 20, 83 31 " +
  "C 90 30, 100 36, 100 48 " +
  "L 100 130 Z";

function easeInOutCubic(t) {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

function easeOutCubic(t) {
  return 1 - Math.pow(1 - t, 3);
}

/**
 * Choreographed intro preloader:
 * 1) Writes "Welcome to / Krushna Sondhiya / DEVELOPER PORTFOLIO" on a deep velvet backdrop.
 * 2) Reveals a golden-outlined scalloped arch portal peeking into the live portfolio.
 * 3) Expands the arch portal outward to open directly into the website.
 */
export default function Preloader() {
  const [phase, setPhase] = useState("writing"); // writing | arch | opening | done
  const [archScale, setArchScale] = useState(0);
  const [archOpacity, setArchOpacity] = useState(0);
  const [viewport, setViewport] = useState(() => ({
    w: typeof window !== "undefined" ? window.innerWidth : 1280,
    h: typeof window !== "undefined" ? window.innerHeight : 720
  }));

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReducedMotion) {
      setPhase("done");
      return;
    }

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    function onResize() {
      setViewport({ w: window.innerWidth, h: window.innerHeight });
    }
    window.addEventListener("resize", onResize);

    let rafId = null;
    const startTime = performance.now();

    function animate(now) {
      const elapsed = now - startTime;

      if (elapsed < WRITING_PHASE_MS) {
        setPhase("writing");
        setArchScale(0);
        setArchOpacity(0);
        rafId = requestAnimationFrame(animate);
        return;
      }

      const archElapsed = elapsed - WRITING_PHASE_MS;
      if (archElapsed < ARCH_HOLD_MS) {
        const t = easeOutCubic(Math.min(1, archElapsed / (ARCH_HOLD_MS * 0.72)));
        setPhase("arch");
        setArchScale(0.08 + 0.92 * t);
        setArchOpacity(Math.min(1, t * 1.4));
        rafId = requestAnimationFrame(animate);
        return;
      }

      const openElapsed = archElapsed - ARCH_HOLD_MS;
      if (openElapsed < ARCH_OPEN_MS) {
        const t = easeInOutCubic(Math.min(1, openElapsed / ARCH_OPEN_MS));
        setPhase("opening");
        setArchScale(1 + t * 5.2);
        setArchOpacity(Math.max(0, 1 - t * 1.25));
        rafId = requestAnimationFrame(animate);
        return;
      }

      document.body.style.overflow = previousOverflow;
      setPhase("done");
    }

    rafId = requestAnimationFrame(animate);

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      window.removeEventListener("resize", onResize);
      document.body.style.overflow = previousOverflow;
    };
  }, []);

  if (phase === "done") return null;

  const { w: vw, h: vh } = viewport;
  const archWidth = Math.min(vw * 0.78, 480);
  const archHeight = Math.max(vh * 0.66, 320);
  const baseScaleX = archWidth / 100;
  const baseScaleY = archHeight / 130;

  // Anchor the arch so its bottom meets the bottom edge and peak sits right below the diamond
  const anchorX = vw * 0.5;
  const anchorY = vh * 0.73;

  const transformForScale = (scale) => {
    const sx = baseScaleX * scale;
    const sy = baseScaleY * scale;
    // Path center is (50, 72) in normalized coordinates
    return `translate(${anchorX}, ${anchorY}) scale(${sx}, ${sy}) translate(-50, -72)`;
  };

  const innerTransform = transformForScale(archScale);
  const outerTransform = transformForScale(archScale * 1.035);

  return (
    <div
      className={`preloader phase-${phase}`}
      role="status"
      aria-live="polite"
      aria-label="Loading Krushna Sondhiya Portfolio"
    >
      <svg
        className="preloader-curtain"
        viewBox={`0 0 ${vw} ${vh}`}
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        <defs>
          <mask id="arch-portal-mask">
            <rect width={vw} height={vh} fill="white" />
            {archScale > 0 && (
              <path d={ARCH_PATH} fill="black" transform={innerTransform} />
            )}
          </mask>
        </defs>

        <rect
          width={vw}
          height={vh}
          fill="#12173a"
          mask="url(#arch-portal-mask)"
        />

        {archScale > 0 && archOpacity > 0.01 && (
          <g opacity={archOpacity}>
            <path
              d={ARCH_PATH}
              fill="none"
              stroke="rgba(216, 171, 106, 0.28)"
              strokeWidth="1"
              vectorEffect="non-scaling-stroke"
              transform={outerTransform}
            />
            <path
              d={ARCH_PATH}
              fill="none"
              stroke="rgba(216, 171, 106, 0.68)"
              strokeWidth="1.4"
              vectorEffect="non-scaling-stroke"
              transform={innerTransform}
            />
          </g>
        )}
      </svg>

      <div className="preloader-header">
        <div className="preloader-welcome">Welcome to</div>
        <div className="preloader-title-wrap">
          <h1 className="preloader-title">Krushna Sondhiya</h1>
        </div>
        <div className="preloader-subtitle">Developer Portfolio</div>
        <div className="preloader-diamond" aria-hidden="true" />
      </div>
    </div>
  );
}
