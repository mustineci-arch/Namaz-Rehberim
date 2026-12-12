// node tools/make-pdf.js  -> esma/esma-99-isim.pdf (Arapça yazım + okunuş, sabit sıra)
const {chromium}=require('playwright');const fs=require('fs');
const raw=fs.readFileSync(__dirname+'/../esma/data.js','utf8');const D=JSON.parse(raw.replace(/^window.ESMA_DATA=/,'').replace(/;\s*$/,''));
const cells=D.map(d=>`<div class="c"><span class="n">${d.id}</span><span class="a" lang="ar" dir="rtl">${d.arapca}</span><span class="t">${d.isim}</span></div>`).join('');
const html=`<!doctype html><html lang="tr"><meta charset="utf-8"><style>
@page{size:A4;margin:10mm}body{font-family:system-ui,Arial,sans-serif;color:#172e29;margin:0}
h1{font-size:18pt;margin:0 0 2mm;color:#174a40}p{margin:0 0 4mm;font-size:9pt;color:#566860}
.g{display:grid;grid-template-columns:repeat(3,1fr);gap:1.5mm}
.c{border:.3mm solid #cfd9cf;border-radius:2mm;padding:.8mm 2mm;display:grid;grid-template-columns:7mm 1fr;grid-template-rows:auto auto;align-items:center;break-inside:avoid}
.n{grid-row:1/3;font-size:10pt;color:#566860;font-variant-numeric:tabular-nums}
.a{font-family:"Noto Naskh Arabic","Amiri",serif;font-size:16pt;line-height:1.25;color:#185c4b;text-align:right}.t{font-size:9.5pt;font-weight:600}
</style><h1>Esmâ-i Hüsnâ · 99 İsim</h1><p>Sabit sıra (yaygın tertip). Dinlerken gözle takip için. Telaffuz için ses kaydını dinle; okunuş yazısı Arapça telaffuzun yerine geçmez.</p><div class="g">${cells}</div></html>`;
(async()=>{const b=await chromium.launch();const p=await b.newPage();await p.setContent(html);await p.pdf({path:__dirname+'/../esma/esma-99-isim.pdf',format:'A4',printBackground:true});await b.close();console.log('ok')})();
