'use strict';
const rows=[72,174,276,378],front=607;
const menus=[
  ['p','bml','be','bmt','p','bm'],
  ['bm','blt','p','bme','be','p','bml'],
  ['bme','p','bmt','bml','bel','p','bm','be'],
  ['blt','be','bmlt','p','bm','bme','bmt','p','bel'],
  ['bmlt','p','bmet','bml','p','be','blt','bme','p','bmt'],
  ['bme','blt','bm','bmet','bmlt','p','bel','bmt','p','bme','bml'],
  ['bmlt','bmet','p','bel','bme','bmt','p','bm','blt','bmlt','bme','p'],
  ['bmet','bmlt','be','blt','bme','p','bel','bmt','bmlt','p','bmet','bml','bm']
];
function makeStock(day){
  if(!day)return ['ptb','bbm','mep','lbm'].map(q=>[...q]);
  let seed=12345+day*217;
  const rng=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
  const list=[[],[],[],[]];
  // Deal a legal serving sequence. Taking each card in that order always solves the day.
  for(const menu of menus[day]){
    const choices=[...menu];
    while(choices.length){
      const shortest=min(...list.map(q=>q.length));
      const possible=list.filter(q=>q.length<=shortest+(day>3?2:1));
      possible[floor(rng()*possible.length)].push(choices.splice(floor(rng()*choices.length),1)[0])
    }
  }
  return list
}
const counter=document.querySelector('#buttons'),live=document.querySelector('#live'),back=scenery();
let sim=0,now=0,prev=0,rate=1,muted=false,audioCtx,overlay='',hint='',hintUntil=0,point=-1,pointUntil=0;
let g,save={day:0,gold:0};
try{Object.assign(save,JSON.parse(localStorage.pawDiner||'{}'))}catch{}
function persist(){try{localStorage.pawDiner=JSON.stringify(save)}catch{}}
function newDay(day){
  const guests=menus[day].map((recipe,i)=>({recipe,kind:(day+i)%6}));
  g={day,queue:guests,diners:guests.splice(0,2),stock:makeStock(day),rack:Array(6).fill(null),
    machines:[null,null,null],count:0,earn:0,stockTime:[-1,-1,-1,-1],particles:[],used:{},orders:0};
  sim=0;overlay=hint='';point=-1;
  updateButtons()
}
function tip(msg,sec=1.5){
  hint=msg;hintUntil=now+sec;live.textContent=msg
}
function fx(kind){
  if(!audioCtx||muted)return;
  const [len,freq,volume]=({tap:[.06,1200,.28],slice:[.075,2400,.23],sizzle:[.78,5600,.053],serve:[.19,1600,.16]})[kind];
  const a=audioCtx,buf=a.createBuffer(1,Math.ceil(len*a.sampleRate),a.sampleRate);
  const d=buf.getChannelData(0);
  for(let j=0;j<d.length;j++){
    const u=j/d.length;
    d[j]=(Math.random()*2-1)*volume*(kind==='sizzle'?sin(PI*u):Math.exp(-6*u))
  }
  const src=a.createBufferSource(),filter=a.createBiquadFilter();
  src.buffer=buf;filter.type=kind==='sizzle'?'highpass':'lowpass';filter.frequency.value=freq;
  src.connect(filter).connect(a.destination);src.start()
}
function burst(x,y,n=12){
  for(let i=0;i<n;i++)g.particles.push({x,y,dx:(Math.random()-.5)*160,dy:-40-Math.random()*105,t:sim,r:3+4*Math.random(),j:i})
}
function slotX(i){return 225+(i-(g.rack.length-1)*.5)*(411/g.rack.length)}
function goal(i){return [111+i*225,248]}
function work(i){return [machines[i],workY-4]}
function slot(i){return [slotX(i),348]}
function fly(a,from,to,step,duration=.33){
  Object.assign(a,{step,from,to,start:sim,duration})
}
function pick(j,idx=0){
  const col=g.stock[j],id=g.rack.indexOf(null);
  if(!col?.length)return;
  if(id<0){tip('备餐台满了，等出餐哦');return}
  const k=col.splice(idx,1)[0],machine='plt'.includes(k)?1:0;
  const a={k,id,col:j,machine,order:++g.orders};
  g.rack[id]=a;g.stockTime[j]=sim;point=-1;hint='';
  fly(a,[rows[j],front],slot(id),'reserve',.29);fx('tap');
  updateButtons()
}
function needed(d){
  const available=g.rack.filter(Boolean).map(a=>a.k);
  return [...d.recipe].filter(k=>{
    const i=available.indexOf(k);
    if(i<0)return true;
    available.splice(i,1);return false
  })
}
function suggest(index=-1){
  let choice;
  const diners=index<0?g.diners:[g.diners[index]];
  for(const d of diners)if(d&&!d.serving){
    for(const k of needed(d)){
      for(let j=0;j<4;j++){
        const idx=g.stock[j].indexOf(k);
        if(idx>=0&&(!choice||choice.idx>idx))choice={j,idx,k}
      }
    }
  }
  return choice
}
function explain(i){
  const d=g.diners[i];if(!d||d.serving)return;
  const next=suggest(i);
  if(next){point=next.j;pointUntil=now+2.3}
  tip(dishNames[d.recipe]+' · '+[...d.recipe].map(k=>foodNames[k]).join(' + '),2.35)
}
function tool(key){
  if(g.used[key]){tip('今天已经用过啦');return}
  if(key==='space'){
    g.rack.push(null);tip('多了一个备餐位');burst(396,342)
  }else if(key==='magnet'){
    const sel=suggest();
    if(!sel||!g.rack.includes(null)){tip('等厨房先忙完这一轮');return}
    pick(sel.j,sel.idx);tip('取出了'+foodNames[sel.k]);
  }else{
    const a=g.rack.filter(Boolean).sort((a,b)=>b.order-a.order)[0];
    if(!a){tip('暂时没有可以撤回的食材');return}
    if(g.machines[a.machine]===a)g.machines[a.machine]=null;
    g.stock[a.col].unshift(a.k);g.rack[a.id]=null;g.stockTime[a.col]=sim;tip('已放回'+foodNames[a.k])
  }
  g.used[key]=true;fx('tap');updateButtons()
}
function processJobs(){
  for(const a of g.rack){
    if(!a||a.step==='ready'||a.step==='waiting')continue;
    const u=(sim-a.start)/a.duration;
    if(a.step==='cook'&&a.machine===1&&floor(u*4+.5)>a.chops){a.chops++;fx('slice')}
    if(u<1)continue;
    if(a.step==='reserve')a.step='waiting';
    else if(a.step==='go'){
      a.step='cook';a.start=sim;a.chops=0;
      a.duration=({b:.47,m:1.16,l:.57,t:.82,e:1.04})[a.k]||(a.machine===1?.87:1.14);
      if(a.machine!==1)fx('sizzle')
    }else if(a.step==='cook'){
      g.machines[a.machine]=null;
      if(a.k==='p'&&a.machine===1){
        a.machine=2;
        if(!g.machines[2]){
          g.machines[2]=a;fly(a,work(1),work(2),'go',.32)
        }else fly(a,work(1),slot(a.id),'reserve');
      }else fly(a,work(a.machine),slot(a.id),'return')
    }else if(a.step==='return'){
      a.step='ready';a.start=sim;burst(slotX(a.id),348,4)
    }
  }
  for(let j=0;j<3;j++)if(!g.machines[j]){
    const a=g.rack.filter(a=>a&&a.machine===j&&a.step==='waiting').sort((a,b)=>a.order-b.order)[0];
    if(a){g.machines[j]=a;fly(a,slot(a.id),work(j),'go',.26)}
  }
}
function serve(){
  for(let i=0;i<2;i++){
    const d=g.diners[i];if(!d)continue;
    if(!d.serving){
      const parts=[...d.recipe].map(k=>g.rack.find(a=>a?.k===k&&a.step==='ready'));
      if(parts.every(Boolean)){
        d.serving=parts.map(a=>({...a,x:slotX(a.id)}));d.start=sim;
        for(const a of parts)g.rack[a.id]=null;
        updateButtons()
      }
    }else{
      const t=sim-d.start;
      if(t>.92&&!d.paid){
        d.paid=true;g.earn+=5*d.recipe.length;g.count++;
        burst(i*225+135,186,19);fx('serve')
      }
      if(t>1.46){
        const next=g.queue.shift();
        if(next)next.arrived=sim;
        g.diners[i]=next;updateButtons()
      }
    }
  }
  if(!g.diners.some(Boolean)){
    save.gold+=g.earn;
    save.day=(g.day+1)%menus.length;persist();popup('win')
  }else if(!g.diners.some(d=>d?.serving)&&g.rack.every(a=>a?.step==='ready'))popup('lost')
}
function advance(dt){
  now+=dt;if(overlay)return;
  sim+=dt*rate;processJobs();serve();
  g.particles=g.particles.filter(p=>sim-p.t<.65)
}
function popup(type){overlay=type;hint='';updateButtons()}
function updateButtons(){
  counter.replaceChildren();
  function button(title,x,y,w,h,act){
    const b=document.createElement('button');b.setAttribute('aria-label',title);b.title=title;
    Object.assign(b.style,{left:(x-w/2)*100/W+'%',top:(y-h/2)*100/H+'%',width:w*100/W+'%',height:h*100/H+'%'});
    b.onclick=()=>{
      if(!muted&&window.AudioContext){
        audioCtx??=new AudioContext();
        if(audioCtx.state==='suspended')audioCtx.resume()
      }
      act()
    };
    counter.appendChild(b)
  }
  if(overlay){
    const win=overlay==='win',pause=overlay==='pause';
    button(pause?'继续营业':win?'下一天':'重新挑战',225,511,262,57,()=>pause?popup(''):newDay(win?save.day:g.day));
    if(pause)button('重新开始',225,574,166,46,()=>newDay(g.day));
    if(win)button('再玩本关',225,574,166,46,()=>newDay(g.day));
    if(overlay==='lost'&&!g.used.space)button('加一个备餐位继续',225,574,230,46,()=>{popup('');tool('space')});
    return
  }
  button('暂停',418,31,50,52,()=>popup('pause'));
  button('切换速度',359,31,66,52,()=>{rate=rate===1?2:1;fx('tap')});
  button('音效',127,31,44,44,()=>{muted=!muted;tip(muted?'音效已关':'音效已开')});
  for(let i=0;i<2;i++)if(g.diners[i])button('查看'+dishNames[g.diners[i].recipe],139+225*i,150,145,116,()=>explain(i));
  rows.forEach((x,j)=>{
    if(g.stock[j].length)button('取'+foodNames[g.stock[j][0]]+' · 第'+(j+1)+'列',x,front,95,76,()=>pick(j))
  });
  [['撤回','undo'],['取所需食材','magnet'],['加一个备餐位','space']].forEach(([title,k],i)=>button(title,84+i*141,844,133,71,()=>tool(k)))
}
window.addEventListener('keydown',e=>{
  if(e.repeat||e.metaKey||e.ctrlKey)return;
  if(e.key==='Escape'&&(!overlay||overlay==='pause'))popup(overlay?'':'pause');
  if(!overlay&&'1234'.includes(e.key))pick(Number(e.key)-1)
});

function badge(x,y,w,h,fill='#fff7dc',lineColor='#824023'){
  box(x-w/2,y-h/2+3,w,h,h/2,'#b96632',lineColor,2.3);
  box(x-w/2,y-h/2,w,h,h/2,fill,lineColor,2.3);
  box(x-w/2+2,y-h/2+2,w-4,h-5,h/2-2,null,'#ffffff9c',1.6)
}
function tick(x,y,s=1){
  at(x,y,s);dot(0,0,10,'#58c448','#26854b',1.6);
  path('M-5 0 L-1 4 L6 -4',null,'white',3.3);end()
}
function hud(){
  badge(56,31,89,31);coin(24,30,1.06);text(save.gold+g.earn,67,33,18);
  badge(128,31,34,34);at(128,31);
  path('M-9 -4 L-5 -4 L1 -10 V10 L-5 4 H-9Z','#a4572d',ink,1.5);
  path(muted?'M5 -4L11 4M11 -4L5 4':'M5 -4 Q9 0 5 4M8 -8 Q15 0 8 8',null,ink,2);end();
  badge(357,31,60,32);
  path('M334 25L343 31L334 37ZM342 25L351 31L342 37Z','#f48828',ink,1.3);
  text(rate+'×',368,32,17);
  badge(417,31,39,39);
  for(const x of [410,420])box(x,22,5.5,18,2,ink);
  box(153,9,145,68,17,'#b46031',ink,2.4);
  box(153,5,145,67,17,grad(6,64,'#fff4b9','#ffbb59'),ink,2.4);
  box(157,9,137,58,13,null,'#fffae1',2);
  for(const x of [171,279])star(x,26,8,'#ffb122','#ad531a',x<200?-.28:.28);
  text('第 '+(g.day+1)+' 天',225,28,22,ink,'#fff1b8',3);
  box(165,43,120,19,10,'#904c28','#fffcd8',1.5);
  const n=g.count/menus[g.day].length;
  if(n)box(167,45,116*n,15,8,grad(45,15,'#c2fa56','#62bf32'));
  text('出餐  '+g.count+' / '+menus[g.day].length,225,53,12.5,cream,'#6a3a1a',2.8)
}
function customers(){
  for(let i=0;i<2;i++){
    const d=g.diners[i],x=225*i;
    const away=d?.serving?clamp((sim-d.start-.56)/.39):0;
    if(!away)plate(x+111,255,1.34);
    else if(away===1)plate(x+111,255,1.34*ease(clamp((sim-d.start-.95)/.28)));
    if(!d)continue;
    const t=sim-d.start||0;
    const mood=d.paid?1:0;
    const appear=d.arrived?ease(clamp((sim-d.arrived)/.29)):1;
    const a=appear*(d.paid?1-ease(clamp((t-1.16)/.3)):1);
    if(!a)continue;
    at(x+48,188,a);
    c.save();c.beginPath();c.rect(-55,-110,120,149);c.clip();
    friend(d.kind,0,0,sim,mood);c.restore();
    for(let s of [-1,1]){
      oval(21*s,39,11,7,cream,ink,2);line(21*s-2,40,21*s-2,43,'#e4ad80',1.4);line(21*s+2,40,21*s+2,43,'#e4ad80',1.4)
    }
    end();
    at(x+154,152+sin(sim*2.25+i)*1.45,a);
    box(-60,-56,124,124,23,'#67322c47');
    box(-61,-60,124,123,23,'#fffef2',ink,2.6);
    path('M-60 12 Q-75 28 -80 36 Q-64 36 -49 29','#fffef2',ink,2.6);
    box(-62,10,18,21,4,'#fffef2');
    if(d.paid){
      at(1,-10,.95);path('M0 19 C-53 -10 -17 -38 0 -17 C17 -38 53 -10 0 19','#ff655f','#a62526',2.8);shine(-14,-14,5,2);end();
      text('+'+d.recipe.length*5,8,32,20);coin(-23,30,.72)
    }else{
      const isFries=d.recipe==='p';
      oval(1,12,34,6,'#efd1a5');
      food(d.recipe,0,-20,isFries?.96:d.recipe.length>3?.89:1.02,true);
      box(-53,20,109,36,15,'#ffe8c1');
      const dx=min(34,100/d.recipe.length);
      [...d.recipe].forEach((k,j)=>{
        const px=(j-(d.recipe.length-1)/2)*dx;
        food(k,px,38,min(.49,dx/63));
        if(d.serving||g.rack.some(a=>a?.k===k&&a.step==='ready'))tick(px+8,45,.73)
      })
    }
    end()
  }
}
function reserve(){
  const n=g.rack.length,used=g.rack.filter(Boolean).length,sz=411/n;
  for(let i=0;i<n;i++){
    const x=slotX(i),a=g.rack[i],w=sz-5;
    box(x-w/2,317,w,64,13,'#a46a41');
    box(x-w/2,316,w,61,13,grad(316,60,'#e3b476','#ffdc9b'),'#9d6338',1.7);
    box(x-w/2+3,319,w-6,55,10,null,'#ffecbd',1.5);
    paw(x,349,1.5,'#bb804647');
    if(a){
      if(a.step==='ready'){
        const s=1+.15*sin(PI*clamp((sim-a.start)*5));
        plate(x,361,.57);food(a.k,x,346,s*min(.86,w/65),true)
      }else{
        c.globalAlpha=.29;food(a.k,x,348,.63);c.globalAlpha=1;
        at(x+16,366,1,sim*3);c.beginPath();c.arc(0,0,7,0,4.9);paint(null,cream,3.6);end()
      }
    }
  }
  const warn=used>=n-1;
  badge(225,302,132,26,warn?'#ff7153':'#268f7f','#774128');
  text('备餐台   '+used+' / '+n,225,303,14,'#fffef0');
  if(!g.orders&&g.day===0&&!overlay){
    badge(225,543,211,31,'#fff6d5');text('点击亮起的食材盒开工',225,544,15.5)
  }else{
    for(let i=0;i<3;i++){
      badge(machines[i],542,64,23,'#fff3cf');
      text(['煎台','砧板','炸锅'][i],machines[i],543,13)
    }
  }
}
function stock(){
  for(let j=0;j<4;j++){
    const x=rows[j],col=g.stock[j];
    const delta=1-ease(clamp((sim-g.stockTime[j])/.19));
    c.save();c.beginPath();c.rect(x-49,560,98,238);c.clip();
    for(let i=min(2,col.length-1);i>=0;i--){
      const active=i===0,y=front+i*71+delta*61;
      const focus=active&&((g.day===0&&!g.orders&&j===0)||(point===j&&now<pointUntil));
      const w=active?91:84;
      at(x,y,active?1:.96);
      if(focus){c.shadowColor='#fff36f';c.shadowBlur=18+10*sin(now*6)}
      box(-w/2,-32,w,71,14,active?'#48aa9b':'#9da9a7',active?'#305452':'#704730',2.6);
      c.shadowBlur=0;
      box(-w/2,-35,w,67,14,active?'#f5fffa':'#fff2d5',focus?'#ffab14':active?'#227f73':'#815139',focus?3.4:2);
      box(-w/2+6,-29,w-12,54,10,grad(-29,54,'#bfe7e3','#f3ffed'),'#8bc6bd',1.6);
      if(active){
        for(let s of [-1,1])box(w*s/2-2.8,-10,5.6,17,3,'#429782');
        box(-15,30,30,5,3,'#226e65')
      }
      oval(0,16,26,7,'#63552f38');food(col[i],0,-2,active?1.02:.93,false,.08*sin(i*81+j*12));
      if(!active)box(-w/2,-35,w,74,14,i===1?'#38233555':'#39213288');
      if(active&&col.length>3){
        dot(33,-24,11,'#337963',cream,1.6);text(col.length,33,-23,13,cream)
      }
      end()
    }
    c.restore();
    if((point===j&&now<pointUntil)||(!g.day&&!g.orders&&j===0)){
      sparkle(x-37,584,7+3*sin(now*5));sparkle(x+37,609,8+4*cos(now*6));
      at(x+26,640+5*sin(5*now),.88,-.45);
      path('M-5 16 L-15 2 Q-18 -5 -12 -5 L-5 -1 L-5 -22 Q-1 -30 4 -22 L4 -6 Q7 -11 12 -6 Q17 -8 20 -3 Q27 -4 26 4 L23 20 Q12 26 0 22Z','#fffef9','#6a3c32',2.8);
      box(-1,18,26,8,4,'#ff7955','#793c29',2);end()
    }
  }
}
function tools(){
  ['undo','magnet','space'].forEach((k,i)=>{
    const x=84+i*141;
    at(x,848);
    badge(0,0,123,51,g.used[k]?'#ded3bf':grad(-26,52,'#fffce6','#ffeba3'));
    at(-28,0,.92);
    if(i===0){
      path('M-14 -4 L-2 -16 V-9 C19 -9 23 13 2 15 Q13 3 -2 3 V10Z','#46cabb','#185961',2.6)
    }else if(i===1){
      at(0,0,1,.66);
      path('M-15 -14 V3 C-15 22 15 22 15 3 V-14 H5 V2 C5 10 -5 10 -5 2 V-14Z','#ff5c51','#8b3130',2.5);
      for(const s of [-1,1])box(10*s-5,-15,10,8,1,'#c4fafd','#415865',1.6);end()
    }else{
      box(-16,-14,32,28,7,'#79d6ff','#2c5e86',2.4);
      line(0,-8,0,8,cream,5);line(-8,0,8,0,cream,5)
    }
    end();text(['撤回','磁铁','加位'][i],17,1,16.5);
    dot(47,-22,11,g.used[k]?'#a68a72':'#f34f36',cream,2);text(g.used[k]?0:1,47,-21,13,cream);
    end()
  })
}
function jobs(){
  for(const a of g.rack){
    if(!a||!['go','reserve','return'].includes(a.step))continue;
    const u=clamp((sim-a.start)/a.duration),q=ease(u);
    let dest=a.step==='go'?a.to:slot(a.id);
    at(lerp(a.from[0],dest[0],q),lerp(a.from[1],dest[1],q)-sin(PI*u)*45,1+.15*sin(PI*u),.25*sin(tau*u));
    if(a.k==='p'&&a.machine===2&&a.step!=='return'){
      for(let i=-2;i<=2;i++)stick(i*8,0,i*.08,34)
    }else food(a.k,0,0,.93,a.step==='return');
    end()
  }
  for(let i=0;i<2;i++){
    const d=g.diners[i];if(!d?.serving)continue;
    const t=sim-d.start,[x,y]=goal(i);
    const u=ease(clamp((t-.56)/.39));
    if(t<.95){
      const v=1-.56*u;
      const destX=x-56*u,destY=y-46*u;
      if(u>0)plate(destX,destY+7*v,1.34*v);
      if(d.recipe==='p'){
        const q=ease(clamp(t/.37));
        food('p',lerp(d.serving[0].x,destX,q),lerp(348,destY-13*v,q)-sin(q*PI)*54,v+.09*sin(PI*q),true)
      }else{
        const layers=['base',...d.recipe.slice(1),'top'];
        let h=y+3;
        layers.forEach((k,j)=>{
          const q=ease(clamp((t-.063*j)/.27)),part=d.serving[j===layers.length-1?0:j];
          const target=destY+(h-y)*v;
          at(lerp(part.x,destX,q),lerp(348,target,q)-sin(PI*q)*29,v,0,v*(k==='m'||k==='e'?.44:k==='t'?.63:1));
          if(k==='base')breadBase();else if(k==='top')breadTop();else cookedArt[k]();end();
          h-=j===0?3:k==='m'?12:k==='e'?13:10
        })
      }
    }
    if(d.paid){
      const q=ease(clamp((t-.92)/.49));coin(lerp(x,26,q),lerp(155,35,q)-sin(PI*q)*65,.87)
    }
  }
  for(const p of g.particles){
    const t=sim-p.t;
    c.globalAlpha=1-t/.65;
    if(p.j%2)sparkle(p.x+p.dx*t,p.y+p.dy*t+100*t*t,p.r);
    else star(p.x+p.dx*t,p.y+p.dy*t+100*t*t,p.r,'#ffdf48','#ff9629',t*6);c.globalAlpha=1
  }
}
function dialog(){
  const pause=overlay==='pause',win=overlay==='win';
  box(0,0,W,H,0,'#34202d91');
  box(41,244,368,387,31,'#ed934a',ink,4);
  box(41,234,368,387,31,'#fff3cf',ink,4);
  box(48,241,354,373,26,null,'#ffc57b',3);
  at(225,235,1.35);friend(win?0:1,0,0,now,win?1:0);end();
  badge(225,292,252,53,win?'#36ab89':pause?'#f6a63a':'#ff7853');
  text(win?'今日完售！':pause?'休息一下':'备餐台满啦',225,294,25,cream,ink,3);
  if(win){
    for(let i=0;i<3;i++)star(167+i*58,363+10*abs(i-1),i===1?34:24,'#ffcf2e','#cd7421',.19*(i-1));
    text('第 '+(g.day+1)+' 天  ·  送出 '+g.count+' 单',225,423,20);coin(193,457,.86);text('+'+g.earn,235,458,19)
  }else if(pause){
    text('小动物餐厅 · 爪爪汉堡屋  ·  第 '+(g.day+1)+' 天',225,349,20);
    for(const [j,s] of ['看订单下方的原料，点每列最上面的盒子。','凑齐一单会自动装盘，腾出备餐位。','备餐台塞满却做不出一单就会打烊。','撤回、磁铁和加位每天各能用一次。'].entries())text(s,225,384+j*25,15)
  }else{
    text('已经送出 '+g.count+' 单',225,363,23);
    text('暂时凑不出客人要的食材。',225,408,17);
    text('先做一整单，给下一单留出位置吧！',225,442,16)
  }
  badge(225,510,266,53,grad(483,55,'#fff390','#ffc840','#ffa52d'));
  text(pause?'继续营业':win?(g.day===menus.length-1?'再来一轮':'下一天'):'重新挑战',225,513,23);
  if(pause||win||!g.used.space)text(pause?'重新开始':win?'再玩本关':'加一个备餐位继续',225,576,17,'#965131')
}
function render(){
  c.drawImage(back,0,0,W,H);
  customers();hud();reserve();
  for(let j=0;j<3;j++)station(j,sim,g.machines[j]);
  stock();tools();jobs();
  if(hint&&now<hintUntil){
    badge(225,542,max(153,hint.length*14+35),32,'#713d2b');
    text(hint,225,543,14,cream)
  }
  if(overlay)dialog()
}
function size(){
  const r=max(1,min(3,canvas.clientWidth*devicePixelRatio/W));
  canvas.width=round(W*r);canvas.height=round(H*r);
  ctx.setTransform(canvas.width/W,0,0,canvas.height/H,0,0);
  const table=document.querySelector('#table');
  table.width=innerWidth*2;table.height=innerHeight*2;c=table.getContext('2d');c.scale(2,2);
  for(let y=-1;y*170<innerHeight+90;y++)for(let x=-1;x*175<innerWidth+100;x++){
    at(x*175+82*(y%2)+55,40+y*170,1,sin(x*13+y*4)*.65);
    c.globalAlpha=.15;
    const k=(x+13*y+881)%5;
    if(k===0)paw(0,0,2.6,'#c47828');
    if(k===1)fries();
    if(k===2)burger('bml');
    if(k===3)star(0,0,18);
    if(k===4)tomato();
    end()
  }
  c=ctx;render()
}
function frame(ms){
  advance(min(.06,(ms-prev)/1000));prev=ms;render();requestAnimationFrame(frame)
}
newDay(save.day);
size();window.addEventListener('resize',size);requestAnimationFrame(frame);
