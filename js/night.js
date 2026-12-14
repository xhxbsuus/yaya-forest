/* Night-light, plush friends and picture book. No network requests. */
(function(){
'use strict'
window.mountNight = function(el, {detail=()=>{}, chime=()=>{}, onWin=()=>{}} = {}){
 const $=s=>el.querySelector(s), all=s=>[...el.querySelectorAll(s)], litClass='nt-lit', winClass='nt-won'
 const pull=$('.nt-pull'), lamp=$('.nt-light'), sky=$('.nt-sky'), stars=$('.nt-const'), tip=$('.nt-tip')
 const reduced=()=>window.matchMedia('(prefers-reduced-motion:reduce)').matches||document.documentElement.classList.contains('still')||document.body.classList.contains('calm')
 let lit=false, won=false, picked=0, played=false, timers=[], drag=null, active=false, dirty=true
 const targets=[[54,31],[166,31],[64,190],[156,190],[110,132]].map(([x,y],i)=>{
  const b=document.createElement('button')
  b.type='button';b.style.left=x/2.2+'%';b.style.top=y/2.2+'%'
  b.setAttribute('aria-label','收集第'+(i+1)+'颗星')
  b.innerHTML='<svg aria-hidden="true" style="animation-delay:-'+(i*.72)+'s"><use href="#ntStar"/></svg>'
  b.addEventListener('click',()=>collect(b));stars.append(b);return b
 })
 const remind=()=>{
  tip.textContent=!lit?'拉一拉小星星，叫醒床头的夜灯。':won?'小牙星座亮啦！今晚，做个甜甜的梦。':picked?'再点亮 '+(5-picked)+' 颗星，看看它们会变成什么？':'点一点窗外的五颗星，找出神秘星座。'
 }
 function dance(node,frames,duration=740){
  if(!reduced()&&active&&node.animate)node.animate(frames,{duration,easing:'cubic-bezier(.24,.75,.29,1)'})
 }
 function collect(b){
  if(!lit||b.disabled)return
  b.disabled=true;picked++
  dance(b,[{scale:1},{scale:1.8},{scale:1}],510)
  if(picked===targets.length){
   won=true;el.classList.add(winClass)
   dance(lamp,[{transform:'none'},{transform:'translateY(-7%) rotate(-6deg)'},{transform:'translateY(-1%) rotate(5deg)'},{transform:'none'}],1150)
   dance($('.nt-toys'),[{transform:'none'},{transform:'translateY(-14%) rotate(4deg)'},{transform:'none'}],920)
   chime([12,16,19,24]);if(!played){played=true;onWin()}
  }else chime([7+picked*2,12+picked*2])
  remind()
 }
 function setLit(next,silent=false){
  lit=next;el.classList.toggle(litClass,lit)
  stars.hidden=!lit;remind()
  ;[pull,lamp,$('.nt-switch')].forEach(b=>b.setAttribute('aria-pressed',String(lit)))
  $('.nt-switch span').textContent=lit?'熄灭夜灯':'点亮夜灯'
  lamp.setAttribute('aria-label',(lit?'熄灭':'点亮')+'牙牙队长小夜灯')
  if(silent)return
  chime(lit?[7,12,16]:[12,7])
  if(lit){
   targets.forEach((b,i)=>dance(b,[{opacity:0,transform:'translate(-20vw,22vh) scale(.2)'},{opacity:1,transform:'translate(0,0) scale(1)'}],430+150*i))
  }
 }
 function stop(){timers.forEach(clearTimeout);timers=[]}
 function toggle(){stop();setLit(!lit)}
 function reset(){
  stop();won=false;played=false;picked=0;el.classList.remove(winClass)
  targets.forEach(b=>b.disabled=false);setLit(false,true)
 }
 function demo(){
  reset();setLit(true)
  ;[0,1,3,4,2].forEach((n,i)=>timers.push(setTimeout(()=>{if(active)collect(targets[n])},1100+i*435)))
 }
 lamp.addEventListener('click',toggle);$('.nt-switch').addEventListener('click',toggle)
 pull.addEventListener('pointerdown',e=>{
  if(e.button!==0||drag)return
  drag={id:e.pointerId,y:e.clientY,d:0}
  pull.setPointerCapture(e.pointerId)
 })
 pull.addEventListener('pointermove',e=>{
  if(drag?.id!==e.pointerId)return
  drag.d=Math.max(0,Math.min(63,e.clientY-drag.y));pull.style.transform='translateY('+drag.d+'px)'
 })
 function release(e){
  if(drag?.id!==e.pointerId)return
  let start=drag.d;drag=null;pull.style.transform=''
  dance(pull,[{transform:'translateY('+Math.max(start,28)+'px)'},{transform:'translateY(-9px)'},{transform:'translateY(4px)'},{transform:'none'}],620)
 }
 pull.addEventListener('pointerup',release);pull.addEventListener('pointercancel',release)
 pull.addEventListener('click',toggle)
 all('[data-nt-item]').forEach(btn=>btn.addEventListener('click',()=>{
  const n=Number(btn.dataset.ntItem)
  chime(n===12?[12,19]:[12,16]);detail(n===16&&!lit?17:n)
 }))
 // The string lights are painted once per viewport size.
 function paint(){
  dirty=false
  let seed=271
  const rand=()=> (seed=seed*16807%2147483647)/2147483647
  const width=el.clientWidth,height=el.clientHeight
  if(!width||!height){dirty=true;return}
  const ratio=Math.min(1.5,window.devicePixelRatio||1,2000/width)
  sky.width=width*ratio;sky.height=height*ratio
  const c=sky.getContext('2d');c.scale(ratio,ratio)
  function orb(x,y,r,ink){c.fillStyle=ink;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill()}
  function halo(x,y,r,color){
   const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,color);g.addColorStop(1,'transparent')
   c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r)
  }
  const u=Math.min(width/1100,height/640)
  c.globalCompositeOperation='screen'
  for(let i=0;i<Math.min(550,width*.27);i++){
   const x=rand()*width,y=rand()*height*.65,r=(.4+rand()**5*1.6)*Math.max(.7,u)
   c.globalAlpha=rand()*.8+.2
   if(i%6===0){
    halo(x,y,r*11,'#ffb034');orb(x,y,r,'#fff6a4')
   }else orb(x,y,r,'#d4f9ff')
   if(i%15===0){
    c.fillStyle='#ffeab7';c.fillRect(x-r*3,y-.4,6*r,.8);c.fillRect(x-.4,y-4*r,.8,r*8)
   }
  }
  c.globalAlpha=1;c.globalCompositeOperation='source-over'
  const mobile=width/height<.9
  for(const reverse of [false,true]){
   c.save()
   if(reverse){c.translate(width,0);c.scale(-1,1)}
   const at=t=>[width*(t*.54-.04),height*((mobile?.064:.136)*Math.sin(t*Math.PI)+.048-.065*t)]
   c.beginPath();for(let k=0;k<=100;k++)c.lineTo(...at(k/100))
   c.strokeStyle='#090c1b';c.lineWidth=3;c.stroke();c.strokeStyle='#bf7b47';c.lineWidth=1;c.stroke()
   const count=mobile?5:11
   for(let i=0;i<count;i++){
    const [x,y]=at((i+.35)/count),r=(mobile?2.25:3.7*u)*(.9+rand()*.3),j=y+4+r
    c.fillStyle='#cb9b53';c.fillRect(x-r*.5,y,r*.93,r+3)
    c.globalCompositeOperation='screen'
    halo(x,j,11*r,'#f98219a6');halo(x,j,r*4,'#ffbb0b');orb(x,j,r,'#fff4bc')
    c.globalCompositeOperation='source-over'
   }
   c.restore()
  }

 }
 function sync(){
  active=el.classList.contains('active')&&!document.hidden
  if(!active){stop();return}
  if(dirty)paint()
 }
 new MutationObserver(sync).observe(el,{attributes:true,attributeFilter:['class']})
 new ResizeObserver(()=>{dirty=true;if(active)paint()}).observe(el)
 document.addEventListener('visibilitychange',sync)
 ;(window.requestIdleCallback||((cb)=>setTimeout(cb,300)))(()=>{if(dirty)paint()})
 sync()
 return {toggle,demo,reset}
}
})()
