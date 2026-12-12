const SCENES=[
  {emoji:'🗣️',title:'Alguien está hablando',text:'Tu maestra está explicando algo al grupo.',options:[{emoji:'👂',text:'Escucho y espero',ok:true,msg:'Sí. Cuando alguien habla, escuchar y esperar ayuda.'},{emoji:'🙋',text:'Levanto la mano y espero',ok:true,msg:'También sirve. Levantar la mano y esperar es una buena opción.'},{emoji:'📢',text:'Hablo fuerte para que me oigan',ok:false,msg:'Mejor esperar o levantar la mano. Así todos pueden escuchar.'}]},
  {emoji:'😢',title:'Un amigo está triste',text:'Ves que un amigo tiene cara triste y está callado.',options:[{emoji:'💬',text:'Le pregunto: ¿estás bien?',ok:true,msg:'Eso es amable. Preguntar muestra que te importa.'},{emoji:'🤫',text:'Me quedo cerca en silencio',ok:true,msg:'A veces estar cerca también ayuda.'},{emoji:'😂',text:'Me río fuerte',ok:false,msg:'Si alguien está triste, mejor preguntar o acompañar con calma.'}]},
  {emoji:'🟢',title:'Es tu turno',text:'En el juego, el slime te dice: “Ahora te toca a ti”.',options:[{emoji:'🎯',text:'Hago mi turno',ok:true,msg:'Sí. Cuando te toca, puedes actuar.'},{emoji:'⏳',text:'Espero más',ok:false,msg:'Si ya te dijeron que te toca, puedes hacer tu turno.'},{emoji:'🙈',text:'Me voy sin decir nada',ok:false,msg:'Puedes intentar tu turno o decir “paso”.'}]},
  {emoji:'❓',title:'Quiero decir algo',text:'Tienes una idea, pero otra persona todavía está hablando.',options:[{emoji:'✋',text:'Espero a que termine',ok:true,msg:'Buena elección. Esperar tu momento ayuda a la conversación.'},{emoji:'🙋',text:'Levanto la mano',ok:true,msg:'Levantar la mano es una buena forma de avisar.'},{emoji:'🗯️',text:'La interrumpo',ok:false,msg:'Puedes esperar un momento o levantar la mano.'}]},
  {emoji:'👋',title:'Saludo',text:'Llegas a un lugar y ves a alguien que conoces.',options:[{emoji:'🙂',text:'Digo hola o saludo con la mano',ok:true,msg:'Saludar es una forma amable de empezar.'},{emoji:'😊',text:'Sonrío y me acerco tranquilo',ok:true,msg:'También es una forma de saludar.'},{emoji:'📱',text:'Lo ignoro aunque me vio',ok:false,msg:'Un saludo pequeño, con voz o mano, puede ayudar.'}]},
  {emoji:'🚪',title:'Quiero entrar',text:'Alguien está usando el baño y la puerta está cerrada.',options:[{emoji:'⏳',text:'Espero mi turno',ok:true,msg:'Sí. Cuando está ocupado, esperar es lo mejor.'},{emoji:'🔔',text:'Toco suave una vez y espero',ok:true,msg:'Tocar suave una vez y esperar está bien.'},{emoji:'🚪',text:'Abro la puerta rápido',ok:false,msg:'Mejor esperar o tocar suave y esperar.'}]}
];
let i=0, score=0, calm=true, paused=false, voiceOn=false, locked=false;
const $=id=>document.getElementById(id);
function speak(t){ if(!voiceOn||!window.speechSynthesis) return; window.speechSynthesis.cancel(); const u=new SpeechSynthesisUtterance(t); u.lang='es-MX'; u.rate=0.85; const v=window.speechSynthesis.getVoices().find(v=>v.lang&&v.lang.startsWith('es')); if(v) u.voice=v; window.speechSynthesis.speak(u); }
function setFeedback(t,good){ const el=$('feedback'); el.textContent=t; el.className='feedback'+(good?' good':''); }
function render(){
  const s=SCENES[i]; locked=false;
  $('roundNum').textContent=String(i+1); $('roundTotal').textContent=String(SCENES.length); $('scoreNum').textContent=String(score);
  $('sceneEmoji').textContent=s.emoji; $('sceneTitle').textContent=s.title; $('sceneText').textContent=s.text;
  const box=$('choices'); box.innerHTML='';
  s.options.forEach((o)=>{ const b=document.createElement('button'); b.className='choice'; b.innerHTML=`<span class="c-emoji">${o.emoji}</span>${o.text}`; b.addEventListener('click',()=>pick(o,b)); box.appendChild(b); });
  speak(s.title+'. '+s.text);
}
function pick(o,btn){
  if(locked||paused) return; locked=true; const s=SCENES[i];
  if(o.ok){ btn.classList.add('correct'); score+=1; $('scoreNum').textContent=String(score); setFeedback(o.msg,true); speak(o.msg); try{ if(window.SlimeRewards) SlimeRewards.awardPoints(1,'Semáforo Social'); }catch(_){} }
  else { btn.classList.add('soft'); [...document.querySelectorAll('.choice')].forEach((el,idx)=>{ if(s.options[idx].ok) el.classList.add('correct'); }); setFeedback(o.msg,false); speak(o.msg); }
  setTimeout(()=>{ if(i < SCENES.length-1){ i++; render(); setFeedback('Nueva escena. Piensa en el momento.'); } else finish(); }, calm?2200:1400);
}
function finish(){ $('sceneEmoji').textContent='🌟'; $('sceneTitle').textContent='¡Buen trabajo!'; $('sceneText').textContent='Practicaste cuándo hablar, esperar y escuchar.'; $('choices').innerHTML=''; setFeedback(`Completaste el semáforo. Logros: ${score}. +5 puntos para tu Slime.`,true); speak('Completaste el semáforo social'); try{ if(window.SlimeRewards) SlimeRewards.awardPoints(5,'Semáforo Social completado'); }catch(_){} }
$('calmBtn').onclick=()=>{ calm=!calm; $('calmBtn').textContent=calm?'Calma: ON':'Calma: OFF'; $('calmBtn').setAttribute('aria-pressed',String(calm)); };
$('pauseBtn').onclick=()=>{ paused=!paused; $('pauseBtn').textContent=paused?'Seguir':'Pausa'; $('pauseBtn').setAttribute('aria-pressed',String(paused)); setFeedback(paused?'Pausa. Respira.':'Listo cuando quieras.'); };
$('voiceBtn').onclick=()=>{ voiceOn=!voiceOn; $('voiceBtn').textContent=voiceOn?'Voz: ON':'Voz: OFF'; $('voiceBtn').setAttribute('aria-pressed',String(voiceOn)); if(voiceOn) render(); };
$('resetBtn').onclick=()=>{ i=0; score=0; paused=false; render(); setFeedback('Empezamos de nuevo.'); };
window.addEventListener('keydown',e=>{ if(e.key>='1'&&e.key<='3'){ const b=document.querySelectorAll('.choice')[Number(e.key)-1]; if(b) b.click(); } if(e.key.toLowerCase()==='p') $('pauseBtn').click(); if(e.key.toLowerCase()==='v') $('voiceBtn').click(); });
render();
