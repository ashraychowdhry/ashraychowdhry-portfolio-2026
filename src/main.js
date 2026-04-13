import './styles/main.css';
import { SceneManager } from './three/SceneManager.js';
import { initScrollSystem } from './animations/ScrollSetup.js';
import { initHeroAnimations } from './animations/HeroAnimations.js';
import { initSectionTransitions } from './animations/SectionTransitions.js';
import { initParallaxLayers } from './animations/ParallaxLayers.js';
import { initProjectModal } from './animations/ProjectModal.js';
import { initExperienceTimeline } from './d3/ExperienceTimeline.js';
import { initSkillsConstellation } from './d3/SkillsConstellation.js';

async function boot() {
  // 1. Initialize Three.js scene (candle, smoke, lights)
  const sceneManager = new SceneManager();

  // 2. Initialize scroll system (connects GSAP to Three.js)
  const smoother = initScrollSystem(sceneManager);

  // 3. Load and render dynamic content
  await Promise.all([
    initExperienceTimeline(),
    initSkillsConstellation(),
    loadProjects(),
  ]);

  // 4. Refresh ScrollTrigger after dynamic content is in the DOM
  const { ScrollTrigger } = await import('gsap/ScrollTrigger');
  ScrollTrigger.refresh();

  // 5. Initialize animations (must come after content is rendered)
  initHeroAnimations(sceneManager);
  initSectionTransitions();
  initParallaxLayers();

  // 6. Wire up candle toggle button
  const toggleBtn = document.getElementById('candle-toggle');
  if (toggleBtn) {
    toggleBtn.addEventListener('click', (e) => {
      e.stopPropagation(); // prevent MouseInteraction from also processing this
      sceneManager.toggleNightMode();
    });
  }

  // Expose for console debugging
  window._sceneManager = sceneManager;
}

async function loadProjects() {
  const response = await fetch('/data/projects.json');
  const projects = await response.json();

  const gallery = document.getElementById('projects-gallery');

  projects.forEach((project, i) => {
    const card = document.createElement('article');
    card.className = 'project-card';
    card.dataset.project = project.id;

    card.innerHTML = `
      <div class="project-card__image project-card__image--placeholder">
        <div class="project-card__seal"></div>
      </div>
      <div class="project-card__info">
        <h3 class="project-card__name">${project.name}</h3>
        <p class="project-card__tagline">${project.tagline}</p>
        <div class="project-card__tech">
          ${project.tech.map((t) => `<span>${t}</span>`).join('')}
        </div>
      </div>
    `;

    card.addEventListener('click', () => {
      if (window._projectModal) {
        window._projectModal.openModal(project.id);
      }
    });

    gallery.appendChild(card);
  });

  // Initialize the modal system
  window._projectModal = initProjectModal(projects);
}

// Boot the application
boot().catch(console.error);
