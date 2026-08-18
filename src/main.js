import site from '../site.config.json';
import './styles/tokens.css';
import './styles/base.css';
import './styles/layout.css';
import './styles/components.css';
import './styles/print.css';

const article = document.querySelector('#proposal-content');
const navList = document.querySelector('[data-nav-list]');
const nav = document.querySelector('[data-nav]');
const navToggle = document.querySelector('[data-nav-toggle]');
const header = document.querySelector('[data-header]');

hydrateChrome();
hydrateHero();
enhanceArticle();
buildNavigation();
bindMobileNav();
bindScrollSpy();

function hydrateChrome() {
  document.querySelectorAll('[data-studio-name]').forEach((el) => {
    el.textContent = site.studioName;
  });

  const tagline = document.querySelector('[data-studio-tagline]');
  if (tagline) {
    tagline.textContent = site.studioTagline;
  }

  const email = document.querySelector('[data-email]');
  if (email) {
    email.textContent = site.email;
    email.setAttribute('href', `mailto:${site.email}`);
  }

  const phone = document.querySelector('[data-phone]');
  if (phone) {
    phone.textContent = site.phone;
    phone.setAttribute('href', `tel:${site.phone.replace(/[^\d+]/g, '')}`);
  }

  const cta = document.querySelector('[data-cta]');
  if (cta) {
    cta.textContent = site.ctaLabel;
    cta.setAttribute('href', site.ctaHref);
  }
}

function readProposalMeta() {
  const node = document.querySelector('#proposal-meta');
  if (!node?.textContent) {
    return {};
  }

  try {
    return JSON.parse(node.textContent);
  } catch {
    return {};
  }
}

function hydrateHero() {
  const title = article.querySelector('h1');
  const lead = title?.nextElementSibling?.matches('blockquote')
    ? title.nextElementSibling
    : null;
  const heroTitle = document.querySelector('[data-hero-title]');
  const heroLead = document.querySelector('[data-hero-lead]');
  const eyebrow = document.querySelector('[data-hero-eyebrow]');
  const meta = document.querySelector('[data-hero-meta]');
  const frontMatter = readProposalMeta();

  if (title && heroTitle) {
    heroTitle.textContent = title.textContent.trim();
  }

  if (lead && heroLead) {
    heroLead.textContent = lead.textContent.trim();
  }

  const client = frontMatter.client || '';
  const status = frontMatter.status || 'Draft';

  if (eyebrow && client) {
    eyebrow.textContent = `Prepared for ${client}`;
  }

  const items = [
    client ? ['Client', client] : null,
    frontMatter.date ? ['Date', frontMatter.date] : null,
    frontMatter.author ? ['Prepared by', frontMatter.author] : null,
    status ? ['Status', status] : null,
  ].filter(Boolean);

  if (meta) {
    meta.innerHTML = items
      .map(
        ([label, value]) =>
          `<li class="${label === 'Status' ? 'status-pill' : ''}"><strong>${label}:</strong> ${escapeText(value)}</li>`
      )
      .join('');
  }
}

function enhanceArticle() {
  if (!article) {
    return;
  }

  wrapTables();
  wrapSections();
}

function wrapTables() {
  article.querySelectorAll('table').forEach((table) => {
    if (table.parentElement?.classList.contains('table-wrap')) {
      return;
    }

    const wrap = document.createElement('div');
    wrap.className = 'table-wrap';
    table.replaceWith(wrap);
    wrap.appendChild(table);
  });
}

function wrapSections() {
  const nodes = [...article.childNodes];
  article.replaceChildren();

  let section = null;

  nodes.forEach((node) => {
    const isHeading =
      node.nodeType === Node.ELEMENT_NODE && node.tagName === 'H2';

    if (isHeading) {
      section = document.createElement('section');
      section.className = 'content-section';
      article.appendChild(section);
    }

    if (!section) {
      article.appendChild(node);
      return;
    }

    section.appendChild(node);
  });
}

function buildNavigation() {
  if (!article || !navList) {
    return;
  }

  const headings = [...article.querySelectorAll('h2')];
  const contact = headings.find((heading) =>
    /contact/i.test(heading.textContent || '')
  );
  const primary = headings.filter((heading) => heading !== contact).slice(0, 5);
  const desktopItems = contact ? [...primary, contact] : primary;

  navList.replaceChildren(
    ...desktopItems.map((heading) => navItem(heading, false))
  );

  if (window.matchMedia('(max-width: 860px)').matches) {
    navList.replaceChildren(...headings.map((heading) => navItem(heading, false)));
  }

  window.matchMedia('(max-width: 860px)').addEventListener('change', (event) => {
    const items = event.matches
      ? headings
      : desktopItems;
    navList.replaceChildren(...items.map((heading) => navItem(heading, false)));
  });
}

/**
 * @param {HTMLElement} heading
 */
function navItem(heading) {
  const item = document.createElement('li');
  const link = document.createElement('a');
  const id = heading.id || '';
  link.href = `#${id}`;
  link.textContent = heading.textContent.trim();
  link.addEventListener('click', closeMobileNav);
  item.appendChild(link);
  return item;
}

function bindMobileNav() {
  if (!navToggle || !nav) {
    return;
  }

  navToggle.addEventListener('click', () => {
    const open = navToggle.getAttribute('aria-expanded') === 'true';
    setMobileNav(!open);
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
      closeMobileNav();
    }
  });
}

function setMobileNav(open) {
  navToggle?.setAttribute('aria-expanded', String(open));
  nav?.classList.toggle('is-open', open);

  const label = navToggle?.querySelector('.visually-hidden');
  if (label) {
    label.textContent = open ? 'Close menu' : 'Open menu';
  }
}

function closeMobileNav() {
  setMobileNav(false);
}

function bindScrollSpy() {
  const links = () => [...document.querySelectorAll('.site-nav a')];
  const headings = [...article.querySelectorAll('h2')];

  if (!headings.length) {
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      const visible = entries
        .filter((entry) => entry.isIntersecting)
        .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];

      if (!visible) {
        return;
      }

      const id = visible.target.id;
      links().forEach((link) => {
        link.classList.toggle('is-active', link.hash === `#${id}`);
      });
    },
    {
      rootMargin: '-20% 0px -65% 0px',
      threshold: [0.1, 0.25, 0.5],
    }
  );

  headings.forEach((heading) => observer.observe(heading));

  window.addEventListener(
    'scroll',
    () => {
      if (!header) {
        return;
      }
      header.dataset.scrolled = window.scrollY > 8 ? 'true' : 'false';
    },
    { passive: true }
  );
}

/**
 * @param {string} value
 */
function escapeText(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}
