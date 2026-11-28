(()=>{
  const c=document.getElementById('fire');
  if(!c)return;
  const ctx=c.getContext('2d');
  const W=370,H=305;
  c.width=W;c.height=H;

  const p=new Uint8Array(512);
  for(let i=0;i<256;i++)p[i]=i;
  for(let i=255;i>0;i--){const j=Math.floor(Math.random()*(i+1));[p[i],p[j]]=[p[j],p[i]];}
  for(let i=0;i<256;i++)p[i+256]=p[i];

  const fade=t=>t*t*t*(t*(t*6-15)+10);
  const lerp=(t,a,b)=>a+t*(b-a);
  const grad=(h,x,y,z)=>{const u=h<8?x:y,v=h<4?y:h===12||h===14?x:z;return((h&1)===0?u:-u)+((h&2)===0?v:-v)};
  function noise(x,y,z){
    const X=Math.floor(x)&255,Y=Math.floor(y)&255,Z=Math.floor(z)&255;
    x-=Math.floor(x);y-=Math.floor(y);z-=Math.floor(z);
    const u=fade(x),v=fade(y),w=fade(z);
    const A=p[X]+Y,AA=p[A]+Z,AB=p[A+1]+Z,B=p[X+1]+Y,BA=p[B]+Z,BB=p[B+1]+Z;
    return lerp(w,lerp(v,lerp(u,grad(p[AA],x,y,z),grad(p[BA],x-1,y,z)),lerp(u,grad(p[AB],x,y-1,z),grad(p[BB],x-1,y-1,z))),
                 lerp(v,lerp(u,grad(p[AA+1],x,y,z-1),grad(p[BA+1],x-1,y,z-1)),lerp(u,grad(p[AB+1],x,y-1,z-1),grad(p[BB+1],x-1,y-1,z-1))));
  }
  function fbm(x,y,z){
    let v=0,a=.5;
    for(let i=0;i<5;i++){v+=a*noise(x,y,z);x*=2.12;y*=2.12;a*=.48;}
    return v;
  }

  const off=document.createElement('canvas');
  const sW=185,sH=152;
  off.width=sW;off.height=sH;
  const octx=off.getContext('2d');
  const img=octx.createImageData(sW,sH);
  let t=0;

  (function loop(){
    t+=0.005;
    const d=img.data;
    for(let y=0;y<sH;y++){
      const ny=y/sH;
      const vMask=Math.pow(ny,1.85);
      for(let x=0;x<sW;x++){
        const nx=x/sW;
        const w1=fbm(nx*2.2+t*0.5,ny*2.2-t*0.25,t*0.3);
        const w2=fbm(nx*4.1-w1*1.3+t*0.35,ny*3.6+w1*0.9,t*0.25);
        let n=fbm(nx*3.5+w2*1.4+t*0.4,ny*3.1-t*0.2,t*0.3)+0.48;
        n=Math.max(0,Math.min(1,(n-0.34)*1.65));
        const density=n*vMask;
        const idx=(y*sW+x)*4;
        d[idx]=Math.min(255,30+density*195);
        d[idx+1]=Math.min(255,25+density*185);
        d[idx+2]=Math.min(255,95+density*160);
        d[idx+3]=Math.min(135,density*125);
      }
    }
    octx.putImageData(img,0,0);
    ctx.clearRect(0,0,W,H);
    ctx.drawImage(off,0,0,W,H);
    requestAnimationFrame(loop);
  })();
})();
