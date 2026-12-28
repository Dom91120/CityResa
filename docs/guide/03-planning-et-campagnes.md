# 3. Planning et campagnes annuelles

Ce chapitre présente le planning des espaces (ses quatre vues, ses impressions, les blocages et les présences) puis les campagnes annuelles, qui permettent d'attribuer en une fois les créneaux hebdomadaires de la saison.

## 3.1 Le planning en vue semaine

**À quoi ça sert** — Voir l'occupation de tous vos espaces sur une semaine et réserver une case libre d'un clic.

**Qui** — Tout agent qui a accès au planning. Les boutons qui modifient quelque chose (blocage, nouvelle réservation, présences, glisser-déposer) demandent le droit d'écriture sur les réservations.

![Planning semaine](captures/planning-semaine.webp)

*Figure — le planning de la semaine du 21 au 27 décembre 2026 : une ligne par espace, une colonne par jour, la journée en cours mise en évidence, les vacances de Noël signalées en tête de colonne et le vendredi 25, férié, grisé comme le week-end.*

**Ce que l'on voit**

- Sous le titre : la période affichée, le nombre d'espaces et de créneaux réservés, et le rappel, à la ligne, « Cliquez sur une case pour réserver ».
- La barre d'outils : **Semaine type**, **Présences**, le bouton des éditions (**Semaine A4** au départ), **Bloquer un créneau** et **Nouvelle réservation**.
- Les onglets **Semaine**, **Mois**, **Jour** et **Liste**, la période en cours, encadrée de deux flèches pour passer à la période précédente ou suivante, avec dans le même cadre l'icône d'agenda qui ouvre un calendrier pour aller à une date, puis l'icône du calendrier fléché pour revenir à aujourd'hui.
- Sous le tableau des vues Semaine, Mois et Jour, une **légende** : ce que dit la couleur d'un créneau, fond et liseré (par défaut, le statut du dossier : ambre « À traiter », bleu « Complément demandé », rose « À signer », violet « Paiement attendu », vert « Confirmée », gris « Terminée »), le liseré en pointillés d'une **demande à traiter**, puis les fonds de cases : les hachures jaunes et grises d'un **blocage** et le fond propre à la vue (**Week-end et jours fériés** en vue Semaine, **Jour d'un autre mois** et **Jour férié** en vue Mois, **Fermé** en vue Jour).
- Les **jours fériés** sont grisés comme un week-end et nommés : sous la date de la colonne en vue Semaine (« Noël »), à côté du numéro du jour en vue Mois, dans le titre de la page en vue Jour. Ce sont ceux du **Calendrier** (un pont ajouté à la main compris) et les fériés légaux. Un jour férié reste réservable : il est seulement signalé. Le planning du matériel, le planning de service et les éditions PDF (planning de la semaine, feuille de salle) les signalent de la même façon.
- Les **vacances scolaires** du calendrier des saisons se voient par un filet bleu canard en haut du jour : avec la mention « vacances » sous la date en vue Semaine (leur nom au survol), leur nom à côté du numéro du premier jour et de chaque lundi en vue Mois, et dans le titre de la page en vue Jour. Le fond de la case ne change pas : un jour de vacances se réserve comme un autre. Sans vacances importées pour la saison (**Administration → Calendrier des saisons**), rien ne s'affiche. Le planning du matériel, le planning de service et les éditions PDF datées (planning hebdomadaire, feuille de salle) les signalent aussi ; la semaine type, qui n'a pas de date, non.
- Les filtres, à droite : **Sites** (le bouton au repère de carte) et **Espaces** (le bouton à la porte) ouvrent des cases à cocher : vous pouvez retenir plusieurs sites et plusieurs espaces ; rien de coché = tous. Viennent ensuite **Filtrer les créneaux** (le bouton à l'entonnoir) et **Affichage** (le bouton à la palette : couleur des créneaux et regroupement des espaces). Ces boutons sont réduits à leur icône ; leur nom et le choix en cours se lisent en les survolant. Un filtre actif se teinte en vert pâle et affiche le nombre de choix retenus (« 2 » sur le bouton des espaces : deux espaces cochés). Sur un écran assez large, vues, période et filtres tiennent sur une seule ligne.
- La grille : chaque espace avec son site, puis les sept jours. Chaque réservation est une étiquette avec son titre et ses horaires, teintée de la couleur du statut de son dossier : un fond clair, celui de la pastille du statut dans les listes, et un liseré plus soutenu à gauche. Les vignettes sont à angles droits. Au survol (ou au clavier), une bulle donne sur une première ligne le numéro du dossier, son titre, l'usager et l'espace, et sur une seconde la **pastille de statut**, la même que dans les listes (« À signer », « Paiement attendu », « Confirmée »…). Un dossier confirmé dont la caution n'est pas encore reçue y porte aussi la pastille **Caution à encaisser**. Le samedi et le dimanche sont grisés.

**Comment faire**

1. Cliquez sur **Planning** dans le menu de gauche : la semaine en cours s'affiche.
2. Changez de semaine avec les flèches, ou cliquez sur l'icône d'agenda de la période pour choisir une date.
3. Limitez l'affichage avec les filtres de sites et d'espaces : cochez un ou plusieurs choix, le menu reste ouvert ; le planning se met à jour quand vous le refermez (clic ailleurs ou touche Échap). Il en va de même des cases de **Filtrer les créneaux**.
4. Pour ne voir que certains créneaux, ouvrez **Filtrer les créneaux** : cochez un ou plusieurs **statuts du dossier** ou **types d'usager**, choisissez un **secteur** (salles ou sports, proposé si vous gérez les deux) ou saisissez le nom d'un usager, un titre ou un numéro de dossier puis validez avec la loupe. Le bouton passe en vert et indique le nombre de filtres ; une ligne sous la barre les rappelle, avec le lien **Retirer ces filtres**. Les blocages restent toujours affichés, et le sous-titre de la page indique combien de créneaux sont masqués.
5. Cliquez sur une étiquette pour ouvrir le dossier de réservation.
6. Cliquez sur une case vide pour saisir une réservation : la page « Nouvelle réservation » s'ouvre avec l'espace et la date déjà remplis.

**Règles à connaître**

- Le créneau d'un dossier **terminé** reste au planning : une semaine passée montre ce qui a eu lieu. Sa vignette est grise et atténuée (avec la mention « terminé » quand la couleur ne suit pas le statut) et ne se déplace plus ; elle n'occupe plus l'espace. Un dossier terminé puis **archivé** reste affiché de la même façon pendant trois ans (réglage **Dossiers archivés au planning**, voir le chapitre 9). Les dossiers refusés ou annulés n'y figurent jamais. Le filtre par statut et la légende « par statut » proposent **Terminée**.
- Une demande encore à traiter ou en attente d'un complément apparaît avec une bordure en pointillés, sur fond ambre (à traiter) ou bleu (complément demandé) ; quand la couleur suit l'espace ou le type d'usager, la mention « à traiter » le précise : le créneau est déjà bloqué, mais la décision reste à prendre.
- Les blocages (travaux, fermetures) apparaissent en **hachures jaunes et grises**, inclinées comme une signalisation de chantier, avec leur motif. Un blocage de quelques heures hachure la part de la case qui correspond à ses heures (la case va de minuit à minuit, de gauche à droite) ; son motif et ses heures s'y écrivent sur une ligne, sans sortir de la zone hachurée : quand elle est étroite, il n'en reste que l'icône d'interdiction. Un blocage **de 24 heures ou plus** est une **bande continue** qui traverse les jours concernés, avec son motif et sa période complète (jours et heures) écrits une fois par semaine quand la place le permet.
- **Un clic sur une zone hachurée ouvre la page du blocage** ; un clic sur la partie non hachurée d'une case réserve, comme d'habitude. Au survol des hachures, le motif et la période ne s'affichent en infobulle que si la case ne les écrit pas déjà en entier.
- Un jour **bloqué en entier ne se réserve pas** : la case ne propose plus de réservation (pas de survol vert, pas de « + » en vue Mois) et n'affiche pas les autres blocages plus courts du même espace ce jour-là, puisqu'il est déjà bloqué.
- Un jour bloqué en entier a toute sa case hachurée : en vue Semaine, la case de l'espace ce jour-là ; en vue Mois, la case du jour quand un seul espace est affiché (avec plusieurs espaces, seule la bande est hachurée). Le premier et le dernier jour d'un blocage long, pris en partie, sont hachurés en proportion de la même façon. En vue **Jour**, un blocage qui prend le jour entier hachure toute la ligne de l'espace, sans vignette : son motif et sa période s'écrivent en haut à gauche de la ligne, et un clic n'importe où sur la ligne hachurée ouvre le blocage ; un blocage de quelques heures hachure la ligne à ses heures, avec son motif et ses heures écrits en haut de la zone hachurée, et un clic sur cette zone ouvre le blocage. Toujours en vue **Jour**, un blocage ou une réservation qui s'étend sur plusieurs jours dit sa période à la place de ses heures : « du 09/12/2026 au 08/01/2027 » s'il prend le jour entier, sinon l'heure du jour et la date de l'autre bout (« à partir de 14h00 · jusqu'au 15/12/2026 ») ; le bord de la vignette reste droit, sans arrondi, du côté où il continue. 

![Un blocage long dans la vue Semaine](captures/planning-blocage-long.webp)

*Figure — la réfection du sol du Terrain multisport, une semaine de janvier 2027 : toute la ligne est hachurée, le motif et la période s'écrivent une fois.*

- Un agent rattaché à certains espaces ne voit que ceux-ci.

## 3.2 La vue jour

**À quoi ça sert** — Voir une journée heure par heure, tous espaces côte à côte.

**Qui** — Les mêmes agents que pour la vue semaine.

![Planning jour](captures/planning-jour.webp)

*Figure — la vue « Jour » d'un samedi : trois créneaux, un dossier confirmé en vert et deux demandes encore à traiter, en ambre et en pointillés.*

**Ce que l'on voit**

- Une **frise horaire** : une ligne par espace (nom, site) et les heures en haut, de 7 h à minuit (davantage si un créneau commence plus tôt). Avec beaucoup d'espaces, la page défile vers le bas ; avec un seul, toute la largeur sert à lire sa journée.
- Chaque réservation est placée et dimensionnée selon ses heures, avec son titre, ses heures et l'usager. Ici, à la Salle Gabriel Péri un éveil à la danse de 9 h 30 à 11 h 30. Deux créneaux simultanés dans un même espace s'empilent.
- Une demande pas encore décidée se reconnaît à son fond ambre et à sa bordure en pointillés. C'est le cas de l'exposition à la Salle Henri Matisse, de 10 h à 18 h, et du goûter d'anniversaire au Chalet des quatre vents, de 14 h à 18 h.
- Les heures où l'espace est **fermé** (hors de ses horaires d'ouverture, ceux de la saison s'il y en a) sont grisées ; un **blocage** apparaît hachuré. La légende le rappelle sous le tableau.

**Comment faire**

1. Cliquez sur l'onglet **Jour**, ou sur un numéro de jour dans la vue mois.
2. Passez d'un jour à l'autre avec les flèches.
3. Survolez la ligne d'un espace : la case de l'heure pointée affiche « + 15h ». Cliquez pour réserver cet espace à cette heure-là.

## 3.3 La vue mois

**À quoi ça sert** — Avoir une vue d'ensemble d'un mois, avec le nombre de réservations et de blocages par jour.

**Qui** — Les mêmes agents que pour la vue semaine.

![Planning mois](captures/planning-mois.webp)

*Figure — la vue « Mois » de décembre 2026 : les étiquettes des créneaux (en gris, ceux des dossiers terminés), les vacances de Noël signalées par leur filet et leur nom à partir du 19, un blocage le 29, et les jours fériés grisés et nommés (Noël, Jour de l'an).*

**Ce que l'on voit**

- Un calendrier du lundi au dimanche, qui déborde sur les jours des mois voisins.
- Dans chaque case : le numéro du jour (un clic ouvre la vue jour) et les étiquettes des créneaux avec leurs horaires, trois au plus ; au-delà, **+ 2 autres** ouvre la liste de toutes les réservations du jour. Tout blocage se lit en **bande hachurée**, avec le nom de l'espace et le motif : sur un seul jour pour quelques heures, avec ses heures ; d'un jour à l'autre pour un blocage plus long, avec ses dates. Un jour pris en partie n'a sa bande qu'à ses heures : la case va de minuit à minuit, de gauche à droite, et la bande d'un blocage de 8 h à 12 h n'en occupe que la portion correspondante, texte compris. Quand la bande est trop étroite pour son texte, survolez-la pour lire l'espace, le motif et les heures. Un clic sur la bande ouvre la page du blocage. Avec un seul espace affiché, c'est la case du jour qui est hachurée : un clic sur les hachures ouvre le blocage, et le numéro du jour s'y écrit en noir. Deux bandes au plus se dessinent par semaine : les blocages suivants comptent dans la pastille rouge **+ 1 blocage** à droite du numéro du jour ; survolez-la pour lire le motif, cliquez pour ouvrir la page du blocage, ou leur liste s'il y en a plusieurs. La fiche ouverte depuis le planning (dossier ou espace) y ramène par sa flèche de retour, sur la même vue et la même période, y compris après une action sur la fiche (accepter, modifier…) ; il en va de même depuis la semaine type, le planning de service (dossiers et fiches des personnes) et la fiche d'une personne.
- La couleur à gauche de chaque étiquette suit le mode de couleur choisi (ici, par statut du dossier).

**Comment faire**

1. Cliquez sur l'onglet **Mois**.
2. Cliquez sur le numéro d'un jour ou sur sa pastille pour ouvrir la vue jour correspondante.
3. Cliquez sur une étiquette pour ouvrir le dossier.

## 3.4 La vue liste

**À quoi ça sert** — Lire la période sous forme de tableau chronologique, plus facile à parcourir au clavier ou avec un lecteur d'écran.

**Qui** — Les mêmes agents que pour la vue semaine.

![Planning liste](captures/planning-liste.webp)

*Figure — la vue « Liste » de la semaine : deux créneaux avec leur date, leurs heures, leur espace, leur objet, l'usager et le statut du dossier.*

**Ce que l'on voit** — Un tableau avec les colonnes **Date**, **Heures**, **Espace** (précédé de sa couleur), **Objet** (titre et numéro du dossier), **Usager** et **Statut**. Les blocages y figurent aussi. Un blocage de plusieurs jours tient sur une ligne : sa date se lit « du … » puis, dessous, « au … », avec en regard l'heure de début et l'heure de fin quand il y en a.

**Comment faire**

1. Cliquez sur l'onglet **Liste**.
2. Changez de période avec les flèches, comme dans les autres vues.
3. Pour voir plus qu'une semaine, ouvrez le filtre **Période de la liste**, en tête du cadre de la période, avant la flèche de gauche : **Semaine** (par défaut, du lundi au dimanche), **2 semaines** (à partir du même lundi), **Mois** (le mois de cette date), **Trimestre** (son trimestre civil, de janvier à mars, d'avril à juin…), **Année** (du 1er janvier au 31 décembre) ou **Dates libres**. En dates libres, la période se saisit dans son cadre par ses deux jours : une icône d'agenda après le premier (« Du 16/12/2026 »), une autre après le dernier (« au 22/12/2026 ») ; la liste couvre au plus 92 jours. Les flèches avancent ou reculent d'une période entière ; en dates libres il n'y en a pas, la période se saisit.
3. Cliquez sur l'objet pour ouvrir le dossier.

## 3.5 Couleurs et vues enregistrées

**À quoi ça sert** — Adapter l'affichage du planning à votre besoin et retrouver d'un clic les réglages que vous utilisez souvent.

**Qui** — Chaque agent, pour lui-même.

**Ce que l'on voit**

- Quand des services sont décrits (chapitre 12), le bouton des filtres propose aussi **Service du dossier** : cochez un ou plusieurs services pour ne garder que les créneaux des dossiers qui leur sont confiés. Les fermetures restent affichées ; le filtre se retrouve dans le PDF de la semaine, l'export Excel et les vues enregistrées.
- Le menu **Affichage**, le bouton à la palette en bout de barre, règle d'abord la **couleur des créneaux**, avec trois modes : **par statut du dossier** (par défaut), **par espace** ou **par type d'usager**. Par statut et par type d'usager, toute la vignette est teintée ; par espace, seul le liseré prend la couleur de l'espace et le fond reste gris. La légende, sous le tableau, donne la couleur de chaque statut ou de chaque type d'usager.
- Le même menu propose, dans les vues Semaine et Jour, de **regrouper les espaces** : **sans regroupement** (par défaut), **par site** ou **par secteur** (salles, puis sports). Un bandeau ouvre alors chaque groupe, avec son nom et le nombre d'espaces. Le bouton passe en vert dès qu'un de ces deux réglages n'est pas celui par défaut.
- Le menu **Mes vues**, le bouton au marque-page tout à droite de la barre des filtres (le nombre de vues enregistrées s'affiche à côté de l'icône), liste vos vues enregistrées, chacune avec une croix pour la supprimer, et un champ **Nom de la vue** avec le bouton **Enregistrer**.

**Comment faire**

1. Réglez le planning comme vous le souhaitez : vue, sites, espaces, filtres des créneaux, couleur, regroupement.
2. Ouvrez **Mes vues** (le marque-page, à droite des filtres), saisissez un nom (par exemple « Gymnases, par statut ») et cliquez sur **Enregistrer**.
3. Pour retrouver cet affichage, ouvrez **Mes vues** et cliquez sur son nom.
4. Pour supprimer une vue, cliquez sur la croix à côté de son nom.

**Règles à connaître**

- Une vue mémorise la vue, les sites, les espaces, les filtres des créneaux, la couleur et le regroupement ; la date reste celle du jour.
- Le regroupement ne change que l'ordre et la présentation des lignes : les espaces affichés, les créneaux et le glisser-déposer restent les mêmes. Il ne s'applique ni à la vue Mois, ni à la vue Liste, ni au PDF.
- Douze vues au plus par agent. Les vues sont personnelles et ne se partagent pas.

## 3.6 Déplacer un créneau par glisser-déposer

**À quoi ça sert** — Décaler rapidement une séance directement depuis le planning.

**Qui** — Les agents qui ont le droit d'écriture sur les réservations.

**Ce que l'on voit** — Au survol, une étiquette déplaçable indique « glisser pour déplacer ». Pendant le déplacement, les cases où le dépôt est possible sont mises en évidence.

**Comment faire**

1. En vue **Semaine**, faites glisser l'étiquette vers un autre jour sur la ligne du même espace : les heures sont conservées.
2. En vue **Jour**, faites-la glisser vers la gauche ou la droite sur la ligne du même espace : elle se décale d'autant d'heures que vous la déplacez de cases, quel que soit l'endroit où vous l'avez saisie ; ses minutes et sa durée sont conservées. La case où elle commencera est mise en évidence.
3. Une fenêtre de confirmation rappelle la nouvelle date et les nouvelles heures. Cliquez sur **Confirmer**.
4. La page se recharge avec un message de réussite ou la raison du refus.

**Règles à connaître**

- Seules les réservations à traiter, en attente d'un complément, acceptées, signées ou confirmées se déplacent.
- Le glisser-déposer déplace une seule séance à la fois, sans changer d'espace ; il ne permet pas de modifier la durée. Pour une série ou un changement d'horaire plus complet, utilisez le crayon du créneau sur la fiche du dossier.
- Les mêmes contrôles que sur la fiche s'appliquent : horaires d'ouverture, disponibilité, régénération de la convention ou avenant si elle est signée.
- L'usager est prévenu par le courriel « Créneaux modifiés ».

## 3.7 Bloquer un créneau et fermeture exceptionnelle

**À quoi ça sert** — Rendre un espace indisponible (travaux, usage interne, fermeture annuelle) et, si des réservations sont déjà en place, les traiter en une seule fois.

**Qui** — Les agents qui ont le droit d'écriture sur les réservations, pour les espaces de leur périmètre.

**Ce que l'on voit**

- La fenêtre **Bloquer un créneau** : **Espace**, **Du**, **Au** (facultatif : vide, le blocage tient dans la journée ; rempli, il dure plusieurs jours, semaines ou mois), les interrupteurs **Premier jour entier** et **Dernier jour entier**, les heures **Début** et **Fin**, et le **Motif**. Un interrupteur activé fait disparaître l'heure correspondante : le premier jour est alors bloqué dès minuit, le dernier jusqu'à minuit. Le même jour, sans interrupteur, une heure de fin avant le début désigne le lendemain. Partout où la période est écrite, une heure n'apparaît que si vous en avez saisi une : « du Mar. 06/04/2027 à 14h00 au Jeu. 08/04/2027 » bloque à partir de 14 h le mardi, puis tout le mercredi et tout le jeudi.
- Si des réservations sont touchées, la page **Fermeture exceptionnelle** :
  - **Période** : les dates, le motif et le nombre de dossiers et de créneaux concernés ;
  - **Réservations concernées** : pour chaque dossier, son numéro, le demandeur, le statut, les créneaux touchés et, quand il y en a, jusqu'à trois créneaux de remplacement possibles ;
  - **Suite à donner** : **Annuler les créneaux touchés** et **Prévenir les usagers par courriel** ;
  - le bouton **Fermer l'espace**.
- La page d'un **blocage**, ouverte d'un clic sur son étiquette : à gauche l'espace et son site, le début, la fin et la durée, le motif, la personne qui l'a posé et la date ; à droite, **Réservations sur la période**, les créneaux restés en place malgré le blocage. Une pastille indique s'il est **À venir**, **En cours** ou **Terminé**. En haut à droite, pour qui a la main sur l'espace, les boutons **Modifier** et **Lever ce blocage**.

![Détail d'un blocage](captures/blocage.webp)

*Figure — le blocage « Maintenance de la régie lumière » de la Salle de la Folie Desmares : période, motif, auteur, et aucune réservation sur la période.*

**Comment faire**

1. Dans le planning, cliquez sur **Bloquer un créneau** (vous pouvez aussi poser un blocage depuis la fiche d'un espace).
2. Choisissez l'espace, la date (et la date de fin si le blocage dure plusieurs jours), puis les heures, ou activez **Premier jour entier** et **Dernier jour entier** pour bloquer des journées complètes ; saisissez le motif.
3. Cliquez sur **Bloquer**.
4. Si aucune réservation n'est touchée, le blocage est posé tout de suite.
5. Sinon, la page **Fermeture exceptionnelle** s'ouvre : relisez la liste, choisissez la suite à donner et cliquez sur **Fermer l'espace**.
6. Pour voir le détail d'un blocage (qui l'a posé, quand, quelles réservations restent sur la période), cliquez sur sa zone hachurée dans le planning, sur sa ligne dans la vue Liste ou sur sa période dans l'onglet **Blocages** de l'espace.
7. Pour changer la période ou le motif d'un blocage, ouvrez sa page et cliquez sur **Modifier** : la fenêtre reprend les dates, les heures et le motif en place ; corrigez-les puis cliquez sur **Enregistrer**.
8. Pour lever un blocage, ouvrez sa page, cliquez sur **Lever ce blocage** en haut à droite et confirmez. Vous pouvez aussi le lever depuis l'onglet **Blocages** de l'espace (la corbeille de sa ligne).

**Règles à connaître**

- Le blocage s'étend à la famille de l'espace : la salle elle-même, la salle qui la contient et ses sous-espaces.
- Les créneaux annulés sont retirés des dossiers et du montant dû.
- Un dossier dont tous les créneaux tombent pendant la fermeture n'est pas vidé : il est signalé « Tous ses créneaux : à annuler ou reporter depuis la fiche ».
- Chaque usager reçoit un courriel « Fermeture exceptionnelle » par dossier, avec ses créneaux concernés, les remplacements possibles et un lien pour convenir d'un report.
- Chaque dossier touché garde la trace de la fermeture dans son historique.
- Un blocage se modifie dans sa période et son motif, pas dans son espace : pour bloquer un autre espace, levez-le puis posez-en un nouveau.
- Modifier un blocage n'annule aucune réservation et ne prévient aucun usager : si des créneaux tombent dans la nouvelle période, un message le signale et ils s'affichent sous **Réservations sur la période**, à annuler ou reporter depuis leur dossier.
- Si le circuit d'un dossier demande une relecture ou un visa **avant une annulation** (chapitre 12), l'aperçu l'indique (« Avant l'annulation : … ») ; la fermeture laisse les créneaux de ce dossier en place et demande l'étape, avec la période et le motif. Vous les annulerez depuis la fiche du dossier une fois l'accord donné.
- Quand des services sont décrits (chapitre 12.4), la fermeture n'annule que les créneaux des dossiers de votre service : ceux d'un autre service sont marqués « … · décide de l'annulation » dans l'aperçu, laissés en place, et ce service est prévenu.

## 3.8 Imprimer le planning et la feuille de salle

**À quoi ça sert** — Disposer d'un planning papier pour l'affichage, le gardiennage ou la porte d'une salle.

**Qui** — Tout agent qui a accès au planning.

**Ce que l'on voit** — Un bouton en deux parties, le même que sur la semaine type. La partie gauche lance l'édition choisie en dernier et en porte l'icône et le libellé (**Semaine A4** au départ). La flèche à droite ouvre la liste des éditions : en choisir une ne génère rien, elle passe en gras dans la liste et le bouton prend son icône et son libellé. Le choix est retenu sur votre navigateur. Les éditions :

- **Semaine A4** : la semaine en PDF, une page par espace ;
- **Semaine A3** : la même édition sur une feuille deux fois plus grande ;
- **Feuille de salle** ou **Feuilles de salle** : les feuilles de salle de la semaine, en PDF. La ligne est au singulier quand un seul espace est affiché, au pluriel quand il y en a plusieurs. Dans ce cas, un seul PDF réunit une feuille par espace affiché, dans l'ordre du planning, chacune avec son QR code ; un espace sans réservation a aussi sa feuille. Les filtres **Sites** et **Espaces** limitent le lot ;
- **Export Excel** : la période affichée dans un classeur, avec une ligne par créneau ou blocage. Un blocage de plusieurs jours tient sur une ligne, avec son dernier jour dans la colonne **Jusqu'au** ; les colonnes **Début** et **Fin** restent vides pour un jour pris en entier.

**Comment faire**

1. Réglez les filtres de sites et d'espaces : le PDF reprend la sélection en cours, ainsi que les filtres des créneaux, rappelés sous le titre.
2. Cliquez sur la flèche du bouton des éditions, choisissez le format, puis cliquez sur le bouton lui-même, qui porte le même libellé. Le PDF s'affiche dans une page d'aperçu, d'où vous pouvez l'imprimer, le télécharger ou l'ouvrir dans un onglet.
3. Pour un tableur, choisissez **Export Excel** dans la liste, puis cliquez sur le bouton : le classeur reprend la période de la vue en cours (la semaine, le mois, le jour, ou la période choisie dans la vue Liste), les sites, les espaces et les filtres des créneaux.
4. Pour la feuille de salle, choisissez **Feuilles de salle** dans la liste, puis cliquez sur le bouton pour imprimer d'un coup celles de tous les espaces affichés, ou filtrez d'abord sur un site ou sur un seul espace (la ligne devient alors **Feuille de salle**). Elle est aussi disponible depuis la fiche de l'espace (**Feuille de salle (PDF, QR code)**).

**Règles à connaître**

- Le planning PDF est en paysage, en noir et blanc, daté de son édition, avec une page par espace, le week-end et les jours fériés grisés (le nom du férié sous la date), le nom des vacances scolaires sous la date des jours concernés (sans les griser), les fermetures hachurées et les chevauchements côte à côte. Un blocage qui couvre toute une journée hachure la colonne entière sans étirer les heures affichées ; sur la feuille de salle, il s'écrit « Toute la journée ».
- La feuille de salle (A4) présente le programme de la semaine, les consignes, le règlement et un QR code vers la page publique de l'espace.
- Le classeur Excel contient les colonnes Date, Début, Fin, Jusqu'au (pour un créneau qui se termine un autre jour), Site, Espace, Objet, Dossier, Usager, Type d'usager et Statut, avec un filtre automatique ; une seconde feuille rappelle la période et les filtres.
- Il n'existe pas de planning mensuel imprimable en PDF ni de version en couleur ; pour un mois ou une période libre, utilisez l'export Excel.

## 3.9 La semaine type

**À quoi ça sert** — Voir sur une seule semaine toutes les activités régulières d'une saison : qui occupe quel espace, quel jour, à quelle heure.

**Qui** — Tout agent qui a accès au planning.

![Semaine type](captures/planning-semaine-type.webp)

*Figure — la semaine type de la saison 2026-2027 : les séries hebdomadaires de chaque espace ramenées du lundi au dimanche.*

**Ce que l'on voit**

- En tête : le nombre de séries, de dossiers et d'espaces.
- Le bouton **Planning daté** (retour au planning) et le bouton du PDF, en deux parties, comme celui du planning : à gauche, il génère le PDF au format affiché (**Semaine A4** au départ) ; à droite, la flèche ouvre le choix **Semaine A4** ou **Semaine A3**, qui change le format sans rien générer. Le dernier format choisi est retenu sur votre poste.
- Les filtres : la saison (la saison active est indiquée), **Sites** et **Espaces** (plusieurs choix possibles, par cases à cocher, comme sur le planning).
- La grille : un espace par ligne, un jour par colonne. Chaque étiquette indique les horaires, le titre de l'activité, l'usager et le nombre de séances.

**Comment faire**

1. Dans le planning, cliquez sur **Semaine type**.
2. Choisissez la saison et, si besoin, le site ou l'espace.
3. Cliquez sur une étiquette pour ouvrir le dossier correspondant.
4. Au besoin, cliquez sur la flèche à droite du bouton du PDF pour choisir **Semaine A4** ou **Semaine A3**, puis cliquez sur le bouton pour l'imprimer au format affiché.

**Règles à connaître**

- Seuls les dossiers acquis (acceptés, signés ou confirmés) à récurrence hebdomadaire de la saison y figurent ; une demande encore à traiter n'apparaît pas.
- Le PDF édite la saison affichée, avec les sites et les espaces retenus.
- Un dossier qui se répète plusieurs jours par semaine apparaît dans chacun de ces jours.
- Sans saison déclarée, la page invite à en créer une dans Administration › Calendrier des saisons.

## 3.10 Les présences

**À quoi ça sert** — Constater après coup si l'usager est venu, et combien de temps, pour chaque créneau passé.

**Qui** — Les agents qui ont le droit d'écriture sur les réservations, pour les espaces de leur périmètre.

![Présences](captures/planning-presences.webp)

*Figure — l'écran « Présences » de la semaine : deux créneaux restent à constater, avec les boutons Présent et Absent.*

**Ce que l'on voit**

- En tête : le bilan de la semaine (créneaux passés, présents, absents sans prévenir, heures constatées sur heures prévues) ; tant que rien n'est constaté, comme sur la figure, il indique « aucun constat pour l'instant ».
- La navigation de semaine en semaine et le bouton **Planning**.
- Les onglets **À constater** et **Tous les créneaux passés**, et le filtre **Site**.
- Le tableau : **Créneau**, **Espace**, **Dossier**, **Constat**. Dans la colonne Constat : les boutons **Présent** et **Absent** (aucun des deux enfoncé = non constaté), les heures d'arrivée et de départ réellement constatées (préremplies avec celles du créneau, grisées si l'usager est absent), une **Remarque** et le bouton à la coche (**Enregistrer le constat**), le tout sur une seule ligne.

**Comment faire**

1. Dans le planning, cliquez sur **Présences** (ou, depuis la fiche d'un dossier, sur **Présences** au-dessus de la liste des créneaux).
2. Pour chaque créneau, cliquez sur **Présent** ou **Absent**.
3. Si l'usager est arrivé ou parti à d'autres heures que prévu, corrigez les heures.
4. Ajoutez une remarque si besoin, puis cliquez sur le bouton à la coche, en bout de ligne, pour enregistrer.
5. Pour corriger ou effacer un constat, ouvrez l'onglet **Tous les créneaux passés** ; cliquez de nouveau sur le bouton enfoncé (**Présent** ou **Absent**) pour qu'aucun ne le soit, puis sur le bouton à la coche : le créneau redevient « à constater ».

**Règles à connaître**

- Sur la fiche du dossier, la pastille du créneau devient « Présent » avec les heures constatées, ou « Absent sans prévenir ».
- Les constats servent aux statistiques de présence (heures réellement occupées, absences non signalées) et au compteur **Absences non signalées** de la fiche de l'usager. Ils ne changent ni la valorisation des avantages en nature ni la redevance : l'espace était réservé, la valorisation compte toujours les heures réservées.
- La fiche de l'usager compte ses absences non signalées.
- Quand des services sont décrits, vous ne voyez et ne constatez que les créneaux des dossiers de votre service (et ceux sans service) ; un agent sans service les constate tous.
- Il n'y a pas de relance automatique des constats manquants.

## 3.11 L'envoi hebdomadaire du planning

**À quoi ça sert** — Recevoir chaque semaine par courriel le planning des espaces dont vous avez la charge.

**Qui** — Les agents gestionnaires ou notifiés d'au moins un espace, qui acceptent les courriels. Le réglage est fait par un administrateur.

**Ce que l'on voit** — Un courriel « Planning hebdomadaire » avec, en pièce jointe, le planning PDF de la semaine (une page par espace, comme le menu **Imprimer**) et, dans le corps du message, le résumé des créneaux par espace : jour, heures, objet, usager et fermetures.

**Comment faire** (administrateur)

1. Ouvrez **Paramètres › Réservations**.
2. Activez **Planning hebdomadaire par courriel aux gestionnaires**.
3. Choisissez le **Jour d'envoi du planning hebdomadaire** (lundi par défaut).
4. Enregistrez.

**Règles à connaître**

- L'envoi est désactivé par défaut.
- Du lundi au jeudi, c'est la semaine en cours qui est envoyée ; du vendredi au dimanche, la semaine suivante.
- Un agent reçoit un seul envoi par jour, au format A4.
- Les adresses supplémentaires à notifier saisies dans les paramètres ne reçoivent pas ce planning.

## 3.12 Les campagnes de créneaux

**À quoi ça sert** — Organiser chaque saison l'attribution des créneaux hebdomadaires : les associations déposent leurs vœux sur le portail, la Ville arbitre les conflits par priorité et attribue en lot.

**Qui** — Les agents qui ont le droit d'écriture sur les réservations ; la suppression d'une campagne demande le droit de suppression. Le module Campagnes doit être activé. Un agent ne voit que les campagnes qui touchent ses espaces, et ne **conduit** (ouvrir, modifier, arbitrer, prévenir, supprimer) que celles dont tous les espaces sont dans son périmètre et dont il fait partie du service (chapitre 12).

![Liste des campagnes](captures/campagnes.webp)

*Figure — la liste des campagnes : une campagne « Créneaux annuels 2026-2027 » en instruction.*

**Ce que l'on voit**

- Le bouton **Nouvelle campagne**.
- Le tableau : **Campagne**, **Saison**, **État**, **Date limite**, **Espaces**, **En attente**, **Attribués**, **Refusés**, et l'œil qui ouvre la campagne, comme son nom.

**Comment faire — créer une campagne**

1. Cliquez sur **Campagnes** dans le menu de gauche, puis sur **Nouvelle campagne**.
2. Renseignez le **Nom de la campagne**, la **Saison**, la **Date limite de dépôt** et les **Consignes aux demandeurs** (pièces à fournir, critères, calendrier).
3. Cochez les **Espaces ouverts aux vœux** ; si vous n'en cochez aucun, tous les espaces publics sont ouverts.
4. Cliquez sur **Créer la campagne**. Elle reste en brouillon.
5. Sur sa fiche, ouvrez le menu « ... » et choisissez **Ouvrir le dépôt des vœux**.

**Règles à connaître** — Une campagne passe par quatre états :

| État | Signification | Action du menu « ... » |
| --- | --- | --- |
| Brouillon | Invisible des usagers | **Ouvrir le dépôt des vœux** |
| Dépôt ouvert | Les usagers déposent et retirent leurs vœux dans « Mes vœux » | **Clore le dépôt et instruire** ou **Repasser en brouillon** |
| En instruction | Dépôt clos : la Ville arbitre et attribue | **Clôturer la campagne** ou **Ouvrir le dépôt des vœux** (réouverture) |
| Clôturée | Décisions rendues et communiquées | **Clore le dépôt et instruire** (retour en instruction) |

- La date limite est indicative : c'est vous qui closez le dépôt depuis la fiche.
- Les vœux sont contrôlés par les règles de l'espace au moment du dépôt.
- Le formulaire ne propose que les espaces de votre périmètre ; si vous n'en cochez aucun, la campagne porte sur tous ceux-là (et sur tous les espaces publics pour un agent sans périmètre).
- Si la Ville a déclaré ses services, la campagne est **conduite par un service** : le vôtre si vous n'en avez qu'un, sinon celui que vous choisissez. Les autres agents la consultent.
- **Plusieurs campagnes peuvent être ouvertes en même temps** (les gymnases par le Service des sports, les salles par la Vie associative), à condition de ne partager aucun espace : l'ouverture est refusée sinon.
- Décider d'un vœu reste réglé par espace : il faut avoir la charge de l'espace du vœu.
- **Saisir un vœu à la place d'une organisation** : sur la fiche d'une campagne au dépôt ouvert ou en instruction, le bouton **Saisir un vœu** enregistre la demande reçue sur papier, par téléphone ou au guichet (organisation, espace de votre périmètre, jour, horaire, activité). Le vœu est contrôlé par les mêmes règles et s'arbitre comme les autres. Tant que le dépôt est ouvert, la corbeille de la ligne retire un vœu saisi par erreur. C'est la seule façon de recueillir les vœux quand le portail est fermé.

![Saisir un vœu pour une organisation](captures/campagne-voeu.webp)

*Figure — la fenêtre « Saisir un vœu » : l'organisation, l'espace, le jour, l'horaire et l'activité, comme sur le formulaire du portail.*

- **Portail fermé** : à « Prévenir les demandeurs », chaque organisation reçoit aussi, par courriel, la convention de chaque créneau attribué, à retourner signée.

## 3.13 Instruire une campagne

**À quoi ça sert** — Décider, vœu par vœu ou automatiquement, quels créneaux sont attribués, puis prévenir les demandeurs.

**Qui** — Les agents qui ont le droit d'écriture sur les réservations.

![Fiche d'une campagne](captures/campagne.webp)

*Figure — une campagne en instruction : compteurs, consignes, et pour la Salle de la Folie Desmares un vœu attribué (avec son dossier), un vœu en attente qui le chevauche (« 1 conflit ») et un vœu refusé avec son motif.*

**Ce que l'on voit**

- En tête : le nom, l'état, la saison, la date limite et le nombre de vœux et d'organisations ; les boutons **Arbitrer automatiquement**, **Prévenir les demandeurs** (quand des décisions restent à annoncer), **Modifier** et le menu « ... ».
- Quatre compteurs : **En attente**, **Attribués**, **Refusés**, **À prévenir**.
- Les consignes aux demandeurs.
- Un onglet par espace, avec le nombre de vœux. Pour chaque vœu : le **Créneau souhaité** (jour, heures, « Hors vacances scolaires » ou « Vacances comprises »), le **Demandeur** avec sa pastille de priorité, l'**Activité**, la date de dépôt et la **Décision** (En attente, Attribué avec le numéro du dossier créé, Refusé avec le motif). Une pastille signale les vœux en conflit avec un autre.
- Les boutons de chaque ligne : la coche (**Attribuer**), le champ **Motif** et la croix (**Refuser**), la flèche circulaire (**Remettre en attente**).

**Comment faire**

1. Une fois le dépôt clos, ouvrez la campagne.
2. Pour laisser l'application trancher, cliquez sur **Arbitrer automatiquement** et confirmez.
3. Pour décider vous-même, sur la ligne d'un vœu : cliquez sur la coche pour l'attribuer, ou saisissez un motif et cliquez sur la croix pour le refuser.
4. Vérifiez les vœux restés « En attente » : le motif indique le créneau déjà occupé. Décidez au cas par cas.
5. Cliquez sur **Prévenir les demandeurs** : chaque organisation reçoit un seul courriel récapitulant ses créneaux attribués (avec le numéro de dossier) et ses vœux refusés (avec le motif). Si le circuit de la campagne prévoit un visa ou une relecture (chapitre 12.8), l'envoi est retenu : l'étape est demandée d'office, et vous prévenez les demandeurs une fois l'accord donné. La carte **Circuit**, en haut de la fiche, en montre l'état.
6. Ouvrez le menu « ... » et choisissez **Clôturer la campagne**.

**Règles à connaître**

- L'ordre de priorité est le suivant : 1. Ville, 2. Collectivité ou scolaire, 3. Association conventionnée, 4. Association, 5. Entreprise, particulier ou autre. Le caractère « conventionnée » se coche sur la fiche de l'usager.
- L'arbitrage automatique retient les vœux par priorité, puis par ancienneté de dépôt ; un vœu en conflit avec un vœu retenu est refusé avec le motif « Créneau attribué en priorité à… ».
- Chaque vœu attribué crée un dossier sur toute la saison, chaque semaine le jour demandé, hors jours fériés et, si demandé, hors vacances scolaires. Attribué quand la saison a déjà commencé, il part du lendemain de l'attribution : aucune séance passée n'est créée. Le dossier est « À signer » (convention à signer) quand la signature électronique est active, sinon « Confirmée ».
- Si le créneau est déjà pris par une réservation (un conseil municipal, par exemple), le vœu reste en attente avec le motif.
- Un créneau attribué par une campagne ne porte pas la caution de l'espace, sauf si l'administrateur a activé **Caution sur les créneaux de campagne** dans les paramètres (chapitre 9). Le courriel « réponse à vos vœux » mène à « Mes réservations », où l'organisation retrouve ses dossiers.
- Les vœux ne sont pas classés par ordre de préférence et aucun courriel n'annonce l'ouverture du dépôt : les usagers découvrent la campagne dans « Mes vœux ».

> **Astuce** — Avant d'arbitrer, vérifiez sur la fiche des usagers que les associations conventionnées sont bien signalées : c'est ce qui les fait passer avant les autres associations.
