const express=require('express'),http=require('http'),https=require('https'),WebSocket=require('ws'),cors=require('cors'),fs=require('fs'),path=require('path'),{execSync}=require('child_process');
const tlc=require('tiktok-live-connector'),Conn=tlc.TikTokLiveConnection||tlc.WebcastPushConnection;if(tlc.SignConfig){tlc.SignConfig.apiKey='euler_vzrpHRoPuN5vw9Mg5PWmqbROenxMlCotfwj3Y67wrM8';tlc.SignConfig.signApiKey='euler_vzrpHRoPuN5vw9Mg5PWmqbROenxMlCotfwj3Y67wrM8';}
const app=express();app.use(cors());app.use(express.json({limit:'2000mb'}));app.use(express.static(__dirname));
app.use('/gifts_video',express.static(path.join(__dirname,'gifts_video')));
const server=http.createServer(app),wss=new WebSocket.Server({server});
const AT=String.fromCharCode(64),SL=String.fromCharCode(47,47),P='https:'+SL,DOMAIN='://tiktok.com',CACHE_FILE=path.join(__dirname,'avatars_cache.json');
let tt=null,votes={},avatars={},slots=Array.from({length:8},(_,i)=>({id:i+1,user:null,avatar:null,diamonds:0}));
try{if(fs.existsSync(CACHE_FILE))avatars=JSON.parse(fs.readFileSync(CACHE_FILE,'utf8'))}catch(e){}
const saveCache=()=>{try{fs.writeFileSync(CACHE_FILE,JSON.stringify(avatars))}catch(e){}};
const sendAll=d=>wss.clients.forEach(c=>{if(c.readyState===1)c.send(JSON.stringify(d))});

async function getAvatar(u){
  const c=u.split(AT).join('').trim();if(!c)return null;const key=c.toLowerCase(),clean=c.replace(/[^a-zA-Z0-9._]/g,'');
  if(avatars[key])return '/api/proxy-img?url='+encodeURIComponent(avatars[key]);
  const P='https:'+'//',D='ww'+'w.tik'+'tok.com',W='ww'+'w.tik'+'wm.com';
  try{
    const api=execSync('curl.exe -s -L -m 8 -H "Accept: application/json" -A "Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/131.0.0.0" "'+P+W+'/api/user/info?unique_id='+clean+'"',{encoding:'utf8'});
    const j=JSON.parse(api);
    const u0=j?.data?.user?.avatarLarger||j?.data?.user?.avatarMedium||j?.data?.user?.avatarThumb;
    if(u0&&u0.startsWith('http')){console.log('AVATAR TIKWM OK:',c);avatars[key]=u0;saveCache();return '/api/proxy-img?url='+encodeURIComponent(u0)}
  }catch(e){}
  try{
    const html=execSync('curl.exe -s -L -m 8 -A "Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1" "'+P+D+'/'+AT+clean+'"',{encoding:'utf8',maxBuffer:10*1024*1024});
    const m=html&&(html.match(/"avatarLarger"\s*:\s*"([^"]+)"/)||html.match(/"avatarMedium"\s*:\s*"([^"]+)"/)||html.match(/"avatarThumb"\s*:\s*"([^"]+)"/));
    if(m&&m.at(1)){const u1=m.at(1).split('\\u002F').join('/').split('\\u0026').join('&').split('&amp;').join('&');console.log('AVATAR MOB OK:',c);avatars[key]=u1;saveCache();return '/api/proxy-img?url='+encodeURIComponent(u1)}
  }catch(e){}
  console.log('AVATAR NOT FOUND:',c);return null;
}
app.get('/api/proxy-img',(req,res)=>{
  const u=req.query.url;if(!u)return res.status(400).end();
  try{
    const buf=execSync('curl.exe -s -L -m 8 -A "Mozilla/5.0" -e "'+P+DOMAIN+'/" "'+u.replace(/"/g,'')+'"',{maxBuffer:5*1024*1024});
    if(buf&&buf.length>200){res.setHeader('Content-Type','image/jpeg');return res.end(buf)}
  }catch(e){}
  res.status(404).end();
});

app.get('/api/videos',(req,res)=>{const d=path.join(__dirname,'gifts_video');res.json(fs.existsSync(d)?fs.readdirSync(d).filter(f=>new RegExp('\\.(mp4|webm)$','i').test(f)):[])});
app.get('/api/slots',(req,res)=>res.json(slots));
app.post('/api/cmd',(req,res)=>{sendAll(req.body);res.json({ok:true})});
app.post('/api/host-video',(req,res)=>{try{const b64=(req.body.data||'').split(',').pop(),ext=(req.body.ext||'mp4').replace(/[^a-z0-9]/gi,'')||'mp4',fname=(req.body.target==='bg'?'bg_loop.':'host_loop.')+ext;fs.writeFileSync(path.join(__dirname,fname),Buffer.from(b64,'base64'));const url='/'+fname+'?v='+Date.now();sendAll({type:req.body.target==='bg'?'SET_BG_VID':'SET_HOST_VID',url});res.json({ok:true,url})}catch(e){res.status(500).json({ok:false})}});
app.post('/api/slots/seat',async(req,res)=>{const s=slots.find(x=>x.id===Number(req.body.slotId));if(!s)return res.status(400).json({error:'No slot'});const c=(req.body.username||'').split(AT).join('').trim();s.user=c?AT+c:null;if(req.body.customAvatar)s.avatar=req.body.customAvatar;else if(c)s.avatar=await getAvatar(c);else s.avatar=null;sendAll({type:'UPDATE_SLOTS',slots});res.json({success:true,slots})});
app.post('/api/slots/reset',(req,res)=>{const s=slots.find(x=>x.id===Number(req.body.slotId));if(s){s.user=null;s.avatar=null;s.diamonds=0}sendAll({type:'UPDATE_SLOTS',slots});res.json({success:true,slots})});
app.post('/api/gift',(req,res)=>{const p=req.body,s=slots.find(x=>x.id===Number(p.slotId));if(s)s.diamonds+=Number(p.coins||0);sendAll({...p,type:'PLAY_GIFT',slots});res.json({success:true,slots})});

app.post('/api/tiktok/connect',async(req,res)=>{
  const u=(req.body.username||'').split(AT).join('').trim();
  if(tt){try{tt.close()}catch(e){}}
  try{
    const ws=new WebSocket('ws://127.0.0.1:21213/');
    await new Promise((ok,fail)=>{ws.on('open',ok);ws.on('error',fail);setTimeout(()=>fail(new Error('Откройте TikFinity на ПК')),3500)});
    tt=ws;
    ws.on('message',raw=>{
      try{
        const pkt=JSON.parse(raw),ev=pkt.event,d=pkt.data||{};
        const uid=d.uniqueId||d.user?.uniqueId||'';
        const pic=d.profilePictureUrl||d.user?.profilePictureUrl||'';
        if(!uid)return;
        const k=uid.toLowerCase();
        if(pic){avatars[k]=pic;saveCache()}
        if(ev==='chat'){
          const txt=(d.comment||'').trim(),n=parseInt(txt,10);
          if(n>=1&&n<=8&&txt.length<=2){
            votes[k]=n;const s=slots.find(x=>x.id===n);
            if(s&&!s.user){s.user=AT+uid;s.avatar=pic||null;sendAll({type:'UPDATE_SLOTS',slots})}
          }
        }
        if(ev==='gift'){
          if(d.giftType===1&&!d.repeatEnd)return;
          let s=votes[k]?slots.find(x=>x.id===votes[k]):slots.find(x=>x.user&&x.user.toLowerCase()===AT+k);
          if(!s){s=slots.find(x=>!x.user)||slots.at(0);if(s&&!s.user){s.user=AT+uid;s.avatar=pic||null}}
          const c=(d.diamondCount||1)*(d.repeatCount||1);
          if(s){s.diamonds+=c;if(!s.avatar&&pic)s.avatar=pic}
          sendAll({type:'REAL_GIFT',user:AT+uid,giftName:d.giftName,count:d.repeatCount||1,coins:c,iconUrl:d.giftPictureUrl,slotId:s?s.id:1,slots});
        }
      }catch(e){}
    });
    res.json({success:true});
  }catch(e){res.status(500).json({success:false,error:e.message})}
});

app.post('/api/tiktok/disconnect',(req,res)=>{if(tt){try{tt.close()}catch(e){}}tt=null;res.json({success:true})});
wss.on('connection',ws=>{ws.send(JSON.stringify({type:'UPDATE_SLOTS',slots}));ws.on('message',m=>{try{sendAll(JSON.parse(m))}catch(e){}})});
server.listen(3000,()=>console.log('SERVER OK: port 3000'));













