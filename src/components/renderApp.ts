import {
  certificateCategories,
  community,
  contactLinks,
  education,
  identity,
  kineticRowOne,
  kineticRowTwo,
  languages,
  navChapters,
  professionalSummary,
  projects,
  skillGroups,
} from '../content/portfolio';

const escapeHtml = (value: string) =>
  value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');

export function renderApp(): string {
  const projectsHtml = projects
    .map(
      (proj, idx) => `
      <article class="project-entry" id="project-${proj.slug}">
        <div class="project-entry__meta-bar">
          <span class="project-entry__index tabular">${proj.index}</span>
          <span class="project-entry__meta-label">${escapeHtml(proj.tagline)}</span>
          <span class="project-entry__meta-stack">${escapeHtml(proj.stack.slice(0, 3).join(' · '))}</span>
        </div>

        <div class="project-row ${idx % 2 === 1 ? 'project-row--flip' : ''}">
          <div class="project-media" data-liquid-media="${idx}">
            <img
              class="project-img project-img--dark"
              src="${proj.artwork}"
              alt="${escapeHtml(proj.name)} — ${escapeHtml(proj.tagline)}"
              decoding="async"
            />
            <img
              class="project-img project-img--light"
              src="${proj.artworkLight}"
              alt="${escapeHtml(proj.name)} — ${escapeHtml(proj.tagline)}"
              decoding="async"
            />
          </div>

          <div class="project-info">
            <h3 class="project-info__title" data-scramble="${escapeHtml(proj.name)}">${escapeHtml(proj.name)}</h3>
            <p class="project-info__tagline">${escapeHtml(proj.tagline)}</p>
            <p class="project-info__desc">${escapeHtml(proj.description)}</p>
            ${
              proj.stages
                ? `<div class="project-stages" aria-label="Workflow stages">${proj.stages
                    .map(
                      (s, i) =>
                        `<span class="stage-unit"><span class="stage-step">${escapeHtml(s)}</span>${
                          i < proj.stages!.length - 1 ? '<span class="stage-arrow" aria-hidden="true">→</span>' : ''
                        }</span>`,
                    )
                    .join('')}</div>`
                : ''
            }
            <ol class="project-highlights">
              ${proj.highlights
                .map(
                  (h, hi) =>
                    `<li><span class="hl-num tabular">0${hi + 1}</span><span>${escapeHtml(h)}</span></li>`,
                )
                .join('')}
            </ol>
            <div class="project-stack" aria-label="Technology stack">
              ${proj.stack.map((t) => `<span class="stack-chip">${escapeHtml(t)}</span>`).join('')}
            </div>
            <div class="project-cta-row">
              <a class="opt-btn opt-btn--primary" href="${proj.repoUrl}" target="_blank" rel="noreferrer noopener">
                <span>View Source</span>
                <span aria-hidden="true">↗</span>
              </a>
            </div>
          </div>
        </div>
      </article>
    `,
    )
    .join('');

  const buildKineticItems = (items: string[], filledEvery: number) =>
    items
      .map(
        (label, idx) =>
          `<span class="kinetic-item ${idx % filledEvery === 0 ? 'kinetic-item--filled' : ''}">${escapeHtml(
            label,
          )}<span class="kinetic-glyph" aria-hidden="true">✦</span></span>`,
      )
      .join('');

  const kineticOneHtml = buildKineticItems(kineticRowOne, 2);
  const kineticTwoHtml = buildKineticItems(kineticRowTwo, 3);

  const contactDirectoryHtml = contactLinks
    .map(
      (c) => `
      <div class="directory-row">
        <span class="directory-row__label">${escapeHtml(c.label)}</span>
        <a
          class="directory-row__value"
          href="${c.href}"
          ${c.type === 'external' ? 'target="_blank" rel="noreferrer noopener"' : ''}
          ${c.type === 'download' ? 'download="Numan Khan — Resume.pdf"' : ''}
        >${escapeHtml(c.displayValue)}</a>
        ${
          c.id === 'email' || c.id === 'phone'
            ? `<button type="button" class="directory-row__action" data-copy-value="${escapeHtml(c.displayValue)}" data-copy-label="${escapeHtml(c.label)}">Copy</button>`
            : `<a class="directory-row__action" href="${c.href}" ${c.type === 'external' ? 'target="_blank" rel="noreferrer noopener"' : ''} ${c.type === 'download' ? 'download="Numan Khan — Resume.pdf"' : ''}>Open ↗</a>`
        }
      </div>`,
    )
    .join('');

  const logoCardLinksHtml = contactLinks
    .map(
      (c) => `
      <div class="dossier-row">
        <span class="dossier-row__k">${escapeHtml(c.label)}</span>
        <a
          class="dossier-row__v"
          href="${c.href}"
          ${c.type === 'external' ? 'target="_blank" rel="noreferrer noopener"' : ''}
          ${c.type === 'download' ? 'download="Numan Khan — Resume.pdf"' : ''}
        >${escapeHtml(c.displayValue)}</a>
        ${
          c.id === 'email' || c.id === 'phone'
            ? `<button type="button" class="copy-mini" data-copy-value="${escapeHtml(c.displayValue)}" data-copy-label="${escapeHtml(c.label)}">Copy</button>`
            : `<span class="copy-mini copy-mini--tag">${escapeHtml(c.shortTag)}</span>`
        }
      </div>`,
    )
    .join('');

  return `
    <a class="skip-link" href="#main-content">Skip to main content</a>

    <div id="liquid-lens" class="liquid-lens" aria-hidden="true"></div>

    <!-- Header -->
    <header class="site-header" id="site-header">
      <button
        type="button"
        id="brand-contact-btn"
        class="brand-pill liquid-glass liquid-glass--pill"
        aria-haspopup="dialog"
        aria-controls="logo-contact-dialog"
        aria-label="Open Numan Khan contact card"
      >
        <span class="brand-monogram" aria-hidden="true">NK</span>
        <span class="brand-name">${escapeHtml(identity.fullName)}</span>
      </button>

      <nav class="nav-rail liquid-glass liquid-glass--nav" aria-label="Primary navigation">
        <a href="#about" data-nav-link="about">About</a>
        <a href="#projects" data-nav-link="projects">Work</a>
        <a href="#skills" data-nav-link="skills">Stack</a>
        <a href="#certificates" data-nav-link="certificates">Credentials</a>
        <a href="#education" data-nav-link="education">Education</a>
        <a href="#contact" data-nav-link="contact">Contact</a>
      </nav>

      <div class="header-controls">
        <button
          id="theme-toggle"
          class="icon-pill liquid-glass liquid-glass--pill"
          type="button"
          aria-label="Switch to light theme"
          title="Switch theme"
        >
          <svg id="theme-icon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <circle cx="12" cy="12" r="4"></circle>
            <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"></path>
          </svg>
        </button>

        <button id="motion-toggle" class="icon-pill liquid-glass liquid-glass--pill" type="button" aria-label="Pause motion" title="Pause motion">
          <svg width="13" height="13" viewBox="0 0 14 14" fill="none" aria-hidden="true" id="motion-icon">
            <rect x="3" y="2" width="3" height="10" rx="1" fill="currentColor"></rect>
            <rect x="8" y="2" width="3" height="10" rx="1" fill="currentColor"></rect>
          </svg>
        </button>

        <button id="corner-nav-btn" class="icon-pill liquid-glass liquid-glass--pill" type="button" aria-expanded="false" aria-controls="corner-nav-overlay" aria-label="Open menu">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true">
            <line x1="4" y1="8" x2="20" y2="8"></line>
            <line x1="9" y1="16" x2="20" y2="16"></line>
          </svg>
        </button>
      </div>
    </header>

    <div id="corner-nav-overlay" class="corner-nav-overlay" aria-hidden="true">
      ${navChapters
        .map(
          (ch, idx) => `
          <a href="#${ch.id}" class="corner-nav-node liquid-glass liquid-glass--pill" style="--i:${idx}" tabindex="-1">
            <span class="tabular nav-code">${ch.code}</span>
            <span>${escapeHtml(ch.label)}</span>
          </a>`,
        )
        .join('')}
    </div>

    <aside class="arc-scroll" aria-label="Page navigation">
      <div class="arc-readout">
        <span id="arc-chapter-label">Home</span>
        <strong id="arc-percent" class="tabular">00%</strong>
      </div>
      <svg viewBox="0 0 96 360" id="arc-scroll-svg">
        <defs>
          <linearGradient id="arc-grad" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stop-color="var(--ink)" />
            <stop offset="52%" stop-color="var(--accent)" />
            <stop offset="100%" stop-color="var(--secondary)" />
          </linearGradient>
        </defs>
        <path id="arc-track-path" class="arc-track" d="M 38 18 Q 108 180 38 342" />
        <path id="arc-progress-path" class="arc-progress" d="M 38 18 Q 108 180 38 342" />
        <g id="arc-dots"></g>
      </svg>
    </aside>

    <main id="main-content">
      <!-- HERO -->
      <section class="hero" id="hero" data-chapter="0" aria-label="Introduction">
        <div class="section-shell hero-grid">
          <div class="hero-copy">
            <div class="hero-meta-row">
              <span class="eyebrow" data-scramble="Villupuram, India">Villupuram, India</span>
              <span class="hero-coords tabular">${escapeHtml(identity.coords)}</span>
            </div>

            <h1 class="hero-title">
              <span data-scramble="${escapeHtml(identity.firstName)}">${escapeHtml(identity.firstName)}</span>
              <span class="hero-script">${escapeHtml(identity.lastName)}</span>
            </h1>

            <div class="hero-typewriter" aria-live="polite">
              <span class="hero-typewriter__prefix" aria-hidden="true">//</span>
              <span id="typewriter-text">Full-Stack Web Developer</span>
              <span class="type-cursor" aria-hidden="true"></span>
            </div>

            <p class="hero-bio">
              Self-taught full-stack web developer &amp; 3rd-year BCA student engineering
              production-minded web applications, Linux workflows, and open-source software with the VGLUG Foundation.
            </p>

            <div class="hero-actions">
              <a class="opt-btn opt-btn--primary" href="#projects">
                <span>Selected Work</span>
                <span aria-hidden="true">↓</span>
              </a>
              <a class="opt-btn opt-btn--ghost liquid-glass liquid-glass--pill" href="${identity.resumePath}" download="Numan Khan — Resume.pdf">
                <span>Resume</span>
              </a>
            </div>

            <div class="scroll-cue" aria-hidden="true">
              <span class="scroll-cue__line"></span>
              <span>Scroll</span>
            </div>
          </div>

          <div class="hero-visual">
            <div class="exposure-frame" id="exposure-frame">
              <canvas id="double-exposure-canvas" class="exposure-canvas" aria-label="Portrait silhouette merging architectural silver and warm bronze ribbons"></canvas>
            </div>
          </div>
        </div>
      </section>

      <!-- STORY (Architectural Aperture Manifesto Stage) -->
      <section class="story-stage" id="walkthrough" data-chapter="1" aria-label="Philosophy">
        <div class="story-sticky">
          <div class="section-shell story-frame" id="story-frame">
            <span class="story-corner story-corner--tl" aria-hidden="true"></span>
            <span class="story-corner story-corner--tr" aria-hidden="true"></span>
            <span class="story-corner story-corner--bl" aria-hidden="true"></span>
            <span class="story-corner story-corner--br" aria-hidden="true"></span>

            <div class="story-top-meta">
              <span class="story-meta-label">Engineering Philosophy</span>
              <span class="story-meta-count tabular" id="story-counter">01 / 03</span>
            </div>

            <div class="story-rule story-rule--top" aria-hidden="true"></div>

            <div class="story-viewport">
              <article class="story-act is-active" data-story-act="0">
                <span class="story-bg-num tabular" aria-hidden="true">01</span>
                <div class="story-act__body">
                  <div class="story-act__tag">I · Origin</div>
                  <h2 class="story-act__title">Built from <span class="script-accent">scratch</span></h2>
                  <p class="story-act__sub">From Villupuram to open-source pull requests — every system crafted line by line on Linux.</p>
                  <div class="story-act__foot">
                    <span>Linux-first</span>
                    <span class="story-sep" aria-hidden="true">·</span>
                    <span>Self-taught</span>
                    <span class="story-sep" aria-hidden="true">·</span>
                    <span>Production-minded</span>
                  </div>
                </div>
              </article>

              <article class="story-act" data-story-act="1">
                <span class="story-bg-num tabular" aria-hidden="true">02</span>
                <div class="story-act__body">
                  <div class="story-act__tag">II · Architecture</div>
                  <h2 class="story-act__title">FastAPI <span class="script-accent">&amp;</span> PostgreSQL</h2>
                  <p class="story-act__sub">Identity verification, Redis rate limits, JWT sessions, audit logs, and real-time workflows.</p>
                  <div class="story-act__foot">
                    <span>Security</span>
                    <span class="story-sep" aria-hidden="true">·</span>
                    <span>Data Integrity</span>
                    <span class="story-sep" aria-hidden="true">·</span>
                    <span>Real-time APIs</span>
                  </div>
                </div>
              </article>

              <article class="story-act" data-story-act="2">
                <span class="story-bg-num tabular" aria-hidden="true">03</span>
                <div class="story-act__body">
                  <div class="story-act__tag">III · Community</div>
                  <h2 class="story-act__title">Powered by <span class="script-accent">open source</span></h2>
                  <p class="story-act__sub">Active student member at VGLUG Foundation and DigitalOcean Hacktoberfest 2025 contributor.</p>
                  <div class="story-act__foot">
                    <span>VGLUG Foundation</span>
                    <span class="story-sep" aria-hidden="true">·</span>
                    <span>Hacktoberfest 2025</span>
                    <span class="story-sep" aria-hidden="true">·</span>
                    <span>Code Reviews</span>
                  </div>
                </div>
              </article>
            </div>

            <div class="story-rule story-rule--bottom" aria-hidden="true">
              <span class="story-rule__fill" id="story-progress-fill"></span>
            </div>

            <div class="story-bottom-bar">
              <div class="story-steps" role="tablist" aria-label="Story chapters">
                <button type="button" class="story-step-btn is-active" data-story-jump="0" role="tab" aria-selected="true">
                  <span class="tabular">01</span>
                  <span class="story-step-btn__name">Origin</span>
                </button>
                <button type="button" class="story-step-btn" data-story-jump="1" role="tab" aria-selected="false">
                  <span class="tabular">02</span>
                  <span class="story-step-btn__name">Architecture</span>
                </button>
                <button type="button" class="story-step-btn" data-story-jump="2" role="tab" aria-selected="false">
                  <span class="tabular">03</span>
                  <span class="story-step-btn__name">Community</span>
                </button>
              </div>
              <span class="story-coords tabular">Villupuram · IN</span>
            </div>
          </div>
        </div>
      </section>

      <!-- ABOUT -->
      <section class="about-section" id="about" data-chapter="2" aria-label="About and community">
        <div class="section-shell">
          <div class="chapter-rule">
            <span class="chapter-rule__num tabular">01</span>
            <span class="chapter-rule__label">About &amp; Open Source</span>
          </div>

          <div class="about-grid">
            <div class="morph-vessel">
              <svg class="morph-svg" viewBox="0 0 400 400" aria-hidden="true">
                <defs>
                  <linearGradient id="morph-grad" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stop-color="var(--ink)" stop-opacity="0.65" />
                    <stop offset="52%" stop-color="var(--accent)" stop-opacity="0.82" />
                    <stop offset="100%" stop-color="var(--secondary)" stop-opacity="0.52" />
                  </linearGradient>
                  <radialGradient id="morph-fill" cx="42%" cy="38%" r="65%">
                    <stop offset="0%" stop-color="var(--surface-solid)" stop-opacity="0.72" />
                    <stop offset="62%" stop-color="var(--morph-fill-mid)" stop-opacity="0.55" />
                    <stop offset="100%" stop-color="var(--morph-fill-edge)" stop-opacity="0.88" />
                  </radialGradient>
                </defs>
                <path id="shape-morph-outer" fill="url(#morph-fill)" stroke="url(#morph-grad)" stroke-width="1.5" />
                <path id="shape-morph-inner" fill="none" stroke="var(--accent)" stroke-opacity="0.48" stroke-width="1.1" stroke-dasharray="3 6" />
              </svg>
              <div class="morph-content">
                <span class="morph-content__num tabular">14+</span>
                <span class="morph-content__label">Credentials</span>
                <span class="morph-content__sub">3 Full-Stack Projects · VGLUG · Hacktoberfest</span>
              </div>
            </div>

            <div>
              <h2 class="section-title">
                Practical code with <span class="script-accent">soul</span>
              </h2>
              <div class="about-paragraphs">
                ${professionalSummary.map((p) => `<p>${escapeHtml(p)}</p>`).join('')}
              </div>

              <div class="community-grid">
                ${community
                  .map(
                    (c) => `
                  <article class="community-card liquid-glass liquid-glass--panel">
                    <div class="community-card__meta">${escapeHtml(c.meta)}</div>
                    <h3 class="community-card__title">${escapeHtml(c.title)}</h3>
                    <p class="community-card__desc">${escapeHtml(c.description)}</p>
                  </article>`,
                  )
                  .join('')}
              </div>

              <div class="languages-strip" aria-label="Languages spoken">
                ${languages
                  .map(
                    (l) => `
                  <div class="lang-item">
                    <div class="lang-item__name">${escapeHtml(l.name)}</div>
                    <div class="lang-item__level">${escapeHtml(l.level)}</div>
                    <div class="lang-meter" aria-hidden="true"><span style="width:${l.meter}%"></span></div>
                  </div>`,
                  )
                  .join('')}
              </div>
            </div>
          </div>
        </div>
      </section>

      <!-- SELECTED WORK -->
      <section class="projects-section" id="projects" data-chapter="3" aria-label="Selected projects">
        <div class="section-shell">
          <div class="chapter-rule">
            <span class="chapter-rule__num tabular">02</span>
            <span class="chapter-rule__label">Selected Work</span>
          </div>

          <div class="projects-header">
            <h2 class="section-title">
              Built <span class="script-accent">systems</span>
            </h2>
            <a class="opt-btn opt-btn--ghost liquid-glass liquid-glass--pill" href="${identity.githubProfile}" target="_blank" rel="noreferrer noopener">
              <span>GitHub Profile</span>
              <span aria-hidden="true">↗</span>
            </a>
          </div>

          <div class="project-list">
            ${projectsHtml}
          </div>
        </div>
      </section>

      <!-- TECHNICAL STACK -->
      <section class="skills-section" id="skills" data-chapter="4" aria-label="Technical stack">
        <div class="section-shell">
          <div class="chapter-rule">
            <span class="chapter-rule__num tabular">03</span>
            <span class="chapter-rule__label">Capabilities</span>
          </div>
          <h2 class="section-title">
            Technical <span class="script-accent">stack</span>
          </h2>
        </div>

        <div class="kinetic-band" id="kinetic-band" aria-hidden="true">
          <div class="kinetic-viewport">
            <div class="kinetic-track" id="kinetic-row-1">
              ${kineticOneHtml}${kineticOneHtml}
            </div>
          </div>
          <div class="kinetic-viewport">
            <div class="kinetic-track" id="kinetic-row-2">
              ${kineticTwoHtml}${kineticTwoHtml}
            </div>
          </div>
        </div>

        <div class="section-shell skills-grid">
          ${skillGroups
            .map(
              (group) => `
            <article class="skill-group liquid-glass liquid-glass--panel">
              <div class="skill-group__code tabular">${escapeHtml(group.code)}</div>
              <h3 class="skill-group__name">${escapeHtml(group.name)}</h3>
              <ul class="skill-list">
                ${group.skills.map((s) => `<li>${escapeHtml(s)}</li>`).join('')}
              </ul>
            </article>`,
            )
            .join('')}
        </div>
      </section>

      <!-- CERTIFICATIONS -->
      <section class="carousel-section" id="certificates" data-chapter="5" aria-label="Certifications">
        <div class="section-shell">
          <div class="chapter-rule">
            <span class="chapter-rule__num tabular">04</span>
            <span class="chapter-rule__label">Verified Credentials</span>
          </div>

          <div class="carousel-top">
            <div>
              <h2 class="section-title">
                Credential <span class="script-accent">archive</span>
              </h2>
              <p class="section-lead">Verified certifications across full-stack engineering, cloud AI, data analytics, and design thinking.</p>
            </div>
            <div class="filter-pills" role="group" aria-label="Filter certifications" id="cert-filters">
              ${certificateCategories
                .map(
                  (cat, i) => `
                <button type="button" class="filter-pill ${i === 0 ? 'is-active' : ''}" data-cert-filter="${escapeHtml(cat)}">
                  ${escapeHtml(cat)}
                </button>`,
                )
                .join('')}
            </div>
          </div>

          <div class="carousel-stage" id="carousel-stage" tabindex="0" aria-roledescription="carousel" aria-label="Certifications gallery">
            <div class="carousel-ring" id="carousel-ring"></div>
          </div>

          <div class="carousel-controls">
            <div class="carousel-active-info" aria-live="polite">
              <div class="carousel-active-info__cat" id="cert-active-cat">Design Thinking</div>
              <h3 class="carousel-active-info__title" id="cert-active-title">IBM Enterprise Design Thinking — Practitioner</h3>
              <div class="carousel-active-info__issuer" id="cert-active-issuer">IBM</div>
            </div>
            <div class="carousel-nav-btns">
              <button type="button" id="carousel-prev" class="icon-circle-btn liquid-glass liquid-glass--pill" aria-label="Previous certificate">←</button>
              <button type="button" id="carousel-inspect" class="opt-btn opt-btn--ghost liquid-glass liquid-glass--pill">Open</button>
              <button type="button" id="carousel-next" class="icon-circle-btn liquid-glass liquid-glass--pill" aria-label="Next certificate">→</button>
            </div>
          </div>
        </div>
      </section>

      <!-- EDUCATION -->
      <section class="education-section" id="education" data-chapter="6" aria-label="Education">
        <div class="section-shell">
          <div class="chapter-rule">
            <span class="chapter-rule__num tabular">05</span>
            <span class="chapter-rule__label">Academic Foundation</span>
          </div>

          <h2 class="section-title">
            Learning <span class="script-accent">journey</span>
          </h2>

          <div class="timeline">
            ${education
              .map(
                (entry) => `
              <div class="timeline-entry ${entry.isCurrent ? 'is-current' : ''}">
                <span class="timeline-dot" aria-hidden="true"></span>
                <article class="timeline-item liquid-glass liquid-glass--panel">
                  <div>
                    <div class="timeline-item__years tabular">${escapeHtml(entry.years)} · ${escapeHtml(entry.detail)}</div>
                    <h3 class="timeline-item__program">${escapeHtml(entry.program)}</h3>
                    <div class="timeline-item__inst">${escapeHtml(entry.institution)}</div>
                  </div>
                  <div class="timeline-item__result tabular">${escapeHtml(entry.result)}</div>
                </article>
              </div>`,
              )
              .join('')}
          </div>
        </div>
      </section>

      <!-- CONTACT (Clean Monumental Editorial Layout — spiral removed) -->
      <section class="contact-section" id="contact" data-chapter="7" aria-label="Contact">
        <div class="section-shell">
          <div class="chapter-rule">
            <span class="chapter-rule__num tabular">06</span>
            <span class="chapter-rule__label">Direct Inquiry</span>
          </div>

          <div class="contact-hero-block">
            <h2 class="contact-statement">
              Available for <span class="script-accent">meaningful</span> builds.
            </h2>
            <p class="section-lead">
              Open to full-stack engineering roles, internships, open-source collaboration, and thoughtful product work.
            </p>
            <a class="contact-big-email" href="mailto:${escapeHtml(identity.email)}">
              <span>${escapeHtml(identity.email)}</span>
              <span aria-hidden="true">↗</span>
            </a>
          </div>

          <div class="contact-directory" aria-label="Contact directory">
            ${contactDirectoryHtml}
          </div>
        </div>
      </section>
    </main>

    <footer class="site-footer">
      <div class="footer-inner">
        <button type="button" class="footer-brand-btn" data-open-contact aria-label="Open Numan Khan contact card">
          <span class="footer-signature">${escapeHtml(identity.fullName)}</span>
        </button>
        <div class="footer-meta">
          <span>${escapeHtml(identity.location)}</span>
          <span class="tabular" id="local-clock">--:-- IST</span>
        </div>
        <span class="tabular">© 2026 · MIT</span>
      </div>
    </footer>

    <!-- Logo Contact Dossier Dialog (opened from NK logo or footer signature) -->
    <dialog id="logo-contact-dialog" class="cert-dialog dossier-dialog" closedby="any" aria-labelledby="dossier-title">
      <div class="dialog-head dossier-head">
        <div class="dossier-identity">
          <span class="brand-monogram" aria-hidden="true">NK</span>
          <div>
            <h2 class="dialog-head__title" id="dossier-title">${escapeHtml(identity.fullName)}</h2>
            <div class="dialog-head__sub">${escapeHtml(identity.location)} · ${escapeHtml(identity.coords)}</div>
          </div>
        </div>
        <form method="dialog">
          <button type="submit" class="icon-circle-btn liquid-glass liquid-glass--pill" aria-label="Close contact card" autofocus>✕</button>
        </form>
      </div>
      <div class="dossier-body">
        <p class="dossier-role">${escapeHtml(identity.roleLine)}</p>
        <div class="dossier-list">${logoCardLinksHtml}</div>
        <div class="dossier-foot">
          <a class="opt-btn opt-btn--primary" href="mailto:${escapeHtml(identity.email)}">Send Email</a>
          <a class="opt-btn opt-btn--ghost liquid-glass liquid-glass--pill" href="${identity.resumePath}" download="Numan Khan — Resume.pdf">Download Resume</a>
        </div>
      </div>
    </dialog>

    <!-- Native <dialog> Certificate Lightbox -->
    <dialog id="cert-dialog" class="cert-dialog" closedby="any" aria-labelledby="cert-dialog-title">
      <div class="dialog-head">
        <div>
          <div class="dialog-head__sub" id="cert-dialog-cat"></div>
          <h2 class="dialog-head__title" id="cert-dialog-title">Certificate</h2>
        </div>
        <form method="dialog">
          <button type="submit" class="icon-circle-btn liquid-glass liquid-glass--pill" aria-label="Close certificate preview" autofocus>✕</button>
        </form>
      </div>
      <div class="dialog-body">
        <img id="cert-dialog-img" src="" alt="" />
      </div>
    </dialog>

    <div id="toast" class="toast liquid-glass liquid-glass--pill" role="status" aria-live="polite"></div>
  `;
}
