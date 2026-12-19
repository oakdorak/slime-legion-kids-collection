const ROUNDS = [
  {kicker:'Practica en calma', text:'Hay mucho ruido alrededor y todo pasa rápido.', prompt:'¿Qué monstruito se parece a cómo se sentiría tu cuerpo?'},
  {kicker:'Practica en calma', text:'Estás en un lugar nuevo y no sabes qué va a pasar.', prompt:'¿Qué monstruito se parece?'},
  {kicker:'Practica en calma', text:'Alguien te pidió hacer algo y no sabes por dónde empezar.', prompt:'¿Qué monstruito se parece?'},
  {kicker:'Practica en calma', text:'Estás en tu lugar favorito, haciendo algo que te gusta.', prompt:'¿Qué monstruito se parece?'},
  {kicker:'Practica en calma', text:'Algo cambió de repente y no lo esperabas.', prompt:'¿Qué monstruito se parece?'},
  {kicker:'Practica en calma', text:'Estás descansando con algo suave cerca.', prompt:'¿Qué monstruito se parece?'},
  {kicker:'Practica en calma', text:'Tienes muchas cosas en la cabeza al mismo tiempo.', prompt:'¿Qué monstruito se parece?'},
  {kicker:'Ahora tú', text:'Piensa en tu cuerpo ahora mismo.', prompt:'¿Qué monstruito se parece a cómo estás ahora?'}
];

const FEEDBACK = {
  alto: {
    reflect: ['Gracias por avisar. Kiki tiene mucha energía. Está bien sentir así.', 'Kiki aparece cuando todo se siente intenso. Está bien notarlo.', 'Elegiste Kiki. Tu aviso es importante.'],
    help: ['Ayuda posible: hacer una pausa, ir a un rincón tranquilo o apretar una almohada (fuerte y luego suave).', 'Ayuda posible: respirar despacio, bajar el ruido o pedir espacio.', 'Ayuda posible: tomar agua y hacer una pausa corta.']
  },
  medio: {
    reflect: ['Gracias por avisar. Medi está en medio. Es válido sentirse así.', 'Medi aparece cuando las cosas se sienten cambiantes. Está bien.', 'Elegiste Medi. No hace falta saber todo ahora.'],
    help: ['Ayuda posible: hacer un paso pequeño (Primero / Después).', 'Ayuda posible: pedir ayuda o usar un temporizador de 3 minutos.', 'Ayuda posible: tomar agua y elegir solo el siguiente paso.']
  },
  calma: {
    reflect: ['Qué bonito notarlo. Bouba está en calma. Puedes quedarte así.', 'Elegiste Bouba. La calma también se puede notar.', 'Bouba está suave y tranquilo. Está bien seguir así.'],
    help: ['Puedes seguir con algo suave que te guste.', 'Puedes compartir tu calma o elegir una actividad tranquila.', 'Si quieres, guarda esta sensación para después.']
  }
};

let round = 0;
let picked = null;
let calm = true;
let paused = false;
let audioOn = false;
let ctx = null;
const $ = id => document.getElementById(id);

function ensureAudio(){ if(!ctx) ctx = new (window.AudioContext||window.webkitAudioContext)(); if(ctx.state==='suspended') ctx.resume(); }
function chime(freq=392){
  if(!audioOn || paused) return;
  try{
    ensureAudio();
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type='sine'; o.frequency.value=freq;
    const t = ctx.currentTime;
    g.gain.setValueAtTime(0.0001,t);
    g.gain.exponentialRampToValueAtTime(calm?0.06:0.1,t+0.04);
    g.gain.exponentialRampToValueAtTime(0.0001,t+(calm?0.7:0.4));
    o.connect(g).connect(ctx.destination); o.start(t); o.stop(t+(calm?0.75:0.45));
  }catch(e){}
}
function speak(text){
  if(!audioOn) return;
  if(!('speechSynthesis' in window)) return;
  try{ window.speechSynthesis.cancel(); const u=new SpeechSynthesisUtterance(text); u.lang='es-MX'; u.rate=0.92; window.speechSynthesis.speak(u);}catch(e){}
}

function render(){
  const r = ROUNDS[round];
  $('roundNum').textContent = String(round+1);
  $('roundTotal').textContent = String(ROUNDS.length);
  $('sceneKicker').textContent = r.kicker;
  $('sceneText').textContent = r.text;
  $('scenePrompt').textContent = r.prompt;
  $('resultText').textContent = 'Toca un monstruito para decir cómo se siente.';
  $('resultHelp').textContent = '';
  picked = null;
  document.querySelectorAll('.monster-btn').forEach(b=>b.classList.remove('selected'));
}

function pick(state){
  if(paused) return;
  picked = state;
  document.querySelectorAll('.monster-btn').forEach(b=>b.classList.toggle('selected', b.dataset.state===state));
  const f = FEEDBACK[state];
  const i = round % f.reflect.length;
  const msg = f.reflect[i];
  const help = f.help[i];
  $('resultText').textContent = msg;
  $('resultHelp').textContent = help;
  const freq = state==='calma' ? 392 : (state==='medio' ? 330 : 262);
  chime(freq);
  speak(msg + ' ' + help);
}

function nextRound(){
  if(paused) return;
  if(round < ROUNDS.length-1){
    round++;
    render();
    $('resultText').textContent = 'Nueva situación. Tómate tu tiempo.';
  } else {
    $('sceneKicker').textContent = 'Listo por ahora';
    $('sceneText').textContent = 'Practicamos notar cómo se siente el cuerpo.';
    $('scenePrompt').textContent = 'Puedes volver cuando quieras. No hay respuestas malas.';
    $('resultText').textContent = 'Gracias por practicar. Notar cómo te sientes ya es un paso importante.';
    $('resultHelp').textContent = 'Si ahora mismo sientes algo grande, está bien pedir ayuda a una persona de confianza.';
    document.querySelectorAll('.monster-btn').forEach(b=>b.classList.remove('selected'));
    chime(523.25);
  }
}

function showNow(){
  round = ROUNDS.length - 1;
  render();
  $('resultText').textContent = 'Mira adentro con calma. ¿Cuál monstruito se parece a cómo estás ahora?';
}

function resetGame(){
  round = 0; picked = null; paused = false;
  $('pauseBtn').textContent='⏸ Pausa'; $('pauseBtn').setAttribute('aria-pressed','false');
  render();
  $('resultText').textContent = 'Empezamos de nuevo, suave.';
}

$('pauseBtn').onclick = ()=>{ paused=!paused; $('pauseBtn').textContent=paused?'▶️ Seguir':'⏸ Pausa'; $('pauseBtn').setAttribute('aria-pressed',String(paused)); $('resultText').textContent = paused ? 'Pausa. Respira a tu ritmo.' : ' '; };
$('calmBtn').onclick = ()=>{ calm=!calm; $('calmBtn').textContent=calm?'🫧 Calma: ON':'🌈 Calma: OFF'; $('calmBtn').setAttribute('aria-pressed',String(calm)); $('modeLabel').textContent = calm ? 'Calma' : 'Activo'; };
$('audioBtn').onclick = ()=>{ audioOn=!audioOn; if(audioOn) ensureAudio(); $('audioBtn').textContent=audioOn?'🔊 Audio: ON':'🔇 Audio: OFF'; $('audioBtn').setAttribute('aria-pressed',String(audioOn)); if(audioOn) $('resultHelp').textContent='Audio encendido (suave).'; };
$('resetBtn').onclick = resetGame;

window.addEventListener('keydown', (e)=>{
  if(e.key==='1') pick('alto');
  if(e.key==='2') pick('medio');
  if(e.key==='3') pick('calma');
  if(e.key==='Enter' || e.key===' '){ const tag=(e.target.tagName||'').toLowerCase(); if(tag!=='button'){ e.preventDefault(); nextRound(); } }
  if(e.key.toLowerCase()==='p') $('pauseBtn').click();
});

render();
$('resultText').textContent = 'Mira la situación y elige el monstruito que se parece. No hay respuestas malas.';
