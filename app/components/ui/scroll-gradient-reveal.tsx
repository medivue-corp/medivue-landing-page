"use client";

import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";

/**
 * Scroll Gradient Reveal, after the Cycloto component (https://cycloto.com).
 *
 * A scroll-driven "rising hill" of colour. The section starts out showing `background` and `children`. As you scroll,
 * a soft hill of glow rises from the bottom of the screen; its edge is a blurred band of the gradient colours and its
 * inside is `afterColor`. Keep scrolling and the hill fills the screen. The stage stays pinned (sticky) meanwhile.
 *
 * Adapted for this project: plain CSS classes (no Tailwind), the canvas is transparent outside the hill so a
 * `background` can show through, and the stage exposes its progress to its children as CSS variables:
 *   --reveal  0 to 1, how far the hill has risen
 *   --tone    0 to 1, how dark the page behind the content has become (use it to switch text colours)
 *   --out     0 to 1, how far `children` have faded away     --in   0 to 1, how far `afterContent` has faded in
 * Drawn with WebGL, with film grain against colour banding. Without WebGL it falls back to a plain fade.
 */

export interface ScrollGradientRevealProps {
  /** The coloured edge of the hill, from light to dark (up to 7 colours). */
  gradient?: string[];
  /** Colour inside the hill once the reveal is complete. */
  afterColor?: string;
  /** How many screens of scrolling the reveal lasts (1.5 or more). */
  scrollLength?: number;
  /** The same, on phones (defaults to `scrollLength`). A shorter length suits a screen with no second act. */
  phoneScrollLength?: number;
  /** Hill height (0 = flat, 1.5 = very tall). */
  waveHeight?: number;
  /** Hill width (0.05 = narrow spike, 1 = wide dome). */
  waveWidth?: number;
  /** Hill position: 0 = left edge, 0.5 = middle, 1 = right edge. */
  wavePosition?: number;
  /** How wide the coloured edge is (0.05 to 1). */
  softness?: number;
  /** Film grain, also hides colour banding (0 to 20). */
  grain?: number;
  /** How gently it follows your scrolling (0 = instantly, 0.95 = very floaty). */
  smoothness?: number;
  /** Drawn under the hill (for example a shader or a photo). */
  background?: ReactNode;
  /** Pin the header's tone for the whole section, for a reveal that stays dark (or light) throughout. */
  holdTone?: "dark" | "light";
  /**
   * Set when the section goes from dark to light instead of light to dark: `data-tone-dark` (which the header reads)
   * is then true at the start and flips to false as the page turns light.
   */
  invertTone?: boolean;
  /** Pinned content, drawn over the hill. It fades out as the page turns dark. */
  children?: ReactNode;
  /** Content that fades in once the reveal is complete, on the finished colour. */
  afterContent?: ReactNode;
  label?: string;
  className?: string;
  style?: CSSProperties;
}

const MAX_COLORS = 8;

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const smooth = (a: number, b: number, v: number) => {
  const t = clamp01((v - a) / (b - a));
  return t * t * (3 - 2 * t);
};
/** The hill uses the first 85% of the scroll; the last 15% is a calm hold on the finished state. */
const revealOf = (raw: number) => clamp01(raw / 0.85);

// Turn any CSS colour into [r, g, b] numbers between 0 and 1.
let colorCtx: CanvasRenderingContext2D | null = null;
function toRGB(input: string): [number, number, number] {
  let str = String(input || "#000").trim();
  if (!colorCtx) colorCtx = document.createElement("canvas").getContext("2d");
  if (colorCtx) {
    colorCtx.fillStyle = "#000";
    colorCtx.fillStyle = str;
    str = String(colorCtx.fillStyle);
  }
  if (str[0] === "#") {
    const n = parseInt(str.slice(1, 7), 16);
    return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
  }
  const nums = str.match(/[\d.]+/g);
  if (nums && nums.length >= 3) return [+nums[0] / 255, +nums[1] / 255, +nums[2] / 255];
  return [0, 0, 0];
}

// ---------- WebGL ----------

const VERT = "attribute vec2 aPos; void main(){ gl_Position = vec4(aPos, 0.0, 1.0); }";
const FRAG = `
precision highp float;
uniform vec2 uRes;
uniform float uP;
uniform vec3 uCol[${MAX_COLORS}];
uniform float uCount;
uniform float uAmp;
uniform float uWidth;
uniform float uCenter;
uniform float uBand;
uniform float uGrain;
float hash(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
// Walk through the colour list: 0 = the lightest edge, 1 = the colour inside the hill.
vec3 ramp(float t){
  float seg = t * (uCount - 1.0);
  vec3 c = uCol[0];
  for (int i = 1; i < ${MAX_COLORS}; i++) {
    if (float(i) < uCount) {
      float k = clamp(seg - float(i - 1), 0.0, 1.0);
      c = mix(c, uCol[i], k);
    }
  }
  return c;
}
void main(){
  vec2 uv = gl_FragCoord.xy / uRes;
  float p = clamp(uP, 0.0, 1.0);
  // The hill grows quickly at first (one scroll click shows a glow)...
  float g = clamp(p / 0.5, 0.0, 1.0);
  float grow = 1.0 - (1.0 - g) * (1.0 - g);
  // ...while the whole thing rises slowly, then faster, to cover the screen.
  float rise = p * p * (3.0 - 2.0 * p);
  rise = pow(rise, 1.35);
  // On tall (portrait) screens, widen the hill so it doesn't look like a spike.
  float aspect = uRes.x / uRes.y;
  float w = uWidth * clamp(1.6 / aspect, 1.0, 1.9);
  float a = (uv.x - uCenter) / max(w, 0.01);
  float bell = exp(-a * a);
  float edge = rise * (1.0 + uBand + 0.02) + uAmp * grow * bell;
  float t = clamp((edge - uv.y) / max(uBand, 0.001), 0.0, 1.0);
  t = t * t * (3.0 - 2.0 * t);
  vec3 col = ramp(t);
  // Transparent outside the hill, so whatever is behind the canvas shows through.
  float alpha = smoothstep(0.0, 0.28, t);
  col += (hash(gl_FragCoord.xy + fract(uP * 97.0)) - 0.5) * (uGrain / 255.0);
  gl_FragColor = vec4(col * alpha, alpha);
}
`;

interface GLState {
  gl: WebGLRenderingContext;
  prog: WebGLProgram;
  vs: WebGLShader;
  fs: WebGLShader;
  buf: WebGLBuffer;
  u: Record<string, WebGLUniformLocation | null>;
}

function compile(gl: WebGLRenderingContext, type: number, src: string) {
  const sh = gl.createShader(type);
  if (!sh) return null;
  gl.shaderSource(sh, src);
  gl.compileShader(sh);
  if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
    gl.deleteShader(sh);
    return null;
  }
  return sh;
}

// Frees everything the GPU holds. Safe with missing parts.
function freeGL(
  gl: WebGLRenderingContext,
  p: { prog?: WebGLProgram | null; vs?: WebGLShader | null; fs?: WebGLShader | null; buf?: WebGLBuffer | null },
) {
  if (gl.isContextLost()) return;
  gl.useProgram(null);
  if (p.prog) {
    if (p.vs) gl.detachShader(p.prog, p.vs);
    if (p.fs) gl.detachShader(p.prog, p.fs);
    gl.deleteProgram(p.prog);
  }
  if (p.vs) gl.deleteShader(p.vs);
  if (p.fs) gl.deleteShader(p.fs);
  if (p.buf) gl.deleteBuffer(p.buf);
}

function initGL(canvas: HTMLCanvasElement): GLState | null {
  const gl = canvas.getContext("webgl", { antialias: false, alpha: true, premultipliedAlpha: true });
  if (!gl) return null;
  const vs = compile(gl, gl.VERTEX_SHADER, VERT);
  const fs = compile(gl, gl.FRAGMENT_SHADER, FRAG);
  const prog = vs && fs ? gl.createProgram() : null;
  if (!vs || !fs || !prog) {
    freeGL(gl, { vs, fs, prog });
    return null;
  }
  gl.attachShader(prog, vs);
  gl.attachShader(prog, fs);
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
    freeGL(gl, { vs, fs, prog });
    return null;
  }
  gl.useProgram(prog);
  const buf = gl.createBuffer();
  if (!buf) {
    freeGL(gl, { vs, fs, prog });
    return null;
  }
  gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  // One big triangle that covers the screen.
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(prog, "aPos");
  gl.enableVertexAttribArray(loc);
  gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  gl.clearColor(0, 0, 0, 0);
  const u: Record<string, WebGLUniformLocation | null> = {};
  ["uRes", "uP", "uCol", "uCount", "uAmp", "uWidth", "uCenter", "uBand", "uGrain"].forEach(
    (n) => (u[n] = gl.getUniformLocation(prog, n)),
  );
  return { gl, prog, vs, fs, buf, u };
}

export function ScrollGradientReveal({
  gradient = ["#9bf0d8", "#3cc7b4", "#14808a", "#0b4150"],
  afterColor = "#061714",
  scrollLength = 3,
  phoneScrollLength,
  waveHeight = 0.6,
  waveWidth = 0.25,
  wavePosition = 0.5,
  softness = 0.38,
  grain = 4,
  smoothness = 0.12,
  invertTone = false,
  holdTone,
  background,
  children,
  afterContent,
  label = "Scroll gradient reveal",
  className = "",
  style,
}: ScrollGradientRevealProps) {
  const trackRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const fadeRef = useRef<HTMLDivElement>(null);
  const [noGL, setNoGL] = useState(false);

  const colorList = [...gradient.filter(Boolean).slice(0, MAX_COLORS - 1), afterColor];
  const colorKey = colorList.join("|");

  // Everything the frame loop reads, refreshed after every render.
  const settingsRef = useRef({ colorKey, colorList, waveHeight, waveWidth, wavePosition, softness, grain, smoothness, invertTone, holdTone });
  const redrawRef = useRef<(() => void) | null>(null);
  useEffect(() => {
    settingsRef.current = { colorKey, colorList, waveHeight, waveWidth, wavePosition, softness, grain, smoothness, invertTone, holdTone };
    if (redrawRef.current) redrawRef.current();
  });

  useEffect(() => {
    const track = trackRef.current;
    const stage = stageRef.current;
    const canvas = canvasRef.current;
    if (!track || !stage || !canvas) return;

    let gl = initGL(canvas);
    if (!gl) setNoGL(true);
    let shown = 0; // progress currently drawn
    let target = 0; // progress the scroll position asks for
    let raf = 0;
    let visible = true;
    let colorsFor = "";
    let colors = new Float32Array(MAX_COLORS * 3);
    const mq = window.matchMedia ? window.matchMedia("(prefers-reduced-motion: reduce)") : null;

    const publish = () => {
      const reveal = revealOf(shown);
      const tone = smooth(0.42, 0.8, reveal);
      stage.style.setProperty("--reveal", reveal.toFixed(4));
      stage.style.setProperty("--tone", tone.toFixed(4));
      const out = smooth(0.1, 0.46, reveal);
      const inn = smooth(0.6, 0.92, reveal);
      stage.style.setProperty("--out", out.toFixed(4));
      stage.style.setProperty("--in", inn.toFixed(4));
      // Running dark to light, the peak of the hill reaches the header early, so the flip comes earlier too.
      const held = settingsRef.current.holdTone;
      stage.dataset.toneDark = held ? String(held === "dark") : String(settingsRef.current.invertTone ? reveal < 0.4 : tone > 0.5);
      stage.dataset.after = String(inn > 0.5);
      if (fadeRef.current) fadeRef.current.style.opacity = String(gl ? 0 : reveal);
    };

    const draw = () => {
      publish();
      if (!gl) return;
      const s = settingsRef.current;
      if (colorsFor !== s.colorKey) {
        colors = new Float32Array(MAX_COLORS * 3);
        s.colorList.forEach((c, i) => colors.set(toRGB(c), i * 3));
        colorsFor = s.colorKey;
      }
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      const w = Math.max(1, Math.round(canvas.clientWidth * dpr));
      const h = Math.max(1, Math.round(canvas.clientHeight * dpr));
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
      }
      const { gl: c, u } = gl;
      c.viewport(0, 0, w, h);
      c.clear(c.COLOR_BUFFER_BIT);
      c.uniform2f(u.uRes, w, h);
      c.uniform1f(u.uP, revealOf(shown));
      c.uniform3fv(u.uCol, colors);
      c.uniform1f(u.uCount, s.colorList.length);
      c.uniform1f(u.uAmp, s.waveHeight);
      c.uniform1f(u.uWidth, s.waveWidth);
      c.uniform1f(u.uCenter, s.wavePosition);
      c.uniform1f(u.uBand, Math.max(0.02, s.softness));
      c.uniform1f(u.uGrain, s.grain);
      c.drawArrays(c.TRIANGLES, 0, 3);
    };

    // How far through the section the page has scrolled.
    const read = () => {
      const rect = track.getBoundingClientRect();
      const total = rect.height - stage.offsetHeight;
      target = total > 0 ? clamp01(-rect.top / total) : 0;
    };
    const tick = () => {
      raf = 0;
      // Ease the drawn value toward the real scroll value.
      const k = mq && mq.matches ? 1 : 1 - clamp01(settingsRef.current.smoothness) * 0.9;
      const diff = target - shown;
      shown = Math.abs(diff) < 0.0005 ? target : shown + diff * k;
      draw();
      if (shown !== target) raf = requestAnimationFrame(tick);
    };
    const kick = () => {
      if (!visible) return;
      read();
      if (!raf) raf = requestAnimationFrame(tick);
    };
    redrawRef.current = draw;

    // Only do work while the section is on screen.
    let io: IntersectionObserver | null = null;
    if (typeof IntersectionObserver !== "undefined") {
      io = new IntersectionObserver(([e]) => {
        visible = e.isIntersecting;
        if (visible) kick();
      });
      io.observe(track);
    }
    let ro: ResizeObserver | null = null;
    if (typeof ResizeObserver !== "undefined") {
      ro = new ResizeObserver(() => {
        draw();
        kick();
      });
      ro.observe(stage);
    }
    const onLost = (e: Event) => {
      e.preventDefault();
      gl = null;
      setNoGL(true);
    };
    canvas.addEventListener("webglcontextlost", onLost);
    window.addEventListener("scroll", kick, { passive: true });
    window.addEventListener("resize", kick);
    read();
    shown = target;
    tick();

    return () => {
      redrawRef.current = null;
      window.removeEventListener("scroll", kick);
      window.removeEventListener("resize", kick);
      canvas.removeEventListener("webglcontextlost", onLost);
      if (io) io.disconnect();
      if (ro) ro.disconnect();
      if (raf) cancelAnimationFrame(raf);
      if (gl) freeGL(gl.gl, gl); // free GPU memory on unmount
      gl = null;
    };
  }, []);

  return (
    <section aria-label={label} className={`sgr ${className}`} style={style}>
      <div
        ref={trackRef}
        className="sgr__track"
        style={{ "--sgr-length": Math.max(1.5, scrollLength), "--sgr-length-phone": Math.max(1.5, phoneScrollLength ?? scrollLength) } as CSSProperties}
      >
        <div ref={stageRef} className="sgr__stage" data-tone-dark={holdTone ? String(holdTone === "dark") : invertTone ? "true" : undefined}>
          <div className="sgr__background">{background}</div>
          <canvas ref={canvasRef} aria-hidden="true" className="sgr__canvas" style={{ display: noGL ? "none" : "block" }} />
          {/* Fallback without WebGL: a plain fade to the finished colour. */}
          <div ref={fadeRef} aria-hidden="true" className="sgr__fade" style={{ background: afterColor, display: noGL ? "block" : "none" }} />
          <div className="sgr__content">{children}</div>
          {afterContent && <div className="sgr__after">{afterContent}</div>}
        </div>
      </div>
    </section>
  );
}

export default ScrollGradientReveal;
