import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

export function initScrollSystem(sceneManager) {
  // Native scroll — no ScrollSmoother overhead
  ScrollTrigger.create({
    trigger: '#hero',
    start: 'top top',
    end: 'bottom top',
    scrub: 0.3,
    onUpdate: (self) => {
      sceneManager.setScrollProgress(self.progress);
    },
  });

  ScrollTrigger.config({ limitCallbacks: true, ignoreMobileResize: true });

  return null;
}
