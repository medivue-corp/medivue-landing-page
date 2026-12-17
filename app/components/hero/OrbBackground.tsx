"use client";

import { useEffect, useRef } from "react";

const VERTEX = `
attribute vec2 a_position;
void main() { gl_Position = vec4(a_position, 0.0, 1.0); }
`;

/**
 * A soft "orb" of light in Medivue's blues and greens, centred on the hero, plus
 * vignette and film grain. Derived from the Orb light-shader recipe: a fbm-wobbled radial field mapped through a
 * four-stop palette.
 */
const FRAGMENT = `
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif

uniform vec2 u_resolution;
uniform float u_time;

const vec3 C0 = vec3(0.020, 0.060, 0.170);
const vec3 C1 = vec3(0.050, 0.250, 0.620);
const vec3 C2 = vec3(0.100, 0.560, 0.880);
const vec3 C3 = vec3(0.420, 0.930, 0.840);

float hash21(vec2 p) {
#ifndef GL_FRAGMENT_PRECISION_HIGH
  p = mod(p, 31.0);
#endif
  p = fract(p * vec2(234.34, 435.345));
  p += dot(p, p + 34.23);
  return fract(p.x * p.y);
}

float grainHash(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * 0.1031);
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}

float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash21(i), hash21(i + vec2(1.0, 0.0)), u.x),
             mix(hash21(i + vec2(0.0, 1.0)), hash21(i + vec2(1.0, 1.0)), u.x), u.y);
}

float fbm(vec2 p) {
  float v = 0.0;
  float a = 0.5;
  for (int i = 0; i < 5; i++) {
    v += a * noise(p);
    p = p * 2.03 + vec2(17.0, 9.2);
    a *= 0.5;
  }
  return v;
}

vec3 palette(float x) {
  x = clamp(x, 0.0, 1.0) * 3.0;
  vec3 c = mix(C0, C1, smoothstep(0.0, 1.0, clamp(x, 0.0, 1.0)));
  c = mix(c, C2, smoothstep(0.0, 1.0, clamp(x - 1.0, 0.0, 1.0)));
  return mix(c, C3, smoothstep(0.0, 1.0, clamp(x - 2.0, 0.0, 1.0)));
}

void main() {
  vec2 frag = gl_FragCoord.xy;
  float m = min(u_resolution.x, u_resolution.y);

  vec2 q = frag;

  vec2 p = (q - 0.5 * u_resolution) / m * 1.45;
  float wob = fbm(p * 2.0 + u_time * 0.22) - 0.5;
  float d = length(p) + wob * 0.34;
  float core = 1.0 - smoothstep(0.0, 0.85, d);
  float halo = exp(-d * 2.5) * 0.5;
  // A bright blue core that cools through teal and fades smoothly to black at the edges.
  vec3 col = mix(vec3(0.16, 0.58, 0.86), vec3(0.07, 0.38, 0.80), smoothstep(0.0, 0.5, d));
  col = mix(col, vec3(0.05, 0.42, 0.52), smoothstep(0.4, 0.95, d));
  col += vec3(0.10, 0.22, 0.16) * exp(-d * 3.5);
  col *= 0.8;
  col = mix(col, vec3(0.008, 0.02, 0.035), smoothstep(0.3, 1.05, d));

  // Vignette and grain.
  float vd = length(frag / u_resolution - 0.5) * 1.41421356;
  col *= 1.0 - 0.85 * smoothstep(0.4, 1.05, vd);
  col += (grainHash(frag) - 0.5) * 0.045;

  gl_FragColor = vec4(clamp(col, 0.0, 1.0), 1.0);
}
`;

function compile(gl: WebGLRenderingContext, type: number, source: string) {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    console.warn("OrbBackground shader:", gl.getShaderInfoLog(shader));
    gl.deleteShader(shader);
    return null;
  }
  return shader;
}

export default function OrbBackground({ className = "" }: { className?: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current!;
    const gl = canvas.getContext("webgl", { antialias: false, alpha: false, powerPreference: "low-power" });
    if (!gl) return;

    const vertex = compile(gl, gl.VERTEX_SHADER, VERTEX);
    const fragment = compile(gl, gl.FRAGMENT_SHADER, FRAGMENT);
    const program = gl.createProgram();
    if (!vertex || !fragment || !program) return;
    gl.attachShader(program, vertex);
    gl.attachShader(program, fragment);
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return;
    gl.useProgram(program);

    // One oversized triangle covers the screen.
    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const position = gl.getAttribLocation(program, "a_position");
    gl.enableVertexAttribArray(position);
    gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);

    const uResolution = gl.getUniformLocation(program, "u_resolution");
    const uTime = gl.getUniformLocation(program, "u_time");

    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let width = 1;
    let height = 1;
    let dpr = 1;

    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      const rect = canvas.getBoundingClientRect();
      width = Math.max(1, Math.round(rect.width * dpr));
      height = Math.max(1, Math.round(rect.height * dpr));
      canvas.width = width;
      canvas.height = height;
      gl.viewport(0, 0, width, height);
    };
    resize();
    const resizeObserver = new ResizeObserver(() => {
      resize();
      if (reduced) render(0);
    });
    resizeObserver.observe(canvas);

    function render(seconds: number) {
      gl!.uniform2f(uResolution, width, height);
      gl!.uniform1f(uTime, seconds);
      gl!.drawArrays(gl!.TRIANGLES, 0, 3);
    }

    if (reduced) {
      render(0);
      return () => {
        resizeObserver.disconnect();
      };
    }

    let frame = 0;
    let running = false;
    let onScreen = true;
    let elapsed = 0;
    let last = 0;
    const loop = (now: number) => {
      if (document.hidden || !onScreen) {
        running = false;
        return;
      }
      elapsed += Math.min(0.05, (now - last) / 1000) * 0.6;
      last = now;
      render(elapsed);
      frame = requestAnimationFrame(loop);
    };
    const wake = () => {
      if (running || document.hidden || !onScreen) return;
      running = true;
      last = performance.now();
      frame = requestAnimationFrame(loop);
    };
    const io = new IntersectionObserver(([entry]) => {
      onScreen = entry.isIntersecting;
      if (onScreen) wake();
    });
    io.observe(canvas);
    document.addEventListener("visibilitychange", wake);
    wake();

    return () => {
      cancelAnimationFrame(frame);
      io.disconnect();
      resizeObserver.disconnect();
      document.removeEventListener("visibilitychange", wake);
      gl.deleteProgram(program);
      gl.deleteShader(vertex);
      gl.deleteShader(fragment);
      gl.deleteBuffer(buffer);
    };
  }, []);

  return <canvas ref={canvasRef} className={className} aria-hidden="true" />;
}
