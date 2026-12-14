;(()=>{
 'use strict'
 const home=document.querySelector('#home'),pull=home.querySelector('.he-pull'),star=pull.querySelector('svg')
 const members=[...home.querySelectorAll('.company .sprite')]
 let drag=null,bounce=null,flight=[],delays=[]
 function clear(){
  for(const seed of flight)seed.remove()
  delays.forEach(clearTimeout);delays=[];flight=[]
 }
 function switchSky(d=0){
  clear()
  const dark=home.classList.toggle('he-night')
  pull.setAttribute('aria-pressed',String(dark))
  pull.setAttribute('aria-label',dark?'拉星星，回到白天':'拉星星，切换到夜晚')
  pull.querySelector('b').textContent=dark?'回白天':'拉一拉'
  chord(dark?[0,7,12,16,19]:[19,12,7])
  if(calm)return
  bounce?.cancel()
  bounce=pull.animate([{transform:'translateY('+Math.max(18,d)+'px)'},{transform:'translateY(-13px)'},{transform:'translateY(6px)'},{transform:'translateY(-3px)'},{transform:'translateY(0)'}],{duration:690,easing:'cubic-bezier(.23,.7,.27,1)'})
  const r=home.getBoundingClientRect(),s=star.getBoundingClientRect()
  burst(s.x+s.width/2,s.y+s.height/2,16)
  if(!dark)return
  // 五颗星各自落到一位精灵身旁，然后点亮脚下。
  const box=members.map(m=>m.getBoundingClientRect())
  members.forEach((m,i)=>{
   const b=box[i],x=s.x+s.width/2-r.x,y=s.y+s.height/2-r.y,u=b.x+b.width/2-r.x,v=b.y+b.height*.14-r.y
   const el=document.createElement('i')
   el.className='he-seed';el.setAttribute('aria-hidden','true')
   el.innerHTML='<svg><use href="#ntStar"/></svg>';home.append(el)
   flight.push(el)
   const span=615+i*115,delay=75+i*47
   const frames=[]
   for(let j=0;j<=24;j++){
    const t=j/24,arc=Math.sin(Math.PI*t),xx=x+(u-x)*t,yy=y+(v-y)*t-arc*Math.min(r.height*.17,48+28*i)
    frames.push({transform:'translate3d('+xx+'px,'+yy+'px,0) translate(-50%,-50%) rotate('+t*360+'deg) scale('+(.32+arc*.86)+')',opacity:Math.min(1,5*t,14*(1-t))})
   }
   el.animate(frames,{duration:span,delay,fill:'both',easing:'ease-in-out'}).onfinish=()=>el.remove()
   delays.push(setTimeout(()=>{
    if(current!==0||calm||document.hidden)return
    m.animate([{translate:'0 0'},{translate:'0 -6%'},{translate:'0 0'}],{duration:476,easing:'ease-in-out'})
    burst(u+r.x,v+r.y,11)
   },span+delay-58))
  })
 }
 pull.onpointerdown=e=>{
  if(e.button!==0||!e.isPrimary||drag)return
  bounce?.cancel();drag={id:e.pointerId,y:e.clientY,d:0};pull.setPointerCapture(e.pointerId)
 }
 pull.onpointermove=e=>{
  if(drag?.id!==e.pointerId)return
  drag.d=Math.min(75,Math.max(0,(e.clientY-drag.y)*.77))
  pull.style.transform='translateY('+drag.d+'px)'
 }
 function end(e){
  if(drag?.id!==e.pointerId)return
  const d=drag.d;pull.style.transform='';drag=null
  if(e.type==='pointerup')switchSky(d)
 }
 pull.onpointercancel=pull.onlostpointercapture=pull.onpointerup=end
 pull.onclick=e=>{if(e.detail===0)switchSky()}
 new IntersectionObserver(([entry])=>{if(!entry.isIntersecting)clear()}).observe(home)
})()
