import * as THREE from 'three';
import { randomRange } from '../utils/math.js';

const STAR_COUNT = 1200;

export class StarField {
  constructor() {
    this._create();
    this.visible = false;
    this.opacity = 0;
  }

  _create() {
    const geometry = new THREE.BufferGeometry();
    const positions = new Float32Array(STAR_COUNT * 3);
    const sizes = new Float32Array(STAR_COUNT);

    for (let i = 0; i < STAR_COUNT; i++) {
      const i3 = i * 3;
      // Wide spread to cover full viewport at any scroll position
      positions[i3] = randomRange(-15, 15);
      positions[i3 + 1] = randomRange(-15, 15);
      positions[i3 + 2] = randomRange(-10, -2);

      sizes[i] = randomRange(0.015, 0.06);
    }

    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));

    this.material = new THREE.PointsMaterial({
      color: 0xeeeeff,
      size: 0.04,
      transparent: true,
      opacity: 0,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      sizeAttenuation: true,
    });

    this.points = new THREE.Points(geometry, this.material);
    this._geometry = geometry;
  }

  update(elapsed) {
    if (!this.visible && this.opacity <= 0) return;
    this.material.opacity = this.opacity;
    // Gentle twinkle
    this.material.size = 0.04 + Math.sin(elapsed * 1.5) * 0.008;
  }

  show() { this.visible = true; }
  hide() { this.visible = false; }
}
