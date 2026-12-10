/* © 2026 Huba Rahman. All rights reserved. Do not copy, reuse or sell. */
(function(){
'use strict';
var KEY='deskbuddy.v1',$=function(s){return document.querySelector(s)};
var calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
var D=load();
function load(){try{var o=JSON.parse(localStorage.getItem(KEY));if(o&&o.notes)return o}catch(e){}return{notes:[],city:'Dubai',water:{day:'',n:0},remind:false,geo:null}}
var AU={};function sfx(n){try{var a=AU[n]||(AU[n]=new Audio('sounds/'+n+'.mp3'));a.currentTime=0;var p=a.play();if(p&&p.catch)p.catch(function(){})}catch(e){}}
function save(){try{localStorage.setItem(KEY,JSON.stringify(D))}catch(e){}}
function ic(n){return '<svg class="ico"><use href="#i-'+n+'"/></svg>'}
function esc(t){return String(t).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function today(){return new Date().toISOString().slice(0,10)}
function toast(m){var e=document.createElement('div');e.className='toast';e.textContent=m;document.body.appendChild(e);setTimeout(function(){e.remove()},1800)}

/* ---------- sticky notes ---------- */
var COL=['#fff3a8','#ffc2d1','#bfe3f5','#c9efc7'];
function notes(){
 var h='';D.notes.forEach(function(n,i){h+='<div class="note" style="background:'+COL[n.c]+';--r:'+((i%3-1)*1.2)+'deg"><textarea data-i="'+i+'" aria-label="Note" placeholder="Write something">'+esc(n.t)+'</textarea><div class="row"><span style="display:flex;gap:5px">'+COL.map(function(c,k){return '<button class="sw" data-c="'+i+','+k+'" style="background:'+c+'" aria-label="Colour '+(k+1)+'"></button>'}).join('')+'</span><button class="del" data-d="'+i+'" aria-label="Delete note">'+ic('x')+'</button></div></div>'});
 if(!D.notes.length)h='<p class="empty">No notes yet. Tap New note.</p>';
 $('#notes').innerHTML=h;
 [].forEach.call(document.querySelectorAll('textarea'),function(t){t.oninput=function(){D.notes[+t.dataset.i].t=t.value;save()}});
 [].forEach.call(document.querySelectorAll('[data-d]'),function(b){b.onclick=function(){D.notes.splice(+b.dataset.d,1);save();notes()}});
 [].forEach.call(document.querySelectorAll('[data-c]'),function(b){b.onclick=function(){var p=b.dataset.c.split(',');D.notes[+p[0]].c=+p[1];save();notes()}})}
$('#add').onclick=function(){sfx('note');D.notes.unshift({t:'',c:D.notes.length%4});save();notes();var t=document.querySelector('textarea');if(t)t.focus()};
$('#exp').onclick=function(){var a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(D)],{type:'application/json'}));a.download='desk-buddy-backup.json';a.click()};
$('#imp').onclick=function(){$('#file').click()};
$('#file').onchange=function(e){var f=e.target.files[0];if(!f)return;var r=new FileReader();r.onload=function(){try{var o=JSON.parse(r.result);if(!Array.isArray(o.notes))throw 0;D=Object.assign(D,o);save();notes();water();weather();toast('Backup loaded')}catch(x){toast('That is not a backup file')}};r.readAsText(f)};

/* ---------- water ---------- */
function water(){
 if(D.water.day!==today())D.water={day:today(),n:0};
 var h='';for(var i=0;i<8;i++)h+=ic('drop').replace('class="ico"','class="ico'+(i<D.water.n?' on':'')+'"');
 $('#drops').innerHTML=h;$('#remind').textContent=D.remind?'Reminders on':'Reminders off'}
$('#drink').onclick=function(){sfx('drink');if(D.water.day!==today())D.water={day:today(),n:0};D.water.n=Math.min(8,D.water.n+1);save();water();say(D.water.n>=8?'Eight glasses. You did it!':'Good. Glass number '+D.water.n+'.')};
$('#remind').onclick=function(){D.remind=!D.remind;save();water();if(D.remind&&window.Notification&&Notification.permission==='default')Notification.requestPermission();say(D.remind?'I will nudge you every 45 minutes.':'Okay, no more nudges.')};
setInterval(function(){if(!D.remind)return;say('Water time! Have a glass.');sfx('remind');if(window.Notification&&Notification.permission==='granted')try{new Notification('Desk Buddy',{body:'Water time! Have a glass.'})}catch(e){}},45*60*1000);

/* ---------- weather (open-meteo, free, no key) ---------- */
var mood='clear';
function icon(code){if(code===0)return['sun','sun','Clear sky'];if(code<=3)return['cloud','cloud','Some clouds'];if(code<=48)return['cloud','cloud','Foggy'];if(code<=67||(code>=80&&code<=82))return['rain','rain','Rain'];if(code<=77)return['cloud','cloud','Snow'];return['rain','rain','Storm']}
function weather(){
 $('#city').value=D.city;
 var go=function(g){fetch('https://api.open-meteo.com/v1/forecast?latitude='+g.lat+'&longitude='+g.lon+'&current=temperature_2m,weather_code').then(function(r){return r.json()}).then(function(j){
   var c=j.current,i=icon(c.weather_code);mood=i[1];$('#wi').className='wi '+i[1];$('#wi').innerHTML=ic(i[0]);$('#wtemp').textContent=Math.round(c.temperature_2m)+'°C';$('#wdesc').textContent=i[2]+' in '+g.name;
   if(i[1]==='rain')say('It is wet out. Take an umbrella.');else if(c.temperature_2m>=38)say('So hot. Drink extra water.')}).catch(function(){$('#wdesc').textContent='No weather right now (offline?)'})};
 if(D.geo&&D.geo.q===D.city){go(D.geo);return}
 fetch('https://geocoding-api.open-meteo.com/v1/search?count=1&name='+encodeURIComponent(D.city)).then(function(r){return r.json()}).then(function(j){
  if(!j.results||!j.results.length){$('#wdesc').textContent='I cannot find that city';return}
  var g=j.results[0];D.geo={q:D.city,lat:g.latitude,lon:g.longitude,name:g.name};save();go(D.geo)}).catch(function(){$('#wdesc').textContent='No weather right now (offline?)'})}
$('#wform').onsubmit=function(e){e.preventDefault();var v=$('#city').value.trim();if(v){D.city=v;save();weather()}};
setInterval(weather,30*60*1000);

/* ---------- GB the pet ---------- */
var gb=$('#gb'),bubble=$('#say'),sayT;
function say(t){bubble.textContent=t;bubble.hidden=false;bubble.style.left=Math.max(6,Math.min(innerWidth-230,x))+'px';clearTimeout(sayT);sayT=setTimeout(function(){bubble.hidden=true},3800)}
var POKE=['Hi!','Did you drink water?','Write it on a note.','I am on a walk.','Tickles!','Nice desk.'];
var x=40,dir=1,state='stand',until=0,frame=0,ft=0,last=performance.now(),W=0;
function pick(now){var h=new Date().getHours();
 if(h>=22||h<6){state='sleep';until=now+20000;return}
 var r=Math.random();if(mood==='rain'&&r<.6){state='sit';until=now+7000+Math.random()*6000}
 else if(r<.35){state='stand';until=now+1800+Math.random()*2500}
 else{state='walk';dir=Math.random()<.5?-1:1;until=now+3000+Math.random()*4000}}
gb.onclick=function(){sfx('poke');say(POKE[Math.floor(Math.random()*POKE.length)]);if(!calm&&gb.animate)gb.animate([{translate:'0 0'},{translate:'0 -22px'},{translate:'0 0'}],{duration:380,easing:'cubic-bezier(.32,.72,0,1)'})};
function tick(now){var dt=Math.min(.05,(now-last)/1000);last=now;W=gb.offsetWidth||90;
 if(now>until)pick(now);
 var img='stand';
 if(state==='walk'){x+=dir*46*dt;if(x<0){x=0;dir=1}if(x>innerWidth-W){x=innerWidth-W;dir=-1}ft+=dt;if(ft>.11){ft=0;frame=(frame+1)%8}img='walk'+(frame+1)}
 else if(state==='sit')img='sit';else if(state==='sleep')img='sleep';
 var src='img/'+img+'.png';if(gb.getAttribute('src')!==src)gb.setAttribute('src',src);
 gb.style.transform='translateX('+x.toFixed(1)+'px) scaleX('+(state==='walk'&&dir<0?-1:1)+')';
 if(!bubble.hidden)bubble.style.left=Math.max(6,Math.min(innerWidth-230,x))+'px';
 requestAnimationFrame(tick)}
notes();water();weather();requestAnimationFrame(tick);
})();
