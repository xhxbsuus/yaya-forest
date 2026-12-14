'use strict';
const $=q=>document.querySelector(q),all=q=>[...document.querySelectorAll(q)], scenes=all('.scene'),$n=(n)=>String(n).padStart(2,'0'),arrow='<svg><use href="#arr"/></svg>';
const people=[
['益牙牙','侦察员','望远镜 · 指南针','森林的秘密，要靠一双好奇的眼睛。跟着我的指南针，一起寻找藏在舞台上的小线索。','不管走多远，指南针总能帮我找到伙伴。'],
['牙牙队长','领队','蓝色单眼镜','我走在队伍最前面。看，穿过那片发光的树林，就是我们今晚的舞台！','戴上我的蓝色单眼镜，看看灯光会照到哪里。'],
['美牙牙','记录官','粉色护目镜 · 相机','听见快门声了吗？在第三盏灯亮起来的时候，我要给大家拍一张最闪亮的合影。','我喜欢拍大家笑起来的样子。你的剧票上也会有一张哦。'],
['壮牙牙','行动派','探险帽 · 背包','我的背包里藏着一座小剧场！等演出结束，我们一起把它打开吧。','帽檐挡住阳光，背包带上我的小宝贝，出发！'],
['乖牙牙','知识担当','笔记本 · 铅笔','我会把今天的发现都画在本子上。看完演出，记得翻开你的纪念票，和我一起记录七天。','一支铅笔，一本手账，七天的小进步都值得记下来。']
];
const label=['剧场入口','认识战队','故事剧场','点亮舞台','微笑礼盒','森林寻宝','森林扭蛋机','微笑魔法相机','江城画廊','微笑邮局','晚安夜灯','森林绘本馆','我的纪念票'];
const crop=[[13,90,0],[32,96,-3],[50.6,80,4],[68.7,100,-2],[87,89,1]];
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
let calm=reduced.matches,current=0,role=1,lit=new Set(),earned=false,showing=0,opened=false;
let sound=false,ctx,beat=0,track,toastTimer;
const id='YY-'+(100000+Math.floor(Math.random()*900000));
/* 《森林谜影》四字手绘矢量片名。按字调整字面、重心和笔画粗细，字形不依赖本地字体。 */
(function(){
  'use strict';
  const svg=document.getElementById('titleArt');
  if(!svg)return;
  const letters=[
    // 森
    [
      [24,'M31 34 Q89 32 151 28'],
      [26,'M88 9 Q90 43 89 71'],
      [22,'M77 36 Q60 57 21 67 M101 35 Q122 53 158 59'],
      [21,'M8 109 Q42 109 75 105 M101 107 Q132 104 169 102'],
      [23,'M42 91 Q43 127 42 167 M135 84 Q134 125 137 164'],
      [20,'M37 112 Q26 136 7 152 M49 116 Q57 130 67 136 M128 110 Q113 139 90 154 M142 112 Q152 132 166 139']
    ],
    // 林
    [
      [27,'M7 56 Q39 56 69 52 M101 51 Q135 50 172 46'],
      [30,'M43 14 Q45 90 43 163 M132 8 Q131 94 135 163'],
      [26,'M40 62 Q28 103 6 139 M47 74 Q61 86 70 97'],
      [28,'M128 55 Q110 119 78 148 M138 54 Q153 108 176 136']
    ],
    // 谜
    [
      [22,'M2 12 Q12 19 18 27 M-3 61 L12 59 Q19 59 18 67 L14 155 Q23 148 31 139'],
      [19,'M51 12 Q61 18 67 26 M48 57 L62 56 Q69 56 65 65 L55 87 Q52 91 58 95 Q72 108 59 146'],
      [21,'M55 155 Q69 139 92 154 C109 168 139 164 171 152'],
      [20,'M94 18 Q101 25 105 35 M172 12 Q168 21 161 31'],
      [22,'M93 62 Q129 59 178 55 M130 6 Q133 69 132 127'],
      [20,'M122 66 Q111 98 88 116 M140 65 Q154 94 178 112']
    ],
    // 影
    [
      [15,'M23 4 Q56 1 89 3 Q97 3 97 12 L96 42 Q96 50 88 50 L21 51 Q12 51 12 44 L11 12 Q11 5 23 4 Z'],
      [12,'M13 27 L94 26'],
      [16,'M53 65 L57 71 M0 81 Q55 77 107 78'],
      [15,'M25 102 L86 101 Q91 101 91 107 L90 120 Q90 126 83 126 L23 127 Q17 127 17 120 L17 108 Q17 102 25 102 Z'],
      [18,'M55 129 L55 156 Q55 174 37 166 M18 147 Q13 154 3 158 M84 147 Q93 153 97 162'],
      [25,'M166 10 Q151 32 125 43 M171 60 Q154 85 126 96 M179 110 Q158 146 128 159']
    ]
  ];
  window.letterArt=letters;
  const topgloss=[
    'M25 30 l12 -2 M83 8 l0 3 M3 106 l9 -1 M102 101 l9 -1 M12 144 l4 -5 M121 49 l6 3',
    'M35 15 l0 9 M6 49 l11 -1 M123 8 l1 9 M95 45 l9 -1 M76 141 l5 -6 M151 99 l3 7',
    'M1 7 l6 4 M-3 56 l7 -1 M51 7 l5 4 M125 5 l1 6 M92 56 l8 -1 M55 151 l6 -4 M96 153 l7 3',
    'M17 1 l9 -1 M1 78 l11 -1 M20 100 l5 -1 M155 13 l5 -6 M160 63 l4 -6 M167 114 l4 -8 M129 154 l5 -3'
  ];
  const drops=[
    'M39 28h.01 M66 101h.01 M131 43h.01 M134 156h.01',
    'M36 31h.01 M124 24h.01 M158 112h.01 M38 155h.01',
    'M11 14h.01 M125 17h.01 M147 81h.01 M105 97h.01',
    'M33 0h.01 M18 77h.01 M149 20h.01 M153 74h.01 M161 122h.01'
  ];
  const layer=[
    [1,16,33,'#10362d'],[0,11,33,'#12543f'],[0,4,27,'#e4ed93'],
    [0,4,22,'#733812'],[0,6,14,'#a44b15'],[0,3,12,'#d3711c'],
    [0,0,9,'#883f11'],[0,2,4,'#ec8c30'],[0,-.4,2,'#fff9c3'],[0,0,0,'url(#taToffee)']
  ];
  let content='<defs><linearGradient id="taToffee" gradientUnits="userSpaceOnUse" x1="0" y1="1" x2="20" y2="179"><stop stop-color="#fffde0"/><stop offset=".46" stop-color="#fff5a2"/><stop offset=".475" stop-color="#ffec84"/><stop offset=".69" stop-color="#ffde71"/><stop offset="1" stop-color="#ffb341"/></linearGradient></defs>';
  for(let i=0;i<4;i++){
    const [x,y,r,z]=[[143,150,-9,.921],[337,131,-3,.927],[534,133,3,.918],[731,150,9,.913]][i];
    content+='<g transform="translate('+x+' '+y+') rotate('+r+') scale('+z+') translate(-89 -87)"><g class="tglyph" style="--i:'+i+'" fill="none" stroke-linecap="round" stroke-linejoin="round">';
    for(const [dx,dy,w,color] of layer){
      content+='<g transform="translate('+dx+' '+dy+')" stroke="'+color+'">';
      for(const [weight,path] of letters[i])content+='<path d="'+path+'" stroke-width="'+(weight+w)+'"/>';
      content+='</g>';
    }
    content+='<path d="'+topgloss[i]+'" stroke-width="4.4" stroke="#fff" opacity=".88"/><path d="'+drops[i]+'" stroke-width="3.6" stroke="#fff" opacity=".82"/></g></g>';
  }
  const icon=(id,x,y,w,r=0)=>'<use href="#'+id+'" x="'+x+'" y="'+y+'" width="'+w+'" height="'+w+'" transform="rotate('+r+' '+(x+w/2)+' '+(y+w/2)+')"/>';
  content+='<g class="orn">'+icon('leaf',63,4,67,-95)+icon('leaf',104,4,53,-25)+icon('leaf',800,175,79,22)+icon('daisy',767,190,65,12)+icon('daisy',55,56,44)+'<g color="#ffe67c">'+icon('star',1,134,49)+icon('star',794,13,54)+icon('star',845,71,27)+icon('star',34,103,18)+'</g></g>';
  svg.innerHTML=content;
})();

function lineup(){return people.map(([name],i)=>'<button class="sprite" style="--x:'+crop[i][0]+'%;--h:'+crop[i][1]+'%;--y:'+crop[i][2]+'%;--i:'+i+'" data-role="'+i+'" aria-label="认识'+name+'"><img alt="" src="'+window.pic('c'+i)+'"><span>'+name+'</span></button>').join('')}
$('.company').innerHTML=lineup();$('.cheer').innerHTML=lineup();
$('#rail').innerHTML=label.map((name,i)=>'<button data-go="'+i+'" aria-label="'+name+'" aria-current="'+(i===0)+'"><span>'+name+'</span></button>').join('');
$('#navlist').innerHTML=label.map((name,i)=>'<button data-go="'+i+'"><small>'+$n(i+1)+'</small>'+name+arrow+'</button>').join('');
function note(p=0,d=.34,vol=.06,delay=0){if(!ctx||!sound||document.hidden)return;const t=ctx.currentTime+delay, o=ctx.createOscillator(),g=ctx.createGain();o.type='sine';o.frequency.value=261.6256*Math.pow(2,p/12);g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(vol,t+.017);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g);g.connect(ctx.destination);o.start(t);o.stop(t+d+.02)}
function chord(ar){ar.forEach((v,i)=>note(v,.68,.078,.096*i))}
$('.sound').onclick=()=>{ctx=ctx||new(window.AudioContext||window.webkitAudioContext)();ctx.resume();sound=!sound;$('.sound').setAttribute('aria-pressed',sound);$('.sound').setAttribute('aria-label',sound?'关闭背景音效':'打开背景音效');clearInterval(track);if(sound){chord([7,12,16]);track=setInterval(()=>{if(!video.paused||document.hidden)return;const mel=[12,16,19,21,19,16,14,9,12,16,14,7,9,12,7,4];let n=mel[beat%mel.length];if(beat%4===0){note(n-24,2.7,.04);note(n-17,2.8,.021,.33)}note(n,1.64,.026);beat++},625)}};

const video=$('#cinema video'),nav=$('#contents');
let storyProgress=false;
function stopMovie(){video.pause();video.controls=false;$('.play').hidden=false;$('#story').classList.remove('playing')}
let playSeq=0;
$('.play').onclick=async()=>{const seq=++playSeq;video.controls=true;$('.play').hidden=true;$('#story').classList.add('playing');try{await video.play()}catch{if(seq===playSeq&&(current===2||window.inPlace?.has(2))){stopMovie();toast('请点击播放键重试')}}};
video.addEventListener('ended',()=>{stopMovie();storyProgress=true;$('.play b').textContent='再看一次';video.currentTime=0;chord([7,12,16]);$('#story .linkbtn').animate([{scale:1},{scale:1.1},{scale:1}],650)});
function setScene(n){
 if(current===n)return;$('.toast').classList.remove('visible');current=n;document.body.dataset.chapter=n;window.mirrorScene?.(n===7);
 document.body.classList.toggle('on-light',scenes[n].classList.contains('light'));
 all('#rail button').forEach((b,i)=>b.setAttribute('aria-current',i===n));
 if(n!==2)stopMovie();
 if(n===12)updateTicket();
 if(n===9)market.wake();

 wakePaint();
 if(n===2&&!calm){$('.marquee').animate([{opacity:0},{opacity:.8},{opacity:.23},{opacity:1}],{duration:960,delay:120})}
 if(n===3)note(0,1.1,.05)
}
let scheduled=false;
function locate(){
 scheduled=false;
 if(window.inPlace?.busy)return;
 const h=innerHeight,rects=scenes.map(s=>s.getBoundingClientRect());
 const active=rects.findIndex(r=>r.top<=h*.5&&r.bottom>h*.5);
 if(active>=0)setScene(active);
 scenes.forEach((s,n)=>{const r=rects[n];s.classList.toggle('active',r.bottom>-h*.04&&r.top<h*1.04)});
 stagePosition(rects[2],h);
 const r=rects[0];
 if(!calm&&r.bottom>=0){
  const head=$('.hero-head');
  head.style.translate='0 '+(-r.top*.23)+'px';head.style.opacity=Math.max(0,1+r.top/r.height*2.1);
  woods.style.scale=1+Math.min(.2,Math.max(0,-r.top/r.height*.2))
 }
}

function go(n){if(!scenes[n])return;if($('#treasures')?.open)$('#treasures').close();if(current===7&&n!==7)window.stopMirror?.();if(n===11)window.forestShelf?.showBooks();if(nav.open)nav.close();scenes[n].scrollIntoView({behavior:calm?'instant':'smooth',block:'start'})}
addEventListener('scroll',()=>{if(!scheduled){scheduled=true;requestAnimationFrame(locate)}},{passive:true});addEventListener('resize',locate);
function toast(t){if(window.inPlace?.message(t))return;$('.toast').textContent=t;$('.toast').classList.add('visible');clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('.toast').classList.remove('visible'),2400)}
$('#menuBtn').onclick=()=>nav.showModal();
function dismiss(d){
 if(!d.open||d.classList.contains('ds-closing'))return
 if(calm){d.close();return}
 d.classList.add('ds-closing')
 const end=()=>{d.classList.remove('ds-closing');if(d.open)d.close()}
 setTimeout(end,196)
}
all('dialog').forEach(d=>{
 d.querySelector('.x').onclick=()=>dismiss(d)
 d.addEventListener('cancel',e=>{e.preventDefault();dismiss(d)})
 d.addEventListener('click',e=>{if(e.target===d){const r=d.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dismiss(d)}})
})

document.addEventListener('click',e=>{const g=e.target.closest('[data-go],[data-local]');
 if(g){
  const local=g.hasAttribute('data-local'),n=Number(local?g.dataset.local:g.dataset.go)
  if(local||g.closest('.ip-window'))window.inPlace.open(n,{unbox:g.hasAttribute('data-unbox')})
  else go(n)
 }
 if(e.target.closest('button')&&!e.target.closest('.sound'))note(19,.23,.028)});
document.addEventListener('keydown',e=>{if($('dialog[open]')||e.target.closest('video, input, .yy-ticket'))return;
 if(e.key==='PageDown'||e.key==='PageUp'){
  e.preventDefault();const r=scenes[current].getBoundingClientRect(),dir=e.key==='PageDown'?1:-1;
  const more=dir>0?r.bottom-innerHeight:-r.top;
  if(more>8)scrollBy({top:dir*Math.min(more,innerHeight*.76),behavior:calm?'instant':'smooth'});else go(Math.max(0,Math.min(scenes.length-1,current+dir)))
 }
 if(current===1&&['ArrowLeft','ArrowRight'].includes(e.key))choose((role+(e.key==='ArrowLeft'?4:1))%5);
 if(current===11&&['ArrowRight','ArrowLeft'].includes(e.key)){
  const dir=e.key==='ArrowLeft'?-1:1
  if($('#family .lesson-inner').hidden)window.forestShelf.step(dir)
  else bookAt(showing+dir)
 }
});
$('#full').onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen();nav.close()}catch{toast('当前浏览器不支持全屏');nav.close()}};
document.addEventListener('fullscreenchange',()=>$('#full').textContent=document.fullscreenElement?'退出全屏':'全屏观看');
function motion(){if(calm){$('.woods').style.scale='';$('.hero-head').style.cssText='';$('#home').style.removeProperty('--zoom');$('.cards').style.transform='';$('.woods').style.transform='';$('.company').style.transform=''}document.body.classList.toggle('calm',calm);$('#motion').textContent=calm?'开启动效':'减少动效'}
motion();$('#motion').onclick=()=>{calm=!calm;motion();locate();wakePaint()};
const ticket=window.mountTicket($('#ticketStage'));
function updateTicket(){
 if(current===12||window.inPlace?.has(12))ticket.update({hero:role,earned,id});
 const heroPic=window.pic('c'+role);if($('#companion img').src!==heroPic)$('#companion img').src=heroPic;
 $('#companion span').textContent=people[role][0];
 $('#companion').classList.toggle('stamped',earned);
 $('#companion small').textContent=earned?'已盖章':'点灯 '+lit.size+' / 3';
 $('#ticketTip').innerHTML=earned?'已盖上'+people[role][0]+'的专属印章 · 翻到背面，记下七天的笑容。':'还差 '+(3-lit.size)+' 盏灯，<button data-local="3">点灯盖章</button>，或翻面开始记录。';
}
$('#ticketStage').addEventListener('ticketflip',e=>{$('#flipTicket').textContent=e.detail.back?'翻回纪念票':'翻看七天卡';note(e.detail.back?16:12)});
$('#flipTicket').onclick=()=>ticket.flip();
$('#saveTicket').onclick=async()=>{try{await ticket.save();toast('双面纪念票已生成') }catch{toast('保存未完成，可以尝试打印')}};
$('#printTicket').onclick=()=>ticket.print().catch(()=>toast('请使用保存纪念票功能'));
$('#badges').innerHTML=people.map(([name],i)=>'<button data-role="'+i+'" aria-label="'+name+'" title="'+name+'"><img src="'+window.pic('b'+i)+'" alt=""></button>').join('');
const deck=window.makeDeck($('.cards'),{people,pic:window.pic,select:n=>choose(n),quiet:()=>calm,tone:note})
function choose(n,anim=true){
 const direction=(n-role+5)%5>2?-1:1,changed=n!==role
 role=n;deck.show(n,anim&&(current===1||window.inPlace?.has(1)))
 if($('#challenge').classList.contains('victory'))$('.tip').textContent='三灯全亮！'+people[role][0]+'的印章已盖上。'
 const [name,job,tools,desc]=people[n]
 $('#roleName').textContent=name;$('#roleJob').textContent=job;$('#roleDesc').textContent=desc
 all('#badges button').forEach((b,i)=>b.setAttribute('aria-pressed',n===i))
 if(changed&&anim&&!calm){
  for(const selector of ['.rolename','#roleDesc']){
   const el=$(selector);el.getAnimations().forEach(a=>a.cancel())
   el.animate([{transform:'translate3d('+(direction*21)+'px,0,0)',opacity:.05},{transform:'translate3d(0,0,0)',opacity:1}],{duration:395,easing:'cubic-bezier(.23,.76,.33,1)'})
  }
  note([12,14,16,19,21][n],.6)
 }
 updateTicket()
}
choose(1,false)
all('[data-role]').forEach(b=>b.onclick=()=>{
 const id=Number(b.dataset.role)
 if(b.closest('#cast'))choose(id)
 else window.inPlace.open(1,{role:id})
})
$('#matchBtn').onclick=()=>window.openPairs()

$('#partner').onclick=()=>{
 chord([7,11,14])
 if(window.inPlace.has(1))window.inPlace.close('confirm')
 else{toast(people[role][0]+'已成为你的伙伴');const r=$('#partner').getBoundingClientRect();burst(r.x+r.width/2,r.y,18)}
};
let ripping=false,startDrag=null;
const tear=$('#tear'),stub=$('#tear i');
function rip(){if(ripping)return;ripping=true;chord([4,7,12,16]);const r=tear.getBoundingClientRect();burst(r.right-43,r.top+24,37);
 curtains(()=>{if(current===0&&!$('dialog[open]'))scenes[1].scrollIntoView({behavior:'instant'})}); const a=stub.animate([{transform:stub.style.transform||'none',opacity:1},{transform:'translate(20px,-18px) rotate(23deg)',opacity:1,offset:.35},{transform:'translate(116px,37px) rotate(112deg)',opacity:0}],{duration:calm?1:680,fill:'forwards',easing:'ease-in'});stub.style.transform='';
 setTimeout(()=>{a.cancel();ripping=false},1300)}
tear.onclick=rip;tear.onpointerdown=e=>{startDrag=e.clientX;tear.setPointerCapture(e.pointerId)};
tear.onpointermove=e=>{if(startDrag===null||ripping)return;let dx=Math.max(0,Math.min(92,e.clientX-startDrag));stub.style.transform='translateX('+dx*.46+'px) rotate('+dx*.26+'deg)';if(dx>55){startDrag=null;rip()}};
tear.onpointerup=tear.onpointercancel=()=>{startDrag=null;stub.style.transform=''};
const help=['外侧，朝着嘴唇和脸颊的一面。','内侧，朝着舌头的一面。','咬合面，上下牙咀嚼时接触的地方。'];
let winTimer;
function hit(i){
 if(lit.size===3)return;
 let first=!lit.has(i);lit.add(i);all('#surfaces button')[i].classList.add('done');all('.lamp')[i].classList.add('lit');$('#count').textContent=lit.size+' / 3';$('.tip').textContent=help[i];
 note([12,16,19][i],.93,.105);
 if(first){let r=$('#molar').getBoundingClientRect();burst(r.left+r.width/2,r.top+r.height*.41,25)}
 if(lit.size===3){
  earned=true;tooth.celebrate();updateTicket();winTimer=setTimeout(()=>{
   $('#challenge').classList.add('victory');$('.tip').textContent='三灯全亮！'+people[role][0]+'的印章已盖上。';
   if(current===3||window.inPlace?.has(3)){chord([0,7,12,16,19,24]);burst(innerWidth*.5,innerHeight*.48,95)}
  },calm?100:1200)
 }else updateTicket()
}
const tooth=window.mountTooth($('#molar'),hit);
all('[data-face]').forEach(b=>b.onclick=()=>tooth.focus(+b.dataset.face));
$('.again').onclick=()=>{clearTimeout(winTimer);lit.clear();tooth.reset();$('#challenge').classList.remove('victory');$('.lamp').parentNode.querySelectorAll('div').forEach(e=>e.classList.remove('lit'));all('[data-face]').forEach(e=>e.classList.remove('done'));$('#count').textContent='0 / 3';$('.tip').textContent='拖动牙刷给小牙洗个澡，点亮三盏灯！'};
const box=window.mountBox($('#boxStage'),yes=>{
 opened=yes;$('#unbox').innerHTML=(yes?'合上礼盒':'打开礼盒')+arrow;
 $('#boxTip').innerHTML=yes?'轻点盒里的宝贝，凑近看一看。<br>猜猜美牙牙藏在哪件用品上？':'壮牙牙把整座剧场装进了礼盒。<br>打开看看，藏着哪四件护牙宝贝？';
 if(yes)chord([4,7,11,12,16,19]);else note(4)
},i=>detail([1,2,3,5][i],[1,2,3,5]));
$('#unbox').onclick=()=>opened?box.close():box.open();
function tourSnapshot(){
 if(opened)box.close();
 note(24,.18);$('#flash').animate([{opacity:0},{opacity:.96,offset:.22},{opacity:0}],460);
 const photo=document.createElement('div');photo.className='photo';photo.innerHTML='<div>'+people.map((p,i)=>'<img src="'+window.pic('c'+i)+'" alt="">').join('')+'</div><b>森林谜影  ·  '+people[role][0]+'和朋友们</b>';document.body.append(photo);
 const dest=$('#boxStage').getBoundingClientRect();
 photo.animate([{transform:'rotate(0) scale(1.06)',opacity:0},{transform:'rotate(-6deg) scale(.87)',opacity:1,offset:.2},{transform:'rotate(-6deg) scale(.87)',opacity:1,offset:.55},{transform:'translate('+(dest.left+dest.width*.5-innerWidth*.5)+'px,0) rotate(-9deg) scale(.34)',opacity:0}],{duration:calm?1:1850,easing:'ease-in-out',fill:'both'}).onfinish=()=>photo.remove();
}

const catalog=[
 ['队长电动牙刷','看刷柄上的蓝色单眼镜，队长正伸手给你指路。'],
 ['美牙牙护齿牙膏','和美牙牙的相机合个影！粉色护目镜一路从舞台来到了牙膏上。'],
 ['精灵漱口杯','沿着杯子转一圈，找到五位精灵各自的装备。'],
 ['旅行收纳盒','一枚金色小牙齿藏在开合处，和队长一起出门。'],
 ['刷牙计时沙漏','轻轻把它倒过来，看看细沙是怎样从上面跑到下面的。'],
 ['森林探险护齿礼盒','打开盒盖，牙刷、牙膏、漱口杯和沙漏都到齐了。'],
 ['便携漱口水','小小一条包装也装得下五位探险家。'],
 ['牙线棒收纳盒','探险帽下露出了一张笑脸。你认出壮牙牙了吗？'],
 ['21 天打卡台历','在纸台历上贴一颗牙齿，记录今天的小进步。'],
 ['森林探险盲盒','把五位精灵装进小方盒。你最想遇见哪一位？'],
 ['五位精灵手办','仔细看美牙牙的相机，还有益牙牙手里的小指南针。'],
 ['精灵毛绒玩偶','软绵绵的牙牙队长与美牙牙，陪你读睡前故事。'],
 ['精灵挂件与徽章','指南针、单眼镜、相机、探险帽和笔记本，你能把装备还给每位伙伴吗？'],
 ['探险护照','小小的收集册，留住旅途中遇见的每位精灵。'],
 ['森林谜影纪念票','剧场的灯熄灭后，票根会留住五个好朋友的笑脸。'],
 ['床头小夜灯','点击图片，试着把小夜灯点亮或熄灭。'],
 ['床头小夜灯','点击图片，试着把小夜灯点亮或熄灭。'],
 ['精装科普绘本','从封面到内页，找找看谁藏在树叶的后面。'],
 ['森林帆布袋','带着精灵的合影，装上你的小小探险装备。'],
 ['探险晴雨伞','下雨了，五位精灵沿着伞边围成一圈。'],
 ['便携保温杯','把清晨森林的一抹薄荷绿带在身边。'],
 ['护牙科普拼图','和家人一人拼一个角色，看看谁先找到完整的装备。'],
 ['鼠标垫与腕托','让牙牙队长与美牙牙坐在书桌旁，陪你一起学习。'],
 ['手账与中性笔','翻开你的探险笔记，像乖牙牙一样把今天的发现画下来。'],
 ['五款立体冰箱贴','把五位精灵贴到冰箱上，每天给他们排一个新队形。']
];
catalog.push(
 ['微笑剧场入场券','红幕拉开，精灵们站在舞台上。找到右边的齿线，就知道入场时该从哪里撕开了。'],
 ['口腔探险护照','翻开这一本小册子，记下每次和精灵相遇的故事。'],
 ['口腔探险地图','从牙刷出发，沿着蓝色线索，看看哪两位精灵在舞台终点等你。'],
 ['剧场立体纸雕灯','一层一层的纸幕把五位伙伴围在中间。演出结束后，留一束光在床头。']
);
const groups=[[6,1,2,3,5,4,7,8,9],[10,11,12,13,14,15,16,18,26,27,28,29],[19,20,21,22,23,24,25]],groupNames=['护牙装备','剧场收藏','日用文创'];
const productImg=i=>window.pic('v'+($n(i)));
const cabinet=window.makeCabinet({catalog,groups,groupNames,productImg,calm:()=>calm,chord,openHere:n=>window.inPlace.open(n,{unbox:n===4}),after:()=>box.focus(-1)})
cabinet.prepare()
function detail(n,group){cabinet.open(n,group)}
const quickPlays=['装备翻翻乐','文创试玩','拼图挑战','冰箱贴']
$('#playNow').innerHTML=quickPlays.map((name,i)=>'<button type="button"><img alt="" src="'+window.pic('b'+[0,1,3,2][i])+'"><b>'+name+'</b></button>').join('')
all('#playNow button').forEach((b,i)=>b.onclick=()=>{
 nav.close()
 if(i===1)detail(3,[3,5,10,21]);else [window.openPairs,null,window.openPuzzle,window.openMagnets][i]()
})
$('#contents').addEventListener('beforetoggle',e=>{
 if(e.newState!=='open')return
 all('#navlist button').forEach((n,i)=>n.setAttribute('aria-current',String(current===i)))
})



const gacha=window.mountGacha($('#gacha'),{chime:chord,detail:n=>detail(n),onWin:i=>{if(!tour)market.selectStickers(i)}});
const night=window.mountNight($('#bedtime'),{chime:chord,detail:n=>detail(n),onWin:()=>{if(current===10)burst(innerWidth*.49,innerHeight*.34,38)}});
const market=window.mountBazaar({pic:window.pic,catalog,people,detail,burst,toast,chord,reduced:()=>calm});
const expo=window.mountExpo($('#posters'));

const reads=[
 [0,'牙齿也有背面','对着镜子笑一笑。你能看到牙齿朝外的一面，藏在后面的那一面在哪里？和爸爸妈妈一起帮小牙刷一刷内侧。','转动牙齿',()=>window.inPlace.open(3)],
 [1,'谁在嚼苹果？','想象你正咬着一块脆苹果。后面的大牙上下碰在一起，哪一面在帮你嚼？到舞台上找到咬合面。','找咬合面',()=>window.inPlace.open(3)],
 [2,'照片里的秘密','请一位家人闭上眼睛，说出相机、帽子和指南针分别属于谁。再打开手办合影，对一对答案。','看手办合影',()=>detail(11,groups[1])],
 [3,'背包里放什么？','假如明天全家一起出发，你会带上哪四件护牙用品？说完再打开我的礼盒，看看我们选的一不一样。','打开礼盒',()=>window.inPlace.open(4,{unbox:true})],
 [1,'找回合影','城堡前的大合影散成了九块。和家人一起找找五位精灵，试着把画面拼回来。','一起拼图',()=>window.openPuzzle()],
 [4,'记录七天的笑容','翻到纪念票背面。和家人约定，每天早晚刷完牙就点亮一格，七天后数一数，一共亮了几格？','翻开七天卡',()=>window.inPlace.open(12,{reverse:true})]
];
function bookAt(n,animate=true){
 const j=(n+reads.length)%reads.length,[i,title,info,action,cb]=reads[j],dir=j>=showing?1:-1;showing=j;
 $('#reader').src=window.pic('c'+(i));$('#reader').alt=people[i][0];$('#pageNo').textContent=$n(j+1)+'  /  06     ·     '+people[i][0];$('#pageTitle').textContent=title;$('#pageCopy').textContent=info;$('#pageAction').innerHTML=action+arrow;$('#pageAction').onclick=cb;
 $('#bookDots').innerHTML=reads.map((_,i)=>'<button aria-label="第'+(i+1)+'页" aria-pressed="'+(i===j)+'"></button>').join('');all('#bookDots button').forEach((b,i)=>b.onclick=()=>bookAt(i));
 if(!calm&&animate){$('.leaf-page').animate([{transform:'rotateY('+(dir===1?0:-180)+'deg)',opacity:1},{opacity:.93,offset:.72},{transform:'rotateY('+(dir===1?-180:0)+'deg)',opacity:0}],{duration:620,easing:'cubic-bezier(.25,.72,.34,1)'});$('#reader').animate([{opacity:0,translate:'0 25px'},{opacity:1,translate:'0 0'}],480);note(11)}
}
bookAt(0,false);$('#bookPrev').onclick=()=>bookAt(showing-1);$('#bookNext').onclick=()=>bookAt(showing+1);
let swipeX;$('#book').addEventListener('touchstart',e=>swipeX=e.touches[0].clientX,{passive:true});$('#book').addEventListener('touchend',e=>{if(Math.abs(e.changedTouches[0].clientX-swipeX)>46)bookAt(showing+(e.changedTouches[0].clientX<swipeX?1:-1))});
const canvas=$('#magic'),pen=canvas.getContext('2d'),particles=[],motes=[],pointer={x:0,y:0,u:0,v:0};
let ratio,w,h;
function fit(){ratio=Math.min(devicePixelRatio||1,1.15);canvas.width=(w=innerWidth)*ratio;canvas.height=(h=innerHeight)*ratio;pen.setTransform(ratio,0,0,ratio,0,0);motes.length=0;for(let i=0;i<Math.min(83,innerWidth/17);i++)motes.push({x:Math.random()*w,y:Math.random()*h,a:Math.random()*6,s:.4+Math.random()**2*2,r:Math.random()})}
fit();addEventListener('resize',fit);
const rng=()=>Math.random();function burst(x,y,count=18){if(calm)return;wakePaint();for(let k=0;k<count;k++){let a=rng()*6.28,v=(count>50?12:5)*(.34+rng());particles.push({x,y,vx:v*Math.sin(a),vy:Math.cos(a)*v-3,life:1,r:rng()*6+2,angle:rng()*5,color:['#ffcf57','#ffecae','#ff9983','#89ffd6','#fffacc'][k%5]})}}
addEventListener('pointermove',e=>{if(calm||e.pointerType==='touch')return;if(current>1&&current!==3)return;if(current!==3)wakePaint();pointer.x=e.clientX/w*2-1;pointer.y=e.clientY/h*2-1; if((current===0||current===3)&&rng()<.22&&particles.length<16){wakePaint();particles.push({x:e.clientX,y:e.clientY,vx:(rng()-.5)*.9,vy:-.7,life:.67,r:rng()*3+1.5,angle:rng()*3,color:'#fff7b2'})}},{passive:true});
function star(x,y,r,angle,col,alpha){
 pen.save();pen.globalAlpha=alpha;pen.translate(x,y);pen.rotate(angle);pen.fillStyle=col;pen.beginPath();pen.moveTo(0,-r*1.4);for(let j=0;j<4;j++){pen.quadraticCurveTo(0,0,r,0);pen.rotate(Math.PI/2)}pen.fill();pen.restore()
}
let last=0,dirty=true,paintId=0;
const woods=$('.woods'),castStack=$('.cards'),company=$('.company'),heroTitle=$('.hero-head'),halo=document.createElement('canvas');
halo.width=halo.height=48;
{
 const c=halo.getContext('2d'),g=c.createRadialGradient(24,24,0,24,24,24);
 g.addColorStop(0,'#ffffdd');g.addColorStop(.17,'#fff98d');g.addColorStop(.27,'#ffc53e68');g.addColorStop(1,'#ffab0800');
 c.fillStyle=g;c.fillRect(0,0,48,48)
}
function wakePaint(){if(!paintId&&!document.hidden)paintId=requestAnimationFrame(paint)}
document.addEventListener('visibilitychange',wakePaint);
document.addEventListener('close',wakePaint,true);
function paint(t){
 paintId=0;
 let dt=Math.max(.1,Math.min(2.4,(t-last)/16.67));last=t;
 if(calm||document.hidden||$('dialog[open]')){if(dirty){pen.clearRect(0,0,w,h);dirty=false}return}
 const sparkling=current===0||current===12;
 if(current<=1&&Math.abs(pointer.u-pointer.x)+Math.abs(pointer.v-pointer.y)>.001){
   const factor=1-Math.pow(.82,dt);
   pointer.u+=(pointer.x-pointer.u)*factor;pointer.v+=(pointer.y-pointer.v)*factor;
   const x=pointer.u,y=pointer.v;
   if(current===0){
    woods.style.transform='translate3d('+(-12*x)+'px,'+(-8*y)+'px,0)';
    heroTitle.style.transform='translateX(-50%) translate3d('+(7*x)+'px,'+(3*y)+'px,0)';
    company.style.transform='translate3d('+(-5*x)+'px,0,0)'
   }else castStack.style.transform='perspective(1500px) rotateX('+(-5*y)+'deg) rotateY('+(8*x)+'deg)';
   wakePaint()
 }
 if(!sparkling&&!particles.length){if(dirty)pen.clearRect(0,0,w,h);dirty=false;return}
 dirty=true;pen.clearRect(0,0,w,h);wakePaint();
 if(current===0)flutter(t);

 if(sparkling)for(let f of motes){
  f.y-=dt*(.1+f.r*.21);if(f.y<-10)f.y=h+10;
  let x=f.x+Math.sin(t*.00052+f.a)*23,glow=(.5+.5*Math.sin(f.a+t*.0018))**2;
  if(current===12&&x>w*.16&&x<w*.84)continue;
  pen.globalAlpha=.23+glow*.67;let d=4+f.s*3.2;pen.drawImage(halo,x-d,f.y-d,d*2,d*2);
  if(f.r<.21)star(x,f.y,f.s*3.7,0,'#fff7bf',glow);pen.globalAlpha=1
 }
 for(let k=particles.length-1;k>=0;k--){let f=particles[k];f.x+=f.vx*dt;f.y+=f.vy*dt;f.vy+=dt*.092;f.life-=.016*dt;f.angle+=.09*dt;if(f.life<=0){particles.splice(k,1);continue}star(f.x,f.y,f.r*f.life,f.angle,f.color,f.life)}
}
function curtains(swap){
 const curtain=$('#velvet'),wings=all('#velvet i')
 if(calm){swap();return}
 curtain.style.display='block'
 const inset={transform:'translate3d(0,0,0) scaleX(1)'},players=[]
 for(const [i,side] of wings.entries()){
  const outside={transform:'translate3d('+(i?102:-102)+'%,0,0) scaleX(.78)'}
  players.push(side.animate([{...outside,easing:'cubic-bezier(.46,0,.22,1)'},{...inset,offset:.385},{...inset,offset:.56,easing:'cubic-bezier(.63,0,.19,1)'},outside],{duration:1260,delay:70,fill:'both'}))
 }
 let passed=false
 function check(){
  if(passed)return
  if(players[0].currentTime>=566||players[0].playState==='finished'){passed=true;swap()}
  else requestAnimationFrame(check)
 }
 requestAnimationFrame(check)
 players[0].onfinish=()=>{if(!passed){passed=true;swap()}curtain.style.display='none';players.forEach(a=>a.cancel())}
}
const wings=all('#story .curtain'),folds=all('#story .st-fold')
function stagePosition(rect,h){
 if(rect.top>h*1.25||rect.bottom<0)return
 const part=Math.min(1,Math.max(0,(h-rect.top)/Math.min(h,rect.height)))
 const amount=calm?1:Math.min(1,Math.max(0,(part-.05)/.845)),p=amount*amount*(3-2*amount)
 for(let i=0;i<2;i++){
  const sign=i===0?-1:1
  folds[i].style.transform='translate3d('+(sign*p*80)+'%,0,0) scaleX('+(1-.62*p)+')'
  wings[i].style.transform='translate3d('+(-sign*(1-p)*9)+'%,0,0)'
 }
}

locate();wakePaint();




/* 两只林间蝴蝶分别沿前后弧线飞行。 */
function flutter(t){
 const time=t/1000;
 for(let i=0;i<2;i++){
  const a=time*(i?.38:.48)+i*4;
  const x=w*(i?.884+.051*Math.sin(a)+.027*Math.cos(a*2.11):.119+.076*Math.cos(a)+.036*Math.sin(a*2.02));
  const y=h*(i?.302+.075*Math.sin(a*1.86):.336+.079*Math.sin(a*1.61)) + Math.sin(time*4)*5;
  const size=Math.max(.4,Math.min(w/1320,1.7))*(i?.77:1.02);
  const flutterAngle=.15+.85*Math.abs(Math.sin(time*10+i)),angle=(i?-1:1)*(.46+.4*Math.sin(a*1.7));
  pen.save();pen.translate(x,y);pen.scale(size,size);pen.rotate(angle);
  for(let s of [1,-1]){
   pen.save();pen.scale(s*(.18+.8*flutterAngle),1);
   const grad=pen.createRadialGradient(3,4,2,6,-1,20);
   grad.addColorStop(0,i?'#1b868b':'#bd5e22');grad.addColorStop(.43,i?'#4cdec0':'#ffb527');grad.addColorStop(1,i?'#d6ffff':'#fffaa0');
   pen.fillStyle=grad;pen.strokeStyle='#ffeda7';pen.lineWidth=1;pen.shadowColor=i?'#7bffd8':'#ffbc45';pen.shadowBlur=6;
   pen.beginPath();pen.moveTo(0,1);pen.bezierCurveTo(5,-16,24,-22,20,-9);pen.bezierCurveTo(19,-2,11,2,6,3);pen.bezierCurveTo(22,1,14,18,7,12);pen.quadraticCurveTo(0,7,0,1);pen.fill();pen.stroke();
   pen.shadowBlur=0;pen.beginPath();pen.moveTo(0,-2);pen.quadraticCurveTo(3,-10,6,-10);pen.stroke();pen.restore()
  }
  pen.lineWidth=1.9;pen.strokeStyle='#714b15';pen.beginPath();pen.moveTo(0,-3);pen.lineTo(0,10);pen.stroke();pen.restore()
 }
}
const playTour=$('#tourBtn'),stopTour=$('#tourStop');
let tour=null,tourStart;
function restoreTour(){
 if(!tourStart)return;
 const prev=tourStart;tourStart=null;
 $('.again').click();earned=prev.earned;choose(prev.hero,false);
 for(const i of prev.faces)tooth.focus(i);
 if(prev.open)box.open();else box.close();
 if(prev.back!==Boolean($('.yy-ticket--reverse')))ticket.flip();
 bookAt(prev.page,false);window.forestShelf.restore(prev.volume);stopMovie();video.currentTime=0;
}
function endTour(interrupted=true){
 if(!tour)return;
 tour.abort();tour=null;document.body.classList.remove('touring'); stopTour.hidden=true;market.stopDemo();if(!interrupted){restoreTour();expo.reset();night.reset()}else tourStart=null;
 if(interrupted){
  stopMovie(); if($('#detail').open)$('#detail').close();
 }
}
stopTour.onclick=()=>endTour();
function inputStops(e){if(tour&&e.isTrusted&&!stopTour.contains(e.target))endTour()}
for(const k of ['pointerdown','wheel','keydown','touchstart'])addEventListener(k,inputStops,{capture:true,passive:true});
document.addEventListener('visibilitychange',()=>{if(document.hidden)endTour()});
playTour.onclick=async()=>{
 nav.close();if(tour)return;
 const ctl=new AbortController();tour=ctl;document.body.classList.add('touring');stopTour.hidden=false;
 const wait=ms=>new Promise((res,rej)=>{const done=()=>{ctl.signal.removeEventListener('abort',stop);res()},timer=setTimeout(done,ms);function stop(){clearTimeout(timer);rej(new Error('stopped'))}ctl.signal.addEventListener('abort',stop,{once:true})});
 const caption=n=>$('#tourStop i').textContent=$n(n)+' / 13';
 try{
  const lead=role;tourStart={faces:[...lit],earned,open:opened,back:Boolean($(".yy-ticket--reverse")),hero:role,volume:window.forestShelf.position(),page:showing};
  if($('.yy-ticket--reverse'))ticket.flip();
  box.close();$('.again').click();video.currentTime=0;stopMovie();go(0);caption(1);
  await wait(3350);rip();await wait(1790);caption(2);
  for(let i of [(lead+3)%5,(lead+4)%5,lead]){choose(i);await wait(1530)}
  $('#roleCard').click();await wait(1720);$('#roleCard').click();await wait(960);
  caption(3);go(2);await wait(1600);$('.play').click();await wait(12670);
  caption(4);go(3);await wait(2010);
  for(const i of [0,1,2]){tooth.focus(i);await wait(1680)}
  await wait(1670);tourSnapshot();caption(5);
  await wait(830);go(4);await wait(870);if(current===4&&!opened)box.open();await wait(2340);box.focus(2);await wait(630);detail(3,[1,2,3,5]);await wait(940);if(!$('#handleItem').hidden)$('#handleItem').click();await wait(2120);dismiss($('#detail'));
  await wait(650);caption(6);go(5);await wait(3850);caption(7);go(6);await wait(1550);gacha.spin();await wait(3700);
  caption(8);go(7);await wait(2160);
  window.previewLook?.(1);await wait(1250);window.previewLook?.(2);await wait(1100);
  caption(9);go(8);await wait(2050);expo.next();await wait(1410);expo.next();await wait(1760);
  caption(10);go(9);await wait(1740);market.demo();await wait(3200);
  caption(11);go(10);await wait(1700);night.demo();await wait(5100);
  caption(12);go(11);await wait(1850);window.forestShelf.step(1);await wait(1340);window.forestShelf.step(1);await wait(1340);window.forestShelf.step(1);await wait(1500);
  caption(13);go(12);await wait(3020);ticket.flip();await wait(2610);ticket.flip();await wait(1340);
  go(0);await wait(1800);endTour(false)

 }catch(e){if(!ctl.signal.aborted){endTour();console.error(e)}}
};

