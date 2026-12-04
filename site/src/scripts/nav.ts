/**
 * Navegação e UI shell — #CódigoFantasma
 */

export function initShell(): void {
  // Mobile menu toggle
  const menuToggle = document.querySelector<HTMLButtonElement>('[data-menu-toggle]');
  const mobileNav = document.querySelector<HTMLElement>('[data-mobile-nav]');
  
  if (menuToggle && mobileNav) {
    menuToggle.addEventListener('click', () => {
      const isOpen = mobileNav.getAttribute('data-open') === 'true';
      mobileNav.setAttribute('data-open', String(!isOpen));
      menuToggle.setAttribute('aria-expanded', String(!isOpen));
    });
  }

  // Close mobile nav on link click
  const mobileLinks = mobileNav?.querySelectorAll('a');
  mobileLinks?.forEach((link) => {
    link.addEventListener('click', () => {
      mobileNav.setAttribute('data-open', 'false');
      menuToggle?.setAttribute('aria-expanded', 'false');
    });
  });

  // Back to top button
  const toTop = document.querySelector<HTMLButtonElement>('[data-to-top]');
  if (toTop) {
    const handleScroll = () => {
      toTop.setAttribute('data-visible', window.scrollY > 200 ? 'true' : 'false');
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();

    toTop.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  // Live region for announcements
  const liveRegion = document.querySelector('[data-live-region]');
  if (liveRegion) {
    (window as any).announce = (message: string) => {
      liveRegion.textContent = '';
      setTimeout(() => {
        liveRegion.textContent = message;
      }, 50);
    };
  }

  // Progress UI initialization (if on lesson page)
  if (document.body.classList.contains('page-lesson')) {
    import('./progress-ui').then(({ initProgressUI }) => {
      initProgressUI();
    }).catch(() => {
      // Progress UI not available
    });
  }
}