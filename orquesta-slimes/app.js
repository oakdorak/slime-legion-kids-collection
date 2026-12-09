
const NOTES=[
 {n:'Do',f:261.63,emoji:'🫧',type:'bouba',c:'#7fc4f0'},
 {n:'Re',f:293.66,emoji:'🟣',type:'bouba',c:'#896ab0'},
 {n:'Mi',f:329.63,emoji:'💙',type:'bouba',c:'#3a86d8'},
 {n:'Fa#',f:370.00,emoji:'✨',type:'kiki',c:'#ffd23f'},
 {n:'Sol',f:392.00,emoji:'🌟',type:'kiki',c:'#f6a723'},
 {n:'La',f:440.00,emoji:'🔶',type:'kiki',c:'#e2585e'},
 {n:'Si',f:493.88,emoji:'🫧',type:'bouba',c:'#bde6ff'}
];
let audioOn=false, calm=true, paused=false, ctx=null, count=0, seq=0, trail=[];
const $=id=>document.getElementById(id);
function ensureAudio(){ if(!ctx) ctx=new (window.AudioContext||window.webkitAudioContext)(); if(ctx.state==='suspended') ctx.resume(); }
function play(freq){ if(!audioOn||paused) return; ensureAudio(); const o=ctx.createOscillator(); const g=ctx.createGain(); o.type='sine'; o.frequency.value=freq; const now=ctx.currentTime; g.gain.setValueAtTime(0.0001,now); g.gain.exponentialRampToValueAtTime(calm?0.08:0.12, now+0.03); g.gain.exponentialRampToValueAtTime(0.0001, now+(calm?0.6:0.35)); o.connect(g).connect(ctx.destination); o.start(now); o.stop(now+(calm?0.65:0.4)); }
function renderPads(){ const p=$('pads'); p.innerHTML=''; NOTES.forEach((note,i)=>{ const b=document.createElement('button'); b.className='pad '+note.type; b.innerHTML=`<div class="emoji">${note.emoji}</div><div class="note">${note.n}</div><div>${note.type==='kiki'?'Kiki':'Bouba'}</div>`; b.onclick=()=>hit(i,b); p.appendChild(b); }); }
function hit(i,btn){ if(paused) return; const note=NOTES[i]; play(note.f); count++; trail.push(note.n); if(trail.length>8) trail.shift(); $('count').textContent=count; $('trail').innerHTML=trail.map(n=>`<span class="dot">${n}</span>`).join(''); $('feedback').textContent=`Sonó ${note.n} (${note.type}).`; if(btn){ btn.classList.add('active'); setTimeout(()=>btn.classList.remove('active'),180);} if(count>0 && count%5===0){ seq++; $('seq').textContent=seq; $('feedback').textContent='¡Secuencia descubierta! +3 puntos para tu Slime.'; try{ if(window.SlimeRewards){ SlimeRewards.awardPoints(3,'Orquesta de Slimes'); } }catch(e){} }
}
$('audioBtn').onclick=async()=>{ audioOn=!audioOn; if(audioOn) ensureAudio(); $('audioBtn').textContent=audioOn?'🔊 Audio: ON':'🔇 Audio: OFF'; $('audioBtn').setAttribute('aria-pressed',String(audioOn)); $('audioState').textContent=audioOn?'encendido':'apagado'; $('feedback').textContent=audioOn?'Audio activo. Toca un slime.':'Audio apagado.'; };
$('calmBtn').onclick=()=>{ calm=!calm; $('calmBtn').textContent=calm?'🫧 Calma: ON':'🌈 Calma: OFF'; $('calmBtn').setAttribute('aria-pressed',String(calm)); };
$('pauseBtn').onclick=()=>{ paused=!paused; $('pauseBtn').textContent=paused?'▶️ Seguir':'⏸ Pausa'; $('pauseBtn').setAttribute('aria-pressed',String(paused)); $('feedback').textContent=paused?'Pausa. El sonido descansa.':''; };
$('clearBtn').onclick=()=>{ trail=[]; $('trail').innerHTML=''; $('feedback').textContent='Secuencia limpiada.'; };
window.addEventListener('keydown',e=>{ const map={'1':0,'2':1,'3':2,'4':3,'5':4,'6':5,'7':6}; if(map[e.key]!==undefined) hit(map[e.key], document.querySelectorAll('.pad')[map[e.key]]); if(e.key.toLowerCase()==='p') $('pauseBtn').click(); });
renderPads(); $('feedback').textContent='Explora libremente. Activa audio si quieres escucharlo.';
