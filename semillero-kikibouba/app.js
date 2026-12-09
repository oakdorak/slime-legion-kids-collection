
const seeds=[
 {type:'kiki',name:'Pico Sol',color:'#f6a723',svg:`<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg"><polygon points="50,5 61,35 95,35 67,55 78,90 50,68 22,90 33,55 5,35 39,35" fill="#f6a723" stroke="#ffd23f" stroke-width="3"/></svg>`},
 {type:'kiki',name:'Rayo Zanahoria',color:'#ffd23f',svg:`<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg"><polygon points="50,8 60,40 88,30 66,58 80,92 50,70 20,92 34,58 12,30 40,40" fill="#ffd23f" stroke="#f6a723" stroke-width="3"/></svg>`},
 {type:'kiki',name:'Cristal Fuego',color:'#e2585e',svg:`<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg"><polygon points="50,10 72,30 90,55 70,85 30,85 10,55 28,30" fill="#e2585e" stroke="#ffd23f" stroke-width="3"/><polygon points="50,25 62,45 50,75 38,45" fill="#ffd23f" opacity=".8"/></svg>`},
 {type:'bouba',name:'Gota Nube',color:'#7fc4f0',svg:`<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg"><ellipse cx="50" cy="58" rx="32" ry="28" fill="#7fc4f0"/><circle cx="38" cy="45" r="18" fill="#a9dcff"/><circle cx="62" cy="45" r="16" fill="#a9dcff"/><circle cx="50" cy="38" r="16" fill="#bde6ff"/></svg>`},
 {type:'bouba',name:'Burbuja Lago',color:'#3a86d8',svg:`<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg"><circle cx="50" cy="52" r="34" fill="#3a86d8"/><circle cx="40" cy="42" r="10" fill="#bde6ff" opacity=".8"/><circle cx="62" cy="62" r="6" fill="#7fc4f0" opacity=".8"/></svg>`},
 {type:'bouba',name:'Piedra Suave',color:'#896ab0',svg:`<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg"><path d="M20 58 C20 30 38 20 55 22 C78 24 86 42 82 62 C78 82 58 88 42 84 C26 80 20 74 20 58 Z" fill="#896ab0" stroke="#b9a3d6" stroke-width="3"/></svg>`}
];
let round=0, score=0, calm=true, paused=false, current=null, done=false;
const $=id=>document.getElementById(id);
function pick(){ current=seeds[Math.floor(Math.random()*seeds.length)]; $('seed').innerHTML=current.svg; $('feedback').textContent=''; }
function setPaused(p){ paused=p; $('pauseBtn').textContent=paused?'▶️ Seguir':'⏸ Pausa'; $('pauseBtn').setAttribute('aria-pressed',String(paused)); $('feedback').textContent=paused?'Pausa. Cuando quieras, seguimos.':''; }
$('pauseBtn').onclick=()=>setPaused(!paused);
$('calmBtn').onclick=()=>{ calm=!calm; $('calmBtn').textContent=calm?'🫧 Calma: ON':'🌈 Calma: OFF'; $('calmBtn').setAttribute('aria-pressed',String(calm)); $('modeLabel').textContent=calm?'Calma':'Activo'; };
$('newBtn').onclick=()=>{ round=0; score=0; done=false; $('round').textContent='1'; $('score').textContent='0'; pick(); $('feedback').textContent='Nueva ronda suave.'; };
function answer(choice){
  if(paused||done) return;
  if(choice===current.type){ score++; $('score').textContent=score; $('feedback').textContent = choice==='kiki' ? 'Sí, se siente Kiki: puntitas y energía cálida.' : 'Sí, se siente Bouba: redondita y calma fría.'; }
  else { $('feedback').textContent = 'Casi. Mira la forma: ¿puntiaguda o redondita? Vamos suave.'; }
  round++; $('round').textContent=Math.min(round+1,5);
  if(round>=5){
    done=true;
    const msg = score>=3 ? '¡Ronda completa! Tu mirada Kiki/Bouba está creciendo.' : '¡Ronda completa! Lo importante fue practicar con calma.';
    $('feedback').textContent = msg + ' +' + (3) + ' puntos para tu Slime.';
    try{ if(window.SlimeRewards){ SlimeRewards.awardPoints(3,'Semillero Kiki/Bouba'); } }catch(e){}
    return;
  }
  setTimeout(()=>{ if(!paused) pick(); }, calm?900:500);
}
$('kikiBtn').onclick=()=>answer('kiki');
$('boubaBtn').onclick=()=>answer('bouba');
window.addEventListener('keydown',e=>{ if(e.key==='1') answer('kiki'); if(e.key==='2') answer('bouba'); if(e.key.toLowerCase()==='p') setPaused(!paused); });
pick();
