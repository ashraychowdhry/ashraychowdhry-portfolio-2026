import * as d3 from 'd3';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

export async function initSkillsConstellation() {
  const container = document.getElementById('skills-constellation');
  const tooltip = document.getElementById('skill-tooltip');
  const response = await fetch('/data/skills.json');
  const data = await response.json();

  const width = container.offsetWidth;
  const height = container.offsetHeight || 650;

  // Build nodes and links
  const nodes = [];
  const links = [];

  // Category hub nodes
  data.categories.forEach((cat, ci) => {
    const hubId = `hub-${ci}`;
    nodes.push({
      id: hubId,
      name: cat.name,
      isHub: true,
      radius: 14,
    });

    // Skill nodes
    cat.skills.forEach((skill, si) => {
      const skillId = `skill-${ci}-${si}`;
      nodes.push({
        id: skillId,
        name: skill.name,
        proficiency: skill.proficiency,
        years: skill.years,
        isHub: false,
        radius: 3 + skill.proficiency * 6,
      });
      links.push({ source: hubId, target: skillId });
    });
  });

  // Create SVG
  const svg = d3.select(container)
    .append('svg')
    .attr('width', width)
    .attr('height', height)
    .attr('viewBox', `0 0 ${width} ${height}`);

  // Glow filter definition
  const defs = svg.append('defs');
  const glowFilter = defs.append('filter').attr('id', 'constellation-glow');
  glowFilter.append('feGaussianBlur').attr('stdDeviation', '4').attr('result', 'blur');
  const merge = glowFilter.append('feMerge');
  merge.append('feMergeNode').attr('in', 'blur');
  merge.append('feMergeNode').attr('in', 'SourceGraphic');

  // Force simulation
  const simulation = d3.forceSimulation(nodes)
    .force('link', d3.forceLink(links).id((d) => d.id).distance(100).strength(0.5))
    .force('charge', d3.forceManyBody().strength((d) => d.isHub ? -400 : -80))
    .force('center', d3.forceCenter(width / 2, height / 2))
    .force('collision', d3.forceCollide().radius((d) => d.radius + 12))
    .force('x', d3.forceX(width / 2).strength(0.05))
    .force('y', d3.forceY(height / 2).strength(0.05))
    .alphaDecay(0.02);

  // Links
  const linkElements = svg.append('g')
    .selectAll('line')
    .data(links)
    .join('line')
    .attr('class', 'constellation-link')
    .attr('stroke', 'rgba(93, 64, 55, 0.2)')
    .attr('stroke-width', 1);

  // Node groups
  const nodeGroups = svg.append('g')
    .selectAll('g')
    .data(nodes)
    .join('g')
    .attr('class', 'constellation-node')
    .style('opacity', 0); // Hidden until scroll trigger

  // Glow circles (behind main circles)
  nodeGroups.append('circle')
    .attr('r', (d) => d.radius + 4)
    .attr('fill', (d) => d.isHub ? 'rgba(255, 152, 0, 0.1)' : 'rgba(255, 171, 0, 0.06)')
    .attr('filter', 'url(#constellation-glow)');

  // Main circles
  nodeGroups.append('circle')
    .attr('r', (d) => d.radius)
    .attr('class', (d) => d.isHub ? 'constellation-node__circle--hub' : 'constellation-node__circle')
    .attr('fill', (d) => d.isHub ? '#ff9800' : '#c68a00')
    .attr('stroke', (d) => d.isHub ? 'rgba(255, 171, 0, 0.3)' : 'none')
    .attr('stroke-width', (d) => d.isHub ? 2 : 0);

  // Labels — truncate long names to avoid overlap
  const truncateName = (name, maxLen) => name.length > maxLen ? name.slice(0, maxLen - 1) + '\u2026' : name;

  nodeGroups.append('text')
    .attr('class', (d) => d.isHub ? 'constellation-label--hub' : 'constellation-label')
    .attr('dy', (d) => d.radius + 14)
    .attr('text-anchor', 'middle')
    .attr('font-family', 'Aptos, Calibri, Segoe UI, sans-serif')
    .attr('font-size', (d) => d.isHub ? '14px' : '11px')
    .attr('fill', (d) => d.isHub ? '#d4c5a0' : '#8a7d65')
    .attr('font-weight', (d) => d.isHub ? '600' : '300')
    .text((d) => d.isHub ? truncateName(d.name, 20) : truncateName(d.name, 16))
    .append('title')
    .text((d) => d.name);

  // Hover interactions
  nodeGroups
    .on('mouseenter', function (event, d) {
      if (d.isHub) return;
      const text = `${d.name} — ${d.years} years`;
      tooltip.textContent = text;
      tooltip.classList.add('visible');

      d3.select(this).select('circle:nth-child(2)')
        .transition()
        .duration(200)
        .attr('r', d.radius * 1.3);
    })
    .on('mousemove', (event) => {
      const rect = container.getBoundingClientRect();
      tooltip.style.left = `${event.clientX - rect.left + 10}px`;
      tooltip.style.top = `${event.clientY - rect.top - 30}px`;
    })
    .on('mouseleave', function (event, d) {
      tooltip.classList.remove('visible');
      d3.select(this).select('circle:nth-child(2)')
        .transition()
        .duration(200)
        .attr('r', d.radius);
    });

  // Simulation tick
  simulation.on('tick', () => {
    linkElements
      .attr('x1', (d) => d.source.x)
      .attr('y1', (d) => d.source.y)
      .attr('x2', (d) => d.target.x)
      .attr('y2', (d) => d.target.y);

    nodeGroups.attr('transform', (d) => `translate(${d.x},${d.y})`);
  });

  // Stop simulation once settled to save CPU
  simulation.on('end', () => {
    simulation.stop();
  });

  // Scroll-triggered reveal
  ScrollTrigger.create({
    trigger: container,
    start: 'top 75%',
    onEnter: () => {
      // Stagger reveal nodes
      gsap.to(nodeGroups.nodes(), {
        opacity: 1,
        stagger: 0.04,
        duration: 0.6,
        ease: 'power2.out',
      });

      // Fade in links
      gsap.fromTo(
        linkElements.nodes(),
        { opacity: 0 },
        { opacity: 1, stagger: 0.02, duration: 0.4, ease: 'power2.out', delay: 0.3 }
      );
    },
    once: true,
  });

  // Also populate the skills grid below the constellation
  populateSkillsGrid(data);
}

function populateSkillsGrid(data) {
  const grid = document.getElementById('skills-grid');

  data.categories.forEach((cat) => {
    const categoryDiv = document.createElement('div');
    categoryDiv.className = 'skill-category';

    categoryDiv.innerHTML = `
      <h4 class="skill-category__name">${cat.name}</h4>
      <ul class="skill-category__list">
        ${cat.skills.map((skill) => `
          <li class="skill-item">
            <span class="skill-name">${skill.name}</span>
            <div class="skill-bar">
              <div class="skill-bar__fill" style="--proficiency: ${Math.round(skill.proficiency * 100)}%"></div>
            </div>
          </li>
        `).join('')}
      </ul>
    `;

    grid.appendChild(categoryDiv);
  });
}
