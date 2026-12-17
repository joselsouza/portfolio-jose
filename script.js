(function () {
  var root = document.documentElement;
  var themeMeta = document.querySelectorAll('meta[name="theme-color"]');

  function save(key, value) {
    try {
      localStorage.setItem(key, value);
    } catch (e) {}
  }

  var langButtons = document.querySelectorAll('[data-set-lang]');

  function applyLang(lang) {
    root.dataset.lang = lang;
    root.lang = lang === 'en' ? 'en' : 'pt-BR';
    document.title = lang === 'en' ? 'José Neto · Full Stack Developer' : 'José Neto · Desenvolvedor Full Stack';
    langButtons.forEach(function (b) {
      b.setAttribute('aria-current', String(b.dataset.setLang === lang));
    });
    var toggle = document.getElementById('theme-toggle');
    if (toggle) toggle.setAttribute('aria-label', lang === 'en' ? 'Toggle theme' : 'Alternar tema');
    var nav = document.getElementById('site-nav');
    if (nav) nav.setAttribute('aria-label', lang === 'en' ? 'Sections' : 'Seções');
    var prefs = document.getElementById('prefs');
    if (prefs) prefs.setAttribute('aria-label', lang === 'en' ? 'Preferences' : 'Preferências');
    document.querySelectorAll('img[data-alt-pt]').forEach(function (img) {
      img.alt = lang === 'en' ? img.dataset.altEn : img.dataset.altPt;
    });
    document.querySelectorAll('[data-label-en]').forEach(function (el) {
      if (!el.dataset.labelPt) el.dataset.labelPt = el.getAttribute('aria-label') || '';
      el.setAttribute('aria-label', lang === 'en' ? el.dataset.labelEn : el.dataset.labelPt);
    });
  }

  langButtons.forEach(function (b) {
    b.addEventListener('click', function () {
      applyLang(b.dataset.setLang);
      save('lang', b.dataset.setLang);
    });
  });

  applyLang(root.dataset.lang === 'en' ? 'en' : 'pt');

  function currentTheme() {
    if (root.dataset.theme) return root.dataset.theme;
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  }

  function syncThemeMeta() {
    var color = currentTheme() === 'dark' ? '#141412' : '#ffffff';
    themeMeta.forEach(function (m) {
      m.setAttribute('content', color);
    });
  }

  document.getElementById('theme-toggle').addEventListener('click', function () {
    var next = currentTheme() === 'dark' ? 'light' : 'dark';
    root.dataset.theme = next;
    save('theme', next);
    syncThemeMeta();
  });

  if (root.dataset.theme) syncThemeMeta();

  // Seção ativa na navbar
  var navLinks = Array.prototype.slice.call(document.querySelectorAll('.nav-link[data-section]'));
  var tracked = navLinks
    .map(function (link) {
      return document.getElementById(link.dataset.section);
    })
    .filter(Boolean);

  function setActive(id) {
    navLinks.forEach(function (link) {
      if (link.dataset.section === id) {
        link.setAttribute('aria-current', 'true');
      } else {
        link.removeAttribute('aria-current');
      }
    });
  }

  if ('IntersectionObserver' in window && tracked.length) {
    var visible = {};
    var atBottom = false;

    var hasContact = tracked.some(function (el) {
      return el.id === 'contato';
    });

    var update = function () {
      if (atBottom && hasContact) return setActive('contato');
      var active = null;
      tracked.forEach(function (el) {
        if (visible[el.id]) active = el.id;
      });
      setActive(active);
    };

    // Faixa estreita no meio da tela: a seção que a cruza é a ativa.
    var io = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          visible[entry.target.id] = entry.isIntersecting;
        });
        update();
      },
      { rootMargin: '-45% 0px -50% 0px' }
    );
    tracked.forEach(function (el) {
      io.observe(el);
    });

    // A seção Contato é a última e pode não alcançar o meio da tela: ativa ao chegar no fim da página.
    var sentinel = document.createElement('div');
    sentinel.setAttribute('aria-hidden', 'true');
    sentinel.style.height = '1px';
    document.body.appendChild(sentinel);
    new IntersectionObserver(function (entries) {
      atBottom = entries[0].isIntersecting;
      update();
    }).observe(sentinel);
  }

  // Demonstração em vídeo: o botão e o card do projeto controlam a mesma figura.
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  var demoToggles = Array.prototype.slice.call(document.querySelectorAll('.demo-toggle'));

  demoToggles.forEach(function (link) {
    var id = link.getAttribute('aria-controls');
    var fig = document.getElementById(id);
    if (!fig) return;
    var video = fig.querySelector('video');
    link.addEventListener('click', function (e) {
      e.preventDefault();
      var abrir = fig.hidden;
      fig.hidden = !abrir;
      demoToggles.forEach(function (t) {
        if (t.getAttribute('aria-controls') === id) t.setAttribute('aria-expanded', String(abrir));
      });
      if (abrir) {
        fig.scrollIntoView({ block: 'nearest', behavior: reduceMotion.matches ? 'auto' : 'smooth' });
        var p = video.play();
        if (p && p.catch) p.catch(function () {});
      } else {
        video.pause();
      }
    });
  });
})();

// ===== Fase 7: copiar e-mail do Contato =====
(function () {
  var btn = document.querySelector('.copy-btn');
  var status = document.getElementById('copy-status');
  if (!btn || !status) return;
  var target = document.getElementById(btn.dataset.copyTarget);
  if (!target) return;
  var timer;

  function say(pt, en) {
    status.textContent = document.documentElement.dataset.lang === 'en' ? en : pt;
    clearTimeout(timer);
    timer = setTimeout(function () {
      status.textContent = '';
    }, 2500);
  }

  // Sem a API de área de transferência: seleciona o e-mail para o usuário copiar.
  function fallback() {
    var sel = window.getSelection && window.getSelection();
    if (sel && document.createRange) {
      var range = document.createRange();
      range.selectNodeContents(target);
      sel.removeAllRanges();
      sel.addRange(range);
      say('Selecionado: use Ctrl+C', 'Selected: press Ctrl+C');
    } else {
      window.location.href = target.href;
    }
  }

  btn.addEventListener('click', function () {
    var text = target.textContent.trim();
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(function () {
        say('Copiado!', 'Copied!');
      }, fallback);
    } else {
      fallback();
    }
  });
})();

// ===== Fase 8: entrada suave das seções =====
// Só esconde o conteúdo depois que o JS confirma que vai poder mostrá-lo de volta.
(function () {
  if (!('IntersectionObserver' in window)) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var items = document.querySelectorAll('main > .block:not(.hero) > :not(.projects), .projects > li');
  if (!items.length) return;

  var io = new IntersectionObserver(
    function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-in');
        io.unobserve(entry.target);
      });
    },
    { rootMargin: '0px 0px -6% 0px' }
  );

  items.forEach(function (el) {
    el.classList.add('reveal');
    io.observe(el);
  });
  document.documentElement.classList.add('reveal-on');
})();

// ===== Stack: giro de moeda no hover dos adesivos =====
// A classe fica até o fim da animação, para o giro sempre completar a volta.
(function () {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  document.querySelectorAll('.sticker').forEach(function (s) {
    s.addEventListener('mouseenter', function () {
      s.classList.add('is-flipping');
    });
    s.addEventListener('animationend', function (e) {
      if (e.animationName === 'sticker-coin') s.classList.remove('is-flipping');
    });
  });
})();
