(function () {
  var D = window.ELIFBA_DATA;
  var state = Store.get();
  var route = 'home';
  var routeParam = null;

  var app = document.getElementById('app');
  var navButtons = document.querySelectorAll('.bottom-nav button');

  // ---- Yardımcılar ----

  function elifbaLevel() {
    return D.levels.find(function (l) { return l.id === 'elifba'; });
  }

  function allLetters() {
    return elifbaLevel().letters;
  }

  function findLetter(id) {
    return allLetters().find(function (h) { return h.id === id; });
  }

  function isLearned(id) {
    return state.ogrenilenHarfler.indexOf(id) !== -1;
  }

  function toggleLearned(id) {
    var i = state.ogrenilenHarfler.indexOf(id);
    if (i === -1) state.ogrenilenHarfler.push(id);
    else state.ogrenilenHarfler.splice(i, 1);
    updateProgress();
    Store.set(state);
  }

  function updateProgress() {
    var total = allLetters().length;
    var learned = state.ogrenilenHarfler.length;
    state.seviyeIlerleme.elifba = total ? Math.round((learned / total) * 100) : 0;
  }

  // Dokunulabilir Arapça metin + 🔊 buton birlikte üretir.
  function arabicWithTts(arabicText, okunusText, size) {
    var cls = size === 'lg' ? 'arabic arabic-lg' : 'arabic';
    return (
      '<div class="arabic-row">' +
        '<span class="' + cls + '">' + arabicText + '</span>' +
        '<button class="tts-btn" data-tts="' + escapeAttr(arabicText) + '" data-tts-lang="ar-SA" aria-label="Dinle">🔊</button>' +
      '</div>' +
      (okunusText ? '<div class="okunus">' + okunusText + '</div>' : '')
    );
  }

  function escapeAttr(s) {
    return String(s).replace(/"/g, '&quot;');
  }

  // ---- Router ----

  function go(newRoute, param) {
    route = newRoute;
    routeParam = param || null;
    render();
    navButtons.forEach(function (btn) {
      btn.classList.toggle('active', btn.getAttribute('data-route') === route);
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
  window.go = go;

  var renderers = {
    home: renderHome,
    harfler: renderHarfler,
    'harf-detay': renderHarfDetay,
    ilerleme: renderIlerleme
  };

  function render() {
    var fn = renderers[route] || renderHome;
    app.innerHTML = fn(routeParam);
    TTS.bindAll(app);
  }

  // ---- Ekranlar ----

  function renderHome() {
    var learned = state.ogrenilenHarfler.length;
    var total = allLetters().length;
    var pct = state.seviyeIlerleme.elifba || 0;

    var levelCards = D.levels.map(function (lvl) {
      if (lvl.unlocked) {
        return (
          '<div class="card level-card" onclick="go(\'harfler\')">' +
            '<h3>' + lvl.title + '</h3>' +
            '<p>' + lvl.aciklama + '</p>' +
            '<div class="progress-bar"><div class="progress-fill" style="width:' + pct + '%"></div></div>' +
            '<span class="pct">%' + pct + '</span>' +
          '</div>'
        );
      }
      return (
        '<div class="card level-card locked">' +
          '<h3>' + lvl.title + ' 🔒</h3>' +
          '<p>' + lvl.aciklama + '</p>' +
        '</div>'
      );
    }).join('');

    return (
      '<section class="hero">' +
        '<h1>Kur\'an Okumayı Öğren</h1>' +
        '<p>Arap harflerini tanı, Türkçe okunuşlarıyla öğren, dokunarak dinle.</p>' +
        '<div class="hero-stat">Öğrenilen harf: <strong>' + learned + ' / ' + total + '</strong></div>' +
        '<button class="btn primary" onclick="go(\'harfler\')">Elifbaya Başla</button>' +
      '</section>' +
      '<section class="levels">' + levelCards + '</section>'
    );
  }

  function renderHarfler() {
    var cards = allLetters().map(function (h) {
      var learnedCls = isLearned(h.id) ? ' learned' : '';
      return (
        '<div class="card letter-card' + learnedCls + '" onclick="go(\'harf-detay\',\'' + h.id + '\')">' +
          (isLearned(h.id) ? '<span class="check">✓</span>' : '') +
          arabicWithTts(h.arabic, h.okunus) +
          '<div class="letter-name">' + h.isimTr + '</div>' +
        '</div>'
      );
    }).join('');

    return (
      '<section class="page-header">' +
        '<h2>Elifba Harfleri</h2>' +
        '<p>Bir harfe dokun; detayını gör, sesini dinle.</p>' +
      '</section>' +
      '<section class="letter-grid">' + cards + '</section>'
    );
  }

  function renderHarfDetay(id) {
    var harf = findLetter(id);
    if (!harf) return renderHarfler();

    var letters = allLetters();
    var idx = letters.findIndex(function (h) { return h.id === id; });
    var prev = letters[idx - 1];
    var next = letters[idx + 1];
    var learned = isLearned(id);

    var sekilRows = ['tek', 'bas', 'orta', 'son'].map(function (key) {
      var labels = { tek: 'Tek Başına', bas: 'Baştaki Hâli', orta: 'Ortadaki Hâli', son: 'Sondaki Hâli' };
      return (
        '<div class="sekil-item">' +
          '<div class="sekil-label">' + labels[key] + '</div>' +
          arabicWithTts(harf.sekiller[key], null) +
        '</div>'
      );
    }).join('');

    return (
      '<section class="page-header">' +
        '<button class="btn ghost" onclick="go(\'harfler\')">&larr; Harflere Dön</button>' +
      '</section>' +
      '<section class="letter-detail card">' +
        arabicWithTts(harf.arabic, harf.okunus, 'lg') +
        '<h2>' + harf.isimTr + '</h2>' +
        '<div class="sekil-grid">' + sekilRows + '</div>' +
        '<div class="ornek-kelime">' +
          '<h4>Örnek Kelime</h4>' +
          arabicWithTts(harf.ornekKelime.arabic, harf.ornekKelime.okunus) +
          '<div class="anlam">' + harf.ornekKelime.anlam + '</div>' +
        '</div>' +
        '<button class="btn ' + (learned ? 'secondary' : 'primary') + '" onclick="toggleLearned(\'' + id + '\')">' +
          (learned ? '✓ Öğrenildi' : 'Öğrendim') +
        '</button>' +
      '</section>' +
      '<section class="nav-prev-next">' +
        (prev ? '<button class="btn ghost" onclick="go(\'harf-detay\',\'' + prev.id + '\')">&larr; ' + prev.isimTr + '</button>' : '<span></span>') +
        (next ? '<button class="btn ghost" onclick="go(\'harf-detay\',\'' + next.id + '\')">' + next.isimTr + ' &rarr;</button>' : '<span></span>') +
      '</section>'
    );
  }

  window.toggleLearned = function (id) {
    toggleLearned(id);
    render();
  };

  function renderIlerleme() {
    var total = allLetters().length;
    var learned = state.ogrenilenHarfler.length;
    var pct = state.seviyeIlerleme.elifba || 0;

    return (
      '<section class="page-header"><h2>İlerleme</h2></section>' +
      '<section class="card progress-card">' +
        '<div class="progress-bar big"><div class="progress-fill" style="width:' + pct + '%"></div></div>' +
        '<p class="pct-big">%' + pct + '</p>' +
        '<p>' + learned + ' / ' + total + ' harf öğrenildi.</p>' +
        '<button class="btn danger" onclick="resetProgress()">İlerlemeyi Sıfırla</button>' +
      '</section>'
    );
  }

  window.resetProgress = function () {
    if (!confirm('Tüm ilerlemeni sıfırlamak istediğine emin misin?')) return;
    Store.reset();
    state = Store.get();
    render();
  };

  // ---- Başlangıç ----
  updateProgress();
  Store.set(state);
  go('home');
})();
