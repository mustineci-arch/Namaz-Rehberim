(function () {
  var D = window.ELIFBA_DATA;
  var state = Store.get();
  var route = 'home';
  var routeParam = null;

  var app = document.getElementById('app');
  var navButtons = document.querySelectorAll('.bottom-nav button');
  var quiz = { letter: null, type: null, options: [], answered: false, selected: null };
  var MASTER_STREAK = 2; // tekrar kuyruğundan çıkması için gereken üst üste doğru sayısı

  // ---- Yardımcılar ----

  function elifbaLevel() {
    return D.levels.find(function (l) { return l.id === 'elifba'; });
  }

  function harekelerLevel() {
    return D.levels.find(function (l) { return l.id === 'harekeler'; });
  }

  function birlesimLevel() {
    return D.levels.find(function (l) { return l.id === 'hece-birlestirme'; });
  }

  function allLetters() {
    return elifbaLevel().letters;
  }

  function findLetter(id) {
    return allLetters().find(function (h) { return h.id === id; });
  }

  function findHece(id) {
    return harekelerLevel().heceler.find(function (h) { return h.id === id; });
  }

  function isLearned(id) {
    return state.ogrenilenHarfler.indexOf(id) !== -1;
  }

  function isHeceLearned(id) {
    return state.ogrenilenHeceler.indexOf(id) !== -1;
  }

  function isBirlesikLearned(id) {
    return state.ogrenilenBirlesikHeceler.indexOf(id) !== -1;
  }

  function toggleLearned(id) {
    var i = state.ogrenilenHarfler.indexOf(id);
    if (i === -1) state.ogrenilenHarfler.push(id);
    else state.ogrenilenHarfler.splice(i, 1);
    updateProgress();
    Store.set(state);
  }

  function toggleHeceLearned(id) {
    var i = state.ogrenilenHeceler.indexOf(id);
    if (i === -1) state.ogrenilenHeceler.push(id);
    else state.ogrenilenHeceler.splice(i, 1);
    updateProgress();
    Store.set(state);
  }

  function toggleBirlesikLearned(id) {
    var i = state.ogrenilenBirlesikHeceler.indexOf(id);
    if (i === -1) state.ogrenilenBirlesikHeceler.push(id);
    else state.ogrenilenBirlesikHeceler.splice(i, 1);
    updateProgress();
    Store.set(state);
  }

  function updateProgress() {
    var total = allLetters().length;
    var learned = state.ogrenilenHarfler.length;
    state.seviyeIlerleme.elifba = total ? Math.round((learned / total) * 100) : 0;

    var heceTotal = harekelerLevel().heceler.length;
    var heceLearned = state.ogrenilenHeceler.length;
    state.seviyeIlerleme.harekeler = heceTotal ? Math.round((heceLearned / heceTotal) * 100) : 0;

    var birlesikTotal = birlesimLevel().heceler.length;
    var birlesikLearned = state.ogrenilenBirlesikHeceler.length;
    state.seviyeIlerleme['hece-birlestirme'] = birlesikTotal ? Math.round((birlesikLearned / birlesikTotal) * 100) : 0;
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

  function shuffle(arr) {
    for (var i = arr.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = arr[i]; arr[i] = arr[j]; arr[j] = t;
    }
    return arr;
  }

  // Quiz sorularını, öğrenilmiş harflerden (en az 4 tane varsa) yoksa tüm harflerden seçer.
  function quizPool() {
    var learnedIds = state.ogrenilenHarfler;
    if (learnedIds.length >= 4) {
      return allLetters().filter(function (h) { return learnedIds.indexOf(h.id) !== -1; });
    }
    return allLetters();
  }

  // Tekrar kuyruğunda (yanlış cevaplanmış, henüz "öğrenilmiş" sayılmayan) harf var mı?
  function reviewIds() {
    return Object.keys(state.tekrarKuyrugu);
  }

  function newQuestion() {
    var ids = reviewIds();
    // Kuyrukta harf varsa soru öncelikle oradan gelir — o harfler doğru cevaplanana kadar tekrar tekrar sorulur.
    var correctPool = ids.length
      ? allLetters().filter(function (h) { return ids.indexOf(h.id) !== -1; })
      : quizPool();
    var correct = correctPool[Math.floor(Math.random() * correctPool.length)];
    var type = Math.random() < 0.5 ? 'arabic-to-isim' : 'isim-to-arabic';
    // Şıklar için her zaman tüm harfler arasından çeşitlilik sağlanır.
    var others = allLetters().filter(function (h) { return h.id !== correct.id; });
    var distractors = shuffle(others).slice(0, 3);
    quiz = { letter: correct, type: type, options: shuffle([correct].concat(distractors)), answered: false, selected: null };
  }

  // ---- Router ----

  function go(newRoute, param) {
    route = newRoute;
    routeParam = param || null;
    if (route === 'quiz') newQuestion();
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
    harekeler: renderHarekeler,
    'hece-birlestirme': renderBirlesim,
    quiz: renderQuiz,
    ilerleme: renderIlerleme
  };

  // Ana sayfadaki seviye kartlarının hangi route'a gideceği.
  var LEVEL_ROUTE = { elifba: 'harfler', harekeler: 'harekeler', 'hece-birlestirme': 'hece-birlestirme' };

  function render() {
    var fn = renderers[route] || renderHome;
    app.innerHTML = fn(routeParam);
    TTS.bindAll(app);
  }

  // ---- Ekranlar ----

  function renderHome() {
    var learned = state.ogrenilenHarfler.length;
    var total = allLetters().length;

    var levelCards = D.levels.map(function (lvl) {
      if (lvl.unlocked) {
        var lvlPct = state.seviyeIlerleme[lvl.id] || 0;
        var targetRoute = LEVEL_ROUTE[lvl.id] || 'home';
        return (
          '<div class="card level-card" onclick="go(\'' + targetRoute + '\')">' +
            '<h3>' + lvl.title + '</h3>' +
            '<p>' + lvl.aciklama + '</p>' +
            '<div class="progress-bar"><div class="progress-fill" style="width:' + lvlPct + '%"></div></div>' +
            '<span class="pct">%' + lvlPct + '</span>' +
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

  // ---- Harekeler ----

  function renderHarekeler() {
    var lvl = harekelerLevel();

    var tanitimCards = lvl.harekeTanitim.map(function (hk) {
      return (
        '<div class="card hareke-intro-card">' +
          '<span class="hareke-sembol">' + hk.sembol + '</span>' +
          '<h3>' + hk.isimTr + '</h3>' +
          '<p>' + hk.aciklama + '</p>' +
          arabicWithTts(hk.ornek.arabic, hk.ornek.okunus) +
        '</div>'
      );
    }).join('');

    var learnedCount = state.ogrenilenHeceler.length;
    var total = lvl.heceler.length;

    var heceCards = lvl.heceler.map(function (hece) {
      var learned = isHeceLearned(hece.id);
      return (
        '<div class="card hece-card' + (learned ? ' learned' : '') + '">' +
          '<div class="hece-header">' +
            '<span class="letter-name">' + hece.isimTr + '</span>' +
            '<button class="btn ' + (learned ? 'secondary' : 'ghost') + ' hece-toggle" onclick="toggleHeceLearned(\'' + hece.id + '\')">' +
              (learned ? '✓ Öğrenildi' : 'Öğrendim') +
            '</button>' +
          '</div>' +
          '<div class="hece-row">' +
            '<div class="hece-item">' + arabicWithTts(hece.ustun.arabic, hece.ustun.okunus) + '</div>' +
            '<div class="hece-item">' + arabicWithTts(hece.esre.arabic, hece.esre.okunus) + '</div>' +
            '<div class="hece-item">' + arabicWithTts(hece.otre.arabic, hece.otre.okunus) + '</div>' +
          '</div>' +
        '</div>'
      );
    }).join('');

    return (
      '<section class="page-header">' +
        '<h2>Harekeler</h2>' +
        '<p>Önce üç harekeyi tanı, sonra her harfle nasıl okunduğunu dinleyerek pratik yap.</p>' +
      '</section>' +
      '<section class="hareke-intro-grid">' + tanitimCards + '</section>' +
      '<section class="page-header">' +
        '<h3>Hece Pratiği</h3>' +
        '<p>' + learnedCount + ' / ' + total + ' harf öğrenildi.</p>' +
      '</section>' +
      '<section class="hece-grid">' + heceCards + '</section>'
    );
  }

  window.toggleHeceLearned = function (id) {
    toggleHeceLearned(id);
    render();
  };

  // ---- Bitişik Okuma (Hece Birleştirme) ----

  function renderBirlesim() {
    var lvl = birlesimLevel();
    var tanitim = lvl.birlesimTanitim;

    var learnedCount = state.ogrenilenBirlesikHeceler.length;
    var total = lvl.heceler.length;

    var heceCards = lvl.heceler.map(function (hece) {
      var learned = isBirlesikLearned(hece.id);
      return (
        '<div class="card hece-card' + (learned ? ' learned' : '') + '">' +
          '<div class="hece-header">' +
            '<span class="letter-name">' + hece.isimTr + '</span>' +
            '<button class="btn ' + (learned ? 'secondary' : 'ghost') + ' hece-toggle" onclick="toggleBirlesikLearned(\'' + hece.id + '\')">' +
              (learned ? '✓ Öğrenildi' : 'Öğrendim') +
            '</button>' +
          '</div>' +
          '<div class="hece-row">' +
            '<div class="hece-item">' + arabicWithTts(hece.ustun.arabic, hece.ustun.okunus) + '</div>' +
            '<div class="hece-item">' + arabicWithTts(hece.esre.arabic, hece.esre.okunus) + '</div>' +
            '<div class="hece-item">' + arabicWithTts(hece.otre.arabic, hece.otre.okunus) + '</div>' +
          '</div>' +
        '</div>'
      );
    }).join('');

    return (
      '<section class="page-header">' +
        '<h2>Bitişik Okuma</h2>' +
      '</section>' +
      '<section class="card hareke-intro-card">' +
        '<p>' + tanitim.aciklama + '</p>' +
        arabicWithTts(tanitim.ornek.arabic, tanitim.ornek.okunus, 'lg') +
      '</section>' +
      '<section class="page-header">' +
        '<h3>Pratik</h3>' +
        '<p>Her harfi kendisiyle ikileyip üç harekeyle durmadan oku. ' + learnedCount + ' / ' + total + ' harf öğrenildi.</p>' +
      '</section>' +
      '<section class="hece-grid">' + heceCards + '</section>'
    );
  }

  window.toggleBirlesikLearned = function (id) {
    toggleBirlesikLearned(id);
    render();
  };

  // ---- Quiz ----

  function optionButton(id, labelHtml, isCorrect) {
    var cls = 'quiz-option';
    if (quiz.answered) {
      if (id === quiz.selected && isCorrect) cls += ' correct';
      else if (id === quiz.selected && !isCorrect) cls += ' wrong';
      else if (isCorrect) cls += ' correct-hint';
    }
    var disabledAttr = quiz.answered ? 'disabled' : '';
    return '<button class="' + cls + '" ' + disabledAttr + ' onclick="answerQuiz(\'' + id + '\')">' + labelHtml + '</button>';
  }

  function renderQuiz() {
    if (!quiz.letter) newQuestion();

    var promptHtml, optionsHtml;
    if (quiz.type === 'arabic-to-isim') {
      promptHtml = arabicWithTts(quiz.letter.arabic, null, 'lg') + '<p>Bu harfin adı nedir?</p>';
      optionsHtml = quiz.options.map(function (o) {
        return optionButton(o.id, o.isimTr, o.id === quiz.letter.id);
      }).join('');
    } else {
      promptHtml = '<h2>' + quiz.letter.isimTr + ' <span class="okunus-inline">(' + quiz.letter.okunus + ')</span></h2><p>Hangi harf bu?</p>';
      optionsHtml = quiz.options.map(function (o) {
        return optionButton(o.id, '<span class="arabic quiz-opt-arabic">' + o.arabic + '</span>', o.id === quiz.letter.id);
      }).join('');
    }

    var qs = state.quizStats;
    var scoreLine = qs.total ? ('Skor: ' + qs.correct + ' / ' + qs.total) : 'Henüz soru cevaplanmadı.';
    var feedback = '';
    if (quiz.answered) {
      var wasInReview = quiz.wasInReview;
      if (quiz.selected === quiz.letter.id) {
        feedback = wasInReview
          ? '<p class="quiz-feedback correct-text">✓ Doğru! (' + quiz.letter.isimTr + ' — tekrar ' + quiz.streakAfter + '/' + MASTER_STREAK + ')</p>'
          : '<p class="quiz-feedback correct-text">✓ Doğru!</p>';
      } else {
        feedback = '<p class="quiz-feedback wrong-text">✗ Yanlış — doğrusu işaretlendi. ' + quiz.letter.isimTr + ' tekrar listesine eklendi, öğrenene kadar tekrar sorulacak.</p>';
      }
    }

    var ids = reviewIds();
    var reviewNote = ids.length
      ? '<p class="quiz-review-note">🔁 Tekrar listesinde: ' + ids.map(function (id) { return findLetter(id).isimTr; }).join(', ') + '</p>'
      : '';

    return (
      '<section class="page-header"><h2>Harf Tanıma Quiz\'i</h2><p>' + scoreLine + '</p>' + reviewNote + '</section>' +
      '<section class="card quiz-card">' +
        promptHtml +
        '<div class="quiz-options">' + optionsHtml + '</div>' +
        feedback +
        (quiz.answered ? '<button class="btn primary" onclick="nextQuestion()">Sonraki Soru</button>' : '') +
      '</section>'
    );
  }

  window.answerQuiz = function (id) {
    if (quiz.answered) return;
    quiz.answered = true;
    quiz.selected = id;
    state.quizStats.total++;

    var correctId = quiz.letter.id;
    quiz.wasInReview = state.tekrarKuyrugu.hasOwnProperty(correctId);

    if (id === correctId) {
      state.quizStats.correct++;
      if (quiz.wasInReview) {
        var streak = state.tekrarKuyrugu[correctId] + 1;
        if (streak >= MASTER_STREAK) {
          delete state.tekrarKuyrugu[correctId]; // öğrenildi, kuyruktan çıkar
          quiz.streakAfter = streak;
        } else {
          state.tekrarKuyrugu[correctId] = streak;
          quiz.streakAfter = streak;
        }
      }
    } else {
      state.tekrarKuyrugu[correctId] = 0; // yanlış cevaplandı, tekrar kuyruğuna gir (veya sıfırdan başla)
    }

    Store.set(state);
    render();
  };

  window.nextQuestion = function () {
    newQuestion();
    render();
  };

  function renderIlerleme() {
    var total = allLetters().length;
    var learned = state.ogrenilenHarfler.length;
    var pct = state.seviyeIlerleme.elifba || 0;
    var heceTotal = harekelerLevel().heceler.length;
    var heceLearned = state.ogrenilenHeceler.length;
    var hecePct = state.seviyeIlerleme.harekeler || 0;
    var birlesikTotal = birlesimLevel().heceler.length;
    var birlesikLearned = state.ogrenilenBirlesikHeceler.length;
    var birlesikPct = state.seviyeIlerleme['hece-birlestirme'] || 0;
    var qs = state.quizStats;
    var quizPct = qs.total ? Math.round((qs.correct / qs.total) * 100) : null;

    return (
      '<section class="page-header"><h2>İlerleme</h2></section>' +
      '<section class="card progress-card">' +
        '<h3>Elifba Harfleri</h3>' +
        '<div class="progress-bar big"><div class="progress-fill" style="width:' + pct + '%"></div></div>' +
        '<p class="pct-big">%' + pct + '</p>' +
        '<p>' + learned + ' / ' + total + ' harf öğrenildi.</p>' +
      '</section>' +
      '<section class="card progress-card">' +
        '<h3>Harekeler</h3>' +
        '<div class="progress-bar big"><div class="progress-fill" style="width:' + hecePct + '%"></div></div>' +
        '<p class="pct-big">%' + hecePct + '</p>' +
        '<p>' + heceLearned + ' / ' + heceTotal + ' harf öğrenildi.</p>' +
      '</section>' +
      '<section class="card progress-card">' +
        '<h3>Bitişik Okuma</h3>' +
        '<div class="progress-bar big"><div class="progress-fill" style="width:' + birlesikPct + '%"></div></div>' +
        '<p class="pct-big">%' + birlesikPct + '</p>' +
        '<p>' + birlesikLearned + ' / ' + birlesikTotal + ' harf öğrenildi.</p>' +
      '</section>' +
      '<section class="card progress-card">' +
        '<h3>Quiz Başarısı</h3>' +
        (quizPct === null
          ? '<p>Henüz quiz çözmedin.</p>'
          : '<p class="pct-big">%' + quizPct + '</p><p>' + qs.correct + ' / ' + qs.total + ' doğru cevap.</p>') +
        (reviewIds().length
          ? '<p class="quiz-review-note">🔁 ' + reviewIds().length + ' harf tekrar listesinde.</p>'
          : '') +
      '</section>' +
      '<section class="card progress-card">' +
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
