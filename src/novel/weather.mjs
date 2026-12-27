export class Weather{
 constructor(canvas){this.canvas=canvas;this.ctx=canvas.getContext('2d');this.rain=[];this.drops=[];this.particles=[];this.particleMode=null;this.mode='rain';this.reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;this.last=0;this.active=true;this.tick=this.tick.bind(this);addEventListener('resize',()=>this.resize());this.resize();requestAnimationFrame(this.tick);}
 resize(){this.w=innerWidth;this.h=innerHeight;const d=Math.min(devicePixelRatio,1.5);this.canvas.width=this.w*d;this.canvas.height=this.h*d;this.ctx.setTransform(d,0,0,d,0,0);}
 set(mode){this.mode=mode;this.canvas.dataset.atmosphere=mode;}
 tick(now){const dt=Math.min((now-this.last)/1000||.016,.05);this.last=now;const c=this.ctx;c.clearRect(0,0,this.w,this.h);if(!document.hidden&&!this.reduced&&this.active){const density=this.mode==='rain'?120:this.mode==='drizzle'?48:0;while(this.rain.length<density)this.rain.push({x:Math.random()*this.w,y:Math.random()*this.h,v:450+Math.random()*500,l:9+Math.random()*22});if(this.rain.length>density)this.rain.length=density;c.lineWidth=.8;for(const r of this.rain){r.x-=dt*90;r.y+=dt*r.v;if(r.y>this.h){r.y=-40;r.x=Math.random()*this.w;}c.strokeStyle='rgba(179,221,255,.18)';c.beginPath();c.moveTo(r.x,r.y);c.lineTo(r.x-3,r.y+r.l);c.stroke();}
 if(density&&Math.random()<dt*(this.mode==='rain'?2:.6))this.drops.push({x:Math.random()*this.w,y:Math.random()*this.h*.78,r:2+Math.random()*6,life:0,max:4+Math.random()*5});
 this.drops=this.drops.filter(d=>d.life<d.max);for(const d of this.drops){d.life+=dt;d.y+=dt*(1+d.life*.9);const a=Math.min(1,d.life)*Math.min(1,(d.max-d.life)/2);c.save();c.translate(d.x,d.y);c.scale(1,1.5);const g=c.createRadialGradient(-d.r*.3,-d.r*.3,0,0,0,d.r);g.addColorStop(0,`rgba(208,237,255,${a*.22})`);g.addColorStop(.55,`rgba(18,39,73,${a*.04})`);g.addColorStop(1,`rgba(185,224,255,${a*.2})`);c.fillStyle=g;c.beginPath();c.arc(0,0,d.r,0,Math.PI*2);c.fill();c.restore();}}
 this.drawAtmosphere(now,dt);this.canvas.dataset.drops=String(this.drops.length);requestAnimationFrame(this.tick);}
 effect(name){
  if(['rain','drizzle','clear','sun','moonlight','fog','snow','wind'].includes(name)){this.set(name);return;}
  if(name==='flash'||name==='lightning'){this.flash();if(name==='lightning')this.boltUntil=performance.now()+450;return;}
  if(['fireflies','embers','leaves','dust'].includes(name)){this.particleMode=name;this.particleUntil=performance.now()+12000;return;}
  if(this.reduced||!this.active)return;
  const art=document.getElementById('art');
  if(name==='shake')art.animate([{translate:'0 0'},{translate:'-6px 2px'},{translate:'5px -2px'},{translate:'-3px 0'},{translate:'0 0'}],{duration:340});
  if(name==='pulse')art.animate([{filter:'brightness(1)'},{filter:'brightness(1.2)'},{filter:'brightness(1)'}],{duration:650});
 }
 drawAtmosphere(now,dt){
  if(document.hidden||!this.active)return;const c=this.ctx,w=this.w,h=this.h;
  if(this.mode==='sun'||this.mode==='moonlight'){
   const sun=this.mode==='sun',x=w*(sun?.83:.77),y=h*.1,r=w*.7;
   const glow=c.createRadialGradient(x,y,0,x,y,r);glow.addColorStop(0,sun?'#ffdf9a44':'#a8c7ff2e');glow.addColorStop(.45,sun?'#f7c57613':'#9cbfff0a');glow.addColorStop(1,'transparent');c.fillStyle=glow;c.fillRect(0,0,w,h);
   if(!this.reduced){c.save();c.translate(x,y);for(let i=0;i<5;i++){const angle=.4+i*.17+Math.sin(now/16000+i)*.03;c.rotate(angle);const ray=c.createLinearGradient(0,0,0,h);ray.addColorStop(0,'#ffefb915');ray.addColorStop(1,'transparent');c.fillStyle=ray;c.beginPath();c.moveTo(0,0);c.lineTo(80,h);c.lineTo(-50,h);c.fill();c.rotate(-angle);}c.restore();}
  }
  if(this.mode==='fog'){for(let i=0;i<4;i++){const x=(i*w/3+(this.reduced?0:Math.sin(now/18000+i))*w*.12),y=h*(.45+i*.13);const g=c.createRadialGradient(x,y,0,x,y,w*.55);g.addColorStop(0,'#c6d9e918');g.addColorStop(1,'transparent');c.fillStyle=g;c.fillRect(0,0,w,h);}}
  if(this.reduced)return;
  const mode=['snow','wind'].includes(this.mode)?this.mode:now<(this.particleUntil??0)?this.particleMode:null;
  if(mode){while(this.particles.length<48)this.particles.push({x:Math.random()*w,y:Math.random()*h,r:1+Math.random()*3,phase:Math.random()*7,v:20+Math.random()*45});for(const p of this.particles){p.y+=dt*(mode==='embers'?-p.v:p.v);p.x+=dt*(mode==='wind'||mode==='leaves'?p.v*3:Math.sin(now/1500+p.phase)*15);if(p.y>h)p.y=0;if(p.y<0)p.y=h;if(p.x>w)p.x=0;c.save();c.translate(p.x,p.y);if(mode==='leaves'){c.rotate(now/1700+p.phase);c.fillStyle='#bd94556e';c.beginPath();c.ellipse(0,0,p.r*2,p.r,0,0,Math.PI*2);c.fill();}else{c.fillStyle=mode==='snow'?'#eff8ff9c':mode==='embers'?'#ffb36d88':mode==='fireflies'?`rgba(218,235,143,${.2+.5*Math.abs(Math.sin(now/1600+p.phase))})`:'#ead4a536';c.beginPath();c.arc(0,0,mode==='wind'?p.r*.4:p.r,0,Math.PI*2);c.fill();}c.restore();}}
  if(now<(this.boltUntil??0)){c.strokeStyle='#d9e9ffb0';c.lineWidth=2;c.shadowBlur=18;c.shadowColor='#a7ceff';c.beginPath();c.moveTo(w*.66,0);c.lineTo(w*.62,h*.17);c.lineTo(w*.65,h*.16);c.lineTo(w*.59,h*.38);c.stroke();c.shadowBlur=0;}
 }
 flash(){if(this.reduced||!this.active)return;const f=document.getElementById('lightning');f.getAnimations().forEach(a=>a.cancel());f.animate([{opacity:0},{opacity:.48,offset:.12},{opacity:.08,offset:.35},{opacity:0}],{duration:650});}
}
