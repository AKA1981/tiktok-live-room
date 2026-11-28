const express=require('express'),http=require('http'),https=require('https'),WebSocket=require('ws'),cors=require('cors'),fs=require('fs'),path=require('path');
const app=express();app.use(cors());app.use(express.json({limit:'500mb'}));app.use(express.static(__dirname));
app.use('/gifts_video',express.static(path.join(__dirname,'gifts_video')));
const server=http.createServer(app),wss=new WebSocket.Server({server});
const PORT=process.env.PORT||3000,AT=String.fromCharCode(64),USERS_FILE=path.join(__dirname,'users.json');
const ADMIN_USER=process.env.ADMIN_USER||'admin',ADMIN_PASS=process.env.ADMIN_PASS||'admin123';
let users=[],slots=Array.from({length:8},(_,i)=>({id:i+1,user:null,avatar:null,diamonds:0}));
try{if(fs.existsSync(USERS_FILE))users=JSON.parse(fs.readFileSync(USERS_FILE,'utf8'))}catch(e){}
const saveUsers=()=>{try{fs.writeFileSync(USERS_FILE,JSON.stringify(users,null,2))}catch(e){}};
const sendAll=d=>wss.clients.forEach(c=>{if(c.readyState===1)c.send(JSON.stringify(d))});

app.get('/api/proxy-img',(req,res)=>{const u=req.query.url;if(!u)return res.status(400).end();https.get(u,{headers:{'User-Agent':'Mozilla/5.0'}},r=>{if(r.statusCode>=300&&r.statusCode<400&&r.headers.location)return res.redirect(r.headers.location);res.setHeader('Content-Type',r.headers['content-type']||'image/jpeg');r.pipe(res)}).on('error',()=>res.status(500).end())});
async function getAvatar(u){const c=u.split(AT).join('').trim().replace(/[^a-zA-Z0-9._]/g,'');if(!c)return null;try{const r=await fetch('https:'+'//'+'ww'+'w.tik'+'wm.com/api/user/info?unique_id='+c,{headers:{'User-Agent':'Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/131.0.0.0'}});const j=await r.json();const u0=j?.data?.user?.avatarLarger||j?.data?.user?.avatarMedium||j?.data?.user?.avatarThumb;if(u0&&u0.startsWith('http'))return '/api/proxy-img?url='+encodeURIComponent(u0)}catch(e){}return null}

app.post('/api/auth/login',(req,res)=>{
  const u=(req.body.username||'').trim(),p=(req.body.password||'').trim();
  if(u===ADMIN_USER&&p===ADMIN_PASS)return res.json({ok:true,role:'admin',user:u,expiresAt:null,canMakeVideo:true,makeVideoOnly:false});
  const found=users.find(x=>x.username===u&&x.password===p);
  if(!found)return res.status(401).json({ok:false,error:'Invalid username or password'});
  if(!found.firstLoginAt&&found.durationMin>0){found.firstLoginAt=Date.now();found.expiresAt=found.firstLoginAt+found.durationMin*60000;saveUsers()}
  if(found.expiresAt&&Date.now()>found.expiresAt)return res.status(403).json({ok:false,error:'Subscription expired'});
  res.json({ok:true,role:'user',user:found.username,expiresAt:found.expiresAt,canMakeVideo:found.canMakeVideo!==false,makeVideoOnly:!!found.makeVideoOnly});
});
app.post('/api/auth/check',(req,res)=>{const u=(req.body.username||'').trim();if(u===ADMIN_USER)return res.json({ok:true});const f=users.find(x=>x.username===u);if(!f||(f.expiresAt&&Date.now()>f.expiresAt))return res.json({ok:false});res.json({ok:true,expiresAt:f.expiresAt})});
app.get('/api/admin/users',(req,res)=>{if(req.headers['x-admin']!==ADMIN_PASS)return res.status(403).end();res.json(users)});
app.post('/api/admin/users',(req,res)=>{if(req.headers['x-admin']!==ADMIN_PASS)return res.status(403).end();const {username,password,durationMin,canMakeVideo,makeVideoOnly}=req.body;if(!username||!password)return res.status(400).json({error:'Fill fields'});users=users.filter(x=>x.username!==username.trim());users.push({username:username.trim(),password:password.trim(),durationMin:Number(durationMin)||0,firstLoginAt:null,expiresAt:null,canMakeVideo:!!canMakeVideo,makeVideoOnly:!!makeVideoOnly});saveUsers();res.json({ok:true,users})});
app.delete('/api/admin/users/:u',(req,res)=>{if(req.headers['x-admin']!==ADMIN_PASS)return res.status(403).end();users=users.filter(x=>x.username!==req.params.u);saveUsers();res.json({ok:true,users})});
app.get('/api/videos',(req,res)=>{const d=path.join(__dirname,'gifts_video');res.json(fs.existsSync(d)?fs.readdirSync(d).filter(f=>new RegExp('\\.(mp4|webm)$','i').test(f)):[])});
app.get('/api/slots',(req,res)=>res.json(slots));
app.post('/api/cmd',(req,res)=>{sendAll(req.body);res.json({ok:true})});
app.post('/api/host-video',(req,res)=>{try{const b64=(req.body.data||'').split(',').pop(),ext=(req.body.ext||'mp4').replace(/[^a-z0-9]/gi,'')||'mp4',fname=(req.body.target==='bg'?'bg_loop.':'host_loop.')+ext;fs.writeFileSync(path.join(__dirname,fname),Buffer.from(b64,'base64'));const url='/'+fname+'?v='+Date.now();sendAll({type:req.body.target==='bg'?'SET_BG_VID':'SET_HOST_VID',url});res.json({ok:true,url})}catch(e){res.status(500).json({ok:false})}});
app.post('/api/slots/seat',async(req,res)=>{const s=slots.find(x=>x.id===Number(req.body.slotId));if(!s)return res.status(400).json({error:'No slot'});const c=(req.body.username||'').split(AT).join('').trim();s.user=c?AT+c:null;if(req.body.customAvatar)s.avatar=req.body.customAvatar;else if(c)s.avatar=await getAvatar(c);else s.avatar=null;sendAll({type:'UPDATE_SLOTS',slots});res.json({success:true,slots})});
app.post('/api/slots/reset',(req,res)=>{const s=slots.find(x=>x.id===Number(req.body.slotId));if(s){s.user=null;s.avatar=null;s.diamonds=0}sendAll({type:'UPDATE_SLOTS',slots});res.json({success:true,slots})});
app.post('/api/gift',(req,res)=>{const p=req.body,s=slots.find(x=>x.id===Number(p.slotId));if(s)s.diamonds+=Number(p.coins||0);sendAll({...p,type:'PLAY_GIFT',slots});res.json({success:true,slots})});
wss.on('connection',ws=>{ws.send(JSON.stringify({type:'UPDATE_SLOTS',slots}));ws.on('message',m=>{try{sendAll(JSON.parse(m))}catch(e){}})});
server.listen(PORT,()=>console.log('SERVER OK: port',PORT));

