"use client";

import { useEffect, useRef } from "react";

/** Only where there is a real pointer and room for it (same cut-off as the reference). */
const ENABLED = "(hover: hover) and (pointer: fine) and (min-width: 1121px) and (prefers-reduced-motion: no-preference)";

const THREADS = 10;
const NODES = 10;
const FRICTION = 0.5;
const DAMPENING = 0.1;
const TENSION = 0.98;
// terracotta (brand #9F5738), faint so it reads on cream and on black alike
const STROKE = "rgba(159, 87, 56, 0.22)";

type Node = { x: number; y: number; vx: number; vy: number };
type Thread = { spring: number; friction: number; nodes: Node[] };

/**
 * Thin terracotta threads that trail the pointer on springs, like the
 * reference's cursor lines. The loop only runs while the threads are moving:
 * it stops once they settle and restarts on the next pointer move.
 */
export function CursorThreads() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    const mq = window.matchMedia(ENABLED);
    if (!canvas || !ctx) return;

    const pointer = { x: 0, y: 0 };
    let threads: Thread[] = [];
    let frame = 0;
    let dpr = 1;

    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = window.innerWidth * dpr;
      canvas.height = window.innerHeight * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const spawn = () => {
      threads = Array.from({ length: THREADS }, (_, i) => ({
        spring: 0.4 + (i / THREADS) * 0.025 + Math.random() * 0.1 - 0.02,
        friction: FRICTION + Math.random() * 0.01 - 0.002,
        nodes: Array.from({ length: NODES }, () => ({ x: pointer.x, y: pointer.y, vx: 0, vy: 0 })),
      }));
    };

    const step = () => {
      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
      ctx.strokeStyle = STROKE;
      ctx.lineWidth = 1;
      let motion = 0;
      for (const t of threads) {
        let spring = t.spring;
        const head = t.nodes[0];
        head.vx += (pointer.x - head.x) * spring;
        head.vy += (pointer.y - head.y) * spring;
        t.nodes.forEach((n, i) => {
          if (i > 0) {
            const prev = t.nodes[i - 1];
            n.vx += (prev.x - n.x) * spring + prev.vx * DAMPENING;
            n.vy += (prev.y - n.y) * spring + prev.vy * DAMPENING;
          }
          n.vx *= t.friction;
          n.vy *= t.friction;
          n.x += n.vx;
          n.y += n.vy;
          motion += Math.abs(n.vx) + Math.abs(n.vy);
          spring *= TENSION;
        });

        const [first] = t.nodes;
        ctx.beginPath();
        ctx.moveTo(first.x, first.y);
        let i = 1;
        for (; i < t.nodes.length - 2; i++) {
          const a = t.nodes[i];
          const b = t.nodes[i + 1];
          ctx.quadraticCurveTo(a.x, a.y, (a.x + b.x) / 2, (a.y + b.y) / 2);
        }
        ctx.quadraticCurveTo(t.nodes[i].x, t.nodes[i].y, t.nodes[i + 1].x, t.nodes[i + 1].y);
        ctx.stroke();
      }
      // settled threads have collapsed onto the pointer: stop drawing until it moves again
      frame = motion > 0.05 ? requestAnimationFrame(step) : 0;
      if (!frame) rest();
    };

    // a cleared full-screen canvas still costs the compositor a full-screen layer every frame: hide it while idle
    const rest = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      canvas.style.visibility = "";
    };

    const move = (e: PointerEvent) => {
      pointer.x = e.clientX;
      pointer.y = e.clientY;
      if (!threads.length) spawn();
      if (!frame) {
        canvas.style.visibility = "visible";
        frame = requestAnimationFrame(step);
      }
    };

    const start = () => {
      resize();
      window.addEventListener("pointermove", move, { passive: true });
      window.addEventListener("resize", resize);
    };
    const stop = () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("resize", resize);
      cancelAnimationFrame(frame);
      frame = 0;
      threads = [];
      rest();
    };
    const sync = () => (mq.matches ? start() : stop());

    sync();
    mq.addEventListener("change", sync);
    return () => {
      mq.removeEventListener("change", sync);
      stop();
    };
  }, []);

  return <canvas ref={canvasRef} aria-hidden className="pointer-events-none invisible fixed inset-0 z-850 h-full w-full" />;
}
