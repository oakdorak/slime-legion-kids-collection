const TOTAL=8;
let round=1, score=0, calm=true, paused=false, voiceOn=false, phase='slime', locked=false, timer=null;
const $=id=>document.getElementById(id);
function speak(t){ if(!voiceOn||!window.speechSynthesis) return; window.speechSynthesis.cancel(); const u=new SpeechSynthesisUtterance(t); u.lang='es-MX'; u.rate=0.85; const v=window.speechSynthesis.getVoices().find(v=>v.lang&&v.lang.startsWith('es')); if(v) u.voice=v; window.speechSynthesis.speak(u); }
function setSignal(state){ $('lightRed').classList.toggle('on',state==='wait'); $('lightYellow').classList.toggle('on',state==='ready'); $('lightGreen').classList.toggle('on',state==='go'); $('turnLabel').textContent = state==='go' ? 'Tu turno' : 'Espera'; }
function setFeedback(t,good){ const el=$('feedback'); el.textContent=t; el.className='feedback'+(good?' good':''); }
function updateHUD(){ $('roundNum').textContent=String(round); $('roundTotal').textContent=String(TOTAL); $('scoreNum').textContent=String(score); }
function clearTimer(){ if(timer){ clearTimeout(timer); timer=null; } }

function slimeTurn(){
  phase='slime'; locked=false; setSignal('wait'); updateHUD();
  $('bigEmoji').textContent='🫧'; $('turnText').textContent='Es turno del slime...';
  $('turnHint').textContent='Espera un momento. Cuando se ponga verde, te toca.';
  $('actionBtn').classList.add('waiting');
  setFeedback('El slime está haciendo su turno. Tú esperas.');
  speak('Espera, turno del slime');
  clearTimer();
  const wait = calm ? 2200 : 1400;
  timer=setTimeout(()=>{
    if(paused||phase!=='slime') return;
    setSignal('ready'); $('turnText').textContent='Casi...'; $('turnHint').textContent='Prepárate.';
    timer=setTimeout(()=>{ if(paused||phase!=='slime') return; playerTurn(); }, calm?900:500);
  }, wait);
}

function playerTurn(){
  phase='player'; locked=false; setSignal('go');
  $('bigEmoji').textContent='🥁'; $('turnText').textContent='¡Tu turno!';
  $('turnHint').textContent='Ahora sí, toca el botón.';
  $('actionBtn').classList.remove('waiting');
  setFeedback('¡Verde! Ahora te toca.', true);
  speak('Tu turno');
}

function act(){
  if(paused || locked) return;
  if(phase==='slime' || phase==='ready'){
    setFeedback('Todavía no. Espera a que se ponga verde. Respira.');
    $('turnHint').textContent='Está bien. Solo espera al verde.';
    speak('Espera');
    return;
  }
  if(phase!=='player') return;
  locked=true; phase='done'; score+=1; updateHUD();
  $('bigEmoji').textContent='🌟'; $('turnText').textContent='¡Buen turno!';
  $('turnHint').textContent='Esperaste y luego actuaste. Eso es tomar turnos.';
  setFeedback('¡Bien! Esperaste tu turno. +1 punto.', true);
  speak('Muy bien');
  try{ if(window.SlimeRewards) SlimeRewards.awardPoints(1,'Turno del Slime'); }catch(_){ }
  clearTimer();
  timer=setTimeout(()=>{
    if(round >= TOTAL){ finish(); return; }
    round+=1; slimeTurn();
  }, calm?1400:900);
}

function finish(){
  phase='finished'; setSignal('go'); $('bigEmoji').textContent='🎉';
  $('turnText').textContent='¡Completaste los turnos!'; $('turnHint').textContent='Tomar turnos ayuda a jugar con otros.';
  setFeedback(`Terminaste ${TOTAL} rondas. +5 puntos para tu Slime.`, true);
  speak('Completaste los turnos');
  try{ if(window.SlimeRewards) SlimeRewards.awardPoints(5,'Turno del Slime completado'); }catch(_){ }
}

function reset(){
  clearTimer(); round=1; score=0; paused=false; locked=false; phase='slime';
  $('pauseBtn').textContent='Pausa'; $('pauseBtn').setAttribute('aria-pressed','false');
  updateHUD(); setFeedback('Empezamos de nuevo. Mira el semáforo.'); slimeTurn();
}

$('actionBtn').addEventListener('click', act);
$('pauseBtn').addEventListener('click', ()=>{ paused=!paused; $('pauseBtn').textContent=paused?'Seguir':'Pausa'; $('pauseBtn').setAttribute('aria-pressed',String(paused)); if(paused){ clearTimer(); setFeedback('Pausa. Cuando vuelvas, seguimos.'); } else { setFeedback('Listo. Seguimos.'); if(phase==='slime') slimeTurn(); else if(phase==='player') playerTurn(); } });
$('calmBtn').addEventListener('click', ()=>{ calm=!calm; $('calmBtn').textContent=calm?'Calma: ON':'Calma: OFF'; $('calmBtn').setAttribute('aria-pressed',String(calm)); });
$('voiceBtn').addEventListener('click', ()=>{ voiceOn=!voiceOn; $('voiceBtn').textContent=voiceOn?'Voz: ON':'Voz: OFF'; $('voiceBtn').setAttribute('aria-pressed',String(voiceOn)); if(voiceOn) speak('Voz activada'); });
$('resetBtn').addEventListener('click', reset);
window.addEventListener('keydown', (e)=>{ if(e.key==='Enter'||e.key===' '){ e.preventDefault(); act(); } if(e.key.toLowerCase()==='p') $('pauseBtn').click(); if(e.key.toLowerCase()==='v') $('voiceBtn').click(); });
updateHUD(); slimeTurn();
