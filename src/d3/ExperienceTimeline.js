import * as d3 from 'd3';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

export async function initExperienceTimeline() {
  const container = document.getElementById('timeline-container');
  const response = await fetch('/data/experiences.json');
  const experiences = await response.json();

  // Build the timeline HTML with D3 for the SVG spine
  const containerWidth = container.offsetWidth;
  const isMobile = window.innerWidth < 768;

  // Create the SVG timeline spine
  const svgHeight = experiences.length * 280 + 100;
  const timelineX = isMobile ? 20 : containerWidth / 2;

  const svg = d3.select(container)
    .append('svg')
    .attr('class', 'timeline__svg-container')
    .attr('width', containerWidth)
    .attr('height', svgHeight)
    .style('position', 'absolute')
    .style('left', '0')
    .style('top', '0')
    .style('pointer-events', 'none')
    .style('z-index', '0');

  // Draw the main timeline line with slight organic curve
  const linePoints = experiences.map((_, i) => {
    const y = 80 + i * 280;
    const wobble = Math.sin(i * 1.5) * 8;
    return [timelineX + wobble, y];
  });

  // Add start and end points
  linePoints.unshift([timelineX, 20]);
  linePoints.push([timelineX, svgHeight - 20]);

  // curveCardinal passes through all points while staying smooth/curvy
  const lineGenerator = d3.line().curve(d3.curveCardinal.tension(0.5));

  const path = svg.append('path')
    .attr('d', lineGenerator(linePoints))
    .attr('class', 'timeline__line')
    .attr('stroke', '#c68a00')
    .attr('stroke-width', 2)
    .attr('fill', 'none')
    .attr('stroke-linecap', 'round');

  // Animate the line drawing on scroll
  const pathLength = path.node().getTotalLength();
  path
    .attr('stroke-dasharray', pathLength)
    .attr('stroke-dashoffset', pathLength);

  gsap.to(path.node(), {
    strokeDashoffset: 0,
    ease: 'none',
    scrollTrigger: {
      trigger: container,
      start: 'top 70%',
      end: 'bottom 30%',
      scrub: 1,
    },
  });

  // Draw node circles at each experience point
  experiences.forEach((exp, i) => {
    const y = 80 + i * 280;
    const wobble = Math.sin(i * 1.5) * 8;

    // Outer glow
    svg.append('circle')
      .attr('cx', timelineX + wobble)
      .attr('cy', y)
      .attr('r', 12)
      .attr('fill', 'none')
      .attr('stroke', 'rgba(198, 138, 0, 0.2)')
      .attr('stroke-width', 1);

    // Node circle
    svg.append('circle')
      .attr('cx', timelineX + wobble)
      .attr('cy', y)
      .attr('r', 6)
      .attr('class', 'timeline__node')
      .attr('fill', '#0a0806')
      .attr('stroke', '#c68a00')
      .attr('stroke-width', 2);
  });

  // Create experience cards
  const cardsContainer = d3.select(container)
    .append('div')
    .style('position', 'relative')
    .style('z-index', '1')
    .style('min-height', `${svgHeight}px`);

  experiences.forEach((exp, i) => {
    const side = isMobile ? 'left' : (i % 2 === 0 ? 'left' : 'right');

    const card = cardsContainer
      .append('div')
      .attr('class', 'exp-card')
      .attr('data-side', side)
      .style('position', 'absolute')
      .style('top', `${50 + i * 280}px`);

    if (!isMobile) {
      if (side === 'left') {
        card.style('left', '0').style('right', 'calc(50% + 30px)').style('width', 'calc(50% - 40px)');
      } else {
        card.style('left', 'calc(50% + 30px)').style('width', 'calc(50% - 40px)');
      }
    } else {
      card.style('left', '40px').style('width', 'calc(100% - 50px)');
    }

    // Card header
    const header = card.append('div').attr('class', 'exp-card__header');
    header.append('h3').attr('class', 'exp-card__company').text(exp.company);
    header.append('span').attr('class', 'exp-card__dates').text(
      `${formatDate(exp.startDate)} — ${exp.endDate === 'present' ? 'Present' : formatDate(exp.endDate)}`
    );

    // Role
    card.append('p').attr('class', 'exp-card__role').text(exp.role);

    // Description
    card.append('p').attr('class', 'exp-card__description').text(exp.description);

    // Tools
    const toolsDiv = card.append('div').attr('class', 'exp-card__tools');
    exp.tools.forEach((tool) => {
      toolsDiv.append('span').attr('class', 'tool-pill').text(tool);
    });
  });

  // Set container height
  container.style.position = 'relative';
  container.style.minHeight = `${svgHeight}px`;
}

function formatDate(dateStr) {
  const [year, month] = dateStr.split('-');
  const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  return `${monthNames[parseInt(month) - 1]} ${year}`;
}
