const CASES=[
  {emoji:'😢',title:'El slime triste',text:'El slime tiene los ojos hacia abajo y lágrimas. Su juguete se rompió.',clue:'Pista: ojos hacia abajo + lágrimas.',options:[{emoji:'😢',text:'Está triste',ok:true,msg:'Sí. Las lágrimas y la cara hacia abajo son pistas de tristeza.'},{emoji:'😡',text:'Está enojado',ok:false,msg:'Podría parecer molesto, pero las lágrimas y la mirada hacia abajo suelen ser tristeza.'},{emoji:'😴',text:'Tiene sueño',ok:false,msg:'La pista más fuerte aquí es tristeza.'}]},
  {emoji:'😠',title:'Cejas juntas',text:'Un niño aprieta los puños y tiene las cejas juntas. Alguien tiró su torre.',clue:'Pista: cejas juntas + puños.',options:[{emoji:'😠',text:'Está enojado',ok:true,msg:'Sí. Cejas juntas y puños pueden ser enojo.'},{emoji:'😊',text:'Está feliz',ok:false,msg:'Las pistas muestran molestia, no felicidad.'},{emoji:'😨',text:'Está asustado',ok:false,msg:'Parece más enojo que susto.'}]},
  {emoji:'😨',title:'Ruido fuerte',text:'Sonó un ruido muy fuerte. El slime abrió mucho los ojos y se encogió.',clue:'Pista: ojos grandes + cuerpo encogido.',options:[{emoji:'😨',text:'Está asustado',ok:true,msg:'Sí. Ojos grandes y encogerse pueden ser susto.'},{emoji:'😄',text:'Está emocionado',ok:false,msg:'El cuerpo encogido suele mostrar miedo o incomodidad.'},{emoji:'😌',text:'Está tranquilo',ok:false,msg:'Las pistas muestran susto.'}]},
  {emoji:'😊',title:'Sonrisa grande',text:'El slime sonríe y salta cuando ve a su amigo llegar.',clue:'Pista: sonrisa + saltos.',options:[{emoji:'😊',text:'Está feliz',ok:true,msg:'Sí. Sonreír y saltar son pistas de alegría.'},{emoji:'😢',text:'Está triste',ok:false,msg:'Las pistas muestran alegría.'},{emoji:'😕',text:'Está confundido',ok:false,msg:'Aquí se ve felicidad.'}]},
  {emoji:'🤢',title:'Algo huele raro',text:'Alguien abrió una comida con olor fuerte. El slime se tapa la nariz.',clue:'Pista: se tapa la nariz.',options:[{emoji:'🤢',text:'Le desagrada el olor',ok:true,msg:'Sí. Taparse la nariz es una pista clara.'},{emoji:'😡',text:'Está enojado',ok:false,msg:'Más bien es incomodidad por el olor.'},{emoji:'😴',text:'Tiene sueño',ok:false,msg:'La pista apunta a desagrado.'}]},
  {emoji:'😕',title:'No entiende',text:'La maestra dio instrucciones rápido. El slime mira a todos lados con cara confundida.',clue:'Pista: mira a todos lados + cara confundida.',options:[{emoji:'😕',text:'Está confundido',ok:true,msg:'Sí. Mirar a todos lados y cara confundida es una buena pista.'},{emoji:'😊',text:'Está feliz',ok:false,msg:'Parece más confusión.'},{emoji:'😡',text:'Está enojado',ok:false,msg:'La pista principal es confusión.'}]}
];
let i=0, score=0, calm=true, paused=false, voiceOn=false, locked=false;
const $=id=>document.getElementById(id);
function speak(t){ if(!voiceOn||!window.speechSynthesis) return; window.speechSynthesis.cancel(); const u=new SpeechSynthesisUtterance(t); u.lang='es-MX'; u.rate=0.85; const v=window.speechSynthesis.getVoices().find(v=>v.lang&&v.lang.startsWith('es')); if(v) u.voice=v; window.speechSynthesis.speak(u); }
function setFeedback(t,good){ const el=$('feedback'); el.textContent=t; el.className='feedback'+(good?' good':''); }
function render(){
  const s=CASES[i]; locked=false;
  $('roundNum').textContent=String(i+1); $('roundTotal').textContent=String(CASES.length); $('scoreNum').textContent=String(score);
  $('sceneEmoji').textContent=s.emoji; $('sceneTitle').textContent=s.title; $('sceneText').textContent=s.text; $('sceneClue').textContent=s.clue;
  const box=$('choices'); box.innerHTML='';
  s.options.forEach((o)=>{ const b=document.createElement('button'); b.className='choice'; b.innerHTML=`<span class="c-emoji">${o.emoji}</span>${o.text}`; b.addEventListener('click',()=>pick(o,b)); box.appendChild(b); });
  speak(s.title+'. '+s.text+' '+s.clue);
}
function pick(o,btn){
  if(locked||paused) return; locked=true; const s=CASES[i];
  if(o.ok){ btn.classList.add('correct'); score+=1; $('scoreNum').textContent=String(score); setFeedback(o.msg,true); speak(o.msg); try{ if(window.SlimeRewards) SlimeRewards.awardPoints(1,'Detective de Señales'); }catch(_){} }
  else { btn.classList.add('soft'); [...document.querySelectorAll('.choice')].forEach((el,idx)=>{ if(s.options[idx].ok) el.classList.add('correct'); }); setFeedback(o.msg,false); speak(o.msg); }
  setTimeout(()=>{ if(i < CASES.length-1){ i++; render(); setFeedback('Nuevo caso. Mira las pistas.'); } else finish(); }, calm?2200:1400);
}
function finish(){ $('sceneEmoji').textContent='🌟'; $('sceneTitle').textContent='¡Buen trabajo!'; $('sceneText').textContent='Encontraste pistas sociales y pensaste qué podían significar.'; $('sceneClue').textContent=''; $('choices').innerHTML=''; setFeedback(`Completaste los casos. Logros: ${score}. +5 puntos para tu Slime.`,true); speak('Completaste detective de señales'); try{ if(window.SlimeRewards) SlimeRewards.awardPoints(5,'Detective de Señales completado'); }catch(_){} }
$('calmBtn').onclick=()=>{ calm=!calm; $('calmBtn').textContent=calm?'Calma: ON':'Calma: OFF'; $('calmBtn').setAttribute('aria-pressed',String(calm)); };
$('pauseBtn').onclick=()=>{ paused=!paused; $('pauseBtn').textContent=paused?'Seguir':'Pausa'; $('pauseBtn').setAttribute('aria-pressed',String(paused)); setFeedback(paused?'Pausa. Respira.':'Listo cuando quieras.'); };
$('voiceBtn').onclick=()=>{ voiceOn=!voiceOn; $('voiceBtn').textContent=voiceOn?'Voz: ON':'Voz: OFF'; $('voiceBtn').setAttribute('aria-pressed',String(voiceOn)); if(voiceOn) render(); };
$('resetBtn').onclick=()=>{ i=0; score=0; paused=false; render(); setFeedback('Empezamos de nuevo.'); };
window.addEventListener('keydown',e=>{ if(e.key>='1'&&e.key<='3'){ const b=document.querySelectorAll('.choice')[Number(e.key)-1]; if(b) b.click(); } if(e.key.toLowerCase()==='p') $('pauseBtn').click(); if(e.key.toLowerCase()==='v') $('voiceBtn').click(); });
render();
