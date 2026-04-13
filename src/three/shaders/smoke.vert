attribute float aSize;
attribute float aAge;
attribute float aLifetime;
attribute float aOpacity;

varying float vAge;
varying float vLifetime;
varying float vOpacity;

void main() {
  vAge = aAge;
  vLifetime = aLifetime;
  vOpacity = aOpacity;

  vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);

  // Size grows as particle ages
  float ageRatio = aAge / aLifetime;
  float growthSize = aSize * (1.0 + ageRatio * 2.5);

  gl_PointSize = growthSize * (200.0 / -mvPosition.z);
  gl_Position = projectionMatrix * mvPosition;
}
