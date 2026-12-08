(()=>{'use strict';
const pools={
 knowledge:[
  {id:'20:114',ar:'وَقُل رَّبِّ زِدْنِي عِلْمًا',bn:'হে আমার রব, আমার জ্ঞান বৃদ্ধি করে দিন।',ref:'সূরা ত্ব-হা, ২০:১১৪'},
  {id:'58:11',ar:'يَرْفَعِ اللَّهُ الَّذِينَ آمَنُوا مِنكُمْ وَالَّذِينَ أُوتُوا الْعِلْمَ دَرَجَاتٍ',bn:'তোমাদের মধ্যে যারা ঈমান এনেছে এবং যাদের জ্ঞান দান করা হয়েছে, আল্লাহ তাদের মর্যাদা উন্নীত করবেন।',ref:'সূরা আল-মুজাদালাহ, ৫৮:১১'},
  {id:'39:9',ar:'قُلْ هَلْ يَسْتَوِي الَّذِينَ يَعْلَمُونَ وَالَّذِينَ لَا يَعْلَمُونَ',bn:'বলুন, যারা জানে আর যারা জানে না, তারা কি সমান?',ref:'সূরা আয-যুমার, ৩৯:৯'},
  {id:'96:1',ar:'اقْرَأْ بِاسْمِ رَبِّكَ الَّذِي خَلَقَ',bn:'পড়ুন আপনার রবের নামে, যিনি সৃষ্টি করেছেন।',ref:'সূরা আল-আলাক, ৯৬:১'}
 ],
 good_deeds:[
  {id:'2:195',ar:'وَأَحْسِنُوا إِنَّ اللَّهَ يُحِبُّ الْمُحْسِنِينَ',bn:'সৎকর্ম করো; নিশ্চয়ই আল্লাহ সৎকর্মশীলদের ভালোবাসেন।',ref:'সূরা আল-বাকারা, ২:১৯৫ (আয়াতের অংশ)'},
  {id:'2:148',ar:'فَاسْتَبِقُوا الْخَيْرَاتِ',bn:'তোমরা কল্যাণকর কাজে প্রতিযোগিতা করো।',ref:'সূরা আল-বাকারা, ২:১৪৮ (আয়াতের অংশ)'},
  {id:'99:7',ar:'فَمَن يَعْمَلْ مِثْقَالَ ذَرَّةٍ خَيْرًا يَرَهُ',bn:'যে অণু পরিমাণ ভালো কাজ করবে, সে তা দেখতে পাবে।',ref:'সূরা আয-যিলযাল, ৯৯:৭'},
  {id:'9:105',ar:'وَقُلِ اعْمَلُوا فَسَيَرَى اللَّهُ عَمَلَكُمْ',bn:'বলুন, তোমরা কাজ করো; আল্লাহ তোমাদের কাজ দেখবেন।',ref:'সূরা আত-তাওবাহ, ৯:১০৫ (আয়াতের অংশ)'}
 ],
 teamwork:[
  {id:'5:2',ar:'وَتَعَاوَنُوا عَلَى الْبِرِّ وَالتَّقْوَىٰ',bn:'সৎকর্ম ও তাকওয়ার কাজে পরস্পর সহযোগিতা করো।',ref:'সূরা আল-মায়িদাহ, ৫:২ (আয়াতের অংশ)'},
  {id:'3:103',ar:'وَاعْتَصِمُوا بِحَبْلِ اللَّهِ جَمِيعًا وَلَا تَفَرَّقُوا',bn:'তোমরা সবাই আল্লাহর রজ্জুকে দৃঢ়ভাবে ধারণ করো এবং বিভক্ত হয়ো না।',ref:'সূরা আলে ইমরান, ৩:১০৩ (আয়াতের অংশ)'},
  {id:'9:71',ar:'وَالْمُؤْمِنُونَ وَالْمُؤْمِنَاتُ بَعْضُهُمْ أَوْلِيَاءُ بَعْضٍ',bn:'মুমিন পুরুষ ও মুমিন নারী একে অপরের সহায়ক ও সহযোগী।',ref:'সূরা আত-তাওবাহ, ৯:৭১ (আয়াতের অংশ)'}
 ],
 effort:[
  {id:'53:39',ar:'وَأَن لَّيْسَ لِلْإِنسَانِ إِلَّا مَا سَعَىٰ',bn:'মানুষের জন্য তাই আছে, যার জন্য সে চেষ্টা করে।',ref:'সূরা আন-নাজম, ৫৩:৩৯'},
  {id:'29:69',ar:'وَالَّذِينَ جَاهَدُوا فِينَا لَنَهْدِيَنَّهُمْ سُبُلَنَا',bn:'যারা আমার পথে সর্বাত্মক প্রচেষ্টা চালায়, আমি অবশ্যই তাদের পথ দেখাব।',ref:'সূরা আল-আনকাবূত, ২৯:৬৯ (আয়াতের অংশ)'},
  {id:'94:5',ar:'فَإِنَّ مَعَ الْعُسْرِ يُسْرًا',bn:'নিশ্চয়ই কষ্টের সঙ্গে স্বস্তি রয়েছে।',ref:'সূরা আশ-শারহ, ৯৪:৫'},
  {id:'3:200',ar:'اصْبِرُوا وَصَابِرُوا وَرَابِطُوا',bn:'হে মুমিনগণ, ধৈর্য ধারণ করো, দৃঢ় থাকো এবং প্রস্তুত থাকো।',ref:'সূরা আলে ইমরান, ৩:২০০ (আয়াতের অংশ)'}
 ],
 fairness:[
  {id:'16:90',ar:'إِنَّ اللَّهَ يَأْمُرُ بِالْعَدْلِ وَالْإِحْسَانِ',bn:'নিশ্চয়ই আল্লাহ ন্যায়বিচার ও সদাচরণের নির্দেশ দেন।',ref:'সূরা আন-নাহল, ১৬:৯০ (আয়াতের অংশ)'},
  {id:'5:8',ar:'اعْدِلُوا هُوَ أَقْرَبُ لِلتَّقْوَىٰ',bn:'ন্যায়বিচার করো; এটিই তাকওয়ার অধিক নিকটবর্তী।',ref:'সূরা আল-মায়িদাহ, ৫:৮ (আয়াতের অংশ)'},
  {id:'7:85',ar:'وَلَا تَبْخَسُوا النَّاسَ أَشْيَاءَهُمْ',bn:'মানুষকে তাদের প্রাপ্য বস্তু কম দিও না।',ref:'সূরা আল-আ‘রাফ, ৭:৮৫ (আয়াতের অংশ)'},
  {id:'49:13',ar:'إِنَّ أَكْرَمَكُمْ عِندَ اللَّهِ أَتْقَاكُمْ',bn:'আল্লাহর কাছে তোমাদের মধ্যে সে-ই অধিক মর্যাদাবান, যে অধিক তাকওয়াবান।',ref:'সূরা আল-হুজুরাত, ৪৯:১৩ (আয়াতের অংশ)'}
 ],
 trust:[
  {id:'4:58',ar:'إِنَّ اللَّهَ يَأْمُرُكُمْ أَن تُؤَدُّوا الْأَمَانَاتِ إِلَىٰ أَهْلِهَا',bn:'নিশ্চয়ই আল্লাহ তোমাদের নির্দেশ দেন আমানত তার হকদারের কাছে পৌঁছে দিতে।',ref:'সূরা আন-নিসা, ৪:৫৮ (আয়াতের অংশ)'},
  {id:'3:159',ar:'فَإِذَا عَزَمْتَ فَتَوَكَّلْ عَلَى اللَّهِ',bn:'যখন সিদ্ধান্ত নেবে, তখন আল্লাহর ওপর ভরসা করো।',ref:'সূরা আলে ইমরান, ৩:১৫৯ (আয়াতের অংশ)'},
  {id:'2:283',ar:'وَلَا تَكْتُمُوا الشَّهَادَةَ',bn:'তোমরা সাক্ষ্য গোপন করো না।',ref:'সূরা আল-বাকারা, ২:২৮৩ (আয়াতের অংশ)'}
 ],
 patience:[
  {id:'2:153',ar:'إِنَّ اللَّهَ مَعَ الصَّابِرِينَ',bn:'নিশ্চয়ই আল্লাহ ধৈর্যশীলদের সঙ্গে আছেন।',ref:'সূরা আল-বাকারা, ২:১৫৩ (আয়াতের অংশ)'},
  {id:'39:10',ar:'إِنَّمَا يُوَفَّى الصَّابِرُونَ أَجْرَهُم بِغَيْرِ حِسَابٍ',bn:'ধৈর্যশীলদের তাদের প্রতিদান অপরিমিতভাবে দেওয়া হবে।',ref:'সূরা আয-যুমার, ৩৯:১০ (আয়াতের অংশ)'},
  {id:'2:45',ar:'وَاسْتَعِينُوا بِالصَّبْرِ وَالصَّلَاةِ',bn:'ধৈর্য ও সালাতের মাধ্যমে সাহায্য প্রার্থনা করো।',ref:'সূরা আল-বাকারা, ২:৪৫ (আয়াতের অংশ)'}
 ],
 good_speech:[
  {id:'2:83',ar:'وَقُولُوا لِلنَّاسِ حُسْنًا',bn:'মানুষের সঙ্গে উত্তম কথা বলো।',ref:'সূরা আল-বাকারা, ২:৮৩ (আয়াতের অংশ)'},
  {id:'17:53',ar:'وَقُل لِّعِبَادِي يَقُولُوا الَّتِي هِيَ أَحْسَنُ',bn:'আমার বান্দাদের বলুন, তারা যেন উত্তম কথা বলে।',ref:'সূরা আল-ইসরা, ১৭:৫৩ (আয়াতের অংশ)'},
  {id:'33:70',ar:'اتَّقُوا اللَّهَ وَقُولُوا قَوْلًا سَدِيدًا',bn:'আল্লাহকে ভয় করো এবং সঠিক ও সত্য কথা বলো।',ref:'সূরা আল-আহযাব, ৩৩:৭০ (আয়াতের অংশ)'}
 ],
 verification:[
  {id:'49:6',ar:'فَتَبَيَّنُوا',bn:'কোনো সংবাদ এলে তা যাচাই করে নাও।',ref:'সূরা আল-হুজুরাত, ৪৯:৬ (আয়াতের অংশ)'},
  {id:'17:36',ar:'وَلَا تَقْفُ مَا لَيْسَ لَكَ بِهِ عِلْمٌ',bn:'যে বিষয়ে তোমার জ্ঞান নেই, তার অনুসরণ করো না।',ref:'সূরা আল-ইসরা, ১৭:৩৬ (আয়াতের অংশ)'},
  {id:'24:15',ar:'وَتَقُولُونَ بِأَفْوَاهِكُم مَّا لَيْسَ لَكُم بِهِ عِلْمٌ',bn:'তোমরা এমন কথা মুখে বলো, যার বিষয়ে তোমাদের জ্ঞান নেই।',ref:'সূরা আন-নূর, ২৪:১৫ (আয়াতের অংশ)'}
 ],
 remembrance:[
  {id:'2:152',ar:'فَاذْكُرُونِي أَذْكُرْكُمْ',bn:'তোমরা আমাকে স্মরণ করো, আমিও তোমাদের স্মরণ করব।',ref:'সূরা আল-বাকারা, ২:১৫২ (আয়াতের অংশ)'},
  {id:'13:28',ar:'أَلَا بِذِكْرِ اللَّهِ تَطْمَئِنُّ الْقُلُوبُ',bn:'জেনে রেখো, আল্লাহর স্মরণেই অন্তর প্রশান্ত হয়।',ref:'সূরা আর-রা‘দ, ১৩:২৮ (আয়াতের অংশ)'},
  {id:'7:205',ar:'وَاذْكُر رَّبَّكَ فِي نَفْسِكَ',bn:'তোমার রবকে স্মরণ করো মনে মনে।',ref:'সূরা আল-আ‘রাফ, ৭:২০৫ (আয়াতের অংশ)'}
 ],
 reflection:[
  {id:'3:190',ar:'إِنَّ فِي خَلْقِ السَّمَاوَاتِ وَالْأَرْضِ',bn:'নিশ্চয়ই আকাশমণ্ডলী ও পৃথিবীর সৃষ্টিতে নিদর্শন রয়েছে।',ref:'সূরা আলে ইমরান, ৩:১৯০ (আয়াতের অংশ)'},
  {id:'25:62',ar:'وَهُوَ الَّذِي جَعَلَ اللَّيْلَ وَالنَّهَارَ',bn:'তিনিই রাত ও দিনকে পরস্পরের অনুগামী করেছেন।',ref:'সূরা আল-ফুরকান, ২৫:৬২ (আয়াতের অংশ)'},
  {id:'30:22',ar:'وَمِنْ آيَاتِهِ خَلْقُ السَّمَاوَاتِ وَالْأَرْضِ',bn:'তাঁর নিদর্শনগুলোর মধ্যে রয়েছে আকাশমণ্ডলী ও পৃথিবীর সৃষ্টি।',ref:'সূরা আর-রূম, ৩০:২২ (আয়াতের অংশ)'}
 ]
};
const pageTopics={index:'knowledge',academics:'knowledge',admissions:'effort',administration:'trust',clubs:'teamwork',contact:'good_speech',gallery:'good_deeds',music:'remembrance',notices:'verification','photography-club':'reflection','science-club':'knowledge',results:'effort'};
const aboutTopics=['good_deeds','teamwork','effort','fairness','trust','trust','patience','knowledge','fairness'];
const shuffle=a=>{const x=[...a];for(let i=x.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[x[i],x[j]]=[x[j],x[i]]}return x};
const mem={};
function nextVerse(topic){
 const pool=pools[topic]||pools.good_deeds,key='gimc-quran-v2:'+topic;let state;
 try{state=JSON.parse(localStorage.getItem(key)||'null')}catch{}
 if(!state||!Array.isArray(state.remaining)||state.remaining.some(id=>!pool.some(v=>v.id===id)))state={remaining:[],last:null};
 if(!state.remaining.length){state.remaining=shuffle(pool.map(v=>v.id));if(state.remaining.length>1&&state.remaining[0]===state.last)[state.remaining[0],state.remaining[1]]=[state.remaining[1],state.remaining[0]]}
 const id=state.remaining.shift();state.last=id;
 try{localStorage.setItem(key,JSON.stringify(state))}catch{const q=mem[topic]||shuffle(pool.map(v=>v.id));const mid=q.shift();mem[topic]=q;return pool.find(v=>v.id===mid)||pool[0]}
 return pool.find(v=>v.id===id)||pool[0];
}
function paint(block,verse){
 const ar=block.querySelector('.arabic'),meaning=block.querySelector('.verse-meaning'),ref=block.querySelector('small');
 block.classList.add('quran-refreshing');
 if(ar)ar.textContent=verse.ar;
 if(meaning)meaning.textContent='“'+verse.bn+'”';
 else{const p=[...block.querySelectorAll('p')].find(x=>!x.classList.contains('arabic')&&!x.classList.contains('eyebrow'));if(p)p.textContent='“'+verse.bn+'” — '+verse.ref}
 if(ref)ref.textContent=verse.ref;
 block.dataset.verseId=verse.id;
 block.setAttribute('aria-live','polite');
 requestAnimationFrame(()=>block.classList.remove('quran-refreshing'));
}
function initVerses(){
 const page=(location.pathname.split('/').pop()||'index.html').replace(/\.html?$/,'');
 const blocks=[...document.querySelectorAll('.verse-box,.verse-inline')];if(!blocks.length)return;
 blocks.forEach((block,i)=>{const topic=block.dataset.verseTopic||(page==='about'?(aboutTopics[i]||'ethics'):(pageTopics[page]||'good_deeds'));block.dataset.verseTopic=topic;paint(block,nextVerse(topic))});
}
function initMotion(){
 const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
 const reveal=[...document.querySelectorAll('[data-reveal]')];
 if(!reduce&&'IntersectionObserver'in window){document.documentElement.classList.add('gimc-motion-ready');const io=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting){e.target.classList.add('is-visible');io.unobserve(e.target)}}),{threshold:.08});reveal.forEach(el=>io.observe(el))}
 else reveal.forEach(el=>el.classList.add('is-visible'));
 if(reduce||!matchMedia('(pointer:fine)').matches)return;
 document.querySelectorAll('.home-stat,.home-pillar,.info-grid>a,.club-link-card,.gallery-item,.person-card,.gx-card,.chart-card,.org-node').forEach(card=>{
  card.addEventListener('pointermove',e=>{const r=card.getBoundingClientRect(),x=(e.clientX-r.left)/r.width,y=(e.clientY-r.top)/r.height;card.style.setProperty('--rx',((.5-y)*5).toFixed(2)+'deg');card.style.setProperty('--ry',((x-.5)*7).toFixed(2)+'deg')});
  card.addEventListener('pointerleave',()=>{card.style.removeProperty('--rx');card.style.removeProperty('--ry')});
 });
}
initVerses();initMotion();
})();