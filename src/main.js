import names from '../data/surnames.json';
import './style.css';
import { shareLink } from './share.js';
const app=document.querySelector('#app');
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const pathFor=n=>'/name/'+encodeURIComponent(n.id);
const status=n=>n.status==='unknown'?'פירוש לא מאומת':n.status==='verified'?'פירוש מבוסס מקור':'בבדיקת מקורות';
const sorted=[...names].sort((a,b)=>a.name.localeCompare(b.name,'he'));
const alphabet='אבגדהוזחטיכלמנסעפצקרשת'.split('');
let activeLetter='';
const link=(href,label,cls='')=>'<a class="'+cls+'" href="'+href+'">'+label+'</a>';
const shareControls=(kind,label)=>'<div class="share-controls"><button type="button" class="share-button" data-share="'+kind+'">'+label+'</button><span class="share-message" role="status" aria-live="polite"></span><input class="share-url" type="url" aria-label="קישור לשיתוף" dir="ltr" readonly hidden/></div>';
const shell=(body)=>'<header><div class="head"><a class="brand" href="/">🌳 שורשי המשפחה</a><nav aria-label="ניווט ראשי">'+link('/','דף הבית')+link('/names','מילון השמות')+link('/about-names','כיצד נוצרו שמות?')+ '</nav>'+shareControls('app','שיתוף היישומון')+'</div></header><main>'+body+'</main><footer>מקורו הלשוני של שם משפחה אינו הוכחה למוצא משפחתי. מידע שאינו מאומת מסומן במפורש.</footer>';
function home(){return '<div class="hero"><h1>מגלים את הסיפור שמאחורי שם המשפחה</h1><p>מילון מחקרי בעברית לשמות משפחה, משמעויותיהם וההיסטוריה שלהם.</p><form id="home-search" role="search"><label for="home-q">חיפוש שם משפחה</label><div class="searchrow"><input id="home-q" placeholder="לדוגמה: לבסקי או Lavsky" autocomplete="off"/><button>חיפוש</button></div></form></div><div class="tiles"><a class="tile" href="/names"><h2>מילון שמות המשפחה</h2><p>'+names.length+' שמות עם פירושים, רקע ומקורות</p><span>לכל השמות ←</span></a><a class="tile" href="/about-names"><h2>כיצד נוצרו שמות משפחה?</h2><p>שמות מקומות, מקצועות, שמות פרטיים ותחיליות וסיומות</p><span>להסבר ←</span></a></div>'}
function directory(){return '<h1>מילון שמות המשפחה</h1><p>בחרו שם כדי לפתוח דף מידע מלא. ניתן לחפש בעברית או באותיות לטיניות.</p><label for="directory-q">חיפוש במילון</label><input id="directory-q" placeholder="הקלידו שם משפחה" autocomplete="off"/><div class="alphabet" role="group" aria-label="סינון לפי אות ראשונה"><button type="button" data-letter="" class="letter active">הצג הכול</button>'+alphabet.map(letter=>'<button type="button" class="letter" data-letter="'+letter+'">'+letter+'</button>').join('')+'</div><p id="result-count" class="count"></p><div id="directory-results" class="directory"></div>'}
function updateDirectory(){const q=document.querySelector('#directory-q')?.value.trim().toLocaleLowerCase()||'';const found=sorted.filter(n=>(!activeLetter||n.name.startsWith(activeLetter))&&(n.name+' '+n.latin).toLocaleLowerCase().includes(q));document.querySelectorAll('.letter').forEach(b=>{const selected=b.dataset.letter===activeLetter;b.classList.toggle('active',selected);b.setAttribute('aria-pressed',String(selected))});document.querySelector('#result-count').textContent=found.length+' שמות נמצאו';document.querySelector('#directory-results').innerHTML=found.length?found.map(n=>'<a class="name-row" href="'+pathFor(n)+'"><span><strong>'+esc(n.name)+'</strong><small dir="ltr">'+esc(n.latin)+'</small></span><span class="arrow">←</span></a>').join(''):'<p>לא נמצאו שמות מתאימים.</p>'}
function metadata(n){const fields=[['שפת המקור',n.linguisticOrigin],['קהילות היסטוריות',n.historicalCommunities],['קשר גאוגרפי בשם',n.geographicAssociation],['כתיבים חלופיים מאומתים',n.alternateSpellings?.length?n.alternateSpellings.join(' · '):null]];return '<section class="metadata" aria-label="פרטי מקור השם"><h2>מקור השם וכתיבים</h2><dl>'+fields.map(([label,value])=>'<div class="metadata-item"><dt>'+esc(label)+'</dt><dd>'+esc(value||'טרם אומת')+'</dd></div>').join('')+'</dl><p class="metadata-note">'+esc(n.metadataNote||'אין להסיק משם משפחה על מוצא אישי.')+'</p></section>'}
function detail(n){return '<div class="crumb">'+link('/','בית')+' / '+link('/names','מילון השמות')+' / '+esc(n.name)+'</div><article class="detail"><div class="top"><h1>'+esc(n.name)+'</h1><span class="status '+esc(n.status)+'">'+status(n)+'</span></div><p class="latin" dir="ltr">'+esc(n.latin)+'</p>'+shareControls('name','שיתוף השם')+metadata(n)+'<h2>פירוש השם</h2><p>'+esc(n.meaning||'טרם נמצא פירוש מבוסס')+'</p><h2>רקע ומחקר</h2><p>'+esc(n.history)+'</p><h2>מקורות</h2>'+(n.sources?.length?'<ul>'+n.sources.map(s=>'<li><a href="'+esc(s.url)+'" target="_blank" rel="noopener noreferrer">'+esc(s.title)+' ↗</a></li>').join('')+'</ul>':'<p>עדיין לא צורף מקור מאמת.</p>')+'</article><p>'+link('/names','← חזרה למילון השמות','back')+'</p>'}
function about(){return '<h1>כיצד נוצרו שמות משפחה?</h1><article class="detail"><p>שמות משפחה עשויים להתבסס על שמות פרטיים של אבות ואימהות, מקצועות, מקומות, תיאורים וכינויים. מקור דומה אינו מעיד בהכרח על קשר משפחתי.</p><h2>דוגמאות לתבניות לשוניות</h2><p><strong>־וביץ׳ / ־ביץ׳:</strong> סיומות פטרונימיות בחלק מהשפות הסלאביות, העשויות לציין קשר לצאצא או לאב.</p><p><strong>בן־:</strong> תחילית עברית שעשויה לציין ״בן של״.</p><p><strong>־סקי:</strong> סיומת בשפות סלאביות בעלת שימושים שונים, לעיתים קשר למקום או לשם.</p><p><strong>אל־:</strong> תווית היידוע בערבית, המופיעה בשמות רבים.</p><p>אלה הסברים כלליים בלבד, לא פירוש מאומת של שם משפחה מסוים. נרחיב את הפרק עם מקורות מחקריים.</p></article>'}
function render(){let path=decodeURI(location.pathname).replace(/\/$/,'')||'/';let body;if(path==='/')body=home();else if(path==='/names'){activeLetter='';body=directory();}else if(path==='/about-names')body=about();else if(path.startsWith('/name/')){const id=path.split('/')[2];const n=names.find(x=>x.id===id);body=n?detail(n):'<h1>השם לא נמצא</h1>'+link('/names','חזרה למילון')}else body='<h1>העמוד לא נמצא</h1>'+link('/','לדף הבית');app.innerHTML=shell(body);document.querySelector('#home-search')?.addEventListener('submit',e=>{e.preventDefault();const q=document.querySelector('#home-q').value.trim();history.pushState({},'',q?'/names?q='+encodeURIComponent(q):'/names');render()});const input=document.querySelector('#directory-q');if(input){input.value=new URLSearchParams(location.search).get('q')||'';input.addEventListener('input',updateDirectory);document.querySelectorAll('.letter').forEach(button=>button.addEventListener('click',()=>{activeLetter=button.dataset.letter;updateDirectory()}));updateDirectory()}}
document.addEventListener('click',async e=>{
  const button=e.target.closest('button[data-share]');
  if(!button)return;
  const panel=button.closest('.share-controls');
  const message=panel.querySelector('.share-message');
  const field=panel.querySelector('.share-url');
  const name=button.dataset.share==='name'?names.find(n=>pathFor(n)===location.pathname):null;
  const url=new URL(name?pathFor(name):'/', 'https://family-name-origins.vercel.app/').href;
  const title=name?name.name+' — שורשי המשפחה':'שורשי המשפחה';
  message.textContent='';
  field.hidden=true;
  button.disabled=true;
  try {
    const result=await shareLink({title,text:name?'פירוש שם המשפחה '+name.name:'מילון שמות משפחה בעברית',url});
    if(result==='copied')message.textContent='הקישור הועתק ללוח.';
    if(result==='manual'){
      field.value=url;
      field.hidden=false;
      message.textContent='בחרו והעתיקו את הקישור שלהלן.';
      field.focus();
      field.select();
    }
  } finally { button.disabled=false; }
});
document.addEventListener('click',e=>{const a=e.target.closest('a[href]');if(!a||a.origin!==location.origin||a.target||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;e.preventDefault();history.pushState({},'',a.pathname+a.search);render();window.scrollTo(0,0)});window.addEventListener('popstate',render);render();

// Install the production app shell and its versioned offline dictionary.
if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  let controlled = !!navigator.serviceWorker.controller;
  let refreshed = false;
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (controlled && !refreshed) {
      refreshed = true;
      location.reload();
    }
    controlled = true;
  });
  window.addEventListener('load', async () => {
    try {
      const registration = await navigator.serviceWorker.register('/sw.js', { scope: '/', updateViaCache: 'none' });
      const check = () => {
        if (navigator.onLine) registration.update().catch(() => {});
      };
      window.addEventListener('online', check);
      document.addEventListener('visibilitychange', () => {
        if (document.visibilityState === 'visible') check();
      });
      window.setInterval(() => {
        if (document.visibilityState === 'visible') check();
      }, 30 * 60 * 1000);
      check();
    } catch (error) {
      console.warn('Offline installation unavailable:', error);
    }
  }, { once: true });
}
