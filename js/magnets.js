/* 冰箱贴小剧场。预览与导出共用画布，操作层提供键盘焦点和触摸目标。 */
(() => {
  'use strict';
  const W=1080,H=935,R=120;
  const names=['益牙牙','牙牙队长','美牙牙','壮牙牙','乖牙牙'];
  const colors=['#17987e','#3089c4','#e76675','#ed9831','#7caa3d'];
  const positions=[
    [[322,453,-12],[570,201,7],[893,253,13],[603,509,-4],[849,710,12]],
    [[883,260,9],[338,454,-7],[574,210,-9],[892,596,14],[648,519,6]],
    [[584,197,-9],[702,696,7],[311,461,13],[865,248,11],[556,461,-15]]
  ];
  const defaultNote='今天也要露出最甜的笑容！';
  const clamp=(n,min,max)=>Math.min(max,Math.max(min,n));
  const reduced=()=>document.body.classList.contains('calm')||matchMedia('(prefers-reduced-motion: reduce)').matches;
  const chime=ns=>{if(typeof chord==='function')chord(ns);};
  const canvas=(w,h)=>{
    const c=document.createElement('canvas');
    c.width=w*2;c.height=h*2;
    const ctx=c.getContext('2d');ctx.scale(2,2);
    return ctx;
  };
  const grad=(ctx,x,y,w,h,...colors)=>{
    const g=ctx.createLinearGradient(x,y,x+w,y+h);
    colors.forEach((s,i)=>g.addColorStop(i/(colors.length-1),s));
    return g;
  };
  function box(c,x,y,w,h,r,fill,stroke,width=1){
    c.beginPath();c.roundRect(x,y,w,h,r);
    if(fill){c.fillStyle=fill;c.fill();}
    if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.stroke();}
  }
  function circle(c,x,y,r,fill){
    c.beginPath();c.arc(x,y,r,0,2*Math.PI);c.fillStyle=fill;c.fill();
  }
  function shadow(c,blur=0,y=0,color='#003c3b70'){
    c.shadowBlur=blur*2;c.shadowColor=color;c.shadowOffsetY=y*2;
  }
  function label(c,str,x,y,font,color){
    c.fillStyle=color;c.font=font;c.textAlign='center';c.textBaseline='middle';c.fillText(str,x,y);
  }
  function pin(c,x,y){
    shadow(c,5,5,'#872e1e88');
    circle(c,x,y,21,grad(c,x-12,y-18,18,38,'#ffc18f','#ff6541','#bc351b'));
    shadow(c);circle(c,x-6,y-9,5,'#fff0df');
  }
  function refrigerator(){
    const c=canvas(W,H);
    const chrome=(x,y,w,h)=>grad(c,x,y,w,h,'#4d6059','#e5f9ef','#ffffff','#bcceca','#758986','#314947','#e4e3c7','#879f98');
    box(c,0,0,W,H,42,'#204f49');
    function door(top,height){
      box(c,0,top,W,height,50,grad(c,0,top,W,0,'#317f71','#68b9a2','#ace9ce','#7bceba','#6cc1aa','#3d9387'));
      box(c,6,top+5,W-12,height-10,47,grad(c,0,top,0,height,'#fffef0','#c2f2e0','#57b9a6','#237569'));
      box(c,13,top+15,W-26,height-31,43,grad(c,0,top,W,height,'#65ae9e','#b2e9d2','#88d8bd','#74c9b0','#4ba592'));
      box(c,28,top+30,W-56,height-60,33,null,'#fffde966',3);
      box(c,36,top+37,W-72,height-74,31,null,'#2b938536',2);
      c.save();c.beginPath();c.roundRect(17,top+17,W-34,height-34,41);c.clip();
      const shine=grad(c,120,top,730,420,'#fcf5d500','#ffffed44','#ffffff00','#ffffff16','#ffffff00');
      box(c,17,top+17,W-34,height-34,35,shine);
      box(c,42,top+48,14,height-95,10,'#fffdea44');
      c.restore();
    }
    door(0,876);door(890,455);
    box(c,70,878,944,6,3,'#103e3b');
    shadow(c,15,14);
    for(const y of [223,595])box(c,78,y,94,80,25,chrome(77,y,0,80),'#4e736a',2);
    shadow(c,14,12);
    box(c,82,232,75,428,33,chrome(82,0,75,0),'#5f7364',3);
    shadow(c);
    box(c,92,243,54,403,25,grad(c,92,0,54,0,'#e7cc93','#fff4c8','#f8db9a','#d1974d','#8d5d36'));
    box(c,101,253,8,379,8,'#ffffddb8');
    box(c,90,235,55,36,20,grad(c,0,235,0,36,'#ffffff','#faf7df','#f9eece00'));
    c.save();c.translate(864,80);c.rotate(-.05);
    shadow(c,2,3,'#114d47bd');
    label(c,'Yaya Friends',0,0,'italic bold 41px Georgia','#fff5c9');shadow(c);c.restore();
    c.save();c.translate(298,191);c.rotate(-.105);shadow(c,11,9);
    box(c,-118,-78,236,161,3,grad(c,-40,-70,40,165,'#fff1de','#ffc8ac'));
    shadow(c);
    label(c,'微笑约定',0,-20,'bold 35px sans-serif','#873c27');
    label(c,'早晚都刷牙',0,28,'600 26px sans-serif','#a44b2e');
    box(c,-58,-94,116,35,2,'#ffec9ec7');
    for(let x=-55;x<55;x+=15)box(c,x,-94,6,35,0,'#fffcef69');
    c.restore();
    return c.canvas;
  }
  function note(c,value){
    c.save();c.translate(376,710);c.rotate(.062);shadow(c,12,10);
    box(c,-177,-105,354,212,6,grad(c,0,-100,0,208,'#ffed9c','#fff5c0','#ffef99'));
    shadow(c);pin(c,0,-85);
    for(const y of [-1,44,89])box(c,-151,y,302,2,1,'#dcaa604b');
    const chars=Array.from(value.trim()||defaultNote);
    const rows=[];
    c.font='700 32px sans-serif';
    while(chars.length){
      let row=chars.shift();
      while(chars.length&&c.measureText(row+chars[0]).width<308)row+=chars.shift();
      rows.push(row);
    }
    rows.forEach((s,i)=>label(c,s,0,(rows.length===1?20:rows.length===2?-22:-26)+i*45,'700 32px sans-serif','#624223'));
    c.restore();
  }
  function makeMagnet(img,i){
    const c=canvas(320,320);c.translate(160,160);
    const gold=grad(c,-50,-120,60,230,'#fffbdc','#ffdc81','#fff0b0','#f4a72c','#b06424');
    shadow(c,8,11);circle(c,0,6,118,'#794226');shadow(c);
    circle(c,0,3,118,'#bc732f');
    circle(c,0,-2,118,gold);
    circle(c,0,-3,110,'#fff9d9');
    circle(c,0,-3,105,grad(c,-52,-98,60,213,'#fffde8',colors[i],colors[i]));
    c.save();c.beginPath();c.arc(0,-3,104,0,Math.PI*2);c.clip();
    const width=[245,225,235,240,224][i];
    const offset=[-104,-118,-105,-105,-105][i];
    shadow(c,4,6);
    c.drawImage(img,-width/2+[0,-8,13,0,5][i],offset,width,width*img.naturalHeight/img.naturalWidth);
    shadow(c);c.restore();
    c.save();c.rotate(-.44);
    c.beginPath();c.ellipse(-8,-74,64,22,0,0,2*Math.PI);
    c.fillStyle=grad(c,0,-98,0,44,'#fffdeaac','#fffff800');c.fill();
    c.restore();
    circle(c,77,-68,7,'#fffbe9');
    return c.canvas;
  }
  let open;
  window.openMagnets=()=>{
    if(!open)open=init();
    open();
  };
  function init(){
    const d=document.createElement('dialog');
    d.id='yy-magnets';d.setAttribute('aria-labelledby','ym-title');
    d.innerHTML=`<button type="button" class="ym-close" aria-label="关闭冰箱贴小剧场">×</button>
      <h2 id="ym-title" tabindex="-1" autofocus>冰箱贴小剧场</h2>
      <p id="ym-help" role="status">拖动精灵摆位置，轻点转一转</p>
      <div class="ym-stage"></div>
      <label class="ym-label"><span>我的便签</span><input type="text" maxlength="18" value="${defaultNote}" autocomplete="off" aria-label="输入便签，最多18个字"></label>
      <div class="ym-actions">
        <button class="ym-layout" type="button">重新排列</button>
        <button class="ym-save" type="button" disabled>保存纪念图</button>
      </div>`;
    document.body.append(d);
    const find=s=>d.querySelector(s);
    const stage=find('.ym-stage'),input=find('input'),save=find('.ym-save'),status=find('#ym-help');
    const c=canvas(W,H),background=refrigerator();
    c.canvas.setAttribute('aria-hidden','true');stage.append(c.canvas);
    let arrangement=0,drag=null,frame=0,objects=[],ready=false;
    function paint(){
      frame=0;
      c.clearRect(0,0,W,H);c.drawImage(background,0,0,W,H);note(c,input.value);
      objects.forEach((o,index)=>{
        c.save();c.translate(o.x,o.y);c.rotate(o.angle*Math.PI/180);
        if(o===drag?.o){c.scale(1.08,1.08);shadow(c,14,13);}
        if(o.image)c.drawImage(o.image,-160,-160,320,320);
        c.restore();
        o.button.style.left=(100*o.x/W)+'%';o.button.style.top=(100*o.y/H)+'%';o.button.style.zIndex=index+1;
      });
    }
    function refresh(){if(!frame)frame=requestAnimationFrame(paint);}
    function raise(o){
      objects=objects.filter(item=>item!==o);objects.push(o);
    }
    function move(o,x,y){
      o.x=clamp(x,46+R,W-R-46);o.y=clamp(y,36+R,862-R-28);
    }
    function rotate(o){o.angle=o.angle>=30?-30:o.angle+15;chime([16]);refresh();}
    function land(o){
      move(o,Math.round(o.x/10)*10,Math.round(o.y/10)*10);
      chime([12,16]);refresh();
    }
    function bind(o){
      const b=o.button;
      b.onpointerdown=e=>{
        if(drag||e.button!==0||!e.isPrimary||!ready)return;
        b.setPointerCapture(e.pointerId);
        raise(o);drag={o,id:e.pointerId,x:e.clientX,y:e.clientY,l:o.x,t:o.y};
        b.classList.add('ym-moving');refresh();
      };
      b.onpointermove=e=>{
        if(drag?.id!==e.pointerId||drag.o!==o)return;
        const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
        if(!drag.moved&&Math.hypot(dx,dy)<4)return;
        drag.moved=true;
        const ratio=W/stage.getBoundingClientRect().width;
        move(o,drag.l+dx*ratio,drag.t+dy*ratio);refresh();
      };
      b.onpointerup=b.onpointercancel=b.onlostpointercapture=e=>{
        if(drag?.id!==e.pointerId || drag.o!==o)return;
        const turn=!drag.moved&&e.type==='pointerup';
        b.classList.remove('ym-moving');drag=null;
        if(turn)rotate(o);else land(o);
      };
      b.onclick=e=>{if(!e.detail){raise(o);rotate(o);}};
      b.onkeydown=e=>{
        const delta={ArrowRight:[1,0],ArrowLeft:[-1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key];
        if(!delta)return;
        e.preventDefault();raise(o);const step=e.shiftKey?50:15;
        move(o,o.x+step*delta[0],o.y+step*delta[1]);refresh();
      };
    }
    function arrange(){
      drag=null;
      objects.forEach(o=>{
        o.button.classList.remove('ym-moving');
        [o.x,o.y,o.angle]=positions[arrangement][o.index];
      });
      refresh();
    }
    objects=names.map((name,index)=>{
      const button=document.createElement('button');button.type='button';
      button.setAttribute('aria-label',name+'冰箱贴，方向键移动，回车旋转');
      button.className='ym-magnet';button.disabled=true;stage.append(button);
      const o={button,index};bind(o);return o;
    });
    arrange();
    Promise.all(objects.map(async o=>{
      const img=new Image();img.src=window.pic('c'+o.index);
      await img.decode();o.image=makeMagnet(img,o.index);
      o.button.disabled=false;
    })).then(()=>{ready=true;save.disabled=false;refresh();}).catch(()=>{status.textContent='精灵图片加载失败，请重新打开网页';});
    input.addEventListener('input',refresh);
    find('.ym-layout').onclick=()=>{
      arrangement=(arrangement+1)%positions.length;
      arrange();chime([12,16,19]);
      if(!reduced())stage.animate([{transform:'scale(.97)'},{transform:'scale(1)'}],{duration:280,easing:'ease-out'});
    };
    save.onclick=()=>{
      if(!ready)return;
      try{
        paint();
        c.canvas.toBlob(blob=>{
          if(!blob){status.textContent='图片生成失败，请再试一次';return;}
          const link=document.createElement('a'),url=URL.createObjectURL(blob);
          link.href=url;link.download='牙牙精灵·冰箱贴小剧场.png';link.click();
          setTimeout(()=>URL.revokeObjectURL(url),30000);chime([12,16,19]);
          status.textContent='纪念图已生成，记得收藏哦！';
        },'image/png');
      }catch{status.textContent='浏览器未能导出图片，可截屏保存';}
    };
    find('.ym-close').onclick=()=>d.close();
    d.onclick=e=>{
      if(e.target!==d)return;
      const r=d.getBoundingClientRect();
      if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)d.close();
    };
    d.onclose=()=>{drag=null;objects.forEach(o=>o.button.classList.remove('ym-moving'));};
    return ()=>{
      if(d.open)return;
      d.showModal();d.scrollTop=0;refresh();chime([12,16,19]);
    };
  }
})();
