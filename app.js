const $ = (s) => document.querySelector(s);
const form = $('#searchForm'), input = $('#query'), clearBtn = $('#clearBtn');
let searchType = 'web';
const HISTORY_KEY = 'ortiqovBrowserHistory';
const SHORTCUT_KEY = 'ortiqovBrowserShortcuts';
const typeEngines = {
  web: q => `https://www.google.com/search?q=${encodeURIComponent(q)}`,
  images: q => `https://www.google.com/search?tbm=isch&q=${encodeURIComponent(q)}`,
  videos: q => `https://www.youtube.com/results?search_query=${encodeURIComponent(q)}`,
  news: q => `https://www.google.com/search?tbm=nws&q=${encodeURIComponent(q)}`
};
function normalizeUrl(value){
  const raw = value.trim();
  if (/^(https?:\/\/)/i.test(raw)) return raw;
  if (/^localhost(:\d+)?/i.test(raw) || /^[\w-]+(\.[\w-]+)+(\/.*)?$/.test(raw) && !raw.includes(' ')) return 'https://' + raw;
  return null;
}
function history(){try{return JSON.parse(localStorage.getItem(HISTORY_KEY)||'[]')}catch{return []}}
function saveHistory(item){const list=history().filter(x=>x.text!==item.text);list.unshift(item);localStorage.setItem(HISTORY_KEY,JSON.stringify(list.slice(0,30)))}
function showToast(message){const toast=$('#toast');toast.textContent=message;toast.classList.add('show');setTimeout(()=>toast.classList.remove('show'),2200)}
form.addEventListener('submit',e=>{
  e.preventDefault(); const q=input.value.trim(); if(!q){input.focus();showToast('Qidirish uchun so‘z yoki sayt kiriting');return}
  const url=normalizeUrl(q)||typeEngines[searchType](q);
  saveHistory({text:q,type:searchType,time:new Date().toLocaleString('uz-UZ')});
  window.open(url,'_blank','noopener,noreferrer');
});
clearBtn.addEventListener('click',()=>{input.value='';input.focus()});
document.querySelectorAll('.type-chip').forEach(btn=>btn.addEventListener('click',()=>{
  document.querySelectorAll('.type-chip').forEach(x=>x.classList.remove('active'));btn.classList.add('active');searchType=btn.dataset.type;
  showToast(({web:'Web qidiruvi tanlandi',images:'Rasmlar qidiruvi tanlandi',videos:'Video qidiruvi tanlandi',news:'Yangiliklar qidiruvi tanlandi'})[searchType]);
}));
$('#year').textContent=new Date().getFullYear();
$('#themeBtn').addEventListener('click',()=>{document.body.classList.toggle('light');localStorage.setItem('ortiqovLight',document.body.classList.contains('light')?'1':'0')});
if(localStorage.getItem('ortiqovLight')==='1')document.body.classList.add('light');
$('#historyBtn').addEventListener('click',()=>{renderHistory();$('#historyDialog').showModal()});
function renderHistory(){const list=history();const box=$('#historyList');box.innerHTML='';if(!list.length){box.innerHTML='<p style="color:#8fa4c0;font-size:12px">Hozircha qidiruvlar yo‘q.</p>';return}
list.forEach(item=>{const el=document.createElement('button');el.className='history-item';el.innerHTML=`<span></span><small></small>`;el.querySelector('span').textContent=item.text;el.querySelector('small').textContent=item.time||'';el.addEventListener('click',()=>{input.value=item.text;$('#historyDialog').close();form.requestSubmit()});box.append(el)})}
$('#clearHistory').addEventListener('click',()=>{localStorage.removeItem(HISTORY_KEY);renderHistory();showToast('Qidiruv tarixi tozalandi')});
document.querySelectorAll('[data-close]').forEach(btn=>btn.addEventListener('click',()=>$('#'+btn.dataset.close).close()));
$('#addShortcut').addEventListener('click',()=>$('#shortcutDialog').showModal());
function getShortcuts(){try{return JSON.parse(localStorage.getItem(SHORTCUT_KEY)||'[]')}catch{return []}}
function renderShortcuts(){const grid=$('#shortcutGrid');getShortcuts().forEach((s,i)=>{if(grid.querySelector(`[data-custom="${i}"]`))return;const a=document.createElement('a');a.className='shortcut-card';a.dataset.custom=i;a.href=s.url;a.target='_blank';a.rel='noopener';const icon=document.createElement('span');icon.className='site-icon globe';icon.textContent=s.name.slice(0,1).toUpperCase();const b=document.createElement('b');b.textContent=s.name;const small=document.createElement('small');small.textContent=new URL(s.url).hostname;a.append(icon,b,small);grid.append(a)})}
$('#shortcutForm').addEventListener('submit',e=>{e.preventDefault();const name=$('#siteName').value.trim();let url=$('#siteUrl').value.trim();if(!/^https?:\/\//i.test(url))url='https://'+url;try{new URL(url)}catch{showToast('Sayt manzilini tekshiring');return}const list=getShortcuts();list.push({name,url});localStorage.setItem(SHORTCUT_KEY,JSON.stringify(list));$('#shortcutDialog').close();e.target.reset();renderShortcuts();showToast('Sayt tezkor kirishga qo‘shildi')});
renderShortcuts();
$('#menuBtn').addEventListener('click',()=>showToast('Qo‘shimcha sozlamalar keyingi versiyada'));
input.addEventListener('keydown',e=>{if(e.key==='Escape')input.value=''});
