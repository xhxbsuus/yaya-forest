/* 单品展台，切换实拍图或互动模型。 */
;(function(){
'use strict'
window.makeCabinet=function({catalog,groups,groupNames,productImg,calm,chord,openHere,after}){
 const modal=document.querySelector('#detail'),get=q=>modal.querySelector(q)
 const toggle=get('#original'),art=get('.ds-art'),pic=get('#detailPic'),photo=art.querySelector('img')
 const display=window.makeDisplay(get('#liveGoods'),{pic:window.pic,chord})
 const action=get('#handleItem'),play=get('#tryItem')
 const names={3:'转一圈',5:'翻转沙漏',10:'抽一位精灵',21:'开合杯盖'}
 const adventures={
  1:['帮小牙刷牙',3],2:['帮小牙刷牙',3],4:['开旅行礼盒',4],6:['打开礼盒',4],7:['选位伙伴',1],8:['玩装备配对',-2],9:['翻看打卡票',11],
  10:['去扭蛋机',5],11:['收集五位精灵',5],12:['陪精灵点灯',9],13:['玩装备配对',-2],14:['做张明信片',8],15:['领我的纪念票',11],16:['去收集星星',9],18:['读亲子故事',10],
  19:['选一位伙伴',1],20:['看江城画廊',7],22:['动手拼一拼',-1],23:['玩装备配对',-2],24:['写张明信片',8],25:['玩冰箱贴',-3],26:['去看剧场',2],27:['领取纪念票',11],28:['去森林寻宝',-4],29:['去看夜景',9]
 }
 const materials={
  3:'握住杯身转一圈，找出印在杯子上的五位小伙伴。',
  5:'翻转沙漏，看看金色的细沙怎样穿过小小的腰身。',10:'轻点盒盖，让藏在里面的精灵跳出来。再抽一次，会遇见谁？',
  21:'掀开杯盖，一起出发。拖动瓶身看看背面的图案。',
  25:'五位伙伴都变成了磁贴。把他们贴上冰箱，再留一句今天想说的话。'
 }
 const modes=['#b5e4d6','#ffcf8f','#bddae4'],inks=['#126e5b','#9b4e25','#285978']
 const rotate='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2 11a10 10 0 0117-6l2 3m0-6v6h-6M22 13a10 10 0 01-17 6l-2-3m0 6v-6h6" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"/></svg>'
 const imageIcon='<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2"><rect x="2" y="4" width="20" height="16" rx="3"/><path d="m3 17 7-7 4 4 2-2 6 5"/><circle cx="16" cy="9" r="1"/></svg>'
 let focus=0,items=[],raw=false,live=false,seq=0,lit=false,drag=null,lastX=0,suppress=false,origin=null
 const format=i=>String(i).padStart(2,'0')
 function dance(el,frames,ms=420){
  if(!calm())el.animate(frames,{duration:ms,easing:'cubic-bezier(.16,.71,.23,1)'})
 }
 const front=()=>focus===16&&!lit?17:focus
 function render(direction=1){
  const id=++seq,k=focus,f=front(),src=productImg(f)
  const type=k<=9?0:k<=18||k>=26?1:2
  modal.style.setProperty('--ds-sky',modes[type]);modal.style.setProperty('--ds-ink',inks[type])
  const planned=!raw&&display.supports(k)
  const a=adventures[k],name=catalog[k-1][0]
  let info=get('.ds-content')
  get('.kicker').innerHTML='<i></i>'+groupNames[type]+' <em>'+(planned?'3D':raw?'原图':'')+'</em>'
  get('h3').textContent=name
  get('p').textContent=(!raw&&(planned||k===25)&&materials[k])||catalog[k-1][1]
  get('.stepper span').innerHTML='<b>'+format(items.indexOf(k)+1)+'</b>　/　'+format(items.length)
  get('.stepper').hidden=items.length<2
  play.hidden=!a
  if(a)play.innerHTML=a[0]+' <svg><use href="#arr"/></svg>'
  display.hide();live=false
  toggle.setAttribute('aria-pressed',String(raw))
  if(planned){modal.dataset.mode='3d';live=display.show(k);if(!live){get('.kicker em').textContent='';get('p').textContent=catalog[k-1][1]}}
  modal.dataset.mode=live?'3d':raw?'photo':'piece'
  action.hidden=!live&&k!==16
  toggle.innerHTML=raw?rotate+(display.supports(k)?'立体试玩':'回到展台'):imageIcon+'看原图'
  get('.ds-gesture').textContent=live?'按住拖动 · 旋转查看':raw?'产品原图':k===16?'轻点小夜灯，试试开关':'左右滑动，发现下一件'
  modal.classList.toggle('ds-two',!!a&&!action.hidden)
  if(!live){
   photo.style.clipPath=raw?'none':window.yayaMask[f]||'none'
   photo.alt=name;photo.src=src
   const bottom={3:.85,4:.72,5:.92,7:.93,10:.86,11:.7,12:.84,13:.88,14:.76,15:.9,16:.91,17:.91,18:.76,20:.86,25:.66}
   const foot=bottom[f]||.92
   
   const scale=({1:1.08,2:1.07,6:1.12,11:1.03,12:1.18,15:1.03,16:1.08,17:1.08,25:1.02,27:.91,28:.91,29:.91}[f])||1
   photo.style.transform=raw?'none':'translateY('+((1-foot)*100)+'%) scale('+scale+')'
   photo.style.transformOrigin='50% '+foot*100+'%'
   photo.decode().then(()=>{if(seq===id)photo.style.visibility='visible'}).catch(()=>{})
  }
  pic.classList.toggle('toggleLamp',k===16);pic.tabIndex=k===16?0:-1
  pic.setAttribute('role',k===16?'button':'img');pic.setAttribute('aria-label',k===16?'小夜灯开关':name)
  if(!action.hidden)action.innerHTML=rotate+' '+(live?names[k]:lit?'熄灭夜灯':'点亮夜灯')
  for(const box of [live?get('#liveGoods'):art,info]){
   box.getAnimations().forEach(a=>a.cancel())
   dance(box,[{transform:'translate3d('+direction*(box===info?18:48)+'px,0,0) scale('+(box===info?1:.91)+')',opacity:.14},{transform:'translate3d(0,0,0) scale(1)',opacity:1}],430)
  }
 }
 function switchLight(){
  lit=!lit;photo.src=productImg(front())
  action.innerHTML=rotate+' '+(lit?'熄灭夜灯':'点亮夜灯')
  chord(lit?[7,12,19]:[12,7])
  modal.classList.toggle('ds-glow',lit);dance(photo,[{opacity:.66},{opacity:1}],310)
 }
 function open(n,group,perform=false){
  const k=n===17?16:n
  const was=modal.open;const prev=focus;focus=k;raw=false;lit=n===16
  items=group||groups.find(g=>g.includes(k))||[k]
  modal.classList.toggle('ds-glow',lit)
  if(!was){
   const target=document.activeElement
   if(target?.tagName==='BUTTON'&&target.getBoundingClientRect().width){
    const r=target.getBoundingClientRect()
    modal.style.transformOrigin=Math.max(7,Math.min(93,(r.x+r.width*.5)/innerWidth*100))+'% '+Math.max(7,Math.min(93,(r.y+r.height*.5)/innerHeight*100))+'%'
   }else modal.style.transformOrigin='50% 55%'
   modal.showModal()
  }
  render(!was||items.indexOf(prev)<items.indexOf(k)?1:-1)
  if(perform&&live){
   const turn=seq
   const launch=()=>{if(modal.open&&seq===turn&&live&&focus===k&&!modal.classList.contains('ds-closing'))display.action()}
   const pending=setTimeout(launch,calm()?0:380)
   const clear=()=>{clearTimeout(pending);modal.removeEventListener('pointerdown',clear,true);modal.removeEventListener('close',clear)}
   modal.addEventListener('pointerdown',clear,true)
   modal.addEventListener('close',clear,{once:true})
  }
 }
 toggle.onclick=()=>{raw=!raw;render()}
 action.onclick=()=>{if(live)display.action();else if(focus===16)switchLight()}
 function goto(i){
  if(i===-4){
   const bag=document.querySelector('#treasures')
   if(bag.open)bag.close()
   return openHere(5)
  }
  if(i===-1)return window.openPuzzle()
  if(i===-2)return window.openPairs()
  if(i===-3)return window.openMagnets()
  openHere(i>=5?i+1:i)
 }
 play.onclick=()=>{const target=adventures[focus]?.[1];modal.close();goto(target)}
 const step=dir=>open(items[(items.indexOf(focus)+dir+items.length)%items.length],items)
 modal.querySelectorAll('.stepper button').forEach((b,j)=>{b.onclick=()=>step(j?1:-1);b.disabled=false})
 pic.onclick=e=>{if(suppress&&e.detail)return;if(focus===16)switchLight();else{raw=!raw;render()}}
 pic.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();pic.click()}}
 pic.onpointerdown=e=>{if(e.button!==0)return;drag=e.pointerId;lastX=e.clientX;suppress=false;pic.setPointerCapture(drag)}
 pic.onpointerup=pic.onpointercancel=e=>{
  if(drag!==e.pointerId)return
  drag=null;const dx=e.clientX-lastX;suppress=Math.abs(dx)>27
  if(suppress&&e.type==='pointerup')step(dx<0?1:-1)
 }
 modal.addEventListener('keydown',e=>{if(e.target.tagName==='CANVAS')return;if(['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();step(e.key==='ArrowLeft'?-1:1)}})
 modal.addEventListener('close',()=>{if(!modal.open){++seq;display.hide();after()}})
 document.querySelectorAll('[data-game]').forEach(b=>b.onclick=()=>{const n=Number(b.dataset.game);if(n===5)open(n,[5,3,10,21]);else goto(n===22?-1:-3)})
 let warmed=false
 function prepare(){
  if(warmed||modal.open||document.hidden)return
  warmed=true
  // Prepare shaders before the first interaction, never while a scene is scrolling.
  if(display.supports(3)){display.show(3);display.hide()}
 }
 return {open,prepare}
}
})()
