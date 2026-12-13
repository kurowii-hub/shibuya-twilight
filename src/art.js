import {T,vec,pi,cos,sin,rand,pick,canvas,shader} from './engine.js'
// A continuous panoramic illustration painted at startup, wrapping the entire block.
export function sunset(scene){
 const tex=canvas(4096,1024,(c,w,h)=>{
  function gradient(y1,y2,colors){
   let g=c.createLinearGradient(0,y1,0,y2)
   colors.forEach(([t,col])=>g.addColorStop(t,col));return g
  }
  function halo(x,y,r,...colors){
    let g=c.createRadialGradient(x,y,0,x,y,r)
    colors.forEach((col,i)=>g.addColorStop(i/(colors.length-1),col))
    c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r)
  }
  c.fillStyle=gradient(0,728,[[0,'#171246'],[.32,'#4338ae'],[.53,'#9860cf'],[.68,'#ed75aa'],[.8,'#ff967d'],[.93,'#ffd989'],[1,'#ffa378']])
  c.fillRect(0,0,w,h)
  for(let j=0;j<1150;j++){
    const x=rand()*w,y=rand()*470,r=rand()*1.8
    c.fillStyle='#fffbdd';c.globalAlpha=.82*(1-y/520);c.fillRect(x,y,r,r)
    if(j%32===0){c.fillRect(x-3,y,7,1);c.fillRect(x,y-4,1,9)}
  }
  c.globalAlpha=1
  halo(2110,569,358,'#fff8bc','#ffb15189','#ff6a5100')
  halo(2110,569,110,'#ffffdf','#ffe77a85','#ffb13100')
  c.fillStyle='#fffbe1';c.beginPath();c.arc(2110,569,37,0,2*pi);c.fill()
  for(let i=0;i<215;i++){
    const x=rand()*w,y=180+rand()*459,r=(20+rand()*238)*(.3+(651-y)/400),th=rand()*r*.173
    c.save();c.translate(x,y);c.rotate((rand()-.5)*.12)
    c.fillStyle=gradient(-th,th*.26,[[0,y>490?'#f8839700':'#6544ad11'],[.73,y>490?'#fe838f99':'#8249ad9a'],[1,y>490?'#ffdc99cc':'#fc93c8']])
    c.beginPath();c.moveTo(-r,0)
    for(let k=0;k<36;k++){
     const f=k/35;c.lineTo((2*f-1)*r,-sin(pi*f)*th*(.46+.6*rand()))
    }
    c.quadraticCurveTo(r*.4,th*.25,-r,0);c.fill();c.restore()
  }
  for(let i=0;i<3;i++){
    let x=1950+rand()*450,y=230+rand()*180
    const grad=c.createLinearGradient(x,y,x+140,y-65);grad.addColorStop(0,'#fffabf');grad.addColorStop(1,'#fff4f100')
    c.fillStyle=grad;c.beginPath();c.moveTo(x,y);c.lineTo(x+140,y-65);c.lineTo(x+3,y+1);c.fill()
  }
  for(let layer=0;layer<3;layer++){
   for(let x=0;x<w;){
    const bw=9+rand()*(26+layer*10),y=694+layer*23-rand()*(48+layer*14+42*Math.abs(sin(.012*(x-2110))))
    const col=['#cd7698','#8c549b','#543a86'][layer]
    c.fillStyle=col;c.fillRect(x,y,bw,410);c.fillRect(x+3,y-rand()*9,bw*.55,11)
    if(rand()<.3)c.fillRect(x+bw*.7,y-rand()*23,1.5,23)
    for(let j=3;j<bw-3;j+=5)for(let k=y+4;k<750;k+=7){
     if(rand()<.45){c.fillStyle=pick(['#feaaa5','#ffdd95','#aa9cea']);c.fillRect(x+j,k,2,3)}
    }
    x+=bw+rand()*4
   }
  }
  c.save();c.translate(1984,690)
  for(let s of [-1,1]){
    c.strokeStyle='#9f407a';c.lineWidth=5
    c.beginPath();c.moveTo(s*27,0);c.quadraticCurveTo(s*6,-42,s*4,-124);c.stroke()
    c.fillStyle='#fe5574';c.fillRect(-2,-165,4,55)
    for(let j=0;j<12;j++){
      const y=j*-10,u=5+Math.pow(1-j/12,2)*20
      c.beginPath();c.moveTo(s*u,y);c.lineTo(-s*u,y-10);c.lineWidth=1.8;c.stroke()
    }
  }
  for(let [yy,ww] of [[-67,32],[-116,20]]){
   c.fillStyle='#833771';c.fillRect(-ww/2,yy,ww,9);c.fillStyle='#ffdf87';c.fillRect(-ww/2,yy+2,ww,3)
  }
  halo(0,-164,10,'#fff','#ff195900');c.restore()
 })
 const mat=shader(`varying vec3 dir;void main(){
  dir=position;
  vec4 p=projectionMatrix*vec4(mat3(viewMatrix)*position,1.);
  gl_Position=p.xyww;
 }`,`uniform sampler2D map; varying vec3 dir;
 void main(){
  vec3 d=normalize(dir);
  gl_FragColor=texture2D(map,vec2(.5+atan(d.x,-d.z)/6.283185,.31+asin(d.y)*.63662));
 }`,{map:tex},{side:T.BackSide,depthWrite:false})
 const sky=new T.Mesh(new T.SphereGeometry(1,36,18),mat)
 sky.frustumCulled=false;sky.renderOrder=-10;sky.layers.enable(2);scene.add(sky)
}
export function shopAtlas(){
 const uv={}
 const texture=canvas(2048,2048,(c,w,h)=>{
  function tile(id,x,y,a,b,fill,draw){
   c.save();c.translate(x,y);c.fillStyle=fill;c.fillRect(0,0,a,b)
   c.beginPath();c.rect(0,0,a,b);c.clip()
   draw(a,b)
   c.restore();uv[id]=[(x+1)/w,1-(y+b-1)/h,(a-2)/w,(b-2)/h]
  }
  const text=(s,x,y,size,col,max=1000)=>{
    c.textAlign='center';c.textBaseline='middle'
    c.fillStyle=col;c.font='900 '+size+'px "Yu Gothic", "MS Gothic", "Noto Sans JP", sans-serif'
    c.fillText(s,x,y,max)
  }
  const rect=(x,y,a,b,col)=>{c.fillStyle=col;c.fillRect(x,y,a,b)}
  const signs=[['カラオケ','#e41367','#fff9df'],['音楽室','#241744','#53fff9'],['ラーメン','#ff6542','#fff2b3'],['喫茶店','#58165d','#ff79cb'],['渋谷駅','#234293','#acffff'],['夜桜','#ed3676','#fff0e6'],['レコード','#131638','#fed56b'],['ホテル','#433184','#ef87ff'],['ゲーム','#225b94','#82fff3'],['まんが','#ae265b','#ffef87']]
  signs.forEach(([s,bg,fg],i)=>tile('sign'+i,192*i,0,192,640,bg,(a,b)=>{
    c.shadowColor=fg;c.shadowBlur=14;c.lineWidth=6;c.strokeStyle=fg;c.strokeRect(10,10,a-20,b-20)
    ;[...s].forEach((l,k)=>text(l,96,50+539*(k+.5)/s.length,132,fg,158))
    rect(48,38,96,4,fg);rect(48,594,96,4,fg)
  }))
  ;[['ミライ   MART','#fff4da','#0e9ca7'],['渋 谷  レ コ ー ド','#ff357e','#fff0ed'],['星 乃  珈 琲','#35204c','#ffcb82'],['夕 暮 れ 商 店','#1e3995','#aafcff']].forEach(([s,bg,fg],i)=>{
   tile('store'+i,i%2*1024,640+192*Math.floor(i/2),1024,192,bg,()=>{
    rect(0,7,1024,13,i?fg:'#17c3c8');rect(0,162,1024,18,i?fg:'#ff6939')
    text(s,514,95,105,fg,880)
   })
  })
  for(let i=0;i<2;i++)tile('interior'+i,1024*i,1024,1024,512,i?'#f79b74':'#a6e4fa',()=>{
    rect(0,0,1024,86,i?'#ffce9a':'#f0f3ff')
    for(let k=0;k<7;k++){
      rect(k*165,10,109,17,'#ffffda')
      rect(k*165+53,50,84,17,'#fffadc')
    }
    for(let j=0;j<6;j++){
      rect(0,126+j*63,1024,10,i?'#973651':'#524980')
      for(let k=0;k<41;k++)rect(k*25,130+j*63,18+rand()*6,15+rand()*34,pick(['#f8f0a8','#e34256','#ffd47a','#827dd8','#380f4a','#ff9569','#fff8e0']))
    }
    rect(0,0,1024,512,i?'#ea656735':'#93fee954')
    rect(0,192,1024,25,i?'#ec4354':'#16abbc');rect(0,224,1024,10,'#fc6741')
    for(let k=0;k<6;k++)rect(k*205,0,13,512,'#28214e')
    rect(370,264,98,132,'#ff6137');text('祭',419,327,72,'#fffcc2')
  })
  tile('vendo',0,1536,384,512,'#ff3559',()=>{
   rect(14,13,356,254,'#e1fffd')
   for(let j=0;j<3;j++){
    for(let k=0;k<9;k++){
     const x=k*38+24,y=j*84+21
     rect(x+4,y,15,15,'#393262');rect(x,y+7,24,42,pick(['#eb4478','#2c68b2','#ee5351','#3dcebb','#f7b833']))
     rect(x,y+22,24,7,'#ffffff');rect(x+2,y+56,17,7,'#5490e6')
    }
    rect(14,87+j*84,356,6,'#65658a')
   }
   text('ソーダ',107,344,45,'#ffffff');rect(220,295,130,88,'#352751')
   rect(235,308,65,24,'#63fef1');rect(50,425,284,52,'#341941')
  })
  tile('windows',384,1536,1024,512,'#393268',()=>{
   for(let j=0;j<5;j++)for(let k=0;k<12;k++){
    const x=k*85,y=j*103
    rect(x,y,71,71,'#1c1d4d')
    rect(x+4,y+6,63,58,pick(['#643991','#514787','#443070','#ef7996','#fc9e60','#9274bb','#ffcc86','#343062']))
    rect(x+30,y+4,4,62,'#2f1a47');rect(x,y+17,68,5,'#442451')
   }
  })
  tile('rail',1408,1536,640,155,'#1a1b3c',()=>{
    rect(0,122,640,21,'#ff3072');text('渋 谷   SHIBUYA   →',320,71,60,'#fffad6',587)
  })
  tile('poster',1408,1691,320,357,'#fa3779',()=>{
    text('★',160,101,169,'#ffe571');text('LIVE',160,229,103,'#fff');text('18 • 40',160,309,53,'#361651')
  })
  tile('road',1728,1691,320,357,'#ff7633',()=>{
    text('止',160,94,137,'#fff');text('まれ',160,237,106,'#fff')
  })
 })
 return {uv,texture}
}
