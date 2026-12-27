"use client";

import { useEffect, useRef } from "react";
import {
  createRibbonsRenderer,
  type RibbonsRenderer,
} from "./ribbons-renderer";

const MAX_PIXEL_RATIO = 1.5;

export type LightPulse = { id: string; strength: number };

/** Ribbons of light. Each new pulse sends one in from both sides to meet. */
export function LightRibbons({ pulse }: { pulse?: LightPulse | undefined }) {
  const active = useRef<RibbonsRenderer>(null);
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const element = canvas.current!;
    const renderer = createRibbonsRenderer(element);
    if (!renderer) return;
    active.current = renderer;
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let request = 0;

    const loop = (now: number) => {
      renderer.draw(now / 1000);
      request = requestAnimationFrame(loop);
    };

    const resize = new ResizeObserver(() => {
      const ratio = Math.min(devicePixelRatio, MAX_PIXEL_RATIO);
      element.width = Math.round(element.clientWidth * ratio);
      element.height = Math.round(element.clientHeight * ratio);
      renderer.draw(performance.now() / 1000);
      element.style.opacity = "1";
    });
    resize.observe(element);

    // Costs nothing while it's off screen.
    const visibility = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(request);
      if (entry?.isIntersecting && !still) {
        request = requestAnimationFrame(loop);
      }
    });
    visibility.observe(element);

    return () => {
      cancelAnimationFrame(request);
      resize.disconnect();
      visibility.disconnect();
      active.current = null;
      renderer.dispose();
    };
  }, []);

  const { id, strength = 0 } = pulse ?? {};
  useEffect(() => {
    if (id) active.current?.pulse(performance.now() / 1000, strength);
  }, [id, strength]);

  return (
    <canvas
      ref={canvas}
      className="pointer-events-none block size-full opacity-0 transition-opacity duration-1000"
    />
  );
}
