(()=>{'use strict';
const cfg=window.GIMC_CONFIG||{};
if(!window.supabase||!cfg.SUPABASE_URL||!cfg.SUPABASE_ANON_KEY)return;
const db=window.supabase.createClient(cfg.SUPABASE_URL,cfg.SUPABASE_ANON_KEY);
const page=location.pathname.split('/').pop()||'index.html';
const $=(s,r=document)=>r.querySelector(s);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const state={user:null,role:null,active:true,texts:{},images:{},busy:false};
const style=document.createElement('style');
style.textContent=`
#gimc-visual-toolbar{position:fixed;z-index:99990;top:10px;right:10px;left:10px;display:flex;align-items:center;gap:8px;flex-wrap:wrap;padding:10px 12px;background:#123f31;color:#fff;border-radius:12px;box-shadow:0 8px 30px #0003;font:600 13px/1.4 system-ui,sans-serif}
#gimc-visual-toolbar .gimc-ve-brand{font-weight:800;letter-spacing:.03em;margin-right:auto}
#gimc-visual-toolbar button,#gimc-ve-modal button{border:0;border-radius:7px;padding:9px 12px;background:#fff;color:#164b38;font:inherit;cursor:pointer}
#gimc-visual-toolbar #gimc-ve-logout{background:#fce9e7;color:#8a241c}
#gimc-visual-toolbar #gimc-ve-status{width:100%;font-weight:400;color:#e5f3e9}
body.gimc-editing{padding-top:66px}
body.gimc-editing [contenteditable=true]{outline:2px dashed #c08a21!important;background:#fff8df!important;cursor:text}
body.gimc-editing img{cursor:pointer}
.gimc-image-empty{object-fit:contain!important;background:#eef2ee!important;min-height:90px}
#gimc-ve-modal{position:fixed;inset:0;z-index:99999;display:none;place-items:center;background:#081b14a8;padding:18px}
#gimc-ve-modal.open{display:grid}
#gimc-ve-modal .gimc-ve-dialog{position:relative;width:min(460px,100%);background:#fff;border-radius:14px;padding:24px;box-shadow:0 20px 70px #0004}
#gimc-ve-modal h2{margin:0 35px 8px 0;color:#155b43;font-size:21px}
#gimc-ve-modal p{line-height:1.6;color:#56665c}
#gimc-ve-modal input{display:block;width:100%;margin:18px 0;padding:10px;border:1px solid #d6e0d8;border-radius:8px}
#gimc-ve-modal .gimc-ve-actions{display:flex;flex-wrap:wrap;gap:8px}
#gimc-ve-modal button{background:#155b43;color:#fff}
#gimc-ve-modal button.danger{background:#a52b24}
#gimc-ve-modal .gimc-ve-close{position:absolute;right:12px;top:12px;background:#edf2ee;color:#203c30;font-size:22px;padding:3px 10px}
#gimc-ve-modal-status{min-height:22px;margin-bottom:0}
@media(max-width:560px){#gimc-visual-toolbar{top:5px;left:5px;right:5px;padding:8px}#gimc-visual-toolbar .gimc-ve-brand{width:100%}body.gimc-editing{padding-top:116px}}
`;
document.head.append(style);

const key='visual_page:'+page;
const placeholder='data:image/svg+xml;charset=UTF-8,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="640" height="420" viewBox="0 0 640 420"><rect width="640" height="420" fill="#eef2ee"/><path d="M250 245l55-65 50 55 45-45 70 55" fill="none" stroke="#9aaba0" stroke-width="12" stroke-linecap="round" stroke-linejoin="round"/><circle cx="250" cy="130" r="25" fill="#c3cec6"/><text x="320" y="330" text-anchor="middle" font-family="sans-serif" font-size="26" fill="#607268">ছবি নেই</text></svg>');
function cssPath(el){
 if(el.id)return '#'+CSS.escape(el.id);
 const parts=[];
 while(el&&el.nodeType===1&&el!==document.body){
  let part=el.tagName.toLowerCase();
  const parent=el.parentElement;
  if(parent){const same=[...parent.children].filter(x=>x.tagName===el.tagName);if(same.length>1)part+=':nth-of-type('+(same.indexOf(el)+1)+')'}
  parts.unshift(part);el=parent;
 }
 return 'body>'+parts.join('>');
}
function safeInline(html){
 const doc=new DOMParser().parseFromString('<div>'+String(html||'')+'</div>','text/html');
 const root=doc.body.firstElementChild;
 const allowed=new Set(['B','STRONG','I','EM','U','BR','SPAN','SMALL','SUB','SUP']);
 const clean=node=>{
  [...node.childNodes].forEach(child=>{
   if(child.nodeType===Node.ELEMENT_NODE){
    if(!allowed.has(child.tagName)){child.replaceWith(doc.createTextNode(child.textContent||''));return}
    [...child.attributes].forEach(a=>child.removeAttribute(a.name));clean(child);
   }else if(child.nodeType!==Node.TEXT_NODE)child.remove();
  });
 };
 clean(root);return root.innerHTML;
}
async function save(){
 const {error}=await db.from('site_content').upsert({content_key:key,content_value:{texts:state.texts,images:state.images},updated_by:state.user.id},{onConflict:'content_key'});
 if(error)throw error;
 status('পরিবর্তন সংরক্ষিত হয়েছে');
}
function status(message){const n=$('#gimc-ve-status');if(n)n.textContent=message}
function applySaved(){
 Object.entries(state.texts).forEach(([sel,value])=>{try{const el=$(sel);if(el)el.innerHTML=safeInline(value)}catch{}});
 Object.entries(state.images).forEach(([sel,value])=>{try{const el=$(sel);if(!el||el.tagName!=='IMG')return;el.src=value.deleted?placeholder:value.url||el.src;el.classList.toggle('gimc-image-empty',!!value.deleted)}catch{}});
}
function makeToolbar(){
 if($('#gimc-visual-toolbar'))return;
 const bar=document.createElement('div');bar.id='gimc-visual-toolbar';
 bar.innerHTML='<span class="gimc-ve-brand">GIMC · '+(state.role==='gallery_admin'?'GALLERY ADMIN':'SUPER ADMIN')+'</span><button type="button" id="gimc-ve-toggle">Edit Mode: ON</button><button type="button" id="gimc-ve-add" hidden>+ নতুন গ্যালারি ছবি</button><button type="button" id="gimc-ve-logout">Logout</button><span id="gimc-ve-status" role="status">সম্পাদনা চালু আছে</span>';
 document.body.append(bar);
 $('#gimc-ve-toggle').addEventListener('click',()=>{state.active=!state.active;document.body.classList.toggle('gimc-editing',state.active);$('#gimc-ve-toggle').textContent='Edit Mode: '+(state.active?'ON':'OFF');status(state.active?'লেখায় ডাবল ক্লিক বা ছবিতে ক্লিক করুন':'সম্পাদনা বন্ধ')});
 $('#gimc-ve-logout').addEventListener('click',async()=>{await db.auth.signOut();location.href=state.role==='gallery_admin'?'gimc-portal-9c41e7.html':'index.html'});
 if(page==='gallery.html'){$('#gimc-ve-add').hidden=false;$('#gimc-ve-add').addEventListener('click',addGalleryPhoto)}
 document.body.classList.add('gimc-editing');
}
function makeModal(){
 if($('#gimc-ve-modal'))return;
 const modal=document.createElement('div');modal.id='gimc-ve-modal';modal.innerHTML='<div class="gimc-ve-dialog" role="dialog" aria-modal="true" aria-labelledby="gimc-ve-title"><button type="button" class="gimc-ve-close" aria-label="বন্ধ করুন">×</button><h2 id="gimc-ve-title">ছবি সম্পাদনা</h2><p id="gimc-ve-help">ছবি পরিবর্তন বা মুছে ফেলুন।</p><input id="gimc-ve-file" type="file" accept="image/jpeg,image/png,image/webp,image/gif,image/avif"><div class="gimc-ve-actions"><button type="button" id="gimc-ve-replace">নতুন ছবি আপলোড</button><button type="button" id="gimc-ve-caption" hidden>ক্যাপশন/তারিখ সম্পাদনা</button><button type="button" id="gimc-ve-delete" class="danger">ছবি মুছুন</button></div><p id="gimc-ve-modal-status" role="status"></p></div>';
 document.body.append(modal);
 $('.gimc-ve-close',modal).addEventListener('click',closeModal);
 modal.addEventListener('click',e=>{if(e.target===modal)closeModal()});
 $('#gimc-ve-replace',modal).addEventListener('click',replaceImage);
 $('#gimc-ve-delete',modal).addEventListener('click',deleteImage);
 $('#gimc-ve-caption',modal).addEventListener('click',editGalleryCaption);
}
let selectedImage=null;
function openImageModal(img){
 selectedImage=img;makeModal();$('#gimc-ve-file').value='';
 const card=img.closest('.gallery-item');
 $('#gimc-ve-title').textContent=card?'স্মৃতির গ্যালারি সম্পাদনা':'ছবি সম্পাদনা';
 $('#gimc-ve-help').textContent=card?'ছবিটি পরিবর্তন, ক্যাপশন/তারিখ সম্পাদনা অথবা গ্যালারি থেকে মুছুন।':'নতুন ছবি আপলোড করুন অথবা এই জায়গাটি ফাঁকা করুন।';
 $('#gimc-ve-caption').hidden=!card;
 $('#gimc-ve-modal-status').textContent='';
 $('#gimc-ve-modal').classList.add('open');
}
function closeModal(){$('#gimc-ve-modal')?.classList.remove('open');selectedImage=null}
async function upload(file,bucket,folder,maxBytes){
 if(!file)throw new Error('প্রথমে ছবি নির্বাচন করুন।');
 if(!['image/jpeg','image/png','image/webp','image/gif','image/avif'].includes(file.type))throw new Error('JPG, PNG, WEBP, GIF অথবা AVIF ছবি নির্বাচন করুন।');
 if(file.size>maxBytes)throw new Error('ছবির আকার সীমা অতিক্রম করেছে।');
 const ext=({ 'image/jpeg':'jpg','image/png':'png','image/webp':'webp','image/gif':'gif','image/avif':'avif'})[file.type];
 const path=folder+'/'+Date.now()+'-'+crypto.randomUUID()+'.'+ext;
 const {error}=await db.storage.from(bucket).upload(path,file,{upsert:false,contentType:file.type,cacheControl:'3600'});
 if(error)throw error;
 return {url:db.storage.from(bucket).getPublicUrl(path).data.publicUrl,path};
}
function objectPath(url,bucket){
 try{const u=new URL(url);const marker='/storage/v1/object/public/'+bucket+'/';const i=u.pathname.indexOf(marker);return i>=0?decodeURIComponent(u.pathname.slice(i+marker.length)):null}catch{return null}
}
async function removeOld(url,bucket){
 const path=objectPath(url,bucket);if(!path)return;
 const {error}=await db.storage.from(bucket).remove([path]);if(error)console.warn('Old media cleanup failed',error.message);
}
async function replaceImage(){
 if(!selectedImage)return;
 const file=$('#gimc-ve-file').files[0],card=selectedImage.closest('.gallery-item'),id=card?.dataset.galleryId;
 try{
  $('#gimc-ve-modal-status').textContent='আপলোড হচ্ছে…';
  if(id){
   if(!file)throw new Error('প্রথমে নতুন ছবি নির্বাচন করুন।');
   if(file.size>4*1024*1024)throw new Error('গ্যালারি ছবির সর্বোচ্চ আকার ৪ MB।');
   const {url,path}=await upload(file,'gimc-gallery','visual-admin',4*1024*1024);
   const old=card.dataset.image||selectedImage.src;
   const {error}=await db.from('gallery').update({image_url:url}).eq('id',id);
   if(error){await db.storage.from('gimc-gallery').remove([path]);throw error}
   await removeOld(old,'gimc-gallery');status('গ্যালারির ছবি পরিবর্তন হয়েছে');location.reload();return;
  }
  const sel=cssPath(selectedImage),old=selectedImage.src;
  const {url}=await upload(file,'gimc-hero','visual-editor/'+page,10*1024*1024);
  state.images[sel]={url,deleted:false};await save();
  selectedImage.src=url;selectedImage.classList.remove('gimc-image-empty');
  await removeOld(old,'gimc-hero');
  $('#gimc-ve-modal-status').textContent='ছবি পরিবর্তন হয়েছে';
 }catch(e){$('#gimc-ve-modal-status').textContent='ব্যর্থ: '+(e.message||String(e))}
}
async function deleteImage(){
 if(!selectedImage||!confirm('এই ছবিটি মুছে ফেলবেন? জায়গাটি ফাঁকা Placeholder থাকবে।'))return;
 const card=selectedImage.closest('.gallery-item'),id=card?.dataset.galleryId;
 try{
  if(id){
   const old=card.dataset.image||selectedImage.src;
   const {error}=await db.from('gallery').delete().eq('id',id);if(error)throw error;
   await removeOld(old,'gimc-gallery');status('গ্যালারি থেকে ছবি মুছে ফেলা হয়েছে');location.reload();return;
  }
  const sel=cssPath(selectedImage),old=selectedImage.src;
  state.images[sel]={url:'',deleted:true};await save();
  selectedImage.src=placeholder;selectedImage.classList.add('gimc-image-empty');
  await removeOld(old,'gimc-hero');
  $('#gimc-ve-modal-status').textContent='ছবি মুছে ফেলা হয়েছে';
 }catch(e){$('#gimc-ve-modal-status').textContent='মুছতে ব্যর্থ: '+(e.message||String(e))}
}
async function editGalleryCaption(){
 const card=selectedImage?.closest('.gallery-item');if(!card)return;
 const id=card.dataset.galleryId;
 try{
  const {data,error}=await db.from('gallery').select('caption,taken_at').eq('id',id).single();if(error)throw error;
  const caption=prompt('ছবির ক্যাপশন',data.caption||'');if(caption===null)return;
  const taken=prompt('ছবির তারিখ (YYYY-MM-DD)',data.taken_at||'');if(taken===null)return;
  const {error:updateError}=await db.from('gallery').update({caption:caption.trim(),taken_at:taken||null}).eq('id',id);if(updateError)throw updateError;
  status('ক্যাপশন ও তারিখ সংরক্ষিত হয়েছে');location.reload();
 }catch(e){$('#gimc-ve-modal-status').textContent='আপডেট ব্যর্থ: '+(e.message||String(e))}
}
async function addGalleryPhoto(){
 const input=document.createElement('input');input.type='file';input.accept='image/jpeg,image/png,image/webp,image/gif,image/avif';
 input.onchange=async()=>{
  const file=input.files[0];if(!file)return;
  try{
   if(file.size>4*1024*1024)throw new Error('গ্যালারি ছবির সর্বোচ্চ আকার ৪ MB।');
   const caption=prompt('ছবির ক্যাপশন লিখুন:','কলেজের স্মৃতি');if(caption===null)return;
   const taken=prompt('ছবির তারিখ (YYYY-MM-DD):',new Date().toISOString().slice(0,10));if(taken===null)return;
   status('ছবি আপলোড হচ্ছে…');
   const {url,path}=await upload(file,'gimc-gallery','visual-admin',4*1024*1024);
   const {error}=await db.from('gallery').insert({image_url:url,caption:caption.trim(),taken_at:taken||null,uploaded_by:state.user.id,club_id:null});
   if(error){await db.storage.from('gimc-gallery').remove([path]);throw error}
   location.reload();
  }catch(e){status('আপলোড ব্যর্থ: '+(e.message||String(e)))}
 };
 input.click();
}
function bindEditing(){
 document.addEventListener('dblclick',e=>{
  if(state.role==='gallery_admin'||!state.active||e.target.closest('#gimc-visual-toolbar,#gimc-ve-modal,[data-managed],.gx-modal'))return;
  const el=e.target.closest('h1,h2,h3,h4,h5,h6,p,li,figcaption,blockquote,td,th,label,small,b,strong,em,span,a,button')||(e.target.nodeType===1&&!e.target.children.length&&e.target.textContent.trim()?e.target:null);
  if(!el||el.closest('nav,script,style,input,textarea,select,footer .developer-credit,[data-managed],.gx-modal,.gx-fab'))return;
  if(el.closest('#gimc-visual-toolbar'))return;
  e.preventDefault();e.stopPropagation();
  const sel=cssPath(el);el.contentEditable='true';el.classList.add('gimc-text-editing');el.focus();
  const finish=async()=>{
   el.contentEditable='false';el.classList.remove('gimc-text-editing');
   const value=safeInline(el.innerHTML);state.texts[sel]=value;
   try{await save()}catch(err){status('লেখা সংরক্ষণ হয়নি: '+err.message)}
   el.removeEventListener('blur',finish);
  };
  el.addEventListener('blur',finish,{once:true});
 },true);
 document.addEventListener('click',e=>{
  if(!state.active||e.target.closest('#gimc-visual-toolbar,#gimc-ve-modal'))return;
  const img=e.target.closest('img');if(!img||img.closest('[data-managed],.gx-modal,.hero-media'))return;if(state.role==='gallery_admin'&&!img.closest('.gallery-item'))return;
  e.preventDefault();e.stopImmediatePropagation();openImageModal(img);
 },true);
}
async function init(){
 const {data:{user},error:userError}=await db.auth.getUser();if(userError||!user)return;
 const {data:profile,error}=await db.from('profiles').select('role').eq('id',user.id).maybeSingle();
 if(error||!['super_admin','gallery_admin'].includes(profile?.role))return;
 if(profile.role==='gallery_admin'&&page!=='gallery.html')return;
 state.user=user;state.role=profile.role;
 if(state.role==='super_admin'){
  const {data}=await db.from('site_content').select('content_value').eq('content_key',key).maybeSingle();
  state.texts=data?.content_value?.texts||{};state.images=data?.content_value?.images||{};
  applySaved();
 }
 makeToolbar();makeModal();bindEditing();
 db.auth.onAuthStateChange((event)=>{if(event==='SIGNED_OUT')$('#gimc-visual-toolbar')?.remove()});
}
init().catch(e=>console.error('GIMC visual editor:',e));
})();