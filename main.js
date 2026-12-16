/* Тимур Паюсов — портфолио: меню, навигация, лайтбокс, валидация формы. */
(function () {
  'use strict';

  var header = document.getElementById('site-header');
  var navToggle = document.querySelector('.nav-toggle');
  var nav = document.getElementById('site-nav');

  /* --- тень/граница шапки при прокрутке --- */
  function onScroll() {
    header.classList.toggle('is-scrolled', window.scrollY > 8);
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* --- мобильное меню --- */
  function setMenu(open) {
    header.classList.toggle('nav-open', open);
    navToggle.setAttribute('aria-expanded', String(open));
    navToggle.setAttribute('aria-label', open ? 'Закрыть меню' : 'Открыть меню');
  }

  navToggle.addEventListener('click', function () {
    setMenu(navToggle.getAttribute('aria-expanded') !== 'true');
  });

  nav.addEventListener('click', function (event) {
    if (event.target.closest('a')) setMenu(false);
  });

  document.addEventListener('click', function (event) {
    if (!header.contains(event.target)) setMenu(false);
  });

  document.addEventListener('keydown', function (event) {
    if (event.key === 'Escape' && header.classList.contains('nav-open')) {
      setMenu(false);
      navToggle.focus();
    }
  });

  window.addEventListener('resize', function () {
    if (window.innerWidth > 860) setMenu(false);
  });

  /* --- подсветка активного раздела --- */
  var links = Array.prototype.slice.call(nav.querySelectorAll('a[href^="#"]'));
  var sections = links.map(function (link) {
    return document.querySelector(link.getAttribute('href'));
  }).filter(Boolean);

  function setActive(id) {
    links.forEach(function (link) {
      var active = link.getAttribute('href') === '#' + id;
      link.classList.toggle('is-active', active);
      if (active) link.setAttribute('aria-current', 'page');
      else link.removeAttribute('aria-current');
    });
  }

  if ('IntersectionObserver' in window && sections.length) {
    var navObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) setActive(entry.target.id);
      });
    }, { rootMargin: '-42% 0px -52% 0px', threshold: 0 });

    sections.forEach(function (section) { navObserver.observe(section); });
  }

  /* --- появление блоков при прокрутке --- */
  var revealEls = Array.prototype.slice.call(document.querySelectorAll('.reveal'));

  if ('IntersectionObserver' in window) {
    var revealObserver = new IntersectionObserver(function (entries, observer) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.12 });

    revealEls.forEach(function (el) { revealObserver.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add('is-visible'); });
  }

  /* --- лайтбокс для скриншотов --- */
  var lightbox = document.getElementById('lightbox');
  var lightboxImg = lightbox.querySelector('.lightbox__img');
  var lightboxCap = lightbox.querySelector('.lightbox__cap');
  var lightboxClose = lightbox.querySelector('.lightbox__close');
  var opener = null;

  document.querySelectorAll('.shot__open').forEach(function (button) {
    button.addEventListener('click', function () {
      var thumb = button.querySelector('img');
      lightboxImg.src = button.getAttribute('data-full');
      lightboxImg.alt = thumb ? thumb.alt : '';
      lightboxCap.textContent = button.getAttribute('data-caption') || '';
      opener = button;
      if (typeof lightbox.showModal === 'function') {
        lightbox.showModal();
        document.body.classList.add('is-locked');
      } else {
        window.open(button.getAttribute('data-full'), '_blank', 'noopener');
      }
    });
  });

  if (lightbox) {
    lightboxClose.addEventListener('click', function () { lightbox.close(); });

    lightbox.addEventListener('click', function (event) {
      if (event.target === lightbox) lightbox.close();
    });

    lightbox.addEventListener('close', function () {
      document.body.classList.remove('is-locked');
      if (opener) opener.focus();
      opener = null;
    });
  }

  /* --- форма: валидация и письмо через почтовый клиент --- */
  var form = document.getElementById('contact-form');
  if (!form) return;

  var statusEl = document.getElementById('form-status');
  var fields = {
    name: {
      el: document.getElementById('name'),
      err: document.getElementById('name-err'),
      validate: function (value) {
        return value.trim().length >= 2 ? '' : 'Укажите имя — минимум 2 символа.';
      }
    },
    email: {
      el: document.getElementById('email'),
      err: document.getElementById('email-err'),
      validate: function (value) {
        return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value.trim())
          ? ''
          : 'Проверьте адрес: нужен формат name@example.com.';
      }
    },
    message: {
      el: document.getElementById('message'),
      err: document.getElementById('message-err'),
      validate: function (value) {
        return value.trim().length >= 10 ? '' : 'Опишите задачу чуть подробнее — минимум 10 символов.';
      }
    }
  };

  function validateField(key) {
    var field = fields[key];
    var message = field.validate(field.el.value);
    field.err.textContent = message;
    field.el.setAttribute('aria-invalid', message ? 'true' : 'false');
    field.el.closest('.field').classList.toggle('has-error', Boolean(message));
    return !message;
  }

  Object.keys(fields).forEach(function (key) {
    var field = fields[key];
    field.el.addEventListener('blur', function () { validateField(key); });
    field.el.addEventListener('input', function () {
      if (field.el.getAttribute('aria-invalid') === 'true') validateField(key);
    });
  });

  form.addEventListener('submit', function (event) {
    event.preventDefault();
    statusEl.textContent = '';
    statusEl.classList.remove('is-error');

    var valid = true;
    Object.keys(fields).forEach(function (key) {
      if (!validateField(key)) valid = false;
    });

    if (!valid) {
      var firstInvalid = form.querySelector('[aria-invalid="true"]');
      if (firstInvalid) firstInvalid.focus();
      return;
    }

    var name = fields.name.el.value.trim();
    var email = fields.email.el.value.trim();
    var text = fields.message.el.value.trim();

    var subject = 'Запрос с сайта — ' + name;
    var body = 'Здравствуйте, Тимур!\n\n' + text + '\n\n— ' + name + '\n' + email;
    var mailto = 'mailto:timerererer@gmail.com'
      + '?subject=' + encodeURIComponent(subject)
      + '&body=' + encodeURIComponent(body);

    statusEl.textContent = 'Открываю почтовый клиент с готовым письмом…';
    window.location.href = mailto;

    window.setTimeout(function () {
      statusEl.textContent = 'Если письмо не открылось — напишите напрямую: timerererer@gmail.com';
    }, 1600);
  });
})();
