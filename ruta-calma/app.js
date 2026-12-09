
let progress=0, holding=false, paused=false, calm=true, done=false, last=0;
const $=id=>document.getElementById(id);
function render(){ $('prog').textContent=Math.floor(progress); $('fill').style.width=progress+'%'; $('slime').style.left=Math.min(progress,96)+'%'; }
function setPhase(t){ $('phase').textContent=t; }
function finish(){ if(done) return; done=true; setPhase('Llegaste'); $('instruction').textContent='Llegaste a casa con calma. ¡Bien hecho!'; $('feedback').textContent='Completaste la ruta. +5 puntos para tu Slime.'; try{ if(window.SlimeRewards){ SlimeRewards.awardPoints(5,'Ruta de Calma'); } }catch(e){} }
function reset(){ progress=0; done=false; holding=false; paused=false; render(); setPhase('Listo'); $('instruction').textContent='Mantén el botón (o espacio) para inhalar y avanzar suave.'; $('feedback').textContent=''; $('breathCircle').className='circle'; $('breathCircle').textContent='mantén'; }
function setHold(v){ if(paused||done) return; holding=v; $('breathCircle').className='circle'+(holding?' in':''); $('breathCircle').textContent=holding?'inhala':'exhala'; $('instruction').textContent=holding?'Inhala suave... el slime avanza.':'Exhala suave... descanso.'; setPhase(holding?'Inhalar':'Exhalar'); }
function loop(ts){ if(!last) last=ts; const dt=Math.min(0.05,(ts-last)/1000); last=ts; if(!paused && !done){ if(holding){ progress=Math.min(100, progress + dt*(calm?8:12)); render(); if(progress>=100) finish(); } } requestAnimationFrame(loop); }
$('holdBtn').addEventListener('pointerdown',e=>{e.preventDefault(); setHold(true);});
window.addEventListener('pointerup',()=>setHold(false));
$('holdBtn').addEventListener('pointerleave',()=>setHold(false));
$('holdBtn').addEventListener('keydown',e=>{ if(e.key===' '||e.key==='Enter'){ e.preventDefault(); setHold(true);} });
$('holdBtn').addEventListener('keyup',e=>{ if(e.key===' '||e.key==='Enter'){ setHold(false);} });
window.addEventListener('keydown',e=>{ if(e.code==='Space'){ e.preventDefault(); setHold(true);} if(e.key.toLowerCase()==='p') togglePause(); });
window.addEventListener('keyup',e=>{ if(e.code==='Space'){ e.preventDefault(); setHold(false);} });
function togglePause(){ paused=!paused; $('pauseBtn').textContent=paused?'▶️ Seguir':'⏸ Pausa'; $('pauseBtn').setAttribute('aria-pressed',String(paused)); if(paused){ holding=false; $('feedback').textContent='Pausa. Respira a tu ritmo.'; } else $('feedback').textContent=''; }
$('pauseBtn').onclick=togglePause;
$('calmBtn').onclick=()=>{ calm=!calm; $('calmBtn').textContent=calm?'🫧 Calma: ON':'🌈 Calma: OFF'; $('calmBtn').setAttribute('aria-pressed',String(calm)); $('modeLabel').textContent=calm?'Calma':'Activo'; };
$('resetBtn').onclick=reset;
reset(); requestAnimationFrame(loop);
