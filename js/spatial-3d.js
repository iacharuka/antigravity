/**
 * ExploringLanka — 2027 Spatial 3D & Cinema Engine
 * Handles: Scroll progress, 3D particle canvas, 3D card tilt + glare,
 * magnetic buttons, 3D interactive Sri Lanka explorer, hero scenes, and cinema modal.
 */

(function () {
  'use strict';

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isTouchOnly = window.matchMedia('(hover: none)').matches;

  /* ─── 1. Scroll Progress Bar ──────────────────────────── */
  function initScrollProgress() {
    const bar = document.getElementById('scroll-progress');
    if (!bar) return;

    let ticking = false;
    function update() {
      const doc = document.documentElement;
      const max = doc.scrollHeight - window.innerHeight;
      const pct = max > 0 ? Math.min(100, Math.max(0, (window.scrollY / max) * 100)) : 0;
      bar.style.width = pct.toFixed(2) + '%';
      ticking = false;
    }

    window.addEventListener('scroll', () => {
      if (!ticking) {
        requestAnimationFrame(update);
        ticking = true;
      }
    }, { passive: true });
    update();
  }

  /* ─── 2. 3D Atmospheric Golden Firefly Canvas ─────────── */
  function initHeroParticles() {
    const canvas = document.getElementById('hero-particles-canvas');
    if (!canvas || prefersReducedMotion) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = 0;
    let height = 0;
    let isVisible = true;
    let mouseX = 0;
    let mouseY = 0;
    let targetMX = 0;
    let targetMY = 0;

    const COUNT = window.innerWidth < 768 ? 28 : 54;
    const particles = [];

    function resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = canvas.clientWidth;
      height = canvas.clientHeight;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function createParticle() {
      const depth = 0.25 + Math.random() * 0.95; // 3D depth factor
      return {
        x: Math.random() * width,
        y: Math.random() * height,
        z: depth,
        vx: (Math.random() - 0.5) * 0.25 * depth,
        vy: (-0.15 - Math.random() * 0.35) * depth,
        r: (1 + Math.random() * 2.2) * depth,
        alpha: 0.2 + Math.random() * 0.65,
        phase: Math.random() * Math.PI * 2,
      };
    }

    resize();
    for (let i = 0; i < COUNT; i++) particles.push(createParticle());
    window.addEventListener('resize', resize);

    const hero = canvas.closest('.hero-2027');
    if (hero) {
      hero.addEventListener('pointermove', (e) => {
        const rect = hero.getBoundingClientRect();
        targetMX = ((e.clientX - rect.left) / rect.width - 0.5) * 32;
        targetMY = ((e.clientY - rect.top) / rect.height - 0.5) * 24;
      }, { passive: true });

      const obs = new IntersectionObserver((entries) => {
        isVisible = entries[0]?.isIntersecting ?? true;
      }, { threshold: 0.05 });
      obs.observe(hero);
    }

    function draw() {
      requestAnimationFrame(draw);
      if (!isVisible || !width || !height) return;

      mouseX += (targetMX - mouseX) * 0.05;
      mouseY += (targetMY - mouseY) * 0.05;

      ctx.clearRect(0, 0, width, height);

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        p.x += p.vx;
        p.y += p.vy;
        p.phase += 0.025;

        if (p.y < -12) { p.y = height + 12; p.x = Math.random() * width; }
        if (p.x < -12) p.x = width + 12;
        if (p.x > width + 12) p.x = -12;

        const px = p.x + mouseX * p.z;
        const py = p.y + mouseY * p.z;
        const twinkle = 0.55 + 0.45 * Math.sin(p.phase);

        ctx.beginPath();
        ctx.arc(px, py, p.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(232, 184, 92, ${(p.alpha * twinkle).toFixed(3)})`;
        ctx.fill();
      }
    }

    requestAnimationFrame(draw);
  }

  /* ─── 3. 3D Card Tilt & Specular Glare ────────────────── */
  function initTiltCards() {
    if (prefersReducedMotion || isTouchOnly) return;

    document.querySelectorAll('[data-tilt-3d]').forEach((card) => {
      const maxTilt = parseFloat(card.dataset.tiltMax || '8');
      let rafId = null;

      card.addEventListener('pointermove', (e) => {
        const rect = card.getBoundingClientRect();
        const x = (e.clientX - rect.left) / rect.width;
        const y = (e.clientY - rect.top) / rect.height;
        const rx = ((0.5 - y) * maxTilt * 2).toFixed(2);
        const ry = ((x - 0.5) * maxTilt * 2).toFixed(2);

        if (rafId) cancelAnimationFrame(rafId);
        rafId = requestAnimationFrame(() => {
          card.style.setProperty('--rx', `${rx}deg`);
          card.style.setProperty('--ry', `${ry}deg`);
          card.style.setProperty('--sc', '1.015');
          card.style.setProperty('--gx', `${(x * 100).toFixed(1)}%`);
          card.style.setProperty('--gy', `${(y * 100).toFixed(1)}%`);
        });
      });

      card.addEventListener('pointerleave', () => {
        if (rafId) cancelAnimationFrame(rafId);
        card.style.setProperty('--rx', '0deg');
        card.style.setProperty('--ry', '0deg');
        card.style.setProperty('--sc', '1');
      });
    });
  }

  /* ─── 4. Magnetic CTA Buttons ─────────────────────────── */
  function initMagneticButtons() {
    if (prefersReducedMotion || isTouchOnly) return;

    document.querySelectorAll('[data-magnetic]').forEach((btn) => {
      btn.addEventListener('pointermove', (e) => {
        const rect = btn.getBoundingClientRect();
        const dx = (e.clientX - (rect.left + rect.width / 2)) * 0.18;
        const dy = (e.clientY - (rect.top + rect.height / 2)) * 0.18;
        btn.style.transform = `translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, 0)`;
      });
      btn.addEventListener('pointerleave', () => {
        btn.style.transform = '';
      });
    });
  }

  /* ─── 5. Hero Cinema Video & Scene Switcher ───────────── */
  function initHeroCinema() {
    const video = document.getElementById('hero-video');
    const posterBg = document.getElementById('hero-poster-bg');
    const toggleBtn = document.getElementById('hero-video-toggle');
    const toggleLabel = document.getElementById('hero-video-toggle-label');
    const sceneLabel = document.getElementById('hero-live-scene');
    const sceneBtns = document.querySelectorAll('.hero-scene-btn');

    if (video && toggleBtn) {
      toggleBtn.addEventListener('click', () => {
        if (video.paused) {
          video.play().catch(() => {});
          if (toggleLabel) toggleLabel.textContent = 'Pause Reel';
        } else {
          video.pause();
          if (toggleLabel) toggleLabel.textContent = 'Play Reel';
        }
      });
    }

    sceneBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        sceneBtns.forEach((b) => b.classList.remove('is-active'));
        btn.classList.add('is-active');

        const src = btn.dataset.video;
        const poster = btn.dataset.poster;
        const label = btn.dataset.label;

        if (sceneLabel && label) sceneLabel.textContent = label;
        if (posterBg && poster) posterBg.src = poster;
        if (video && src) {
          video.style.opacity = '0.35';
          setTimeout(() => {
            if (poster) video.poster = poster;
            video.src = src;
            video.load();
            video.play().catch(() => {});
            video.style.opacity = '1';
            if (toggleLabel) toggleLabel.textContent = 'Pause Reel';
          }, 180);
        }
      });
    });

    // Quick-Planner Glass Dock
    let dockGuests = 2;
    const dockGuestsEl = document.getElementById('dock-guests-count');
    const dockMinus = document.getElementById('dock-guests-minus');
    const dockPlus = document.getElementById('dock-guests-plus');
    const dockSubmit = document.getElementById('dock-plan-btn');

    dockMinus?.addEventListener('click', () => {
      dockGuests = Math.max(1, dockGuests - 1);
      if (dockGuestsEl) dockGuestsEl.textContent = String(dockGuests);
    });
    dockPlus?.addEventListener('click', () => {
      dockGuests = Math.min(16, dockGuests + 1);
      if (dockGuestsEl) dockGuestsEl.textContent = String(dockGuests);
    });

    dockSubmit?.addEventListener('click', () => {
      const dest = document.getElementById('dock-destination')?.value || 'Custom Sri Lanka Journey';
      const style = document.getElementById('dock-style')?.value || 'Private Luxury';

      // Sync guest count into Booking Modal if present
      const adultsSpan = document.getElementById('adults-count');
      if (adultsSpan) adultsSpan.textContent = String(dockGuests);
      const notes = document.getElementById('booking-notes');
      if (notes && !notes.value) {
        notes.value = `Preferred style: ${style} for ${dockGuests} guests.`;
      }

      if (typeof window.openBookingModal === 'function') {
        window.openBookingModal(`${dest} (${style})`);
      }
    });
  }

  /* ─── 6. Interactive 3D Sri Lanka Spatial Island Explorer ─ */
  const ISLAND_SPOTS = {
    sigiriya: {
      name: 'Sigiriya Lion Rock',
      gps: '7.9570° N · 80.7603° E',
      elevation: '349m Monolith',
      drive: '3.5 hrs from Colombo',
      image: 'assets/images/cinema/sigiriya-cinema.webp',
      desc: 'Rise above emerald mist at dawn onto King Kashyapa’s 5th-century sky citadel, water gardens, and ancient fresco galleries.',
      tags: ['UNESCO Heritage', 'Sunrise Ascent', 'Private Naturalist'],
      tour: 'Cultural Triangle Discovery',
      href: 'tour-cultural-triangle.html',
      video: 'assets/videos/sigiriya-film.mp4',
    },
    kandy: {
      name: 'Kandy Sacred Highlands',
      gps: '7.2906° N · 80.6337° E',
      elevation: '500m Hill Basin',
      drive: '3 hrs from Colombo',
      image: 'assets/images/destinations/kandy.webp',
      desc: 'Sri Lanka’s royal cultural capital — twilight drumming at the Temple of the Sacred Tooth Relic, misty lakefronts, and botanical gardens.',
      tags: ['Royal Capital', 'Kandyan Arts', 'Spice Estates'],
      tour: 'Cultural Triangle Discovery',
      href: 'tour-cultural-triangle.html',
      video: 'assets/videos/hero-reel.mp4',
    },
    ella: {
      name: 'Ella & Nine Arch Bridge',
      gps: '6.8667° N · 81.0466° E',
      elevation: '1,041m Cloud Ridge',
      drive: 'Scenic Blue Train',
      image: 'assets/images/cinema/ella-cinema.webp',
      desc: 'Glide across colonial stone viaducts wrapped in velvet tea slopes, hike Little Adam’s Peak, and dine overlooking mountain waterfalls.',
      tags: ['First-Class Train', 'Tea Estates', 'Mist Peaks'],
      tour: 'Ella Highlands & Train Journey',
      href: 'tour-ella-train.html',
      video: 'assets/videos/ella-film.mp4',
    },
    yala: {
      name: 'Yala National Park',
      gps: '6.3728° N · 81.5169° E',
      elevation: 'Coastal Savannah',
      drive: '4.5 hrs via Southern Expressway',
      image: 'assets/images/cinema/yala-cinema.webp',
      desc: 'Track wild Sri Lankan leopards, sloth bears, and tusker herds at golden hour in a custom 4×4 safari jeep with an expert naturalist.',
      tags: ['Leopard Territory', 'Private 4×4 Jeep', 'Golden Hour Drive'],
      tour: 'Sigiriya & Yala Safari Escape',
      href: 'tour-details.html',
      video: 'assets/videos/yala-film.mp4',
    },
    mirissa: {
      name: 'Mirissa Crescent Coast',
      gps: '5.9483° N · 80.4716° E',
      elevation: 'Indian Ocean Bay',
      drive: '2.5 hrs from Colombo',
      image: 'assets/images/cinema/mirissa-cinema.webp',
      desc: 'Private dawn catamaran expeditions for blue whales, palm-crowned headlands at Coconut Tree Hill, and golden barefoot sunsets.',
      tags: ['Blue Whales', 'Coconut Tree Hill', 'Boutique Villas'],
      tour: 'South Coast Beach Bliss',
      href: 'tour-south-coast.html',
      video: 'assets/videos/mirissa-film.mp4',
    },
    galle: {
      name: 'Galle Dutch Fort',
      gps: '6.0267° N · 80.2170° E',
      elevation: '16th-Century Bastion',
      drive: '2 hrs via Southern Expressway',
      image: 'assets/images/destinations/galle.webp',
      desc: 'Cobblestone ramparts overlooking turquoise surf, artisan galleries, Dutch-era courtyards, and sunset walks by the white lighthouse.',
      tags: ['UNESCO Ramparts', 'Luxury Heritage', 'Ocean Sunsets'],
      tour: 'South Coast Beach Bliss',
      href: 'tour-south-coast.html',
      video: 'assets/videos/mirissa-film.mp4',
    },
  };

  function initIsland3D() {
    const board = document.getElementById('island-3d-board');
    const stage = document.getElementById('island-3d-stage');
    const pins = document.querySelectorAll('.island-pin');
    const tabs = document.querySelectorAll('.inspector-tab');
    const orbitBtn = document.getElementById('island-orbit-toggle');
    if (!board || !pins.length) return;

    const imgEl = document.getElementById('inspector-img');
    const gpsEl = document.getElementById('inspector-gps');
    const elevEl = document.getElementById('inspector-elev');
    const driveEl = document.getElementById('inspector-drive');
    const titleEl = document.getElementById('inspector-title');
    const descEl = document.getElementById('inspector-desc');
    const tagsEl = document.getElementById('inspector-tags');
    const exploreEl = document.getElementById('inspector-explore');
    const bookEl = document.getElementById('inspector-book');
    const watchEl = document.getElementById('inspector-watch');

    const SPOT_TILTS = {
      sigiriya: [18, -4],
      kandy:    [14, 4],
      ella:     [11, -10],
      yala:     [9, -15],
      mirissa:  [6, 6],
      galle:    [8, 13],
    };

    let currentKey = 'sigiriya';
    let autoOrbit = !prefersReducedMotion;
    let orbitAngle = 0;

    function selectSpot(key, fromUser = false) {
      const data = ISLAND_SPOTS[key];
      if (!data) return;
      currentKey = key;

      pins.forEach((p) => p.classList.toggle('is-active', p.dataset.spot === key));
      tabs.forEach((t) => t.classList.toggle('is-active', t.dataset.spot === key));

      if (fromUser && isTouchOnly && !prefersReducedMotion && SPOT_TILTS[key]) {
        autoOrbit = false;
        if (orbitBtn) orbitBtn.textContent = 'Auto-Orbit: Paused';
        board.style.setProperty('--map-rx', `${SPOT_TILTS[key][0]}deg`);
        board.style.setProperty('--map-ry', `${SPOT_TILTS[key][1]}deg`);
      }

      if (imgEl) {
        imgEl.style.opacity = '0.4';
        setTimeout(() => {
          imgEl.src = data.image;
          imgEl.alt = data.name;
          imgEl.style.opacity = '1';
        }, 120);
      }
      if (gpsEl) gpsEl.textContent = data.gps;
      if (elevEl) elevEl.textContent = data.elevation;
      if (driveEl) driveEl.textContent = data.drive;
      if (titleEl) titleEl.textContent = data.name;
      if (descEl) descEl.textContent = data.desc;
      if (tagsEl) {
        tagsEl.innerHTML = data.tags.map((tag) => `<span class="inspector-chip">${tag}</span>`).join('');
      }
      if (exploreEl) exploreEl.href = data.href;
      if (bookEl) bookEl.dataset.openBooking = data.tour;
      if (watchEl) watchEl.dataset.cinemaSpot = key;
    }

    pins.forEach((pin) => {
      pin.addEventListener('click', () => selectSpot(pin.dataset.spot, true));
      pin.addEventListener('mouseenter', () => selectSpot(pin.dataset.spot, false));
    });

    tabs.forEach((tab) => {
      tab.addEventListener('click', () => selectSpot(tab.dataset.spot, true));
    });

    watchEl?.addEventListener('click', () => {
      const data = ISLAND_SPOTS[currentKey];
      if (data && typeof window.openCinemaModal === 'function') {
        window.openCinemaModal(data.video, data.image, data.name, data.gps, data.desc, data.tour);
      }
    });

    // Interactive 3D mouse tilt + gentle auto-orbit
    let isPointerInside = false;
    if (stage && !isTouchOnly && !prefersReducedMotion) {
      stage.addEventListener('pointerenter', () => { isPointerInside = true; });
      stage.addEventListener('pointerleave', () => {
        isPointerInside = false;
        board.style.setProperty('--map-rx', '16deg');
        board.style.setProperty('--map-ry', '-8deg');
      });
      stage.addEventListener('pointermove', (e) => {
        const rect = board.getBoundingClientRect();
        const nx = (e.clientX - rect.left) / rect.width - 0.5;
        const ny = (e.clientY - rect.top) / rect.height - 0.5;
        const rx = (14 - ny * 20).toFixed(2);
        const ry = (nx * 22).toFixed(2);
        board.style.setProperty('--map-rx', `${rx}deg`);
        board.style.setProperty('--map-ry', `${ry}deg`);
      });
    }

    orbitBtn?.addEventListener('click', () => {
      autoOrbit = !autoOrbit;
      orbitBtn.textContent = autoOrbit ? 'Auto-Orbit: On' : 'Auto-Orbit: Paused';
    });

    function animateOrbit() {
      if (autoOrbit && !isPointerInside && !prefersReducedMotion) {
        orbitAngle += 0.014;
        const rx = (15 + Math.sin(orbitAngle * 0.7) * 4).toFixed(2);
        const ry = (Math.cos(orbitAngle) * 9).toFixed(2);
        board.style.setProperty('--map-rx', `${rx}deg`);
        board.style.setProperty('--map-ry', `${ry}deg`);
      }
      requestAnimationFrame(animateOrbit);
    }
    if (!prefersReducedMotion) requestAnimationFrame(animateOrbit);

    selectSpot('sigiriya');
  }

  /* ─── 7. Cinema Film Reels & Theater Modal ────────────── */
  function initCinemaReels() {
    const cards = document.querySelectorAll('.cinema-card');
    const modal = document.getElementById('cinema-modal');
    const modalVideo = document.getElementById('cinema-modal-video');
    const modalTitle = document.getElementById('cinema-modal-title');
    const modalSub = document.getElementById('cinema-modal-sub');
    const modalBook = document.getElementById('cinema-modal-book');
    const closeBtn = document.getElementById('cinema-modal-close');

    window.openCinemaModal = function (videoSrc, poster, title, gps, desc, tourName) {
      if (!modal || !modalVideo) return;
      if (poster) modalVideo.poster = poster;
      modalVideo.src = videoSrc;
      modalVideo.load();
      modalVideo.play().catch(() => {});
      if (modalTitle) modalTitle.textContent = title || 'Sri Lanka Cinema';
      if (modalSub) modalSub.textContent = `${gps ? gps + ' — ' : ''}${desc || ''}`;
      if (modalBook) {
        modalBook.onclick = () => {
          closeCinemaModal();
          if (typeof window.openBookingModal === 'function') {
            window.openBookingModal(tourName || title);
          }
        };
      }
      modal.classList.add('is-open');
      modal.setAttribute('aria-hidden', 'false');
      document.body.style.overflow = 'hidden';
    };

    function closeCinemaModal() {
      if (!modal) return;
      modal.classList.remove('is-open');
      modal.setAttribute('aria-hidden', 'true');
      document.body.style.overflow = '';
      if (modalVideo) {
        modalVideo.pause();
        modalVideo.removeAttribute('src');
        modalVideo.load();
      }
    }

    cards.forEach((card) => {
      const vid = card.querySelector('video');
      if (vid && !isTouchOnly) {
        card.addEventListener('pointerenter', () => {
          vid.play().catch(() => {});
        });
        card.addEventListener('pointerleave', () => {
          vid.pause();
        });
      }

      card.addEventListener('click', () => {
        window.openCinemaModal(
          card.dataset.video,
          card.dataset.poster,
          card.dataset.title,
          card.dataset.gps,
          card.dataset.desc,
          card.dataset.tour
        );
      });
    });

    closeBtn?.addEventListener('click', closeCinemaModal);
    modal?.addEventListener('click', (e) => {
      if (e.target === modal) closeCinemaModal();
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && modal?.classList.contains('is-open')) closeCinemaModal();
    });
  }

  /* ─── 8. Mobile Carousel Scroll Dots ──────────────────── */
  function initMobileCarouselDots() {
    const configs = [
      { trackSel: '.cinema-grid', dotsId: 'cinema-mobile-dots' },
      { trackSel: '.tours-shelf', dotsId: 'tours-mobile-dots' },
    ];

    configs.forEach(({ trackSel, dotsId }) => {
      const track = document.querySelector(trackSel);
      const dotsWrap = document.getElementById(dotsId);
      if (!track || !dotsWrap) return;

      const items = Array.from(track.children);
      if (!items.length) return;

      dotsWrap.innerHTML = items.map((_, i) =>
        `<button type="button" class="mobile-carousel-dot${i === 0 ? ' is-active' : ''}" aria-label="Slide ${i + 1}"></button>`
      ).join('');

      const dots = Array.from(dotsWrap.querySelectorAll('.mobile-carousel-dot'));

      dots.forEach((dot, i) => {
        dot.addEventListener('click', () => {
          items[i].scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
        });
      });

      let scrollTimer = null;
      track.addEventListener('scroll', () => {
        if (scrollTimer) return;
        scrollTimer = requestAnimationFrame(() => {
          const trackCenter = track.scrollLeft + track.clientWidth / 2;
          let bestIdx = 0;
          let bestDist = Infinity;
          items.forEach((item, i) => {
            const itemCenter = item.offsetLeft + item.offsetWidth / 2;
            const dist = Math.abs(itemCenter - trackCenter);
            if (dist < bestDist) {
              bestDist = dist;
              bestIdx = i;
            }
          });
          dots.forEach((d, i) => d.classList.toggle('is-active', i === bestIdx));
          scrollTimer = null;
        });
      }, { passive: true });
    });
  }

  /* ─── Boot ────────────────────────────────────────────── */
  function boot2027() {
    initScrollProgress();
    initHeroParticles();
    initTiltCards();
    initMagneticButtons();
    initHeroCinema();
    initIsland3D();
    initCinemaReels();
    initMobileCarouselDots();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot2027);
  } else {
    boot2027();
  }
})();
