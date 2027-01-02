import './projects-data.js';
import { LeafThrough } from 'leafthrough';

const projects = (window.PORTFOLIO_PROJECTS || []).map((project, index) => ({
  id: project.id,
  number: String(index + 1).padStart(2, '0'),
  title: project.title,
  headline: project.headline,
  summary: project.summary,
  discipline: project.discipline,
  year: project.year,
  image: project.image,
  imageAlt: project.imageAlt || `${project.title} preview`,
  href: project.projectUrl,
  tools: project.caseStudy?.tools || [],
}));

const certificates = [
  {
    title: 'Apply AI at Work Pathway Completion',
    issuer: 'OpenAI Academy',
    date: 'November 17, 2026',
    image: 'assets/images/credentials/openai-certificate.webp',
    href: 'https://oaiacademy.credential.net/de10273a-5f53-4cdf-9c89-721eddd61075#acc.r6Enz5dc',
    accent: '#5B5CE2',
  },
  {
    title: 'Explore Emerging Tech',
    issuer: 'IBM SkillsBuild',
    date: 'November 8, 2026',
    image: 'assets/images/credentials/ibm-emerging-certificate.webp',
    href: 'https://www.credly.com/badges/eed3ee20-f59f-45cb-8351-b6b47fed5016/public_url',
    accent: '#0F62FE',
  },
  {
    title: 'Project Management Fundamentals',
    issuer: 'IBM SkillsBuild',
    date: 'November 12, 2026',
    image: 'assets/images/credentials/ibm-project-management-certificate.webp',
    href: 'https://www.credly.com/badges/4ce98797-5df3-49f1-b89b-e36d8db0308c/public_url',
    accent: '#0F62FE',
  },
  {
    title: 'AI Fluency: Framework & Foundations',
    issuer: 'Claude Academy',
    date: 'November 12, 2026',
    image: 'assets/images/credentials/claude-certificate.webp',
    href: 'https://academy.claude.com/verify/575a3a45b5c6e153f92e0c3eaacee42e',
    accent: '#D97757',
  },
  {
    title: 'Introduction to Generative AI',
    issuer: 'Google Skills',
    date: 'November 9, 2026',
    image: 'assets/images/credentials/google-generative-ai-certificate.webp',
    href: 'https://www.skills.google/public_profiles/331c053e-65a1-442d-84c7-2f83936d8407/badges/29513891',
    accent: '#4285F4',
  },
  {
    title: 'Digital Marketing Certification',
    issuer: 'HubSpot Academy',
    date: 'Verified achievement',
    image: 'assets/images/credentials/hubspot-certificate.webp',
    href: 'https://app-na2.hubspot.com/academy/achievements/nvhkvr9b/en/1/shisir-acharya/digital-marketing-certified',
    accent: '#FF7A59',
  },
];

function createPageTracker(items, elements, { formatLinkText }) {
  const { numEl, titleEl, metaEl, descEl, linkEl, indexBtns, prevBtn, nextBtn } = elements;
  let current = 0;

  const update = (pageIndex) => {
    const safe = Math.max(0, Math.min(items.length - 1, pageIndex));
    current = safe;
    const item = items[safe];
    if (numEl) numEl.textContent = `${String(safe + 1).padStart(2, '0')} / ${String(items.length).padStart(2, '0')}`;
    if (titleEl) titleEl.textContent = item.title;
    if (metaEl) metaEl.textContent = item.meta;
    if (descEl) descEl.textContent = item.desc;
    if (linkEl) {
      linkEl.href = item.href;
      linkEl.textContent = formatLinkText(item);
      if (item.external) {
        linkEl.target = '_blank';
        linkEl.rel = 'noopener noreferrer';
      } else {
        linkEl.removeAttribute('target');
        linkEl.removeAttribute('rel');
      }
    }
    indexBtns.forEach((btn, idx) => {
      const active = idx === safe;
      btn.setAttribute('aria-pressed', String(active));
      btn.classList.toggle('is-active', active);
    });
    if (prevBtn) prevBtn.disabled = safe === 0;
    if (nextBtn) nextBtn.disabled = safe === items.length - 1;
  };

  update(0);
  return {
    getCurrent: () => current,
    update,
  };
}

function mountLeafBook({ stage, pages, pageAspect, label, tracker, prevBtn, nextBtn, indexBtns, onPageClick }) {
  if (!stage) return null;

  const book = new LeafThrough(stage, {
    pages,
    layout: 'single',
    loop: false,
    bleed: false,
    pageAspect,
    label,
    paper: {
      grain: true,
      grainStrength: 0.14,
      inkGloss: 0.34,
      metalness: 0.14,
      showThrough: 0.08,
      backColor: '#f6f6f2',
    },
    lighting: {
      shadows: true,
      floorShadow: 0.18,
    },
    motion: {
      curl: 0.9,
      hoverLift: 0.025,
    },
    interaction: {
      drag: true,
      click: true,
      hold: true,
      hover: true,
      keyboard: true,
    },
  });

  book.addEventListener('pagechange', (event) => {
    const page = event?.detail?.page ?? 0;
    tracker.update(page);
  });

  if (prevBtn) {
    prevBtn.addEventListener('click', () => {
      book.prev();
    });
  }
  if (nextBtn) {
    nextBtn.addEventListener('click', () => {
      book.next();
    });
  }
  indexBtns.forEach((btn, idx) => {
    btn.addEventListener('click', () => {
      if (idx === tracker.getCurrent() && onPageClick) {
        onPageClick(idx);
        return;
      }
      book.goTo(idx, { animate: true });
    });
  });

  window.addEventListener('pagehide', () => {
    book.dispose();
  }, { once: true });

  return book;
}

function buildIndexButtons(container, items, labelKey) {
  if (!container) return [];
  container.innerHTML = '';
  return items.map((item, idx) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'leaf-index__btn';
    btn.setAttribute('aria-pressed', idx === 0 ? 'true' : 'false');
    if (item.accent) btn.style.setProperty('--item-accent', item.accent);
    const num = document.createElement('span');
    num.className = 'leaf-index__num';
    num.textContent = String(idx + 1).padStart(2, '0');
    const text = document.createElement('span');
    text.className = 'leaf-index__label';
    text.textContent = item[labelKey];
    btn.append(num, text);
    container.append(btn);
    return btn;
  });
}

function observeOnce(el, callback, rootMargin = '400px 0px') {
  if (!el || !('IntersectionObserver' in window)) {
    callback();
    return;
  }
  const io = new IntersectionObserver((entries) => {
    if (entries.some((entry) => entry.isIntersecting)) {
      io.disconnect();
      callback();
    }
  }, { rootMargin });
  io.observe(el);
}

function initProjectsLeaf() {
  const stage = document.getElementById('projects-leaf-stage');
  if (!stage || !projects.length) return;

  const items = projects.map((p) => ({
    title: p.title,
    meta: `${p.discipline} · ${p.year}${p.tools.length ? ` · ${p.tools.slice(0, 3).join(', ')}` : ''}`,
    desc: p.summary,
    href: p.href,
    external: false,
    shortLabel: p.title.replace(/\s+—.*$/, ''),
  }));

  const indexBtns = buildIndexButtons(document.getElementById('proj-leaf-index'), items, 'shortLabel');
  const prevBtn = document.getElementById('proj-leaf-prev');
  const nextBtn = document.getElementById('proj-leaf-next');

  const tracker = createPageTracker(items, {
    numEl: document.getElementById('proj-leaf-num'),
    titleEl: document.getElementById('proj-leaf-title'),
    metaEl: document.getElementById('proj-leaf-meta'),
    descEl: document.getElementById('proj-leaf-desc'),
    linkEl: document.getElementById('proj-leaf-link'),
    indexBtns,
    prevBtn,
    nextBtn,
  }, {
    formatLinkText: () => 'Open project ↗',
  });

  const pages = projects.map((p) => ({
    src: p.image,
    alt: p.imageAlt,
    text: `${p.title}\n\n${p.summary}`,
  }));

  observeOnce(stage, () => {
    mountLeafBook({
      stage,
      pages,
      // Project SVGs are 1200x750 (16:10 -> height/width = 0.625)
      pageAspect: 0.625,
      label: 'Selected projects flipbook',
      tracker,
      prevBtn,
      nextBtn,
      indexBtns,
    });
  });
}

function initCertificatesLeaf() {
  const stage = document.getElementById('certs-leaf-stage');
  if (!stage || !certificates.length) return;

  const disclosure = document.querySelector('.cert-disclosure');
  const mobileLayout = window.matchMedia('(max-width: 767px)');
  if (disclosure) {
    const syncDisclosure = () => { disclosure.open = !mobileLayout.matches; };
    syncDisclosure();
    mobileLayout.addEventListener('change', syncDisclosure);
  }

  const items = certificates.map((c) => ({
    title: c.title,
    meta: `${c.issuer} · ${c.date}`,
    desc: `Verified credential issued by ${c.issuer}. Flip or drag the pages to inspect all ${certificates.length} certificates.`,
    href: c.href,
    external: true,
    accent: c.accent,
    shortLabel: `${c.issuer}`,
  }));

  const indexBtns = buildIndexButtons(document.getElementById('cert-leaf-index'), items, 'shortLabel');
  const prevBtn = document.getElementById('cert-leaf-prev');
  const nextBtn = document.getElementById('cert-leaf-next');

  const tracker = createPageTracker(items, {
    numEl: document.getElementById('cert-leaf-num'),
    titleEl: document.getElementById('cert-leaf-title'),
    metaEl: document.getElementById('cert-leaf-meta'),
    descEl: document.getElementById('cert-leaf-desc'),
    linkEl: document.getElementById('cert-leaf-link'),
    indexBtns,
    prevBtn,
    nextBtn,
  }, {
    formatLinkText: () => 'Verify credential ↗',
  });

  const pages = certificates.map((c) => ({
    src: c.image,
    alt: `${c.title} — ${c.issuer}`,
    text: `${c.title}\n\n${c.issuer} · ${c.date}`,
  }));

  let book = null;
  const mount = () => {
    if (book) return;
    book = mountLeafBook({
      stage,
      pages,
      // Certificate WebP images are landscape (~1.29 width/height -> height/width ≈ 0.775)
      pageAspect: 0.775,
      label: 'Certificates flipbook',
      tracker,
      prevBtn,
      nextBtn,
      indexBtns,
    });
  };

  // If the phone disclosure starts closed, mount when it opens so WebGL gets real layout dimensions.
  if (disclosure && !disclosure.open) {
    const onToggle = () => {
      if (disclosure.open) {
        disclosure.removeEventListener('toggle', onToggle);
        mount();
      }
    };
    disclosure.addEventListener('toggle', onToggle);
  } else {
    observeOnce(stage, mount);
  }
}

initProjectsLeaf();
initCertificatesLeaf();
