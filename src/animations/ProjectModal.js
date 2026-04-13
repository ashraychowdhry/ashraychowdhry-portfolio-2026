import { gsap } from 'gsap';

export function initProjectModal(projectsData) {
  const overlay = document.getElementById('project-modal-overlay');
  const modal = document.getElementById('project-modal');
  const closeBtn = document.getElementById('project-modal-close');
  const modalTitle = document.getElementById('modal-title');
  const modalDesc = document.getElementById('modal-description');
  const modalTech = document.getElementById('modal-tech');
  const modalLinks = document.getElementById('modal-links');

  function openModal(projectId) {
    const project = projectsData.find((p) => p.id === projectId);
    if (!project) return;

    // Populate content
    modalTitle.textContent = project.name;
    modalDesc.textContent = project.description;

    // Tech pills
    modalTech.innerHTML = project.tech
      .map((t) => `<span class="tool-pill">${t}</span>`)
      .join('');

    // Links
    let linksHtml = '';
    if (project.repo) {
      linksHtml += `<a href="${project.repo}" class="project-modal__link" target="_blank" rel="noopener">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z"/></svg>
        Source Code
      </a>`;
    }
    if (project.live) {
      linksHtml += `<a href="${project.live}" class="project-modal__link" target="_blank" rel="noopener">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/></svg>
        Live Demo
      </a>`;
    }
    modalLinks.innerHTML = linksHtml;

    // Animate open
    overlay.classList.add('active');
    gsap.fromTo(
      modal,
      { y: 60, opacity: 0, scale: 0.95 },
      { y: 0, opacity: 1, scale: 1, duration: 0.5, ease: 'power3.out' }
    );

    // Stagger in tech pills
    gsap.from(modalTech.children, {
      opacity: 0,
      scale: 0.8,
      stagger: 0.05,
      duration: 0.3,
      ease: 'back.out(1.4)',
      delay: 0.3,
    });

    document.body.style.overflow = 'hidden';
  }

  function closeModal() {
    gsap.to(modal, {
      y: 40,
      opacity: 0,
      scale: 0.97,
      duration: 0.35,
      ease: 'power2.in',
      onComplete: () => {
        overlay.classList.remove('active');
        document.body.style.overflow = '';
      },
    });
  }

  // Event listeners
  closeBtn.addEventListener('click', closeModal);
  overlay.addEventListener('click', (e) => {
    if (e.target === overlay) closeModal();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && overlay.classList.contains('active')) {
      closeModal();
    }
  });

  return { openModal, closeModal };
}
