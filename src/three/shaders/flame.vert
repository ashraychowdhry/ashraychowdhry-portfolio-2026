uniform float u_time;
uniform float u_windX;
uniform float u_intensity;

varying vec2 vUv;

void main() {
  vUv = uv;
  vec3 pos = position;

  // Base of flame (uv.y = 0) stays anchored at wick
  // Tip (uv.y = 1) sways the most
  float sway = uv.y * uv.y; // quadratic — base stays still, tip moves

  // Gentle organic sway
  float s1 = sin(u_time * 2.5) * 0.04 * sway;
  float s2 = sin(u_time * 4.1 + 1.0) * 0.02 * sway;
  pos.x += s1 + s2;

  // Wind lean
  pos.x += u_windX * sway * 0.35;

  // Vertical stretch with intensity
  pos.y *= 0.85 + u_intensity * 0.3;

  gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
}
