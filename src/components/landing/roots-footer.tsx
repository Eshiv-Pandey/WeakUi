"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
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

// Real-time ray-casted 3D rectangular light tunnel with pointer-steered parallax,
// interactive light-wave pulses, and smooth anti-aliased architectural light ribs.
const FRAGMENT_SHADER = `
precision highp float;

varying vec2 v_uv;
uniform vec2 u_res;
uniform float u_time;
uniform float u_travel;
uniform vec2 u_pointer;
uniform float u_hoverGlow;
uniform float u_pulse;

float hash21(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}

void main() {
  vec2 uv = v_uv;
  float aspect = u_res.x / max(u_res.y, 1.0);

  // Smooth camera steering & horizon roll driven by pointer
  vec2 ptr = (u_pointer - 0.5) * 2.0;
  vec2 p = (uv - 0.5) * vec2(aspect, 1.0);
  p.y += 0.04;

  float roll = -ptr.x * 0.048;
  float cr = cos(roll);
  float sr = sin(roll);
  p = mat2(cr, -sr, sr, cr) * p;

  vec3 ro = vec3(ptr.x * 0.48, ptr.y * 0.26, 0.0);
  vec3 rd = normalize(vec3(p.x - ptr.x * 0.12, p.y - ptr.y * 0.06, 0.94));

  // Rectangular 3D corridor half-dimensions
  float halfW = 1.66;
  float halfH = 0.96;

  // Analytical ray-plane intersections for left/right walls and ceiling/floor
  float sx = rd.x >= 0.0 ? 1.0 : -1.0;
  float sy = rd.y >= 0.0 ? 1.0 : -1.0;
  float tx = (sx * halfW - ro.x) / (abs(rd.x) < 1e-4 ? 1e-4 * sx : rd.x);
  float ty = (sy * halfH - ro.y) / (abs(rd.y) < 1e-4 ? 1e-4 * sy : rd.y);

  bool isSide = tx < ty;
  float t = min(tx, ty);
  vec3 hit = ro + rd * t;
  float z = hit.z;

  // Normalized coordinate across each wall (-1..1)
  float wallCoord = isSide ? (hit.y / halfH) : (hit.x / halfW);

  // Smooth forward flow along the corridor
  float zFlow = z - u_travel;

  // Anti-aliased architectural light ribs & recessed luminous bays
  float aa = exp(-z * 0.11);
  float majorBay = 0.5 + 0.5 * cos(zFlow * 2.2);
  float ribSharp = pow(0.5 + 0.5 * cos(zFlow * 12.0), 4.0) * aa;
  float fineSlit = pow(0.5 + 0.5 * cos(zFlow * 24.0), 9.0) * 0.36 * exp(-z * 0.18);
  float wavePulse = 0.58 + 0.42 * sin(z * 0.38 - u_time * 1.25 + wallCoord * 0.45);

  float ribs = ribSharp * 0.72 + fineSlit + majorBay * 0.32 * exp(-z * 0.06);

  // Interactive click light ring surging from the portal toward the viewer
  float ringZ = mix(15.0, 0.4, u_pulse);
  float ringEnv = sin(u_pulse * 3.14159) * exp(-abs(z - ringZ) * 0.65);

  // Soft architectural wall falloff & 4 diagonal corner crease highlights
  float wallSoft = 0.66 + 0.34 * cos(wallCoord * 3.14159 * 0.5);
  float cornerDist = abs(tx - ty) / max(t, 0.001);
  float cornerEdge = exp(-cornerDist * 16.0) * exp(-z * 0.065);

  // Vanishing-point portal radiance
  float portal = smoothstep(2.5, 15.0, z);
  float coreBloom = smoothstep(6.2, 21.0, z);

  // Lush palette harmonized with WeakUi Roots obsidian + crimson + coral + warm cream
  vec3 cObsidian = vec3(0.027, 0.024, 0.024); // #070606
  vec3 cDeep     = vec3(0.052, 0.014, 0.024);
  vec3 cBerry    = vec3(0.35, 0.04, 0.11);
  vec3 cCrimson  = vec3(0.84, 0.15, 0.21);
  vec3 cCoral    = vec3(0.99, 0.48, 0.36);
  vec3 cPeach    = vec3(1.00, 0.78, 0.68);
  vec3 cWhite    = vec3(1.00, 0.96, 0.91);

  float depthMix = clamp(z / 11.5, 0.0, 1.0);
  vec3 wallColor = mix(cDeep, cBerry, smoothstep(0.0, 0.28, depthMix));
  wallColor = mix(wallColor, cCrimson, smoothstep(0.18, 0.58, depthMix));
  wallColor = mix(wallColor, cCoral, smoothstep(0.48, 0.85, depthMix));
  wallColor = mix(wallColor, cPeach, smoothstep(0.76, 1.0, depthMix));

  float surfaceGain = isSide ? 1.08 : 0.78;
  vec3 col = wallColor * (0.58 + 0.42 * wallSoft) * surfaceGain;

  // Glowing architectural ribs & interactive surge ring
  vec3 ribColor = mix(cCrimson, cPeach, smoothstep(0.15, 0.85, depthMix + wavePulse * 0.25));
  col += ribColor * ribs * wavePulse * (isSide ? 0.76 : 0.54);
  col += mix(cCoral, cWhite, 0.65) * ringEnv * (0.65 + 0.35 * ribs);

  // Corner crease highlights defining the 3D corridor geometry
  col += mix(cCoral, cWhite, 0.45) * cornerEdge * (0.30 + u_hoverGlow * 0.16);

  // Radiant vanishing-point light portal boosted subtly on link hover
  col = mix(col, cPeach, portal * (0.72 + u_hoverGlow * 0.08));
  col = mix(col, cWhite, coreBloom * (0.90 + u_hoverGlow * 0.06));

  // Seamless obsidian canopy fade at the very top edge so it melts into the section above
  float topCanopy = smoothstep(0.56, 1.0, uv.y);
  col = mix(col, col * 0.36 + cObsidian * 0.64, topCanopy * 0.82);
  float topSeam = smoothstep(1.0, 0.86, uv.y);
  col = mix(cObsidian, col, topSeam);

  // Gentle vignette & organic micro-grain
  float vig = 1.0 - 0.24 * dot((uv - 0.5) * vec2(1.12, 1.0), (uv - 0.5) * vec2(1.12, 1.0));
  col *= vig;
  float grain = (hash21(gl_FragCoord.xy + fract(u_time)) - 0.5) * 0.015;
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

  const elapsedRef = useRef(0);
  const travelRef = useRef(0);
  const speedBoostRef = useRef(0);
  const hoverTargetRef = useRef(0);
  const hoverCurrentRef = useRef(0);
  const pulseRef = useRef(1); // 1 = idle, 0..1 = active light wave
  const pointerTargetRef = useRef({ x: 0.5, y: 0.5 });
  const pointerCurrentRef = useRef({ x: 0.5, y: 0.5 });
  const lastPointerRef = useRef({ x: 0.5, y: 0.5 });
  const drawRef = useRef<((dt: number) => void) | null>(null);

  // WebGL 3D rectangular light tunnel setup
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
    const travelLoc = gl.getUniformLocation(program, "u_travel");
    const pointerLoc = gl.getUniformLocation(program, "u_pointer");
    const hoverLoc = gl.getUniformLocation(program, "u_hoverGlow");
    const pulseLoc = gl.getUniformLocation(program, "u_pulse");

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

      // Smooth exponential pointer damping toward target or neutral center
      const target = pointerTargetRef.current;
      const current = pointerCurrentRef.current;
      const pointerDamping = 1 - Math.exp(-dt * 5.5);
      current.x += (target.x - current.x) * pointerDamping;
      current.y += (target.y - current.y) * pointerDamping;

      speedBoostRef.current *= Math.exp(-dt * 3.5);
      travelRef.current += dt * (1.1 + speedBoostRef.current * 2.4 + hoverCurrentRef.current * 0.45);

      const hoverDamping = 1 - Math.exp(-dt * 6.0);
      hoverCurrentRef.current += (hoverTargetRef.current - hoverCurrentRef.current) * hoverDamping;

      if (pulseRef.current < 1) {
        pulseRef.current = Math.min(1, pulseRef.current + dt * 1.15);
      }

      gl.useProgram(program);
      gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
      gl.enableVertexAttribArray(posLoc);
      gl.vertexAttribPointer(posLoc, 2, gl.FLOAT, false, 0, 0);
      gl.uniform2f(resLoc, canvas.width, canvas.height);
      gl.uniform1f(timeLoc, elapsedRef.current);
      gl.uniform1f(travelLoc, travelRef.current);
      gl.uniform2f(pointerLoc, current.x, current.y);
      gl.uniform1f(hoverLoc, hoverCurrentRef.current);
      gl.uniform1f(pulseLoc, pulseRef.current);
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
    const dx = nx - lastPointerRef.current.x;
    const dy = ny - lastPointerRef.current.y;
    const velocity = Math.min(Math.hypot(dx, dy) * 18, 1.4);
    speedBoostRef.current = Math.max(speedBoostRef.current, velocity);
    lastPointerRef.current.x = nx;
    lastPointerRef.current.y = ny;
    pointerTargetRef.current.x = nx;
    pointerTargetRef.current.y = ny;
  };

  const handlePointerReset = () => {
    pointerTargetRef.current.x = 0.5;
    pointerTargetRef.current.y = 0.5;
    hoverTargetRef.current = 0;
  };

  const handlePointerDown = (event: React.PointerEvent<HTMLElement>) => {
    if (event.pointerType === "touch") return;
    pulseRef.current = 0;
  };

  const handleInteractiveEnter = () => {
    hoverTargetRef.current = 1;
  };

  const handleInteractiveLeave = () => {
    hoverTargetRef.current = 0;
  };

  return (
    <footer
      ref={footerRef}
      className="roots-footer"
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerReset}
      onPointerCancel={handlePointerReset}
      onPointerDown={handlePointerDown}
    >
      <canvas ref={canvasRef} className="roots-tunnel-canvas" aria-hidden="true" />

      <div className="roots-shell roots-footer-content">
        <div className="roots-footer-top">
          <div className="roots-footer-brand">
            <Link
              className="roots-footer-mark"
              href="/"
              aria-label="WeakUi home"
              onMouseEnter={handleInteractiveEnter}
              onMouseLeave={handleInteractiveLeave}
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
                onMouseEnter={handleInteractiveEnter}
                onMouseLeave={handleInteractiveLeave}
              >
                eshiv pandey
              </a>
            </p>
          </div>

          <nav
            className="roots-footer-nav"
            aria-label="Footer navigation"
            onMouseEnter={handleInteractiveEnter}
            onMouseLeave={handleInteractiveLeave}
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
        </div>
      </div>
    </footer>
  );
}
