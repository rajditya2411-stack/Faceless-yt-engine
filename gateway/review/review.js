const cv=document.querySelector('canvas'),c=cv.getContext('2d');
let active='minimalism',ch,world,cam,playing=false,start=0,last=0;
const names=['kai','mira','rohan','ira','dev','nia','arjun','rhea'];
const colors={paper:'#F4EFE6',ink:'#383533',muted:'#8D8274'};
function text(s,x,y,size=20,color=colors.ink){c.fillStyle=color;c.font=`${size>24?600:400} ${size}px sans-serif`;c.textAlign='left';c.fillText(s,x,y);}
function panel(x,y,w,h){c.fillStyle='#FAF7F0';c.fillRect(x,y,w,h);c.strokeStyle='#D5CDC1';c.lineWidth=1;c.strokeRect(x,y,w,h);}
async function load(style){active=style;[ch,world,cam]=await Promise.all([import(`../../${style}-engine/core/characters.js`),import(`../../${style}-engine/core/world.js`),import(`../../${style}-engine/core/camera.js`)]);}
function draw(mode='cast',t=0,view='front') {
  const motion=mode==='motion',city=mode==='city';cv.width=motion?1080:mode==='poses'?2000:1600;cv.height=motion?1920:city?1200:1100;
  c.fillStyle=colors.paper;c.fillRect(0,0,cv.width,cv.height);
  if(motion){
    world.drawCityWorld(c,cam.evalCamera({zoom:1.04},t,8),t,{layout:'boulevard',onStreet:ctx=>{
      ch.drawCharacter(ctx,{who:'kai',x:340+Math.sin(t*.7)*50,y:1460,h:630,view:'threeQuarter',pose:t<4?'walk':'wave',t,mood:t>4?'happy':'neutral'});
      ch.drawCharacter(ctx,{who:'mira',x:730,y:1440,h:585,view:t<4?'front':'side',pose:t<4?'thinking':'point',t});
    }});text(active.toUpperCase()+' / MOTION STUDY',65,320,30);return;
  }
  text(active.toUpperCase()+' / CAST & WORLD',44,55,30);text('REFERENCE IMPLEMENTATION    •    '+mode.toUpperCase()+'    •    '+view.toUpperCase(),44,88,15,colors.muted);
  if(mode==='cast'||mode==='serious') {
    panel(30,115,1540,530);
    names.forEach((who,i)=>{ch.drawCharacter(c,{who:mode==='serious'?who+'_serious':who,x:125+i*192,y:575,h:400,t:.3,view:i%3===2?'threeQuarter':'front'});text(who.toUpperCase(),80+i*192,615,20);});
    text('THE LEADS / SAME CLOTHES, FOUR VIEWS',44,690,20);
    ch.VIEWS.forEach((v,i)=>{ch.drawCharacter(c,{who:'kai',x:100+i*185,y:1045,h:290,view:v,t:.3});ch.drawCharacter(c,{who:'mira',x:890+i*185,y:1045,h:290,view:v,t:.3});text(v,50+i*185,1080,14);text(v,840+i*185,1080,14);});
  } else if(mode==='turnaround') {
    for(let row=0;row<2;row++)ch.VIEWS.forEach((v,i)=>{const x=200+i*390,y=540+row*500;panel(x-160,y-395,320,440);ch.drawCharacter(c,{who:row?'mira':'kai',x,y,h:365,view:v,t:.3});text(v,x-65,y+32,19);});
  } else if(mode==='poses') {
    ch.POSES.forEach((pose,i)=>{const x=200+(i%5)*395,y=535+Math.floor(i/5)*495;panel(x-185,y-410,370,455);ch.drawCharacter(c,{who:'kai',x:x-85,y,h:300,pose,view,t:.42});ch.drawCharacter(c,{who:'mira',x:x+85,y,h:285,pose,view,t:.42});text(pose,x-60,y+32,20);});
  } else if(mode==='expressions') {
    ch.MOODS.forEach((mood,i)=>{const x=140+(i%4)*390,y=540+Math.floor(i/4)*480;panel(x-105,y-400,350,430);c.save();c.beginPath();c.rect(x-100,y-395,340,385);c.clip();ch.drawCharacter(c,{who:i%2?'mira':'kai',x:x+70,y:y+660,h:1000,mood,view:'front',blink:0,t:.3});c.restore();text(mood,x-70,y+24,20);});
  } else if(city) {
    for(let i=0;i<3;i++){c.save();c.translate(32+i*525,130);c.scale(.47,.47);c.beginPath();c.rect(0,0,1080,1920);c.clip();world.drawCityWorld(c,cam.evalCamera({},0,1),0,{layout:'boulevard',timeOfDay:['day','dusk','night'][i],onStreet:ctx=>{ch.drawCharacter(ctx,{who:'kai',x:360,y:1460,h:500});ch.drawCharacter(ctx,{who:'mira',x:720,y:1460,h:470});}});c.restore();text(['DAY','DUSK','NIGHT'][i],45+i*525,1075,24);}
    text('One district / consistent storefronts, trees, footpaths and pedestrian bridge',45,1150,22);
  }
}
const styleEl=document.querySelector('#style'),modeEl=document.querySelector('#mode'),viewEl=document.querySelector('#view');
styleEl.onchange=async()=>{await load(styleEl.value);draw(modeEl.value,last,viewEl.value);};
modeEl.onchange=viewEl.onchange=()=>draw(modeEl.value,last,viewEl.value);
document.querySelector('#play').onclick=()=>{playing=!playing;start=performance.now()-last*1000;};
function tick(now){if(playing){last=((now-start)/1000)%8;draw(modeEl.value,last,viewEl.value);}requestAnimationFrame(tick);}
await load(new URLSearchParams(location.search).get('style')||'minimalism');styleEl.value=active;draw();
window.REVIEW={load,draw,get character(){return ch;},get world(){return world;},get camera(){return cam;}};
requestAnimationFrame(tick);
