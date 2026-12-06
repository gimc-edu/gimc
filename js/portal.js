(()=>{'use strict';
const cfg=window.GIMC_CONFIG||{},$=s=>document.querySelector(s);
const loginShell=$('#loginShell'),dashboard=$('#dashboard'),loginForm=$('#loginForm'),loginMessage=$('#loginMessage');
const valid=window.supabase&&/^https:\/\//.test(cfg.SUPABASE_URL||'')&&cfg.SUPABASE_ANON_KEY&&!String(cfg.SUPABASE_ANON_KEY).includes('YOUR_');
if(!valid){loginMessage.textContent='Supabase কনফিগার করা নেই। js/config.js-এ Project URL ও publishable key যাচাই করুন।';loginForm.addEventListener('submit',e=>e.preventDefault());return}
const db=window.supabase.createClient(cfg.SUPABASE_URL,cfg.SUPABASE_ANON_KEY,{auth:{persistSession:true,autoRefreshToken:true,detectSessionInUrl:true}});
const say=t=>loginMessage.textContent=t;let portalReady=false;loginForm.querySelector('button').disabled=true;
const count=async(table)=>{const {count,error}=await db.from(table).select('*',{count:'exact',head:true});if(error)throw error;return count||0};
async function loadStats(){
 try{
  const [cards,people,music,content]=await Promise.all([count('site_cards'),count('staff_members'),count('music_tracks'),db.from('site_content').select('content_value').eq('content_key','hero_slides').maybeSingle()]);
  if(content.error)throw content.error;
  $('#statCards').textContent=cards.toLocaleString('bn-BD');$('#statPeople').textContent=people.toLocaleString('bn-BD');$('#statMusic').textContent=music.toLocaleString('bn-BD');
  const slides=content.data?.content_value?.slides||[];$('#statHero').textContent=slides.length.toLocaleString('bn-BD');
 }catch(e){console.warn('Admin dashboard stats unavailable',e);['#statCards','#statPeople','#statMusic','#statHero'].forEach(s=>$(s).textContent='—')}
}
function showDashboard(user){loginShell.hidden=true;dashboard.hidden=false;$('#identity').textContent=user.email||'Super Admin';$('#avatar').textContent=(user.email||'A').trim().charAt(0).toUpperCase();loadStats()}
loginForm.addEventListener('submit',async e=>{
 e.preventDefault();if(!portalReady)return;const button=loginForm.querySelector('button');button.disabled=true;button.querySelector('span').textContent='যাচাই করা হচ্ছে…';say('');
 try{
  const {data,error}=await db.auth.signInWithPassword({email:$('#email').value.trim(),password:$('#password').value});
  if(error)throw error;
  const {data:profile,error:profileError}=await db.from('profiles').select('id,email,role').eq('id',data.user.id).single();
  if(profileError)throw profileError;
  if(profile.role!=='super_admin'){await db.auth.signOut();throw new Error('এই অ্যাকাউন্টে Super Admin অনুমতি নেই।')}
  showDashboard(data.user);
 }catch(err){say(err.message||'লগইন করা যায়নি। তথ্য যাচাই করে আবার চেষ্টা করুন।')}
 finally{button.disabled=false;button.querySelector('span').textContent='নিরাপদে প্রবেশ করুন'}
});
$('#logout').addEventListener('click',async()=>{await db.auth.signOut();dashboard.hidden=true;loginShell.hidden=false;loginForm.reset();say('আপনি নিরাপদে লগআউট করেছেন।')});
// Every fresh visit to this hidden portal starts at the sign-in screen, even if a previous browser session exists.
(async()=>{try{await db.auth.signOut()}catch(e){console.warn('Could not clear previous admin session',e)}finally{portalReady=true;loginForm.querySelector('button').disabled=false}})();
// Keep the active navigation item aligned with the section currently in view.
const navLinks=[...document.querySelectorAll('.side-nav a')];if('IntersectionObserver'in window){const io=new IntersectionObserver(entries=>entries.forEach(entry=>{if(entry.isIntersecting){navLinks.forEach(a=>a.classList.toggle('active',a.getAttribute('href')==='#'+entry.target.id))}}),{rootMargin:'-25% 0px -65% 0px'});['overview','website','people','media','settings'].forEach(id=>{const el=document.getElementById(id);if(el)io.observe(el)})}
})();
