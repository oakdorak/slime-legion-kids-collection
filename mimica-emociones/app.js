const EMOTIONS = [
  {
    id: 'feliz',
    word: 'FELIZ',
    emoji: '😊',
    hint: 'Prueba sonreír suave, como si vieras algo que te gusta.',
    detectHint: 'vi una sonrisa',
    match: (b) => avg(b, ['mouthSmileLeft', 'mouthSmileRight']) * 0.8 + avg(b, ['cheekSquintLeft', 'cheekSquintRight']) * 0.2
  },
  {
    id: 'sorprendido',
    word: 'SORPRENDIDO',
    emoji: '😲',
    hint: 'Abre un poco la boca y levanta las cejas, como "¡oh!".',
    detectHint: 'vi sorpresa',
    match: (b) => avg(b, ['jawOpen']) * 0.35 + avg(b, ['browInnerUp']) * 0.25 + avg(b, ['browOuterUpLeft', 'browOuterUpRight']) * 0.2 + avg(b, ['eyeWideLeft', 'eyeWideRight']) * 0.2
  },
  {
    id: 'enojado',
    word: 'ENOJADO',
    emoji: '😠',
    hint: 'Junta las cejas hacia abajo y aprieta un poquito los labios.',
    detectHint: 'vi cejas juntas',
    match: (b) => avg(b, ['browDownLeft', 'browDownRight']) * 0.55 + avg(b, ['mouthPressLeft', 'mouthPressRight']) * 0.2 + avg(b, ['noseSneerLeft', 'noseSneerRight']) * 0.15 + avg(b, ['jawForward']) * 0.1
  },
  {
    id: 'triste',
    word: 'TRISTE',
    emoji: '😢',
    hint: 'Baja un poquito las comisuras de la boca y relaja la mirada.',
    detectHint: 'vi una carita triste',
    match: (b) => avg(b, ['mouthFrownLeft', 'mouthFrownRight']) * 0.6 + avg(b, ['browInnerUp']) * 0.25 + avg(b, ['mouthLowerDownLeft', 'mouthLowerDownRight']) * 0.15
  },
  {
    id: 'asustado',
    word: 'ASUSTADO',
    emoji: '😨',
    hint: 'Abre los ojos grandes y la boca un poquito, como susto suave.',
    detectHint: 'vi ojos grandes',
    match: (b) => avg(b, ['eyeWideLeft', 'eyeWideRight']) * 0.35 + avg(b, ['browInnerUp']) * 0.2 + avg(b, ['browOuterUpLeft', 'browOuterUpRight']) * 0.15 + avg(b, ['jawOpen']) * 0.2 + avg(b, ['mouthStretchLeft', 'mouthStretchRight']) * 0.1
  },
  {
    id: 'tranquilo',
    word: 'TRANQUILO',
    emoji: '😌',
    hint: 'Relaja la cara y respira suave. Una cara tranquila también es una emoción.',
    detectHint: 'vi una cara tranquila',
    match: (b) => {
      // calm = low activation across strong expressions
      const active = avg(b, ['mouthSmileLeft','mouthSmileRight','jawOpen','browDownLeft','browDownRight','eyeWideLeft','eyeWideRight','mouthFrownLeft','mouthFrownRight','noseSneerLeft','noseSneerRight']);
      return Math.max(0, 1 - active * 1.8);
    }
  }
];

function avg(blendshapes, names) {
  let sum = 0;
  let count = 0;
  for (const n of names) {
    const v = blendshapes.get(n);
    if (typeof v === 'number') { sum += v; count++; }
  }
  return count ? sum / count : 0;
}

const state = {
  index: 0,
  score: 0,
  calm: true,
  paused: false,
  cameraOn: false,
  showPreview: true,
  done: false,
  detecting: false,
  modelReady: false,
  loadingModel: false,
  stream: null,
  landmarker: null,
  raf: 0,
  lastVideoTime: -1,
  hold: 0,
  lastLabel: 'cámara apagada'
};

const $ = (id) => document.getElementById(id);
const video = $('video');
const overlay = $('overlay');
const overlayCtx = overlay.getContext('2d');

function current() { return EMOTIONS[state.index]; }

function setFeedback(text, good) {
  const el = $('feedback');
  el.textContent = text;
  el.className = 'feedback' + (good ? ' good' : '');
}

function renderTarget() {
  const e = current();
  $('targetEmoji').textContent = e.emoji;
  $('targetWord').textContent = e.word;
  $('targetHint').textContent = e.hint;
  $('roundNum').textContent = String(state.index + 1);
  $('roundTotal').textContent = String(EMOTIONS.length);
  $('scoreNum').textContent = String(state.score);
  $('meterFill').style.width = '0%';
  state.hold = 0;
  // use slime sprite based on current character; fallback to minizanahoria
  try {
    if (window.SlimeRewards) {
      const char = SlimeRewards.getCharacter();
      const phase = SlimeRewards.getPhaseInfo().key;
      $('targetSlime').src = `../slime-evolution/sprites/${char}_${phase}.webp`;
    }
  } catch (_) {
    $('targetSlime').src = '../slime-evolution/sprites/minizanahoria_phase1.webp';
  }
}

function nextEmotion(manual) {
  if (state.done) return;
  if (manual) {
    state.score += 1;
    $('scoreNum').textContent = String(state.score);
    setFeedback('Bien hecho. Practicar también cuenta.', true);
    awardSmall();
  }
  if (state.index < EMOTIONS.length - 1) {
    state.index += 1;
    const delay = manual ? (state.calm ? 900 : 450) : 0;
    setTimeout(() => {
      renderTarget();
      if (manual) setFeedback('Nueva emoción. A tu ritmo.');
    }, delay);
  } else {
    finish();
  }
}

function awardSmall() {
  try { if (window.SlimeRewards) SlimeRewards.awardPoints(1, 'Mímica Mágica'); } catch (_) {}
}

function finish() {
  if (state.done) return;
  state.done = true;
  $('targetEmoji').textContent = '🌟';
  $('targetWord').textContent = '¡LO LOGRASTE!';
  $('targetHint').textContent = 'Practicaste todas las emociones. Cada cara que intentas te ayuda a conocerlas mejor.';
  setFeedback(`Completaste Mímica Mágica. Logros: ${state.score}. +5 puntos para tu Slime.`, true);
  try { if (window.SlimeRewards) SlimeRewards.awardPoints(5, 'Mímica Mágica completada'); } catch (_) {}
}

async function ensureModel() {
  if (state.modelReady || state.loadingModel) return state.modelReady;
  state.loadingModel = true;
  $('camStatus').textContent = 'cargando...';
  setFeedback('Cargando el detector de caras (solo la primera vez). La imagen nunca sale de tu dispositivo.');
  try {
    const vision = await import('https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14/vision_bundle.mjs');
    const fileset = await vision.FilesetResolver.forVisionTasks(
      'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14/wasm'
    );
    state.landmarker = await vision.FaceLandmarker.createFromOptions(fileset, {
      baseOptions: {
        modelAssetPath: 'https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task',
        delegate: 'GPU'
      },
      runningMode: 'VIDEO',
      numFaces: 1,
      outputFaceBlendshapes: true,
      outputFacialTransformationMatrixes: false
    });
    state.modelReady = true;
    $('camStatus').textContent = state.cameraOn ? 'lista' : 'apagada';
    setFeedback('Detector listo. Cuando quieras, imita la emoción.');
    return true;
  } catch (err) {
    console.warn('No se pudo cargar MediaPipe:', err);
    $('camStatus').textContent = 'sin detector';
    setFeedback('No se pudo cargar el detector automático. No pasa nada: puedes jugar en modo manual con "Lo intenté".');
    return false;
  } finally {
    state.loadingModel = false;
  }
}

async function startCamera() {
  try {
    setFeedback('Pidiendo permiso de cámara. Solo se usa aquí, en tu dispositivo.');
    const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user', width: { ideal: 640 }, height: { ideal: 480 } }, audio: false });
    state.stream = stream;
    video.srcObject = stream;
    await video.play();
    resizeOverlay();
    $('videoWrap').classList.add('has-video');
    if (!state.showPreview) $('videoWrap').classList.add('hide-preview');
    state.cameraOn = true;
    $('camBtn').textContent = 'Cámara: ON';
    $('camBtn').setAttribute('aria-pressed', 'true');
    $('camStatus').textContent = 'encendida';
    $('detectValue').textContent = 'buscando cara...';
    const ok = await ensureModel();
    if (ok) {
      $('camStatus').textContent = 'lista';
      startDetectLoop();
    }
  } catch (err) {
    console.warn('Camara no disponible:', err);
    $('camStatus').textContent = 'no disponible';
    setFeedback('No se pudo usar la cámara. Está bien: puedes jugar en modo manual con "Lo intenté".');
    stopCamera();
  }
}

function stopCamera() {
  state.cameraOn = false;
  state.detecting = false;
  if (state.raf) { cancelAnimationFrame(state.raf); state.raf = 0; }
  if (state.stream) {
    state.stream.getTracks().forEach(t => t.stop());
    state.stream = null;
  }
  video.srcObject = null;
  overlayCtx.clearRect(0, 0, overlay.width, overlay.height);
  $('videoWrap').classList.remove('has-video');
  $('camBtn').textContent = 'Cámara: OFF';
  $('camBtn').setAttribute('aria-pressed', 'false');
  if (!state.loadingModel) $('camStatus').textContent = 'apagada';
  $('detectValue').textContent = 'cámara apagada';
  $('meterFill').style.width = '0%';
  state.hold = 0;
}

function resizeOverlay() {
  const w = video.videoWidth || 640;
  const h = video.videoHeight || 480;
  if (overlay.width !== w || overlay.height !== h) {
    overlay.width = w;
    overlay.height = h;
  }
}

function startDetectLoop() {
  if (state.detecting) return;
  state.detecting = true;
  const loop = () => {
    if (!state.detecting || !state.cameraOn) return;
    state.raf = requestAnimationFrame(loop);
    if (state.paused || state.done || !state.landmarker || video.readyState < 2) return;
    const now = performance.now();
    if (video.currentTime === state.lastVideoTime) return;
    state.lastVideoTime = video.currentTime;
    resizeOverlay();
    let result;
    try {
      result = state.landmarker.detectForVideo(video, now);
    } catch (err) {
      console.warn('detect error', err);
      return;
    }
    overlayCtx.clearRect(0, 0, overlay.width, overlay.height);
    const blendshapes = result && result.faceBlendshapes && result.faceBlendshapes[0] && result.faceBlendshapes[0].categories;
    if (!blendshapes) {
      $('detectValue').textContent = 'no veo una cara (está bien)';
      $('meterFill').style.width = '0%';
      state.hold = Math.max(0, state.hold - 0.5);
      return;
    }
    const map = new Map();
    for (const c of blendshapes) map.set(c.categoryName, c.score);

    // pick best emotion for feedback (gentle, not judgmental)
    let best = { id: 'neutral', score: 0 };
    for (const e of EMOTIONS) {
      const s = e.match(map);
      if (s > best.score) best = { id: e.id, score: s, label: e.word };
    }
    const target = current();
    const targetScore = target.match(map);
    const pct = Math.max(0, Math.min(100, Math.round(targetScore * 140)));
    $('meterFill').style.width = pct + '%';

    // show a gentle label
    const label = best.score > 0.28 ? best.label : 'cara relajada';
    if (label !== state.lastLabel) {
      $('detectValue').textContent = label.toLowerCase();
      state.lastLabel = label;
    }

    // match threshold: easier for calm mode, sustained a bit
    const threshold = target.id === 'tranquilo' ? 0.62 : 0.42;
    if (targetScore >= threshold && best.id === target.id) {
      state.hold += 1;
    } else if (target.id === 'tranquilo' && targetScore >= threshold) {
      state.hold += 1;
    } else {
      state.hold = Math.max(0, state.hold - 1);
    }

    const needed = state.calm ? 8 : 5;
    if (state.hold >= needed) {
      state.hold = 0;
      celebrateMatch();
    }
  };
  state.raf = requestAnimationFrame(loop);
}

function celebrateMatch() {
  if (state.done) return;
  const e = current();
  state.score += 1;
  $('scoreNum').textContent = String(state.score);
  setFeedback(`¡Sí! ${e.detectHint}. +1 punto.`, true);
  awardSmall();
  // advance
  state.hold = 0;
  $('meterFill').style.width = '100%';
  const delay = state.calm ? 1600 : 900;
  setTimeout(() => {
    if (state.done) return;
    if (state.index < EMOTIONS.length - 1) {
      state.index += 1;
      renderTarget();
      setFeedback('Nueva emoción. A tu ritmo.');
    } else {
      finish();
    }
  }, delay);
}

function toggleCamera() {
  if (state.cameraOn) { stopCamera(); setFeedback('Cámara apagada. Puedes seguir en modo manual.'); }
  else { startCamera(); }
}

function togglePreview() {
  state.showPreview = !state.showPreview;
  $('previewBtn').textContent = state.showPreview ? 'Mi espejo: ON' : 'Mi espejo: OFF';
  $('previewBtn').setAttribute('aria-pressed', String(state.showPreview));
  $('videoWrap').classList.toggle('hide-preview', !state.showPreview && state.cameraOn);
  // keep placeholder logic sane
  if (!state.showPreview && state.cameraOn) {
    $('videoWrap').classList.remove('has-video');
    $('videoWrap').classList.add('hide-preview');
  } else if (state.showPreview && state.cameraOn) {
    $('videoWrap').classList.add('has-video');
    $('videoWrap').classList.remove('hide-preview');
  }
}

function togglePause() {
  state.paused = !state.paused;
  $('pauseBtn').textContent = state.paused ? 'Seguir' : 'Pausa';
  $('pauseBtn').setAttribute('aria-pressed', String(state.paused));
  setFeedback(state.paused ? 'Pausa. Respira a tu ritmo.' : 'Listo cuando tú quieras.');
}

function toggleCalm() {
  state.calm = !state.calm;
  $('calmBtn').textContent = state.calm ? 'Calma: ON' : 'Calma: OFF';
  $('calmBtn').setAttribute('aria-pressed', String(state.calm));
}

function skip() {
  if (state.done) return;
  state.hold = 0;
  if (state.index < EMOTIONS.length - 1) {
    state.index += 1;
    renderTarget();
    setFeedback('Saltamos a otra emoción. Está bien cambiar.');
  } else {
    finish();
  }
}

function giveHint() {
  const e = current();
  const extra = {
    feliz: 'Tip: sube un poquito las comisuras de los labios.',
    sorprendido: 'Tip: abre un poco la boca y levanta las cejas.',
    enojado: 'Tip: junta las cejas hacia abajo.',
    triste: 'Tip: baja un poquito las esquinas de la boca.',
    asustado: 'Tip: abre los ojos un poco más.',
    tranquilo: 'Tip: suelta la cara y respira lento.'
  }[e.id] || '';
  setFeedback(`${e.hint} ${extra}`);
}

function manualTry() {
  if (state.paused || state.done) return;
  nextEmotion(true);
}

// Wire up
$('camBtn').addEventListener('click', toggleCamera);
$('previewBtn').addEventListener('click', togglePreview);
$('pauseBtn').addEventListener('click', togglePause);
$('calmBtn').addEventListener('click', toggleCalm);
$('skipBtn').addEventListener('click', skip);
$('hintBtn').addEventListener('click', giveHint);
$('tryBtn').addEventListener('click', manualTry);

window.addEventListener('keydown', (e) => {
  if (e.target && (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA')) return;
  if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); manualTry(); }
  if (e.key.toLowerCase() === 's') skip();
  if (e.key.toLowerCase() === 'p') togglePause();
  if (e.key.toLowerCase() === 'c') toggleCamera();
  if (e.key.toLowerCase() === 'h') giveHint();
});

window.addEventListener('beforeunload', stopCamera);
window.addEventListener('resize', resizeOverlay);

renderTarget();
setFeedback('Cuando quieras, enciende la cámara o solo imita la emoción y pulsa "Lo intenté".');
