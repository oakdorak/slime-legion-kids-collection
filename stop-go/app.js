const TOTAL=12;
let round=1,score=0,calm=true,paused=false,voiceOn=false,locked=false,timer=null,canTap=false,expectsTap=false;
const $=id=>document.getElementById(id);
function speak(t){ if(!voiceOn||!window.speechSynthesis) return; window.speechSynthesis.cancel(); const u=new SpeechSynthesisUtterance(t); u.lang='es-MX'; u.rate=0.85; const v=window.speechSynthesis.getVoices().find(v=>v.lang&&v.lang.startsWith('es')); if(v) u.voice=v; window.speechSynthesis.speak(u); }
function setFeedback(t,good){ const el=$('feedback'); el.textContent=t; el.className='feedback'+(good?' good':''); }
function clearTimer(){ if(timer){ clearTimeout(timer); timer=null; } }
function pickRound(){
  // after round 7 introduce reverse rule sometimes
  const reverse = round>7 && Math.random()<0.4;
  const isGo = Math.random()<0.55;
  return {reverse, isGo, stim: isGo ? ['⭐','🫧','🍀','🎈'][Math.floor(Math.random()*4)] : ['🛑','⛔','🌵','🧱'][Math.floor(Math.random()*4)]};
}
function showRound(){
  locked=false; canTap=true; clearTimer();
  const r=pickRound(); expectsTap = r.reverse ? !r.isGo : r.isGo;
  const rule = r.reverse ? 'Regla al revés: toca solo en ROJO' : 'Regla: toca solo en VERDE';
  $('ruleText').textContent=rule;
  const signalGo = expectsTap; // what player should do
  $('signal').textContent = (r.isGo ? 'GO' : 'STOP');
  $('signal').className = 'signal ' + (r.isGo ? 'go' : 'stop');
  $('stimEmoji').textContent = r.stim;
  $('roundNum').textContent=String(round); $('roundTotal').textContent=String(TOTAL); $('scoreNum').textContent=String(score);
  setFeedback(r.reverse ? 'Atención: regla al revés.' : (r.isGo ? 'Si es GO, toca.' : 'Si es STOP, espera.'));
  if(voiceOn) speak(r.reverse ? 'Regla al revés' : (r.isGo ? 'Go' : 'Stop'));
  // if STOP (expects no tap), auto-advance after wait
  if(!expectsTap){ timer=setTimeout(()=>{ if(paused||locked) return; locked=true; canTap=false; score++; $('scoreNum').textContent=String(score); setFeedback('¡Bien! Esperaste en STOP. +1',true); try{ if(window.SlimeRewards) SlimeRewards.awardPoints(1,'Stop & Go'); }catch(_){} next(); }, calm?1800:1200); }
  else { timer=setTimeout(()=>{ if(paused||locked) return; locked=true; canTap=false; setFeedback('Se pasó el momento. Está bien, seguimos.'); next(); }, calm?2200:1500); }
}
function tap(){
  if(paused||locked||!canTap) return;
  locked=true; canTap=false; clearTimer();
  if(expectsTap){ score++; $('scoreNum').textContent=String(score); setFeedback('¡Bien! Tocaste en el momento correcto. +1',true); try{ if(window.SlimeRewards) SlimeRewards.awardPoints(1,'Stop & Go'); }catch(_){} }
  else { setFeedback('Era STOP. No pasa nada, la próxima lo logras.'); }
  next();
}
function next(){ timer=setTimeout(()=>{ if(round>=TOTAL){ finish(); return; } round++; showRound(); }, calm?1200:800); }
function finish(){ clearTimer(); $('signal').textContent='FIN'; $('signal').className='signal'; $('stimEmoji').textContent='🌟'; $('ruleText').textContent='Completado'; setFeedback(`Terminaste. Puntos: ${score}. +5 para tu Slime.`,true); try{ if(window.SlimeRewards) SlimeRewards.awardPoints(5,'Stop & Go completado'); }catch(_){} speak('Completado'); }
function reset(){ clearTimer(); round=1; score=0; paused=false; locked=false; canTap=false; $('pauseBtn').textContent='Pausa'; $('pauseBtn').setAttribute('aria-pressed','false'); showRound(); }
$('tapBtn').onclick=tap;
$('pauseBtn').onclick=()=>{ paused=!paused; $('pauseBtn').textContent=paused?'Seguir':'Pausa'; $('pauseBtn').setAttribute('aria-pressed',String(paused)); if(paused){ clearTimer(); setFeedback('Pausa.'); } else { showRound(); } };
$('calmBtn').onclick=()=>{ calm=!calm; $('calmBtn').textContent=calm?'Calma: ON':'Calma: OFF'; $('calmBtn').setAttribute('aria-pressed',String(calm)); };
$('voiceBtn').onclick=()=>{ voiceOn=!voiceOn; $('voiceBtn').textContent=voiceOn?'Voz: ON':'Voz: OFF'; $('voiceBtn').setAttribute('aria-pressed',String(voiceOn)); };
$('resetBtn').onclick=reset;
window.addEventListener('keydown',e=>{ if(e.key==='Enter'||e.key===' '){ e.preventDefault(); tap(); } if(e.key.toLowerCase()==='p') $('pauseBtn').click(); });
showRound();
