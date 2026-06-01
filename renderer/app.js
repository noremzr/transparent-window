const webview = document.getElementById('webview');
const urlInput = document.getElementById('url-input');
const goBtn = document.getElementById('go-btn');
const reloadBtn = document.getElementById('reload-btn');
const backBtn = document.getElementById('back-btn');
const forwardBtn = document.getElementById('forward-btn');
const alwaysOnTopBtn = document.getElementById('always-on-top');
const moveBtn = document.getElementById('move-btn');
const protectBtn = document.getElementById('protect-btn');
const devtoolsBtn = document.getElementById('devtools-btn');
const opacitySlider = document.getElementById('opacity-slider');
const closeBtn = document.getElementById('close-btn');
const modeBadge = document.getElementById('mode-badge');
const loadBar = document.getElementById('load-bar');

let currentZoom = 0;
let badgeTimer = null;

function normalizeUrl(url) {
  url = url.trim();
  if (!url) return null;
  if (!/^https?:\/\//i.test(url)) {
    url = 'https://' + url;
  }
  return url;
}

function navigateToUrl(input) {
  const url = normalizeUrl(input);
  if (!url) return;
  webview.src = url;
  urlInput.value = url;
}

goBtn.addEventListener('click', () => navigateToUrl(urlInput.value));

reloadBtn.addEventListener('click', () => {
  webview.reload();
});

backBtn.addEventListener('click', () => {
  if (webview.canGoBack()) webview.goBack();
});

forwardBtn.addEventListener('click', () => {
  if (webview.canGoForward()) webview.goForward();
});

function updateNavButtons() {
  try {
    backBtn.classList.toggle('disabled', !webview.canGoBack());
    forwardBtn.classList.toggle('disabled', !webview.canGoForward());
  } catch {
    // webview not ready yet
  }
}

urlInput.addEventListener('keydown', (e) => {
  if (e.key === 'Enter') {
    e.preventDefault();
    navigateToUrl(urlInput.value);
  }
});

let initialLoad = true;

webview.addEventListener('did-navigate', (e) => {
  urlInput.value = e.url;
  updateNavButtons();
  if (!initialLoad) window.electronAPI.saveUrl(e.url);
});

webview.addEventListener('did-navigate-in-page', (e) => {
  urlInput.value = e.url;
  updateNavButtons();
  if (!initialLoad) window.electronAPI.saveUrl(e.url);
});

webview.addEventListener('new-window', (e) => {
  webview.src = e.url;
});

webview.addEventListener('did-start-loading', () => {
  loadBar.classList.add('loading');
});

webview.addEventListener('did-stop-loading', () => {
  loadBar.classList.remove('loading');
  updateNavButtons();
});

webview.addEventListener('mousewheel', (e) => {
  if (e.ctrlKey && !e.shiftKey) {
    e.preventDefault();
    const delta = e.deltaY > 0 ? -0.2 : 0.2;
    currentZoom = Math.max(-2, Math.min(5, currentZoom + delta));
    webview.setZoomLevel(currentZoom);
  }
  if (e.ctrlKey && e.shiftKey) {
    e.preventDefault();
    const delta = e.deltaY > 0 ? -0.05 : 0.05;
    const newVal = Math.max(0.1, Math.min(1, parseFloat(opacitySlider.value) + delta));
    opacitySlider.value = newVal;
    window.electronAPI.setOpacity(newVal);
  }
});

let isAlwaysOnTop = true;
alwaysOnTopBtn.classList.add('active');

alwaysOnTopBtn.addEventListener('click', () => {
  isAlwaysOnTop = !isAlwaysOnTop;
  window.electronAPI.setAlwaysOnTop(isAlwaysOnTop);
  alwaysOnTopBtn.classList.toggle('active', isAlwaysOnTop);
});

let isMoveMode = false;

moveBtn.addEventListener('click', () => {
  isMoveMode = !isMoveMode;
  document.body.classList.toggle('move-mode', isMoveMode);
  moveBtn.classList.toggle('active', isMoveMode);
});

let isProtectionOn = false;

protectBtn.addEventListener('click', () => {
  isProtectionOn = !isProtectionOn;
  window.electronAPI.setContentProtection(isProtectionOn);
  protectBtn.classList.toggle('active', isProtectionOn);
  showBadge(isProtectionOn ? 'Captura protegida' : 'Captura visível');
});

window.electronAPI.onToggleProtection(() => {
  isProtectionOn = !isProtectionOn;
  protectBtn.classList.toggle('active', isProtectionOn);
  showBadge(isProtectionOn ? 'Captura protegida' : 'Captura visível');
});

devtoolsBtn.addEventListener('click', () => {
  webview.openDevTools();
});

opacitySlider.addEventListener('input', () => {
  window.electronAPI.setOpacity(parseFloat(opacitySlider.value));
});

window.electronAPI.onOpacityChanged((val) => {
  opacitySlider.value = val;
});

closeBtn.addEventListener('click', () => {
  window.electronAPI.hideWindow();
});

document.addEventListener('keydown', (e) => {
  if (e.key === 'F12') {
    e.preventDefault();
    webview.openDevTools();
  }
  if (e.key === 'Escape') {
    window.electronAPI.hideWindow();
  }
  if (e.ctrlKey && e.shiftKey && e.key === 'M') {
    e.preventDefault();
    moveBtn.click();
  }
  if (e.ctrlKey && e.key === '0') {
    e.preventDefault();
    currentZoom = 0;
    webview.setZoomLevel(0);
  }
});

let isTitlebarVisible = true;
let isClickThrough = false;

function showBadge(text) {
  if (badgeTimer) clearTimeout(badgeTimer);
  modeBadge.textContent = text;
  modeBadge.classList.add('visible');
  badgeTimer = setTimeout(() => {
    modeBadge.classList.remove('visible');
  }, 2000);
}

function notifyState() {
  window.electronAPI.titlebarStateChanged({
    titlebarVisible: isTitlebarVisible,
    clickThrough: isClickThrough,
  });
}

function updateUI() {
  document.body.classList.toggle('titlebar-hidden', !isTitlebarVisible);
  document.body.classList.toggle('click-through', isTitlebarVisible ? false : isClickThrough);
  document.body.classList.toggle('interactive', !isTitlebarVisible && !isClickThrough);
  window.electronAPI.setClickThrough(!isTitlebarVisible && isClickThrough);
}

function toggleTitlebar() {
  if (isTitlebarVisible) {
    isTitlebarVisible = false;
    isClickThrough = true;
    showBadge('Click-through');
  } else {
    isTitlebarVisible = true;
    isClickThrough = false;
    showBadge('Normal');
  }
  updateUI();
  notifyState();
}

function toggleMode() {
  if (isTitlebarVisible) {
    isTitlebarVisible = false;
    isClickThrough = false;
    showBadge('Interativo');
  } else {
    isClickThrough = !isClickThrough;
    showBadge(isClickThrough ? 'Click-through' : 'Interativo');
  }
  updateUI();
  notifyState();
}

window.electronAPI.onToggleTitlebar(() => {
  toggleTitlebar();
});

window.electronAPI.onToggleMode(() => {
  toggleMode();
});

(async function init() {
  const saved = await window.electronAPI.getSavedState();
  const url = saved.url || 'https://www.google.com';
  webview.src = url;
  urlInput.value = url;
  if (saved.opacity !== undefined) {
    opacitySlider.value = saved.opacity;
  }
  initialLoad = false;
  updateNavButtons();
})();

const resizeHandles = document.querySelectorAll('.resize-handle');
let isResizing = false;
let currentHandle = null;
let startX = 0;
let startY = 0;
let startBounds = null;

resizeHandles.forEach((handle) => {
  handle.addEventListener('mousedown', async (e) => {
    e.preventDefault();
    e.stopPropagation();
    isResizing = true;
    currentHandle = handle.dataset.handle;
    startX = e.screenX;
    startY = e.screenY;
    startBounds = await window.electronAPI.getBounds();
  });
});

document.addEventListener('mousemove', (e) => {
  if (!isResizing || !startBounds) return;

  const dx = e.screenX - startX;
  const dy = e.screenY - startY;
  const h = currentHandle;
  const b = { ...startBounds };

  const minW = 400;
  const minH = 200;

  if (h.includes('e')) {
    b.width = Math.max(minW, startBounds.width + dx);
  }
  if (h.includes('w')) {
    const newW = Math.max(minW, startBounds.width - dx);
    b.x = startBounds.x + (startBounds.width - newW);
    b.width = newW;
  }
  if (h.includes('s')) {
    b.height = Math.max(minH, startBounds.height + dy);
  }
  if (h.includes('n')) {
    const newH = Math.max(minH, startBounds.height - dy);
    b.y = startBounds.y + (startBounds.height - newH);
    b.height = newH;
  }

  window.electronAPI.setBounds(b);
});

document.addEventListener('mouseup', () => {
  isResizing = false;
  currentHandle = null;
  startBounds = null;
});
