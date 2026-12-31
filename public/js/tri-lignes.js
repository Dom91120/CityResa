// Réordonner les lignes d'un tableau par une poignée, à la souris, au doigt ou au clavier.
//   <tbody data-tri="#form-ordre">        le formulaire POST qui reçoit l'ordre (champ `ordre`)
//     <tr data-tri-id="12">               une ligne et son identifiant
//       <button data-tri-poignee>         la poignée : glisser, ou flèches haut / bas
// L'ordre part dès qu'on lâche la ligne ; au clavier, après une courte pause.
(function () {
  'use strict';
  var geste = null;
  var attente = null;

  function ordre(corps) {
    return Array.prototype.map
      .call(corps.querySelectorAll('tr[data-tri-id]'), function (l) { return l.getAttribute('data-tri-id'); })
      .join(',');
  }

  function envoyer(corps) {
    var f = document.querySelector(corps.getAttribute('data-tri'));
    if (!f) return;
    f.querySelector('[name="ordre"]').value = ordre(corps);
    f.submit();
  }

  document.addEventListener('pointerdown', function (e) {
    var p = e.target.closest && e.target.closest('[data-tri-poignee]');
    if (!p || e.button > 0) return;
    var ligne = p.closest('tr[data-tri-id]');
    var corps = ligne && ligne.closest('tbody[data-tri]');
    if (!corps) return;
    e.preventDefault();
    p.focus();
    clearTimeout(attente);
    geste = { ligne: ligne, corps: corps, depart: ordre(corps) };
    ligne.classList.add('tri-en-cours');
    document.body.classList.add('tri-geste');
  });

  document.addEventListener('pointermove', function (e) {
    if (!geste) return;
    var lignes = geste.corps.querySelectorAll('tr[data-tri-id]');
    for (var i = 0; i < lignes.length; i++) {
      var l = lignes[i];
      if (l === geste.ligne) continue;
      var r = l.getBoundingClientRect();
      if (e.clientY < r.top || e.clientY > r.bottom) continue;
      // On passe la ligne survolée dès que le pointeur franchit son milieu.
      var avant = e.clientY < r.top + r.height / 2;
      geste.corps.insertBefore(geste.ligne, avant ? l : l.nextSibling);
      break;
    }
  });

  function lacher() {
    if (!geste) return;
    var g = geste;
    geste = null;
    g.ligne.classList.remove('tri-en-cours');
    document.body.classList.remove('tri-geste');
    if (ordre(g.corps) !== g.depart) envoyer(g.corps);
  }
  document.addEventListener('pointerup', lacher);
  document.addEventListener('pointercancel', lacher);

  document.addEventListener('keydown', function (e) {
    if (e.key !== 'ArrowUp' && e.key !== 'ArrowDown') return;
    var p = e.target.closest && e.target.closest('[data-tri-poignee]');
    if (!p) return;
    var ligne = p.closest('tr[data-tri-id]');
    var corps = ligne && ligne.closest('tbody[data-tri]');
    if (!corps) return;
    e.preventDefault();
    var voisine = e.key === 'ArrowUp' ? ligne.previousElementSibling : ligne.nextElementSibling;
    if (!voisine) return;
    corps.insertBefore(ligne, e.key === 'ArrowUp' ? voisine : voisine.nextSibling);
    p.focus();
    clearTimeout(attente);
    attente = setTimeout(function () { envoyer(corps); }, 900);
  });
})();
