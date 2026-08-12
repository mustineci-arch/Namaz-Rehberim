// Sesli okuma (tap-to-listen) yardımcı modülü.
// Tarayıcının yerleşik Web Speech API'sini kullanır — ayrı ses dosyası indirmeye gerek yok.
// NOT: Bu, gerçek/profesyonel bir tecvid kaydının yerini tutmaz; pratik bir başlangıçtır.
window.TTS = (function () {
  var supported = typeof window !== 'undefined' && 'speechSynthesis' in window;

  function speak(text, lang) {
    if (!text) return;
    if (!supported) {
      console.warn('Bu tarayıcı sesli okumayı desteklemiyor.');
      return;
    }
    try {
      window.speechSynthesis.cancel(); // önceki okumayı kes, üst üste binmesin
      var utter = new SpeechSynthesisUtterance(text);
      utter.lang = lang || 'ar-SA';
      utter.rate = 0.8; // harf/kelime öğrenirken biraz yavaş okusun
      window.speechSynthesis.speak(utter);
    } catch (e) {
      console.warn('Sesli okuma başarısız oldu:', e);
    }
  }

  // Sayfa içinde data-tts özniteliği taşıyan tüm elemanlara tıklama dinleyicisi bağlar.
  // Örnek: <button class="tts-btn" data-tts="ا" data-tts-lang="ar-SA">🔊</button>
  function bindAll(root) {
    var scope = root || document;
    var nodes = scope.querySelectorAll('[data-tts]');
    nodes.forEach(function (node) {
      node.addEventListener('click', function (ev) {
        ev.stopPropagation();
        speak(node.getAttribute('data-tts'), node.getAttribute('data-tts-lang'));
      });
    });
  }

  return { speak: speak, bindAll: bindAll, supported: supported };
})();
