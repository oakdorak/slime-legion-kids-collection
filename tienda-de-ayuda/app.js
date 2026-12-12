const SITUATIONS=[
  {emoji:'🔊',title:'Mucho ruido',text:'Estás en clase y hay mucho ruido. Te sientes incómodo.',good:'Quiero una pausa',options:[{emoji:'🎧',text:'Quiero una pausa',ok:true,msg:'Bien. Pedir una pausa te ayuda a sentirte mejor.'},{emoji:'😶',text:'Me quedo callado aunque me duela',ok:false,msg:'También puedes pedir una pausa. Tu comodidad importa.'},{emoji:'💥',text:'Grito muy fuerte',ok:false,msg:'Si te molesta, puedes decir: "quiero una pausa".'}]},
  {emoji:'❓',title:'No entiendo',text:'La maestra explica algo y no entiendes la instrucción.',good:'No entiendo, ¿me ayudas?',options:[{emoji:'🙋',text:'No entiendo, ¿me ayudas?',ok:true,msg:'Muy bien. Pedir ayuda es una gran habilidad.'},{emoji:'🤷',text:'Hago cualquier cosa',ok:false,msg:'Puedes decir: "no entiendo, ¿me ayudas?".'},{emoji:'🙈',text:'Me escondo y no digo nada',ok:false,msg:'Pedir ayuda está bien. Puedes decir "no entiendo".'}]},
  {emoji:'🤝',title:'No quiero',text:'Un amigo te pide un abrazo, pero tú no quieres en este momento.',good:'No quiero abrazo, gracias',options:[{emoji:'🛑',text:'No quiero abrazo, gracias',ok:true,msg:'Claro. Tu cuerpo es tuyo y puedes poner un límite.'},{emoji:'😖',text:'Lo dejo aunque no quiera',ok:false,msg:'Puedes decir "no quiero". Poner límites está bien.'},{emoji:'🏃',text:'Salgo corriendo sin decir nada',ok:false,msg:'Puedes usar palabras: "no quiero abrazo, gracias".'}]},
  {emoji:'🎮',title:'Quiero jugar',text:'Ves a unos niños jugando y te gustaría unirte.',good:'¿Puedo jugar con ustedes?',options:[{emoji:'😊',text:'¿Puedo jugar con ustedes?',ok:true,msg:'Buena forma de pedir unirte.'},{emoji:'👀',text:'Solo miro sin decir nada',ok:false,msg:'Puedes intentarlo con: "¿puedo jugar?".'},{emoji:'😤',text:'Quito el juego',ok:false,msg:'Mejor pedir: "¿puedo jugar con ustedes?".'}]},
  {emoji:'😢',title:'Me siento mal',text:'Algo te puso triste y quieres que alguien lo sepa.',good:'Me siento triste, necesito ayuda',options:[{emoji:'💬',text:'Me siento triste, necesito ayuda',ok:true,msg:'Decir cómo te sientes ayuda mucho.'},{emoji:'🧱',text:'Me quedo solo y no digo nada',ok:false,msg:'Puedes decir "me siento triste". Está bien pedir apoyo.'},{emoji:'😡',text:'Empujo cosas',ok:false,msg:'Puedes decir: "me siento triste, necesito ayuda".'}]},
  {emoji:'✋',title:'Necesito parar',text:'Un juego ya no te gusta y quieres que pare.',good:'No me gusta, quiero parar',options:[{emoji:'🛑',text:'No me gusta, quiero parar',ok:true,msg:'Perfecto. Decir "quiero parar" es poner un límite claro.'},{emoji:'😬',text:'Sigo aunque me sienta mal',ok:false,msg:'Puedes decir "quiero parar". Tu voz importa.'},{emoji:'💢',text:'Empujo a alguien',ok:false,msg:'Puedes usar palabras: "no me gusta, quiero parar".'}]}
];
let i=0, score=0, calm=true, paused=false, voiceOn=false, locked=false;
const $=id=>document.getElementById(id);
function speak(t){ if(!voiceOn||!window.speechSynthesis) return; window.speechSynthesis.cancel(); const u=new SpeechSynthesisUtterance(t); u.lang='es-MX'; u.rate=0.85; const v=window.speechSynthesis.getVoices().find(v=>v.lang&&v.lang.startsWith('es')); if(v) u.voice=v; window.speechSynthesis.speak(u); }
function setFeedback(t,good){ const el=$('feedback'); el.textContent=t; el.className='feedback'+(good?' good':''); }
function render(){
  const s=SITUATIONS[i]; locked=false;
  $('roundNum').textContent=String(i+1); $('roundTotal').textContent=String(SITUATIONS.length); $('scoreNum').textContent=String(score);
  $('sceneEmoji').textContent=s.emoji; $('sceneTitle').textContent=s.title; $('sceneText').textContent=s.text;
  const box=$('choices'); box.innerHTML='';
  s.options.forEach((o,idx)=>{
    const b=document.createElement('button'); b.className='choice'; b.innerHTML=`<span class="c-emoji">${o.emoji}</span>${o.text}`;
    b.addEventListener('click',()=>pick(o,b)); box.appendChild(b);
  });
  speak(s.text + '. ¿Qué podrías hacer?');
}
function pick(o,btn){
  if(locked||paused) return; locked=true;
  const s=SITUATIONS[i];
  if(o.ok){ btn.classList.add('correct'); score+=1; $('scoreNum').textContent=String(score); setFeedback(o.msg,true); speak(o.msg); try{ if(window.SlimeRewards) SlimeRewards.awardPoints(1,'Tienda de Ayuda'); }catch(_){} }
  else { btn.classList.add('soft'); // also show correct
    [...document.querySelectorAll('.choice')].forEach((el,idx)=>{ if(s.options[idx].ok) el.classList.add('correct'); });
    setFeedback(o.msg+' La tarjeta verde es una buena opción.',false); speak(o.msg);
  }
  setTimeout(()=>{ if(i < SITUATIONS.length-1){ i++; render(); setFeedback('Nueva situación. Tú puedes.'); } else finish(); }, calm?2200:1400);
}
function finish(){ $('sceneEmoji').textContent='🌟'; $('sceneTitle').textContent='¡Buen trabajo!'; $('sceneText').textContent='Aprendiste frases para pedir ayuda, pedir pausa y poner límites.'; $('choices').innerHTML=''; setFeedback(`Completaste la tienda. Logros: ${score}. +5 puntos para tu Slime.`,true); speak('Completaste la tienda de ayuda'); try{ if(window.SlimeRewards) SlimeRewards.awardPoints(5,'Tienda de Ayuda completada'); }catch(_){} }
$('calmBtn').onclick=()=>{ calm=!calm; $('calmBtn').textContent=calm?'Calma: ON':'Calma: OFF'; $('calmBtn').setAttribute('aria-pressed',String(calm)); };
$('pauseBtn').onclick=()=>{ paused=!paused; $('pauseBtn').textContent=paused?'Seguir':'Pausa'; $('pauseBtn').setAttribute('aria-pressed',String(paused)); setFeedback(paused?'Pausa. Respira.':'Listo cuando quieras.'); };
$('voiceBtn').onclick=()=>{ voiceOn=!voiceOn; $('voiceBtn').textContent=voiceOn?'Voz: ON':'Voz: OFF'; $('voiceBtn').setAttribute('aria-pressed',String(voiceOn)); if(voiceOn) render(); };
$('resetBtn').onclick=()=>{ i=0; score=0; paused=false; render(); setFeedback('Empezamos de nuevo.'); };
window.addEventListener('keydown',e=>{ if(e.key>='1'&&e.key<='3'){ const b=document.querySelectorAll('.choice')[Number(e.key)-1]; if(b) b.click(); } if(e.key.toLowerCase()==='p') $('pauseBtn').click(); if(e.key.toLowerCase()==='v') $('voiceBtn').click(); });
render();
