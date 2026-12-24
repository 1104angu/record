'use strict';
const $=s=>document.querySelector(s);
const list=$('#records'),audio=$('audio'),seek=$('#seek'),deck=$('.deck'),query=$('#query');
const button=$('.start'),tabs=Array.from(document.querySelectorAll('[data-tab]'));
const release='https://github.com/1104angu/record/releases/download/ost-v1/';
const number=n=>String(n).padStart(2,'0');
const clock=n=>Math.floor(n/60)+':'+number(Math.floor(n%60));
const link=row=>release+encodeURIComponent(row.file);
const hasSong=row=>!!row.file;
const norm=str=>str.normalize('NFKC').toLowerCase().replace(/\s+/g,'');
const badge=i=>'DGH — '+number(i+1);
let selected=null,tab='all',visible=[],generation=0;
const rows=new Map();

function makeItem(row,i){
 const item=document.createElement('li');
 item.innerHTML='<button class="track"><span class="num"></span><span class="thumb"><img loading="lazy" alt=""><svg><use href="#play"/></svg></span><span class="titles"><b></b><small></small></span><time></time></button>';
 const pick=item.querySelector('.track');
 pick.querySelector('img').src=row.cover;
 pick.querySelector('.num').textContent=number(i+1);
 pick.querySelector('b').textContent=row.song||row.card;
 pick.querySelector('small').textContent=row.song?row.card:'封面收藏';
 if(row.song){
   const a=document.createElement('a');
   a.className='save';a.href=link(row);a.setAttribute('aria-label','下載 '+row.song+' · '+row.card);
   a.title='下載完整 MP3';a.innerHTML='<svg><use href="#download"/></svg>';
   item.append(a);pick.querySelector('time').textContent=clock(row.seconds);
   pick.setAttribute('aria-label','試聽 '+row.song+' · '+row.card);
 }else{
   item.className='artonly';pick.setAttribute('aria-label','查看 '+row.card);
   pick.querySelector('.thumb svg').remove();
 }
 pick.onclick=()=>{
   if(row!==selected)select(row);
   if(row.song)toggle();
   if(matchMedia('(max-width:760px)').matches)deck.scrollIntoView({block:'start'});
 };
 rows.set(row,item);list.append(item);
}
function playing(on){
 document.body.classList.toggle('playing',on);
 button.querySelector('use').setAttribute('href',on?'#pause':'#play');
 button.setAttribute('aria-label',on?'暫停試聽':'試聽 6 秒');
 if(selected?.song){
  const el=rows.get(selected);
  el.querySelector('use').setAttribute('href',on?'#pause':'#play');
  el.querySelector('.track').setAttribute('aria-label',(on?'暫停 ':'試聽 ')+selected.song+' · '+selected.card);
 }
}
function progress(){
 const t=audio.currentTime||0;
 seek.value=t;
 seek.style.setProperty('--p',Math.min(100,100*t/seek.max)+'%');
 $('.progress time').textContent=clock(Math.max(0,Math.ceil(seek.max-t-.12)));
}
function showCardLink(){
 const a=$('#play-card'),url=selected?cardLink(selected.card):'';
 a.hidden=!url;
 if(url){a.href=url;a.setAttribute('aria-label','到鴨答玩「'+selected.card+'」，開新分頁');}
 else a.removeAttribute('href');
}
function select(row,write=true){
 generation++;
 audio.pause();playing(false);audio.removeAttribute('src');audio.load();
 if(selected)rows.get(selected).querySelector('.track').removeAttribute('aria-current');
 selected=row;
 rows.get(row).querySelector('.track').setAttribute('aria-current','true');
 if(write&&location.hash!=='#'+row.id){
  try{history.replaceState(null,'','#'+row.id);}catch{}
 }
 deck.classList.toggle('silent',!row.song);
 $('.serial').textContent=badge(catalog.indexOf(row))+(row.song?'　 /　 ORIGINAL SOUNDTRACK':'　 /　 COVER ART');
 $('#song').textContent=row.song||row.card;
 $('#card').textContent=row.song?row.card:'';
 $('#portrait').src=row.cover;
 deck.style.setProperty('--cover','url("'+row.cover+'")');
 const sleeve=$('.sleeve');
 sleeve.classList.remove('slide');void sleeve.offsetWidth;sleeve.classList.add('slide');
 $('#intro').hidden=!!row.song;$('#player').hidden=!row.song;
 $('#intro').textContent=row.song?'':row.intro;
 $('#status').textContent='';
 showCardLink();
 if(row.song){
   audio.src=row.clip;
   $('.full').href=link(row);
   $('.full').title=row.song+' · MP3 · '+(row.size/1000000).toFixed(1)+' MB';
   seek.max=6;progress();
 }else $('.full').removeAttribute('href');
}
async function toggle(){
 if(!selected?.song)return;
 if(!audio.paused){audio.pause();return;}
 const ticket=generation;$('#status').textContent='';
 if(audio.ended)audio.currentTime=0;
 try{await audio.play();}
 catch(e){if(ticket===generation&&e.name!=='AbortError')$('#status').textContent='暫時無法試聽，請再試一次。';}
}
function step(dir){
 const set=visible.filter(hasSong);
 if(!set.length)return;
 const i=set.indexOf(selected);
 const row=set[((i<0?(dir<0?0:-1):i)+dir+set.length)%set.length];
 select(row);toggle();
}
function filter(){
 const key=norm(query.value);
 visible=catalog.filter(row=>(tab==='all'||(tab==='songs')===hasSong(row))&&norm((row.song||'')+row.card).includes(key));
 for(const [row,item] of rows)item.hidden=!visible.includes(row);
 $('#empty').hidden=!!visible.length;
 $('#total').textContent=number(visible.length)+' 張';
 for(const el of tabs)el.setAttribute('aria-pressed',String(el.dataset.tab===tab));
 $('.shelf nav span').hidden=!visible.some(hasSong);
 $('.prev').disabled=$('.next').disabled=visible.filter(hasSong).length<2;
 if(visible.length&&!visible.includes(selected))select(visible[0]);
}
for(const el of tabs)el.onclick=()=>{tab=el.dataset.tab;filter();};
$('#empty button').onclick=()=>{query.value='';tab='all';filter();query.focus();};
query.oninput=filter;
$('.prev').onclick=()=>step(-1);$('.next').onclick=()=>step(1);
button.onclick=toggle;
audio.onplaying=()=>playing(true);
audio.onpause=()=>playing(false);
audio.onloadedmetadata=()=>{if(Number.isFinite(audio.duration)){seek.max=audio.duration;progress();}};
audio.ontimeupdate=progress;
audio.onended=()=>{playing(false);audio.currentTime=0;progress();};
seek.oninput=()=>{if(audio.readyState){audio.currentTime=Number(seek.value);progress();}};
window.addEventListener('keydown',e=>{
 if(e.target.matches('input,button,a')||e.ctrlKey||e.metaKey||e.altKey)return;
 if(e.code==='Space'){e.preventDefault();if(!e.repeat)toggle();}
});
function initial(){return catalog.find(r=>r.id===location.hash.slice(1))||catalog[0];}
catalog.forEach(makeItem);select(initial(),false);filter();
loadCardLinks().then(showCardLink).catch(()=>{});
window.addEventListener('hashchange',()=>{tab='all';query.value='';select(initial(),false);filter();});
