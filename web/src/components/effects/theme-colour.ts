/** A theme colour such as "--up", as red, green and blue from 0 to 1. */
export function themeColour(variable: string): number[] {
  const digits = getComputedStyle(document.documentElement)
    .getPropertyValue(variable)
    .trim()
    .slice(1);
  // CSS minifiers shorten "#rrggbb" to "#rgb" when they can.
  const full = digits.length === 3 ? digits.replace(/./g, "$&$&") : digits;
  return [0, 2, 4].map((at) => parseInt(full.slice(at, at + 2), 16) / 255);
}
