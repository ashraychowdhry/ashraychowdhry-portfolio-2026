uniform float u_time;
uniform float u_intensity;

varying vec2 vUv;

// Simple noise
float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float noise(vec2 p) {
  vec2 i = floor(p); vec2 f = fract(p);
  f = f*f*(3.0-2.0*f);
  return mix(mix(hash(i), hash(i+vec2(1,0)), f.x),
             mix(hash(i+vec2(0,1)), hash(i+vec2(1,1)), f.x), f.y);
}

void main() {
  vec2 uv = vUv;

  // Center the flame horizontally on the wick
  float cx = (uv.x - 0.5) * 2.0; // -1 to 1

  // === SMOOTH TEARDROP SHAPE ===
  // Narrow at top (tip), wider near base, pinched at very bottom (wick)
  float h = uv.y;

  // Width envelope: thin at bottom (wick), widens, then narrows to tip
  float widthEnvelope = sin(h * 3.14159) * (1.0 - h * 0.3);
  widthEnvelope = max(widthEnvelope, 0.0);

  // How far is this pixel from the center axis, relative to the width at this height
  float normalizedX = abs(cx) / max(widthEnvelope * 0.8, 0.001);

  // Smooth flame boundary
  float flameMask = smoothstep(1.0, 0.7, normalizedX);

  // Gentle noise for organic movement — NOT aggressive erosion
  float n = noise(vec2(cx * 3.0 + u_time * 0.5, h * 4.0 - u_time * 2.0)) * 0.12;
  float n2 = noise(vec2(cx * 6.0 - u_time * 0.8, h * 8.0 - u_time * 3.0)) * 0.06;
  flameMask += n + n2;
  flameMask = clamp(flameMask, 0.0, 1.0);

  // Fade at bottom (wick region) and top (tip dissolves)
  float bottomFade = smoothstep(0.0, 0.12, h);
  float topFade = 1.0 - smoothstep(0.7, 1.0, h);
  flameMask *= bottomFade * topFade;

  // Aggressive edge kill — wide fade so no glow lines at plane edges
  float edgeKillX = smoothstep(0.0, 0.25, uv.x) * smoothstep(1.0, 0.75, uv.x);
  float edgeKillY = smoothstep(0.0, 0.08, uv.y) * smoothstep(1.0, 0.85, uv.y);
  flameMask *= edgeKillX * edgeKillY;

  float alpha = flameMask * u_intensity;
  if (alpha < 0.01) discard;

  // === COLORS — Based on real candle reference ===
  // Dark blue/purple zone at wick base
  vec3 wickBlue = vec3(0.2, 0.1, 0.5);
  // Bright yellow-white core (dominant)
  vec3 brightCore = vec3(1.0, 0.95, 0.7);
  // Yellow body
  vec3 yellowBody = vec3(1.0, 0.85, 0.3);
  // Orange tip
  vec3 orangeTip = vec3(1.0, 0.55, 0.1);

  // How close to center axis (for core brightness)
  float centerDist = abs(cx);
  float coreStrength = smoothstep(0.5, 0.0, centerDist / max(widthEnvelope, 0.01));

  // Color by height
  vec3 color = wickBlue;
  color = mix(color, brightCore, smoothstep(0.02, 0.15, h) * coreStrength);
  color = mix(color, yellowBody, smoothstep(0.1, 0.35, h));
  color = mix(color, brightCore, coreStrength * smoothstep(0.1, 0.4, h) * (1.0 - h));
  color = mix(color, orangeTip, smoothstep(0.55, 0.9, h));

  // Luminous center — brighter along the axis
  color += coreStrength * vec3(0.3, 0.25, 0.1) * (1.0 - h * 0.8);

  gl_FragColor = vec4(color, alpha);
}
