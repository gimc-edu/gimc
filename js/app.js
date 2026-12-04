(()=>{'use strict';
const cfg=window.GIMC_CONFIG||{};const ready=window.supabase&&cfg.SUPABASE_URL?.startsWith('https://')&&!cfg.SUPABASE_URL.includes('YOUR-PROJECT')&&cfg.SUPABASE_ANON_KEY&&!cfg.SUPABASE_ANON_KEY.includes('YOUR_');const db=ready?window.supabase.createClient(cfg.SUPABASE_URL,cfg.SUPABASE_ANON_KEY):null;
const $=s=>document.querySelector(s);const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));if($('#year'))$('#year').textContent=new Date().getFullYear();
$('#menuToggle')?.addEventListener('click',()=>$('#mainNav').classList.toggle('open'));$('#mainNav')?.addEventListener('click',e=>{if(e.target.closest('a'))$('#mainNav').classList.remove('open')});
async function loadTicker(){const label=$('#tickerLabel'),text=$('#tickerText');if(!label||!text)return;label.textContent='কলেজ নোটিশ';text.textContent='কলেজ নোটিশ';if(!db)return;const {data}=await db.from('site_content').select('content_value').eq('content_key','home_ticker').maybeSingle();const v=data?.content_value||{};label.textContent=v.label||'কলেজ নোটিশ';text.textContent=v.text||'কলেজ নোটিশ';}
// The hero background accepts any media URL/file configured by an administrator; browser support determines playback.
async function loadHero(){if(!db||!$('#heroMedia'))return;const {data}=await db.from('site_content').select('content_value').eq('content_key','hero_media').maybeSingle();const v=data?.content_value;if(!v?.url)return;const box=$('#heroMedia');if(v.kind==='video')box.innerHTML=`<video autoplay muted loop playsinline src="${esc(v.url)}"></video>`;else box.style.backgroundImage=`url("${String(v.url).replace(/["\\]/g,'')}")`;box.style.backgroundPosition=(Number(v.x??50))+'% '+(Number(v.y??50))+'%';if(v.mobile_url){const style=document.createElement('style');style.textContent='@media(max-width:700px){.hero-media{background-image:url("'+String(v.mobile_url).replace(/["\\]/g,'')+'");background-position:center '+Number(v.mobileY??50)+'%}}';document.head.appendChild(style)}}
const clubs=[{id:'science',name:'Science Club of GIMC',desc:'বিজ্ঞানচর্চা, অনুসন্ধান ও সৃজনশীল পরীক্ষার অনুশীলন।',logo:'assets/science-club.jpg',href:'#science'},{id:'photo',name:'GIMC Photography Club',desc:'ক্যাম্পাস ও শিক্ষাজীবনের মুহূর্তকে আলোকচিত্রে ধরে রাখা।',logo:'assets/photography-club.jpg',href:'#photography'}];
if($('#homeClubs'))$('#homeClubs').innerHTML=clubs.map(c=>`<a class="club-profile" href="${c.id==='science'?'science-club.html':'photography-club.html'}"><img src="${c.logo}" alt="${esc(c.name)}"><div><h3>${esc(c.name)}</h3><p>${esc(c.desc)}</p><span class="text-link">বিস্তারিত ↗</span></div></a>`).join('');
const tracks=[
{title:'কলেজ সংগীত',tag:'কলেজ সংগীত সংকলন',lyrics:`গিয়াসউদ্দিন ইসলামিক মডেল কলেজ…
সত্যের সাধনে এসেছি এখানে
সাজানো এ কাননে জ্ঞান আহরণে
মোদের কর কবুল…

জ্ঞানের পথে দিশারী
জ্ঞান আলো জ্বেলে
রাঙাবো এ ধরণী
আমাদের শিক্ষা ইহকাল পরকাল
মঙ্গল যোগান একটাই বারে বারে…`},
{title:'শিক্ষার্থীদের প্রার্থনা',tag:'কলেজ সংগীত সংকলন',lyrics:`হে প্রভু—
তুমি আমাদের জ্ঞান বাড়িয়ে দাও…
তোমাকে চেনার, তোমাকে জানার
তোমার আদেশ তোমার নিষেধ
মেনে চলার হে প্রভু—
তুমি আমাদের জ্ঞান বাড়িয়ে দাও…

যে শিক্ষা চরিত্র গঠন করে
যে শিক্ষা মানবিকগুণ বৃদ্ধি করে
সে শিক্ষা দাও— হে প্রভু
তুমি আমাদের জ্ঞান বাড়িয়ে দাও…`},
{title:'শিক্ষার্থীদের পণ',tag:'কলেজ সংগীত সংকলন',lyrics:`রোজ সকালে ঘুম থেকে উঠবো
আল্লাহকে স্মরণ করে বলবো…
নামাজ শেষে কোরআন হাদিস পড়বো
কোরআন হাদিস মেনে আমি চলবো…

পড়া লেখা ভালো করে শিখবো
মাতা পিতার কথা মেনে চলবো…
সত্য ন্যায়ের পথ ধরে চলবো
মানুষের সেবা আমি করবো…`},
{title:'জাতীয় সংগীত',tag:'জাতীয় সংগীত',lyrics:`আমার সোনার বাংলা,
আমি তোমায় ভালোবাসি।
চিরদিন তোমার আকাশ, তোমার বাতাস,
আমার প্রাণে বাজায় বাঁশি।

ও মা, ফাগুনে তোর আমের বনে
ঘ্রাণে পাগল করে,
মরি হায়, হায় রে—
ও মা, অঘ্রাণে তোর ভরা ক্ষেতে
আমি কী দেখেছি মধুর হাসি।

কী শোভা, কী ছায়া গো,
কী স্নেহ, কী মায়া গো—
কী আঁচল বিছায়েছ বটের মূলে,
নদীর কূলে কূলে।

মা, তোর মুখের বাণী আমার কানে লাগে
সুধার মতো,
মরি হায়, হায় রে—
মা, তোর বদনখানি মলিন হলে,
ও মা, আমি নয়নজলে ভাসি।`}
];
if($('#musicList')){$('#musicList').innerHTML=tracks.map((t,i)=>`<article class="music-item"><h3>${esc(t.title)}</h3><small>${esc(t.tag)}</small><div class="lyrics" id="lyrics${i}" hidden>${esc(t.lyrics)}</div><button type="button" data-lyrics="${i}">লিরিক্স দেখুন ↓</button><div class="audio-slot"><span>অডিও রেকর্ডিং</span><audio controls preload="none" aria-label="${esc(t.title)} অডিও"></audio><small>মূল অডিও ফাইল যুক্ত হলে এখানে শোনা যাবে।</small></div></article>`).join('');$('#musicList').addEventListener('click',e=>{const b=e.target.closest('[data-lyrics]');if(!b)return;const el=$('#lyrics'+b.dataset.lyrics);el.hidden=!el.hidden;b.textContent=el.hidden?'লিরিক্স দেখুন ↓':'লিরিক্স বন্ধ করুন ↑'});}
const fallbackNotices='<p class="muted">এখনো কোনো অনুমোদিত নোটিশ প্রকাশিত হয়নি। নতুন নোটিশ প্রকাশিত হলে এখানে দেখা যাবে।</p>';function noticeCard(n){return `<article class="notice-item"><div><h3>${esc(n.title)}</h3><p>${esc(n.content||'বিস্তারিত বিজ্ঞপ্তিতে দেখুন')}</p>${n.attachment_url?`<a class="text-link" href="${esc(n.attachment_url)}" target="_blank" rel="noopener">সংযুক্তি দেখুন ↗</a>`:''}</div><time>${n.published_at?new Date(n.published_at).toLocaleDateString('bn-BD'):''}</time></article>`}
async function loadNotices(){if(!db){if($('#homeNotices'))$('#homeNotices').innerHTML=fallbackNotices;if($('#noticeList'))$('#noticeList').innerHTML=fallbackNotices;return}const {data,error}=await db.from('notices').select('*').not('published_at','is',null).lte('published_at',new Date().toISOString()).order('published_at',{ascending:false}).limit(6);const html=error||!data?.length?fallbackNotices:data.map(noticeCard).join('');if($('#homeNotices'))$('#homeNotices').innerHTML=html;if($('#noticeList'))$('#noticeList').innerHTML=html}
const gallery={rows:[],shown:0,limit:24,query:'',year:''};function galleryMarkup(items){return items.map(g=>`<article class="gallery-item" data-gallery-id="${esc(g.id)}" data-image="${esc(g.image_url)}" data-caption="${esc(g.caption)}"><img loading="lazy" src="${esc(g.image_url)}" alt="${esc(g.caption||'GIMC ক্যাম্পাসের ছবি')}"><div><b>${esc(g.caption||'GIMC ক্যাম্পাস')}</b><small>${g.taken_at?new Date(g.taken_at+'T00:00:00').toLocaleDateString('bn-BD'):new Date(g.created_at).toLocaleDateString('bn-BD')}</small></div></article>`).join('')}
function filterGallery(){const q=gallery.query.toLocaleLowerCase(),y=gallery.year;return gallery.rows.filter(g=>(!q||(`${g.caption||''} ${g.taken_at||''}`).toLocaleLowerCase().includes(q))&&(!y||String(g.taken_at||g.created_at).slice(0,4)===y))}
function renderGallery(){const list=filterGallery(),view=list.slice(0,gallery.shown||gallery.limit);$('#galleryGrid').innerHTML=view.length?galleryMarkup(view):'<p class="muted">এই অনুসন্ধানে কোনো ছবি পাওয়া যায়নি।</p>';$('#galleryMore').hidden=view.length>=list.length;}
async function loadGallery(){if(!$('#galleryGrid'))return;if(!db){$('#galleryGrid').innerHTML='<p class="muted">গ্যালারি লোড করার জন্য সংযোগ প্রয়োজন।</p>';return}let all=[],offset=0,batch=500;while(offset<3000){const {data,error}=await db.from('gallery').select('id,image_url,caption,taken_at,created_at').order('taken_at',{ascending:false,nullsFirst:false}).order('created_at',{ascending:false}).range(offset,offset+batch-1);if(error){$('#galleryGrid').innerHTML=`<p class="muted">গ্যালারি লোড করা যায়নি: ${esc(error.message)}</p>`;return}all=all.concat(data||[]);if(!data||data.length<batch)break;offset+=batch}gallery.rows=all;gallery.shown=gallery.limit;const years=[...new Set(gallery.rows.map(x=>String(x.taken_at||x.created_at).slice(0,4)))].sort().reverse();$('#galleryYear').innerHTML='<option value="">সব বছর</option>'+years.map(y=>`<option value="${y}">${y}</option>`).join('');renderGallery()}
if($('#gallerySearch'))$('#gallerySearch').addEventListener('input',e=>{gallery.query=e.target.value;gallery.shown=gallery.limit;renderGallery()});if($('#galleryYear'))$('#galleryYear').addEventListener('change',e=>{gallery.year=e.target.value;gallery.shown=gallery.limit;renderGallery()});if($('#galleryMore'))$('#galleryMore').addEventListener('click',()=>{gallery.shown+=gallery.limit;renderGallery()});if($('#galleryGrid'))$('#galleryGrid').addEventListener('click',e=>{const item=e.target.closest('.gallery-item');if(!item)return;if(!$('#photoModal'))return;$('#modalImage').src=item.dataset.image;$('#modalImage').alt=item.dataset.caption;$('#modalCaption').textContent=item.dataset.caption;$('#photoModal').classList.add('open');$('#photoModal').setAttribute('aria-hidden','false')});function closeModal(){if(!$('#photoModal'))return;$('#photoModal').classList.remove('open');$('#photoModal').setAttribute('aria-hidden','true');$('#modalImage').src=''}if($('#modalClose'))$('#modalClose').addEventListener('click',closeModal);if($('#photoModal'))$('#photoModal').addEventListener('click',e=>{if(e.target.id==='photoModal')closeModal()});document.addEventListener('keydown',e=>{if(e.key==='Escape')closeModal()});
async function loadFaculty(){if(!db||!$('#facultyList'))return;const {data}=await db.from('teachers').select('full_name,designation,department,photo_url').eq('verified',true).order('full_name');if(!data?.length)return;$('#facultyList').innerHTML=data.map(p=>`<div class="faculty-person">${p.photo_url?`<img src="${esc(p.photo_url)}" alt="${esc(p.full_name)}" loading="lazy">`:''}<b>${esc(p.full_name)}</b><small>${esc(p.designation)}${p.department?' · '+esc(p.department):''}</small></div>`).join('')}

async function loadResults(){const root=$('#resultRows');if(!root)return;try{const r=await fetch('data/results.json');if(!r.ok)throw new Error('results.json unavailable');const payload=await r.json();let all=payload.data||[];if(db){const live=await db.from('results_data').select('exam_year,total_candidates,pass_percent,ssc_gpa5_admitted,hsc_gpa5_count').eq('exam_type','HSC').eq('verified',true).order('exam_year');if(live.data?.length)all=live.data.map(x=>({year:x.exam_year,candidates:x.total_candidates,pass_percent:x.pass_percent,ssc_gpa5_admitted:x.ssc_gpa5_admitted,hsc_gpa5_count:x.hsc_gpa5_count}))}const filter=$('#resultRange');let charts=[];const bn=n=>Number(n).toLocaleString('bn-BD');function draw(){const count=filter.value==='all'?all.length:Number(filter.value),rows=all.slice(-count),labels=rows.map(x=>String(x.year));root.innerHTML=rows.map(x=>`<tr><td>${bn(x.year)}</td><td>${bn(x.candidates)}</td><td>${bn(x.pass_percent)}%</td><td>${bn(x.ssc_gpa5_admitted)}</td><td>${bn(x.hsc_gpa5_count)}</td></tr>`).join('');if(!window.Chart)return;charts.forEach(c=>c.destroy());charts=[];const reduced=window.matchMedia('(prefers-reduced-motion: reduce)').matches;const base={responsive:true,maintainAspectRatio:true,animation:{duration:reduced?0:1100},plugins:{legend:{display:true,position:'bottom'},tooltip:{enabled:true}},scales:{y:{beginAtZero:true,grid:{color:'#edf1ed'}}}};charts.push(new Chart($('#candidateChart'),{type:'bar',data:{labels,datasets:[{label:'পরীক্ষার্থী',data:rows.map(x=>x.candidates)}]},options:base}));charts.push(new Chart($('#passChart'),{type:'line',data:{labels,datasets:[{label:'পাসের হার (%)',data:rows.map(x=>x.pass_percent),tension:.25,fill:false}]},options:{...base,scales:{y:{min:90,max:100,ticks:{callback:v=>v+'%'},grid:{color:'#edf1ed'}}}}}));charts.push(new Chart($('#gpaChart'),{type:'bar',data:{labels,datasets:[{label:'SSC GPA-5 নিয়ে ভর্তি',data:rows.map(x=>x.ssc_gpa5_admitted)},{label:'HSC GPA-5',data:rows.map(x=>x.hsc_gpa5_count)}]},options:base}));}filter.addEventListener('change',draw);if(window.Chart){const target=$('.chart-grid');if('IntersectionObserver'in window){const io=new IntersectionObserver(entries=>{if(entries.some(x=>x.isIntersecting)){draw();io.disconnect()}},{threshold:.12});io.observe(target)}else draw()}else draw();}catch(e){root.innerHTML='<tr><td colspan="5">ফলাফলের ডেটা লোড করা যায়নি।</td></tr>'}}

loadHero();loadTicker();loadNotices();loadGallery();loadFaculty();loadResults();
const cmsLoader=document.createElement('script');cmsLoader.src='js/cms.js?v=20261203-3';cmsLoader.defer=true;document.body.appendChild(cmsLoader);
})();
