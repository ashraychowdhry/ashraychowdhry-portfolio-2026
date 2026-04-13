import * as THREE from 'three';
import { randomRange } from '../utils/math.js';

/**
 * Wispy smoke using multiple thin ribbon meshes that curl upward.
 * Each ribbon is a narrow PlaneGeometry strip that deforms via vertex shader.
 */

const WISP_COUNT = 8;

export class SmokeSystem {
  constructor() {
    this.isBlownOut = false;
    this.group = new THREE.Group();
    this.group.position.set(0, 0.58, 0); // above wick
    this.wisps = [];
    this._createWisps();

    // Expose as 'points' for backward compat with SceneManager
    this.points = this.group;
  }

  _createWisps() {
    for (let i = 0; i < WISP_COUNT; i++) {
      const wisp = this._makeWisp(i);
      this.wisps.push(wisp);
      this.group.add(wisp.mesh);
    }
  }

  _makeWisp(index) {
    // Thin vertical ribbon
    const segments = 24;
    const geometry = new THREE.PlaneGeometry(0.06, 0.8, 1, segments);

    const material = new THREE.ShaderMaterial({
      vertexShader: `
        uniform float u_time;
        uniform float u_seed;
        uniform float u_windX;
        uniform float u_life;
        varying vec2 vUv;
        varying float vHeight;

        float hash(float n) { return fract(sin(n) * 43758.5453); }
        float noise(float p) {
          float i = floor(p); float f = fract(p);
          f = f*f*(3.0-2.0*f);
          return mix(hash(i), hash(i+1.0), f);
        }

        void main() {
          vUv = uv;
          vHeight = uv.y;

          vec3 pos = position;
          float h = uv.y; // 0 at bottom, 1 at top

          // Curl: horizontal displacement increases with height
          float curl1 = sin(h * 4.0 + u_time * 1.5 + u_seed) * 0.08 * h;
          float curl2 = sin(h * 7.0 + u_time * 2.3 + u_seed * 2.0) * 0.04 * h;
          float curl3 = cos(h * 3.0 + u_time * 0.8 + u_seed * 0.5) * 0.03 * h;
          pos.x += curl1 + curl2 + curl3;

          // Wind pushes the upper part
          pos.x += u_windX * h * h * 0.15;

          // Depth wobble (z)
          pos.z += sin(h * 5.0 + u_time * 1.2 + u_seed * 3.0) * 0.02 * h;

          // Width: starts narrow at base, widens slightly, narrows at top
          float widthMod = sin(h * 3.14159) * 0.5 + 0.5;
          pos.x *= 0.3 + widthMod * 0.7;

          // Rise animation — shift upward based on life cycle
          pos.y += u_life * 0.5;

          gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
        }
      `,
      fragmentShader: `
        uniform float u_opacity;
        uniform float u_life;
        varying vec2 vUv;
        varying float vHeight;

        void main() {
          // Fade at edges horizontally
          float edgeFade = smoothstep(0.0, 0.3, vUv.x) * smoothstep(1.0, 0.7, vUv.x);

          // Fade at bottom (starts from wick) and top (dissipates)
          float bottomFade = smoothstep(0.0, 0.1, vHeight);
          float topFade = 1.0 - smoothstep(0.6, 1.0, vHeight);

          float alpha = edgeFade * bottomFade * topFade * u_opacity;

          // Life cycle fade: wisp appears, exists, then fades
          float lifeFade = smoothstep(0.0, 0.1, u_life) * (1.0 - smoothstep(0.7, 1.0, u_life));
          alpha *= lifeFade;

          if (alpha < 0.005) discard;

          // Blue-gray smoke color (matching reference images)
          vec3 color = mix(vec3(0.5, 0.52, 0.58), vec3(0.35, 0.37, 0.42), vHeight);

          gl_FragColor = vec4(color, alpha);
        }
      `,
      uniforms: {
        u_time: { value: 0 },
        u_seed: { value: index * 2.7 + Math.random() * 10.0 },
        u_windX: { value: 0 },
        u_opacity: { value: 0.12 },
        u_life: { value: 0 },
      },
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
      blending: THREE.NormalBlending,
    });

    const mesh = new THREE.Mesh(geometry, material);

    return {
      mesh,
      material,
      age: Math.random() * 5, // stagger
      lifetime: randomRange(3, 6),
      baseOpacity: randomRange(0.06, 0.15),
    };
  }

  setBlownOut(value) {
    this.isBlownOut = value;
    if (value) {
      // Blown out: smoke from wick tip (y=0.23), more visible
      this.group.position.y = 0.26;
      this.wisps.forEach((w) => {
        w.baseOpacity = randomRange(0.15, 0.3);
      });
    } else {
      // Lit: smoke from flame tip (y=0.58)
      this.group.position.y = 0.58;
      this.wisps.forEach((w) => {
        w.baseOpacity = randomRange(0.06, 0.15);
      });
    }
  }

  update(delta, elapsed, windX) {
    // Only show smoke when candle is blown out — no smoke when lit
    this.group.visible = this.isBlownOut;
    if (!this.isBlownOut) return;

    // Smoke from wick tip
    this.group.position.y = 0.26;
    this.group.position.x = 0;

    this.wisps.forEach((w) => {
      w.age += delta;

      // Reset when lifetime exceeded
      if (w.age > w.lifetime) {
        w.age = 0;
        w.lifetime = randomRange(3, 6);
        w.material.uniforms.u_seed.value = Math.random() * 20;
      }

      const life = w.age / w.lifetime; // 0 to 1
      w.material.uniforms.u_time.value = elapsed;
      w.material.uniforms.u_windX.value = windX;
      w.material.uniforms.u_life.value = life;
      w.material.uniforms.u_opacity.value = w.baseOpacity;
    });
  }
}
