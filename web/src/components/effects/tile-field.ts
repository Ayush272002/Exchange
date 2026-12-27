import { themeColour } from "./theme-colour";

export const TILE = 44;

const RISE_SECONDS = 0.5;
const FALL_SECONDS = 2.6;
const FLARE_SECONDS = 0.9;
const BRIGHTEST = 0.5;

/** Groups of lit tiles. The first two are buyers, the others sellers. */
const GROUPS = [
  { home: 0.12, phase: 0 },
  { home: 0.36, phase: 2.1 },
  { home: 0.64, phase: 4.4 },
  { home: 0.88, phase: 1.2 },
];

/** Which rows are on screen. */
export type View = { top: number; height: number };

/** Lights that roam a grid of tiles, one canvas pixel for each tile. */
export function createTileField(columns: number, rows: number) {
  const light = new Float32Array(columns * rows);
  const image = new ImageData(columns, rows);
  const colours = columnColours(columns);
  let flare = 0;

  return {
    /** A trade makes every group light up. Strength is from 0 to 1. */
    flare(strength: number) {
      flare = Math.max(flare, strength);
    },

    step(seconds: number, elapsed: number, view: View): ImageData {
      flare *= Math.exp(-elapsed / FLARE_SECONDS);
      const radius = Math.min(3.3, 1.5 + columns * 0.06) * (1 + flare * 0.3);
      const groups = GROUPS.map(({ home, phase }) => ({
        x:
          columns *
          (home +
            0.09 * Math.sin(seconds * 0.34 + phase) +
            0.05 * Math.sin(seconds * 0.55 + phase * 2)),
        y:
          view.top +
          view.height *
            (0.5 +
              0.34 * Math.sin(seconds * 0.26 + phase * 1.7) +
              0.16 * Math.sin(seconds * 0.43 + phase)),
      }));
      const rise = 1 - Math.exp(-elapsed / RISE_SECONDS);
      const fall = 1 - Math.exp(-elapsed / FALL_SECONDS);

      for (let index = 0; index < light.length; index++) {
        const column = index % columns;
        const row = Math.floor(index / columns);
        const nearest = Math.min(
          ...groups.map(({ x, y }) =>
            Math.hypot(column + 0.5 - x, row + 0.5 - y),
          ),
        );
        // Uneven, so a group looks grown and not stamped.
        const uneven = scatter(column, row) ** 1.3;
        const wanted =
          Math.max(0, 1 - nearest / radius) ** 0.7 *
          uneven *
          (0.7 + 0.7 * flare);
        const now = light[index]!;
        const next = now + (wanted - now) * (wanted > now ? rise : fall);
        light[index] = next;
        image.data.set(colours[column]!, index * 4);
        image.data[index * 4 + 3] = Math.min(next, 1) * BRIGHTEST * 255;
      }
      return image;
    },
  };
}

export type TileField = ReturnType<typeof createTileField>;

/** Buyers' colours on the left, sellers' on the right, as in the ribbons. */
function columnColours(columns: number): number[][] {
  const stops = ["--up-glow", "--up", "--down", "--down-glow"].map(themeColour);
  return Array.from({ length: columns }, (_, column) => {
    const share = (column + 0.5) / columns;
    const [from, to] =
      share < 0.5 ? [stops[0]!, stops[1]!] : [stops[2]!, stops[3]!];
    const along = (share * 2) % 1;
    return from.map((value, i) => (value + (to[i]! - value) * along) * 255);
  });
}

/** Always the same for a tile, from 0 to 1. */
function scatter(column: number, row: number): number {
  const value = Math.sin(column * 127.1 + row * 311.7) * 43758.5453;
  return value - Math.floor(value);
}
