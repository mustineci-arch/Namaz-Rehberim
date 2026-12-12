// Kabul testleri: node esma-tests/accept.js  (önce: cd esma && python3 -m http.server 8123)
const {chromium}=require('playwright');
const URL=process.env.URL||'http://localhost:8123/';
const D=require('fs').readFileSync(__dirname+'/../esma/data.js','utf8');const data=JSON.parse(D.replace(/^window.ESMA_DATA=/,'').replace(/;\s*$/,''));
let pass=0,fail=0;const t=(n,c,x='')=>{c?pass++:fail++;console.log((c?'✓':'✗')+' '+n+(c?'':'  '+x))};
const byName=n=>data.find(d=>d.isim===n);
async function answer(page,good=true){ // tek soruyu cevapla
  const h=await page.evaluate(()=>({h1:document.querySelector('h1')?.textContent,opts:[...document.querySelectorAll('.opts button')].map(b=>b.textContent.trim()),h2:document.querySelector('.card h2')?.textContent,em:document.querySelector('.card em')?.textContent,strong:[...document.querySelectorAll('.card strong')].map(s=>s.textContent),pick:!!document.querySelector('.pick'),inp:!!document.querySelector('#ans'),chips:[...document.querySelectorAll('.chip')].map(b=>b.textContent.trim())}));
  if(h.pick){const ids=h.chips.map(c=>data.find(d=>d.isim===c).id).sort((a,b)=>a-b);const order=good?ids:ids.reverse();
    for(const id of order)await page.click(`.chip[data-k="${id}"]`);await page.click('[data-act=chk]');await page.click('[data-act=cont]');return}
  if(h.inp){const prevText=h.strong[0]||'';const nextT=h.strong[h.strong.length-1]||'';
    const pm=prevText.match(/^(\d+)/),nm_=nextT.match(/^(\d+)/);const id=pm?+pm[1]+1:(nm_?+nm_[1]-1:1);
    await page.fill('#ans',good?data[id-1].isim:'zzz');await page.click('[data-act=chk]');
    if(!good){await page.click('[data-act=no]')}else await page.click('[data-act=cont]');return}
  let target;
  if(h.em){target=data.find(d=>d.kisaAnlam===h.em).id}
  else if(h.h2&&h.opts.some(o=>data.some(d=>d.kisaAnlam===o))){target=byName(h.h2).id}
  else{const m=h.strong.map(s=>s.match(/^(\d+) · /)).find(Boolean);const nb=+m[1];const isNext=await page.evaluate(()=>document.querySelector('.card p').textContent.includes('SONRA'));target=isNext?nb+1:nb-1}
  const td=data[target-1];
  const lab=h.em?(td.isim+'  '+td.arapca):(h.h2&&h.opts.some(o=>data.some(d=>d.kisaAnlam===o))?td.kisaAnlam:td.isim);
  let pick=good?lab:h.opts.find(o=>o!==lab);
  await page.locator('.opts button',{hasText:pick}).first().click();await page.click('[data-act=cont]')}
async function runUntil(page,good,sel){for(let i=0;i<60;i++){if(await page.locator(sel).count())return true;await answer(page,good)}return false}
async function learnLesson(page,good=true){
  await page.goto(URL+'#/stats');await page.goto(URL+'#/learn');await page.click('[data-act=go]');
  // zincir/tekrar
  for(let g=0;g<200;g++){
    if(await page.locator('h1:has-text("Yeni isim")').count())break;
    if(await page.locator('[data-act=show]').count()){await page.click('[data-act=show]');await page.click('[data-act=r2]')}
    else break}
  while(await page.locator('[data-act=conf]').count()&&await page.locator('h1:has-text("Yeni isim")').count()){
    const fin=page.locator('[data-act=fin]');if(await fin.isEnabled())break;
    if(await page.locator('[data-act=mean]').count())await page.click('[data-act=mean]');await page.click('[data-act=conf]')}
  await page.click('[data-act=fin]');
  await runUntil(page,good,'h1:has-text("Ders tamamlandı"), h1:has-text("geçilmedi")');
}
(async()=>{
  const b=await chromium.launch();const ctx=await b.newContext({viewport:{width:360,height:740},serviceWorkers:'allow'});const page=await ctx.newPage();
  const errs=[];page.on('pageerror',e=>errs.push(e.message));page.on('console',m=>m.type()==='error'&&errs.push(m.text()));
  await page.goto(URL);await page.waitForSelector('h1');
  // 1
  t('1 data 99 benzersiz, id 1-99, dolu, son Es-Sabûr',data.length===99&&new Set(data.map(d=>d.id)).size===99&&data.every((d,i)=>d.id===i+1&&d.isim&&d.arapca&&d.kisaAnlam&&d.ayrintiliAnlam)&&data[98].isim==='Es-Sabûr');
  // 2
  await page.goto(URL+'#/list');let ok2=true;
  for(const id of [1,50,99]){const btn=page.locator(`[data-act=dt][data-k="${id}"]`);await btn.click();const vis=await page.locator('#d'+id).isVisible();const short=await page.locator(`#n${id} .muted`).first().isVisible();await btn.click();const hid=!(await page.locator('#d'+id).isVisible());ok2=ok2&&vis&&short&&hid}
  t('2 detay aç/kapa, kısa anlam kalıyor',ok2);
  // aynı anda iki ayrıntı
  await page.click('[data-act=dt][data-k="1"]');await page.click('[data-act=dt][data-k="2"]');t('2b ayrıntılar birbirini kapatmıyor',await page.locator('#d1').isVisible()&&await page.locator('#d2').isVisible());
  t('3a listede ayrıntı açmak öğrenildi saymıyor',(await page.evaluate(()=>window.__esma.S.learned))===0);
  // 3
  await page.goto(URL+'#/learn');const intro=await page.textContent('#app');t('3 ders yalnız 1–3 ile başlıyor (Allah, Er-Rahmân, Er-Rahîm)',/Allah/.test(intro)&&/Er-Rahmân/.test(intro)&&/Er-Rahîm/.test(intro)&&!/El-Melik/.test(intro));
  // 4 başarısız
  await learnLesson(page,false);
  t('4a başarısız blok: ilerleme 0',await page.evaluate(()=>window.__esma.S.learned)===0&&await page.locator('h1:has-text("geçilmedi")').count()===1);
  await page.goto(URL+'#/stats');await page.goto(URL+'#/learn');t('4a2 sonraki ders hâlâ 1–3',/Allah/.test(await page.textContent('#app')));
  // başarılı
  await learnLesson(page,true);
  t('4b başarılı blok: 3 isim öğrenildi',await page.evaluate(()=>window.__esma.S.learned)===3&&await page.locator('h1:has-text("Ders tamamlandı")').count()===1);
  await page.goto(URL+'#/stats');await page.goto(URL+'#/learn');t('4c sonraki ders 4–6',/El-Melik|Es-Selâm|Kuddûs|El-Kuddûs/.test(await page.textContent('#app'))&&/04|\b4\b/.test(await page.textContent('#app')));
  // 5 tekrar
  const st=await page.evaluate(()=>{const S=window.__esma.S;S.names[1].due=Date.now()-1;S.names[2].due=Date.now()-1;S.names[3].due=Date.now()-1;return 1});
  await page.goto(URL+'#/review');t('5a tekrar listesi sabit sıra',(await page.locator('.card.hl li').allTextContents()).map(s=>parseInt(s)).join()==='1,2,3');
  await page.click('[data-act=do]');
  await page.click('[data-act=show]');await page.click('[data-act=r0]'); // 1 yanlış
  await page.click('[data-act=show]');await page.click('[data-act=r2]'); // 2 doğru
  await page.click('[data-act=show]');await page.click('[data-act=r3]'); // 3 çok iyi
  // retry 1
  await page.click('[data-act=show]');await page.click('[data-act=r2]');
  const s5=await page.evaluate(()=>{const n=window.__esma.S.names;return [n[1],n[2],n[3]].map(x=>({l:x.level,d:x.due,h:x.hard}))});
  const now=Date.now();
  t('5b yanlış: zor listesinde, yarın tekrar',s5[0].h&&Math.abs(s5[0].d-now-864e5)<3e5);
  t('5c doğru: aralık uzadı (1 gün), çok iyi: ek basamak (3 gün)',s5[1].l===1&&Math.abs(s5[1].d-now-864e5)<3e5&&s5[2].l===2&&Math.abs(s5[2].d-now-3*864e5)<3e5,JSON.stringify(s5));
  // 6 kalıcılık
  await page.reload();t('6a yenileyince kayıt korunuyor',await page.evaluate(()=>window.__esma.S.learned)===3);
  await page.goto(URL+'#/settings');
  const exp=await page.evaluate(()=>JSON.stringify(window.__esma.S));
  await page.evaluate(()=>{localStorage.clear()});await page.reload();t('6b temizlenince sıfır',await page.evaluate(()=>window.__esma.S.learned)===0);
  await page.goto(URL+'#/settings');await page.fill('#imp',exp);await page.click('[data-act=im]');t('6c içe aktarma',await page.evaluate(()=>window.__esma.S.learned)===3);
  await page.fill('#imp','{"v":9}');await page.click('[data-act=im]');t('6d geçersiz yedek reddedildi',/Desteklenmeyen/.test(await page.textContent('#msg'))&&await page.evaluate(()=>window.__esma.S.learned)===3);
  let asked=false;page.once('dialog',d=>{asked=true;d.dismiss()});await page.click('[data-act=rs]');t('6e sıfırlama onay istiyor, iptalde silmiyor',asked&&await page.evaluate(()=>window.__esma.S.learned)===3);
  // eski sayaç
  await page.evaluate(()=>{localStorage.clear();localStorage.setItem('esma-rehberim-sirali-v1','7')});await page.goto(URL);await page.reload();
  t('6f eski sayaç: öğrenildi sayılmıyor, kontrol bekliyor',await page.evaluate(()=>window.__esma.S.learned===0&&window.__esma.S.checkpoint&&window.__esma.S.checkpoint.upto===7));
  // 7
  await page.goto(URL);t('7 YouTube tam URL, yeni sekme',await page.getAttribute('a.yt','href')==='https://youtu.be/PXEktGtb86I'&&await page.getAttribute('a.yt','target')==='_blank');
  // 8
  let ovf=[];for(const r of ['','learn','list','review','quiz','stats','settings']){await page.goto(URL+'#/'+r);const w=await page.evaluate(()=>document.documentElement.scrollWidth-innerWidth);if(w>0)ovf.push(r+':'+w)}
  t('8a mobilde yatay taşma yok',!ovf.length,ovf.join());
  await page.goto(URL+'#/list');t('8b Arapça rtl+lang',await page.locator('.ar-s[lang=ar][dir=rtl]').count()===99);
  await page.goto(URL+'#/settings');await page.click('[data-act=t][data-v=dark]');t('8c koyu tema',await page.getAttribute('html','data-theme')==='dark');await page.click('[data-act=t][data-v=system]');
  await page.click('[data-act=h]');await page.goto(URL+'#/list');t('8d anlam gizleme',await page.locator('[data-act=mn]').count()===99);
  await page.goto(URL+'#/settings');await page.click('[data-act=h]');
  // 9 offline
  await page.goto(URL);await page.evaluate(()=>navigator.serviceWorker.ready);await page.waitForTimeout(800);await page.reload();await page.waitForTimeout(500);
  await ctx.setOffline(true);await page.goto(URL+'#/list').catch(()=>{});await page.reload().catch(()=>{});
  t('9 çevrimdışı: liste ve veri açılıyor',await page.locator('article.card').count()===99);await ctx.setOffline(false);
  // 10 tamamlanma
  await page.evaluate(()=>{const s=window.__esma.S;s.checkpoint=null;s.learned=99;for(let i=1;i<=99;i++)s.names[i]=Object.assign(s.names[i]||{level:0,ok:0,lapses:0,gap:0,days:[]},{seen:true,due:Date.now()-1});localStorage.setItem('esma-rehberim-v2',JSON.stringify(s))});
  await page.goto(URL);await page.reload();
  await page.goto(URL+'#/review');await page.click('[data-act=do]');await page.click('[data-act=show]');await page.click('[data-act=r2]');
  await page.goto(URL+'#/learn');const done=await page.textContent('#app');
  await page.goto(URL+'#/quiz');const qn=await page.locator('[data-act=m]:not([disabled])').count();
  t('10 99 sonrası tekrar/sınav sürüyor, ilerleme 99',/tamamlandı/.test(done)&&qn===8&&await page.evaluate(()=>window.__esma.S.learned)===99);
  // sınav türleri çalışıyor
  let qok=true;for(const m of ['next','prev','n2m','m2n','type','order']){await page.goto(URL+'#/stats');await page.goto(URL+'#/quiz');await page.click(`[data-act=m][data-m=${m}]`);const f=await runUntil(page,true,'h1:has-text("sonuç")');qok=qok&&f;if(!f)console.log('quiz mod başarısız',m)}
  t('S sınav modları sonuna kadar çalışıyor',qok);
  // kartlar
  await page.evaluate(()=>{const S=window.__esma.S;S.learned=6;for(let i=1;i<=6;i++)S.names[i]=Object.assign(S.names[i]||{level:0,ok:0,lapses:0,gap:0,days:[]},{seen:true,due:Date.now()+9e8});localStorage.setItem('esma-rehberim-v2',JSON.stringify(S))});
  await page.goto(URL+'#/stats');await page.reload();await page.goto(URL+'#/cards');await page.click('[data-act=fl]');
  let nk=0;for(let g=0;g<30;g++){if(await page.locator('h1:has-text("Kartlar bitti")').count())break;await page.click('#fc');await page.click(g===0?'[data-act=no]':'[data-act=yes]');nk++}
  t('K1 karteikarten: bitiyor, yanlış kart tekrar geliyor',nk===7&&await page.evaluate(()=>window.__esma.S.names[1].hard===true),String(nk));
  await page.goto(URL+'#/stats');await page.goto(URL+'#/cards');await page.click('[data-act=mt]');
  const lefts=await page.locator('[data-act=l]').count();
  const wrongId=await page.evaluate(()=>0);
  for(let r=0;r<1;r++){const ids=await page.locator('[data-act=l]').evaluateAll(b=>b.map(x=>+x.dataset.k));
    // önce bir yanlış deneme
    await page.click(`[data-act=l][data-k="${ids[0]}"]`);await page.click(`[data-act=r][data-k="${ids[1]}"]`);await page.waitForTimeout(900);
    for(const id of ids){await page.click(`[data-act=l][data-k="${id}"]`);await page.click(`[data-act=r][data-k="${id}"]`)}}
  t('K2 eşleştirme tamamlanıyor',lefts===5&&await page.locator('h1:has-text("Eşleştirme")').count()&&/4 \/ 5/.test(await page.textContent('#app')),await page.textContent('#app'));
  await page.goto(URL+'#/stats');await page.goto(URL+'#/follow');
  t('F1 takip sayfası: 99 isim sırayla, yatay taşma yok',await page.locator('.fc').count()===99&&(await page.locator('.fc .fn').allTextContents()).map(Number).every((n,i)=>n===i+1)&&await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
  await page.click('.fc[data-k="40"]');t('F2 işaretleme',await page.locator('.fc.on').count()===1);
  await page.click('[data-act=pdf]').catch(()=>{});const pdf=await page.request.get(URL+'esma-99-isim.pdf');t('F3 PDF erişilebilir',pdf.ok()&&(await pdf.body()).slice(0,4).toString()==='%PDF');
  t('E konsol hatası yok',!errs.length,errs.join(' | '));
  console.log(`\n${pass} geçti, ${fail} kaldı`);await b.close();process.exit(fail?1:0)})();
