"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowUp, ArrowUpRight, Pause, Play } from "lucide-react";
import { WeakUiMark } from "./pixel-icon";
import { useMotionActivity } from "../ui/use-motion-activity";
import { MAINTAINER_URL, PROJECT_GITHUB_URL } from "../../lib/site-links";

const VERTEX_SHADER = `
attribute vec2 a_pos;
varying vec2 v_uv;
void main() {
  v_uv = a_pos * 0.5 + 0.5;
  gl_Position = vec4(a_pos, 0.0, 1.0);
}
`;

// Real-time ray-casted curved elliptical light tunnel: (x / 1.66)^2 + (y / 0.96)^2 = 1
const FRAGMENT_SHADER = `
precision highp float;

varying vec2 v_uv;
uniform vec2 u_res;
uniform float u_time;
uniform vec2 u_pointer;

float hash21(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}

void main() {
  vec2 uv = v_uv;
  float aspect = u_res.x / max(u_res.y, 1.0);

  // Subtle camera steering & horizon roll driven by damped pointer
  vec2 ptr = (u_pointer - 0.5) * 2.0;
  vec2 p = (uv - 0.5) * vec2(aspect, 1.0);
  p.y += 0.04;

  float roll = -ptr.x * 0.016;
  float cr = cos(roll);
  float sr = sin(roll);
  p = mat2(cr, -sr, sr, cr) * p;

  vec3 ro = vec3(ptr.x * 0.14, ptr.y * 0.075, 0.0);
  vec3 rd = normalize(vec3(p.x - ptr.x * 0.032, p.y - ptr.y * 0.018, 0.94));

  // Analytical ray-elliptical cylinder solve: (x / 1.66)^2 + (y / 0.96)^2 = 1
  vec2 rad = vec2(1.66, 0.96);
  vec2 o = ro.xy / rad;
  vec2 d = rd.xy / rad;
  float a = max(dot(d, d), 1e-6);
  float b = dot(o, d);
  float c = dot(o, o) - 1.0;
  float disc = max(b * b - a * c, 0.0);
  float t = (-b + sqrt(disc)) / a;

  vec3 hit = ro + rd * t;
  float z = hit.z;

  // Continuous shading around the curved wall (no corner creases)
  vec2 hitNorm = clamp(hit.xy / rad, -1.0, 1.0);
  float sideWeight = hitNorm.x * hitNorm.x;

  // Calm forward flow & smooth curved architectural light ribs
  float zFlow = z - u_time * 0.72;
  float aa = exp(-z * 0.14);
  float majorBay = 0.5 + 0.5 * cos(zFlow * 2.1);
  float ribWave = 0.5 + 0.5 * cos(zFlow * 8.5);
  float ribSq = ribWave * ribWave;
  float ribSharp = ribSq * ribSq * aa;
  float slitWave = 0.5 + 0.5 * cos(zFlow * 17.0);
  float slit2 = slitWave * slitWave;
  float slit4 = slit2 * slit2;
  float fineSlit = slit4 * slit4 * 0.26 * exp(-z * 0.20);
  float wavePulse = 0.74 + 0.26 * sin(z * 0.34 - u_time * 0.85 + hitNorm.x * 0.4);
  float ribs = ribSharp * 0.52 + fineSlit + majorBay * 0.24 * exp(-z * 0.06);

  // Dim crimson palette with a small warm center
  vec3 cObsidian = vec3(0.027, 0.024, 0.024); // #070606
  vec3 cDeep     = vec3(0.042, 0.011, 0.017);
  vec3 cWine     = vec3(0.160, 0.021, 0.038);
  vec3 cCrimson  = vec3(0.420, 0.052, 0.076);
  vec3 cEmber    = vec3(0.750, 0.205, 0.135);
  vec3 cWarm     = vec3(0.950, 0.610, 0.420);
  vec3 cCore     = vec3(1.000, 0.880, 0.740);

  float depthMix = 1.0 - exp(-z * 0.22);
  vec3 wallColor = mix(cDeep, cWine, smoothstep(0.06, 0.36, depthMix));
  wallColor = mix(wallColor, cCrimson, smoothstep(0.32, 0.76, depthMix));
  wallColor = mix(wallColor, cEmber, smoothstep(0.74, 0.98, depthMix));

  float wallCurve = 0.72 + 0.28 * sideWeight;
  vec3 col = wallColor * wallCurve;

  // Subtle glowing elliptical ribs
  vec3 ribColor = mix(cCrimson, cEmber, smoothstep(0.28, 0.90, depthMix));
  col += ribColor * ribs * wavePulse * (0.60 + 0.44 * sideWeight);

  // Small warm vanishing-point center
  float innerGlow = smoothstep(7.5, 17.0, z);
  float warmHalo = smoothstep(10.5, 23.5, z);
  float warmCore = smoothstep(17.0, 34.0, z);
  col = mix(col, cEmber, innerGlow * 0.50);
  col = mix(col, cWarm, warmHalo * 0.58);
  col = mix(col, cCore, warmCore * 0.76);

  // Gentle vignette & organic micro-grain
  vec2 vp = (uv - 0.5) * vec2(1.16, 1.05);
  float vig = 1.0 - 0.32 * dot(vp, vp);
  col *= max(vig, 0.48);
  float grain = (hash21(gl_FragCoord.xy + fract(u_time)) - 0.5) * 0.012;
  col = max(col + grain, cObsidian);

  gl_FragColor = vec4(col, 1.0);
}
`;

function compileShader(gl: WebGLRenderingContext, type: number, source: string): WebGLShader | null {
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

export function RootsFooter() {
  const footerRef = useRef<HTMLElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [paused, setPaused] = useState(false);

  const elapsedRef = useRef(0);
  const pointerTargetRef = useRef({ x: 0.5, y: 0.5 });
  const pointerCurrentRef = useRef({ x: 0.5, y: 0.5 });
  const drawRef = useRef<((dt: number) => void) | null>(null);

  // WebGL curved elliptical light tunnel setup
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    canvas.dataset.ready = "false";
    const gl = canvas.getContext("webgl", { alpha: false, antialias: false, powerPreference: "high-performance" });
    if (!gl) return;

    const vs = compileShader(gl, gl.VERTEX_SHADER, VERTEX_SHADER);
    const fs = compileShader(gl, gl.FRAGMENT_SHADER, FRAGMENT_SHADER);
    if (!vs || !fs) {
      if (vs) gl.deleteShader(vs);
      if (fs) gl.deleteShader(fs);
      return;
    }

    const program = gl.createProgram();
    if (!program) {
      gl.deleteShader(vs);
      gl.deleteShader(fs);
      return;
    }
    gl.attachShader(program, vs);
    gl.attachShader(program, fs);
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      gl.deleteShader(vs);
      gl.deleteShader(fs);
      gl.deleteProgram(program);
      return;
    }

    const buffer = gl.createBuffer();
    if (!buffer) {
      gl.deleteShader(vs);
      gl.deleteShader(fs);
      gl.deleteProgram(program);
      return;
    }
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);

    const posLoc = gl.getAttribLocation(program, "a_pos");
    const resLoc = gl.getUniformLocation(program, "u_res");
    const timeLoc = gl.getUniformLocation(program, "u_time");
    const pointerLoc = gl.getUniformLocation(program, "u_pointer");

    let contextLost = false;

    const resize = () => {
      if (contextLost) return;
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 1.75);
      const width = Math.max(1, Math.round(rect.width * dpr));
      const height = Math.max(1, Math.round(rect.height * dpr));
      if (canvas.width !== width || canvas.height !== height) {
        canvas.width = width;
        canvas.height = height;
        gl.viewport(0, 0, width, height);
      }
    };

    const draw = (dt: number) => {
      if (contextLost || gl.isContextLost()) return;
      elapsedRef.current += dt;

      // Subtle slow exponential pointer damping toward target or neutral center
      const target = pointerTargetRef.current;
      const current = pointerCurrentRef.current;
      const damping = 1 - Math.exp(-dt * 2.0);
      current.x += (target.x - current.x) * damping;
      current.y += (target.y - current.y) * damping;

      gl.useProgram(program);
      gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
      gl.enableVertexAttribArray(posLoc);
      gl.vertexAttribPointer(posLoc, 2, gl.FLOAT, false, 0, 0);
      gl.uniform2f(resLoc, canvas.width, canvas.height);
      gl.uniform1f(timeLoc, elapsedRef.current);
      gl.uniform2f(pointerLoc, current.x, current.y);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    };

    const handleContextLost = (event: Event) => {
      event.preventDefault();
      contextLost = true;
      canvas.dataset.ready = "false";
    };
    canvas.addEventListener("webglcontextlost", handleContextLost);

    drawRef.current = draw;
    resize();
    draw(0);
    if (!contextLost && !gl.isContextLost()) {
      canvas.dataset.ready = "true";
    }

    const ro = new ResizeObserver(() => {
      resize();
      draw(0);
    });
    ro.observe(canvas);

    return () => {
      drawRef.current = null;
      ro.disconnect();
      canvas.removeEventListener("webglcontextlost", handleContextLost);
      canvas.dataset.ready = "false";
      gl.deleteBuffer(buffer);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
      gl.deleteProgram(program);
    };
  }, []);

  useMotionActivity(footerRef, {
    paused,
    publishClock: false,
    onFrame({ delta }) {
      drawRef.current?.(Math.min(delta / 1000, 0.05));
    },
  });

  const handlePointerMove = (event: React.PointerEvent<HTMLElement>) => {
    if (event.pointerType === "touch") return;
    const rect = event.currentTarget.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const nx = Math.min(Math.max((event.clientX - rect.left) / rect.width, 0), 1);
    const ny = Math.min(Math.max(1 - (event.clientY - rect.top) / rect.height, 0), 1);
    pointerTargetRef.current.x = nx;
    pointerTargetRef.current.y = ny;
  };

  const handlePointerReset = () => {
    pointerTargetRef.current.x = 0.5;
    pointerTargetRef.current.y = 0.5;
  };

  const handleBackToTop = () => {
    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({ top: 0, behavior: prefersReducedMotion ? "instant" : "smooth" });
  };

  return (
    <footer
      ref={footerRef}
      className="roots-footer"
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerReset}
      onPointerCancel={handlePointerReset}
    >
      <canvas ref={canvasRef} className="roots-tunnel-canvas" aria-hidden="true" />

      <div className="roots-shell roots-footer-content">
        <div className="roots-footer-top">
          <div className="roots-footer-brand">
            <Link
              className="roots-footer-mark"
              href="/"
              aria-label="WeakUi home"
            >
              <WeakUiMark />
              <span>WeakUi.</span>
            </Link>
            <p className="roots-footer-tagline">
              open source react components with a pixel soul.
            </p>
            <p className="roots-footer-credit">
              made by{" "}
              <a
                href={MAINTAINER_URL}
                className="roots-credit-link"
              >
                eshiv pandey
              </a>
            </p>
          </div>

          <nav
            className="roots-footer-nav"
            aria-label="Footer navigation"
          >
            <div className="roots-footer-col">
              <h2>library</h2>
              <ul>
                <li><Link href="/components" prefetch={false}>components</Link></li>
                <li><Link href="/blocks" prefetch={false}>blocks</Link></li>
                <li><Link href="/components/morphing-icons" prefetch={false}>morphing icons</Link></li>
                <li><Link href="/stickers" prefetch={false}>stickers</Link></li>
              </ul>
            </div>
            <div className="roots-footer-col">
              <h2>resources</h2>
              <ul>
                <li><Link href="/docs" prefetch={false}>docs</Link></li>
                <li><Link href="/brand" prefetch={false}>brand</Link></li>
                <li><Link href="/sponsors" prefetch={false}>sponsors</Link></li>
                <li>
                  <a href={PROJECT_GITHUB_URL}>
                    github <ArrowUpRight size={13} aria-hidden="true" />
                  </a>
                </li>
              </ul>
            </div>
            <div className="roots-footer-col">
              <h2>project</h2>
              <ul>
                <li><Link href="/license" prefetch={false}>license</Link></li>
                <li><Link href="/privacy" prefetch={false}>privacy</Link></li>
                <li><Link href="/report-issue" prefetch={false}>report issue</Link></li>
              </ul>
            </div>
          </nav>
        </div>

        <div className="roots-footer-bottom">
          <div className="roots-footer-legal">
            <span>© {new Date().getUTCFullYear()} weakui</span>
            <span className="roots-footer-sep" aria-hidden="true">/</span>
            <span>open source under mit</span>
          </div>

          <div className="roots-footer-controls">
            <button
              type="button"
              className="roots-footer-toggle"
              aria-label={paused ? "Resume light" : "Pause light"}
              aria-pressed={paused}
              onClick={() => setPaused((value) => !value)}
            >
              {paused ? <Play size={12} fill="currentColor" aria-hidden="true" /> : <Pause size={12} fill="currentColor" aria-hidden="true" />}
              <span>{paused ? "resume light" : "pause light"}</span>
            </button>

            <button
              type="button"
              className="roots-back-top"
              onClick={handleBackToTop}
            >
              <span>back to top</span>
              <ArrowUp size={13} aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}
