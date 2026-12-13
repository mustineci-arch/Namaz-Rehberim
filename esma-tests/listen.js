// Dinle ve tekrarla testi (sahte YouTube oynatıcı). Çalıştır: node esma-tests/listen.js
const {chromium}=require('playwright');
const URL=process.env.URL||'http://localhost:8123/';
let pass=0,fail=0;const t=(n,c,x='')=>{c?pass++:fail++;console.log((c?'✓':'✗')+' '+n+(c?'':'  '+x))};
(async()=>{
  const b=await chromium.launch();const page=await (await b.newContext({viewport:{width:390,height:800}})).newPage();
  const errs=[];page.on('pageerror',e=>errs.push(e.message));
  await page.addInitScript(()=>{window.__calls=[];window.YT={Player:class{constructor(id,o){window.__pl=this;this.t=0;setTimeout(()=>o.events.onReady&&o.events.onReady({}),0)}getCurrentTime(){return this.t}getDuration(){return 600}seekTo(s){window.__calls.push(['seek',s]);this.t=s}playVideo(){window.__calls.push(['play'])}pauseVideo(){window.__calls.push(['pause'])}setPlaybackRate(r){window.__calls.push(['rate',r])}destroy(){}}}});
  await page.goto(URL);
  // 3 isim öğrenilmiş, günlük hedef 3, zaman işaretleri 10 isim için: 10,15,20,...
  await page.evaluate(()=>{const S=window.__esma.S;S.learned=3;S.settings.daily=3;for(let i=1;i<=3;i++)S.names[i]={seen:true,level:1,ok:1,lapses:0,gap:0,days:[],due:Date.now()+9e8,first:1};
    localStorage.setItem('esma-rehberim-v2',JSON.stringify(S));localStorage.setItem('esma-sync-v1',JSON.stringify({vid:'PXEktGtb86I',t:{PXEktGtb86I:[10,15,20,25,30,36,41,46,51,56]}}))});
  await page.goto(URL+'#/stats');await page.goto(URL+'#/listen');await page.waitForSelector('#lbody');
  t('L1 aralık: sıradaki ders 4–6',/4–6/.test(await page.textContent('#lbody')));
  await page.click('[data-act=go]');
  let calls=await page.evaluate(()=>window.__calls);
  t('L2 başlangıçta 4. ismin başına (25 sn) sarıyor ve oynatıyor',calls.some(c=>c[0]==='seek'&&c[1]===25)&&calls.some(c=>c[0]==='play'));
  // 5 tekrar: bitiş = 7. ismin başlangıcı = 41
  const loop=async()=>{await page.evaluate(()=>{window.__pl.t=41.1});await page.waitForTimeout(350)};
  await page.evaluate(()=>{window.__calls.length=0});
  await page.click('[data-act=gp][data-v="0"]');await page.click('[data-act=go]').catch(()=>{});
  // gp tıklaması durdurmaz; go durdurur -> yeniden başlat
  let txt=await page.textContent('#lst');
  if(!/Tekrar/.test(txt)){await page.click('[data-act=go]')}
  await page.waitForTimeout(800);await loop();txt=await page.textContent('#lst');
  t('L3 bitişe gelince başa dönüyor ve sayaç 2/5',/Tekrar 2 \/ 5/.test(txt),txt);
  for(let i=0;i<4;i++){await page.waitForTimeout(800);await loop()}
  txt=await page.textContent('#lst');t('L4 5 tekrardan sonra duruyor',/Tamamlandı/.test(txt),txt);
  await page.click('[data-act=fc][data-k="5"]');await page.evaluate(()=>{window.__calls.length=0});await page.click('[data-act=go]');
  t('L5 tek isim: 5. ismin başlangıcına (30 sn) sarıyor',(await page.evaluate(()=>window.__calls)).some(c=>c[0]==='seek'&&c[1]===30));
  await page.click('[data-act=go]');
  await page.click('[data-act=ra]').catch(()=>{});
  await page.fill('#rlo','20');await page.fill('#rhi','22');await page.click('[data-act=ra]');
  t('L6 zaman işareti yoksa uyarı + başlat kapalı',/zaman işareti yok/.test(await page.textContent('#lbody'))&&await page.locator('[data-act=go]').isDisabled());
  t('L7 yatay taşma yok',await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
  t('E konsol hatası yok',!errs.length,errs.join('|'));
  console.log(`\n${pass} geçti, ${fail} kaldı`);await b.close();process.exit(fail?1:0)})();
