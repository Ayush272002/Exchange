import { cn } from "cn";
import type { LightPulse } from "./light-pulse";
import { LightRibbons } from "./light-ribbons";

type Props = { className?: string; pulse?: LightPulse | undefined };

/** Fills its parent with the ribbons, dimmed where the words go. */
export function RibbonBackdrop({ className, pulse }: Props) {
  return (
    <div aria-hidden className={cn("absolute inset-0 -z-1", className)}>
      <LightRibbons pulse={pulse} />
      <div className="absolute inset-0 bg-[radial-gradient(100%_48%_at_50%_26%,var(--background)_55%,transparent)] sm:bg-[radial-gradient(52%_46%_at_50%_28%,var(--background)_40%,transparent)]" />
    </div>
  );
}
