import { FRAGMENT_SHADER, MAX_PULSES, VERTEX_SHADER } from "./ribbons-shader";

/** Shader inputs and the theme colours they take. */
const COLOURS = {
  buyGlow: "--up-glow",
  buy: "--up",
  sell: "--down",
  sellGlow: "--down-glow",
};

export type RibbonsRenderer = {
  draw: (seconds: number) => void;
  /** Sends a light in from each side. Strength is from 0 to 1. */
  pulse: (seconds: number, strength: number) => void;
  dispose: () => void;
};

type Pulse = {
  start: number;
  strength: number;
  ribbon: number;
  thread: number;
};

/** By then a pulse has met its other half and faded. */
const PULSE_SECONDS = 4;

/** Null when the browser can't run it. The page is fine without. */
export function createRibbonsRenderer(
  canvas: HTMLCanvasElement,
): RibbonsRenderer | null {
  const gl = canvas.getContext("webgl2", { antialias: false });
  if (!gl) return null;

  const program = gl.createProgram();
  for (const [type, source] of [
    [gl.VERTEX_SHADER, VERTEX_SHADER],
    [gl.FRAGMENT_SHADER, FRAGMENT_SHADER],
  ] as const) {
    const shader = gl.createShader(type);
    if (!shader) return null;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
    // Goes away together with the program.
    gl.deleteShader(shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    gl.deleteProgram(program);
    return null;
  }
  gl.useProgram(program);

  const theme = getComputedStyle(document.documentElement);
  for (const [input, variable] of Object.entries(COLOURS)) {
    gl.uniform3fv(
      gl.getUniformLocation(program, input),
      parseHex(theme.getPropertyValue(variable).trim()),
    );
  }
  const size = gl.getUniformLocation(program, "size");
  const time = gl.getUniformLocation(program, "time");
  const pulseInputs = gl.getUniformLocation(program, "pulses");
  let pulses: Pulse[] = [];

  return {
    draw(seconds) {
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.uniform2f(size, canvas.width, canvas.height);
      gl.uniform1f(time, seconds);
      pulses = pulses.filter(({ start }) => seconds - start < PULSE_SECONDS);
      const values = new Float32Array(MAX_PULSES * 4).fill(-1);
      pulses.forEach(({ start, strength, ribbon, thread }, index) =>
        values.set([seconds - start, strength, ribbon, thread], index * 4),
      );
      gl.uniform4fv(pulseInputs, values);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    },
    pulse(seconds, strength) {
      const pulse = {
        start: seconds,
        strength,
        ribbon: Math.floor(Math.random() * 3),
        thread: Math.random() * 1.4 - 0.7,
      };
      pulses = [...pulses, pulse].slice(-MAX_PULSES);
    },
    dispose: () => gl.deleteProgram(program),
  };
}

/** "#rrggbb", or the "#rgb" that CSS minifiers shorten it to. */
function parseHex(hex: string): number[] {
  const digits = hex.slice(1);
  const full = digits.length === 3 ? digits.replace(/./g, "$&$&") : digits;
  return [0, 2, 4].map((at) => parseInt(full.slice(at, at + 2), 16) / 255);
}
