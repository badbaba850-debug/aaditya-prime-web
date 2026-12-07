"use client";

import { useEffect, useRef } from "react";

interface Bubble {
  x: number;
  y: number;
  vx: number;
  vy: number;
  baseVy: number;
  radius: number;
  alpha: number;
  depth: number;
  swayAmp: number;
  swaySpeed: number;
  phase: number;
  spriteIdx: number;
}

const SPRITE_PALETTES = [
  // Sky Blue pastel glow
  {
    core: "rgba(255, 255, 255, 0.92)",
    mid: "rgba(125, 211, 252, 0.55)",
    outer: "rgba(147, 197, 253, 0)",
  },
  // Lavender Purple pastel glow
  {
    core: "rgba(255, 255, 255, 0.92)",
    mid: "rgba(196, 181, 253, 0.55)",
    outer: "rgba(216, 180, 254, 0)",
  },
  // Blush Pink pastel glow
  {
    core: "rgba(255, 255, 255, 0.92)",
    mid: "rgba(249, 168, 212, 0.52)",
    outer: "rgba(251, 207, 232, 0)",
  },
  // Soft Pearl / Glass bubble glow
  {
    core: "rgba(255, 255, 255, 0.95)",
    mid: "rgba(224, 231, 255, 0.45)",
    outer: "rgba(255, 255, 255, 0)",
  },
] as const;

function createGlowSprites(dpr: number): HTMLCanvasElement[] {
  const spriteSize = 64;
  const pxSize = Math.round(spriteSize * dpr);
  const half = pxSize / 2;

  return SPRITE_PALETTES.map((palette) => {
    const off = document.createElement("canvas");
    off.width = pxSize;
    off.height = pxSize;
    const octx = off.getContext("2d");
    if (!octx) return off;

    const grad = octx.createRadialGradient(half, half, 0, half, half, half);
    grad.addColorStop(0, palette.core);
    grad.addColorStop(0.28, palette.mid);
    grad.addColorStop(0.68, palette.mid.replace(/[\d.]+\)$/, "0.14)"));
    grad.addColorStop(1, palette.outer);

    octx.fillStyle = grad;
    octx.beginPath();
    octx.arc(half, half, half, 0, Math.PI * 2);
    octx.fill();

    // Subtle glass highlight dot on upper-left of the bubble
    octx.fillStyle = "rgba(255, 255, 255, 0.75)";
    octx.beginPath();
    octx.arc(half * 0.78, half * 0.74, half * 0.14, 0, Math.PI * 2);
    octx.fill();

    return off;
  });
}

function wrapModulo(val: number, span: number): number {
  const m = val % span;
  return m < 0 ? m + span : m;
}

export function AnimatedBackground() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const orb1Ref = useRef<HTMLDivElement>(null);
  const orb2Ref = useRef<HTMLDivElement>(null);
  const orb3Ref = useRef<HTMLDivElement>(null);
  const gradientLayerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d", { alpha: true });
    if (!ctx) return;

    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);
    let sprites = createGlowSprites(dpr);
    let bubbles: Bubble[] = [];

    const pointer = {
      x: -9999,
      y: -9999,
      active: false,
    };

    const getBubbleCount = (w: number) => {
      if (w < 640) return 22;
      if (w < 1024) return 32;
      return 42;
    };

    const initBubbles = () => {
      const count = getBubbleCount(width);
      bubbles = Array.from({ length: count }, (_, i) => {
        const isTiny = i % 3 === 0;
        const radius = isTiny
          ? 7 + Math.random() * 5
          : 11 + Math.random() * 10;
        return {
          x: Math.random() * width,
          y: Math.random() * height,
          vx: 0,
          vy: 0,
          baseVy: -(0.14 + Math.random() * 0.24),
          radius,
          alpha: 0.34 + Math.random() * 0.36,
          depth: 0.14 + Math.random() * 0.26,
          swayAmp: 0.14 + Math.random() * 0.26,
          swaySpeed: 0.0005 + Math.random() * 0.0008,
          phase: Math.random() * Math.PI * 2,
          spriteIdx: i % SPRITE_PALETTES.length,
        };
      });
    };

    const resizeCanvas = () => {
      const prevWidth = width;
      width = window.innerWidth;
      height = window.innerHeight;
      const nextDpr = Math.min(window.devicePixelRatio || 1, 2);
      if (nextDpr !== dpr) {
        dpr = nextDpr;
        sprites = createGlowSprites(dpr);
      }
      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      if (
        bubbles.length === 0 ||
        getBubbleCount(prevWidth) !== getBubbleCount(width)
      ) {
        initBubbles();
      }
    };

    resizeCanvas();

    let lastScrollY = window.scrollY;
    let smoothedScrollY = window.scrollY;

    const updateParallaxOrbs = (sy: number) => {
      if (reducedMotion) return;
      const span = height + 420;

      if (gradientLayerRef.current) {
        // Gentle bounded drift on the gradient mesh so edges never show
        const meshShift = -Math.min(sy * 0.04, 48);
        gradientLayerRef.current.style.transform = `translate3d(0, ${meshShift.toFixed(1)}px, 0)`;
      }

      if (orb1Ref.current) {
        const y1 = wrapModulo(height * 0.14 - sy * 0.11, span) - 210;
        const x1 = Math.sin(sy * 0.0012) * 22;
        orb1Ref.current.style.transform = `translate3d(${x1.toFixed(1)}px, ${y1.toFixed(1)}px, 0)`;
      }
      if (orb2Ref.current) {
        const y2 = wrapModulo(height * 0.56 - sy * 0.19, span) - 210;
        const x2 = Math.cos(sy * 0.001) * 26;
        orb2Ref.current.style.transform = `translate3d(${x2.toFixed(1)}px, ${y2.toFixed(1)}px, 0)`;
      }
      if (orb3Ref.current) {
        const y3 = wrapModulo(height * 0.85 - sy * 0.27, span) - 210;
        const x3 = Math.sin(sy * 0.0015 + 1.2) * 20;
        orb3Ref.current.style.transform = `translate3d(${x3.toFixed(1)}px, ${y3.toFixed(1)}px, 0)`;
      }
    };

    const drawFrame = (time: number) => {
      const currentScrollY = window.scrollY;
      const scrollDelta = currentScrollY - lastScrollY;
      lastScrollY = currentScrollY;

      // Smooth interpolation for aurora orb parallax
      smoothedScrollY += (currentScrollY - smoothedScrollY) * 0.18;
      updateParallaxOrbs(smoothedScrollY);

      ctx.clearRect(0, 0, width, height);

      const repelRadius = width < 640 ? 95 : 135;
      const repelRadiusSq = repelRadius * repelRadius;
      const pad = 28;

      for (let i = 0; i < bubbles.length; i++) {
        const b = bubbles[i];

        if (!reducedMotion) {
          // Natural gentle float + horizontal sway
          b.y += b.baseVy + b.vy - scrollDelta * b.depth;
          b.x +=
            Math.sin(time * b.swaySpeed + b.phase) * b.swayAmp + b.vx;

          // Mouse / pointer repulsion
          if (pointer.active) {
            const dx = b.x - pointer.x;
            const dy = b.y - pointer.y;
            const distSq = dx * dx + dy * dy;
            if (distSq > 0.01 && distSq < repelRadiusSq) {
              const dist = Math.sqrt(distSq);
              const strength = (repelRadius - dist) / repelRadius;
              const push = strength * strength * 1.45;
              b.vx += (dx / dist) * push;
              b.vy += (dy / dist) * push;
            }
          }

          // Smooth velocity damping back to calm float
          b.vx *= 0.92;
          b.vy *= 0.92;

          // Clamp max repulsion speed so bubbles move smoothly
          const maxVel = 5.5;
          if (b.vx > maxVel) b.vx = maxVel;
          else if (b.vx < -maxVel) b.vx = -maxVel;
          if (b.vy > maxVel) b.vy = maxVel;
          else if (b.vy < -maxVel) b.vy = -maxVel;

          // Seamless edge wrapping
          if (b.y < -pad) b.y = height + pad;
          else if (b.y > height + pad) b.y = -pad;
          if (b.x < -pad) b.x = width + pad;
          else if (b.x > width + pad) b.x = -pad;
        }

        const sprite = sprites[b.spriteIdx];
        ctx.globalAlpha = b.alpha;
        ctx.drawImage(
          sprite,
          b.x - b.radius,
          b.y - b.radius,
          b.radius * 2,
          b.radius * 2
        );
      }
      ctx.globalAlpha = 1;
    };

    let rafId = 0;
    let running = !reducedMotion;

    const tick = (now: number) => {
      if (!running) return;
      drawFrame(now);
      rafId = window.requestAnimationFrame(tick);
    };

    if (reducedMotion) {
      drawFrame(0);
    } else {
      updateParallaxOrbs(window.scrollY);
      rafId = window.requestAnimationFrame(tick);
    }

    const onPointerMove = (e: PointerEvent) => {
      pointer.x = e.clientX;
      pointer.y = e.clientY;
      pointer.active = true;
    };

    const onPointerDown = (e: PointerEvent) => {
      pointer.x = e.clientX;
      pointer.y = e.clientY;
      pointer.active = true;
    };

    const onPointerClear = () => {
      pointer.active = false;
    };

    const onVisibilityChange = () => {
      if (reducedMotion) return;
      if (document.hidden) {
        running = false;
        window.cancelAnimationFrame(rafId);
      } else {
        running = true;
        lastScrollY = window.scrollY;
        rafId = window.requestAnimationFrame(tick);
      }
    };

    window.addEventListener("resize", resizeCanvas, { passive: true });
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("pointerdown", onPointerDown, { passive: true });
    window.addEventListener("pointerleave", onPointerClear, { passive: true });
    window.addEventListener("pointercancel", onPointerClear, { passive: true });
    window.addEventListener("blur", onPointerClear);
    document.addEventListener("visibilitychange", onVisibilityChange);

    return () => {
      running = false;
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resizeCanvas);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("pointerleave", onPointerClear);
      window.removeEventListener("pointercancel", onPointerClear);
      window.removeEventListener("blur", onPointerClear);
      document.removeEventListener("visibilitychange", onVisibilityChange);
    };
  }, []);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden select-none"
    >
      {/* Oversized Parallax Gradient Base (Blue + Purple + Pink Pastel) */}
      <div
        ref={gradientLayerRef}
        className="absolute -inset-[12%] will-change-transform"
      >
        <div className="ig-pastel-base absolute inset-0" />
        <div className="ig-pastel-shift absolute inset-0" />
      </div>

      {/* Soft Pastel Aurora Orbs (No CSS filter:blur for 60fps mobile smoothness) */}
      <div
        ref={orb1Ref}
        className="ig-aurora-orb-blue absolute -left-[12%] top-0 h-[440px] w-[440px] rounded-full will-change-transform sm:h-[580px] sm:w-[580px]"
      />
      <div
        ref={orb2Ref}
        className="ig-aurora-orb-purple absolute -right-[14%] top-0 h-[460px] w-[460px] rounded-full will-change-transform sm:h-[620px] sm:w-[620px]"
      />
      <div
        ref={orb3Ref}
        className="ig-aurora-orb-pink absolute left-[22%] top-0 h-[420px] w-[420px] rounded-full will-change-transform sm:h-[560px] sm:w-[560px]"
      />

      {/* Interactive Glowing Dots / Bubbles Canvas */}
      <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" />
    </div>
  );
}
