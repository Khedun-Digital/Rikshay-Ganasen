const menuButton = document.querySelector('.menu-toggle');
const navigation = document.querySelector('#site-nav');

function setMenu(open) {
  menuButton.setAttribute('aria-expanded', String(open));
  navigation.classList.toggle('is-open', open);
}

menuButton.hidden = false;
document.documentElement.classList.add('js');
menuButton.addEventListener('click', () => setMenu(menuButton.getAttribute('aria-expanded') !== 'true'));

document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && menuButton.getAttribute('aria-expanded') === 'true') {
    setMenu(false);
    menuButton.focus();
  }
});

navigation.addEventListener('click', (event) => {
  const link = event.target.closest('a');
  if (!link || menuButton.getAttribute('aria-expanded') !== 'true') return;
  setMenu(false);
  const target = document.getElementById(link.hash.slice(1));
  if (target) {
    target.setAttribute('tabindex', '-1');
    target.focus({preventScroll: true});
  }
});

const libraryNav = document.querySelector('.library-nav');
const tabs = [...libraryNav.querySelectorAll('.guide-link')];
const guides = [...document.querySelectorAll('[data-guide]')];

function activateGuide(index, animate = true) {
  tabs.forEach((tab, position) => {
    const active = position === index;
    tab.setAttribute('aria-selected', String(active));
    tab.tabIndex = active ? 0 : -1;
    guides[position].hidden = !active;
    guides[position].dataset.enter = String(animate && active);
  });
}

function activateStep(guide, step) {
  const targetId = step.hash.slice(1);
  guide.querySelectorAll('.step').forEach((link) => {
    if (link === step) link.setAttribute('aria-current', 'true');
    else link.removeAttribute('aria-current');
  });
  guide.querySelectorAll('.readout').forEach((section) => {
    const selected = section.id === targetId;
    if (section.hidden === selected) section.dataset.enter = String(selected);
    section.hidden = !selected;
  });
}

function updateLink(hash) {
  if (location.hash !== hash) history.pushState(null, '', hash);
}

function syncFromLocation() {
  const id = location.hash.slice(1);
  const target = document.getElementById(id);
  const guide = target?.closest('[data-guide]');
  if (guide) {
    activateGuide(guides.indexOf(guide), false);
    const step = [...guide.querySelectorAll('.step')].find((link) => link.hash === location.hash);
    if (step) activateStep(guide, step);
  } else if (id === 'library' || !id) {
    activateGuide(0, false);
  }
  return guide ? target : null;
}

libraryNav.setAttribute('role', 'tablist');
tabs.forEach((tab, index) => {
  tab.setAttribute('role', 'tab');
  tab.setAttribute('aria-controls', guides[index].id);
  tab.addEventListener('click', (event) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    activateGuide(index);
    updateLink(tab.hash);
  });
  tab.addEventListener('keydown', (event) => {
    let next;
    switch (event.key) {
      case 'ArrowRight': next = (index + 1) % tabs.length; break;
      case 'ArrowLeft': next = (index - 1 + tabs.length) % tabs.length; break;
      case 'Home': next = 0; break;
      case 'End': next = tabs.length - 1; break;
      default: return;
    }
    event.preventDefault();
    activateGuide(next);
    updateLink(tabs[next].hash);
    tabs[next].focus();
  });
});

guides.forEach((guide, index) => {
  guide.setAttribute('role', 'tabpanel');
  guide.setAttribute('aria-labelledby', tabs[index].id);
  guide.tabIndex = 0;
  const output = guide.querySelector('.step-readouts');
  output.setAttribute('aria-live', 'polite');
  output.setAttribute('aria-atomic', 'true');
  const steps = [...guide.querySelectorAll('.step')];
  activateStep(guide, steps[0]);
  steps.forEach((step) => step.addEventListener('click', (event) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    activateStep(guide, step);
    updateLink(step.hash);
  }));
  const printButton = guide.querySelector('.print-guide');
  printButton.hidden = false;
  printButton.addEventListener('click', () => window.print());
});

activateGuide(0, false);
const initialTarget = syncFromLocation();
if (initialTarget) requestAnimationFrame(() => initialTarget.scrollIntoView({block: 'nearest'}));
window.addEventListener('hashchange', syncFromLocation);
