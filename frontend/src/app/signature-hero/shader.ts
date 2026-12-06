export const vertexShader = `
attribute vec2 a_position;
varying vec2 v_uv;

void main() {
  v_uv = a_position * 0.5 + 0.5;
  gl_Position = vec4(a_position, 0.0, 1.0);
}
`;

export const fragmentShader = `
precision highp float;

uniform vec2 u_resolution;
uniform float u_time;
uniform vec2 u_mouse;

varying vec2 v_uv;

// A tiny hash creates repeatable random values for procedural noise.
float hash(vec2 p) {
  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
}

// Smooth value noise gives the aurora its soft, organic texture.
float valueNoise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);

  float a = hash(i);
  float b = hash(i + vec2(1.0, 0.0));
  float c = hash(i + vec2(0.0, 1.0));
  float d = hash(i + vec2(1.0, 1.0));

  return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
}

// Combine four noise layers to form larger flowing shapes.
float fbm(vec2 p) {
  float result = 0.0;
  float amplitude = 0.5;

  for (int i = 0; i < 4; i++) {
    result += valueNoise(p) * amplitude;
    p = p * 2.02 + vec2(17.1, 9.2);
    amplitude *= 0.5;
  }

  return result;
}

void main() {
  // Convert UV coordinates into centered coordinates and preserve aspect ratio.
  float aspect = u_resolution.x / max(u_resolution.y, 1.0);
  vec2 p = (v_uv - 0.5) * 2.0;
  p.x *= aspect;

  // Move the flow field gently toward the normalized mouse position.
  vec2 mouse = (u_mouse - 0.5) * 2.0;
  mouse.x *= aspect;

  float mouseDistance = length(p - mouse);
  float mouseInfluence = exp(-mouseDistance * 1.25);
  vec2 flow = p + (mouse - p) * mouseInfluence * 0.16;

  // Time changes the noise field slowly, creating a calm flowing motion.
  float time = u_time * 0.12;
  float cloud = fbm(
    flow * vec2(1.25, 2.3) + vec2(time * 0.30, -time * 0.19)
  );

  // Two curved wave lines form the aurora ribbons.
  float wave = 0.28 * sin(flow.x * 1.35 + time)
             + 0.10 * sin(flow.x * 3.6 - time * 0.72);

  float ridge = 0.22 + wave + (cloud - 0.5) * 0.48;

  // Exponential falloff creates soft luminous edges around each ribbon.
  float primary = exp(-abs(flow.y - ridge) * 5.8);
  float secondary = exp(-abs(flow.y - ridge - 0.24) * 11.0) * 0.42;
  float lower = exp(-abs(flow.y - ridge + 0.19) * 13.0) * 0.20;

  // The palette moves between electric blue, violet, and aqua.
  vec3 blue = vec3(0.08, 0.35, 0.82);
  vec3 violet = vec3(0.46, 0.13, 0.82);
  vec3 aqua = vec3(0.10, 0.82, 0.72);

  float colorShift = smoothstep(-0.65, 0.85, flow.x);
  vec3 coolPalette = mix(blue, violet, colorShift);
  vec3 auroraColor = mix(coolPalette, aqua, smoothstep(0.45, 0.88, cloud) * 0.7);

  // Layer the ribbons over a deep navy background.
  vec3 color = vec3(0.012, 0.020, 0.055);
  color += auroraColor * (primary * 0.88 + secondary * 0.55 + lower * 0.32);
  color += violet * secondary * 0.18;

  // A restrained glow follows the cursor without overpowering the text.
  float cursorGlow = exp(-mouseDistance * 2.8);
  color += vec3(0.06, 0.15, 0.32) * cursorGlow * 0.22;

  // Darken the edges so the white headline remains readable.
  float vignette = 1.0 - smoothstep(0.45, 1.8, length(p));
  color *= mix(0.62, 1.0, vignette);

  // Fine grain prevents the gradient from looking completely flat.
  float grain = hash(gl_FragCoord.xy + floor(u_time * 8.0)) - 0.5;
  color += grain * 0.018;

  gl_FragColor = vec4(color, 1.0);
}
`;