(() => {
  'use strict';

  /*==================== UTILITIES ====================*/
  // EDIT HERE: contact email, social URLs and projects. Empty social URLs stay hidden (no fake links).
  const CONFIG = {
    email: 'work.iruma@gmail.com',
    socials: { twitch: '', youtube: '', x: '' }
  };
  // Each project: category, size (wide | tall | square | land), optional image path in assets/img/, featured flag.
  const PROJECTS = [
    { title: 'Sample featured project', category: 'Editing', size: 'wide', featured: true, image: 'assets/img/vt2.png', text: 'Sample description. Replace with your project story, tools and role.' },
    { title: 'Sample stream overlay', category: 'Streaming', size: 'square', image: '', text: 'Sample description for a streaming project.' },
    { title: 'Sample edit', category: 'Editing', size: 'land', image: '', text: 'Sample description for a video edit.' },
    { title: 'Sample web build', category: 'Development', size: 'land', image: '', text: 'Sample description for a web project.' }
  ];
  const $ = (selector, scope = document) => scope.querySelector(selector);
  const $$ = (selector, scope = document) => [...scope.querySelectorAll(selector)];
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /*==================== NAVIGATION ====================*/
  const menuToggle = $('#menu-toggle');
  const siteNav = $('#site-nav');

  function setMenu(open) {
    if (!menuToggle || !siteNav) return;
    siteNav.classList.toggle('is-open', open);
    menuToggle.setAttribute('aria-expanded', String(open));
    menuToggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  }

  function initNavigation() {
    if (!menuToggle || !siteNav) return;
    menuToggle.addEventListener('click', () => setMenu(menuToggle.getAttribute('aria-expanded') !== 'true'));
    siteNav.addEventListener('click', (event) => { if (event.target.closest('a')) setMenu(false); });
    document.addEventListener('keydown', (event) => { if (event.key === 'Escape') setMenu(false); });
  }

  /*==================== SCROLL EFFECTS ====================*/
  // Marks the nav link of the section crossing the middle band of the viewport.
  function initActiveLink() {
    const links = $$('.site-nav a');
    const sections = links.map((link) => $(link.getAttribute('href'))).filter(Boolean);
    if (!('IntersectionObserver' in window) || !sections.length) return;
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        links.forEach((link) => link.classList.toggle('is-active', link.getAttribute('href') === '#' + entry.target.id));
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    sections.forEach((section) => observer.observe(section));
  }

  /*==================== HERO ====================*/
  // Hero CTAs and the scroll indicator are plain anchors (#contact, #projects, #about); CSS scroll-padding handles the fixed header.

  /*==================== PROJECT FILTERS ====================*/
  const grid = $('#project-grid');
  const filterBar = $('#project-filters');
  const emptyMessage = $('#project-empty');

  function renderProjects() {
    if (!grid) return;
    grid.innerHTML = '';
    PROJECTS.forEach((project, index) => {
      const tile = document.createElement('button');
      tile.type = 'button';
      tile.className = 'tile tile--' + project.size;
      tile.dataset.category = project.category;
      tile.dataset.index = index;
      const art = project.image
        ? '<span class="tile__art"><img src="' + project.image + '" alt="" loading="lazy"></span>'
        : '<span class="tile__art">Placeholder image<br>assets/img/</span>';
      tile.innerHTML = art + '<span class="tile__info"><span class="label">' + project.category + '</span><h3></h3><p></p></span>';
      $('h3', tile).textContent = project.title;
      $('p', tile).textContent = project.text;
      tile.setAttribute('aria-label', project.title + ', ' + project.category + '. Open details');
      grid.appendChild(tile);
    });
  }

  function renderFilters() {
    if (!filterBar) return;
    const categories = ['All', ...new Set(PROJECTS.map((project) => project.category))];
    // Hide the filter bar when there is nothing to filter.
    filterBar.hidden = categories.length < 3;
    filterBar.innerHTML = categories.map((name, i) => '<button class="filter" type="button" data-filter="' + name + '" aria-pressed="' + (i === 0) + '">' + name + '</button>').join('');
  }

  function applyFilter(name) {
    let visible = 0;
    $$('.tile', grid).forEach((tile) => {
      const show = name === 'All' || tile.dataset.category === name;
      tile.hidden = !show;
      if (show) visible += 1;
    });
    $$('.filter', filterBar).forEach((button) => button.setAttribute('aria-pressed', String(button.dataset.filter === name)));
    if (emptyMessage) emptyMessage.hidden = visible > 0;
  }

  /*==================== PROJECT DETAILS & MODALS ====================*/
  // One native <dialog> serves projects and services: it traps focus and closes on Escape by itself.
  const dialog = $('#detail');
  let lastTrigger = null;

  function openDialog(meta, title, text, trigger) {
    if (!dialog) return;
    lastTrigger = trigger;
    $('#detail-meta').textContent = meta;
    $('#detail-title').textContent = title;
    $('#detail-text').textContent = text;
    document.body.classList.add('is-locked');
    dialog.showModal();
  }

  function initDialog() {
    if (!dialog) return;
    $('#detail-close').addEventListener('click', () => dialog.close());
    // Clicking the dimmed backdrop closes the dialog.
    dialog.addEventListener('click', (event) => { if (event.target === dialog) dialog.close(); });
    // The "close" event fires for every close path, so scrolling is always restored here.
    dialog.addEventListener('close', () => {
      document.body.classList.remove('is-locked');
      if (lastTrigger) lastTrigger.focus();
    });
    // The CTA inside the dialog jumps to Contact, so close first.
    $('#detail-cta').addEventListener('click', () => { lastTrigger = null; dialog.close(); });
    if (grid) grid.addEventListener('click', (event) => {
      const tile = event.target.closest('.tile');
      if (!tile) return;
      const project = PROJECTS[Number(tile.dataset.index)];
      openDialog(project.category + (project.featured ? ' / Featured' : ''), project.title, project.text, tile);
    });
  }

  /*==================== SERVICES ====================*/
  // Each service row opens the dialog with its data-title / data-text, which are edited in index.html.
  function initServices() {
    $$('.service').forEach((row) => row.addEventListener('click', () => openDialog('Service', row.dataset.title, row.dataset.text, row)));
  }

  /*==================== ANIMATIONS ====================*/
  function initReveal() {
    const items = $$('.reveal');
    if (reducedMotion || !('IntersectionObserver' in window)) { items.forEach((el) => el.classList.add('is-visible')); return; }
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => { if (entry.isIntersecting) { entry.target.classList.add('is-visible'); observer.unobserve(entry.target); } });
    }, { threshold: 0.15 });
    items.forEach((el) => observer.observe(el));
  }

  /*==================== CONTACT ====================*/
  // Applies CONFIG: sets the mailto link and shows only the social links that have a real URL.
  function initContact() {
    const email = $('#contact-email');
    if (email) { email.href = 'mailto:' + CONFIG.email; email.textContent = CONFIG.email; }
    $$('[data-social]').forEach((link) => {
      const url = CONFIG.socials[link.dataset.social];
      if (!url) return;
      link.href = url; link.target = '_blank'; link.rel = 'noopener noreferrer'; link.hidden = false;
    });
  }

  /*==================== FOOTER ====================*/
  function initFooter() {
    const year = $('#year');
    if (year) year.textContent = new Date().getFullYear();
    const back = $('#back-to-top');
    if (back) back.addEventListener('click', () => window.scrollTo({ top: 0, behavior: reducedMotion ? 'auto' : 'smooth' }));
  }

  /*==================== INITIALIZATION ====================*/
  renderProjects();
  renderFilters();
  if (filterBar) filterBar.addEventListener('click', (event) => {
    const button = event.target.closest('.filter');
    if (button) applyFilter(button.dataset.filter);
  });
  initNavigation();
  initActiveLink();
  initDialog();
  initServices();
  initReveal();
  initContact();
  initFooter();
})();
