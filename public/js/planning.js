// Planning : clic sur une case (jour de la semaine, heure de la frise) → création d'une réservation
// pré-remplie ; impression ; glisser-déposer d'un créneau sur une autre case du même espace (le serveur vérifie
// règles et disponibilité, puis la page se recharge avec son message).
// Aucun attribut inline (CSP à nonce).
(function () {
    'use strict';

    var hm = function (m) { return String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0'); };

    // Où le créneau arrive s'il est lâché sur cette case.
    // Vue Semaine : la case est un jour, les heures sont conservées.
    // Vue Jour (frise) : le créneau se décale d'autant d'heures que le pointeur a parcouru de cases
    // depuis la prise, quel que soit l'endroit où on l'a saisi ; ses minutes et sa durée sont conservées.
    // Rend null si le dépôt n'a pas de sens ici.
    function arrivee(evt, td, x, departX) {
        if (td.dataset.espaceId !== evt.dataset.espaceId) return null;
        if (!td.classList.contains('frise-case')) return { cible: td, debutMin: Number(evt.dataset.debutMin) };
        // Un créneau commencé la veille ne se déplace pas depuis la frise d'un autre jour.
        if (td.dataset.jour !== evt.dataset.jour) return null;
        var largeur = td.getBoundingClientRect().width || 1;
        var debutMin = Number(evt.dataset.debutMin) + Math.round((x - departX) / largeur) * 60;
        debutMin = Math.max(0, Math.min(1439, debutMin));
        var heure = hm(Math.floor(debutMin / 60) * 60);
        var cible = td;
        Array.prototype.forEach.call(td.parentElement.children, function (c) { if (c.dataset.heure === heure) cible = c; });
        return { cible: cible, debutMin: debutMin };
    }

    function deposer(evt, cellule, debutMin) {
        var csrf = document.querySelector('[data-planning-csrf]');
        if (!csrf) return;
        var duree = Number(evt.dataset.dureeMin);
        if (!duree || Number.isNaN(debutMin)) return;
        if (cellule.dataset.jour === evt.dataset.jour && debutMin === Number(evt.dataset.debutMin)) return;
        var finMin = (debutMin + duree) % 1440;
        var texte = 'Déplacer « ' + (evt.dataset.titre || 'ce créneau') + ' » au ' + cellule.dataset.jour.split('-').reverse().join('/') + ' de ' + hm(debutMin) + ' à ' + hm(finMin) + ' ? Le serveur vérifie les horaires et la disponibilité ; l\'usager est prévenu par courriel.';
        var jour = cellule.dataset.jour;
        var envoyer = function () {
            var fd = new FormData();
            fd.set('csrf_token', csrf.dataset.planningCsrf);
            fd.set('date', jour);
            fd.set('heure_debut', hm(debutMin));
            fd.set('heure_fin', hm(finMin));
            fd.set('portee', 'cette');
            fd.set('prevenir', 'on');
            evt.classList.add('evt--en-cours');
            fetch('/reservations/' + evt.dataset.reservationId + '/creneaux/' + evt.dataset.creneauId + '/modifier', {
                method: 'POST', body: fd, credentials: 'same-origin', redirect: 'manual'
            }).then(function () { location.reload(); }, function () { location.reload(); });
        };
        // La fenêtre de confirmation de l'application, comme partout ailleurs : la boîte native du
        // navigateur n'est pas affichée dans tous les contextes (navigateur intégré), et le
        // déplacement était alors abandonné sans rien dire. Elle ne sert que de repli.
        if (window.confirmerModal && window.confirmerModal(texte, envoyer)) return;
        if (window.confirm(texte)) envoyer();
    }

    // La bulle d'un créneau (dossier, puis pastille de statut) : une seule, posée sous le créneau
    // survolé ou au-dessus s'il est en bas de l'écran, hors du tableau qui la rognerait.
    function bulleCreneaux() {
        var bulle = document.createElement('div');
        bulle.className = 'bulle-evt';
        bulle.setAttribute('aria-hidden', 'true');
        document.body.appendChild(bulle);
        var montre = null;
        function cacher() { montre = null; bulle.classList.remove('visible'); }
        function montrer(a) {
            var source = a.querySelector('.evt-bulle');
            if (!source || a === montre) return;
            montre = a;
            bulle.replaceChildren.apply(bulle, Array.prototype.map.call(source.children, function (n) { return n.cloneNode(true); }));
            bulle.classList.add('visible');
            var r = a.getBoundingClientRect();
            var b = bulle.getBoundingClientRect();
            var gauche = Math.max(8, Math.min(r.left, window.innerWidth - b.width - 8));
            var haut = r.bottom + 6 + b.height > window.innerHeight ? r.top - b.height - 6 : r.bottom + 6;
            bulle.style.left = gauche + 'px';
            bulle.style.top = Math.max(8, haut) + 'px';
        }
        var creneau = function (e) { return e.target instanceof Element ? e.target.closest('a.evt') : null; };
        document.addEventListener('mouseover', function (e) { var a = creneau(e); if (a) montrer(a); else cacher(); });
        document.addEventListener('focusin', function (e) { var a = creneau(e); if (a) montrer(a); else cacher(); });
        document.addEventListener('focusout', cacher);
        document.addEventListener('dragstart', cacher);
        document.addEventListener('scroll', cacher, true);
        document.addEventListener('mouseleave', cacher);
    }

    document.addEventListener('DOMContentLoaded', function () {
        bulleCreneaux();
        // Un clic dans la zone hachurée d'une case ouvre le blocage, au lieu de réserver comme
        // dans le reste de la case. La page décrit les zones de chaque case (data-blocages :
        // [gauche %, largeur %, id]). En phase de capture, avant le clic « réserver » de la case.
        function zoneBloquee(e) {
            if (!e.target.closest || e.target.closest('a, button, input, label, .evt')) return null;
            var c = e.target.closest('[data-blocages]');
            if (!c) return null;
            var r = c.getBoundingClientRect();
            var x = ((e.clientX - r.left) / r.width) * 100;
            var zones;
            try { zones = JSON.parse(c.dataset.blocages); } catch (_) { return null; }
            for (var i = 0; i < zones.length; i++) {
                if (x >= zones[i][0] && x <= zones[i][0] + zones[i][1]) return { case: c, id: zones[i][2], texte: zones[i][3] || '' };
            }
            return null;
        }
        document.addEventListener('click', function (e) {
            var z = zoneBloquee(e);
            if (!z) return;
            e.stopPropagation();
            e.preventDefault();
            location.href = '/planning/blocage/' + z.id;
        }, true);
        // La case affiche-t-elle en entier le texte de ce blocage ? Une bande : son texte complet
        // court sur la rangée (bande--sans-bulle) ; un blocage de quelques heures ou une mention :
        // son texte n'est pas rogné.
        function texteEntier(c, id) {
            var el = c.querySelector('a[href="/planning/blocage/' + id + '"]');
            if (!el) return false;
            if (el.classList.contains('bande')) return el.classList.contains('bande--sans-bulle');
            var t = el.querySelector('.evt-titre, .frise-bloque-texte') || el;
            return t.scrollWidth <= t.clientWidth + 1;
        }
        // Le curseur, le fond et l'infobulle de la case disent ce que fera le clic. Sur les
        // hachures : pas de survol vert ni de « Cliquer pour réserver », et le texte du blocage
        // en infobulle seulement si la case ne l'affiche pas déjà en entier.
        document.addEventListener('mousemove', function (e) {
            var c = e.target.closest ? e.target.closest('[data-blocages]') : null;
            var z = c ? zoneBloquee(e) : null;
            document.querySelectorAll('.sur-blocage').forEach(function (el) {
                if (z && el === z.case) return;
                el.classList.remove('sur-blocage');
                if (el.dataset.titreCase) el.setAttribute('title', el.dataset.titreCase); else el.removeAttribute('title');
            });
            if (!z) return;
            if (!z.case.classList.contains('sur-blocage')) {
                z.case.dataset.titreCase = z.case.getAttribute('title') || '';
                z.case.classList.add('sur-blocage');
            }
            var titre = texteEntier(z.case, z.id) ? '' : z.texte;
            if (titre) z.case.setAttribute('title', titre); else z.case.removeAttribute('title');
        });
        // Hachures des blocages : chaque élément hachuré dessine les siennes à partir de son coin
        // haut gauche. Pour qu'elles se prolongent d'une case à l'autre, on décale celles de chacun
        // (--ph) selon sa position dans la page : des rayures à 45°, au pas de 16 px, sont les
        // mêmes partout où (x + y) / √2 a le même reste. --lc (largeur) sert aux cases bloquées
        // en partie, dont les couches partent d'un pourcentage de la case.
        function calerHachures() {
            var mesures = [];
            document.querySelectorAll('.bande:not(.bande--vide), .jour-bloque, .fonds-bloques, .frise-bloque').forEach(function (el) {
                var r = el.getBoundingClientRect();
                mesures.push([el, r.left + el.clientLeft + window.scrollX, r.top + el.clientTop + window.scrollY, el.clientWidth]);
            });
            mesures.forEach(function (m) {
                var ph = -(((m[1] + m[2]) * Math.SQRT1_2) % 16);
                m[0].style.setProperty('--ph', ph.toFixed(2) + 'px');
                m[0].style.setProperty('--lc', m[3] + 'px');
            });
        }
        // Le texte d'une bande : la version complète (jours et heures, celle de la bulle) quand
        // elle tient dans la largeur de la bande, la version courte sinon.
        function choisirTextesBandes() {
            document.querySelectorAll('.bande-texte').forEach(function (t) {
                t.classList.add('bande-texte--long');
                if (t.scrollWidth > t.clientWidth + 1) t.classList.remove('bande-texte--long');
            });
            // Texte complet affiché : la bulle au survol ne s'ouvre sur aucun morceau de la
            // bande. Les morceaux se suivent dans la page, celui qui porte le texte en tête de
            // rangée : chacun reprend l'état du dernier texte rencontré pour son blocage.
            var complet = {};
            document.querySelectorAll('a.bande').forEach(function (b) {
                var href = b.getAttribute('href');
                var t = b.querySelector('.bande-texte');
                if (t) complet[href] = t.classList.contains('bande-texte--long');
                b.classList.toggle('bande--sans-bulle', !!complet[href]);
            });
        }
        // Un blocage écrit sur ses hachures (quelques heures, ou sa zone en vue Jour) :
        // son infobulle ne sert que si son texte est rogné.
        function infobullesBlocs() {
            document.querySelectorAll('a.evt--texte, a.frise-bloque').forEach(function (a) {
                if (a.dataset.titre === undefined) a.dataset.titre = a.getAttribute('title') || '';
                var t = a.querySelector('.evt-titre, .frise-bloque-texte') || a;
                if (t && t.scrollWidth <= t.clientWidth + 1) a.removeAttribute('title'); else a.setAttribute('title', a.dataset.titre);
            });
        }
        // Vue Mois : le numéro du jour et le « + » s'écrivent en noir quand ils tombent sur les
        // hachures d'un blocage, et gardent leur couleur ailleurs (case bloquée en partie).
        function contrasteNumeros() {
            document.querySelectorAll('.mois-jour[data-blocages]').forEach(function (c) {
                var zones;
                try { zones = JSON.parse(c.dataset.blocages); } catch (_) { return; }
                var r = c.getBoundingClientRect();
                c.querySelectorAll('.num > *').forEach(function (el) {
                    var e = el.getBoundingClientRect();
                    var x = ((e.left + e.width / 2 - r.left) / r.width) * 100;
                    var sur = zones.some(function (z) { return x >= z[0] && x <= z[0] + z[1]; });
                    el.classList.toggle('sur-hachures', sur);
                });
            });
        }
        function ajuster() { calerHachures(); choisirTextesBandes(); infobullesBlocs(); contrasteNumeros(); }
        ajuster();
        window.addEventListener('resize', ajuster);
        window.addEventListener('load', ajuster);
        if (window.ResizeObserver) {
            var grille = document.querySelector('.planning, .mois-grille');
            if (grille) new ResizeObserver(ajuster).observe(grille);
        }
        document.querySelectorAll('.jour-cellule[data-creer]').forEach(function (td) {
            td.addEventListener('click', function (e) {
                if (e.target.closest('a')) return;
                location.href = td.dataset.creer;
            });
        });

        var enCours = null;
        var departX = 0;
        // La case mise en évidence : celle où le créneau commencera.
        var surlignee = null;
        var surligner = function (cible) {
            if (surlignee === cible) return;
            if (surlignee) surlignee.classList.remove('depot-possible');
            surlignee = cible;
            if (surlignee) surlignee.classList.add('depot-possible');
        };
        document.querySelectorAll('a.evt[data-creneau-id]').forEach(function (a) {
            a.setAttribute('draggable', 'true');
            a.addEventListener('dragstart', function (e) {
                enCours = a;
                departX = e.clientX;
                a.classList.add('evt--glisse');
                if (e.dataTransfer) { e.dataTransfer.effectAllowed = 'move'; e.dataTransfer.setData('text/plain', a.dataset.creneauId); }
            });
            a.addEventListener('dragend', function () {
                a.classList.remove('evt--glisse');
                surligner(null);
                enCours = null;
            });
        });
        // Une zone de dépôt et la case qu'elle désigne sous le pointeur.
        // Vue Semaine : la cellule du jour. Vue Jour : la ligne entière de la frise, vignettes comprises
        // — le dépôt aboutit aussi quand le pointeur est sur une vignette, la sienne ou une autre.
        var zone = function (el, caseSous) {
            el.addEventListener('dragover', function (e) {
                var td = enCours ? caseSous(e.clientX) : null;
                var ou = td ? arrivee(enCours, td, e.clientX, departX) : null;
                if (!ou) { surligner(null); return; }
                e.preventDefault();
                if (e.dataTransfer) e.dataTransfer.dropEffect = 'move';
                surligner(ou.cible);
            });
            el.addEventListener('dragleave', function (e) {
                // En restant dans la zone (d'une case à sa voisine), le survol suivant remet la bonne en évidence.
                if (!e.relatedTarget || !el.contains(e.relatedTarget)) surligner(null);
            });
            el.addEventListener('drop', function (e) {
                var td = enCours ? caseSous(e.clientX) : null;
                var ou = td ? arrivee(enCours, td, e.clientX, departX) : null;
                surligner(null);
                if (!ou) return;
                e.preventDefault();
                deposer(enCours, ou.cible, ou.debutMin);
            });
        };
        document.querySelectorAll('.jour-cellule[data-jour][data-espace-id]:not(.frise-case)').forEach(function (td) {
            zone(td, function () { return td; });
        });
        document.querySelectorAll('.frise-cases').forEach(function (cases) {
            zone(cases.parentElement, function (x) {
                var trouvee = null;
                Array.prototype.forEach.call(cases.children, function (c) {
                    var r = c.getBoundingClientRect();
                    if (x >= r.left && x < r.right) trouvee = c;
                });
                return trouvee;
            });
        });
    });
})();
