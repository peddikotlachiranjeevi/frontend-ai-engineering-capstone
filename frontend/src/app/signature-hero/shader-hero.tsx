"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import styles from "./page.module.css";
import { fragmentShader, vertexShader } from "./shader";

function compileShader(
  gl: WebGLRenderingContext,
  type: number,
  source: string,
): WebGLShader | null {
  const shader = gl.createShader(type);
  if (!shader) return null;

  gl.shaderSource(shader, source);
  gl.compileShader(shader);

  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    gl.deleteShader(shader);
    return null;
  }

  return shader;
}

export default function SignatureShaderHero() {
  const sectionRef = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const section = sectionRef.current;
    const canvas = canvasRef.current;

    if (!section || !canvas) return;

    const gl = canvas.getContext("webgl", {
      alpha: true,
      antialias: false,
      depth: false,
      stencil: false,
      powerPreference: "low-power",
    });

    if (!gl) return;

    const vertex = compileShader(gl, gl.VERTEX_SHADER, vertexShader);
    const fragment = compileShader(gl, gl.FRAGMENT_SHADER, fragmentShader);

    if (!vertex || !fragment) {
      if (vertex) gl.deleteShader(vertex);
      if (fragment) gl.deleteShader(fragment);
      return;
    }

    const program = gl.createProgram();

    if (!program) {
      gl.deleteShader(vertex);
      gl.deleteShader(fragment);
      return;
    }

    gl.attachShader(program, vertex);
    gl.attachShader(program, fragment);
    gl.linkProgram(program);

    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      gl.deleteProgram(program);
      gl.deleteShader(vertex);
      gl.deleteShader(fragment);
      return;
    }

    // A pair of triangles covers the entire canvas.
    const buffer = gl.createBuffer();

    if (!buffer) {
      gl.deleteProgram(program);
      gl.deleteShader(vertex);
      gl.deleteShader(fragment);
      return;
    }

    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([
        -1, -1,
         1, -1,
        -1,  1,
        -1,  1,
         1, -1,
         1,  1,
      ]),
      gl.STATIC_DRAW,
    );

    const position = gl.getAttribLocation(program, "a_position");
    const timeUniform = gl.getUniformLocation(program, "u_time");
    const resolutionUniform = gl.getUniformLocation(program, "u_resolution");
    const mouseUniform = gl.getUniformLocation(program, "u_mouse");

    if (position < 0) {
      gl.deleteBuffer(buffer);
      gl.deleteProgram(program);
      gl.deleteShader(vertex);
      gl.deleteShader(fragment);
      return;
    }

    gl.useProgram(program);
    gl.enableVertexAttribArray(position);
    gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);
    gl.clearColor(0, 0, 0, 0);
    gl.disable(gl.DEPTH_TEST);

    let elapsed = 0;
    let previousFrame = 0;
    let frameId = 0;
    let mouseX = 0.5;
    let mouseY = 0.5;
    let motionAllowed = !window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    // The backing resolution never exceeds 1.5 times the display resolution.
    const resize = () => {
      const ratio = Math.min(window.devicePixelRatio || 1, 1.5);
      const width = Math.max(1, Math.round(section.clientWidth * ratio));
      const height = Math.max(1, Math.round(section.clientHeight * ratio));

      if (canvas.width !== width || canvas.height !== height) {
        canvas.width = width;
        canvas.height = height;
        gl.viewport(0, 0, width, height);
      }

      gl.useProgram(program);
      if (resolutionUniform) {
        gl.uniform2f(resolutionUniform, width, height);
      }
    };

    const render = (timestamp: number) => {
      if (!motionAllowed || document.hidden) return;

      if (previousFrame > 0) {
        elapsed += (timestamp - previousFrame) / 1000;
      }

      previousFrame = timestamp;

      gl.useProgram(program);

      if (timeUniform) gl.uniform1f(timeUniform, elapsed);
      if (mouseUniform) gl.uniform2f(mouseUniform, mouseX, mouseY);

      gl.drawArrays(gl.TRIANGLES, 0, 6);
      frameId = window.requestAnimationFrame(render);
    };

    // Stop the animation and freeze its clock while the tab is hidden.
    const stop = () => {
      if (frameId) window.cancelAnimationFrame(frameId);
      frameId = 0;
      previousFrame = 0;
    };

    const start = () => {
      if (frameId || !motionAllowed || document.hidden) return;
      previousFrame = 0;
      frameId = window.requestAnimationFrame(render);
    };

    const onPointerMove = (event: PointerEvent) => {
      const bounds = section.getBoundingClientRect();
      if (!bounds.width || !bounds.height) return;

      mouseX = Math.max(0, Math.min(1, (event.clientX - bounds.left) / bounds.width));
      mouseY = Math.max(0, Math.min(1, 1 - (event.clientY - bounds.top) / bounds.height));
    };

    const onPointerLeave = () => {
      mouseX = 0.5;
      mouseY = 0.5;
    };

    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");

    const onMotionChange = () => {
      motionAllowed = !motionQuery.matches;

      if (motionAllowed) {
        start();
      } else {
        stop();
        gl.clear(gl.COLOR_BUFFER_BIT);
      }
    };

    const onVisibilityChange = () => {
      if (document.hidden) stop();
      else start();
    };

    const observer = new ResizeObserver(resize);
    observer.observe(section);

    window.addEventListener("resize", resize);
    section.addEventListener("pointermove", onPointerMove);
    section.addEventListener("pointerleave", onPointerLeave);
    document.addEventListener("visibilitychange", onVisibilityChange);
    motionQuery.addEventListener("change", onMotionChange);

    resize();
    gl.clear(gl.COLOR_BUFFER_BIT);
    start();

    return () => {
      stop();
      observer.disconnect();

      window.removeEventListener("resize", resize);
      section.removeEventListener("pointermove", onPointerMove);
      section.removeEventListener("pointerleave", onPointerLeave);
      document.removeEventListener("visibilitychange", onVisibilityChange);
      motionQuery.removeEventListener("change", onMotionChange);

      gl.deleteBuffer(buffer);
      gl.deleteProgram(program);
      gl.deleteShader(vertex);
      gl.deleteShader(fragment);
    };
  }, []);

  return (
    <main className={styles.page}>
      <section className={styles.hero} ref={sectionRef} aria-labelledby="hero-title">
        <canvas
          ref={canvasRef}
          className={styles.shaderCanvas}
          aria-hidden="true"
        />

        <div className={styles.overlay} aria-hidden="true" />

        <nav className={styles.nav} aria-label="Main navigation">
          <Link href="/" className={styles.brand} aria-label="Chiranjeevi home">
            <span className={styles.brandMark}>CP</span>
            <span className={styles.brandName}>CHIRANJEEVI PEDDIKOTLA</span>
          </Link>

          <div className={styles.navLinks}>
            <Link href="/">Readiness Studio</Link>
            <Link href="/chat">AI Chat</Link>
          </div>
        </nav>

        <div className={styles.content}>
          <p className={styles.eyebrow}>
            <span className={styles.statusDot} />
            FRONTEND AI ENGINEERING · FE-AA3
          </p>

          <h1 id="hero-title">
            Ideas in motion.
            <br />
            <span>Clarity in every frame.</span>
          </h1>

          <p className={styles.intro}>
            I&apos;m Chiranjeevi — a developer building thoughtful web
            experiences, AI-powered tools, and interfaces that turn complex
            work into clear next steps.
          </p>

          <div className={styles.actions}>
            <Link href="/" className={styles.primaryAction}>
              Explore my studio <span aria-hidden="true">↗</span>
            </Link>
            <Link href="/chat" className={styles.secondaryAction}>
              Meet the AI assistant
            </Link>
          </div>
        </div>

        <div className={styles.bottomBar}>
          <div className={styles.features}>
            <div>
              <span className={styles.featureNumber}>01</span>
              <span>Custom GLSL shader</span>
            </div>
            <div>
              <span className={styles.featureNumber}>02</span>
              <span>Cursor-reactive flow</span>
            </div>
            <div>
              <span className={styles.featureNumber}>03</span>
              <span>Motion-aware rendering</span>
            </div>
          </div>

          <span className={styles.hint}>MOVE YOUR POINTER TO SHAPE THE LIGHT</span>
        </div>
      </section>
    </main>
  );
}