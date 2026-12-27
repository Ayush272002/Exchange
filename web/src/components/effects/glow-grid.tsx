"use client";

import type { ReactNode } from "react";
import { followPointer } from "./follow-pointer";
import type { LightPulse } from "./light-pulse";
import { LiveTiles } from "./live-tiles";

type Props = { children: ReactNode; pulse?: LightPulse | undefined };

/**
 * Dots behind the page, with tiles that light up by themselves and lines that
 * light up around the pointer. Starts where the ribbons at the top fade out.
 */
export function GlowGrid({ children, pulse }: Props) {
  return (
    <div
      onPointerMove={followPointer}
      className="group relative isolate flex flex-1 flex-col overflow-x-clip"
    >
      <div
        aria-hidden
        className="absolute inset-0 -z-1 [mask-image:linear-gradient(transparent_680px,black_960px)]"
      >
        <div className="absolute inset-0 grid-dots" />
        <LiveTiles pulse={pulse} />
        <div className="absolute inset-0 grid-glow" />
      </div>
      {children}
    </div>
  );
}
