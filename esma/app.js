(()=>{
'use strict';
const D=window.ESMA_DATA,N=D.length,DAY=864e5,MIN=6e4;
const INT=[10*MIN/DAY,1,3,7,14,30];            // tekrar aralıkları (gün): ders içi ~10 dk, 1, 3, 7, 14, 30
const KEY='esma-rehberim-v2',OLD='esma-rehberim-sirali-v1';
const YT='https://youtu.be/PXEktGtb86I';
const NOTE='Kaynak: başlangıç verisi (özet). Arapça yazım, anlam ve benzer isim farkları Diyanet / TDV İslâm Ansiklopedisi ile henüz bağımsız doğrulanmadı; kısa anlam tüm manaları kapsamaz.';
const byId=id=>D[id-1];
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const pad=n=>String(n).padStart(2,'0');
const ymd=t=>{const d=new Date(t);return d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate())};
const shuffle=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const fmt=t=>t?new Date(t).toLocaleString('tr-TR',{day:'numeric',month:'long',hour:'2-digit',minute:'2-digit'}):'—';
let S,persist=true,acts={};

/* ---------- Durum ---------- */
const def=()=>({v:2,settings:{daily:3,theme:'system',hide:false},learned:0,names:{},lessonDates:[],lessons:0,lastStudy:null,checkpoint:null,quiz:{asked:0,correct:0},done:false,xp:0,log:{}});
const num=(x,lo,hi,d)=>{x=Number(x);return Number.isFinite(x)?Math.min(hi,Math.max(lo,Math.round(x))):d};
function sanitize(x){
  const s=def();if(!x||typeof x!=='object')return s;
  if(x.settings){s.settings.daily=[2,3,5,10,15,20].includes(x.settings.daily)?x.settings.daily:3;
    s.settings.theme=['system','light','dark'].includes(x.settings.theme)?x.settings.theme:'system';s.settings.hide=!!x.settings.hide}
  s.learned=num(x.learned,0,N,0);
  if(x.names&&typeof x.names==='object')for(const k in x.names){const id=+k;if(!(id>=1&&id<=N))continue;const o=x.names[k]||{};
    s.names[id]={seen:!!o.seen,legacy:!!o.legacy,hard:!!o.hard,first:+o.first||0,due:+o.due||0,lastAt:+o.lastAt||0,lastOk:+o.lastOk||0,
      level:num(o.level,0,5,0),ok:num(o.ok,0,1e6,0),lapses:num(o.lapses,0,1e6,0),gap:Math.max(0,+o.gap||0),
      days:Array.isArray(o.days)?[...new Set(o.days.filter(d=>/^\d{4}-\d\d-\d\d$/.test(d)))].slice(-60):[],
      lastRes:['wrong','hard','good','easy'].includes(o.lastRes)?o.lastRes:''}}
  for(let i=1;i<=s.learned;i++)if(!s.names[i])s.names[i]={seen:true,legacy:false,hard:false,first:0,due:Date.now(),lastAt:0,lastOk:0,level:0,ok:0,lapses:0,gap:0,days:[],lastRes:''};
  s.lessonDates=Array.isArray(x.lessonDates)?x.lessonDates.filter(d=>/^\d{4}-\d\d-\d\d$/.test(d)).slice(-400):[];
  s.lessons=num(x.lessons,0,1e5,0);s.lastStudy=x.lastStudy&&typeof x.lastStudy==='object'?{route:/^[a-z]*$/.test(x.lastStudy.route)?x.lastStudy.route:'',at:+x.lastStudy.at||0}:null;
  if(x.checkpoint&&x.checkpoint.upto>=1&&x.checkpoint.upto<=N)s.checkpoint={upto:num(x.checkpoint.upto,1,N,10),legacy:!!x.checkpoint.legacy};
  if(x.quiz){s.quiz.asked=num(x.quiz.asked,0,1e7,0);s.quiz.correct=Math.min(s.quiz.asked,num(x.quiz.correct,0,1e7,0))}
  s.xp=num(x.xp,0,1e8,0);
  if(x.log&&typeof x.log==='object')for(const k in x.log){if(/^\d{4}-\d\d-\d\d$/.test(k)){const l=x.log[k]||{};s.log[k]={n:num(l.n,0,99,0),r:num(l.r,0,1e5,0),xp:num(l.xp,0,1e6,0)}}}
  s.done=!!x.done&&s.learned>=N;return s}
function save(){try{localStorage.setItem(KEY,JSON.stringify(S));persist=true}catch(e){persist=false}
  const el=document.getElementById('saved');if(el)el.textContent=persist?'✓ Kaydedildi '+new Date().toLocaleTimeString('tr-TR',{hour:'2-digit',minute:'2-digit'}):'⚠ Kaydedilemiyor'}
const tLog=()=>{const k=ymd(Date.now());return S.log[k]||(S.log[k]={n:0,r:0,xp:0})};
const addXp=x=>{S.xp+=x;tLog().xp+=x};
const todayLog=()=>S.log[ymd(Date.now())]||{n:0,r:0,xp:0};
const hasAct=t=>{const l=S.log[ymd(t)];return !!(l&&(l.n||l.r))};
function streak(){let n=0,t=Date.now();if(!hasAct(t))t-=DAY;while(hasAct(t)){n++;t-=DAY}return n}
function bestStreak(){const ks=Object.keys(S.log).filter(k=>S.log[k].n||S.log[k].r).sort();let b=0,c=0,p=0;for(const k of ks){const t=new Date(k+'T12:00:00').getTime();c=p&&Math.round((t-p)/DAY)===1?c+1:1;b=Math.max(b,c);p=t}return b}
const level=()=>Math.floor(Math.sqrt(S.xp/40))+1;
function legacyImport(n){n=num(n,1,N,0);if(!n)return false;
  for(let i=1;i<=n;i++){const o=nm(i);o.seen=true;o.legacy=true}
  S.checkpoint={upto:n,legacy:true};return true}
function load(){
  try{const r=localStorage.getItem(KEY);if(r){S=sanitize(JSON.parse(r));return}}catch(e){persist=false}
  S=def();
  try{const o=parseInt(localStorage.getItem(OLD),10);if(o>0){legacyImport(o);save()}}catch(e){}
}
const nm=id=>S.names[id]||(S.names[id]={seen:false,legacy:false,hard:false,first:0,due:0,lastAt:0,lastOk:0,level:0,ok:0,lapses:0,gap:0,days:[],lastRes:''});

/* ---------- Öğrenme mantığı ---------- */
function status(id){
  const n=S.names[id];
  if(id<=S.learned){return n&&n.days.length>=3&&n.gap>=7?'pekişti':'öğrenildi'}
  if(n&&n.legacy)return 'önceki onay';
  return n&&n.seen?'okundu':'kilitli';
}
const slug=s=>s.replace(/ş/g,'s').replace(/ö/g,'o').replace(/î/g,'i').replace(/ğ/g,'g').replace(/ü/g,'u');
function rate(id,r,now=Date.now()){
  const n=nm(id);n.seen=true;n.first=n.first||now;n.lastAt=now;
  n.lastRes=['wrong','hard','good','easy'][r];
  S.quiz.asked++;if(r>=2)S.quiz.correct++;tLog().r++;addXp(r>=2?3:1);
  if(r===0){n.level=Math.max(0,n.level-1);n.lapses++;n.hard=true;n.due=now+DAY}
  else if(r===1){n.hard=true;n.due=Math.min(n.due||Infinity,now+DAY)}
  else if(!n.due||n.due<=now){            // aralık yalnızca tekrar zamanı gelmişse uzar
    const gap=n.lastOk?(now-n.lastOk)/DAY:0;n.gap=Math.max(n.gap,gap);
    n.level=Math.min(5,n.level+(r===3?2:1));n.due=now+INT[n.level]*DAY;n.ok++;n.lastOk=now;n.hard=false;
    const d=ymd(now);if(!n.days.includes(d))n.days.push(d)
  }else{n.lastOk=n.lastOk||now;const d=ymd(now);if(r>=2&&!n.days.includes(d)&&id<=S.learned)n.days.push(d)}
  save()}
const dueIds=()=>{const now=Date.now(),a=[];for(let i=1;i<=S.learned;i++){const n=S.names[i];if(n&&(!n.due||n.due<=now))a.push(i)}return a};
const hardIds=()=>{const a=[];for(let i=1;i<=S.learned;i++)if(S.names[i]&&S.names[i].hard)a.push(i);return a};
function schedule(id,now=Date.now()){const n=nm(id);n.seen=true;n.first=n.first||now;n.level=0;n.due=now+10*MIN}
function afterAdvance(prev){
  const L=S.learned;
  if(L>=N&&prev<N)S.checkpoint={upto:N,legacy:false};
  else if(Math.floor(L/10)>Math.floor(prev/10))S.checkpoint={upto:Math.floor(L/10)*10,legacy:false}}
function todayDone(){return S.lessonDates.includes(ymd(Date.now()))}
const touch=r=>{S.lastStudy={route:r,at:Date.now()};save()};

/* ---------- Yardımcılar (arayüz) ---------- */
const app=$('#app');
function view(html,a){app.innerHTML=html;acts=a||{};const f=$('h1',app);document.title=(f?f.textContent+' – ':'')+'Esmâ Rehberim';if(f){f.tabIndex=-1}}
app.addEventListener('click',e=>{const b=e.target.closest('[data-act]');if(b&&!b.disabled&&acts[b.dataset.act])acts[b.dataset.act](b,e)});
const live=t=>{$('#live').textContent=t};
const arabic=(t,c='ar-s')=>`<div class="${c}" lang="ar" dir="rtl">${esc(t)}</div>`;
const badge=id=>{const s=status(id);return `<span class="badge s-${slug(s).replace(/ /g,'-')}">${s}</span>`};
const pct=()=>Math.round(100*S.learned/N);
const progressBar=(v,m,l)=>`<div class="progress" role="progressbar" aria-label="${l}" aria-valuemin="0" aria-valuemax="${m}" aria-valuenow="${v}"><span style="width:${100*v/m}%"></span></div>`;
const ytBtn=()=>`<a class="btn yt" href="${YT}" target="_blank" rel="noopener noreferrer" data-yt><span aria-hidden="true">▶</span> YouTube’da dinle</a>`;
const pos=id=>pad(id);
function applyTheme(){const t=S.settings.theme,r=document.documentElement;if(t==='system')r.removeAttribute('data-theme');else r.setAttribute('data-theme',t)}
function nameCard(id,{meaning=true,detail=false}={}){const d=byId(id);
  return `<div class="item"><span class="num">${pos(id)}</span><div class="names"><h2>${esc(d.isim)}</h2>${meaning?`<p class="muted" style="margin:0">${esc(d.kisaAnlam)}</p>`:''}</div>${arabic(d.arapca)}</div>`}

/* ---------- Oturum bileşenleri ---------- */
// Aktif hatırlama: mode 'name' (isim gösterilir) | 'next' (önceki isim gösterilir, sıradaki istenir)
function recall(ids,o){
  const q=ids.map(id=>({id,retry:false}));let i=0,rev=false;const res={};
  function draw(){
    if(i>=q.length)return o.onDone(res);
    const it=q[i],id=it.id,d=byId(id),p=id>1?byId(id-1):null,n=id<N?byId(id+1):null;
    let front;
    if(o.mode==='next'){front=p?`<p class="ctx">Önceki isim</p><div class="card"><h2>${pos(id-1)} · ${esc(p.isim)}</h2>${arabic(p.arapca,'ar-big')}</div><p><strong>Sıradaki isim hangisi?</strong> Anlamını da düşün.</p>`
      :`<p><strong>Listenin ilk ismi hangisi?</strong> Anlamını da düşün.</p>`}
    else front=`${p?`<p class="ctx">Öncesi: ${pos(id-1)} · ${esc(p.isim)}</p>`:'<p class="ctx">Listenin ilk ismi</p>'}<div class="card"><h2>${pos(id)} · ${esc(d.isim)}</h2>${arabic(d.arapca,'ar-big')}</div><p><strong>Anlamını ve sıradaki ismi hatırla.</strong></p>`;
    const back=`<div class="card hl">${o.mode==='next'?`<h2>${pos(id)} · ${esc(d.isim)}</h2>${arabic(d.arapca,'ar-big')}`:''}<p>${esc(d.kisaAnlam)}</p>${n&&o.mode!=='next'?`<p class="ctx">Sıradaki: ${pos(id+1)} · ${esc(n.isim)}</p>`:''}</div>
      <p><strong>Ne kadar hatırladın?</strong></p><div class="rate"><button data-act="r0">Hatırlamadım</button><button data-act="r1">Zor hatırladım</button><button data-act="r2" class="primary">Doğru hatırladım</button><button data-act="r3">Çok iyi biliyorum</button></div>`;
    view(`<h1>${esc(o.title)}</h1>${progressBar(i,q.length,'Oturum ilerlemesi')}<p class="ctx">${i+1} / ${q.length}${it.retry?' · yanlışlar yeniden':''}</p>${front}${rev?back:`<button class="primary" data-act="show">Cevabı göster</button>`}`,
      {show(){rev=true;draw();$('[data-act=r2]').focus()},r0:()=>go(0),r1:()=>go(1),r2:()=>go(2),r3:()=>go(3)})}
  function go(r){const it=q[i];
    if(!it.retry){res[it.id]=r;if(o.rate!==false)rate(it.id,r);if(r===0&&o.retry!==false)q.push({id:it.id,retry:true})}
    rev=false;i++;draw()}
  draw()}

// Yeni isim kartları
function cards(ids,onDone){
  let i=0;const shown={},conf={};
  function draw(){const id=ids[i],d=byId(id),hide=S.settings.hide&&!shown[id];nm(id).seen=true;save();
    const all=ids.every(x=>conf[x]);let det=false;
    view(`<h1>Yeni isim ${i+1} / ${ids.length}</h1>${progressBar(i+1,ids.length,'Kart ilerlemesi')}
      <div class="card"><div class="item"><span class="num">${pos(id)}</span><div class="names"><h2>${esc(d.isim)}</h2></div>${arabic(d.arapca)}</div>
      ${hide?`<button data-act="mean" class="primary">Anlamı göster</button>`:`<p><strong>Kısa anlam:</strong> ${esc(d.kisaAnlam)}</p>`}
      <button class="tog" data-act="det" aria-expanded="false" aria-controls="dt">Ayrıntılı anlamı göster</button><div class="detail" id="dt" hidden><p>${esc(d.ayrintiliAnlam)}</p><small>${NOTE}</small></div>
      <p class="muted">Adı, Arapça yazılışını, anlamını ve sıradaki yerini birlikte öğren.</p>
      <button data-act="conf" class="${conf[id]?'':'primary'}" ${hide?'disabled':''}>${conf[id]?'✓ Onaylandı':'Adı ve anlamı hatırlıyorum'}</button></div>
      <div class="row"><button data-act="prev" ${i?'':'disabled'}>← Önceki</button><button data-act="next" ${i<ids.length-1?'':'disabled'}>Sonraki →</button></div>
      <button class="primary" data-act="fin" ${all?'':'disabled'} style="width:100%">Blok sınavına geç</button>${all?'':'<small>Tüm isimleri onayladıktan sonra sınav açılır.</small>'}`,
      {mean(){shown[id]=true;draw()},det(b){det=!det;b.setAttribute('aria-expanded',det);$('#dt').hidden=!det;b.textContent=det?'Ayrıntılı anlamı gizle':'Ayrıntılı anlamı göster'},
       conf(){conf[id]=true;if(i<ids.length-1)i++;draw()},prev(){i--;draw()},next(){i++;draw()},fin:onDone})}
  draw()}

// Soru üreticileri
function distract(id,k,key){const seen=new Set([key(id)]),out=[id];
  const cand=shuffle(Array.from({length:N},(_,i)=>i+1).filter(x=>x!==id)).sort((a,b)=>(Math.abs(a-id)>8)-(Math.abs(b-id)>8));
  for(const c of cand){if(out.length>=k)break;const v=key(c);if(!seen.has(v)){seen.add(v);out.push(c)}}
  return shuffle(out)}
const qN2M=id=>({t:'mc',tid:id,ans:id,prompt:'Bu ismin anlamı hangisi?',big:`<h2>${esc(byId(id).isim)}</h2>${arabic(byId(id).arapca,'ar-big')}`,opts:distract(id,4,x=>byId(x).kisaAnlam).map(x=>({k:x,l:byId(x).kisaAnlam}))});
const qM2N=id=>({t:'mc',tid:id,ans:id,prompt:'Bu anlam hangi isme aittir?',big:`<p><em>${esc(byId(id).kisaAnlam)}</em></p>`,opts:distract(id,4,x=>byId(x).isim).map(x=>({k:x,l:byId(x).isim+'  '+byId(x).arapca}))});
const qNext=id=>({t:'mc',tid:id,ans:id,prompt:`<strong>${pos(id-1)} · ${esc(byId(id-1).isim)}</strong> isminden SONRA hangi isim gelir?`,big:'',opts:distract(id,4,x=>byId(x).isim).map(x=>({k:x,l:byId(x).isim}))});
const qPrev=id=>({t:'mc',tid:id,ans:id,prompt:`<strong>${pos(id+1)} · ${esc(byId(id+1).isim)}</strong> isminden ÖNCE hangi isim gelir?`,big:'',opts:distract(id,4,x=>byId(x).isim).map(x=>({k:x,l:byId(x).isim}))});
const qType=id=>({t:'type',tid:id,ans:id,prev:id>1?id-1:0,next:id<S.learned&&id<N?id+1:0});
const qSelf=id=>({t:'self',tid:id});
const qOrder=(a,b)=>({t:'order',ids:Array.from({length:b-a+1},(_,i)=>a+i)});
const norm=s=>s.toLocaleLowerCase('tr').replace(/ı/g,'i').normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/[’'`´]/g,'').replace(/^\s+|\s+$/g,'').replace(/\s+/g,' ');
function nameMatch(a,t){const x=norm(a),y=norm(t),st=s=>s.replace(/^e[a-z]{1,2}-/,'').replace(/[^a-z]/g,'');return x.replace(/[^a-z]/g,'')===y.replace(/[^a-z]/g,'')||st(x)===st(y)&&st(x).length>1}

// Soru motoru: qs sırayla sorulur; sonuçlar onDone(results)
function runQuiz(qs,o){
  let i=0;const results=[];
  function next(ok,extra){results.push(Object.assign({q:qs[i],ok},extra||{}));i++;draw()}
  function head(){return `<h1>${esc(o.title)}</h1>${progressBar(i,qs.length,'Sınav ilerlemesi')}<p class="ctx">${i+1} / ${qs.length}</p>`}
  function fb(ok,txt,nextAct){return `<div class="fb ${ok?'ok':'no'}" role="status">${ok?'Doğru ✓':'Yanlış ✗'} ${txt||''}</div><button class="primary" data-act="cont">${i<qs.length-1?'Devam':'Sonucu gör'}</button>`}
  function draw(){
    if(i>=qs.length)return o.onDone(results);
    const q=qs[i];
    if(q.t==='mc'){
      view(`${head()}<div class="card">${q.big||''}<p>${q.prompt}</p></div><div class="opts" role="group" aria-label="Seçenekler">${q.opts.map((p,j)=>`<button data-act="opt" data-k="${p.k}">${esc(p.l)}</button>`).join('')}</div><div id="fbk"></div>`,
        {opt(b){const k=+b.dataset.k,ok=k===q.ans;$$('.opts button').forEach(x=>{x.disabled=true;if(+x.dataset.k===q.ans)x.classList.add('ok')});if(!ok)b.classList.add('no');
          $('#fbk').innerHTML=fb(ok,ok?'':`Doğrusu: <strong>${esc(byId(q.ans).isim)}</strong> — ${esc(byId(q.ans).kisaAnlam)}`);live(ok?'Doğru':'Yanlış');acts.cont=()=>next(ok,{given:k});$('[data-act=cont]').focus()}})
    }else if(q.t==='type'){
      const p=q.prev?byId(q.prev):null,n=q.next?byId(q.next):null;
      view(`${head()}<div class="card"><p>Boş bırakılan ismi yaz:</p><p><strong>${p?pos(q.prev)+' · '+esc(p.isim):'(başlangıç)'}</strong> → <strong>____</strong> → <strong>${n?pos(q.next)+' · '+esc(n.isim):'…'}</strong></p><label for="ans" class="muted">İsmin okunuşu (ör. Er-Rahîm; “Er-”, “El-” ve şapkalar zorunlu değil)</label><input id="ans" type="text" autocomplete="off" autocapitalize="off" spellcheck="false"><div class="row"><button class="primary" data-act="chk">Kontrol et</button></div></div><div id="fbk"></div>`,
        {chk(){const t=$('#ans').value.trim(),d=byId(q.ans),ok=nameMatch(d.isim,t);$('#ans').disabled=true;$('[data-act=chk]').disabled=true;
          if(ok){$('#fbk').innerHTML=fb(true,`${esc(d.isim)}`);acts.cont=()=>next(true)}
          else{$('#fbk').innerHTML=`<div class="fb no" role="status">Eşleşmedi. Doğrusu: <strong>${esc(d.isim)}</strong> ${esc(d.arapca)}<br>Yazımı farklı ama bildiysen kendin değerlendir:</div><div class="row"><button data-act="yes">Bildim sayılır</button><button class="primary" data-act="no">Bilemedim</button></div>`;
            acts.yes=()=>next(true,{self:true});acts.no=()=>next(false)}
          live('Kontrol edildi')}});
      const inp=$('#ans');inp.focus();inp.addEventListener('keydown',e=>{if(e.key==='Enter'&&!inp.disabled)acts.chk()})
    }else if(q.t==='self'){
      let rev=false;const d=byId(q.tid);
      (function s(){view(`${head()}<div class="card"><p>Bu ismin Türkçe anlamını kendi cümlelerinle hatırla:</p><h2>${pos(q.tid)} · ${esc(d.isim)}</h2>${arabic(d.arapca,'ar-big')}</div>${rev?`<div class="card hl"><p>${esc(d.kisaAnlam)}</p><small>Eşanlamlı ifadeler de doğru sayılabilir.</small></div><div class="rate"><button data-act="r0">Hatırlamadım</button><button data-act="r1">Zor hatırladım</button><button data-act="r2" class="primary">Doğru hatırladım</button><button data-act="r3">Çok iyi biliyorum</button></div>`:`<button class="primary" data-act="show">Cevabı göster</button>`}`,
        {show(){rev=true;s()},r0:()=>next(false,{r:0}),r1:()=>next(false,{r:1}),r2:()=>next(true,{r:2}),r3:()=>next(true,{r:3})})})()
    }else if(q.t==='order'){
      const sh=shuffle(q.ids.slice());let tries=0;while(tries++<9&&sh.every((x,j)=>x===q.ids[j]))sh.sort(()=>Math.random()-.5);
      const picked=[];
      function o2(){view(`${head()}<div class="card"><p>Bu ardışık isimleri <strong>doğru sıraya</strong> diz (ilk sıradakine önce dokun):</p><div class="pick" aria-label="Seçilen sıra">${picked.map(x=>`<span class="badge">${picked.indexOf(x)+1}. ${esc(byId(x).isim)}</span>`).join('')||'<span class="muted">Henüz seçmedin</span>'}</div><div class="chips">${sh.map(x=>`<button class="chip" data-act="pk" data-k="${x}" ${picked.includes(x)?'disabled':''}>${esc(byId(x).isim)}</button>`).join('')}</div><div class="row"><button data-act="undo" ${picked.length?'':'disabled'}>Geri al</button><button class="primary" data-act="chk" ${picked.length===sh.length?'':'disabled'}>Kontrol et</button></div></div><div id="fbk"></div>`,
        {pk(b){picked.push(+b.dataset.k);o2()},undo(){picked.pop();o2()},chk(){const ok=picked.every((x,j)=>x===q.ids[j]);$$('button',app).forEach(b=>b.disabled=true);
          $('#fbk').innerHTML=fb(ok,ok?'':`Doğru sıra: ${q.ids.map(x=>pos(x)+' '+esc(byId(x).isim)).join(' → ')}`);acts.cont=()=>next(ok,{picked:picked.slice()});$('[data-act=cont]').disabled=false;$('[data-act=cont]').focus()}})}
      o2()}
  }
  draw()}

// Sınav sonuçlarını kayda geçir (ders dışı sınavlar)
function applyResults(rs){
  for(const r of rs){const q=r.q;
    if(q.t==='self')rate(q.tid,r.r)
    else if(q.t==='order'){q.ids.forEach((id,j)=>{if(r.ok)return;if(r.picked&&r.picked[j]!==id&&id<=S.learned)rate(id,0)})}
    else rate(q.tid,r.ok?2:0)}
  save()}
function summary(rs,title,back){
  const tot=rs.length,ok=rs.filter(r=>r.ok).length,bad=rs.filter(r=>!r.ok);
  const lbl=r=>r.q.t==='order'?`Sıralama (${pos(r.q.ids[0])}–${pos(r.q.ids[r.q.ids.length-1])})`:`${pos(r.q.tid)} · ${esc(byId(r.q.tid).isim)}`;
  view(`<h1>${esc(title)}</h1><div class="card"><div class="big">${ok} / ${tot}</div><p>${ok===tot?'Hepsi doğru. Allah razı olsun.':'Yanlışlar tekrar listene eklendi; öğrendiklerin silinmedi.'}</p></div>${bad.length?`<div class="card"><h3>Üzerinde çalışılacaklar</h3><ul class="plain">${bad.map(r=>`<li>${lbl(r)}</li>`).join('')}</ul></div>`:''}<div class="row"><a class="btn primary" href="#/review">Tekrar listesi</a><button data-act="again">Yeniden</button><a class="btn" href="#/">Ana sayfa</a></div>`,{again:back})}

/* ---------- Ekranlar ---------- */
function ring(v,m,label){const r=44,c=2*Math.PI*r,f=Math.min(1,v/m);return `<svg class="ring" viewBox="0 0 100 100" role="img" aria-label="${label}"><circle cx="50" cy="50" r="${r}" class="rb"/><circle cx="50" cy="50" r="${r}" class="rf" stroke-dasharray="${(c*f).toFixed(1)} ${c.toFixed(1)}" transform="rotate(-90 50 50)"/><text x="50" y="57" text-anchor="middle" class="rt">${v}/${m}</text></svg>`}
function badges(){const L=S.learned;let solid=0;for(let i=1;i<=L;i++)if(status(i)==='pekişti')solid++;const bs=bestStreak();
  return [['🌱','İlk ders',S.lessons>=1],['🔟','10 isim',L>=10],['🌿','33 isim',L>=33],['🌳','66 isim',L>=66],['🌙','99 isim',L>=N],['🔥','3 gün seri',bs>=3],['🔥','7 gün seri',bs>=7],['🔥','30 gün seri',bs>=30],['🎯','100 cevap',S.quiz.asked>=100],['💎','İlk pekişen isim',solid>=1]]}
function pathMap(){const due=new Set(dueIds());return `<div class="cells">${Array.from({length:N},(_,i)=>{const id=i+1,s=status(id),cur=id===S.learned+1&&!S.checkpoint;return `<a class="cell s-${slug(s).replace(/ /g,'-')}${cur?' cur':''}" href="#/list" title="${esc(byId(id).isim)}: ${s}" aria-label="${id}. ${esc(byId(id).isim)}: ${s}${due.has(id)?', tekrar zamanı geldi':''}${cur?', sıradaki':''}">${id}${due.has(id)?'<i class="dot"></i>':''}</a>`}).join('')}</div><p class="legend"><span class="cell s-pekisti">●</span> pekişti <span class="cell s-ogrenildi">●</span> öğrenildi <span class="cell cur">●</span> sıradaki <span class="cell">●</span> kilitli <i class="dot" style="position:static;display:inline-block"></i> tekrar</p>`}
function home(){
  touch('');const L=S.learned,due=dueIds().length,hard=hardIds().length,daily=S.settings.daily,td=todayLog();
  const a=L+1,b=Math.min(N,L+daily),cp=S.checkpoint,st=streak(),goal=daily,met=td.n>=goal;
  const learnedChips=Array.from({length:L},(_,i)=>`<span class="badge s-${status(i+1)==='pekişti'?'pekisti':'ogrenildi'}">${pos(i+1)} ${esc(byId(i+1).isim)}</span>`).join(' ');
  const restChips=Array.from({length:N-L},(_,i)=>`<span class="badge">${pos(L+i+1)} ${esc(byId(L+i+1).isim)}</span>`).join(' ');
  view(`<section class="hero"><div class="hl-txt"><p class="hi">Esmâ Rehberim · 99 İsmi Anlayarak Öğren</p><h1>Bugün ${met?'hedef tamam 🎉':'hedefe doğru'}</h1>
    <div class="pills"><span class="pill">🔥 ${st} gün seri</span><span class="pill">⭐ ${S.xp} XP · Sv. ${level()}</span></div>
    <p class="hi" style="margin-top:8px">Bugün ${td.n} yeni isim · ${td.r} tekrar cevabı</p></div>${ring(td.n,goal,'Bugünkü hedef: '+td.n+' / '+goal+' yeni isim')}</section>
  ${cp?`<section class="card warn"><h2>Kontrol zamanı: 1–${cp.upto}</h2><p>${cp.legacy?'Önceki sürümden gelen sayaç yalnızca onaydır. Doğrulamak için 1–'+cp.upto+' arasını sırayla hatırla.':'Yeni isimlere geçmeden önce 1–'+cp.upto+' arasında sıralı kontrol yap.'}</p><a class="btn primary" href="#/learn">Kontrolü başlat</a></section>`
  :L>=N?`<section class="card hl"><h2>99 isim tamamlandı 🌙</h2><p>Tekrar ve sınav devam eder; ilerleme 99'u aşmaz.</p><a class="btn primary" href="#/review">Tekrara git</a></section>`
  :`<section class="card hl"><h2>${met?'Bir ders daha?':'Sıradaki ders'}</h2><p style="margin:0"><strong>${pos(a)}–${pos(b)}</strong> · ${Array.from({length:b-a+1},(_,i)=>esc(byId(a+i).isim)).join(', ')}</p><p class="muted">${met?'Günlük hedefi tamamladın. Günde istediğin kadar ders yapabilirsin; çok hızlı gidersen tekrar yükü artar.':`Hedef: günde ${goal} yeni isim (${goal-td.n} kaldı). İstediğin kadar fazla ders yapabilirsin.`}</p><a class="btn primary" href="#/learn" style="width:100%">${met?'Yeni ders başlat':'Derse başla'}</a></section>`}
  <div class="grid3"><a class="stat" href="#/stats"><b>${L}</b>Öğrenilen</a><a class="stat ${due?'alert':''}" href="#/review"><b>${due}</b>Tekrar zamanı${hard?` · ${hard} zor`:''}</a><a class="stat" href="#/learn"><b>${N-L}</b>Kalan</a></div>
  <div class="row">${ytBtn()}<a class="btn" href="#/listen">🔁 Bugünün isimlerini dinle</a><a class="btn" href="#/sync">🎬 Canlı takip (videoyla senkron)</a><a class="btn" href="#/follow">📄 99 isim çizelgesi</a></div>
  <section class="card"><h2>Öğrenme yolu</h2>${progressBar(L,N,'Genel ilerleme')}<p class="muted" style="margin-top:0">%${pct()} · her adım kaydedilir, cihazında saklanır.</p>${pathMap()}</section>
  <section class="card"><details><summary>Öğrenilenler (${L})</summary><p class="chipsl">${learnedChips||'Henüz yok.'}</p></details><details><summary>Henüz öğrenilmeyenler (${N-L})</summary><p class="chipsl">${restChips||'Hepsi tamam.'}</p></details></section>
  <section class="card"><h2>Rozetler</h2><div class="badges">${badges().map(x=>`<span class="bdg ${x[2]?'on':''}" title="${x[1]}"><span aria-hidden="true">${x[0]}</span>${x[1]}<span class="sr">${x[2]?' (kazanıldı)':' (kilitli)'}</span></span>`).join('')}</div></section>
  <section class="card"><small>İsimlerin sırası yaygın bir tertiptir; dinen zorunlu tek tertip olduğu iddia edilmez. Kısa anlamlar bütün manaları kapsamaz. Transliterasyon doğru Arapça telaffuzun yerine geçmez. Uygulamada ses kaydı yoktur; dinleme düğmesi YouTube’daki bir videoyu açar (internet gerekir).</small></section>`);
  if(!persist)app.insertAdjacentHTML('afterbegin','<p class="warn card">Tarayıcı kaydı kullanılamıyor; ilerleme yalnızca bu oturumda tutulur.</p>')}

function list(){
  touch('list');let q='';
  const open=new Set(),meaning=new Set();
  function items(){const t=norm(q);return D.filter(d=>!t||norm(d.isim+' '+d.kisaAnlam+' '+d.id).includes(t)||d.arapca.includes(q.trim()))}
  function draw(keep){
    view(`<h1>99 İsim</h1><p class="muted">Sabit sıra. Ayrıntıyı açmak öğrenildi sayılmaz.</p><label class="sr" for="q">Ara</label><input id="q" type="search" placeholder="İsim, anlam veya numara ara" value="${esc(q)}"><div id="l">${items().map(d=>{const hide=S.settings.hide&&!meaning.has(d.id);
      return `<article class="card" id="n${d.id}"><div class="item"><span class="num">${pos(d.id)}</span><div class="names"><h2>${esc(d.isim)}</h2>${hide?`<button class="tog" data-act="mn" data-k="${d.id}">Anlamı göster</button>`:`<p class="muted" style="margin:0">${esc(d.kisaAnlam)}</p>`}</div>${arabic(d.arapca)}</div><div style="margin-top:4px">${badge(d.id)}</div>
      <button class="tog" data-act="dt" data-k="${d.id}" aria-expanded="${open.has(d.id)}" aria-controls="d${d.id}">${open.has(d.id)?'Ayrıntılı anlamı gizle':'Ayrıntılı anlamı göster'}</button><div class="detail" id="d${d.id}" ${open.has(d.id)?'':'hidden'}><p>${esc(d.ayrintiliAnlam)}</p><small>${NOTE}</small></div></article>`}).join('')||'<p>Sonuç yok.</p>'}</div>`,
      {dt(b){const k=+b.dataset.k;open.has(k)?open.delete(k):open.add(k);const o=open.has(k);b.setAttribute('aria-expanded',o);b.textContent=o?'Ayrıntılı anlamı gizle':'Ayrıntılı anlamı göster';$('#d'+k).hidden=!o},
       mn(b){meaning.add(+b.dataset.k);draw(1);}});
    const inp=$('#q');inp.addEventListener('input',()=>{q=inp.value;const pos=inp.selectionStart;draw(1);const n=$('#q');n.focus();n.setSelectionRange(pos,pos)});}
  draw()}

function learn(){
  if(S.checkpoint)return checkpoint();
  if(S.learned>=N){return view(`<h1>Öğren</h1><div class="card"><p>99 isim tamamlandı. Yeni isim yok; tekrar ve sınavla pekiştir.</p><div class="row"><a class="btn primary" href="#/review">Tekrar</a><a class="btn" href="#/quiz">Sınav</a></div></div>`)}
  touch('learn');
  const L=S.learned,a=L+1,b=Math.min(N,L+S.settings.daily),group=Array.from({length:b-a+1},(_,i)=>a+i);
  const tail=Array.from({length:Math.min(6,L)},(_,i)=>L-Math.min(6,L)+1+i);
  const due=dueIds().filter(x=>!tail.includes(x)).slice(0,20);
  view(`<h1>Bugünün dersi</h1><div class="card hl"><p>Yeni isimler:</p><ul class="plain">${group.map(id=>`<li><strong>${pos(id)}</strong> ${esc(byId(id).isim)}</li>`).join('')}</ul>
  <p class="muted">Adımlar: ${due.length?`Geçmiş tekrar (${due.length}) → `:''}${tail.length?'Zincir tekrar → ':''}Yeni isim kartları → Blok sınavı. Blok sınavını geçmeden sonraki isimler açılmaz.</p><p><strong>Bu dersteki isim sayısı:</strong></p><div class="row" role="radiogroup" aria-label="Ders büyüklüğü">${[2,3,5,10,15,20].map(n=>`<button data-act="sz" data-v="${n}" role="radio" aria-checked="${S.settings.daily===n}" class="${S.settings.daily===n?'primary':''}">${n}</button>`).join('')}</div><p class="muted">${todayDone()?'Bugün zaten ders yaptın; istediğin kadar devam edebilirsin. ':''}Günde birden fazla ders serbest; her ders blok sınavıyla doğrulanır. Çok isim = daha çok tekrar.</p>
  <button class="primary" data-act="go" style="width:100%">Dersi başlat</button><a class="btn" href="#/listen" style="width:100%;margin-top:8px">🔁 Bu isimleri önce videodan dinle</a></div><div class="row">${ytBtn()}</div>`,
  {sz(b){S.settings.daily=+b.dataset.v;save();learn()},go(){
    const step3=()=>cards(group,()=>block());
    const step2=()=>tail.length?recall(tail,{mode:'next',title:'Zincir tekrar',onDone:step3}):step3();
    const step1=()=>due.length?recall(due,{mode:'name',title:'Geçmiş tekrar',onDone:step2}):step2();
    step1()}});
  function block(){
    const qs=[];
    if(a>1)qs.push(qNext(a));
    group.forEach(id=>qs.push(qN2M(id)));group.forEach(id=>qs.push(qM2N(id)));
    if(group.length>1)qs.push(qOrder(a,b));
    runQuiz(qs,{title:'Blok sınavı',onDone:rs=>{
      const mc=rs.filter(r=>r.q.t==='mc'),ord=rs.find(r=>r.q.t==='order');
      const acc=mc.filter(r=>r.ok).length/mc.length,pass=acc>=0.8&&(!ord||ord.ok);
      rs.forEach(r=>{if(!r.ok){if(r.q.tid)nm(r.q.tid).hard=true;if(r.q.tid&&r.q.tid<=L)rate(r.q.tid,0)}});
      S.quiz.asked+=mc.length;S.quiz.correct+=mc.filter(r=>r.ok).length;tLog();
      if(pass){const prev=S.learned,now=Date.now();group.forEach(id=>schedule(id,now));S.learned=b;S.lessons++;tLog().n+=group.length;addXp(10*group.length+5);const d=ymd(now);if(!S.lessonDates.includes(d))S.lessonDates.push(d);afterAdvance(prev);save();
        view(`<h1>Ders tamamlandı</h1><div class="card hl"><div class="big">${S.learned} / ${N}</div><p>${group.map(id=>esc(byId(id).isim)).join(', ')} öğrenildi. Doğru: ${mc.filter(r=>r.ok).length}/${mc.length}${ord?', sıralama doğru':''}.</p><p class="muted">İlk tekrar yaklaşık 10 dakika sonra; sonra 1, 3, 7, 14, 30 gün.</p></div>${S.checkpoint?`<div class="card warn"><p>Kontrol zamanı: 1–${S.checkpoint.upto} arasını sırayla hatırlamadan yeni isimler açılmaz.</p></div>`:''}<div class="row"><a class="btn primary" href="#/${S.checkpoint?'learn':'review'}">${S.checkpoint?'Kontrolü başlat':'Tekrara git'}</a><a class="btn" href="#/">Ana sayfa</a></div>`);live('Ders tamamlandı')}
      else{save();view(`<h1>Blok sınavı geçilmedi</h1><div class="card warn"><div class="big">${mc.filter(r=>r.ok).length} / ${mc.length}</div><p>${ord&&!ord.ok?'Sıralama yanlış. ':''}Geçmek için anlam sorularının en az %80'i ve sıralama doğru olmalı. Önceki ilerlemen korundu; sonraki isimler açılmadı.</p><ul class="plain">${rs.filter(r=>!r.ok).map(r=>`<li>${r.q.t==='order'?'Sıralama':pos(r.q.tid)+' · '+esc(byId(r.q.tid).isim)}</li>`).join('')}</ul></div><div class="row"><button class="primary" data-act="rt">Sınavı yeniden dene</button><button data-act="cd">Kartlara dön</button></div>`,{rt:block,cd:()=>cards(group,block)})}
    }})}
}

function checkpoint(){
  touch('learn');const C=S.checkpoint.upto,leg=S.checkpoint.legacy,maxMiss=Math.floor(C/10);
  view(`<h1>Kontrol: 1–${C}</h1><div class="card warn"><p>${leg?'Önceki sürümden aktarılan sayaç yalnızca senin onayındır; sınav başarısı sayılmaz. ':''}1'den ${C}'e kadar isimleri sırayla hatırla. Her adımda önceki ismi görürsün, sıradakini ve anlamını hatırlarsın.</p><p class="muted">Geçmek için “Hatırlamadım” sayısı en fazla ${maxMiss} olmalı (${C} isimde %10).</p><button class="primary" data-act="go" style="width:100%">Kontrolü başlat</button></div>`,
  {go(){recall(Array.from({length:C},(_,i)=>i+1),{mode:'next',title:`Kontrol 1–${C}`,retry:false,onDone:res=>{
    const missed=Object.keys(res).filter(k=>res[k]===0).map(Number),pass=missed.length<=maxMiss;
    missed.forEach(id=>{nm(id).hard=true});
    if(pass){const now=Date.now(),prev=S.learned;if(leg||C>S.learned){for(let i=1;i<=C;i++){const n=nm(i);if(!n.due)schedule(i,now)}S.learned=Math.max(S.learned,C)}
      S.checkpoint=null;if(S.learned>=N){S.done=true}save();
      view(`<h1>Kontrol geçildi</h1><div class="card hl"><p>1–${C} sıralı kontrol başarılı. ${missed.length?'Unuttukların tekrar listende.':''}</p></div><div class="row"><a class="btn primary" href="#/${S.learned>=N?'review':'learn'}">${S.learned>=N?'Tekrar':'Derse devam'}</a><a class="btn" href="#/">Ana sayfa</a></div>`)}
    else{let pre=0;if(leg){while(pre<C&&!missed.includes(pre+1))pre++;for(let i=1;i<=pre;i++)schedule(i);S.learned=Math.max(S.learned,pre);S.checkpoint=null}save();
      view(`<h1>Kontrol geçilmedi</h1><div class="card warn"><p>${missed.length} isim hatırlanamadı: ${missed.slice(0,12).map(id=>esc(byId(id).isim)).join(', ')}${missed.length>12?'…':''}. Öğrendiklerin silinmedi.</p>${leg?`<p>Kesintisiz doğru hatırlanan ilk ${pre} isim öğrenildi sayıldı; oradan devam edebilirsin.</p>`:'<p>Yanlışlar tekrar listende. Çalışıp kontrolü yeniden dene.</p>'}</div><div class="row"><a class="btn primary" href="#/review">Tekrar</a><a class="btn" href="#/learn">${leg?'Derse devam':'Yeniden dene'}</a></div>`)}
  }})}})}

function review(){
  touch('review');const due=dueIds(),hard=hardIds(),now=Date.now();
  let nxt=0;for(let i=1;i<=S.learned;i++){const n=S.names[i];if(n&&n.due>now&&(!nxt||n.due<nxt))nxt=n.due}
  const run=(ids,title)=>recall(ids.slice(0,20),{mode:'name',title,onDone:()=>{touch('review');review()}});
  view(`<h1>Tekrar</h1>${S.learned?'':'<div class="card"><p>Henüz öğrenilmiş isim yok. Önce <a href="#/learn">ilk dersi</a> tamamla.</p></div>'}
  <div class="card ${due.length?'hl':''}"><h2>Zamanı gelen: ${due.length}</h2>${due.length?`<p class="muted">Numara sırasıyla; bir oturumda en fazla 20 isim.</p><ul class="plain">${due.slice(0,20).map(id=>`<li>${pos(id)} · ${esc(byId(id).isim)}</li>`).join('')}</ul>${due.length>20?`<small>…ve ${due.length-20} isim daha (sonraki oturumda).</small>`:''}<button class="primary" data-act="do" style="width:100%">Tekrara başla</button>`:`<p>Şu an tekrar zamanı gelen isim yok.${nxt?` Sıradaki tekrar: ${fmt(nxt)}.`:''}</p>`}</div>
  <div class="card"><h2>Zor isimler: ${hard.length}</h2>${hard.length?`<ul class="plain">${hard.slice(0,30).map(id=>`<li>${pos(id)} · ${esc(byId(id).isim)}</li>`).join('')}</ul><button data-act="dh" style="width:100%">Zor isimleri çalış</button>`:'<p>Zor işaretli isim yok.</p>'}</div>`,
  {do:()=>run(due,'Tekrar'),dh:()=>run(hard,'Zor isimler')})}

function quiz(){
  touch('quiz');const L=S.learned;
  const modes=[['next','Sonraki ismi bul',2],['prev','Önceki ismi bul',2],['n2m','İsim → anlam',1],['m2n','Anlam → isim',1],['type','Boş bırakılan ismi yaz',1],['self','Serbest anlam (öz değerlendirme)',1],['order','Ardışık grubu sıraya diz',2],['full','Baştan sona sıralı hatırlama',1]];
  view(`<h1>Sınav</h1>${L?`<p class="muted">Sorular yalnızca öğrenilen ${L} isimden gelir; hedef isimler ilerleyiş sırasıyla sorulur, şıklar karışır.</p>`:'<div class="card warn"><p>Önce ilk dersi tamamla; sınav öğrenilen isimlerle yapılır.</p></div>'}<div class="opts">${modes.map(m=>`<button data-act="m" data-m="${m[0]}" ${L>=m[2]?'':'disabled'}>${m[1]}${L>=m[2]?'':' (en az '+m[2]+' isim gerekir)'}</button>`).join('')}</div>`,
  {m(b){startQuiz(b.dataset.m,modes.find(x=>x[0]===b.dataset.m)[1])}});
}
function pickTargets(lo,count){
  const now=Date.now(),ids=[];for(let i=lo;i<=S.learned;i++)ids.push(i);
  const sc=id=>{const n=S.names[id]||{};return (n.hard?0:2)+((!n.due||n.due<=now)?0:1)+Math.random()};
  return ids.sort((a,b)=>sc(a)-sc(b)).slice(0,count).sort((a,b)=>a-b)}
function startQuiz(mode,title){
  const L=S.learned,go=()=>{
    if(mode==='full')return recall(Array.from({length:L},(_,i)=>i+1),{mode:'next',title,retry:false,onDone:()=>{touch('quiz');view(`<h1>Tamamlandı</h1><div class="card"><p>Sıralı hatırlama bitti. Yanlışlar tekrar listende.</p></div><div class="row"><a class="btn primary" href="#/review">Tekrar</a><a class="btn" href="#/quiz">Sınav</a></div>`)}});
    let qs;
    if(mode==='order'){const sz=Math.min(5,L),cnt=Math.min(3,Math.floor(L/sz)||1),starts=[];for(let i=0;i<cnt;i++)starts.push(Math.floor(Math.random()*(L-sz+1))+1);qs=[...new Set(starts)].sort((a,b)=>a-b).map(s=>qOrder(s,s+sz-1))}
    else if(mode==='next')qs=pickTargets(2,10).map(qNext);
    else if(mode==='prev')qs=pickTargets(1,10).filter(x=>x<L).map(qPrev);
    else qs=pickTargets(1,10).map({n2m:qN2M,m2n:qM2N,type:qType,self:qSelf}[mode]);
    if(!qs.length)qs=pickTargets(1,10).map(qN2M);
    runQuiz(qs,{title,onDone:rs=>{applyResults(rs);touch('quiz');summary(rs,title+' – sonuç',go)}})};
  go()}

function stats(){
  touch('stats');const L=S.learned;let seen=0,solid=0,hard=hardIds().length;
  for(let i=1;i<=N;i++){const n=S.names[i];if(n&&n.seen&&i>L)seen++;if(i<=L){if(status(i)==='pekişti')solid++}}
  const q=S.quiz,last=S.lastStudy&&S.lastStudy.at;
  view(`<h1>İstatistik</h1><div class="grid">
  <div class="stat"><b>${L} / ${N}</b>Öğrenilen ardışık isim</div><div class="stat"><b>${solid}</b>Pekişen (kalıcı) isim</div><div class="stat"><b>${seen}</b>Okundu (henüz öğrenilmedi)</div>
  <div class="stat"><b>${S.lessons}</b>Tamamlanan ders</div><div class="stat"><b>🔥 ${streak()}</b>Gün seri (en iyi ${bestStreak()})</div><div class="stat"><b>${S.xp}</b>XP · Seviye ${level()}</div><div class="stat"><b>${dueIds().length}</b>Tekrar zamanı gelen</div><div class="stat"><b>${hard}</b>Zor / tekrar gerektiren</div>
  <div class="stat"><b>${q.asked>=10?'%'+Math.round(100*q.correct/q.asked):'—'}</b>Doğru cevap oranı${q.asked>=10?` (${q.correct}/${q.asked})`:' (en az 10 cevap gerekir)'}</div><div class="stat"><b style="font-size:16px">${fmt(last)}</b>Son çalışma</div></div>
  <div class="card"><h2>Durumlar</h2><p><strong>Okundu:</strong> Öğren ekranında kart olarak görüldü (listede açmak sayılmaz). <strong>Öğrenildi:</strong> sırayla, blok sınavını geçerek tamamlandı. <strong>Pekişti:</strong> en az 3 farklı günde doğru hatırlandı ve en az 7 günlük aralıkta başarılı tekrar yapıldı. Bu eşikler ürün varsayımıdır.</p></div>
  <div class="card"><h2>99 isim</h2><div class="cells">${Array.from({length:N},(_,i)=>{const s=status(i+1);return `<div class="cell s-${slug(s).replace(/ /g,'-')}" title="${esc(byId(i+1).isim)}: ${s}" aria-label="${i+1}. ${esc(byId(i+1).isim)}: ${s}">${i+1}</div>`}).join('')}</div></div>`)}

function download(name,text){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([text],{type:'application/json'}));a.download=name;document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},500)}
function importText(t){
  let x;try{x=JSON.parse(t)}catch(e){
    const n=parseInt(t,10);if(/^\s*\d+\s*$/.test(t)&&n>=1&&n<=N){S=sanitize(S);legacyImport(n);save();return 'Sayaç '+n+' önceki onay olarak aktarıldı; doğrulama kontrolü gerekir.'}
    throw new Error('Geçerli bir yedek veya sayı değil.')}
  if(typeof x==='number'||(x&&typeof x==='object'&&x.v===undefined&&x.legacy)){const n=typeof x==='number'?x:x.legacy;if(!(n>=1&&n<=N))throw new Error('Sayaç 1–99 olmalı.');legacyImport(n);save();return 'Sayaç '+n+' önceki onay olarak aktarıldı; doğrulama kontrolü gerekir.'}
  if(!x||x.v!==2||typeof x!=='object')throw new Error('Desteklenmeyen yedek sürümü.');
  S=sanitize(x);save();applyTheme();return 'Yedek yüklendi: '+S.learned+' / '+N+' isim.'}

function settings(){
  touch('settings');const s=S.settings;
  view(`<h1>Ayarlar</h1>
  <div class="card"><h2>Günlük hedef</h2><div class="row" role="radiogroup" aria-label="Günlük yeni isim sayısı">${[2,3,5,10,15,20].map(n=>`<button data-act="d" data-v="${n}" role="radio" aria-checked="${s.daily===n}" class="${s.daily===n?'primary':''}">${n} isim</button>`).join('')}</div><small>Varsayılan 3 (yaklaşık 6 haftada 99). Zorlanıyorsan azalt. Takvim hedeftir, garanti değil.</small></div>
  <div class="card"><h2>Tema</h2><div class="row" role="radiogroup" aria-label="Tema">${[['system','Sistem'],['light','Açık'],['dark','Koyu']].map(t=>`<button data-act="t" data-v="${t[0]}" role="radio" aria-checked="${s.theme===t[0]}" class="${s.theme===t[0]?'primary':''}">${t[1]}</button>`).join('')}</div></div>
  <div class="card"><h2>Ezber modu</h2><p class="muted">Açıkken kısa anlamlar gizlenir, dokununca görünür.</p><button data-act="h" role="switch" aria-checked="${s.hide}" class="${s.hide?'primary':''}">${s.hide?'Anlamlar gizli (açık)':'Anlamlar görünür (kapalı)'}</button></div>
  <div class="card"><h2>İlerlemeyi yedekle / aktar</h2><p class="muted">Veriler yalnızca bu tarayıcıda durur. Cihaz değiştirirsen yedeği dışa aktarıp diğer cihazda içe aktar. Önceki sürümün “esma-rehberim-sirali-v1” sayacı varsa otomatik; farklı adresten geliyorsan sadece sayıyı (ör. 24) yapıştır — bu yalnızca onay sayılır, kontrol sınavı gerekir.</p>
  <div class="row"><button data-act="ex">Dışa aktar (JSON indir)</button><button data-act="cp">Panoya kopyala</button></div>
  <label for="imp">İçe aktarılacak JSON veya eski sayaç</label><textarea id="imp" rows="4" spellcheck="false"></textarea><div class="row"><button data-act="im" class="primary">İçe aktar</button><label class="btn" style="margin:0">Dosyadan seç<input id="file" type="file" accept="application/json,.json" class="sr"></label></div><p id="msg" role="status"></p></div>
  <div class="card"><h2>Sıfırla</h2><button data-act="rs" style="color:var(--bad);border-color:var(--bad)">Tüm ilerlemeyi sıfırla</button></div>
  <div class="card"><h2>Hatırlatma ve eşitleme</h2><p class="muted">Bu sürümde hatırlatma bildirimi ve cihazlar arası otomatik eşitleme yoktur (hesap ve sunucu gerektirir); manuel dışa/içe aktarma kullanılabilir. Reklam ve izleme yoktur.</p></div>
  <div class="card"><h2>Hakkında ve kaynaklar</h2><p class="muted">${NOTE} Bu ürün başlangıç içeriğini kullanır; ayet, hadis, meal veya ses kaydı içermez. 1–99 sırası yaygın bir tertiptir. Dinleme düğmesi YouTube’daki bir videoyu açar ve internet gerektirir.</p></div>`,
  {d(b){S.settings.daily=+b.dataset.v;save();settings()},t(b){S.settings.theme=b.dataset.v;applyTheme();save();settings()},h(){S.settings.hide=!S.settings.hide;save();settings()},
   ex(){download('esma-rehberim-yedek-'+ymd(Date.now())+'.json',JSON.stringify(S,null,1))},
   cp(){const t=JSON.stringify(S);(navigator.clipboard?navigator.clipboard.writeText(t):Promise.reject()).then(()=>msg('Panoya kopyalandı.'),()=>{$('#imp').value=t;$('#imp').select();msg('Kopyalama izni yok; metin kutuya yazıldı, elle kopyalayabilirsin.')})},
   im(){try{msg(importText($('#imp').value),1)}catch(e){msg(e.message,0,1)}},
   rs(){if(confirm('Tüm öğrenme ilerlemesi silinecek. Emin misin?')){S=def();save();applyTheme();settings();msg('İlerleme sıfırlandı.')}}});
  const msg=(t,ok,bad)=>{const m=$('#msg');if(m){m.textContent=t;m.style.color=bad?'var(--bad)':''}};
  $('#file').addEventListener('change',e=>{const f=e.target.files[0];if(!f)return;if(f.size>2e6)return msg('Dosya çok büyük.',0,1);f.text().then(t=>{try{msg(importText(t))}catch(x){msg(x.message,0,1)}})})}


/* ---------- Kartlar: Karteikarten + Eşleştirme ---------- */
function cardHub(){
  touch('cards');const L=S.learned;
  view(`<h1>Kartlar</h1>${L<2?'<div class="card warn"><p>Kartlar öğrenilen isimlerle çalışır. Önce <a href="#/learn">ilk dersi</a> tamamla.</p></div>':'<p class="muted">Yalnızca öğrenilen '+L+' isimle; sıra korunur.</p>'}
  <div class="card"><h2>🃏 Karteikarten</h2><p class="muted">Kartı çevir, bildin mi işaretle. Kartı sağa kaydırırsan “biliyorum”, sola kaydırırsan “bilmiyorum” olur.</p>
  <label for="deck">Deste</label><select id="deck"><option value="all">Öğrenilen tüm isimler</option><option value="last10">Son 10 isim</option><option value="due">Tekrar zamanı gelenler (${dueIds().length})</option><option value="hard">Zor isimler (${hardIds().length})</option></select>
  <label for="dir" style="display:block;margin-top:8px">Yön</label><select id="dir"><option value="n2m">İsim → anlam</option><option value="m2n">Anlam → isim</option><option value="mix">Karışık yön</option></select>
  <div class="row"><button class="primary" data-act="fl" ${L<2?'disabled':''}>Kartlara başla</button></div><p id="hm" class="muted" role="status"></p></div>
  <div class="card"><h2>🧩 Eşleştirme</h2><p class="muted">Soldaki isimleri sağdaki anlamlarıyla eşleştir; Duolingo’daki gibi çiftleri bul.</p><div class="row"><button class="primary" data-act="mt" ${L<2?'disabled':''}>Eşleştirmeye başla</button></div></div>`,
  {fl(){const k=$('#deck').value;let ids=[];
      if(k==='all')ids=Array.from({length:L},(_,i)=>i+1);else if(k==='last10')ids=Array.from({length:Math.min(10,L)},(_,i)=>L-Math.min(10,L)+1+i);else if(k==='due')ids=dueIds();else ids=hardIds();
      if(!ids.length){$('#hm').textContent='Bu destede kart yok.';return}
      flash(ids.slice(0,40),$('#dir').value)},
   mt(){match(0,0)}})}

function flash(ids,dir){
  const q=ids.slice(),dirs=q.map(()=>dir==='mix'?(Math.random()<.5?'n2m':'m2n'):dir),retried=new Set();let i=0,flip=false,yes=0;const miss=[];
  function draw(){
    if(i>=q.length){touch('cards');return view(`<h1>Kartlar bitti</h1><div class="card hl"><div class="big">${yes} / ${ids.length}</div><p>ilk bakışta bildin.</p>${miss.length?`<h3>Tekrar edilecekler</h3><ul class="plain">${[...new Set(miss)].map(id=>`<li>${pos(id)} · ${esc(byId(id).isim)}</li>`).join('')}</ul>`:'<p>Hepsini bildin, maşallah.</p>'}</div><div class="row"><button class="primary" data-act="again">Yeniden</button><a class="btn" href="#/cards">Kartlar</a></div>`,{again:()=>flash(ids,dir)})}
    const id=q[i],d=byId(id),m=dirs[i]==='m2n';
    const front=m?`<p class="fl-m">${esc(d.kisaAnlam)}</p><small>Hangi isim?</small>`:`${arabic(d.arapca,'ar-big')}<h2>${esc(d.isim)}</h2><small>Anlamı ne?</small>`;
    const back=m?`${arabic(d.arapca,'ar-big')}<h2>${pos(id)} · ${esc(d.isim)}</h2>`:`<p class="fl-m">${esc(d.kisaAnlam)}</p><small>${pos(id)} · ${esc(d.isim)}</small>`;
    view(`<h1>Karteikarten</h1>${progressBar(i,q.length,'Kart ilerlemesi')}<p class="ctx">${i+1} / ${q.length}</p>
    <button class="flashcard ${flip?'back':''}" data-act="flip" aria-label="${flip?'Kartın arkası. ':'Kartın önü. '}Çevirmek için dokun" id="fc">${flip?back:front}</button>
    <p class="ctx" style="text-align:center">${flip?'Biliyor muydun?':'Kartı çevirmek için dokun'}</p>
    <div class="row"><button data-act="no" ${flip?'':'disabled'}>✗ Bilmiyorum</button><button class="primary" data-act="yes" ${flip?'':'disabled'}>✓ Biliyorum</button></div>`,
    {flip(){flip=!flip;draw();$('#fc').focus()},yes:()=>ans(true),no:()=>ans(false)});
    const fc=$('#fc');let x0=null;fc.addEventListener('touchstart',e=>{x0=e.touches[0].clientX},{passive:true});
    fc.addEventListener('touchend',e=>{if(x0===null)return;const dx=e.changedTouches[0].clientX-x0;x0=null;if(Math.abs(dx)>70&&flip){e.preventDefault();ans(dx>0)}})}
  function ans(ok){const id=q[i];
    if(!retried.has(id)){ if(ok)yes++;else{miss.push(id);retried.add(id);q.push(id);dirs.push(dirs[i])} rate(id,ok?2:0)}
    flip=false;i++;draw()}
  draw()}

function match(rounds,errs){
  const L=S.learned,n=Math.min(5,L),ids=pickTargets(1,n),right=shuffle(ids.slice()),done=new Set(),bad=new Set();let selL=0,selR=0;
  function draw(flash){
    const fin=done.size===ids.length;
    if(fin){ids.forEach(id=>rate(id,bad.has(id)?0:2));const e=bad.size;
      return view(`<h1>Eşleştirme</h1><div class="card hl"><div class="big">${ids.length-e} / ${ids.length}</div><p>${e?'ilk denemede doğru. Yanlışlar tekrar listende.':'hepsi ilk denemede doğru! 🎉'}</p></div><div class="row"><button class="primary" data-act="nx">Yeni tur</button><a class="btn" href="#/cards">Kartlar</a></div>`,{nx:()=>match(rounds+1,errs+e)})}
    view(`<h1>Eşleştirme</h1>${progressBar(done.size,ids.length,'Eşleşen çift')}<p class="ctx">Tur ${rounds+1} · önce soldan bir isim, sonra sağdan anlamını seç.</p>
    <div class="mcols"><div class="mcol" role="group" aria-label="İsimler">${ids.map(id=>`<button data-act="l" data-k="${id}" class="mb ${done.has(id)?'ok':''} ${selL===id?'sel':''} ${flash&&flash.l===id?'no':''}" ${done.has(id)?'disabled':''}>${esc(byId(id).isim)}<span class="ar-m" lang="ar" dir="rtl">${esc(byId(id).arapca)}</span></button>`).join('')}</div>
    <div class="mcol" role="group" aria-label="Anlamlar">${right.map(id=>`<button data-act="r" data-k="${id}" class="mb ${done.has(id)?'ok':''} ${selR===id?'sel':''} ${flash&&flash.r===id?'no':''}" ${done.has(id)?'disabled':''}>${esc(byId(id).kisaAnlam)}</button>`).join('')}</div></div>`,
    {l(b){selL=+b.dataset.k;chk()},r(b){selR=+b.dataset.k;chk()}});}
  function chk(){
    if(selL&&selR){if(selL===selR){done.add(selL);selL=selR=0;live('Doğru eşleşme');draw()}
      else{bad.add(selL);const f={l:selL,r:selR};selL=selR=0;live('Yanlış eşleşme');draw(f);setTimeout(()=>{if(app.querySelector('.mb.no'))draw()},700)}}
    else draw()}
  draw()}

/* ---------- Dinlerken takip çizelgesi ---------- */
function follow(){
  touch('follow');
  let cols=+(sessionStorage.getItem('esma-cols')||2),mean=false,mark=+(sessionStorage.getItem('esma-mark')||0);
  function draw(){
    view(`<h1>99 İsim · Takip</h1><p class="muted" style="margin:0 0 8px">Dinlerken gözle takip et. Bir isme dokunursan yerini işaretler.</p>
    <div class="row fol-tools">${ytBtn()}<button data-act="pdf">📄 PDF kaydet / paylaş</button></div><p id="pmsg" class="muted" role="status" style="margin:0 0 8px"></p>
    <div class="row" role="group" aria-label="Görünüm"><button data-act="c" data-v="1" aria-pressed="${cols===1}" class="${cols===1?'primary':''}">1 sütun</button><button data-act="c" data-v="2" aria-pressed="${cols===2}" class="${cols===2?'primary':''}">2 sütun</button><button data-act="c" data-v="3" aria-pressed="${cols===3}" class="${cols===3?'primary':''}">3 sütun</button><button data-act="m" aria-pressed="${mean}" class="${mean?'primary':''}">Anlamlar ${mean?'açık':'kapalı'}</button></div>
    <div class="fgrid c${cols}">${D.map(d=>`<button class="fc ${mark===d.id?'on':''}" data-act="k" data-k="${d.id}" aria-pressed="${mark===d.id}" aria-label="${d.id}. ${esc(d.isim)}"><span class="fn">${d.id}</span><span class="fa" lang="ar" dir="rtl">${esc(d.arapca)}</span><span class="ft">${esc(d.isim)}</span>${mean?`<span class="fm">${esc(d.kisaAnlam)}</span>`:''}</button>`).join('')}</div>`,
    {pdf(){
       const standalone=navigator.standalone===true||matchMedia('(display-mode: standalone)').matches;
       const msg=t=>{const m=$('#pmsg');if(m)m.textContent=t};
       if(!standalone){window.open('esma-99-isim.pdf','_blank','noopener');return}
       // Uygulama modunda PDF görüntüleyicisinin kapat düğmesi yok: paylaşım menüsünü kullan, uygulamadan çıkma
       fetch('esma-99-isim.pdf').then(r=>r.blob()).then(b=>{const f=new File([b],'esma-99-isim.pdf',{type:'application/pdf'});
         if(navigator.canShare&&navigator.canShare({files:[f]}))return navigator.share({files:[f],title:'Esmâ-i Hüsnâ · 99 İsim'});
         msg('Bu cihaz dosya paylaşmayı desteklemiyor. Çizelgeyi bu sayfada kullanabilirsin.')}).catch(e=>{if(!e||e.name!=='AbortError')msg('PDF paylaşılamadı. Çizelgeyi bu sayfada kullanabilirsin.')})},
     c(b){cols=+b.dataset.v;sessionStorage.setItem('esma-cols',cols);const y=scrollY;draw();scrollTo(0,y)},m(){mean=!mean;const y=scrollY;draw();scrollTo(0,y)},
     k(b){const id=+b.dataset.k;mark=mark===id?0:id;sessionStorage.setItem('esma-mark',mark);$$('.fc').forEach(x=>{const on=+x.dataset.k===mark;x.classList.toggle('on',on);x.setAttribute('aria-pressed',on)})}});
    if(mark){const e=$('.fc.on');if(e)e.scrollIntoView({block:'center'})}}
  draw()}

/* ---------- Canlı takip: YouTube videosu ile senkron ---------- */
const SYNC_KEY='esma-sync-v1',DEF_VID='PXEktGtb86I';
let cleanup=null;
function syncLoad(){try{const o=JSON.parse(localStorage.getItem(SYNC_KEY)||'{}');const t={};
  if(o.t&&typeof o.t==='object')for(const k in o.t)if(/^[\w-]{11}$/.test(k)&&Array.isArray(o.t[k])){const a=o.t[k].map(Number).filter(x=>Number.isFinite(x)&&x>=0).slice(0,N);t[k]=a.every((x,i)=>!i||x>a[i-1])?a:[]}
  return {vid:/^[\w-]{11}$/.test(o.vid)?o.vid:DEF_VID,t}}catch(e){return {vid:DEF_VID,t:{}}}}
const syncSave=Y=>{try{localStorage.setItem(SYNC_KEY,JSON.stringify(Y))}catch(e){}};
const parseVid=u=>{u=String(u).trim();const m=u.match(/(?:youtu\.be\/|[?&]v=|embed\/|shorts\/)([\w-]{11})/)||u.match(/^([\w-]{11})$/);return m?m[1]:null};
const parseTime=s=>{s=String(s).trim();if(!s)return null;const p=s.split(':').map(Number);if(p.length>3||p.some(x=>!Number.isFinite(x)||x<0))return null;return p.reduce((a,x)=>a*60+x,0)};
const mmss=t=>{t=Math.round(t*10)/10;const m=Math.floor(t/60),s=(t-m*60).toFixed(1);return m+':'+(s<10?'0':'')+s};
function ytReady(cb){
  if(window.YT&&window.YT.Player)return cb();
  const prev=window.onYouTubeIframeAPIReady;window.onYouTubeIframeAPIReady=()=>{prev&&prev();cb()};
  if(!document.getElementById('yt-api')){const s=document.createElement('script');s.id='yt-api';s.src='https://www.youtube.com/iframe_api';s.onerror=()=>cb(new Error('offline'));document.head.appendChild(s)}}

function sync(){
  touch('sync');
  const Y=syncLoad();let times=(Y.t[Y.vid]||[]).slice();
  let mode=times.length?'play':'rec',player=null,err='',showMean=true,lastIdx=-2,rate=1,wl=null,tick=null;
  const idxAt=t=>{let r=-1;for(let i=0;i<times.length;i++){if(times[i]<=t)r=i;else break}return r};
  const now=()=>{try{return player&&player.getCurrentTime?player.getCurrentTime():0}catch(e){return 0}};
  const store=()=>{Y.t[Y.vid]=times.slice();syncSave(Y)};
  function bigHTML(i){
    if(mode==='rec'){const k=times.length;if(k>=N)return `<div class="sy-done"><h2>99 isim işaretlendi ✓</h2><p>“Takip” moduna geçebilirsin.</p></div>`;
      const d=byId(k+1);return `<p class="sy-hint">İşaretlenecek isim · ${k+1} / ${N}</p><div class="sy-ar" lang="ar" dir="rtl">${esc(d.arapca)}</div><div class="sy-tr">${esc(d.isim)}</div>`}
    if(i<0){const d=byId(1);return `<p class="sy-hint">Başlangıç · ilk isim bekleniyor</p><div class="sy-tr" style="opacity:.6">${esc(d.isim)}</div>`}
    const d=byId(i+1),p=i>0?byId(i):null,n=i+1<N?byId(i+2):null;
    return `<p class="sy-hint">${i+1} / ${N}</p><div class="sy-ar" lang="ar" dir="rtl">${esc(d.arapca)}</div><div class="sy-tr">${esc(d.isim)}</div>${showMean?`<p class="sy-m">${esc(d.kisaAnlam)}</p>`:''}<p class="sy-ctx">${p?'← '+esc(p.isim):''}${p&&n?' · ':''}${n?esc(n.isim)+' →':''}</p>`}
  function paint(force){
    const box=$('#big');if(!box)return;const i=mode==='play'?idxAt(now()):times.length;
    if(!force&&i===lastIdx)return;lastIdx=i;box.innerHTML=bigHTML(i)}
  function controls(){
    if(mode==='rec')return `<div class="sy-ctl"><button class="primary sy-mark" data-act="mark" ${times.length>=N?'disabled':''}>🎯 Bu isim başladı</button><div class="row"><button data-act="undo" ${times.length?'':'disabled'}>↶ Geri al</button><button data-act="back3">⏪ 3 sn geri</button><button data-act="rate">Hız ${rate}×</button></div><small>Videoyu oynat; her ismin söylenmeye başladığı anda büyük düğmeye dokun. Hızı düşürmek doğruluğu artırır. İşaretler bu cihazda kaydedilir (${times.length}/${N}).</small></div>`;
    return `<div class="sy-ctl"><div class="row"><button data-act="mean" aria-pressed="${showMean}">${showMean?'Anlam açık':'Anlam kapalı'}</button><button data-act="fix" ${times.length?'':'disabled'}>⏱ Bu ismin zamanını şimdiye ayarla</button></div>${times.length?'':'<small>Henüz zaman işareti yok. “Zamanla” sekmesinde bir kez işaretle.</small>'}</div>`}
  function draw(){
    view(`<div class="sy"><div class="sy-top"><a class="btn" href="#/" aria-label="Ana sayfa">←</a><div class="row" role="group" aria-label="Mod"><button data-act="m" data-v="play" class="${mode==='play'?'primary':''}" aria-pressed="${mode==='play'}">Takip</button><button data-act="m" data-v="rec" class="${mode==='rec'?'primary':''}" aria-pressed="${mode==='rec'}">Zamanla</button><button data-act="m" data-v="set" class="${mode==='set'?'primary':''}" aria-pressed="${mode==='set'}">Ayar</button></div></div>
    <div class="sy-pw"><div id="pl"></div></div><div id="sybody"></div></div>`,
    {m(b){mode=b.dataset.v;lastIdx=-2;$$('.sy-top [data-act=m]').forEach(x=>{const on=x.dataset.v===mode;x.classList.toggle('primary',on);x.setAttribute('aria-pressed',on)});body();paint(true)},
     mark(){if(times.length>=N)return;const t=now();if(times.length&&t<=times[times.length-1]){live('Önceki işaretten daha geç bir an seç');return}times.push(Math.max(times.length?times[times.length-1]+0.01:0,t-0.15));store();lastIdx=-2;paint(true);refreshCtl();if(times.length>=N)live('99 isim işaretlendi')},
     undo(){if(!times.length)return;const t=times.pop();store();try{player.seekTo(Math.max(0,t-2),true)}catch(e){}lastIdx=-2;paint(true);refreshCtl()},
     back3(){try{player.seekTo(Math.max(0,now()-3),true)}catch(e){}},
     rate(){rate=rate===1?0.75:rate===0.75?0.5:1;try{player.setPlaybackRate(rate)}catch(e){}refreshCtl()},
     mean(){showMean=!showMean;lastIdx=-2;paint(true);refreshCtl()},
     fix(){const i=idxAt(now());const idx=i<0?0:i;const t=now(),lo=idx?times[idx-1]:-1,hi=idx+1<times.length?times[idx+1]:Infinity;if(t<=lo||t>=hi){live('Bu an komşu isimlerin zamanları arasında değil');return}times[idx]=t;store();live(`${idx+1}. isim zamanı ${mmss(t)} olarak ayarlandı`)},
     setv(){const v=parseVid($('#vurl').value);if(!v){$('#smsg').textContent='Geçerli bir YouTube bağlantısı değil.';return}Y.vid=v;syncSave(Y);times=(Y.t[v]||[]).slice();destroy();mode=times.length?'play':'rec';draw();attach()},
     imp(){const rows=$('#timp').value.split(/\n+/).map(parseTime).filter(x=>x!==null);if(!rows.length||rows.length>N||rows.some((x,i)=>i&&x<=rows[i-1])){$('#smsg').textContent='Liste geçersiz: satır başına bir zaman (ör. 0:18 veya 18.5), artan sırada, en fazla 99.';return}times=rows;store();$('#smsg').textContent=rows.length+' zaman içe aktarıldı.'},
     clr(){if(confirm('Bu video için tüm zaman işaretleri silinsin mi?')){times=[];store();$('#smsg').textContent='Silindi.'}}})
    ;body();paint(true)}
  function body(){const b=$('#sybody');if(b)b.innerHTML=mode==='set'?settingsHTML():`<div id="big" class="sy-big" aria-live="polite"></div>${controls()}`}
  function refreshCtl(){const c=$('.sy-ctl');if(!c)return;c.outerHTML=controls()}
  function settingsHTML(){return `<div class="card"><h2>Video</h2><label for="vurl">YouTube bağlantısı</label><input id="vurl" type="text" value="https://youtu.be/${Y.vid}" autocomplete="off" spellcheck="false"><div class="row"><button data-act="setv" class="primary">Videoyu kullan</button></div>
    <h2>Zaman listesi</h2><p class="muted">İsimlerin başlangıç zamanları (satır başına bir tane). Videonun açıklamasındaki bölümleri yapıştırabilirsin.</p><textarea id="timp" rows="6" spellcheck="false">${times.map(mmss).join('\n')}</textarea><div class="row"><button data-act="imp">İçe aktar</button><button data-act="clr">Hepsini sil</button></div><p id="smsg" role="status"></p></div>`}
  function destroy(){try{player&&player.destroy&&player.destroy()}catch(e){}player=null}
  function attach(){
    const el=$('#pl');if(!el||player)return;
    ytReady(e=>{
      if(e){err='YouTube yüklenemedi (internet gerekli).';const x=$('.sy-pw');if(x)x.insertAdjacentHTML('afterend',`<p class="fb no" role="alert">${esc(err)}</p>`);return}
      if(!$('#pl'))return;
      player=new window.YT.Player('pl',{videoId:Y.vid,host:'https://www.youtube-nocookie.com',width:'100%',height:'100%',playerVars:{playsinline:1,rel:0,modestbranding:1},events:{
        onReady(){try{player.setPlaybackRate(rate)}catch(x){}paint(true)},
        onError(ev){const c=ev&&ev.data;err=[101,150,153].includes(c)?'Bu video başka sitelerde oynatılamıyor; senkron takip için gömülü oynatma gerekir.':'Video oynatılamadı (hata '+c+').';const x=$('.sy-pw');if(x)x.insertAdjacentHTML('afterend',`<p class="fb no" role="alert">${esc(err)} <a href="https://youtu.be/${Y.vid}" target="_blank" rel="noopener noreferrer">YouTube’da aç</a></p>`)}}})})}
  async function lock(){try{if(navigator.wakeLock){wl=await navigator.wakeLock.request('screen')}}catch(e){}}
  const vis=()=>{if(!document.hidden)lock()};document.addEventListener('visibilitychange',vis);lock();
  tick=setInterval(()=>{if(mode==='play')paint(false)},200);
  cleanup=()=>{clearInterval(tick);document.removeEventListener('visibilitychange',vis);try{wl&&wl.release()}catch(e){}destroy()};
  draw();attach()}

/* ---------- Bugünün isimlerini videodan tekrar tekrar dinle ---------- */
function listen(){
  touch('listen');
  const Y=syncLoad(),times=Y.t[Y.vid]||[],L=S.learned,daily=S.settings.daily,td=todayLog();
  let lo=Math.min(N,L+1),hi=Math.min(N,L+daily);if(L>=N){lo=Math.max(1,N-daily+1);hi=N}
  let P={};try{P=JSON.parse(localStorage.getItem('esma-listen-v1')||'{}')}catch(e){}
  let reps=[5,10,0].includes(P.reps)?P.reps:5,gap=[0,2,5].includes(P.gap)?P.gap:2,rate=[1,0.75,0.5].includes(P.rate)?P.rate:1;
  let focus=0,count=0,running=false,waiting=false,ignore=0,player=null,timer=null,gapT=null,lastIdx=-2,msg='';
  const store2=()=>{try{localStorage.setItem('esma-listen-v1',JSON.stringify({reps,gap,rate}))}catch(e){}};
  const now=()=>{try{return player.getCurrentTime()}catch(e){return 0}};
  function seg(){const s=focus||lo,e=focus||hi;if(times[s-1]===undefined)return null;const start=times[s-1];let end=times[e];
    if(end===undefined){let d=0;try{d=player.getDuration()||0}catch(x){}end=d?Math.min(d,start+8):start+8}return {start,end:Math.max(end,start+1)}}
  const idxAt=t=>{let r=-1;for(let i=0;i<times.length;i++){if(times[i]<=t)r=i;else break}return r};
  function paintName(){const box=$('#lbig');if(!box)return;let i=idxAt(now());if(!running||i<lo-1||i>hi-1)i=(focus||lo)-1;if(i===lastIdx)return;lastIdx=i;const d=byId(i+1);
    box.innerHTML=`<p class="sy-hint">${i+1} / ${N}</p><div class="sy-ar" lang="ar" dir="rtl">${esc(d.arapca)}</div><div class="sy-tr">${esc(d.isim)}</div><p class="sy-m">${esc(d.kisaAnlam)}</p>`}
  function status(){const s=$('#lst');if(s)s.textContent=msg||(running?(waiting?'Kısa ara…':`Tekrar ${Math.min(count+1,reps||count+1)}${reps?' / '+reps:''}`):'Hazır')}
  function go(){const s=seg();if(!s)return;try{player.setPlaybackRate(rate);player.seekTo(s.start,true);player.playVideo()}catch(e){}ignore=Date.now()+700;waiting=false;status()}
  function stop(text){running=false;waiting=false;clearTimeout(gapT);try{player.pauseVideo()}catch(e){}msg=text||'';status();const b=$('[data-act=go]');if(b)b.textContent='▶ Dinlemeyi başlat'}
  function body(){
    const tooFew=times.length<lo;
    const b=$('#lbody');if(!b)return;
    b.innerHTML=`${tooFew?`<p class="fb no" role="alert">Bu isimler için videoda zaman işareti yok (işaretli: ${times.length}/99). “Canlı takip → Zamanla” bölümünde işaretle.</p>`:''}
    <div class="card"><p style="margin:0"><strong>Dinlenecek aralık: ${lo === hi?lo:lo+'–'+hi}</strong></p><div class="chipsl" role="group" aria-label="İsimler">${Array.from({length:hi-lo+1},(_,i)=>lo+i).map(id=>`<button class="chip ${focus===id?'primary':''}" data-act="fc" data-k="${id}" aria-pressed="${focus===id}">${pos(id)} ${esc(byId(id).isim)}</button>`).join('')}</div>
    <small>${focus?'Yalnızca seçili isim tekrarlanır; kaldırmak için tekrar dokun.':'Tüm aralık döngüde çalar. Tek bir ismi tekrarlamak için üstüne dokun.'}</small>
    <div class="row"><button data-act="r1">Sıradaki ders (${pos(Math.min(N,L+1))}–${pos(Math.min(N,L+daily))})</button>${td.n>0?`<button data-act="r2">Bugün öğrenilenler (${pos(Math.max(1,L-td.n+1))}–${pos(L)})</button>`:''}</div>
    <div class="row"><input id="rlo" type="number" min="1" max="${N}" value="${lo}" aria-label="Başlangıç isim numarası" style="max-width:90px"><span style="align-self:center">–</span><input id="rhi" type="number" min="1" max="${N}" value="${hi}" aria-label="Bitiş isim numarası" style="max-width:90px"><button data-act="ra">Uygula</button></div></div>
    <button class="primary sy-mark" data-act="go" ${tooFew?'disabled':''}>${running?'■ Durdur':'▶ Dinlemeyi başlat'}</button>
    <div class="card"><div class="row" role="group" aria-label="Tekrar sayısı">${[5,10,0].map(n=>`<button data-act="rp" data-v="${n}" aria-pressed="${reps===n}" class="${reps===n?'primary':''}">${n?n+'×':'Sonsuz'}</button>`).join('')}</div>
    <div class="row" role="group" aria-label="Ara">${[0,2,5].map(n=>`<button data-act="gp" data-v="${n}" aria-pressed="${gap===n}" class="${gap===n?'primary':''}">Ara ${n} sn</button>`).join('')}</div>
    <div class="row" role="group" aria-label="Hız">${[1,0.75,0.5].map(n=>`<button data-act="rt" data-v="${n}" aria-pressed="${rate===n}" class="${rate===n?'primary':''}">Hız ${n}×</button>`).join('')}</div></div>`;status()}
  function setRange(a,b2){a=Math.max(1,Math.min(N,a|0));b2=Math.max(a,Math.min(N,b2|0));lo=a;hi=b2;focus=0;if(running)stop();lastIdx=-2;msg='';body();paintName()}
  view(`<div class="sy"><div class="sy-top"><a class="btn" href="#/learn" aria-label="Derse dön">←</a><strong style="flex:1;text-align:center">🔁 İsimleri dinle ve tekrarla</strong></div>
    <div class="sy-pw"><div id="pl"></div></div><div id="lbig" class="sy-big" aria-live="off" style="min-height:26dvh"></div><p id="lst" class="ctx" style="text-align:center;margin:0" role="status"></p><div id="lbody"></div></div>`,
    {go(){if(running)return stop('Durduruldu');const s=seg();if(!s||!player)return;count=0;msg='';running=true;lastIdx=-2;$('[data-act=go]').textContent='■ Durdur';go();paintName()},
     fc(b){const k=+b.dataset.k;focus=focus===k?0:k;if(running)stop();lastIdx=-2;body();paintName()},
     r1(){setRange(Math.min(N,L+1),Math.min(N,L+daily))},r2(){setRange(Math.max(1,L-td.n+1),L)},
     ra(){setRange(+$('#rlo').value,+$('#rhi').value)},
     rp(b){reps=+b.dataset.v;store2();body()},gp(b){gap=+b.dataset.v;store2();body()},rt(b){rate=+b.dataset.v;store2();try{player.setPlaybackRate(rate)}catch(e){}body()}});
  body();paintName();
  ytReady(e=>{
    if(e){$('#lst').textContent='YouTube yüklenemedi (internet gerekli).';return}
    if(!$('#pl'))return;
    player=new window.YT.Player('pl',{videoId:Y.vid,host:'https://www.youtube-nocookie.com',width:'100%',height:'100%',playerVars:{playsinline:1,rel:0,modestbranding:1},events:{
      onReady(){paintName()},
      onError(ev){const c=ev&&ev.data;msg=[101,150,153].includes(c)?'Bu video gömülü oynatılamıyor; YouTube’da aç: youtu.be/'+Y.vid:'Video oynatılamadı (hata '+c+').';status()}}})});
  timer=setInterval(()=>{
    if(!player||!running)return;paintName();
    if(waiting||Date.now()<ignore)return;const s=seg();if(!s)return;
    if(now()>=s.end-0.05){count++;
      if(reps&&count>=reps){stop('Tamamlandı: '+count+' tekrar ✓');return}
      if(gap>0){try{player.pauseVideo()}catch(e){}waiting=true;status();gapT=setTimeout(()=>{if(running)go()},gap*1000)}else go()}
    status()},100);
  let wl=null;const lock=async()=>{try{if(navigator.wakeLock)wl=await navigator.wakeLock.request('screen')}catch(e){}};
  const vis=()=>{if(!document.hidden)lock()};document.addEventListener('visibilitychange',vis);lock();
  cleanup=()=>{clearInterval(timer);clearTimeout(gapT);document.removeEventListener('visibilitychange',vis);try{wl&&wl.release()}catch(e){}try{player&&player.destroy&&player.destroy()}catch(e){}player=null}}

/* ---------- Yönlendirme ---------- */
const routes={'':home,learn,list,review,quiz,cards:cardHub,follow,sync,listen,stats,settings};
function route(){const h=(location.hash.replace(/^#\/?/,'')||'').split('/')[0];const f=routes[h]||home;
  if(cleanup){cleanup();cleanup=null}document.body.classList.toggle('sync-mode',h==='sync'||h==='listen');
  $$('#nav a').forEach(a=>a.dataset.r===(routes[h]?h:'')?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current'));
  f();window.scrollTo(0,0)}
load();applyTheme();window.addEventListener('hashchange',route);route();
window.__esma={get S(){return S},rate,load:()=>load()};
if('serviceWorker' in navigator&&(location.protocol==='https:'||location.hostname==='localhost'))window.addEventListener('load',()=>navigator.serviceWorker.register('sw.js').catch(()=>{}));
})();
