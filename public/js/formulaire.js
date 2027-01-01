// Gestes de formulaire sans JavaScript inline (CSP à nonce) :
//   [data-recurrence]           affiche le bloc de récurrence quand la case est cochée
//   [data-devis]                recalcule le devis d'une demande (POST /api/devis) à chaque changement
//   [data-slug-de="#champ"]     propose un slug depuis un autre champ
//   [data-compte-caracteres]    compteur de caractères
//   [data-filtre-cases]         filtre une liste de cases à cocher par un champ texte
//   [data-copier]               copie le texte du data-copier dans le presse-papiers
//   [data-double-envoi]         désactive le bouton à l'envoi (anti double-clic)
//   [data-masque-si="#sel=val"] masque le champ (et ne l'envoie pas) quand la liste #sel vaut val ;
//                               plusieurs valeurs se séparent par | ; posé sur un bloc plutôt que
//                               sur un champ, il masque le bloc et n'envoie aucun de ses champs
//   [data-actif-si="id"]        bouton grisé tant que la case #id n'est pas cochée ; [data-aide-si="id"]
//                               est l'aide affichée pendant ce temps (cachée dans le HTML : sans
//                               JavaScript le bouton reste actif et la case obligatoire joue seule)
(function () {
    'use strict';

    function slugify(s) {
        return s.normalize('NFKD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 120);
    }

    function euros(n) {
        var v = Math.round(n * 100) / 100;
        var entier = Math.abs(v - Math.round(v)) < 0.005;
        var s = (entier ? Math.round(v).toFixed(0) : v.toFixed(2)).replace('.', ',');
        return s.replace(/\B(?=(\d{3})+(?!\d))/g, ' ') + ' €';
    }

    function majDevis(form) {
        var cible = document.querySelector(form.dataset.devis);
        if (!cible) return;
        var fd = new FormData(form);
        var body = new URLSearchParams();
        fd.forEach(function (v, k) { if (typeof v === 'string') body.append(k, v); });
        fetch('/api/devis', { method: 'POST', body: body, credentials: 'same-origin', headers: { 'X-CSRFToken': fd.get('csrf_token') || '' } })
            .then(function (r) { return r.ok ? r.json() : null; })
            .then(function (d) {
                if (!d) return;
                var html = '';
                if (d.erreurs && d.erreurs.length) {
                    html += '<div class="alert alert-warning py-2 mb-2">' + d.erreurs.map(function (e) { return '<div>' + e + '</div>'; }).join('') + '</div>';
                }
                if (d.conflits && d.conflits.length) {
                    html += '<div class="alert alert-danger py-2 mb-2">Créneau indisponible : ' + d.conflits.join(' · ') + '</div>';
                }
                if (d.devis) {
                    html += '<table class="montants w-100"><tbody>';
                    d.devis.lignes.forEach(function (l) {
                        // Même règle que intituleLigne (src/lib/tarification.ts) : la quantité devant ce qui se compte,
                        // dès 1 (« 6 × Chaises pliantes »), les heures derrière une option à l'heure (« Régisseur · 5,5 h »).
                        var q = String(l.quantite).replace('.', ',');
                        var intitule = l.parUnite ? q + ' × ' + l.libelle : (l.type === 'option' && l.quantite > 1 ? l.libelle + ' · ' + q + ' h' : l.libelle);
                        html += '<tr><td>' + intitule + '</td><td class="text-end">' + euros(l.montant) + '</td></tr>';
                    });
                    if (!d.devis.lignes.length) html += '<tr><td class="text-muted">Aucune redevance</td><td></td></tr>';
                    if (d.devis.tva) html += '<tr><td>TVA</td><td class="text-end">' + euros(d.devis.tva) + '</td></tr>';
                    html += '<tr class="total"><td>Total' + (d.devis.tva ? ' TTC' : '') + '</td><td class="text-end">' + (d.devis.gratuit || d.devis.exonere ? 'Gratuit' : euros(d.devis.ttc)) + '</td></tr>';
                    // Comme sur la fiche du dossier : l'acompte sous le total. Le serveur dit quand il est dû
                    // (à la signature, ou à l'acceptation si le circuit de la demande ne fait pas signer).
                    if (d.devis.acompte && !d.devis.gratuit) html += '<tr><td class="text-muted">' + (d.mentionAcompte || 'dont acompte') + '</td><td class="text-end text-muted">' + euros(d.devis.acompte) + '</td></tr>';
                    if (d.devis.caution) html += '<tr><td class="text-muted">Caution</td><td class="text-end text-muted">' + euros(d.devis.caution) + '</td></tr>';
                    if (d.nbCreneaux > 1) html += '<tr><td class="text-muted" colspan="2">' + d.nbCreneaux + ' créneaux' + (d.recurrence ? ' · ' + d.recurrence : '') + '</td></tr>';
                    html += '</tbody></table>';
                }
                cible.innerHTML = html;
            })
            .catch(function () {});
    }

    document.addEventListener('DOMContentLoaded', function () {
        document.querySelectorAll('[data-recurrence]').forEach(function (cb) {
            var bloc = document.querySelector(cb.dataset.recurrence);
            if (!bloc) return;
            var maj = function () { bloc.classList.toggle('d-none', !cb.checked); };
            cb.addEventListener('change', maj);
            maj();
        });

        document.querySelectorAll('form[data-devis]').forEach(function (form) {
            var minuteur;
            var planifier = function () { clearTimeout(minuteur); minuteur = setTimeout(function () { majDevis(form); }, 250); };
            form.addEventListener('change', planifier);
            form.addEventListener('input', function (e) { if (e.target.matches('input[type="number"], input[type="date"], input[type="time"]')) planifier(); });
            majDevis(form);
        });

        document.querySelectorAll('[data-slug-de]').forEach(function (champ) {
            var src = document.querySelector(champ.dataset.slugDe);
            if (!src) return;
            var touche = champ.value !== '';
            champ.addEventListener('input', function () { touche = champ.value !== ''; });
            src.addEventListener('input', function () { if (!touche) champ.value = slugify(src.value); });
        });

        document.querySelectorAll('[data-compte-caracteres]').forEach(function (ta) {
            var out = document.querySelector(ta.dataset.compteCaracteres);
            if (!out) return;
            var maj = function () { out.textContent = ta.value.length + (ta.maxLength > 0 ? ' / ' + ta.maxLength : ''); };
            ta.addEventListener('input', maj);
            maj();
        });

        document.querySelectorAll('[data-filtre-cases]').forEach(function (inp) {
            var liste = document.querySelector(inp.dataset.filtreCases);
            if (!liste) return;
            inp.addEventListener('input', function () {
                var q = inp.value.toLowerCase();
                liste.querySelectorAll('label').forEach(function (l) {
                    l.style.display = l.textContent.toLowerCase().indexOf(q) !== -1 ? '' : 'none';
                });
            });
        });

        document.addEventListener('click', function (e) {
            var c = e.target.closest('[data-copier]');
            if (!c) return;
            e.preventDefault();
            var texte = c.dataset.copier;
            if (navigator.clipboard) navigator.clipboard.writeText(texte).then(function () {
                var ancien = c.innerHTML; // garde l'icône du bouton
                c.textContent = 'Copié !';
                setTimeout(function () { c.innerHTML = ancien; }, 1500);
            });
        });

        // [data-deselectionnable] : contrôle segmenté dont on peut ne rien choisir. Un second clic sur
        // le bouton actif coche le choix vide du groupe (un bouton radio value="", sans libellé visible).
        document.addEventListener('click', function (e) {
            var label = e.target.closest('[data-deselectionnable] label.btn');
            if (!label || !label.htmlFor) return;
            var actif = document.getElementById(label.htmlFor);
            if (!actif || !actif.checked) return;
            var vide = label.closest('[data-deselectionnable]').querySelector('input[type="radio"][value=""]');
            if (!vide || vide === actif) return;
            e.preventDefault();
            vide.checked = true;
            vide.dispatchEvent(new Event('change', { bubbles: true }));
        });

        // [data-auto-submit] : un formulaire GET de filtres s'envoie dès qu'un champ change.
        // Exception : les cases à cocher d'un menu déroulant (choix multiples : sites, espaces,
        // statuts). L'envoi recharge la page et refermerait le menu à chaque case ; il attend donc
        // que le menu se referme, pour que l'on coche plusieurs choix d'affilée.
        document.querySelectorAll('form[data-auto-submit]').forEach(function (form) {
            var enAttente = false;
            form.addEventListener('change', function (e) {
                if (!e.target.matches('select, input[type="date"], input[type="checkbox"], input[type="radio"], input[type="month"]')) return;
                if (e.target.type === 'checkbox' && e.target.closest('.dropdown-menu.show')) { enAttente = true; return; }
                form.requestSubmit();
            });
            form.addEventListener('hidden.bs.dropdown', function () {
                if (!enAttente) return;
                enAttente = false;
                form.requestSubmit();
            });
        });

        document.querySelectorAll('[data-masque-si]').forEach(function (champ) {
            var regle = champ.dataset.masqueSi.split('=');
            var liste = document.querySelector(regle[0]);
            if (!liste) return;
            var valeurs = (regle[1] || '').split('|');
            var estChamp = /^(INPUT|SELECT|TEXTAREA)$/.test(champ.tagName);
            var maj = function () {
                var masque = valeurs.indexOf(liste.value) !== -1;
                if (estChamp) {
                    champ.disabled = masque;
                    if (champ.parentElement) champ.parentElement.hidden = masque;
                    return;
                }
                champ.hidden = masque;
                champ.querySelectorAll('input, select, textarea').forEach(function (c) { c.disabled = masque; });
            };
            liste.addEventListener('change', maj);
            maj();
        });

        document.querySelectorAll('button[data-actif-si]').forEach(function (bouton) {
            var id = bouton.getAttribute('data-actif-si');
            var coche = document.getElementById(id);
            if (!coche || coche.disabled) return;
            var aides = document.querySelectorAll('[data-aide-si="' + id + '"]');
            var maj = function () {
                bouton.disabled = !coche.checked;
                aides.forEach(function (a) { a.hidden = coche.checked; });
            };
            coche.addEventListener('change', maj);
            // Un retour arrière peut rendre la page avec la case déjà cochée.
            window.addEventListener('pageshow', maj);
            maj();
        });

        document.querySelectorAll('form[data-double-envoi]').forEach(function (form) {
            form.addEventListener('submit', function () {
                // Après la collecte des données du formulaire : le bouton cliqué garde son nom et sa valeur.
                setTimeout(function () {
                    form.querySelectorAll('button[type="submit"]').forEach(function (b) { b.disabled = true; });
                }, 0);
            });
        });
    });
})();
