// 首屏先就绪。此处只依赖已解析的剧场入口及图片映射，不等其余场景和三维引擎。
'use strict';
const people=[
['益牙牙','侦察员','望远镜 · 指南针','森林的秘密，要靠一双好奇的眼睛。跟着我的指南针，一起寻找藏在舞台上的小线索。','不管走多远，指南针总能帮我找到伙伴。'],
['牙牙队长','领队','蓝色单眼镜','我走在队伍最前面。看，穿过那片发光的树林，就是我们今晚的舞台！','戴上我的蓝色单眼镜，看看灯光会照到哪里。'],
['美牙牙','记录官','粉色护目镜 · 相机','听见快门声了吗？在第三盏灯亮起来的时候，我要给大家拍一张最闪亮的合影。','我喜欢拍大家笑起来的样子。你的剧票上也会有一张哦。'],
['壮牙牙','行动派','探险帽 · 背包','我的背包里藏着一座小剧场！等演出结束，我们一起把它打开吧。','帽檐挡住阳光，背包带上我的小宝贝，出发！'],
['乖牙牙','知识担当','笔记本 · 铅笔','我会把今天的发现都画在本子上。看完演出，记得翻开你的纪念票，和我一起记录七天。','一支铅笔，一本手账，七天的小进步都值得记下来。']
];
const label=['剧场入口','认识战队','故事剧场','点亮舞台','微笑礼盒','森林寻宝','森林扭蛋机','微笑魔法相机','江城画廊','微笑邮局','晚安夜灯','森林绘本馆','我的纪念票'];
const crop=[[13,90,0],[32,96,-3],[50.6,80,4],[68.7,100,-2],[87,89,1]];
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
document.querySelector('.company').innerHTML=lineup();

// 弱网下入口已经出现，余下的脚本可能还在路上。保留最近一次点选，准备好后执行。
;(()=>{
 if(!window.yyCover||document.readyState!=='loading')return
 const root=document.getElementById('home')
 let pending=null
 function queue(e){
  if(window.inPlace)return
  const button=e.target.closest('#home button,header button')
  if(!button)return
  pending=button
  e.preventDefault()
  e.stopImmediatePropagation()
  const hint=root.querySelector('.scrollhint')
  if(hint){hint.setAttribute('role','status');hint.firstChild.nodeValue='正在准备互动…'}
 }
 document.addEventListener('click',queue,true)
 document.addEventListener('DOMContentLoaded',()=>{
  document.removeEventListener('click',queue,true)
  const hint=root.querySelector('.scrollhint')
  if(!window.inPlace){if(hint)hint.textContent='网络中断，请刷新重试';return}
  if(hint&&pending)hint.firstChild.nodeValue='向下探索'
  if(pending&&pending.isConnected&&root.getBoundingClientRect().bottom>innerHeight*.65)pending.click()
 },{once:true})
})()
