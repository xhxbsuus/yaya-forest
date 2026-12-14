(function(){
'use strict'
window.mountExpo=function(el){
 const q=s=>el.querySelector(s),stage=q('.ex-stage'),titles=q('#ex-title'),dots=q('#ex-dots')
 const works=[[20,'黄鹤楼下，春日集合'],[21,'长江大桥，落日巡游'],[22,'微笑剧场，今晚开演'],[23,'护牙实验室'],[2,'牙齿城堡大冒险']]
 let index=1,drag=null,noClick=false,raf=0
 const panels=[],bullets=[]
 const dialog=document.createElement('dialog')
 dialog.id='ex-zoom'
 dialog.innerHTML='<button class="x" aria-label="关闭海报">×</button><img alt=""><div></div>'
 document.body.append(dialog)
 dialog.querySelector('.x').onclick=()=>dialog.close()
 dialog.onclick=e=>{if(e.target===dialog)dialog.close()}
 function zoom(){
  const img=dialog.querySelector('img')
  img.src=panels[index].querySelector('img').src;img.alt=works[index][1]
  dialog.querySelector('div').textContent=works[index][1]
  if(!dialog.open)dialog.showModal()
 }
 for(const [i,[k,title]] of works.entries()){
  const b=document.createElement('button'),image=new Image(),dot=document.createElement('button')
  image.alt=title;image.draggable=false;image.decoding='async';image.loading='lazy';image.src=window.pic('art'+k)
  b.className='ex-panel';b.setAttribute('aria-label',title);b.append(image);stage.append(b);panels.push(b)
  const tag=document.createElement('span');tag.textContent='＋  放大看';b.append(tag)
  dot.setAttribute('aria-label',title);dots.append(dot);bullets.push(dot)
  dot.onclick=()=>show(i)
  b.onclick=e=>{if(e.detail&&noClick)return;if(index===i)zoom();else show(i)}
 }
 function show(n,silent=false){
  index=(n+5)%5
  const wide=works[index][0]===2||works[index][0]===23
  el.classList.toggle('ex-wide',wide)
  const p={0:'center',1:'right',2:'far-right','-1':'left','-2':'far-left'}
  panels.forEach((b,i)=>{
   const delta=(i-index+7)%5-2
   b.dataset.slot=p[delta]
   b.setAttribute('aria-pressed',String(i===index))
   bullets[i].setAttribute('aria-pressed',String(i===index))
  })
  titles.innerHTML='<span>0'+(index+1)+' / 05</span>'+works[index][1]
  if(dialog.open)zoom()
  if(!silent)chord([9+index,16+index])
 }
 const next=()=>show(index+1),prev=()=>show(index-1)
 q('.ex-next').onclick=next;q('.ex-prev').onclick=prev
 document.addEventListener('keydown',e=>{
  if(window.inPlace.front()!==8||(!dialog.open&&document.querySelector('dialog[open]:not(.ip-window)')&&!e.target.closest('.ip-window[data-page="posters"]'))||e.target.closest('input'))return
  if(e.key==='ArrowRight')next();else if(e.key==='ArrowLeft')prev()
 })
 stage.onpointerdown=e=>{
  if(e.button||drag)return
  noClick=false
  drag={x:e.clientX,id:e.pointerId,btn:e.target.closest('button')||stage,dx:0}
 }
 stage.onpointermove=e=>{
  if(!drag||drag.id!==e.pointerId)return
  drag.dx=e.clientX-drag.x
  if(Math.abs(drag.dx)>8&&!noClick){drag.btn.setPointerCapture(e.pointerId);noClick=true;stage.classList.add('pulling')}
  if(noClick&&!raf)raf=requestAnimationFrame(()=>{raf=0;if(drag)stage.style.translate=Math.max(-110,Math.min(110,drag.dx*.51))+'px 0'})
 }
 function up(e){
  if(!drag||drag.id!==e.pointerId)return
  let dx=drag.dx;drag=null;stage.classList.remove('pulling');stage.style.translate=''
  if(e.type==='pointerup'&&Math.abs(dx)>34){if(dx<0)next();else prev()}
 }
 stage.onpointerup=stage.onpointercancel=stage.onlostpointercapture=up
 window.addEventListener('pointerup',up)
 show(1,true);return {prev,next,reset:()=>show(1,true)}
}
})()
