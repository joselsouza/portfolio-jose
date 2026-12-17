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
    document.title = 'José Neto';
    langButtons.forEach(function (b) {
      b.setAttribute('aria-current', String(b.dataset.setLang === lang));
    });
    var toggle = document.getElementById('theme-toggle');
    if (toggle) toggle.setAttribute('aria-label', lang === 'en' ? 'Toggle theme' : 'Alternar tema');
    var nav = document.getElementById('site-nav');
    if (nav) nav.setAttribute('aria-label', lang === 'en' ? 'Sections' : 'Seções');
    var prefs = document.getElementById('prefs');
    if (prefs) prefs.setAttribute('aria-label', lang === 'en' ? 'Preferences' : 'Preferências');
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
    var color = currentTheme() === 'dark' ? '#141412' : '#f3f1ec';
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

    // O rodapé (Contato) é curto e não alcança o meio da tela: ativa ao chegar no fim da página.
    var sentinel = document.createElement('div');
    sentinel.setAttribute('aria-hidden', 'true');
    sentinel.style.height = '1px';
    document.body.appendChild(sentinel);
    new IntersectionObserver(function (entries) {
      atBottom = entries[0].isIntersecting;
      update();
    }).observe(sentinel);
  }

  document.querySelectorAll('.demo-toggle').forEach(function (link) {
    var fig = document.getElementById(link.getAttribute('aria-controls'));
    if (!fig) return;
    var video = fig.querySelector('video');
    link.addEventListener('click', function (e) {
      e.preventDefault();
      var abrir = fig.hidden;
      fig.hidden = !abrir;
      link.setAttribute('aria-expanded', String(abrir));
      if (abrir) {
        var p = video.play();
        if (p && p.catch) p.catch(function () {});
      } else {
        video.pause();
      }
    });
  });
})();
