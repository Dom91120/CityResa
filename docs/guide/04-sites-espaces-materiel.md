# 4. Sites, espaces et matériel

Ce chapitre explique comment décrire les lieux de la Ville (sites), ce qui s'y réserve (espaces) et le matériel prêté avec les réservations : c'est le catalogue sur lequel reposent toutes les demandes.

## 4.1 La liste des sites

**À quoi ça sert** — Un site est un lieu physique (bâtiment, complexe sportif, parc) qui regroupe un ou plusieurs espaces réservables. La liste donne une vue d'ensemble des lieux de la Ville.

**Qui** — Tous les agents peuvent la consulter, chacun dans son périmètre : un agent ne voit que les sites qui portent au moins un de ses espaces (ceux de son secteur, ou ceux auxquels il est rattaché), et n'y compte que ses espaces. Un site encore sans espace reste visible de tous ; un agent transversal voit tout. La création et la modification demandent le droit d'écriture sur « Sites et espaces » (gestionnaires et agents par défaut) ; la suppression est réservée aux gestionnaires et administrateurs, et n'est proposée que si l'on voit tous les espaces du site.

![Liste des sites](captures/sites.webp)

*Figure — la liste des sites vue par une gestionnaire du secteur Salles : ses 5 sites, avec leur vignette, leur adresse, leur téléphone, le nombre d'espaces rattachés et leur état. La Ville en compte 13.*

**Ce que l'on voit**

- En haut, le nombre de sites à votre portée (5 sur la figure, 13 pour toute la Ville) et le bouton **Nouveau site**.
- Une zone de recherche (nom, adresse, ville) et un filtre **États** (Tous, Actifs, Inactifs).
- Pour chaque site : sa photo principale, son nom, l'adresse postale, le téléphone (un clic lance l'appel sur un poste qui le permet ; un tiret s'il n'est pas renseigné), le nombre d'espaces (Maison Blanche en compte 4), l'état **Actif**, puis deux icônes : l'œil pour ouvrir la fiche, le crayon pour la modifier.
- Les colonnes marquées de flèches se trient d'un clic sur leur titre.

**Comment faire — créer un site**

1. Cliquez sur **Nouveau site**.
2. Renseignez le **Nom du site**. L'**Adresse courte (slug)** se propose toute seule d'après le nom ; c'est un identifiant unique du site, sans accent ni espace. Elle n'apparaît dans aucune adresse du portail : ce sont les adresses courtes des espaces qui forment celles de leurs pages.
3. Complétez l'adresse, le code postal et la ville. Si vous connaissez la **Latitude** et la **Longitude**, saisissez-les : la carte de la fiche et son lien **Ouvrir dans Google Maps** pointeront exactement sur le site (sans elles, ils se fondent sur l'adresse).
4. Ajoutez le téléphone, le courriel et les informations **Accès, transports, stationnement** (elles sont reprises sur le portail).
5. Laissez **Site actif** coché et réglez la **Position** (ordre d'affichage, le plus petit en premier). Si le module Personnel de service est actif, l'interrupteur **Affectation automatique du personnel de service** décide, pour ce site, si la personne disponible est affectée d'office aux créneaux réservés ou seulement proposée au gestionnaire (chapitre 11).
6. Enregistrez.

**Règles à connaître**

- Un site inactif n'apparaît plus sur le portail ni dans les listes de choix.
- Un site qui porte encore des espaces ne peut pas être supprimé : il est seulement désactivé.
- Deux sites ne peuvent pas avoir la même adresse courte.

## 4.2 La fiche d'un site

**À quoi ça sert** — Consulter toutes les informations d'un lieu, ses photos et la liste de ses espaces, et ajouter un espace sur ce site.

**Qui** — Tous les agents en lecture ; les gestionnaires et agents en écriture pour modifier et ajouter des photos.

![Fiche d'un site](captures/site.webp)

*Figure — la fiche du site Maison Blanche : synthèse, photo principale, les quatre salles du site et la carte.*

**Ce que l'on voit**

- En haut : le nom et l'adresse du site, et le bouton **Modifier**. Pour ajouter un espace, utilisez **Ajouter** dans le bloc **Espaces du site** ; pour désactiver ou supprimer le site (gestionnaires), ouvrez **Modifier** : le bouton est en bas du formulaire.
- Le bloc **Synthèse** : adresse, téléphone, description, accès et transports, et la façon dont le personnel de service y est affecté.
- Le bloc **Carte**, sous la synthèse : une carte Google Maps centrée sur le site (ses coordonnées, à défaut son adresse postale), que l'on peut déplacer, agrandir ou ouvrir en plein écran. À droite de son titre, **Ouvrir dans Google Maps** ouvre le site dans Google Maps, dans un nouvel onglet (itinéraire, vue des rues). Il n'apparaît pas pour un site sans coordonnées ni adresse. La carte est chargée depuis Google : votre navigateur s'y connecte à l'ouverture de la fiche.
- Le bloc **Espaces du site** à droite : chaque espace avec sa couleur, son nombre de réservations, sa nature, son nombre de places et son statut. Le bouton **Ajouter** crée un nouvel espace directement rattaché à ce site.
- Le bloc **Photos**, sous les espaces : chaque photo avec une corbeille pour la retirer ; la première porte la mention **Principale** (c'est la vignette du site). Sous les photos, **Choisir un fichier** puis **Ajouter une photo**.

**Comment faire — ajouter une photo**

1. Dans le bloc **Photos**, cliquez sur **Choisir un fichier** et sélectionnez l'image sur votre poste.
2. Cliquez sur **Ajouter une photo**.
3. Pour retirer une photo, cliquez sur la corbeille en haut à droite de la vignette et confirmez.

> **Astuce** — Les noms affichés dans le bloc « Espaces du site » peuvent être plus courts que dans la liste des espaces : c'est le **libellé court** de l'espace, prévu pour les zones étroites comme le planning.

## 4.3 La liste des espaces

**À quoi ça sert** — Un espace est ce qui se réserve réellement : salle, gymnase, dojo, terrain. La liste permet de retrouver un espace, de voir d'un coup d'œil qui peut le demander et qui le gère.

**Qui** — Tous les agents en lecture, chacun dans son périmètre : la liste ne montre que les espaces de son secteur (ou ceux auxquels il est rattaché), et la fiche d'un autre espace lui est fermée, en lecture comme en modification. Un agent transversal voit tous les espaces. Création et modification avec le droit d'écriture sur « Sites et espaces » ; un agent d'un secteur ne crée et ne garde que des espaces de ce secteur.

![Liste des espaces](captures/espaces.webp)

*Figure — la liste des espaces vue par une gestionnaire du secteur Salles : ses 8 salles avec leur nature et leur secteur, leur capacité, leur site, leur visibilité, leur statut et leur gestionnaire. La Ville compte 16 espaces.*

**Ce que l'on voit**

- Les onglets **Tous**, **Actifs**, **En travaux** et **Inactifs**, chacun avec son compteur.
- Une recherche (nom, site, nature) et trois filtres : **Sites**, **Natures** et **Salles et sports** (le secteur : Salles ou Sports).
- En haut à droite, **Planning** (ouvre le planning de tous les espaces), **Prestations tous espaces** (les prestations proposées quel que soit l'espace, chapitre 4.8) et **Nouvel espace**.
- Pour chaque espace :
  - la pastille de couleur (celle du planning), le nom et, dessous, le tarif « à partir de » (par exemple « À partir de 12 €/h ») **Selon le profil** quand tous les tarifs sont propres à un profil d'usager (aucune ligne « tous profils »), ou **Sur demande** si aucun tarif n'est saisi ;
  - la **Capacité** sous la forme « debout / assis » (500 / 300) ; un tiret indique une capacité non renseignée ;
  - la **Visibilité** : **Public** si l'espace est visible sur le portail, **Interne** s'il n'existe que pour les agents ;
  - **Ouvert à** : qui peut déposer une demande, **Tous les profils** ou le nombre de profils autorisés (« 3 profils » pour la salle du 2e étage, ouverte aux seules associations de la commune, associations extérieures et services de la collectivité ; survolez la pastille pour lire la liste, ou ouvrez la fiche) ;
  - le **Statut** et, dans la colonne **Gest.** (gestionnaires), les initiales des agents qui gèrent l'espace (SM pour Sophie Martin sur les salles de la figure, KB pour Karim Benali sur les équipements sportifs).
- Le menu de chaque ligne propose **Voir la fiche**, **Voir au planning**, **Modifier**, **Nouvelle réservation** et **Supprimer**.

**Règles à connaître**

- Un espace qui a déjà des réservations n'est jamais supprimé : il est seulement désactivé, pour garder l'historique des dossiers.

## 4.4 La fiche d'un espace

**À quoi ça sert** — Rassembler tout ce qui concerne un espace : identité, règles de réservation, horaires, photos, équipements, tarifs, prestations, agents responsables, blocages, prochaines réservations, flux d'agenda et taux d'occupation.

**Qui** — Tous les agents en lecture ; les onglets se modifient avec le droit d'écriture sur « Sites et espaces ».

![Fiche d'un espace](captures/espace.webp)

*Figure — la fiche de la salle Gabriel Péri, onglet Synthèse : identité, règlement, règles de réservation et horaires d'ouverture.*

**Ce que l'on voit**

- En haut : la pastille de couleur, le nom, le statut (**Actif**), le site et la nature. À droite, **Planning** (planning filtré sur cet espace), **Modifier** et le menu « … ».
- Les onglets : **Synthèse**, **Photos**, **Équipements**, **Tarifs**, **Prestations**, **Gestionnaires**, **Blocages**, **Réservations**, **Flux ICS** et **Activité**. Le chiffre à côté de chaque onglet indique le nombre d'éléments (3 photos, 11 lignes de tarif…).
- Dans **Synthèse** :
  - le bloc **Identité** : site, nature, secteur (Salles ou Sports), étage, capacité, surface, visibilité (Public ou Interne), **Ouvert à** (les profils autorisés à demander), tarif, lien **Voir sur le portail** (avec une icône pour copier le lien), description ; s'il existe des sous-espaces, ils sont listés ici ;
  - le bloc **Règlement et consignes**, repris dans la convention envoyée à l'usager ;
  - le bloc **Règles de réservation**, qui résume en clair les réglages : pas des créneaux, durée minimale, délai, horizon, montage et démontage, caution, mode de validation ;
  - le bloc **Horaires d'ouverture** : la semaine en image, un jour par ligne, une barre verte aux heures d'ouverture, le nombre d'heures du jour à droite (« Fermé » un jour de fermeture) et le total de la semaine en bas. C'est le même tableau que les horaires d'une personne au personnel de service. Si des horaires particuliers existent pour une saison, ils s'affichent dans un second tableau.

**Comment faire — les gestes courants depuis le menu « … »**

1. **Feuille de salle (PDF, QR code)** : produit une feuille à afficher à l'entrée de la salle (voir 4.13).
2. **Nouvelle réservation** : ouvre la saisie d'une réservation déjà positionnée sur cet espace.
3. **Voir sur le portail** : ouvre la page publique de l'espace.
4. **Ajouter un espace sur ce site**.
5. **Supprimer l'espace** ou **Désactiver l'espace** (gestionnaires).

## 4.5 Modifier un espace : identité, visibilité et règles

**À quoi ça sert** — Régler tout ce qui conditionne l'acceptation d'une demande : horaires, pas de saisie, durées, délais, montage et démontage, caution, partage, validation, profils autorisés.

**Qui** — Agents et gestionnaires avec le droit d'écriture sur « Sites et espaces ».

![Formulaire de modification d'un espace](captures/espace-modifier.webp)

*Figure — le formulaire de la salle Gabriel Péri : identité, couleur, visibilité, profils autorisés, horaires et règles de réservation.*

**Ce que l'on voit**

Le formulaire compte trois parties.

- **Identité** : **Nom de l'espace** (obligatoire), **Libellé court** (affiché dans le planning ; vide = le nom), **Adresse courte (slug)**, **Nature**, **Secteur** (Salles ou Sports : il sert aux sélections et aux statistiques, et fixe quels agents peuvent être rattachés à l'espace, ceux du même secteur ou transversaux ; sans effet sur les règles de réservation ; il ne se change pas tant qu'un agent de l'ancien secteur y est rattaché), **Site** (obligatoire), **Espace parent**, **Étage / niveau**, **Capacité debout**, **Capacité assise**, **Surface (m²)**, **Description** et **Couleur dans le planning** (une pastille à choisir parmi dix).
- **Visibilité** : l'interrupteur **Visible sur le portail public**, l'interrupteur **Demandes à valider par un agent** et la rangée **Ouvert à : profils autorisés à demander** (Particulier de la commune, Particulier extérieur, Association de la commune, Association extérieure, Entreprise, Service de la collectivité, Autre collectivité).
- **Règles de réservation** : les **Horaires d'ouverture**, qui se **dessinent dans l'aperçu de la semaine** comme les horaires du personnel de service (glissez sur la ligne d'un jour pour créer une plage, glissez une barre pour la déplacer, tirez un bord pour l'étirer, double-cliquez pour la retirer, bouton de copie au bout de la ligne pour recopier un jour sur d'autres ; **deux plages au plus par jour**, pour une fermeture en milieu de journée ; un jour sans barre est fermé ; **Saisir les heures au clavier** ouvre la grille à la minute près, avec la case **Fermé**), les **Horaires particuliers par saison**, puis les champs **Pas des créneaux (min)**, **Durée minimale (min)**, **Durée maximale (min)**, **Caution (€)**, **Valeur de référence (€/h)**, **Délai minimal (jours)**, **Horizon maximal (jours)**, **Montage avant (min)**, **Démontage après (min)**, **Occupations simultanées**, **Statut**, **Règlement et conditions** et **Consignes pratiques**.

**Comment faire**

1. Depuis la fiche de l'espace, cliquez sur **Modifier**.
2. Modifiez les champs voulus (voir les règles ci-dessous).
3. Pour des horaires différents selon la saison (période scolaire, été réduit), cochez la saison concernée sous **Horaires particuliers par saison** et saisissez sa grille.
4. Cliquez sur **Enregistrer** (en haut ou en bas de page). **Annuler** abandonne les changements.

**Règles à connaître**

- **Horaires** : une plage par jour. Une fermeture à 00:00 signifie minuit. Les demandes hors horaires sont refusées. Pendant une saison cochée, ses horaires remplacent ceux de l'espace ; les saisons elles-mêmes se gèrent dans Administration › Calendrier des saisons.
- **Pas des créneaux** : les heures de début et de fin doivent tomber sur ce pas (par exemple toutes les 30 minutes).
- **Durées** : une demande plus courte que la durée minimale ou plus longue que la durée maximale est refusée ; une durée maximale vide signifie « sans limite ».
- **Délai minimal** : nombre de jours exigés entre la demande et l'événement. **Horizon maximal** : jusqu'à combien de jours à l'avance on peut réserver. Un agent peut passer outre ces deux règles lorsqu'il saisit lui-même une réservation.
- **Montage et démontage** : ces minutes s'ajoutent avant et après chaque créneau pour vérifier les conflits. Avec 30 minutes de chaque côté, un créneau 14 h-18 h occupe en réalité la salle de 13 h 30 à 18 h 30.
- **Sous-espaces** : choisir un **Espace parent** fait de l'espace une partie d'une salle modulable. Réserver le parent bloque tous ses sous-espaces ; réserver un sous-espace bloque le parent ; deux sous-espaces voisins restent indépendants.
- **Occupations simultanées** : 1 = l'espace est exclusif. Au-delà (pistes, couloirs de bassin, terrain multisport), un créneau n'est refusé que lorsque ce nombre de réservations se chevauchent déjà au même moment. Une indisponibilité bloque toujours l'espace, quel que soit ce nombre.
- **Ouvert à** (profils autorisés) : aucune case cochée = tous les profils peuvent demander l'espace ; la fiche et la liste des espaces affichent alors **Tous les profils**, sinon le nombre de profils cochés. Une organisation dont la fiche n'est pas encore validée ne bénéficie pas des espaces réservés à son profil (voir chapitre 5).
- **Demandes à valider par un agent** : décoché, une demande conforme aux règles est confirmée automatiquement, sans intervention d'un agent.
- **Visible sur le portail public** : décoché, seuls les agents peuvent voir l'espace et y créer des réservations.
- **Caution (€)** : 0 = aucune caution. La caution est facturée à part, hors devis, puis restituée ou retenue (voir chapitre 6).
- **Valeur de référence (€/h)** : sert uniquement à la valorisation des avantages en nature (coût de revient ou valeur locative). Vide, c'est la grille tarifaire « tous profils » de l'espace qui sert de référence (voir chapitre 7). Un espace sans valeur de référence ni tarif « tous profils » n'est pas valorisé : la page **Valorisation** le signale dès qu'il est occupé dans l'exercice.
- **Statut** : « En travaux » et « Inactif » bloquent les nouvelles demandes.

> **Attention** — Le bouton **Supprimer** en bas à gauche du formulaire désactive l'espace s'il a déjà des réservations ; il ne le supprime réellement que s'il n'en a jamais eu.

## 4.6 Photos et équipements

**À quoi ça sert** — Illustrer l'espace sur le portail et indiquer ce qu'il contient (sonorisation, vidéoprojecteur, cuisine…).

**Qui** — Les agents qui ont le droit d'écriture sur les réservations, pour les espaces de leur périmètre : le même droit qu'au planning (chapitre 3.7). Le droit d'écriture sur les espaces n'est pas nécessaire.

**Comment faire**

1. Onglet **Photos** : ajoutez des images comme pour un site (voir 4.2). La première photo est la vignette de l'espace.
2. Onglet **Équipements** : cochez les équipements présents, puis cliquez sur **Enregistrer les équipements**. Ils sont affichés sur le portail et dans la convention.
3. Si la liste est vide, c'est que le référentiel des équipements n'a pas encore été rempli : un administrateur l'alimente depuis Administration › Référentiels.

> **Astuce** — Le règlement de l'espace ne se dépose pas comme un fichier : il se saisit dans le champ **Règlement et conditions** du formulaire, et il est repris automatiquement dans chaque convention.

## 4.7 La grille tarifaire datée

**À quoi ça sert** — Fixer le prix de l'espace selon le profil de l'usager et l'unité de location, et préparer à l'avance les tarifs votés pour l'année suivante.

**Qui** — Les agents qui ont le droit d'écriture sur les réservations, pour les espaces de leur périmètre : le même droit qu'au planning (chapitre 3.7). Le droit d'écriture sur les espaces n'est pas nécessaire.

**Ce que l'on voit** — L'onglet **Tarifs** affiche la grille avec, pour chaque ligne : le **Profil** (ou **Tous profils**), l'**Unité**, le **Montant**, le **Libellé**, la colonne **En vigueur** (« dès le … » ou « depuis toujours », avec une pastille **En vigueur**, **À venir** ou **Remplacé**) et la **Délibération**. Les lignes remplacées ou à venir sont grisées.

**Comment faire**

1. Ouvrez l'onglet **Tarifs** et cliquez sur **Ajouter un tarif**.
2. Choisissez le **Profil** (laissez « Tous profils » pour une ligne générale) et l'**Unité** : Par heure, Demi-journée, Journée, Soirée, Week-end ou Forfait.
3. Saisissez le **Montant (€)** (0 = gratuit pour ce profil) et, si besoin, un **Libellé**.
4. Indiquez la **Date d'effet** pour un tarif qui ne s'applique qu'à partir d'un jour donné, et la référence de la **Délibération** (par exemple « DEL-2026-042 du 15/06/2026 »).
5. Cliquez sur **Ajouter**. Pour retirer une ligne, utilisez la corbeille en bout de ligne.

**Règles à connaître**

- Pour un profil, ses lignes propres s'appliquent ; à défaut, ce sont les lignes « Tous profils ».
- À chaque créneau, CityRésa retient l'unité **la moins chère pour l'usager**. L'heure est facturée à la demi-heure supérieure ; la demi-journée vaut jusqu'à 5 heures ; la soirée vaut à partir de 18 h ; le week-end vaut le samedi et le dimanche ; la journée se compte par tranche de 24 heures. Un forfait couvre toute la réservation et remplace les lignes horaires s'il est moins cher.
- Le tarif appliqué est celui **en vigueur à la date du créneau**, pas à la date de la demande : une ligne à date future n'est utilisée que pour les créneaux qui tombent après cette date. Un dossier qui enjambe un changement de grille tarife chaque créneau à sa propre grille.
- Modifier une grille ne recalcule jamais les dossiers existants ; le recalcul se fait volontairement depuis le dossier.
- On ne peut pas avoir deux lignes pour le même profil, la même unité et la même date d'effet : supprimez l'ancienne ou donnez une date d'effet à la nouvelle.
- Sans aucun tarif, l'espace est affiché **Sur demande**. Avec des tarifs tous propres à un profil, il est affiché **Selon le profil** aux agents et aux visiteurs non connectés ; l'usager connecté voit le prix de son profil.

## 4.8 Les prestations (options)

**À quoi ça sert** — Proposer, ou imposer, des services payants avec la location : ménage, montage, sonorisation, régisseur…

**Qui** — Les agents qui ont le droit d'écriture sur les espaces, pour les espaces de leur périmètre.

**Comment faire**

1. Ouvrez l'onglet **Prestations** et cliquez sur **Ajouter une prestation**.
2. Saisissez le **Libellé**, une **Description** courte, le **Montant (€)** et l'**Unité** : Forfait, Par heure ou Par unité.
3. Cochez **Obligatoire** si la prestation doit être imposée à toute réservation de l'espace ; laissez **Active** cochée pour qu'elle soit proposée.
4. Cliquez sur **Ajouter**. Le crayon d'une ligne permet de la modifier, la corbeille de la supprimer.
5. Pour changer l'ordre, saisissez la **poignée** à gauche d'une ligne (les six points) et faites glisser la ligne à sa place : l'ordre est enregistré dès que vous la lâchez. Au clavier, placez-vous sur la poignée et utilisez les flèches haut et bas.

![Onglet Prestations d'un espace](captures/espace-prestations.webp)

*Figure — l'onglet Prestations de la Salle Gabriel Péri : une poignée à gauche de chaque ligne pour la déplacer, le crayon et la corbeille à droite ; dessous, le rappel des prestations de tous les espaces.*

**Règles à connaître**

- Un forfait est compté une fois ; une prestation « par heure » est comptée sur la durée totale réservée ; une prestation « par unité » est multipliée par la quantité demandée.
- Une prestation déjà utilisée par des dossiers n'est pas supprimée : elle est seulement désactivée.
- L'ordre du tableau est celui du formulaire de réservation, côté agents comme sur le portail. Les prestations de tous les espaces y viennent d'abord, puis celles de l'espace. Une nouvelle prestation se place en dernier.
- Cet onglet ne montre que les prestations propres à l'espace. Sous le tableau, une ligne rappelle celles qui s'y ajoutent parce qu'elles valent pour tous les espaces, avec le lien **Voir ces prestations**.

### Les prestations de tous les espaces

Certaines prestations ne dépendent pas de la salle : ménage, montage, régisseur, agent de sécurité… Plutôt que de les recopier sur chaque fiche, on les saisit une fois ; elles sont alors proposées à la réservation de n'importe quel espace, dans le formulaire des agents (où elles portent la mention grise **tous espaces**) comme sur le portail.

![Prestations de tous les espaces](captures/prestations-tous-espaces.webp)

*Figure — les prestations de tous les espaces, vues par l'administrateur : le bouton d'ajout, une poignée à gauche de chaque ligne pour la déplacer, le crayon et la corbeille à droite. Un agent d'un seul secteur voit le même tableau sans ces commandes.*

**Où** — Dans la liste des espaces, bouton **Prestations tous espaces** ; ou, depuis l'onglet **Prestations** d'un espace, le lien **Voir ces prestations**.

**Qui** — Tout agent qui consulte les espaces voit cette page. Pour ajouter, modifier ou supprimer, il faut le droit d'écriture sur les espaces **et** un périmètre qui les couvre tous : un administrateur, ou un agent sans secteur ni espaces attitrés. Une prestation de ce type engage en effet tous les secteurs ; un agent d'un seul secteur lit la page, les boutons ne lui sont pas proposés.

**Comment faire** — Comme dans l'onglet d'un espace : **Ajouter une prestation**, le crayon ou la corbeille d'une ligne, et la poignée à gauche pour changer l'ordre. **Obligatoire** impose ici la prestation à toute réservation, quel que soit l'espace.

**Règles à connaître**

- Les mêmes que pour un espace : forfait, par heure ou par unité ; une prestation déjà utilisée par des dossiers est désactivée plutôt que supprimée.
- Un changement de prix vaut pour les demandes à venir, sur tous les espaces ; il ne recalcule pas les dossiers déjà enregistrés.

## 4.9 Les agents responsables d'un espace

**À quoi ça sert** — Désigner qui traite les demandes de l'espace et qui en est averti.

**Qui** — Agents et gestionnaires en écriture sur « Sites et espaces ». Le même rattachement se fait aussi depuis Mon équipe (voir chapitre 5).

**Comment faire**

1. Ouvrez l'onglet **Gestionnaires** et cliquez sur **Ajouter un agent**.
2. Choisissez l'**Agent** et son **Rôle sur l'espace** :
   - **Gestionnaire** : décide sur les demandes de cet espace ;
   - **Lecteur** : consulte les demandes sans décider ;
   - **Notifié** : reçoit les alertes de cet espace.
3. Cliquez sur **Ajouter**. Pour retirer un agent, cliquez sur la croix de sa ligne.

**Règles à connaître**

- Sans aucun gestionnaire rattaché, tous les agents habilités traitent les demandes de l'espace.
- Les notifications d'une nouvelle demande vont aux agents rattachés à l'espace ; s'il n'y en a aucun, à tous les agents.

## 4.10 Les blocages et fermetures exceptionnelles

**À quoi ça sert** — Bloquer un espace sur une période (travaux, usage municipal, fermeture) pour qu'aucune demande ne puisse y être acceptée.

**Qui** — Les agents qui ont le droit d'écriture sur les réservations, pour les espaces de leur périmètre : le même droit qu'au planning (chapitre 3.7). Le droit d'écriture sur les espaces n'est pas nécessaire.

**Comment faire**

1. Ouvrez l'onglet **Blocages** et cliquez sur **Bloquer un créneau**.
2. Saisissez **Du** et, si le blocage dure plusieurs jours, **Au** ; puis les heures **Début** et **Fin** (heure de Paris). Activez **Premier jour entier** ou **Dernier jour entier** pour bloquer ce jour-là de minuit à minuit : son heure disparaît. Ajoutez un **Motif** (travaux, usage interne…).
3. Cliquez sur **Bloquer**.
4. Si des réservations tombent déjà sur cette période, un aperçu les liste avant de bloquer : pour chaque dossier touché, il indique les créneaux concernés et propose jusqu'à trois créneaux de remplacement libres. Choisissez d'annuler les créneaux touchés et de prévenir les usagers, puis confirmez.
5. Pour lever un blocage, cliquez sur la corbeille de sa ligne.

**Règles à connaître**

- Une période bloquée refuse toute demande sur l'espace, sur son parent et sur ses sous-espaces.
- Les créneaux annulés par une fermeture sont retirés du montant dû. L'usager reçoit un courriel « Fermeture exceptionnelle » avec un lien pour convenir d'un report.
- Un dossier dont tous les créneaux sont couverts par la fermeture n'est pas vidé : il reste à annuler ou à reporter depuis sa fiche.

## 4.11 Prochaines réservations, liste d'attente et activité

**À quoi ça sert** — Voir rapidement ce qui est prévu dans l'espace, qui attend un créneau et à quel point l'espace est utilisé.

**Qui** — Tous les agents.

**Ce que l'on voit**

- L'onglet **Réservations** liste **Les 10 prochains créneaux** (créneau, dossier, demandeur, statut) avec un lien **Toutes les réservations**. Dessous, la **Liste d'attente** : les usagers qui se sont inscrits depuis le portail parce que le créneau voulu était occupé, avec la date d'inscription et la date à laquelle ils ont été prévenus d'une libération.
- L'onglet **Activité** affiche l'occupation des 30 derniers jours : taux d'occupation (heures réservées rapportées aux heures d'ouverture), heures réservées, nombre de créneaux fermes et nombre de réservations (dossiers) qui ont eu au moins un créneau ferme sur ces 30 jours.

**Règles à connaître**

- Dès qu'un créneau de l'espace se libère, les inscrits concernés reçoivent un courriel avec la demande pré-remplie, une seule fois. La libération ne leur réserve pas le créneau : le premier qui redépose sa demande l'obtient.

## 4.12 Le flux ICS (abonnement d'agenda)

**À quoi ça sert** — Afficher les réservations d'un espace dans un agenda extérieur (Outlook, Google Agenda, Thunderbird), par exemple pour un gardien.

**Qui** — Tous les agents peuvent copier l'adresse ; la génération et la révocation demandent le droit d'écriture.

**Comment faire**

1. Ouvrez l'onglet **Flux ICS**.
2. Si aucun flux n'existe, cliquez sur **Générer le flux**.
3. Cliquez sur **Copier**, puis collez l'adresse dans votre agenda comme « abonnement à un calendrier par adresse internet ». **Ouvrir** télécharge le fichier.
4. Pour couper l'accès, cliquez sur **Révoquer le flux** : les agendas abonnés cessent de se mettre à jour. Générez-en un nouveau si besoin.

**Règles à connaître**

- Le flux publie les créneaux fermes de l'espace, 30 jours en arrière et à venir.

> **Attention** — L'adresse contient un code secret : toute personne qui la connaît peut lire l'agenda de l'espace. Ne la diffusez qu'aux personnes concernées et révoquez-la en cas de doute.

## 4.13 La feuille de salle

**À quoi ça sert** — Imprimer une affiche à placer à l'entrée de l'espace, avec le programme de la semaine.

**Qui** — Tous les agents.

**Comment faire**

1. Sur la fiche de l'espace, ouvrez le menu « … » en haut à droite.
2. Cliquez sur **Feuille de salle (PDF, QR code)**. Le document s'affiche dans une page d'aperçu ; imprimez-le depuis sa barre d'outils.

**Ce que contient la feuille** — Un PDF au format A4, en noir et blanc, resserré pour tenir sur une page. En tête, le nom de l'espace en titre, son site et son adresse, la semaine, et à droite un QR code qui renvoie vers la page publique de l'espace. Dessous, le programme de la semaine (une ligne par créneau, le jour en première colonne), puis les consignes et le règlement. La même feuille est accessible depuis le planning de l'espace.

## 4.14 La liste du matériel

**À quoi ça sert** — Tenir le catalogue du matériel prêté avec les réservations (tables, chaises, sonorisation, barnums…) et suivre son stock.

**Qui** — Tous les agents en lecture ; création et modification avec le droit d'écriture sur « Matériel ». Le module Matériel doit être activé dans les paramètres.

![Liste du matériel](captures/materiel.webp)

*Figure — les 7 articles du catalogue avec leur catégorie, leur stock, la quantité mobilisée au plus fort, le disponible et la tarification. Les tapis de gymnastique sont rattachés au site « Gymnase les Sablons » ; les autres articles forment le stock commun.*

**Ce que l'on voit**

- La recherche (nom, catégorie), le filtre **Catégories** et le filtre d'état (**Actifs et inactifs** par défaut, ou Actifs, Inactifs, Avec unités hors service, Contrôle en retard).
- Pour chaque article : la vignette de sa première photo (une icône de colis s'il n'en a pas), nom et description (une description longue est coupée par « … », entière au survol), **Catégorie** (avec, en dessous, le site ou l'espace auquel l'article est rattaché, s'il l'est), **Stock** (avec, le cas échéant, le nombre d'unités hors service en rouge et la mention « contrôle en retard »), **Mobilisé (pic)**, **Disponible** (pastille rouge à 0, jaune si faible) et **Tarification** (« 3 € par unité », « 30 € par unité et par jour », « Gratuit »…).
- L'œil ouvre la fiche, le crayon la modification ; le bouton **Nouveau matériel** crée un article et le bouton **Planning** ouvre le planning du matériel (voir 4.16).

**Comment faire — créer un article**

1. Cliquez sur **Nouveau matériel**.
2. Renseignez le **Nom**, la **Catégorie** et une **Description** (dimensions, état, conditions de prêt).
3. Dans **Rattachement**, laissez **Stock commun de la ville** pour un matériel prêté avec n'importe quelle salle. Choisissez un **Site** si le matériel ne sert que dans ce site (les tapis d'un gymnase), ou **un espace précis** s'il ne quitte pas une salle.
4. Indiquez le **Stock total**.
5. Si l'article doit être vérifié régulièrement, saisissez la périodicité dans **Contrôle périodique (mois)**.
6. Choisissez la **Tarification** : Gratuit, Forfait, Par unité ou Par unité et par jour, puis le **Montant (€)** (ignoré si « Gratuit »).
7. Laissez **Matériel actif** coché et enregistrez.

**Règles à connaître**

- À chaque demande, le stock réellement disponible est calculé sur les créneaux du dossier : stock total, moins les unités hors service, moins les quantités déjà retenues par les autres dossiers en cours à ces moments-là (pour une série, le créneau le plus chargé compte). Une demande qui dépasse le disponible est refusée.
- Un dossier en **occupation continue** (chapitre 2.11) garde son matériel du premier début à la dernière fin, entre ses créneaux aussi : les grilles d'une exposition de cinq jours ne sont pas prêtées ailleurs la nuit.
- Un matériel inactif n'est plus proposé dans les demandes.
- Un matériel rattaché à un site n'est proposé, au guichet comme sur le portail, que pour les espaces de ce site ; rattaché à un espace, que pour cet espace. Le stock commun est proposé partout. Si un espace est choisi, son site est repris automatiquement.
- Changer le rattachement d'un matériel ne touche pas aux dossiers qui le retiennent déjà : ils le conservent.
- À ne pas confondre avec les **équipements** d'un espace (voir 4.6), qui décrivent ce que la salle contient et ne se réservent pas à la quantité.
- Un article déjà utilisé par des dossiers n'est pas supprimé : il est seulement désactivé.

- La colonne **Mobilisé (pic)** indique le plus grand nombre d'unités retenues en même temps par les dossiers à venir : seuls les dossiers dont les dates se recouvrent s'additionnent. **Disponible** est ce qui reste au pire moment ; une date donnée peut en offrir davantage, le contrôle exact se faisant à chaque demande.

## 4.15 La fiche d'un matériel : pannes, remises en service, contrôles et mouvements

**À quoi ça sert** — Suivre l'état d'un article : unités hors service, contrôles périodiques, réservations qui le mobilisent et historique de tous les mouvements.

**Qui** — Agents et gestionnaires en écriture sur « Matériel ».

![Fiche d'un matériel](captures/materiel-fiche.webp)

*Figure — la fiche des chaises pliantes : compteurs de stock, synthèse, réservations à venir et journal des mouvements (replié, encore vide).*

**Ce que l'on voit**

- En haut : le nom, la catégorie et le tarif, puis les boutons **Contrôle effectué**, **Panne / perte** et **Modifier**. Le bouton **Remettre en service** apparaît lorsque des unités sont hors service.
- Cinq compteurs : **Stock total**, **Hors service**, **Mobilisé au plus fort (à venir)**, **Disponible** et **Dossiers (total)**.
- Le bloc **Synthèse** : catégorie, **Rattachement** (stock commun, site ou espace), tarification, **Contrôle périodique** (périodicité, date du dernier contrôle et du prochain), description, dates de création et de modification. Le bloc **Photos** se déplie pour ajouter des images.
- Le bloc **Réservations à venir qui le mobilisent** : dates, dossier, espace, quantité et statut.
- Le **Journal des mouvements** : date, nature du mouvement (Contrôle périodique, Remise en service, Panne ou perte signalée…), quantité, dossier éventuel et auteur.

**Comment faire**

1. **Signaler une panne ou une perte** : cliquez sur **Panne / perte**, indiquez les **Unités concernées** et un **Motif** (cassé, perdu, à réparer), puis **Retirer du stock**. Ces unités sortent du stock utilisable.
2. **Remettre en service** : quand les unités sont réparées ou retrouvées, cliquez sur **Remettre en service**, indiquez le nombre d'**Unités remises en service** et une remarque, puis validez.
3. **Enregistrer un contrôle** : cliquez sur **Contrôle effectué**, notez vos **Observations** (« RAS, points vérifiés… ») et cliquez sur **Enregistrer le contrôle**. La date du contrôle est celle du jour ; le prochain est calculé d'après la périodicité.
4. **Sortie et retour pour un dossier** : sur la fiche d'une réservation acceptée, signée ou confirmée, la section **Matériel** propose **Sortie** au moment de la remise à l'usager, puis **Retour**. Saisissez le nombre d'unités rendues et cliquez sur **Constater le retour**.

**Règles à connaître**

- On ne peut pas déclarer en panne plus d'unités qu'il n'en reste en service, ni remettre en service plus d'unités qu'il n'y en a hors service.
- Au retour, les unités non rendues sont signalées « Rendu avec manquants », retirées du stock utilisable et tracées dans le journal. Leur facturation éventuelle se fait à la main (retenue sur la caution ou facture libre).
- Un contrôle en retard est signalé dans la liste du matériel et dans les alertes du tableau de bord.
- Chaque geste (sortie, retour, panne, remise en service, contrôle) est inscrit au journal avec son auteur, ainsi que dans l'historique du dossier concerné.

## 4.16 Le planning du matériel

**À quoi ça sert** — Voir, jour par jour, combien d'unités de chaque matériel sont retenues par les dossiers, et repérer d'un coup d'œil les jours où le stock est entièrement pris ou dépassé.

**Qui** — Les mêmes agents que pour la liste du matériel.

![Planning du matériel](captures/materiel-planning.webp)

*Figure — le planning du matériel sur 15 jours : les articles regroupés par catégorie, une colonne par jour, et dans chaque case le nombre d'unités retenues ce jour-là. Sous les tapis de gymnastique, la mention « Site : Gymnase les Sablons » rappelle leur rattachement.*

**Ce que l'on voit**

- La période affichée, encadrée de deux flèches, avec l'icône d'agenda pour aller à une date et l'icône du calendrier fléché pour revenir à aujourd'hui.
- Les filtres : la **période affichée** (7 jours, 15 jours par défaut, 30 jours ou le mois), les **catégories**, le **rattachement** (stock commun de la ville, ou le matériel d'un ou plusieurs sites), le **statut des dossiers** pris en compte, la case **Retenu seulement** (masque les articles qu'aucun dossier ne retient sur la période) et la recherche par **nom du matériel**.
- La grille : les articles actifs regroupés par catégorie, avec sous chaque nom le stock utilisable, les unités hors service et le rattachement éventuel, puis une colonne par jour. Le week-end et les jours fériés sont grisés, le nom du férié sous la date. Un jour de **vacances scolaires** porte un filet bleu canard en haut de sa colonne (le nom des vacances au survol de la date) ; la légende le rappelle.
- Dans une case, le nombre d'unités retenues ce jour-là : en vert s'il en reste, en jaune si **tout le stock est retenu**, en rouge si le **stock est dépassé**. Une case vide signifie que rien n'est retenu.
- En cas de dépassement, le sous-titre de la page indique le nombre de jours concernés.

**Comment faire**

1. Dans **Matériel**, cliquez sur **Planning**.
2. Choisissez la période et, au besoin, une ou plusieurs catégories.
3. Survolez une case pour lire le détail : unités retenues sur le stock, ce qui reste, et les dossiers concernés avec leur quantité.
4. Cliquez sur une case : elle ouvre le dossier s'il est seul à retenir ce matériel ce jour-là, sinon la fiche du matériel et ses réservations à venir.
5. Pour ne compter que les réservations acquises, cochez **À signer**, **Paiement attendu** et **Confirmée** dans le filtre des statuts.

**Règles à connaître**

- Un dossier retient son matériel sur toute sa durée, du début de son premier créneau à la fin du dernier, comme pour le contrôle du stock à la demande.
- Le nombre d'une case est le plus grand nombre d'unités retenues en même temps ce jour-là : deux dossiers qui se suivent sans se recouvrir ne s'additionnent pas.
- Un dossier retient son matériel pendant ses créneaux, pas entre deux : une série d'un samedi sur deux ne garde la sonorisation que ces samedis-là, elle reste disponible les autres jours.
- Le stock de référence est le stock utilisable d'aujourd'hui (stock total moins les unités hors service). Comme une demande qui dépasse le disponible est refusée, un dépassement n'apparaît en pratique qu'après une panne ou une perte signalée : il indique les dossiers à revoir.
- Sans filtre de statut, tous les dossiers en cours comptent, demandes à traiter comprises.
- Le filtre de rattachement choisit les articles affichés, pas les dossiers comptés : chaque case reste comparée à tout ce qui retient l'article.
