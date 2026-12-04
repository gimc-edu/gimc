(()=>{'use strict';
const cfg=window.GIMC_CONFIG||{};
if(!window.supabase||!cfg.SUPABASE_URL||!cfg.SUPABASE_ANON_KEY)return;
const db=window.supabase.createClient(cfg.SUPABASE_URL,cfg.SUPABASE_ANON_KEY);
const page=location.pathname.split('/').pop()||'index.html';
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function renderMonogramText(value){
 const lines=String(value??'').replace(/\r/g,'').split('\n');
 const out=[];let paragraph=[],list=[];
 const inline=s=>esc(s).replace(/\*\*(.+?)\*\*/g,'<strong>$1</strong>').replace(/__(.+?)__/g,'<strong>$1</strong>');
 const flushParagraph=()=>{if(paragraph.length){out.push('<p>'+paragraph.map(inline).join('<br>')+'</p>');paragraph=[]}};
 const flushList=()=>{if(list.length){out.push('<ul>'+list.map(x=>'<li>'+inline(x)+'</li>').join('')+'</ul>');list=[]}};
 for(const raw of lines){
  const line=raw.trim();
  if(!line){flushParagraph();flushList();continue}
  const heading=line.match(/^#{1,6}\s+(.+)$/);
  if(heading){flushParagraph();flushList();const level=Math.min((line.match(/^#+/)[0].length)+1,4);out.push('<h'+level+'>'+inline(heading[1])+'</h'+level+'>');continue}
  const bullet=line.match(/^[-*+]\s+(.+)$/);
  if(bullet){flushParagraph();list.push(bullet[1]);continue}
  flushList();paragraph.push(line);
 }
 flushParagraph();flushList();return out.join('');
}
async function apply(){
 const {data,error}=await db.from('site_content').select('content_key,content_value');
 if(error){console.error('GIMC CMS read error:',error.message);return}
 const rows=Object.fromEntries((data||[]).map(x=>[x.content_key,x.content_value||{}]));
 const logo=rows.college_logo?.url,monogram=rows.college_monogram?.url;
 document.querySelectorAll('.site-header .brand').forEach(a=>{
  let img=a.querySelector('.gimc-live-logo');
  if(logo){if(!img){img=document.createElement('img');img.className='gimc-live-logo';img.alt='কলেজ লোগো';a.prepend(img)}img.src=logo}
 });
 if(page==='index.html'&&monogram){
  const content=document.querySelector('.hero-content');
  if(content&&!content.querySelector('.gimc-hero-crest')){
   const a=document.createElement('a');a.className='gimc-hero-crest';a.href='monogram.html';a.setAttribute('aria-label','কলেজ মনোগ্রামের বিস্তারিত');
   const img=document.createElement('img');img.alt='কলেজ মনোগ্রাম';img.src=monogram;a.append(img);content.prepend(a);
  }
 }
 const edits=rows['page_edits:'+page]?.edits||[];
 for(const edit of edits){try{const el=document.querySelector(edit.selector);if(!el)continue;if(edit.type==='text')el.textContent=edit.value;else if(['src','href'].includes(edit.type))el.setAttribute(edit.type,edit.value);}catch(e){console.warn('CMS edit skipped',e)}}
 if(page==='about.html'){
  const msg=rows.chairman_message?.text||'চেয়ারম্যান স্যারের বাণী Admin Panel থেকে যোগ করা হবে।';
  const ex=document.getElementById('chairmanMessageExcerpt');if(ex)ex.textContent=msg.length>240?msg.slice(0,240)+'…':msg;
  const full=document.getElementById('chairmanMessageFull');if(full)full.textContent=msg;
  const photo=rows.chairman_photo?.url;
  const im=document.querySelector('.chairman-card img, .chairman-card .leader-photo-placeholder');
  if(im&&photo){if(im.tagName==='IMG')im.src=photo;else{const image=document.createElement('img');image.src=photo;image.alt='চেয়ারম্যান';image.className='leader-photo-placeholder';im.replaceWith(image)}}
 }
 if(page==='chairman.html'){
  const bio=rows.chairman_biography?.text||'চেয়ারম্যান স্যারের জীবনী Admin Panel থেকে যোগ করা হবে।';
  const b=document.getElementById('chairmanBio');if(b)b.textContent=bio;
  const photo=rows.chairman_photo?.url;const im=document.getElementById('chairmanPhoto');if(im&&photo)im.src=photo;
 }
 if(page==='music.html'&&rows.college_music?.tracks?.length){
  const root=document.getElementById('musicList');
  if(root){root.replaceChildren();rows.college_music.tracks.forEach(t=>{const card=document.createElement('article');card.className='music-item';const h=document.createElement('h3');h.textContent=t.title||'কলেজ সংগীত';const desc=document.createElement('p');desc.textContent=t.description||'';const audio=document.createElement('audio');audio.controls=true;audio.preload='none';audio.src=t.url;audio.setAttribute('aria-label',t.title||'কলেজ সংগীত');card.append(h,desc,audio);if(t.lyrics){const details=document.createElement('details');const summary=document.createElement('summary');summary.textContent='লিরিক্স দেখুন';const lyrics=document.createElement('pre');lyrics.textContent=t.lyrics;details.append(summary,lyrics);card.append(details)}root.append(card)})}
 }
 if(page==='monogram.html'){
  const p=document.getElementById('monogramDescription');
  if(p)p.innerHTML=renderMonogramText(rows.college_monogram?.description||'কলেজের মনোগ্রামের বিস্তারিত তথ্য Admin Panel থেকে যোগ করা হবে।');
  const im=document.getElementById('monogramImage');if(im&&monogram)im.src=monogram;
 }
}
const style=document.createElement('style');
style.textContent='.monogram-description h2,.monogram-description h3,.monogram-description h4{color:#155b43;font-weight:800;line-height:1.5;margin:22px 0 8px}.monogram-description h2{font-size:1.35rem}.monogram-description h3{font-size:1.12rem}.monogram-description p{margin:0 0 14px;line-height:1.9}.monogram-description strong{font-weight:800;color:#173d2d}.monogram-description ul{padding-left:24px;margin:8px 0 16px}.monogram-description li{margin:6px 0}.gimc-hero-crest{display:block;width:104px;height:112px;margin:0 0 24px;transition:transform .3s}.gimc-hero-crest:hover{transform:translateY(-4px) scale(1.04)}.gimc-hero-crest img{width:100%;height:100%;object-fit:contain;background:#fff;border-radius:6px;padding:5px}.gimc-live-logo{width:54px;height:60px;object-fit:contain}';
document.head.appendChild(style);
apply().then(async()=>{try{const {data:{user}}=await db.auth.getUser();if(!user)return;const {data:profile,error}=await db.from('profiles').select('role').eq('id',user.id).maybeSingle();if(error||profile?.role!=='super_admin')return;const script=document.createElement('script');script.src='js/visual-editor.js?v=20261203-2';script.defer=true;document.body.appendChild(script)}catch(e){console.warn('Visual editor not enabled',e)}}).catch(e=>console.error('GIMC CMS error:',e));
})();