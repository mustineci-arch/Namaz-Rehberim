// Canlı takip testi (sahte YouTube oynatıcı ile). Çalıştır: node esma-tests/sync.js
const {chromium}=require('playwright');
const URL=process.env.URL||'http://localhost:8123/';
let pass=0,fail=0;const t=(n,c,x='')=>{c?pass++:fail++;console.log((c?'✓':'✗')+' '+n+(c?'':'  '+x))};
(async()=>{
  const b=await chromium.launch();const ctx=await b.newContext({viewport:{width:390,height:800}});const page=await ctx.newPage();
  const errs=[];page.on('pageerror',e=>errs.push(e.message));
  await page.addInitScript(()=>{window.YT={Player:class{constructor(id,o){window.__pl=this;window.__vid=o.videoId;this.t=0;this.o=o;setTimeout(()=>o.events.onReady&&o.events.onReady({target:this}),0)}getCurrentTime(){return this.t}seekTo(s){this.t=s}setPlaybackRate(){}destroy(){}}}});
  await page.goto(URL+'#/sync');await page.waitForSelector('#sybody');
  t('S0 varsayılan video kimliği',await page.evaluate(()=>window.__vid)==='PXEktGtb86I');
  t('S1 zamanlama modunda başlıyor, ilk isim bekliyor',/Allah/.test(await page.textContent('#big')));
  const times=[18,23.5,29,35];
  for(const s of times){await page.evaluate(x=>{window.__pl.t=x},s);await page.click('[data-act=mark]')}
  t('S2 4 zaman kaydedildi',(await page.evaluate(()=>JSON.parse(localStorage.getItem('esma-sync-v1')).t.PXEktGtb86I)).length===4);
  t('S3 sıradaki isim 5. isim',/El-Kuddûs|Kuddûs/.test(await page.textContent('#big')));
  await page.click('[data-act=undo]');t('S4 geri al',(await page.evaluate(()=>JSON.parse(localStorage.getItem('esma-sync-v1')).t.PXEktGtb86I)).length===3);
  await page.click('[data-act=m][data-v=play]');
  const at=async s=>{await page.evaluate(x=>{window.__pl.t=x},s);await page.waitForTimeout(450);return page.textContent('#big')};
  t('S5 başlangıçta isim yok (intro)',/Başlangıç/.test(await at(5)));
  t('S6 18 sn: 1. isim Allah',/Allah/.test(await at(18.2))&&/1 \/ 99/.test(await page.textContent('#big')));
  t('S7 24 sn: 2. isim Er-Rahmân',/Er-Rahmân/.test(await at(24)));
  t('S8 40 sn: 3. isim (son işaretli) Er-Rahîm',/Er-Rahîm/.test(await at(40)));
  t('S9 geri sarınca 1. isim',/Allah/.test(await at(19)));
  await page.evaluate(()=>{window.__pl.t=24.5});await page.waitForTimeout(450);await page.click('[data-act=fix]');
  t('S10 düzeltme: 2. ismin zamanı güncellendi',(await page.evaluate(()=>JSON.parse(localStorage.getItem('esma-sync-v1')).t.PXEktGtb86I[1]))===24.5);
  await page.reload();await page.waitForSelector('#sybody');
  t('S11 yenileyince zamanlar korunuyor ve takip modunda açılıyor',await page.locator('[data-act=m][data-v=play].primary').count()===1);
  await page.click('[data-act=m][data-v=set]');await page.fill('#timp','0:10\n0:20\n1:05');await page.click('[data-act=imp]');
  t('S12 içe aktarma (m:ss)',JSON.stringify(await page.evaluate(()=>JSON.parse(localStorage.getItem('esma-sync-v1')).t.PXEktGtb86I))==='[10,20,65]');
  await page.fill('#timp','0:30\n0:10');await page.click('[data-act=imp]');t('S13 azalan liste reddedilir',/geçersiz/.test(await page.textContent('#smsg')));
  t('S14 mobilde yatay taşma yok',await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
  await page.goto(URL+'#/stats');t('S15 diğer ekranda alt menü geri geldi',await page.locator('nav').isVisible());
  t('E konsol hatası yok',!errs.length,errs.join('|'));
  console.log(`\n${pass} geçti, ${fail} kaldı`);await b.close();process.exit(fail?1:0)})();
