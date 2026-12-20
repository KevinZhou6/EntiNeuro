const header = document.querySelector('[data-header]');
const progress = document.querySelector('.page-progress span');
const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function updatePageChrome() {
  const scrollTop = window.scrollY;
  const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
  header?.classList.toggle('scrolled', scrollTop > 12);
  if (progress) progress.style.width = `${maxScroll > 0 ? (scrollTop / maxScroll) * 100 : 0}%`;
}

updatePageChrome();
window.addEventListener('scroll', updatePageChrome, { passive: true });

const revealItems = document.querySelectorAll('.reveal');
if (prefersReducedMotion || !('IntersectionObserver' in window)) {
  revealItems.forEach((item) => item.classList.add('visible'));
} else {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -36px' });
  revealItems.forEach((item) => observer.observe(item));
}

const comparison = document.querySelector('#comparison');
const clipControls = document.querySelector('.clip-controls');
const playButton = clipControls.querySelector('.clip-play');
const clips = [...clipControls.querySelectorAll('[data-start]')];
comparison.controls = false;
clipControls.hidden = false;

function updatePlayback() {
  playButton.textContent = comparison.paused ? '▶' : 'Ⅱ';
  playButton.setAttribute('aria-label', comparison.paused ? 'Play comparison' : 'Pause comparison');
}

comparison.addEventListener('play', updatePlayback);
comparison.addEventListener('pause', updatePlayback);
comparison.addEventListener('timeupdate', () => {
  const active = clips.filter(button => comparison.currentTime >= Number(button.dataset.start)).pop();
  clips.forEach(button => button.setAttribute('aria-pressed', String(button === active)));
});
playButton.addEventListener('click', () => {
  if (comparison.paused) comparison.play();
  else comparison.pause();
});
clips.forEach(button => button.addEventListener('click', () => {
  comparison.currentTime = Number(button.dataset.start);
  comparison.play();
}));
updatePlayback();
if (!prefersReducedMotion) comparison.play().catch(updatePlayback);

const watch = document.querySelector('#watch');
const trailer = document.querySelector('#trailer');
const overview = document.querySelector('#overview');
let resumeVideos = [];

watch.addEventListener('click', (event) => {
  // Keep the direct MP4 link for older browsers and for opening in a new tab.
  if (!trailer.showModal || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
  event.preventDefault();
  resumeVideos = [...document.querySelectorAll('main video')].filter(video => !video.paused && !video.ended);
  resumeVideos.forEach(video => video.pause());
  trailer.showModal();
  if (!overview.src) overview.src = watch.href;
  overview.currentTime = 0;
  overview.play().catch(() => {
    // Native controls are available if the browser requires another tap.
  });
});

document.querySelector('#close-trailer').addEventListener('click', () => trailer.close());
trailer.addEventListener('click', (event) => {
  if (event.target === trailer) trailer.close();
});
trailer.addEventListener('close', () => {
  overview.pause();
  resumeVideos.forEach(video => video.play().catch(() => {}));
  resumeVideos = [];
  watch.focus({ preventScroll: true });
});

const dialog = document.querySelector('[data-lightbox-dialog]');
const dialogImage = dialog?.querySelector('img');
document.querySelectorAll('[data-lightbox]').forEach((button) => {
  button.addEventListener('click', () => {
    if (!dialog || !dialogImage) return;
    dialogImage.src = button.dataset.lightbox;
    dialogImage.alt = button.querySelector('img')?.alt || 'Enlarged research figure';
    dialog.showModal();
  });
});

dialog?.querySelector('[data-close]')?.addEventListener('click', () => dialog.close());
dialog?.addEventListener('click', (event) => {
  if (event.target === dialog) dialog.close();
});

const copyButton = document.querySelector('[data-copy]');
copyButton?.addEventListener('click', async () => {
  const citation = document.querySelector('#bibtex')?.textContent || '';
  try {
    await navigator.clipboard.writeText(citation);
    copyButton.textContent = 'Copied';
    window.setTimeout(() => { copyButton.textContent = 'Copy'; }, 1600);
  } catch {
    copyButton.textContent = 'Select text';
  }
});
/* =========================================================
   EntiBench expandable cards
   Cards are independent:
   - both can be opened
   - both can be closed
   ========================================================= */

const benchmarkCards = document.querySelectorAll(
  "[data-benchmark-card]"
);

benchmarkCards.forEach((card) => {
  const toggle = card.querySelector(
    "[data-benchmark-toggle]"
  );

  if (!toggle) return;

  toggle.addEventListener("click", () => {
    const isOpen = card.classList.toggle("is-open");

    toggle.setAttribute(
      "aria-expanded",
      isOpen ? "true" : "false"
    );
  });
});


/* =========================================================
   Initialize expandable card state
   ========================================================= */

benchmarkCards.forEach((card) => {
  const toggle = card.querySelector(
    "[data-benchmark-toggle]"
  );

  if (!toggle) return;

  toggle.setAttribute(
    "aria-expanded",
    card.classList.contains("is-open")
      ? "true"
      : "false"
  );
});


/* =========================================================
   Entity-recognition evaluation setting tabs
   Only the selected setting is visible at a time.
   ========================================================= */

const settingTabs = Array.from(document.querySelectorAll('[data-setting]'));
const settingPanels = Array.from(document.querySelectorAll('[data-setting-panel]'));

function activateSetting(settingName, moveFocus = false) {
  settingTabs.forEach((tab) => {
    const isActive = tab.dataset.setting === settingName;
    tab.classList.toggle('is-active', isActive);
    tab.setAttribute('aria-selected', String(isActive));
    tab.tabIndex = isActive ? 0 : -1;
    if (isActive && moveFocus) tab.focus();
  });

  settingPanels.forEach((panel) => {
    panel.hidden = panel.dataset.settingPanel !== settingName;
  });
}

settingTabs.forEach((tab, index) => {
  tab.addEventListener('click', () => activateSetting(tab.dataset.setting));

  tab.addEventListener('keydown', (event) => {
    let nextIndex = index;
    if (event.key === 'ArrowRight') nextIndex = (index + 1) % settingTabs.length;
    if (event.key === 'ArrowLeft') nextIndex = (index - 1 + settingTabs.length) % settingTabs.length;
    if (event.key === 'Home') nextIndex = 0;
    if (event.key === 'End') nextIndex = settingTabs.length - 1;
    if (nextIndex === index) return;

    event.preventDefault();
    activateSetting(settingTabs[nextIndex].dataset.setting, true);
  });
});


/* =========================================================
   Video-reconstruction explorer
   Switch entity count, then choose a stimulus composition.
   ========================================================= */

const reconstructionModeTabs = Array.from(document.querySelectorAll('[data-recon-mode]'));
const reconstructionPanels = Array.from(document.querySelectorAll('[data-recon-panel]'));
const demoComposition = document.querySelector('[data-demo-composition]');
const demoSetting = document.querySelector('[data-demo-setting]');
const demoVideos = Array.from(document.querySelectorAll('[data-demo-video]'));

function updateReconstructionViewer(panel) {
  const selectedComposition = panel?.querySelector('[data-composition].is-active')
    || panel?.querySelector('[data-composition]');
  if (!selectedComposition) return;

  panel.querySelectorAll('[data-composition]').forEach((button) => {
    const isSelected = button === selectedComposition;
    button.classList.toggle('is-active', isSelected);
    button.setAttribute('aria-pressed', String(isSelected));
  });

  if (demoComposition) demoComposition.textContent = selectedComposition.dataset.composition;
  if (demoSetting) {
    demoSetting.textContent = panel.dataset.reconPanel === 'three-entity'
      ? 'Three-Entity'
      : 'Two-Entity';
  }

  const videoFolder = selectedComposition.dataset.videoFolder;
  if (!videoFolder) return;

  demoVideos.forEach((video) => {
    const videoType = video.dataset.demoVideo;
    const nextSource = `assets/Videos/${videoFolder}/${videoType}.mp4`;
    if (video.getAttribute('src') === nextSource) return;

    video.src = nextSource;
    video.load();
    video.play().catch(() => {
      // Autoplay may be disabled by the browser; native controls remain available.
    });
  });
}

function activateReconstructionMode(modeName, moveFocus = false) {
  reconstructionModeTabs.forEach((tab) => {
    const isActive = tab.dataset.reconMode === modeName;
    tab.classList.toggle('is-active', isActive);
    tab.setAttribute('aria-selected', String(isActive));
    tab.tabIndex = isActive ? 0 : -1;
    if (isActive && moveFocus) tab.focus();
  });

  reconstructionPanels.forEach((panel) => {
    const isActive = panel.dataset.reconPanel === modeName;
    panel.hidden = !isActive;
    if (isActive) updateReconstructionViewer(panel);
  });
}

reconstructionModeTabs.forEach((tab, index) => {
  tab.addEventListener('click', () => activateReconstructionMode(tab.dataset.reconMode));

  tab.addEventListener('keydown', (event) => {
    let nextIndex = index;
    if (event.key === 'ArrowRight') nextIndex = (index + 1) % reconstructionModeTabs.length;
    if (event.key === 'ArrowLeft') nextIndex = (index - 1 + reconstructionModeTabs.length) % reconstructionModeTabs.length;
    if (event.key === 'Home') nextIndex = 0;
    if (event.key === 'End') nextIndex = reconstructionModeTabs.length - 1;
    if (nextIndex === index) return;

    event.preventDefault();
    activateReconstructionMode(reconstructionModeTabs[nextIndex].dataset.reconMode, true);
  });
});

document.querySelectorAll('[data-composition]').forEach((button) => {
  button.addEventListener('click', () => {
    const panel = button.closest('[data-recon-panel]');
    if (!panel) return;

    panel.querySelectorAll('[data-composition]').forEach((option) => {
      const isSelected = option === button;
      option.classList.toggle('is-active', isSelected);
      option.setAttribute('aria-pressed', String(isSelected));
    });
    updateReconstructionViewer(panel);
  });
});
