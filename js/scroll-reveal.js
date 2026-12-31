// Progressive scroll motion shared by the portfolio and its case studies.
(() => {
  function init() {
    if (!('IntersectionObserver' in window) || !Element.prototype.animate) return;
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const caseStudy = document.body.classList.contains('case-study-page');
    const selector = [
      '.section--hero .hero-visual', '.hero-meta-bar', '.hero-actions', '.work-controls',
      '.section-header', '.section-header__meta', '.project-card', '.cert-card', '.discipline-item',
      '.about-visual', '.about-meta-row', '.process-disclosure__summary',
      '.process-step', '.contact-disclosure__summary', '.email-box',
      '.social-links-list', '.business-details-card', '.inquiry-form-card',
      '.content-wrap > .content--layout', '.content-wrap > .content-band',
      '.showcase-band__head', '.showcase3d__item-wrap', '.cert-disclosure__summary',
      '.about-photo', '.about-body', '.contact-actions', '.minimal-footer',
      '.case-intro', '.case-hero', '.footer-top', '.footer-bottom',
      'main :is(h1, h2, h3, h4, h5, h6, p, li, blockquote, .about-lead, .about-text, .contact-headline, .portfolio-quote__label)',
      '.site-footer :is(p, blockquote, .portfolio-quote__label)',
      '.case-study-page main > footer'
    ].join(',');
    const pending = new Set();
    const seen = new WeakSet();
    const animations = new Map();

    function reveal(element, animate = true, order = null) {
      observer.unobserve(element);
      pending.delete(element);
      element.removeAttribute('data-reveal-pending');
      seen.add(element);
      if (!animate || motion.matches) return;

      const siblings = element.parentElement
        ? [...element.parentElement.children].filter(node => node.matches(selector)) : [];
      const delay = Math.min(Math.max(0, order ?? siblings.indexOf(element)), 3) * 75;
      const artwork = element.matches('.case-hero, .hero-visual, .about-visual, .modal-media-frame, .showcase3d__item-wrap');
      const heading = element.matches('.section-header, h1, h2, h3, h4, .case-intro, summary');
      const distance = artwork ? 104 : heading ? 78 : 66;
      const frames = [
        {
          opacity: 0,
          translate: `0 ${distance}px`,
          scale: artwork ? '.94' : '1',
          ...(artwork ? { clipPath: 'inset(0 0 9% 0 round 10px)' } : {})
        },
        {
          offset: .72,
          opacity: 1,
          translate: '0 3px',
          scale: artwork ? '.99' : '1',
          ...(artwork ? { clipPath: 'inset(0 0 0 0 round 10px)' } : {})
        },
        {
          opacity: 1,
          translate: '0 0',
          scale: '1',
          ...(artwork ? { clipPath: 'inset(0 0 0 0 round 10px)' } : {})
        }
      ];
      const animation = element.animate(frames, {
        duration: artwork ? 1250 : 1020,
        delay,
        easing: 'cubic-bezier(.22,1,.36,1)',
        fill: 'backwards'
      });
      animations.set(element, animation);
      animation.finished.catch(() => {}).finally(() => {
        if (animations.get(element) === animation) animations.delete(element);
      });
    }

    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) reveal(entry.target);
      });
    }, { rootMargin: '0px 0px -2% 0px', threshold: .06 });

    // Wait until an element is fully outside the viewport before resetting it.
    // The extra margin keeps it visible at the edges while scrolling slowly.
    function rearm(element, entranceObserver) {
      if (motion.matches || !element.isConnected || !seen.has(element)) return;
      animations.get(element)?.cancel();
      seen.delete(element);
      pending.add(element);
      element.setAttribute('data-reveal-pending', '');
      entranceObserver.observe(element);
    }
    const exitObserver = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) rearm(entry.target, observer);
      });
    }, { rootMargin: '80px 0px 80px 0px', threshold: 0 });

    const drawer = document.getElementById('modal-drawer');
    let modalObserver;
    let modalExitObserver;
    let modalElements = [];
    function clearModalMotion() {
      modalObserver?.disconnect();
      modalExitObserver?.disconnect();
      modalElements.forEach(element => {
        element.removeAttribute('data-reveal-pending');
        pending.delete(element);
        seen.delete(element);
        animations.get(element)?.cancel();
      });
      modalElements = [];
    }
    if (drawer) {
      modalObserver = new IntersectionObserver(entries => {
        entries.forEach(entry => {
          if (!entry.isIntersecting) return;
          modalObserver.unobserve(entry.target);
          reveal(entry.target);
        });
      }, { root: drawer, rootMargin: '0px 0px -3% 0px', threshold: .06 });
      modalExitObserver = new IntersectionObserver(entries => {
        if (!drawer.closest('.modal-overlay')?.classList.contains('open')) return;
        entries.forEach(entry => {
          if (!entry.isIntersecting) rearm(entry.target, modalObserver);
        });
      }, { root: drawer, rootMargin: '80px 0px 80px 0px', threshold: 0 });
      document.addEventListener('portfolio:case-open', () => {
        clearModalMotion();
        if (motion.matches) return;
        modalElements = [...drawer.querySelectorAll(
          '.modal-header > div, .modal-project-links, .modal-media-frame, .modal-meta-grid, .case-study-block'
        )];
        const bottom = drawer.getBoundingClientRect().bottom;
        modalElements.forEach((element, index) => {
          modalExitObserver.observe(element);
          if (element.getBoundingClientRect().top < bottom - 24) {
            reveal(element, true, index);
          } else {
            pending.add(element);
            element.setAttribute('data-reveal-pending', '');
            modalObserver.observe(element);
          }
        });
      });
    }

    function register(element) {
      // A group already reveals its contents. Avoid animating its children twice.
      if (element.parentElement?.closest(selector)) return;
      if (seen.has(element) || pending.has(element)) return;
      if (motion.matches) { seen.add(element); return; }
      exitObserver.observe(element);
      const rect = element.getBoundingClientRect();
      // Animate the introduction on arrival and again when scrolling back to it.
      if (rect.top < window.innerHeight * .96 && rect.bottom > 0) {
        reveal(element);
        return;
      }
      pending.add(element);
      element.setAttribute('data-reveal-pending', '');
      observer.observe(element);
    }

    function showAll() {
      clearModalMotion();
      [...pending].forEach(element => reveal(element, false));
      animations.forEach(animation => animation.cancel());
      animations.clear();
    }

    document.querySelectorAll(selector).forEach(register);
    if ('MutationObserver' in window) {
      document.querySelectorAll('#projects-index, #certificates-index').forEach(gallery => {
        new MutationObserver(records => {
          records.forEach(record => {
            record.removedNodes.forEach(node => {
              if (node.nodeType !== 1) return;
              const removed = [
                ...(node.matches(selector) ? [node] : []),
                ...node.querySelectorAll(selector)
              ];
              removed.forEach(element => {
                observer.unobserve(element);
                exitObserver.unobserve(element);
                pending.delete(element);
                animations.get(element)?.cancel();
              });
            });
            record.addedNodes.forEach(node => {
              if (node.nodeType !== 1) return;
              if (node.matches(selector)) register(node);
              node.querySelectorAll(selector).forEach(register);
            });
          });
          pending.forEach(element => {
            if (!element.isConnected) {
              observer.unobserve(element);
              exitObserver.unobserve(element);
              pending.delete(element);
            }
          });
        }).observe(gallery, { childList: true });
      });
    }
    document.addEventListener('focusin', event => {
      const element = event.target.closest('[data-reveal-pending]');
      if (element) reveal(element, false);
      animations.forEach((animation, target) => {
        if (target.contains(event.target)) animation.cancel();
      });
    });
    motion.addEventListener('change', event => { if (event.matches) showAll(); });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
