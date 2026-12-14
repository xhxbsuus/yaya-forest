/* 快捷入口在触发位置展开。每个章节只有一个实例，保留已绑定的交互、进度和画布。 */
;(()=>{
 'use strict'
 const layers=[]
 const top=()=>layers.at(-1)
 const front=()=>top()?.index??current
 const labels=['剧场入口','战队','故事剧场','护牙挑战','微笑礼盒','森林寻宝','扭蛋机','微笑相机','江城画廊','微笑邮局','晚安夜灯','绘本馆','纪念票']
 const name=i=>labels[i]||label[i]
 function setLabel(el,text){el.firstChild.nodeValue=text+' '}
 function restorePosition(layer){
  if(layer.parentScroll){
   const [el,y]=layer.parentScroll
   if(el.isConnected)el.scrollTop=y
  }
  if(layer.focus?.isConnected)layer.focus.focus({preventScroll:true})
  if(innerWidth===layer.width && innerHeight===layer.height){
   if(Math.abs(scrollY-layer.y)>.5)scrollTo({top:layer.y,behavior:'instant'})
  }else{
   const anchor=scenes[layer.base].getBoundingClientRect()
   scrollTo({top:scrollY+anchor.top+anchor.height*layer.ratio,behavior:'instant'})
  }
 }
 function finish(layer,reason){
  const {index,scene,dialog,slot}=layer
  if(!layers.includes(layer))return
  if(index===7){
   window.mirrorScene(false)
   setLabel(scene.querySelector('.vf-return'),'回寻宝地图')
  }
  if(index===2)stopMovie()
  if(index===1&&reason!=='confirm'&&role!==layer.partner)choose(layer.partner,false)
  if(dialog.open)dialog.close()
  slot.replaceWith(scene)
  dialog.remove()
  layers.pop()
  scene.classList.toggle('active',layer.active)
  if(!layers.length)document.documentElement.classList.remove('peeking')
  restorePosition(layer)
  if(!layers.length)locate()
  if(layer.resume&&layer.resume.isConnected&&front()===2&&layer.resume.paused&&!document.hidden){
   layer.resume.play().catch(()=>stopMovie())
  }
  if(reason==='map')window.cameraReward?.()
  if(reason==='confirm')toast(people[role][0]+'是你的新伙伴')
  wakePaint()
 }
 function close(reason='cancel',immediate=false){
  const layer=top()
  if(!layer||layer.closing)return
  layer.closing=true
  if(layer.index===7)layer.scene.querySelector('video').srcObject?.getTracks().forEach(track=>track.stop())
  if(immediate||calm){finish(layer,reason);return}
  const anim=layer.dialog.animate([{opacity:1,transform:'none'},{opacity:0,transform:'translateY(9px) scale(.974)'}],{duration:152,easing:'ease-out',fill:'both'})
  anim.onfinish=()=>finish(layer,reason)
  anim.oncancel=()=>finish(layer,reason)
 }
 function open(index,options={}){
  const scene=scenes[index]
  if(!scene||top()?.closing)return
  window.yyPrepareScene?.(index)
  const origin=front()
  // 从已打开的工具点回上一层时，只退回已有的实例。
  if(current===index||layers.some(layer=>layer.index===index)){
   if(document.querySelector('#treasures')?.open)document.querySelector('#treasures').close()
   while(top()&&top().index!==index)close('cancel',true)
   if(index===1&&options.role!=null)choose(options.role)
   if(index===4&&options.unbox&&!opened)box.open()
   if(index===12&&options.reverse&&!$('.yy-ticket--reverse'))ticket.flip()
   return
  }
  const dialog=document.createElement('dialog'),scroll=document.createElement('div'),slot=document.createElement('div')
  const rect=scene.getBoundingClientRect(),anchor=scenes[current].getBoundingClientRect()
  const active=document.activeElement
  const parent=active?.closest('.ip-scroll,.tb-paper')
  const layer={index,scene,dialog,slot,scroll,origin,active:scene.classList.contains('active'),partner:role,
   focus:active,base:current,y:scrollY,height:innerHeight,width:innerWidth,ratio:-anchor.top/anchor.height,
   parentScroll:parent&&[parent,parent.scrollTop],resume:origin===2&&!video.paused?video:null}
  layer.resume?.pause()
  if(origin===7&&['live','request','demo'].includes(scenes[7].dataset.mode))window.stopMirror()
  dialog.className='ip-window';dialog.dataset.page=scene.id
  dialog.setAttribute('aria-label',scene.getAttribute('aria-label')||name(index))
  const from=active?.closest('#treasures')?'宝藏背包':name(origin)
  const exit=document.createElement('button')
  exit.className='ip-close';exit.type='button';exit.autofocus=true
  exit.setAttribute('aria-label','关闭'+name(index)+'，回到'+from)
  exit.title='回到'+from+' (Esc)'
  exit.innerHTML='<svg aria-hidden="true" viewBox="0 0 24 24"><path d="M6 6L18 18M18 6L6 18" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/></svg>'
  scroll.className='ip-scroll'
  slot.className='ip-slot';slot.setAttribute('aria-hidden','true');slot.style.height=rect.height+'px'
  layers.push(layer)
  document.documentElement.classList.add('peeking')
  // 保留原章节的位置，不重建其 HTML，也不把弹窗算入章节导航。
  scene.replaceWith(slot)
  scroll.append(scene);dialog.append(exit,scroll);document.body.append(dialog)
  scene.classList.add('active')
  exit.onclick=()=>close()
  dialog.oncancel=e=>{e.preventDefault();close()}
  dialog.onclose=()=>{if(!layer.closing&&layer===top())finish(layer,'cancel')}
  let outside=false
  const isOutside=e=>{
   const r=dialog.getBoundingClientRect()
   return e.target===dialog&&(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)
  }
  dialog.onpointerdown=e=>{outside=isOutside(e)}
  dialog.onclick=e=>{if(outside&&isOutside(e))close();outside=false}
  dialog.onkeydown=e=>{
   if(!['ArrowLeft','ArrowRight'].includes(e.key)||e.target.closest('video,input,textarea'))return
   const d=e.key==='ArrowLeft'?-1:1
   if(index===1){e.preventDefault();choose((role+d+5)%5)}
   if(index===11){e.preventDefault();if($('#family .lesson-inner').hidden)window.forestShelf.step(d);else bookAt(showing+d)}
  }
  dialog.showModal();exit.focus({preventScroll:true});scroll.scrollTop=0
  if(index===1&&options.role!=null){
   choose(options.role,false)
   if(scene.querySelector('#roleCard').getAttribute('aria-pressed')==='true')deck.show(options.role,true)
  }
  if(index===2)stagePosition({top:0,bottom:innerHeight,height:innerHeight},innerHeight)
  if(index===4&&options.unbox&&!opened)box.open()
  if(index===7){
   setLabel(scene.querySelector('.vf-return'),'回到'+from)
   window.mirrorScene(true)
  }
  if(index===9)market.wake()
  if(index===12){
   updateTicket()
   if(options.reverse&&!$('.yy-ticket--reverse'))ticket.flip()
  }
  if(!calm)dialog.animate([{opacity:0,transform:'translateY(16px) scale(.948)'},{opacity:1,transform:'none'}],{duration:345,easing:'cubic-bezier(.2,.82,.22,1)'})
 }
 function message(text){
  const host=top()?.dialog
  if(!host)return false
  const el=document.createElement('div');el.className='ip-toast';el.textContent=text;el.setAttribute('role','status')
  host.querySelector('.ip-toast')?.remove();host.append(el);setTimeout(()=>el.remove(),2250)
  return true
 }
 for(const b of document.querySelectorAll('[data-local],.company [data-role],.cheer [data-role]'))b.setAttribute('aria-haspopup','dialog')
 window.inPlace={open,close,front,message,get busy(){return layers.length>0},has:i=>layers.some(l=>l.index===i),
  returnCamera:()=>{if(top()?.index!==7)return false;close(top().origin===5?'map':'cancel');return true}}
})()
