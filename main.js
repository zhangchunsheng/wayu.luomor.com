const root = document.documentElement;
const themeMeta = document.querySelector('meta[name="theme-color"]');
const themeButtons = document.querySelectorAll('[data-theme-toggle]');
const systemTheme = window.matchMedia('(prefers-color-scheme: dark)');

function updateThemeControls(theme) {
  const isDark = theme === 'dark';
  themeButtons.forEach((button) => {
    button.setAttribute('aria-pressed', String(isDark));
    button.setAttribute('aria-label', isDark ? '切换至浅色模式' : '切换至深色模式');
    const label = button.querySelector('.theme-label');
    if (label) label.textContent = isDark ? '切换到白天' : '切换到夜晚';
  });
  themeMeta.setAttribute('content', isDark ? '#102522' : '#f3f6f2');
}

function setTheme(theme, persist = false) {
  root.dataset.theme = theme;
  updateThemeControls(theme);
  if (persist) {
    try { localStorage.setItem('wayu-site-theme', theme); } catch (_) { /* Storage may be unavailable. */ }
  }
}

updateThemeControls(root.dataset.theme || 'light');
themeButtons.forEach((button) => {
  button.addEventListener('click', () => setTheme(root.dataset.theme === 'dark' ? 'light' : 'dark', true));
});
systemTheme.addEventListener('change', (event) => {
  try {
    if (!localStorage.getItem('wayu-site-theme')) setTheme(event.matches ? 'dark' : 'light');
  } catch (_) { setTheme(event.matches ? 'dark' : 'light'); }
});

const menuButton = document.querySelector('.menu-button');
const siteNav = document.querySelector('.site-nav');
function closeMenu() {
  siteNav.classList.remove('is-open');
  menuButton.setAttribute('aria-expanded', 'false');
  menuButton.setAttribute('aria-label', '打开导航菜单');
}
menuButton.addEventListener('click', () => {
  const open = siteNav.classList.toggle('is-open');
  menuButton.setAttribute('aria-expanded', String(open));
  menuButton.setAttribute('aria-label', open ? '关闭导航菜单' : '打开导航菜单');
});
siteNav.querySelectorAll('a').forEach((link) => link.addEventListener('click', closeMenu));
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape') closeMenu();
});
document.addEventListener('click', (event) => {
  if (!event.target.closest('.nav-wrap')) closeMenu();
});

const tabs = [...document.querySelectorAll('[role="tab"]')];
function selectTab(tab, focus = false) {
  tabs.forEach((item) => {
    const selected = item === tab;
    item.setAttribute('aria-selected', String(selected));
    item.tabIndex = selected ? 0 : -1;
    document.getElementById(item.getAttribute('aria-controls')).hidden = !selected;
  });
  if (focus) tab.focus();
}
tabs.forEach((tab, index) => {
  tab.addEventListener('click', () => selectTab(tab));
  tab.addEventListener('keydown', (event) => {
    let target;
    if (event.key === 'ArrowRight') target = tabs[(index + 1) % tabs.length];
    if (event.key === 'ArrowLeft') target = tabs[(index - 1 + tabs.length) % tabs.length];
    if (event.key === 'Home') target = tabs[0];
    if (event.key === 'End') target = tabs[tabs.length - 1];
    if (target) { event.preventDefault(); selectTab(target, true); }
  });
});

const copyButton = document.getElementById('copy-command');
const toast = document.getElementById('toast');
let toastTimer;
copyButton.addEventListener('click', async () => {
  const command = document.getElementById('clone-command').textContent;
  try {
    await navigator.clipboard.writeText(command);
  } catch (_) {
    const textarea = document.createElement('textarea');
    textarea.value = command;
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    textarea.select();
    document.execCommand('copy');
    textarea.remove();
  }
  copyButton.querySelector('span').textContent = '已复制';
  copyButton.querySelector('use').setAttribute('href', '#icon-check');
  toast.classList.add('is-visible');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    copyButton.querySelector('span').textContent = '复制';
    copyButton.querySelector('use').setAttribute('href', '#icon-copy');
    toast.classList.remove('is-visible');
  }, 2400);
});

document.getElementById('current-year').textContent = new Date().getFullYear();
