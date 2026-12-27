"use client";

import { cn } from "cn";
import type { ComponentProps, PointerEvent } from "react";

/** A panel whose border and surface light up near the pointer. */
export function SpotlightPanel({
  className,
  ...props
}: ComponentProps<"article">) {
  function follow(event: PointerEvent<HTMLElement>) {
    const { left, top } = event.currentTarget.getBoundingClientRect();
    const { style } = event.currentTarget;
    style.setProperty("--x", `${event.clientX - left}px`);
    style.setProperty("--y", `${event.clientY - top}px`);
  }

  return (
    <article
      onPointerMove={follow}
      className={cn("spotlight panel", className)}
      {...props}
    />
  );
}
