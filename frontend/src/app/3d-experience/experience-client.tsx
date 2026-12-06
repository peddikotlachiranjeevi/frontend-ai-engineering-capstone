"use client";

import dynamic from "next/dynamic";
import { useCallback, useEffect, useRef, useState } from "react";
import styles from "./page.module.css";

type SceneProps = {
  color: string;
  wireframe: boolean;
  pulse: boolean;
  onFps: (fps: number) => void;
};

const SceneCanvas = dynamic<SceneProps>(
  () => import("./readiness-canvas"),
  {
    ssr: false,
    loading: () => <div className={styles.loading}>Preparing the 3D scene…</div>,
  },
);

const palettes = [
  { name: "Aurora blue", color: "#718cff" },
  { name: "Emerald", color: "#39d6a0" },
  { name: "Solar amber", color: "#ffbd63" },
  { name: "Rose quartz", color: "#f080aa" },
];

function StaticFallback({
  color,
  wireframe,
}: {
  color: string;
  wireframe: boolean;
}) {
  return (
    <div className={styles.staticFallback} aria-label="Static 3D scene preview">
      <svg viewBox="0 0 360 300" role="img" aria-label="Readiness Core geometric preview">
        <defs>
          <radialGradient id="coreGlow">
            <stop offset="0%" stopColor={color} stopOpacity=".36" />
            <stop offset="100%" stopColor={color} stopOpacity="0" />
          </radialGradient>
        </defs>
        <circle cx="180" cy="145" r="130" fill="url(#coreGlow)" />
        <ellipse cx="180" cy="145" rx="112" ry="43" fill="none" stroke={color} strokeOpacity=".65" strokeWidth="2" transform="rotate(-30 180 145)" />
        <ellipse cx="180" cy="145" rx="112" ry="43" fill="none" stroke={color} strokeOpacity=".42" strokeWidth="2" transform="rotate(55 180 145)" />
        <polygon
          points="180,60 239,103 226,178 180,219 120,178 108,103"
          fill={wireframe ? "none" : color}
          fillOpacity=".20"
          stroke={color}
          strokeWidth="3"
          strokeLinejoin="round"
        />
        <polygon
          points="180,60 180,219 120,178 108,103"
          fill="none"
          stroke={color}
          strokeOpacity=".68"
          strokeWidth="1.5"
        />
        <circle cx="180" cy="145" r="12" fill={color} />
      </svg>
      <p>Static preview · motion-friendly mode</p>
    </div>
  );
}

export default function ReadinessExperienceClient() {
  const stageRef = useRef<HTMLDivElement>(null);
  const [color, setColor] = useState(palettes[0].color);
  const [wireframe, setWireframe] = useState(false);
  const [pulse, setPulse] = useState(true);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [lowPower, setLowPower] = useState(false);
  const [nearViewport, setNearViewport] = useState(false);
  const [fps, setFps] = useState(0);

  const useStaticPreview = reducedMotion || lowPower;

  const updateFps = useCallback((value: number) => {
    setFps(value);
  }, []);

  useEffect(() => {
    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");

    const updateMotionPreference = () => {
      setReducedMotion(motionQuery.matches);
    };

    updateMotionPreference();
    motionQuery.addEventListener("change", updateMotionPreference);

    const device = navigator as Navigator & {
      deviceMemory?: number;
      connection?: { saveData?: boolean };
    };

    const limitedCpu =
      navigator.hardwareConcurrency > 0 &&
      navigator.hardwareConcurrency <= 4;
    const limitedMemory =
      typeof device.deviceMemory === "number" &&
      device.deviceMemory <= 4;

    setLowPower(
      Boolean(device.connection?.saveData || limitedCpu || limitedMemory),
    );

    return () => {
      motionQuery.removeEventListener("change", updateMotionPreference);
    };
  }, []);

  useEffect(() => {
    if (useStaticPreview) return;

    const element = stageRef.current;
    if (!element) return;

    if (!("IntersectionObserver" in window)) {
      setNearViewport(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setNearViewport(true);
          observer.disconnect();
        }
      },
      { rootMargin: "180px", threshold: 0.01 },
    );

    observer.observe(element);
    return () => observer.disconnect();
  }, [useStaticPreview]);

  return (
    <section className={styles.experience} aria-label="Interactive Readiness Core">
      <div className={styles.sceneColumn}>
        <div className={styles.sceneHeader}>
          <div>
            <span className={styles.liveDot} />
            <span className={styles.sceneLabel}>READINESS CORE / LIVE LAB</span>
          </div>
          <span className={styles.sceneIndex}>OBJECT 001</span>
        </div>

        <div className={styles.stage} ref={stageRef}>
          {useStaticPreview ? (
            <StaticFallback color={color} wireframe={wireframe} />
          ) : nearViewport ? (
            <SceneCanvas
              color={color}
              wireframe={wireframe}
              pulse={pulse}
              onFps={updateFps}
            />
          ) : (
            <div className={styles.loading}>
              3D scene loads when it enters view…
            </div>
          )}

          <div className={styles.stageCaption}>
            <span>{useStaticPreview ? "STATIC MODE" : "DRAG TO ORBIT"}</span>
            <span>{useStaticPreview ? "LOW MOTION / LOW POWER" : "TOUCH ENABLED"}</span>
          </div>
        </div>

        <div className={styles.sceneFooter}>
          <span>PROCEDURAL GEOMETRY · NO MODEL DOWNLOAD</span>
          <span>{fps > 0 && !useStaticPreview ? `${fps} FPS SAMPLE` : "PIXEL RATIO ≤ 1.5"}</span>
        </div>
      </div>

      <aside className={styles.controls}>
        <div>
          <p className={styles.eyebrow}>CONFIGURATION</p>
          <h2>Make it yours.</h2>
          <p className={styles.controlIntro}>
            Change the core material and scene behavior. Your changes update
            the object immediately.
          </p>
        </div>

        <div className={styles.controlGroup}>
          <div className={styles.controlHeading}>
            <span>Core material</span>
            <span className={styles.controlHint}>COLOR</span>
          </div>
          <div className={styles.palette}>
            {palettes.map((palette) => (
              <button
                key={palette.name}
                type="button"
                className={styles.swatch}
                style={{ "--swatch": palette.color } as React.CSSProperties}
                aria-label={`Change core to ${palette.name}`}
                aria-pressed={color === palette.color}
                onClick={() => setColor(palette.color)}
              >
                <span />
              </button>
            ))}
          </div>
          <p className={styles.selectedColor}>
            Selected: {palettes.find((palette) => palette.color === color)?.name}
          </p>
        </div>

        <div className={styles.controlGroup}>
          <div className={styles.controlHeading}>
            <span>Surface</span>
            <span className={styles.controlHint}>GEOMETRY</span>
          </div>
          <button
            type="button"
            className={styles.toggle}
            aria-pressed={wireframe}
            onClick={() => setWireframe((value) => !value)}
          >
            <span>
              <strong>Wireframe mode</strong>
              <small>Show the core mesh structure</small>
            </span>
            <span className={styles.switch} aria-hidden="true" />
          </button>
        </div>

        <div className={styles.controlGroup}>
          <div className={styles.controlHeading}>
            <span>Energy</span>
            <span className={styles.controlHint}>ANIMATION</span>
          </div>
          <button
            type="button"
            className={styles.toggle}
            aria-pressed={pulse}
            onClick={() => setPulse((value) => !value)}
            disabled={useStaticPreview}
          >
            <span>
              <strong>Energy pulse</strong>
              <small>
                {useStaticPreview
                  ? "Unavailable in static mode"
                  : "Subtle animated rotation"}
              </small>
            </span>
            <span className={styles.switch} aria-hidden="true" />
          </button>
        </div>

        <div className={styles.tip}>
          <span aria-hidden="true">✦</span>
          <p>
            <strong>Interaction tip</strong>
            Drag to orbit, use the scroll wheel or pinch to zoom, then try a
            new material.
          </p>
        </div>

        <div className={styles.deviceNote}>
          {useStaticPreview
            ? "Your device preference selected the lightweight static preview. Color and surface controls remain available."
            : "The scene is procedurally generated, lazily loaded, and capped at 1.5 device pixel ratio."}
        </div>
      </aside>
    </section>
  );
}