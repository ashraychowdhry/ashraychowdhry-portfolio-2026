varying float vAge;
varying float vLifetime;
varying float vOpacity;

float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float noise(vec2 p) {
  vec2 i = floor(p); vec2 f = fract(p);
  f = f*f*(3.0-2.0*f);
  return mix(mix(hash(i), hash(i+vec2(1,0)), f.x),
             mix(hash(i+vec2(0,1)), hash(i+vec2(1,1)), f.x), f.y);
}

void main() {
  vec2 center = gl_PointCoord - vec2(0.5);
  float dist = length(center);
  float ageRatio = vAge / vLifetime;

  // Wispy shape — elongated vertically, noise-distorted
  float angle = atan(center.y, center.x);
  float n = noise(vec2(angle * 2.0 + ageRatio * 2.0, dist * 4.0)) * 0.08;

  // Soft circular base with noise
  float shape = 1.0 - smoothstep(0.25, 0.48, dist + n);

  // Fade in quickly, fade out gradually (real smoke dissipates slowly)
  float fadeIn = smoothstep(0.0, 0.05, ageRatio);
  float fadeOut = 1.0 - smoothstep(0.4, 1.0, ageRatio);
  float alpha = fadeIn * fadeOut * shape * vOpacity;

  // Smoke color — light blue-gray like real candle smoke
  vec3 color = mix(
    vec3(0.55, 0.55, 0.6),  // young: lighter blue-gray
    vec3(0.35, 0.35, 0.4),  // old: darker, more transparent
    ageRatio
  );

  alpha = clamp(alpha, 0.0, 0.5);

  gl_FragColor = vec4(color, alpha);
}
