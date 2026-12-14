(function(){
  'use strict';
  const names=['益牙牙','牙牙队长','美牙牙','壮牙牙','乖牙牙'];
  const clues=['带上指南针，一起探路！','跟着我的单眼镜出发！','咔嚓！把你的笑容拍下来！','下一站，森林探险！','故事都记在我的手账里！'];
  const colors=['#69cbfb','#47dcb6','#ff8995','#ffca4e','#c1a7fc'];
  const tau=Math.PI*2;
  const rand=(lo,hi)=>lo+Math.random()*(hi-lo);
  const size=130;
  const clamp=(v,a,b)=>Math.max(a,Math.min(v,b));
  window.mountGacha=function(el,{onWin=()=>{},detail=()=>{},chime=()=>{}}={}){
    const $=s=>el.querySelector(s), $$=s=>Array.from(el.querySelectorAll(s));
    const stage=$('.ga-stage'),box=$('.ga-cabinet'),tray=$('.ga-show'),lever=$('.ga-knob'),arm=lever.querySelector('span'),spinBtn=$('.ga-spin'),msg=spinBtn.querySelector('span'),prize=$('.ga-result'),picture=$('.ga-winner'),progress=$('.ga-count');
    const src=i=>window.pic('c'+i);
    const kid=i=>`<img alt="" draggable="false" src="${src(i)}">`;
    const ball=i=>`<span class="ga-ball ga-k${i}" style="--ga-color:${colors[i]}">${kid(i)}<span class="ga-dome"></span><span class="ga-base"></span></span>`;
    const motion=matchMedia('(prefers-reduced-motion: reduce)');
    const reduced=()=>document.body.classList.contains('calm')||motion.matches;
    $('.ga-toys').innerHTML=names.map((n,i)=>`<div class="ga-toy">${kid(i)}<i>?</i><b>${n}</b></div>`).join('');
    const figures=$$('.ga-toy');
    const winner=picture.appendChild(new Image());
    winner.alt='';winner.draggable=false;
    prize.setAttribute('aria-live','polite');
    $('.ga-sky').insertAdjacentHTML('beforeend',Array.from({length:25},(_,i)=>`<b style="left:${((i*173+3)%97)}%;top:${(i*97+13)%59}%;font-size:${15+i%4*7}px">${i%3?'✦':'•'}</b>`).join(''));
    $('.ga-loose').innerHTML=ball(2)+ball(1);
    const initial=[[138,122,-17],[253,101,12],[368,123,23],[83,222,18],[196,203,-8],[307,200,-18],[420,221,21],[140,311,-18],[254,301,6],[363,311,19]];
    const characters=[4,2,1,3,0,1,2,4,3,0];
    $('.ga-fill').innerHTML=characters.map(ball).join('');
    const bodies=$$('.ga-fill .ga-ball').map((node,i)=>({node,i}));
    let scale=1,portrait=false,busy=false,drawing=null,drag=null,visible=false,intersecting=false,unlocked=[],last=-1;
    const pool=new Set(),fill=$('.ga-fill'),gate=$('.ga-outlet span');
    // A small strip of highlights above the static SVG. Avoid repainting the whole cabinet.
    const lights=document.createElement('div');
    lights.className='ga-highlights';lights.setAttribute('aria-hidden','true');
    lights.innerHTML=$$('.ga-bulbs use').map((bulb,i)=>
      `<i style="left:${bulb.getAttribute('x')}px;top:${bulb.getAttribute('y')}px;animation-delay:${Math.min(i,7-i)*55}ms"></i>`).join('');
    box.append(lights);

    function fit(){
      const w=el.clientWidth,h=el.clientHeight;
      portrait=w/h<1.17;
      el.classList.toggle('ga-small',portrait);
      scale=portrait?Math.min(w/414,h/815):Math.min(w/1340,h/812);
      stage.style.setProperty('--ga-s',Math.max(.1,scale));
    }
    new ResizeObserver(fit).observe(el);
    fit();
    function pose(b){
      return `translate(${(b.x-65).toFixed(2)}px,${(b.y-65).toFixed(2)}px) rotate(${b.angle.toFixed(2)}deg) scale(.885)`;
    }
    function settle(){
      for(const b of bodies){
        [b.x,b.y,b.angle]=initial[b.i];b.dx=b.dy=b.spin=0;b.node.style.transform=pose(b);
      }
    }
    settle();
    function step(dt,elapsed){
      for(const b of bodies){
        b.dy+=dt*1040;
        if(elapsed<.39){
          b.dx+=Math.cos(elapsed*15+b.i*.63)*dt*1550;
          b.dy+=Math.sin(elapsed*17+b.i*.8)*dt*1400;
        }
        b.x+=b.dx*dt;b.y+=b.dy*dt;b.angle+=b.spin*dt;
        b.dx*=.987;b.dy*=.986;b.spin*=.986;
      }
      for(let pass=0;pass<2;pass++)for(const b of bodies){
        for(let j=b.i+1;j<bodies.length;j++){
          const a=bodies[j],x=a.x-b.x,y=a.y-b.y;
          const sq=x*x+y*y;
          if(sq>=110*110)continue;
          const d=Math.sqrt(sq)||1,nx=x/d,ny=y/d;
          const corr=.5*(110-d);
          b.x-=nx*corr;b.y-=ny*corr;a.x+=nx*corr;a.y+=ny*corr;
          const dv=(a.dx-b.dx)*nx+(a.dy-b.dy)*ny;
          if(dv<0){
            const f=dv*.83;
            b.dx+=f*nx;b.dy+=f*ny;a.dx-=f*nx;a.dy-=f*ny;
            b.spin+=f*.15*ny;a.spin-=f*.15*ny;
          }
        }
        const u=(b.x-253)/199,v=(b.y-208)/155,l=Math.hypot(u,v);
        if(l>1){
          b.x=253+u/l*199;b.y=208+v/l*155;
          const nx=u/l,ny=v/l,dot=b.dx*nx+b.dy*ny;
          if(dot>0){b.dx-=1.7*dot*nx;b.dy-=1.7*dot*ny;b.spin+=dot*.16*nx}
        }
      }
    }
    // Fixed-step physics with a short path per capsule. The compositor interpolates
    // cached capsule textures even when the main thread is busy on a slower device.
    function tumble(direction){
      const paths=bodies.map(b=>[pose(b)]);
      for(const b of bodies){
        b.dx=rand(-530,530)+(206-b.y)*direction*2;
        b.dy=rand(-1170,330)+(b.x-253)*direction*2;
        b.spin=rand(-480,480)+direction*115;
      }
      const steps=portrait?36:60,substeps=180/steps,dt=1/180;
      for(let k=0;k<steps;k++){
        for(let n=0;n<substeps;n++)step(dt,(substeps*k+n)*dt);
        for(const b of bodies){
          if(k>steps*.43){
            const home=initial[b.i][2]+360*Math.round((b.angle-initial[b.i][2])/360);
            b.angle+=(home-b.angle)*(portrait?.22:.14);
          }
          paths[b.i].push(pose(b));
        }
      }
      for(const b of bodies){
        const path=paths[b.i];
        b.node.style.transform=path[steps];
        animate(b.node,{transform:path},1040,0,'cubic-bezier(.33,.34,.64,1)');
      }
    }
    function animate(target,keys,duration,delay=0,easing='ease-out',finish){
      const a=target.animate(keys,{duration,delay,easing,fill:'both'});
      pool.add(a);
      a.onfinish=()=>{pool.delete(a);a.cancel();finish?.()};
      return a;
    }
    function clear(){
      for(const a of pool){a.onfinish=null;a.cancel()}pool.clear();
      tray.replaceChildren();
    }
    function position(node){
      const r=node.getBoundingClientRect(),s=stage.getBoundingClientRect();
      return [(r.left+r.width/2-s.left)/scale,(r.top+r.height/2-s.top)/scale];
    }
    function fireworks(x,y){
      const count=portrait?10:16;
      for(let j=0;j<count;j++){
        const f=document.createElement('em'),rad=tau*j/count,dist=rand(86,190)*(portrait?.74:1);
        f.textContent=['✦','●','♥','★','✧'][j%5];
        f.style.cssText=`left:${x}px;top:${y}px;font-size:${rand(15,35)}px;color:${colors[j%5]}`;
        tray.appendChild(f);
        const xx=dist*Math.cos(rad),yy=dist*Math.sin(rad);
        animate(f,[{transform:'scale(.3)'},{transform:`translate(${xx*.8}px,${yy*.8-32}px) rotate(160deg)`,opacity:1,offset:.63},{transform:`translate(${xx}px,${yy+18}px) rotate(250deg)`,opacity:0}],rand(560,850),0,'ease-out',()=>f.remove());
      }
    }
    function setBusy(v){
      busy=v;el.classList.toggle('ga-busy',v);
      spinBtn.setAttribute('aria-disabled',String(v));lever.setAttribute('aria-disabled',String(v));
    }
    function award(i,fx){
      if(!busy)return;
      last=i;unlocked.push(i);drawing=null;
      const final=unlocked.length===5;
      el.classList.add('ga-won');
      prize.querySelector('small').textContent=final?'★　全员集齐　★':'✦　抽到了　✦';
      prize.querySelector('strong').textContent=names[i];
      prize.querySelector('p').textContent=final?'五位伙伴，集合完毕！':clues[i];
      winner.src=src(i);
      msg.textContent=final?'再来一轮':'再扭一次';
      progress.textContent=`${final?'全员集齐':'手办收藏'}　${unlocked.length} / 5`;
      const fig=figures[i];fig.classList.add('ga-got');fig.querySelector('i').textContent='✓';
      setBusy(false);
      if(fx){
        const [x,y]=position(picture);
        fireworks(x,y);
        animate(picture,[{transform:'translateY(28px) scale(.12) rotate(-17deg)'},{transform:'translateY(-9px) scale(1.12) rotate(4deg)',offset:.58},{transform:'none'}],540);
        animate(prize.lastElementChild,[{transform:'translateY(12px)',opacity:0},{transform:'none',opacity:1}],365,65);
        animate(fig,[{transform:'scale(.78)'},{transform:'translateY(-21px) scale(1.14)',offset:.6},{transform:'none'}],460,130);
      }
      if(visible)chime(final?[0,4,7,12,16,19,24]:[12,16,19]);
      onWin(i);
    }
    function reset(){
      stopDrag();clear();settle();setBusy(false);drawing=null;unlocked=[];
      el.classList.remove('ga-won');arm.style.transform='';
      figures.forEach(f=>{f.classList.remove('ga-got');f.querySelector('i').textContent='?'});
      progress.textContent='手办收藏　0 / 5';msg.textContent='扭一扭';
    }
    function spin(){
      if(busy)return;
      const angle=drag?.angle||0,direction=angle<-4?-1:1;
      const fx=visible&&!reduced();
      const origin=fx?position($('.ga-outlet')):null;
      stopDrag();
      if(unlocked.length===5)reset();
      clear();setBusy(true);
      const choices=names.map((_,i)=>i).filter(i=>!unlocked.includes(i)&&i!==last);
      const i=drawing=choices[Math.floor(Math.random()*choices.length)];
      msg.textContent='咕噜咕噜';
      if(!fx){award(i,false);return}
      chime([7,12,16]);
      const turn=v=>`rotate(${v-32}deg)`;
      animate(arm,[{transform:turn(angle)},{transform:turn(direction*371),offset:.8},{transform:turn(direction*360)}],600,0,'cubic-bezier(.25,.18,.24,1)');
      if(angle)animate(fill,[{transform:`rotate(${angle*.07}deg)`},{transform:'none'}],200);
      // 小屏避免旋转整个带有玻璃遮罩的机身，舱内反冲与旋钮仍独立运动。
      if(!portrait)animate(box,[0,-1.35,1.05,-.7,.35,-.14,0].map(v=>({rotate:v*direction+'deg'})),660,15,'ease-in-out');
      animate(gate,[{transform:'none'},{transform:'translateY(8px) scaleY(.74)',offset:.34},{transform:'translateY(-3px)',offset:.84},{transform:'none'}],350,300,'ease-in-out');
      tumble(direction);
      const [x0,y0]=origin;
      const [x,y]=portrait?[207,278]:[202,244];
      tray.innerHTML=ball(i);
      const flying=tray.firstElementChild;
      const tr=(a,b,s,rot)=>`translate(${a-size/2}px,${b-size/2}px) scale(${s}) rotate(${rot}deg)`;
      // The ejected ball falls, bounces and follows a parabolic arc to the reveal.
      const scaleAtEnd=portrait?1.36:1.78,drop=portrait?62:88,r=portrait?.56:1;
      const path=[
        {transform:tr(x0,y0-7,.12,58),opacity:0,offset:0},
        {transform:tr(x0,y0+5,r*.9,24),opacity:1,offset:.14,easing:'ease-in'},
        {transform:tr(x0-26*r,y0+drop,r,-12),opacity:1,offset:.29}
      ];
      for(let j=1;j<=18;j++){
        const u=j/18,arc=4*u*(1-u)*(portrait?132:244);
        path.push({transform:tr(x0-26*r+(x-x0+26*r)*u,y0+drop+(y-y0-drop+12)*u-arc,
          r+(scaleAtEnd-r)*u,-12-355*u),offset:.29+.6*u});
      }
      path.push({transform:tr(x,y,scaleAtEnd,-360),offset:1});
      animate(flying,path,780,390,'linear',()=>{
        flying.style.transform=tr(x,y,scaleAtEnd,0);
        flying.style.background='none';flying.style.boxShadow='none';
        flying.querySelector('img').remove();
        for(const [j,half] of Array.from(flying.children).entries()){
          animate(half,[{transform:'none',opacity:1},{transform:`translate(${j?38:-45}px,${j?73:-94}px) rotate(${j?28:-46}deg)`,opacity:0}],430,0,'ease-out',()=>{
            half.remove();
            if(!flying.childElementCount)flying.remove();
          });
        }
        award(i,true);
      });
    }
    function stopDrag(){
      const id=drag?.id;
      drag=null;arm.style.transform='';fill.style.transform='';
      el.classList.remove('ga-hold');
      if(id!=null&&lever.hasPointerCapture(id))lever.releasePointerCapture(id);
    }
    lever.onpointerdown=e=>{
      if(busy||drag||!e.isPrimary||e.button!==0)return;
      const r=lever.getBoundingClientRect(),x=r.left+r.width/2,y=r.top+r.height/2;
      const dx=e.clientX-x,dy=e.clientY-y;
      drag={id:e.pointerId,x,y,px:dx,py:dy,radius:r.width*.5,angle:0};
      if(portrait)el.classList.add('ga-hold');
      lever.setPointerCapture(e.pointerId);
    };
    lever.onpointermove=e=>{
      if(!drag||e.pointerId!==drag.id||busy)return;
      const d=drag,x=e.clientX-d.x,y=e.clientY-d.y;
      // A centre press is common on phones. Use linear displacement near the
      // spindle to avoid a sudden 180° jump when the finger crosses it.
      const delta=Math.min(Math.hypot(x,y),Math.hypot(d.px,d.py))<d.radius*.26
        ?(x-d.px+y-d.py)*68/d.radius
        :Math.atan2(d.px*y-d.py*x,d.px*x+d.py*y)*180/Math.PI;
      d.angle=clamp(d.angle+delta,-125,125);d.px=x;d.py=y;
      arm.style.transform='rotate('+(-32+d.angle)+'deg)';
      if(!reduced())fill.style.transform='rotate('+d.angle*.07+'deg)';
      if(Math.abs(d.angle)>94)spin();
    };
    lever.onpointerup=e=>{if(drag?.id===e.pointerId)spin()};
    lever.onpointercancel=lever.onlostpointercapture=e=>{if(drag?.id===e.pointerId)stopDrag()};
    lever.onclick=e=>{if(!e.detail)spin()};
    spinBtn.onclick=spin;
    $('.ga-product').onclick=$('.ga-link').onclick=()=>detail(10);
    function sync(){
      const next=intersecting&&el.classList.contains('active')&&!document.hidden;
      if(next===visible)return;
      visible=next;
      el.classList.toggle('ga-visible',visible);
      if(!visible){
        stopDrag();clear();
        if(drawing!==null)award(drawing,false);
      }
    }
    // Adjacent scenes can share .active. Release layers as soon as this one leaves.
    new IntersectionObserver(([entry])=>{
      intersecting=entry.intersectionRatio>=.001;sync();
    },{threshold:.001}).observe(el);
    new MutationObserver(sync).observe(el,{attributes:true,attributeFilter:['class']});
    document.addEventListener('visibilitychange',sync);
    return {spin,reset};
  };
})();
