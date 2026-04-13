import * as THREE from 'three';
import flameVert from './shaders/flame.vert?raw';
import flameFrag from './shaders/flame.frag?raw';

export class CandleFlame {
  constructor() {
    this._createFlame();
    // No glow mesh — just the flame itself on a dark background
    // Create a dummy so SceneManager doesn't break
    this.glowMesh = new THREE.Object3D();
    this.glowMaterial = { uniforms: { u_intensity: { value: 0 }, u_time: { value: 0 } } };
  }

  _createFlame() {
    const geometry = new THREE.PlaneGeometry(0.2, 0.35, 12, 20);

    this.material = new THREE.ShaderMaterial({
      vertexShader: flameVert,
      fragmentShader: flameFrag,
      uniforms: {
        u_time: { value: 0 },
        u_windX: { value: 0 },
        u_intensity: { value: 0 },
      },
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide,
    });

    this.mesh = new THREE.Mesh(geometry, this.material);
    // Bottom of flame at wick tip (wick top is y=0.23 in CandleBody)
    this.mesh.position.set(0, 0.23 + 0.175, 0.02);
  }

  update(elapsed, flickerValue, windX) {
    this.material.uniforms.u_time.value = elapsed;
    this.material.uniforms.u_windX.value = windX;
    this.material.uniforms.u_intensity.value = flickerValue;
  }

  setIntensity(value) {
    this.material.uniforms.u_intensity.value = value;
  }
}
