import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

export function initHeroAnimations(sceneManager) {
  const tl = gsap.timeline({ delay: 0.3 });

  // 1. Surtitle
  tl.from('.hero__surtitle', {
    opacity: 0,
    y: 10,
    duration: 0.8,
    ease: 'power3.out',
  }, 0);

  // 2. Name — big reveal
  tl.from('.hero__name', {
    opacity: 0,
    y: 40,
    duration: 1.2,
    ease: 'power3.out',
  }, 0.2);

  // 3. Flame grows
  tl.fromTo(
    sceneManager.candleFlame.material.uniforms.u_intensity,
    { value: 0 },
    { value: 1, duration: 2, ease: 'power2.inOut' },
    0.5
  );

  // 4. Description
  tl.from('.hero__description', {
    opacity: 0,
    y: 15,
    duration: 0.8,
    ease: 'power3.out',
  }, 1.0);

  // 5. Links
  tl.from('.hero__links', {
    opacity: 0,
    y: 10,
    duration: 0.6,
    ease: 'power2.out',
  }, 1.3);

  // 6. Scroll indicator
  tl.from('.hero__scroll-indicator', {
    opacity: 0,
    duration: 0.6,
    ease: 'power2.out',
  }, 1.8);

  // Scroll indicator bob
  gsap.to('.hero__scroll-arrow', {
    y: 8,
    repeat: -1,
    yoyo: true,
    duration: 1.5,
    ease: 'sine.inOut',
    delay: 2.5,
  });

  // Hero scroll-out
  gsap.to('.hero__layout', {
    y: -60,
    opacity: 0,
    ease: 'none',
    scrollTrigger: {
      trigger: '#hero',
      start: '40% center',
      end: 'bottom top',
      scrub: true,
    },
  });

  gsap.to('.hero__scroll-indicator', {
    opacity: 0,
    ease: 'none',
    scrollTrigger: {
      trigger: '#hero',
      start: '30% center',
      end: '50% center',
      scrub: true,
    },
  });

  return tl;
}
