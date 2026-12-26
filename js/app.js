document.addEventListener('DOMContentLoaded', () => {
  initTheme();
  initEffectsToggle();
  initLiveClock();
  initNavigation();
  initMobileDisclosures();
  initProjects();
  initCaseStudyModal();
  initInquiryForm();
  initClipboard();
  initScrollSpy();
  initCookieConsent();
  initPointerNetwork();
  initMouseGradient();
  initCardTilt();
  initMagneticButtons();
});

function initEffectsToggle() {
  const toggle = document.getElementById('effects-toggle');
  if (!toggle) return;

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const savedChoice = localStorage.getItem('sa-live-effects');
  let enabled = savedChoice === null ? !reducedMotion : savedChoice === 'on';

  function applyEffectsState() {
    document.body.classList.toggle('effects-off', !enabled);
    toggle.setAttribute('aria-pressed', String(enabled));
    toggle.title = `Live effects ${enabled ? 'on' : 'off'}`;
    document.dispatchEvent(new CustomEvent('portfolio:effects-change', { detail: { enabled } }));
  }

  toggle.addEventListener('click', () => {
    enabled = !enabled;
    localStorage.setItem('sa-live-effects', enabled ? 'on' : 'off');
    applyEffectsState();
  });

  applyEffectsState();
}

function liveEffectsEnabled() {
  return !document.body.classList.contains('effects-off');
}

function initTheme() {
  const themeToggleBtn = document.getElementById('theme-toggle');
  const themeMeta = document.querySelector('meta[name="theme-color"]');
  
  
  const savedTheme = localStorage.getItem('sa-theme');
  const prefersDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
  const initialTheme = savedTheme || (prefersDark ? 'dark' : 'light');

  setTheme(initialTheme);

  if (themeToggleBtn) {
    themeToggleBtn.addEventListener('click', () => {
      const currentTheme = document.documentElement.getAttribute('data-theme') || 'light';
      const newTheme = currentTheme === 'light' ? 'dark' : 'light';
      setTheme(newTheme);
      localStorage.setItem('sa-theme', newTheme);
    });
  }

  function setTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    document.querySelectorAll('[data-light-src][data-dark-src]').forEach((image) => {
      image.src = theme === 'dark' ? image.dataset.darkSrc : image.dataset.lightSrc;
    });
    document.querySelectorAll('[data-light-srcset][data-dark-srcset]').forEach((source) => {
      source.srcset = theme === 'dark' ? source.dataset.darkSrcset : source.dataset.lightSrcset;
    });
    if (themeMeta) {
      themeMeta.setAttribute('content', theme === 'dark' ? '#11131e' : '#f7f8fc');
    }
    if (themeToggleBtn) {
      themeToggleBtn.setAttribute('aria-label', `Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`);
      themeToggleBtn.innerHTML = theme === 'dark' 
        ? `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="5"/><line x1="12" y1="1" x2="12" y2="3"/><line x1="12" y1="21" x2="12" y2="23"/><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/><line x1="1" y1="12" x2="3" y2="12"/><line x1="21" y1="12" x2="23" y2="12"/><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/></svg>`
        : `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>`;
    }
  }
}

function initLiveClock() {
  const clockEl = document.getElementById('live-time');
  const footerClockEl = document.getElementById('footer-live-time');

  function updateTime() {
    const options = {
      timeZone: 'Asia/Kathmandu',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: true
    };
    
    try {
      const formatter = new Intl.DateTimeFormat('en-US', options);
      const timeString = formatter.format(new Date());
      const label = `${timeString} NPT [UTC+5:45]`;
      if (clockEl) clockEl.textContent = label;
      if (footerClockEl) footerClockEl.textContent = label;
    } catch (e) {
      if (clockEl) clockEl.textContent = "KAPILVASTU (UTC+5:45)";
    }
  }

  updateTime();
  setInterval(updateTime, 1000);
}

function initNavigation() {
  const mobileToggle = document.getElementById('mobile-nav-toggle');
  const mobileDrawer = document.getElementById('mobile-nav-drawer');
  const mobileLinks = mobileDrawer ? mobileDrawer.querySelectorAll('a') : [];

  if (mobileToggle && mobileDrawer) {
    mobileToggle.addEventListener('click', () => {
      const isOpen = mobileToggle.classList.toggle('open');
      mobileDrawer.classList.toggle('open', isOpen);
      mobileToggle.setAttribute('aria-expanded', isOpen);
      mobileDrawer.inert = !isOpen;
      document.body.style.overflow = isOpen ? 'hidden' : '';
      if (isOpen && mobileLinks[0]) mobileLinks[0].focus();
    });

    mobileLinks.forEach(link => {
      link.addEventListener('click', () => {
        mobileToggle.classList.remove('open');
        mobileDrawer.classList.remove('open');
        mobileToggle.setAttribute('aria-expanded', 'false');
        mobileDrawer.inert = true;
        document.body.style.overflow = '';
        mobileToggle.focus({ preventScroll: true });
      });
    });

    document.addEventListener('keydown', event => {
      if (!mobileDrawer.classList.contains('open')) return;
      if (event.key === 'Escape') {
        mobileToggle.classList.remove('open');
        mobileDrawer.classList.remove('open');
        mobileToggle.setAttribute('aria-expanded', 'false');
        mobileDrawer.inert = true;
        document.body.style.overflow = '';
        mobileToggle.focus();
        return;
      }
      if (event.key !== 'Tab') return;

      const focusable = [mobileToggle, ...mobileDrawer.querySelectorAll('a[href], button:not([disabled])')];
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    });
  }
}

function initMobileDisclosures() {
  const mobileLayout = window.matchMedia('(max-width: 767px)');
  document.querySelectorAll('[data-mobile-disclosure]').forEach((disclosure) => {
    const setDisclosureState = () => {
      disclosure.open = !mobileLayout.matches;
    };

    setDisclosureState();
    disclosure.querySelector('summary')?.addEventListener('click', (event) => {
      if (!mobileLayout.matches) event.preventDefault();
    });
    mobileLayout.addEventListener('change', setDisclosureState);
  });
}

function initProjects() {
  const grid = document.getElementById('projects-grid');
  const filterBtns = document.querySelectorAll('.filter-btn');
  const counterEl = document.getElementById('work-counter');
  const searchForm = document.getElementById('project-search-form');
  const searchInput = document.getElementById('project-search-input');
  const suggestions = document.getElementById('project-search-suggestions');

  if (!grid || !window.PORTFOLIO_PROJECTS) return;

  let activeCategory = 'all';
  let searchQuery = '';

  function projectPicture(project, pictureClass, imageClass = '') {
    const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
    const darkImage = project.imageDark || project.image;
    return `<picture class="${pictureClass}"><img class="${imageClass}" src="${isDark ? darkImage : project.image}" width="1200" height="750" data-light-src="${project.image}" data-dark-src="${darkImage}" alt="${project.imageAlt || project.title + ' preview'}" loading="lazy" /></picture>`;
  }

  function normalizeSearchText(value) {
    return value.toLocaleLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
  }

  function isTypingSearch(query) {
    const normalized = normalizeSearchText(query);
    const words = normalized.split(/\s+/).filter(Boolean);
    return words.some(word => word === 'typing' || (word.length >= 3 && 'typing'.startsWith(word)))
      || words.some(word => word === 'monkeytype' || (word.length >= 3 && 'monkeytype'.startsWith(word)))
      || words.some(word => word === 'wpm' || (word.length >= 2 && 'wpm'.startsWith(word)))
      || (normalized.length >= 5 && 'words per minute'.startsWith(normalized))
      || (words.includes('speed') && words.includes('test'));
  }

  
  function isSpeedTestSearch(query) {
    const normalized = normalizeSearchText(query);
    const words = normalized.split(/\s+/).filter(Boolean);
    const networkWords = ['internet', 'bandwidth', 'broadband', 'connection', 'download', 'upload', 'ping', 'jitter', 'latency', 'mbps'];
    const typingWords = ['typing', 'type', 'wpm', 'monkeytype'];

    return words.some(word => word === 'speedpulse' || (word.length >= 4 && 'speedpulse'.startsWith(word)))
      || words.some(word => networkWords.includes(word))
      || (words.includes('speed') && words.includes('test') && !words.some(word => typingWords.includes(word)));
  }

  function matchesProject(project, query) {
    const normalizedQuery = normalizeSearchText(query);
    if (!normalizedQuery) return true;
    if (project.id === 'typing-speed-test') {
      
      if (isSpeedTestSearch(normalizedQuery) && !mentionsTypingIntent(normalizedQuery)) return false;
      return isTypingSearch(normalizedQuery);
    }

    const searchableText = normalizeSearchText([
      project.title,
      project.discipline,
      project.badge,
      project.headline,
      project.summary,
      ...(project.searchKeywords || [])
    ].join(' '));

    return searchableText.includes(normalizedQuery)
      || normalizedQuery.split(' ').every(term => searchableText.includes(term));
  }

  
  function mentionsTypingIntent(normalizedQuery) {
    const words = normalizeSearchText(normalizedQuery).split(/\s+/).filter(Boolean);
    return words.some(word => ['typing', 'type', 'wpm', 'monkeytype', 'keystroke', 'accuracy'].includes(word));
  }

  function getRecommendations(query) {
    const normalizedQuery = normalizeSearchText(query);
    if (!normalizedQuery) return [];

    const typingIntent = isTypingSearch(normalizedQuery);
    const speedIntent = isSpeedTestSearch(normalizedQuery);
    const mentionsTyping = mentionsTypingIntent(normalizedQuery);

    
    
    const typingWins = typingIntent && (!speedIntent || mentionsTyping);

    const priority = project => {
      if (typingWins && project.id === 'typing-speed-test') return 0;
      if (!typingWins && speedIntent && project.id === 'speed-pulse-test') return 0;
      return 1;
    };

    return window.PORTFOLIO_PROJECTS
      .filter(project => matchesProject(project, normalizedQuery))
      .sort((a, b) => {
        if (priority(a) !== priority(b)) return priority(a) - priority(b);
        return window.PORTFOLIO_PROJECTS.indexOf(a) - window.PORTFOLIO_PROJECTS.indexOf(b);
      })
      .slice(0, 5);
  }

  function renderSuggestions(query) {
    if (!suggestions || !searchInput) return;

    const recommendations = getRecommendations(query);
    suggestions.hidden = !query.trim();
    suggestions.innerHTML = '';
    searchInput.setAttribute('aria-expanded', String(!suggestions.hidden));

    if (suggestions.hidden) return;

    if (!recommendations.length) {
      suggestions.innerHTML = '<p class="project-search__empty">No matching projects yet.</p>';
      return;
    }

    suggestions.innerHTML = recommendations.map(project => `
      <a
        class="project-search__suggestion"
        href="${project.projectUrl || '#work'}"
        role="option"
        aria-label="${project.title}: ${project.searchDescription || project.summary}"
        ${project.projectUrl ? '' : `data-project-id="${project.id}"`}
      >
        ${projectPicture(project, 'project-search__suggestion-picture')}
        <span class="project-search__suggestion-copy">
          <span class="project-search__suggestion-title">${project.title}</span>
          <span class="project-search__suggestion-description">${project.searchDescription || project.summary}</span>
        </span>
        <span class="project-search__suggestion-arrow" aria-hidden="true">↗</span>
      </a>
    `).join('');
  }

  function renderProjects(category = activeCategory, query = searchQuery) {
    
    
    const toolIntent = isTypingSearch(query) || isSpeedTestSearch(query);
    const categoryMatches = category === 'all' || toolIntent
      ? window.PORTFOLIO_PROJECTS 
      : window.PORTFOLIO_PROJECTS.filter(p => p.category === category);
    const filtered = categoryMatches.filter(project => matchesProject(project, query));

    grid.innerHTML = filtered.map(project => {
      const cardAttributes = `href="projects/${project.id}/" data-project-id="${project.id}" aria-label="View case study for ${project.title}"`;
      const actionLabel = 'Case Study';

      return `
      <a class="project-card" ${cardAttributes}>
        <div class="project-card__media">
          ${projectPicture(project, 'project-card__picture', 'project-card__image')}
          <span class="project-card__badge">${project.discipline}</span>
        </div>
        <div class="project-card__body">
          <div class="project-card__meta">
            <span class="project-card__number">[${project.number}]</span>
            <span class="project-card__year">${project.year}</span>
          </div>
          <h3 class="project-card__title">${project.title}</h3>
          <p class="project-card__summary">${project.summary}</p>
          <div class="project-card__footer">
            <span class="tech-tag">${project.badge}</span>
            <span class="project-card__action">
              ${actionLabel}
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/></svg>
            </span>
          </div>
        </div>
      </a>
    `;
    }).join('');

    if (filtered.length === 0) {
      grid.innerHTML = '<p class="project-search__no-projects">No projects match this search. Try another keyword.</p>';
    }

    if (counterEl) {
      counterEl.textContent = `SHOWING ${filtered.length} OF ${window.PORTFOLIO_PROJECTS.length} PROJECTS`;
    }

    
    const cards = grid.querySelectorAll('.project-card');
    cards.forEach(card => {
      const openModal = () => {
        const id = card.getAttribute('data-project-id');
        window.openCaseStudy(id);
      };
      card.addEventListener('click', event => {
        if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return;
        event.preventDefault();
        openModal();
      });
    });
  }

  if (searchForm && searchInput) {
    searchForm.addEventListener('submit', event => {
      event.preventDefault();
      const firstSuggestion = suggestions && suggestions.querySelector('.project-search__suggestion');
      if (firstSuggestion) firstSuggestion.click();
    });

    searchInput.addEventListener('input', () => {
      searchQuery = searchInput.value;
      renderSuggestions(searchQuery);
      renderProjects();
    });

    searchInput.addEventListener('keydown', event => {
      if (event.key === 'Escape' && suggestions && !suggestions.hidden) {
        suggestions.hidden = true;
        searchInput.setAttribute('aria-expanded', 'false');
      } else if (event.key === 'ArrowDown' && suggestions && !suggestions.hidden) {
        const firstSuggestion = suggestions.querySelector('.project-search__suggestion');
        if (firstSuggestion) {
          event.preventDefault();
          firstSuggestion.focus();
        }
      }
    });

    if (suggestions) {
      suggestions.addEventListener('click', event => {
        const suggestion = event.target.closest('.project-search__suggestion[data-project-id]');
        if (!suggestion) return;
        event.preventDefault();
        suggestions.hidden = true;
        searchInput.setAttribute('aria-expanded', 'false');
        window.openCaseStudy(suggestion.dataset.projectId);
      });
    }

    document.addEventListener('click', event => {
      if (suggestions && !searchForm.contains(event.target)) {
        suggestions.hidden = true;
        searchInput.setAttribute('aria-expanded', 'false');
      }
    });
  }

  
  filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      filterBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      activeCategory = btn.getAttribute('data-filter');
      renderProjects();
    });
  });

  
  renderProjects('all');
}

function initCaseStudyModal() {
  const modalOverlay = document.getElementById('case-study-modal');
  const modalDrawer = document.getElementById('modal-drawer');
  const closeBtn = document.getElementById('modal-close-btn');
  let previouslyFocusedElement = null;

  if (!modalOverlay || !modalDrawer) return;

  function closeModal() {
    modalOverlay.classList.remove('open');
    document.body.style.overflow = '';
    const focusTarget = previouslyFocusedElement;
    previouslyFocusedElement = null;
    if (focusTarget && focusTarget.isConnected && focusTarget.getClientRects().length) {
      focusTarget.focus({ preventScroll: true });
    } else {
      document.getElementById('project-search-input')?.focus({ preventScroll: true });
    }
  }

  if (closeBtn) {
    closeBtn.addEventListener('click', closeModal);
  }

  modalOverlay.addEventListener('click', (e) => {
    if (e.target === modalOverlay) {
      closeModal();
    }
  });

  window.addEventListener('keydown', (e) => {
    if (!modalOverlay.classList.contains('open')) return;
    if (e.key === 'Escape') {
      closeModal();
      return;
    }
    if (e.key !== 'Tab') return;

    const focusable = Array.from(modalDrawer.querySelectorAll(
      'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
    )).filter(element => element.getClientRects().length > 0 && getComputedStyle(element).visibility === 'visible');
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    if (!first) {
      e.preventDefault();
    } else if (e.shiftKey && (document.activeElement === first || !modalDrawer.contains(document.activeElement))) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && (document.activeElement === last || !modalDrawer.contains(document.activeElement))) {
      e.preventDefault();
      first.focus();
    }
  });

  
  window.openCaseStudy = function(projectId) {
    const project = window.PORTFOLIO_PROJECTS.find(p => p.id === projectId);
    if (!project) return;
    previouslyFocusedElement = document.activeElement;

    
    document.getElementById('modal-num').textContent = `[ PROJECT ${project.number} ]`;
    document.getElementById('modal-title').textContent = project.title;
    document.getElementById('modal-headline').textContent = project.headline;

    document.getElementById('modal-meta-role').textContent = project.role;
    document.getElementById('modal-meta-year').textContent = project.year;
    document.getElementById('modal-meta-discipline').textContent = project.discipline;
    document.getElementById('modal-meta-badge').textContent = project.badge;

    const modalImg = document.getElementById('modal-img');
    const modalImgMobile = document.getElementById('modal-img-mobile');
    const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
    modalImg.dataset.lightSrc = project.image;
    modalImg.dataset.darkSrc = project.imageDark || project.image;
    modalImg.src = isDark ? modalImg.dataset.darkSrc : modalImg.dataset.lightSrc;
    modalImg.alt = project.imageAlt;
    if (modalImgMobile) {
      modalImgMobile.dataset.lightSrcset = project.imageMobile || project.image;
      modalImgMobile.dataset.darkSrcset = project.imageMobileDark || project.imageDark || project.image;
      modalImgMobile.srcset = isDark ? modalImgMobile.dataset.darkSrcset : modalImgMobile.dataset.lightSrcset;
    }

    
    const linksContainer = document.getElementById('modal-project-links');
    if (linksContainer) {
      let buttonsHtml = `<a href="projects/${project.id}/" class="btn btn--repo">Read case study</a>`;

      if (project.projectUrl) {
        buttonsHtml += `
          <a href="${project.projectUrl}" class="btn btn--demo">
            Open Live Tool
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="7" y1="17" x2="17" y2="7"/><polyline points="7 7 17 7 17 17"/></svg>
          </a>
        `;
      }

      if (project.demoUrl) {
        buttonsHtml += `
          <a href="${project.demoUrl}" target="_blank" rel="noopener noreferrer" class="btn btn--demo">
            View Live Prototype
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="7" y1="17" x2="17" y2="7"/><polyline points="7 7 17 7 17 17"/></svg>
          </a>
        `;
      }

      if (project.repoUrl) {
        buttonsHtml += `
          <a href="${project.repoUrl}" target="_blank" rel="noopener noreferrer" class="btn btn--repo">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M9 19c-5 1.5-5-2.5-7-3m14 6v-3.87a3.37 3.37 0 0 0-.94-2.61c3.14-.35 6.44-1.54 6.44-7A5.44 5.44 0 0 0 20 4.77 5.07 5.07 0 0 0 19.91 1S18.73.65 16 2.48a13.38 13.38 0 0 0-7 0C6.27.65 5.09 1 5.09 1A5.07 5.07 0 0 0 5 4.77a5.44 5.44 0 0 0-1.5 3.78c0 5.42 3.3 6.61 6.44 7A3.37 3.37 0 0 0 9 18.13V22"/></svg>
            Source Code
          </a>
        `;
      }

      
      if (buttonsHtml.trim() !== '') {
        linksContainer.innerHTML = buttonsHtml;
        linksContainer.style.display = 'flex';
      } else {
        linksContainer.innerHTML = '';
        linksContainer.style.display = 'none';
      }
    }

    const narrative = document.querySelector('.modal-narrative');
    if (project.caseStudy) {
      if (narrative) narrative.style.display = '';
      document.getElementById('modal-challenge').textContent = project.caseStudy.challenge;
      document.getElementById('modal-audience').textContent = project.caseStudy.targetAudience;
      document.getElementById('modal-approach').textContent = project.caseStudy.approach;

      const interfaceList = document.getElementById('modal-interface-decisions');
      interfaceList.innerHTML = project.caseStudy.interfaceDecisions
        .map(item => `<li>${item}</li>`)
        .join('');

      const deliverablesList = document.getElementById('modal-deliverables');
      deliverablesList.innerHTML = project.caseStudy.deliverables
        .map(item => `<li>${item}</li>`)
        .join('');

      const toolsCloud = document.getElementById('modal-tools');
      toolsCloud.innerHTML = project.caseStudy.tools
        .map(tool => `<span class="tool-tag">${tool}</span>`)
        .join('');
    } else if (narrative) {
      narrative.style.display = 'none';
    }

    
    modalOverlay.classList.add('open');
    document.body.style.overflow = 'hidden';
    modalDrawer.scrollTop = 0;
    document.dispatchEvent(new CustomEvent('portfolio:case-open'));
    if (closeBtn) {
      const focusCloseButton = () => {
        if (!modalOverlay.classList.contains('open')) return;
        if (getComputedStyle(closeBtn).visibility === 'visible') {
          closeBtn.focus({ preventScroll: true });
        } else {
          requestAnimationFrame(focusCloseButton);
        }
      };
      requestAnimationFrame(focusCloseButton);
    }
  };
}

function initInquiryForm() {
  const form = document.getElementById('inquiry-form');
  if (!form) return;

  const submitBtn = form.querySelector('button[type="submit"]');
  const statusEl = document.getElementById('form-status');

  function showFormStatus(message, isError) {
    if (!statusEl) {
      alert(message);
      return;
    }
    statusEl.textContent = message;
    statusEl.hidden = false;
    statusEl.style.color = isError ? 'var(--accent)' : 'var(--text-primary)';
  }

  form.addEventListener('submit', (e) => {
    e.preventDefault();

    const name = document.getElementById('form-name').value.trim();
    const email = document.getElementById('form-email').value.trim();
    const service = document.getElementById('form-service').value;
    const message = document.getElementById('form-message').value.trim();
    const consentInput = document.getElementById('form-consent');

    if (!name || !email || !message) {
      showFormStatus('Please fill in your name, email, and project message.', true);
      return;
    }

    if (consentInput && !consentInput.checked) {
      showFormStatus('Please confirm that you are at least 16 years of age (or have guardian consent) and agree to our privacy policy.', true);
      consentInput.focus();
      return;
    }
    const emailInput = document.getElementById('form-email');
    if (!emailInput.checkValidity()) {
      emailInput.reportValidity();
      return;
    }

    
    if (submitBtn) {
      const originalContent = submitBtn.innerHTML;
      submitBtn.disabled = true;
      submitBtn.innerHTML = `
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" class="spin-icon"><circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/></svg>
        Opening Mail Client...
      `;

      setTimeout(() => {
        submitBtn.disabled = false;
        submitBtn.innerHTML = originalContent;
      }, 3000);
    }

    const recipient = 'acharyashiru939@gmail.com';
    const subject = encodeURIComponent(`Project Inquiry: ${service} — ${name}`);
    const bodyContent = `Hello Shisir,\n\nName: ${name}\nEmail: ${email}\nDiscipline / Interest: ${service}\n\nProject Details:\n${message}\n\n[Consent Confirmed: 16+ or Guardian Approval | Direct Inquiry]\n[Communication Preference: Reply 'UNSUBSCRIBE' or 'CEASE' at any time to delete correspondence and stop replies]\nSent from your portfolio website inquiry system.`;
    const mailtoUrl = `mailto:${recipient}?subject=${subject}&body=${encodeURIComponent(bodyContent)}`;

    showFormStatus('Opening your mail app with the inquiry ready to send. Nothing is sent from this page — press Send in your mail app. If nothing opens, email acharyashiru939@gmail.com directly.', false);
    window.location.href = mailtoUrl;
  });
}

function initClipboard() {
  const copyBtn = document.getElementById('copy-email-btn');
  const emailText = 'acharyashiru939@gmail.com';

  if (!copyBtn) return;

  copyBtn.addEventListener('click', () => {
    navigator.clipboard.writeText(emailText).then(() => {
      const originalHtml = copyBtn.innerHTML;
      copyBtn.innerHTML = `
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#5b5ce2" stroke-width="2"><polyline points="20 6 9 17 4 12"/></svg>
        Copied to Clipboard!
      `;
      setTimeout(() => {
        copyBtn.innerHTML = originalHtml;
      }, 2500);
    }).catch(() => {
      
      alert(`Email: ${emailText}`);
    });
  });
}

function initCustomCursor() {
  
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || window.matchMedia('(pointer: coarse)').matches) {
    return;
  }

  const cursor = document.getElementById('custom-cursor');
  const follower = document.getElementById('custom-cursor-follower');

  if (!cursor || !follower) return;

  let mouseX = window.innerWidth / 2;
  let mouseY = window.innerHeight / 2;
  let followerX = mouseX;
  let followerY = mouseY;
  let followerFrame = 0;
  const followStrength = 0.015;

  window.addEventListener('mousemove', (e) => {
    mouseX = e.clientX;
    mouseY = e.clientY;

    cursor.style.left = `${mouseX}px`;
    cursor.style.top = `${mouseY}px`;
    if (!followerFrame) followerFrame = requestAnimationFrame(animateFollower);
  });

  function animateFollower() {
    followerX += (mouseX - followerX) * followStrength;
    followerY += (mouseY - followerY) * followStrength;

    follower.style.left = `${followerX}px`;
    follower.style.top = `${followerY}px`;

    followerFrame = Math.abs(mouseX - followerX) + Math.abs(mouseY - followerY) > 0.1
      ? requestAnimationFrame(animateFollower) : 0;
  }

  
  document.addEventListener('mouseover', (e) => {
    const target = e.target.closest('a, button, .project-card, input, select, textarea');
    if (target) follower.classList.add('cursor-hover');
  });

  document.addEventListener('mouseout', (e) => {
    const target = e.target.closest('a, button, .project-card, input, select, textarea');
    if (target) follower.classList.remove('cursor-hover');
  });
}

function initScrollSpy() {
  const sections = document.querySelectorAll('section[id]');
  const navLinks = document.querySelectorAll('.site-nav__link');
  const backToTopBtn = document.getElementById('back-to-top');

  window.addEventListener('scroll', () => {
    let current = '';
    const scrollY = window.pageYOffset;

    sections.forEach(section => {
      const sectionTop = section.offsetTop - 120;
      const sectionHeight = section.offsetHeight;
      if (scrollY >= sectionTop && scrollY < sectionTop + sectionHeight) {
        current = section.getAttribute('id');
      }
    });

    navLinks.forEach(link => {
      link.classList.remove('active');
      if (link.getAttribute('href') === `#${current}`) {
        link.classList.add('active');
      }
    });
  }, { passive: true });

  if (backToTopBtn) {
    backToTopBtn.addEventListener('click', (e) => {
      e.preventDefault();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }
}

function initCookieConsent() {
  const banner = document.getElementById('cookie-banner');
  const acceptBtn = document.getElementById('cookie-accept-btn');
  const declineBtn = document.getElementById('cookie-decline-btn');

  if (!banner) return;

  const consentGiven = localStorage.getItem('sa-cookie-consent');
  if (!consentGiven) {
    
    setTimeout(() => {
      banner.removeAttribute('hidden');
      banner.classList.add('visible');
    }, 800);
  }

  const hideBanner = (status) => {
    localStorage.setItem('sa-cookie-consent', status);
    banner.classList.remove('visible');
    setTimeout(() => {
      banner.setAttribute('hidden', 'true');
    }, 300);
  };

  if (acceptBtn) {
    acceptBtn.addEventListener('click', () => hideBanner('accepted'));
  }
  if (declineBtn) {
    declineBtn.addEventListener('click', () => hideBanner('declined_non_essential'));
  }
}

function initMouseGlow() {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const glow = document.createElement('div');
  glow.className = 'mouse-glow';
  document.body.appendChild(glow);

  let x = window.innerWidth / 2;
  let y = window.innerHeight / 2;
  let gx = x;
  let gy = y;
  let glowFrame = 0;

  window.addEventListener('mousemove', (e) => {
    x = e.clientX;
    y = e.clientY;
    if (!glowFrame) glowFrame = requestAnimationFrame(animate);
  });

  function animate() {
    gx += (x - gx) * 0.12;
    gy += (y - gy) * 0.12;
    glow.style.transform = `translate(${gx - 300}px, ${gy - 300}px)`;
    glowFrame = Math.abs(x - gx) + Math.abs(y - gy) > 0.1
      ? requestAnimationFrame(animate) : 0;
  }
}

function initCardTilt() {
  if (window.matchMedia('(prefers-reduced-motion: reduce), (hover: none), (pointer: coarse)').matches) return;

  const grid = document.getElementById('projects-grid');
  if (!grid) return;

  let activeCard = null;
  const resetCard = (card) => {
    if (!card) return;
    card.classList.remove('is-pointer-active');
    card.style.removeProperty('--tilt-x');
    card.style.removeProperty('--tilt-y');
    card.style.removeProperty('--pointer-x');
    card.style.removeProperty('--pointer-y');
  };

  document.addEventListener('portfolio:effects-change', (event) => {
    if (event.detail.enabled) return;
    grid.querySelectorAll('.project-card.is-pointer-active').forEach(resetCard);
    activeCard = null;
  });

  grid.addEventListener('pointermove', (event) => {
    if (!liveEffectsEnabled() || event.pointerType !== 'mouse') return;
    const card = event.target.closest('.project-card');
    if (!card) return;
    if (activeCard !== card) resetCard(activeCard);
    activeCard = card;
    const rect = card.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width - .5;
    const y = (event.clientY - rect.top) / rect.height - .5;
    const mediaRect = card.querySelector('.project-card__media').getBoundingClientRect();
    card.style.setProperty('--tilt-x', `${x * 5}deg`);
    card.style.setProperty('--tilt-y', `${y * -5}deg`);
    card.style.setProperty('--pointer-x', `${event.clientX - mediaRect.left}px`);
    card.style.setProperty('--pointer-y', `${event.clientY - mediaRect.top}px`);
    card.classList.add('is-pointer-active');
  });

  grid.addEventListener('pointerout', (event) => {
    const card = event.target.closest('.project-card');
    if (card && !card.contains(event.relatedTarget)) {
      resetCard(card);
      if (activeCard === card) activeCard = null;
    }
  });
}

function initMagneticButtons() {
  if (window.matchMedia('(prefers-reduced-motion: reduce), (hover: none), (pointer: coarse)').matches) return;

  document.querySelectorAll('.btn--primary, .magnetic').forEach((btn) => {
    btn.addEventListener('pointermove', (e) => {
      if (!liveEffectsEnabled() || e.pointerType !== 'mouse') return;
      const rect = btn.getBoundingClientRect();
      const dx = ((e.clientX - rect.left) / rect.width - .5) * 12;
      const dy = ((e.clientY - rect.top) / rect.height - .5) * 12;
      btn.style.transform = `translate(${dx}px, ${dy}px)`;
    });

    btn.addEventListener('mouseleave', () => {
      btn.style.transform = '';
    });
  });

  document.addEventListener('portfolio:effects-change', (event) => {
    if (event.detail.enabled) return;
    document.querySelectorAll('.btn--primary, .magnetic').forEach((btn) => {
      btn.style.transform = '';
    });
  });
}

function initMouseGradient() {
  if (window.matchMedia('(prefers-reduced-motion: reduce), (hover: none), (pointer: coarse)').matches) return;

  let frame = 0;
  window.addEventListener('pointermove', (event) => {
    if (!liveEffectsEnabled() || event.pointerType !== 'mouse' || frame) return;
    frame = requestAnimationFrame(() => {
      document.body.style.setProperty('--mouse-x', `${event.clientX}px`);
      document.body.style.setProperty('--mouse-y', `${event.clientY}px`);
      frame = 0;
    });
  }, { passive: true });
}

function initPointerNetwork() {
  const particlesEnabled = () => liveEffectsEnabled() && !document.body.classList.contains('particles-off');
  const canvas = document.querySelector('.pointer-network');
  const context = canvas?.getContext('2d');
  if (!canvas || !context) return;

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const touchDevice = window.matchMedia('(pointer: coarse)').matches;
  const pointer = { x: 0, y: 0, active: false };
  const points = [];
  let width = 0;
  let height = 0;
  let scale = 1;
  let frame = 0;
  let animationTimer = 0;
  let resizeTimer = 0;
  let lastScrollY = window.scrollY;
  let cachedTheme = null;
  let cachedAccent = '72, 73, 195';

  function accentRgb() {
    const theme = document.documentElement.getAttribute('data-theme');
    if (theme === cachedTheme) return cachedAccent;
    cachedTheme = theme;
    const value = getComputedStyle(document.documentElement).getPropertyValue('--accent-hover').trim();
    const hex = value.match(/^#([\da-f]{3}|[\da-f]{6})$/i)?.[1];
    if (!hex) return cachedAccent;
    const full = hex.length === 3 ? [...hex].map((digit) => digit + digit).join('') : hex;
    cachedAccent = [0, 2, 4].map((index) => parseInt(full.slice(index, index + 2), 16)).join(', ');
    return cachedAccent;
  }

  function draw() {
    context.clearRect(0, 0, width, height);
    if (!particlesEnabled()) return;
    const accent = accentRgb();
    const nearPointer = [];
    const now = performance.now();

    points.forEach((point, index) => {
      if (!reducedMotion) {
        point.x += point.vx;
        point.y += point.vy;
        if (point.x < -8) point.x = width + 8;
        if (point.x > width + 8) point.x = -8;
        if (point.y < -8) point.y = height + 8;
        if (point.y > height + 8) point.y = -8;
      }

      let x = point.x;
      let y = point.y;
      const dx = pointer.x - x;
      const dy = pointer.y - y;
      const distance = Math.hypot(dx, dy);
      if (pointer.active && distance < 240) {
        const pull = (1 - distance / 240) * .12;
        x += dx * pull;
        y += dy * pull;
        nearPointer.push({ x, y, distance, index });
      }

      const size = distance < 180 && pointer.active ? 2.1 : point.radius;
      const alpha = pointer.active && distance < 240 ? 1 : .68;
      context.fillStyle = `rgba(${accent}, ${alpha})`;
      if (point.star) {
        const sparkle = reducedMotion ? 1 : .88 + Math.sin(now * point.twinkleSpeed + point.phase) * .12;
        const ray = point.starLength * sparkle;
        const halo = context.createRadialGradient(x, y, 0, x, y, ray * 1.8);
        halo.addColorStop(0, `rgba(${accent}, ${alpha * .16})`);
        halo.addColorStop(1, `rgba(${accent}, 0)`);
        context.fillStyle = halo;
        context.beginPath();
        context.arc(x, y, ray * 1.8, 0, Math.PI * 2);
        context.fill();

        context.strokeStyle = `rgba(${accent}, ${alpha * .72})`;
        context.lineWidth = .8;
        context.beginPath();
        context.moveTo(x - ray, y);
        context.lineTo(x + ray, y);
        context.moveTo(x, y - ray);
        context.lineTo(x, y + ray);
        context.moveTo(x - ray * .56, y - ray * .56);
        context.lineTo(x + ray * .56, y + ray * .56);
        context.moveTo(x + ray * .56, y - ray * .56);
        context.lineTo(x - ray * .56, y + ray * .56);
        context.stroke();

        context.fillStyle = `rgba(${accent}, ${alpha})`;
        context.beginPath();
        context.arc(x, y, 1.25, 0, Math.PI * 2);
        context.fill();
      } else {
        context.beginPath();
        context.arc(x, y, size, 0, Math.PI * 2);
        context.fill();
      }
      point.drawX = x;
      point.drawY = y;
    });

    if (pointer.active) {
      nearPointer.forEach((point, index) => {
        const alpha = .52 * (1 - point.distance / 240);
        context.beginPath();
        context.moveTo(pointer.x, pointer.y);
        context.lineTo(point.x, point.y);
        context.strokeStyle = `rgba(${accent}, ${alpha * 1.4})`;
        context.lineWidth = .7;
        context.stroke();

        for (let next = index + 1; next < nearPointer.length; next += 1) {
          const neighbor = nearPointer[next];
          const gap = Math.hypot(point.x - neighbor.x, point.y - neighbor.y);
          if (gap > 112) continue;
          context.beginPath();
          context.moveTo(point.x, point.y);
          context.lineTo(neighbor.x, neighbor.y);
          context.strokeStyle = `rgba(${accent}, ${.38 * (1 - gap / 112)})`;
          context.stroke();
        }
      });
    }
  }

  function animate() {
    frame = 0;
    if (document.hidden || !particlesEnabled()) return;
    draw();
    if (!reducedMotion) {
      if (touchDevice) {
        animationTimer = window.setTimeout(() => {
          animationTimer = 0;
          if (!frame) frame = requestAnimationFrame(animate);
        }, 34);
      } else {
        frame = requestAnimationFrame(animate);
      }
    }
  }

  function startAnimation() {
    if (!frame && !animationTimer && particlesEnabled() && !document.hidden && !reducedMotion) {
      frame = requestAnimationFrame(animate);
    }
  }

  document.addEventListener('portfolio:effects-change', (event) => {
    if (!particlesEnabled()) {
      if (frame) cancelAnimationFrame(frame);
      if (animationTimer) clearTimeout(animationTimer);
      frame = 0;
      animationTimer = 0;
      pointer.active = false;
      context.clearRect(0, 0, width, height);
      return;
    }
    draw();
    startAnimation();
  });

  function resize() {
    const nextWidth = window.innerWidth;
    const nextHeight = window.innerHeight;
    if (touchDevice && width === nextWidth && Math.abs(height - nextHeight) < 140) return;
    width = nextWidth;
    height = nextHeight;
    scale = Math.min(window.devicePixelRatio || 1, touchDevice ? 1 : 1.5);
    canvas.width = Math.round(width * scale);
    canvas.height = Math.round(height * scale);
    context.setTransform(scale, 0, 0, scale, 0, 0);
    const count = touchDevice
      ? Math.min(136, Math.max(72, Math.round(width * height / 4500)))
      : Math.min(480, Math.max(180, Math.round(width * height / 2375)));
    points.length = 0;
    for (let index = 0; index < count; index += 1) {
      points.push({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - .5) * .96,
        vy: (Math.random() - .5) * .96,
        radius: .7 + Math.random() * 1.1,
        star: Math.random() < .1,
        starLength: 6 + Math.random() * 5,
        phase: Math.random() * Math.PI * 2,
        twinkleSpeed: .001 + Math.random() * .0015
      });
    }
    lastScrollY = window.scrollY;
    draw();
    startAnimation();
  }

  window.addEventListener('scroll', () => {
    const scrollY = window.scrollY;
    const shift = (scrollY - lastScrollY) * (touchDevice ? .48 : .22);
    lastScrollY = scrollY;
    if (!shift || !height) return;
    points.forEach(point => {
      point.y = ((point.y - shift) % height + height) % height;
    });
    if (reducedMotion) draw();
  }, { passive: true });

  window.addEventListener('pointermove', (event) => {
    if (!particlesEnabled() || event.pointerType !== 'mouse') return;
    pointer.x = event.clientX;
    pointer.y = event.clientY;
    pointer.active = true;
    if (reducedMotion) draw();
  }, { passive: true });
  window.addEventListener('pointerleave', () => {
    pointer.active = false;
    if (reducedMotion) draw();
  });
  document.addEventListener('visibilitychange', startAnimation);
  window.addEventListener('resize', () => {
    if (resizeTimer) clearTimeout(resizeTimer);
    resizeTimer = window.setTimeout(resize, touchDevice ? 180 : 80);
  }, { passive: true });

  resize();
}
