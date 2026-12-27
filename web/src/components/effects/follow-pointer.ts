import type { PointerEvent } from "react";

/** Tells an element's styles where the pointer is, as --x and --y. */
export function followPointer(event: PointerEvent<HTMLElement>): void {
  const { left, top } = event.currentTarget.getBoundingClientRect();
  const { style } = event.currentTarget;
  style.setProperty("--x", `${event.clientX - left}px`);
  style.setProperty("--y", `${event.clientY - top}px`);
}
