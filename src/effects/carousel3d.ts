import { certificates, type CertificateItem } from '../content/portfolio';

export interface Carousel3DController {
  setPaused: (paused: boolean) => void;
  destroy: () => void;
}

export function initCarousel3D(): Carousel3DController {
  const stage = document.getElementById('carousel-stage');
  const ring = document.getElementById('carousel-ring');
  const filterBar = document.getElementById('cert-filters');
  const prevBtn = document.getElementById('carousel-prev');
  const nextBtn = document.getElementById('carousel-next');
  const inspectBtn = document.getElementById('carousel-inspect');
  const activeCat = document.getElementById('cert-active-cat');
  const activeTitle = document.getElementById('cert-active-title');
  const activeIssuer = document.getElementById('cert-active-issuer');

  // Native <dialog> lightbox
  const dialog = document.getElementById('cert-dialog') as HTMLDialogElement | null;
  const dialogImg = document.getElementById('cert-dialog-img') as HTMLImageElement | null;
  const dialogTitle = document.getElementById('cert-dialog-title');
  const dialogCat = document.getElementById('cert-dialog-cat');

  if (!stage || !ring) {
    return { setPaused: () => {}, destroy: () => {} };
  }

  // Fallback light dismiss for browsers lacking <dialog closedby="any">
  if (dialog && !('closedBy' in HTMLDialogElement.prototype)) {
    let pressedOutside = false;
    const isOutside = (e: PointerEvent) => {
      const r = dialog.getBoundingClientRect();
      return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
    };
    dialog.addEventListener('pointerdown', (e) => {
      pressedOutside = isOutside(e);
    });
    dialog.addEventListener('pointerup', (e) => {
      if (pressedOutside && isOutside(e)) dialog.close();
    });
  }

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let paused = reducedMotion;
  let items: CertificateItem[] = [...certificates];
  let cards: HTMLButtonElement[] = [];
  let angle = 0;
  let targetAngle = 0;
  let dragging = false;
  let dragStartX = 0;
  let startAngle = 0;
  let dragMoved = false;
  let hovering = false;
  let activeIndex = 0;
  let rafId = 0;

  const getRadius = () => {
    const count = Math.max(1, items.length);
    const cardW = ring.offsetWidth || 280;
    if (window.innerWidth < 680) {
      const mobileIdeal = (count * (cardW + 14)) / (Math.PI * 2);
      return Math.max(165, Math.min(280, mobileIdeal));
    }
    const ideal = (count * (cardW + 32)) / (Math.PI * 2);
    return Math.max(340, Math.min(620, ideal));
  };

  const openCertificate = (item: CertificateItem) => {
    if (!dialog || !dialogImg) return;
    dialogImg.src = item.imagePath;
    dialogImg.alt = `${item.title} — ${item.issuer}`;
    if (dialogTitle) dialogTitle.textContent = item.title;
    if (dialogCat) dialogCat.textContent = `${item.category} · ${item.issuer}`;
    if (!dialog.open) dialog.showModal();
  };

  const updateActiveReadout = () => {
    const count = items.length;
    if (count === 0) return;
    const step = 360 / count;
    const rawIdx = Math.round((-angle) / step);
    const normalized = ((rawIdx % count) + count) % count;
    if (normalized !== activeIndex) {
      activeIndex = normalized;
    }
    cards.forEach((c, i) => {
      const isFront = i === activeIndex;
      c.classList.toggle('is-front', isFront);
      c.setAttribute('aria-current', isFront ? 'true' : 'false');
    });
    const current = items[activeIndex];
    if (current) {
      if (activeCat) activeCat.textContent = current.category;
      if (activeTitle) activeTitle.textContent = current.title;
      if (activeIssuer) activeIssuer.textContent = current.issuer;
    }
  };

  const layoutRing = () => {
    const count = items.length;
    const radius = getRadius();
    const step = 360 / Math.max(1, count);
    cards.forEach((card, i) => {
      card.style.transform = `rotateY(${(i * step).toFixed(2)}deg) translateZ(${radius.toFixed(1)}px)`;
    });
  };

  const buildCards = (nextItems: CertificateItem[]) => {
    items = nextItems;
    activeIndex = 0;
    angle = 0;
    targetAngle = 0;
    ring.innerHTML = '';

    cards = items.map((item, i) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'carousel-card';
      btn.setAttribute('aria-label', `Inspect certificate: ${item.title}`);
      btn.innerHTML = `
        <img src="${item.imagePath}" alt="${item.title}" decoding="async" draggable="false" />
        <span class="carousel-card__shade">
          <span class="carousel-card__cat">${item.category}</span>
          <span class="carousel-card__title">${item.title}</span>
        </span>
      `;

      btn.addEventListener('click', () => {
        if (dragMoved) return;
        if (i === activeIndex) {
          openCertificate(item);
        } else {
          // Rotate cleanly to bring clicked card to front
          const step = 360 / items.length;
          const desired = -i * step;
          // Shortest angular delta
          let delta = desired - targetAngle;
          while (delta > 180) delta -= 360;
          while (delta < -180) delta += 360;
          targetAngle += delta;
        }
      });

      ring.appendChild(btn);
      return btn;
    });

    layoutRing();
    updateActiveReadout();
  };

  buildCards(certificates);

  // Category filter pills
  filterBar?.querySelectorAll<HTMLButtonElement>('[data-cert-filter]').forEach((pill) => {
    pill.addEventListener('click', () => {
      const cat = pill.dataset.certFilter ?? 'All';
      filterBar.querySelectorAll('.filter-pill').forEach((p) => p.classList.remove('is-active'));
      pill.classList.add('is-active');
      const filtered = cat === 'All' ? certificates : certificates.filter((c) => c.category === cat);
      buildCards(filtered);
    });
  });

  // Step buttons & Inspect button
  const stepBy = (dir: number) => {
    const step = 360 / Math.max(1, items.length);
    targetAngle += dir * step;
  };
  prevBtn?.addEventListener('click', () => stepBy(1));
  nextBtn?.addEventListener('click', () => stepBy(-1));
  inspectBtn?.addEventListener('click', () => {
    const cur = items[activeIndex];
    if (cur) openCertificate(cur);
  });

  // Pointer drag inertia
  const onDown = (e: PointerEvent) => {
    if ((e.target as HTMLElement).closest('button') && !stage.contains(e.target as Node)) return;
    dragging = true;
    dragMoved = false;
    dragStartX = e.clientX;
    startAngle = targetAngle;
    stage.classList.add('is-dragging');
  };
  const onMove = (e: PointerEvent) => {
    if (!dragging) return;
    const dx = e.clientX - dragStartX;
    if (Math.abs(dx) > 6) dragMoved = true;
    targetAngle = startAngle + dx * 0.28;
  };
  const onUp = () => {
    if (!dragging) return;
    dragging = false;
    stage.classList.remove('is-dragging');
    // Snap softly to nearest card
    const step = 360 / Math.max(1, items.length);
    targetAngle = Math.round(targetAngle / step) * step;
    window.setTimeout(() => {
      dragMoved = false;
    }, 60);
  };

  stage.addEventListener('pointerdown', onDown);
  window.addEventListener('pointermove', onMove, { passive: true });
  window.addEventListener('pointerup', onUp);
  stage.addEventListener('pointerenter', () => {
    hovering = true;
  });
  stage.addEventListener('pointerleave', () => {
    hovering = false;
  });

  // Keyboard Left/Right navigation on focused stage
  stage.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      stepBy(-1);
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      stepBy(1);
    } else if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      const cur = items[activeIndex];
      if (cur) openCertificate(cur);
    }
  });

  window.addEventListener('resize', layoutRing);

  const animate = () => {
    if (!paused && !dragging && !hovering && !dialog?.open) {
      targetAngle -= 0.08;
    }
    angle += (targetAngle - angle) * 0.09;
    ring.style.transform = `translateZ(${(-getRadius() * 0.16).toFixed(1)}px) rotateY(${angle.toFixed(2)}deg)`;
    updateActiveReadout();
    rafId = requestAnimationFrame(animate);
  };
  rafId = requestAnimationFrame(animate);

  return {
    setPaused: (p: boolean) => {
      paused = p;
    },
    destroy: () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('resize', layoutRing);
    },
  };
}
