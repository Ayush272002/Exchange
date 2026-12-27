export const VERTEX_SHADER = `#version 300 es
void main() {
  // One triangle that covers the whole canvas.
  vec2 corner = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2);
  gl_Position = vec4(corner * 2.0 - 1.0, 0.0, 1.0);
}`;

export const MAX_PULSES = 6;

/** Ribbons of fine threads that twist as they flow, buyers to sellers. */
export const FRAGMENT_SHADER = `#version 300 es
precision highp float;

uniform vec2 size;
uniform float time;
// Age in seconds (negative when unused), strength, ribbon, and thread.
uniform vec4 pulses[${MAX_PULSES}];
uniform vec3 buyGlow;
uniform vec3 buy;
uniform vec3 sell;
uniform vec3 sellGlow;
out vec4 result;

const int RIBBONS = 4;
const float THREADS = 11.0;
const float TRAVEL_SECONDS = 1.5;

vec3 colourAt(float side) {
  vec3 meeting = vec3(1.0, 0.93, 0.86);
  vec3 left = mix(buy, buyGlow, smoothstep(0.2, 0.95, -side));
  vec3 right = mix(sell, sellGlow, smoothstep(0.2, 0.95, side));
  vec3 colour = mix(left, right, smoothstep(-0.12, 0.12, side));
  // Goes through warm white, because green straight to red is muddy.
  return mix(colour, meeting, 0.6 * exp(-side * side * 45.0));
}

// Where a ribbon's middle is, and half its width.
vec2 ribbonAt(float n, float side) {
  // Narrow screens see a shorter piece, not a squashed one.
  float x = side * clamp(size.x / size.y, 0.75, 2.2);
  float middle = -0.24 + 0.30 * side * side
    + 0.070 * sin(x * 1.7 - time * 0.22 + n * 1.3)
    + 0.035 * sin(x * 3.1 + time * 0.17 + n * 2.4);
  // Passes through zero, which is where the ribbon turns over.
  float twist = sin(x * (1.25 + n * 0.17) + time * 0.19 + n * 1.9);
  return vec2(middle, sqrt(pow(0.15 * twist, 2.0) + 0.00012));
}

// Two lights run in along the same thread, and flash where they meet.
vec3 pulseLight(vec4 pulse, float side, float y) {
  float age = pulse.x;
  if (age < 0.0) return vec3(0.0);

  vec2 ribbon = ribbonAt(pulse.z, side);
  float head = 1.05 * (1.0 - pow(min(age / TRAVEL_SECONDS, 1.0), 1.6));
  float behind = abs(side) - head;
  float trail = exp(-max(behind, 0.0) * 7.0);
  // Measured from the head itself in front of it, which rounds it off.
  float away = length(vec2(
    y - ribbon.x - pulse.w * ribbon.y,
    max(-behind, 0.0) * 0.5 * size.x / size.y
  ));
  float after = max(age - TRAVEL_SECONDS, 0.0);
  float runner = trail * exp(-after * 5.0)
    * (exp(-away * 280.0) * 1.6 + exp(-away * 46.0) * 0.4);
  vec3 light = mix(colourAt(side), vec3(1.0), 0.3) * runner;

  if (after > 0.0) {
    vec2 centre = ribbonAt(pulse.z, 0.0);
    float distance = length(vec2(
      side * 0.5 * size.x / size.y,
      y - centre.x - pulse.w * centre.y
    ));
    float spark = (exp(-distance * 75.0) * 2.4 + exp(-distance * 15.0) * 0.4)
      * exp(-after * 3.0);
    float ring = exp(-abs(distance - after * 0.24) * 60.0)
      * exp(-after * 3.2) * 0.45;
    light += vec3(1.0, 0.94, 0.88) * (spark + ring);
  }
  return light * pulse.y;
}

void main() {
  float side = gl_FragCoord.x / size.x * 2.0 - 1.0;
  float y = gl_FragCoord.y / size.y - 0.5;

  vec3 light = vec3(0.0);
  for (int i = 0; i < RIBBONS; i++) {
    float n = float(i);
    vec2 ribbon = ribbonAt(n, side);
    float middle = ribbon.x;
    float width = ribbon.y;

    float across = (y - middle) / width;
    float inside = 1.0 - smoothstep(0.94, 1.0, abs(across));
    float thread = across * THREADS * 0.5;
    float blur = fwidth(thread);
    float line = 1.0 - smoothstep(0.0, blur * 1.4, abs(fract(thread) - 0.5));
    // Too tight to tell apart, so show their average.
    line = mix(line, 0.5, smoothstep(0.35, 0.8, blur));

    float gathered = min(0.022 / width, 1.5);
    float outside = max(abs(y - middle) - width, 0.0);
    float strength = 1.0 - n * 0.17;
    float glow = exp(-outside * 34.0) * 0.07 + exp(-outside * 11.0) * 0.03;
    float fold = exp(-abs(y - middle) * 95.0) * gathered * 0.55;
    float body = inside * (line * (0.30 + gathered * 0.5) + 0.02);

    light += colourAt(clamp(side + 0.12 * sin(n * 2.0 + time * 0.1), -1.0, 1.0))
      * (body + glow + fold) * strength;
  }

  for (int i = 0; i < ${MAX_PULSES}; i++) {
    light += pulseLight(pulses[i], side, y);
  }

  light = 1.0 - exp(-light * 1.25);
  // A little noise stops soft glows from showing bands.
  float grain = fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453);
  light = max(light + (grain - 0.5) / 160.0, 0.0);
  result = vec4(light, max(light.r, max(light.g, light.b)));
}`;
