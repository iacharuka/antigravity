/**
 * ExploringLanka — Ultra-Luxury Editorial Motion & Atlas Engine
 */

(function () {
  'use strict';

  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isTouchOnly = window.matchMedia('(hover: none)').matches;

  /* ─── 1. Scroll Progress Beam & Subtle Parallax ───────── */
  function initScrollAndParallax() {
    const bar = document.getElementById('scroll-progress');
    const parallaxEls = Array.from(document.querySelectorAll('[data-parallax]'));
    let ticking = false;

    function update() {
      if (bar) {
        const max = document.documentElement.scrollHeight - window.innerHeight;
        const pct = max > 0 ? Math.min(100, Math.max(0, (window.scrollY / max) * 100)) : 0;
        bar.style.width = pct.toFixed(2) + '%';
      }

      if (!prefersReduced && !isTouchOnly && parallaxEls.length) {
        const vh = window.innerHeight;
        parallaxEls.forEach((el) => {
          const rect = el.getBoundingClientRect();
          if (rect.bottom < -80 || rect.top > vh + 80) return;
          const speed = parseFloat(el.dataset.parallax || '0.08');
          const offset = (rect.top + rect.height / 2 - vh / 2) * speed;
          el.style.transform = `translate3d(0, ${offset.toFixed(1)}px, 0)`;
        });
      }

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

  /* ─── 2. Editorial Scroll & Image Reveals ─────────────── */
  function initReveals() {
    const targets = document.querySelectorAll('.ed-reveal, .ed-img-reveal');
    if (!targets.length) return;

    if (prefersReduced || !('IntersectionObserver' in window)) {
      targets.forEach((el) => el.classList.add('is-in'));
      return;
    }

    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting || entry.boundingClientRect.top < window.innerHeight) {
          entry.target.classList.add('is-in');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.01, rootMargin: '0px 0px 60px 0px' });

    targets.forEach((el) => {
      const rect = el.getBoundingClientRect();
      if (rect.top < window.innerHeight + 60) {
        el.classList.add('is-in');
      } else {
        observer.observe(el);
      }
    });
  }

  /* ─── 3. Interactive Six Realms Editorial Atlas ────────── */
  const REALMS = {
    sigiriya: {
      title: 'Sigiriya Lion Rock',
      meta: '349m Monolith · 3.5 hrs from Colombo',
      gps: '7.9570° N · 80.7603° E',
      image: 'assets/images/cinema/sigiriya-cinema.webp',
      desc: 'Ascend King Kashyapa’s fifth-century sky citadel at first light, passing symmetrical royal water gardens and ancient frescoes while jungle mist clears below.',
      tour: 'Cultural Triangle Discovery',
      href: 'tour-cultural-triangle.html',
      video: 'assets/videos/sigiriya-film.mp4',
    },
    kandy: {
      title: 'Kandy Sacred Highlands',
      meta: '500m Hill Basin · Royal Capital',
      gps: '7.2906° N · 80.6337° E',
      image: 'assets/images/destinations/kandy.webp',
      desc: 'Sri Lanka’s last royal stronghold—where twilight temple drums echo around the Temple of the Sacred Tooth Relic and misty hills shelter spice gardens.',
      tour: 'Cultural Triangle Discovery',
      href: 'tour-cultural-triangle.html',
      video: 'assets/videos/hero-reel.mp4',
    },
    ella: {
      title: 'Ella & Nine Arch Bridge',
      meta: '1,041m Cloud Ridge · First-Class Rail',
      gps: '6.8667° N · 81.0466° E',
      image: 'assets/images/cinema/ella-cinema.webp',
      desc: 'Cross historic stone railway arches suspended above emerald Ceylon tea estates, hike misty cloud ridges at dawn, and dine beside mountain waterfalls.',
      tour: 'Ella Highlands & Train Journey',
      href: 'tour-ella-train.html',
      video: 'assets/videos/ella-film.mp4',
    },
    yala: {
      title: 'Yala National Park',
      meta: 'Wild Leopard Sanctuary · Private 4×4',
      gps: '6.3728° N · 81.5169° E',
      image: 'assets/images/cinema/yala-cinema.webp',
      desc: 'Track wild Sri Lankan leopards, sloth bears, and tusker elephants across golden coastal savannahs alongside a dedicated private wildlife naturalist.',
      tour: 'Sigiriya & Yala Safari Escape',
      href: 'tour-details.html',
      video: 'assets/videos/yala-film.mp4',
    },
    mirissa: {
      title: 'Mirissa Crescent Bay',
      meta: 'Indian Ocean · Blue Whale Sanctuary',
      gps: '5.9483° N · 80.4716° E',
      image: 'assets/images/cinema/mirissa-cinema.webp',
      desc: 'Private dawn catamaran voyages into deep Indian Ocean waters for blue whales, followed by twilight walks beneath swaying Coconut Tree Hill palms.',
      tour: 'South Coast Beach Bliss',
      href: 'tour-south-coast.html',
      video: 'assets/videos/mirissa-film.mp4',
    },
    galle: {
      title: 'Galle Dutch Fort',
      meta: '16th-Century UNESCO Ramparts · South Coast',
      gps: '6.0267° N · 80.2170° E',
      image: 'assets/images/cinema/galle-twilight.webp',
      desc: 'Walled cobblestone lanes lined with Dutch-era courtyards, artisan boutiques, and oceanfront bastions glowing beneath Indian Ocean sunsets.',
      tour: 'South Coast Beach Bliss',
      href: 'tour-south-coast.html',
      video: 'assets/videos/mirissa-film.mp4',
    },
  };

  function initAtlas() {
    const rows = document.querySelectorAll('.ed-atlas-row');
    if (!rows.length) return;

    const imgEl = document.getElementById('atlas-img');
    const gpsEl = document.getElementById('atlas-gps');
    const metaEl = document.getElementById('atlas-meta');
    const titleEl = document.getElementById('atlas-title');
    const descEl = document.getElementById('atlas-desc');
    const exploreEl = document.getElementById('atlas-explore');
    const bookEl = document.getElementById('atlas-book');
    const watchEl = document.getElementById('atlas-watch');

    let currentKey = 'sigiriya';

    function selectRealm(key) {
      const data = REALMS[key];
      if (!data) return;
      currentKey = key;

      rows.forEach((r) => r.classList.toggle('is-active', r.dataset.realm === key));

      if (imgEl) {
        imgEl.style.opacity = '0.35';
        setTimeout(() => {
          imgEl.src = data.image;
          imgEl.alt = data.title;
          imgEl.style.opacity = '1';
        }, 140);
      }
      if (gpsEl) gpsEl.textContent = data.gps;
      if (metaEl) metaEl.textContent = data.meta;
      if (titleEl) titleEl.textContent = data.title;
      if (descEl) descEl.textContent = data.desc;
      if (exploreEl) exploreEl.href = data.href;
      if (bookEl) bookEl.dataset.openBooking = data.tour;
    }

    rows.forEach((row) => {
      row.addEventListener('click', () => selectRealm(row.dataset.realm));
      if (!isTouchOnly) {
        row.addEventListener('mouseenter', () => selectRealm(row.dataset.realm));
      }
    });

    watchEl?.addEventListener('click', () => {
      const data = REALMS[currentKey];
      if (data && typeof window.openCinemaModal === 'function') {
        window.openCinemaModal(data.video, data.image, data.title, data.gps, data.desc, data.tour);
      }
    });

    selectRealm('sigiriya');
  }

  /* ─── 4. Widescreen Film Theater & Cinema Modal ───────── */
  function initTheater() {
    const theater = document.getElementById('ed-theater');
    const video = document.getElementById('ed-theater-video');
    const titleEl = document.getElementById('ed-theater-title');
    const subEl = document.getElementById('ed-theater-sub');
    const chapters = document.querySelectorAll('.ed-chapter-btn');

    const modal = document.getElementById('cinema-modal');
    const modalVideo = document.getElementById('cinema-modal-video');
    const modalTitle = document.getElementById('cinema-modal-title');
    const modalSub = document.getElementById('cinema-modal-sub');
    const modalBook = document.getElementById('cinema-modal-book');
    const closeBtn = document.getElementById('cinema-modal-close');

    let activeChapter = {
      video: 'assets/videos/sigiriya-film.mp4',
      poster: 'assets/images/cinema/sigiriya-cinema.webp',
      title: 'Sigiriya Dawn Flight',
      sub: '7.9570° N · Ancient Sky Citadel',
      tour: 'Cultural Triangle Discovery',
    };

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

    chapters.forEach((btn) => {
      btn.addEventListener('click', () => {
        chapters.forEach((c) => c.classList.remove('is-active'));
        btn.classList.add('is-active');

        activeChapter = {
          video: btn.dataset.video,
          poster: btn.dataset.poster,
          title: btn.dataset.title,
          sub: btn.dataset.sub,
          tour: btn.dataset.tour,
        };

        if (titleEl) titleEl.textContent = activeChapter.title;
        if (subEl) subEl.textContent = activeChapter.sub;
        if (video && activeChapter.video) {
          video.style.opacity = '0.35';
          setTimeout(() => {
            if (activeChapter.poster) video.poster = activeChapter.poster;
            video.src = activeChapter.video;
            video.load();
            video.play().catch(() => {});
            video.style.opacity = '1';
          }, 160);
        }
      });
    });

    theater?.addEventListener('click', () => {
      window.openCinemaModal(
        activeChapter.video,
        activeChapter.poster,
        activeChapter.title,
        '',
        activeChapter.sub,
        activeChapter.tour
      );
    });

    closeBtn?.addEventListener('click', closeCinemaModal);
    modal?.addEventListener('click', (e) => {
      if (e.target === modal) closeCinemaModal();
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && modal?.classList.contains('is-open')) closeCinemaModal();
    });
  }

  /* ─── 5. Editorial Guest Voices Switcher ──────────────── */
  function initVoices() {
    const slides = Array.from(document.querySelectorAll('.ed-voice-slide'));
    const prev = document.getElementById('voice-prev');
    const next = document.getElementById('voice-next');
    const counter = document.getElementById('voice-counter');
    if (!slides.length) return;

    let idx = 0;

    function show(n) {
      idx = (n + slides.length) % slides.length;
      slides.forEach((s, i) => s.classList.toggle('is-active', i === idx));
      if (counter) counter.textContent = `0${idx + 1} / 0${slides.length}`;
    }

    prev?.addEventListener('click', () => show(idx - 1));
    next?.addEventListener('click', () => show(idx + 1));
    show(0);
  }

  function bootEditorial() {
    initScrollAndParallax();
    initReveals();
    initAtlas();
    initTheater();
    initVoices();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', bootEditorial);
  } else {
    bootEditorial();
  }
})();
