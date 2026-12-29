export interface NavMenuController {
  destroy: () => void;
}

/** Handles the compact corner arc navigation menu (contact spiral removed as requested). */
export function initCornerMenu(): NavMenuController {
  const toggleBtn = document.getElementById('corner-nav-btn');
  const overlay = document.getElementById('corner-nav-overlay');
  const navNodes = Array.from(document.querySelectorAll<HTMLAnchorElement>('.corner-nav-node'));

  navNodes.forEach((node, idx) => {
    const progress = idx / Math.max(1, navNodes.length - 1);
    const tx = -8 - Math.sin(progress * Math.PI * 0.85) * 118;
    const ty = 12 + idx * 48;
    node.style.setProperty('--tx', `${tx.toFixed(1)}px`);
    node.style.setProperty('--ty', `${ty.toFixed(1)}px`);
  });

  const setOpen = (open: boolean) => {
    if (!overlay || !toggleBtn) return;
    overlay.classList.toggle('is-open', open);
    overlay.setAttribute('aria-hidden', open ? 'false' : 'true');
    toggleBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
    navNodes.forEach((n) => {
      n.tabIndex = open ? 0 : -1;
    });
  };

  const onToggle = () => setOpen(!(overlay?.classList.contains('is-open') ?? false));
  const onKey = (e: KeyboardEvent) => {
    if (e.key === 'Escape') setOpen(false);
  };
  const onDocClick = (e: MouseEvent) => {
    if (!overlay?.classList.contains('is-open')) return;
    const t = e.target as Node;
    if (!overlay.contains(t) && !toggleBtn?.contains(t)) setOpen(false);
  };

  toggleBtn?.addEventListener('click', onToggle);
  navNodes.forEach((n) => n.addEventListener('click', () => setOpen(false)));
  document.addEventListener('keydown', onKey);
  document.addEventListener('click', onDocClick);

  return {
    destroy: () => {
      toggleBtn?.removeEventListener('click', onToggle);
      document.removeEventListener('keydown', onKey);
      document.removeEventListener('click', onDocClick);
    },
  };
}
