const EMOTIONS = [
  { id:'feliz', word:'FELIZ', emoji:'😊', hint:'Prueba sonreír suave, como si vieras algo que te gusta.', detectHint:'vi una sonrisa',
    match:(b)=>avg(b,['mouthSmileLeft','mouthSmileRight'])*0.75+avg(b,['cheekSquintLeft','cheekSquintRight'])*0.25 },
  { id:'sorprendido', word:'SORPRENDIDO', emoji:'😲', hint:'Abre un poco la boca y levanta las cejas, como "oh".', detectHint:'vi sorpresa',
    match:(b)=>avg(b,['jawOpen'])*0.3+avg(b,['browInnerUp'])*0.25+avg(b,['browOuterUpLeft','browOuterUpRight'])*0.2+avg(b,['eyeWideLeft','eyeWideRight'])*0.25 },
  { id:'enojado', word:'ENOJADO', emoji:'😠', hint:'Junta las cejas hacia abajo y aprieta un poquito los labios.', detectHint:'vi cejas juntas',
    match:(b)=>avg(b,['browDownLeft','browDownRight'])*0.55+avg(b,['mouthPressLeft','mouthPressRight'])*0.2+avg(b,['noseSneerLeft','noseSneerRight'])*0.15+avg(b,['jawForward'])*0.1 },
  { id:'triste', word:'TRISTE', emoji:'😢', hint:'Baja un poquito las comisuras de la boca y relaja la mirada.', detectHint:'vi una carita triste',
    match:(b)=>avg(b,['mouthFrownLeft','mouthFrownRight'])*0.6+avg(b,['browInnerUp'])*0.25+avg(b,['mouthLowerDownLeft','mouthLowerDownRight'])*0.15 },
  { id:'asustado', word:'ASUSTADO', emoji:'😨', hint:'Abre los ojos grandes y la boca un poquito, como susto suave.', detectHint:'vi ojos grandes',
    match:(b)=>avg(b,['eyeWideLeft','eyeWideRight'])*0.35+avg(b,['browInnerUp'])*0.2+avg(b,['browOuterUpLeft','browOuterUpRight'])*0.15+avg(b,['jawOpen'])*0.2+avg(b,['mouthStretchLeft','mouthStretchRight'])*0.1 },
  { id:'tranquilo', word:'TRANQUILO', emoji:'😌', hint:'Relaja la cara y respira suave. Una cara tranquila también es una emoción.', detectHint:'vi una cara tranquila',
    match:(b)=>{ const active=avg(b,['mouthSmileLeft','mouthSmileRight','jawOpen','browDownLeft','browDownRight','eyeWideLeft','eyeWideRight','mouthFrownLeft','mouthFrownRight','noseSneerLeft','noseSneerRight']); return Math.max(0,1-active*1.8); } }
];

const GAZE_TARGETS = [
  { id:'centro', word:'CENTRO', emoji:'🎯', hint:'Mira al centro, hacia el slime.', dir:'centro' },
  { id:'izquierda', word:'IZQUIERDA', emoji:'👈', hint:'Mueve los ojos o la cabeza suave hacia la izquierda.', dir:'izquierda' },
  { id:'derecha', word:'DERECHA', emoji:'👉', hint:'Mueve los ojos o la cabeza suave hacia la derecha.', dir:'derecha' },
  { id:'arriba', word:'ARRIBA', emoji:'👆', hint:'Mueve los ojos o la cabeza suave hacia arriba (como mirando al techo).', dir:'arriba' },
  { id:'abajo', word:'ABAJO', emoji:'👇', hint:'Mueve los ojos o la cabeza suave hacia abajo.', dir:'abajo' }
];

function avg(blendshapes, names){ let sum=0,count=0; for(const n of names){ const v=blendshapes.get(n); if(typeof v==='number'){sum+=v;count++;} } return count?sum/count:0; }

const state = {
  mode:'emociones', index:0, score:0, calm:true, paused:false, cameraOn:false, showPreview:true,
  done:false, detecting:false, modelReady:false, loadingModel:false, stream:null, landmarker:null,
  raf:0, lastVideoTime:-1, hold:0, lastLabel:'cámara apagada', locked:false, voiceOn:false, voices:[]
};

const $ = (id)=>document.getElementById(id);
const video = $('video');
const overlay = $('overlay');
const overlayCtx = overlay.getContext('2d');

function items(){ return state.mode==='mirada' ? GAZE_TARGETS : EMOTIONS; }
function current(){ return items()[state.index]; }

function loadVoices(){ state.voices = window.speechSynthesis ? window.speechSynthesis.getVoices() : []; }
loadVoices(); if(window.speechSynthesis) window.speechSynthesis.onvoiceschanged = loadVoices;
function speak(text){
  if(!state.voiceOn || !window.speechSynthesis) return;
  window.speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.lang='es-MX'; u.rate=0.85; u.pitch=1.1;
  const v = state.voices.find(v=>v.lang && v.lang.startsWith('es'));
  if(v) u.voice = v;
  window.speechSynthesis.speak(u);
}

function setFeedback(text, good){ const el=$('feedback'); el.textContent=text; el.className='feedback'+(good?' good':''); }

function renderTarget(){
  const e = current();
  $('targetEmoji').textContent = e.emoji;
  $('targetWord').textContent = e.word;
  $('targetHint').textContent = e.hint;
  $('roundNum').textContent = String(state.index + 1);
  $('roundTotal').textContent = String(items().length);
  $('scoreNum').textContent = String(state.score);
  $('meterFill').style.width = '0%';
  state.hold = 0;
  state.locked = false;
  document.querySelector('.card-kicker').textContent = state.mode==='mirada' ? 'Sigue al slime con la mirada' : 'Imita esta emoción';
  try {
    if(window.SlimeRewards){
      const char = SlimeRewards.getCharacter();
      const phase = SlimeRewards.getPhaseInfo().key;
      $('targetSlime').src = `../slime-evolution/sprites/${char}_${phase}.webp`;
    }
  } catch(_){ $('targetSlime').src = '../slime-evolution/sprites/minizanahoria_phase1.webp'; }
  if(state.mode==='mirada') speak(`Mira hacia ${e.word.toLowerCase()}`);
  else speak(e.word.toLowerCase());
}

function awardSmall(){ try { if(window.SlimeRewards) SlimeRewards.awardPoints(1,'Mímica Mágica'); } catch(_){} }

function finish(){
  if(state.done) return;
  state.done = true; state.locked = true;
  $('targetEmoji').textContent='🌟';
  $('targetWord').textContent='¡LO LOGRASTE!';
  $('targetHint').textContent = state.mode==='mirada'
    ? 'Completaste el juego de mirada. Seguir con los ojos también se practica jugando.'
    : 'Practicaste todas las emociones. Cada cara que intentas te ayuda a conocerlas mejor.';
  setFeedback(`Completaste Mímica Mágica. Logros: ${state.score}. +5 puntos para tu Slime.`, true);
  speak('Lo lograste');
  try { if(window.SlimeRewards) SlimeRewards.awardPoints(5,'Mímica Mágica completada'); } catch(_){ }
}

function advanceAfterSuccess(msg){
  if(state.locked || state.done) return;
  state.locked = true;
  state.score += 1;
  $('scoreNum').textContent = String(state.score);
  setFeedback(msg, true);
  awardSmall();
  const delay = state.calm ? 1400 : 800;
  setTimeout(()=>{
    if(state.done) return;
    if(state.index < items().length - 1){ state.index += 1; renderTarget(); setFeedback('Nueva ronda. A tu ritmo.'); }
    else finish();
  }, delay);
}

function manualTry(){
  if(state.paused || state.done || state.locked) return;
  advanceAfterSuccess('Bien hecho. Practicar también cuenta.');
}

function skip(){
  if(state.paused || state.done || state.locked) return;
  state.hold = 0;
  if(state.index < items().length - 1){ state.index += 1; renderTarget(); setFeedback('Saltamos a otra. Está bien cambiar.'); }
  else finish();
}

function giveHint(){
  const e = current();
  if(state.mode==='mirada') { setFeedback(`${e.hint} No hace falta mirar fijo mucho tiempo, solo un momento.`); speak(e.hint); return; }
  const extra = {feliz:'Tip: sube un poquito las comisuras de los labios.', sorprendido:'Tip: abre un poco la boca y levanta las cejas.', enojado:'Tip: junta las cejas hacia abajo.', triste:'Tip: baja un poquito las esquinas de la boca.', asustado:'Tip: abre los ojos un poco más.', tranquilo:'Tip: suelta la cara y respira lento.'}[e.id] || '';
  setFeedback(`${e.hint} ${extra}`);
  speak(e.hint);
}

async function ensureModel(){
  if(state.modelReady || state.loadingModel) return state.modelReady;
  state.loadingModel = true;
  $('camStatus').textContent = 'cargando...';
  setFeedback('Cargando el detector de caras (solo la primera vez). La imagen nunca sale de tu dispositivo.');
  try {
    const vision = await import('https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14/vision_bundle.mjs');
    const fileset = await vision.FilesetResolver.forVisionTasks('https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14/wasm');
    state.landmarker = await vision.FaceLandmarker.createFromOptions(fileset, {
      baseOptions: {
        modelAssetPath: 'https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task',
        delegate: 'GPU'
      },
      runningMode:'VIDEO', numFaces:1, outputFaceBlendshapes:true, outputFacialTransformationMatrixes:false
    });
    state.modelReady = true;
    $('camStatus').textContent = state.cameraOn ? 'lista' : 'apagada';
    setFeedback('Detector listo. Cuando quieras, empieza.');
    return true;
  } catch(err){
    console.warn('No se pudo cargar MediaPipe:', err);
    $('camStatus').textContent = 'sin detector';
    setFeedback('No se pudo cargar el detector automático. No pasa nada: puedes jugar en modo manual con "Lo intenté".');
    return false;
  } finally { state.loadingModel = false; }
}

async function startCamera(){
  try {
    setFeedback('Pidiendo permiso de cámara. Solo se usa aquí, en tu dispositivo.');
    const stream = await navigator.mediaDevices.getUserMedia({ video:{ facingMode:'user', width:{ideal:640}, height:{ideal:480} }, audio:false });
    state.stream = stream; video.srcObject = stream; await video.play();
    resizeOverlay();
    $('videoWrap').classList.add('has-video');
    if(!state.showPreview) { $('videoWrap').classList.remove('has-video'); $('videoWrap').classList.add('hide-preview'); }
    state.cameraOn = true;
    $('camBtn').textContent='Cámara: ON'; $('camBtn').setAttribute('aria-pressed','true');
    $('camStatus').textContent='encendida'; $('detectValue').textContent='buscando cara...';
    const ok = await ensureModel();
    if(ok){ $('camStatus').textContent='lista'; startDetectLoop(); }
  } catch(err){
    console.warn('Camara no disponible:', err);
    $('camStatus').textContent='no disponible';
    setFeedback('No se pudo usar la cámara. Está bien: puedes jugar en modo manual con "Lo intenté".');
    stopCamera();
  }
}

function stopCamera(){
  state.cameraOn=false; state.detecting=false;
  if(state.raf){ cancelAnimationFrame(state.raf); state.raf=0; }
  if(state.stream){ state.stream.getTracks().forEach(t=>t.stop()); state.stream=null; }
  video.srcObject=null; overlayCtx.clearRect(0,0,overlay.width,overlay.height);
  $('videoWrap').classList.remove('has-video','hide-preview');
  $('camBtn').textContent='Cámara: OFF'; $('camBtn').setAttribute('aria-pressed','false');
  if(!state.loadingModel) $('camStatus').textContent='apagada';
  $('detectValue').textContent='cámara apagada'; $('meterFill').style.width='0%'; state.hold=0;
}

function resizeOverlay(){
  const w = video.videoWidth || 640; const h = video.videoHeight || 480;
  if(overlay.width!==w || overlay.height!==h){ overlay.width=w; overlay.height=h; }
}

function gazeDirection(landmarks){
  // Iris + head position fallback. Eyes-small friendly: head pitch/yaw are primary for up/down/left/right, iris refines when available.
  if(!landmarks || landmarks.length < 10) return null;
  const L = landmarks;
  // head yaw: nose tip (1) relative to face left/right (234, 454)
  const yaw = ratio(L[1].x, L[234].x, L[454].x); // ~0.5 center
  // head pitch: nose tip relative to forehead (10) and chin (152)
  const pitch = ratio(L[1].y, L[10].y, L[152].y); // smaller = higher up

  // iris if available
  let mx = 0.5, ry = 0.5, hasIris = false;
  if(landmarks.length >= 474 && L[468] && L[473]){
    const leftRatioX = ratio(L[468].x, L[33].x, L[133].x);
    const rightRatioX = ratio(L[473].x, L[362].x, L[263].x);
    const leftRatioY = ratio(L[468].y, L[159].y, L[145].y);
    const rightRatioY = ratio(L[473].y, L[386].y, L[374].y);
    const rx = (leftRatioX + rightRatioX) / 2;
    ry = (leftRatioY + rightRatioY) / 2;
    mx = 1 - rx; // mirror for user's perspective
    hasIris = true;
  }

  // mirrored yaw for user perspective
  const myaw = 1 - yaw;
  let dir = 'centro';

  // horizontal: combine head yaw and iris (forgiving)
  const leftScore = (myaw < 0.43 ? (0.43 - myaw) * 4 : 0) + (hasIris && mx < 0.40 ? (0.40 - mx) * 3 : 0);
  const rightScore = (myaw > 0.57 ? (myaw - 0.57) * 4 : 0) + (hasIris && mx > 0.60 ? (mx - 0.60) * 3 : 0);
  // vertical: head pitch primary (works even with small eyes), iris secondary.
  // "arriba" needs deliberate head/eye lift to avoid false positives.
  const upScore = (pitch < 0.40 ? (0.40 - pitch) * 5 : 0) + (hasIris && ry < 0.38 ? (0.38 - ry) * 2.5 : 0);
  const downScore = (pitch > 0.60 ? (pitch - 0.60) * 5 : 0) + (hasIris && ry > 0.62 ? (ry - 0.62) * 2 : 0);

  const scores = { izquierda:leftScore, derecha:rightScore, arriba:upScore, abajo:downScore };
  let bestDir = 'centro'; let bestVal = 0.18; // higher threshold = more stable center
  for(const [k,v] of Object.entries(scores)){ if(v > bestVal){ bestVal = v; bestDir = k; } }
  dir = bestDir;
  return {dir, rx:mx, ry, yaw:myaw, pitch};
}
function ratio(v, a, b){ const d = (b-a); if(Math.abs(d) < 0.0001) return 0.5; return (v-a)/d; }

function startDetectLoop(){
  if(state.detecting) return;
  state.detecting = true;
  const loop = ()=>{
    if(!state.detecting || !state.cameraOn) return;
    state.raf = requestAnimationFrame(loop);
    if(state.paused || state.done || state.locked || !state.landmarker || video.readyState < 2) return;
    if(video.currentTime === state.lastVideoTime) return;
    state.lastVideoTime = video.currentTime;
    resizeOverlay();
    let result;
    try { result = state.landmarker.detectForVideo(video, performance.now()); } catch(err){ console.warn('detect error', err); return; }
    overlayCtx.clearRect(0,0,overlay.width,overlay.height);

    const faceLandmarks = result && result.faceLandmarks && result.faceLandmarks[0];
    const blendshapes = result && result.faceBlendshapes && result.faceBlendshapes[0] && result.faceBlendshapes[0].categories;
    if(!faceLandmarks && !blendshapes){
      $('detectValue').textContent = 'no veo una cara (está bien)';
      $('meterFill').style.width = '0%';
      state.hold = Math.max(0, state.hold - 0.5);
      return;
    }

    if(state.mode === 'mirada'){
      const g = gazeDirection(faceLandmarks);
      if(!g){ $('detectValue').textContent='buscando ojos...'; state.hold=Math.max(0,state.hold-0.5); return; }
      const target = current();
      $('detectValue').textContent = `mirando ${g.dir}`;
      const match = g.dir === target.dir;
      const needed = state.calm ? 8 : 5;
      if(match) state.hold += 1; else state.hold = Math.max(0, state.hold - 0.5);
      const pct = Math.max(5, Math.min(100, Math.round((state.hold / needed) * 100)));
      $('meterFill').style.width = pct + '%';
      if(state.hold >= needed){
        state.hold = 0;
        advanceAfterSuccess(`¡Sí! Miraste ${target.word.toLowerCase()}. +1 punto.`);
      }
      return;
    }

    // emotions mode
    if(!blendshapes){ $('detectValue').textContent='cara detectada'; state.hold=Math.max(0,state.hold-0.5); return; }
    const map = new Map();
    for(const c of blendshapes) map.set(c.categoryName, c.score);

    let best = {id:'neutral', score:0, label:'cara relajada'};
    for(const e of EMOTIONS){ const s=e.match(map); if(s>best.score) best={id:e.id, score:s, label:e.word.toLowerCase()}; }
    const target = current();
    const targetScore = target.match(map);
    const pct = Math.max(0, Math.min(100, Math.round(targetScore * 160)));
    $('meterFill').style.width = pct + '%';
    const label = best.score > 0.25 ? best.label : 'cara relajada';
    if(label !== state.lastLabel){ $('detectValue').textContent = label; state.lastLabel = label; }

    const threshold = target.id === 'tranquilo' ? 0.55 : (target.id === 'sorprendido' || target.id === 'asustado' ? 0.34 : 0.36);
    const isMatch = targetScore >= threshold && (target.id === 'tranquilo' ? true : (best.id === target.id || targetScore >= threshold + 0.08));
    if(isMatch) state.hold += 1; else state.hold = Math.max(0, state.hold - 1);
    const needed = state.calm ? 7 : 4;
    if(state.hold >= needed){
      state.hold = 0;
      advanceAfterSuccess(`¡Sí! ${target.detectHint}. +1 punto.`);
    }
  };
  state.raf = requestAnimationFrame(loop);
}

function toggleCamera(){ if(state.cameraOn){ stopCamera(); setFeedback('Cámara apagada. Puedes seguir en modo manual.'); } else { startCamera(); } }
function togglePreview(){
  state.showPreview = !state.showPreview;
  $('previewBtn').textContent = state.showPreview ? 'Mi espejo: ON' : 'Mi espejo: OFF';
  $('previewBtn').setAttribute('aria-pressed', String(state.showPreview));
  if(!state.cameraOn) return;
  if(state.showPreview){ $('videoWrap').classList.add('has-video'); $('videoWrap').classList.remove('hide-preview'); }
  else { $('videoWrap').classList.remove('has-video'); $('videoWrap').classList.add('hide-preview'); }
}
function togglePause(){
  state.paused = !state.paused;
  $('pauseBtn').textContent = state.paused ? 'Seguir' : 'Pausa';
  $('pauseBtn').setAttribute('aria-pressed', String(state.paused));
  setFeedback(state.paused ? 'Pausa. Respira a tu ritmo.' : 'Listo cuando tú quieras.');
}
function toggleCalm(){ state.calm = !state.calm; $('calmBtn').textContent = state.calm ? 'Calma: ON' : 'Calma: OFF'; $('calmBtn').setAttribute('aria-pressed', String(state.calm)); }
function toggleVoice(){
  state.voiceOn = !state.voiceOn;
  $('voiceBtn').textContent = state.voiceOn ? 'Voz: ON' : 'Voz: OFF';
  $('voiceBtn').setAttribute('aria-pressed', String(state.voiceOn));
  if(state.voiceOn){ loadVoices(); speak('Voz activada'); setFeedback('Voz activada. Te diré la emoción.'); }
  else { if(window.speechSynthesis) window.speechSynthesis.cancel(); setFeedback('Voz apagada.'); }
}
function toggleMode(){
  if(state.locked) return;
  state.mode = state.mode === 'emociones' ? 'mirada' : 'emociones';
  state.index = 0; state.done = false; state.hold = 0; state.locked = false;
  $('modeBtn').textContent = state.mode === 'emociones' ? 'Modo: Emociones' : 'Modo: Mirada';
  $('modeBtn').setAttribute('aria-pressed', String(state.mode === 'mirada'));
  renderTarget();
  setFeedback(state.mode==='mirada'
    ? 'Modo mirada: sigue al slime con los ojos. Es un juego suave, no hace falta mirar fijo.'
    : 'Modo emociones: imita la cara que muestra el slime.');
}

$('camBtn').addEventListener('click', toggleCamera);
$('previewBtn').addEventListener('click', togglePreview);
$('pauseBtn').addEventListener('click', togglePause);
$('calmBtn').addEventListener('click', toggleCalm);
$('voiceBtn').addEventListener('click', toggleVoice);
$('modeBtn').addEventListener('click', toggleMode);
$('skipBtn').addEventListener('click', skip);
$('hintBtn').addEventListener('click', giveHint);
$('tryBtn').addEventListener('click', manualTry);

window.addEventListener('keydown', (e)=>{
  if(e.target && (e.target.tagName==='INPUT' || e.target.tagName==='TEXTAREA')) return;
  const k = e.key.toLowerCase();
  if(e.key==='Enter' || e.key===' '){ e.preventDefault(); manualTry(); }
  if(k==='s') skip();
  if(k==='p') togglePause();
  if(k==='c') toggleCamera();
  if(k==='h') giveHint();
  if(k==='v') toggleVoice();
  if(k==='m') toggleMode();
});
window.addEventListener('beforeunload', stopCamera);
window.addEventListener('resize', resizeOverlay);

renderTarget();
setFeedback('Elige un modo y cuando quieras enciende cámara o voz. También puedes usar "Lo intenté".');
