const LEVELS=[
 {map:[".......",".P..D.G","......."],door:[4,1],start:[1,1],goal:[6,1]},
 {map:[".......",".P.D.G.",".##....","......."],door:[3,1],start:[1,1],goal:[5,1]},
 {map:["..#....",".P#D.G.","..#....","......."],door:[3,1],start:[1,1],goal:[5,1]},
 {map:[".......",".P.#...",".#.#D..",".#...G."],door:[4,2],start:[1,1],goal:[5,3]},
 {map:[".......",".P#D.G.","..#.#..","......."],door:[3,1],start:[1,1],goal:[5,1]},
];
function findChar(map,ch){ for(let y=0;y<map.length;y++){ const x=map[y].indexOf(ch); if(x>=0) return [x,y]; } return null; }
LEVELS.forEach(l=>{ l.start=findChar(l.map,'P')||l.start; l.door=findChar(l.map,'D')||l.door; l.goal=findChar(l.map,'G')||l.goal; });
let i=0,score=0,calm=true,paused=false,voiceOn=false,locked=false,doorOpen=false,px=1,py=1;
const $=id=>document.getElementById(id);
function speak(t){ if(!voiceOn||!window.speechSynthesis) return; window.speechSynthesis.cancel(); const u=new SpeechSynthesisUtterance(t); u.lang='es-MX'; u.rate=0.85; const v=window.speechSynthesis.getVoices().find(v=>v.lang&&v.lang.startsWith('es')); if(v) u.voice=v; window.speechSynthesis.speak(u); }
function setFeedback(t,good){ const el=$('feedback'); el.textContent=t; el.className='feedback'+(good?' good':''); }
function level(){ return LEVELS[i]; }
function cellAt(x,y){ const l=level(); if(y<0||y>=l.map.length||x<0||x>=l.map[0].length) return '#'; return l.map[y][x]; }
function render(){
  const l=level(); locked=false; doorOpen=false; px=l.start[0]; py=l.start[1];
  $('roundNum').textContent=String(i+1); $('roundTotal').textContent=String(LEVELS.length); $('scoreNum').textContent=String(score);
  draw(); setFeedback('Jugador 1 abre la puerta. Jugador 2 llega a la estrella.'); speak('Misión '+(i+1));
}
function draw(){
  const l=level(); const b=$('board'); b.innerHTML=''; b.style.gridTemplateColumns=`repeat(${l.map[0].length}, 52px)`;
  for(let y=0;y<l.map.length;y++){
    for(let x=0;x<l.map[0].length;x++){
      const c=document.createElement('div'); c.className='cell'; const v=l.map[y][x];
      if(v==='#') c.classList.add('wall');
      if(x===l.door[0] && y===l.door[1]){ c.classList.add('door'); if(doorOpen) c.classList.add('open'); c.textContent = doorOpen ? '🟢' : '🚪'; }
      else if(x===l.goal[0] && y===l.goal[1]){ c.classList.add('goal'); c.textContent='⭐'; }
      if(x===px && y===py) c.textContent='🫧';
      b.appendChild(c);
    }
  }
}
function setDoor(open){ doorOpen=open; draw(); if(open) setFeedback('Puerta abierta. Jugador 2 avanza.'); }
function move(dx,dy){
  if(paused||locked) return;
  const nx=px+dx, ny=py+dy; const v=cellAt(nx,ny);
  if(v==='#'){ setFeedback('Hay pared. Prueba otro camino.'); return; }
  if(nx===level().door[0] && ny===level().door[1] && !doorOpen){ setFeedback('La puerta está cerrada. Jugador 1 debe sostener el botón.'); return; }
  px=nx; py=ny; draw();
  if(px===level().goal[0] && py===level().goal[1]){
    locked=true; score++; $('scoreNum').textContent=String(score);
    setFeedback('¡Misión completa! Trabajaron en equipo. +1',true); speak('Misión completa');
    try{ if(window.SlimeRewards) SlimeRewards.awardPoints(2,'Misiones en Equipo'); }catch(_){ }
    setTimeout(()=>{ if(i<LEVELS.length-1){ i++; render(); } else finish(); }, calm?1600:1000);
  }
}
function finish(){ $('board').innerHTML='<div style="padding:20px;color:#a8b28a;font-weight:800">¡Equipo completado! 🌟</div>'; setFeedback(`Completaron ${LEVELS.length} misiones. +5 puntos para tu Slime.`,true); speak('Completaron las misiones'); try{ if(window.SlimeRewards) SlimeRewards.awardPoints(5,'Misiones en Equipo completado'); }catch(_){} }
function reset(){ i=0; score=0; paused=false; render(); }
function bindHold(btn, on, off){
  const down=(e)=>{ e.preventDefault(); on(); };
  const up=(e)=>{ e.preventDefault(); off(); };
  btn.addEventListener('mousedown',down); btn.addEventListener('touchstart',down,{passive:false});
  window.addEventListener('mouseup',up); window.addEventListener('touchend',up);
}
bindHold($('p1Btn'), ()=>setDoor(true), ()=>setDoor(false));
$('leftBtn').onclick=()=>move(-1,0); $('rightBtn').onclick=()=>move(1,0); $('upBtn').onclick=()=>move(0,-1); $('downBtn').onclick=()=>move(0,1);
window.addEventListener('keydown',e=>{ const k=e.key.toLowerCase(); if(k==='a') setDoor(true); if(k==='arrowleft') move(-1,0); if(k==='arrowright') move(1,0); if(k==='arrowup'){ e.preventDefault(); move(0,-1);} if(k==='arrowdown'){ e.preventDefault(); move(0,1);} if(k==='p') $('pauseBtn').click(); });
window.addEventListener('keyup',e=>{ if(e.key.toLowerCase()==='a') setDoor(false); });
$('pauseBtn').onclick=()=>{ paused=!paused; $('pauseBtn').textContent=paused?'Seguir':'Pausa'; $('pauseBtn').setAttribute('aria-pressed',String(paused)); setFeedback(paused?'Pausa.':'Listo.'); };
$('calmBtn').onclick=()=>{ calm=!calm; $('calmBtn').textContent=calm?'Calma: ON':'Calma: OFF'; $('calmBtn').setAttribute('aria-pressed',String(calm)); };
$('voiceBtn').onclick=()=>{ voiceOn=!voiceOn; $('voiceBtn').textContent=voiceOn?'Voz: ON':'Voz: OFF'; $('voiceBtn').setAttribute('aria-pressed',String(voiceOn)); if(voiceOn) speak('Voz activada'); };
$('resetBtn').onclick=reset;
render();
