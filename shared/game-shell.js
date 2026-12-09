(function () {
  'use strict';
  var cfg = window.ND_GAME || {};
  var id = cfg.id || location.pathname.replace(/\/index\.html?$/, '').replace(/\/$/, '').split('/').pop() || 'game';
  var key = 'nd_seen_help_' + id;
  var title = cfg.title || document.title || 'Juego';
  var goal = cfg.goal || 'Completa el reto con calma y a tu ritmo.';
  var steps = Array.isArray(cfg.steps) && cfg.steps.length ? cfg.steps : [
    'Mira la instrucción en pantalla.',
    'Prueba una vez sin prisa.',
    'Sigue jugando: cada logro hace crecer tu slime.'
  ];
  var controls = cfg.controls || 'Usa toque, mouse o teclado (Enter/Espacio) según el juego.';
  var tips = cfg.tips || 'Puedes parar cuando quieras. No hay castigo por equivocarte.';

  function css() {
    if (document.getElementById('nd-shell-css')) return;
    var s = document.createElement('style');
    s.id = 'nd-shell-css';
    s.textContent = "\
.nd-shell-bar{position:fixed;top:12px;left:12px;right:12px;z-index:500;display:flex;justify-content:space-between;gap:8px;pointer-events:none;font-family:'Outfit',system-ui,sans-serif}\
.nd-shell-btn{pointer-events:auto;border:1px solid rgba(137,106,176,.55);background:rgba(35,31,36,.82);color:#e3e0a4;padding:10px 14px;border-radius:12px;font:600 14px/1.1 'Outfit',system-ui,sans-serif;cursor:pointer;backdrop-filter:blur(6px);-webkit-backdrop-filter:blur(6px);min-height:44px}\
.nd-shell-btn:hover{background:rgba(137,106,176,.28)}\
.nd-shell-btn:focus-visible,.nd-modal-close:focus-visible,.nd-modal-primary:focus-visible{outline:3px solid #e3e0a4;outline-offset:2px}\
.nd-modal{position:fixed;inset:0;z-index:1200;display:none;align-items:center;justify-content:center;padding:20px;background:rgba(35,31,36,.72);font-family:'Outfit',system-ui,sans-serif}\
.nd-modal.show{display:flex}\
.nd-modal-card{width:min(560px,100%);background:#2d2832;color:#e3e0a4;border:2px solid #896ab0;border-radius:24px;padding:24px;box-shadow:0 20px 60px rgba(0,0,0,.35)}\
.nd-modal-kicker{font-size:12px;letter-spacing:2px;text-transform:uppercase;color:#9b8e6c;margin-bottom:6px}\
.nd-modal-title{margin:0 0 8px;font-size:clamp(1.5rem,4vw,2rem);color:#a8b28a;line-height:1.15}\
.nd-modal-goal{margin:0 0 14px;color:#e3e0a4;opacity:.92;line-height:1.55}\
.nd-steps{list-style:none;margin:0 0 14px;padding:0;display:grid;gap:10px}\
.nd-step{display:flex;gap:10px;align-items:flex-start;background:rgba(137,106,176,.1);border:1px solid rgba(137,106,176,.22);border-radius:14px;padding:10px 12px}\
.nd-step-n{width:24px;height:24px;border-radius:50%;background:#896ab0;color:#fff;display:flex;align-items:center;justify-content:center;font-size:12px;font-weight:800;flex:0 0 24px;margin-top:1px}\
.nd-step p{margin:0;line-height:1.45;font-size:15px}\
.nd-meta{font-size:14px;line-height:1.55;color:#d8d3a0;margin:0 0 8px}\
.nd-meta b{color:#e3e0a4}\
.nd-actions{display:flex;gap:10px;flex-wrap:wrap;margin-top:16px}\
.nd-modal-primary{background:#896ab0;color:#fff;border:none;padding:12px 18px;border-radius:12px;font:700 15px 'Outfit',system-ui,sans-serif;cursor:pointer;min-height:44px}\
.nd-modal-close{background:transparent;color:#e3e0a4;border:1px solid rgba(227,224,164,.35);padding:12px 18px;border-radius:12px;font:600 15px 'Outfit',system-ui,sans-serif;cursor:pointer;min-height:44px}\
@media (prefers-reduced-motion: reduce){.nd-shell-btn,.nd-modal-primary,.nd-modal-close{transition:none!important}}\
@media (max-width:520px){.nd-shell-bar{top:8px;left:8px;right:8px}.nd-modal-card{padding:18px}}";
    document.head.appendChild(s);
  }

  function build() {
    css();
    if (document.getElementById('nd-shell-bar')) return;
    var bar = document.createElement('div');
    bar.id = 'nd-shell-bar';
    bar.className = 'nd-shell-bar';
    bar.innerHTML = '<button type="button" class="nd-shell-btn" id="nd-back-btn" aria-label="Volver al inicio">← Inicio</button>' +
      '<button type="button" class="nd-shell-btn" id="nd-help-btn" aria-label="Cómo jugar" aria-haspopup="dialog">? Cómo jugar</button>';
    document.body.appendChild(bar);

    var modal = document.createElement('div');
    modal.id = 'nd-help-modal';
    modal.className = 'nd-modal';
    modal.setAttribute('role', 'dialog');
    modal.setAttribute('aria-modal', 'true');
    modal.setAttribute('aria-label', 'Cómo jugar');
    var stepsHtml = steps.map(function (t, i) {
      return '<li class="nd-step"><span class="nd-step-n">' + (i + 1) + '</span><p>' + t + '</p></li>';
    }).join('');
    modal.innerHTML = '<div class="nd-modal-card">\
      <div class="nd-modal-kicker">Antes de empezar</div>\
      <h2 class="nd-modal-title">' + title + '</h2>\
      <p class="nd-modal-goal">' + goal + '</p>\
      <ol class="nd-steps">' + stepsHtml + '</ol>\
      <p class="nd-meta"><b>Controles:</b> ' + controls + '</p>\
      <p class="nd-meta"><b>Recuerda:</b> ' + tips + '</p>\
      <div class="nd-actions">\
        <button type="button" class="nd-modal-primary" id="nd-start-btn">Listo, jugar</button>\
        <button type="button" class="nd-modal-close" id="nd-close-btn">Cerrar</button>\
      </div>\
    </div>';
    document.body.appendChild(modal);

    function open() { modal.classList.add('show'); document.getElementById('nd-start-btn').focus(); }
    function close(mark) {
      modal.classList.remove('show');
      if (mark) { try { localStorage.setItem(key, '1'); } catch (e) {} }
      document.getElementById('nd-help-btn').focus();
    }
    document.getElementById('nd-help-btn').addEventListener('click', open);
    document.getElementById('nd-close-btn').addEventListener('click', function () { close(true); });
    document.getElementById('nd-start-btn').addEventListener('click', function () { close(true); });
    document.getElementById('nd-back-btn').addEventListener('click', function () {
      if (history.length > 1) { history.back(); } else { location.href = '../index.html'; }
    });
    modal.addEventListener('click', function (e) { if (e.target === modal) close(true); });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && modal.classList.contains('show')) close(true);
      if ((e.key === '?' || (e.key === '/' && e.shiftKey)) && !modal.classList.contains('show')) { e.preventDefault(); open(); }
    });

    var seen = false;
    try { seen = localStorage.getItem(key) === '1'; } catch (e) {}
    if (!seen) setTimeout(open, 120);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', build); else build();
})();
