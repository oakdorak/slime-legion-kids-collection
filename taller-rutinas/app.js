
const routines=[
 {name:'Lavarse las manos', steps:['Abrir la llave','Mojarse las manos','Poner jabón','Enjuagar','Secar con toalla']},
 {name:'Preparar mochila', steps:['Abrir la mochila','Guardar cuaderno','Guardar lápiz','Guardar lunch','Cerrar mochila']},
 {name:'Hora de dormir', steps:['Ponerse pijama','Cepillar dientes','Leer un cuento','Apagar la luz','Acostarse a descansar']}
];
let rIndex=0, order=[], selected=0, calm=true, paused=false, doneCount=0;
const $=id=>document.getElementById(id);
function shuffle(a){ for(let i=a.length-1;i>0;i--){ const j=Math.floor(Math.random()*(i+1)); [a[i],a[j]]=[a[j],a[i]];} return a; }
function load(){ const r=routines[rIndex%routines.length]; $('routineName').textContent=r.name; order=shuffle(r.steps.map((s,i)=>({s,i}))); selected=0; render(); $('feedback').textContent='Acomoda los pasos en el orden que te parezca mejor.'; }
function render(){ const ul=$('list'); ul.innerHTML=''; order.forEach((it,idx)=>{ const li=document.createElement('li'); li.className='item'+(idx===selected?' selected':''); li.innerHTML=`<div class="left"><div class="num">${idx+1}</div><div>${it.s}</div></div><div class="controls" style="margin:0"><button class="mini" aria-label="Subir" data-up="${idx}">↑</button><button class="mini" aria-label="Bajar" data-down="${idx}">↓</button></div>`; li.onclick=(e)=>{ if(e.target.dataset.up||e.target.dataset.down) return; selected=idx; render(); }; li.querySelector('[data-up]').onclick=(e)=>{e.stopPropagation(); move(idx,-1);}; li.querySelector('[data-down]').onclick=(e)=>{e.stopPropagation(); move(idx,1);}; ul.appendChild(li); }); }
function move(idx,dir){ if(paused) return; const ni=idx+dir; if(ni<0||ni>=order.length) return; const [it]=order.splice(idx,1); order.splice(ni,0,it); selected=ni; render(); }
function check(){ if(paused) return; const ok=order.every((it,idx)=>it.i===idx); if(ok){ doneCount++; $('prog').textContent=Math.min(doneCount,3); $('feedback').textContent='¡Rutina completa! +5 puntos para tu Slime.'; try{ if(window.SlimeRewards){ SlimeRewards.awardPoints(5,'Taller de Rutinas'); } }catch(e){} rIndex++; setTimeout(load, calm?1200:700); }
  else { $('feedback').textContent='Casi. Revisa qué paso va primero; puedes moverlos con calma.'; }
}
function setPaused(p){ paused=p; $('pauseBtn').textContent=paused?'▶️ Seguir':'⏸ Pausa'; $('pauseBtn').setAttribute('aria-pressed',String(paused)); $('feedback').textContent=paused?'Pausa. Cuando quieras, seguimos.':$('feedback').textContent; }
$('pauseBtn').onclick=()=>setPaused(!paused);
$('calmBtn').onclick=()=>{ calm=!calm; $('calmBtn').textContent=calm?'🫧 Calma: ON':'🌈 Calma: OFF'; $('calmBtn').setAttribute('aria-pressed',String(calm)); $('modeLabel').textContent=calm?'Calma':'Activo'; };
$('resetBtn').onclick=load; $('checkBtn').onclick=check;
window.addEventListener('keydown',e=>{ if(e.key==='ArrowUp'){ e.preventDefault(); move(selected,-1);} if(e.key==='ArrowDown'){ e.preventDefault(); move(selected,1);} if(e.key==='Enter') check(); if(e.key.toLowerCase()==='p') setPaused(!paused); });
load();
