const el=id=>document.getElementById(id),AT=String.fromCharCode(64),bc=new BroadcastChannel('tiktok_mode2_channel');
const GIFTS=[{n:'Rose',k:'rose',c:1,e:'🌹'},{n:'GG',k:'gg',c:1,e:'🎮'},{n:'Finger Heart',k:'flame',c:5,e:'🫰'},{n:'Mini Speaker',k:'mini',c:1,e:'🔊'},{n:'Cap',k:'cap',c:99,e:'🧢'},{n:'Doughnut',k:'doughnut',c:30,e:'🍩'},{n:'Corgi',k:'corgi',c:299,e:'🐕'},{n:'Money Gun',k:'money_gun',c:500,e:'💸'},{n:'Galaxy',k:'galaxy',c:1000,e:'🌌'},{n:'Sports Car',k:'sports_car',c:7000,e:'🏎️'},{n:'Lion',k:'lion2',c:29999,e:'🦁'},{n:'Lion 2',k:'lion2',c:29999,e:'🦁'},{n:'Universe',k:'universe',c:44999,e:'🪐'}];
let vids=[],selSlot=1,bgMode='black',edMode=0,autoTmr=null,w=null;
(function conn(){w=new WebSocket((location.protocol==='https:'?'wss://':'ws://')+location.host);w.onmessage=e=>{try{const m=JSON.parse(e.data);if(m.slots)renderSlots(m.slots)}catch(x){}};w.onclose=()=>setTimeout(conn,2000)})();
function cmd(o){bc.postMessage(o);if(w&&w.readyState===1)w.send(JSON.stringify(o));fetch('/api/cmd',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(o)}).catch(()=>{})}
const post=(u,b)=>fetch(u,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(b)});
async function loadVids(){try{vids=await(await fetch('/api/videos')).json();let mb=el('mp4List');if(!mb){mb=document.createElement('div');mb.id='mp4List';mb.style.cssText='display:flex;flex-wrap:wrap;gap:5px;margin:8px 0;width:100%';const g=el('giftGrid');if(g)g.parentNode.insertBefore(mb,g)}mb.innerHTML=vids.map(f=>'<button onclick="post(\'/api/gift\',{slotId:(window.activeSlot||selSlot),giftName:\''+f.replace(/\.[^.]+$/,'')+'\',coins:29999,videoFile:\''+f+'\',bgMode,volume:100})" style="background:#162032;border:1px solid #2563eb;color:#93c5fd;border-radius:6px;padding:4px 8px;font-size:11px;cursor:pointer">🎬 '+f+'</button>').join('')}catch(e){}}
function pickVid(k){const lk=k.toLowerCase();return vids.find(f=>f.toLowerCase().startsWith(lk))||vids.find(f=>f.toLowerCase().includes(lk))||(lk==='lion2'?'Lion2.mp4':lk==='lion'?'Lion.mp4':'')}
async function sendGift(g){const r=await(await post('/api/gift',{slotId:(window.activeSlot||selSlot),giftName:g.n,coins:g.c,videoFile:pickVid(g.k),bgMode,volume:100})).json();if(r.slots)renderSlots(r.slots)}
function renderGifts(){let b=el('giftGrid');if(!b){b=document.createElement('div');b.id='giftGrid';b.style.cssText='display:grid;grid-template-columns:repeat(4,1fr);gap:6px;margin:10px 0';const p=el('donateBox')||document.querySelector('.wrap,.container,main')||document.body;p.appendChild(b)}b.style.cssText='display:grid;grid-template-columns:repeat(4,1fr);gap:6px;margin:10px 0;width:100%';b.innerHTML=GIFTS.map((g,i)=>'<button onclick="sendGift(GIFTS['+i+'])" style="background:#1c1f2b;border:1px solid #2e3346;border-radius:8px;padding:8px 4px;color:#fff;cursor:pointer;font-size:11px"><div style="font-size:18px">'+g.e+'</div><b>'+g.n+'</b><div style="color:#38bdf8;font-size:10px">💎 '+g.c+'</div></button>').join('')}
function renderSlots(a){let b=el('slotList');if(!b){b=document.createElement('div');b.id='slotList';b.style.cssText='display:grid;grid-template-columns:1fr 1fr;gap:6px;margin-top:10px';const p=el('donateBox')||document.querySelector('.wrap,.container,main')||document.body;p.appendChild(b)}b.style.cssText='display:grid;grid-template-columns:repeat(2,1fr);gap:6px;margin-top:10px;width:100%';b.innerHTML=a.map(s=>'<div style="background:#181b24;border:1px solid '+(selSlot===s.id?'#38bdf8':'#2a2e3d')+';border-radius:8px;padding:8px"><div style="display:flex;justify-content:space-between;margin-bottom:6px;font-size:12px"><b onclick="selSlot='+s.id+';refresh()" style="cursor:pointer">Seat #'+s.id+'</b><span style="color:#38bdf8">💎 '+(s.diamonds||0)+'</span></div><div style="display:flex;gap:4px"><input id="in'+s.id+'" value="'+(s.user?s.user.split(AT).join(''):'')+'" placeholder="@username" style="flex:1;min-width:0;background:#11131a;border:1px solid #2a2e3d;border-radius:6px;padding:5px;color:#fff;font-size:11px"><button onclick="seat('+s.id+')" style="background:#2563eb;border:none;color:#fff;border-radius:6px;padding:0 8px;cursor:pointer;font-size:11px">Add</button><button onclick="rst('+s.id+')" style="background:#7f1d1d;border:none;color:#fff;border-radius:6px;padding:0 7px;cursor:pointer;font-size:11px">✖</button></div></div>').join('')}
async function seat(id){const r=await(await post('/api/slots/seat',{slotId:id,username:el('in'+id).value})).json();if(r.slots)renderSlots(r.slots)}
async function rst(id){const r=await(await post('/api/slots/reset',{slotId:id})).json();if(r.slots)renderSlots(r.slots)}
async function refresh(){try{renderSlots(await(await fetch('/api/slots')).json())}catch(e){}}
document.addEventListener('click',e=>{const t=(e.target.textContent||'').trim();if(t.startsWith('Start host camera'))cmd({type:'START_CAM'});if(t.startsWith('Cam: Off'))cmd({type:'CLR_HOST_IMG'});if(t.startsWith('Clear BG'))cmd({type:'CLR_BG_IMG'});if(t.startsWith('Open host tab'))window.open('/overlay.html','HostStage','width=390,height=780');if(t.startsWith('Edit Move')){edMode=edMode?0:1;e.target.textContent='Edit Move: '+(edMode?'On':'Off');cmd({type:'SET_EDIT',on:edMode})}if(t.startsWith('Transparent BG')){bgMode=bgMode==='black'?'green':'black';e.target.textContent='Transparent BG: '+(bgMode==='green'?'On':'Off')}if(t.startsWith('Refresh MP4'))loadVids();if(t.startsWith('Start Detect')){const u=el('ttUser')?.value||'';cmd({type:'SET_HOST_NAME',name:u});post('/api/tiktok/connect',{username:u})}if(t.startsWith('Stop Detect'))post('/api/tiktok/disconnect',{});if(t.startsWith('Auto Gift:')){if(autoTmr){clearInterval(autoTmr);autoTmr=null;e.target.textContent='Auto Gift: Off'}else{e.target.textContent='Auto Gift: On';autoTmr=setInterval(()=>sendGift(GIFTS[Math.floor(Math.random()*GIFTS.length)]),1200)}}});
if(el('ttUser'))el('ttUser').addEventListener('input',function(){cmd({type:'SET_HOST_NAME',name:this.value})});
loadVids();renderGifts();refresh();
document.addEventListener('input',e=>{if(e.target&&e.target.tagName==='INPUT'&&!e.target.id.startsWith('in')){const v=e.target.value.split(AT).join('').trim();try{localStorage.setItem('h_name',v)}catch(x){}cmd({type:'SET_HOST_NAME',name:v})}});
function pickFile(acc,cb){const i=document.createElement('input');i.type='file';i.accept=acc;i.onchange=()=>{const f=i.files[0];if(!f)return;const r=new FileReader();r.onload=()=>cb(f,r.result);r.readAsDataURL(f)};i.click()}
document.addEventListener('click',e=>{
  const t=(e.target.textContent||'').trim();
  if(t.startsWith('Upload BG Tool')){pickFile('image/*,video/*',(f,data)=>{if(f.type.startsWith('video/')){post('/api/host-video',{target:'bg',data,ext:f.name.split('.').pop()||'mp4'})}else{cmd({type:'SET_BG_IMG',data})}})}
  if(t.includes('Host Video')||t.includes('bg_loop')){const isBg=t.includes('bg_loop');pickFile('video/*',(f,data)=>post('/api/host-video',{target:isBg?'bg':'host',data,ext:f.name.split('.').pop()||'mp4'}))}
  if(t.includes('Host Photo')||t.includes('Host Image')){pickFile('image/*',(f,data)=>cmd({type:'SET_HOST_IMG',data}))}
});
document.addEventListener('click',e=>{
  const btn=e.target.closest('button');
  if(btn&&(btn.textContent||'').includes('Decorate')){
    let p=el('decPanel');
    if(!p){
      p=document.createElement('div');
      p.id='decPanel';
      p.style.cssText='display:flex;gap:6px;flex-wrap:wrap;margin-top:8px;padding:8px;background:#161923;border:1px solid #2e3346;border-radius:8px;width:100%';
      p.innerHTML='<button type="button" style="background:#2563eb;border:none;color:#fff;padding:6px 10px;border-radius:6px;cursor:pointer;font-size:12px">🖼 Host Photo</button><button type="button" style="background:#7c3aed;border:none;color:#fff;padding:6px 10px;border-radius:6px;cursor:pointer;font-size:12px">🎬 Host Video</button><button type="button" style="background:#7f1d1d;border:none;color:#fff;padding:6px 10px;border-radius:6px;cursor:pointer;font-size:12px">Cam: Off</button>';
      btn.parentNode.appendChild(p);
    }else{
      p.style.display=p.style.display==='none'?'flex':'none';
    }
  }
});
document.addEventListener('click',e=>{
  const card=e.target.closest('[id^="sc"],.scard');
  if(!card||e.target.closest('button,input'))return;
  const m=(card.id||card.textContent).match(/(\d+)/);
  if(m){
    const id=Number(m[1]);
    if(id>=1&&id<=8){
      if(typeof selSlot!=='undefined')selSlot=id;
      if(typeof curSlot!=='undefined')curSlot=id;
      window.activeSlot=id;
      document.querySelectorAll('[id^="sc"],.scard').forEach(x=>{x.style.borderColor='';x.style.boxShadow='';x.classList.remove('active','sel')});
      card.style.borderColor='#3b82f6';
      card.style.boxShadow='0 0 12px rgba(59,130,246,.65)';
    }
  }
});

