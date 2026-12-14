/* 森林谜影 · 纪念票 */
(function(){
'use strict'
const W=1410,H=600,S=1078,names=['益牙牙','牙牙队长','美牙牙','壮牙牙','乖牙牙']
const ink='#10463e',gold='#be853e',light='#ffde8c',ivory='#fff5d4',teal='#237865',pi=Math.PI
const family='"PingFang SC","Microsoft YaHei",sans-serif'
const latin='Georgia,"Times New Roman",serif'
const scalePaper=matchMedia('(pointer:coarse)').matches?1:2
const paper=(d=scalePaper)=>Object.assign(document.createElement('canvas'),{width:W*d,height:H*d})
function painter(canvas){
 const c=canvas.getContext('2d')
 const ratio=canvas.width/W;c.setTransform(ratio,0,0,ratio,0,0)
 c.clearRect(0,0,W,H)
 c.lineJoin='round'; c.lineCap='round'
 const path=(d,fill,stroke,width=1)=>{
   const p=typeof d==='string'?new Path2D(d):d
   if(fill){c.fillStyle=fill;c.fill(p)}
   if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.stroke(p)}
   return p
 }
 const oval=(x,y,r,s,f,e,w)=>{const p=new Path2D();p.ellipse(x,y,r,s,0,0,2*pi);return path(p,f,e,w)}
 const rect=(x,y,w,h,r,f,b,t)=>{const p=new Path2D();p.roundRect(x,y,w,h,r);return path(p,f,b,t)}
 const text=(s,x,y,sz,max,color=ink,weight=700,font=family)=>{
   c.font=weight+' '+sz+'px '+font;c.fillStyle=color;c.textAlign='center';c.textBaseline='middle'
   c.fillText(s,x,y,max)
 }
 const grad=(x1,y1,x2,y2,...colors)=>{
   const g=c.createLinearGradient(x1,y1,x2,y2)
   colors.forEach((color,i)=>g.addColorStop(i/(colors.length-1),color));return g
 }
 const star=(x,y,r,color=light)=>{
   c.save();c.translate(x,y);c.scale(r/10,r/10)
   path('M0 -12 Q1 -1 10 0 Q1 1 0 12 Q-1 1 -10 0 Q-1 -1 0 -12Z',color)
   c.restore()
 }
 const sprig=(x,y,r,color,angle=0,rev=1)=>{
   c.save();c.translate(x,y);c.rotate(angle);c.scale(rev*r,r)
   path('M0 0 Q24 3 56 -45',null,color,2.5)
   for(const [x,y,a] of [[8,-1,.4],[18,-8,-1.13],[25,-11,.15],[33,-22,-1.2],[42,-26,-.02],[46,-34,-1.04],[53,-42,-.61]]){
     c.save();c.translate(x,y);c.rotate(a)
     path('M0 0 Q11 -12 22 0 Q11 9 0 0Z',color);c.restore()
   }
   c.restore()
 }
 function divider(x,y,w,color=gold){
   c.save();c.translate(x,y);star(0,0,12,color)
   for(const i of [1,-1]){c.scale(i,1);oval(23,0,3,3,color);path('M33 0L'+(w/2)+' 0',null,color,1.6)}
   c.restore()
 }
 function moon(x,y,sz,f){
   c.save();c.translate(x,y);c.scale(sz/20,sz/20);path('M-3 -20 A20 20 0 1 0 20 4 C4 10 -10 -5 -3 -20Z',f);star(12,-12,6,f);c.restore()
 }
 function sun(x,y,sz,f){
   c.save();c.translate(x,y);c.scale(sz/20,sz/20);oval(0,0,12,12,f)
   for(let i=0;i<8;i++){c.rotate(pi/4);path('M0 -17V-21',null,f,3.6)}
   c.restore()
 }
 function tooth(x,y,s,f,eye){
   c.save();c.translate(x,y);c.scale(s,s)
   path('M0 -39 C-18 -47 -48 -54 -54 -22 C-60 3 -42 48 -29 51 C-12 55 -16 18 0 18 C16 18 12 55 29 51 C42 48 60 3 54 -22 C48 -54 18 -47 0 -39Z',f)
   for(const i of [-1,1]){oval(i*23,-8,4,6,eye);oval(i*33,-1,7,3.5,eye)}
   path('M-10 -2Q0 11 10 -2',null,eye,3.4);c.restore()
 }
 function stock(back){
   c.save();rect(0,0,W,H,28,grad(0,0,280,600,'#fff4cc','#fff9e5','#ffedc7'))
   c.clip(rect(0,0,W,H,28))
   const start=back?0:S
   rect(start,0,W-S,H,0,grad(start,0,start+280,H,'#0d403b','#126353','#093d36'))
   for(const i of [0,1]){
     const x=i?start:back?W-S:0,n=i?W-S:S
     c.save();c.clip(rect(x,0,n,H,0));c.globalAlpha=i?.07:.045
     for(let k=-620;k<W;k+=14) path('M'+(x+k)+' 0l600 600',null,i?'#fcebc9':'#b97b2b',1.5)
     c.restore()
     const border=i?light:gold
     rect(x+22,22,n-44,H-44,17,null,border,2.7)
     rect(x+30,30,n-60,H-60,12,null,border,1)
     for(const u of [x+42,x+n-42]) for(const v of [42,H-42]) star(u,v,8,border)
   }
   c.restore()
 }
 function finish(back,grain){
   c.save();c.globalAlpha=.115;c.globalCompositeOperation='multiply'
   c.fillStyle=c.createPattern(grain,'repeat');c.fillRect(0,0,W,H)
   c.restore();c.save()
   c.globalCompositeOperation='destination-out'
   const x=back?W-S:S
   for(const y of [0,H])oval(x,y,24,24,'#000')
   for(let y=43;y<577;y+=15)oval(x,y,3.1,3.1,'#000')
   for(let y=41;y<580;y+=20){oval(0,y,6.2,6.2,'#000');oval(W,y,6.2,6.2,'#000')}
   c.restore()
   // Restore the transparent die-cut perimeter after printing the paper grain.
   c.save();c.globalCompositeOperation='destination-in';rect(0,0,W,H,28,'#000');c.restore()
 }
 function portrait(a,hero){
   c.save();c.translate(253,0)
   const arch=new Path2D('M-182 494V244A182 182 0 0 1 182 244V494Z')
   path(arch,grad(0,66,0,494,'#083b3f','#4a9c8c','#ffd89d'),gold,12)
   c.save();c.clip(arch)
   if(a.night){c.drawImage(a.night,-425,56,850,478);rect(-188,50,376,460,0,'#18434329')}
   for(let i=0;i<27;i++)star(Math.sin(i*13)*166,80+(i*107)%357,3+(i*3)%9,'#fff0a6')
   const p=a['c'+hero]
   if(p){
     const sz=[308,277,321,315,292][hero]
     c.shadowColor='#082a3866';c.shadowBlur=27;c.shadowOffsetY=15
     c.drawImage(p,-sz/2+[0,0,8,0,0][hero],[89,95,95,83,87][hero],sz,sz*p.naturalHeight/p.naturalWidth)
     c.shadowColor='transparent'
   }else tooth(0,278,1.9,ivory,ink)
   for(const i of [1,-1]){
     c.scale(i,1);sprig(192,465,1.05,'#205544',1,-1);sprig(188,466,.94,'#9eb474',.58,-1)
   }
   c.restore();path(arch,null,'#fff1ae',3)
   path('M-195 451V245A195 195 0 0 1 195 245V451',null,gold,2.2)
   for(const j of [-1,1]){sprig(j*132,444,1.11,teal,-.37*j,j);star(j*148,206,15,'#fff4ae')}
   path('M-208 459H208L192 491L208 525H-208L-192 491Z','#124238','#f1c875',3)
   rect(-165,442,330,77,14,ink,light,3)
   text(names[hero],0,483,43,210,ivory);star(-133,481,11);star(133,481,11)
   c.restore()
 }
 function stub(earned){
   const x=1244
   text('纪 念 票 根',x,83,31,220,ivory)
   divider(x,137,192,light)
   if(!earned){
     c.save();c.setLineDash([7,9]);oval(x,291,109,109,null,'#f2d9a595',3);c.restore()
     tooth(x,273,.78,'#fde3ab',ink);star(x+53,229,12)
     text('待盖章',x,346,24,155,ivory,600)
   }
   text(earned?'三灯已点亮':'点亮三灯集章',x,448,29,236,ivory)
   for(let i=-1;i<2;i++){
     oval(x+i*60,515,14,14,earned?'#ffdb7b':'#17493f','#ffdd99',2)
     star(x+i*60,515,8,earned?ink:'#ffdd99')
   }
 }
 function seal(avatar,hero){
   c.save();c.translate(1244,290);c.rotate(-.18)
   const p=new Path2D()
   for(let i=0;i<96;i++){const r=i%2?117:124; p.lineTo(r*Math.cos(i*pi/48),r*Math.sin(i*pi/48))}p.closePath()
   c.shadowColor='#07292188';c.shadowBlur=16;c.shadowOffsetY=10
   path(p,grad(-120,-100,120,90,'#b87d2e','#ffdfa2','#fff3b6','#d09238','#f9d581'))
   c.shadowColor='transparent'
   oval(0,0,106,106,'#a8462e','#fef1c2',3)
   oval(0,0,97,97,null,'#ffe6a8',1.9)
   if(avatar){
     c.save();const circle=oval(0,-18,55,55,'#ffedb6',light,3);c.clip(circle);
     const size=[105,116,112,108,107][hero]
     c.drawImage(avatar,-size/2,-72,size,size*avatar.naturalHeight/avatar.naturalWidth);c.restore()
   }else tooth(0,-21,.87,'#ffedb6','#9c4325')
   sprig(-36,16,.66,light,.18,-1);sprig(36,16,.66,light,-.18)
   star(0,-83,8,ivory)
   text('点灯员',0,61,30,157,ivory,800)
   c.restore()
 }
 function front(a,hero,id,earned){
   stock(false);portrait(a,hero)
   c.save();c.translate(748,0)
   const foil=grad(-246,0,245,0,'#9e6f2c','#e0aa52','#a3632e')
   text('牙 牙 精 灵 剧 场',0,105,33,330,ink,700)
   sprig(-169,118,.82,foil,-.25,-1);sprig(169,118,.82,foil,.25)
   for(let i=0;i<4;i++){
     c.save();c.translate((i-1.5)*132,[226,218,225,216][i]);c.rotate([-.053,.036,-.045,.075][i])
     c.scale(.633,.685);c.translate(-88,-86);c.lineCap='round';c.lineJoin='round'
     for(const [dy,col,w] of [[9,'#e2b86b',2],[0,ink,0]]){
       c.save();c.translate(0,dy);c.strokeStyle=col
       for(const [weight,d] of window.letterArt[i]){
         c.lineWidth=weight+w;c.stroke(new Path2D(d))
       }
       c.restore()
     }
     c.restore()
   }
   text('F O R E S T    M Y S T E R Y',0,340,26,492,'#925d25',600,latin)
   divider(0,390,518)
   for(let j=0;j<2;j++){
     let x=j?116:-140
     text(j?'纪念编号':'座位号',x,438,25,170,'#84511e',500)
     text(j?id:'A-01',x,502,j?41:53,j?244:205,ink,700,latin)
   }
   path('M-22 434V518',null,gold,1.7)
   c.restore();stub(earned)
 }
 function back(bits){
   stock(true)
   tooth(166,157,.97,ivory,ink);star(232,98,15);star(95,184,10)
   text('护牙记录',166,264,44,228,ivory);text('早 晚 各 一 次',166,328,26,220,light)
   divider(166,380,190,light)
   text(bits.filter(Boolean).length+' / 14',166,461,53,216,ivory,700,latin)
   text('已完成',166,518,26,215,light)
   text('七 天 护 牙 卡',871,105,54,560,ink,800)
   sprig(639,127,1.02,gold,-.28,-1);sprig(1103,127,1.02,gold,.28,1)
   for(let i=0;i<7;i++){
     const x=538+124*i
     text(['周一','周二','周三','周四','周五','周六','周日'][i],x,205,32,112,ink,600)
     for(let y=0;y<2;y++){
       const cy=304+y*126,mark=bits[i+y*7],col=y?'#367f83':'#c87224'
       rect(x-52,cy-50,104,100,20,mark?(y?'#d0ece8':'#ffe09d'):'#fff9e4',mark?col:'#d1b17a',2.6)
       if(mark){
         c.save();c.translate(x,cy)
         path('M-24 -1L-6 19L27 -21',null,col,12);star(26,18,9,col);c.restore()
       }else oval(x,cy,4,4,'#ceb884')
     }
   }
   sun(416,304,30,'#dc882d');moon(416,430,29,teal)
   text('刷完牙，再给自己打个勾。',871,533,28,780,ink,500)
 }
 return {front,back,finish,seal}
}


function makePaper(){
 const g=Object.assign(document.createElement('canvas'),{width:192,height:192}),c=g.getContext('2d')
 const img=c.createImageData(192,192);let seed=93
 for(let i=0;i<img.data.length;i+=4){
   seed=seed*16807%2147483647
   const color=122+Math.floor(seed/2147483647*133)
   img.data[i]=img.data[i+1]=img.data[i+2]=color;img.data[i+3]=255
 }
 c.putImageData(img,0,0);return g
}
function mountTicket(container){
 if(typeof container==='string')container=document.querySelector(container)
 const front=paper(),back=paper(),seal=paper(),grain=makePaper()
 const el=(name,p,type='div')=>{const o=document.createElement(type);o.className=name;p.append(o);return o}
 container.replaceChildren()
 const root=el('yy-ticket',container),rotor=el('yy-ticket__rotor',root),
       a=el('yy-ticket__face',rotor),b=el('yy-ticket__face yy-ticket__back',rotor)
 a.append(front,seal);b.append(back)
 seal.className='yy-ticket__seal'
 const sheen=el('yy-ticket__foil',a)
 let hero=1,id='YY-264137',earned=false,reversed=false,lastDraw=''
 const key='yaya.forest.7day.v1',bits=new Array(14).fill(false)
 try{const arr=JSON.parse(localStorage.getItem(key));if(Array.isArray(arr))bits.forEach((_,i)=>bits[i]=!!arr[i])}catch{}
 const hits=[],art={}
 function draw(){
   const f=painter(front)
   f.front(art,hero,id,earned)
   f.finish(false,grain)
   seal.hidden=!earned
   if(earned)painter(seal).seal(art['c'+hero],hero)
   flipA.setAttribute('aria-label',names[hero]+'的森林谜影纪念票，编号'+id+(earned?'，已盖点灯员章':'，等待集章')+'。点击翻到七天护牙卡')
 }
 function drawBack(){
   const f=painter(back)
   f.back(bits);f.finish(true,grain)
   hits.forEach((h,i)=>h.setAttribute('aria-pressed',String(bits[i])))
 }
 function flip(){
   reversed=!reversed
   root.classList.toggle('yy-ticket--reverse',reversed)
   a.inert=reversed;b.inert=!reversed
   root.dataset.side=reversed?'back':'front'
   container.dispatchEvent(new CustomEvent('ticketflip',{bubbles:true,detail:{back:reversed}}))
   if(root.matches(':focus-within')||document.activeElement===document.body){
     ;(reversed?flipB:flipA).focus({preventScroll:true})
   }
   return reversed
 }
 function btn(parent,label,fn,kind){
   let h=el('yy-ticket__'+kind,parent,'button');h.type='button'
   h.setAttribute('aria-label',label)
   h.addEventListener('click',e=>{e.stopPropagation();fn()})
   return h
 }
 const flipA=btn(a,'翻到七天护牙卡',flip,'turn'),flipB=btn(b,'翻回纪念票正面',flip,'turn')
 b.inert=true;root.dataset.side='front'
 for(let i=0;i<14;i++){
   let h=btn(b,'周'+'一二三四五六日'[i%7]+(i<7?'早晨':'睡前')+'刷牙',()=>{
     bits[i]=!bits[i]
     try{localStorage.setItem(key,JSON.stringify(bits))}catch{}
     drawBack()
   },'day')
   h.style.left=(478+124*(i%7))/W*100+'%';h.style.top=(i<7?243:369)/H*100+'%'
   hits.push(h)
 }
 const cache=new Map()
 function load(k){
   const src=window.pic(k)
   if(!src)return Promise.resolve()
   if(!cache.has(k))cache.set(k,new Promise(resolve=>{
     const p=new Image()
     p.onload=()=>{art[k]=p;resolve();if(lastDraw&&(!art.night||!art['c'+hero]))return;if(lastDraw)draw()}
     p.onerror=()=>{cache.delete(k);resolve()};p.src=src
   }))
   return cache.get(k)
 }
 function animate(){
   if(matchMedia('(prefers-reduced-motion: reduce)').matches)return
   const press=()=>{
     if(!earned)return
     seal.animate([{transform:'scale(2.2) rotate(-19deg)',opacity:0},{opacity:1,offset:.33},{transform:'scale(.9)',offset:.65},{transform:'scale(1.06) rotate(-1deg)',offset:.83},{transform:'scale(1)'}],{duration:695,easing:'cubic-bezier(.24,.73,.28,.99)'})
     for(let i=0;i<11;i++){
       const spark=el('yy-ticket__spark',a),angle=2*pi*i/11
       const r=142+i%3*35
       const frames=[0,1].map(k=>({left:(1244+Math.cos(angle)*(100+k*r))/W*100+'%',top:(291+Math.sin(angle)*(100+k*r))/H*100+'%',transform:'translate(-50%,-50%) rotate('+k*125+'deg) scale('+(k?0:1)+')',opacity:k?0:1}))
       const anim=spark.animate(frames,{duration:635,delay:277,easing:'ease-out',fill:'both'})
       anim.onfinish=()=>spark.remove()
     }
   }
   if('IntersectionObserver' in window){
     const view=new IntersectionObserver(entries=>{if(entries[0].isIntersecting){view.disconnect();press()}},{threshold:.32})
     view.observe(root)
   }else press()
 }
 function update(state={}){
   if(!lastDraw)drawBack();
   const before=earned
   if(state.hero!=null)hero=Math.min(4,Math.max(0,Number(state.hero)|0))
   if(state.id!=null)id=String(state.id)
   if(state.earned!=null)earned=!!state.earned
   const key=hero+'|'+id+'|'+earned
   if(key!==lastDraw){lastDraw=key;if(art.night&&art['c'+hero])draw()}
   load('c'+hero);load('night')
   if(earned&&!before){if(reversed)flip();animate()}
 }
 async function exportImage(download=false){
   await Promise.all([load('c'+hero),load('night')])
   if(!art.night||!art['c'+hero])throw Error('纪念票素材尚未准备好')
   const out=document.createElement('canvas')
   const gap=72,pad=74
   out.width=W*2+pad*2;out.height=4*H+gap+pad*2
   const c=out.getContext('2d');c.fillStyle='#fff';c.fillRect(0,0,out.width,out.height)
   if(scalePaper===1){
    const layer=paper(2),f=painter(layer)
    f.front(art,hero,id,earned);f.finish(false,grain);c.drawImage(layer,pad,pad)
    if(earned){painter(layer).seal(art['c'+hero],hero);c.drawImage(layer,pad,pad)}
    const g=painter(layer);g.back(bits);g.finish(true,grain);c.drawImage(layer,pad,pad+H*2+gap)
    layer.width=layer.height=0
   }else{
    c.drawImage(front,pad,pad)
    if(earned)c.drawImage(seal,pad,pad)
    c.drawImage(back,pad,pad+H*2+gap)
   }
   if(download&&out.toBlob){
     const blob=await new Promise(resolve=>out.toBlob(resolve,'image/png'))
     if(blob){const url=URL.createObjectURL(blob);setTimeout(()=>URL.revokeObjectURL(url),60000);return url}
   }
   return out.toDataURL('image/png')
 }
 async function save(){
   let src
   src=await exportImage(true)
   const a=document.createElement('a')
   a.download='森林谜影·'+names[hero]+'·双面纪念票_'+id+'.png'
   a.href=src;document.body.append(a);a.click();a.remove()
 }
 async function print(){
   let src;try{src=await exportImage()}catch{toast('票面还在准备，稍后再打印');return}
   const frame=document.createElement('iframe')
   frame.title='森林谜影双面纪念票打印'
   frame.style.cssText='position:fixed;top:0;left:0;width:1px;height:1px;pointer-events:none;opacity:0;border:0;'
   document.body.append(frame)
   const d=frame.contentDocument,win=frame.contentWindow
   d.title='森林谜影·纪念票与七天护牙卡'
   const style=d.createElement('style')
   style.textContent='@page {size:A4 portrait;margin:10mm}body{margin:0}img{display:block;width:100%;max-width:190mm;height:auto}'
   d.head.append(style)
   const img=d.createElement('img');d.body.append(img)
   img.src=src;await img.decode()
   win.addEventListener('afterprint',()=>setTimeout(()=>frame.remove(),500),{once:true})
   win.focus();win.print()
   setTimeout(()=>frame.remove(),180000)
 }
 if(document.fonts)document.fonts.load('134px ybDisplay','森林谜影').then(()=>{if(lastDraw)draw()},()=>{})
 return {update,flip,save,print}
}
window.mountTicket=mountTicket
})()

