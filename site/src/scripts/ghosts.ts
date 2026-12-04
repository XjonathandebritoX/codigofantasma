/**
 * Sistema de Fantasmas e Código — #CódigoFantasma
 * Módulo independente de animação em HTML5, CSS3, SVG e JavaScript nativo.
 * Sem dependências externas em tempo de execução.
 */

interface Ghost {
  element: SVGElement;
  x: number;
  y: number;
  vx: number;
  vy: number;
  amplitude: number;
  frequency: number;
  phase: number;
  scale: number;
  opacity: number;
  expression: 'neutral' | 'curious' | 'blink' | 'o';
  direction: 1 | -1;
  birthTime: number;
}

interface CodeFragment {
  element: HTMLSpanElement;
  x: number;
  y: number;
  vx: number;
  vy: number;
  opacity: number;
  scale: number;
  birthTime: number;
  isLantern: boolean;
}

type DensityLevel = 'few' | 'normal' | 'swarm' | 'paused';

const GHOST_SVGS = {
  neutral: `<svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M32 4 C16.5 4 4 16.5 4 32 C4 42 8 50 14 54 C16 56 18 57 20 56 C22 55 23 52 22 50 C21 48 19 46 16 45 C13 44 11 41 11 38 C11 32 16 27 22 27 C25 27 28 28 30 30 L32 28 L34 30 C36 28 39 27 42 27 C48 27 53 32 53 38 C53 41 51 44 48 45 C45 46 43 48 44 50 C45 52 46 55 44 56 C42 57 40 56 38 54 C44 50 48 42 48 32 C48 16.5 35.5 4 32 4 Z" 
          stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
    <circle cx="22" cy="28" r="3" fill="currentColor"/>
    <circle cx="42" cy="28" r="3" fill="currentColor"/>
    <path d="M28 40 Q32 44 36 40" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" fill="none"/>
  </svg>`,
  curious: `<svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M32 4 C16.5 4 4 16.5 4 32 C4 42 8 50 14 54 C16 56 18 57 20 56 C22 55 23 52 22 50 C21 48 19 46 16 45 C13 44 11 41 11 38 C11 32 16 27 22 27 C25 27 28 28 30 30 L32 28 L34 30 C36 28 39 27 42 27 C48 27 53 32 53 38 C53 41 51 44 48 45 C45 46 43 48 44 50 C45 52 46 55 44 56 C42 57 40 56 38 54 C44 50 48 42 48 32 C48 16.5 35.5 4 32 4 Z" 
          stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
    <ellipse cx="22" cy="26" rx="3" ry="4" fill="currentColor"/>
    <ellipse cx="42" cy="26" rx="3" ry="4" fill="currentColor"/>
    <circle cx="20" cy="25" r="1.5" fill="white"/>
    <circle cx="40" cy="25" r="1.5" fill="white"/>
    <path d="M28 42 Q32 46 36 42" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" fill="none"/>
  </svg>`,
  blink: `<svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M32 4 C16.5 4 4 16.5 4 32 C4 42 8 50 14 54 C16 56 18 57 20 56 C22 55 23 52 22 50 C21 48 19 46 16 45 C13 44 11 41 11 38 C11 32 16 27 22 27 C25 27 28 28 30 30 L32 28 L34 30 C36 28 39 27 42 27 C48 27 53 32 53 38 C53 41 51 44 48 45 C45 46 43 48 44 50 C45 52 46 55 44 56 C42 57 40 56 38 54 C44 50 48 42 48 32 C48 16.5 35.5 4 32 4 Z" 
          stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
    <line x1="19" y1="28" x2="25" y2="28" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
    <line x1="39" y1="28" x2="45" y2="28" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
    <path d="M28 40 Q32 44 36 40" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" fill="none"/>
  </svg>`,
  o: `<svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M32 4 C16.5 4 4 16.5 4 32 C4 42 8 50 14 54 C16 56 18 57 20 56 C22 55 23 52 22 50 C21 48 19 46 16 45 C13 44 11 41 11 38 C11 32 16 27 22 27 C25 27 28 28 30 30 L32 28 L34 30 C36 28 39 27 42 27 C48 27 53 32 53 38 C53 41 51 44 48 45 C45 46 43 48 44 50 C45 52 46 55 44 56 C42 57 40 56 38 54 C44 50 48 42 48 32 C48 16.5 35.5 4 32 4 Z" 
          stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
    <circle cx="22" cy="28" r="3" fill="currentColor"/>
    <circle cx="42" cy="28" r="3" fill="currentColor"/>
    <circle cx="32" cy="40" r="4" stroke="currentColor" stroke-width="1.5" fill="none"/>
  </svg>`,
};

const CODE_FRAGMENTS = [
  'def', 'yield', '0x00', 'while True:', 'pass', 'return None', 
  'lambda', 'import sys', '#CódigoFantasma', '{}', '[]',
  'async', 'await', 'class', 'self', 'None', 'True', 'False',
  'except', 'finally', 'with', 'as', 'from', 'import',
  '=>', '->', '...', '@', '**', '//', '<<', '>>', '&', '|', '^',
];

function createGhostSVG(expression: keyof typeof GHOST_SVGS = 'neutral'): SVGElement {
  const parser = new DOMParser();
  const doc = parser.parseFromString(GHOST_SVGS[expression], 'image/svg+xml');
  const svg = doc.documentElement;
  svg.setAttribute('width', '48');
  svg.setAttribute('height', '48');
  svg.style.width = '48px';
  svg.style.height = '48px';
  return svg;
}

function createCodeFragment(text: string, isLantern: boolean): HTMLSpanElement {
  const span = document.createElement('span');
  span.textContent = text;
  span.className = `ghost-code-fragment ${isLantern ? 'lantern' : 'drift'}`;
  span.style.cssText = `
    position: absolute;
    pointer-events: none;
    user-select: none;
    font-family: ui-monospace, 'SFMono-Regular', 'Cascadia Mono', 'Roboto Mono', Menlo, monospace;
    font-size: clamp(0.7rem, 1.5vw, 1rem);
    font-weight: 500;
    white-space: nowrap;
    will-change: transform, opacity;
    ${isLantern ? 'opacity: 0; filter: blur(2px);' : 'opacity: 0.15; filter: blur(1px);'}
  `;
  return span;
}

function getViewportGhostCount(): number {
  const width = window.innerWidth;
  if (width < 480) return 6;
  if (width < 768) return 8;
  if (width < 1024) return 10;
  if (width < 1440) return 13;
  return 15;
}

function getDensityMultiplier(density: DensityLevel): number {
  switch (density) {
    case 'few': return 0.5;
    case 'normal': return 1;
    case 'swarm': return 1.5;
    case 'paused': return 0;
  }
}

export class GhostSystem {
  private container: HTMLDivElement;
  private ghosts: Ghost[] = [];
  private codeFragments: CodeFragment[] = [];
  private animationId: number | null = null;
  private lastTime = 0;
  private density: DensityLevel = 'normal';
  private mouseX = -10000;
  private mouseY = -10000;
  private reducedMotion = false;
  private viewportWidth = 0;
  private viewportHeight = 0;
  private targetGhostCount = 0;
  private lanternRadius = 220;
  private isLessonPage = false;

  constructor() {
    this.container = this.createContainer();
    this.viewportWidth = window.innerWidth;
    this.viewportHeight = window.innerHeight;
    this.targetGhostCount = Math.round(getViewportGhostCount() * getDensityMultiplier(this.density));
    this.reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    this.isLessonPage = document.body.classList.contains('page-lesson') || 
                        window.location.pathname.includes('/aulas/');
    
    document.body.appendChild(this.container);
    this.initGhosts();
    this.initCodeFragments();
    this.bindEvents();
    this.start();
  }

  private createContainer(): HTMLDivElement {
    const div = document.createElement('div');
    div.id = 'ghost-layer';
    div.style.cssText = `
      position: fixed;
      inset: 0;
      pointer-events: none;
      z-index: 1;
      overflow: hidden;
      contain: layout paint;
    `;
    return div;
  }

  private initGhosts(): void {
    for (let i = 0; i < this.targetGhostCount; i++) {
      this.spawnGhost(true);
    }
  }

  private initCodeFragments(): void {
    const fragmentCount = this.isLessonPage ? 8 : 20;
    for (let i = 0; i < fragmentCount; i++) {
      this.spawnCodeFragment(false);
    }
    // Lantern fragments (fewer, positioned strategically)
    for (let i = 0; i < 5; i++) {
      this.spawnCodeFragment(true);
    }
  }

  private spawnGhost(initial = false): Ghost {
    const svg = createGhostSVG('neutral');
    this.container.appendChild(svg);

    const fromLeft = Math.random() < 0.5;
    const x = fromLeft ? -60 : this.viewportWidth + 60;
    const y = Math.random() * (this.viewportHeight - 100) + 50;
    const direction = fromLeft ? 1 : -1;
    
    const ghost: Ghost = {
      element: svg,
      x,
      y,
      vx: (0.3 + Math.random() * 0.4) * direction,
      vy: 0,
      amplitude: 20 + Math.random() * 40,
      frequency: 0.0005 + Math.random() * 0.001,
      phase: Math.random() * Math.PI * 2,
      scale: 0.6 + Math.random() * 0.4,
      opacity: 0.4 + Math.random() * 0.3,
      expression: 'neutral',
      direction,
      birthTime: performance.now(),
    };

    ghost.element.style.cssText = `
      position: absolute;
      left: ${x}px;
      top: ${y}px;
      transform: scale(${ghost.scale});
      opacity: ${ghost.opacity};
      will-change: transform, opacity;
      color: currentColor;
      transition: opacity 0.3s ease, transform 0.3s ease;
    `;

    this.ghosts.push(ghost);
    return ghost;
  }

  private spawnCodeFragment(isLantern: boolean): CodeFragment {
    const text = CODE_FRAGMENTS[Math.floor(Math.random() * CODE_FRAGMENTS.length)];
    const element = createCodeFragment(text, isLantern);
    this.container.appendChild(element);

    const x = Math.random() * this.viewportWidth;
    const y = Math.random() * this.viewportHeight;
    
    const fragment: CodeFragment = {
      element,
      x,
      y,
      vx: (Math.random() - 0.5) * 0.15,
      vy: (Math.random() - 0.5) * 0.15,
      opacity: isLantern ? 0 : 0.1 + Math.random() * 0.15,
      scale: 0.8 + Math.random() * 0.4,
      birthTime: performance.now(),
      isLantern,
    };

    element.style.left = `${x}px`;
    element.style.top = `${y}px`;
    element.style.transform = `scale(${fragment.scale})`;

    this.codeFragments.push(fragment);
    return fragment;
  }

  private bindEvents(): void {
    // Mouse move for lantern effect and ghost reaction
    document.addEventListener('mousemove', (e) => {
      this.mouseX = e.clientX;
      this.mouseY = e.clientY;
    });

    // Mouse leave - reset lantern
    document.addEventListener('mouseleave', () => {
      this.mouseX = -10000;
      this.mouseY = -10000;
    });

    // Resize
    window.addEventListener('resize', () => {
      this.viewportWidth = window.innerWidth;
      this.viewportHeight = window.innerHeight;
      this.targetGhostCount = Math.round(getViewportGhostCount() * getDensityMultiplier(this.density));
    });

    // Reduced motion
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    mediaQuery.addEventListener('change', (e) => {
      this.reducedMotion = e.matches;
      if (this.reducedMotion) {
        this.pause();
      } else {
        this.resume();
      }
    });

    // Visibility change
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) {
        this.pause();
      } else {
        this.resume();
      }
    });

    // Density control (exposed globally for UI)
    (window as any).ghostSystem = this;
  }

  private updateGhosts(deltaTime: number): void {
    if (this.reducedMotion || this.density === 'paused') return;

    const now = performance.now();

    for (let i = this.ghosts.length - 1; i >= 0; i--) {
      const ghost = this.ghosts[i];
      const age = now - ghost.birthTime;

      // Horizontal movement
      ghost.x += ghost.vx * deltaTime;

      // Sinusoidal floating
      ghost.y += Math.sin(age * ghost.frequency + ghost.phase) * ghost.amplitude * 0.001 * deltaTime;

      // Micro-breathing scale
      const breath = 1 + Math.sin(age * 0.001) * 0.02;
      const currentScale = ghost.scale * breath;

      // Tilt based on direction
      const tilt = ghost.vx > 0 ? 3 : -3;

      // Check mouse proximity for reaction
      const dx = this.mouseX - ghost.x;
      const dy = this.mouseY - ghost.y;
      const dist = Math.sqrt(dx * dx + dy * dy);

      let expression = 'neutral';
      let extraOpacity = 0;

      if (dist < this.lanternRadius && dist > 0) {
        // Ghost reacts to pointer
        const awayX = ghost.x - dx * 0.01;
        const awayY = ghost.y - dy * 0.01;
        ghost.x += (awayX - ghost.x) * 0.05;
        ghost.y += (awayY - ghost.y) * 0.05;
        
        if (dist < 80) {
          expression = 'curious';
          extraOpacity = 0.2;
        } else if (dist < 150) {
          expression = Math.random() < 0.3 ? 'o' : 'curious';
          extraOpacity = 0.1;
        }
      }

      // Blink occasionally
      if (Math.random() < 0.0005 * deltaTime) {
        expression = 'blink';
      }

      // Update expression SVG if changed
      if (ghost.expression !== expression) {
        ghost.expression = expression;
        const newSvg = createGhostSVG(expression);
        newSvg.style.cssText = ghost.element.style.cssText;
        this.container.replaceChild(newSvg, ghost.element);
        ghost.element = newSvg;
      }

      // Update position and transform
      ghost.element.style.left = `${ghost.x}px`;
      ghost.element.style.top = `${ghost.y}px`;
      ghost.element.style.transform = `scale(${currentScale}) rotate(${tilt}deg)`;
      ghost.element.style.opacity = String(Math.min(1, ghost.opacity + extraOpacity));

      // Respawn if off screen
      const offScreen = ghost.direction === 1 
        ? ghost.x > this.viewportWidth + 100 
        : ghost.x < -100;

      if (offScreen) {
        this.container.removeChild(ghost.element);
        this.ghosts.splice(i, 1);
        
        // Respawn on opposite side after delay
        if (this.density !== 'paused' && this.ghosts.length < this.targetGhostCount) {
          setTimeout(() => this.spawnGhost(), 1000 + Math.random() * 3000);
        }
      }
    }

    // Maintain ghost count
    while (this.ghosts.length < this.targetGhostCount && this.density !== 'paused') {
      this.spawnGhost();
    }
  }

  private updateCodeFragments(deltaTime: number): void {
    if (this.reducedMotion) return;

    for (const fragment of this.codeFragments) {
      if (fragment.isLantern) {
        // Lantern effect: fragments near mouse get highlighted
        const dx = this.mouseX - fragment.x;
        const dy = this.mouseY - fragment.y;
        const dist = Math.sqrt(dx * dx + dy * dy);

        if (dist < this.lanternRadius) {
          const intensity = 1 - dist / this.lanternRadius;
          fragment.element.style.opacity = String(0.3 + intensity * 0.7);
          fragment.element.style.filter = `blur(${Math.max(0, 2 - intensity * 2)}px)`;
          fragment.element.style.transform = `scale(${fragment.scale * (1 + intensity * 0.3)})`;
          fragment.element.style.color = 'var(--ink)';
          fragment.element.style.textShadow = `0 0 ${8 * intensity}px currentColor`;
        } else {
          fragment.element.style.opacity = '0';
          fragment.element.style.filter = 'blur(2px)';
          fragment.element.style.transform = `scale(${fragment.scale})`;
          fragment.element.style.textShadow = 'none';
        }

        // Slow drift
        fragment.x += fragment.vx * deltaTime * 0.5;
        fragment.y += fragment.vy * deltaTime * 0.5;
      } else {
        // Spectral drift
        fragment.x += fragment.vx * deltaTime;
        fragment.y += fragment.vy * deltaTime;
        fragment.element.style.left = `${fragment.x}px`;
        fragment.element.style.top = `${fragment.y}px`;
        
        // Gentle opacity pulse
        const pulse = 0.1 + Math.sin(performance.now() * 0.0005 + fragment.birthTime) * 0.05;
        fragment.element.style.opacity = String(pulse);
      }

      // Wrap around viewport
      if (fragment.x < -100) fragment.x = this.viewportWidth + 100;
      if (fragment.x > this.viewportWidth + 100) fragment.x = -100;
      if (fragment.y < -100) fragment.y = this.viewportHeight + 100;
      if (fragment.y > this.viewportHeight + 100) fragment.y = -100;
    }
  }

  private animate(time: number): void {
    const deltaTime = this.lastTime ? time - this.lastTime : 16;
    this.lastTime = time;

    this.updateGhosts(deltaTime);
    this.updateCodeFragments(deltaTime);

    this.animationId = requestAnimationFrame(this.animate.bind(this));
  }

  start(): void {
    if (!this.animationId) {
      this.lastTime = 0;
      this.animate(performance.now());
    }
  }

  pause(): void {
    if (this.animationId) {
      cancelAnimationFrame(this.animationId);
      this.animationId = null;
    }
  }

  resume(): void {
    if (!this.animationId && !this.reducedMotion && this.density !== 'paused') {
      this.start();
    }
  }

  setDensity(density: DensityLevel): void {
    this.density = density;
    this.targetGhostCount = Math.round(getViewportGhostCount() * getDensityMultiplier(density));
    
    if (density === 'paused') {
      this.pause();
    } else {
      this.resume();
    }
  }

  getDensity(): DensityLevel {
    return this.density;
  }

  destroy(): void {
    this.pause();
    this.container.remove();
    (window as any).ghostSystem = null;
  }
}

// Auto-initialize on load
let ghostSystem: GhostSystem | null = null;

export function initGhosts(): GhostSystem {
  if (ghostSystem) return ghostSystem;
  ghostSystem = new GhostSystem();
  return ghostSystem;
}

export function getGhostSystem(): GhostSystem | null {
  return ghostSystem;
}