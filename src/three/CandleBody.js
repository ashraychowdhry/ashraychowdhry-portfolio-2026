import * as THREE from 'three';

export class CandleBody {
  constructor() {
    this._create();
  }

  _create() {
    const group = new THREE.Group();

    // Candle wax — BasicMaterial so it doesn't scatter point light
    const candleGeo = new THREE.CylinderGeometry(0.04, 0.055, 0.4, 12);
    const candleMat = new THREE.MeshBasicMaterial({
      color: 0xd4b896,
      transparent: true,
    });
    const candle = new THREE.Mesh(candleGeo, candleMat);
    candle.position.y = 0.0;
    group.add(candle);

    // Wick
    const wickGeo = new THREE.CylinderGeometry(0.005, 0.004, 0.06, 6);
    const wickMat = new THREE.MeshBasicMaterial({ color: 0x1a1815 });
    const wick = new THREE.Mesh(wickGeo, wickMat);
    wick.position.y = 0.23;
    group.add(wick);

    // Base
    const baseGeo = new THREE.CylinderGeometry(0.08, 0.09, 0.025, 12);
    const baseMat = new THREE.MeshBasicMaterial({ color: 0x3a2d20 });
    const base = new THREE.Mesh(baseGeo, baseMat);
    base.position.y = -0.21;
    group.add(base);

    this.mesh = group;
  }
}
