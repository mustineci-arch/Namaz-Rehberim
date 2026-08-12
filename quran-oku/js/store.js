// localStorage tabanlı basit ilerleme deposu.
// Namaz-Rehberim'deki Store deseninin (get/set/reset) bu uygulamaya uyarlanmış hali.
window.Store = (function () {
  var KEY = 'ko_state';
  var DEFAULT_STATE = {
    ogrenilenHarfler: [],
    ogrenilenHeceler: [], // harekeler seviyesinde "öğrendim" işaretlenen harf id'leri (üstün+esre+ötre üçlüsü birlikte)
    ogrenilenBirlesikHeceler: [], // hece-birlestirme seviyesinde "öğrendim" işaretlenen harf id'leri
    seviyeIlerleme: { elifba: 0, harekeler: 0, 'hece-birlestirme': 0 },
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
      // Eksik alanları varsayılanla tamamla (ileride yeni alanlar eklendiğinde eski kayıtları bozmamak için).
      // seviyeIlerleme/quizStats gibi iç içe objelerde de eksik anahtarlar tamamlanır (üst seviye
      // Object.assign eski kayıtlarda yeni bir seviye anahtarını sessizce kaybettirmesin diye).
      var merged = Object.assign(clone(DEFAULT_STATE), parsed);
      merged.seviyeIlerleme = Object.assign(clone(DEFAULT_STATE.seviyeIlerleme), parsed.seviyeIlerleme || {});
      merged.quizStats = Object.assign(clone(DEFAULT_STATE.quizStats), parsed.quizStats || {});
      return merged;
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
