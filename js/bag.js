/* 森林背包复用寻物游戏的按钮，切换站点时保留已找到的星星。 */
;(()=>{
 'use strict'
 const bag=document.getElementById('treasures')
 if(!bag)return
 const get=s=>bag.querySelector(s)
 const tabs=get('.tb-tabs'),paper=get('.tb-paper'),story=get('.tb-story'),wares=get('#wares')
 const places=[
  ['瞭望树屋',[10,11,12,13,14,27],'拎上指南针出发，猜猜谁躲在盲盒里？'],
  ['小牙工坊',[1,2,3,5,7,8],'沙漏翻一翻，陪牙牙队长一起刷牙。'],
  ['微笑相机',[22,15,26,28,29],'合影被打乱啦！帮美牙牙拼回来吧。'],
  ['背包营地',[21,6,4,19,20],'水杯、雨伞都装好了吗？一起去露营！'],
  ['树洞书屋',[25,9,16,18,23,24],'点亮小夜灯，和乖牙牙读一个睡前故事。']
 ]
 const reduced=()=>document.body.classList.contains('calm')||matchMedia('(prefers-reduced-motion: reduce)').matches
 const items=new Map([...wares.querySelectorAll('.mk-item')].map(b=>[+b.dataset.item,b]))
 const all=places.flatMap(p=>p[1])
 // Size each original cutout by its visible contour. The source images have
 // different transparent margins, especially the five-piece sets.
 for(const [id,b] of items){
  const polygon=window.yayaMask?.[id]
  if(!polygon)continue
  const points=Array.from(polygon.matchAll(/([\d.]+)%\s+([\d.]+)%/g))
  if(!points.length)continue
  const xs=points.map(p=>+p[1]),ys=points.map(p=>+p[2])
  const left=Math.min(...xs),right=Math.max(...xs),bottom=Math.max(...ys),top=Math.min(...ys)
  const image=b.querySelector('img')
  image.style.maxWidth=(8700/(right-left))+'%'
  image.style.maxHeight=(9100/(bottom-top))+'%'
  image.style.transform='translate('+(50-(left+right)/2)+'%,'+(100-bottom)+'%)'
 }
 wares.replaceChildren(...all.map(n=>items.get(n)))
 const choices=[['全部',all],...places]
 let selected=-1,entry=null
 const buttons=choices.map(([label,group],i)=>{
  const b=document.createElement('button')
  b.type='button';b.dataset.place=i-1
  b.innerHTML=(i===0?'<span aria-hidden="true">✦</span>':'<img alt="" src="'+window.pic('b'+(i-1))+'">')+label+'<small>'+group.length+'</small>'
  b.setAttribute('aria-label',label+'，'+group.length+'件')
  b.onclick=()=>choose(i-1,true)
  tabs.append(b)
  return b
 })
 function choose(index,motion=false){
  const changed=selected!==index
  selected=index
  const [title,group,text]=choices[index+1]
  buttons.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===index+1)))
  bag.classList.toggle('tb-filtered',index!==-1)
  story.hidden=index===-1
  if(index!==-1){
   story.querySelector('img').src=window.pic('c'+index)
   story.querySelector('h3').textContent=title
   story.querySelector('p').textContent=text
  }
  // Reuse the same elements so the cabinet and riddle handlers stay attached.
  for(const [id,b] of items)b.hidden=!group.includes(id)
  wares.style.setProperty('--columns',index===-1?7:group.length)
  paper.scrollTop=0
  if(changed)bag.querySelectorAll('.mk-here').forEach(b=>b.classList.remove('mk-here'))
  entry?.cancel()
  if(changed&&motion&&!reduced())entry=paper.animate(
   [{opacity:.62,transform:'translateY(7px)'},{opacity:1,transform:'none'}],
   {duration:235,easing:'ease-out'})
 }
 window.treasureBag=function(index){
  choose(Number.isInteger(index)&&places[index]?index:-1)
  if(!bag.open)bag.showModal()
  paper.scrollTop=0
 }
 // The active clue can belong to a different stop. Reveal it before scrolling.
 wares.addEventListener('baghint',e=>{
  const b=e.detail
  if(b.hidden)choose(places.findIndex(p=>p[1].includes(+b.dataset.item)),true)
  const y=b.getBoundingClientRect().top-paper.getBoundingClientRect().top
  paper.scrollTo({top:paper.scrollTop+y-(paper.clientHeight-b.offsetHeight)*.5,behavior:reduced()?'instant':'smooth'})
 })
 get('.tb-map').onclick=()=>bag.close()
 bag.addEventListener('close',()=>{entry?.cancel();bag.querySelectorAll('.mk-here').forEach(b=>b.classList.remove('mk-here'))})
})()
