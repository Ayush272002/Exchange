"use client";

import { cn } from "cn";
import type { ComponentProps } from "react";
import { followPointer } from "./follow-pointer";

/** A panel whose border and surface light up near the pointer. */
export function SpotlightPanel({
  className,
  ...props
}: ComponentProps<"article">) {
  return (
    <article
      onPointerMove={followPointer}
      className={cn("spotlight panel", className)}
      {...props}
    />
  );
}
