import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

export function initSectionTransitions() {
  // Add hidden class to elements that should animate in
  const revealTargets = document.querySelectorAll(
    '.section-label, .section__title, .contact__heading, ' +
    '.exp-card, .project-card, .education-entry, .honor-item, ' +
    '.about__quote-mark, .about__text p, ' +
    '.contact__subtext, .contact__email-link, ' +
    '.social-link, .contact__seal, .publication-feature, ' +
    '.ornament, .education-school-header, .education-honors__title'
  );

  revealTargets.forEach((el) => el.classList.add('reveal-on-scroll'));

  // Use IntersectionObserver for reliable reveal — no batch timing issues
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        gsap.to(entry.target, {
          opacity: 1,
          y: 0,
          duration: 0.6,
          ease: 'power2.out',
        });
        observer.unobserve(entry.target); // only once
      }
    });
  }, { threshold: 0.1, rootMargin: '0px 0px -5% 0px' });

  document.querySelectorAll('.reveal-on-scroll').forEach((el) => observer.observe(el));

  // Skill bars — separate observer, no dependency on reveal
  const barObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        const bar = entry.target;
        const prof = bar.style.getPropertyValue('--proficiency');
        if (prof) {
          gsap.to(bar, { width: prof, duration: 1.2, ease: 'power2.out', delay: 0.2 });
        }
        barObserver.unobserve(bar);
      }
    });
  }, { threshold: 0.1 });

  document.querySelectorAll('.skill-bar__fill').forEach((bar) => barObserver.observe(bar));
}
