(() => {
  'use strict';
  const body = document.body;
  const header = document.querySelector('.header');
  const toggle = document.querySelector('.menu-toggle');
  const links = [...document.querySelectorAll('#navigation a')];
  const sections = [...document.querySelectorAll('main section[id]')];
  const motionButton = document.querySelector('.motion-toggle');
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  let storedMotion = null;
  try { storedMotion = localStorage.getItem('marjorie-motion'); } catch (_) { /* Storage is optional. */ }
  let motionEnabled = storedMotion === null ? !reducedMotion.matches : storedMotion === 'on';
  let restartCanvas = () => {};
  let hideTooltip = () => {};
  function closeMenu() {
    header.classList.remove('menu-open');
    toggle.setAttribute('aria-expanded', 'false');
    toggle.setAttribute('aria-label', 'Open navigation');
  }
  toggle.addEventListener('click', () => {
    const open = header.classList.toggle('menu-open');
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
  });
  function setActive(id) {
    links.forEach(link => {
      const active = link.hash === '#' + id;
      link.classList.toggle('active', active);
      if (active) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    });
  }
  links.forEach(link => link.addEventListener('click', () => { setActive(link.hash.slice(1)); closeMenu(); }));
  document.addEventListener('click', event => { if (!header.contains(event.target)) closeMenu(); });
  document.addEventListener('keydown', event => {
    if (event.key !== 'Escape') return;
    hideTooltip();
    if (header.classList.contains('menu-open')) { closeMenu(); toggle.focus(); }
  });
  matchMedia('(max-width: 800px)').addEventListener('change', closeMenu);

  // Replay the staggered reveals when a section re-enters the viewport.
  const reveals = [...document.querySelectorAll('.reveal')];
  document.querySelectorAll('.background-cards,.skill-grid,.process-list,.contact-layout').forEach(group => {
    [...group.children].forEach((element, index) => element.style.setProperty('--reveal-delay', `${index * 100}ms`));
  });
  if ('IntersectionObserver' in window) {
    const revealObserver = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!motionEnabled || entry.isIntersecting) entry.target.classList.add('visible');
        else if (entry.boundingClientRect.bottom <= 0 || entry.boundingClientRect.top >= innerHeight) entry.target.classList.remove('visible');
      });
    }, { threshold: 0.08 });
    reveals.forEach(element => revealObserver.observe(element));
  } else reveals.forEach(element => element.classList.add('visible'));

  function applyMotion(save = false) {
    body.classList.toggle('motion-on', motionEnabled);
    body.classList.toggle('motion-off', !motionEnabled);
    body.classList.toggle('motion-ready', motionEnabled && 'IntersectionObserver' in window);
    reveals.forEach(element => {
      const rect = element.getBoundingClientRect();
      if (!motionEnabled || (rect.top < innerHeight && rect.bottom > 0)) element.classList.add('visible');
      else element.classList.remove('visible');
    });
    motionButton.hidden = false;
    motionButton.setAttribute('aria-pressed', String(motionEnabled));
    motionButton.setAttribute('aria-label', motionEnabled ? 'Pause motion' : 'Enable motion');
    motionButton.title = motionEnabled ? 'Pause motion' : 'Enable motion';
    motionButton.querySelector('.motion-control-label').textContent = motionEnabled ? 'Pause motion' : 'Enable motion';
    motionButton.querySelector('.motion-control-icon').textContent = motionEnabled ? 'Ⅱ' : '▶';
    if (save) { storedMotion = motionEnabled ? 'on' : 'off'; try { localStorage.setItem('marjorie-motion', storedMotion); } catch (_) {} }
    restartCanvas();
  }
  motionButton.addEventListener('click', () => { motionEnabled = !motionEnabled; applyMotion(true); });
  reducedMotion.addEventListener('change', () => {
    if (storedMotion === null) { motionEnabled = !reducedMotion.matches; applyMotion(); }
  });

  // A slowly moving ribbon, drawn only while the hero is visible.
  const canvas = document.querySelector('.hero-waves');
  const hero = document.querySelector('.hero');
  const context = canvas.getContext('2d');
  let canvasFrame = 0;
  let heroVisible = true;
  let phase = 0;
  let lastPaint = 0;
  let width = 0;
  let height = 0;
  let pointerX = 0;
  function resizeCanvas() {
    const rect = hero.getBoundingClientRect();
    const ratio = Math.min(devicePixelRatio || 1, 1.5);
    width = rect.width; height = rect.height;
    canvas.width = Math.round(width * ratio); canvas.height = Math.round(height * ratio);
    if (context) { context.setTransform(ratio, 0, 0, ratio, 0, 0); paintRibbon(phase); }
  }
  function paintRibbon(time) {
    if (!context || !width || !height) return;
    const ctx = context, w = width, h = height;
    ctx.clearRect(0, 0, w, h);
    const glow = ctx.createRadialGradient(w * .82, -h * .15, 0, w * .76, h * .03, w * .85);
    glow.addColorStop(0, 'rgba(170,178,190,.34)');
    glow.addColorStop(.48, 'rgba(91,100,114,.12)');
    glow.addColorStop(1, 'rgba(25,28,34,0)');
    ctx.fillStyle = glow; ctx.fillRect(0, 0, w, h);
    for (let layer = 0; layer < 3; layer++) {
      const drift = Math.sin(time * .34 + layer) * .055;
      const y = h * (.14 + layer * .045 + drift);
      const gradient = ctx.createLinearGradient(0, 0, w, h * .65);
      gradient.addColorStop(0, 'rgba(30,34,40,0)');
      gradient.addColorStop(.52, `rgba(122,133,148,${.095 - layer * .018})`);
      gradient.addColorStop(1, 'rgba(200,212,226,.025)');
      ctx.beginPath(); ctx.moveTo(-w * .2, y - h * .25);
      ctx.bezierCurveTo(w * .15, y - h * .28, w * (.28 + pointerX * .015), y + h * (.36 + drift), w * .64, y + h * .18);
      ctx.bezierCurveTo(w * .87, y + h * .05, w * .96, y - h * .14, w * 1.18, y + h * .08);
      ctx.lineTo(w * 1.18, -h * .3); ctx.lineTo(-w * .2, -h * .3); ctx.closePath();
      ctx.fillStyle = gradient; ctx.fill();
    }
  }
  function canvasLoop(timestamp) {
    canvasFrame = 0;
    if (!motionEnabled || !heroVisible || document.hidden || !context) return;
    if (timestamp - lastPaint >= 32) {
      phase += Math.min((timestamp - lastPaint) / 1000 || .032, .08);
      lastPaint = timestamp; paintRibbon(phase);
    }
    canvasFrame = requestAnimationFrame(canvasLoop);
  }
  restartCanvas = () => {
    cancelAnimationFrame(canvasFrame); canvasFrame = 0;
    if (motionEnabled && heroVisible && !document.hidden && context) { lastPaint = performance.now(); canvasFrame = requestAnimationFrame(canvasLoop); }
    else paintRibbon(phase);
  };
  if ('ResizeObserver' in window) new ResizeObserver(resizeCanvas).observe(hero);
  else addEventListener('resize', resizeCanvas);
  if ('IntersectionObserver' in window) new IntersectionObserver(entries => {
    heroVisible = entries[0].isIntersecting; restartCanvas();
  }, { threshold: 0 }).observe(hero);
  document.addEventListener('visibilitychange', restartCanvas);
  hero.addEventListener('pointermove', event => {
    const rect = hero.getBoundingClientRect(); pointerX = (event.clientX - rect.left) / rect.width - .5;
  });
  resizeCanvas();

  const portrait = document.querySelector('.image-panel');
  const finePointer = matchMedia('(hover: hover) and (pointer: fine)');
  portrait.addEventListener('pointermove', event => {
    if (!motionEnabled || !finePointer.matches) return;
    const rect = portrait.getBoundingClientRect();
    portrait.style.setProperty('--tilt-x', `${((event.clientY - rect.top) / rect.height - .5) * -5}deg`);
    portrait.style.setProperty('--tilt-y', `${((event.clientX - rect.left) / rect.width - .5) * 6}deg`);
  });
  portrait.addEventListener('pointerleave', () => { portrait.style.setProperty('--tilt-x', '0deg'); portrait.style.setProperty('--tilt-y', '0deg'); });
  document.querySelectorAll('.glass-card').forEach(card => card.addEventListener('pointermove', event => {
    if (!motionEnabled || !finePointer.matches) return;
    const rect = card.getBoundingClientRect();
    card.style.setProperty('--hover-x', `${event.clientX - rect.left}px`);
    card.style.setProperty('--hover-y', `${event.clientY - rect.top}px`);
  }));
  document.querySelectorAll('.button').forEach(button => button.addEventListener('pointerdown', event => {
    if (!motionEnabled) return;
    const rect = button.getBoundingClientRect(), ripple = document.createElement('span');
    ripple.className = 'button-ripple'; ripple.setAttribute('aria-hidden', 'true');
    ripple.style.left = `${event.clientX - rect.left}px`; ripple.style.top = `${event.clientY - rect.top}px`;
    button.append(ripple); ripple.addEventListener('animationend', () => ripple.remove(), { once: true });
  }));

  // Skills have contextual descriptions on hover, keyboard focus, or tap.
  const descriptions = {
    'Manual testing': 'Checking a web application by carrying out its functions and reviewing the results.',
    'Functional testing': 'Checking that application features behave as expected.',
    'Regression testing': 'Checking existing functionality again after a change or bug fix.',
    'UI/UX testing': 'Reviewing the interface and how users interact with the application.',
    'Cross-browser testing': 'Checking application behaviour in different browsers and environments.',
    'Linear': 'The issue-tracking tool I used to report bugs during my QA internship.',
    'Bug documentation': 'Recording software issues so they can be tracked and reviewed.',
    'Fix verification': 'Re-testing reported issues after a fix has been made.',
    'QA documentation': 'Maintaining records of testing work and reported issues.',
    'HTML & CSS': 'My foundation in the structure and visual styling of web pages.',
    'JavaScript · Basic': 'Basic knowledge of JavaScript, as listed in my technical skills.',
    'Python · Basic': 'Basic knowledge of Python, as listed in my technical skills.',
    'SQL · Basic': 'Basic knowledge of SQL, as listed in my technical skills.',
    'Git & GitHub': 'Version control tools included in my technical toolkit.',
    'VS Code': 'Visual Studio Code, a code editor included in my technical toolkit.',
    'Microsoft Office': 'Word, Excel, and PowerPoint for documents, records, and presentations.',
    'Google Workspace': 'Docs, Sheets, and Drive for documents, spreadsheets, and file management.',
    'Windows & macOS': 'Both operating systems are included in my technical skills.'
  };
  const tooltip = document.querySelector('.skill-tooltip');
  let tooltipTrigger = null;
  hideTooltip = () => {
    if (tooltipTrigger) tooltipTrigger.removeAttribute('aria-describedby');
    tooltipTrigger = null; tooltip.hidden = true;
  };
  function showTooltip(button) {
    if (tooltipTrigger) tooltipTrigger.removeAttribute('aria-describedby');
    tooltipTrigger = button;
    tooltip.querySelector('strong').textContent = button.textContent;
    tooltip.querySelector('span').textContent = descriptions[button.textContent] || '';
    tooltip.hidden = false; button.setAttribute('aria-describedby', tooltip.id);
    const anchor = button.getBoundingClientRect(), box = tooltip.getBoundingClientRect();
    tooltip.style.left = `${Math.min(Math.max(12, anchor.left), innerWidth - box.width - 12)}px`;
    const above = anchor.top - box.height - 12;
    tooltip.style.top = `${above > 12 ? above : Math.min(anchor.bottom + 12, innerHeight - box.height - 12)}px`;
  }
  document.querySelectorAll('.skill-grid .tags li').forEach(item => {
    const text = item.textContent.trim(), button = document.createElement('button');
    button.type = 'button'; button.className = 'skill-chip'; button.textContent = text;
    item.replaceChildren(button);
    button.addEventListener('pointerenter', () => { if (finePointer.matches) showTooltip(button); });
    button.addEventListener('pointerleave', () => { if (document.activeElement !== button) hideTooltip(); });
    button.addEventListener('focus', () => showTooltip(button));
    button.addEventListener('blur', hideTooltip);
    button.addEventListener('click', () => showTooltip(button));
  });
  document.addEventListener('pointerdown', event => { if (!event.target.closest('.skill-chip')) hideTooltip(); });

  // A swipeable, keyboard-accessible album with animated detail panels.
  const deck = document.querySelector('.experience-grid');
  const slides = [...deck.querySelectorAll('.experience-card')];
  const deckTabs = [...document.querySelectorAll('[data-slide]')];
  let slideIndex = 0, deckTick = 0, pendingSlide = null;
  function sizeDeck() {
    const height = Math.ceil(slides[slideIndex].getBoundingClientRect().height);
    if (height) deck.style.height = `${height + 2}px`;
  }
  function selectSlide(index, scroll = true) {
    slideIndex = (index + slides.length) % slides.length;
    slides.forEach((slide, i) => {
      slide.classList.toggle('is-active', i === slideIndex);
      slide.setAttribute('aria-hidden', String(i !== slideIndex));
      slide.inert = i !== slideIndex;
      slide.setAttribute('aria-label', `${i + 1} of ${slides.length}`);
      slide.setAttribute('aria-roledescription', 'slide');
    });
    deckTabs.forEach((button, i) => { if (i === slideIndex) button.setAttribute('aria-current', 'true'); else button.removeAttribute('aria-current'); });
    document.querySelector('.deck-count').textContent = `${slideIndex + 1} / ${slides.length}`;
    if (scroll) { pendingSlide = motionEnabled ? slideIndex : null; deck.scrollTo({ left: slides[slideIndex].offsetLeft, behavior: motionEnabled ? 'smooth' : 'instant' }); }
    sizeDeck();
  }
  deck.classList.add('deck-enhanced');
  document.querySelectorAll('.deck-controls,.deck-tabs,.deck-hint').forEach(element => { element.hidden = false; });
  document.querySelectorAll('[data-deck-step]').forEach(button => button.addEventListener('click', () => selectSlide(slideIndex + Number(button.dataset.deckStep))));
  deckTabs.forEach(button => button.addEventListener('click', () => selectSlide(Number(button.dataset.slide))));
  deck.addEventListener('keydown', event => {
    if (event.target !== deck) return;
    if (event.key === 'ArrowRight') { event.preventDefault(); selectSlide(slideIndex + 1); }
    if (event.key === 'ArrowLeft') { event.preventDefault(); selectSlide(slideIndex - 1); }
    if (event.key === 'Home') { event.preventDefault(); selectSlide(0); }
    if (event.key === 'End') { event.preventDefault(); selectSlide(slides.length - 1); }
  });
  deck.addEventListener('pointerdown', () => { pendingSlide = null; });
  deck.addEventListener('wheel', () => { pendingSlide = null; }, { passive: true });
  deck.addEventListener('scroll', () => {
    if (deckTick) return;
    deckTick = requestAnimationFrame(() => {
      deckTick = 0;
      if (pendingSlide !== null) { if (Math.abs(slides[pendingSlide].offsetLeft - deck.scrollLeft) > 2) return; pendingSlide = null; }
      const nearest = slides.reduce((best, slide, i) => Math.abs(slide.offsetLeft - deck.scrollLeft) < Math.abs(slides[best].offsetLeft - deck.scrollLeft) ? i : best, 0);
      if (nearest !== slideIndex) selectSlide(nearest, false);
    });
  }, { passive: true });
  if ('ResizeObserver' in window) slides.forEach(slide => new ResizeObserver(() => { if (slide === slides[slideIndex]) sizeDeck(); }).observe(slide));
  addEventListener('resize', () => { pendingSlide = null; selectSlide(slideIndex, false); deck.scrollTo({ left: slides[slideIndex].offsetLeft, behavior: 'instant' }); });
  selectSlide(0, false);
  const panelAnimations = new WeakMap();
  document.querySelectorAll('.detail-toggle').forEach(button => button.addEventListener('click', () => {
    const panel = document.getElementById(button.getAttribute('aria-controls'));
    const open = button.getAttribute('aria-expanded') !== 'true';
    panelAnimations.get(panel)?.cancel();
    button.setAttribute('aria-expanded', String(open));
    button.firstChild.textContent = open ? 'Hide details ' : 'View details ';
    if (open) panel.hidden = false;
    if (!motionEnabled || !panel.animate) { panel.hidden = !open; sizeDeck(); return; }
    const fullHeight = panel.scrollHeight;
    const animation = panel.animate(open ? [{ height: '0px', opacity: 0 }, { height: `${fullHeight}px`, opacity: 1 }] : [{ height: `${panel.getBoundingClientRect().height}px`, opacity: 1 }, { height: '0px', opacity: 0 }], { duration: 360, easing: 'cubic-bezier(.16,1,.3,1)' });
    panelAnimations.set(panel, animation);
    animation.finished.then(() => { if (button.getAttribute('aria-expanded') === 'false') panel.hidden = true; sizeDeck(); }).catch(() => {});
  }));

  let scrollTick = 0;
  function updateScroll() {
    scrollTick = 0;
    header.classList.toggle('scrolled', scrollY > 24);
    const range = document.documentElement.scrollHeight - innerHeight;
    body.style.setProperty('--page-progress', String(range > 0 ? Math.min(1, scrollY / range) : 0));
    const current = [...sections].reverse().find(section => section.getBoundingClientRect().top <= innerHeight * .35);
    if (current) setActive(current.id);
    const process = document.querySelector('.process-list');
    const rect = process.getBoundingClientRect();
    process.style.setProperty('--process-progress', String(Math.max(0, Math.min(1, (innerHeight * .8 - rect.top) / (innerHeight * .55)))));
  }
  addEventListener('scroll', () => { hideTooltip(); if (!scrollTick) scrollTick = requestAnimationFrame(updateScroll); }, { passive: true });
  updateScroll();
  applyMotion();
  // Restore deep links after the progressive carousel and font layout settle.
  const initialHash = location.hash;
  if (initialHash) {
    let userMoved = false;
    ['wheel', 'touchstart', 'pointerdown', 'keydown'].forEach(type => addEventListener(type, () => { userMoved = true; }, { once: true, passive: true }));
    const restoreAnchor = () => requestAnimationFrame(() => {
      sizeDeck();
      if (!userMoved && location.hash === initialHash) document.getElementById(initialHash.slice(1))?.scrollIntoView({ block: 'start', behavior: 'instant' });
      updateScroll();
    });
    if (document.readyState === 'complete') restoreAnchor();
    else addEventListener('load', restoreAnchor, { once: true });
  }
})();
