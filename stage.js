let snd=1,lh='',busy=0,q=[],raf=0,curKey='def',tfs={},ed=0,dr=0,sx=0,sy=0,unmuted={},lastA=[];
const el=id=>document.getElementById(id),ls=localStorage,AT=String.fromCharCode(64);
const micSvg=i=>`<span onclick="event.stopPropagation();unmuted[${i}]=!unmuted[${i}];lh='';draw(lastA)" class="mc" style="cursor:pointer;background:rgba(0,0,0,.42)">${!unmuted[i]?`<svg viewBox="0 0 24 24" width="10" height="10" fill="#fff"><path d="M19 11h-1.7c0 .74-.16 1.43-.43 2.05l1.23 1.23c.56-.98.9-2.09.9-3.28zm-4.02.17V5c0-1.66-1.34-3-3-3S9 3.34 9 5v.18l5.98 5.99zM4.27 3L3 4.27l6.01 6.01V11c0 1.66 1.33 3 2.99 3 .22 0 .44-.03.65-.08l1.66 1.66c-.71.33-1.5.52-2.31.52-2.76 0-5.3-2.1-5.3-5.1H5c0 3.41 2.72 6.23 6 6.72V21h2v-3.28c.91-.13 1.77-.45 2.54-.9L19.73 21 21 19.73 4.27 3z"/></svg>`:`<svg viewBox="0 0 24 24" width="10" height="10" fill="#fff"><path d="M12 14c1.66 0 3-1.34 3-3V5c0-1.66-1.34-3-3-3S9 3.34 9 5v6c0 1.66 1.34 3 3 3zm5.91-3c-.49 0-.9.36-.98.85C16.52 14.2 14.47 16 12 16s-4.52-1.8-4.93-4.15c-.08-.49-.49-.85-.98-.85-.61 0-1.09.54-1 1.14.49 3 2.89 5.35 5.91 5.78V21h2v-3.08c3.02-.43 5.42-2.78 5.91-5.78.1-.6-.39-1.14-1-1.14z"/></svg>`}</span>`;
document.body.addEventListener('click',()=>{snd=1});
try{tfs=JSON.parse(ls.getItem('g_tfs')||'{}');if(ls.getItem('h_img'))setImg(ls.getItem('h_img'));if(ls.getItem('b_img'))setBg(ls.getItem('b_img'));if(ls.getItem('b_vid'))setBvid(ls.getItem('b_vid'));if(ls.getItem('h_vid'))setHvid(ls.getItem('h_vid'));if(ls.getItem('h_name')&&el('hname'))el('hname').textContent=ls.getItem('h_name')}catch(e){}
const getTf=()=>tfs[curKey]||{x:0,y:0,s:1};
function applyTf(){const t=getTf(),tr='translate('+t.x+'px,'+t.y+'px) scale('+t.s+')';el('vid').style.transform=tr;el('cv').style.transform=tr;try{ls.setItem('g_tfs',JSON.stringify(tfs))}catch(e){}}
const fx=el('fxbox');fx.onmousedown=e=>{if(ed){dr=1;const t=getTf();sx=e.clientX-t.x;sy=e.clientY-t.y}};window.onmousemove=e=>{if(dr){tfs[curKey]={...getTf(),x:e.clientX-sx,y:e.clientY-sy};applyTf()}};window.onmouseup=()=>dr=0;fx.onwheel=e=>{if(ed){e.preventDefault();const t=getTf();tfs[curKey]={...t,s:Math.min(3,Math.max(.3,+(t.s+(e.deltaY<0?.06:-.06)).toFixed(2)))};applyTf()}};
async function setEdit(on){ed=on;const v=el('vid'),c=el('cv');if(on){fx.classList.add('edit');v.loop=true;if(!v.getAttribute('src')){const l=await(await fetch('/api/videos')).json().catch(()=>[]);const f=l.find(x=>x.toLowerCase().startsWith('lion2'))||l.at(0);if(f){curKey=f.toLowerCase();applyTf();v.src='/gifts_video/'+encodeURIComponent(f);v.className='blk';v.style.display='block'}}v.play().catch(()=>{})}else{fx.classList.remove('edit');v.loop=false;if(!busy){v.pause();v.style.display='none';c.style.display='none'}}}
function hideH(){['himg','hvid','hcam'].forEach(i=>{const o=el(i);if(!o)return;o.style.display='none';if(o.srcObject){try{o.srcObject.getTracks().forEach(t=>t.stop())}catch(e){}o.srcObject=null}if(o.pause){o.pause();o.removeAttribute('src')}})}
function setImg(s){hideH();el('himg').src=s;el('himg').style.display='block'}
function setHvid(u){hideH();el('hvid').src=u;el('hvid').style.display='block';el('hvid').play().catch(()=>{})}
function setBg(s){el('bvid').pause();el('bvid').style.display='none';el('bimg').src=s;el('bimg').style.display='block'}
function setBvid(u){el('bimg').style.display='none';el('bvid').src=u;el('bvid').style.display='block';el('bvid').play().catch(()=>{})})}
async function cam(){try{const s=await navigator.mediaDevices.getUserMedia({video:true});hideH();el('hcam').srcObject=s;el('hcam').style.display='block'}catch(e){}}
const fmt=n=>n>=1e6?(n/1e6).toFixed(1)+'M':n>=1e3?(n/1e3).toFixed(1)+'K':(n||0);
function draw(a){if(!Array.isArray(a))return;lastA=a;const h=JSON.stringify(a)+JSON.stringify(unmuted);if(h===lh)return;lh=h;a.forEach((s,i)=>{const id=s.id||i+1,o=el('s'+id);if(!o)return;if(!s.user){o.innerHTML='<div class="emp"><b>+</b>Request</div>';return}const nm=s.user.split(AT).join(''),bg=s.avatar?'<img src="'+s.avatar+'" style="position:absolute;inset:-18px;width:calc(100% + 36px);height:calc(100% + 36px);object-fit:cover;filter:blur(12px) saturate(2.3) contrast(1.1) brightness(.85);will-change:transform;transform:translateZ(0);z-index:0;pointer-events:none" onerror="this.remove()"><div style="position:absolute;inset:0;background:radial-gradient(circle at 50% 42%,rgba(0,0,0,.05),rgba(0,0,0,.18));z-index:0;pointer-events:none"></div>':'',av=s.avatar?'<img class="av" style="position:relative;z-index:1" src="'+s.avatar+'" onerror="this.style.display=\'none\';this.nextSibling.style.display=\'flex\'">':'';o.innerHTML=bg+'<div class="coins"><span class="dot"></span>'+fmt(s.diamonds)+'</div>'+av+'<div class="av" style="position:relative;z-index:1;display:'+(s.avatar?'none':'flex')+'">'+nm.charAt(0).toUpperCase()+'</div><div class="bot"><div class="uw"><span class="un">'+nm+'</span><span class="pl">+</span></div>'+micSvg(id)+'</div>'})}
setInterval(async()=>{try{draw(await(await fetch('/api/slots?t='+Date.now())).json());const hn=ls.getItem('h_name');if(hn!==null&&el('hname')&&el('hname').textContent!==hn)el('hname').textContent=hn}catch(e){}},3000);
function chroma(v,c){const ctx=c.getContext('2d',{willReadFrequently:true});(function loop(){if(v.paused||v.ended)return;c.width=v.videoWidth||430;c.height=v.videoHeight||765;ctx.drawImage(v,0,0,c.width,c.height);const f=ctx.getImageData(0,0,c.width,c.height),d=f.data;for(let i=0;i<d.length;i+=4)if(d[i+1]>95&&d[i+1]>d[i]*1.35&&d[i+1]>d[i+2]*1.35)d[i+3]=0;ctx.putImageData(f,0,0);raf=requestAnimationFrame(loop)})()}
async function next(){if(busy||!q.length)return;busy=1;const g=q.shift();el('hbox').classList.add('glow');if(g.slotId){const o=el('s'+g.slotId);if(o){o.classList.add('flash');setTimeout(()=>o.classList.remove('flash'),2500)}}const v=el('vid'),c=el('cv'),vf=g.videoFile||(g.giftName?g.giftName.toLowerCase().replace(/\s+/g,'_')+'.mp4':'');if(vf){curKey=vf.toLowerCase();applyTf();v.loop=!!ed;v.src='/gifts_video/'+encodeURIComponent(vf)+'?v='+Date.now();v.muted=false;v.volume=(g.volume??100)/100;if(g.bgMode==='black'){v.className='full';v.style.display='block';c.style.display='none'}else{v.className='full';v.style.display='none';c.style.display='block'}try{await v.play();if(c.style.display==='block')chroma(v,c);await new Promise(r=>{v.onended=r;v.onerror=r;setTimeout(r,15000)})}catch(e){v.muted=true;try{await v.play();await new Promise(r=>{v.onended=r;v.onerror=r;setTimeout(r,15000)})}catch(x){}}if(!ed){cancelAnimationFrame(raf);v.style.display='none';c.style.display='none';v.pause();v.removeAttribute('src')}}el('hbox').classList.remove('glow');busy=0;next()}
function msg(m){if(!m)return;if(m.slots)draw(m.slots);if(m.type==='PLAY_GIFT'||m.type==='REAL_GIFT'){q.push(m);next()}if(m.type==='SET_HOST_IMG'){ls.removeItem('h_vid');try{ls.setItem('h_img',m.data)}catch(e){}setImg(m.data)}if(m.type==='SET_HOST_VID'){ls.removeItem('h_img');try{ls.setItem('h_vid',m.url)}catch(e){}setHvid(m.url)}if(m.type==='CLR_HOST_IMG'){ls.removeItem('h_img');ls.removeItem('h_vid');hideH()}if(m.type==='SET_BG_IMG'){ls.removeItem('b_vid');try{ls.setItem('b_img',m.data)}catch(e){}setBg(m.data)}if(m.type==='SET_BG_VID'){ls.removeItem('b_img');try{ls.setItem('b_vid',m.url)}catch(e){}setBvid(m.url)}if(m.type==='CLR_BG_IMG'){ls.removeItem('b_img');ls.removeItem('b_vid');el('bimg').removeAttribute('src');el('bimg').style.display='none';el('bvid').pause();el('bvid').removeAttribute('src');el('bvid').style.display='none'}if(m.type==='START_CAM')cam();if(m.type==='SND_ON')snd=1;if(m.type==='SET_TF'){tfs[curKey]=m.tf;applyTf()}if(m.type==='SET_EDIT')setEdit(m.on);if(m.type==='SET_HOST_NAME'&&el('hname')){const nm=(m.name||'').split(AT).join('').trim();el('hname').textContent=nm;try{ls.setItem('h_name',nm)}catch(e){}}if(m.type==='TOG_HNAME'&&el('hname'))el('hname').style.display=m.on?'block':'none'}
const bc=new BroadcastChannel('tiktok_mode2_channel');bc.onmessage=e=>msg(e.data);
(function ws(){const w=new WebSocket((location.protocol==='https:'?'wss://':'ws://')+location.host);w.onmessage=e=>{try{msg(JSON.parse(e.data))}catch(x){}};w.onclose=()=>setTimeout(ws,2000)})();
(function(){
  const cv=document.getElementById('drops');if(!cv)return;
  const ctx=cv.getContext('2d'),W=370,H=740;cv.width=W;cv.height=H;
  const tiny=Array.from({length:65},()=>({x:Math.random()*W,y:Math.random()*H,r:0.9+Math.random()*2.1,a:0.18+Math.random()*0.28}));
  const runners=Array.from({length:9},()=>({x:15+Math.random()*(W-30),y:Math.random()*H,r:2.6+Math.random()*2.2,vy:0.25+Math.random()*0.55,trail:[]}));
  function drawDrop(x,y,r,a){
    ctx.save();
    ctx.beginPath();ctx.ellipse(x,y+r*0.18,r*0.92,r*1.12,0,0,Math.PI*2);
    ctx.fillStyle='rgba(0,0,0,'+(a*0.35)+')';ctx.fill();
    const g=ctx.createRadialGradient(x-r*0.25,y-r*0.3,r*0.1,x,y,r*1.15);
    g.addColorStop(0,'rgba(255,255,255,'+(a*0.85)+')');
    g.addColorStop(0.35,'rgba(220,242,255,'+(a*0.22)+')');
    g.addColorStop(0.82,'rgba(180,220,245,'+(a*0.12)+')');
    g.addColorStop(1,'rgba(255,255,255,'+(a*0.45)+')');
    ctx.beginPath();ctx.ellipse(x,y,r*0.88,r*1.08,0,0,Math.PI*2);
    ctx.fillStyle=g;ctx.fill();
    ctx.strokeStyle='rgba(255,255,255,'+(a*0.4)+')';ctx.lineWidth=0.6;ctx.stroke();
    ctx.beginPath();ctx.arc(x-r*0.28,y-r*0.32,r*0.24,0,Math.PI*2);
    ctx.fillStyle='rgba(255,255,255,'+(a*1.4)+')';ctx.fill();
    ctx.restore();
  }
  (function loop(){
    ctx.clearRect(0,0,W,H);
    for(const d of tiny)drawDrop(d.x,d.y,d.r,d.a);
    for(const p of runners){
      if(Math.random()<0.03)p.vy=0.15+Math.random()*0.75;
      p.y+=p.vy;p.x+=Math.sin(p.y*0.04)*0.12;
      if(Math.random()<0.35)p.trail.push({x:p.x,y:p.y-p.r,r:p.r*0.32,a:0.22});
      for(let i=p.trail.length-1;i>=0;i--){
        const t=p.trail[i];t.a-=0.0025;
        if(t.a<=0)p.trail.splice(i,1);else drawDrop(t.x,t.y,t.r,t.a);
      }
      drawDrop(p.x,p.y,p.r,0.42);
      if(p.y>H+15){p.y=-15;p.x=15+Math.random()*(W-30);p.trail=[]}
    }
    requestAnimationFrame(loop);
  })();
})();




