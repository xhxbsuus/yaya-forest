/* 五张独立收藏卡。外层叠放，内层各自投影，避免翻面时被相邻卡片切穿。 */
(function(){
'use strict'
window.makeDeck=function(host,{people,pic,select,quiet,tone}){
 const cards=[], hues=[['#4c8280','#14424c'],['#258271','#114135'],['#c66471','#762e4f'],['#b1722a','#693c24'],['#415b96','#27264c']]
 let active=-1,drag=null,ignoreTap=false,pending=-1,transfer=0
 const ease='cubic-bezier(.2,.7,.22,1)',spring='cubic-bezier(.25,1.27,.38,1)'
 const emblem='<svg viewBox="0 0 90 43" aria-hidden="true"><path d="M3 33Q16 13 37 20Q26 38 3 33M53 20Q69 9 87 33Q68 37 53 20M45 32Q31 17 45 2Q60 14 45 32" fill="currentColor"/><path d="m5 32 23-9m57 9-22-9M45 5v13" stroke="#986637" fill="none" stroke-width="1.4"/></svg>'
 const trim='<svg class="dc-trim" viewBox="0 0 400 540" preserveAspectRatio="none" aria-hidden="true"><path d="M40 15H360Q361 39 385 40V500Q361 501 360 525H40Q39 501 15 500V40Q39 39 40 15Z" fill="none" stroke="#ffe696" stroke-width="1.9"/><path d="M45 20H355Q358 41 380 45V495Q358 499 355 520H45Q42 499 20 495V45Q42 41 45 20Z" fill="none" stroke="#ecc275" stroke-width=".65"/><g fill="#ffe8a0"><path d="m23 14 3 7 7 2-7 3-3 7-3-7-7-3 7-2z"/><path d="m377 14 3 7 7 2-7 3-3 7-3-7-7-3 7-2zM23 508l3 7 7 2-7 3-3 7-3-7-7-3 7-2zM377 508l3 7 7 2-7 3-3 7-3-7-7-3 7-2z"/></g></svg>'
 const star='<svg aria-hidden="true"><use href="#star"/></svg>'
 for(const [i,[name,job,tools,desc,story]] of people.entries()){
  const slot=document.createElement('div')
  slot.className='dc-slot'
  slot.style.cssText='--face:'+hues[i][0]+';--edge:'+hues[i][1]+';--pos:'+(38+i*8)+'%'
  slot.innerHTML='<button class="dc-touch" type="button" aria-label="翻转'+name+'的收藏卡" aria-pressed="false"><span class="dc-turn"><span class="dc-slab"></span><span class="dc-face dc-f">'+
   '<span class="dc-bite"></span>'+trim+'<span class="dc-no">Nº 0'+(i+1)+'</span><span class="dc-leaves">'+emblem+'</span>'+
   '<span class="dc-mini">'+star+star+star+'</span><span class="dc-shadow"></span><img class="dc-hero" alt="'+name+'" src="'+pic('c'+i)+'"><span class="dc-foot"><b>'+name+'</b><small>↻　翻面</small></span><span class="dc-flare"></span></span>'+
   '<span class="dc-face dc-b">'+trim+'<span class="dc-leaves">'+emblem+'</span><span class="dc-small">伙 伴 装 备</span><img alt="'+tools+'" src="'+pic('b'+i)+'"><b>'+tools+'</b><span class="dc-quote">'+story+'</span><small>↻　翻回正面</small><span class="dc-flare"></span></span></span></button>'
  host.append(slot)
  const button=slot.firstChild,turn=button.firstChild
  const card={i,slot,button,turn,base:'',flipped:false,order:i}
  cards.push(card)
  button.addEventListener('click',e=>{if(e.detail&&ignoreTap){ignoreTap=false;return}if(active===i)flip(card,!card.flipped)})
  button.addEventListener('pointerdown',e=>{
   if(e.button!==0||drag||i!==active)return
   ignoreTap=false;drag={x:e.clientX,y:e.clientY,d:0,id:e.pointerId,card};button.setPointerCapture(e.pointerId)
  })
  button.addEventListener('pointermove',e=>{
   if(!drag||drag.id!==e.pointerId||drag.card!==card)return
   let dx=e.clientX-drag.x
   if(Math.abs(dx)>7&&Math.abs(dx)>Math.abs(e.clientY-drag.y))ignoreTap=true
   if(!ignoreTap||quiet())return
   drag.d=Math.tanh(dx/210)
   button.style.transform='translate3d('+drag.d*23+'%,0,0) rotateY('+(-drag.d*26)+'deg) rotateZ('+drag.d*5+'deg)'
  })
  function release(e){
   if(!drag||drag.id!==e.pointerId||drag.card!==card)return
   let dx=e.clientX-drag.x;drag=null
   if(e.type==='pointerup'&&ignoreTap&&Math.abs(dx)>36)select((i+(dx<0?1:4))%5)
   if(button.style.transform&&!quiet())button.animate([{transform:button.style.transform},{transform:'none'}],{duration:340,easing:ease})
   button.style.transform=''
  }
  button.onpointerup=button.onpointercancel=button.onlostpointercapture=release
 }
 function shine(card,delay=0){
  const strip=card.turn.querySelector(card.flipped?'.dc-b .dc-flare':'.dc-f .dc-flare')
  strip.getAnimations().forEach(a=>a.cancel())
  strip.animate([{transform:'translateX(-114%)'},{transform:'translateX(117%)'}],{duration:660,delay,easing:'ease-out'})
 }
 function flip(card,yes){
  if(card.flipped===yes)return
  card.flipped=yes;card.button.classList.toggle('flipped',yes);card.button.setAttribute('aria-pressed',yes)
  if(quiet())return
  card.button.animate([{transform:'translateZ(0) rotateX(0deg)'},{transform:'translateZ(62px) rotateX(-5deg)',offset:.44},{transform:'translateZ(0) rotateX(0deg)'}],{duration:725,easing:'cubic-bezier(.32,.07,.27,1)'})
  shine(card,310);tone(16)
 }
 const poses=['rotateZ(-4deg) translate3d(0,0,0)','rotateZ(5deg) translate3d(3%,-2%,0)','rotateZ(12deg) translate3d(5.5%,-2%,0)','rotateZ(9deg) translate3d(3%,-1%,0)','rotateZ(7deg) translate3d(2%,0%,0)']
 function show(n,anim){
  const from=active
  if(n===from){if(anim&&cards[n].flipped)flip(cards[n],false);return}
  const direction=(n-from+5)%5<=2?-1:1
  active=n
  const to=cards[n],was=cards[from]
  const moving=anim&&!quiet()&&from!==-1
  if(was)was.button.removeAttribute('id')
  to.button.id='roleCard'
  const order=[n,...cards.slice().sort((a,b)=>a.order-b.order).map(c=>c.i).filter(i=>i!==n&&i!==from)]
  if(from!==-1)order.push(from)
  const previous=cards.map(c=>c.slot.getAnimations().length?getComputedStyle(c.slot).transform:c.base)
  for(const c of cards){
   const o=c.order=order.indexOf(c.i)
   c.button.tabIndex=o===0?0:-1
   c.slot.setAttribute('aria-hidden',String(o!==0))
   c.slot.style.pointerEvents=o?'none':'auto'
   c.slot.getAnimations().forEach(a=>a.cancel())
   c.base=poses[o]
   c.slot.style.transform=c.base;c.slot.style.zIndex=5-o
   if(o===0&&!moving){c.flipped=false;c.button.classList.remove('flipped');c.button.setAttribute('aria-pressed','false')}
   if(!moving)continue
   const start=previous[c.i]
   if(c===was){
    const reach=direction*(innerWidth<760?79:85)
    const a=c.slot.animate([
     {transform:start,zIndex:7,easing:'cubic-bezier(.3,0,.4,1)'},
     {transform:'perspective(1300px) translate3d('+reach+'%, -6%, 28px) rotateY('+-direction*58+'deg) rotateZ('+direction*10+'deg)',zIndex:7,offset:.445},
     {transform:'perspective(1300px) translate3d('+reach+'%, -6%, 27px) rotateY('+-direction*59+'deg) rotateZ('+direction*10+'deg)',zIndex:1,offset:.45,easing:'cubic-bezier(.22,.64,.24,1)'},
     {transform:c.base,zIndex:1}],{duration:745})
    a.onfinish=()=>{if(active!==c.i){c.flipped=false;c.button.classList.remove('flipped');c.button.setAttribute('aria-pressed','false')}}
   }else if(c===to){
    if(c.flipped)flip(c,false)
    c.slot.animate([{transform:start,zIndex:5},{transform:'perspective(1300px) translate3d('+(-direction*10)+'%, -2%, 16px) rotateY('+direction*14+'deg) rotateZ(2deg)',offset:.43,zIndex:6},{transform:'rotateZ(-5.5deg) translate3d(-1%,.75%,0)',offset:.83,zIndex:6},{transform:c.base,zIndex:5}],{duration:760,easing:'cubic-bezier(.33,.03,.2,1)'})
    shine(c,240)
   }else c.slot.animate([{transform:start},{transform:c.base}],{duration:630,easing:ease})
  }
 }
 return {show}
}
})()
