/* Lambda Function URL yahan paste karo */
const AWS_API='';
const $=s=>document.querySelector(s);
const store={get(k,d){try{const v=localStorage.getItem(k);return v?JSON.parse(v):d}catch(e){return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};
let pin=store.get('pin','1234');
let cts=store.get('cts',[{n:'',p:''},{n:'',p:''},{n:'',p:''}]);
function toast(t){const e=$('#toast');e.textContent=t;e.classList.remove('hide');clearTimeout(toast.t);toast.t=setTimeout(()=>e.classList.add('hide'),3200)}

/* calculator lock */
let buf='';
['C','(',')','÷','7','8','9','×','4','5','6','−','1','2','3','+','0','.','⌫','='].forEach(k=>{
  const b=document.createElement('button');b.textContent=k;b.setAttribute('aria-label',k);
  if('÷×−+'.includes(k))b.className='op';if(k==='=')b.className='eq';
  b.onclick=()=>press(k);$('#pad').appendChild(b)});
function press(k){
  const d=$('#disp');
  if(k==='C')buf='';
  else if(k==='⌫')buf=buf.slice(0,-1);
  else if(k==='='){
    intruder(buf);if(buf===pin){buf='';d.textContent='0';$('#lock').classList.add('hide');$('#app').classList.remove('hide');startLoc();return}
    const e=buf.replace(/÷/g,'/').replace(/×/g,'*').replace(/−/g,'-');
    if(e&&/^[\d+\-*/.() ]+$/.test(e)){try{buf=String(+(+Function('return '+e)()).toFixed(8))}catch(x){buf='';d.textContent='Error';return}}else buf='';
  }else buf+=k;
  d.textContent=buf||'0';
}
$('#lockbtn').onclick=()=>{stopAll();$('#app').classList.add('hide');$('#lock').classList.remove('hide')};

/* tabs */
document.querySelectorAll('nav button').forEach(b=>b.onclick=()=>{
  document.querySelectorAll('nav button').forEach(x=>x.classList.toggle('on',x===b));
  ['home','tools','map','cyber','vault','set'].forEach(v=>$('#v-'+v).classList.toggle('hide',v!==b.dataset.v));if(b.dataset.v==='map')showMap()});

/* settings */
function renderSet(){
  $('#cts').innerHTML=cts.map((c,i)=>`<div class="two"><input data-i="${i}" data-f="n" placeholder="Naam" value="${c.n.replace(/"/g,'&quot;')}" aria-label="Contact ${i+1} name"><input data-i="${i}" data-f="p" inputmode="tel" placeholder="Mobile number" value="${c.p.replace(/"/g,'&quot;')}" aria-label="Contact ${i+1} number"></div>`).join('');
  $('#pin').value=pin}
renderSet();
$('#save').onclick=()=>{
  document.querySelectorAll('#cts input').forEach(i=>cts[+i.dataset.i][i.dataset.f]=i.value.trim());
  const p=$('#pin').value.trim();
  if(!/^\d{4,8}$/.test(p)){toast('PIN 4 se 8 digit ka hona chahiye');return}
  pin=p;store.set('pin',pin);store.set('cts',cts);toast('Save ho gaya')};

/* SOS */
let loc=null,locErr='',wid=null;
function locUi(){const s=$('#locs'),b=$('#locb');if(!s)return;
  if(loc){s.textContent=`Mil gayi (+-${Math.round(loc.accuracy||0)} m)`;b.textContent='On';b.classList.add('on')}
  else{s.textContent=locErr==='blocked'?'Preview me block hai, hosted link kholo':locErr==='denied'?'Permission band hai':locErr==='unsupported'?'Is browser me nahi hai':locErr==='fail'?'Abhi nahi mil rahi':'Allow dabao';b.textContent='Allow';b.classList.remove('on')}
  try{drawMap()}catch(e){}}
function startLoc(){
  if(geoBlocked()){locErr='blocked';locUi();return}
  if(!navigator.geolocation){locErr='unsupported';locUi();return}
  try{if(wid!==null)navigator.geolocation.clearWatch(wid);
    wid=navigator.geolocation.watchPosition(p=>{loc=p.coords;locErr='';locUi()},e=>{locErr=e.code===1?'denied':'fail';locUi()},{enableHighAccuracy:false,maximumAge:20000,timeout:20000})}catch(e){locErr='fail';locUi()}}
function getLoc(){return new Promise(r=>{
  if(loc)return r(loc);if(!navigator.geolocation||geoBlocked()){locErr=geoBlocked()?'blocked':'unsupported';locUi();return r(null)}
  const ok=p=>{loc=p.coords;locErr='';locUi();r(loc)};
  navigator.geolocation.getCurrentPosition(ok,e=>{if(e.code===1){locErr='denied';locUi();r(null);return}
    navigator.geolocation.getCurrentPosition(ok,e2=>{locErr=e2.code===1?'denied':'fail';locUi();r(null)},{enableHighAccuracy:true,timeout:15000,maximumAge:0})},{enableHighAccuracy:false,timeout:8000,maximumAge:60000})})}
function geoBlocked(){try{return !!(document.permissionsPolicy&&!document.permissionsPolicy.allowsFeature('geolocation'))}catch(e){return false}}
function locHelp(){return (locErr==='blocked'?'Is preview ke andar browser location block karta hai. Page ko seedha Chrome ki nayi tab me (hosted link) kholo.':locErr==='denied'?'Location permission band hai. Browser ki site settings me Location allow karo, phir "Location dobara lo" dabao.':'Location nahi mili. GPS on karke "Location dobara lo" dabao.')+(window.top!==window.self&&locErr!=='blocked'?' Preview ke andar block ho sakti hai, hosted link me kholo.':'')+' Ya neeche apna area likhkar bhej sakte ho:'}
let sosOpen=false,lastMsg='';
let lastReason='SOS button',manualLoc='';
async function sos(reason){lastReason=reason;
  if(sosOpen)return;sosOpen=true;
  $('#sos').classList.remove('hide');$('#sst').textContent='Location le rahe hain...';$('#smsg').textContent='';$('#slist').innerHTML='';
  try{navigator.vibrate&&navigator.vibrate([300,100,300])}catch(e){}
  const l=await getLoc();
  const link=l?`https://maps.google.com/?q=${l.latitude},${l.longitude}`:'(location nahi mili, kripya call karein)';
  lastMsg=l?`HELP! Mujhe madad chahiye (${reason}). Meri location: ${link} (+-${Math.round(l.accuracy||0)} m, ${new Date().toLocaleTimeString()}) - Saheli AI`:`HELP! Mujhe madad chahiye (${reason}). Meri location abhi nahi mil rahi${manualLoc?`, main yahan hoon: ${manualLoc} (https://maps.google.com/?q=${encodeURIComponent(manualLoc)})`:''}, mujhe turant call karo. - Saheli AI`;
  lastMsg+=trackStart(reason);
  $('#smcard').classList.toggle('hide',!!l);
  $('#sst').textContent=l?'Location mil gayi. Neeche se contacts ko bhejo:':locHelp();
  $('#smsg').textContent=lastMsg;
  const list=cts.filter(c=>c.p&&ok.includes(c.p));
  $('#slist').innerHTML=list.length?list.map(c=>{let n=c.p.replace(/\D/g,'');if(n.length===10)n='91'+n;
    return `<div class="card"><b>${c.n||c.p}</b><div><a class="b grn" target="_blank" rel="noopener" href="https://wa.me/${n}?text=${encodeURIComponent(lastMsg)}">WhatsApp</a><a class="b alt" href="sms:+${n}?body=${encodeURIComponent(lastMsg)}">SMS</a></div></div>`}).join(''):'<div class="card mu">Sehmati wala koi contact nahi hai. Settings me contacts jodo aur sehmati tick karo. Tab tak Share / copy use karo.</div>';
}
$('#sosbtn').onclick=()=>sos('SOS button');
$('#sclose').onclick=()=>{sosOpen=false;$('#sos').classList.add('hide')};
$('#sretry').onclick=()=>{sosOpen=false;loc=null;startLoc();realSos(lastReason)};
$('#smset').onclick=()=>{manualLoc=$('#smanual').value.trim();sosOpen=false;realSos(lastReason)};
$('#sshare').onclick=async()=>{try{if(navigator.share){await navigator.share({text:lastMsg})}else{await navigator.clipboard.writeText(lastMsg);toast('Message copy ho gaya')}}catch(e){toast('Share nahi ho paya')}};

/* shake */
let shakeOn=false,hits=[],lastHit=0;
function onMotion(e){const a=e.accelerationIncludingGravity;if(!a)return;const m=Math.hypot(a.x||0,a.y||0,a.z||0),n=Date.now();
  if(m>24&&n-lastHit>250){lastHit=n;hits=hits.filter(t=>n-t<2000);hits.push(n);if(hits.length>=3){hits=[];sos('shake')}}}
$('#shk').onclick=async()=>{
  if(shakeOn){removeEventListener('devicemotion',onMotion);shakeOn=false;setSw('#shk',false);return}
  if(typeof DeviceMotionEvent==='undefined'){toast('Ye device shake sensor support nahi karta');return}
  try{if(DeviceMotionEvent.requestPermission&&(await DeviceMotionEvent.requestPermission())!=='granted'){toast('Permission nahi mili');return}}catch(e){toast('Permission nahi mili');return}
  addEventListener('devicemotion',onMotion);shakeOn=true;setSw('#shk',true);toast('Shake trigger on. Phone 3 baar hilao.')};
function setSw(s,on){const e=$(s);e.classList.toggle('on',on);e.textContent=on?'On':'Off'}

/* voice */
let rec=null,voiceOn=false;
$('#vc').onclick=()=>{
  const SR=window.SpeechRecognition||window.webkitSpeechRecognition;
  if(!SR){toast('Voice ke liye Chrome (Android) use karo');return}
  if(voiceOn){voiceOn=false;try{rec.stop()}catch(e){}setSw('#vc',false);$('#heard').textContent='';return}
  rec=new SR();rec.lang='hi-IN';rec.continuous=true;rec.interimResults=true;
  rec.onresult=e=>{const t=[...e.results].slice(e.resultIndex).map(r=>r[0].transcript).join(' ').toLowerCase();
    $('#heard').textContent='Suna: '+t;
    if(/saheli bachao|सहेली बचाओ|bachao|बचाओ|बचाव/.test(t))sos('voice safe word')};
  rec.onend=()=>{if(voiceOn)try{rec.start()}catch(e){}};
  rec.onerror=e=>{if(e.error==='not-allowed'||e.error==='service-not-allowed'){voiceOn=false;setSw('#vc',false);toast('Mic permission chahiye')}};
  try{rec.start();voiceOn=true;setSw('#vc',true);$('#heard').textContent='Sun rahi hoon...'}catch(e){toast('Voice shuru nahi ho paya')}};

/* fake call */
let ring=null,ctx=null,callT=null,callI=null;
function startRing(){try{ctx=ctx||new (window.AudioContext||window.webkitAudioContext)();
  const beep=()=>{const o=ctx.createOscillator(),g=ctx.createGain();o.frequency.value=480;g.gain.value=.15;o.connect(g);g.connect(ctx.destination);o.start();o.stop(ctx.currentTime+.8);navigator.vibrate&&navigator.vibrate([600,300])};
  beep();ring=setInterval(beep,2000)}catch(e){}}
function stopRing(){clearInterval(ring);ring=null;try{navigator.vibrate&&navigator.vibrate(0)}catch(e){}}
$('#fcgo').onclick=()=>{
  const s=+$('#fcd').value;try{ctx=ctx||new (window.AudioContext||window.webkitAudioContext)()}catch(e){}
  $('#fcs').textContent=s?`${s} sec me call aayega...`:'';
  clearTimeout(callT);callT=setTimeout(()=>{$('#fcs').textContent='';$('#cname').textContent=$('#fcn').value||'Mummy';$('.av').textContent=($('#fcn').value||'M')[0].toUpperCase();$('#cst').textContent='Incoming call...';$('#cacc').classList.remove('hide');$('#call').classList.remove('hide');startRing()},s*1000)};
$('#cacc').onclick=()=>{stopRing();$('#cacc').classList.add('hide');let t=0;$('#cst').textContent='00:00';clearInterval(callI);callI=setInterval(()=>{t++;$('#cst').textContent=String(Math.floor(t/60)).padStart(2,'0')+':'+String(t%60).padStart(2,'0')},1000)};
$('#cdec').onclick=()=>{stopRing();clearInterval(callI);$('#call').classList.add('hide')};

/* check-in */
let ciEnd=store.get('ci',0),ciI=null;
function ciTick(){const left=Math.round((ciEnd-Date.now())/1000);
  if(left<=0){ciStop();sos('check-in miss ho gaya');return}
  $('#cit').textContent=String(Math.floor(left/60)).padStart(2,'0')+':'+String(left%60).padStart(2,'0')}
function ciStart(){$('#cis').classList.add('hide');$('#cir').classList.remove('hide');ciTick();clearInterval(ciI);ciI=setInterval(ciTick,1000)}
function ciStop(){clearInterval(ciI);ciEnd=0;store.set('ci',0);$('#cis').classList.remove('hide');$('#cir').classList.add('hide')}
$('#cigo').onclick=()=>{const m=Math.max(1,Math.min(240,+$('#cim').value||20));ciEnd=Date.now()+m*60000;store.set('ci',ciEnd);ciStart();toast(`${m} minute ka timer chalu`)};
$('#cidone').onclick=()=>{ciStop();toast('Accha hai, safe pahunchne ki khabar mili')};
if(ciEnd>Date.now())ciStart();else if(ciEnd)store.set('ci',0);

/* photo risk check */
$('#pf').onchange=async e=>{
  const f=e.target.files[0];if(!f)return;
  const pv=$('#pv');pv.src=URL.createObjectURL(f);pv.classList.remove('hide');
  const txt=new TextDecoder('latin1').decode(new Uint8Array(await f.slice(0,300000).arrayBuffer())),low=txt.toLowerCase();
  const tools=['Photoshop','Adobe','GIMP','Snapseed','Facetune','FaceApp','Lightroom','Canva','Midjourney','Stable Diffusion','DALL','Firefly','PicsArt','Remini','Meitu'];
  const found=tools.filter(t=>low.includes(t.toLowerCase()));
  const hasExif=txt.includes('Exif');
  const cam=/(canon|nikon|samsung|apple|xiaomi|vivo|oppo|realme|google|sony|motorola|oneplus)/i.test(txt);
  let lvl,pct,col,why=[];
  if(found.length){lvl='High';pct=80;col='var(--co)';why.push('Metadata me editing ya AI tool ke nishaan mile: '+found.join(', '))}
  else if(!hasExif){lvl='Medium';pct=50;col='#E59A00';why.push('Camera metadata maujood nahi hai. WhatsApp ya Instagram bhi ise hata dete hain, to ye pakka sabut nahi.')}
  else if(cam){lvl='Low';pct=20;col='var(--te)';why.push('Camera ki original metadata mili, editing tool ka koi nishaan nahi.')}
  else{lvl='Medium';pct=45;col='#E59A00';why.push('Metadata mili, lekin camera ki pehchan saaf nahi.')}
  $('#pr').innerHTML=`<h3 style="margin:12px 0 0">Risk indicator: ${{High:'Zyada',Medium:'Madhyam',Low:'Kam'}[lvl]} risk</h3><div class="bar"><i style="width:${pct}%;background:${col}"></i></div><ul>${why.map(w=>`<li>${w}</li>`).join('')}</ul><p class="mu">Ye sirf ek sanket hai, asli deepfake detector nahi. Shak ho to screenshot save karke 1930 par report karo.</p>`};

$('#locb').onclick=startLoc;

/* safe route map */
const TY={dark:{l:'Andhera',c:'#8a6d00',w:-2,k:'A'},unsafe:{l:'Unsafe',c:'#E8366B',w:-4,k:'!'},safe:{l:'Safe',c:'#12A594',w:2,k:'S'},shop:{l:'Dukaan/bheed',c:'#2F6FE0',w:2,k:'D'},police:{l:'Police/hospital',c:'#5B3FD0',w:3,k:'P'}};
let reps=store.get('rep',[]),mode='dest',dest=null;
const cv=$('#cv'),g=cv.getContext('2d'),MPP=1.5;
const ctr=()=>loc?{lat:loc.latitude,lng:loc.longitude}:{lat:26.4499,lng:80.3319};
const kx=c=>111320*Math.cos(c.lat*Math.PI/180);
function toXY(p){const c=ctr();return{x:cv.width/2+(p.lng-c.lng)*kx(c)/MPP,y:cv.height/2-(p.lat-c.lat)*110540/MPP}}
function toLL(x,y){const c=ctr();return{lat:c.lat-(y-cv.height/2)*MPP/110540,lng:c.lng+(x-cv.width/2)*MPP/kx(c)}}
function mt(p){const c=ctr();return{x:(p.lng-c.lng)*kx(c),y:(p.lat-c.lat)*110540}}
function dseg(px,py,ax,ay,bx,by){const dx=bx-ax,dy=by-ay,l=dx*dx+dy*dy;let t=l?((px-ax)*dx+(py-ay)*dy)/l:0;t=Math.max(0,Math.min(1,t));return Math.hypot(px-ax-t*dx,py-ay-t*dy)}
function score(){if(!dest)return null;const b=mt(dest);let s=60;const cnt={};
  reps.forEach(r=>{const q=mt(r);if(dseg(q.x,q.y,0,0,b.x,b.y)<=60){s+=TY[r.t].w*5;cnt[r.t]=(cnt[r.t]||0)+1}});
  return{s:Math.max(5,Math.min(99,s)),cnt,d:Math.round(Math.hypot(b.x,b.y))}}
let map=null;
function drawMap(){if(map){drawLeaf();return}
  const css=n=>getComputedStyle(document.documentElement).getPropertyValue(n).trim(),W=cv.width,sc=score();
  g.fillStyle=css('--bg')||'#fff';g.fillRect(0,0,W,W);g.strokeStyle=css('--bd');g.fillStyle=css('--mu');g.lineWidth=2;g.font='20px sans-serif';g.textAlign='left';
  [100,250,400].forEach(m=>{g.beginPath();g.arc(W/2,W/2,m/MPP,0,7);g.stroke();g.fillText(m+' m',W/2+4,W/2-m/MPP-4)});
  const col=sc?(sc.s>=70?'#12A594':sc.s>=45?'#E59A00':'#E8366B'):'#999';
  if(dest){const b=toXY(dest);g.strokeStyle=col;g.lineWidth=7;g.setLineDash([14,10]);g.beginPath();g.moveTo(W/2,W/2);g.lineTo(b.x,b.y);g.stroke();g.setLineDash([])}
  g.textAlign='center';g.font='bold 18px sans-serif';
  reps.forEach(r=>{const p=toXY(r);g.fillStyle=TY[r.t].c;g.beginPath();g.arc(p.x,p.y,15,0,7);g.fill();g.fillStyle='#fff';g.fillText(TY[r.t].k,p.x,p.y+6)});
  if(dest){const p=toXY(dest);g.fillStyle=css('--tx');g.beginPath();g.arc(p.x,p.y,15,0,7);g.fill();g.fillStyle=css('--bg');g.fillText('Go',p.x,p.y+6)}
  g.fillStyle='#2563EB';g.strokeStyle='#fff';g.lineWidth=4;g.beginPath();g.arc(W/2,W/2,11,0,7);g.fill();g.stroke();
  if(!loc){g.fillStyle=css('--mu');g.font='20px sans-serif';g.fillText('Demo centre (Kanpur). Home me Location allow karo.',W/2,W-14)}
  const c=ctr();
  $('#mres').innerHTML=sc?`<h3 style="margin:8px 0 0">Route safety: ${sc.s}/100 (${sc.s>=70?'Safe':sc.s>=45?'Theek':'Risky'})</h3><div class="bar"><i style="width:${sc.s}%;background:${col}"></i></div><div>Doori ~${sc.d} m. Raaste ke 60 m ke andar: ${Object.entries(sc.cnt).map(([k,v])=>v+' '+TY[k].l).join(', ')||'koi report nahi'}.</div><a class="b grn" target="_blank" rel="noopener" href="https://www.google.com/maps/dir/?api=1&origin=${c.lat},${c.lng}&destination=${dest.lat},${dest.lng}&travelmode=walking">Google Maps me chalo</a>`:'Destination chuno: map par tap karo.'}
cv.onclick=e=>{const r=cv.getBoundingClientRect(),p=toLL((e.clientX-r.left)*cv.width/r.width,(e.clientY-r.top)*cv.height/r.height);
  if(mode==='dest')dest=p;else{reps.push({lat:p.lat,lng:p.lng,t:mode,ts:Date.now()});store.set('rep',reps)}drawMap()};
$('#chips').onclick=e=>{const b=e.target.closest('button');if(!b)return;mode=b.dataset.m;[...$('#chips').children].forEach(x=>x.classList.toggle('on',x===b))};
$('#mdemo').onclick=()=>{const c=ctr(),k=kx(c);
  [[-120,80,'dark'],[60,140,'safe'],[150,60,'shop'],[-60,-150,'unsafe'],[200,-100,'police'],[80,60,'shop'],[-30,20,'safe'],[110,-30,'dark'],[-170,-60,'police'],[170,120,'safe']].forEach(([x,y,t])=>reps.push({lat:c.lat+y/110540,lng:c.lng+x/k,t,ts:Date.now()}));
  dest={lat:c.lat+170/110540,lng:c.lng+240/k};store.set('rep',reps);drawMap()};
$('#mclr').onclick=()=>{reps=[];dest=null;store.set('rep',reps);drawMap()};

/* live street map (Leaflet + OpenStreetMap) */
let lyr=null,follow=true,rt=null,rtk='';
const ic=(c,k)=>L.divIcon({className:'',html:`<div style="width:28px;height:28px;border-radius:50%;background:${c};color:#fff;font:700 13px/24px sans-serif;text-align:center;border:2px solid #fff">${k}</div>`,iconSize:[28,28],iconAnchor:[14,14]});
function score(){if(!dest)return null;
  const pts=(rt&&rtk===dest.lat+','+dest.lng?rt:[[ctr().lat,ctr().lng],[dest.lat,dest.lng]]).map(q=>mt({lat:q[0],lng:q[1]}));
  let s=60,d=0;const cnt={};
  for(let i=1;i<pts.length;i++)d+=Math.hypot(pts[i].x-pts[i-1].x,pts[i].y-pts[i-1].y);
  reps.forEach(r=>{const q=mt(r);let m=1e9;for(let i=1;i<pts.length;i++)m=Math.min(m,dseg(q.x,q.y,pts[i-1].x,pts[i-1].y,pts[i].x,pts[i].y));if(m<=60){s+=TY[r.t].w*5;cnt[r.t]=(cnt[r.t]||0)+1}});
  return{s:Math.max(5,Math.min(99,s)),cnt,d:Math.round(d)}}
async function fetchRoute(){
  if(!dest)return;const c=ctr(),k=dest.lat+','+dest.lng;
  try{const ac=new AbortController();setTimeout(()=>ac.abort(),6000);
    const j=await (await fetch(`https://router.project-osrm.org/route/v1/foot/${c.lng},${c.lat};${dest.lng},${dest.lat}?overview=full&geometries=geojson`,{signal:ac.signal})).json();
    if(j.routes&&j.routes[0]){rt=j.routes[0].geometry.coordinates.map(q=>[q[1],q[0]]);rtk=k}}catch(e){}
  drawMap()}
function tapAt(p){if(mode==='dest'){dest=p;rt=null;drawMap();fetchRoute()}else{reps.push({lat:p.lat,lng:p.lng,t:mode,ts:Date.now()});store.set('rep',reps);drawMap()}}
function showMap(){
  if(!map&&window.L){
    $('#lm').classList.remove('hide');cv.classList.add('hide');
    const c=ctr();map=L.map('lm',{zoomAnimation:false,fadeAnimation:false,markerZoomAnimation:false}).setView([c.lat,c.lng],loc?17:14);
    const tl=L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:19,attribution:'© OpenStreetMap'}).addTo(map);
    let er=0;tl.on('tileerror',()=>{if(++er>=3)$('#mnote').classList.remove('hide')});tl.on('tileload',()=>$('#mnote').classList.add('hide'));
    lyr=L.layerGroup().addTo(map);
    map.on('click',e=>tapAt({lat:e.latlng.lat,lng:e.latlng.lng}));map.on('dragstart',()=>{follow=false});
  }
  if(map)setTimeout(()=>{map.invalidateSize();drawMap()},60);else drawMap()}
function drawLeaf(){
  lyr.clearLayers();const sc=score(),col=sc?(sc.s>=70?'#12A594':sc.s>=45?'#E59A00':'#E8366B'):'#999';
  reps.forEach(r=>L.marker([r.lat,r.lng],{icon:ic(TY[r.t].c,TY[r.t].k)}).addTo(lyr));
  if(dest){const pts=rt&&rtk===dest.lat+','+dest.lng?rt:[[ctr().lat,ctr().lng],[dest.lat,dest.lng]];
    L.polyline(pts,{color:col,weight:6,dashArray:pts.length>2?null:'10 8'}).addTo(lyr);L.marker([dest.lat,dest.lng],{icon:ic('#222','Go')}).addTo(lyr)}
  if(loc){const ll=[loc.latitude,loc.longitude];
    L.circle(ll,{radius:loc.accuracy||20,color:'#2563EB',weight:1,fillOpacity:.12}).addTo(lyr);
    L.circleMarker(ll,{radius:8,color:'#fff',weight:3,fillColor:'#2563EB',fillOpacity:1}).addTo(lyr);
    if(follow)map.setView(ll,Math.max(map.getZoom(),16))}
  const c=ctr();
  $('#mres').innerHTML=sc?`<h3 style="margin:8px 0 0">Route safety: ${sc.s}/100 (${sc.s>=70?'Safe':sc.s>=45?'Theek':'Risky'})</h3><div class="bar"><i style="width:${sc.s}%;background:${col}"></i></div><div>Doori ~${sc.d} m${rt&&rtk===dest.lat+','+dest.lng?' (road route)':' (seedhi line)'}. Raaste ke 60 m ke andar: ${Object.entries(sc.cnt).map(([k,v])=>v+' '+TY[k].l).join(', ')||'koi report nahi'}.</div><a class="b grn" target="_blank" rel="noopener" href="https://www.google.com/maps/dir/?api=1&origin=${c.lat},${c.lng}&destination=${dest.lat},${dest.lng}&travelmode=walking">Google Maps me chalo</a>`:'Destination chuno: map par tap karo. Live location par blue dot apne aap chalta rahega.'}
$('#mme').onclick=()=>{follow=true;if(!loc){startLoc();toast('Location allow karo');return}drawMap()};

/* family code word */
$('#cw').value=store.get('cw','');$('#cws').onclick=()=>{store.set('cw',$('#cw').value.trim());toast('Code word save ho gaya')};

/* evidence vault (AES-GCM, key from passcode) */
let vk=null,db=null;const enc=new TextEncoder(),esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
async function idb(){if(db)return db;return db=await new Promise((res,rej)=>{const r=indexedDB.open('saheli',1);r.onupgradeneeded=()=>r.result.createObjectStore('v',{keyPath:'id'});r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error)})}
async function idbAll(){const d=await idb();return new Promise((res,rej)=>{const q=d.transaction('v').objectStore('v').getAll();q.onsuccess=()=>res(q.result);q.onerror=()=>rej(q.error)})}
async function idbDel(id){const d=await idb();return new Promise((res,rej)=>{const t=d.transaction('v','readwrite');t.objectStore('v').delete(id);t.oncomplete=res;t.onerror=()=>rej(t.error)})}
async function derive(p,salt){const k=await crypto.subtle.importKey('raw',enc.encode(p),'PBKDF2',false,['deriveKey']);return crypto.subtle.deriveKey({name:'PBKDF2',salt,iterations:150000,hash:'SHA-256'},k,{name:'AES-GCM',length:256},false,['encrypt','decrypt'])}
$('#vu').onclick=async()=>{
  if(!window.crypto||!crypto.subtle||!window.indexedDB){toast('Is browser me vault support nahi hai');return}
  const p=$('#vp').value;if(p.length<4){toast('Passcode kam se kam 4 akshar ka rakho');return}
  let salt=store.get('salt',null);if(!salt){salt=Array.from(crypto.getRandomValues(new Uint8Array(16)));store.set('salt',salt)}
  const k=await derive(p,new Uint8Array(salt)),chk=store.get('chk',null);
  try{if(chk){const o=await crypto.subtle.decrypt({name:'AES-GCM',iv:new Uint8Array(chk.iv)},k,new Uint8Array(chk.ct));if(new TextDecoder().decode(o)!=='ok')throw 0}
    else{const iv=crypto.getRandomValues(new Uint8Array(12)),ct=await crypto.subtle.encrypt({name:'AES-GCM',iv},k,enc.encode('ok'));store.set('chk',{iv:Array.from(iv),ct:Array.from(new Uint8Array(ct))})}}
  catch(e){toast('Passcode galat hai');return}
  vk=k;$('#vp').value='';$('#vl').classList.add('hide');$('#vo').classList.remove('hide');vlist()};
function lockVault(){vk=null;$('#vl').classList.remove('hide');$('#vo').classList.add('hide');$('#vview').innerHTML=''}
$('#vlk').onclick=lockVault;
async function vlist(){try{const it=(await idbAll()).sort((a,b)=>b.ts-a.ts);
  $('#vlist').innerHTML=it.length?it.map(i=>`<div class="vi"><div><b>${esc(i.name)}</b><div class="mu">${new Date(i.ts).toLocaleString()}</div></div><div><button class="b alt" data-o="${i.id}">Kholo</button><button class="b alt" data-d="${i.id}">Hatao</button></div></div>`).join(''):'<p class="mu">Abhi kuch save nahi hai.</p>'}catch(e){$('#vlist').textContent='Storage use nahi ho paya.'}}
async function saveItem(name,type,buf){
  if(!vk){toast('Pehle vault kholo');return}if(buf.byteLength>8e6){toast('File 8 MB se choti rakho');return}
  try{const iv=crypto.getRandomValues(new Uint8Array(12)),ct=await crypto.subtle.encrypt({name:'AES-GCM',iv},vk,buf),d=await idb();
    await new Promise((res,rej)=>{const t=d.transaction('v','readwrite');t.objectStore('v').put({id:Date.now()+'-'+Math.random().toString(36).slice(2),ts:Date.now(),name,type,iv,ct});t.oncomplete=res;t.onerror=()=>rej(t.error)});
    toast('Encrypt karke save ho gaya');vlist()}catch(e){toast('Save nahi ho paya')}}
$('#vns').onclick=async()=>{const t=$('#vn').value.trim();if(!t){toast('Pehle note likho');return}await saveItem('Note '+new Date().toLocaleString(),'text/plain',enc.encode(t).buffer);$('#vn').value=''};
$('#vf').onchange=async e=>{const f=e.target.files[0];if(!f)return;await saveItem(f.name,f.type||'application/octet-stream',await f.arrayBuffer());e.target.value=''};
let mr=null;
$('#vrec').onclick=async()=>{
  if(mr){mr.stop();return}
  try{const s=await navigator.mediaDevices.getUserMedia({audio:true}),ch=[];mr=new MediaRecorder(s);
    mr.ondataavailable=e=>ch.push(e.data);
    mr.onstop=async()=>{s.getTracks().forEach(t=>t.stop());const b=new Blob(ch,{type:mr.mimeType||'audio/webm'});mr=null;$('#vrec').textContent='Audio record karo';await saveItem('Audio '+new Date().toLocaleString(),b.type,await b.arrayBuffer())};
    mr.start();$('#vrec').textContent='Stop karo aur save karo'}catch(e){mr=null;toast('Mic permission nahi mili')}};
$('#vlist').onclick=async e=>{const b=e.target.closest('button');if(!b)return;
  if(b.dataset.d){await idbDel(b.dataset.d);$('#vview').innerHTML='';vlist();return}
  const it=(await idbAll()).find(x=>x.id===b.dataset.o);if(!it||!vk)return;
  try{const buf=await crypto.subtle.decrypt({name:'AES-GCM',iv:it.iv},vk,it.ct),u=URL.createObjectURL(new Blob([buf],{type:it.type})),v=$('#vview'),t=it.type;
    v.innerHTML=t.startsWith('image')?`<img src="${u}" alt="Saved proof" style="max-width:100%">`:t.startsWith('audio')?`<audio controls src="${u}" style="width:100%"></audio>`:t.startsWith('video')?`<video controls src="${u}" style="width:100%"></video>`:t==='text/plain'?'<pre style="white-space:pre-wrap"></pre>':'<p class="mu">Is file ka preview nahi hai.</p>';
    if(t==='text/plain')v.firstChild.textContent=new TextDecoder().decode(buf)}catch(x){toast('Decrypt nahi ho paya')}};

/* extra features */
let practice=false,dpin=store.get('dpin','9999'),cntI=null,sr=null,osc=null;
$('#dpin').value=dpin;
$('#save').addEventListener('click',()=>{const v=$('#dpin').value.trim();if(/^\d{4,8}$/.test(v)&&v!==pin){dpin=v;store.set('dpin',v)}else toast('Duress PIN 4-8 digit ka aur secret PIN se alag rakho')});
$('#prac').onclick=()=>{practice=!practice;setSw('#prac',practice)};
function stopCnt(){clearInterval(cntI);cntI=null;$('#cnt').classList.add('hide')}
const realSos=sos;
sos=function(reason){if(sosOpen||cntI)return;let n=5;$('#cn').textContent=n;$('#cnt').classList.remove('hide');
  cntI=setInterval(()=>{$('#cn').textContent=--n;if(n)return;stopCnt();
    if(practice){toast('Practice: SOS sahi chala. Koi alert nahi gaya.');return}
    record();realSos(reason)},1000)};
$('#sosbtn').onclick=()=>sos('SOS button');
$('#cx').onclick=stopCnt;
async function record(){try{const st=await navigator.mediaDevices.getUserMedia({audio:true}),ch=[];sr=new MediaRecorder(st);
  sr.ondataavailable=e=>ch.push(e.data);sr.onstop=()=>{st.getTracks().forEach(t=>t.stop());const a=$('#rec');a.src=URL.createObjectURL(new Blob(ch,{type:sr.mimeType}));a.classList.remove('hide');saveAudio(new Blob(ch,{type:sr.mimeType}));sr=null};
  sr.start();setTimeout(stopRec,60000)}catch(e){sr=null}}
function stopRec(){if(sr&&sr.state==='recording')sr.stop()}
$('#sclose').onclick=()=>{const v=$('#cpin').value;if(v!==pin&&v!==dpin){toast('Sahi PIN daalo');return}$('#cpin').value='';
  if(v===pin){trackEnd();stopRec()}else push({status:'duress'});sosOpen=false;$('#sos').classList.add('hide')};
$('#sir').onclick=()=>{if(osc){osc.stop();osc=null;$('#sir').textContent='Siren bajao';return}
  ctx=ctx||new (window.AudioContext||window.webkitAudioContext)();ctx.resume();osc=ctx.createOscillator();osc.type='square';
  for(let i=0;i<120;i++)osc.frequency.setValueAtTime(i%2?1200:750,ctx.currentTime+i*.4);
  osc.connect(ctx.destination);osc.start();$('#sir').textContent='Siren band karo'};
$('#veh').onchange=async e=>{const f=e.target.files[0];if(!f)return;
  try{if(navigator.canShare&&navigator.canShare({files:[f]}))await navigator.share({files:[f],text:'Main is gaadi me baith rahi hoon.'});else toast('Is browser me photo share nahi hota, WhatsApp se bhejo')}catch(x){}};
if(navigator.getBattery)navigator.getBattery().then(b=>{let sent=false;const f=()=>{$('#bat').textContent='Battery: '+Math.round(b.level*100)+'%. 15% par SOS screen khulegi.';if(b.level<=.15&&!b.charging&&!sent){sent=true;sos('battery low')}};b.onlevelchange=f;f()});
$('#tmgo').onclick=()=>{const t=$('#tm').value.toLowerCase(),w=['viral','leak','paise','maar','jaan se','otp','blackmail','photo bhej','bit.ly','tinyurl','http://','lottery','kyc'].filter(k=>t.includes(k));
  $('#tmr').textContent=w.length?'Savdhan: ye shabd mile: '+w.join(', ')+'. Screenshot lo, jawab mat do.':'Koi aam nishaan nahi mila. Iska matlab safe hona pakka nahi.'};
$('#cdgo').onclick=()=>{const d=$('#cd3');d.classList.remove('hide');d.value=`Seva mein,\nThana Prabhari / Cyber Cell\n\nVishay: Shikayat\n\nKab/kahan: ${$('#cd1').value}\nGhatna: ${$('#cd2').value}\n\nKripya uchit karyawahi karein.\n\nNaam:\nMobile:`};

/* consent, saved audio, live tracking, places, AI */
let ok=store.get('ok',[]),places=store.get('places',[]);
function renderCons(){$('#cons').innerHTML=cts.filter(c=>c.p).map(c=>{let n=c.p.replace(/\D/g,'');if(n.length===10)n='91'+n;
 return `<div class="vi"><label><input type="checkbox" style="width:auto" data-p="${esc(c.p)}" ${ok.includes(c.p)?'checked':''}> ${esc(c.n||c.p)} ne haan kaha</label><a class="b alt" target="_blank" rel="noopener" href="https://wa.me/${n}?text=${encodeURIComponent('Kya main tumhe Saheli AI me apna trusted contact bana sakti hoon? SOS par tumhe meri location milegi.')}">Poochho</a></div>`}).join('')||'<p class="mu">Pehle contact save karo.</p>'}
$('#cons').onchange=e=>{const n=e.target.dataset.p;ok=ok.filter(x=>x!==n);if(e.target.checked)ok.push(n);store.set('ok',ok)};
$('#save').addEventListener('click',()=>renderCons());
renderCons();
const stat=t=>$('#ast').textContent=t;
$('#slist').onclick=e=>{if(!e.target.closest('a'))return;stat('');$('#ast').innerHTML='Send ho gaya? <button class="b grn" data-r="1">Haan</button><button class="b red" data-r="0">Nahi</button>'};
$('#ast').onclick=e=>{const r=e.target.dataset.r;if(r)stat(r==='1'?'Status: message bheja gaya':'Status: fail. Dobara bhejo ya 112 call karo.')};
/* police, hospital, busy places (saved for weak network) */
const nm=t=>t.amenity==='police'?'Police':t.amenity==='hospital'?'Hospital':'Busy area';
function showPlaces(){const c=ctr();$('#nl').innerHTML=places.map(x=>({...x,d:Math.round(Math.hypot(mt(x).x,mt(x).y))})).sort((a,b)=>a.d-b.d).slice(0,9).map(x=>`<div class="vi"><span><b>${x.k}</b> ${esc(x.n)} (${x.d} m)</span><a class="b alt" target="_blank" rel="noopener" href="https://www.google.com/maps/dir/?api=1&destination=${x.lat},${x.lng}">Chalo</a></div>`).join('')}
$('#near').onclick=async()=>{const c=ctr(),a=`(around:3000,${c.lat},${c.lng})`;toast('Dhoondh rahi hoon...');
 try{const q=`[out:json][timeout:20];(nwr[amenity~"^(police|hospital|marketplace|bus_station)$"]${a};);out center 60;`,j=await(await fetch('https://overpass-api.de/api/interpreter',{method:'POST',body:new URLSearchParams({data:q})})).json();
  places=j.elements.map(e=>({k:nm(e.tags),n:e.tags.name||'',lat:e.lat||e.center.lat,lng:e.lon||e.center.lon}));store.set('places',places)}catch(e){toast('Network nahi mila, purana saved data dikha rahi hoon')}
 showPlaces();drawMap()};
const oldLeaf=drawLeaf;drawLeaf=function(){oldLeaf();places.forEach(x=>L.circleMarker([x.lat,x.lng],{radius:7,color:x.k==='Police'?'#5B3FD0':x.k==='Hospital'?'#E8366B':'#2F6FE0',fillOpacity:.8}).bindTooltip(esc(x.k+' '+x.n)).addTo(lyr))};
if(places.length)showPlaces();
/* SOS recordings */
let adb;const au=(mode,fn)=>new Promise((res,rej)=>{const go=()=>{const q=fn(adb.transaction('a',mode).objectStore('a'));q.onsuccess=()=>res(q.result);q.onerror=()=>rej(q.error)};if(adb)return go();const o=indexedDB.open('saheli-audio',1);o.onupgradeneeded=()=>o.result.createObjectStore('a',{keyPath:'id'});o.onsuccess=()=>{adb=o.result;go()};o.onerror=()=>rej(o.error)});
async function saveAudio(b){try{await au('readwrite',o=>o.put({id:Date.now(),b}));listAudio()}catch(e){toast('Audio save nahi hua')}}
async function listAudio(){try{const it=await au('readonly',o=>o.getAll());$('#au').innerHTML=it.reverse().map(i=>{const u=URL.createObjectURL(i.b);return `<div>${new Date(i.id).toLocaleString()}${i.b.type.startsWith('image')?`<img src="${u}" alt="Photo" style="width:100%">`:`<audio controls src="${u}" style="width:100%"></audio>`}<a class="b alt" download="sos-${i.id}.${i.b.type.startsWith('image')?'jpg':'webm'}" href="${u}">Download</a><button class="b alt" data-x="${i.id}">Hatao</button></div>`}).join('')||'<p class="mu">Abhi koi recording nahi.</p>'}catch(e){}}
$('#au').onclick=async e=>{const x=+e.target.dataset.x;if(x){await au('readwrite',o=>o.delete(x));listAudio()}};listAudio();

/* live location through the free ntfy.sh relay: no account or setup */
const RELAY='https://ntfy.sh/saheli-';
let tid=null,key='',tt=null,last=0,sent=0,state='sos';
const hex=()=>Array.from(crypto.getRandomValues(new Uint8Array(16)),b=>b.toString(16).padStart(2,'0')).join('');
const aes=k=>crypto.subtle.importKey('raw',new Uint8Array(k.match(/../g).map(x=>parseInt(x,16))),'AES-GCM',false,['encrypt','decrypt']);
async function seal(k,obj){const iv=crypto.getRandomValues(new Uint8Array(12)),c=new Uint8Array(await crypto.subtle.encrypt({name:'AES-GCM',iv},await aes(k),new TextEncoder().encode(JSON.stringify(obj))));return btoa(String.fromCharCode(...iv,...c))}
async function unseal(k,text){const b=Uint8Array.from(atob(text),x=>x.charCodeAt(0));return JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:b.slice(0,12)},await aes(k),b.slice(12))))}
async function push(d,now){if(d&&d.status)state=d.status;if(!tid||(!now&&!(d&&d.status)&&Date.now()-sent<30000))return;sent=Date.now();
 const to=tid,k=key,data={status:state,time:Date.now(),...(loc&&state!=='safe'?{lat:loc.latitude,lng:loc.longitude,at:last||Date.now()}:{})};
 try{const r=await relayPut(to,await seal(k,data));if(!r.ok)throw 0;stat('Live location chalu hai')}catch(e){stat('Live location fail hui. Call karo: 112')}}
function trackStart(mode){
 if(!tid){tid=hex();key=hex();
  if(navigator.geolocation)tt=navigator.geolocation.watchPosition(p=>{loc=p.coords;last=Date.now();push()},()=>{},{enableHighAccuracy:true})}
 state=mode==='trip'?'trip':'sos';push(null,true);return`\nLive location: ${location.href.split('#')[0]}#t=${tid}&k=${key}`}
function trackEnd(){if(!tid)return;if(tt!==null)navigator.geolocation.clearWatch(tt);push({status:'safe'});tt=null;tid=null}
const q=new URLSearchParams(location.hash.slice(1)),h=q.get('t')||'',hk=q.get('k')||'';
if(/^[0-9a-f]{32}$/.test(h)&&/^[0-9a-f]{32}$/.test(hk)){
 const v=document.createElement('div');v.className='ov';v.innerHTML='<div class="in"><h2>Live location</h2><p id="ts">Load ho raha hai...</p><a class="b grn" id="tl" target="_blank" rel="noopener">Map par dekho</a><a class="b red" href="tel:112">Call 112</a></div>';document.body.appendChild(v);
 const get=async()=>{try{const r=await relayGet(h);if(!r.ok)throw 0;const t=(await r.text()).trim().split('\n').pop();if(!t){if(!$('#tl').href)$('#ts').textContent='Abhi koi update nahi hai. Call karo.';return}
  const d=await unseal(hk,JSON.parse(t).message);
  if(d.status==='safe')$('#tl').removeAttribute('href');
  $('#ts').textContent=(d.status==='safe'?'Safe mark kiya':d.status==='trip'?'Safar chalu hai':d.status==='duress'?'KHATRA: duress PIN dala gaya hai':'SOS chalu hai')+(d.at?' | location '+new Date(d.at).toLocaleTimeString():' | location abhi nahi mili');
  if(d.lat)$('#tl').href=`https://maps.google.com/?q=${Number(d.lat)},${Number(d.lng)}`}catch(e){$('#ts').textContent='Update nahi mil raha. Call karo.'}};get();setInterval(get,30000)}
/* offline mode */
const net=()=>{$('#offl').classList.toggle('hide',navigator.onLine);
 if(navigator.onLine&&tid)push(null,true)};
addEventListener('online',net);addEventListener('offline',net);net();
$('#slist').addEventListener('click',()=>{},false);
/* mic: clearer voice, pause voice trigger while recording */
if(navigator.mediaDevices){const gum=navigator.mediaDevices.getUserMedia.bind(navigator.mediaDevices);
 navigator.mediaDevices.getUserMedia=async c=>{if(!c.audio)return gum(c);const was=voiceOn;if(was)$('#vc').click();
  const st=await gum({audio:{echoCancellation:false,noiseSuppression:false,autoGainControl:true}});
  if(was){const w=setInterval(()=>{if(st.getTracks().every(t=>t.readyState==='ended')){clearInterval(w);if(!voiceOn)$('#vc').click()}},1000)}return st}}
/* snatcher photo */
let snap=store.get('snap',false),word=store.get('word',''),bad=0,shooting=false;setSw('#snap',snap);$('#sw').value=word;
async function photo(){if(!snap||shooting)return;shooting=true;let st;try{st=await navigator.mediaDevices.getUserMedia({video:{facingMode:'user'}});
  const v=document.createElement('video');v.muted=true;v.playsInline=true;v.srcObject=st;await v.play();await new Promise(r=>setTimeout(r,800));
  const c=document.createElement('canvas');c.width=v.videoWidth;c.height=v.videoHeight;c.getContext('2d').drawImage(v,0,0);c.toBlob(b=>b&&saveAudio(b),'image/jpeg',.8)}catch(e){}
  if(st)st.getTracks().forEach(t=>t.stop());shooting=false}
$('#snap').onclick=async()=>{if(!snap){try{(await navigator.mediaDevices.getUserMedia({video:true})).getTracks().forEach(t=>t.stop())}catch(e){toast('Camera permission nahi mili');return}}snap=!snap;store.set('snap',snap);setSw('#snap',snap)};
$('#swgo').onclick=()=>{word=$('#sw').value.trim().toLowerCase();store.set('word',word);toast('Word save ho gaya')};
function intruder(v){if(v===pin){bad=0}else if(v===dpin)photo();else if(/^\d{4,8}$/.test(v)&&++bad>=3){bad=0;photo()}}
/* silent alert: updates an already shared live link without changing the screen */
function silent(why){photo();if(tid){push({status:'sos'});navigator.vibrate&&navigator.vibrate(80)}else sos(why)}
let cs=[];document.addEventListener('click',e=>{const b=e.target.closest('button');if(!b||b.textContent!=='C')return;const n=Date.now();cs=cs.filter(t=>n-t<3000).concat(n);if(cs.length>=4){cs=[];silent('secret button')}},true);
$('#vc').addEventListener('click',()=>{if(!voiceOn||!rec)return;const old=rec.onresult;rec.onresult=e=>{const t=[...e.results].slice(e.resultIndex).map(r=>r[0].transcript).join(' ').toLowerCase();
  if(/saheli help|सहेली हेल्प/.test(t)||(word&&t.includes(word)))silent('secret word');else old(e)}});
/* trip message */
const links=m=>cts.filter(c=>c.p&&ok.includes(c.p)).map(c=>{let n=c.p.replace(/\D/g,'');if(n.length===10)n='91'+n;const q=encodeURIComponent(m);return `<div class="vi"><b>${esc(c.n||c.p)}</b><a class="b grn" target="_blank" rel="noopener" href="https://wa.me/${n}?text=${q}">WhatsApp</a><a class="b alt" href="sms:+${n}?body=${q}">SMS</a></div>`}).join('')||'<p class="mu">Settings me contact jodo aur sehmati tick karo.</p>';
$('#trgo').onclick=()=>{startLoc();const m=Math.max(5,+$('#trm').value||30),by=new Date(Date.now()+m*60000).toLocaleTimeString();
 $('#trl').innerHTML=links(`Main safar par nikli hoon: ${$('#trw').value}. ${by} tak "pahunch gayi" message na aaye to mujhe call karna.`+trackStart('trip'))};
$('#trend').onclick=()=>{trackEnd();$('#trl').innerHTML=links('Main pahunch gayi hoon. - Saheli AI')};
/* dead zone alert: remember where internet dropped; send location early next time */
let zones=store.get('zones',[]),warned=0;
const away=(a,b)=>Math.hypot((a.lat-b.lat)*111000,(a.lng-b.lng)*111000*Math.cos(a.lat*Math.PI/180));
const here=()=>loc?{lat:loc.latitude,lng:loc.longitude}:null;
addEventListener('offline',()=>{const p=here();if(p&&!zones.some(z=>away(p,z)<300)){zones=zones.concat(p).slice(-50);store.set('zones',zones)}});
function zoneCheck(){const p=here(),c=navigator.connection,weak=c&&/2g/.test(c.effectiveType),near=p&&zones.some(z=>away(p,z)<500);
 if(!navigator.onLine||!(weak||near)||Date.now()-warned<300000)return;warned=Date.now();
 if(tid){push(null,true);toast('Aage network kamzor ho sakta hai. Location bhej di.')}else toast('Aage network kamzor ho sakta hai. Safar shuru karke message bhejo.')}
setInterval(zoneCheck,10000);
/* keep the screen awake while live location is on */
let lock=null,locking=false;
async function awake(){if(locking||!('wakeLock'in navigator))return;locking=true;
 try{if(tid&&document.visibilityState==='visible'){if(!lock||lock.released)lock=await navigator.wakeLock.request('screen')}else if(!tid&&lock){await lock.release();lock=null}}catch(e){}locking=false}
setInterval(awake,3000);document.addEventListener('visibilitychange',()=>{awake();if(document.visibilityState==='visible'&&tid)push(null,true)});
if('serviceWorker'in navigator)navigator.serviceWorker.register('sw.js').catch(()=>{});

locUi();drawMap();
function stopAll(){stopCnt();stopRec();if(osc)$('#sir').click();if(voiceOn)$('#vc').click();if(shakeOn)$('#shk').click();lockVault()}

/* AWS: Lambda Function URL (Bedrock + DynamoDB). Paste your URL below. */
async function aws(body){const r=await fetch(AWS_API,{method:'POST',body:JSON.stringify(body)});if(!r.ok)throw 0;return r.json()}
$('#aigo').onclick=async()=>{const q=$('#aiq').value.trim(),a=$('#aia');if(!q)return;
 if(!AWS_API){a.textContent='AI helper abhi connect nahi hai. Madad ke liye 1930 ya 181 par call karo.';return}
 a.textContent='Soch rahi hoon...';try{a.textContent=(await aws({action:'chat',text:q,lang:$('#ailang').value})).answer;$('#aisay').classList.toggle('hide',!AWS_API||!/Hin/.test($('#ailang').value))}catch(e){a.textContent='Jawab nahi mila. 1930 ya 181 par call karo.'}};
$('#tmgo').addEventListener('click',async()=>{const t=$('#tm').value.trim();if(!AWS_API||!t)return;
 const p=document.createElement('p');p.style.whiteSpace='pre-wrap';p.textContent='AI bhi check kar rahi hai...';
 $('#tmr').querySelector('p')?.remove();$('#tmr').append(p);
 try{p.textContent='AI ki raay: '+(await aws({action:'check',text:t})).answer}catch(e){p.textContent='AI check nahi ho paya.'}});
if(AWS_API){
 $('#tmr').insertAdjacentHTML('beforebegin','<p class="mu">Check karne par ye message AI ke liye AWS par bheja jaata hai.</p>');
 $('#v-map .card > p.mu:last-child').textContent='Aapki report (lagbhag 100 m tak ki jagah) AWS par sab users ke saath shared hoti hai.';
 const local=tapAt;
 tapAt=p=>{const m=mode;local(p);if(m!=='dest')aws({action:'report',lat:p.lat,lng:p.lng,t:m}).catch(()=>toast('Report share nahi hui, phone me save hai'))};
 aws({action:'reports'}).then(d=>{d.items.forEach(x=>{if(TY[x.t]&&!reps.some(r=>r.t===x.t&&away(r,x)<150))reps.push(x)});drawMap()}).catch(()=>{});
}

/* home quick actions and phone status */
const tab=v=>$('nav button[data-v="'+v+'"]').click();
document.querySelectorAll('.quick button').forEach(b=>b.onclick=()=>{const q=b.dataset.q;
 if(q==='siren'){$('#sir').click();b.classList.toggle('on',!!osc);return}
 tab('tools');if(q==='call')$('#fcgo').click();else{$('#trw').scrollIntoView({block:'center'});$('#trw').focus()}});
$('#sir').addEventListener('click',()=>$('.quick [data-q=siren]').classList.toggle('on',!!osc));
let battery=null;if(navigator.getBattery)navigator.getBattery().then(b=>{battery=b});
function status(){const c=navigator.connection,weak=c&&/2g/.test(c.effectiveType),p=here(),near=p&&zones.some(z=>away(p,z)<500);
 $('#snet').textContent=!navigator.onLine?'Offline':weak?'Kamzor':'Online';
 $('#sbat').textContent=battery?Math.round(battery.level*100)+'%':'N/A';
 $('#szone').textContent=zones.length;
 if(Date.now()>demoEnd)$('#swarn').textContent=near?'Is jagah ke paas pehle network gaya tha. Safar shuru karke location bhejo.':''}
let demoEnd=0;
$('#sdemo').onclick=()=>{demoEnd=Date.now()+8000;$('#swarn').textContent='DEMO: Aage network kamzor ho sakta hai. Safar shuru karke location bhejo.';navigator.vibrate&&navigator.vibrate(200)};
setInterval(status,3000);status();

/* AWS: live location (DynamoDB), photo check (Bedrock), voice (Polly) */
async function relayPut(id,message){if(!AWS_API)return fetch(RELAY+id,{method:'POST',body:message});await aws({action:'live_put',tid:id,message});return{ok:true}}
async function relayGet(id){if(!AWS_API)return fetch(RELAY+id+'/json?poll=1&since=latest');const d=await aws({action:'live_get',tid:id});return{ok:true,text:async()=>d.message?JSON.stringify(d):''}}
$('#aisay').onclick=async()=>{try{const d=await aws({action:'speak',text:$('#aia').textContent});new Audio('data:audio/mpeg;base64,'+d.audio).play()}catch(e){toast('Awaaz nahi chali')}};
$('#aiphoto').onclick=async()=>{const f=$('#pf').files[0],o=$('#aipr');
 if(!AWS_API){o.textContent='AWS abhi connect nahi hai.';return}if(!f){o.textContent='Pehle photo chuno.';return}
 o.textContent='AI dekh rahi hai...';try{const im=await createImageBitmap(f),k=Math.min(1,1024/Math.max(im.width,im.height)),c=document.createElement('canvas');c.width=im.width*k;c.height=im.height*k;c.getContext('2d').drawImage(im,0,0,c.width,c.height);
 o.textContent=(await aws({action:'photo',image:c.toDataURL('image/jpeg',.8).split(',')[1]})).answer}catch(e){o.textContent='AI check nahi ho paya.'}};
