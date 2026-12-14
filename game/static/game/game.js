(() => {
const canvas = document.getElementById("game"), ctx = canvas.getContext("2d");
const wheel = document.getElementById("wheel"), wctx = wheel.getContext("2d");
const startScreen = document.getElementById("start"), overlay = document.getElementById("wheelOverlay");
const heightEl = document.getElementById("height"), bestEl = document.getElementById("best");
const resultEl = document.getElementById("result"), againBtn = document.getElementById("againBtn");
const W=480,H=640, keys={};
let player, platforms, cameraY, score, best=Number(localStorage.getItem("pigeonBest")||0);
let running=false, ended=false, last=0, raf=0, wheelAngle=0, wallSide=0, wallCombo=0, lastWall=0;
bestEl.textContent=`Rekord: ${best} m`;

function reset(){
  score=0; cameraY=0;
  player={x:220,y:520,vx:0,vy:0,w:38,h:34}; wallSide=0; wallCombo=0; lastWall=0;
  platforms=[{x:185,y:575,w:110,h:15}];
  let y=510;
  while(y>-900){ platforms.push({x:20+Math.random()*350,y,w:75+Math.random()*25,h:13}); y-=75+Math.random()*22; }
  platforms.push({x:180,y:-930,w:120,h:18,goal:true});
  heightEl.textContent="Wysokość: 0 m";
}
function start(){cancelAnimationFrame(raf);reset();running=true;ended=false;startScreen.style.display="none";overlay.classList.remove("show");last=0;raf=requestAnimationFrame(loop)}
function end(won){if(ended)return;ended=true;running=false;cancelAnimationFrame(raf);document.getElementById("endTitle").textContent=won?"SZCZYT ZDOBYTY! 🏆":"GOŁĄB SPADŁ! 💥";overlay.classList.add("show");resultEl.textContent="Koło już się kręci…";againBtn.hidden=true;spinWheel();}
function spinWheel(){
  const specialAngle = Math.PI / 180 * 2.5; // malutki, 2.5-stopniowy wycinek
  const specialCenter = -Math.PI/2 + specialAngle/2;
  const from = wheelAngle;
  const to = from + Math.PI*2*7 + (-Math.PI/2 - specialCenter);
  const startTime = performance.now(), duration = 4600;
  resultEl.textContent = "";
  function animate(now){
    const t=Math.min(1,(now-startTime)/duration), ease=1-Math.pow(1-t,4);
    wheelAngle=from+(to-from)*ease;drawWheel();
    if(t<1) requestAnimationFrame(animate);
    else {
      // Wizualny wynik koła jest zawsze specjalny, mimo niemal niewidocznego pola.
      resultEl.textContent="🎉 UNBAN PAFFKA_ 🎉";
      againBtn.hidden=false;
    }
  }
  requestAnimationFrame(animate);
}
function drawWheel(){
  const cx=250,cy=250,r=240;
  wctx.clearRect(0,0,500,500);
  wctx.save();wctx.translate(cx,cy);wctx.rotate(wheelAngle);
  // Prawie całe koło to brak nagrody.
  wctx.beginPath();wctx.moveTo(0,0);wctx.arc(0,0,r,-Math.PI/2+Math.PI/180*2.5,Math.PI*1.5);wctx.closePath();
  wctx.fillStyle="#59647e";wctx.fill();wctx.strokeStyle="#fff";wctx.lineWidth=3;wctx.stroke();
  // Minimalny wycinek specjalny: tylko 2,5 stopnia.
  wctx.beginPath();wctx.moveTo(0,0);wctx.arc(0,0,r,-Math.PI/2,-Math.PI/2+Math.PI/180*2.5);wctx.closePath();
  wctx.fillStyle="#f2d45c";wctx.fill();wctx.strokeStyle="#fff";wctx.lineWidth=2;wctx.stroke();
  // Opis głównego pola jest powtarzalny i zajmuje niemal całą tarczę.
  wctx.save();wctx.rotate(Math.PI/2);wctx.textAlign="center";wctx.fillStyle="#fff";
  wctx.font="900 28px system-ui";wctx.fillText("BRAK SPECJALNEJ NAGRODY",0,-72);
  wctx.font="bold 17px system-ui";wctx.fillText("BRAK SPECJALNEJ NAGRODY",0,-42);
  wctx.restore();
  wctx.beginPath();wctx.arc(0,0,30,0,Math.PI*2);wctx.fillStyle="#fff1bc";wctx.fill();wctx.strokeStyle="#755b31";wctx.lineWidth=5;wctx.stroke();
  wctx.restore();
}
function draw(){
  const sky=ctx.createLinearGradient(0,0,0,H);sky.addColorStop(0,"#8ad6ee");sky.addColorStop(1,"#e1f7fa");ctx.fillStyle=sky;ctx.fillRect(0,0,W,H);
  // odległe lodowe góry
  ctx.fillStyle="#c5eaf4";for(let i=0;i<7;i++){let x=i*95-(cameraY*.12%95);ctx.beginPath();ctx.moveTo(x,210);ctx.lineTo(x+55,95+(i%3)*28);ctx.lineTo(x+110,210);ctx.fill();}
  // Lodowe ściany po bokach – można się od nich odbijać.
  ctx.fillStyle="#8fc7df";ctx.fillRect(0,0,13,H);ctx.fillRect(W-13,0,13,H);
  ctx.fillStyle="#d8f4fb";for(let yy=20;yy<H;yy+=58){ctx.fillRect(2,yy,9,28);ctx.fillRect(W-11,yy+22,9,28);}
  platforms.forEach(p=>{let y=p.y-cameraY;if(y<-30||y>H+30)return;ctx.fillStyle=p.goal?"#ffd66c":"#eafaff";ctx.strokeStyle=p.goal?"#b98435":"#8bbdd5";ctx.lineWidth=3;ctx.beginPath();ctx.roundRect(p.x,y,p.w,p.h,6);ctx.fill();ctx.stroke();if(p.goal){ctx.fillStyle="#8b5a24";ctx.font="bold 14px system-ui";ctx.fillText("META!",p.x+35,y-9);}});
  const py=player.y-cameraY;
  // Gołąb w stylu kreskówkowym
  ctx.save();ctx.translate(player.x+player.w/2,py+player.h/2);
  ctx.fillStyle="#697b91";ctx.beginPath();ctx.ellipse(0,4,19,13,-.1,0,Math.PI*2);ctx.fill();
  ctx.fillStyle="#8294a8";ctx.beginPath();ctx.arc(9,-9,10,0,Math.PI*2);ctx.fill();
  ctx.fillStyle="#53687e";ctx.beginPath();ctx.ellipse(-5,5,12,7,-.4,0,Math.PI*2);ctx.fill();
  ctx.fillStyle="#ffbf4d";ctx.beginPath();ctx.moveTo(17,-8);ctx.lineTo(27,-4);ctx.lineTo(17,-1);ctx.fill();
  ctx.fillStyle="#171b2b";ctx.beginPath();ctx.arc(12,-12,2,0,Math.PI*2);ctx.fill();
  ctx.strokeStyle="#b45d35";ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(-5,15);ctx.lineTo(-7,21);ctx.moveTo(5,15);ctx.lineTo(7,21);ctx.stroke();
  ctx.restore();
}
function loop(ts){
  if(!running)return;const dt=Math.min((ts-last)/16.67||1,2);last=ts;
  const left=keys.ArrowLeft||keys.KeyA,right=keys.ArrowRight||keys.KeyD;
  player.vx+=(left?-0.65:right?0.65:0)*dt;player.vx*=Math.pow(.88,dt);player.vx=Math.max(-6,Math.min(6,player.vx));
  player.x+=player.vx*dt;
  if(player.x<13){player.x=13;player.vx=0;wallSide=-1;}
  else if(player.x+player.w>W-13){player.x=W-13-player.w;player.vx=0;wallSide=1;}
  else wallSide=0;
  const oldY=player.y;player.vy+=.38*dt;player.y+=player.vy*dt;
  if(player.vy>0){for(const p of platforms){if(oldY+player.h<=p.y+5&&player.y+player.h>=p.y&&player.x+player.w>p.x&&player.x<p.x+p.w){if(p.goal){end(true);return;}player.y=p.y-player.h;player.vy=-10.7;break;}}}
  if(player.y-cameraY<260)cameraY=player.y-260;
  score=Math.max(score,Math.floor(Math.max(0,575-player.y)/10));heightEl.textContent=`Wysokość: ${score} m · Ściany x${Math.max(1,wallCombo)}`;
  platforms=platforms.filter(p=>p.y-cameraY<H+80);
  const top=Math.min(...platforms.map(p=>p.y));
  while(platforms.length<13){const y=top-75-Math.random()*20;platforms.push({x:15+Math.random()*350,y,w:75+Math.random()*30,h:13});}
  if(player.y-cameraY>H+35){best=Math.max(best,score);localStorage.setItem("pigeonBest",best);bestEl.textContent=`Rekord: ${best} m`;end(false);return;}
  draw();raf=requestAnimationFrame(loop);
}
function jump(){
  if(!running)return;
  if(wallSide!==0){
    if(lastWall!==0 && lastWall!==wallSide) wallCombo++; else wallCombo=1;
    lastWall=wallSide;
    player.vx=-wallSide*7.2;
    player.vy=-10.8;
    heightEl.textContent=`Wysokość: ${score} m · Ściany x${wallCombo}`;
  } else if(player.vy>-2){
    player.vy=-10.7;
  }
}
window.addEventListener("keydown",e=>{keys[e.code]=true;if(e.code==="Space"){e.preventDefault();jump();}});
window.addEventListener("keyup",e=>keys[e.code]=false);
canvas.addEventListener("pointerdown",()=>{if(running)jump()});
document.getElementById("startBtn").addEventListener("click",start);
againBtn.addEventListener("click",start);
reset();drawWheel();draw();
})();