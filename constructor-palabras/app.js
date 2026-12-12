const WORDS=[
 {emoji:'🐱',word:'GATO',syll:['GA','TO']},
 {emoji:'🏠',word:'CASA',syll:['CA','SA']},
 {emoji:'🦋',word:'MARIPOSA',syll:['MA','RI','PO','SA']},
 {emoji:'🍌',word:'BANANA',syll:['BA','NA','NA']},
 {emoji:'🌞',word:'SOL',syll:['SOL']},
 {emoji:'🐶',word:'PERRO',syll:['PE','RRO']},
 {emoji:'🍎',word:'MANZANA',syll:['MAN','ZA','NA']},
 {emoji:'🚲',word:'BICI',syll:['BI','CI']}
];
let i=0,score=0,calm=true,paused=false,voiceOn=true,locked=false,built=[];
const $=id=>document.getElementById(id);
function speak(t){ if(!voiceOn||!window.speechSynthesis) return; window.speechSynthesis.cancel(); const u=new SpeechSynthesisUtterance(t); u.lang='es-MX'; u.rate=0.8; const v=window.speechSynthesis.getVoices().find(v=>v.lang&&v.lang.startsWith('es')); if(v) u.voice=v; window.speechSynthesis.speak(u); }
function shuffle(a){ return a.map(v=>[Math.random(),v]).sort((x,y)=>x[0]-y[0]).map(x=>x[1]); }
function setFeedback(t,good){ const el=$('feedback'); el.textContent=t; el.className='feedback'+(good?' good':''); }
function render(){ const w=WORDS[i]; locked=false; built=[]; $('roundNum').textContent=String(i+1); $('roundTotal').textContent=String(WORDS.length); $('scoreNum').textContent=String(score); $('targetEmoji').textContent=w.emoji; $('wordTarget').textContent=w.word; const slots=$('slots'); slots.innerHTML=''; w.syll.forEach(()=>{ const s=document.createElement('div'); s.className='slot'; s.textContent='-'; slots.appendChild(s); }); const box=$('choices'); box.innerHTML=''; shuffle([...w.syll]).forEach((s,idx)=>{ const b=document.createElement('button'); b.className='choice'; b.textContent=s; b.onclick=()=>pick(s,b); box.appendChild(b); }); setFeedback('Toca las sílabas en orden.'); speak(w.word.toLowerCase()); }
function pick(s,btn){ if(locked||paused||btn.classList.contains('used')) return; const w=WORDS[i]; const pos=built.length; if(s===w.syll[pos]){ built.push(s); btn.classList.add('used'); const slot=$('slots').children[pos]; slot.textContent=s; slot.classList.add('filled'); speak(s.toLowerCase()); if(built.length===w.syll.length){ locked=true; score++; $('scoreNum').textContent=String(score); setFeedback('¡Muy bien! Armaste '+w.word+'.',true); speak('Muy bien. '+w.word.toLowerCase()); try{ if(window.SlimeRewards) SlimeRewards.awardPoints(1,'Constructor de Palabras'); }catch(_){} setTimeout(()=>{ if(i<WORDS.length-1){ i++; render(); } else finish(); }, calm?1800:1100); } } else { setFeedback('Casi. Prueba otra sílaba.'); speak('Intenta otra'); } }
function finish(){ $('slots').innerHTML=''; $('choices').innerHTML=''; $('targetEmoji').textContent='🌟'; $('wordTarget').textContent='¡BIEN HECHO!'; setFeedback(`Completaste. Logros: ${score}. +5 puntos para tu Slime.`,true); speak('Completaste el constructor de palabras'); try{ if(window.SlimeRewards) SlimeRewards.awardPoints(5,'Constructor de Palabras completado'); }catch(_){} }
$('calmBtn').onclick=()=>{ calm=!calm; $('calmBtn').textContent=calm?'Calma: ON':'Calma: OFF'; $('calmBtn').setAttribute('aria-pressed',String(calm)); };
$('pauseBtn').onclick=()=>{ paused=!paused; $('pauseBtn').textContent=paused?'Seguir':'Pausa'; $('pauseBtn').setAttribute('aria-pressed',String(paused)); setFeedback(paused?'Pausa.':'Listo.'); };
$('voiceBtn').onclick=()=>{ voiceOn=!voiceOn; $('voiceBtn').textContent=voiceOn?'Voz: ON':'Voz: OFF'; $('voiceBtn').setAttribute('aria-pressed',String(voiceOn)); };
$('hearBtn').onclick=()=>speak(WORDS[i].word.toLowerCase());
$('resetBtn').onclick=()=>{ i=0; score=0; paused=false; render(); };
window.addEventListener('keydown',e=>{ if(e.key.toLowerCase()==='p') $('pauseBtn').click(); if(e.key.toLowerCase()==='v') $('voiceBtn').click(); });
render();
