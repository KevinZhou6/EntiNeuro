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

const tilt = document.querySelector('[data-tilt]');
if (tilt && !prefersReducedMotion) {
  tilt.addEventListener('pointermove', (event) => {
    const box = tilt.getBoundingClientRect();
    const x = (event.clientX - box.left) / box.width - 0.5;
    const y = (event.clientY - box.top) / box.height - 0.5;
    tilt.style.transform = `perspective(1000px) rotateX(${-y * 1.5}deg) rotateY(${x * 1.5}deg)`;
  });
  tilt.addEventListener('pointerleave', () => { tilt.style.transform = ''; });
}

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
