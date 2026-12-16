'use strict';
const canvas=document.querySelector('#game'), ctx=canvas.getContext('2d');
let c=ctx;
const W=450,H=884, ink='#703520',cream='#fff9e6',tau=Math.PI*2;
const {sin,cos,abs,min,max,round,floor,PI}=Math;
const clamp=t=>max(0,min(1,t)), ease=t=>t*t*(3-2*t), lerp=(a,b,t)=>a+(b-a)*t;
function at(x,y,s=1,r=0,sy=s){c.save();c.translate(x,y);c.rotate(r);c.scale(s,sy)}
function end(){c.restore()}
function grad(y,h,...colors){
  const g=c.createLinearGradient(0,y,0,y+h);
  colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));return g;
}
function paint(f,l,w=2){
  if(f){c.fillStyle=f;c.fill()}
  if(l){c.strokeStyle=l;c.lineWidth=w;c.lineJoin='round';c.lineCap='round';c.stroke()}
}
function box(x,y,w,h,r,f,l,b){c.beginPath();c.roundRect(x,y,w,h,r);paint(f,l,b)}
function oval(x,y,w,h,f,l,b,r=0){c.beginPath();c.ellipse(x,y,w,h,r,0,tau);paint(f,l,b)}
function dot(x,y,r,f,l,b){oval(x,y,r,r,f,l,b)}
function path(d,f,l,w){let p=new Path2D(d);if(f){c.fillStyle=f;c.fill(p)}if(l){c.lineCap='round';c.lineJoin='round';c.lineWidth=w||2;c.strokeStyle=l;c.stroke(p)}}
function line(x,y,X,Y,col,w=2){c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);paint(null,col,w)}
function text(v,x,y,z,col=ink,stroke='',b=3){
  c.font='900 '+z+'px "Avenir Next","PingFang SC","Microsoft YaHei",sans-serif';
  c.textAlign='center';c.textBaseline='middle';c.lineJoin='round';
  if(stroke){c.lineWidth=b;c.strokeStyle=stroke;c.strokeText(v,x,y)}
  c.fillStyle=col;c.fillText(v,x,y)
}
function shine(x,y,w,h,r=-.35){oval(x,y,w,h,'#fffceeaf',null,0,r)}
function paw(x,y,s,col){
  at(x,y,s);oval(0,4,7,5.5,col);dot(-7,-2,2.5,col);dot(-2.5,-6,2.8,col);dot(3.5,-6,2.8,col);dot(8,-1,2.5,col);end()
}
function star(x,y,r,color='#ffd041',border='#af5b23',rot=0){
  at(x,y,1,rot);c.beginPath();
  for(let i=0;i<10;i++){let a=i*PI/5,R=i%2?r*.56:r;c.lineTo(sin(a)*R,-cos(a)*R)}
  c.closePath();paint(color,border,r*.13);end()
}
function sparkle(x,y,r,color='#fffdd0'){
  at(x,y,r/10);path('M0 -11 Q1 -1 9 0 Q1 1 0 11 Q-1 1 -9 0 Q-1 -1 0 -11',color);end()
}
function coin(x,y,s=1){
  at(x,y,s);dot(0,2,15,'#eb9323','#98421b',2);dot(0,0,15,grad(-15,30,'#fff68b','#ffc12c'),'#964220',2);
  dot(0,0,11,'#ffaf19','#fff39a',1.6);paw(0,0,.85,'#fff091');shine(-7,-10,4,1.5);end()
}
function plate(x,y,s=1){
  at(x,y,s);oval(0,7,46,12,'#70331740');oval(0,3,46,13,'#c3e0ec','#77462c',2);
  oval(0,0,46,13,'#fffdf2','#a8623d',1.5);oval(0,1,37,8,'#c3deea');oval(0,3,34,6,'#f7fbf9');end()
}
const foodNames={p:'土豆',b:'面包',m:'牛肉饼',l:'生菜',t:'番茄',e:'鸡蛋'};
const dishNames={p:'黄金薯条',bm:'牛肉汉堡',bml:'田园牛堡',bme:'蛋香牛堡',be:'太阳蛋堡',blt:'蔬菜堡',bmt:'番茄牛堡',bmlt:'招牌牛堡',bel:'鲜蔬蛋堡',bmet:'双层蛋牛堡'};
function potato(){
  path('M-26 1 Q-23 -14 -9 -19 Q10 -29 21 -13 Q34 6 17 17 Q5 25 -14 20 Q-30 17 -26 1',grad(-20,43,'#fff5a4','#ffcc59','#db832b'),'#874321',2.5);
  for(const [x,y,r] of [[-15,3,2],[8,-13,1.5],[15,7,2.6],[-6,13,1.5],[2,1,1.25],[21,-4,1.4]]){
    oval(x,y+1,r+1,r*.95,'#ffe18c');oval(x,y,r,r*.75,'#c2772e')
  }
  shine(-13,-10,8,3,-.6);shine(-20,-3,2,1.5)
}
function breadTop(){
  path('M-30 2 Q-29 -21 -1 -22 Q27 -22 30 1 Q31 11 0 12 Q-31 12 -30 2',grad(-22,35,'#fff29b','#ffb13b','#e9791e','#ffaa35'),'#86381b',2.3);
  path('M-27 4 Q0 12 27 4',null,'#ffcd6e',2.6);
  for(const [x,y,r] of [[-16,-10,-.5],[-9,-15,.2],[-7,-6,1.3],[1,-13,-.4],[6,-5,.5],[15,-12,.8],[21,-4,-.3],[-22,-3,.3]])
    oval(x,y,2.7,1.15,'#fff6b4','#da8029',.6,r);
  shine(-16,-13,6,1.6,-.48)
}
function breadBase(){
  path('M-29 0 Q-33 15 0 15 Q31 15 29 0Z',grad(1,14,'#ffdd82','#ed8a26'),'#8d431e',2);
  oval(0,0,29,7,'#ffe9a4','#b25c29',1.7)
}
function lettuce(){
  for(let i=0;i<3;i++){
    at((i-1)*7,3,.88,(i-1)*.62);
    path('M0 23 Q-18 21 -16 10 Q-26 4 -19 -5 Q-24 -18 -11 -18 Q-6 -31 5 -23 Q18 -29 18 -16 Q28 -10 20 -1 Q24 12 12 14 Q9 23 0 23',grad(-25,48,'#e4ff58','#86cd20','#3da245'),'#416426',2.4);
    path('M0 22 Q4 9 1 -16 M2 7 L-11 -4 M2 1 L12 -10 M0 15 L12 5',null,'#dbf871',2.6);
    shine(-9,-14,5,2,-.5);end()
  }
}
function leafLayer(){
  path('M-28 -3 Q-20 -11 -8 -6 Q4 -11 15 -6 Q35 -9 32 1 Q35 9 21 6 Q13 14 4 7 Q-5 13 -14 6 Q-25 14 -27 6 Q-40 4 -28 -3',grad(-7,18,'#f3ff7d','#a4e532','#5ba924'),'#467331',2);
  path('M-28 1 Q-22 4 -18 0 M-9 2 Q0 5 4 0 M12 2 Q20 4 26 0',null,'#effb94',2)
}
function tomato(){
  oval(0,3,26,23,grad(-18,44,'#ff9b58','#ff4734','#ca1a21'),'#92251a',2.5);
  path('M0 -15 Q-11 -24 -15 -17 L-8 -14 L-17 -7 L-4 -10 L1 -4 L6 -12 L16 -9 L10 -16 L15 -19 L4 -18 L1 -26 L-3 -25Z','#77c638','#356b24',2);
  shine(-16,-4,6,3,-.81);shine(-19,3,2.2,2)
}
function tomatoSlice(){
  oval(0,2,27,11,'#dc2025','#8e321a',2);
  oval(0,-2,27,10,'#ff8c4d','#b8361c',2);
  for(let s of [-1,1]){
    oval(12*s,-2,10,6,'#ef3e26');for(let i=0;i<3;i++)oval(s*(7+4*i),-3+3*(i%2),1.6,1.1,'#ffe47e')
  }
}
function meat(cooked=false){
  const border=cooked?'#6b2c1b':'#a62d1e';
  oval(0,4,27,19,cooked?'#6d2f1a':'#bb2224',border,2.4);
  oval(0,-1,27,19,grad(-20,39,...(cooked?['#e69949','#b54921','#8a3016']:['#ff9a79','#ff5351','#e13134'])),border,2.2);
  for(let i=0;i<35;i++){
    const r=Math.sqrt(i/35)*.88;
    oval(cos(i*2.4)*r*26,sin(i*2.4)*r*18-1,1.8+i%2,.9,cooked?'#f6af59':i%3?'#ffb18d':'#be3434',null,0,i)
  }
  if(cooked)for(let i=-2;i<3;i++)line(i*7-7,11-abs(i)*2,i*7+7,-13+abs(i)*2,'#642819',3.2)
}
function egg(){
  path('M-19 6 C-19 -10 -10 -26 0 -26 C12 -26 20 -5 20 6 C20 32 -19 31 -19 6',grad(-26,51,'#fffef1','#ffe9bd','#e6a36d'),'#915035',2.4);
  shine(-8,-9,7,3,-1.13);shine(-12,1,2,3)
}
function sunny(){
  path('M-17 14 Q-33 8 -24 -7 Q-23 -20 -7 -18 Q7 -25 15 -13 Q32 -11 26 3 Q29 17 13 17 Q-3 26 -17 14',grad(-17,37,'#fffefa','#fffbe3','#ffc16b'),'#98491d',2);
  dot(2,-2,12,grad(-14,24,'#ffe532','#ff890a'),'#ed7814',1.8);shine(-2,-7,4,2,-.6)
}
function stick(x,y,a,len=34,k=0){
  at(x,y,1,a);box(-3.6,-len/2,7.2,len,1.4,k?'#ffb42b':'#ffe88c','#bb6015',1.2);line(-1.2,-len/2+2,-1.2,len/2-2,k?'#ffed56':'#fff6c1',2.7);end()
}
function fries(){
  for(let i=0;i<11;i++){
    const j=(i*7%11)-5;stick(j*3.7,-7-(i%4)*3,j*.064,30+i%4*3,1)
  }
  carton()
}
function carton(){
  path('M-24 -4 Q0 8 24 -4 L20 23 Q0 28 -20 23 Z',grad(-3,28,'#ff8260','#fc4636','#db2425'),'#952719',2.4);
  path('M-17 2 L-14 19 M17 2 L14 19',null,'#ff9370',2.8);paw(0,12,.88,'#ffed91')
}
function burger(recipe){
  const layers=['base',...recipe.slice(1),'top'];
  let y=9+(layers.length-3)*5;
  for(let j=0;j<layers.length;j++){
    const k=layers[j];
    at(0,y,1,0,k==='m'?.43:k==='e'?.45:k==='t'?.69:1);
    if(k==='base')breadBase();else if(k==='top')breadTop();else cookedArt[k]();
    end();y-=j===0?4:k==='m'?13:k==='e'?14:11;
  }
}
const rawArt={p:potato,t:tomato,e:egg,l:lettuce,m:()=>meat(),b:()=>{at(0,3);breadBase();end();breadTop()}};
const cookedArt={p:fries,t:tomatoSlice,e:sunny,l:leafLayer,m:()=>meat(true),b:rawArt.b};
function food(k,x,y,s=1,cooked=false,angle=0){
  at(x,y,s,angle);
  if(k.length>1)burger(k);else (cooked?cookedArt:rawArt)[k]();
  end()
}
function friend(kind,x,y,t,mood=0){
  const [fur,dark,spot]=[
    ['#fffef1','#efd8b5','#ffa39d'],['#ffc06f','#d6793e','#a75029'],['#ffb14f','#ee7e33','#9c4625'],
    ['#a5abbc','#73748f','#544562'],['#fffaf0','#e0c5a4','#4a383d'],['#ffd259','#f29c29','#e08326']
  ][kind];
  at(x,y+1.8*sin(t*3+kind)-mood*6,1,.039*sin(t*2.3+kind));
  const f=grad(-48,71,fur,fur,dark);
  for(const s of [-1,1]){
    at(s*22,-22,1,s*.21);
    if(kind===0){oval(0,-9,11,26,f,ink,2.6);oval(0,-11,5.6,18,spot)}
    else if([2,3].includes(kind)){
      path('M-16 4 Q-6 -19 5 -21 Q11 -22 13 9Z',fur,ink,2.8);
      path('M-7 2 L4 -14 L8 2Z','#f78880')
    }else if(kind!==5){dot(s*4,-4,14,kind===4?spot:dark,ink,2.6);dot(s*4,-4,8,kind===4?'#995e55':'#ffac98')}
    end()
  }
  oval(0,33,27,25,['#f6849c','#49bdac','#66c1df','#e487b0','#ff9651','#7ed987'][kind],ink,2.4);
  path('M-36 -4 Q-35 -31 0 -31 Q35 -31 36 -4 C48 34 -47 34 -36 -4',f,ink,2.6);
  if(kind===2||kind===3)for(let j=-1;j<=1;j++)oval(10*j,-24,3,6-abs(j),spot,null,0,.15*j);
  if(kind===5)path('M-7 -27 Q-15 -42 -4 -38 L1 -33 Q10 -45 12 -34 L6 -26','#fa7353',ink,2);
  for(const s of [-1,1]){
    oval(23*s,8,7,4,'#ff9383bc');
    if(kind===4)oval(15*s,0,10,11,spot,null,0,.4*s);
    if(mood>.3||((t+kind*.61)%3.6)<.12)path('M'+(s*15-5)+' 2q5 -9 10 0',null,'#472227',3.3);
    else{
      oval(15*s,0,4.6,6.5,'#39202a');
      dot(15*s-1.3,-2.4,1.65,'white');dot(15*s+1,2.1,.9,'#edb589')
    }
  }
  if(kind===1||kind===4)oval(0,8,11,8,'#ffefd7');
  if(kind===5)oval(0,7,7,4,'#ff9740',ink,1.8);
  else{
    oval(0,4,3.4,2.3,'#623026');
    if(mood>.3){oval(0,10,5,4,'#832a2c');oval(0,12,3.5,2,'#ff9485')}
    else path('M-6 8Q-3 13 0 6Q3 13 6 8',null,ink,1.8)
  }
  if(kind===0||kind===3){
    at(-21,-25,.83,-.32);path('M0 0 Q-19 -15 -13 6 Q-9 13 0 0 Q19 -15 13 7 Q9 13 0 0','#fe5366',ink,2.6);dot(0,0,5,'#ffc944',ink,2);end()
  }
  end()
}
