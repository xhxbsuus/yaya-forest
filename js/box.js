(function(){
  'use strict';
  const items=[
    ['儿童电动牙刷','01','M.478 .118Q.478 .081 .50 .081Q.525 .081 .521 .126L.510 .17L.516 .30L.525 .36Q.556 .411 .556 .45L.561 .814Q.61 .824 .611 .852L.611 .906Q.61 .932 .5 .932Q.389 .931 .389 .909L.39 .854Q.39 .822 .439 .817L.444 .46Q.444 .40 .475 .36L.49 .31L.492 .17Z'],
    ['儿童护齿牙膏','02','M.341 .136L.659 .136L.658 .172Q.634 .315 .60 .794L.599 .913Q.563 .948 .401 .919L.40 .80Q.368 .329 .341 .171Z'],
    ['儿童漱口杯','03','M.26 .287C.296 .234 .671 .234 .713 .299L.722 .34C.96 .282 .963 .675 .737 .684L.718 .744Q.684 .857 .501 .855Q.29 .862 .259 .753Q.215 .569 .26 .287ZM.732 .393L.747 .626C.883 .615 .883 .356 .732 .393Z'],
    ['两分钟计时沙漏','05','M.371 .196Q.372 .156 .489 .156Q.62 .156 .63 .194L.63 .265L.616 .295L.607 .296L.607 .782L.627 .794L.63 .883Q.632 .933 .50 .934Q.371 .934 .371 .892L.371 .81L.389 .779L.397 .779L.397 .296Q.362 .282 .371 .196Z']
  ];
  const bow=`<svg viewBox="0 0 242 194" aria-hidden="true">
    <defs>
      <linearGradient id="yb-bl" x2=".1" y2="1"><stop stop-color="#fff1e9"/><stop offset=".08" stop-color="#fcafb0"/><stop offset=".19" stop-color="#fff3d9"/><stop offset=".32" stop-color="#ffbfb3"/><stop offset=".8" stop-color="#ed7780"/><stop offset=".94" stop-color="#fdadb1"/><stop offset="1" stop-color="#fff1cf"/></linearGradient>
      <linearGradient id="yb-bd" x2="1" y2=".13"><stop stop-color="#ef9593"/><stop offset=".2" stop-color="#be4c5a"/><stop offset=".61" stop-color="#e47078"/><stop offset=".95" stop-color="#9b393f"/></linearGradient>
      <linearGradient id="yb-bg" x2="1" y2=".05"><stop stop-color="#ec975b"/><stop offset=".25" stop-color="#fff6c0"/><stop offset=".46" stop-color="#f9b36a"/><stop offset=".67" stop-color="#ffdd8a"/><stop offset="1" stop-color="#cd7b40"/></linearGradient>
      <g id="yb-half">
        <path d="M116 66Q85 82 68 115Q54 140 21 132L37 158L23 180Q72 182 85 152Q101 94 122 84Z" fill="url(#yb-bl)" stroke="#d97069"/>
        <path d="M121 74Q88 94 79 127Q67 164 33 160" stroke="#fff2c8" stroke-width="2" fill="none"/>
        <path d="M121 64C86 35 33 -19 14 33Q-6 83 18 94Q54 127 121 81Z" fill="url(#yb-bl)" stroke="#db777a"/>
        <path d="M112 64C48 2 25 10 17 36M109 86Q42 121 20 93" fill="none" stroke="#fff9d9" stroke-width="2.2"/>
        <path d="M118 78Q25 105 16 79Q21 48 118 72" fill="url(#yb-bd)"/>
        <path d="M119 72Q34 47 11 72Q18 42 119 72" fill="#ffbcaf"/>
        <path d="M119 78Q45 113 22 87Q35 70 119 78" fill="url(#yb-bl)"/>
      </g>
    </defs>
    <use href="#yb-half"/><use href="#yb-half" transform="translate(242 0) scale(-1 1)"/>
    <rect x="100" y="48" width="42" height="50" rx="12" fill="url(#yb-bg)" stroke="#e29859" stroke-width="2"/>
    <path fill="ivory" d="M121 63C107 57 106 71 111 77Q116 92 118 79Q121 71 124 79Q128 93 131 77C138 65 131 57 121 63Z"/>
  </svg>`;
  const forest=`<svg class="yb-art" viewBox="0 0 700 400" preserveAspectRatio="none" aria-hidden="true">
   <defs>
     <g id="yb-tree"><path d="M0 0Q-13 27 -22 32L-14 32L-33 57H-21Q-34 78 -43 85Q0 96 43 85L21 57H33L14 32H22Z"/></g>
     <path id="yb-cloud" d="M5 34C-8 22 8 13 17 17C24 -5 47 -4 54 13C68 4 80 12 81 21Q102 20 96 34Z"/>
   </defs>
   <g fill="#fffbdf"><use href="#yb-cloud" x="28" y="90"/><use href="#yb-cloud" x="556" y="125"/><use href="#yb-cloud" transform="translate(425 52) scale(.5)"/></g>
   <path d="M0 169Q94 153 236 264Q415 289 598 182Q677 146 700 162V400H0Z" fill="#bbdfb7"/>
   <path d="M0 207Q131 158 345 299Q634 153 700 218V400H0Z" fill="#79c7ac"/>
   ${Array.from({length:23},(_,i)=>`<use href="#yb-tree" transform="translate(${i*32} ${180+84*Math.sin(i*.14)+22*Math.sin(i*1.5)}) scale(${1+0.4*Math.cos(i*2)})" fill="${['#2e9b88','#64bc98','#44ac8d'][i%3]}"/>`).join('')}
   <path d="M0 287Q167 320 285 289Q504 243 700 310V400H0Z" fill="#bce07d"/>
   <path d="M0 303Q227 260 473 320Q592 352 700 301V400H0Z" fill="#e3edac"/>
   <path d="M0 362Q119 315 265 353Q484 381 700 321V400H0Z" fill="#7dc580"/>
   ${Array.from({length:32},(_,i)=>`<circle cx="${i*23}" cy="${355+12*Math.sin(i*7.6)}" r="${2+i%3}" fill="${['#fffeeb','#ffd568','#fafbe6','#ff9593'][i%4]}"/>`).join('')}
  </svg>`;
  function team(order){return `<span class="yb-team">${order.map(i=>`<img draggable="false" alt="" src="${window.pic("c"+i)}">`).join('')}</span>`;}
  const stars=Array.from({length:14},(_,i)=>`<i style="left:${4+(i*17)%91}%;top:${8+(i*47)%80}%;font-size:${14+i%5*5}px;animation-delay:-${i*.31}s">✦</i>`).join('');
  window.mountBox=function(container,onOpen,onItem){
    const root=document.createElement('div');
    root.className='yb-root';
    root.innerHTML=`<svg style="position:absolute;width:0;height:0" aria-hidden="true"><defs>${items.map((it,i)=>`<clipPath id="yb-clip${i}" clipPathUnits="objectBoundingBox"><path clip-rule="evenodd" d="${it[2]}"/></clipPath>`).join('')}</defs></svg>
    <div class="yb-stage"><div class="yb-case">
     <div class="yb-shadow"></div>
     <div class="yb-front"><span>✦　YAYA FOREST　✦</span></div><div class="yb-left"></div><div class="yb-right"></div>
     <div class="yb-tray"></div>
     ${items.map(([name,id],i)=>`<button type="button" aria-label="查看${name}" class="yb-slot yb-p${i}" disabled>
       <span class="yb-real"><span class="yb-leap"><img alt="${name}" loading="lazy" src="${window.pic("v"+id)}" draggable="false" style="clip-path:url(#yb-clip${i})"></span></span><b>＋</b></button>`).join('')}
     <div class="yb-lid">
       <button type="button" aria-label="打开牙牙精灵护齿礼盒" aria-expanded="false" class="yb-top">
         <span class="yb-scene">${forest}${stars}
          <span class="yb-kicker">✦　FOREST EXPLORERS　✦</span>
          <span class="yb-name">牙牙精灵</span><span class="yb-subtitle">微笑剧场礼盒</span>
          ${team([0,1,2,3,4])}
         </span><span class="yb-bow">${bow}</span>
       </button>
       <div class="yb-lip"></div><div class="yb-lip-left"></div><div class="yb-lip-right"></div>
       <button type="button" aria-label="合上礼盒" class="yb-inside" disabled>
         <span class="yb-stars">${stars}</span><span class="yb-kicker">✦　YAYA FOREST　✦</span>
         <span class="yb-name">牙牙精灵</span><span class="yb-inner-title">· 儿童护齿礼盒 ·</span>
         ${team([0,1,2,3,4])}
       </button>
     </div>
    </div><div class="yb-burst"></div></div>`;
    container.appendChild(root);
    const el=s=>root.querySelector(s),stage=el('.yb-stage'),lid=el('.yb-lid'),top=el('.yb-top'),inside=el('.yb-inside'),slots=Array.from(root.querySelectorAll('.yb-slot'));
    let opened=false,drag=null,scale=1,swapTimer=0;
    const coarse=matchMedia('(pointer:coarse)').matches
    // WebKit 在多层变换下会把内盖和盒底投影到同一平面，打开角度要补偿。
    const appleProjection=/Apple/.test(navigator.vendor)
    const swing=appleProjection?159:111
    lid.style.setProperty('--lid-open',swing+'deg')
    function showFace(inner){root.classList.toggle('show-inside',inner)}
    function settle(open,instant=false){
      clearTimeout(swapTimer)
      if(instant||matchMedia('(prefers-reduced-motion:reduce)').matches)showFace(open)
      else swapTimer=setTimeout(()=>showFace(open),open?193:335)
    }
    const resize=()=>{scale=Math.min(container.clientWidth/888,container.clientHeight/824)||.5;stage.style.transform=`scale(${scale})`;};
    new ResizeObserver(resize).observe(container);resize();
    function burst(){
      if(matchMedia('(prefers-reduced-motion:reduce)').matches)return;
      const wrap=el('.yb-burst');wrap.replaceChildren();
      for(let i=0;i<(coarse?14:30);i++){
        const s=document.createElement('span'),x=(Math.random()-.5)*900,y=260+Math.random()*330,r=(Math.random()-.5)*800;
        s.textContent=['✦','✶','●','◆','♥'][i%5];
        s.style.cssText=`color:${['#ffdc5a','#ff839f','#47d3bc','#fff9bd'][i%4]};font-size:${15+Math.random()*23}px`;
        wrap.appendChild(s);
        const t=s.animate([{transform:'scale(.1)'},{transform:`translate(${x*.78}px,${-y}px) rotate(${r*.65}deg)`,offset:.55},{transform:`translate(${x}px,${140-y*.65}px) rotate(${r}deg) scale(.5)`,opacity:0}],{duration:1020+Math.random()*700,delay:320+Math.random()*200,fill:'both',easing:'ease-out'});
        t.onfinish=()=>s.remove();
      }
    }
    function focus(index){slots.forEach((s,i)=>s.classList.toggle('yb-selected',i===index));}
    function set(open){
      drag=null;lid.style.transition='';lid.style.transform='';
      if(open===opened){settle(open,true);return}
      settle(open);
      opened=open;
      root.classList.toggle('yb-open',open);
      top.disabled=open;inside.disabled=!open;top.setAttribute('aria-expanded',String(open));
      slots.forEach(s=>s.disabled=!open);
      if(open)burst();else focus(-1);
      if(typeof onOpen==='function')onOpen(open);
    }
    slots.forEach((s,i)=>s.onclick=()=>{focus(i);if(typeof onItem==='function')onItem(i);});
    for(const side of [top,inside]){
      let dragged=false;
      side.onpointerdown=e=>{
        if(!e.isPrimary||e.button!==0)return;
        dragged=false;
        side.setPointerCapture(e.pointerId);
        drag={id:e.pointerId,y:e.clientY};
      };
      side.onpointermove=e=>{
        if(!drag||drag.id!==e.pointerId)return;
        const d=(drag.y-e.clientY)/scale;
        if(Math.abs(d)<5)return;
        clearTimeout(swapTimer)
        showFace((opened?111:0)+d*.44>(opened?46:61))
        lid.style.transition='none';
        lid.style.transform=`rotateX(${(swing/111)*Math.max(0,Math.min(111,(opened?111:0)+d*.44))}deg)`;
      };
      side.onpointerup=e=>{
        if(!drag||drag.id!==e.pointerId)return;
        const dy=(drag.y-e.clientY)/scale;
        dragged=Math.abs(dy)>=19;
        if(dragged)e.preventDefault();
        set(dragged?dy>0:opened);
      };
      side.onpointercancel=()=>set(opened);
      side.onclick=e=>{if(!dragged||e.detail===0)set(!opened);};
    }
    return {open:()=>set(true),close:()=>set(false),focus};
  };
})();
