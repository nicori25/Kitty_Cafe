/** Selector de tema: Clásico / Pastel / Nocturno */
const THEMES = ['pastel', 'classic', 'night'];
const LABELS = {
  pastel: 'Pastel',
  classic: 'Clásico',
  night: 'Nocturno'
};
const ICONS = {
  pastel: '🎀',
  classic: '🔴',
  night: '🌙'
};

const STORAGE_KEY = 'kitty-theme';

export function getTheme() {
  return localStorage.getItem(STORAGE_KEY) || 'pastel';
}

export function setTheme(name) {
  if (!THEMES.includes(name)) name = 'pastel';
  document.documentElement.setAttribute('data-theme', name);
  localStorage.setItem(STORAGE_KEY, name);
  document.querySelectorAll('.theme-btn').forEach((btn) => {
    btn.setAttribute('aria-pressed', String(btn.dataset.theme === name));
  });
}

export function initTheme() {
  setTheme(getTheme());
}

/** HTML del switcher para insertar en el header */
export function ThemeSwitcherHTML() {
  const current = getTheme();
  return `
<div class="theme-switcher" role="group" aria-label="Cambiar tema de colores">
  ${THEMES.map(
    (t) => `
  <button type="button"
    class="theme-btn"
    data-theme="${t}"
    aria-pressed="${t === current}"
    title="Modo ${LABELS[t]}"
    aria-label="Modo ${LABELS[t]}">
    ${ICONS[t]}
  </button>`
  ).join('')}
</div>`;
}

export function bindThemeSwitcher(root = document) {
  root.addEventListener('click', (e) => {
    const btn = e.target.closest('.theme-btn');
    if (!btn) return;
    setTheme(btn.dataset.theme);
  });
}
