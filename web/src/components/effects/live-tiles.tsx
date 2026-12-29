"use client";

import { useEffect, useRef } from "react";
import type { LightPulse } from "./light-pulse";
import { createTileField, TILE, type TileField } from "./tile-field";

const FRAME_MS = 1000 / 30;

/** Groups of tiles that glow as they roam, staying near what's on screen. */
export function LiveTiles({ pulse }: { pulse?: LightPulse | undefined }) {
  const container = useRef<HTMLDivElement>(null);
  const active = useRef<TileField>(null);

  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const element = container.current!;
    // Stretched over the tiles, once sharp and once blurred for the glow.
    const canvases = [...element.querySelectorAll("canvas")];
    const contexts = canvases.map((canvas) => canvas.getContext("2d")!);
    let request = 0;
    let last = performance.now();

    const resize = new ResizeObserver(() => {
      // An even number, which keeps tiles in line with the centred dots.
      const columns = Math.ceil(element.clientWidth / TILE / 2) * 2;
      const rows = Math.ceil(element.clientHeight / TILE);
      // Hidden pages have no size, and there is nothing to draw on them.
      if (columns === 0 || rows === 0) {
        active.current = null;
        return;
      }
      for (const canvas of canvases) {
        canvas.width = columns;
        canvas.height = rows;
        canvas.style.width = `${columns * TILE}px`;
        canvas.style.height = `${rows * TILE}px`;
      }
      active.current = createTileField(columns, rows);
    });
    resize.observe(element);

    const loop = (now: number) => {
      request = requestAnimationFrame(loop);
      if (!active.current || now - last < FRAME_MS - 2) return;
      // Capped, so coming back to the tab doesn't jump.
      const elapsed = Math.min((now - last) / 1000, 0.1);
      last = now;
      const image = active.current.step(now / 1000, elapsed, {
        top: -element.getBoundingClientRect().top / TILE,
        height: innerHeight / TILE,
      });
      for (const context of contexts) context.putImageData(image, 0, 0);
    };
    request = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(request);
      resize.disconnect();
      active.current = null;
    };
  }, []);

  const { id, strength = 0 } = pulse ?? {};
  useEffect(() => {
    if (id) active.current?.flare(strength);
  }, [id, strength]);

  return (
    <div ref={container} className="absolute inset-0 overflow-hidden">
      <canvas className="absolute top-[22px] left-1/2 max-w-none -translate-x-1/2 opacity-30" />
      <canvas className="absolute top-[22px] left-1/2 max-w-none -translate-x-1/2 [image-rendering:pixelated] tile-shape" />
    </div>
  );
}
