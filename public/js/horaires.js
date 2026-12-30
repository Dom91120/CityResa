// Horaires de travail du personnel de service, sans JavaScript inline (CSP à nonce) :
//   [data-semaine-horaires]   l'aperçu graphique de la semaine, redessiné à chaque saisie du
//                             formulaire qui le contient (grille des heures, cases « Repos »,
//                             choix « planning type / personnalisés / pas d'horaires fixes ») ;
//                             data-type porte le planning type du contrat, data-vide le message
//                             affiché quand il n'y a pas d'horaires.
//   [data-grille-perso]       la grille de saisie, masquée hors du mode « personnalisés » et
//                             repliée au chargement (elle reste dépliée sans script).
//   [data-aide-dessin]        le mode d'emploi du dessin, montré quand l'aperçu est modifiable.
// Quand la grille fait foi (horaires personnalisés, planning type), l'aperçu se dessine à la
// souris ou au doigt : glisser sur une ligne crée une plage, glisser une barre la déplace, ses
// bords l'étirent, deux clics rapprochés (double-clic) la retirent. Chaque geste est reporté dans les champs d'heures,
// qui restent la saisie de référence (clavier, lecteur d'écran, envoi du formulaire).
// Sans script, l'aperçu rendu par le serveur reste affiché et la grille visible.
(function () {
    'use strict';

    var PAS = 15;            // pas du dessin, en minutes
    var BORD = 7;            // largeur d'une poignée d'étirement, en pixels
    var MAX_PLAGES = 2;      // la grille a deux plages par jour (coupure méridienne)

    function minutes(v) {
        var m = /^(\d{2}):(\d{2})$/.exec(v || '');
        return m ? Number(m[1]) * 60 + Number(m[2]) : null;
    }

    function heure(m) {
        if (m === 1440) m = 0;
        return Math.floor(m / 60) + 'h' + String(m % 60).padStart(2, '0');
    }

    // « HH:MM » pour un champ d'heure ; minuit du soir s'écrit 00:00, comme le lit le serveur.
    function champ(m) {
        if (m === 1440) m = 0;
        return String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0');
    }

    // « 9h », « 12h30 » : l'heure sans ses minutes nulles, pour une barre étroite.
    function heureCourte(m) {
        if (m === 1440) m = 0;
        return Math.floor(m / 60) + 'h' + (m % 60 ? String(m % 60).padStart(2, '0') : '');
    }

    // Le libellé d'une barre selon la place : heures complètes, abrégées, ou rien (l'infobulle
    // garde toujours les heures complètes).
    function ajuster(barre, p) {
        var texte = barre.firstChild;
        var style = getComputedStyle(barre);
        // Aperçu pas encore affiché (fenêtre fermée) : rien à mesurer, le texte complet reste.
        if (!barre.clientWidth) return;
        // La place réelle du texte : la barre moins ses marges intérieures (où logent les poignées).
        var place = barre.clientWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight);
        if (texte.offsetWidth <= place) return;
        texte.textContent = heureCourte(p[0]) + '-' + heureCourte(p[1]);
        if (texte.offsetWidth > place) texte.textContent = '';
    }

    function nombre(h) {
        return String(Math.round(h * 10) / 10).replace('.', ',');
    }

    function borner(v, min, max) {
        return Math.max(min, Math.min(max, v));
    }

    // Une plage « [début, fin] » en minutes ; une fin à 00:00 vaut minuit du soir.
    function plage(de, a) {
        var d = minutes(de);
        var f = minutes(a);
        if (d === null || f === null) return null;
        if (f === 0) f = 1440;
        return f > d ? [d, f] : null;
    }

    function depuisCycle(cycle) {
        var h = {};
        for (var j = 1; j <= 7; j++) {
            h[j] = ((cycle && cycle[String(j)]) || [])
                .map(function (p) { return plage(p[0], p[1]); })
                .filter(Boolean);
        }
        return h;
    }

    // `el` rend un champ du formulaire par son nom (le préfixe de la grille est déjà appliqué).
    function plagesDuJour(el, j) {
        var plages = [];
        var repos = el('repos_' + j);
        if (!repos || !repos.checked) {
            [1, 2].forEach(function (k) {
                var de = el('h' + k + '_de_' + j);
                var a = el('h' + k + '_a_' + j);
                var p = de && a ? plage(de.value, a.value) : null;
                if (p) plages.push(p);
            });
        }
        return plages.sort(function (x, y) { return x[0] - y[0]; });
    }

    function depuisGrille(el) {
        var h = {};
        for (var j = 1; j <= 7; j++) h[j] = plagesDuJour(el, j);
        return h;
    }

    // Reporte les plages d'un jour dans les champs de la grille (et sa case « Repos »).
    function ecrire(el, j, plages) {
        var tri = plages
            .filter(function (p) { return p && p[1] > p[0]; })
            .sort(function (x, y) { return x[0] - y[0]; })
            .slice(0, MAX_PLAGES);
        var repos = el('repos_' + j);
        if (repos) repos.checked = tri.length === 0;
        [1, 2].forEach(function (k) {
            var de = el('h' + k + '_de_' + j);
            var a = el('h' + k + '_a_' + j);
            if (!de || !a) return;
            var p = tri[k - 1];
            de.value = p ? champ(p[0]) : '';
            a.value = p ? champ(p[1]) : '';
        });
    }

    document.addEventListener('DOMContentLoaded', function () {
        document.querySelectorAll('[data-semaine-horaires]').forEach(function (vue) {
            var form = vue.closest('form');
            if (!form) return;
            var type = null;
            try {
                type = vue.dataset.type ? JSON.parse(vue.dataset.type) : null;
            } catch (e) {
                type = null;
            }
            // Plusieurs grilles dans un formulaire (horaires d'un espace et de ses saisons) : chacune
            // a son bloc et le préfixe de ses champs.
            var bloc = vue.closest('[data-horaires-bloc]') || form;
            var prefixe = vue.dataset.prefixe || '';
            var el = function (nom) { return form.elements[prefixe + nom]; };
            var motRepos = vue.dataset.repos || 'Repos';
            var grille = bloc.querySelector('[data-grille-perso]');
            var aide = bloc.querySelector('[data-aide-dessin]');
            var pied = vue.querySelector('.sh-pied');
            var geste = null;
            // Le dessin suffit le plus souvent : la grille de saisie se replie, un clic la rouvre.
            if (grille && 'open' in grille) grille.open = false;
            // Le dernier appui sur une barre : deux appuis rapprochés au même endroit la retirent. Le
            // double-clic du navigateur ne convient pas, les barres étant redessinées entre les deux.
            var dernier = null;

            function mode() {
                var r = form.querySelector('input[name="horaires_mode"]:checked');
                // Sans choix de mode (saisie d'un planning type), la grille fait foi.
                return form.querySelector('input[name="horaires_mode"]') ? (r ? r.value : 'contrat') : 'perso';
            }

            function dessiner() {
                var m = mode();
                var modifiable = m === 'perso';
                var h = m === 'libre' ? null : m === 'contrat' ? (type ? depuisCycle(type) : null) : depuisGrille(el);
                var semaine = 0;
                vue.querySelectorAll('.sh-ligne[data-jour]').forEach(function (ligne) {
                    var piste = ligne.querySelector('.sh-piste');
                    var total = ligne.querySelector('.sh-total');
                    piste.textContent = '';
                    var jour = 0;
                    ((h && h[ligne.dataset.jour]) || []).forEach(function (p, i) {
                        var barre = document.createElement('span');
                        barre.className = 'sh-plage';
                        barre.dataset.index = String(i);
                        barre.style.left = (p[0] / 1440) * 100 + '%';
                        barre.style.width = ((p[1] - p[0]) / 1440) * 100 + '%';
                        var complet = heure(p[0]) + ' - ' + heure(p[1]);
                        var texte = document.createElement('span');
                        texte.className = 'sh-texte';
                        texte.textContent = complet;
                        barre.appendChild(texte);
                        barre.title = complet + (modifiable ? ' · glisser pour déplacer, tirer un bord pour étirer, double-clic pour retirer' : '');
                        barre.setAttribute('aria-label', complet);
                        piste.appendChild(barre);
                        ajuster(barre, p);
                        jour += (p[1] - p[0]) / 60;
                    });
                    semaine += jour;
                    total.textContent = h ? (jour ? nombre(jour) + ' h' : motRepos) : '';
                });
                if (pied) {
                    pied.querySelector('.sh-vide').textContent = h
                        ? ''
                        : m === 'libre'
                            ? "Pas d'horaires fixes : disponible à toute heure"
                            : vue.dataset.vide || '';
                    pied.querySelector('.sh-total').textContent = h ? nombre(semaine) + ' h' : '';
                }
                vue.classList.toggle('est-modifiable', modifiable);
                if (grille) grille.hidden = !modifiable;
                if (aide) aide.hidden = !modifiable;
            }

            // ── Dessin à la souris ou au doigt ──

            function minuteSous(piste, clientX) {
                var r = piste.getBoundingClientRect();
                var m = ((clientX - r.left) / r.width) * 1440;
                return borner(Math.round(m / PAS) * PAS, 0, 1440);
            }

            // L'intervalle libre autour d'une plage : de la fin de la précédente au début de la suivante.
            function limites(autres, repere) {
                var min = 0;
                var max = 1440;
                autres.forEach(function (p) {
                    if (p[1] <= repere) min = Math.max(min, p[1]);
                    else if (p[0] >= repere) max = Math.min(max, p[0]);
                });
                return [min, max];
            }

            vue.addEventListener('pointerdown', function (e) {
                if (mode() !== 'perso' || (e.pointerType === 'mouse' && e.button !== 0)) return;
                var piste = e.target.closest('.sh-ligne[data-jour] .sh-piste');
                if (!piste || !vue.contains(piste)) return;
                var j = Number(piste.closest('.sh-ligne').dataset.jour);
                var plages = plagesDuJour(el, j);
                var barre = e.target.closest('.sh-plage');
                var m = minuteSous(piste, e.clientX);
                if (barre) {
                    var i = Number(barre.dataset.index);
                    var p = plages[i];
                    if (!p) return;
                    var maintenant = Date.now();
                    if (dernier && !dernier.bouge && dernier.j === j && maintenant - dernier.t < 450 && Math.abs(e.clientX - dernier.x) < 6) {
                        dernier = null;
                        ecrire(el, j, plages.filter(function (_, k) { return k !== i; }));
                        dessiner();
                        e.preventDefault();
                        return;
                    }
                    dernier = { t: maintenant, x: e.clientX, j: j, bouge: false };
                    var r = barre.getBoundingClientRect();
                    var zone = e.clientX - r.left <= BORD ? 'debut' : r.right - e.clientX <= BORD ? 'fin' : 'deplacer';
                    var autres = plages.filter(function (_, k) { return k !== i; });
                    geste = { j: j, piste: piste, zone: zone, origine: p.slice(), autres: autres, depart: m, lim: limites(autres, p[0]) };
                } else {
                    if (plages.length >= MAX_PLAGES) return;
                    // Un point de départ déjà pris par une plage ne crée rien.
                    if (plages.some(function (p) { return m > p[0] && m < p[1]; })) return;
                    geste = { j: j, piste: piste, zone: 'creer', origine: [m, m], autres: plages, depart: m, lim: limites(plages, m) };
                }
                piste.setPointerCapture(e.pointerId);
                vue.classList.add('est-en-geste');
                e.preventDefault();
            });

            vue.addEventListener('pointermove', function (e) {
                if (!geste) return;
                var m = minuteSous(geste.piste, e.clientX);
                if (dernier && m !== geste.depart) dernier.bouge = true;
                var o = geste.origine;
                var min = geste.lim[0];
                var max = geste.lim[1];
                var p;
                if (geste.zone === 'creer') {
                    p = [borner(Math.min(geste.depart, m), min, max), borner(Math.max(geste.depart, m), min, max)];
                } else if (geste.zone === 'debut') {
                    p = [borner(m, min, o[1] - PAS), o[1]];
                } else if (geste.zone === 'fin') {
                    p = [o[0], borner(m, o[0] + PAS, max)];
                } else {
                    var d = borner(o[0] + (m - geste.depart), min, max - (o[1] - o[0]));
                    p = [d, d + (o[1] - o[0])];
                }
                ecrire(el, geste.j, geste.autres.concat([p]));
                dessiner();
            });

            function finir() {
                if (!geste) return;
                geste = null;
                vue.classList.remove('est-en-geste');
                dessiner();
            }
            vue.addEventListener('pointerup', finir);
            vue.addEventListener('pointercancel', finir);

            // ── Copie d'une journée sur d'autres ──

            var lignes = Array.prototype.slice.call(vue.querySelectorAll('.sh-ligne[data-jour]'));
            var annonce = document.createElement('span');
            annonce.className = 'visually-hidden';
            annonce.setAttribute('role', 'status');
            vue.appendChild(annonce);

            function nomDuJour(j) {
                var l = vue.querySelector('.sh-ligne[data-jour="' + j + '"] .sh-jour');
                return l ? l.textContent.trim() : 'jour ' + j;
            }

            // Recopie les plages d'un jour sur d'autres, à la place de ce qui s'y trouvait.
            function copier(source, cibles) {
                cibles = cibles.filter(function (c) { return c !== source; });
                if (!cibles.length || mode() !== 'perso') return;
                var plages = plagesDuJour(el, source);
                cibles.forEach(function (c) {
                    ecrire(el, c, plages.map(function (p) { return p.slice(); }));
                });
                dessiner();
                cibles.forEach(function (c) {
                    var l = vue.querySelector('.sh-ligne[data-jour="' + c + '"]');
                    if (!l) return;
                    l.classList.add('sh-copiee');
                    setTimeout(function () { l.classList.remove('sh-copiee'); }, 900);
                });
                annonce.textContent = 'Horaires du ' + nomDuJour(source).toLowerCase() + ' copiés sur ' +
                    (cibles.length === 1 ? nomDuJour(cibles[0]).toLowerCase() : cibles.length + ' jours') + '.';
            }

            function bouton(texte, action) {
                var b = document.createElement('button');
                b.type = 'button';
                b.className = 'dropdown-item';
                b.textContent = texte;
                b.addEventListener('click', action);
                return b;
            }

            // Une quatrième colonne : le bouton « Copier vers… » de chaque jour (un <details>,
            // utilisable au clavier sans autre script).
            vue.classList.add('sh-avec-actions');
            vue.querySelectorAll('.sh-entete, .sh-pied').forEach(function (l) {
                l.appendChild(document.createElement('span'));
            });
            lignes.forEach(function (ligne) {
                var j = Number(ligne.dataset.jour);
                var nom = nomDuJour(j);
                var details = document.createElement('details');
                details.className = 'sh-copier';
                var resume = document.createElement('summary');
                resume.title = 'Copier les horaires du ' + nom.toLowerCase() + ' vers d\'autres jours';
                resume.setAttribute('aria-label', resume.title);
                var icone = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
                icone.setAttribute('class', 'lucide');
                icone.setAttribute('width', '13');
                icone.setAttribute('height', '13');
                icone.setAttribute('aria-hidden', 'true');
                var use = document.createElementNS('http://www.w3.org/2000/svg', 'use');
                use.setAttribute('href', '/vendor/lucide.svg#copy');
                icone.appendChild(use);
                resume.appendChild(icone);
                details.appendChild(resume);

                var menu = document.createElement('div');
                menu.className = 'sh-copier-menu';
                var titre = document.createElement('div');
                titre.className = 'dropdown-header px-2';
                titre.textContent = 'Copier ' + nom.toLowerCase() + ' vers…';
                menu.appendChild(titre);
                var fermer = function () { details.open = false; };
                menu.appendChild(bouton('Du lundi au vendredi', function () { copier(j, [1, 2, 3, 4, 5]); fermer(); }));
                menu.appendChild(bouton('Toute la semaine', function () { copier(j, [1, 2, 3, 4, 5, 6, 7]); fermer(); }));
                var cases = [];
                lignes.forEach(function (autre) {
                    var k = Number(autre.dataset.jour);
                    if (k === j) return;
                    var label = document.createElement('label');
                    label.className = 'dropdown-item d-flex align-items-center gap-2';
                    var c = document.createElement('input');
                    c.type = 'checkbox';
                    c.className = 'form-check-input m-0';
                    c.value = String(k);
                    // Sans nom : la case sert au menu, elle n'est pas envoyée avec le formulaire.
                    label.appendChild(c);
                    label.appendChild(document.createTextNode(nomDuJour(k)));
                    menu.appendChild(label);
                    cases.push(c);
                });
                var valider = bouton('Copier vers les jours cochés', function () {
                    copier(j, cases.filter(function (c) { return c.checked; }).map(function (c) { return Number(c.value); }));
                    cases.forEach(function (c) { c.checked = false; });
                    fermer();
                });
                valider.className = 'btn btn-primary btn-sm mt-1 w-100';
                menu.appendChild(valider);
                details.appendChild(menu);
                ligne.appendChild(details);
                // La ligne porte désormais un bouton : elle ne doit plus être masquée aux lecteurs d'écran.
                ligne.removeAttribute('aria-hidden');
            });
            // Un seul menu ouvert à la fois ; un clic ailleurs ou Échap le referme.
            document.addEventListener('click', function (e) {
                vue.querySelectorAll('details.sh-copier[open]').forEach(function (d) {
                    if (!d.contains(e.target)) d.open = false;
                });
            });
            vue.addEventListener('keydown', function (e) {
                if (e.key !== 'Escape') return;
                vue.querySelectorAll('details.sh-copier[open]').forEach(function (d) {
                    d.open = false;
                    d.querySelector('summary').focus();
                });
            });

            // Glisser le nom d'un jour sur une autre ligne y copie ses horaires.
            var copie = null;
            function ligneSous(e) {
                var el = document.elementFromPoint(e.clientX, e.clientY);
                var l = el ? el.closest('.sh-ligne[data-jour]') : null;
                return l && vue.contains(l) ? l : null;
            }
            function marquer(cible) {
                lignes.forEach(function (l) { l.classList.toggle('sh-cible', l === cible); });
            }
            vue.addEventListener('pointerdown', function (e) {
                var nom = e.target.closest('.sh-ligne[data-jour] .sh-jour');
                if (!nom || mode() !== 'perso' || (e.pointerType === 'mouse' && e.button !== 0)) return;
                copie = { source: nom.closest('.sh-ligne'), nom: nom };
                nom.setPointerCapture(e.pointerId);
                copie.source.classList.add('sh-source');
                vue.classList.add('est-en-copie');
                e.preventDefault();
            });
            vue.addEventListener('pointermove', function (e) {
                if (!copie) return;
                var l = ligneSous(e);
                marquer(l && l !== copie.source ? l : null);
            });
            function finirCopie(e, annule) {
                if (!copie) return;
                var l = annule ? null : ligneSous(e);
                var source = copie.source;
                source.classList.remove('sh-source');
                vue.classList.remove('est-en-copie');
                marquer(null);
                copie = null;
                if (l && l !== source) copier(Number(source.dataset.jour), [Number(l.dataset.jour)]);
            }
            vue.addEventListener('pointerup', function (e) { finirCopie(e, false); });
            vue.addEventListener('pointercancel', function (e) { finirCopie(e, true); });

            form.addEventListener('input', dessiner);
            form.addEventListener('change', dessiner);
            dessiner();
            // Les libellés sont ajustés à la largeur des barres : on les recalcule quand la police
            // de la page est chargée (elle est plus large que la police d'attente) et quand la
            // fenêtre change de taille.
            if (document.fonts && document.fonts.ready) document.fonts.ready.then(dessiner);
            window.addEventListener('resize', function () { if (!geste) dessiner(); });
            // Dans une fenêtre fermée, les barres n'ont pas de largeur et leur texte ne peut pas
            // être ajusté : l'aperçu se redessine quand la fenêtre s'ouvre.
            var fenetre = vue.closest('.modal');
            if (fenetre) fenetre.addEventListener('shown.bs.modal', dessiner);
            // De même pour un bloc replié puis montré (horaires d'une saison) : l'aperçu se
            // redessine quand sa largeur change.
            if (window.ResizeObserver) {
                var largeur = vue.clientWidth;
                new ResizeObserver(function () {
                    if (vue.clientWidth === largeur) return;
                    largeur = vue.clientWidth;
                    if (!geste) dessiner();
                }).observe(vue);
            }
        });
    });
})();
