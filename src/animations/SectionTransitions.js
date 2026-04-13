import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

export function initSectionTransitions() {
  // Batch all section headers
  ScrollTrigger.batch('.section-label, .section__title, .contact__heading', {
    onEnter: (batch) => {
      gsap.from(batch, {
        opacity: 0,
        y: 30,
        stagger: 0.1,
        duration: 0.8,
        ease: 'power3.out',
      });
    },
    start: 'top 85%',
    once: true,
  });

  // Batch all cards
  ScrollTrigger.batch('.exp-card, .project-card, .education-entry, .honor-item', {
    onEnter: (batch) => {
      gsap.from(batch, {
        opacity: 0,
        y: 40,
        stagger: 0.08,
        duration: 0.7,
        ease: 'power3.out',
      });
    },
    start: 'top 88%',
    once: true,
  });

  // About text
  const aboutText = document.querySelector('.about__text');
  if (aboutText) {
    ScrollTrigger.create({
      trigger: '#about',
      start: 'top 70%',
      once: true,
      onEnter: () => {
        gsap.from('.about__quote-mark', { opacity: 0, scale: 0.5, duration: 0.8, ease: 'power2.out' });
        gsap.from('.about__text p', { opacity: 0, y: 25, stagger: 0.2, duration: 0.8, ease: 'power3.out' });
      },
    });
  }

  // Skill bars
  ScrollTrigger.batch('.skill-bar__fill', {
    onEnter: (batch) => {
      batch.forEach((bar) => {
        const prof = bar.style.getPropertyValue('--proficiency');
        gsap.to(bar, { width: prof, duration: 1.2, ease: 'power2.out' });
      });
    },
    start: 'top 90%',
    once: true,
  });

  // Contact elements
  ScrollTrigger.create({
    trigger: '#contact',
    start: 'top 70%',
    once: true,
    onEnter: () => {
      gsap.from('.contact__subtext', { opacity: 0, y: 20, duration: 0.8, ease: 'power3.out' });
      gsap.from('.contact__email-link', { opacity: 0, y: 15, duration: 0.6, ease: 'power3.out', delay: 0.2 });
      gsap.from('.social-link', { opacity: 0, scale: 0.5, stagger: 0.08, duration: 0.5, ease: 'back.out(1.5)', delay: 0.4 });
      gsap.from('.contact__seal', { opacity: 0, scale: 0, rotation: -180, duration: 0.8, ease: 'power3.out', delay: 0.6 });
    },
  });

  // Tool pills
  ScrollTrigger.batch('.tool-pill', {
    onEnter: (batch) => {
      gsap.from(batch, { opacity: 0, scale: 0.85, stagger: 0.02, duration: 0.3, ease: 'back.out(1.3)' });
    },
    start: 'top 90%',
    once: true,
  });

  // Publication feature
  const pubFeature = document.querySelector('.publication-feature');
  if (pubFeature) {
    ScrollTrigger.create({
      trigger: pubFeature,
      start: 'top 80%',
      once: true,
      onEnter: () => {
        gsap.from(pubFeature, { opacity: 0, y: 30, duration: 0.8, ease: 'power3.out' });
      },
    });
  }
}
