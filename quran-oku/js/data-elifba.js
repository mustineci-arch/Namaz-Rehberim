// Elifba (Arap alfabesi) veri modeli.
// Türkçe konuşan bir öğrenci için: her harfte Arapça glif + Türkçe okunuş + yazılış şekilleri + örnek kelime bulunur.
// levels[0] (elifba) bu aşamada tam doludur. Diğer seviyeler ileride doldurulacak placeholder'lardır.
window.ELIFBA_DATA = {
  levels: [
    {
      id: 'elifba',
      title: 'Elifba Harfleri',
      aciklama: '28 Arap harfini tanı, okunuşunu öğren, dokunarak dinle.',
      unlocked: true,
      letters: [
        { id:'elif', sira:1, arabic:'ا', isimTr:'Elif', okunus:'â',
          sekiller:{ tek:'ا', bas:'ا', orta:'ـا', son:'ـا' },
          ornekKelime:{ arabic:'أَسَد', okunus:'esed', anlam:'aslan' } },
        { id:'be', sira:2, arabic:'ب', isimTr:'Be', okunus:'b',
          sekiller:{ tek:'ب', bas:'بـ', orta:'ـبـ', son:'ـب' },
          ornekKelime:{ arabic:'بَيْت', okunus:'beyt', anlam:'ev' } },
        { id:'te', sira:3, arabic:'ت', isimTr:'Te', okunus:'t',
          sekiller:{ tek:'ت', bas:'تـ', orta:'ـتـ', son:'ـت' },
          ornekKelime:{ arabic:'تَمْر', okunus:'temr', anlam:'hurma' } },
        { id:'se', sira:4, arabic:'ث', isimTr:'Se', okunus:'s (peltek)',
          sekiller:{ tek:'ث', bas:'ثـ', orta:'ـثـ', son:'ـث' },
          ornekKelime:{ arabic:'ثَعْلَب', okunus:'sa\'leb', anlam:'tilki' } },
        { id:'cim', sira:5, arabic:'ج', isimTr:'Cim', okunus:'c',
          sekiller:{ tek:'ج', bas:'جـ', orta:'ـجـ', son:'ـج' },
          ornekKelime:{ arabic:'جَبَل', okunus:'cebel', anlam:'dağ' } },
        { id:'ha', sira:6, arabic:'ح', isimTr:'Ha', okunus:'h (boğazdan)',
          sekiller:{ tek:'ح', bas:'حـ', orta:'ـحـ', son:'ـح' },
          ornekKelime:{ arabic:'حَجَر', okunus:'hacer', anlam:'taş' } },
        { id:'hı', sira:7, arabic:'خ', isimTr:'Hı', okunus:'h (hırıltılı)',
          sekiller:{ tek:'خ', bas:'خـ', orta:'ـخـ', son:'ـخ' },
          ornekKelime:{ arabic:'خُبْز', okunus:'hubz', anlam:'ekmek' } },
        { id:'dal', sira:8, arabic:'د', isimTr:'Dal', okunus:'d',
          sekiller:{ tek:'د', bas:'د', orta:'ـد', son:'ـد' },
          ornekKelime:{ arabic:'دَار', okunus:'dâr', anlam:'ev, yurt' } },
        { id:'zel', sira:9, arabic:'ذ', isimTr:'Zel', okunus:'z (peltek)',
          sekiller:{ tek:'ذ', bas:'ذ', orta:'ـذ', son:'ـذ' },
          ornekKelime:{ arabic:'ذَهَب', okunus:'zeheb', anlam:'altın' } },
        { id:'ra', sira:10, arabic:'ر', isimTr:'Ra', okunus:'r',
          sekiller:{ tek:'ر', bas:'ر', orta:'ـر', son:'ـر' },
          ornekKelime:{ arabic:'رَأْس', okunus:'re\'s', anlam:'baş' } },
        { id:'ze', sira:11, arabic:'ز', isimTr:'Ze', okunus:'z',
          sekiller:{ tek:'ز', bas:'ز', orta:'ـز', son:'ـز' },
          ornekKelime:{ arabic:'زَيْت', okunus:'zeyt', anlam:'zeytinyağı' } },
        { id:'sin', sira:12, arabic:'س', isimTr:'Sin', okunus:'s',
          sekiller:{ tek:'س', bas:'سـ', orta:'ـسـ', son:'ـس' },
          ornekKelime:{ arabic:'سَمَاء', okunus:'semâ', anlam:'gökyüzü' } },
        { id:'şin', sira:13, arabic:'ش', isimTr:'Şin', okunus:'ş',
          sekiller:{ tek:'ش', bas:'شـ', orta:'ـشـ', son:'ـش' },
          ornekKelime:{ arabic:'شَمْس', okunus:'şems', anlam:'güneş' } },
        { id:'sad', sira:14, arabic:'ص', isimTr:'Sad', okunus:'s (kalın)',
          sekiller:{ tek:'ص', bas:'صـ', orta:'ـصـ', son:'ـص' },
          ornekKelime:{ arabic:'صَبْر', okunus:'sabr', anlam:'sabır' } },
        { id:'dad', sira:15, arabic:'ض', isimTr:'Dad', okunus:'d (kalın)',
          sekiller:{ tek:'ض', bas:'ضـ', orta:'ـضـ', son:'ـض' },
          ornekKelime:{ arabic:'ضَوْء', okunus:'dav\'', anlam:'ışık' } },
        { id:'tı', sira:16, arabic:'ط', isimTr:'Tı', okunus:'t (kalın)',
          sekiller:{ tek:'ط', bas:'طـ', orta:'ـطـ', son:'ـط' },
          ornekKelime:{ arabic:'طَيْر', okunus:'tayr', anlam:'kuş' } },
        { id:'zı', sira:17, arabic:'ظ', isimTr:'Zı', okunus:'z (kalın)',
          sekiller:{ tek:'ظ', bas:'ظـ', orta:'ـظـ', son:'ـظ' },
          ornekKelime:{ arabic:'ظُهْر', okunus:'zuhr', anlam:'öğle' } },
        { id:'ayn', sira:18, arabic:'ع', isimTr:'Ayn', okunus:'\' (gırtlaktan)',
          sekiller:{ tek:'ع', bas:'عـ', orta:'ـعـ', son:'ـع' },
          ornekKelime:{ arabic:'عَيْن', okunus:'ayn', anlam:'göz' } },
        { id:'gayn', sira:19, arabic:'غ', isimTr:'Gayn', okunus:'ğ (gırtlaktan)',
          sekiller:{ tek:'غ', bas:'غـ', orta:'ـغـ', son:'ـغ' },
          ornekKelime:{ arabic:'غَيْم', okunus:'gaym', anlam:'bulut' } },
        { id:'fe', sira:20, arabic:'ف', isimTr:'Fe', okunus:'f',
          sekiller:{ tek:'ف', bas:'فـ', orta:'ـفـ', son:'ـف' },
          ornekKelime:{ arabic:'فِيل', okunus:'fîl', anlam:'fil' } },
        { id:'kaf', sira:21, arabic:'ق', isimTr:'Kaf', okunus:'k (kalın)',
          sekiller:{ tek:'ق', bas:'قـ', orta:'ـقـ', son:'ـق' },
          ornekKelime:{ arabic:'قَمَر', okunus:'kamer', anlam:'ay' } },
        { id:'kef', sira:22, arabic:'ك', isimTr:'Kef', okunus:'k',
          sekiller:{ tek:'ك', bas:'كـ', orta:'ـكـ', son:'ـك' },
          ornekKelime:{ arabic:'كِتَاب', okunus:'kitâb', anlam:'kitap' } },
        { id:'lam', sira:23, arabic:'ل', isimTr:'Lam', okunus:'l',
          sekiller:{ tek:'ل', bas:'لـ', orta:'ـلـ', son:'ـل' },
          ornekKelime:{ arabic:'لَيْل', okunus:'leyl', anlam:'gece' } },
        { id:'mim', sira:24, arabic:'م', isimTr:'Mim', okunus:'m',
          sekiller:{ tek:'م', bas:'مـ', orta:'ـمـ', son:'ـم' },
          ornekKelime:{ arabic:'مَاء', okunus:'mâ\'', anlam:'su' } },
        { id:'nun', sira:25, arabic:'ن', isimTr:'Nun', okunus:'n',
          sekiller:{ tek:'ن', bas:'نـ', orta:'ـنـ', son:'ـن' },
          ornekKelime:{ arabic:'نُور', okunus:'nûr', anlam:'nur, ışık' } },
        { id:'vav', sira:26, arabic:'و', isimTr:'Vav', okunus:'v / û',
          sekiller:{ tek:'و', bas:'و', orta:'ـو', son:'ـو' },
          ornekKelime:{ arabic:'وَرْد', okunus:'verd', anlam:'gül' } },
        { id:'he', sira:27, arabic:'ه', isimTr:'He', okunus:'h',
          sekiller:{ tek:'ه', bas:'هـ', orta:'ـهـ', son:'ـه' },
          ornekKelime:{ arabic:'هِلَال', okunus:'hilâl', anlam:'hilal' } },
        { id:'ye', sira:28, arabic:'ي', isimTr:'Ye', okunus:'y / î',
          sekiller:{ tek:'ي', bas:'يـ', orta:'ـيـ', son:'ـي' },
          ornekKelime:{ arabic:'يَد', okunus:'yed', anlam:'el' } }
      ]
    },
    {
      id: 'harekeler',
      title: 'Harekeler (Üstün, Esre, Ötre)',
      aciklama: 'Harflerin üstüne/altına gelen işaretlerle hece okumayı öğren.',
      unlocked: true,
      harekeTanitim: [
        { id:'ustun', sembol:'◌َ', isimTr:'Üstün', aciklama:'Harfin üstüne konur, kısa "e" sesi verir.', ornek:{ arabic:'بَ', okunus:'be' } },
        { id:'esre', sembol:'◌ِ', isimTr:'Esre', aciklama:'Harfin altına konur, kısa "i" sesi verir.', ornek:{ arabic:'بِ', okunus:'bi' } },
        { id:'otre', sembol:'◌ُ', isimTr:'Ötre', aciklama:'Harfin üstüne konur, kısa "u" sesi verir.', ornek:{ arabic:'بُ', okunus:'bu' } }
      ],
      heceler: [] // aşağıda otomatik üretilir, bkz. dosya sonu
    },
    {
      id: 'hece-birlestirme',
      title: 'Bitişik Okuma (Hece Birleştirme)',
      aciklama: 'İki heceyi durmadan, tek bir nefeste birleştirerek okumayı öğren.',
      unlocked: true,
      birlesimTanitim: {
        aciklama: 'Şimdiye kadar her harfi tek başına harekesiyle okudun. Kur\'an okurken harfler art arda gelir ve aralarında durmadan, birleştirerek okunur. Örneğin "بَ" (be) ile "بَ" (be) art arda gelince "be...be" diye durarak değil, "bebe" diye tek seferde okunur.',
        ornek: { arabic: 'بَبَ', okunus: 'bebe' }
      },
      heceler: [] // aşağıda otomatik üretilir, bkz. dosya sonu
    },
    { id:'sukun-sedde-tenvin', title:'Sükun, Şedde, Tenvin', aciklama:'Çok yakında', unlocked:false, letters:[] },
    { id:'med-harfleri', title:'Med Harfleri', aciklama:'Çok yakında', unlocked:false, letters:[] },
    { id:'hece-kelime', title:'Hece ve Kelime Okuma', aciklama:'Çok yakında', unlocked:false, letters:[] }
  ]
};

// ---- Harekeli hece üretimi ----
// 28 harfin her biri, 3 harekeyle (üstün/esre/ötre) birleştirilerek hece listesi otomatik oluşturulur.
// Türkçe okunuş yaklaşık bir transliterasyondur (ince/kalın harf farkları gibi ileri tecvid detayları
// sonraki aşamaya bırakıldı — bkz. README yol haritası); büyük harf (S, D, T, Z, K) kalın harfleri işaret eder.
(function () {
  var FATHA = 'َ', KASRA = 'ِ', DAMMA = 'ُ';
  var KONSONANT = {
    elif:'', be:'b', te:'t', se:'s', cim:'c', ha:'h', 'hı':'h', dal:'d', zel:'z', ra:'r', ze:'z',
    sin:'s', 'şin':'ş', sad:'S', dad:'D', 'tı':'T', 'zı':'Z', ayn:'\'', gayn:'ğ', fe:'f', kaf:'K',
    kef:'k', lam:'l', mim:'m', nun:'n', vav:'v', he:'h', ye:'y'
  };
  var elifbaHarfleri = window.ELIFBA_DATA.levels[0].letters;
  var harekelerLevel = window.ELIFBA_DATA.levels.find(function (l) { return l.id === 'harekeler'; });
  harekelerLevel.heceler = elifbaHarfleri.map(function (h) {
    var k = KONSONANT[h.id] || '';
    return {
      id: h.id,
      isimTr: h.isimTr,
      arabicHarf: h.arabic,
      ustun: { arabic: h.arabic + FATHA, okunus: k + 'e' },
      esre: { arabic: h.arabic + KASRA, okunus: k + 'i' },
      otre: { arabic: h.arabic + DAMMA, okunus: k + 'u' }
    };
  });

  // "Bitişik okuma" pratiği: her harf kendisiyle ikilenip 3 harekeyle birleştirilerek
  // durmadan/akıcı okuma alıştırması oluşturur (örn. بَبَ = "bebe").
  // Elif kendi ünsüz sesi olmayan bir harf olduğundan (KONSONANT['elif']===''), ikilemesi
  // ("ee") anlamlı bir okuma kalıbı oluşturmuyor — bu pratikten hariç tutuldu.
  var birlesimLevel = window.ELIFBA_DATA.levels.find(function (l) { return l.id === 'hece-birlestirme'; });
  birlesimLevel.heceler = elifbaHarfleri.filter(function (h) { return h.id !== 'elif'; }).map(function (h) {
    var k = KONSONANT[h.id] || '';
    return {
      id: h.id,
      isimTr: h.isimTr,
      ustun: { arabic: h.arabic + FATHA + h.arabic + FATHA, okunus: k + 'e' + k + 'e' },
      esre: { arabic: h.arabic + KASRA + h.arabic + KASRA, okunus: k + 'i' + k + 'i' },
      otre: { arabic: h.arabic + DAMMA + h.arabic + DAMMA, okunus: k + 'u' + k + 'u' }
    };
  });
})();
