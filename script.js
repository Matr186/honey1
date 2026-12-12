/* ==========================================================================
   Тюменский мёд — script.js
   Без внешних зависимостей. Мобильное меню, reveal-анимации,
   слайдер отзывов, лайтбокс галереи, валидация формы заявки.
   ========================================================================== */
(function () {
  'use strict';

  /* ---------- Мобильное меню ---------- */
  var navToggle = document.getElementById('nav-toggle');
  var mainNav = document.getElementById('main-nav');

  function closeNav() {
    if (!mainNav || !navToggle) return;
    mainNav.classList.remove('is-open');
    navToggle.setAttribute('aria-expanded', 'false');
    navToggle.setAttribute('aria-label', 'Открыть меню');
  }

  if (navToggle && mainNav) {
    navToggle.addEventListener('click', function () {
      var open = mainNav.classList.toggle('is-open');
      navToggle.setAttribute('aria-expanded', String(open));
      navToggle.setAttribute('aria-label', open ? 'Закрыть меню' : 'Открыть меню');
    });

    mainNav.addEventListener('click', function (e) {
      if (e.target.closest('a')) closeNav();
    });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') closeNav();
    });

    document.addEventListener('click', function (e) {
      if (!mainNav.classList.contains('is-open')) return;
      if (e.target.closest('.main-nav') || e.target.closest('.nav-toggle')) return;
      closeNav();
    });
  }

  /* ---------- Тень шапки при прокрутке ---------- */
  var header = document.querySelector('.site-header');
  if (header) {
    var onScroll = function () {
      header.classList.toggle('is-scrolled', window.scrollY > 8);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  /* ---------- Появление блоков при прокрутке ---------- */
  var revealEls = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && revealEls.length) {
    var revealObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          revealObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

    revealEls.forEach(function (el) { revealObserver.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add('is-visible'); });
  }

  /* ---------- Активная ссылка в навигации ---------- */
  var navLinks = mainNav ? mainNav.querySelectorAll('a[href^="#"]') : [];
  var sectionsById = {};
  navLinks.forEach(function (link) {
    var id = link.getAttribute('href').slice(1);
    var section = document.getElementById(id);
    if (section) sectionsById[id] = link;
  });

  if ('IntersectionObserver' in window && Object.keys(sectionsById).length) {
    var navObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        var link = sectionsById[entry.target.id];
        if (!link) return;
        if (entry.isIntersecting) {
          navLinks.forEach(function (l) { l.classList.remove('is-active'); });
          link.classList.add('is-active');
        }
      });
    }, { rootMargin: '-40% 0px -55% 0px' });

    Object.keys(sectionsById).forEach(function (id) {
      navObserver.observe(document.getElementById(id));
    });
  }

  /* ---------- Слайдер отзывов ---------- */
  var track = document.getElementById('reviews-track');
  var prevBtn = document.getElementById('reviews-prev');
  var nextBtn = document.getElementById('reviews-next');
  var dotsWrap = document.getElementById('reviews-dots');

  if (track && prevBtn && nextBtn && dotsWrap) {
    var slides = track.children;
    var current = 0;
    var autoTimer = null;

    var dots = [];
    for (var i = 0; i < slides.length; i++) {
      var dot = document.createElement('button');
      dot.type = 'button';
      dot.className = 'reviews-dot';
      dot.setAttribute('aria-label', 'Показать отзыв ' + (i + 1));
      dot.dataset.index = String(i);
      dotsWrap.appendChild(dot);
      dots.push(dot);
    }

    var go = function (index) {
      current = (index + slides.length) % slides.length;
      track.style.transform = 'translateX(-' + (current * 100) + '%)';
      dots.forEach(function (d, idx) {
        d.classList.toggle('is-active', idx === current);
        d.setAttribute('aria-current', idx === current ? 'true' : 'false');
      });
    };

    var stopAuto = function () {
      if (autoTimer) { clearInterval(autoTimer); autoTimer = null; }
    };

    var startAuto = function () {
      stopAuto();
      autoTimer = setInterval(function () { go(current + 1); }, 7000);
    };

    prevBtn.addEventListener('click', function () { go(current - 1); startAuto(); });
    nextBtn.addEventListener('click', function () { go(current + 1); startAuto(); });

    dotsWrap.addEventListener('click', function (e) {
      var btn = e.target.closest('.reviews-dot');
      if (!btn) return;
      go(Number(btn.dataset.index));
      startAuto();
    });

    var slider = document.getElementById('reviews-slider');
    if (slider) {
      slider.addEventListener('mouseenter', stopAuto);
      slider.addEventListener('mouseleave', startAuto);
      slider.addEventListener('focusin', stopAuto);
      slider.addEventListener('keydown', function (e) {
        if (e.key === 'ArrowLeft') { go(current - 1); startAuto(); }
        if (e.key === 'ArrowRight') { go(current + 1); startAuto(); }
      });
    }

    go(0);
    startAuto();
  }

  /* ---------- FAQ: раскрываем один вопрос за раз ---------- */
  var faqItems = document.querySelectorAll('.faq-item');
  faqItems.forEach(function (item) {
    item.addEventListener('toggle', function () {
      if (!item.open) return;
      faqItems.forEach(function (other) {
        if (other !== item) other.open = false;
      });
    });
  });

  /* ---------- Лайтбокс галереи ---------- */
  var lightbox = document.getElementById('lightbox');
  var lightboxImg = document.getElementById('lightbox-img');
  var lightboxCaption = document.getElementById('lightbox-caption');
  var lightboxClose = document.getElementById('lightbox-close');
  var galleryItems = Array.prototype.slice.call(document.querySelectorAll('.gallery-item'));
  var lastFocused = null;

  var openLightbox = function (index) {
    if (!lightbox || !lightboxImg || index < 0 || index >= galleryItems.length) return;
    var img = galleryItems[index].querySelector('img');
    var caption = galleryItems[index].querySelector('figcaption');
    if (!img) return;

    lastFocused = document.activeElement;
    lightboxImg.src = img.currentSrc || img.src;
    lightboxImg.alt = img.alt || '';
    if (lightboxCaption) lightboxCaption.textContent = caption ? caption.textContent : '';
    lightbox.hidden = false;
    document.body.style.overflow = 'hidden';
    if (lightboxClose) lightboxClose.focus();
  };

  var closeLightbox = function () {
    if (!lightbox || lightbox.hidden) return;
    lightbox.hidden = true;
    lightboxImg.src = '';
    document.body.style.overflow = '';
    if (lastFocused && lastFocused.focus) lastFocused.focus();
  };

  galleryItems.forEach(function (figure, index) {
    figure.addEventListener('click', function () { openLightbox(index); });
    figure.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        openLightbox(index);
      }
    });
  });

  if (lightbox) {
    lightbox.addEventListener('click', function (e) {
      if (e.target === lightbox) closeLightbox();
    });
    if (lightboxClose) lightboxClose.addEventListener('click', closeLightbox);
    document.addEventListener('keydown', function (e) {
      if (lightbox.hidden) return;
      if (e.key === 'Escape') closeLightbox();
      if (e.key === 'ArrowRight') openLightbox(nextIndex(1));
      if (e.key === 'ArrowLeft') openLightbox(prevIndex(1));
    });
  }

  function currentIndexFromDom() {
    if (!lightboxImg || !lightboxImg.src) return -1;
    for (var i = 0; i < galleryItems.length; i++) {
      var img = galleryItems[i].querySelector('img');
      if (img && (img.currentSrc || img.src) === lightboxImg.src) return i;
    }
    return -1;
  }

  function nextIndex(step) {
    var cur = currentIndexFromDom();
    if (cur < 0) return 0;
    return (cur + step + galleryItems.length) % galleryItems.length;
  }

  function prevIndex(step) { return nextIndex(-step); }

  /* ---------- Кнопки «Заказать»: подставляют товар в форму ---------- */
  var productSelect = document.getElementById('f-product');
  document.querySelectorAll('[data-order]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      if (!productSelect) return;
      var wanted = btn.getAttribute('data-order');
      var options = productSelect.options;
      for (var i = 0; i < options.length; i++) {
        if (options[i].text === wanted) {
          productSelect.value = options[i].value || options[i].text;
          break;
        }
      }
      productSelect.classList.add('is-invalid');
      setTimeout(function () { productSelect.classList.remove('is-invalid'); }, 1200);
    });
  });

  /* ---------- Форма заявки ---------- */
  var form = document.getElementById('contact-form');
  if (form) {
    var nameInput = document.getElementById('f-name');
    var phoneInput = document.getElementById('f-phone');
    var consentInput = document.getElementById('f-consent');
    var errorEl = document.getElementById('form-error');
    var successEl = document.getElementById('form-success');

    var setInvalid = function (input, invalid) {
      if (input) input.classList.toggle('is-invalid', invalid);
    };

    var digits = function (value) {
      return (value || '').replace(/\D/g, '');
    };

    var validate = function () {
      var nameOk = !!(nameInput && nameInput.value.trim().length >= 2);
      var phoneOk = digits(phoneInput && phoneInput.value).length >= 10;
      var consentOk = !!(consentInput && consentInput.checked);

      setInvalid(nameInput, !nameOk);
      setInvalid(phoneInput, !phoneOk);

      if (errorEl) errorEl.hidden = nameOk && phoneOk && consentOk;
      return nameOk && phoneOk && consentOk;
    };

    [nameInput, phoneInput].forEach(function (input) {
      if (!input) return;
      input.addEventListener('input', function () {
        input.classList.remove('is-invalid');
        if (errorEl && nameOkSoft()) errorEl.hidden = true;
      });
    });

    function nameOkSoft() {
      return (nameInput && nameInput.value.trim().length >= 2) &&
             (digits(phoneInput && phoneInput.value).length >= 10) &&
             !!(consentInput && consentInput.checked);
    }

    if (consentInput) {
      consentInput.addEventListener('change', function () {
        if (consentInput.checked && errorEl && nameOkSoft()) errorEl.hidden = true;
      });
    }

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (!validate()) {
        if (errorEl) errorEl.hidden = false;
        var firstInvalid = form.querySelector('.is-invalid');
        if (firstInvalid) firstInvalid.focus();
        return;
      }
      if (errorEl) errorEl.hidden = true;
      if (successEl) {
        successEl.hidden = false;
        successEl.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }
      form.reset();
      setTimeout(function () {
        if (successEl) successEl.hidden = true;
      }, 8000);
    });
  }
})();
