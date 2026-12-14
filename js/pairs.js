/* 精灵翻翻乐。按角色编号关联道具，牌序只影响位置。 */
(() => {
  'use strict';
  const friends = [
    ['益牙牙','指南针','望远镜和指南针','#a5e5ca'],
    ['牙牙队长','蓝色单眼镜','蓝色单眼镜','#b3deff'],
    ['美牙牙','相机','粉色护目镜和相机','#ffc9c2'],
    ['壮牙牙','探险帽','探险帽和背包','#ffda86'],
    ['乖牙牙','笔记本','圆眼镜和笔记本','#c6e493']
  ];
  const icon = path => '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="'+path+'"/></svg>';
  const check = icon('m5 12 4 4 10-10');
  const shuffle = icon('M20 11a8 8 0 1 0-2.2 6.4M20 5v6h-6');
  const hint = icon('M9.5 20h5M9 16c0-2-3-3-3-7a6 6 0 0 1 12 0c0 4-3 5-3 7zM10 9c0-1 .8-2 2-2');
  const seal = `<svg class="yp-seal" aria-hidden="true" viewBox="0 0 100 100">
    <circle cx="50" cy="50" r="46" fill="url(#yp-rim)" stroke="#fff1ba" stroke-width="1.6"/>
    <circle cx="50" cy="50" r="40" fill="url(#yp-enamel)" stroke="#894414" stroke-width="1.4"/>
    <circle cx="50" cy="50" r="36" fill="none" stroke="#ffea99" stroke-width="1.5" stroke-dasharray="1.5 4.16"/>
    <path d="M28 40Q28 25 43 28Q50 32 57 28Q72 25 72 40C72 47 68 50 68 57C67 76 59 78 56 65Q50 48 44 65C41 78 33 76 32 57C32 50 28 47 28 40Z" fill="url(#yp-rim)" stroke="#ffedb9" stroke-width="1.7"/>
    <path d="M35 40q0-7 7-6" stroke="white" stroke-width="4" stroke-linecap="round" fill="none"/>
    <path d="M44 47q6 8 12 0" stroke="#77350d" stroke-width="2.5" fill="none" stroke-linecap="round"/>
    <g fill="#77350d"><ellipse cx="40" cy="44" rx="2" ry="3"/><ellipse cx="60" cy="44" rx="2" ry="3"/></g>
    <path fill="#fffbe4" d="M74 15Q74 26 65 27Q74 27 74 37Q75 27 84 27Q75 26 74 15M24 53Q23 61 17 61Q23 62 24 69Q25 62 31 61Q25 61 24 53"/>
  </svg>`;
  const quiet = () => document.body.classList.contains('calm') || matchMedia('(prefers-reduced-motion: reduce)').matches;
  let show;
  window.openPairs = () => {
    if (!show) show = setup();
    show();
  };
  function setup(){
    const d = document.createElement('dialog');
    d.id='yy-pairs';
    d.setAttribute('aria-labelledby','yp-title');
    d.setAttribute('aria-describedby','yp-status');
    d.style.setProperty('--yp-bg','url("'+new URL(window.pic('green'),document.baseURI).href+'")');
    d.style.setProperty('--yp-grain','url("'+new URL(window.pic('walnut'),document.baseURI).href+'")');
    d.innerHTML=`
      <svg width="0" height="0" aria-hidden="true" style="position:absolute"><defs>
        <linearGradient id="yp-rim" x2=".25" y2="1"><stop stop-color="#fff7c4"/><stop offset=".47" stop-color="#ffd870"/><stop offset="1" stop-color="#ef9026"/></linearGradient>
        <linearGradient id="yp-enamel" x2="0" y2="1"><stop stop-color="#208774"/><stop offset="1" stop-color="#054034"/></linearGradient>
      </defs></svg>
      <button type="button" class="yp-close" aria-label="关闭翻翻乐">${icon('M6 6l12 12M6 18 18 6')}</button>
      <h2 id="yp-title" tabindex="-1" autofocus>精灵翻翻乐</h2>
      <p id="yp-status" role="status"></p>
      <div class="yp-board" role="group" aria-label="配对卡片"></div>
      <div class="yp-bar">
        <div class="yp-count" aria-live="polite"></div>
        <button class="yp-hint" type="button">${hint}偷看一眼</button>
        <button class="yp-again" type="button"></button>
      </div>
      <div class="yp-stars" aria-hidden="true"></div>`;
    document.body.append(d);
    const get = selector => d.querySelector(selector);
    const board=get('.yp-board'), title=get('h2'), status=get('#yp-status'), score=get('.yp-count');
    const peek=get('.yp-hint'), again=get('.yp-again'), stars=get('.yp-stars');
    const rules='点一下或左右滑动翻牌，帮精灵找回道具';
    let deck=[], chosen, miss, timer, matches, turns, preview, drag, suppress, closeTimer;
    function sound(notes){ if (typeof chord==='function') chord(notes); }
    function paint(card, up) {
      card.el.classList.toggle('yp-up',up);
      card.el.classList.toggle('yp-found',!!card.found);
      card.el.setAttribute('aria-label',card.no+'号牌，'+(up?card.name:'待翻开')+(card.found?'，已配对':''));
      card.el.setAttribute('aria-disabled',String(up));
    }
    function progress(){
      score.innerHTML='<b>'+matches+' / 5</b> 对<span> · '+turns+' 次尝试</span>';
    }
    function reset(){
      clearTimeout(timer);
      preview=drag=suppress=chosen=miss=null;
      matches=turns=0;
      d.classList.remove('yp-win');
      peek.disabled=false;
      peek.removeAttribute("aria-disabled");
      stars.replaceChildren();
      title.textContent='精灵翻翻乐';
      status.textContent=rules;
      again.innerHTML=shuffle+'重新洗牌';
      progress();
      deck=friends.flatMap(([person,item,tools,tint],id)=>[
        {id,name:person,src:window.pic('c'+id),tint},
        {id,name:item,src:window.pic('b'+id),tint}
      ]);
      for(let i=deck.length-1;i>0;i--){
        const j=Math.floor(Math.random()*(i+1));
        [deck[i],deck[j]]=[deck[j],deck[i]];
      }
      board.replaceChildren();
      deck.forEach((card,i)=>{
        const el=card.el=document.createElement('button');
        el.type='button';
        el.className='yp-card';
        el.style.setProperty('--tint',card.tint);
        el.style.setProperty('--delay',(i*26)+'ms');
        card.no=String(i+1).padStart(2,'0');
        el.innerHTML=`<span class="yp-turn" aria-hidden="true">
          ${Array.from({length:7},(_,k)=>'<i style="transform:translateZ('+(k-3)+'px)"></i>').join('')}
          <span class="yp-back"><b>${card.no}</b>${seal}<em>✦</em></span>
          <span class="yp-face"><img draggable="false" alt="" src="${card.src}"><b>${card.name}</b><em>${check}</em></span>
        </span>`;
        paint(card,false);
        board.append(el);
        bind(el,card,i);
      });
    }
    function win(){
      d.classList.add('yp-win');
      title.textContent='全员到齐啦！';
      status.textContent='用了 '+turns+' 次配对，五位精灵都找回道具啦！';
      again.innerHTML=shuffle+'再玩一次';
      peek.disabled=true;
      sound([12,16,19,24,28]);
      if(quiet())return;
      for(let i=0;i<38;i++){
        const s=document.createElement('i');
        s.style.cssText='left:'+Math.random()*100+'%;animation-delay:'+Math.random()*.7+'s;background:'+friends[i%5][3];
        stars.append(s);
      }
    }
    function clearMiss(){
      if(!miss)return;
      clearTimeout(timer);
      miss.forEach(card=>paint(card,false));
      miss=null;
      status.textContent=rules;
    }
    function pick(card){
      if(preview || card.found || chosen===card || closeTimer)return;
      if(miss?.includes(card)){clearMiss();return;}
      clearMiss();
      paint(card,true);
      if(!chosen){
        chosen=card;
        status.textContent=card.name+'翻开了，找找和它配对的另一张吧！';
        sound([12]);
        return;
      }
      const first=chosen;
      chosen=null;
      turns++;
      if(first.id===card.id){
        matches++;
        first.found=card.found=true;
        paint(first,true); paint(card,true);
        const [name,,tools]=friends[card.id];
        status.textContent='配对成功！'+name+'带上了'+tools;
        if(matches===5)win(); else sound([12,16,19]);
      }else{
        miss=[first,card];
        status.textContent='这两张不配对，记住它们的位置哦';
        sound([9,5]);
        timer=setTimeout(clearMiss,1450);
      }
      progress();
    }
    function bind(el,card,i){
      el.onclick=e=>{
        if(e.detail && suppress===card){suppress=null;return;}
        pick(card);
      };
      el.onkeydown=e=>{
        const cols=getComputedStyle(board).gridTemplateColumns.split(' ').length;
        const delta={ArrowUp:-cols,ArrowDown:cols,ArrowLeft:-1,ArrowRight:1}[e.key];
        if(!delta)return;
        e.preventDefault();
        deck[(i+delta+deck.length)%deck.length].el.focus();
      };
      el.onpointerdown=e=>{
        if(!e.isPrimary || e.button!==0 || drag)return;
        suppress=null;
        if(card.found || chosen===card || preview || miss?.includes(card))return;
        el.setPointerCapture(e.pointerId);
        drag={id:e.pointerId,card,x:e.clientX,w:el.clientWidth,dx:0};
      };
      el.onpointermove=e=>{
        if(drag?.card!==card || drag.id!==e.pointerId)return;
        drag.dx=e.clientX-drag.x;
        if(quiet() || Math.abs(drag.dx)<5 && !el.classList.contains('yp-drag'))return;
        el.classList.add('yp-drag');
        el.classList.toggle('yp-past',Math.abs(drag.dx/drag.w*210)>90);
        el.style.setProperty('--swipe',Math.max(-164,Math.min(164,drag.dx/drag.w*210))+'deg');
      };
      function release(e){
        if(drag?.card!==card || drag.id!==e.pointerId)return;
        const dx=drag.dx;
        drag=null;
        el.classList.remove('yp-drag','yp-past');
        el.style.removeProperty('--swipe');
        if(e.type!=='pointerup' || Math.abs(dx)<6)return;
        suppress=card;
        if(Math.abs(dx)>=Math.min(28,el.clientWidth*.18)){
          el.style.setProperty('--angle',dx<0?'-180deg':'180deg');
          pick(card);
        }
      }
      el.onpointerup=el.onpointercancel=el.onlostpointercapture=release;
    }
    peek.onclick=()=>{
      if(preview || drag || matches===5)return;
      clearMiss();
      preview=true;
      peek.setAttribute('aria-disabled','true');
      const hidden=deck.filter(c=>!c.found && c!==chosen);
      hidden.forEach(c=>paint(c,true));
      sound([16,19]);
      status.textContent='记住它们的位置，马上就要翻回去啦！';
      timer=setTimeout(()=>{
        hidden.forEach(c=>paint(c,false));
        preview=false;
        peek.removeAttribute('aria-disabled');
        status.textContent=chosen?'找找和'+chosen.name+'配对的另一张吧！':rules;
      },2700);
    };
    again.onclick=()=>{reset();sound([12,16,19]);};
    function dismiss(){
      if(closeTimer)return;
      if(quiet()){d.close();return;}
      d.classList.add('yp-exit');
      closeTimer=setTimeout(()=>d.close(),210);
    }
    get('.yp-close').onclick=dismiss;
    d.oncancel=e=>{e.preventDefault();dismiss();};
    d.onclick=e=>{
      if(e.target!==d)return;
      const r=d.getBoundingClientRect();
      if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dismiss();
    };
    d.onclose=()=>{
      clearTimeout(timer);
      clearTimeout(closeTimer);
      closeTimer=null;
      d.classList.remove('yp-exit');
    };
    return ()=>{
      if(d.open)return;
      reset();
      d.showModal();
      d.scrollTop=0;
      sound([12,16,19]);
    };
  }
})();
