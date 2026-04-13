import * as THREE from 'three';
import { randomRange } from '../utils/math.js';

const DUST_COUNT = 300;

export class BackgroundEffects {
  constructor() {
    this.group = new THREE.Group();
    this._createDustMotes();
    this.particles = this.group;
    this._updateIndex = 0; // for chunked updates
  }

  _createDustMotes() {
    const geometry = new THREE.BufferGeometry();
    this._dustPositions = new Float32Array(DUST_COUNT * 3);
    this._dustBasePositions = new Float32Array(DUST_COUNT * 3);
    this._dustPhases = new Float32Array(DUST_COUNT); // pre-computed phase offsets

    for (let i = 0; i < DUST_COUNT; i++) {
      const i3 = i * 3;
      const x = randomRange(-8, 8);
      const y = randomRange(-6, 6);
      const z = randomRange(-3, 1);

      this._dustPositions[i3] = x;
      this._dustPositions[i3 + 1] = y;
      this._dustPositions[i3 + 2] = z;
      this._dustBasePositions[i3] = x;
      this._dustBasePositions[i3 + 1] = y;
      this._dustBasePositions[i3 + 2] = z;
      this._dustPhases[i] = randomRange(0, 6.28);
    }

    geometry.setAttribute('position', new THREE.BufferAttribute(this._dustPositions, 3));

    this._dustMaterial = new THREE.PointsMaterial({
      color: 0xffd54f,
      size: 0.012,
      transparent: true,
      opacity: 0.015,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      sizeAttenuation: true,
    });

    this._dustParticles = new THREE.Points(geometry, this._dustMaterial);
    this._dustGeometry = geometry;
    this.group.add(this._dustParticles);
  }

  update(delta, elapsed, scrollProgress) {
    // Update dust in chunks of 100 per frame for performance
    const chunkSize = 100;
    const start = this._updateIndex;
    const end = Math.min(start + chunkSize, DUST_COUNT);

    for (let i = start; i < end; i++) {
      const i3 = i * 3;
      const phase = this._dustPhases[i];
      const t = elapsed * 0.3 + phase;
      this._dustPositions[i3] = this._dustBasePositions[i3] + Math.sin(t) * 0.35;
      this._dustPositions[i3 + 1] = this._dustBasePositions[i3 + 1] + Math.cos(t * 0.7) * 0.25;
    }

    this._updateIndex = end >= DUST_COUNT ? 0 : end;
    this._dustGeometry.getAttribute('position').needsUpdate = true;

    this.group.position.y = scrollProgress * -2;
  }
}
