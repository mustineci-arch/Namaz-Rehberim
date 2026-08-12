// localStorage tabanlı basit ilerleme deposu.
// Namaz-Rehberim'deki Store deseninin (get/set/reset) bu uygulamaya uyarlanmış hali.
window.Store = (function () {
  var KEY = 'ko_state';
  var DEFAULT_STATE = {
    ogrenilenHarfler: [],
    seviyeIlerleme: { elifba: 0 },
    quizStats: { total: 0, correct: 0 },
    // Quiz'de yanlış cevaplanan harfler buraya girer (değer = üst üste doğru sayısı);
    // gereken üst üste doğruya ulaşınca kuyruktan çıkar. Bkz. app.js MASTER_STREAK.
    tekrarKuyrugu: {},
    theme: 'light'
  };

  function get() {
    try {
      var raw = localStorage.getItem(KEY);
      if (!raw) return clone(DEFAULT_STATE);
      var parsed = JSON.parse(raw);
      // Eksik alanları varsayılanla tamamla (ileride yeni alanlar eklendiğinde eski kayıtları bozmamak için)
      return Object.assign(clone(DEFAULT_STATE), parsed);
    } catch (e) {
      return clone(DEFAULT_STATE);
    }
  }

  function set(state) {
    localStorage.setItem(KEY, JSON.stringify(state));
  }

  function reset() {
    localStorage.removeItem(KEY);
  }

  function clone(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  return { get: get, set: set, reset: reset };
})();
