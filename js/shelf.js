/* 书架对应四份原书。阅读页码按原扫描顺序计。 */
;(()=>{
 'use strict'
 const books=window.yayaBooks, root=document.getElementById('family')
 const q=s=>root.querySelector(s),desk=q('.fy-library'),lesson=q('.lesson-inner')
 const rack=q('.fy-covers'),stack=q('.fy-volumes'),read=q('#fy-read'),cards=q('#fy-cards')
 const toggleCards=on=>{
  desk.hidden=on;lesson.hidden=!on
  root.classList.toggle('fy-showcards',on)
  if(on){q('.fy-back').focus({preventScroll:true});bookAt(showing,false)}
 }
 let n=0, touch, blockClick=0
 function resume(){
  let page
  try{page=Number(localStorage.getItem('yaya:reader:'+books[n].pages[0]))}catch{}
  read.firstElementChild.textContent=page>1&&page<=books[n].pages.length?'接着读 · '+page+' 页':'开始共读'
 }
 function show(i,motion=true){
  n=(i+books.length)%books.length
  for(let k=0;k<books.length;k++){
   const picked=k===n,btn=stack.children[k]
   rack.children[k].setAttribute('aria-pressed',String(picked))
   btn.setAttribute('aria-hidden',String(!picked))
   btn.tabIndex=picked?0:-1
   btn.classList.toggle('fy-current',picked)
  }
  const b=books[n]
  q('.fy-title h3').textContent=b.title
  q('.fy-title span').textContent=b.pages.length+' 页'
  q('.fy-copy p').textContent=b.intro
  resume()
  if(motion&&!calm){
   const p=q('.fy-copy');p.getAnimations().forEach(a=>a.cancel())
   p.animate([{opacity:.2,transform:'translateY(9px)'},{opacity:1,transform:'none'}],{duration:380,easing:'ease-out'})
   if(current===11)note(12,.35,.06)
  }
 }
 function open(i){
  if(performance.now()<blockClick)return
  window.openBookShelf(i)
 }
 for(const [i,b] of books.entries()){
  const cover=window.pic(b.pages[0])
  const btn=document.createElement('button')
  btn.className='fy-volume';btn.setAttribute('aria-label','阅读《'+b.title+'》')
  btn.style.setProperty('--cloth',b.color)
  btn.innerHTML='<span class="fy-object"><i class="fy-backcover"></i><i class="fy-pages"></i><i class="fy-side"></i><i class="fy-head"></i><span class="fy-cover"><img loading="lazy" decoding="async" alt="" draggable="false" src="'+cover+'"></span></span>'
  btn.onclick=()=>open(i)
  stack.append(btn)
  const tab=document.createElement('button')
  tab.className='fy-choice';tab.setAttribute('aria-label','选择《'+b.title+'》')
  tab.title=b.title
  tab.innerHTML='<span><img loading="lazy" decoding="async" alt="" draggable="false" src="'+cover+'"></span>'
  tab.onclick=()=>i===n?open(n):show(i)
  rack.append(tab)
 }
 const step=dir=>show(n+dir)
 stack.onpointerdown=e=>{if(e.button===0&&e.isPrimary)touch={x:e.clientX,y:e.clientY,id:e.pointerId}}
 stack.onpointerup=e=>{
  if(!touch||touch.id!==e.pointerId)return
  const x=e.clientX-touch.x, y=e.clientY-touch.y;touch=null
  if(Math.abs(x)>38&&Math.abs(y)<Math.abs(x)){
   blockClick=performance.now()+340;step(x>0?-1:1)
  }
 }
 stack.onpointercancel=()=>{touch=null}
 read.onclick=()=>open(n)
 cards.onclick=()=>toggleCards(true)
 q('.fy-back').onclick=()=>{toggleCards(false);cards.focus({preventScroll:true})}
 q('.fy-flip').onclick=()=>open('cards')
 document.addEventListener('close',e=>{
  if(e.target.id!=='yy-binder')return
  const val=+e.target.querySelector('select').value
  if(books[val])show(val,false)
  else resume()
 },true)
 window.forestShelf={step,showBooks:()=>toggleCards(false),position:()=>[n,desk.hidden],restore:a=>{if(a){show(a[0],false);if(a[1]){desk.hidden=true;lesson.hidden=false;root.classList.add('fy-showcards')}else toggleCards(false)}}}
 show(0,false)
})()
