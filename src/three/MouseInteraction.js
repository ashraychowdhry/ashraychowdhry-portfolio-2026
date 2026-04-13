import { lerp, clamp } from '../utils/math.js';

export class MouseInteraction {
  constructor(sceneManager) {
    this.sceneManager = sceneManager;

    // Wind values
    this.windX = 0;
    this.windY = 0;
    this._targetWindX = 0;
    this._targetWindY = 0;

    // Interaction state
    this.interactionIntensity = 0;
    this.proximityGlow = 0;
    this.blowOut = 0;
    this._isRecovering = false;

    // Mouse tracking
    this._mouseX = 0;
    this._mouseY = 0;
    this._mouseVelocity = 0;
    this._turbulence = 0;
    this._isHolding = false;
    this._holdTime = 0;

    // Strike-to-relight detection
    this._prevMouseX = 0;
    this._prevMouseY = 0;
    this._swipeVelocityX = 0;
    this._lastClickTime = 0;

    this._bind();
  }

  _bind() {
    const h = (name, fn, opts) => {
      const bound = fn.bind(this);
      window.addEventListener(name, bound, opts);
      this['_h_' + name] = bound;
    };

    h('mousemove', this._onMouseMove);
    h('touchmove', this._onTouchMove, { passive: true });
    h('click', this._onClick);
    h('mousedown', this._onMouseDown);
    h('mouseup', this._onMouseUp);
    h('touchstart', this._onMouseDown, { passive: true });
    h('touchend', this._onMouseUp);
  }

  _getDistFromCandle() {
    // Convert candle world position to NDC for comparison with mouse
    const cx = this.sceneManager.candleGroup.position.x;
    const cy = this.sceneManager.candleGroup.position.y;
    // Camera: FOV 45, z=5, aspect 1440/900=1.6
    // halfH = 5 * tan(22.5°) = 2.07, halfW = 2.07 * 1.6 = 3.31
    const ndcX = cx / 3.31;
    const ndcY = cy / 2.07;
    const dx = this._mouseX - ndcX;
    const dy = this._mouseY - ndcY;
    return Math.sqrt(dx * dx + dy * dy);
  }

  _onMouseMove(e) {
    this._prevMouseX = this._mouseX;
    this._prevMouseY = this._mouseY;

    this._mouseX = (e.clientX / window.innerWidth) * 2 - 1;
    this._mouseY = -(e.clientY / window.innerHeight) * 2 + 1;

    const dx = this._mouseX - this._prevMouseX;
    const dy = this._mouseY - this._prevMouseY;
    this._mouseVelocity = Math.sqrt(dx * dx + dy * dy);
    this._swipeVelocityX = Math.abs(dx);

    const dist = this._getDistFromCandle();
    const falloff = Math.max(0, 1 - dist * 0.8);

    this._targetWindX = -this._mouseX * falloff * 2.5;
    this._targetWindY = -this._mouseY * falloff * 1.5;

    // Fast movement near flame = turbulence
    if (this._mouseVelocity > 0.03 && dist < 1.0) {
      const turb = this._mouseVelocity * (1 - dist) * 8;
      this._turbulence = Math.min(this._turbulence + turb, 3.0);
      this._targetWindX += dx * 15;
      this._targetWindY += dy * 8;
    }

    // === STRIKE TO RELIGHT ===
    // Requires a deliberate fast horizontal swipe (not vertical scroll)
    const swipeIsHorizontal = Math.abs(dx) > Math.abs(dy) * 2; // mostly horizontal
    if (this.sceneManager.isNightMode && dist < 0.25 && this._swipeVelocityX > 0.15 && swipeIsHorizontal) {
      this.sceneManager.relight();
    }
  }

  _onTouchMove(e) {
    if (e.touches.length > 0) {
      const touch = e.touches[0];
      this._prevMouseX = this._mouseX;
      this._mouseX = (touch.clientX / window.innerWidth) * 2 - 1;
      this._mouseY = -(touch.clientY / window.innerHeight) * 2 + 1;

      const dx = this._mouseX - this._prevMouseX;
      this._mouseVelocity = Math.abs(dx);
      this._swipeVelocityX = Math.abs(dx);

      const dist = this._getDistFromCandle();
      const falloff = Math.max(0, 1 - dist * 0.8);
      this._targetWindX = -this._mouseX * falloff * 2.5;

      if (this._mouseVelocity > 0.03 && dist < 1.0) {
        this._turbulence = Math.min(this._turbulence + this._mouseVelocity * 6, 3.0);
      }

      // Strike to relight on touch — requires deliberate horizontal swipe
      if (this.sceneManager.isNightMode && dist < 0.25 && this._swipeVelocityX > 0.12) {
        this.sceneManager.relight();
      }
    }
  }

  _onClick() {
    const dist = this._getDistFromCandle();

    if (this.sceneManager.isNightMode) {
      // === CLICK UNLIT CANDLE TO RELIGHT ===
      if (dist < 0.25) {
        this.sceneManager.relight();
        return;
      }
    } else {
      // === TOUCH CANDLE TO EXTINGUISH ===
      if (dist < 0.2) {
        this.sceneManager.blowOut();
        return;
      }
    }

    // Click near flame for wind gust
    if (dist < 0.8 && !this.sceneManager.isNightMode) {
      this._targetWindX += (Math.random() - 0.5) * 5;
      this._targetWindY += (Math.random() - 0.5) * 2;
      this._turbulence += 1.5;
    } else {
      this._targetWindX += (Math.random() - 0.5) * 2;
    }

    this._lastClickTime = Date.now();
  }

  _onMouseDown() {
    this._isHolding = true;
    this._holdTime = 0;
  }

  _onMouseUp() {
    this._isHolding = false;
    this._holdTime = 0;
  }

  update(delta) {
    const dist = this._getDistFromCandle();

    // Matchstick cursor when near unlit candle
    if (this.sceneManager.isNightMode && dist < 0.25) {
      document.body.classList.add('candle-hover');
    } else {
      document.body.classList.remove('candle-hover');
    }

    // Proximity glow
    const targetProximity = dist < 1.2 ? (1 - dist / 1.2) * 0.3 : 0;
    this.proximityGlow = lerp(this.proximityGlow, targetProximity, 3 * delta);

    // Hold-to-disturb near flame
    if (this._isHolding && dist < 0.8 && !this.sceneManager.isNightMode) {
      this._holdTime += delta;
      const holdIntensity = Math.min(this._holdTime / 1.5, 1);
      this._turbulence += holdIntensity * 2 * delta;
      this._targetWindX += (Math.random() - 0.5) * holdIntensity * 4 * delta;
    }

    // Blow-out recovery (only for mouse-interaction blow-out, not night mode)
    if (this._isRecovering || this.blowOut > 0) {
      if (!this._isHolding || dist > 0.8) {
        this.blowOut = Math.max(0, this.blowOut - delta * 0.4);
        if (this.blowOut <= 0) this._isRecovering = false;
      }
    }

    // Interaction intensity
    const targetInteraction = clamp(this._turbulence * 0.5, 0, 1);
    this.interactionIntensity = lerp(this.interactionIntensity, targetInteraction, 3 * delta);

    // Wind interpolation
    this.windX = lerp(this.windX, this._targetWindX, 5 * delta);
    this.windY = lerp(this.windY, this._targetWindY, 5 * delta);

    // Decay
    this._turbulence *= (1 - 3 * delta);
    this._targetWindX *= (1 - 3 * delta);
    this._targetWindY *= (1 - 3 * delta);
    this._mouseVelocity *= (1 - 5 * delta);
  }

  dispose() {
    ['mousemove','touchmove','click','mousedown','mouseup','touchstart','touchend'].forEach(name => {
      if (this['_h_' + name]) window.removeEventListener(name, this['_h_' + name]);
    });
  }
}
