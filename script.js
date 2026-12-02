/**
 * Baljagriti Youths — Frontend, Animations & Backend Sync
 */

const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const STORAGE_KEY = 'baljagriti_youths_site_data_v2';

// In-memory site state synced with backend (/api/site-data) and localStorage
let siteState = {
  photos: {},
  fields: {}
};

let backendConnected = false;

/**
 * Show a temporary toast notification
 */
function showToast(message) {
  const toast = document.getElementById('toast-notification');
  if (!toast) return;
  toast.textContent = message;
  toast.classList.add('show');
  clearTimeout(toast._timer);
  toast._timer = setTimeout(() => {
    toast.classList.remove('show');
  }, 2800);
}

/**
 * Switch active page view and trigger JavaScript entrance animations
 */
function showPage(id) {
  const pages = document.querySelectorAll('.page');
  pages.forEach(p => p.classList.remove('active'));

  const target = document.getElementById(id);
  if (target) {
    target.classList.add('active');
    animatePageEntrance(target);
    ['gundruk', 'lapsi', 'pouch', 'fan'].forEach(pid => stopProcessAnimation(pid, true));
    if (['gundruk', 'lapsi', 'pouch', 'fan'].includes(id)) {
      setTimeout(() => toggleProcessAnimation(id), 450);
    }
  }

  document.querySelectorAll('.navlinks button').forEach(b => b.classList.remove('active'));
  const homeBtn = document.querySelector('.navlinks button:first-child');
  if (homeBtn) {
    homeBtn.classList.toggle('active', id === 'home');
  }

  window.scrollTo({ top: 0, behavior: prefersReducedMotion ? 'auto' : 'smooth' });

  const navlinks = document.getElementById('navlinks');
  if (navlinks) navlinks.classList.remove('show');

  const mobileMenuBtn = document.querySelector('.mobile-menu');
  if (mobileMenuBtn) mobileMenuBtn.setAttribute('aria-expanded', 'false');
}

/**
 * Filter between Food Products Section and Art & Craft Section
 */
function filterCategory(category) {
  const tabs = document.querySelectorAll('.cat-tab');
  tabs.forEach(t => t.classList.toggle('active', t.dataset.filter === category));

  const wrapper = document.getElementById('products-wrapper');
  const foodBox = document.getElementById('food-products-section');
  const artBox = document.getElementById('art-products-section');
  if (!wrapper || !foodBox || !artBox) return;

  if (category === 'all') {
    foodBox.style.display = 'block';
    artBox.style.display = 'block';
    wrapper.classList.remove('products-Categories-single');
  } else if (category === 'food') {
    foodBox.style.display = 'block';
    artBox.style.display = 'none';
    wrapper.classList.add('products-Categories-single');
  } else if (category === 'art') {
    foodBox.style.display = 'none';
    artBox.style.display = 'block';
    wrapper.classList.add('products-Categories-single');
  }

  if (!prefersReducedMotion && wrapper.animate) {
    wrapper.animate(
      [
        { opacity: 0.35, transform: 'translateY(10px)' },
        { opacity: 1, transform: 'translateY(0)' }
      ],
      { duration: 320, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' }
    );
  }
}

/**
 * Toggle mobile navigation menu
 */
function toggleMenu() {
  const nav = document.getElementById('navlinks');
  if (!nav) return;
  const isOpen = nav.classList.toggle('show');
  const btn = document.querySelector('.mobile-menu');
  if (btn) btn.setAttribute('aria-expanded', isOpen);

  if (isOpen && !prefersReducedMotion && nav.animate) {
    nav.animate(
      [
        { opacity: 0, transform: 'translateY(-10px)' },
        { opacity: 1, transform: 'translateY(0)' }
      ],
      { duration: 240, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' }
    );
  }
}

/**
 * Animate elements inside a newly activated page
 */
function animatePageEntrance(pageEl) {
  if (prefersReducedMotion || !pageEl.animate) return;

  pageEl.animate(
    [
      { opacity: 0, transform: 'translateY(14px)' },
      { opacity: 1, transform: 'translateY(0)' }
    ],
    { duration: 420, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' }
  );

  const items = pageEl.querySelectorAll(
    '.detail-photo, .detail-copy > *, .info-panel, .info-panel ol li, .process-slot'
  );
  items.forEach((item, idx) => {
    item.animate(
      [
        { opacity: 0, transform: 'translateY(18px)' },
        { opacity: 1, transform: 'translateY(0)' }
      ],
      {
        duration: 460,
        delay: Math.min(idx * 45, 500),
        easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
        fill: 'both'
      }
    );
  });
}

/**
 * Scroll-triggered reveal animations using IntersectionObserver
 */
function initScrollRevealAnimations() {
  if (prefersReducedMotion || !('IntersectionObserver' in window)) return;

  const revealTargets = document.querySelectorAll(
    '.hero-copy > *, .hero-art, .section-heading, .product-category-box, .product-card, .about-banner, .mentor-card, .mentor-member, .team-card, .member, .feedback-card, .publish-card, .footer-brand, .footer-item'
  );

  const observer = new IntersectionObserver(
    (entries, obs) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const el = entry.target;
          const delay = Number(el.dataset.animDelay || 0);
          if (el.animate) {
            el.animate(
              [
                { opacity: 0, transform: 'translateY(22px) scale(0.98)' },
                { opacity: 1, transform: 'translateY(0) scale(1)' }
              ],
              {
                duration: 520,
                delay,
                easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
                fill: 'both'
              }
            );
          }
          obs.unobserve(el);
        }
      });
    },
    { threshold: 0.1, rootMargin: '0px 0px -24px 0px' }
  );

  document.querySelectorAll('.category-products-grid, .mentors-grid, .members, .hero-copy').forEach(group => {
    Array.from(group.children).forEach((child, index) => {
      child.dataset.animDelay = index * 70;
    });
  });

  revealTargets.forEach(el => observer.observe(el));
}

/**
 * Interactive 3D tilt effect on product cards and hero collage
 */
function initCardTiltAnimations() {
  if (prefersReducedMotion) return;

  const tiltElements = document.querySelectorAll('.hero-art');
  tiltElements.forEach(card => {
    card.addEventListener('mousemove', e => {
      const rect = card.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      const centerX = rect.width / 2;
      const centerY = rect.height / 2;

      const rotateX = ((y - centerY) / centerY) * -3.5;
      const rotateY = ((x - centerX) / centerX) * 3.5;

      card.style.transform = `perspective(900px) rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg) translateY(-6px)`;
    });

    card.addEventListener('mouseleave', () => {
      card.style.transform = '';
    });
  });
}

/**
 * Ripple effect on buttons
 */
function initButtonRipples() {
  if (prefersReducedMotion) return;

  const buttons = document.querySelectorAll('button, .cta, .small-btn, .back-home');
  buttons.forEach(btn => {
    btn.addEventListener('click', function (e) {
      const rect = this.getBoundingClientRect();
      const circle = document.createElement('span');
      const diameter = Math.max(rect.width, rect.height);
      const radius = diameter / 2;

      circle.style.width = circle.style.height = `${diameter}px`;
      circle.style.left = `${e.clientX - rect.left - radius}px`;
      circle.style.top = `${e.clientY - rect.top - radius}px`;
      circle.classList.add('ripple');

      const existing = this.querySelector('.ripple');
      if (existing) existing.remove();

      this.appendChild(circle);
      setTimeout(() => circle.remove(), 650);
    });
  });
}

/**
 * Scroll progress bar, sticky header state, and back-to-top button
 */
function initScrollUI() {
  const progressBar = document.getElementById('scroll-progress');
  const header = document.querySelector('header');
  const backToTop = document.getElementById('back-to-top');

  window.addEventListener('scroll', () => {
    const scrollTop = window.scrollY || document.documentElement.scrollTop;
    const docHeight = document.documentElement.scrollHeight - document.documentElement.clientHeight;
    const progress = docHeight > 0 ? (scrollTop / docHeight) * 100 : 0;

    if (progressBar) progressBar.style.width = `${progress}%`;
    if (header) header.classList.toggle('scrolled', scrollTop > 20);
    if (backToTop) backToTop.classList.toggle('visible', scrollTop > 320);
  }, { passive: true });

  if (backToTop) {
    backToTop.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: prefersReducedMotion ? 'auto' : 'smooth' });
    });
  }
}

/**
 * Apply loaded state (photos & text fields) to the DOM
 */
function applySiteStateToDOM(state) {
  if (!state) return;

  if (state.photos) {
    Object.entries(state.photos).forEach(([slotId, dataUrl]) => {
      if (!dataUrl) return;
      document.querySelectorAll(`[data-slot-id="${slotId}"]`).forEach(el => {
        if (el.classList.contains('avatar')) {
          let img = el.querySelector('img');
          if (!img) {
            img = document.createElement('img');
            img.alt = 'Profile photo';
            el.insertBefore(img, el.firstChild);
          }
          img.src = dataUrl;
          el.classList.remove('photo-slot');
        } else {
          el.style.setProperty('background-image', `url(${dataUrl})`, 'important');
          el.classList.add('has');
        }
      });
    });
  }

  if (state.fields) {
    Object.entries(state.fields).forEach(([fieldId, val]) => {
      const input = document.querySelector(`[data-field-id="${fieldId}"]`);
      if (input && typeof val === 'string') {
        input.value = val;
      }
    });
  }
}

/**
 * Load saved data from Backend API (/api/site-data) or fallback to localStorage
 */
async function loadSiteData() {
  // First apply localStorage immediately for zero-flicker
  try {
    const localRaw = localStorage.getItem(STORAGE_KEY);
    if (localRaw) {
      const parsed = JSON.parse(localRaw);
      siteState = {
        photos: parsed.photos || {},
        fields: parsed.fields || {}
      };
      applySiteStateToDOM(siteState);
    }
  } catch (err) {
    console.warn('Local storage load warning:', err);
  }

  // Then check if Backend Server is active
  if (window.location.protocol.startsWith('http')) {
    try {
      const res = await fetch('/api/site-data', { cache: 'no-store' });
      if (res.ok) {
        const serverData = await res.json();
        backendConnected = true;
        const statusText = document.getElementById('backend-status-text');
        if (statusText) statusText.textContent = 'Connected to Live Backend Server';

        if (serverData && (Object.keys(serverData.photos || {}).length > 0 || Object.keys(serverData.fields || {}).length > 0)) {
          siteState = {
            photos: { ...siteState.photos, ...(serverData.photos || {}) },
            fields: { ...siteState.fields, ...(serverData.fields || {}) }
          };
          applySiteStateToDOM(siteState);
          localStorage.setItem(STORAGE_KEY, JSON.stringify(siteState));
        }
      }
    } catch (e) {
      backendConnected = false;
    }
  }
}

/**
 * Save current siteState to localStorage and Backend Server (/api/site-data)
 */
async function saveAllToBackend(showManualNotification = false) {
  // Gather all current input values
  document.querySelectorAll('[data-field-id]').forEach(inp => {
    siteState.fields[inp.dataset.fieldId] = inp.value;
  });

  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(siteState));
  } catch (err) {
    console.warn('localStorage quota warning:', err);
  }

  if (window.location.protocol.startsWith('http')) {
    try {
      const res = await fetch('/api/site-data', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(siteState)
      });
      if (res.ok) {
        backendConnected = true;
        if (showManualNotification) {
          showToast('Saved to Backend Server & Local Storage!');
        }
        return;
      }
    } catch (err) {
      // Fallback to local save notification
    }
  }

  if (showManualNotification) {
    showToast('Saved to Browser Storage!');
  }
}

/**
 * Reset customizations back to default
 */
async function resetCustomizations() {
  if (!confirm('Reset all uploaded photos and custom names back to defaults?')) return;
  siteState = { photos: {}, fields: {} };
  localStorage.removeItem(STORAGE_KEY);
  if (window.location.protocol.startsWith('http')) {
    try {
      await fetch('/api/site-data', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(siteState)
      });
    } catch (e) {}
  }
  window.location.reload();
}

/**
 * Export a standalone, self-contained publish-ready HTML file with all current photos & edits
 */
async function exportPublishReadyHTML() {
  showToast('Preparing publish-ready HTML...');
  let cssText = '';
  try {
    const res = await fetch('styles.css');
    if (res.ok) cssText = await res.text();
  } catch (e) {}

  const clone = document.documentElement.cloneNode(true);

  // Sync current input values into HTML attributes
  clone.querySelectorAll('[data-field-id]').forEach(inp => {
    const liveInp = document.querySelector(`[data-field-id="${inp.dataset.fieldId}"]`);
    if (liveInp) inp.setAttribute('value', liveInp.value);
  });

  // Remove temporary file inputs and toast
  clone.querySelectorAll('input[type="file"]').forEach(el => el.remove());

  if (cssText) {
    const linkEl = clone.querySelector('link[href="styles.css"]');
    if (linkEl) {
      const styleEl = document.createElement('style');
      styleEl.textContent = cssText;
      linkEl.replaceWith(styleEl);
    }
  }

  const htmlOutput = '<!DOCTYPE html>\n' + clone.outerHTML;
  const blob = new Blob([htmlOutput], { type: 'text/html;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'baljagriti_youths_published.html';
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
  showToast('Downloaded baljagriti_youths_published.html!');
}

/**
 * Initialize photo upload slots for products, steps, mentors, and team members
 */
function initPhotoUploadSlots() {
  // Product & process step photo placeholders
  document.querySelectorAll('.ph').forEach(el => {
    el.tabIndex = 0;
    el.setAttribute('role', 'button');
    el.title = 'Image';

    const inp = document.createElement('input');
    inp.hidden = true;
    inp.addEventListener('click', e => e.stopPropagation());
    el.appendChild(inp);

    el.addEventListener('click', () => inp.click());
    el.addEventListener('keydown', e => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        inp.click();
      }
    });

    inp.addEventListener('change', () => {
      const file = inp.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        const slotId = el.dataset.slotId;
        if (slotId) {
          siteState.photos[slotId] = reader.result;
          document.querySelectorAll(`[data-slot-id="${slotId}"]`).forEach(target => {
            target.style.setProperty('background-image', `url(${reader.result})`, 'important');
            target.classList.add('has');
          });
        } else {
          el.style.setProperty('background-image', `url(${reader.result})`, 'important');
          el.classList.add('has');
        }
        saveAllToBackend(false);
        showToast('Photo updated & saved!');
      };
      reader.readAsDataURL(file);
    });
  });

  // Mentor & Student member avatar photo upload + name editing
  document.querySelectorAll('.member').forEach(memberEl => {
    const avatar = memberEl.querySelector('.avatar');
    const nameInput = memberEl.querySelector('input[data-field-id]');

    if (avatar) {
      const fileInput = document.createElement('input');
      fileInput.accept = 'image/*';
      fileInput.hidden = true;
      fileInput.addEventListener('click', e => e.stopPropagation());
      avatar.appendChild(fileInput);

      avatar.addEventListener('click', () => fileInput.click());
      fileInput.addEventListener('change', () => {
        const file = fileInput.files[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = () => {
          let img = avatar.querySelector('img');
          if (!img) {
            img = document.createElement('img');
            img.alt = 'Profile photo';
            avatar.insertBefore(img, avatar.firstChild);
          }
          img.src = reader.result;
          avatar.classList.remove('photo-slot');

          const slotId = avatar.dataset.slotId;
          if (slotId) {
            siteState.photos[slotId] = reader.result;
          }
          saveAllToBackend(false);
          showToast('Member photo uploaded & saved!');
        };
        reader.readAsDataURL(file);
      });
    }

    if (nameInput) {
      nameInput.addEventListener('input', () => {
        siteState.fields[nameInput.dataset.fieldId] = nameInput.value;
        saveAllToBackend(false);
      });
    }
  });
}

/**
 * Initialize Visitor Feedback Form connected to Backend (/api/contact)
 */
function initFeedbackForm() {
  const form = document.getElementById('feedback-form');
  if (!form) return;

  form.addEventListener('submit', async e => {
    e.preventDefault();
    const payload = {
      name: document.getElementById('fb-name').value.trim(),
      topic: document.getElementById('fb-topic').value,
      message: document.getElementById('fb-message').value.trim(),
      timestamp: new Date().toISOString()
    };

    if (!payload.name || !payload.message) return;

    let savedToServer = false;
    if (window.location.protocol.startsWith('http')) {
      try {
        const res = await fetch('/api/contact', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });
        if (res.ok) savedToServer = true;
      } catch (err) {}
    }

    // Also save locally
    try {
      const existing = JSON.parse(localStorage.getItem('baljagriti_feedback') || '[]');
      existing.push(payload);
      localStorage.setItem('baljagriti_feedback', JSON.stringify(existing));
    } catch (err) {}

    form.reset();
    showToast(
      savedToServer
        ? 'Thank you! Feedback saved to server.'
        : 'Thank you! Feedback recorded.'
    );
  });
}

document.addEventListener('DOMContentLoaded', () => {
  initPhotoUploadSlots();
  loadSiteData();
  initFeedbackForm();
  initScrollRevealAnimations();
  initCardTiltAnimations();
  initButtonRipples();
  initScrollUI();
  initHowItIsMadeInteractivity();
  init3DProductFlip();
});



/* =========================================================================
 * "HOW IT IS MADE" INTERACTIVE ANIMATION ENGINE & AI PHOTO GENERATOR
 * ========================================================================= */
const processAnimTimers = {};
const processProductIcons = {
  gundruk: ['🌿', '☀️', '🫙', '🥬'],
  lapsi: ['🍋', '🥣', '🌶️', '🍯'],
  pouch: ['🧶', '🪡', '✂️', '👛'],
  fan: ['🌽', '✂️', '🎋', '🌬️']
};

/**
 * Spawn floating animated thematic particles near an active step or photo card
 */
function spawnFloatingParticle(targetEl, emoji) {
  if (prefersReducedMotion || !targetEl) return;
  const rect = targetEl.getBoundingClientRect();
  const particle = document.createElement('div');
  particle.className = 'floating-particle';
  particle.textContent = emoji || '✨';
  const offsetX = (Math.random() - 0.5) * 60;
  particle.style.left = `${rect.left + rect.width / 2 + offsetX}px`;
  particle.style.top = `${rect.top + rect.height / 3}px`;
  document.body.appendChild(particle);
  setTimeout(() => particle.remove(), 1450);
}

/**
 * Highlight a specific step (0-indexed) and its matching AI photo slot
 */
function activateProcessStep(productId, stepIndex, totalSteps) {
  const page = document.getElementById(productId);
  if (!page) return;

  const steps = page.querySelectorAll('.info-panel ol li');
  const slots = page.querySelectorAll('.process-slot');
  const progressBar = document.getElementById(`progress-bar-${productId}`);

  steps.forEach((li, idx) => {
    li.classList.toggle('step-active', idx === stepIndex);
  });

  // Map stepIndex (0..totalSteps-1) to one of the 4 AI process photo cards (0..3)
  const slotIndex = Math.min(
    slots.length - 1,
    Math.floor((stepIndex / Math.max(1, totalSteps)) * slots.length)
  );

  slots.forEach((slot, idx) => {
    const isCurrent = idx === slotIndex;
    slot.classList.toggle('slot-active', isCurrent);
    if (isCurrent && !prefersReducedMotion && slot.animate) {
      slot.animate(
        [
          { transform: 'scale(0.95)', filter: 'brightness(1.18)' },
          { transform: 'translateY(-8px) scale(1.04)', filter: 'brightness(1)' }
        ],
        { duration: 420, easing: 'cubic-bezier(0.34, 1.56, 0.64, 1)' }
      );
    }
  });

  if (progressBar) {
    const pct = Math.round(((stepIndex + 1) / Math.max(1, totalSteps)) * 100);
    progressBar.style.width = `${pct}%`;
  }

  const icons = processProductIcons[productId] || ['✨'];
  const icon = icons[slotIndex % icons.length];
  if (slots[slotIndex]) {
    spawnFloatingParticle(slots[slotIndex], icon);
  }
}

/**
 * Stop any running "How It's Made" walkthrough animation for a product
 */
function stopProcessAnimation(productId, clearHighlights = false) {
  if (processAnimTimers[productId]) {
    clearInterval(processAnimTimers[productId]);
    delete processAnimTimers[productId];
  }
  const btn = document.getElementById(`play-btn-${productId}`);
  if (btn) {
    btn.classList.remove('playing');
    btn.innerHTML = '<span>▶</span>How It’s Made';
  }
  if (clearHighlights) {
    const page = document.getElementById(productId);
    if (page) {
      page.querySelectorAll('.step-active').forEach(el => el.classList.remove('step-active'));
      page.querySelectorAll('.slot-active').forEach(el => el.classList.remove('slot-active'));
    }
    const progressBar = document.getElementById(`progress-bar-${productId}`);
    if (progressBar) progressBar.style.width = '0%';
  }
}

/**
 * Toggle step-by-step animated walkthrough of the "How It's Made" process
 */
function toggleProcessAnimation(productId) {
  if (processAnimTimers[productId]) {
    stopProcessAnimation(productId, false);
    showToast('Paused step-by-step animation.');
    return;
  }

  const page = document.getElementById(productId);
  if (!page) return;
  const steps = page.querySelectorAll('.info-panel ol li');
  if (!steps.length) return;

  const btn = document.getElementById(`play-btn-${productId}`);
  if (btn) {
    btn.classList.add('playing');
    btn.innerHTML = '<span>⏸</span> Pause';
  }

  let currentStep = 0;
  activateProcessStep(productId, currentStep, steps.length);

  processAnimTimers[productId] = setInterval(() => {
    currentStep++;
    if (currentStep >= steps.length) {
      stopProcessAnimation(productId, false);
      showToast('✨ Completed!');
      return;
    }
    activateProcessStep(productId, currentStep, steps.length);
  }, 1550);
}

/**
 * Dynamically generate / cycle AI-styled step illustrations with shimmer animation
 */
const aiThemePalettes = [
  { bg1: '#f6e7cb', bg2: '#dfb986', accent: '#76251b', badge: '#5a160f' },
  { bg1: '#e2f0d9', bg2: '#b6d7a8', accent: '#38761d', badge: '#274e13' },
  { bg1: '#f4cccc', bg2: '#ea9999', accent: '#990000', badge: '#660000' },
  { bg1: '#d9d2e9', bg2: '#b4a7d6', accent: '#351c75', badge: '#20124d' }
];
const aiThemeCounters = {};

function regenerateAIStepPhotos(productId) {
  const page = document.getElementById(productId);
  if (!page) return;

  aiThemeCounters[productId] = ((aiThemeCounters[productId] || 0) + 1) % aiThemePalettes.length;
  const palette = aiThemePalettes[aiThemeCounters[productId]];
  const icons = processProductIcons[productId] || ['✨', '🌿', '🫙', '☀️'];
  const stepTitles = {
    gundruk: ['1. Select & Wash Greens', '2. Sun-Wilt & Crush', '3. Pack & Ferment', '4. Sun-Dry & Store'],
    lapsi: ['1. Boil Fresh Lapsi', '2. Peel & Mash Pulp', '3. Temper Oil & Spices', '4. Sweeten, Cook & Jar'],
    pouch: ['1. Plan Size & Pick Yarn', '2. Hand-Knit the Body', '3. Stitch & Join Edges', '4. Add Drawstring & Finish'],
    fan: ['1. Clean & Dry Corn Husks', '2. Overlap & Trim Outline', '3. Bind Layers & Handle', '4. Decorate & Cool Breeze']
  }[productId] || ['Step 1', 'Step 2', 'Step 3', 'Step 4'];

  const slots = page.querySelectorAll('.process-slot');
  slots.forEach((slot, idx) => {
    slot.classList.remove('ai-refreshing');
    void slot.offsetWidth; // trigger reflow
    slot.classList.add('ai-refreshing');

    const title = stepTitles[idx] || `Step ${idx + 1}`;
    const icon = icons[idx % icons.length];
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300">
      <defs>
        <linearGradient id="g${idx}" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="${palette.bg1}"/>
          <stop offset="100%" stop-color="${palette.bg2}"/>
        </linearGradient>
      </defs>
      <rect width="400" height="300" fill="url(#g${idx})"/>
      <circle cx="330" cy="60" r="70" fill="#ffffff38"/>
      <circle cx="200" cy="165" r="74" fill="#fffdf9cc" stroke="${palette.accent}" stroke-width="4" stroke-dasharray="10,6"/>
      <text x="200" y="185" font-size="58" text-anchor="middle">${icon}</text>
      <rect x="16" y="16" width="215" height="34" rx="17" fill="${palette.badge}" opacity="0.92"/>
      <text x="123" y="38" fill="#fff5e5" font-family="Georgia,serif" font-size="14" font-weight="bold" text-anchor="middle">${title}</text>
    </svg>`;
    const dataUri = 'data:image/svg+xml;utf8,' + encodeURIComponent(svg);
    slot.style.setProperty('background-image', `url("${dataUri}")`, 'important');
    slot.classList.add('has');
    if (slot.dataset.slotId) {
      siteState.photos[slot.dataset.slotId] = dataUri;
    }
    spawnFloatingParticle(slot, icon);
  });

  saveAllToBackend(false);
  showToast('✨');
}

/**
 * Attach interactive click & hover listeners to "How It's Made" steps
 */
function initHowItIsMadeInteractivity() {
  ['gundruk', 'lapsi', 'pouch', 'fan'].forEach(productId => {
    const page = document.getElementById(productId);
    if (!page) return;
    const steps = page.querySelectorAll('.info-panel ol li');
    steps.forEach((li, idx) => {
      li.title = 'Click to animate & highlight this step';
      li.addEventListener('click', () => {
        stopProcessAnimation(productId, false);
        activateProcessStep(productId, idx, steps.length);
      });
    });
  });
}

/**
 * Initialize TopGum-Style 3D Floating & Flipping Product Showcase + Orbiting 3D Spheres & Slices
 * on ALL products (Product Cards, Detail Hero Pages, and Interactive 3D Showcase Stage)
 */
function init3DProductFlip() {
  const product3DConfigs = {
    gundruk: {
      name: 'Gundruk · गुन्द्रुक',
      headline: 'Heritage You Can Taste',
      tagline: 'Sun-wilted & naturally fermented leafy greens, rich in probiotic goodness.',
      category: 'food',
      orbs: [
        { label: 'Fe', color: 'orb-gold', size: 42, top: '14%', left: '20%', z: '60px', bx: '-24px', by: '-18px', delay: '0s' },
        { label: 'B12', color: 'orb-red', size: 46, top: '12%', left: '66%', z: '75px', bx: '26px', by: '-22px', delay: '0.4s' },
        { label: 'Vit C', color: 'orb-green', size: 44, top: '66%', left: '74%', z: '80px', bx: '28px', by: '20px', delay: '0.8s' },
        { label: 'Ca', color: 'orb-pink', size: 36, top: '72%', left: '18%', z: '50px', bx: '-22px', by: '18px', delay: '1.2s' },
        { label: 'Bio', color: 'orb-gold', size: 28, top: '42%', left: '84%', z: '35px', bx: '18px', by: '-10px', delay: '1.6s' },
        { label: 'Zn', color: 'orb-red', size: 26, top: '26%', left: '10%', z: '30px', bx: '-16px', by: '-12px', delay: '2.0s' }
      ],
      sliceType: 'leaf'
    },
    lapsi: {
      name: 'Lapsi Ko Aachar · लप्सीको अचार',
      headline: 'Innovation You Can Taste',
      tagline: 'Sour, sweet & spicy Himalayan hog plum crafted with timmur and natural spices.',
      category: 'food',
      orbs: [
        { label: 'Vit C', color: 'orb-gold', size: 46, top: '15%', left: '22%', z: '70px', bx: '-26px', by: '-20px', delay: '0.1s' },
        { label: 'B12', color: 'orb-red', size: 44, top: '11%', left: '64%', z: '80px', bx: '24px', by: '-22px', delay: '0.5s' },
        { label: 'Fe', color: 'orb-gold', size: 40, top: '70%', left: '20%', z: '60px', bx: '-22px', by: '18px', delay: '0.9s' },
        { label: 'AHA', color: 'orb-pink', size: 38, top: '65%', left: '73%', z: '75px', bx: '28px', by: '18px', delay: '1.3s' },
        { label: 'K+', color: 'orb-red', size: 28, top: '40%', left: '84%', z: '40px', bx: '18px', by: '-8px', delay: '1.7s' },
        { label: 'Mg', color: 'orb-gold', size: 26, top: '28%', left: '11%', z: '30px', bx: '-18px', by: '-10px', delay: '2.1s' }
      ],
      sliceType: 'citrus' 
    },
    pouch: {
      name: 'Woolen Pouch · ऊनी पाउच',
      headline: 'Warmth You Can Feel',
      tagline: 'Hand-knitted eco-friendly woolen utility pouch crafted with love in every stitch.',
      category: 'art',
      orbs: [
        { label: 'Wool', color: 'orb-pink', size: 46, top: '14%', left: '20%', z: '70px', bx: '-25px', by: '-20px', delay: '0.2s' },
        { label: 'Eco', color: 'orb-green', size: 44, top: '12%', left: '66%', z: '75px', bx: '25px', by: '-20px', delay: '0.6s' },
        { label: '100%', color: 'orb-red', size: 42, top: '68%', left: '72%', z: '80px', bx: '26px', by: '20px', delay: '1.0s' },
        { label: 'Soft', color: 'orb-gold', size: 36, top: '72%', left: '19%', z: '55px', bx: '-22px', by: '18px', delay: '1.4s' },
        { label: 'Art', color: 'orb-pink', size: 28, top: '38%', left: '84%', z: '35px', bx: '16px', by: '-12px', delay: '1.8s' }
      ],
      sliceType: 'yarn'
    },
    fan: {
      name: 'Comfort Clip · कम्फर्ट क्लिप',
      headline: 'Not only a to stop the spreadness of hair',
      tagline: 'Life present to your self or Your loved ones.',
      category: 'art',
      orbs: [
        { label: 'Quality', color: 'orb-green', size: 46, top: '14%', left: '21%', z: '70px', bx: '-24px', by: '-20px', delay: '0.15s' },
        { label: 'Present', color: 'orb-gold', size: 44, top: '12%', left: '65%', z: '80px', bx: '24px', by: '-22px', delay: '0.55s' },
        { label: 'Cheap', color: 'orb-red', size: 40, top: '68%', left: '73%', z: '75px', bx: '26px', by: '18px', delay: '0.95s' },
        { label: 'Comfort', color: 'orb-pink', size: 38, top: '71%', left: '18%', z: '55px', bx: '-20px', by: '16px', delay: '1.35s' },
        { label: 'Home', color: 'orb-gold', size: 28, top: '42%', left: '85%', z: '35px', bx: '18px', by: '-10px', delay: '1.75s' }
      ],
      sliceType: 'husk'
    }
  };

  function getSliceSVG(type) {
    if (type === 'leaf') {
      return `<svg viewBox="0 0 80 80" width="54" height="54">
        <defs>
          <linearGradient id="lfG" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#a8e063"/>
            <stop offset="100%" stop-color="#38761d"/>
          </linearGradient>
        </defs>
        <path d="M12,68 C14,26 42,10 70,12 C68,42 52,66 12,68 Z" fill="url(#lfG)" stroke="#e9f7d9" stroke-width="2"/>
        <path d="M14,66 Q42,40 66,14" stroke="#d9f2b4" stroke-width="2.5" fill="none"/>
      </svg>`;
    }
    if (type === 'yarn') {
      return `<svg viewBox="0 0 80 80" width="52" height="52">
        <defs>
          <radialGradient id="yrG" cx="35%" cy="30%" r="70%">
            <stop offset="0%" stop-color="#ff9ebb"/>
            <stop offset="100%" stop-color="#a8325e"/>
          </radialGradient>
        </defs>
        <circle cx="40" cy="40" r="28" fill="url(#yrG)" stroke="#ffe3ec" stroke-width="2"/>
        <path d="M18,32 Q40,18 62,32 M16,44 Q40,30 64,44 M22,56 Q40,44 58,56" stroke="#ffd1e0" stroke-width="2.5" fill="none"/>
      </svg>`;
    }
    if (type === 'husk') {
      return `<svg viewBox="0 0 80 80" width="54" height="54">
        <defs>
          <linearGradient id="hkG" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#fff0b3"/>
            <stop offset="100%" stop-color="#d49b27"/>
          </linearGradient>
        </defs>
        <path d="M15,65 Q25,18 68,14 Q58,55 15,65 Z" fill="url(#hkG)" stroke="#fff9e6" stroke-width="2"/>
        <path d="M18,62 Q42,38 64,17" stroke="#b57c14" stroke-width="2" fill="none"/>
      </svg>`;
    }
    // Default 'citrus' / Lapsi slice (just like the floating 3D citrus slices in TopGum screenshot)
    return `<svg viewBox="0 0 80 80" width="56" height="56">
      <defs>
        <radialGradient id="ctG" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stop-color="#fff3b0"/>
          <stop offset="72%" stop-color="#ff9f1c"/>
          <stop offset="100%" stop-color="#e06d00"/>
        </radialGradient>
      </defs>
      <ellipse cx="40" cy="40" rx="34" ry="22" fill="url(#ctG)" stroke="#fff8dc" stroke-width="3"/>
      <ellipse cx="40" cy="40" rx="28" ry="16" fill="none" stroke="#fff5cc" stroke-width="1.5" stroke-dasharray="6,4"/>
      <line x1="12" y1="40" x2="68" y2="40" stroke="#fff5cc" stroke-width="1.8"/>
      <line x1="40" y1="22" x2="40" y2="58" stroke="#fff5cc" stroke-width="1.8"/>
    </svg>`;
  }

  // Extract the real background-image URL for each product from its placeholder
  const productBgCache = {};
  ['gundruk', 'lapsi', 'pouch', 'fan'].forEach(key => {
    const el = document.querySelector(`.product-card.${key} .photo-placeholder`) || document.querySelector(`#${key} .detail-photo`);
    if (el) {
      const bg = window.getComputedStyle(el).backgroundImage;
      if (bg && bg !== 'none') {
        productBgCache[key] = bg;
      }
    }
  });

  /**
   * Build the 3D floating product sculpture + orbiting 3D spheres & tilted slices inside a stage element
   */
  function populate3DStage(stageEl, productKey, isLargeStage = false) {
    const cfg = product3DConfigs[productKey] || product3DConfigs.lapsi;
    const bgImage = productBgCache[productKey] || '';
    const scaleFactor = isLargeStage ? 1 : 0.74;

    stageEl.innerHTML = '';

    // Floor shadow
    const shadow = document.createElement('div');
    shadow.className = 'topgum-floor-shadow';
    stageEl.appendChild(shadow);

    // 3D Tilted Floating Slices (3 slices at different 3D angles & depths like TopGum)
    const slicePositions = [
      { top: '8%', left: '7%', z: '45px', rx: '42deg', ry: '-28deg', rz: '18deg', bx: '-28px', by: '-22px', delay: '0s' },
      { top: '62%', left: '12%', z: '65px', rx: '50deg', ry: '24deg', rz: '-32deg', bx: '-26px', by: '22px', delay: '0.7s' },
      { top: '54%', left: '78%', z: '35px', rx: '-38deg', ry: '-35deg', rz: '45deg', bx: '26px', by: '18px', delay: '1.4s' }
    ];

    slicePositions.forEach(sp => {
      const slice = document.createElement('div');
      slice.className = 'topgum-slice';
      slice.style.top = sp.top;
      slice.style.left = sp.left;
      slice.style.setProperty('--slice-z', sp.z);
      slice.style.setProperty('--rx', sp.rx);
      slice.style.setProperty('--ry', sp.ry);
      slice.style.setProperty('--rz', sp.rz);
      slice.style.setProperty('--burst-x', sp.bx);
      slice.style.setProperty('--burst-y', sp.by);
      slice.style.animationDelay = sp.delay;
      slice.innerHTML = getSliceSVG(cfg.sliceType);
      if (!isLargeStage) {
        slice.style.transform = 'scale(0.72)';
      }
      stageEl.appendChild(slice);
    });

    // Orbiting Glossy 3D Spheres (B12, Fe, Vit C, Eco, etc.)
    cfg.orbs.forEach(ob => {
      const orb = document.createElement('div');
      orb.className = `topgum-orb ${ob.color}`;
      const sz = Math.round(ob.size * scaleFactor);
      orb.style.width = `${sz}px`;
      orb.style.height = `${sz}px`;
      orb.style.fontSize = `${Math.max(10, Math.round(sz * 0.32))}px`;
      orb.style.top = ob.top;
      orb.style.left = ob.left;
      orb.style.setProperty('--orb-z', ob.z);
      orb.style.setProperty('--burst-x', ob.bx);
      orb.style.setProperty('--burst-y', ob.by);
      orb.style.animationDelay = ob.delay;
      orb.textContent = ob.label;
      stageEl.appendChild(orb);
    });

    // Central 3D Multi-Layered Flipping Product Rig
    const rig = document.createElement('div');
    rig.className = 'topgum-product-rig';
    ['layer-back', 'layer-mid-3', 'layer-mid-2', 'layer-mid-1', 'layer-front'].forEach(layerCls => {
      const layer = document.createElement('div');
      layer.className = `topgum-3d-layer ${layerCls}`;
      if (bgImage) {
        layer.style.backgroundImage = bgImage;
      }
      rig.appendChild(layer);
    });

    stageEl.appendChild(rig);
  }

  /**
   * Trigger a dramatic 3D mid-air product flip & sphere burst on a stage
   */
  function triggerStage3DFlip(stageEl) {
    if (!stageEl) return;
    stageEl.classList.remove('is-flipping');
    void stageEl.offsetWidth; // reflow
    stageEl.classList.add('is-flipping');
    clearTimeout(stageEl._flipTimer);
    stageEl._flipTimer = setTimeout(() => {
      stageEl.classList.remove('is-flipping');
    }, 1200);
  }

  /**
   * Add interactive 3D mouse-parallax to any 3D stage
   */
  function attachStageParallax(stageEl) {
    if (prefersReducedMotion || !stageEl) return;
    stageEl.addEventListener('mousemove', e => {
      if (stageEl.classList.contains('is-flipping')) return;
      const rect = stageEl.getBoundingClientRect();
      const nx = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
      const ny = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
      const rig = stageEl.querySelector('.topgum-product-rig');
      if (rig) {
        rig.style.animation = 'none';
        rig.style.transform = `translateY(-8px) rotateX(${(-ny * 22).toFixed(1)}deg) rotateY(${(nx * 28).toFixed(1)}deg) scale(1.05)`;
      }
    });
    stageEl.addEventListener('mouseleave', () => {
      const rig = stageEl.querySelector('.topgum-product-rig');
      if (rig) {
        rig.style.transform = '';
        rig.style.animation = '';
      }
    });
  }

  // 1. Upgrade all 4 Product Cards (.product-card .photo-placeholder) & Detail Hero Photos (.detail-photo)
  ['gundruk', 'lapsi', 'pouch', 'fan'].forEach(productKey => {
    const selectors = [
      `.product-card.${productKey} .photo-placeholder`,
      `#${productKey} .detail-photo`
    ];
    selectors.forEach((sel, idx) => {
      const el = document.querySelector(sel);
      if (!el) return;
      const isDetailHero = idx === 1;
      const fileInput = el.querySelector('input[type="file"]');

      el.classList.add('ph-3d-stage', 'has');
      populate3DStage(el, productKey, isDetailHero);

      // Keep the hidden file input & add a small "Change photo" button + "↻ 3D Flip" badge
      if (fileInput) {
        el.appendChild(fileInput);
      }

      const flipBadge = document.createElement('button');
      flipBadge.type = 'button';
      flipBadge.className = 'ph-3d-flip-badge';
      flipBadge.addEventListener('click', e => {
        e.stopPropagation();
        triggerStage3DFlip(el);
      });
      el.appendChild(flipBadge);

      if (fileInput) {
        const uploadBtn = document.createElement('button');
        uploadBtn.type = 'button';
        uploadBtn.className = 'ph-upload-mini-btn';
        uploadBtn.addEventListener('click', e => {
          e.stopPropagation();
          fileInput.click();
        });
        el.appendChild(uploadBtn);

        // When user uploads a new photo, update all 3D layers immediately
        fileInput.addEventListener('change', () => {
          setTimeout(() => {
            const slotId = el.dataset.slotId;
            const newUrl = slotId && siteState.photos[slotId] ? `url("${siteState.photos[slotId]}")` : null;
            if (newUrl) {
              productBgCache[productKey] = newUrl;
              document.querySelectorAll(`.product-card.${productKey} .topgum-3d-layer, #${productKey} .topgum-3d-layer`).forEach(layer => {
                layer.style.backgroundImage = newUrl;
              });
            }
          }, 120);
        });
      }

      // Clicking the 3D stage flips the 3D product in mid-air instead of opening the file dialog accidentally
      el.addEventListener('click', e => {
        if (e.target.closest('.ph-upload-mini-btn, input[type="file"]')) return;
        e.stopImmediatePropagation();
        triggerStage3DFlip(el);
      }, true);

      attachStageParallax(el);
    });
  });

  // 2. Insert the Full TopGum-Style Interactive 3D Product Flip Showcase Banner above #products-wrapper
  const productsWrapper = document.getElementById('products-wrapper');
  if (productsWrapper && !document.getElementById('topgum-3d-showcase')) {
    const showcase = document.createElement('section');
    showcase.className = 'topgum-3d-showcase';
    showcase.id = 'topgum-3d-showcase';
    showcase.setAttribute('aria-label', '3D Interactive Product Flip Showcase');

    showcase.innerHTML = `
      <div class="topgum-copy">
        <div class="topgum-eyebrow" id="topgum-eyebrow">✨ 3D Product Showcase ·  Baljagritian</div>
        <h3 id="topgum-headline">Nepal's Unity You Can Taste</h3>
        <p class="topgum-sub" id="topgum-tagline">Traditional Nepali flavors &amp; eco-crafts, tailor-made to human-perfection.</p>
        <div class="topgum-actions">
          <button type="button" class="topgum-discover-btn" id="topgum-discover-btn">Discover More &gt;</button>
        </div>
        <div class="topgum-Quick-pills" role="tablist" aria-label="Switch 3D Product">
          <button type="button" class="topgum-pill active" data-prod="lapsi">Lapsi ko Aachar</button>
          <button type="button" class="topgum-pill" data-prod="gundruk">Gundruk</button>
          <button type="button" class="topgum-pill" data-prod="pouch">Woolen Pouch</button>
          <button type="button" class="topgum-pill" data-prod="fan">Comfort Clip  </button>
        </div>
      </div>
      <div class="topgum-stage" id="topgum-main-stage" title="Click or hover to 3D Flip Product"></div>
    `;

    productsWrapper.parentNode.insertBefore(showcase, productsWrapper);

    const mainStage = document.getElementById('topgum-main-stage');
    const headlineEl = document.getElementById('topgum-headline');
    const taglineEl = document.getElementById('topgum-tagline');
    const eyebrowEl = document.getElementById('topgum-eyebrow');
    const discoverBtn = document.getElementById('topgum-discover-btn');
    const flipBtn = document.getElementById('topgum-flip-btn');
    let currentProd = 'lapsi';

    function setShowcaseProduct(prodKey, animateFlip = true) {
      currentProd = prodKey;
      const cfg = product3DConfigs[prodKey] || product3DConfigs.lapsi;
      showcase.querySelectorAll('.topgum-pill').forEach(btn => {
        btn.classList.toggle('active', btn.dataset.prod === prodKey);
      });
      if (eyebrowEl) eyebrowEl.textContent = `✨ ${cfg.name}`;
      if (headlineEl) headlineEl.textContent = cfg.headline;
      if (taglineEl) taglineEl.textContent = cfg.tagline;
      populate3DStage(mainStage, prodKey, true);
      if (animateFlip) {
        triggerStage3DFlip(mainStage);
      }
    }

    setShowcaseProduct('lapsi', false);
    attachStageParallax(mainStage);

    mainStage.addEventListener('click', () => triggerStage3DFlip(mainStage));
    if (flipBtn) {
      flipBtn.addEventListener('click', () => triggerStage3DFlip(mainStage));
    }
    if (discoverBtn) {
      discoverBtn.addEventListener('click', () => showPage(currentProd));
    }

    showcase.querySelectorAll('.topgum-pill').forEach(btn => {
      btn.addEventListener('click', () => {
        setShowcaseProduct(btn.dataset.prod, true);
      });
    });

    // Sync with category filter tabs (All / Food / Art)
    document.querySelectorAll('.cat-tab').forEach(tab => {
      tab.addEventListener('click', () => {
        const f = tab.dataset.filter;
        if (f === 'food' && ['pouch', 'fan'].includes(currentProd)) {
          setShowcaseProduct('gundruk', true);
        } else if (f === 'art' && ['gundruk', 'lapsi'].includes(currentProd)) {
          setShowcaseProduct('pouch', true);
        }
      });
    });
  }
}

