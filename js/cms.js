(()=>{'use strict';
const cfg=window.GIMC_CONFIG||{};
if(!window.supabase||!cfg.SUPABASE_URL||!cfg.SUPABASE_ANON_KEY)return;
const db=window.supabase.createClient(cfg.SUPABASE_URL,cfg.SUPABASE_ANON_KEY);
const page=location.pathname.split('/').pop()||'index.html';
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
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
  if(root){root.replaceChildren();rows.college_music.tracks.forEach(t=>{const card=document.createElement('article');card.className='music-item';const h=document.createElement('h3');h.textContent=t.title||'কলেজ সংগীত';const audio=document.createElement('audio');audio.controls=true;audio.preload='none';audio.src=t.url;audio.setAttribute('aria-label',t.title||'কলেজ সংগীত');card.append(h,audio);root.append(card)})}
 }
 if(page==='monogram.html'){
  const p=document.getElementById('monogramDescription');if(p)p.textContent=rows.college_monogram?.description||'কলেজের মনোগ্রামের বিস্তারিত তথ্য Admin Panel থেকে যোগ করা হবে।';
  const im=document.getElementById('monogramImage');if(im&&monogram)im.src=monogram;
 }
}
const style=document.createElement('style');
style.textContent='.gimc-hero-crest{display:block;width:104px;height:112px;margin:0 0 24px;transition:transform .3s}.gimc-hero-crest:hover{transform:translateY(-4px) scale(1.04)}.gimc-hero-crest img{width:100%;height:100%;object-fit:contain;background:#fff;border-radius:6px;padding:5px}.gimc-live-logo{width:54px;height:60px;object-fit:contain}';
document.head.appendChild(style);
apply().catch(e=>console.error('GIMC CMS error:',e));
})();