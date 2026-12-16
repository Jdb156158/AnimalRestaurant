'use strict';
function daylight(){
  box(0,0,W,267,0,grad(0,227,'#4ec6ee','#a1e9ff','#fffbd8'));
  dot(217,133,35,'#fffade90');dot(217,133,29,'#fff499');
  for(let j=0;j<6;j++){
    const x=j*93-23,y=100+sin(j*5)*22;
    for(let a=0;a<5;a++)oval(x+16*a,y,20,a===2?19:7+(a%2)*6,'#fffff9')
  }
  for(let j=0;j<8;j++){
    oval(j*79-23,231,81,62+30*cos(j*3),'#61bb89');
    oval(j*79-23,238,81,62+30*cos(j*3),'#9bdb78')
  }
  for(let j=0;j<29;j++){
    const y=197+7*cos(j*1.3);
    dot(j*16,y,18,'#65ac52');dot(j*16,y-4,15,'#98da54');
    if(j%3===0){dot(j*16,y,5,cream);dot(j*16,y,2,'#ffbd46')}
  }
  for(const x of [0,W-13]){
    box(x,0,13,237,1,'#b36531',ink);box(x+4,0,7,232,0,'#eaa25b')
  }
  path('M0 75 Q110 125 225 73 Q345 125 450 75',null,'#ae5931',2);
  for(let i=0;i<14;i++){
    const x=i*32+16,p=(x%225)/225,y=77+108*p*(1-p);
    line(x,y-3,x,y+3,'#b45e2a',3);dot(x,y+6,6,'#ffffd999');dot(x,y+6,4.4,'#fff7a5','#ffae3b',1)
  }
  // Scalloped canvas awning
  for(let i=0;i<11;i++){
    const x=i*41;
    box(x,6,41,69,18,'#9a492d44');
    box(x,-24,41,94,18,i%2?'#e7ad73':'#c83b2f','#ab4c2c',1.6);
    box(x,-27,41,90,17,grad(0,64,...(i%2?['#ffedb5','#fffce9']:['#e94135','#ff7957'])));
    line(x+6,53,x+10,57,'#ffffff80',2)
  }
  wood(228,68);
  box(0,232,W,44,0,'#fff1d1');
  for(let j=0;j<30;j++)box(j*16,232,8,44,0,'#fc978c52');
  for(let j=0;j<3;j++)box(0,232+j*16,W,8,0,'#fc978c52');
  box(0,277,W,15,2,grad(277,16,'#ffc576','#d98046'),'#8b4928');
  line(0,279,W,279,'#ffe8a3',3);
  for(let j=0;j<23;j++)line(j*21+2,285,j*21+9,285,'#9d513343',2)
}
function wood(y,h){
  box(0,y,W,h,0,grad(y,h,'#ffcd83','#f5ab61','#db7e49'));
  for(let i=0;i<32;i++){
    const x=i*101%457,dy=y+8+(i*31%(h-12));
    line(x,dy,x+13+9*(i%4),dy,'#9d54251f',2)
  }
}
function fixedArt(){
  daylight();
  box(0,293,W,253,0,'#a3d9cb');
  for(let x=-24;x<W;x+=50)for(let y=294;y<544;y+=50){
    box(x,y,48,48,5,grad(y,47,'#e6fff0','#bfead9'));
    line(x+4,y+2,x+44,y+2,'#ffffff9c',2)
  }
  box(10,309,430,89,20,'#489286','#315f57',2.4);
  box(10,305,430,86,19,grad(305,89,'#fffcde','#ffe6bc'),'#855336',2.6);
  box(15,310,420,76,15,'#9e7450');
  box(17,314,416,71,14,'#d49c60');
  wood(538,346);
  box(-6,536,465,15,6,grad(536,15,'#ffde9f','#e4904a'),'#8c4828',2);
  line(0,539,450,539,'#ffedbb',2.6);
  box(9,564,432,244,24,'#96502b','#743c27',3);
  box(11,569,428,237,23,'#ffd48e');
  for(let j=0;j<4;j++){
    const x=25+j*102;
    box(x,574,94,220,15,'#935439','#ca8147',2);
    box(x+4,578,86,211,15,grad(578,210,'#a45c39','#c0774b'));
    for(let i=0;i<7;i++)path('M'+(x+28)+' '+(598+i*28)+' l19 -8 19 8',null,'#ffdda435',5)
  }
  box(0,808,450,80,0,grad(808,76,'#ffdf9f','#f5aa63'));
  line(0,809,450,809,'#934622',3);line(0,812,450,812,'#fff0ae',3);
  for(let j=0;j<13;j++)line(14+j*36,819,25+j*36,819,'#ce844a55',2);
}
function grill(on){
  box(-62,-48,124,106,20,'#624554','#543039',2.8);
  box(-62,-52,124,101,19,grad(-52,103,'#d6e8e7','#91aeb4','#9cadb7'),'#514049',2.4);
  box(-55,-46,110,81,14,'#5f5260','#fff9e6',1.8);
  box(-50,-41,100,72,12,grad(-38,76,'#332b3b',on?'#983d26':'#54424d'));
  for(let i=0;i<9;i++){
    box(-43+10*i,-35,5,61,3,'#271d2c');line(-41+i*10,-34,-41+i*10,23,on?'#ff7744':'#735f6d',2)
  }
  for(let x of [-39,39]){dot(x,44,6,'#d73b23',ink,1.5);dot(x,42,4.5,'#ff7753');dot(x-1,41,1.3,cream)}
  for(let i=-2;i<=2;i++)box(i*8-2,40,4,8,2,on?'#ff8939':'#4d4d5f')
}
function board(){
  box(-63,-46,126,102,16,'#b96432','#763d23',2.6);
  box(-63,-51,126,100,16,grad(-52,100,'#ffe3a2','#efac59'),'#874121',2.6);
  box(-57,-45,114,88,12,null,'#ffebae',2.3);box(-54,-42,108,82,10,null,'#cb8038',1.6);
  for(let i=0;i<11;i++){
    const x=-45+i*9.1,y=-28+22*cos(i*7)*.5;
    line(x,y,x,22+sin(i)*10,'#af5f272e',1.8)
  }
  box(-15,31,30,6,3,'#b76f36','#ffdd8e',1)
}
function blade(x,y,r=0,s=1){
  at(x,y,s,r);
  path('M-28 -4 L-27 -13 L14 -13 L14 4 Q-19 9 -28 -4',grad(-13,19,'#e6fbff','#9ebdcf','#e1f8ff'),'#5b4b47',2);
  path('M-25 -3 Q-17 7 11 2',null,'white',2.6);
  dot(-21,-8,2,'#8295a5');
  box(11,-14,27,10,4,'#ad4333','#743423',2);box(14,-13,22,4,2,'#f47c4d');
  dot(19,-9,1.6,cream);dot(31,-9,1.6,cream);end()
}
function fryer(t,on){
  box(-61,-48,122,106,19,'#b54134','#6e3734',2.8);
  box(-61,-52,122,99,17,grad(-50,103,'#ffb877','#fc6e47','#ec4630'),'#873c27',2.2);
  box(-54,-46,108,82,13,'#cbe2e5','#7c3932',2.2);
  box(-48,-41,96,71,10,grad(-40,71,'#9b5220','#e7951b','#ffc134'),'#685056',3);
  for(let i=-4;i<=4;i++)line(i*10,-36,i*10,25,'#96471379',1.8);
  for(let j=0;j<7;j++)line(-45,j*9-32,45,j*9-32,'#fff18666',1.1);
  for(let j=0;j<(on?23:6);j++){
    const u=(t*(on?2:.63)+.147*j)%1;
    dot(39*sin(3.49*j+1),-31+48*(.5+.5*sin(j*8))-6*u,(1+3*sin(PI*u)),null,'#fff7a6ad',1.4)
  }
  dot(-42,42,4.6,on?'#83f56f':'#ffe277','#af4e25',1);
  box(-9,31,18,24,4,'#94a8ac','#58404a',2);box(-16,40,32,16,7,'#363d57','#552f28',2);line(-10,44,10,44,'#8689a1',2)
}
function steam(t){
  for(let j=0;j<4;j++){
    const u=(t*1.5+j*.239)%1;
    at(-21+j*13+sin(t*7+j)*4,-15-u*40,.3+u);
    c.globalAlpha=(1-u)*.83;
    path('M0 0 Q-7 -8 0 -15 T0 -27',null,'#fff',4.7);
    end()
  }
}
const machines=[79,225,371],workY=464;
function station(j,t,job){
  if(job?.step!=='cook')job=null;
  const u=job?clamp((t-job.start)/job.duration):0,k=job?.k;
  at(machines[j],workY);
  oval(0,48,64,15,'#4f372c45');
  if(j===0)grill(job);
  if(j===1)board();
  if(j===2)fryer(t,job);
  if(!job&&j===1)blade(13,-5,-.72,1.1);
  if(job&&j===0){
    const flip=clamp((u-.36)/.28),arc=sin(PI*flip);
    oval(0,7,37,19,'#1a0e1670');
    if(k==='e'){
      if(u<.36){
        if(u<.12)food('e',0,-3,1.1);else{
          const a=clamp((u-.12)/.24);
          at(0,6,a);sunny();end();
          for(const s of [-1,1]){
            at(s*(10+32*a),-17-a*14,1,s*a);
            c.globalAlpha=1-a*a;
            path('M-14 0 Q-2 -30 14 0 L8 -3 L5 0 L-3 -4 L-7 0Z','#fff5dc',ink);end()
          }
        }
      }else food('e',0,-4,1.3,true)
    }else{
      at(0,-5-32*arc,1.3,.1*sin(6*u),1.3*abs(cos(PI*flip)));
      if(k==='m')meat(u>.5);else {breadBase();at(0,-u*7);breadTop();end()}
      end()
    }
    if(u>.23)steam(t)
  }
  if(job&&j===1){
    const chop=min(3.999,u*4),n=floor(chop+.5),hit=abs(cos(PI*chop));
    if(k==='p'){
      at(0,-6,1.1);
      if(n<4){c.save();c.beginPath();c.rect(-29+n*13,-27,62-n*13,57);c.clip();potato();c.restore()}
      for(let m=0;m<n;m++)stick(-31+11*m,1,.04*m-.12,34);
      if(n===4)for(let m=0;m<2;m++)stick(13+m*9,0,.12,35);end()
    }else if(k==='t'){
      food('t',n*4,-7,1-n*.16);
      for(let m=0;m<n;m++)food('t',-27+6*m,8-9*m,.67,true,-.24)
    }else{
      food('l',n*4,-5,1-n*.14);for(let m=0;m<n;m++)food('l',-20,11-11*m,.66,true,.24)
    }
    blade(-12+14*floor(chop),-8-hit*24,-1.17-.24*hit,1.03);
    if(hit<.45)for(let i=0;i<4;i++)dot(-30+n*15+i*5,-14-hit*42+i*3,2,k==='t'?'#ff6a33':k==='l'?'#9ed234':'#ffe882')
  }
  if(job&&j===2){
    const lift=ease(clamp((u-.71)/.26));
    for(let i=0;i<11;i++){
      const j=(i*7%11)-5,q=ease(clamp((u-.68-i*.009)/.22));
      stick(lerp(-34+i*6.8,j*4.26,q),lerp(-6+5*sin(i*5+t*15),-13-(i%4)*3.45,q)-31*sin(q*PI),lerp(.23*sin(i*7+t*10),j*.064,q),32+i%3*4,u>.35)
    }
    if(lift>0){at(0,17-lift*22,1.15*lift);carton();end()}
    if(u<.79){
      for(let i=0;i<44;i++){
        const p=(t*2.4+i*.83)%1;
        dot(39*cos(i*13.3),-28+47*((i*11.6)%1)-6*p,1+sin(PI*p)*3.7,'#fff8ac99','#fffdd0',.9)
      }
    }
    steam(t)
  }
  if(job){
    box(-41,51,82,9,5,'#5a3d32',cream,1.7);
    box(-39,53,max(5,u*78),5,3,'#88ed47')
  }
  end()
}
function scenery(){
  let bg=document.createElement('canvas');bg.width=W*2;bg.height=H*2;
  c=bg.getContext('2d');c.scale(2,2);fixedArt();c=ctx;return bg
}
