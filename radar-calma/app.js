
const STEPS=[
 {sense:'Mira',icon:'👀',target:5,prompt:'Encuentra 5 cosas que puedas ver a tu alrededor.',choices:['algo de color','una luz','una forma redonda','algo pequeño','algo que te guste']},
 {sense:'Toca',icon:'✋',target:4,prompt:'Encuentra 4 cosas que puedas tocar o sentir.',choices:['algo suave','algo frío','algo tibio','tu ropa']},
 {sense:'Escucha',icon:'👂',target:3,prompt:'Encuentra 3 cosas que puedas escuchar.',choices:['un sonido cerca','un sonido lejos','tu respiración']},
 {sense:'Huele',icon:'👃',target:2,prompt:'Encuentra 2 cosas que puedas oler.',choices:['el aire','algo cerca de ti']},
 {sense:'Saborea',icon:'😋',target:1,prompt:'Encuentra 1 cosa que puedas saborear (o imagina un sabor que te guste).',choices:['un sabor que te guste']}
];
let step=0, stepCount=0, total=0, calm=true, paused=false, audioOn=false, ctx=null, done=false;
const $=id=>document.getElementById(id);
function ensureAudio(){ if(!ctx) ctx=new (window.AudioContext||window.webkitAudioContext)(); if(ctx.state==='suspended') ctx.resume(); }
function chime(freq=392){ if(!audioOn||paused) return; ensureAudio(); const o=ctx.createOscillator(), g=ctx.createGain(); o.type='sine'; o.frequency.value=freq; const t=ctx.currentTime; g.gain.setValueAtTime(0.0001,t); g.gain.exponentialRampToValueAtTime(calm?0.06:0.1,t+0.04); g.gain.exponentialRampToValueAtTime(0.0001,t+(calm?0.7:0.4)); o.connect(g).connect(ctx.destination); o.start(t); o.stop(t+(calm?0.75:0.45)); }
function render(){
  const s=STEPS[step];
  $('stepNum').textContent=Math.min(step+1,5);
  $('found').textContent=total;
  $('senseIcon').textContent=s.icon;
  $('senseTitle').textContent=s.sense;
  $('sensePrompt').textContent=s.prompt;
  $('stepCount').textContent=stepCount;
  $('stepTarget').textContent=s.target;
  $('dots').innerHTML=Array.from({length:s.target},(_,i)=>`<div class="dot ${i<stepCount?'on':''}"></div>`).join('');
  const ch=$('choices'); ch.innerHTML='';
  s.choices.forEach((c,i)=>{ const b=document.createElement('button'); b.className='choice'; b.textContent=c; b.onclick=()=>{ b.classList.toggle('picked'); mark(); }; ch.appendChild(b); });
}
function mark(){
  if(paused||done) return;
  const s=STEPS[step];
  if(stepCount < s.target){ stepCount++; total++; $('found').textContent=total; renderDots(); $('stepCount').textContent=stepCount; chime(261.63 + step*40 + stepCount*15); $('feedback').textContent='Bien. Tómate tu tiempo.'; }
  if(stepCount>=s.target){
    if(step < STEPS.length-1){ $('feedback').textContent='Listo este paso. Cuando quieras, seguimos al siguiente.'; setTimeout(()=>{ if(paused||done) return; step++; stepCount=0; render(); $('feedback').textContent='Nuevo paso suave.'; }, calm?1400:800); }
    else finish();
  }
}
function renderDots(){ const s=STEPS[step]; $('dots').innerHTML=Array.from({length:s.target},(_,i)=>`<div class="dot ${i<stepCount?'on':''}"></div>`).join(''); }
function finish(){ if(done) return; done=true; $('senseIcon').textContent='🌿'; $('senseTitle').textContent='Estás aquí'; $('sensePrompt').textContent='Completaste tu Radar de Calma. Nota cómo se siente tu cuerpo ahora.'; $('dots').innerHTML=''; $('choices').innerHTML=''; $('foundBtn').classList.add('hidden'); $('feedback').textContent='Radar completo. +5 puntos para tu Slime.'; try{ if(window.SlimeRewards){ SlimeRewards.awardPoints(5,'Radar de Calma'); } }catch(e){} chime(523.25); }
$('foundBtn').onclick=mark;
$('pauseBtn').onclick=()=>{ paused=!paused; $('pauseBtn').textContent=paused?'▶️ Seguir':'⏸ Pausa'; $('pauseBtn').setAttribute('aria-pressed',String(paused)); $('feedback').textContent=paused?'Pausa. Respira a tu ritmo.':' '; };
$('calmBtn').onclick=()=>{ calm=!calm; $('calmBtn').textContent=calm?'🫧 Calma: ON':'🌈 Calma: OFF'; $('calmBtn').setAttribute('aria-pressed',String(calm)); $('modeLabel').textContent=calm?'Calma':'Activo'; };
$('audioBtn').onclick=()=>{ audioOn=!audioOn; if(audioOn) ensureAudio(); $('audioBtn').textContent=audioOn?'🔊 Audio: ON':'🔇 Audio: OFF'; $('audioBtn').setAttribute('aria-pressed',String(audioOn)); };
$('resetBtn').onclick=()=>{ step=0; stepCount=0; total=0; done=false; $('foundBtn').classList.remove('hidden'); render(); $('feedback').textContent='Empezamos de nuevo, suave.'; };
window.addEventListener('keydown',e=>{ if(e.key==='Enter'||e.key===' '){ e.preventDefault(); mark(); } if(e.key.toLowerCase()==='p') $('pauseBtn').click(); });
render(); $('feedback').textContent='Ve a tu ritmo. Puedes usar las ideas o encontrar las tuyas.';
