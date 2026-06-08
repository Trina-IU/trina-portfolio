/* ============================================================
   TRINA MARBELLA — Graffico-Style Portfolio JS
   ============================================================ */

document.addEventListener('DOMContentLoaded', () => {

  // ========== PARTICLES ==========
  const particleContainer = document.getElementById('heroParticles');
  if (particleContainer) {
    for (let i = 0; i < 30; i++) {
      const p = document.createElement('div');
      p.classList.add('particle');
      p.style.left = Math.random() * 100 + '%';
      p.style.top = Math.random() * 100 + '%';
      p.style.animationDelay = Math.random() * 4 + 's';
      p.style.animationDuration = (3 + Math.random() * 3) + 's';
      p.style.width = p.style.height = (2 + Math.random() * 3) + 'px';
      particleContainer.appendChild(p);
    }
  }

  // ========== NAVBAR SCROLL ==========
  const navbar = document.getElementById('navbar');
  window.addEventListener('scroll', () => {
    navbar.classList.toggle('scrolled', window.scrollY > 60);
  }, { passive: true });

  // ========== ACTIVE NAV ==========
  const sections = document.querySelectorAll('section[id]');
  const navLinks = document.querySelectorAll('.nav-link');

  const navObs = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const id = entry.target.getAttribute('id');
        navLinks.forEach(link => {
          link.classList.toggle('active', link.getAttribute('href') === '#' + id);
        });
      }
    });
  }, { threshold: 0.2, rootMargin: '-80px 0px -50% 0px' });

  sections.forEach(s => navObs.observe(s));

  // ========== HAMBURGER ==========
  const hamburger = document.getElementById('hamburger');
  const navLinksEl = document.getElementById('navLinks');

  if (hamburger) {
    hamburger.addEventListener('click', () => {
      hamburger.classList.toggle('active');
      navLinksEl.classList.toggle('open');
      document.body.style.overflow = navLinksEl.classList.contains('open') ? 'hidden' : '';
    });

    navLinksEl.querySelectorAll('.nav-link').forEach(link => {
      link.addEventListener('click', () => {
        hamburger.classList.remove('active');
        navLinksEl.classList.remove('open');
        document.body.style.overflow = '';
      });
    });
  }

  // ========== SCROLL ANIMATIONS ==========
  const animEls = document.querySelectorAll('[data-anim]');

  const animObs = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        animObs.unobserve(entry.target);
      }
    });
  }, { threshold: 0.1, rootMargin: '0px 0px -40px 0px' });

  animEls.forEach(el => animObs.observe(el));

  // ========== CONTACT FORM ==========
  const contactForm = document.getElementById('contactForm');
  const formStatus = document.getElementById('formStatus');

  const setFormStatus = (message, type) => {
    if (!formStatus) return;
    formStatus.textContent = message;
    formStatus.classList.remove('is-success', 'is-error');
    if (type) formStatus.classList.add(type === 'success' ? 'is-success' : 'is-error');
    formStatus.hidden = !message;
  };

  if (contactForm) {
    contactForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const btn = document.getElementById('submitBtn');
      const span = btn.querySelector('span');
      const orig = span.textContent;

      const payload = {
        name: document.getElementById('cName').value.trim(),
        email: document.getElementById('cEmail').value.trim(),
        message: document.getElementById('cMsg').value.trim()
      };

      span.textContent = 'Sending...';
      btn.style.pointerEvents = 'none';
      setFormStatus('', null);

      try {
        const emailRes = await fetch('https://formsubmit.co/ajax/trinamarbella20@gmail.com', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Accept': 'application/json'
          },
          body: JSON.stringify({
            name: payload.name,
            email: payload.email,
            message: payload.message,
            _subject: `Portfolio message from ${payload.name}`,
            _replyto: payload.email,
            _captcha: 'false',
            _template: 'table'
          })
        });

        if (!emailRes.ok) {
          throw new Error('Could not send. Email trinamarbella20@gmail.com or Viber 0976 344 4036.');
        }

        const successMsg = 'Message sent to my email!';

        span.textContent = '✓ Sent!';
        btn.style.background = '#22c55e';
        setFormStatus(successMsg, 'success');
        contactForm.reset();

        setTimeout(() => {
          span.textContent = orig;
          btn.style.background = '';
          btn.style.pointerEvents = '';
        }, 3000);
      } catch (err) {
        span.textContent = orig;
        btn.style.pointerEvents = '';
        setFormStatus(
          err.message || 'Could not send. Email trinamarbella20@gmail.com or Viber 0976 344 4036.',
          'error'
        );
      }
    });
  }

  // ========== FLOATING LIVE DEMO PLAYER ==========
  const demoPlayer = document.getElementById('demoPlayer');
  const demoPlayerVideo = document.getElementById('demoPlayerVideo');
  const demoPlayerTitle = document.getElementById('demoPlayerTitle');
  const demoPlayerPlay = document.getElementById('demoPlayerPlay');
  const demoPlayerDrag = document.getElementById('demoPlayerDrag');
  const demoPlayerResize = document.getElementById('demoPlayerResize');
  const demoPlayerClose = document.getElementById('demoPlayerClose');
  const demoPlayerMinimize = document.getElementById('demoPlayerMinimize');
  const demoPlayerMaximize = document.getElementById('demoPlayerMaximize');
  const demoPlayerTabs = document.getElementById('demoPlayerTabs');
  const demoPlayerError = document.getElementById('demoPlayerError');
  const demoPlayerBody = document.getElementById('demoPlayerBody');
  const demoPlayerBackdrop = document.getElementById('demoPlayerBackdrop');

  if (demoPlayer && demoPlayerVideo) {
    let pinned = false;
    let hideTimer = null;
    let currentSrc = '';
    let loadToken = 0;
    let activeDemos = [];
    let activeTab = 0;
    let userPositioned = false;
    let dragState = null;
    let resizeState = null;
    let savedBounds = null;
    const FULLSCREEN_PAD = 20;

    const applyFullscreen = () => {
      demoPlayer.style.width = (window.innerWidth - FULLSCREEN_PAD * 2) + 'px';
      demoPlayer.style.height = (window.innerHeight - FULLSCREEN_PAD * 2) + 'px';
      demoPlayer.style.left = FULLSCREEN_PAD + 'px';
      demoPlayer.style.top = FULLSCREEN_PAD + 'px';
    };

    const setMaximizeIcon = (isFullscreen) => {
      if (!demoPlayerMaximize) return;
      demoPlayerMaximize.innerHTML = isFullscreen ? '&#9633;' : '&#9634;';
      demoPlayerMaximize.setAttribute('aria-label', isFullscreen ? 'Restore size' : 'Full screen');
      demoPlayerMaximize.classList.toggle('is-restored', isFullscreen);
    };

    const clamp = (val, min, max) => Math.min(Math.max(val, min), max);

    const parseDemos = (showcase) => {
      const raw = showcase?.dataset.demo || '';
      const labels = (showcase?.dataset.demoLabels || '')
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);
      const posters = (showcase?.dataset.demoPosters || '')
        .split(',')
        .map((s) => s.trim());

      return raw
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean)
        .map((src, i) => ({
          src,
          label: labels[i] || `Part ${i + 1}`,
          poster: posters[i] || ''
        }));
    };

    const applyPoster = (poster) => {
      if (!demoPlayerBody || !demoPlayerBackdrop) return;

      if (poster) {
        demoPlayerBackdrop.style.background = `url("${poster}") center / cover no-repeat`;
        demoPlayerBody.classList.add('has-poster');
        demoPlayerVideo.poster = poster;
      } else {
        demoPlayerBackdrop.style.background = '';
        demoPlayerBody.classList.remove('has-poster');
        demoPlayerVideo.removeAttribute('poster');
      }
    };

    const showVideoError = (message) => {
      demoPlayer.classList.add('has-error');
      demoPlayerError.hidden = false;
      demoPlayerError.querySelector('p').textContent = message;
      demoPlayerPlay.style.display = 'none';
    };

    const clearVideoError = () => {
      demoPlayer.classList.remove('has-error');
      demoPlayerError.hidden = true;
      demoPlayerPlay.style.display = '';
    };

    const resetPlayback = () => {
      demoPlayerVideo.pause();
      demoPlayerVideo.currentTime = 0;
      demoPlayer.classList.remove('is-playing');
    };

    const renderTabs = () => {
      if (!demoPlayerTabs) return;
      demoPlayerTabs.innerHTML = '';

      if (activeDemos.length <= 1) {
        demoPlayerTabs.hidden = true;
        return;
      }

      demoPlayerTabs.hidden = false;
      activeDemos.forEach((demo, index) => {
        const tab = document.createElement('button');
        tab.type = 'button';
        tab.className = 'demo-player-tab' + (index === activeTab ? ' active' : '');
        tab.textContent = demo.label;
        tab.addEventListener('click', () => {
          activeTab = index;
          loadVideo(activeDemos[index].src, true);
          renderTabs();
        });
        demoPlayerTabs.appendChild(tab);
      });
    };

    const playCurrentVideo = () => {
      if (!currentSrc || demoPlayer.classList.contains('has-error')) return;

      demoPlayerVideo.preload = 'auto';

      const attemptPlay = () => {
        demoPlayerVideo.play().catch(() => {
          showVideoError('Video could not play. Try again or check your connection.');
        });
      };

      if (demoPlayerVideo.readyState >= 2) {
        attemptPlay();
      } else {
        demoPlayerVideo.addEventListener('canplay', attemptPlay, { once: true });
        demoPlayerVideo.load();
      }
    };

    const loadVideo = (src, force = false) => {
      if (!src) {
        showVideoError('No demo video added yet.');
        return;
      }
      if (!force && currentSrc === src) return;

      resetPlayback();
      clearVideoError();
      currentSrc = src;
      const token = ++loadToken;
      applyPoster(activeDemos[activeTab]?.poster || '');
      demoPlayerVideo.preload = 'none';
      demoPlayerVideo.src = src;
      demoPlayerVideo.load();

      demoPlayerVideo.addEventListener('loadedmetadata', () => {
        if (token === loadToken) clearVideoError();
      }, { once: true });
    };

    const positionNearButton = (rect) => {
      if (userPositioned) return;
      demoPlayer.classList.add('visible');
      const width = demoPlayer.offsetWidth;
      const height = demoPlayer.offsetHeight;
      let left = rect.right + 16;
      let top = rect.top - 20;

      if (left + width > window.innerWidth - 16) {
        left = rect.left - width - 16;
      }
      if (top + height > window.innerHeight - 16) {
        top = window.innerHeight - height - 16;
      }
      top = clamp(top, 16, window.innerHeight - height - 16);
      left = clamp(left, 16, window.innerWidth - width - 16);

      demoPlayer.style.left = left + 'px';
      demoPlayer.style.top = top + 'px';
    };

    const showPlayer = (demos, title, anchorRect, theme) => {
      activeDemos = demos;
      activeTab = 0;
      demoPlayerTitle.textContent = title || 'Project Demo';
      if (theme) {
        demoPlayer.dataset.theme = theme;
      } else {
        delete demoPlayer.dataset.theme;
      }
      renderTabs();

      if (!demos.length) {
        showVideoError('No demo video added yet.');
        demoPlayerVideo.removeAttribute('src');
        currentSrc = '';
      } else {
        loadVideo(demos[0].src, true);
      }

      demoPlayer.classList.remove('is-minimized');
      if (anchorRect) positionNearButton(anchorRect);
      demoPlayer.classList.add('visible');
      demoPlayer.setAttribute('aria-hidden', 'false');
    };

    const hidePlayer = () => {
      if (pinned) return;
      demoPlayer.classList.remove('visible');
      demoPlayer.setAttribute('aria-hidden', 'true');
      resetPlayback();
    };

    const scheduleHide = () => {
      clearTimeout(hideTimer);
      hideTimer = setTimeout(hidePlayer, 450);
    };

    const cancelHide = () => clearTimeout(hideTimer);

    document.querySelectorAll('.btn-live-demo').forEach((btn) => {
      const showcase = btn.closest('.project-showcase');
      const title = showcase?.querySelector('.project-info h3')?.textContent?.trim();

      btn.addEventListener('mouseenter', () => {
        cancelHide();
        showPlayer(parseDemos(showcase), title, btn.getBoundingClientRect(), showcase?.dataset.demoTheme);
      });

      btn.addEventListener('mouseleave', scheduleHide);

      btn.addEventListener('click', (e) => {
        e.preventDefault();
        pinned = true;
        cancelHide();
        showPlayer(parseDemos(showcase), title, btn.getBoundingClientRect(), showcase?.dataset.demoTheme);
      });
    });

    demoPlayer.addEventListener('mouseenter', cancelHide);
    demoPlayer.addEventListener('mouseleave', () => {
      if (!pinned) scheduleHide();
    });

    demoPlayerPlay.addEventListener('click', () => {
      playCurrentVideo();
    });

    demoPlayerVideo.addEventListener('loadeddata', clearVideoError);

    demoPlayerVideo.addEventListener('error', () => {
      if (!currentSrc) return;

      const err = demoPlayerVideo.error;
      // Ignore aborted loads (hover/tab switch/close)
      if (err && err.code === MediaError.MEDIA_ERR_ABORTED) return;

      const ext = currentSrc.split('.').pop()?.toLowerCase();
      if (ext === 'mkv' || ext === 'avi' || ext === 'mov') {
        showVideoError(`${ext.toUpperCase()} format is not supported. Save as MP4 (H.264).`);
      } else {
        showVideoError('Video could not load. Check the file path and format.');
      }
    });

    demoPlayerVideo.addEventListener('play', () => {
      demoPlayer.classList.add('is-playing');
    });

    demoPlayerVideo.addEventListener('pause', () => {
      demoPlayer.classList.remove('is-playing');
    });

    demoPlayerVideo.addEventListener('ended', () => {
      demoPlayer.classList.remove('is-playing');
    });

    demoPlayerVideo.addEventListener('click', () => {
      if (demoPlayer.classList.contains('has-error')) return;
      if (demoPlayerVideo.paused) {
        playCurrentVideo();
      } else {
        demoPlayerVideo.pause();
      }
    });

    demoPlayerClose.addEventListener('click', (e) => {
      e.stopPropagation();
      pinned = false;
      userPositioned = false;
      savedBounds = null;
      activeDemos = [];
      activeTab = 0;
      setMaximizeIcon(false);
      demoPlayer.classList.remove('visible', 'is-playing', 'is-minimized', 'is-maximized', 'has-error');
      demoPlayer.setAttribute('aria-hidden', 'true');
      demoPlayer.style.width = '';
      demoPlayer.style.height = '';
      demoPlayer.style.left = '';
      demoPlayer.style.top = '';
      loadToken++;
      currentSrc = '';
      demoPlayerVideo.removeAttribute('src');
      demoPlayerVideo.removeAttribute('poster');
      demoPlayerVideo.preload = 'none';
      clearVideoError();
      applyPoster('');
      delete demoPlayer.dataset.theme;
      if (demoPlayerTabs) {
        demoPlayerTabs.innerHTML = '';
        demoPlayerTabs.hidden = true;
      }
    });

    demoPlayerMinimize.addEventListener('click', (e) => {
      e.stopPropagation();
      demoPlayer.classList.toggle('is-minimized');
      if (!demoPlayer.classList.contains('is-minimized')) {
        demoPlayer.classList.remove('is-maximized');
        setMaximizeIcon(false);
      }
    });

    demoPlayerMaximize.addEventListener('click', (e) => {
      e.stopPropagation();

      if (demoPlayer.classList.contains('is-maximized')) {
        demoPlayer.classList.remove('is-maximized');
        if (savedBounds) {
          demoPlayer.style.width = savedBounds.width;
          demoPlayer.style.height = savedBounds.height;
          demoPlayer.style.left = savedBounds.left;
          demoPlayer.style.top = savedBounds.top;
        } else {
          demoPlayer.style.width = '';
          demoPlayer.style.height = '';
        }
        setMaximizeIcon(false);
        return;
      }

      savedBounds = {
        width: demoPlayer.offsetWidth + 'px',
        height: demoPlayer.offsetHeight + 'px',
        left: demoPlayer.offsetLeft + 'px',
        top: demoPlayer.offsetTop + 'px'
      };

      demoPlayer.classList.add('is-maximized');
      demoPlayer.classList.remove('is-minimized');
      applyFullscreen();
      setMaximizeIcon(true);
    });

    window.addEventListener('resize', () => {
      if (demoPlayer.classList.contains('is-maximized')) {
        applyFullscreen();
      }
    });

    demoPlayerDrag.addEventListener('mousedown', (e) => {
      if (e.target.closest('.demo-player-winbtn')) return;
      e.preventDefault();
      dragState = {
        x: e.clientX,
        y: e.clientY,
        left: demoPlayer.offsetLeft,
        top: demoPlayer.offsetTop
      };
      userPositioned = true;
    });

    demoPlayerResize.addEventListener('mousedown', (e) => {
      e.preventDefault();
      e.stopPropagation();
      resizeState = {
        x: e.clientX,
        y: e.clientY,
        width: demoPlayer.offsetWidth,
        height: demoPlayer.offsetHeight
      };
      if (demoPlayer.classList.contains('is-maximized')) {
        demoPlayer.classList.remove('is-maximized');
        setMaximizeIcon(false);
        savedBounds = null;
      }
    });

    document.addEventListener('mousemove', (e) => {
      if (dragState) {
        const left = dragState.left + e.clientX - dragState.x;
        const top = dragState.top + e.clientY - dragState.y;
        demoPlayer.style.left = clamp(left, 0, window.innerWidth - demoPlayer.offsetWidth) + 'px';
        demoPlayer.style.top = clamp(top, 0, window.innerHeight - demoPlayer.offsetHeight) + 'px';
      }

      if (resizeState) {
        const width = clamp(resizeState.width + e.clientX - resizeState.x, 260, window.innerWidth * 0.92);
        const height = clamp(resizeState.height + e.clientY - resizeState.y, 180, window.innerHeight * 0.85);
        demoPlayer.style.width = width + 'px';
        demoPlayer.style.height = height + 'px';
      }
    });

    document.addEventListener('mouseup', () => {
      dragState = null;
      resizeState = null;
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && demoPlayer.classList.contains('visible')) {
        demoPlayerClose.click();
      }
    });
  }

  // ========== SMOOTH SCROLL ==========
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
      const href = this.getAttribute('href');
      if (href === '#') return;
      e.preventDefault();
      const target = document.querySelector(href);
      if (target) {
        window.scrollTo({
          top: target.getBoundingClientRect().top + window.scrollY - 80,
          behavior: 'smooth'
        });
      }
    });
  });

  // ========== GSAP ==========
  if (typeof gsap !== 'undefined' && typeof ScrollTrigger !== 'undefined') {
    gsap.registerPlugin(ScrollTrigger);

    // Hero entrance
    const heroEls = document.querySelectorAll('[data-anim="hero"]');
    gsap.fromTo(heroEls,
      { opacity: 0, y: 50 },
      { opacity: 1, y: 0, duration: 1, stagger: 0.15, ease: 'power3.out', delay: 0.3 }
    );

    // About photo
    gsap.fromTo('.about-photo',
      { opacity: 0, x: -60, rotate: -2 },
      {
        opacity: 1, x: 0, rotate: 0, duration: 1, ease: 'power3.out',
        scrollTrigger: { trigger: '.about-grid', start: 'top 75%', once: true }
      }
    );

    // Service cards
    gsap.fromTo('.service-card',
      { opacity: 0, y: 40 },
      {
        opacity: 1, y: 0, duration: 0.7, stagger: 0.1, ease: 'power2.out',
        scrollTrigger: { trigger: '.services-grid', start: 'top 80%', once: true }
      }
    );

    // Results
    gsap.fromTo('.result-item',
      { opacity: 0, y: 30, scale: 0.9 },
      {
        opacity: 1, y: 0, scale: 1, duration: 0.6, stagger: 0.12, ease: 'back.out(1.7)',
        scrollTrigger: { trigger: '.results-grid', start: 'top 85%', once: true }
      }
    );

    // Project showcases
    document.querySelectorAll('.project-showcase').forEach((el) => {
      const isReverse = el.classList.contains('reverse');
      gsap.fromTo(el.querySelector('.project-visual'),
        { opacity: 0, x: isReverse ? 80 : -80 },
        {
          opacity: 1, x: 0, duration: 1, ease: 'power3.out',
          scrollTrigger: { trigger: el, start: 'top 75%', once: true }
        }
      );
      gsap.fromTo(el.querySelector('.project-info'),
        { opacity: 0, x: isReverse ? -80 : 80 },
        {
          opacity: 1, x: 0, duration: 1, ease: 'power3.out',
          scrollTrigger: { trigger: el, start: 'top 75%', once: true }
        }
      );
    });

    // Tech pills
    gsap.fromTo('.tech-pill',
      { opacity: 0, y: 20 },
      {
        opacity: 1, y: 0, duration: 0.5, stagger: 0.06, ease: 'power2.out',
        scrollTrigger: { trigger: '.tech-grid', start: 'top 80%', once: true }
      }
    );

    // Contact
    gsap.fromTo('.contact-form',
      { opacity: 0, y: 40 },
      {
        opacity: 1, y: 0, duration: 0.8, ease: 'power2.out',
        scrollTrigger: { trigger: '.contact-form', start: 'top 85%', once: true }
      }
    );

    // Scan beam glow
    gsap.to('.scan-beam', {
      boxShadow: '0 0 14px rgba(200, 55, 45, 0.9)',
      repeat: -1, yoyo: true, duration: 1, ease: 'power1.inOut'
    });

    // Badge float
    gsap.to('.badge-float', {
      y: -6, repeat: -1, yoyo: true, duration: 2, ease: 'power1.inOut'
    });
  }

});
