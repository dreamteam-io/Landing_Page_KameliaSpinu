/* ===================================================================
   DREAM TEAM — SCRIPT
   Modules: Utils, Loader, Cursor, Navbar, Reveal, Counters, Tilt,
   Particles, Portfolio, Testimonials, FAQ, Contact Form, Misc
   =================================================================== */

(() => {
  'use strict';

  /* ---------- UTILS ---------- */
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isTouch = window.matchMedia('(hover: none), (pointer: coarse)').matches;
  const $ = (sel, ctx = document) => ctx.querySelector(sel);
  const $$ = (sel, ctx = document) => Array.from(ctx.querySelectorAll(sel));
  const clamp = (val, min, max) => Math.min(Math.max(val, min), max);

  document.addEventListener('DOMContentLoaded', () => {
    initLoader();
    initCursor();
    initNavbar();
    initReveal();
    initCounters();
    initTilt();
    initHeroParticles();
    initPortfolio();
    initTestimonials();
    initFaq();
    initContactForm();
    initNewsletter();
    initBackToTop();
    $('#footerYear').textContent = new Date().getFullYear();
  });

  /* ---------- LOADER ---------- */
  // Simulates a progress bar tied to real page-load readiness rather than a fixed delay.
  function initLoader() {
    const loader = $('#loader');
    const fill = $('#loaderFill');
    const pct = $('#loaderPct');
    if (!loader) return;

    let progress = 0;
    const tick = () => {
      // Ease toward 90% while waiting for the real 'load' event, then snap to 100%.
      progress += (90 - progress) * 0.08 + 0.4;
      progress = Math.min(progress, 90);
      fill.style.width = progress + '%';
      pct.textContent = Math.round(progress) + '%';
      if (progress < 90) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);

    const finish = () => {
      fill.style.width = '100%';
      pct.textContent = '100%';
      setTimeout(() => {
        loader.classList.add('is-hidden');
        document.body.style.overflow = '';
      }, 350);
    };

    if (document.readyState === 'complete') {
      finish();
    } else {
      window.addEventListener('load', finish, { once: true });
      // Safety net so the loader never blocks the page indefinitely.
      setTimeout(finish, 4000);
    }
  }

  /* ---------- CUSTOM CURSOR ---------- */
  function initCursor() {
    if (isTouch) return;
    const dot = $('#cursorDot');
    const ring = $('#cursorRing');
    if (!dot || !ring) return;

    let mx = window.innerWidth / 2, my = window.innerHeight / 2;
    let rx = mx, ry = my;

    window.addEventListener('pointermove', (e) => {
      mx = e.clientX; my = e.clientY;
      dot.style.left = mx + 'px';
      dot.style.top = my + 'px';
    });

    // Ring trails the pointer with a soft easing for a "magnetic" feel.
    const animateRing = () => {
      rx += (mx - rx) * 0.18;
      ry += (my - ry) * 0.18;
      ring.style.left = rx + 'px';
      ring.style.top = ry + 'px';
      requestAnimationFrame(animateRing);
    };
    requestAnimationFrame(animateRing);

    const interactive = 'a, button, input, textarea, select, [data-cursor-hover]';
    document.addEventListener('mouseover', (e) => {
      if (e.target.closest(interactive)) ring.classList.add('is-active');
    });
    document.addEventListener('mouseout', (e) => {
      if (e.target.closest(interactive)) ring.classList.remove('is-active');
    });

    document.addEventListener('mouseleave', () => { dot.style.opacity = '0'; ring.style.opacity = '0'; });
    document.addEventListener('mouseenter', () => { dot.style.opacity = '1'; ring.style.opacity = '1'; });
  }

  /* ---------- NAVBAR ---------- */
  function initNavbar() {
    const navbar = $('#navbar');
    const toggle = $('#navToggle');
    const links = $('#navLinks');
    const navLinks = $$('.nav-link');
    if (!navbar) return;

    let lastY = window.scrollY;

    const onScroll = () => {
      const y = window.scrollY;
      navbar.classList.toggle('is-glass', y > 60);
      // Hide on scroll down, reveal on scroll up — skip near the very top.
      if (y > 220 && y > lastY) navbar.classList.add('is-hidden');
      else navbar.classList.remove('is-hidden');
      lastY = y;
    };
    window.addEventListener('scroll', onScroll, { passive: true });

    toggle?.addEventListener('click', () => {
      const open = links.classList.toggle('is-open');
      toggle.classList.toggle('is-active', open);
      toggle.setAttribute('aria-expanded', String(open));
    });

    navLinks.forEach((link) => link.addEventListener('click', () => {
      links.classList.remove('is-open');
      toggle?.classList.remove('is-active');
      toggle?.setAttribute('aria-expanded', 'false');
    }));

    // Highlight the nav link for the section currently in view.
    const sections = navLinks
      .map((l) => document.getElementById(l.dataset.section))
      .filter(Boolean);

    const sectionObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        navLinks.forEach((l) => l.classList.toggle('is-active', l.dataset.section === entry.target.id));
      });
    }, { rootMargin: '-45% 0px -45% 0px' });
    sections.forEach((s) => sectionObserver.observe(s));
  }

  /* ---------- SCROLL REVEAL ---------- */
  function initReveal() {
    const items = $$('[data-reveal]');
    if (!items.length) return;

    if (prefersReducedMotion) {
      items.forEach((el) => el.classList.add('is-visible'));
      return;
    }

    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const el = entry.target;
        const delay = Number(el.dataset.revealDelay || 0);
        setTimeout(() => el.classList.add('is-visible'), delay);
        observer.unobserve(el);
      });
    }, { threshold: 0.18, rootMargin: '0px 0px -60px 0px' });

    items.forEach((el) => observer.observe(el));
  }

  /* ---------- ANIMATED COUNTERS ---------- */
  function initCounters() {
    const counters = $$('[data-counter]');
    if (!counters.length) return;

    const animate = (el) => {
      const target = Number(el.dataset.counter);
      const suffix = el.dataset.suffix || '';
      const duration = 1400;
      const start = performance.now();

      const step = (now) => {
        const progress = clamp((now - start) / duration, 0, 1);
        const eased = 1 - Math.pow(1 - progress, 3); // ease-out cubic
        el.textContent = Math.round(target * eased) + suffix;
        if (progress < 1) requestAnimationFrame(step);
      };

      if (prefersReducedMotion) el.textContent = target + suffix;
      else requestAnimationFrame(step);
    };

    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        animate(entry.target);
        observer.unobserve(entry.target);
      });
    }, { threshold: 0.5 });

    counters.forEach((el) => observer.observe(el));
  }

  /* ---------- 3D TILT ---------- */
  function initTilt() {
    if (isTouch || prefersReducedMotion) return;
    const cards = $$('.why-card, .service-card, .work-card, .hero__panel--main');
    const maxTilt = 7;

    cards.forEach((card) => {
      card.addEventListener('mousemove', (e) => {
        const rect = card.getBoundingClientRect();
        const px = (e.clientX - rect.left) / rect.width - 0.5;
        const py = (e.clientY - rect.top) / rect.height - 0.5;
        card.style.transform = `perspective(900px) rotateY(${px * maxTilt * 2}deg) rotateX(${-py * maxTilt * 2}deg) translateY(-4px)`;
      });
      card.addEventListener('mouseleave', () => { card.style.transform = ''; });
    });
  }

  /* ---------- HERO PARTICLE CANVAS ---------- */
  // Lightweight constellation effect: floating nodes with faint connecting lines.
  function initHeroParticles() {
    const canvas = $('#heroCanvas');
    if (!canvas || prefersReducedMotion) return;
    const ctx = canvas.getContext('2d');
    let width, height, particles, raf;
    let visible = true;

    const COUNT = isTouch ? 26 : 50;

    function resize() {
      width = canvas.width = canvas.offsetWidth;
      height = canvas.height = canvas.offsetHeight;
    }

    function createParticles() {
      particles = Array.from({ length: COUNT }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.25,
        vy: (Math.random() - 0.5) * 0.25,
        r: Math.random() * 1.6 + 0.6,
      }));
    }

    function draw() {
      ctx.clearRect(0, 0, width, height);
      particles.forEach((p) => {
        p.x += p.vx; p.y += p.vy;
        if (p.x < 0 || p.x > width) p.vx *= -1;
        if (p.y < 0 || p.y > height) p.vy *= -1;
      });

      for (let i = 0; i < particles.length; i++) {
        for (let j = i + 1; j < particles.length; j++) {
          const a = particles[i], b = particles[j];
          const dist = Math.hypot(a.x - b.x, a.y - b.y);
          if (dist < 140) {
            ctx.strokeStyle = `rgba(167,255,226,${0.12 * (1 - dist / 140)})`;
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.stroke();
          }
        }
      }
      particles.forEach((p) => {
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(168,112,255,0.55)';
        ctx.fill();
      });

      if (visible) raf = requestAnimationFrame(draw);
    }

    resize();
    createParticles();
    raf = requestAnimationFrame(draw);

    window.addEventListener('resize', () => { resize(); createParticles(); });

    // Pause rendering when the tab is inactive to save CPU.
    document.addEventListener('visibilitychange', () => {
      visible = !document.hidden;
      if (visible) raf = requestAnimationFrame(draw);
      else cancelAnimationFrame(raf);
    });
  }

  /* ---------- FEATURED PROJECTS (data, render, filter, modal) ---------- */
  const PROJECTS = [
    {
      id: 'nova', name: 'Nova Studio', category: 'corporate', categoryLabel: 'Corporate',
      desc: 'A corporate rebrand and site for a product design consultancy expanding into three new markets.',
      detail: 'Nova Studio needed a site that read as senior without feeling cold. We rebuilt their information architecture around case studies instead of generic service pages, cutting their average time-to-contact in half.',
      stack: ['HTML5', 'CSS3', 'JavaScript', 'SEO'],
      result: { value: '+62%', label: 'Qualified leads' },
      colors: ['#7B2FF7', '#251147'],
    },
    {
      id: 'urban', name: 'Urban Coffee', category: 'ecommerce', categoryLabel: 'E-Commerce',
      desc: 'A roastery\u2019s online store, built for fast checkout and a subscription model.',
      detail: 'Urban Coffee was losing customers to a slow, templated cart. We rebuilt the storefront for speed and added a subscription flow that now accounts for a third of their revenue.',
      stack: ['JavaScript', 'PHP', 'MySQL'],
      result: { value: '1.1s', label: 'Avg. load time' },
      colors: ['#9C5CFF', '#160C28'],
    },
    {
      id: 'aurora', name: 'Aurora Hotel', category: 'hospitality', categoryLabel: 'Hospitality',
      desc: 'A boutique hotel site with a live booking engine and a cinematic gallery.',
      detail: 'Aurora Hotel wanted direct bookings instead of relying on OTA commissions. The new site pairs a fast booking widget with a gallery that does the selling before guests ever reach the form.',
      stack: ['HTML5', 'CSS3', 'JavaScript'],
      result: { value: '+40%', label: 'Direct bookings' },
      colors: ['#A870FF', '#1C1033'],
    },
    {
      id: 'green', name: 'Green Dental', category: 'healthcare', categoryLabel: 'Healthcare',
      desc: 'A multi-location clinic site with online appointment scheduling.',
      detail: 'Green Dental runs four locations and needed one site that routed patients correctly without confusion. Real-time availability replaced phone-tag booking entirely.',
      stack: ['HTML5', 'CSS3', 'PHP'],
      result: { value: '3.2k', label: 'Bookings / year' },
      colors: ['#8E44FF', '#11081E'],
    },
    {
      id: 'sky', name: 'SkyFinance', category: 'finance', categoryLabel: 'Finance',
      desc: 'A fintech marketing site built to earn trust before a single form is filled out.',
      detail: 'For a fintech audience, every visual choice is a trust signal. We paired a restrained design system with clear compliance copy, reviewed line-by-line with their legal team.',
      stack: ['TypeScript', 'JavaScript', 'SEO'],
      result: { value: '98', label: 'Lighthouse score' },
      colors: ['#7B2FF7', '#09060F'],
    },
    {
      id: 'pixelfit', name: 'PixelFit', category: 'corporate', categoryLabel: 'Fitness Tech',
      desc: 'A product site for a fitness-tracking app, built around a single clear demo.',
      detail: 'PixelFit\u2019s old site buried its product behind marketing fluff. We restructured around one interactive product preview above the fold, and app sign-ups followed.',
      stack: ['JavaScript', 'CSS3', 'Figma'],
      result: { value: '+85%', label: 'Sign-up rate' },
      colors: ['#9EF5D5', '#160C28'],
    },
  ];

  function projectSvg(p) {
    return `
      <svg viewBox="0 0 400 300" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${p.name} preview">
        <defs>
          <linearGradient id="grad-${p.id}" x1="0" y1="0" x2="400" y2="300" gradientUnits="userSpaceOnUse">
            <stop offset="0" stop-color="${p.colors[0]}"/>
            <stop offset="1" stop-color="${p.colors[1]}"/>
          </linearGradient>
        </defs>
        <rect width="400" height="300" fill="url(#grad-${p.id})"/>
        <rect x="24" y="24" width="160" height="12" rx="6" fill="#ffffff" opacity="0.55"/>
        <rect x="24" y="48" width="100" height="8" rx="4" fill="#ffffff" opacity="0.3"/>
        <rect x="24" y="84" width="352" height="100" rx="14" fill="#ffffff" opacity="0.08"/>
        <rect x="24" y="200" width="170" height="76" rx="14" fill="#ffffff" opacity="0.08"/>
        <rect x="206" y="200" width="170" height="76" rx="14" fill="#ffffff" opacity="0.08"/>
        <circle cx="350" cy="50" r="22" fill="#ffffff" opacity="0.12"/>
      </svg>`;
  }

  function initPortfolio() {
    const grid = $('#workGrid');
    if (!grid) return;

    grid.innerHTML = PROJECTS.map((p) => `
      <article class="work-card" data-reveal data-category="${p.category}" data-id="${p.id}" tabindex="0" role="button" aria-label="View ${p.name} case study">
        <div class="work-card__media">
          ${projectSvg(p)}
          <div class="work-card__overlay">View Case Study</div>
        </div>
        <div class="work-card__body">
          <span class="work-card__tag">${p.categoryLabel}</span>
          <h3>${p.name}</h3>
          <p>${p.desc}</p>
        </div>
      </article>
    `).join('');

    // Re-run reveal + tilt on the newly injected cards.
    initReveal();
    if (!isTouch && !prefersReducedMotion) {
      $$('.work-card', grid).forEach((card) => {
        card.addEventListener('mousemove', (e) => {
          const rect = card.getBoundingClientRect();
          const px = (e.clientX - rect.left) / rect.width - 0.5;
          const py = (e.clientY - rect.top) / rect.height - 0.5;
          card.style.transform = `perspective(900px) rotateY(${px * 10}deg) rotateX(${-py * 10}deg) translateY(-4px)`;
        });
        card.addEventListener('mouseleave', () => { card.style.transform = ''; });
      });
    }

    $$('.work-card', grid).forEach((card) => {
      const open = () => openProjectModal(card.dataset.id);
      card.addEventListener('click', open);
      card.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(); } });
    });

    $$('.work__filter').forEach((btn) => {
      btn.addEventListener('click', () => {
        $$('.work__filter').forEach((b) => { b.classList.remove('is-active'); b.setAttribute('aria-selected', 'false'); });
        btn.classList.add('is-active');
        btn.setAttribute('aria-selected', 'true');
        const filter = btn.dataset.filter;
        $$('.work-card', grid).forEach((card) => {
          card.classList.toggle('is-hidden', filter !== 'all' && card.dataset.category !== filter);
        });
      });
    });

    // Modal
    const modal = $('#projectModal');
    const modalBody = $('#modalBody');
    const closeModal = () => { modal.classList.remove('is-open'); modal.setAttribute('aria-hidden', 'true'); document.body.style.overflow = ''; };

    function openProjectModal(id) {
      const p = PROJECTS.find((proj) => proj.id === id);
      if (!p) return;
      modalBody.innerHTML = `
        <div class="modal-body__media">${projectSvg(p)}</div>
        <span class="modal-body__tag">${p.categoryLabel}</span>
        <h2 id="modalTitle">${p.name}</h2>
        <p>${p.detail}</p>
        <div class="modal-body__stack">${p.stack.map((t) => `<span>${t}</span>`).join('')}</div>
        <div class="modal-body__result"><div><strong>${p.result.value}</strong><span>${p.result.label}</span></div></div>
      `;
      modal.classList.add('is-open');
      modal.setAttribute('aria-hidden', 'false');
      document.body.style.overflow = 'hidden';
      $('#modalClose').focus();
    }

    $('#modalClose')?.addEventListener('click', closeModal);
    $('#modalBackdrop')?.addEventListener('click', closeModal);
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && modal.classList.contains('is-open')) closeModal(); });
  }

  /* ---------- TESTIMONIALS SLIDER ---------- */
  const TESTIMONIALS = [
    { name: 'Mara Ionescu', role: 'Founder, Urban Coffee', country: 'Romania', rating: 5,
      quote: 'They asked better questions than agencies twice their size. The new site paid for itself within two months.' },
    { name: 'Daniel Cohen', role: 'Operations Director, Aurora Hotel', country: 'Israel', rating: 5,
      quote: 'Bookings went up the week we launched. More importantly, the team actually explained why each decision was made.' },
    { name: 'Priya Nair', role: 'Co-founder, SkyFinance', country: 'Singapore', rating: 5,
      quote: 'Our compliance team is hard to please. Dream Team revised copy and layout with us line by line, no friction.' },
    { name: 'Tom Becker', role: 'Practice Manager, Green Dental', country: 'Germany', rating: 4,
      quote: 'Patients stopped calling to ask "are you open" once the new booking calendar went live. Small thing, huge relief.' },
    { name: 'Lucía Fernández', role: 'Founder, PixelFit', country: 'Spain', rating: 5,
      quote: 'They pushed back on our first idea and were right to. Sign-ups jumped once the homepage led with the product demo.' },
  ];

  let testiIndex = 0;
  let testiTimer = null;

  function initTestimonials() {
    const track = $('#testiTrack');
    const dotsWrap = $('#testiDots');
    if (!track) return;

    track.innerHTML = TESTIMONIALS.map((t, i) => `
      <div class="testi-slide ${i === 0 ? 'is-active' : ''}" data-index="${i}">
        <div class="testi-slide__stars" aria-label="${t.rating} out of 5 stars">${'★'.repeat(t.rating)}${'☆'.repeat(5 - t.rating)}</div>
        <p class="testi-slide__quote">&ldquo;${t.quote}&rdquo;</p>
        <p class="testi-slide__name">${t.name}</p>
        <p class="testi-slide__role">${t.role} &middot; ${t.country}</p>
      </div>
    `).join('');

    dotsWrap.innerHTML = TESTIMONIALS.map((_, i) =>
      `<button class="testi__dot ${i === 0 ? 'is-active' : ''}" data-index="${i}" aria-label="Go to testimonial ${i + 1}"></button>`
    ).join('');

    const slides = $$('.testi-slide', track);
    const dots = $$('.testi__dot', dotsWrap);

    function goTo(index) {
      testiIndex = (index + TESTIMONIALS.length) % TESTIMONIALS.length;
      slides.forEach((s, i) => s.classList.toggle('is-active', i === testiIndex));
      dots.forEach((d, i) => d.classList.toggle('is-active', i === testiIndex));
    }

    $('#testiPrev')?.addEventListener('click', () => { goTo(testiIndex - 1); restartAutoplay(); });
    $('#testiNext')?.addEventListener('click', () => { goTo(testiIndex + 1); restartAutoplay(); });
    dots.forEach((d) => d.addEventListener('click', () => { goTo(Number(d.dataset.index)); restartAutoplay(); }));

    const testiSection = $('.testi');
    testiSection.addEventListener('mouseenter', () => clearInterval(testiTimer));
    testiSection.addEventListener('mouseleave', restartAutoplay);

    // Keyboard navigation
    testiSection.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowLeft') goTo(testiIndex - 1);
      if (e.key === 'ArrowRight') goTo(testiIndex + 1);
    });

    function restartAutoplay() {
      clearInterval(testiTimer);
      if (prefersReducedMotion) return;
      testiTimer = setInterval(() => goTo(testiIndex + 1), 6000);
    }
    restartAutoplay();
  }

  /* ---------- FAQ ACCORDION ---------- */
  function initFaq() {
    const items = $$('.faq-item');
    items.forEach((item) => {
      const btn = $('.faq-item__q', item);
      btn.addEventListener('click', () => {
        const isOpen = item.classList.contains('is-open');
        items.forEach((i) => {
          i.classList.remove('is-open');
          $('.faq-item__q', i).setAttribute('aria-expanded', 'false');
        });
        if (!isOpen) {
          item.classList.add('is-open');
          btn.setAttribute('aria-expanded', 'true');
        }
      });
    });
  }

  /* ---------- CONTACT FORM ---------- */
  function initContactForm() {
    const form = $('#contactForm');
    if (!form) return;
    const status = $('#formStatus');
    const submitBtn = $('#contactSubmit');

    const validators = {
      'cf-name': (v) => v.trim().length >= 2 || 'Please enter your name.',
      'cf-email': (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v) || 'Please enter a valid email address.',
      'cf-budget': (v) => v !== '' || 'Please select a budget range.',
      'cf-message': (v) => v.trim().length >= 10 || 'Tell us a little more about your project.',
    };

    function validateField(field) {
      const fn = validators[field.id];
      if (!fn) return true;
      const result = fn(field.value);
      const wrap = field.closest('.form-field');
      const errorEl = $(`[data-error-for="${field.id}"]`);
      if (result === true) {
        wrap?.classList.remove('has-error');
        if (errorEl) errorEl.textContent = '';
        return true;
      }
      wrap?.classList.add('has-error');
      if (errorEl) errorEl.textContent = result;
      return false;
    }

    Object.keys(validators).forEach((id) => {
      const field = document.getElementById(id);
      field?.addEventListener('blur', () => validateField(field));
      field?.addEventListener('input', () => { if (field.closest('.form-field').classList.contains('has-error')) validateField(field); });
    });

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const fields = Object.keys(validators).map((id) => document.getElementById(id));
      const allValid = fields.map(validateField).every(Boolean);
      const consent = $('#cf-consent');

      if (!consent.checked) {
        status.textContent = 'Please confirm you agree to be contacted.';
        status.className = 'contact__form-status is-error';
        return;
      }
      if (!allValid) {
        status.textContent = 'Please fix the highlighted fields.';
        status.className = 'contact__form-status is-error';
        fields.find((f) => !validateField(f))?.focus();
        return;
      }

      // No backend exists in this static project — this simulates a network call.
      // In production, replace with: await fetch('/api/contact', { method: 'POST', body: ... })
      submitBtn.classList.add('is-loading');
      submitBtn.disabled = true;
      status.textContent = '';
      status.className = 'contact__form-status';

      setTimeout(() => {
        submitBtn.classList.remove('is-loading');
        submitBtn.disabled = false;
        status.textContent = 'Thanks — your message is on its way. We\u2019ll reply within one business day.';
        status.className = 'contact__form-status is-success';
        form.reset();
      }, 1200);
    });
  }

  /* ---------- NEWSLETTER ---------- */
  function initNewsletter() {
    const form = $('#newsletterForm');
    form?.addEventListener('submit', (e) => {
      e.preventDefault();
      const input = $('#nl-email');
      if (!input.value) return;
      input.value = '';
      input.placeholder = 'Subscribed — thank you!';
      setTimeout(() => { input.placeholder = 'Your email address'; }, 3000);
    });
  }

  /* ---------- BACK TO TOP ---------- */
  function initBackToTop() {
    const btn = $('#backToTop');
    if (!btn) return;
    window.addEventListener('scroll', () => {
      btn.classList.toggle('is-visible', window.scrollY > 600);
    }, { passive: true });
    btn.addEventListener('click', () => window.scrollTo({ top: 0, behavior: prefersReducedMotion ? 'auto' : 'smooth' }));
  }

})();
