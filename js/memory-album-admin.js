(()=>{'use strict';
const cfg=window.GIMC_CONFIG||{};
if(!window.supabase||!cfg.SUPABASE_URL||!cfg.SUPABASE_ANON_KEY)return;
const db=window.supabase.createClient(cfg.SUPABASE_URL,cfg.SUPABASE_ANON_KEY,{auth:{persistSession:true,autoRefreshToken:true}});
const $=(s,r=document)=>r.querySelector(s),esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const grid=$('#memoryCards');if(!grid)return;
const css=document.createElement('style');css.textContent=`
#memoryCards figure{position:relative}#memoryCards .memory-admin-actions{display:flex;gap:8px;padding:8px 0;flex-wrap:wrap}
.memory-admin-actions button,.memory-admin-add{border:0;border-radius:8px;padding:9px 13px;background:#123e32;color:#fff;font:600 13px system-ui;cursor:pointer}
.memory-admin-actions .remove{background:#a52b24}
#memoryAdminBar{position:sticky;top:0;z-index:9000;background:#123e32;color:#fff;padding:10px max(16px,calc((100% - 1120px)/2));display:flex;align-items:center;gap:12px;box-shadow:0 4px 18px #0002;font:600 14px system-ui}
#memoryAdminBar small{font-weight:400;color:#dcece3}#memoryAdminBar button{margin-left:auto}
#memoryAdminModal{position:fixed;inset:0;z-index:10001;background:#071d18b8;display:none;align-items:center;justify-content:center;padding:16px}
#memoryAdminModal.open{display:flex}.memory-admin-dialog{width:min(560px,100%);max-height:90vh;overflow:auto;background:#fff;border-radius:16px;padding:22px;color:#17352b;box-shadow:0 18px 70px #0004}
.memory-admin-dialog h3{margin:0 0 16px}.memory-admin-dialog label{display:block;font-size:13px;font-weight:650;margin:12px 0 5px}
.memory-admin-dialog input,.memory-admin-dialog textarea{width:100%;padding:11px;border:1px solid #d5e0da;border-radius:8px;font:inherit;box-sizing:border-box}
.memory-admin-dialog textarea{min-height:76px;resize:vertical}.memory-admin-dialog .preview{max-width:100%;max-height:170px;object-fit:contain;display:block;margin:8px 0;border-radius:8px}
.memory-admin-dialog .actions{display:flex;gap:8px;justify-content:flex-end;flex-wrap:wrap;margin-top:18px}
.memory-admin-dialog button{border:0;border-radius:8px;padding:10px 14px;background:#123e32;color:#fff;font:600 13px system-ui;cursor:pointer}
.memory-admin-dialog button.secondary{background:#e9efeb;color:#244137}.memory-admin-dialog button.danger{background:#a52b24}
#memoryAdminStatus{font-size:13px;color:#a52b24;margin-top:10px;min-height:18px}
`;document.head.append(css);
let role=null,rows=[];
const bar=document.createElement('div');bar.id='memoryAdminBar';bar.innerHTML='<strong>স্মৃতির অ্যালবাম ব্যবস্থাপনা</strong><small>ছবি যোগ, পরিবর্তন ও মুছে ফেলুন</small><button class="memory-admin-add" id="memoryAdminAdd">＋ নতুন স্মৃতি যোগ</button>';
const modal=document.createElement('div');modal.id='memoryAdminModal';modal.innerHTML='<form class="memory-admin-dialog" id="memoryAdminForm"><h3 id="memoryAdminTitle">স্মৃতি সম্পাদনা</h3><label>ছবির শিরোনাম</label><input id="memoryCaption" required maxlength="180"><label>ছবির বিবরণ / Alt Text</label><textarea id="memoryAlt"></textarea><label>আর্কাইভ তথ্য / সূত্র</label><input id="memoryNote" maxlength="180"><label>ছবি নির্বাচন (নতুন ছবি বা Replace)</label><input id="memoryFile" type="file" accept="image/jpeg,image/png,image/webp,image/gif,image/avif"><img class="preview" id="memoryPreview" hidden><div id="memoryAdminStatus"></div><div class="actions"><button type="button" class="danger" id="memoryDelete" hidden>মুছে ফেলুন</button><button type="button" class="secondary" id="memoryCancel">বাতিল</button><button type="submit" id="memorySave">সংরক্ষণ করুন</button></div></form>';
document.body.append(bar,modal);
let editing=null;
function showStatus(t){$('#memoryAdminStatus').textContent=t||''}
function openEditor(row=null){editing=row;$('#memoryAdminTitle').textContent=row?'স্মৃতির অ্যালবাম সম্পাদনা':'নতুন স্মৃতি যোগ';$('#memoryCaption').value=row?.caption||'';$('#memoryAlt').value=row?.alt_text||'';$('#memoryNote').value=row?.source_note||'';$('#memoryFile').value='';$('#memoryPreview').hidden=!row;$('#memoryPreview').src=row?.image_url||'';$('#memoryDelete').hidden=!row;showStatus('');modal.classList.add('open')}
function closeEditor(){modal.classList.remove('open');editing=null}
function render(){grid.innerHTML=rows.map(r=>'<figure data-memory-id="'+esc(r.id)+'"><img loading="lazy" src="'+esc(r.image_url)+'" alt="'+esc(r.alt_text||r.caption)+'"><figcaption><b>'+esc(r.caption)+'</b><small>'+esc(r.source_note)+'</small></figcaption>'+(role?'<div class="memory-admin-actions"><button type="button" data-memory-edit>সম্পাদনা</button><button type="button" class="remove" data-memory-delete>মুছে ফেলুন</button></div>':'')+'</figure>').join('')||'<p class="muted">এখনো কোনো স্মৃতি যোগ করা হয়নি।</p>'}
async function load(){const {data,error}=await db.from('memory_album').select('*').order('sort_order',{ascending:true}).order('created_at',{ascending:true});if(error){grid.innerHTML='<p class="muted">স্মৃতির অ্যালবাম লোড করা যায়নি: '+esc(error.message)+'</p>';return}rows=data||[];render()}
async function upload(file){const ext=({'image/jpeg':'jpg','image/png':'png','image/webp':'webp','image/gif':'gif','image/avif':'avif'})[file.type];if(!ext)throw new Error('JPG, PNG, WEBP, GIF বা AVIF ছবি দিন।');if(file.size>4*1024*1024)throw new Error('স্মৃতির অ্যালবামের ছবির সর্বোচ্চ আকার ৪ MB। অনুগ্রহ করে ছবিটি Compress করে আবার দিন।');const path='memory-album/'+crypto.randomUUID()+'.'+ext;const {error}=await db.storage.from('gimc-gallery').upload(path,file,{upsert:false,contentType:file.type,cacheControl:'3600'});if(error)throw error;return {path,url:db.storage.from('gimc-gallery').getPublicUrl(path).data.publicUrl}}
function managedPath(url){try{const u=new URL(url),m='/storage/v1/object/public/gimc-gallery/';const i=u.pathname.indexOf(m);return i<0?null:decodeURIComponent(u.pathname.slice(i+m.length))}catch{return null}}
$('#memoryFile').addEventListener('change',()=>{const f=$('#memoryFile').files[0];if(!f)return;$('#memoryPreview').src=URL.createObjectURL(f);$('#memoryPreview').hidden=false});
$('#memoryAdminAdd').addEventListener('click',()=>openEditor());
$('#memoryCancel').addEventListener('click',closeEditor);
modal.addEventListener('click',e=>{if(e.target===modal)closeEditor()});
grid.addEventListener('click',e=>{const fig=e.target.closest('figure[data-memory-id]');if(!fig)return;const row=rows.find(x=>x.id===fig.dataset.memoryId);if(!row)return;if(e.target.closest('[data-memory-edit]'))openEditor(row);if(e.target.closest('[data-memory-delete]'))removeRow(row)});
async function removeRow(row){if(!confirm('এই স্মৃতির ছবিটি অ্যালবাম থেকে মুছে ফেলবেন?'))return;const {error}=await db.from('memory_album').delete().eq('id',row.id);if(error){alert('মুছতে ব্যর্থ: '+error.message);return}const p=managedPath(row.image_url);if(p)await db.storage.from('gimc-gallery').remove([p]);await load()}
$('#memoryDelete').addEventListener('click',()=>editing&&removeRow(editing).then(closeEditor));
$('#memoryAdminForm').addEventListener('submit',async e=>{e.preventDefault();const save=$('#memorySave');save.disabled=true;showStatus('সংরক্ষণ হচ্ছে…');let newPath=null;try{const file=$('#memoryFile').files[0];let image_url=editing?.image_url||'';if(file){const obj=await upload(file);image_url=obj.url;newPath=obj.path}if(!image_url)throw new Error('একটি ছবি নির্বাচন করুন।');const values={image_url,caption:$('#memoryCaption').value.trim(),alt_text:$('#memoryAlt').value.trim(),source_note:$('#memoryNote').value.trim(),updated_at:new Date().toISOString()};let error;if(editing){({error}=await db.from('memory_album').update(values).eq('id',editing.id))}else{values.uploaded_by=(await db.auth.getUser()).data.user.id;values.sort_order=rows.reduce((m,r)=>Math.max(m,r.sort_order||0),0)+1;({error}=await db.from('memory_album').insert(values))}if(error)throw error;if(file&&editing){const old=managedPath(editing.image_url);if(old)await db.storage.from('gimc-gallery').remove([old])}closeEditor();await load()}catch(err){if(newPath)await db.storage.from('gimc-gallery').remove([newPath]);showStatus('সংরক্ষণ হয়নি: '+(err.message||String(err)))}finally{save.disabled=false}});
async function init(){const {data:{user}}=await db.auth.getUser();if(user){const {data:p}=await db.from('profiles').select('role').eq('id',user.id).maybeSingle();if(['super_admin','gallery_admin'].includes(p?.role))role=p.role}if(!role)bar.remove();await load()}
init().catch(e=>{console.error(e);grid.innerHTML='<p class="muted">স্মৃতির অ্যালবাম লোড করা যায়নি।</p>'});
})();