"use client";

import { cn } from "cn";
import type { UseFormRegisterReturn } from "react-hook-form";

type SegmentedProps<T extends string> = {
  legend: string;
  field: UseFormRegisterReturn;
  options: {
    value: T;
    label: string;
    checkedClass?: string;
    /** Why it can't be chosen yet. */
    unavailable?: string;
  }[];
};

/** Radio buttons that look like one switch. */
export function Segmented<T extends string>({
  legend,
  field,
  options,
}: SegmentedProps<T>) {
  return (
    <fieldset className="grid auto-cols-fr grid-flow-col gap-1 rounded-lg bg-raised p-1">
      <legend className="sr-only">{legend}</legend>
      {options.map(({ value, label, checkedClass, unavailable }) => (
        <label
          key={value}
          title={unavailable}
          className={cn(
            "flex h-9 cursor-pointer items-center justify-center rounded-[7px] text-sm font-medium text-muted-foreground transition-colors hover:text-foreground has-focus-visible:outline-2",
            checkedClass ?? "has-checked:bg-input has-checked:text-foreground",
            unavailable &&
              "cursor-not-allowed opacity-50 hover:text-muted-foreground",
          )}
        >
          <input
            type="radio"
            value={value}
            className="sr-only"
            {...field}
            disabled={!!unavailable}
          />
          {label}
        </label>
      ))}
    </fieldset>
  );
}
