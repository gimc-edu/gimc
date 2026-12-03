(()=>{'use strict';
const cfg=window.GIMC_CONFIG||{};
if(!window.supabase||!cfg.SUPABASE_URL||!cfg.SUPABASE_ANON_KEY)return;
const db=window.supabase.createClient(cfg.SUPABASE_URL,cfg.SUPABASE_ANON_KEY);
const page=location.pathname.split('/').pop()||'index.html';
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
async function apply(){
 const {data,error}=await db.from('site_content').select('content_key,content_value');
 if(error)return;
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
   a.innerHTML='<img alt="কলেজ মনোগ্রাম" src="'+esc(monogram)+'">';content.prepend(a);
  }
 }
 const edits=rows['page_edits:'+page]?.edits||[];
 for(const edit of edits){try{const el=document.querySelector(edit.selector);if(!el)continue;if(edit.type==='text')el.textContent=edit.value;else if(edit.type==='src')el.setAttribute('src',edit.value);else if(edit.type==='href')el.setAttribute('href',edit.value);else if(edit.type==='html')el.innerHTML=edit.value;}catch{}}
 if(page==='chairman.html'){
  const bio=rows.chairman_biography?.text||'চেয়ারম্যান স্যারের জীবনী Admin Panel থেকে যোগ করা হবে।';
  const msg=rows.chairman_message?.text||'চেয়ারম্যান স্যারের বাণী Admin Panel থেকে প্রকাশ করা হবে।';
  const photo=rows.chairman_photo?.url;
  const p=document.getElementById('chairmanMessage');if(p)p.textContent=msg;
  const b=document.getElementById('chairmanBio');if(b)b.textContent=bio;
  const im=document.getElementById('chairmanPhoto');if(im&&photo)im.src=photo;
 }
 if(page==='monogram.html'){
  const text=rows.college_monogram?.description||'কলেজের মনোগ্রামের বিস্তারিত তথ্য Admin Panel থেকে যোগ করা হবে।';
  const p=document.getElementById('monogramDescription');if(p)p.textContent=text;
  const im=document.getElementById('monogramImage');if(im&&monogram)im.src=monogram;
 }
}
apply();
})();