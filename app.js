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
$('#add').onclick=function(){sfx('note');D.notes.unshift({t:'',c:D.notes.length%4});save();notes();var n=document.querySelector('.note');if(n)n.classList.add('new');var r=n&&n.getBoundingClientRect();if(r)burst(r.left+r.width/2,r.top+30,10,'#ffd36b');var t=document.querySelector('textarea');if(t)t.focus()};
$('#exp').onclick=function(){var a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(D)],{type:'application/json'}));a.download='desk-buddy-backup.json';a.click()};
$('#imp').onclick=function(){$('#file').click()};
$('#file').onchange=function(e){var f=e.target.files[0];if(!f)return;var r=new FileReader();r.onload=function(){try{var o=JSON.parse(r.result);if(!Array.isArray(o.notes))throw 0;D=Object.assign(D,o);save();notes();water();weather();toast('Backup loaded')}catch(x){toast('That is not a backup file')}};r.readAsText(f)};

/* ---------- water ---------- */
function water(){
 if(D.water.day!==today())D.water={day:today(),n:0};
 var h='';for(var i=0;i<8;i++)h+=ic('drop').replace('class="ico"','class="ico'+(i<D.water.n?' on':'')+'"');
 $('#drops').innerHTML=h;$('#remind').textContent=D.remind?'Reminders on':'Reminders off'}
$('#drink').onclick=function(){sfx('drink');if(D.water.day!==today())D.water={day:today(),n:0};D.water.n=Math.min(8,D.water.n+1);save();water();var dp=document.querySelectorAll('#drops .ico')[D.water.n-1];if(dp){dp.classList.add('pop');var q=dp.getBoundingClientRect();burst(q.left+11,q.top+11,D.water.n>=8?60:14,'#4aa3d8')}say(D.water.n>=8?'Eight glasses. You did it!':'Good. Glass number '+D.water.n+'.')};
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
var tgt=null,sh=document.createElement('div');sh.className='shadow';$('#floor').insertBefore(sh,gb);
document.addEventListener('pointerdown',function(e){if(e.target.closest('button,input,textarea,.note,#gb'))return;tgt=e.clientX-W/2;state='walk';until=performance.now()+6000;burst(e.clientX,e.clientY,6,'#ffe3a0')});
var x=40,dir=1,state='stand',until=0,frame=0,ft=0,last=performance.now(),W=0;
function pick(now){var h=new Date().getHours();
 if(h>=22||h<6){state='sleep';until=now+20000;return}
 var r=Math.random();if(mood==='rain'&&r<.6){state='sit';until=now+7000+Math.random()*6000}
 else if(r<.35){state='stand';until=now+1800+Math.random()*2500}
 else{state='walk';dir=Math.random()<.5?-1:1;until=now+3000+Math.random()*4000}}
gb.onclick=function(e){e.stopPropagation();var r=gb.getBoundingClientRect();burst(r.left+r.width/2,r.top+20,16,'#ff7aa2',true);sfx('poke');say(POKE[Math.floor(Math.random()*POKE.length)]);if(!calm&&gb.animate)gb.animate([{translate:'0 0'},{translate:'0 -22px'},{translate:'0 0'}],{duration:380,easing:'cubic-bezier(.32,.72,0,1)'})};
function tick(now){var dt=Math.min(.05,(now-last)/1000);last=now;W=gb.offsetWidth||90;
 if(now>until)pick(now);
 var img='stand';
 if(state==='walk'){if(tgt!==null){dir=tgt>x?1:-1;if(Math.abs(tgt-x)<6){tgt=null;state='stand';until=now+1500}}x+=dir*(tgt!==null?110:46)*dt;if(x<0){x=0;dir=1}if(x>innerWidth-W){x=innerWidth-W;dir=-1}ft+=dt;if(ft>.11){ft=0;frame=(frame+1)%8}img='walk'+(frame+1)}
 else if(state==='sit')img='sit';else if(state==='sleep')img='sleep';
 var src='img/'+img+'.png';if(gb.getAttribute('src')!==src)gb.setAttribute('src',src);
 var tt=now/1000,by=state==='walk'?-Math.abs(Math.sin(tt*9))*5:0,br=state==='walk'?1:1+Math.sin(tt*(state==='sleep'?1.2:2.4))*(state==='sleep'?.025:.018);
 gb.style.transform='translate('+x.toFixed(1)+'px,'+by.toFixed(1)+'px) scale('+(state==='walk'&&dir<0?-1:1)+','+br.toFixed(3)+')';sh.style.transform='translateX('+(x+W/2-35).toFixed(1)+'px) scaleX('+(1+by*.02).toFixed(2)+')';
 if(state==='sleep'&&Math.random()<dt*.9)burst(x+W*.7,innerHeight-110,1,'#cfc6ff',false,'z');
 if(!bubble.hidden)bubble.style.left=Math.max(6,Math.min(innerWidth-230,x))+'px';
 requestAnimationFrame(tick)}

/* ---------- ambient: dust in the light, rain, stars, little bursts ---------- */
var fx=$('#fx'),g=fx.getContext('2d'),FW=0,FH=0,PT=[],MO=[],ST=[];
function fit(){var d=Math.min(2,devicePixelRatio||1);FW=innerWidth;FH=innerHeight;fx.width=FW*d;fx.height=FH*d;g.setTransform(d,0,0,d,0,0);MO=[];for(var i=0;i<26;i++)MO.push({x:Math.random()*FW,y:Math.random()*FH,r:1+Math.random()*2.2,s:4+Math.random()*9,p:Math.random()*6});ST=[];for(var j=0;j<70;j++)ST.push({x:Math.random()*FW,y:Math.random()*FH*.8,r:.6+Math.random()*1.4,p:Math.random()*6})}
addEventListener('resize',fit);fit();
function burst(x,y,n,col,hearts,ch){if(calm)return;for(var i=0;i<n;i++){var a=Math.random()*6.283,s=40+Math.random()*130;PT.push({x:x,y:y,vx:Math.cos(a)*s,vy:Math.sin(a)*s-60,l:1,c:col,h:hearts,z:ch})}}
var RD=[];function phase(){var h=new Date().getHours(),c=h>=21||h<5?'night':h<7?'dawn':h>=17?'dusk':'';document.body.className=c}
function amb(now){var dt=.016,t=now/1000,nt=document.body.classList.contains('night');g.clearRect(0,0,FW,FH);
 if(nt)ST.forEach(function(s){g.globalAlpha=.3+.5*Math.sin(t*1.3+s.p)**2;g.fillStyle='#fff';g.fillRect(s.x,s.y,s.r,s.r)});
 else{var gr=g.createLinearGradient(FW*.1,0,FW*.7,FH*.8);gr.addColorStop(0,'rgba(255,246,214,.55)');gr.addColorStop(.5,'rgba(255,246,214,.12)');gr.addColorStop(1,'rgba(255,246,214,0)');g.globalAlpha=.7+.3*Math.sin(t*.25);g.fillStyle=gr;g.beginPath();g.moveTo(FW*.05,0);g.lineTo(FW*.4,0);g.lineTo(FW*.95,FH);g.lineTo(FW*.45,FH);g.fill()}
 if(!calm){g.fillStyle=nt?'#cfc6ff':'#fffbe8';MO.forEach(function(m){m.y-=m.s*dt;m.x+=Math.sin(t*.6+m.p)*.3;if(m.y<-5){m.y=FH+5;m.x=Math.random()*FW}g.globalAlpha=(.25+.25*Math.sin(t+m.p))*(nt?.8:1);g.beginPath();g.arc(m.x,m.y,m.r,0,7);g.fill()});
  if(mood==='rain'){if(RD.length<90)RD.push({x:Math.random()*FW,y:-10,v:520+Math.random()*260});g.strokeStyle=nt?'#9fb4ff':'#5a86a8';g.lineWidth=1.4;g.globalAlpha=.45;g.beginPath();for(var i=RD.length-1;i>=0;i--){var r=RD[i];r.y+=r.v*dt;r.x-=r.v*dt*.18;if(r.y>FH){RD.splice(i,1);continue}g.moveTo(r.x,r.y);g.lineTo(r.x+2.5,r.y-13)}g.stroke()}}
 for(var k=PT.length-1;k>=0;k--){var p=PT[k];p.vy+=260*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.l-=dt*1.1;if(p.l<=0){PT.splice(k,1);continue}g.globalAlpha=p.l;g.fillStyle=p.c;
  if(p.z){g.font='600 16px Fredoka,sans-serif';g.fillText('z',p.x,p.y)}else if(p.h){g.save();g.translate(p.x,p.y);g.scale(p.l*.6+.4,p.l*.6+.4);g.beginPath();g.moveTo(0,4);g.bezierCurveTo(-9,-4,-4,-11,0,-5);g.bezierCurveTo(4,-11,9,-4,0,4);g.fill();g.restore()}else{g.beginPath();g.arc(p.x,p.y,3.2*p.l+.8,0,7);g.fill()}}
 g.globalAlpha=1;requestAnimationFrame(amb)}
phase();setInterval(phase,60000);requestAnimationFrame(amb);
notes();water();weather();requestAnimationFrame(tick);
})();
