import * as THREE from 'three';

export class LightingRig {
  constructor() {
    // No point lights — the flame shader and glow mesh provide visual illumination
    // Point lights were causing a bright scatter circle on MeshStandardMaterial
    this.pointLight = new THREE.Object3D(); // placeholder so SceneManager doesn't break
    this.fillLight = new THREE.Object3D();
    this.ambientLight = new THREE.AmbientLight(0x1a1000, 0.08);
  }

  update(flickerValue) {
    // No lights to update — flame shader handles its own luminance
  }
}
