"use client";

import { useEffect, useRef } from "react";

const LOGO_SRC = "/logo/svg/neoforge-logo-dark.svg";

/** Density ramp: index 0 is an empty cell, 9 the densest glyph. */
const RAMP = " .:-=+*#%@";
const SPARK_RAMP = ".'+*@";
const GLOW_RAMP = ".:+*";

type RGB = readonly [number, number, number];
const GROUND: RGB = [27, 29, 36];
const BONE: RGB = [248, 247, 244];
const FORGE: RGB = [240, 120, 58];
const HOT: RGB = [255, 222, 186];
const GROUND_CSS = `rgb(${GROUND.join(",")})`;
const SUBSTRATE = "rgba(248,247,244,0.1)";
/** The substrate period as a solid colour (bone at 10% over ground), the glow's starting point. */
const SUBSTRATE_RGB: RGB = [GROUND[0] + (BONE[0] - GROUND[0]) * 0.1, GROUND[1] + (BONE[1] - GROUND[1]) * 0.1, GROUND[2] + (BONE[2] - GROUND[2]) * 0.1];

/** Regions of the 337×64 logo SVG, in its own units. */
const LOCKUP = { x: 8, y: 10, w: 321, h: 44 };
const MARK = { x: 8, y: 10, w: 72, h: 44 };
const WORD = { x: 99, y: 19, w: 230, h: 26 };
/** Stacked (phone) layout, in wordmark units: mark scaled up over the wordmark. */
const STACK_MARK_SCALE = 1.4;
const STACK_GAP = 16;
const CAP_UNITS = 24;
const ROWS_PER_CAP = 11;
/** Phones get a whole number of rows per cap, so letter edges land on cell edges. */
const ROWS_PER_CAP_STACKED = 7;
const CAP_TOP = 1; // units from WORD.y down to the top of the capitals
const MIN_GLYPH = 5.5;
const MIN_GLYPH_STACKED = 4.75;
const LINE = 1.05; // cell height as a multiple of the glyph size
const WEIGHT = 700;

const RASTER_SCALE = 6; // logo rasterised at 6× before sampling
const SUPERSAMPLE = 4; // sub-samples per cell edge

const INTRO_DELAY = 0.15;
const CELL_FORGE = 0.5; // seconds a cell spends cooling into place
/** The first hammer strike lands as the last cells cool. */
const FIRST_STRIKE = INTRO_DELAY + 0.55 + 0.45 + CELL_FORGE * 0.6;

type Spark = { x: number; y: number; vx: number; vy: number; life: number; age: number };

type Grid = {
  cols: number;
  rows: number;
  cw: number;
  ch: number;
  fs: number;
  level: Uint8Array; // target ramp index for logo cells
  ink: Uint8Array; // 0 none, 1 bone, 2 forge
  delay: Float32Array; // forge-in delay per logo cell
  heat: Float32Array;
  logoCells: Int32Array;
  anvil: { x: number; y: number; w: number };
  ground: HTMLCanvasElement;
};

const mix = (a: RGB, b: RGB, t: number): string => {
  const k = Math.min(1, Math.max(0, t));
  return `rgb(${a[0] + (b[0] - a[0]) * k | 0},${a[1] + (b[1] - a[1]) * k | 0},${a[2] + (b[2] - a[2]) * k | 0})`;
};

const easeOut = (t: number) => 1 - Math.pow(1 - Math.min(1, Math.max(0, t)), 4);

function loadImage(src: string) {
  return new Promise<HTMLImageElement>((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
}

export function GlyphForge() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const stage = stageRef.current;
    const host = canvas?.parentElement;
    if (!canvas || !stage || !host) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    const family =
      getComputedStyle(document.documentElement).getPropertyValue("--font-martian").trim() ||
      "ui-monospace, monospace";

    let raster: HTMLCanvasElement | null = null;
    let grid: Grid | null = null;
    let dpr = 1;
    let start = -1;
    let raf = 0;
    let strikeTimer = 0;
    let last = 0;
    let disposed = false;
    let struck = false;
    const sparks: Spark[] = [];
    const pointer = { x: -1, y: -1, active: false, moved: false };

    function build() {
      if (!raster || !canvas || !stage || !host) return;
      const hostRect = host.getBoundingClientRect();
      const rect = stage.getBoundingClientRect();
      const W = hostRect.width;
      const H = hostRect.height;
      if (W === 0 || H === 0 || rect.width === 0) return;

      dpr = Math.min(window.devicePixelRatio || 1, 3);
      canvas.width = Math.round(W * dpr);
      canvas.height = Math.round(H * dpr);

      const stacked = rect.width / rect.height < 4;
      const unit = stacked ? rect.width / WORD.w : rect.width / LOCKUP.w;
      const cap = CAP_UNITS * unit;
      // Stacked uses fewer rows on narrow screens rather than letting a cap straddle cells.
      const rowsPerCap = stacked
        ? Math.min(ROWS_PER_CAP_STACKED, Math.floor(cap / (MIN_GLYPH_STACKED * LINE)))
        : ROWS_PER_CAP;
      const minGlyph = stacked ? MIN_GLYPH_STACKED : MIN_GLYPH;
      const fs = Math.min(14, Math.max(minGlyph, cap / (rowsPerCap * LINE)));

      ctx!.font = `${WEIGHT} ${fs}px ${family}`;
      const cw = ctx!.measureText("@").width || fs * 0.62;
      const ch = fs * LINE;
      const cols = Math.ceil(W / cw);
      const rows = Math.ceil(H / ch);

      // Paint the logo into a sample buffer laid out on the cell grid.
      const S = SUPERSAMPLE;
      const sample = document.createElement("canvas");
      sample.width = cols * S;
      sample.height = rows * S;
      const sctx = sample.getContext("2d", { willReadFrequently: true })!;
      const fx = S / cw;
      const fy = S / ch;
      const ox = rect.left - hostRect.left;
      const oy = rect.top - hostRect.top;
      const R = RASTER_SCALE;
      const blit = (
        src: { x: number; y: number; w: number; h: number },
        dx: number,
        dy: number,
        dw: number,
        dh: number,
      ) =>
        sctx.drawImage(raster!, src.x * R, src.y * R, src.w * R, src.h * R, (ox + dx) * fx, (oy + dy) * fy, dw * fx, dh * fy);

      if (stacked) {
        const markW = MARK.w * STACK_MARK_SCALE * unit;
        const markH = MARK.h * STACK_MARK_SCALE * unit;
        blit(MARK, (rect.width - markW) / 2, 0, markW, markH);
        // Nudge the wordmark so its cap top sits exactly on a row boundary.
        const capTop = oy + markH + (STACK_GAP + CAP_TOP) * unit;
        const snap = Math.round(capTop / ch) * ch - capTop;
        blit(WORD, 0, markH + STACK_GAP * unit + snap, WORD.w * unit, WORD.h * unit);
      } else {
        blit(LOCKUP, 0, 0, rect.width, rect.height);
      }

      const data = sctx.getImageData(0, 0, sample.width, sample.height).data;
      const n = cols * rows;
      const level = new Uint8Array(n);
      const ink = new Uint8Array(n);
      const delay = new Float32Array(n);
      const logo: number[] = [];
      let ax0 = Infinity;
      let ax1 = -Infinity;
      let ay0 = Infinity;
      const stageCols = rect.width / cw;
      const stageCol0 = ox / cw;

      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          let a = 0;
          let rr = 0;
          let bb = 0;
          for (let sy = 0; sy < S; sy++) {
            let p = ((r * S + sy) * sample.width + c * S) * 4;
            for (let sx = 0; sx < S; sx++, p += 4) {
              const al = data[p + 3];
              a += al;
              rr += data[p] * al;
              bb += data[p + 2] * al;
            }
          }
          const cov = a / (S * S * 255);
          if (cov < 0.05) continue;
          const i = r * cols + c;
          // Solid interiors carry a grain of the ramp's top three steps, so tone is never binary.
          // The small stacked grid trades that for crisp edges: faint cells drop, the rest ink heavily.
          if (stacked && cov < 0.3) continue;
          const grain = cov > 0.9 ? ((i * 2246822519) >>> 0) % (stacked ? 2 : 3) : 0;
          level[i] = Math.max(1, Math.min(9, Math.round(Math.pow(cov, stacked ? 0.35 : 0.75) * 9) - grain));
          const isForge = (rr - bb) / a > 80;
          ink[i] = isForge ? 2 : 1;
          // Forge sweeps left to right with a scatter of noise.
          delay[i] = INTRO_DELAY + ((c - stageCol0) / stageCols) * 0.55 + Math.random() * 0.45;
          logo.push(i);
          if (isForge) {
            ax0 = Math.min(ax0, c);
            ax1 = Math.max(ax1, c);
            ay0 = Math.min(ay0, r);
          }
        }
      }

      const anvil = Number.isFinite(ax0)
        ? { x: ((ax0 + ax1 + 1) / 2) * cw, y: ay0 * ch, w: (ax1 - ax0 + 1) * cw }
        : { x: ox + rect.width / 2, y: oy + rect.height / 2, w: 40 };

      // Static substrate: a faint period on every cell, thickening and warming
      // into a standing forge glow around the anvil.
      const ground = document.createElement("canvas");
      ground.width = canvas.width;
      ground.height = canvas.height;
      const g = ground.getContext("2d")!;
      g.scale(dpr, dpr);
      g.fillStyle = GROUND_CSS;
      g.fillRect(0, 0, W, H);
      g.font = `${WEIGHT} ${fs}px ${family}`;
      g.textBaseline = "top";
      const glowRx = Math.max(anvil.w * 3.2, cw * 18);
      const glowRy = glowRx * 0.62;
      const glowY = anvil.y + anvil.w * 0.35;
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const dx = ((c + 0.5) * cw - anvil.x) / glowRx;
          const dy = ((r + 0.5) * ch - glowY) / glowRy;
          const glow = Math.max(0, 1 - Math.hypot(dx, dy));
          const warm = glow * glow;
          if (warm < 0.04) {
            g.fillStyle = SUBSTRATE;
            g.fillText(".", c * cw, r * ch);
          } else {
            g.fillStyle = mix(SUBSTRATE_RGB, FORGE, warm * 0.75);
            g.fillText(GLOW_RAMP[Math.min(3, Math.floor(warm * 4))], c * cw, r * ch);
          }
        }
      }

      const prevHeat = grid && grid.cols === cols && grid.rows === rows ? grid.heat : null;
      grid = {
        cols,
        rows,
        cw,
        ch,
        fs,
        level,
        ink,
        delay,
        heat: prevHeat ?? new Float32Array(n),
        logoCells: Int32Array.from(logo),
        anvil,
        ground,
      };
      stage.setAttribute("data-ready", "");
      wake();
    }

    function strike() {
      if (!grid) return;
      const { anvil, heat, ink, cw, ch } = grid;
      for (let i = 0; i < ink.length; i++) if (ink[i] === 2) heat[i] = 1;
      const count = 16 + Math.floor(Math.random() * 14);
      const speed = Math.max(cw, ch) * 26;
      for (let k = 0; k < count; k++) {
        const angle = -Math.PI / 2 + (Math.random() - 0.5) * 2.2;
        const v = speed * (0.45 + Math.random() * 0.75);
        sparks.push({
          x: anvil.x + (Math.random() - 0.5) * anvil.w * 0.6,
          y: anvil.y,
          vx: Math.cos(angle) * v,
          vy: Math.sin(angle) * v,
          life: 0.55 + Math.random() * 0.7,
          age: 0,
        });
      }
      wake();
    }

    function scheduleStrike(first = false) {
      window.clearTimeout(strikeTimer);
      if (reduced.matches) return;
      const wait = first ? 0 : 5200 + Math.random() * 3200;
      strikeTimer = window.setTimeout(() => {
        strike();
        scheduleStrike();
      }, wait);
    }

    function wake() {
      if (!raf && !disposed) {
        last = performance.now();
        raf = requestAnimationFrame(frame);
      }
    }

    function frame(now: number) {
      raf = 0;
      if (!grid || !canvas) return;
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      if (start < 0) start = now;
      const t = reduced.matches ? Infinity : (now - start) / 1000;

      const { cols, rows, cw, ch, fs, level, ink, delay, heat, logoCells, ground } = grid;
      const W = canvas.width / dpr;
      const H = canvas.height / dpr;
      const motion = !reduced.matches;

      if (motion && !struck && t >= FIRST_STRIKE) {
        struck = true;
        strike();
        scheduleStrike();
      }

      // Pointer is a heat source.
      if (motion && pointer.active && pointer.moved) {
        const radius = Math.max(70, cw * 11);
        const c0 = Math.max(0, Math.floor((pointer.x - radius) / cw));
        const c1 = Math.min(cols - 1, Math.ceil((pointer.x + radius) / cw));
        const r0 = Math.max(0, Math.floor((pointer.y - radius) / ch));
        const r1 = Math.min(rows - 1, Math.ceil((pointer.y + radius) / ch));
        for (let r = r0; r <= r1; r++) {
          for (let c = c0; c <= c1; c++) {
            const d = Math.hypot((c + 0.5) * cw - pointer.x, (r + 0.5) * ch - pointer.y) / radius;
            if (d < 1) {
              const i = r * cols + c;
              const h = (1 - d) * (1 - d) * 0.85;
              if (h > heat[i]) heat[i] = h;
            }
          }
        }
        pointer.moved = false;
      }

      // Sparks fly on the grid and leave heat behind.
      const gravity = ch * 60;
      for (let k = sparks.length - 1; k >= 0; k--) {
        const s = sparks[k];
        s.age += dt;
        if (s.age >= s.life) {
          sparks.splice(k, 1);
          continue;
        }
        s.vy += gravity * dt;
        s.x += s.vx * dt;
        s.y += s.vy * dt;
        const c = Math.floor(s.x / cw);
        const r = Math.floor(s.y / ch);
        if (c >= 0 && c < cols && r >= 0 && r < rows) {
          const i = r * cols + c;
          const h = 0.55 * (1 - s.age / s.life);
          if (!ink[i] && h > heat[i]) heat[i] = h;
        }
      }

      ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx!.drawImage(ground, 0, 0, W, H);
      ctx!.font = `${WEIGHT} ${fs}px ${family}`;
      ctx!.textBaseline = "top";

      let busy = sparks.length > 0;
      const decay = Math.pow(0.9, dt * 60);

      // Heated substrate cells glow orange and thicken.
      for (let i = 0; i < heat.length; i++) {
        const h = heat[i];
        if (h < 0.015) {
          heat[i] = 0;
          continue;
        }
        busy = true;
        heat[i] = h * decay;
        if (ink[i]) continue;
        const c = i % cols;
        const r = (i - c) / cols;
        ctx!.fillStyle = GROUND_CSS;
        ctx!.fillRect(c * cw, r * ch, cw, ch);
        ctx!.fillStyle = mix(GROUND, FORGE, 0.2 + h * 0.8);
        ctx!.fillText(RAMP[1 + Math.min(5, Math.round(h * 5))], c * cw, r * ch);
      }

      // The logo, forging in from scattered hot glyphs and then holding.
      const flicker = Math.floor(now / 70);
      for (let k = 0; k < logoCells.length; k++) {
        const i = logoCells[k];
        const p = (t - delay[i]) / CELL_FORGE;
        if (p <= 0) {
          // Not forged yet: the substrate under it shows through unchanged.
          busy = true;
          continue;
        }
        const c = i % cols;
        const r = (i - c) / cols;
        ctx!.fillStyle = GROUND_CSS;
        ctx!.fillRect(c * cw, r * ch, cw, ch);
        const h = heat[i];
        let glyph: string;
        let color: string;
        if (p < 1) {
          busy = true;
          const e = easeOut(p);
          const noise = ((i * 2654435761 + flicker * 40503) >>> 0) % 9;
          glyph = RAMP[1 + (e > 0.7 ? level[i] - 1 : noise)];
          color = ink[i] === 2 ? mix(HOT, FORGE, e) : mix(HOT, BONE, e);
        } else {
          glyph = RAMP[Math.min(9, level[i] + Math.round(h * 2))];
          color = ink[i] === 2 ? mix(FORGE, HOT, h) : mix(BONE, FORGE, h * 1.1);
        }
        ctx!.fillStyle = color;
        ctx!.fillText(glyph, c * cw, r * ch);
      }

      for (const s of sparks) {
        const life = 1 - s.age / s.life;
        const c = Math.floor(s.x / cw);
        const r = Math.floor(s.y / ch);
        if (c < 0 || c >= cols || r < 0 || r >= rows) continue;
        ctx!.fillStyle = mix(FORGE, HOT, life);
        ctx!.fillText(SPARK_RAMP[Math.min(4, Math.floor(life * 5))], c * cw, r * ch);
      }

      if (busy && motion && !raf) raf = requestAnimationFrame(frame);
    }

    const onPointer = (e: PointerEvent) => {
      const b = host.getBoundingClientRect();
      pointer.x = e.clientX - b.left;
      pointer.y = e.clientY - b.top;
      pointer.active = true;
      pointer.moved = true;
      wake();
    };
    const onLeave = () => {
      pointer.active = false;
    };
    const onMotionPref = () => {
      if (reduced.matches) window.clearTimeout(strikeTimer);
      else if (struck) scheduleStrike();
      wake();
    };

    let resizeQueued = 0;
    const ro = new ResizeObserver(() => {
      cancelAnimationFrame(resizeQueued);
      resizeQueued = requestAnimationFrame(build);
    });

    (async () => {
      try {
        const [img] = await Promise.all([
          loadImage(LOGO_SRC),
          document.fonts.load(`${WEIGHT} 12px ${family}`).catch(() => undefined),
        ]);
        if (disposed) return;
        raster = document.createElement("canvas");
        raster.width = 337 * RASTER_SCALE;
        raster.height = 64 * RASTER_SCALE;
        raster.getContext("2d")!.drawImage(img, 0, 0, raster.width, raster.height);
        build();
        ro.observe(host);
        window.addEventListener("pointermove", onPointer, { passive: true });
        document.addEventListener("pointerleave", onLeave);
        reduced.addEventListener("change", onMotionPref);
      } catch {
        // The static logo in the stage stays visible.
      }
    })();

    return () => {
      disposed = true;
      cancelAnimationFrame(raf);
      cancelAnimationFrame(resizeQueued);
      window.clearTimeout(strikeTimer);
      ro.disconnect();
      window.removeEventListener("pointermove", onPointer);
      document.removeEventListener("pointerleave", onLeave);
      reduced.removeEventListener("change", onMotionPref);
    };
  }, []);

  return (
    <>
      <canvas ref={canvasRef} className="forge-field" aria-hidden="true" />
      <div ref={stageRef} className="forge-stage" role="img" aria-label="NEOFORGE">
        {/* Static logo: shown without JavaScript, replaced by the glyph render once it draws. */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={LOGO_SRC} alt="" width={337} height={64} />
      </div>
    </>
  );
}
