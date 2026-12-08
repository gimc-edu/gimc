/* GIMC features: hero media, chairman/principal profiles, staff directory (+Excel import),
   memory/facility cards, college music. Public rendering + Super Admin tools.
   Security: every write is enforced by Supabase RLS (super_admin only); UI hiding is cosmetic. */
(()=>{'use strict';
if(window.__GIMC_FEATURES__)return;window.__GIMC_FEATURES__=true;

/* ───────── core ───────── */
const cfg=window.GIMC_CONFIG||{};
const db=(window.supabase&&cfg.SUPABASE_URL&&cfg.SUPABASE_ANON_KEY)?window.supabase.createClient(cfg.SUPABASE_URL,cfg.SUPABASE_ANON_KEY):null;
const BUCKET='gimc-hero';
const page=location.pathname.split('/').pop()||'index.html';
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
const uid=()=>(crypto.randomUUID?crypto.randomUUID():String(Date.now())+Math.random().toString(16).slice(2));
const bnDate=d=>{if(!d)return '';const t=new Date(String(d).slice(0,10)+'T00:00:00');return isNaN(t)?'':t.toLocaleDateString('bn-BD',{year:'numeric',month:'long',day:'numeric'})};
const paras=t=>String(t||'').split(/\n{2,}/).map(x=>x.trim()).filter(Boolean).map(x=>'<p>'+esc(x).replace(/\n/g,'<br>')+'</p>').join('');
const PLACEHOLDER='assets/chairman-placeholder.svg';
const PRINCIPAL_MSG="আসসালামু আলাইকুম ওয়ারাহমাতুল্লাহ। সকল প্রশংসা মহান আল্লাহ্‌ পাকের জন্য।\n\nএই মহাবিশ্বের সবকিছুই সুশৃঙ্খল ও নিয়মতান্ত্রিক, কিন্তু মনুষ্য সমাজেই যত নৈরাজ্য ও অরাজকতা বিদ্যমান। এর কারণ একটাই, মহান স্রষ্টা ও প্রতিপালকের প্রদত্ত বিধি-বিধান অন্য সব ক্ষেত্রে কার্যকরী হলেও মানুষের সমাজে তা উপেক্ষিত। আমরা স্রষ্টার বিধান তথা আল-কোরআনের শিক্ষার বাইরে ভিন্ন মত ও পথের মধ্যে সুখ-শান্তির অন্বেষণে ব্যস্ত। আমরা তাই প্রচলিত শিক্ষার সাথে পবিত্র কোরআন এবং হাদিসের শিক্ষার সমন্বয় ঘটিয়ে শিক্ষার্থীদের সুশিক্ষায় শিক্ষিত করে চরিত্রবান ও আদর্শ মানুষ হিসেবে গড়ে তুলতে চাই।\n\nশিক্ষার্থীদের শরীর, মন ও আত্মার সুষম (Harmonious) উন্নতির লক্ষ্যেই এই শিক্ষাপ্রতিষ্ঠানের জন্ম। এই লক্ষ্যকে বাস্তবায়ন করার জন্যই এই শিক্ষাপ্রতিষ্ঠানে রয়েছে নিজস্ব কিছু কার্যক্রম এবং অনুশাসন।\n\nকলেজে আমরা শিক্ষার্থীদের সুশিক্ষায় শিক্ষিত করে ভালো ফল করার পথ দেখাব, পাঠ-পরিকল্পনা দেব এবং তা আদায় করে নেওয়ার চেষ্টা করব। এই কাজটি করতে অভিভাবককে সচেতন ও যত্নবান হতে হবে। নিয়মিত কলেজে উপস্থিতি নিশ্চিত করা, ডায়েরি দেখে পাঠ-পরিকল্পনা বাড়িতে প্রস্তুত করার প্রয়োজনীয় ব্যবস্থা অভিভাবককে গ্রহণ করতে হবে। কোনো অসৎ সঙ্গীর সাথে যাতে মিশতে না পারে, সে জন্য তীক্ষ্ণ দৃষ্টি রাখতে হবে। আদর, স্নেহ ও ভালোবাসার পাশাপাশি শাসনেও রাখতে হবে। এক কথায়, “মানুষের সবচেয়ে বড় সম্পদ সন্তান”—এর প্রতি সর্বাধিক যত্ন নিতে হবে।\n\nজগতের জ্ঞানসমূহকে একটি সুষ্ঠু নীতিমালার মাধ্যমে সমন্বয় সাধন করে একটি মডেল হিসেবে এই প্রতিষ্ঠানকে গড়ে তোলার চেষ্টায় অভিভাবক/অভিভাবিকা, শিক্ষক/শিক্ষিকা ও শিক্ষার্থীদের আন্তরিক সহযোগিতা প্রয়োজন। তবেই আমাদের সম্মিলিত প্রয়াস সার্থক হবে। এ ক্ষুদ্র প্রয়াসটুকু আখেরাতে আমাদের মুক্তির উপায় হতে পারে। আল্লাহ্‌ আমাদের এ প্রয়াসটুকু কবুল করুন। আমীন।";
let admin=false,me=null;

async function detectAdmin(){
 if(!db)return false;
 try{
  const {data:{user}}=await db.auth.getUser();if(!user)return false;
  const {data}=await db.from('profiles').select('role').eq('id',user.id).maybeSingle();
  if(data?.role==='super_admin'){me=user;admin=true;document.body.classList.add('gx-admin');return true}
 }catch(e){console.warn('GIMC admin check',e)}
 return false;
}
const adminP=detectAdmin();

async function getContent(keys){
 if(!db)return {};
 const {data,error}=await db.from('site_content').select('content_key,content_value').in('content_key',keys);
 if(error){console.warn('GIMC content',error.message);return {}}
 return Object.fromEntries((data||[]).map(r=>[r.content_key,r.content_value||{}]));
}
async function setContent(key,value){
 const {error}=await db.from('site_content').upsert({content_key:key,content_value:value,updated_by:me.id},{onConflict:'content_key'});
 if(error)throw new Error('সংরক্ষণ ব্যর্থ: '+error.message);
}

/* ───────── media storage ───────── */
const safeName=n=>String(n||'file').normalize('NFKD').replace(/[^a-z0-9._-]/gi,'_').slice(-80);
async function upload(file,folder){
 const path=`${folder}/${Date.now()}-${uid()}-${safeName(file.name)}`;
 const {error}=await db.storage.from(BUCKET).upload(path,file,{upsert:false,contentType:file.type||undefined,cacheControl:'3600'});
 if(error)throw new Error('আপলোড ব্যর্থ: '+error.message);
 return {url:db.storage.from(BUCKET).getPublicUrl(path).data.publicUrl,path};
}
function pathOf(url){try{const m='/storage/v1/object/public/'+BUCKET+'/',u=new URL(url),i=u.pathname.indexOf(m);return i>=0?decodeURIComponent(u.pathname.slice(i+m.length)):null}catch{return null}}
async function removeFile(url){const p=url&&pathOf(url);if(!p)return;const {error}=await db.storage.from(BUCKET).remove([p]);if(error)console.warn('GIMC file cleanup',error.message)}
const removeFiles=async urls=>{for(const u of urls.filter(Boolean))await removeFile(u)};

/* ───────── crop helpers (non-destructive: stores x/y % and zoom) ───────── */
const normCrop=c=>({x:50,y:50,z:1,...(c&&typeof c==='object'?c:{})});
const cropCss=c=>{c=normCrop(c);return `object-fit:cover;object-position:${c.x}% ${c.y}%;transform:scale(${c.z});transform-origin:${c.x}% ${c.y}%`};
const cimg=(url,crop,alt='')=>`<span class="cimg"><img src="${esc(url)}" alt="${esc(alt)}" loading="lazy" style="${cropCss(crop)}"></span>`;

function attachDrag(frame,node,c,onChange){
 const apply=()=>{node.style.cssText=cropCss(c)+';width:100%;height:100%;display:block;pointer-events:none'};
 apply();let sx=null,sy=0,sc=null;
 frame.addEventListener('pointerdown',e=>{frame.setPointerCapture(e.pointerId);sx=e.clientX;sy=e.clientY;sc={x:c.x,y:c.y};e.preventDefault()});
 frame.addEventListener('pointermove',e=>{
  if(sx===null)return;
  const r=frame.getBoundingClientRect(),nw=node.naturalWidth||node.videoWidth||r.width,nh=node.naturalHeight||node.videoHeight||r.height;
  const ar=nw/nh,fa=r.width/r.height;let ox=0,oy=0;
  if(ar>fa)ox=r.height*ar-r.width;else oy=r.width/ar-r.height;
  ox+=r.width*(c.z-1);oy+=r.height*(c.z-1);
  c.x=clamp(sc.x-(e.clientX-sx)/Math.max(ox,24)*100,0,100);
  c.y=clamp(sc.y-(e.clientY-sy)/Math.max(oy,24)*100,0,100);
  apply();onChange&&onChange();
 });
 ['pointerup','pointercancel'].forEach(t=>frame.addEventListener(t,()=>{sx=null}));
 return apply;
}
const mediaNode=(kind,url)=>{
 if(kind==='video'){const v=document.createElement('video');v.src=url;v.muted=true;v.playsInline=true;v.preload='metadata';return v}
 const i=document.createElement('img');i.src=url;i.alt='';i.draggable=false;return i;
};

/* ───────── modal system ───────── */
let modalDepth=0;
function dlg(title,bodyHtml,{wide=false,foot=''}={}){
 const el=document.createElement('div');el.className='gx-modal';el.style.zIndex=100000+(++modalDepth);
 el.innerHTML=`<div class="gx-dialog${wide?' wide':''}" role="dialog" aria-modal="true"><div class="gx-head"><h3>${esc(title)}</h3><button type="button" class="gx-x" aria-label="বন্ধ করুন">×</button></div><div class="gx-body">${bodyHtml}</div><div class="gx-foot"><span class="gx-status" role="status"></span>${foot}</div></div>`;
 document.body.append(el);document.body.classList.add('gx-lock');
 const api={el,body:$('.gx-body',el),$:s=>$(s,el),$$:s=>$$(s,el),
  status:(t,bad)=>{const s=$('.gx-status',el);s.textContent=t||'';s.classList.toggle('bad',!!bad)},
  onclose:null,closed:false,
  close(){if(api.closed)return;api.closed=true;el.remove();modalDepth=Math.max(0,modalDepth-1);if(!$('.gx-modal'))document.body.classList.remove('gx-lock');api.onclose&&api.onclose()}};
 $('.gx-x',el).addEventListener('click',()=>api.close());
 return api;
}
function confirmBox(msg,okLabel='হ্যাঁ, নিশ্চিত'){
 return new Promise(res=>{
  const d=dlg('নিশ্চিত করুন',`<p>${esc(msg)}</p>`,{foot:`<button type="button" class="gx-btn" data-n>বাতিল</button><button type="button" class="gx-btn danger" data-y>${esc(okLabel)}</button>`});
  d.$('[data-n]').onclick=()=>{d.close();res(false)};d.$('[data-y]').onclick=()=>{d.close();res(true)};d.$('.gx-x').onclick=()=>{d.close();res(false)};
 });
}
function lightbox(url,caption){
 const d=dlg(caption||'ছবি',`<img class="gx-lightimg" src="${esc(url)}" alt="${esc(caption||'')}">`,{wide:true});d.el.classList.add('gx-light');
}
const lockBtn=(btn,on)=>{if(btn){btn.disabled=on;btn.classList.toggle('busy',on)}};

/* generic crop dialog → Promise<crop|null> */
function cropDialog({src,kind='image',crop,aspect='3/4',title='ছবি ক্রপ ও পজিশন'}){
 return new Promise(res=>{
  const c=normCrop(crop);
  const d=dlg(title,`<p class="gx-hint">ছবিতে ড্র্যাগ করে অবস্থান ঠিক করুন, স্লাইডার দিয়ে জুম/ক্রপ করুন।</p><div class="gx-cropwrap"><div class="gx-frame" style="aspect-ratio:${aspect}"></div></div><label class="gx-range">জুম<input type="range" min="1" max="3" step="0.01" value="${c.z}"></label>`,
   {foot:'<button type="button" class="gx-btn" data-reset>রিসেট</button><button type="button" class="gx-btn" data-n>বাতিল</button><button type="button" class="gx-btn primary" data-y>ঠিক আছে</button>'});
  const frame=d.$('.gx-frame'),node=mediaNode(kind,src);frame.append(node);
  const apply=attachDrag(frame,node,c);
  d.$('input[type=range]').oninput=e=>{c.z=+e.target.value;apply()};
  d.$('[data-reset]').onclick=()=>{c.x=50;c.y=50;c.z=1;d.$('input[type=range]').value=1;apply()};
  let done=false;const fin=v=>{if(done)return;done=true;d.close();res(v)};
  d.$('[data-y]').onclick=()=>fin({x:+c.x.toFixed(1),y:+c.y.toFixed(1),z:+(+c.z).toFixed(2)});
  d.$('[data-n]').onclick=()=>fin(null);d.onclose=()=>{if(!done){done=true;res(null)}};
 });
}
/* pick an image → crop → upload.  returns {url,crop} or null */
function pickFile(accept,multiple=false){
 return new Promise(res=>{const i=document.createElement('input');i.type='file';i.accept=accept;i.multiple=multiple;i.onchange=()=>res([...i.files]);i.oncancel=()=>res([]);i.click()});
}
async function pickCropUpload({folder,aspect,title,statusFn}){
 const [file]=await pickFile('image/*');if(!file)return null;
 if(!file.type.startsWith('image/'))throw new Error('শুধু ছবি নির্বাচন করুন।');
 const local=URL.createObjectURL(file);
 const crop=await cropDialog({src:local,aspect,title});
 if(!crop){URL.revokeObjectURL(local);return null}
 statusFn&&statusFn('আপলোড হচ্ছে…');
 const up=await upload(file,folder);URL.revokeObjectURL(local);
 return {url:up.url,crop};
}

/* ═════════════════════════ 1. HERO ═════════════════════════ */
const hero={slides:[],interval:6,timer:null};
const DC=()=>({x:50,y:50,z:1});
function heroDefaultsFromLegacy(l){return l?.url?[{id:'legacy',kind:l.kind==='video'?'video':'image',url:l.url,d:DC(),m:DC()}]:[]}
function renderHero(){
 const box=$('#heroMedia');if(!box)return;
 clearTimeout(hero.timer);box.style.backgroundImage='';
 $$('.hero-slide,.hero-dots',box).forEach(n=>n.remove());
 const slides=hero.slides;if(!slides.length)return;
 const mobile=matchMedia('(max-width:700px)').matches,els=[];
 slides.forEach((s,i)=>{
  const useM=mobile&&s.mUrl,url=useM?s.mUrl:s.url,kind=useM?(s.mKind||'image'):s.kind,crop=mobile?s.m:s.d;
  const wrap=document.createElement('div');wrap.className='hero-slide'+(i===0?' active':'');
  const n=document.createElement(kind==='video'?'video':'img');
  if(kind==='video'){n.muted=true;n.playsInline=true;n.setAttribute('playsinline','');n.preload=i===0?'auto':'metadata';n.loop=slides.length===1;n.autoplay=i===0}
  else{n.alt='';n.decoding='async';if(i>0)n.loading='lazy'}
  n.src=url;n.style.cssText=cropCss(crop);wrap.append(n);box.append(wrap);els.push(wrap);
 });
 if(els.length>1){
  const dots=document.createElement('div');dots.className='hero-dots';
  dots.innerHTML=els.map((_,i)=>`<button type="button" aria-label="স্লাইড ${i+1}" data-i="${i}"></button>`).join('');box.append(dots);
  let idx=0;
  const show=i=>{
   idx=i;els.forEach((w,j)=>{w.classList.toggle('active',j===i);const v=w.querySelector('video');if(v){if(j===i){v.currentTime=0;v.play().catch(()=>{})}else v.pause()}});
   $$('button',dots).forEach((b,j)=>b.classList.toggle('on',j===i));schedule();
  };
  const next=()=>show((idx+1)%els.length);
  const schedule=()=>{
   clearTimeout(hero.timer);const v=els[idx].querySelector('video');
   if(v){v.onended=next;hero.timer=setTimeout(next,40000)}else hero.timer=setTimeout(next,Math.max(2,hero.interval||6)*1000);
  };
  dots.addEventListener('click',e=>{const b=e.target.closest('button');if(b)show(+b.dataset.i)});
  show(0);
 }else{const v=els[0].querySelector('video');if(v)v.play?.().catch(()=>{})}
}
async function initHero(){
 const box=$('#heroMedia');if(!box)return;
 const c=await getContent(['hero_slides','hero_media']);
 hero.slides=Array.isArray(c.hero_slides?.slides)?c.hero_slides.slides:heroDefaultsFromLegacy(c.hero_media);
 hero.interval=c.hero_slides?.interval||6;
 renderHero();
 matchMedia('(max-width:700px)').addEventListener?.('change',renderHero);
 await adminP;
 if(admin){const b=document.createElement('button');b.type='button';b.className='gx-fab gx-hero-btn';b.textContent='🖼 হিরো ছবি/ভিডিও ব্যবস্থাপনা';b.onclick=openHeroEditor;$('.hero')?.append(b)}
}
function openHeroEditor(){
 const work=JSON.parse(JSON.stringify(hero.slides));
 let interval=hero.interval||6;const uploaded=[],toDelete=[];let busy=false;
 const d=dlg('হোমপেজ হিরো — ছবি/ভিডিও ব্যবস্থাপনা','',{wide:true,foot:'<button type="button" class="gx-btn" data-cancel>বাতিল</button><button type="button" class="gx-btn primary" data-save>সংরক্ষণ করুন</button>'});
 const body=d.body;
 const draw=()=>{
  const st=body.scrollTop;
  body.innerHTML=`<p class="gx-hint">যত ইচ্ছা ছবি/ভিডিও যোগ করুন — একাধিক হলে স্লাইডশো চলবে। প্রতিটির জন্য ডেস্কটপ ও মোবাইলের Crop/Position আলাদাভাবে ঠিক করা যায়; চাইলে মোবাইলের জন্য সম্পূর্ণ আলাদা ছবি/ভিডিও দিন। কোনো ফাইল টাইপ/সাইজ বাধা অ্যাপে নেই (Supabase প্ল্যানের সীমা প্রযোজ্য)।</p>
  <div class="gx-row"><button type="button" class="gx-btn primary" data-add>＋ ছবি / ভিডিও যোগ করুন</button><label class="gx-inline">প্রতি ছবির সময় (সেকেন্ড)<input type="number" min="2" max="60" value="${interval}" data-interval></label></div>
  ${work.length?work.map((s,i)=>`<section class="gx-slide" data-i="${i}">
   <div class="gx-prevs">
    <div><small>ডেস্কটপ প্রিভিউ</small><div class="gx-frame gx-fd" style="aspect-ratio:16/8"></div><label class="gx-range">জুম<input type="range" min="1" max="3" step="0.01" value="${normCrop(s.d).z}" data-z="d"></label></div>
    <div><small>মোবাইল প্রিভিউ${s.mUrl?' (আলাদা মিডিয়া)':''}</small><div class="gx-frame gx-fm" style="aspect-ratio:9/16"></div><label class="gx-range">জুম<input type="range" min="1" max="3" step="0.01" value="${normCrop(s.m).z}" data-z="m"></label></div>
   </div>
   <div class="gx-row wrap"><b>#${i+1} · ${s.kind==='video'?'ভিডিও':'ছবি'}</b>
    <button type="button" class="gx-btn" data-replace>প্রতিস্থাপন</button>
    <button type="button" class="gx-btn" data-mobile>${s.mUrl?'মোবাইল মিডিয়া বদলান':'মোবাইলের জন্য আলাদা মিডিয়া'}</button>
    ${s.mUrl?'<button type="button" class="gx-btn" data-mremove>মোবাইল মিডিয়া সরান</button>':''}
    <button type="button" class="gx-btn" data-up ${i===0?'disabled':''}>↑</button><button type="button" class="gx-btn" data-down ${i===work.length-1?'disabled':''}>↓</button>
    <button type="button" class="gx-btn danger" data-del>মুছুন</button></div>
  </section>`).join(''):'<p class="muted">এখনো কোনো হিরো মিডিয়া নেই। ডিফল্ট সবুজ ব্যাকগ্রাউন্ড দেখানো হচ্ছে।</p>'}`;
  $$('.gx-slide',body).forEach(sec=>{
   const s=work[+sec.dataset.i];s.d=normCrop(s.d);s.m=normCrop(s.m);
   const nd=mediaNode(s.kind,s.url),nm=s.mUrl?mediaNode(s.mKind||'image',s.mUrl):mediaNode(s.kind,s.url);
   $('.gx-fd',sec).append(nd);$('.gx-fm',sec).append(nm);
   const ad=attachDrag($('.gx-fd',sec),nd,s.d),am=attachDrag($('.gx-fm',sec),nm,s.m);
   $('[data-z=d]',sec).oninput=e=>{s.d.z=+e.target.value;ad()};$('[data-z=m]',sec).oninput=e=>{s.m.z=+e.target.value;am()};
  });
  body.scrollTop=st;
 };
 const kindOf=f=>f.type.startsWith('video/')?'video':'image';
 body.addEventListener('click',async e=>{
  if(busy)return;const t=e.target.closest('button');if(!t)return;
  const sec=t.closest('.gx-slide'),i=sec?+sec.dataset.i:-1;
  try{
   if(t.hasAttribute('data-add')){
    const files=await pickFile('image/*,video/*',true);if(!files.length)return;busy=true;
    for(const f of files){d.status(`আপলোড হচ্ছে: ${f.name} (বড় ফাইলে সময় লাগতে পারে)…`);const up=await upload(f,'hero');uploaded.push(up.url);work.push({id:uid(),kind:kindOf(f),url:up.url,d:DC(),m:DC()})}
    d.status('আপলোড সম্পন্ন — Position ঠিক করে সংরক্ষণ করুন।');busy=false;draw();
   }else if(t.hasAttribute('data-replace')){
    const [f]=await pickFile('image/*,video/*');if(!f)return;busy=true;d.status('আপলোড হচ্ছে…');
    const up=await upload(f,'hero');uploaded.push(up.url);toDelete.push(work[i].url);work[i].url=up.url;work[i].kind=kindOf(f);work[i].d=DC();d.status('প্রতিস্থাপিত।');busy=false;draw();
   }else if(t.hasAttribute('data-mobile')){
    const [f]=await pickFile('image/*,video/*');if(!f)return;busy=true;d.status('আপলোড হচ্ছে…');
    const up=await upload(f,'hero');uploaded.push(up.url);if(work[i].mUrl)toDelete.push(work[i].mUrl);work[i].mUrl=up.url;work[i].mKind=kindOf(f);work[i].m=DC();d.status('মোবাইল মিডিয়া যোগ হয়েছে।');busy=false;draw();
   }else if(t.hasAttribute('data-mremove')){
    toDelete.push(work[i].mUrl);delete work[i].mUrl;delete work[i].mKind;work[i].m=DC();draw();
   }else if(t.hasAttribute('data-up')&&i>0){[work[i-1],work[i]]=[work[i],work[i-1]];draw()}
   else if(t.hasAttribute('data-down')&&i<work.length-1){[work[i+1],work[i]]=[work[i],work[i+1]];draw()}
   else if(t.hasAttribute('data-del')){
    if(!await confirmBox('এই হিরো মিডিয়াটি মুছে ফেলবেন? সংরক্ষণ করলে ফাইলটি স্থায়ীভাবে সরে যাবে।'))return;
    toDelete.push(work[i].url,work[i].mUrl);work.splice(i,1);draw();
   }
  }catch(err){busy=false;d.status(err.message,true)}
 });
 body.addEventListener('input',e=>{if(e.target.matches('[data-interval]'))interval=clamp(+e.target.value||6,2,60)});
 d.$('[data-cancel]').onclick=async()=>{if(uploaded.length&&!await confirmBox('বাতিল করলে এই সেশনে আপলোড করা নতুন ফাইল মুছে যাবে। বাতিল করবেন?'))return;await removeFiles(uploaded);d.close()};
 d.$('[data-save]').onclick=async e=>{
  if(busy)return;lockBtn(e.target,true);d.status('সংরক্ষণ হচ্ছে…');
  try{
   await setContent('hero_slides',{slides:work,interval});
   const keep=new Set(work.flatMap(s=>[s.url,s.mUrl]).filter(Boolean));
   await removeFiles(toDelete.filter(u=>!keep.has(u)));
   hero.slides=work;hero.interval=interval;renderHero();d.status('সংরক্ষিত হয়েছে।');setTimeout(()=>d.close(),400);
  }catch(err){d.status(err.message,true);lockBtn(e.target,false)}
 };
 draw();
}

/* ═════════════════════ 2. CHAIRMAN / PRINCIPAL ═════════════════════ */
const LEADERS={
 chairman:{key:'leader_chairman',page:'chairman.html',name:'বীর মুক্তিযোদ্ধা মুহাম্মদ গিয়াসউদ্দিন',role:'প্রতিষ্ঠাতা ও চেয়ারম্যান',eyebrow:'প্রতিষ্ঠাতা ও চেয়ারম্যানের বাণী',bio:'',msg:''},
 principal:{key:'leader_principal',page:'principal.html',name:'মীর মোহাম্মদ মোসাদ্দেক হোসেন',role:'অধ্যক্ষ',eyebrow:'অধ্যক্ষের বাণী',bio:'',msg:PRINCIPAL_MSG}
};
let leaderData={};
function leaderOf(role,c){
 const L=LEADERS[role],v=c[L.key]||{};
 const legacy=role==='chairman'?{msg:c.chairman_message?.text,bio:c.chairman_biography?.text,photo:c.chairman_photo?.url}:{};
 return {role,page:L.page,eyebrow:L.eyebrow,roleLabel:L.role,
  name:v.name||L.name,
  photo:v.photo?.url||legacy.photo||'',crop:v.photo?.crop||{},
  bio:v.bio??legacy.bio??L.bio,message:v.message??legacy.msg??L.msg,
  gallery:Array.isArray(v.gallery)?v.gallery:[],showCard:v.showCard!==false,showMessage:v.showMessage!==false,showBio:v.showBio!==false};
}
const excerpt=(t,n=260)=>{t=String(t||'').replace(/\s+/g,' ').trim();if(t.length<=n)return t;const cut=t.slice(0,n),sp=cut.lastIndexOf(' ');return (sp>n*.6?cut.slice(0,sp):cut)+'…'};
function messageBlock(l,empty){
 const msg=String(l.message||'').trim();
 if(!msg)return `<p class="muted">${esc(empty)}</p>`;
 const short=excerpt(msg),has=short!==msg.replace(/\s+/g,' ').trim();
 return `<div class="leader-msg"><div class="leader-short"><p>${esc(short)}</p></div><div class="leader-full" hidden>${paras(msg)}</div>${has?'<button type="button" class="gx-linkbtn" data-toggle-msg>সম্পূর্ণ বাণী পড়ুন ↓</button>':''}</div>`;
}
document.addEventListener('click',e=>{
 const b=e.target.closest('[data-toggle-msg]');if(!b)return;
 const box=b.closest('.leader-msg'),full=$('.leader-full',box),short=$('.leader-short',box),open=full.hidden;
 full.hidden=!open;short.hidden=open;b.textContent=open?'সংক্ষিপ্ত করুন ↑':'সম্পূর্ণ বাণী পড়ুন ↓';
 if(!open)box.scrollIntoView({block:'nearest',behavior:'smooth'});
});
function leaderCard(l){
 if(!l.showCard)return '';
 const photo=l.photo?cimg(l.photo,l.crop,l.name):`<span class="cimg"><img src="${PLACEHOLDER}" alt="${esc(l.name)}" style="object-fit:cover"></span>`;
 const portrait=l.showBio?`<a class="leader-photo" href="${l.page}" aria-label="${esc(l.name)} — জীবনবৃত্তান্ত">${photo}</a>`:`<div class="leader-photo">${photo}</div>`;
 const name=l.showBio?`<a href="${l.page}">${esc(l.name)}</a>`:esc(l.name);
 return `<article class="message-card leader-card" data-role="${l.role}">${portrait}<div><p class="eyebrow">${esc(l.eyebrow)}</p><h3>${name}</h3>${l.showMessage?messageBlock(l,'বাণী শীঘ্রই যুক্ত করা হবে।'):''}${l.showBio?'<p class="message-admin-note">সম্পূর্ণ জীবনবৃত্তান্ত পড়তে নামে বা ছবিতে ক্লিক করুন।</p>':''}${admin?`<button type="button" class="gx-edit-btn" data-edit-leader="${l.role}">✎ সম্পাদনা</button>`:''}</div></article>`;
}
function leaderProfile(l){
 const photo=l.photo?cimg(l.photo,l.crop,l.name):`<span class="cimg"><img src="${PLACEHOLDER}" alt="${esc(l.name)}" style="object-fit:cover"></span>`;
 return `<div class="leader-top"><div class="leader-big">${photo}</div><div><p class="eyebrow">${esc(l.roleLabel)}</p><h1>${esc(l.name)}</h1>${admin?`<button type="button" class="gx-edit-btn" data-edit-leader="${l.role}">✎ প্রোফাইল সম্পাদনা</button>`:''}</div></div>
 ${l.showBio?`<article class="content-block"><h2>জীবন বৃত্তান্ত</h2>${l.bio?paras(l.bio):'<p class="muted">জীবনবৃত্তান্ত শীঘ্রই যুক্ত করা হবে।</p>'}</article>`:''}`;
}
async function initLeaders(){
 const cards=$('#leaderCards'),prof=$('#leaderProfile');if(!cards&&!prof)return;
 const c=await getContent(['leader_chairman','leader_principal','chairman_message','chairman_biography','chairman_photo']);
 await adminP;
 const draw=()=>{
  leaderData={chairman:leaderOf('chairman',c),principal:leaderOf('principal',c)};
  if(cards)cards.innerHTML=leaderCard(leaderData.chairman)+leaderCard(leaderData.principal);
  if(prof){const role=prof.dataset.role;prof.innerHTML=leaderProfile(leaderData[role]);document.title=leaderData[role].name+' | GIMC'}
 };
 draw();
 document.addEventListener('click',e=>{
  const eb=e.target.closest('[data-edit-leader]');if(eb){openLeaderEditor(eb.dataset.editLeader,c,draw);return}
  const g=e.target.closest('[data-lg]');if(g&&prof){const l=leaderData[prof.dataset.role],it=l.gallery[+g.dataset.lg];if(it)lightbox(it.url,it.caption||l.name)}
 });
}
function openLeaderEditor(role,c,redraw){
 const l=JSON.parse(JSON.stringify(leaderData[role])),L=LEADERS[role];
 const uploaded=[],toDelete=[];let busy=false;
 const d=dlg(`${L.role} — প্রোফাইল সম্পাদনা`,'',{wide:true,foot:'<button type="button" class="gx-btn" data-cancel>বাতিল</button><button type="button" class="gx-btn primary" data-save>সংরক্ষণ করুন</button>'});
 const draw=()=>{
  const st=d.body.scrollTop;
  d.body.innerHTML=`<label class="gx-field">নাম<input data-f="name" value="${esc(l.name)}" maxlength="150"></label>
  <div class="gx-field"><span>প্রধান ছবি (Upload → Crop)</span><div class="gx-row"><div class="gx-thumb" style="aspect-ratio:17/20">${l.photo?cimg(l.photo,l.crop,''):'<small>ছবি নেই</small>'}</div>
   <div class="gx-col"><button type="button" class="gx-btn" data-photo>${l.photo?'ছবি পরিবর্তন':'ছবি আপলোড'}</button>${l.photo?'<button type="button" class="gx-btn" data-recrop>Crop/Position বদলান</button><button type="button" class="gx-btn danger" data-photodel>ছবি মুছুন</button>':''}</div></div></div>
  <label class="gx-field">জীবন বৃত্তান্ত (ফাঁকা লাইন দিয়ে অনুচ্ছেদ আলাদা করুন)<textarea data-f="bio" rows="8">${esc(l.bio)}</textarea></label>
  <label class="gx-field">বাণী / বক্তব্য (সম্পূর্ণ) — সংক্ষিপ্ত অংশ স্বয়ংক্রিয়ভাবে তৈরি হবে<textarea data-f="message" rows="10">${esc(l.message)}</textarea></label>
  <div class="gx-field gx-visibility"><span>পাবলিক সাইটে প্রদর্শন</span><label><input type="checkbox" data-f="showCard" ${l.showCard?'checked':''}> পরিচিতি পেজে এই প্রোফাইল কার্ড দেখান</label><label><input type="checkbox" data-f="showMessage" ${l.showMessage?'checked':''}> বার্তা / বক্তব্য দেখান</label><label><input type="checkbox" data-f="showBio" ${l.showBio?'checked':''}> নামে ক্লিক করলে জীবনবৃত্তান্ত দেখান</label></div>`;
  d.body.scrollTop=st;
 };
 const sync=()=>{$$('[data-f]',d.body).forEach(i=>{l[i.dataset.f]=i.type==='checkbox'?i.checked:i.value})};
 d.body.addEventListener('click',async e=>{
  const t=e.target.closest('button');if(!t||busy)return;sync();
  try{
   if(t.hasAttribute('data-photo')){busy=true;const r=await pickCropUpload({folder:'leaders/'+role,aspect:'17/20',title:'প্রধান ছবি — Crop ও Position',statusFn:d.status});busy=false;if(r){uploaded.push(r.url);if(l.photo)toDelete.push(l.photo);l.photo=r.url;l.crop=r.crop;d.status('')}draw()}
   else if(t.hasAttribute('data-recrop')){const r=await cropDialog({src:l.photo,crop:l.crop,aspect:'17/20',title:'Crop ও Position'});if(r)l.crop=r;draw()}
   else if(t.hasAttribute('data-photodel')){toDelete.push(l.photo);l.photo='';l.crop={};draw()}
   else if(t.hasAttribute('data-gadd')){
    const files=await pickFile('image/*',true);if(!files.length)return;busy=true;
    for(const f of files){d.status('আপলোড হচ্ছে: '+f.name);const up=await upload(f,'leaders/'+role);uploaded.push(up.url);l.gallery.push({url:up.url,crop:{}})}
    busy=false;d.status('');draw();
   }else if(t.hasAttribute('data-gcrop')){const g=l.gallery[+t.dataset.gcrop],r=await cropDialog({src:g.url,crop:g.crop,aspect:'4/3',title:'ছবি Crop/Position'});if(r)g.crop=r;draw()}
   else if(t.hasAttribute('data-gdel')){const i=+t.dataset.gdel;toDelete.push(l.gallery[i].url);l.gallery.splice(i,1);draw()}
  }catch(err){busy=false;d.status(err.message,true)}
 });
 d.$('[data-cancel]').onclick=async()=>{await removeFiles(uploaded);d.close()};
 d.$('[data-save]').onclick=async e=>{
  if(busy)return;sync();lockBtn(e.target,true);d.status('সংরক্ষণ হচ্ছে…');
  try{
   const val={name:l.name.trim()||L.name,photo:l.photo?{url:l.photo,crop:l.crop}:null,bio:l.bio,message:l.message,gallery:l.gallery,showCard:l.showCard,showMessage:l.showMessage,showBio:l.showBio};
   await setContent(L.key,val);
   const keep=new Set([l.photo,...l.gallery.map(g=>g.url)]);await removeFiles(toDelete.filter(u=>!keep.has(u)));
   c[L.key]=val;redraw();d.status('সংরক্ষিত হয়েছে।');setTimeout(()=>d.close(),350);
  }catch(err){d.status(err.message,true);lockBtn(e.target,false)}
 };
 draw();
}

/* ═════════════════════ 3. ADMINISTRATION & TEACHERS ═════════════════════ */
const CATS={managing:'পরিচালনা পর্ষদ',governing:'গভর্নিং বডি',advisory:'উপদেষ্টা কমিটি',patron:'পৃষ্ঠপোষক কমিটি',teacher:'শিক্ষকবৃন্দ',staff:'কর্মচারীবৃন্দ',flowchart:'প্রশাসনিক ফ্লোচার্ট'};
const NO_PHOTO_CATS=new Set(['managing','governing','advisory','patron']); // photo is optional and not forced for committees
const staff={rows:[],q:''};
const initial=n=>[...String(n||'?').trim()][0]||'?';
function personCard(p){
 const photo=p.photo_url?cimg(p.photo_url,p.photo_crop,p.full_name):(NO_PHOTO_CATS.has(p.category)?'':`<span class="cimg ph"><b>${esc(initial(p.full_name))}</b></span>`);
 return `<article class="person-card${photo?'':' nophoto'}" data-id="${p.id}">${photo?`<div class="person-photo">${photo}</div>`:''}<div class="person-info"><b>${esc(p.full_name)}</b>${p.designation?`<span>${esc(p.designation)}</span>`:''}${p.department?`<small>${esc(p.department)}</small>`:''}${p.qualification?`<small>${esc(p.qualification)}</small>`:''}${p.phone?`<small>📞 ${esc(p.phone)}</small>`:''}</div>${admin?`<button type="button" class="gx-edit-btn sm" data-pedit="${p.id}" aria-label="সম্পাদনা">✎</button>`:''}</article>`;
}
function orgChart(rows){
 if(!rows.length)return '<p class="muted">ফ্লোচার্টের নোড এখনো যুক্ত করা হয়নি।</p>';
 const lv=[...new Set(rows.map(r=>r.level||1))].sort((a,b)=>a-b);
 return `<div class="org-chart">${lv.map(n=>`<div class="org-level">${rows.filter(r=>(r.level||1)===n).map(r=>`<div class="org-node" data-id="${r.id}">${r.photo_url?`<div class="org-photo">${cimg(r.photo_url,r.photo_crop,r.full_name)}</div>`:''}<b>${esc(r.full_name)}</b>${r.designation?`<span>${esc(r.designation)}</span>`:''}${admin?`<button type="button" class="gx-edit-btn sm" data-pedit="${r.id}">✎</button>`:''}</div>`).join('')}</div>`).join('')}</div>`;
}
function renderStaff(){
 const q=staff.q.trim().toLowerCase();
 $$('[data-cat]').forEach(box=>{
  const cat=box.dataset.cat;let rows=staff.rows.filter(r=>r.category===cat);
  if(cat==='flowchart'){box.innerHTML=orgChart(rows);return}
  if(q)rows=rows.filter(r=>`${r.full_name} ${r.designation} ${r.department||''}`.toLowerCase().includes(q));
  box.innerHTML=rows.length?rows.map(personCard).join(''):`<p class="muted">${q?'কোনো ফলাফল পাওয়া যায়নি।':'এই তালিকা শীঘ্রই যুক্ত করা হবে।'}</p>`;
 });
}
async function loadStaff(){
 const all=[];let off=0;
 for(;;){const {data,error}=await db.from('staff_members').select('*').order('sort_order').order('full_name').range(off,off+999);if(error)throw error;all.push(...(data||[]));if(!data||data.length<1000)break;off+=1000}
 staff.rows=all;
}
async function initStaff(){
 if(!$$('[data-cat]').length||!db)return;
 try{await loadStaff()}catch(e){console.warn('staff table unavailable (run supabase/features.sql):',e.message);$$('[data-cat]').forEach(b=>{b.innerHTML='<p class="muted">তালিকা লোড করা যায়নি।</p>'});return}
 await adminP;
 const s=$('#staffSearch');if(s)s.addEventListener('input',e=>{staff.q=e.target.value;renderStaff()});
 renderStaff();
 // flowchart image
 const fc=await getContent(['admin_flowchart']);const fig=$('#flowchartFigure');
 const drawFig=()=>{
  if(!fig)return;const v=fc.admin_flowchart||{};
  if(v.deleted){fig.hidden=true}else{fig.hidden=false;const im=$('img',fig);im.src=v.url||'assets/administration-flowchart.jpg';im.style.cssText=v.crop?cropCss(v.crop):''}
  $('#fcAdminBtns')?.remove();
  if(admin){const w=document.createElement('div');w.id='fcAdminBtns';w.className='gx-admin-row';w.innerHTML=`<button type="button" class="gx-btn" data-fc="replace">ফ্লোচার্টের ছবি ${fig.hidden?'যোগ করুন':'প্রতিস্থাপন'}</button>${fig.hidden?'':'<button type="button" class="gx-btn" data-fc="crop">Crop/Position</button><button type="button" class="gx-btn danger" data-fc="del">ছবি মুছুন</button>'}`;fig.parentElement.insertBefore(w,fig)}
 };
 drawFig();
 if(!admin)return;
 buildStaffAdmin(drawFig,fc);
}
function buildStaffAdmin(drawFig,fc){
 const bar=$('#staffTools');
 if(bar){bar.hidden=false;bar.innerHTML=`<b>Super Admin:</b> <button type="button" class="gx-btn primary" data-import>📥 Excel থেকে ইমপোর্ট</button><button type="button" class="gx-btn" data-tpl>Excel টেমপ্লেট ডাউনলোড</button>`}
 $$('[data-cat-add]').forEach(b=>b.hidden=false);
 renderStaff();
 document.addEventListener('click',async e=>{
  const t=e.target.closest('button');if(!t)return;
  try{
   if(t.hasAttribute('data-import'))openImport();
   else if(t.hasAttribute('data-tpl'))downloadTemplate();
   else if(t.hasAttribute('data-cat-add'))openPersonEditor(null,t.dataset.catAdd);
   else if(t.hasAttribute('data-pedit'))openPersonEditor(staff.rows.find(r=>r.id===t.dataset.pedit));
   else if(t.dataset.fc){
    const fcv=fc.admin_flowchart||{};
    if(t.dataset.fc==='replace'){
     const r=await pickCropUpload({folder:'flowchart',aspect:'4/3',title:'ফ্লোচার্ট ছবি — Crop/Position'});if(!r)return;
     await setContent('admin_flowchart',{url:r.url,crop:r.crop});if(fcv.url)await removeFile(fcv.url);fc.admin_flowchart={url:r.url,crop:r.crop};drawFig();
    }else if(t.dataset.fc==='crop'){
     const r=await cropDialog({src:fcv.url||'assets/administration-flowchart.jpg',crop:fcv.crop,aspect:'4/3',title:'Crop/Position'});if(!r)return;
     fc.admin_flowchart={...fcv,crop:r};await setContent('admin_flowchart',fc.admin_flowchart);drawFig();
    }else if(t.dataset.fc==='del'){
     if(!await confirmBox('ফ্লোচার্টের ছবি মুছে ফেলবেন?'))return;
     await setContent('admin_flowchart',{deleted:true});if(fcv.url)await removeFile(fcv.url);fc.admin_flowchart={deleted:true};drawFig();
    }
   }
  }catch(err){alert(err.message)}
 });
}
function openPersonEditor(p,cat){
 const isNew=!p;const row=p?{...p}:{category:cat,full_name:'',designation:'',department:'',qualification:'',phone:'',email:'',photo_url:'',photo_crop:{},level:1,sort_order:(Math.max(0,...staff.rows.filter(r=>r.category===cat).map(r=>r.sort_order||0))+1)};
 const uploaded=[],toDelete=[];let busy=false;
 const d=dlg(`${isNew?'নতুন':'সম্পাদনা'} — ${CATS[row.category]}`,'',{foot:`${isNew?'':'<button type="button" class="gx-btn danger" data-del>মুছুন</button>'}<button type="button" class="gx-btn" data-cancel>বাতিল</button><button type="button" class="gx-btn primary" data-save>সংরক্ষণ</button>`});
 const draw=()=>{
  d.body.innerHTML=`<label class="gx-field">নাম *<input data-f="full_name" value="${esc(row.full_name)}" maxlength="150"></label>
  <label class="gx-field">পদবি<input data-f="designation" value="${esc(row.designation)}" maxlength="200"></label>
  <label class="gx-field">বিভাগ / বিষয়<input data-f="department" value="${esc(row.department||'')}" maxlength="150"></label>
  ${['teacher','staff'].includes(row.category)?`<label class="gx-field">শিক্ষাগত যোগ্যতা<input data-f="qualification" value="${esc(row.qualification||'')}"></label><label class="gx-field">মোবাইল<input data-f="phone" value="${esc(row.phone||'')}"></label>`:''}
  ${row.category==='flowchart'?`<label class="gx-field">ধাপ/লেভেল (১ = সবার উপরে)<input type="number" min="1" max="12" data-f="level" value="${row.level||1}"></label>`:''}
  <label class="gx-field">ক্রম (ছোট সংখ্যা আগে)<input type="number" data-f="sort_order" value="${row.sort_order||0}"></label>
  <div class="gx-field"><span>ছবি ${NO_PHOTO_CATS.has(row.category)?'(ঐচ্ছিক)':'(পরেও যোগ করা যাবে)'}</span><div class="gx-row"><div class="gx-thumb" style="aspect-ratio:3/4;width:110px">${row.photo_url?cimg(row.photo_url,row.photo_crop,''):'<small>ছবি নেই</small>'}</div><div class="gx-col"><button type="button" class="gx-btn" data-photo>${row.photo_url?'ছবি পরিবর্তন':'ছবি আপলোড'}</button>${row.photo_url?'<button type="button" class="gx-btn" data-recrop>Crop/Position</button><button type="button" class="gx-btn danger" data-pdel>ছবি সরান</button>':''}</div></div></div>`;
 };
 const sync=()=>$$('[data-f]',d.body).forEach(i=>{row[i.dataset.f]=i.type==='number'?+i.value:i.value});
 d.body.addEventListener('click',async e=>{
  const t=e.target.closest('button');if(!t||busy)return;sync();
  try{
   if(t.hasAttribute('data-photo')){busy=true;const r=await pickCropUpload({folder:'staff',aspect:'3/4',title:'ছবি Crop/Position',statusFn:d.status});busy=false;if(r){uploaded.push(r.url);if(row.photo_url)toDelete.push(row.photo_url);row.photo_url=r.url;row.photo_crop=r.crop;d.status('')}draw()}
   else if(t.hasAttribute('data-recrop')){const r=await cropDialog({src:row.photo_url,crop:row.photo_crop,aspect:'3/4'});if(r)row.photo_crop=r;draw()}
   else if(t.hasAttribute('data-pdel')){toDelete.push(row.photo_url);row.photo_url='';row.photo_crop={};draw()}
  }catch(err){busy=false;d.status(err.message,true)}
 });
 d.$('[data-cancel]').onclick=async()=>{await removeFiles(uploaded);d.close()};
 d.$('[data-save]').onclick=async e=>{
  if(busy)return;sync();if(!String(row.full_name).trim()){d.status('নাম আবশ্যক।',true);return}
  lockBtn(e.target,true);d.status('সংরক্ষণ হচ্ছে…');
  const payload={category:row.category,full_name:row.full_name.trim(),designation:(row.designation||'').trim(),department:(row.department||'').trim()||null,qualification:(row.qualification||'').trim()||null,phone:(row.phone||'').trim()||null,email:row.email||null,photo_url:row.photo_url||null,photo_crop:row.photo_crop||{},level:row.level||1,sort_order:Number.isFinite(+row.sort_order)?+row.sort_order:0,updated_at:new Date().toISOString()};
  const q=isNew?db.from('staff_members').insert(payload).select().single():db.from('staff_members').update(payload).eq('id',p.id).select().single();
  const {data,error}=await q;
  if(error){d.status('ব্যর্থ: '+error.message,true);lockBtn(e.target,false);return}
  await removeFiles(toDelete.filter(u=>u!==payload.photo_url));
  if(isNew)staff.rows.push(data);else staff.rows[staff.rows.findIndex(r=>r.id===p.id)]=data;
  staff.rows.sort((a,b)=>(a.sort_order-b.sort_order)||a.full_name.localeCompare(b.full_name,'bn'));renderStaff();d.close();
 };
 const del=d.$('[data-del]');
 if(del)del.onclick=async()=>{
  if(!await confirmBox(`“${p.full_name}” কে তালিকা থেকে মুছে ফেলবেন?`))return;
  const {error}=await db.from('staff_members').delete().eq('id',p.id);if(error){d.status(error.message,true);return}
  await removeFile(p.photo_url);await removeFiles(uploaded);staff.rows=staff.rows.filter(r=>r.id!==p.id);renderStaff();d.close();
 };
 draw();
}
/* —— Excel import —— */
async function loadXLSX(){
 if(window.XLSX)return window.XLSX;
 await new Promise((ok,no)=>{const s=document.createElement('script');s.src='https://cdn.jsdelivr.net/npm/xlsx@0.18.5/dist/xlsx.full.min.js';s.onload=ok;s.onerror=()=>no(new Error('Excel লাইব্রেরি লোড হয়নি — ইন্টারনেট সংযোগ দেখুন।'));document.head.append(s)});
 return window.XLSX;
}
const normH=s=>String(s??'').toLowerCase().replace(/[\s_\-.:ঃ()]+/g,'');
const HEAD={
 full_name:['name','fullname','নাম','নামসমূহ','শিক্ষকেরনাম','সদস্যেরনাম','কর্মচারীরনাম'],
 designation:['designation','position','পদবি','পদবী','পদ','পদনাম'],
 department:['department','dept','subject','বিভাগ','বিষয়'],
 qualification:['qualification','শিক্ষাগতযোগ্যতা','যোগ্যতা'],
 phone:['phone','mobile','contact','মোবাইল','মোবাইলনম্বর','ফোন','যোগাযোগ'],
 email:['email','mail','ইমেইল','ইমেল'],
 sort_order:['sl','sno','serial','no','ক্রমিক','ক্রমিকনং','ক্রম','নং'],
 category:['category','type','ক্যাটাগরি','ধরন','তালিকা']
};
function catFromText(t){
 const s=normH(t);if(!s)return null;
 if(/পরিচালনা|managing|management/.test(s))return 'managing';
 if(/গভর্নিং|গভর্ণিং|governing/.test(s))return 'governing';
 if(/পৃষ্ঠপোষক|patron/.test(s))return 'patron';
 if(/উপদেষ্টা|advisory/.test(s))return 'advisory';
 if(/শিক্ষক|teacher|faculty/.test(s))return 'teacher';
 if(/কর্মচারী|কর্মকর্তা|staff|employee/.test(s))return 'staff';
 return null;
}
function parseSheet(XLSX,ws,defCat){
 const rows=XLSX.utils.sheet_to_json(ws,{header:1,defval:'',raw:false,blankrows:false});
 let hi=-1,map={};
 for(let i=0;i<Math.min(6,rows.length);i++){
  const m={};rows[i].forEach((h,ci)=>{const n=normH(h);for(const [f,al] of Object.entries(HEAD))if(al.includes(n)&&!(f in m))m[f]=ci});
  if('full_name' in m){hi=i;map=m;break}
 }
 if(hi<0)map={full_name:0,designation:1,department:2,qualification:3,phone:4,email:5};
 const out=[];
 rows.slice(hi+1).forEach((r,idx)=>{
  const g=f=>f in map?String(r[map[f]]??'').trim():'';
  const name=g('full_name');if(!name)return;
  const cat=catFromText(g('category'))||defCat;
  const so=parseFloat(g('sort_order'));
  out.push({category:cat,full_name:name,designation:g('designation'),department:g('department')||null,qualification:g('qualification')||null,phone:g('phone')||null,email:g('email')||null,sort_order:Number.isFinite(so)?so:idx+1});
 });
 return {rows:out,headerFound:hi>=0};
}
function downloadTemplate(){
 loadXLSX().then(X=>{
  const wb=X.utils.book_new();
  const data=[['ক্রম','নাম','পদবি','বিভাগ','শিক্ষাগত যোগ্যতা','মোবাইল','ইমেইল'],[1,'উদাহরণ নাম','সহকারী অধ্যাপক','বাংলা','','','']];
  Object.entries(CATS).filter(([k])=>k!=='flowchart').forEach(([k,n])=>X.utils.book_append_sheet(wb,X.utils.aoa_to_sheet(data),n));
  X.writeFile(wb,'gimc-staff-template.xlsx');
 }).catch(e=>alert(e.message));
}
function openImport(){
 const d=dlg('Excel থেকে ইমপোর্ট',`<p class="gx-hint">.xlsx / .xls / .csv ফাইল। প্রথম সারিতে শিরোনাম (নাম, পদবি, বিভাগ, শিক্ষাগত যোগ্যতা, মোবাইল, ইমেইল, ক্রম) থাকলে স্বয়ংক্রিয়ভাবে চেনা যাবে; না থাকলে কলাম ক্রম: নাম, পদবি, বিভাগ। শিটের নাম (যেমন “শিক্ষকবৃন্দ”, “গভর্নিং বডি”) বা “ক্যাটাগরি” কলাম থাকলে সেই অনুযায়ী ভাগ হবে।</p>
 <label class="gx-field">ডিফল্ট তালিকা<select data-defcat>${Object.entries(CATS).filter(([k])=>k!=='flowchart').map(([k,n])=>`<option value="${k}">${n}</option>`).join('')}</select></label>
 <div class="gx-field"><span>ইমপোর্ট পদ্ধতি</span><label class="gx-radio"><input type="radio" name="mode" value="merge" checked> যোগ/হালনাগাদ — নাম+পদবি মিললে তথ্য আপডেট (ছবি অক্ষুণ্ণ), নতুন হলে যোগ; বাকি আগের সদস্য থাকবে</label><label class="gx-radio"><input type="radio" name="mode" value="replace"> পুরোনো তালিকা প্রতিস্থাপন — Excel-এ নেই এমন আগের সদস্য মুছে যাবে (মিলে যাওয়াদের ছবি থাকবে)</label></div>
 <div class="gx-field"><button type="button" class="gx-btn" data-file>Excel ফাইল নির্বাচন</button><span class="gx-fname"></span></div><div class="gx-preview"></div>`,
 {wide:true,foot:'<button type="button" class="gx-btn" data-cancel>বন্ধ</button><button type="button" class="gx-btn primary" data-go disabled>ইমপোর্ট করুন</button>'});
 let parsed=[];
 d.$('[data-cancel]').onclick=()=>d.close();
 d.$('[data-file]').onclick=async()=>{
  const [f]=await pickFile('.xlsx,.xls,.csv,application/vnd.ms-excel,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet,text/csv');if(!f)return;
  try{
   d.status('ফাইল পড়া হচ্ছে…');const X=await loadXLSX();
   const wb=X.read(await f.arrayBuffer(),{type:'array'});parsed=[];let noHeader=false;
   for(const sn of wb.SheetNames){
    const defCat=catFromText(sn)||d.$('[data-defcat]').value;
    const r=parseSheet(X,wb.Sheets[sn],defCat);parsed.push(...r.rows);if(!r.headerFound&&r.rows.length)noHeader=true;
   }
   d.$('.gx-fname').textContent=' '+f.name;
   const counts={};parsed.forEach(r=>counts[r.category]=(counts[r.category]||0)+1);
   d.$('.gx-preview').innerHTML=parsed.length?`<p><b>${parsed.length}</b> টি সারি পাওয়া গেছে: ${Object.entries(counts).map(([k,v])=>`${CATS[k]} (${v})`).join(', ')}${noHeader?' · <span class="bad">শিরোনাম সারি পাওয়া যায়নি — কলাম ক্রম ধরা হয়েছে</span>':''}</p><div class="gx-tablewrap"><table><thead><tr><th>তালিকা</th><th>নাম</th><th>পদবি</th><th>বিভাগ</th></tr></thead><tbody>${parsed.slice(0,12).map(r=>`<tr><td>${esc(CATS[r.category])}</td><td>${esc(r.full_name)}</td><td>${esc(r.designation)}</td><td>${esc(r.department||'')}</td></tr>`).join('')}</tbody></table></div>${parsed.length>12?'<small>… প্রথম ১২টি দেখানো হয়েছে</small>':''}`:'<p class="bad">কোনো বৈধ সারি পাওয়া যায়নি।</p>';
   d.$('[data-go]').disabled=!parsed.length;d.status('');
  }catch(err){d.status(err.message,true)}
 };
 d.$('[data-go]').onclick=async e=>{
  const mode=d.$('input[name=mode]:checked').value;
  if(mode==='replace'&&!await confirmBox('প্রতিস্থাপন মোডে Excel-এ নেই এমন আগের সদস্য স্থায়ীভাবে মুছে যাবে। চালিয়ে যাবেন?'))return;
  lockBtn(e.target,true);d.status('ইমপোর্ট হচ্ছে…');
  try{const res=await runImport(parsed,mode);await loadStaff();renderStaff();d.status(`সম্পন্ন: নতুন ${res.added}, হালনাগাদ ${res.updated}${res.removed?`, মুছে গেছে ${res.removed}`:''}।`);}
  catch(err){d.status('ব্যর্থ: '+(err.message||err),true);lockBtn(e.target,false)}
 };
}
async function runImport(list,mode){
 const key=r=>normH(r.full_name)+'|'+normH(r.designation);
 let added=0,updated=0,removed=0;
 for(const cat of [...new Set(list.map(r=>r.category))]){
  const incoming=list.filter(r=>r.category===cat);
  const {data:ex,error}=await db.from('staff_members').select('id,full_name,designation,photo_url').eq('category',cat);if(error)throw error;
  const byKey=new Map((ex||[]).map(r=>[key(r),r]));const seen=new Set();
  const toInsert=[],toUpdate=[];
  incoming.forEach(r=>{
   const k=key(r),hit=byKey.get(k);
   if(hit&&!seen.has(hit.id)){seen.add(hit.id);toUpdate.push({id:hit.id,...r,updated_at:new Date().toISOString()})}else toInsert.push(r);
  });
  for(let i=0;i<toInsert.length;i+=200){const {error:e}=await db.from('staff_members').insert(toInsert.slice(i,i+200));if(e)throw e}
  for(let i=0;i<toUpdate.length;i+=200){const {error:e}=await db.from('staff_members').upsert(toUpdate.slice(i,i+200),{onConflict:'id'});if(e)throw e}
  added+=toInsert.length;updated+=toUpdate.length;
  if(mode==='replace'){
   const gone=(ex||[]).filter(r=>!seen.has(r.id));
   for(let i=0;i<gone.length;i+=100){const ids=gone.slice(i,i+100).map(r=>r.id);const {error:e}=await db.from('staff_members').delete().in('id',ids);if(e)throw e}
   await removeFiles(gone.map(r=>r.photo_url));removed+=gone.length;
  }
 }
 return {added,updated,removed};
}

/* ═════════════════════ 4. MEMORY ALBUM & FACILITIES (cards) ═════════════════════ */
const CARDS={memory:{sel:'#memoryCards',label:'স্মৃতি কার্ড'},facility:{sel:'#facilityCards',label:'সুবিধা কার্ড'}};
const cardState={};
function sortCards(rows,order){
 const dir=order==='asc'?1:-1;
 return [...rows].sort((a,b)=>{
  const da=a.card_date||'',dbb=b.card_date||'';
  if(!da&&dbb)return 1;if(da&&!dbb)return -1;           // undated cards always last
  if(da!==dbb)return da<dbb?-dir:dir;
  return String(a.created_at)<String(b.created_at)?-dir:dir;
 });
}
function cardHtml(r){
 const img=r.image_url?`<span class="cimg gx-cardimg">${`<img data-card-image src="${esc(r.image_url)}" alt="${esc(r.title)}" loading="lazy" decoding="async" style="${cropCss(r.image_crop)}">`}</span>`:'<span class="cimg gx-cardimg ph"><span>ছবি নেই</span></span>';
 return `<figure class="gx-card" data-card="${r.id}" tabindex="0">${img}<figcaption><b>${esc(r.title||'শিরোনামহীন')}</b>${r.card_date?`<small class="gx-date">📅 ${esc(bnDate(r.card_date))}</small>`:''}${r.description?`<p>${esc(r.description)}</p>`:''}</figcaption>${admin?`<button type="button" class="gx-edit-btn sm" data-cmenu="${r.id}" aria-label="Edit/Delete">⋯</button>`:''}</figure>`;
}
function drawCards(kind){
 const st=cardState[kind],box=$(CARDS[kind].sel);if(!box)return;
 const rows=sortCards(st.rows,st.order);
 box.innerHTML=rows.length?rows.map(cardHtml).join(''):'<p class="muted">কোনো কার্ড নেই।</p>';
 box.querySelectorAll('img[data-card-image]').forEach((img,i)=>{
  img.loading=i<4?'eager':'lazy';
  if(i<4)img.fetchPriority='high';
  img.addEventListener('error',()=>{
   if(!img.dataset.retry){img.dataset.retry='1';try{const u=new URL(img.src);u.searchParams.set('gimc_retry',String(Date.now()));img.src=u.href;return}catch{}}
   const wrap=img.closest('.cimg');if(wrap){wrap.classList.add('ph');wrap.textContent='ছবি সাময়িকভাবে লোড হয়নি'}
  });
 });
 box.dataset.managed='1';
}
async function initCards(){
 if(!db)return;
 for(const kind of Object.keys(CARDS)){
  const box=$(CARDS[kind].sel);if(!box)continue;
  const {data,error}=await db.from('site_cards').select('*').eq('kind',kind);
  if(error){console.warn('site_cards unavailable (run supabase/features.sql):',error.message);continue} // keep static fallback
  await adminP;
  cardState[kind]={rows:data||[],order:'asc'};
  const bar=document.createElement('div');bar.className='gx-cardbar';
  bar.innerHTML=`<label>তারিখ অনুযায়ী সাজান <select data-sort><option value="asc" selected>পুরোনো আগে (ডিফল্ট)</option><option value="desc">নতুন আগে</option></select></label>${admin?`<button type="button" class="gx-btn primary" data-cadd>＋ নতুন ${esc(CARDS[kind].label)}</button>`:''}`;
  box.before(bar);
  $('[data-sort]',bar).onchange=e=>{cardState[kind].order=e.target.value;drawCards(kind)};
  if(admin)$('[data-cadd]',bar).onclick=()=>openCardEditor(kind,null);
  drawCards(kind);
  let timer=null;
  box.addEventListener('click',e=>{
   const mb=e.target.closest('[data-cmenu]');if(mb){e.stopPropagation();openCardMenu(kind,mb.dataset.cmenu);return}
   const f=e.target.closest('[data-card]');if(!f)return;
   clearTimeout(timer);timer=setTimeout(()=>{const r=cardState[kind].rows.find(x=>x.id===f.dataset.card);if(r?.image_url)lightbox(r.image_url,r.title)},admin?260:0);
  });
  if(admin){
   let holdTimer=null,held=false;
   box.addEventListener('pointerdown',e=>{const f=e.target.closest('[data-card]');if(!f||e.target.closest('button'))return;held=false;holdTimer=setTimeout(()=>{held=true;clearTimeout(timer);$$('.gx-light').forEach(m=>m.remove());openCardMenu(kind,f.dataset.card)},600)});
   ['pointerup','pointercancel','pointerleave'].forEach(ev=>box.addEventListener(ev,()=>clearTimeout(holdTimer)));
   box.addEventListener('click',e=>{if(held){e.preventDefault();e.stopPropagation();held=false}},true);
   box.addEventListener('dblclick',e=>{const f=e.target.closest('[data-card]');if(!f)return;clearTimeout(timer);e.preventDefault();e.stopPropagation();$$('.gx-light').forEach(m=>m.remove());openCardMenu(kind,f.dataset.card)},true);
  }
  box.addEventListener('keydown',e=>{if(e.key==='Enter'){const f=e.target.closest('[data-card]');const r=f&&cardState[kind].rows.find(x=>x.id===f.dataset.card);if(r?.image_url)lightbox(r.image_url,r.title)}});
 }
}
function openCardMenu(kind,id){
 const r=cardState[kind].rows.find(x=>x.id===id);if(!r)return;
 const d=dlg(r.title||'কার্ড',`<p>এই কার্ডটি দিয়ে কী করবেন?</p>`,{foot:'<button type="button" class="gx-btn" data-n>বন্ধ</button><button type="button" class="gx-btn danger" data-d>মুছুন (Delete)</button><button type="button" class="gx-btn primary" data-e>সম্পাদনা (Edit)</button>'});
 d.$('[data-n]').onclick=()=>d.close();
 d.$('[data-e]').onclick=()=>{d.close();openCardEditor(kind,r)};
 d.$('[data-d]').onclick=async()=>{
  if(!await confirmBox(`“${r.title}” কার্ডটি স্থায়ীভাবে মুছে ফেলবেন?`))return;
  const {error}=await db.from('site_cards').delete().eq('id',r.id);if(error){d.status(error.message,true);return}
  await removeFile(r.image_url);cardState[kind].rows=cardState[kind].rows.filter(x=>x.id!==r.id);drawCards(kind);d.close();
 };
}
function openCardEditor(kind,r){
 const isNew=!r;const row=r?{...r}:{kind,title:'',description:'',image_url:'',image_crop:{},card_date:''};
 const uploaded=[],toDelete=[];let busy=false;
 const d=dlg(`${CARDS[kind].label} — ${isNew?'নতুন যোগ':'সম্পাদনা'}`,'',{foot:`${isNew?'':'<button type="button" class="gx-btn danger" data-del>মুছুন</button>'}<button type="button" class="gx-btn" data-cancel>বাতিল</button><button type="button" class="gx-btn primary" data-save>সংরক্ষণ</button>`});
 const draw=()=>{d.body.innerHTML=`<div class="gx-field"><span>ছবি</span><div class="gx-row"><div class="gx-thumb" style="aspect-ratio:4/3;width:180px">${row.image_url?cimg(row.image_url,row.image_crop,''):'<small>ছবি নেই</small>'}</div><div class="gx-col"><button type="button" class="gx-btn" data-img>${row.image_url?'ছবি প্রতিস্থাপন':'ছবি আপলোড'}</button>${row.image_url?'<button type="button" class="gx-btn" data-recrop>Crop/Position</button><button type="button" class="gx-btn danger" data-imgdel>ছবি মুছুন</button>':''}</div></div></div>
  <label class="gx-field">শিরোনাম *<input data-f="title" value="${esc(row.title)}" maxlength="200"></label>
  <label class="gx-field">বিবরণ<textarea data-f="description" rows="4">${esc(row.description)}</textarea></label>
  <label class="gx-field">${kind==='memory'?'স্মৃতির তারিখ *':'তারিখ'}<input type="date" data-f="card_date" value="${esc(row.card_date||'')}" ${kind==='memory'?'required':''}></label>`};
 const sync=()=>$$('[data-f]',d.body).forEach(i=>{row[i.dataset.f]=i.value});
 d.body.addEventListener('click',async e=>{
  const t=e.target.closest('button');if(!t||busy)return;sync();
  try{
   if(t.hasAttribute('data-img')){busy=true;const x=await pickCropUpload({folder:'cards',aspect:'4/3',title:'কার্ডের ছবি — Crop/Position',statusFn:d.status});busy=false;if(x){uploaded.push(x.url);if(row.image_url)toDelete.push(row.image_url);row.image_url=x.url;row.image_crop=x.crop;d.status('')}draw()}
   else if(t.hasAttribute('data-recrop')){const x=await cropDialog({src:row.image_url,crop:row.image_crop,aspect:'4/3'});if(x)row.image_crop=x;draw()}
   else if(t.hasAttribute('data-imgdel')){toDelete.push(row.image_url);row.image_url='';row.image_crop={};draw()}
  }catch(err){busy=false;d.status(err.message,true)}
 });
 d.$('[data-cancel]').onclick=async()=>{await removeFiles(uploaded);d.close()};
 d.$('[data-save]').onclick=async e=>{
  if(busy)return;sync();if(!String(row.title).trim()){d.status('শিরোনাম আবশ্যক।',true);return}
  if(!row.image_url){d.status('কার্ডের জন্য একটি ছবি আপলোড করুন।',true);return}
  if(kind==='memory'&&!row.card_date){d.status('স্মৃতির তারিখ ক্যালেন্ডার থেকে নির্বাচন করুন।',true);return}
  lockBtn(e.target,true);d.status('সংরক্ষণ হচ্ছে…');
  const payload={kind,title:row.title.trim(),description:row.description||'',image_url:row.image_url||null,image_crop:row.image_crop||{},card_date:row.card_date||null,updated_at:new Date().toISOString()};
  const q=isNew?db.from('site_cards').insert(payload).select().single():db.from('site_cards').update(payload).eq('id',r.id).select().single();
  const {data,error}=await q;if(error){d.status('ব্যর্থ: '+error.message,true);lockBtn(e.target,false);return}
  await removeFiles(toDelete.filter(u=>u!==payload.image_url));
  const rows=cardState[kind].rows;if(isNew)rows.push(data);else rows[rows.findIndex(x=>x.id===r.id)]=data;
  drawCards(kind);d.close();
 };
 const del=d.$('[data-del]');if(del)del.onclick=async()=>{d.close();openCardMenu(kind,r.id)};
 draw();
}

/* ═════════════════════ 5. COLLEGE MUSIC ═════════════════════ */
const music={rows:[]};
function trackHtml(t,i){
 return `<article class="music-item" data-track="${t.id}"><h3>${esc(t.title)}</h3>${t.description?`<small>${esc(t.description)}</small>`:''}
 ${t.audio_url?`<div class="audio-slot"><span>অডিও রেকর্ডিং</span><audio controls preload="none" src="${esc(t.audio_url)}" aria-label="${esc(t.title)}"></audio></div>`:`<div class="audio-slot"><small>এই গানের অডিও এখনো যুক্ত করা হয়নি।</small></div>`}
 ${t.lyrics?`<div class="lyrics" id="lyr${i}" hidden>${esc(t.lyrics)}</div><button type="button" data-lyr="${i}">লিরিক্স দেখুন ↓</button>`:''}
 ${admin?`<div class="gx-admin-row"><button type="button" class="gx-btn" data-tedit="${t.id}">✎ সম্পাদনা / অডিও</button><button type="button" class="gx-btn danger" data-tdel="${t.id}">স্থায়ীভাবে মুছুন</button></div>`:''}</article>`;
}
function drawMusic(){
 const root=$('#musicList');
 root.innerHTML=music.rows.length?music.rows.map(trackHtml).join(''):'<p class="muted">কোনো গান নেই।</p>';
 root.dataset.managed='1';
}
async function initMusic(){
 const root=$('#musicList');if(!root||!db)return;
 const {data,error}=await db.from('music_tracks').select('*').order('sort_order').order('created_at');
 if(error){console.warn('music_tracks unavailable (run supabase/features.sql):',error.message);return}
 await adminP;music.rows=data||[];
 if(admin){const b=document.createElement('div');b.className='gx-cardbar';b.innerHTML='<button type="button" class="gx-btn primary" data-tadd>＋ নতুন গান / অডিও যোগ করুন</button>';root.before(b);$('[data-tadd]',b).onclick=()=>openTrackEditor(null)}
 drawMusic();
 root.addEventListener('click',async e=>{
  const l=e.target.closest('[data-lyr]');
  if(l){const el=$('#lyr'+l.dataset.lyr);el.hidden=!el.hidden;l.textContent=el.hidden?'লিরিক্স দেখুন ↓':'লিরিক্স বন্ধ করুন ↑';return}
  const ed=e.target.closest('[data-tedit]');if(ed){openTrackEditor(music.rows.find(x=>x.id===ed.dataset.tedit));return}
  const dl=e.target.closest('[data-tdel]');
  if(dl){
   const t=music.rows.find(x=>x.id===dl.dataset.tdel);
   if(!await confirmBox(`“${t.title}” গানটি ও এর অডিও ফাইল স্থায়ীভাবে মুছে ফেলবেন? এটি আর ফেরানো যাবে না।`,'স্থায়ীভাবে মুছুন'))return;
   const {error:e2}=await db.from('music_tracks').delete().eq('id',t.id);if(e2){alert(e2.message);return}
   await removeFile(t.audio_url);music.rows=music.rows.filter(x=>x.id!==t.id);drawMusic();
  }
 });
}
function openTrackEditor(t){
 const isNew=!t;const row=t?{...t}:{title:'',description:'',lyrics:'',audio_url:'',sort_order:Math.max(0,...music.rows.map(r=>r.sort_order||0))+1};
 let newFile=null,removeAudio=false;
 const d=dlg(isNew?'নতুন গান':'গান সম্পাদনা','',{wide:true,foot:'<button type="button" class="gx-btn" data-cancel>বাতিল</button><button type="button" class="gx-btn primary" data-save>সংরক্ষণ</button>'});
 const draw=()=>{d.body.innerHTML=`<label class="gx-field">শিরোনাম *<input data-f="title" value="${esc(row.title)}" maxlength="200"></label>
  <label class="gx-field">বিবরণ<input data-f="description" value="${esc(row.description)}" maxlength="300"></label>
  <div class="gx-field"><span>অডিও</span>
   ${row.audio_url&&!removeAudio&&!newFile?`<audio controls preload="none" src="${esc(row.audio_url)}" style="width:100%"></audio>`:''}
   ${newFile?`<p>নতুন ফাইল: <b>${esc(newFile.name)}</b> (${(newFile.size/1048576).toFixed(1)} MB)</p>`:''}
   ${removeAudio&&!newFile?'<p class="bad">সংরক্ষণ করলে বর্তমান অডিও মুছে যাবে।</p>':''}
   <div class="gx-row wrap"><button type="button" class="gx-btn" data-audio>${row.audio_url||newFile?'অডিও প্রতিস্থাপন (Replace)':'অডিও আপলোড'}</button>${(row.audio_url&&!removeAudio)||newFile?'<button type="button" class="gx-btn danger" data-adel>অডিও সরান (Delete)</button>':''}</div></div>
  <label class="gx-field">লিরিক্স<textarea data-f="lyrics" rows="12">${esc(row.lyrics)}</textarea></label>
  <label class="gx-field">ক্রম<input type="number" data-f="sort_order" value="${row.sort_order||0}"></label>`};
 const sync=()=>$$('[data-f]',d.body).forEach(i=>{row[i.dataset.f]=i.type==='number'?+i.value:i.value});
 d.body.addEventListener('click',async e=>{
  const b=e.target.closest('button');if(!b)return;sync();
  if(b.hasAttribute('data-audio')){const [f]=await pickFile('audio/*,.mp3,.m4a,.wav,.ogg,.aac');if(!f)return;if(!f.type.startsWith('audio/')&&!/\.(mp3|m4a|wav|ogg|aac|opus|flac)$/i.test(f.name)){d.status('শুধু অডিও ফাইল নির্বাচন করুন।',true);return}newFile=f;removeAudio=false;d.status('');draw()}
  else if(b.hasAttribute('data-adel')){newFile=null;removeAudio=!!row.audio_url;draw()}
 });
 d.$('[data-cancel]').onclick=()=>d.close();
 d.$('[data-save]').onclick=async e=>{
  sync();if(!String(row.title).trim()){d.status('শিরোনাম আবশ্যক।',true);return}
  lockBtn(e.target,true);let up=null;
  try{
   if(newFile){d.status('অডিও আপলোড হচ্ছে… (বড় ফাইলে সময় লাগতে পারে)');up=await upload(newFile,'music')}
   d.status('সংরক্ষণ হচ্ছে…');
   const audio_url=up?up.url:(removeAudio?null:(row.audio_url||null));
   const payload={title:row.title.trim(),description:row.description||'',lyrics:row.lyrics||'',audio_url,sort_order:Number.isFinite(+row.sort_order)?+row.sort_order:0,updated_at:new Date().toISOString()};
   const q=isNew?db.from('music_tracks').insert(payload).select().single():db.from('music_tracks').update(payload).eq('id',t.id).select().single();
   const {data,error}=await q;
   if(error){if(up)await removeFile(up.url);throw new Error('ব্যর্থ: '+error.message)}
   if(!isNew&&t.audio_url&&t.audio_url!==audio_url)await removeFile(t.audio_url);
   if(isNew)music.rows.push(data);else music.rows[music.rows.findIndex(x=>x.id===t.id)]=data;
   music.rows.sort((a,b)=>(a.sort_order-b.sort_order));drawMusic();d.close();
  }catch(err){d.status(err.message,true);lockBtn(e.target,false)}
 };
 draw();
}

/* ───────── boot ───────── */
const safe=(fn,name)=>Promise.resolve().then(fn).catch(e=>console.error('GIMC '+name,e));
safe(initHero,'hero');safe(initLeaders,'leaders');safe(initStaff,'staff');safe(initCards,'cards');safe(initMusic,'music');
})();
