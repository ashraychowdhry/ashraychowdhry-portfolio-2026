import * as THREE from 'three';
import { CandleFlame } from './CandleFlame.js';
import { CandleBody } from './CandleBody.js';
import { SmokeSystem } from './SmokeSystem.js';
import { LightingRig } from './LightingRig.js';
import { MouseInteraction } from './MouseInteraction.js';
import { BackgroundEffects } from './BackgroundEffects.js';
import { StarField } from './StarField.js';
import { lerp } from '../utils/math.js';

export class SceneManager {
  constructor() {
    this.canvas = document.getElementById('three-canvas');
    this.scene = new THREE.Scene();
    this.timer = new THREE.Timer();

    // Shared flicker value
    this.flickerValue = 1.0;

    // Candle state
    this.candleGroup = new THREE.Group();
    this.candleTargetY = 0;
    this.candleTargetX = 0;
    this.candleTargetScale = 1;
    this.scrollProgress = 0;

    // Night mode state
    this.isNightMode = false;
    this._nightTransition = 0; // 0 = candle, 1 = night sky
    this._targetNightTransition = 0;

    this._setupRenderer();
    this._setupCamera();
    this._initModules();
    this._bindEvents();
    requestAnimationFrame((t) => this._animate(t));
  }

  _setupRenderer() {
    this.renderer = new THREE.WebGLRenderer({
      canvas: this.canvas,
      alpha: true,
      antialias: true,
      powerPreference: 'high-performance',
    });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    this.renderer.toneMapping = THREE.NoToneMapping;
  }

  _setupCamera() {
    this.camera = new THREE.PerspectiveCamera(
      45,
      window.innerWidth / window.innerHeight,
      0.1,
      100
    );
    this.camera.position.set(0, 0, 5);
    this.camera.lookAt(0, 0, 0);
  }

  _initModules() {
    this.scene.add(this.candleGroup);

    this.candleBody = new CandleBody();
    this.candleGroup.add(this.candleBody.mesh);

    this.candleFlame = new CandleFlame();
    this.candleGroup.add(this.candleFlame.mesh);
    this.candleGroup.add(this.candleFlame.glowMesh);

    this.smokeSystem = new SmokeSystem();
    this.candleGroup.add(this.smokeSystem.points);

    this.lightingRig = new LightingRig();
    this.candleGroup.add(this.lightingRig.pointLight);
    this.candleGroup.add(this.lightingRig.fillLight);
    this.scene.add(this.lightingRig.ambientLight);

    this.backgroundEffects = new BackgroundEffects();
    this.scene.add(this.backgroundEffects.particles);

    // Star field — initially hidden
    this.starField = new StarField();
    this.scene.add(this.starField.points);

    this.mouseInteraction = new MouseInteraction(this);
  }

  _bindEvents() {
    let resizeTimeout;
    window.addEventListener('resize', () => {
      clearTimeout(resizeTimeout);
      resizeTimeout = setTimeout(() => this._onResize(), 250);
    });
  }

  _onResize() {
    const w = window.innerWidth;
    const h = window.innerHeight;
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h);
  }

  setScrollProgress(progress) {
    this.scrollProgress = progress;
  }

  // === BLOW OUT / RELIGHT ===

  blowOut() {
    if (this.isNightMode) return;
    this.isNightMode = true;
    this._targetNightTransition = 1;
    document.body.classList.add('night-mode');

    // Big smoke puff on blow-out
    this.mouseInteraction._turbulence += 5;
    this.mouseInteraction._targetWindX += (Math.random() - 0.5) * 10;

    // Switch to blown-out smoke stream
    this.smokeSystem.setBlownOut(true);
    this.starField.show();
  }

  relight() {
    if (!this.isNightMode) return;
    this.isNightMode = false;
    this._targetNightTransition = 0;
    document.body.classList.remove('night-mode');

    // Back to normal flame smoke
    this.smokeSystem.setBlownOut(false);
    this.starField.hide();
  }

  toggleNightMode() {
    if (this.isNightMode) {
      this.relight();
    } else {
      this.blowOut();
    }
  }

  // Convert screen pixel coordinates to Three.js world coordinates
  _screenToWorld(screenX, screenY) {
    const w = window.innerWidth;
    const h = window.innerHeight;
    const halfH = 5 * Math.tan(22.5 * Math.PI / 180); // camera half-height
    const halfW = halfH * (w / h); // camera half-width (aspect corrected)
    const worldX = ((screenX / w) * 2 - 1) * halfW;
    const worldY = -((screenY / h) * 2 - 1) * halfH;
    return { x: worldX, y: worldY };
  }

  _updateCandlePosition(delta) {
    const p = this.scrollProgress;
    const isMobile = window.innerWidth < 768;

    if (p < 0.1) {
      if (isMobile) {
        // Mobile: center of screen, higher up to avoid overlapping text
        const pos = this._screenToWorld(window.innerWidth / 2, window.innerHeight * 0.18);
        this.candleTargetX = pos.x;
        this.candleTargetY = pos.y;
      } else {
        // Desktop: find GitHub button position dynamically
        const ghBtn = document.querySelectorAll('.hero__link')[1]; // GitHub is 2nd button
        if (ghBtn) {
          const rect = ghBtn.getBoundingClientRect();
          const btnCenterX = rect.left + rect.width / 2;
          const btnTopY = rect.top - 100; // well above the button
          const pos = this._screenToWorld(btnCenterX, btnTopY);
          this.candleTargetX = pos.x;
          this.candleTargetY = pos.y;
        }
      }
      this.candleTargetScale = isMobile ? 0.7 : 1;
    } else {
      // Scrolled: above blow-out button (bottom-right corner)
      const toggleBtn = document.getElementById('candle-toggle');
      if (toggleBtn) {
        const rect = toggleBtn.getBoundingClientRect();
        const pos = this._screenToWorld(rect.left + rect.width / 2 + 2, rect.top - 50);
        this.candleTargetX = pos.x;
        this.candleTargetY = pos.y;
      }
      this.candleTargetScale = isMobile ? 0.45 : 0.6;
    }

    this.candleGroup.position.x += (this.candleTargetX - this.candleGroup.position.x) * 3 * delta;
    this.candleGroup.position.y += (this.candleTargetY - this.candleGroup.position.y) * 3 * delta;
    const currentScale = this.candleGroup.scale.x;
    const newScale = currentScale + (this.candleTargetScale - currentScale) * 3 * delta;
    this.candleGroup.scale.setScalar(newScale);
  }

  _computeFlicker(elapsed) {
    const mi = this.mouseInteraction;
    const nt = this._nightTransition;

    // Base flicker
    const base = Math.sin(elapsed * 3.0) * 0.05;
    const micro1 = Math.sin(elapsed * 7.3) * 0.03;
    const micro2 = Math.sin(elapsed * 13.7) * 0.02;
    const noise = Math.sin(elapsed * 0.8 + Math.sin(elapsed * 2.1) * 0.5) * 0.08;

    this.flickerValue = 1.0 + base + micro1 + micro2 + noise;

    // Interaction turbulence
    const turbFlicker = mi.interactionIntensity *
      (Math.sin(elapsed * 25) * 0.15 + Math.sin(elapsed * 37) * 0.1);
    this.flickerValue += turbFlicker;

    // Proximity glow
    this.flickerValue += mi.proximityGlow;

    // Blow-out from mouse interaction
    this.flickerValue *= (1 - mi.blowOut * 0.9);

    // Night mode transition — flame dies completely
    this.flickerValue *= (1 - nt);

    // Scroll dimming (very slight)
    const dimming = 1.0 - this.scrollProgress * 0.1;
    this.flickerValue *= dimming;

    // Hard zero when night mode is nearly complete
    if (this._nightTransition > 0.95) {
      this.flickerValue = 0;
    } else {
      this.flickerValue = Math.max(0.0, this.flickerValue);
    }
  }

  _animate(timestamp) {
    requestAnimationFrame((t) => this._animate(t));

    this.timer.update(timestamp);
    const delta = Math.min(this.timer.getDelta(), 0.05);
    const elapsed = this.timer.getElapsed();

    // Skip if page not visible
    if (document.hidden) return;

    // Night transition
    this._nightTransition = lerp(
      this._nightTransition,
      this._targetNightTransition,
      4.0 * delta
    );

    // Update mouse interaction
    this.mouseInteraction.update(delta);

    this._computeFlicker(elapsed);
    this._updateCandlePosition(delta);

    // Update modules
    const windX = this.mouseInteraction.windX;
    this.candleFlame.update(elapsed, this.flickerValue, windX);
    this.smokeSystem.update(delta, elapsed, windX);
    this.lightingRig.update(this.flickerValue);

    // Only update dust every other frame (they move slowly)
    this._frameCount = (this._frameCount || 0) + 1;
    if (this._frameCount % 2 === 0) {
      this.backgroundEffects.update(delta * 2, elapsed, this.scrollProgress);
    }

    // Stars
    this.starField.opacity = this._nightTransition;
    this.starField.update(elapsed);

    // Dust opacity
    this.backgroundEffects._dustParticles.material.opacity =
      0.015 * (1 - this._nightTransition);

    // Candle body stays visible — only the flame goes out
    // (The wax candle remains, just unlit)

    // Ambient light adjusts
    this.lightingRig.ambientLight.intensity =
      0.1 * (1 - this._nightTransition) + 0.02 * this._nightTransition;

    this.renderer.render(this.scene, this.camera);
  }

  dispose() {
    this.renderer.dispose();
    this.mouseInteraction.dispose();
  }
}
