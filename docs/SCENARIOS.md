# CityRésa — scénarios de test et de prise en main

Ces scénarios se déroulent à la main, dans l'ordre, sur le jeu de démonstration. Ils servent à
trois choses à la fois :

- **vérifier** que les actions s'enchaînent comme prévu d'un acteur à l'autre ;
- **se former** à l'outil et à la logique métier (qui fait quoi, quand, et pourquoi) ;
- **voir toute l'application** et le rôle de chacun : usagers, services, élus, administrateur.

Chaque scénario raconte une situation réelle de la Ville, donne les comptes à utiliser, puis les
étapes une à une avec **ce que l'on doit constater**. Le détail des écrans est dans le guide
utilisateur (`docs/guide/`, chapitre indiqué entre parenthèses) ; l'organisation des services
et les écarts connus sont dans le cahier des charges (`docs/CAHIER-DES-CHARGES.md`, § 2 et § 8).

Les encadrés **Écart** signalent ce que l'organisation de la Ville demande et que l'application
ne fait pas encore : ce n'est pas une anomalie à corriger tout de suite, c'est la matière de la
suite du projet.

---

## Avant de commencer

### Préparer le poste

1. Rechargez le jeu de démonstration pour partir d'une base connue :

   ```powershell
   pnpm db:demo --reset
   ```

2. Lancez le serveur de développement et gardez sa **console** visible :

   ```powershell
   pnpm dev
   ```

3. Ouvrez deux fenêtres de navigateur : une fenêtre normale pour le **back-office**
   (`http://localhost:3000`) et une fenêtre de navigation privée pour le **portail**
   (`http://localhost:3000/portail`). Vous jouez ainsi l'agent et l'usager en même temps, sans
   vous déconnecter à chaque étape.

4. Vérifiez que **le portail est ouvert** (Administration › Paramètres › Portail) : les scénarios
   1 à 16 et 18 le supposent. Recharger le jeu de démonstration ne le rouvre pas, car ce réglage n'est
   pas une donnée de démonstration ; le scénario 17, qui le ferme, se joue en dernier.

### Courriels, SMS et codes de signature

Rien ne part réellement : les courriels et les SMS sont **simulés** et s'affichent dans la
console du serveur (lignes « Courriel (simulé) → … » et « SMS (simulé) → … »). C'est là que vous
lisez :

- le **code de signature** à six chiffres d'une convention ou d'une attestation ;
- le texte des courriels reçus par l'usager (accusé de réception, acceptation, facture, rappel) ;
- le **lien d'activation** d'un compte invité à l'ouverture du portail (scénario 17).

Les dossiers « À signer » déjà présents dans le jeu de démonstration se signent avec le code
indiqué dans le `README.md` (section « Comptes de démonstration »).

### Les comptes

Le mot de passe commun des comptes de démonstration est dans le `README.md` ; celui de
l'administrateur est celui affiché par `pnpm db:init`.

| Qui | Compte | Rôle dans l'application | Service joué dans les scénarios |
| --- | --- | --- | --- |
| Sophie Martin | `sophie.martin@exemple.fr` | Gestionnaire, secteur Salles | **Vie associative** (responsable) et **Communication** |
| Karim Benali | `karim.benali@exemple.fr` | Agent instructeur, secteur Sports | **Service des sports** |
| Nadia Lefèvre | `nadia.lefevre@exemple.fr` | Agent, secteur Salles | **Communication** (location des salles) |
| Camille Roche | `camille.roche@exemple.fr` | Agent, secteur Salles | **Communication** (responsable) |
| Hélène Petit | `helene.petit@exemple.fr` | Financier, transversal | Régie : aucun service, encaisse pour tous |
| Pierre Durand | `pierre.durand@exemple.fr` | Élu, transversal | **Élu** |
| Administrateur | compte de `pnpm db:init` | Administrateur | Administration |
| Martine Dupont | `martine.dupont@exemple.fr` | Usager | Particulier de la commune |
| Antoine Garcia | `antoine.garcia@exemple.fr` | Usager | Particulier extérieur |
| Julien Bernard | `julien.bernard@exemple.fr` | Usager | Entreprise (Atelier Numérique SAS) |
| Sandra Da Silva | `sandra.da-silva@exemple.fr` | Usager | Association non sportive (Around dance) |
| Madeleine Legouez | `madeleine.legouez@exemple.fr` | Usager | Association (Espace Yoga), dossier de subvention en rédaction |
| Rédouane El Bennane | `redouane.el-bennane@exemple.fr` | Usager | Association sportive (ASCB, basket) |
| Jean-Luc Vandamme | `jean-luc.vandamme@exemple.fr` | Usager | Association sportive (TTMC, tennis de table) |
| Josette Nickels | `josette.nickels@exemple.fr` | Usager | Association extérieure (GAMA), fiche à valider |
| Léa Fontaine | `lea.fontaine@exemple.fr` | Usager | Service interne (Service Culturel) |
| Hervé Morat | `herve.morat@exemple.fr` | Usager | Association (ABAC, badminton), tarif payant sur le terrain multisport |

Il n'y a plus de Service des fêtes : la **Communication** l'a absorbé et loue désormais les
salles aux particuliers et aux entreprises. Sophie Martin est responsable de la Vie associative
et membre de la Communication : elle décide sur toutes les salles. Pour voir la séparation des
services sans passer par l'administration, prenez Nadia ou Camille (Communication seulement).

### Les services et circuits de démonstration

Le jeu de démonstration contient trois services et cinq circuits de réservation (module
Circuits et services, guide chapitre 12) :

| Circuit | Reçoit | Service | Contrôle |
| --- | --- | --- | --- |
| Équipements sportifs | Tout espace du secteur Sports | Service des sports (Karim) | Aucune |
| Salles · associations | Une salle demandée par une association | Vie associative (Sophie) | Visa de l'élu **avant une réquisition** |
| Salles · particuliers et entreprises | Une salle demandée par un particulier ou une entreprise | Communication (Camille, Nadia, Sophie) | Visa du responsable **avant un refus**, visa de l'élu **avant une retenue sur caution** et visa de la régie **avant de facturer** un dossier d'au moins 1 000 € |
| Terrain multisport · réservation simple | Toute demande du Terrain multisport, avant « Équipements sportifs » | Service des sports (Karim) | Aucune ; son **parcours est réduit** : ni convention à signer, ni demande de complément (scénario 20) |
| Circuit standard | Tout le reste (services de la Ville…) | — | Aucune |

Camille Roche est responsable de la Communication. La directrice de la communication, Claire
Vasseur (personnage fictif, sans compte), signe les conventions de la Communication et celles de
la Vie associative ; le Service des sports n'a pas de signataire, celui de la collectivité signe
pour lui. La délégation « Sports, vie associative et fêtes » est confiée à Pierre Durand. Le
dossier R260006 (un anniversaire, Salle Gabriel Péri) attend déjà le visa de Camille : Sophie
envisage de le refuser.

Deux circuits de subvention complètent le jeu : les demandes des **associations sportives** sont
instruites par le Service des sports (Karim), les **autres** par la Vie associative (Sophie) ;
dans les deux cas le dossier passe par la commission avant le vote du conseil municipal. Pour les « autres associations »,
la Communication relit en plus, avant le vote, toute demande d'au moins 2 500 €, et la régie
(Hélène, rôle Financier) vise le versement.

Un circuit « Campagnes de créneaux » demande le visa de l'élu avant que les demandeurs d'une
campagne soient prévenus (scénario 5). Tous les contrôles du jeu se closent à la première
réponse ; le scénario 14 montre les règles « tous » et « majorité ».

Deux contrôles ont déjà reçu leur réponse (deux visas du responsable sur les refus R260037 et
R260039, dont un hors délai) : elles alimentent l'onglet
**Délais** de « Mes contrôles ».

### Comment lire un scénario

- **Qui** : la personne dont vous prenez le compte à cette étape. Un changement de personne
  veut dire : passez dans l'autre fenêtre, ou déconnectez-vous et reconnectez-vous.
- **Constat** : ce qui doit être vrai après l'étape. Si ce n'est pas le cas, notez-le dans la
  grille de suivi en fin de document.
- Dans **Mes contrôles**, l'accord et le refus sont deux icônes : une coche verte et une croix
  rouge. Leur nom s'affiche au survol (**Visa accordé**, **Visa refusé**, **Relu, bon pour
  envoi**…) ; c'est par ce nom que les scénarios les désignent. Sur la carte **Circuit** d'un
  dossier, ce sont deux boutons qui portent ce nom en toutes lettres.
- Les dates sont données en relatif (« dans trois semaines ») : choisissez un jour ouvré, hors
  jours fériés.
- Les numéros complets (R260016, S270002…) sont ceux du jeu de démonstration fraîchement
  rechargé. Un numéro porte l'année de sa création sur deux chiffres : une pièce créée pendant un
  scénario s'écrit ici « R… », « F… », « C… » ou « A… », soit R26…, puis R27… à partir du
  1er janvier 2027. Un dossier de subvention porte l'année de son exercice (S27…).

### L'ordre conseillé

| # | Scénario | Service | Durée | Ce que l'on apprend |
| --- | --- | --- | --- | --- |
| 1 | Tour d'horizon : qui voit quoi | Tous | 15 min | Rôles, secteurs, périmètres |
| 2 | Un particulier loue une salle | Communication | 40 min | Le cycle complet d'une réservation payante |
| 3 | Une entreprise réserve, modifie, annule | Communication | 30 min | Devis, option, avenant, frais d'annulation |
| 4 | Une association réserve une salle | Vie associative | 25 min | Gratuité, pièces, validation d'une fiche |
| 5 | Les créneaux de la saison | Service des sports | 35 min | Campagne de vœux, arbitrage, dossier récurrent |
| 6 | Le personnel de service | Service des sports | 30 min | Vacations, couverture, absences, propositions |
| 7 | La Ville est prioritaire | Tous | 20 min | Service interne, réquisition, fermeture |
| 8 | Une demande de subvention | Vie associative, élu | 40 min | Dépôt, instruction, avis de la commission, délibération, versement |
| 9 | Ce que voit et fait un élu | Élu | 10 min | Lecture, visa, limites |
| 10 | La Communication suit et remplace | Communication | 20 min | Création de comptes, suivi, suppléance |
| 11 | Encaisser, relancer, corriger | Communication | 20 min | Paiements, avoirs, export |
| 12 | La fin de l'année | Vie associative | 15 min | Valorisation, statistiques |
| 13 | Faire vivre l'outil | Administrateur | 20 min | Paramètres, tâches planifiées, journal |
| 14 | Décrire un circuit | Administrateur | 30 min | Services, aiguillage, contrôles, simulation, versions |
| 15 | Deux services, les mêmes salles | Tous | 25 min | Droits par service, file de travail, suppléance |
| 16 | Trois comptes, trois services | Tous | 20 min | Comptes par service, service nommé, contrôles en retard |
| 17 | Démarrer sans portail, puis l'ouvrir | Administrateur, Vie associative | 35 min | Portail fermé, saisie par les agents, invitations, conditions d'utilisation |
| 18 | Payer une facture en ligne | Administrateur, Communication | 15 min | PayFiP en mode simulateur, règlement automatique, journal des paiements en ligne |
| 19 | Une exposition de plusieurs jours | Communication | 15 min | Occupation continue : la salle et le matériel tenus entre les créneaux |
| 20 | Un terrain sans convention | Service des sports | 15 min | Circuit au parcours réduit : pas de signature, pas de demande de complément, acompte attendu dès l'accord |

---

## Scénario 1 — Tour d'horizon : qui voit quoi

**Situation** — Avant de traiter quoi que ce soit, on regarde l'application avec les yeux de
chacun. Les mêmes données ne donnent pas les mêmes écrans.

| # | Qui | Action | Constat |
| --- | --- | --- | --- |
| 1 | Sophie | Connectez-vous au back-office ; lisez le tableau de bord (ch. 8). | Demandes à traiter : uniquement des **salles** (l'occupation et les sept prochains jours restent ceux de toute la Ville). Le menu de gauche est complet (Réservations … Statistiques) ; la rubrique Administration se réduit à **Circuits et services**. |
| 2 | Sophie | Ouvrez **Espaces**. | Les huit salles ; aucun gymnase. Le filtre « Secteur » ne propose rien d'utile : elle n'a qu'un secteur. |
| 3 | Sophie | Ouvrez **Mon équipe** (ch. 5). | Les agents du secteur Salles (elle-même, Nadia, Camille) et les agents transversaux (Pierre, Hélène). La colonne **Service** nomme le ou les services de chacun (Sophie : Vie associative et Communication ; un tiret pour Pierre et Hélène). Karim, du secteur Sports, n'y est pas. |
| 4 | Karim | Connectez-vous ; lisez le tableau de bord. | Demandes à traiter : uniquement des **équipements sportifs**. Pas d'entrée **Mon équipe** ni de rubrique Administration dans son menu. |
| 5 | Karim | Ouvrez **Réservations**, puis cherchez « R260016 » avec Ctrl K (un dossier de salle). | Le dossier d'une salle n'est pas dans sa liste ; s'il en saisit l'adresse (`/reservations/16`), il est ramené à la liste avec « Ce dossier ne relève pas des espaces dont vous avez la charge. » |
| 6 | Karim | Ouvrez **Subventions**, puis un dossier d'Around dance et celui du TTMC. | Son rôle « Agent instructeur » a l'écriture sur les subventions, mais il n'instruit que les dossiers de son service : aucun bouton sur Around dance (Vie associative), les boutons d'instruction sur le TTMC (association sportive). |
| 7 | Pierre | Connectez-vous. | Tableau de bord complet, salles et sports confondus ; pas de lien **+ Nouvelle réservation** dans la barre du haut. |
| 8 | Pierre | Ouvrez une demande « À traiter ». | Aucun bouton **Approuver** ni **Décliner**. |
| 9 | Administrateur | Connectez-vous ; ouvrez **Administration › Comptes** puis **Rôles & permissions** (ch. 9). | Les comptes du back-office avec rôle, secteur et **service** (la fiche d'un compte précise le titre : responsable, membre ou suppléance) ; le tableau des droits par rôle et par domaine sur quatre niveaux. |
| 10 | Martine | Dans la fenêtre privée, connectez-vous au portail. | Menu Espaces, Mes réservations, Mes vœux, Mes messages ; pas de « Mes subventions » (réservé aux associations). |
| 11 | Sandra | Connectez-vous au portail. | « Mes subventions » est présent ; « Mon organisation » (menu à son prénom) montre la fiche d'Around dance et ses pièces. |

**Ce qu'il faut retenir**

- Le **rôle** fixe ce que l'on peut faire par domaine (lecture, écriture, suppression) ; le
  **secteur** (Salles ou Sports) et les **espaces rattachés** fixent sur quoi.
- Un agent sans secteur (élu, administrateur) voit tout.

> **Écart E1, traité** — Chaque dossier est confié à un service, et seul ce service le décide
> (guide 12.4). Dans le jeu de démonstration, Sophie appartient aux deux services des salles :
> elle décide donc partout, et son filtre des services affiche **Mes services**. Le scénario 15
> la retire de la Communication pour voir la séparation.

---

## Scénario 2 — Communication : un particulier loue une salle

**Situation** — Martine Dupont, habitante de Châtillon, veut la Salle Gabriel Péri pour un
anniversaire. La Communication instruit, fait signer la convention, encaisse l'acompte,
remet les clés, puis solde le dossier. C'est le cycle de référence : tous les autres en sont
des variantes.

**Comptes** — Martine (portail), Sophie (back-office, pour la Communication).

### A. La demande

| # | Qui | Action | Constat |
| --- | --- | --- | --- |
| 1 | Martine | **Espaces** › Salle Gabriel Péri : lisez la fiche, simulez un tarif (ch. 1.5). | Les tarifs affichés sont ceux du profil « Particulier de la commune » (35 € l'heure, 120 € la demi-journée, 200 € la journée). |
| 2 | Martine | **Demander une réservation** : essayez d'abord une date dans **trois jours**. | Refus : la salle demande au moins 10 jours de délai. |
| 3 | Martine | Reprenez avec un samedi dans **trois semaines**, de 14 h à 22 h 30 (fermeture de la salle le samedi) ; objet « Anniversaire », 40 participants ; cochez une option (ménage) ; ajoutez du matériel (tables, chaises). | Le **devis** se met à jour à chaque choix. L'unité la moins chère est retenue d'office (ici la journée plutôt que huit heures et demie). La caution de 400 € et l'acompte de 30 % (« dont acompte à la signature ») sont annoncés sous le total. |
| 4 | Martine | Cochez l'acceptation du règlement, **Envoyer ma demande**. | La page du dossier s'ouvre (« Demande envoyée… ») ; il figure dans **Mes réservations**, statut **À l'étude** (« À traiter » côté agent), avec la phrase « Votre demande est bien reçue… ». Dans la console : le courriel d'accusé de réception. |

### B. L'instruction

| # | Qui | Action | Constat |
| --- | --- | --- | --- |
| 5 | Sophie | Regardez la cloche et le compteur vert de **Réservations**. | Une notification « nouvelle demande » ; le compteur a augmenté d'un. |
| 6 | Sophie | **Réservations** › onglet **À traiter** › **Répondre** sur le dossier de Martine (ch. 2.5). | Carte « Une décision est attendue » ; à droite, Événement, Demandeur (profil tarifaire), Matériel « À sortir », Montants. |
| 7 | Sophie | **J'ai besoin d'informations** : demandez l'attestation d'assurance. | Statut **Complément demandé** : la pastille « À traiter » est suivie d'une seconde, bleue : une bulle à point d'interrogation, dont l'infobulle dit « Complément demandé à l'usager le… ». Le message est dans le fil de discussion. |
| 8 | Martine | Ouvrez le dossier : lisez le message, répondez dans **Messages**, déposez un fichier dans **Documents** (nature : attestation d'assurance). | Côté usager, la phrase devient « La collectivité vous a demandé des précisions… ». |
| 9 | Sophie | **Messages** (ch. 5.6), puis rouvrez le dossier. | La conversation est « à répondre » ; la pièce est dans la section Documents. |
| 10 | Sophie | Dans le fil, écrivez une **note interne**. | Elle porte la pastille « Note interne ». Vérifiez côté Martine : elle ne la voit pas. |
| 11 | Sophie | **Approuver** : vérifiez le récapitulatif, laissez la tarification payante, ajoutez un message (consignes), validez. | Statut **À signer**. La convention PDF est générée (menu « … » › Convention). La caution passe « attendue ». |

### C. La signature et l'acompte

| # | Qui | Action | Constat |
| --- | --- | --- | --- |
| 12 | Martine | **Mes réservations** : une pastille rose porte le nombre de conventions à signer. Ouvrez le dossier, **Lire la convention (PDF)**. | La convention reprend la salle, la date, le devis et l'identité de la Ville. |
| 13 | Martine | Demandez le code ; lisez-le dans la console du serveur ; saisissez-le avec votre nom, cochez, **Signer la convention**. | Statut **À régler** (« Paiement attendu » pour la Ville). Phrase : « votre réservation sera confirmée à réception de l'acompte ». La **facture d'acompte** (30 %) et la **caution** (C…) sont dans Factures & caution, « À payer » : parties ensemble, dans un seul courriel « Vos documents de paiement ». |
| 14 | Martine | Essayez un mauvais code avant le bon. | Refus : le nombre d'essais restants s'affiche à droite du champ du code. |
| 15 | Sophie | Sur le dossier : section **Convention & signature**. | « Signée le… », signataire, mode électronique, adresse IP. |
| 16 | Sophie | **Paiements** (ch. 6) › la facture d'acompte › **Enregistrer un paiement** : mode Chèque, une référence. | Facture **Payée** ; le dossier passe **Confirmée** tout seul. Martine reçoit « Paiement reçu ». |

### D. Avant et après l'événement

| # | Qui | Action | Constat |
| --- | --- | --- | --- |
| 17 | Sophie | Sur le dossier : **Marquer encaissée** (section Caution). | La pièce de caution (C…) passe « Payée » avec ce constat. Avant : la carte du dossier s'intitule « Confirmée, caution attendue » et la liste porte la pastille **Caution à encaisser** (la caution de 400 €, C…, est partie à la signature). Après : caution « encaissée », le signalement disparaît. |
| 18 | Sophie | **Planning** (ch. 3) : retrouvez le créneau. Filtrez sur la seule Salle Gabriel Péri (un clic sur son nom, dans la grille, suffit) ; à la flèche du bouton des éditions (**Semaine A4**), choisissez **Feuille de salle**, puis cliquez sur le bouton, devenu **Feuille de salle**. | Le créneau est sur la grille ; une fois la salle seule à l'écran, la semaine devient son **agenda** (heures en ordonnée, créneau posé à ses heures) ; la feuille de salle s'ouvre en aperçu PDF. |
| 19 | Sophie | Section **Matériel** : **Sortie** sur chaque article. | Pastille « Sorti » avec la date. |
| 20 | Sophie | **Faire l'état des lieux** d'entrée (observations, nom de l'usager). | L'état des lieux est daté ; Martine le voit dans son dossier. |
| 21 | Sophie | Pour le test, sans attendre la date : **Terminer**. Puis état des lieux de **sortie**, **Retour** du matériel (rendez une chaise de moins). | Statut **Terminée** ; « Rendu avec manquants » ; le stock utilisable du matériel baisse d'une unité (fiche du matériel). |
| 22 | Sophie | Section Factures & caution : ouvrez la facture de solde, enregistrez son paiement. | Le solde est parti tout seul au passage **Terminée** (sinon sept jours avant l'événement). Solde = total moins l'acompte. |
| 23 | Sophie | **Retenir tout ou partie** de la caution : 20 €, motif « chaise manquante ». | Retenue **suspendue** : message jaune, le « Visa retenue caution » est demandé d'office avec le montant et le motif. Martine n'est pas encore prévenue. |
| 23a | Pierre | **Mes contrôles** : ouvrez le dossier, puis **Visa accordé**. | Sophie est prévenue par la cloche. |
| 23b | Sophie | **Retenir tout ou partie** de nouveau : 20 €, même motif. | Sous le seuil de 500 €, la retenue est enregistrée ; Martine voit le motif. |
| 24 | Martine | Ouvrez le dossier, onglet **Passées et archivées**. | Frise complète, trois factures, caution retenue en partie, historique. |
| 25 | Sophie | Section **Historique** du dossier. | Chaque étape ci-dessus, horodatée, avec son auteur. |

**Règles illustrées** — délai minimal de l'espace ; profil tarifaire déduit du type et du code
postal ; unité la moins chère ; statuts À traiter › Complément demandé › À signer › Paiement attendu ›
Confirmée › Terminée ; acompte et caution partent ensemble à la signature, le solde tout seul plus tard ; l'acompte réglé confirme le dossier ; la caution a son propre cycle ;
les manquants ne sont pas facturés d'office.

**Variantes à essayer**

- Avec **Antoine Garcia** (particulier extérieur), même salle : le devis applique le tarif
  « extérieur » (400 € la journée).
- Avec **Nadia**, **Décliner** une demande avec un motif : le refus est retenu, le circuit
  demande le visa de la responsable du service (Camille, dans **Mes contrôles**). Une fois accordé,
  déclinez de nouveau, puis **Rouvrir** : la demande repasse « À traiter ».
- Sur un dossier accepté, **Marquer signée (papier)** au lieu de la signature en ligne.
- Demandez un créneau **déjà pris** : le devis signale « Créneau indisponible » ; à l'envoi, le
  portail propose la liste d'attente et des créneaux équivalents.

---

## Scénario 3 — Communication : une entreprise réserve, modifie, annule

**Situation** — Atelier Numérique SAS veut la grande salle du site Maison Blanche pour un
séminaire. La date n'est pas ferme : le service pose une option. L'entreprise change ensuite
d'horaire, puis annule tard.

**Comptes** — Administrateur (une fois), Sophie, Julien Bernard.

| # | Qui | Action | Constat |
| --- | --- | --- | --- |
| 1 | Administrateur | **Paramètres › Réservations** : barème de frais d'annulation `30:20;7:50;2:100`, **Enregistrer** (ch. 9.4). | La phrase sous le champ rappelle le barème : 20 % à moins de 30 jours, 50 % à moins de 7, 100 % à moins de 2. |
| 2 | Sophie | **+ Nouvelle réservation** (ch. 2.11) : Salle EMB - Rez de chaussée, **Appliquer** ; demandeur Atelier Numérique SAS ; un jour de semaine dans **quatre semaines**, 9 h – 18 h ; objet « Séminaire annuel », 120 participants ; une option et du matériel. | Le devis en direct applique la grille **Entreprise** (1 200 € la journée) ; caution de 1 000 €. |
| 3 | Sophie | Dans **Décision** : statut initial « Acceptée », **Option jusqu'au** dans dix jours. **Créer la réservation**. | Dossier **À signer**, origine « Back-office », pastille « Option jusqu'au… ». Le créneau est bloqué au planning. |
| 4 | Sophie | Recommencez l'étape 2 avec une date dans **dix jours**. | Refus (délai de 21 jours), sauf en cochant **Passer outre le délai et l'horizon**. Annulez la saisie. |
| 5 | Sophie | Saisissez une autre réservation sur le **même créneau** que l'étape 2. | Conflit, avec l'encadré **Créneaux équivalents libres**. Annulez la saisie. |
| 6 | Julien | Portail › dossier : l'échéance de l'option est affichée. Signez la convention (code dans la console). | Statut **À régler** ; l'option tombe. Le dossier dépassant 1 000 €, l'émission de l'acompte et de la caution est **retenue** : le « Visa facturation » est demandé d'office (carte Circuit). |
| 6 bis | Hélène, puis Sophie | Hélène : **Mes contrôles** › **Visa accordé**. Sophie : sur le dossier, **Facturer l'acompte**. | La facture d'acompte et la caution (C…) partent ensemble, dans un seul courriel. |
| 7 | Sophie | Enregistrez le paiement de l'acompte (Virement). | Dossier **Confirmée**. |
| 8 | Sophie | Sur le dossier, crayon du créneau (ch. 2.13) : décalez à 10 h – 19 h, **Prévenir l'usager par courriel**, **Déplacer**. | Les montants sont recalculés ; la convention étant signée, un **avenant** numéroté est édité. |
| 9 | Julien | Ouvrez le dossier : signez l'avenant comme la convention. | L'avenant est signé ; il est listé dans Convention & signature côté Sophie. |
| 10 | Sophie | **Personnel de service** (ch. 11) : cherchez le créneau du séminaire. | Le site Maison Blanche est en **affectation automatique** : le créneau est déjà affecté (signet vert), à une personne ou à deux qui se relaient sur la journée, et l'historique du dossier le dit. |
| 11 | Julien | **Annuler ma réservation**. | La fenêtre annonce les frais prévus : 20 % (on est à moins de 30 jours). Confirmez. |
| 12 | Sophie | Rouvrez le dossier, puis **Paiements**. | Statut **Annulée** ; une facture **Frais d'annulation** est émise (une facture encore due aurait été annulée par un avoir). L'acompte déjà réglé n'est **pas** déduit : c'est à l'agent d'annuler sa facture par un avoir (scénario 11). |
| 13 | Sophie | **Planning** : le créneau. | Il est libéré. |
| 14 | Administrateur | Remettez le barème à vide si vous préférez poursuivre sans frais. | — |

**Règles illustrées** — un agent crée directement un dossier accepté ; l'option bloque le
créneau jusqu'à l'échéance, puis l'annule d'office si rien n'est signé ; la dérogation au
délai est une décision d'agent ; toute modification après signature passe par un avenant ; les
frais d'annulation suivent le barème de la Ville ; l'agent peut toujours **Annuler sans
frais**.

**Variante** — Laissez une option arriver à échéance sans signer, puis lancez la tâche à la
main : `pnpm tsx scripts/executer-tache.ts options`. Le dossier est annulé d'office, sans frais.

---

## Scénario 4 — Vie associative : une association réserve une salle

**Situation** — Around dance, association châtillonnaise, demande la Salle de la Folie Desmares
pour son gala. La mise à disposition est gratuite. À côté, une association de Fontenay vient de
s'inscrire : sa fiche est à valider et elle, elle paiera.

**Comptes** — Sandra Da Silva, Josette Nickels, Sophie (pour la Vie associative).

### A. L'association de la commune

| # | Qui | Action | Constat |
| --- | --- | --- | --- |
| 1 | Sandra | **Mon organisation** (menu à son prénom, ch. 1.15). | Profil « Association de la commune » ; pièces attendues (statuts, assurance) avec leur état (ici « Manquante »). |
| 2 | Sandra | **Espaces** › Salle de la Folie Desmares › demande pour un samedi dans **un mois**, 14 h – 22 h, « Gala de fin d'année », événement **ouvert au public**. | Le devis affiche « Aucune redevance » et un total **Gratuit** (salle annoncée « Gratuit ») : le tarif du profil est nul et le secteur Salles est gratuit pour les associations. Aucun acompte, aucune caution : les associations n'en versent pas sur le secteur Salles (Paramètres › Réservations). |
| 3 | Sandra | Envoyez la demande. | Statut **À l'étude**. |
| 4 | Sophie | Ouvrez le dossier : section **Montants**. | Lignes à zéro, total « Gratuit ». Section Demandeur : profil « Association de la commune ». |
| 5 | Sophie | **Approuver**. | Statut **À signer**, convention à signer. |
| 6 | Sandra | Signez la convention. | Le dossier passe **directement Confirmée** : pas d'acompte attendu, donc pas d'étape « Paiement attendu ». Aucune facture, aucune caution. |
| 7 | Sophie | Section **Factures & caution** du dossier. | Section vide : ni acompte ni solde (mise à disposition gratuite), ni caution (secteur Salles). |
| 8 | Sophie | **Valorisation** (ch. 7.5), exercice de l'année du gala (2027 s'il tombe en janvier), ligne Around dance, dépliez « N dossiers ». | Le dossier compte dans les heures mises à disposition et dans l'**avantage en nature** (valeur de référence moins redevance nulle). |

### B. L'association extérieure à valider

| # | Qui | Action | Constat |
| --- | --- | --- | --- |
| 11 | Josette | Portail › **Mon organisation**. | « En attente de validation » ; profil « Association extérieure » déduit du code postal. |
| 12 | Sophie | **Usagers** › onglet **À valider**, puis cherchez GAMA dans **Tous**. | L'onglet est vide pour elle : GAMA est une association sportive, son service de référence est le Service des sports. Sur la fiche : « Service de référence : Service des sports », pas de bouton **Valider**. |
| 13 | Karim | **Usagers** › onglet **À valider** › GAMA (ch. 5.3), puis **Valider**. | Pastille « À valider », pièces attendues manquantes ; la fiche est validée ; courriel aux membres dans la console. |
| 14 | Josette | Demandez la Salle Gabriel Péri, une journée dans trois semaines. | Le devis est **gratuit** malgré le tarif « Association extérieure » (150 € la journée) : le jeu de démonstration ne fait payer sur le secteur Salles ni les associations de la commune ni les associations extérieures (Paramètres › Réservations, tableau « Associations, par secteur » : les deux se règlent à part ; « Paient la redevance » activé pour les extérieures, Josette paierait 150 €). Aucune caution ne lui est demandée non plus. Sur un équipement sportif, la grille s'applique. |
| 15 | Sophie | **Usagers** › onglet **Pièces à vérifier** (ch. 5.5). | Les organisations dont une pièce datée a expiré ou expire bientôt (une pièce manquante n'y figure pas : onglet vide sur le jeu de démonstration). |

**Règles illustrées** — la gratuité d'une association châtillonnaise vient de la **grille**
(tarif nul de son profil), ou du réglage « Associations, par secteur », jamais d'une décision au cas par cas : aucun agent
n'accorde la gratuité à la main (la saisie d'une réservation et le panneau Approuver n'ont pas
d'interrupteur de gratuité) ; sans acompte, la signature confirme ; ce qui est
gratuit est quand même **valorisé** en fin d'année.

> **Écart E8** — La règle se paramètre (tableau « Associations, par secteur » : associations de
> la commune, associations extérieures). Reste à connaître les valeurs de la Ville, et si la
> gratuité est plafonnée dans l'année.
>
> **Écart E1, traité** — À l'étape 4, la carte **Circuit** indique « Dossier confié à Vie
> associative » ; les dossiers du scénario 2 le sont à la Communication (scénario 15).
>
> **Écart E6, traité** — La fiche d'un usager est validée par son service de référence (guide
> 12.5) : une association sportive par le Service des sports, une autre association par la Vie
> associative, un particulier ou une entreprise par la Communication.

---

## Scénario 5 — Service des sports : les créneaux de la saison

**Situation** — Chaque année, le Service des sports recueille les vœux des associations
sportives, arbitre et attribue les créneaux hebdomadaires des gymnases. Deux clubs veulent le
même créneau.

**Comptes** — Karim (Service des sports), Rédouane El Bennane (ASCB), Jean-Luc Vandamme (TTMC),
Pierre Durand (élu, pour le visa).

| # | Qui | Action | Constat |
| --- | --- | --- | --- |
| 1 | Karim | **Campagnes** › **Nouvelle campagne** (ch. 3.11) : « Créneaux gymnases (test) », saison active, date limite dans quinze jours, consignes ; cochez **Gymnase Gambetta**. **Créer la campagne**. | Campagne en **Brouillon**, conduite par le **Service des sports**. La liste des espaces ne lui propose que les équipements sportifs, et la liste des campagnes ne lui montre pas celle des salles. |
| 2 | Rédouane | Portail › **Mes vœux**. | « Aucune campagne n'est ouverte au dépôt pour l'instant. » |
| 3 | Karim | Menu « … » › **Ouvrir le dépôt des vœux**. | État **Dépôt ouvert**. |
| 4 | Rédouane | **Mes vœux** › Nouveau vœu : Gymnase Gambetta, jeudi 20 h – 22 h, « Entraînement seniors », 20 participants, hors vacances scolaires. **Déposer ce vœu**. | Vœu « En attente » ; le bandeau rappelle la date limite et les consignes. |
| 5 | Jean-Luc | **Mes vœux** : même gymnase, jeudi **20 h 30 – 22 h 30**, « Entraînement compétition ». Ajoutez un second vœu le mardi 18 h – 20 h. | Deux vœux « En attente ». |
| 6 | Karim | Ouvrez la campagne (ch. 3.12). | Onglet Gymnase Gambetta : trois vœux, dont deux portent la pastille **1 conflit**. |
| 7 | Karim | Menu « … » › **Clore le dépôt et instruire**. | État **En instruction**. Côté portail, le formulaire de vœu a disparu. |
| 8 | Karim | **Arbitrer automatiquement**, confirmez. | Deux associations de même priorité : le vœu déposé **le premier** (ASCB) est attribué ; celui de TTMC qui le chevauche est refusé avec « Créneau attribué en priorité à… ». Le vœu du mardi est attribué. |
| 9 | Karim | **Prévenir les demandeurs**. | Envoi **retenu** : message jaune, le « Visa attribution » est demandé d'office avec le bilan de l'arbitrage (carte **Circuit** de la campagne). |
| 9a | Pierre | **Mes contrôles** : ouvrez la campagne, puis **Visa accordé**. | Il lit la campagne sans pouvoir l'arbitrer ; Karim est prévenu par la cloche. |
| 9b | Karim | **Prévenir les demandeurs** de nouveau. | Un seul courriel par association dans la console, avec attributions (numéro de dossier) et refus (motif). |
| 10 | Rédouane | **Mes vœux**, puis **Mes réservations**. | Vœu « Attribué » avec son dossier ; le dossier récurrent est à signer. Signez-le : il est **Confirmée** aussitôt (gratuit). |
| 11 | Karim | Ouvrez le dossier d'ASCB (ch. 2.12). | Récurrence « Chaque semaine le jeudi, jusqu'au 31/08/2027, hors vacances scolaires et jours fériés » ; une liste de créneaux **sans** les vacances scolaires ni les jours fériés ; Montants : « Gratuit ». |
| 12 | Karim | **Planning** › **Semaine type** (ch. 3.9). | Les créneaux attribués y figurent une fois signés ou acceptés ; PDF A4 / A3. |
| 13 | Karim | Sur le dossier : annulez **une** séance (croix), puis déplacez la suivante (crayon, « Cette occurrence seulement »). | La séance annulée est barrée ; la série reste un seul dossier ; convention déjà signée, donc avenant. |
| 14 | Karim | Menu « … » de la campagne › **Clôturer la campagne**. | État **Clôturée**. |

**Règles illustrées** — plusieurs campagnes peuvent être ouvertes en même temps, sur des espaces distincts ; ordre de priorité
(Ville, collectivité ou scolaire, association conventionnée, association, autres), puis
ancienneté du dépôt ; un vœu attribué devient un dossier sur toute la saison (sur ce qu'il en reste, s'il est attribué en cours de saison : aucune séance passée) ; chaque séance se
modifie ou s'annule seule.

**Variante** — Avant l'étape 8, cochez **Conventionnée** sur la fiche de TTMC (Usagers) : c'est
TTMC qui obtient le jeudi, bien qu'il ait déposé après.

> **Écart E11, traité** — Karim ne voit plus la campagne des salles, conduite par la Vie
> associative, et sa propre campagne ne propose que les équipements sportifs. Essayez aussi,
> avec Sophie, de rouvrir le dépôt de « Créneaux annuels 2026-2027 » pendant que celle de Karim
> est ouverte : les deux coexistent, et le portail les présente ensemble dans **Mes vœux**.
>
> **Écart E3, traité** — L'attribution des créneaux de la saison est une décision à laquelle
> les élus sont associés : le circuit « Campagnes de créneaux » demande le visa de l'élu délégué
> avant que les demandeurs soient prévenus (étapes 9 à 9b, ch. 12.8). Le visa retient l'annonce,
> pas la création des dossiers : dites si l'élu doit intervenir plus tôt.

---

## Scénario 6 — Service des sports : le personnel de service

**Situation** — Un gymnase ouvert à une association, c'est un gardien sur place. Le Service des
sports vérifie que chaque créneau réservé est couvert, gère une absence et valide les
propositions de l'application.

**Comptes** — Karim. (Sophie pour la partie salles.)

| # | Qui | Action | Constat |
| --- | --- | --- | --- |
| 1 | Karim | **Personnel de service** (ch. 11.1), vue Semaine. | La ligne **À couvrir** liste les créneaux réservés de ses sites, chacun **Couvert**, **Partiel** ou **À couvrir** ; puis une ligne par personne, avec « Xh sur Yh ». Uniquement des sites sportifs. |
| 2 | Karim | Onglet **À couvrir** (ch. 11.2). | La liste des créneaux sans personne, ou couverts en partie. |
| 3 | Karim | **Ajouter une vacation** : Hermione Granger, Gymnase les Sablons, un jour où un créneau est « À couvrir », sur des heures qui l'englobent. | Le créneau passe **Couvert** (avertissement « hors horaires de travail » : le créneau est un mardi, où elle ne travaille pas). Le compteur d'heures de la personne augmente. |
| 4 | Karim | Ajoutez une vacation qui **chevauche** la précédente, pour la même personne. | Refus, avec la vacation qui gêne. |
| 5 | Karim | Ajoutez une vacation pour une personne sur un site qui n'est **pas** le sien. | Enregistrée avec un **avertissement** (bandeau orange). |
| 6 | Karim | Créez une vacation **répétée chaque semaine**, hors vacances scolaires, sur un mois. | Une vacation par semaine, chacune modifiable ; **Supprimer celle-ci et les suivantes** arrête la série. |
| 7 | Karim | Posez une **absence** (Maladie) le jour de la vacation de l'étape 3 (ch. 11.7). Ce mardi est un jour de repos d'Hermione, où la case du planning ne propose pas le bouton au calendrier barré : passez par **Personnels** › Hermione Granger › **Ajouter une absence**. Un clic sur la mention de l'absence dans la case la rouvre, pour la corriger ou la supprimer. | Le message dit que des créneaux repassent en affectation ; la case porte « Maladie · Toute la journée » (hachurée et marquée « Absent » un jour travaillé) ; le créneau redevient **À couvrir**. |
| 8 | Karim | Bouton **Affecter** (période et site affichés). | Résumé : affectés, proposés, sans personne disponible. Le Gymnase les Sablons n'étant pas en affectation automatique, une personne est **proposée**. |
| 9 | Karim | Onglet **Propositions** (ch. 11.8) : validez l'une (coche), écartez l'autre (personne barrée). Le choix d'un **autre candidat** se joue avec Sophie (étape 13) : sur les sites sportifs, la démonstration n'en propose pas. | Validée : signet vert dans la case de la personne. Écartée : la personne n'est plus proposée sur ce créneau. |
| 10 | Karim | Ouvrez la réservation du créneau, colonne **Service** : **épinglez** une personne (ch. 11.4). | Le créneau est Couvert, la personne en tête avec un signet. Essayez d'épingler la personne absente : refus motivé. |
| 11 | Karim | Fiche d'une personne (ch. 11.3) : contrat, horaires, sites, absences ; **Générer le lien ICS** ; menu « ⋯ » › **Envoyer son planning de la semaine**. | Le courriel et son PDF dans la console. |
| 12 | Karim | **Imprimer** › Semaine en PDF. | Une page par site, créneaux à couvrir hachurés. |
| 13 | Sophie | **Personnel de service**, puis onglet **Propositions** : choisissez un **autre candidat** sur une ligne qui en propose, puis la coche. | Elle ne voit que les sites des salles. Le site Maison Blanche est en affectation automatique : les créneaux acceptés y sont affectés d'office. Le candidat choisi est affecté. |
| 14 | Karim | Tableau de bord, bloc d'alertes. | Compteurs des créneaux sans personne de service dans les 7 jours et des propositions en attente. |

**Règles illustrées** — une vacation couvre un **site entier** ; seuls les créneaux des dossiers
acceptés, signés ou confirmés sont à couvrir ; une personne est disponible si elle est en
service, rattachée au site, sous contrat, en poste d'après ses horaires, non absente et pas
déjà ailleurs ; les candidats sont classés par site principal, puis par charge de la semaine ;
une personne absente ne couvre rien.

---

## Scénario 7 — La Ville est prioritaire

**Situation** — Le conseil municipal se tiendra salle de la Folie Desmares un soir où une
association y a son créneau. Puis des travaux ferment un gymnase une semaine.

**Comptes** — Léa Fontaine (Service Culturel), Sophie, Karim, l'association touchée.

| # | Qui | Action | Constat |
| --- | --- | --- | --- |
| 1 | Léa | Portail : demandez la Salle Gabriel Péri pour une réunion, dans deux semaines. | Profil « Service de la collectivité » : devis **gratuit**, sans caution (un service de la Ville n'en verse pas). |
| 2 | Sophie | Approuvez ; laissez Léa signer. | Confirmée, sans facture ni caution. |
| 3 | Sophie | Ouvrez un dossier **récurrent confirmé** d'une association à la Folie Desmares (R260003, l'entraînement de twirling du jeudi soir). Sur une séance à venir, dans plus de quatorze jours (délai de la salle), icône de bâtiment public : **Réquisitionner ce créneau pour la Ville** (ch. 2.14). | Page « Priorité municipale ». |
| 4 | Sophie | Événement « Conseil municipal » ; **Déplacer** sur l'un des créneaux libres proposés ; laissez **Prévenir l'usager** et **Enchaîner sur la saisie** ; **Réquisitionner**. | La réquisition est **retenue** : le circuit des associations demande le visa de l'élu. Message jaune ; carte **Circuit** : « La réquisition attend : Visa réquisition ». Rien n'a bougé. |
| 4 bis | Pierre | **Mes contrôles** : le visa demandé, avec « Réquisition envisagée : Conseil municipal ». **Visa accordé**. | Sophie est prévenue par la cloche. |
| 4 ter | Sophie | Refaites la réquisition. | Le créneau de l'association est déplacé, un avenant est édité (convention signée), le courriel « Priorité municipale » est dans la console ; la page de saisie s'ouvre pré-remplie sur le créneau libéré. |
| 5 | Sophie | Terminez la saisie au nom du **Service Culturel**, statut « Confirmée ». | La Ville occupe le créneau ; l'historique du dossier de l'association porte « Réquisition municipale » et son motif. |
| 6 | Association | Connectez-vous avec son compte : dossier, puis signature de l'avenant. | Le déplacement et son motif sont visibles. |
| 7 | Karim | Fiche du Gymnase les Sablons › onglet **Blocages** › **Bloquer un créneau** (ch. 3.7) : du lundi au vendredi d'une semaine où il est réservé (l'entraînement de basket du mardi, R260049), motif « Travaux ». | La page **Fermeture exceptionnelle** liste les dossiers et créneaux touchés, avec des créneaux de remplacement. |
| 8 | Karim | **Annuler les créneaux touchés** et **Prévenir les usagers**, puis **Fermer l'espace**. | Créneaux annulés et retirés des montants ; un courriel « Fermeture exceptionnelle » par dossier ; le blocage est hachuré au planning ; chaque dossier garde la trace. |
| 9 | Karim | Levez le blocage (cliquez sur la zone hachurée de la case, puis sur **Lever ce blocage**). | Le blocage disparaît ; les créneaux annulés ne reviennent pas d'eux-mêmes. |

**Règles illustrées** — un service de la Ville réserve gratuitement, sans facture ; la
réquisition porte sur un créneau à la fois, d'un dossier accepté, signé ou confirmé ; la
réservation de la Ville n'est pas créée d'office, on la saisit dans la foulée ; une fermeture
traite en une fois tous les dossiers touchés.

> **Écart E3, traité** — Réquisitionner le créneau d'une association demande maintenant le
> visa de l'élu, tracé dans l'historique du dossier. Le circuit des équipements sportifs n'a
> pas ce contrôle : ajoutez-le au scénario 14 si la Ville le veut aussi pour les gymnases.

---

## Scénario 8 — Vie associative : une demande de subvention

**Situation** — Espace Yoga termine son dossier de subvention pour l'exercice suivant. La Vie
associative l'instruit, le renvoie une fois, le soumet à la commission et reporte son avis ;
le vote du conseil municipal (sa délibération) puis le versement sont enregistrés.

**Comptes** — Madeleine Legouez (Espace Yoga), Sophie, Pierre, Hélène.

### A. Le dépôt

| # | Qui | Action | Constat |
| --- | --- | --- | --- |
| 1 | Sophie | **Subventions** › **Campagnes** (ch. 7.1). | La campagne de l'exercice suivant est **ouverte**, du 1er octobre au 20 novembre. Passé le 20 novembre, la carte indique « Dépôt clos » : **Modifier** la campagne et repoussez la date de clôture, sinon l'étape 6 sera refusée. |
| 2 | Madeleine | Portail › **Mes subventions** (ch. 1.18) : **Reprendre mon dossier**. | Le dossier porte un numéro provisoire (P…) ; dix fiches, chacune avec une coche verte ou un point orange. |
| 3 | Madeleine | Parcourez les fiches ; dans **Budget prévisionnel**, saisissez des montants. | Fiche enregistrée (totaux, résultat et part de la subvention se lisent dans l'**Aperçu PDF**). Demandez plus que le total des produits : la fiche passe à l'orange et le dépôt est bloqué. Complétez aussi le solde de fin d'exercice de la fiche **Trésorerie**. |
| 4 | Madeleine | Fiche **Pièces** : déposez les pièces manquantes (un PDF quelconque), en choisissant leur nature. | Chaque pièce attendue passe du signal orange à la coche verte. |
| 5 | Madeleine | Fiche **Attestation** : cochez les engagements, **Recevoir mon code**, signez. | Attestation signée. Modifiez ensuite une fiche : un message orange annonce que la signature est **annulée**, il faut resigner. |
| 6 | Madeleine | **Aperçu PDF**, puis **Déposer mon dossier**. | Le bloc « Déposer le dossier » liste ce qui manque tant qu'il manque quelque chose. Au dépôt : numéro définitif (S…), PDF généré, accusé de réception. Le dossier ne se modifie plus. |

### B. L'instruction

| # | Qui | Action | Constat |
| --- | --- | --- | --- |
| 7 | Sophie | **Subventions** › onglet **Déposées** › le dossier (ch. 7.2). | Cadre réservé, synthèse, fiches en lecture, pièces, frise des étapes. |
| 8 | Sophie | **Renvoyer comme incomplet**, avec une remarque. | Le dossier repasse en **rédaction** en gardant son numéro ; la signature de l'attestation tombe, l'association devra la refaire ; courriel à l'association. |
| 9 | Madeleine | Corrigez, resignez, redéposez. | De nouveau **Déposée**. |
| 10 | Sophie | Enregistrez le **Secteur d'instruction**, puis **Prendre en instruction**. | Statut **En instruction** ; Sophie est l'instructrice. Côté portail : « Dossier en cours d'instruction ». |
| 11 | Sophie | **Soumettre à la commission**. | Statut **Avis de la commission** ; la frise est au jalon « Commission ». Côté portail : « Dossier soumis à l'avis de la commission, avant le vote du conseil municipal. » |

### C. L'avis de la commission, la délibération, le versement

| # | Qui | Action | Constat |
| --- | --- | --- | --- |
| 12 | Pierre | **Subventions** › onglet **Avis** › le dossier. | Il lit tout le dossier, sans aucun formulaire : « Vous consultez ce dossier en lecture seule. » Les élus se prononcent en commission et au conseil, pas dans l'application. |
| 13 | Sophie | Bloc **Avis de la commission** (ch. 7.3) : avis « Avec réserve », date de la séance, montant proposé inférieur au montant demandé, observations ; **Enregistrer l'avis**. Puis **Corriger l'avis**. | Un seul avis par dossier : la correction remplace le premier et laisse une ligne dans l'historique. Tentez d'abord **Enregistrer le vote** sans avis : « Reportez d'abord l'avis de la commission sur ce dossier. » |
| 14 | Sophie | **Enregistrer le vote** (ch. 7.4) : date de la séance du conseil municipal, numéro de la délibération. | Le montant accordé est pré-rempli avec le montant proposé par la commission. Statut **Votée** ; courriel (il cite la délibération) et notification à l'association. Si la demande atteint 2 500 €, voir la variante « relecture avant le vote » ci-dessous. |
| 15 | Sophie | Bloc **Délibération du conseil municipal** : corrigez le numéro, puis **Joindre le PDF de la délibération** (un PDF quelconque). | Le document s'ouvre depuis le bloc ; il ne compte pas parmi les pièces du dossier. L'avis de la commission ne se corrige plus. |
| 16 | Sophie | **Marquer versée**, date du jour. | Versement **retenu** : message jaune, le « Visa versement » est demandé d'office avec le montant accordé. |
| 16a | Hélène | **Mes contrôles** : ouvrez le dossier, puis **Visa accordé**. | Elle lit le dossier sans pouvoir l'instruire ; Sophie est prévenue par la cloche. |
| 16b | Sophie | **Marquer versée** de nouveau. | Statut **Versée**, dossier clos. |
| 17 | Madeleine | **Mes subventions**, puis le dossier (ch. 1.20). | Pastille « Versée le … » ; bandeau « Subvention versée le … : montant » puis le parcours ; bloc Décision, avec la délibération et un lien « voir le document » ; **Dossier PDF** en aperçu. |
| 18 | Sophie | **Valorisation**, exercice concerné. | La subvention votée s'ajoute aux avantages en nature dans le **total des aides**. |

**Règles illustrées** — un dossier par association et par exercice ; le dépôt n'est possible
que campagne ouverte et dans ses dates ; un dossier incomplet ne se dépose pas ; l'ordre des
étapes est fixe (Rédaction › Déposé › Instruction › Commission › Voté › Versé), seule la commission
étant facultative selon le circuit ; c'est la délibération du conseil municipal qui attribue la
subvention ; les élus ne saisissent rien dans l'application.

**Variantes** — **Refuser** un dossier avec un motif ; déposer un dossier **au nom d'une
association** depuis le back-office (**Commencer un dossier**), hors période, avec un motif de
dérogation ; ouvrir le dossier d'une association **sportive** (ASCB) pour voir l'autre plan de
budget.

> **Écart E5, traité** — Le dossier d'Espace Yoga est instruit par la Vie associative (carte
> **Circuit** du dossier). La variante ci-dessous montre le Service des sports.
>
> **Écart E4, sans objet depuis le 1er janvier 2027** — L'avis individuel d'un élu de délégation
> a été retiré : quel élu, au titre de quoi, avec quel risque de conflit d'intérêts ? Il est
> remplacé par l'avis de la commission, reporté par le service, puis par la délibération.

**Variante — relecture avant le vote** (dossier S270001 d'Around dance, 3 000 € demandés, déjà soumis à la commission)

| # | Qui | Action | Constat |
| --- | --- | --- | --- |
| a | Sophie | Ouvrez S270001 : carte **Circuit**. | « Ce circuit passe par la commission… », puis « Relecture par la Communication : à demander ». |
| a bis | Sophie | Bloc **Avis de la commission** : reportez un avis (favorable, 2 500 €, date de la séance). | Avis enregistré. |
| b | Sophie | **Enregistrer le vote**, 2 500 €, date de la séance du conseil. | Vote **retenu** : message jaune, la relecture est demandée d'office avec « Vote envisagé : 2500 € accordés ». Le dossier reste « Avis de la commission ». |
| c | Camille | **Mes contrôles** : ouvrez le dossier, puis **Relu, bon pour envoi**. | Elle lit le dossier sans pouvoir l'instruire ; Sophie est prévenue par la cloche. |
| d | Sophie | **Enregistrer le vote** de nouveau. | **Votée** ; l'historique porte la relecture demandée, la relecture faite et le vote. |

**Variante — une association sportive** (dossier S270002 du TTMC, déjà déposé)

| # | Qui | Action | Constat |
| --- | --- | --- | --- |
| a | Sophie | Ouvrez S270002. | Elle le lit, sans bouton : « Ce dossier est instruit par Service des sports ». |
| b | Karim | Ouvrez S270002 : **Prendre en instruction**, puis **Soumettre à la commission**. | Il instruit : son rôle « Agent instructeur » a l'écriture sur les subventions, et le circuit confie ce dossier à son service. |
| b bis | Administrateur | **Comptes** › Karim : repassez-le au rôle **Agent**, puis rouvrez S270002 avec son compte. | Plus de bouton : « Votre service instruit ce dossier, mais votre rôle n'a pas l'écriture sur les subventions ». Le service ne donne aucun droit que le rôle n'a pas. Remettez « Agent instructeur ». |
| c | Sophie | Regardez le bloc **Avis de la commission**. | Pas de formulaire : reporter l'avis revient au service instructeur. |
| d | Karim | Reportez l'avis de la commission, puis **Enregistrer le vote** avec la date de la séance. | Votée ; l'association est prévenue. |

**Variante — un circuit sans commission**

| # | Qui | Action | Constat |
| --- | --- | --- | --- |
| a | Administrateur | **Circuits et services** › **Subventions · associations sportives** : sur le logigramme, **corbeille** de la case « Reporter l'avis de la commission », confirmez, **Publier** (ch. 12.7). | Le parcours du circuit n'a plus de case « Commission » : il va d'« Instruction » à « Voté ». |
| b | Karim | Sur S270002 encore **Déposé** (rechargez le jeu si vous avez joué la variante précédente) : enregistrez le **Secteur d'instruction** « Sport », puis **Prendre en instruction**. | Le secteur enregistré fait aiguiller le dossier de nouveau : il prend la version publiée à l'instant (un dossier garde sinon celle de son dépôt). La frise n'a pas de jalon « Commission » ; le bouton est **Enregistrer le vote**, pas **Soumettre à la commission**. |
| c | Karim | **Enregistrer le vote** avec la date de la séance. | Votée, sans passage par la commission ; la fiche n'affiche pas le bloc « Avis de la commission ». Réactivez ensuite la commission sur le circuit et publiez. |

---

## Scénario 9 — Ce que voit et fait un élu

**Situation** — Pierre Durand, adjoint au maire, prépare une commission.

| # | Qui | Action | Constat |
| --- | --- | --- | --- |
| 1 | Pierre | Tableau de bord (ch. 8.4). | Indicateurs, alertes, demandes à traiter de toute la Ville. |
| 2 | Pierre | **Statistiques** (ch. 8.5) : changez de période, exportez en Excel. | Volume de demandes, taux d'acceptation, taux d'occupation par espace, recettes. |
| 3 | Pierre | **Planning**, **Réservations**, **Usagers**, **Paiements**. | Tout se lit ; aucun bouton de création, de décision ou de modification. |
| 4 | Pierre | **Valorisation**. | Le total des aides par association, en lecture : il n'a plus le bouton **Figer l'exercice et déposer les attestations**, son rôle n'ayant que la lecture sur les subventions. |
| 5 | Pierre | **Subventions** : ouvrez un dossier voté, puis S270001. | Il lit tout : fiches, pièces, avis de la commission, délibération. Aucun formulaire : « Vous consultez ce dossier en lecture seule. » |
| 6 | Pierre | **Mes contrôles**. | « Rien ne vous attend » sur le jeu de démonstration : aucun circuit ne lui demande de visa avant une acceptation. Un visa lui parvient quand un circuit le prévoit : la réquisition du créneau d'une association (scénario 7), l'attribution d'une campagne (scénario 5). Il lit alors tout le dossier sans bouton de décision et répond **Visa accordé** ou **Visa refusé** (le refus exige un motif). L'onglet **Tous les contrôles en attente** lui montre le visa attendu d'une autre personne (R260006), sans bouton. |

> **Écart E3, traité en partie** — Le module Circuits et services permet de soumettre une
> acceptation, un refus, une annulation ou une réquisition à un avis ou à un visa d'élu. Le jeu
> de démonstration le fait pour la
> réquisition du créneau d'une association (scénario 7). Notez les autres décisions où vous
> attendriez un élu : dérogation au délai, refus, annulation (ajoutez le contrôle vous-même au
> scénario 14). L'attribution des créneaux d'une campagne est visée par l'élu au scénario 5.

---

## Scénario 10 — La Communication suit, relit, remplace

**Situation** — Outre la location des salles, qu'elle a reprise du Service des fêtes, la
Communication suit les dossiers de la Vie associative et les traite quand celle-ci est absente.
Le jeu de démonstration a déjà Camille Roche et Nadia Lefèvre ; on crée ici deux comptes de
plus, ce qui fait découvrir l'administration des comptes.

**Comptes** — Administrateur, puis les deux comptes créés.

| # | Qui | Action | Constat |
| --- | --- | --- | --- |
| 1 | Administrateur | **Administration › Comptes** › **Nouveau compte** (ch. 9.12) : un compte « Communication – suivi », rôle **Lecteur**, secteur **Salles**. | Un mot de passe provisoire s'affiche **une seule fois** : notez-le. À la première connexion du compte (étapes 3 et 5), l'écran **Choisir votre mot de passe** s'impose avant toute autre page. |
| 2 | Administrateur | Second compte « Communication – suppléance », rôle **Agent**, secteur **Salles**. Rattachez-le au service Communication : **Circuits et services** › **Services** › crayon du service › **Membres**. | Idem. Sans service, ce compte lirait les dossiers sans pouvoir décider. |
| 3 | Communication (suivi) | Connectez-vous ; parcourez Réservations, Planning, Messages. | Toutes les salles, aucun gymnase ; tout en lecture. |
| 4 | Communication (suivi) | Dans **Réservations** et dans le **Planning**, filtrez sur les événements des associations, puis enregistrez une vue du planning (**Mes vues**, le marque-page à droite des filtres, ch. 3.5). | La vue se retrouve d'un clic. Il n'existe pas de filtre « événement ouvert au public ». |
| 5 | Communication (suppléance) | Connectez-vous ; traitez une demande « À traiter » d'un particulier ou d'une entreprise sur une salle (approuver ou demander des informations). | Mêmes boutons que Sophie sur les réservations ; pas de suppression ; **Subventions** en lecture ; pas de **Mon équipe**. |
| 6 | Sophie | Sur un dossier, section Événement, **Agent assigné** : choisissez le compte de suppléance (ch. 2.10). | Notification « Dossier assigné » pour ce compte ; le filtre **Agents** de la liste retrouve ses dossiers. |
| 7 | Sophie | **Mon équipe** › icône de porte du compte de suppléance : rattachez-le à deux salles seulement, rôle « Gestionnaire ». | Reconnectez-vous avec ce compte : il ne voit plus que ces deux salles. |
| 8 | Administrateur | **Rôles & permissions** › **Nouveau rôle** « communication » : lecture partout, écriture sur Messages (ch. 9.14). Attribuez-le au compte de suivi. | Le compte peut répondre aux usagers sans décider. |

> **Écart E2, traité en partie** — La relecture et la suppléance datée se décrivent
> maintenant dans le module Circuits et services : le scénario 14 les met en place. Deux
> limites demeurent :
>
> - la relecture se place avant l'acceptation, le refus, une annulation, une réquisition, une
>   retenue sur caution ou l'émission d'une facture, mais pas encore sur une réponse dans le
>   fil ni sur la convention en tant que telle ;
> - le compte de suivi voit **tout** le secteur Salles, sans distinguer les dossiers de la Vie
>   associative de ceux de la Communication (écart E1).
>
> Notez ce que la Communication relit réellement : c'est ce qui dira quels contrôles ajouter.

---

## Scénario 11 — Communication : encaisser, relancer, corriger

**Situation** — La régie fait le point sur les factures.

**Comptes** — Sophie, puis Hélène Petit (rôle **Financier**, sans secteur ni service).

| # | Qui | Action | Constat |
| --- | --- | --- | --- |
| 1 | Sophie | **Paiements** (ch. 6.1) : onglets à payer, échues, payées. | Factures d'acompte et de solde numérotées F…, cautions numérotées C… (frais d'annulation et avoirs, numérotés A…, seulement après une annulation). Les associations de la commune n'en ont que pour leurs événements facturés, pas pour leurs créneaux mis à disposition ; les services de la Ville n'en ont aucune. |
| 2 | Sophie | Ouvrez une facture « À payer » : enregistrez un règlement **partiel**, puis le reste. | Reste dû mis à jour ; **Payée** quand le total est atteint. Une date de règlement future est refusée. |
| 3 | Sophie | Ouvrez la facture d'acompte, payée, du dossier annulé au scénario 3 : menu « … », **Annuler par un avoir**, saisissez un motif, **Émettre l'avoir** (ch. 6.3). | Sans motif, refus. L'avoir A… s'ouvre, **À rembourser** pour le montant réglé ; il cite la facture et le motif, et part à l'usager (console, PDF joint). La facture est **Annulée** et renvoie à l'avoir. **Marquer remboursé** le clôt. |
| 4 | Sophie | Annulez de même une facture « À payer » sans règlement ; puis ouvrez le menu d'une caution « À payer ». | L'avoir naît **Sans remboursement** : rien à rendre. Pour la caution, le menu propose **Annuler la caution**, sans avoir. Un avoir libre (ch. 6.4) reste possible hors de toute facture. |
| 5 | Sophie | Créez une **facture libre** pour la chaise manquante du scénario 2. | Facture hors dossier, envoyée par courriel (console). |
| 6 | Sophie | Menu « … » d'une facture : **Renvoyer à l'usager**. | Courriel avec le PDF dans la console. |
| 7 | Sophie | Lancez les relances : `pnpm tsx scripts/executer-tache.ts relances_paiement` (ou, pour l'administrateur, Administration › Tâches planifiées). | Les factures échues sont relancées (ch. 6.5) ; sur un jeu tout juste rechargé, aucune n'est échue : « 0 relance(s) de paiement ». |
| 8 | Sophie | **Exporter** (ch. 6.6). | Le journal pour la comptabilité. |
| 9 | Hélène | Parcourez l'application. | Écriture et suppression sur Paiements, lecture partout ailleurs. |

> **Écart E9, traité** — La facture d'un dossier se traite dans le service auquel il est
> confié ; un agent sans service (régie, finances) encaisse pour tous. Le scénario 15 le vérifie.

---

## Scénario 12 — Vie associative : la fin de l'année

| # | Qui | Action | Constat |
| --- | --- | --- | --- |
| 1 | Sophie | **Valorisation** (ch. 7.5), exercice en cours. | Organisations aidées, heures mises à disposition, avantages en nature, total des aides ; « Calcul en direct, exercice non figé ». |
| 2 | Sophie | Dépliez « N dossiers » d'une association ; comparez avec ses réservations. | La valorisation compte les heures réservées, que l'usager soit venu ou non. Seuls les créneaux de l'exercice sont comptés. |
| 3 | Sophie | Icône d'attestation d'une ligne. | L'attestation annuelle en aperçu PDF. |
| 4 | Sophie | **Figer l'exercice et déposer les attestations**. | Montants arrêtés ; une attestation déposée sur la fiche de chaque organisation. |
| 5 | Sandra | Portail › **Mon organisation**. | L'attestation de valorisation est dans ses documents. |
| 6 | Sophie | Créez une réservation gratuite de plus pour Around dance, datée de l'exercice (en passant outre le délai si elle est proche), revenez à la Valorisation. | Pastille **écart** sur la ligne, avec le montant figé ; le bouton, devenu **Refiger et rééditer les attestations** depuis le gel, remet les montants à jour. |
| 7 | Sophie | **Annexe (CSV)**. | L'annexe du compte administratif. |
| 8 | Sophie | **Statistiques** : période « cette année », export Excel. | Occupation par espace, recettes, valeur des mises à disposition. |
| 9 | Sophie | **Valorisation** : ligne de l'OMEPS, puis celle de l'ASCB, puis **Tableau de bord**. | OMEPS : 158 000 € de subventions, pastilles **Association conventionnée** (colonne **Organisation**) et **Comptes certifiés** (colonne **Seuils**). ASCB : 23 000 € de subventions et 492 € d'avantages en nature : 23 492 €, pastille **Convention obligatoire**, bandeau en tête de page ; au tableau de bord, l'alerte « 1 association dépasse 23 000 € d'aides sans convention ». |
| 10 | Sophie | **Usagers** › ASCB › **Modifier** : cochez **Conventionnée avec la Ville**, enregistrez ; revenez à la Valorisation puis au tableau de bord. | Bandeau et alerte disparus ; la pastille **Convention obligatoire** reste, en vert, dans la colonne **Seuils** ; dans la colonne **Organisation**, la pastille « Association » devient **Association conventionnée**, cernée d'un liseré. Décochez la case pour retrouver l'état de départ. |

**Règles illustrées** — l'avantage en nature se calcule dossier par dossier (valeur de
référence moins redevance, jamais négatif) ; au-delà de 23 000 € d'aides (subventions et avantages en nature) une
convention est obligatoire, au-delà de 153 000 € de subventions en numéraire les comptes doivent
être certifiés ; ces seuils ne valent que pour les associations et les entreprises, la certification pour les seules associations.

---

## Scénario 13 — Administrateur : faire vivre l'outil

| # | Qui | Action | Constat |
| --- | --- | --- | --- |
| 1 | Administrateur | **Paramètres** (ch. 9.2 à 9.11) : parcourez les onglets. | Douze onglets : collectivité (l'identité de la Ville), portail, réservations, convention, messagerie, SMS, paiement en ligne, modules, pièces jointes, apparence, données personnelles, sauvegardes. |
| 2 | Administrateur | Onglet **Modules** : désactivez **Subventions**, enregistrez. | L'entrée disparaît du menu de Sophie, avec **Valorisation**, et du portail de Sandra. Réactivez. |
| 3 | Administrateur | Onglet **Réservations** : passez « Pièces attendues manquantes ou expirées » sur **Bloquer le dépôt d'une demande sur le portail**. | Une association sans assurance à jour ne peut plus déposer : le portail lui propose **Déposer mes pièces**. Remettez « Signaler seulement ». |
| 4 | Administrateur | **Référentiels** (ch. 9.15) : ajoutez une nature d'événement (« Loto », par exemple : « Vide-grenier / brocante » existe déjà). | Elle est proposée dans le formulaire de demande. Supprimez-la ensuite (corbeille de sa ligne) : un rechargement de la démonstration ne touche pas aux référentiels. |
| 5 | Administrateur | **Calendrier des saisons** (ch. 9.16). | Saison active, vacances de la zone C, jours fériés : ce sont eux qui retirent des séances aux récurrences. |
| 6 | Administrateur | **Modèles de courriel** (ch. 9.17) : modifiez l'objet de l'accusé de réception, déposez une demande avec Martine. | Le nouveau texte est dans la console. Rouvrez le modèle et cliquez sur **Rétablir le texte d'origine** : un rechargement ne touche pas aux modèles. |
| 7 | Administrateur | **Tâches planifiées** (ch. 9.20) : lancez à la main « Rappels J-7 / J-1 aux usagers » et « Clôture des réservations passées ». | Dernière exécution mise à jour ; rappels J-7 / J-1 dans la console pour les dossiers concernés. |
| 8 | Administrateur | **Journal d'audit** (ch. 9.19), filtré sur Réservations. | Les actions des scénarios précédents, avec leur auteur. |
| 9 | Administrateur | **Sauvegardes** (ch. 9.21) : lancez-en une, téléchargez-la. | Un fichier daté. Si « pg_dump introuvable » s'affiche (base dans Docker), réglez `PG_DUMP_BIN` et `PG_DUMP_URL` dans `.env` (voir `.env.example`) et relancez le serveur. |
| 10 | Administrateur | Ouvrez un dossier refusé ou annulé : menu « … » › **Supprimer le dossier**. Vérifiez avec Sophie que ce menu ne lui est pas proposé. | La suppression d'un dossier est réservée à l'administrateur, pour un brouillon, un refus ou une annulation. |
| 11 | Administrateur | **Espaces** › **Prestations tous espaces** (ch. 4.8) : ajoutez « Gardiennage de nuit », 60 €, **Par heure**, puis glissez sa ligne en tête par la poignée de gauche. Vérifiez avec Sophie : même page, puis **+ Nouvelle réservation** sur une salle. | La prestation est proposée sur tous les espaces, en premier, avec la mention **tous espaces** dans le formulaire de Sophie. Sophie lit la page sans bouton : ces prestations engagent tous les secteurs. Supprimez la prestation ensuite (corbeille de sa ligne). |

**Variante — des droits propres à un compte**

Nadia a le rôle Agent, comme Camille. On veut qu'elle voie l'équipe sans pouvoir toucher aux
paiements, sans créer de rôle pour elle seule (guide 9.13).

| # | Qui | Action | Constat |
| --- | --- | --- | --- |
| a | Nadia | Connectez-vous ; lisez le menu. | **Paiements** y figure ; **Mon équipe** n'y est pas. |
| b | Administrateur | **Comptes** › Nadia Lefèvre › section **Droits**. | Onze domaines, avec le niveau du rôle Agent ; tout est sur **Comme le rôle**. |
| c | Administrateur | **Paiements** : **Aucun** ; **Mon équipe** : **Lecture** ; **Enregistrer les droits**. | « 2 domaines différents de son rôle ». L'en-tête porte la pastille **Droits personnalisés** ; les deux menus sont cerclés d'orange. |
| d | Administrateur | Revenez à **Comptes**. | Une clé orange à côté du rôle de Nadia ; au survol : « Droits personnalisés : Paiements : Aucun (rôle : Écriture), Mon équipe : Lecture (rôle : Aucun) ». Camille, même rôle, n'en a pas. |
| e | Nadia | Rechargez la page ; ouvrez **Mon équipe**, puis l'adresse `/paiements`. | Sans se reconnecter : **Paiements** a disparu du menu, **Mon équipe** est apparu. L'équipe se lit, sans le bouton de répartition des espaces ; `/paiements` renvoie « Accès non autorisé à cette section ». |
| f | Administrateur | **Journal d'audit**. | Une ligne « Droits du compte » nomme les deux domaines et les deux niveaux. |
| g | Administrateur | Fiche de Nadia › **Revenir aux droits du rôle**, confirmez. | « Nadia Lefèvre a de nouveau les droits de son rôle » ; la pastille et la clé disparaissent, son menu redevient celui d'un Agent. |

**Règles illustrées** — un compte suit son rôle, sauf sur les domaines où l'administrateur y
déroge, dans un sens ou dans l'autre ; les droits disent ce que l'agent peut faire, son secteur,
ses espaces et ses services disent toujours sur quoi.

---

## Scénario 14 — Administrateur : décrire un circuit

**Situation** — La Ville décide que la Communication relit l'acceptation de tout événement
ouvert au public dans une salle, et qu'elle supplée la Vie associative pendant ses congés. On
le décrit, on le simule, on le publie, on le vérifie.

**Comptes** — Administrateur, les comptes Communication du scénario 10, Sophie, Sandra.

| # | Qui | Action | Constat |
| --- | --- | --- | --- |
| 1 | Administrateur | **Circuits et services** (ch. 12.6) : lisez les cinq circuits de réservation et leur ordre (la liste en compte huit, avec celui des campagnes de créneaux et les deux des subventions). | Quatre circuits à règle, « Terrain multisport · réservation simple » en tête, puis le Circuit standard « par défaut ». |
| 2 | Administrateur | Onglet **Services** › crayon de **Communication** : vérifiez que le compte de suppléance du scénario 10 est coché ; laissez « Communication Suivi » hors du service. | Quatre membres : Camille, Nadia, Sophie et le compte de suppléance (colonne des membres : « … +1 »). |
| 3 | Administrateur | Circuit **Salles · associations** › le rond **+** entre « Demande complète ? » et « Demande acceptée ? » (ajouter un contrôle avant la décision) : « Relecture par la Communication », nature Relecture, qui répond : le service Communication, délai 3 jours ; critère « Événement ouvert au public » : Oui. | Le circuit passe en **Brouillon v2** ; le bandeau dit « prêt à être publié » et ce qui a changé ; le nouveau contrôle est dessiné sur le parcours, dans la colonne, après « Instruire la demande ». |
| 4 | Administrateur | Créez un service d'essai sans membre, tentez le même contrôle avec lui, puis **Publier**. Supprimez ensuite le contrôle d'essai. | Publication refusée : « le service n'a aucun membre ». |
| 5 | Administrateur | **Simuler**, numéro d'un dossier d'association ouvert au public, case **Avec les brouillons**. | Circuit retenu, raison de l'écart des autres, contrôle « Relecture » qui s'ouvrirait et personnes sollicitées. Sans la case : le contrôle n'apparaît pas. |
| 5a | Administrateur | Toujours dans **Simuler** : videz le numéro et choisissez la campagne « Créneaux annuels 2026-2027 ». | Circuit « Campagnes de créneaux », conduite par la Vie associative, visa de l'élu avant de prévenir les demandeurs. |
| 6 | Administrateur | **Publier**, avec une note de version. | « v2 en service ». Section Versions : v1 archivée. |
| 7 | Sandra | Portail : nouvelle demande de salle, **ouverte au public**. | Dossier « À l'étude ». |
| 8 | Sophie | Ouvrez le dossier : carte **Circuit** en v2, contrôle « Relecture » à demander. **Approuver**. | Acceptation retenue (message jaune), relecture demandée d'office. |
| 9 | Communication | **Mes contrôles** : ouvrez le dossier, **Relu, bon pour envoi**. | Le compte lit le dossier ; Sophie est prévenue. |
| 10 | Sophie | **Approuver** de nouveau. | **À signer**. Historique : relecture demandée, relue, acceptée. |
| 10a | Administrateur | Sur le circuit, menu « … » › **Exporter (fichier)**. Créez un circuit « Salles · essai » (réservations), puis menu « … » › **Importer un fichier…** avec le fichier téléchargé. | Le nouveau circuit reçoit en **brouillon** l'aiguillage et les contrôles du premier ; rien n'est en service tant qu'il n'est pas publié. Importé dans un circuit de subvention, le fichier est refusé. Supprimez le circuit d'essai. |
| 11 | Sophie | Ouvrez un dossier d'association **créé avant** la publication. | Sa carte Circuit affiche toujours **v1** et indique « la version 2 est en service ». |
| 11a | Sophie | Sur ce dossier : **Passer à la version 2**, confirmez. | La carte affiche **v2** ; un contrôle déjà demandé y figure toujours avec sa réponse ; l'historique porte « Circuit : passage à la version 2 ». La relecture ajoutée à l'étape 3 s'applique désormais à ce dossier s'il est ouvert au public. |
| 12 | Administrateur | Service **Vie associative** : **Suppléé par** Communication, du jour à dans une semaine. Ajoutez au circuit « Salles · associations » un contrôle adressé au « service du dossier », publiez, provoquez-le. | Les comptes de la Communication reçoivent le contrôle de la Vie associative pendant la période, plus après. |
| 13 | Administrateur | Ajoutez un contrôle « Visa de l'élu » sur le critère « Demande hors du délai de l'espace », publiez ; avec Sophie, saisissez une réservation en **passant outre le délai**, statut initial « Acceptée ». | Le dossier naît « À traiter » et attend le visa. |
| 13a | Administrateur | Sur le contrôle « Visa refus » du circuit **Salles · particuliers et entreprises** : **En copie** : Vie associative. **Publier** ; Sophie fait passer R260006, qui attend déjà ce visa, sur la nouvelle version. | La carte Circuit du dossier nomme, après « en copie : », les membres de la Vie associative. Quand Camille répond, ils reçoivent la réponse par la cloche ; quand un contrôle en copie est demandé ou redemandé, ils reçoivent « Pour information ». Ce visa n'apparaît pas dans ses **Mes contrôles**. |
| 13b | Administrateur, puis Sophie | Circuit **Salles · associations** : contrôle « Visa de l'élu avant d'annuler », moment **Avant une annulation par la collectivité**, **Publier** ; R260003 (twirling du jeudi soir) passe sur la nouvelle version. Sophie bloque la **Salle de la Folie Desmares** (onglet **Blocages**) le mercredi du prochain Conseil municipal (R260022) et le lendemain, motif « Dégât des eaux ». | L'aperçu indique pour R260003 « Avant l'annulation : Visa de l'élu avant d'annuler ». Après **Fermer l'espace** : le créneau du Conseil municipal (R260022), s'il tombe sur ces deux jours, est annulé, celui de R260003 reste en place, et Pierre reçoit le visa avec la période et le motif. |
| 13c | Administrateur, puis Sophie | Circuit **Salles · particuliers et entreprises**, contrôle « Visa facturation » : une **Consigne** (« Vérifier le RIB et le devis signé ») et **Joindre le document du dossier**. **Publier** ; R260015 (accepté, plus de 1 000 €) passe sur la nouvelle version. Sophie régénère sa convention (section **Documents** ; facultatif, elle est sinon éditée d'office à la signature), la marque signée (**Marquer signée (papier)**), puis tente **Facturer l'acompte** (section **Factures & caution**). | Le logigramme porte « avec consigne · document joint » sur le contrôle. L'acompte ne part pas d'office à la signature : le visa de la régie est demandé, l'historique porte « Facture en attente », et l'émission reste retenue (« La facture n'est pas encore émise : son circuit demande un contrôle préalable… »). Dans la console, le courriel à Hélène porte la consigne et « [pièce jointe] convention-R260015-signee.pdf ». |
| 14 | Administrateur | **Paramètres › Modules** : désactivez **Circuits et services**. | « Mes contrôles » et la carte Circuit disparaissent ; une demande s'accepte sans contrôle. Réactivez. |

**Variante — mesurer les délais** (ch. 12.2)

| # | Qui | Action | Constat |
| --- | --- | --- | --- |
| a | Sophie | **Mes contrôles** › onglet **Délais**. | Deux réponses reçues, un délai médian, une réponse hors délai, un contrôle en attente. Par contrôle : le visa sur le refus ; par service : la Communication. |
| b | Sophie | Après les étapes 8 à 10 ci-dessus, revenez sur l'onglet. | La relecture de la Communication y figure, avec son délai de quelques minutes. |
| c | Sophie | Boutons **3 mois**, **6 mois**. | La période se resserre sur les contrôles demandés depuis cette date. |

**Variante — un contrôle à plusieurs voix** (Communication : Camille, Nadia et Sophie ; retirez d'abord du service le compte de suppléance du scénario 10, et remettez-le à la fin, ou comptez quatre voix)

| # | Qui | Action | Constat |
| --- | --- | --- | --- |
| a | Administrateur | Circuit **Salles · particuliers et entreprises** › crayon du contrôle « Visa refus » : **Qui répond** : le service Communication ; **Réponses attendues** : **Tous doivent répondre**. **Publier**. | Le logigramme porte « accord de tous » sur le contrôle. |
| b | Sophie | Portail (Martine) ou back-office : une nouvelle demande de salle d'un particulier, puis **Décliner** avec un motif. | Refus **retenu** : le visa est demandé d'office. La carte Circuit nomme les trois membres de la Communication et indique « accord de tous ». |
| c | Sophie | Carte **Circuit** › **Visa accordé**. | « Visa accordé · accord de tous : 2 réponses encore attendues ». Le contrôle reste **En attente**, la carte liste « Réponses (1 sur 3) », les boutons de Sophie ont disparu et le contrôle a quitté ses **Mes contrôles**. **Décliner** est toujours retenu. |
| d | Nadia, puis Camille | Chacune : **Mes contrôles** › **Visa accordé**. | Après Nadia, une réponse est encore attendue ; après Camille, le contrôle est validé et Sophie est prévenue par la cloche. L'historique porte les trois réponses puis « Visa accordé (accord de tous) ». |
| e | Sophie | **Décliner** de nouveau. | **Refusée**. |
| f | Administrateur | Passez le même contrôle à **La majorité**, publiez ; refaites b avec une autre demande, puis Sophie répond **Visa refusé** avec un motif. | Avec trois membres, il faut deux accords ou deux refus : « Visa refusé · à la majorité : 2 réponses encore attendues ». À deux, un refus suffirait : la majorité ne serait plus atteignable. |

**Variante — régler le parcours d'un circuit** (ch. 12.6 ; le scénario 20 en montre l'effet sur des dossiers)

| # | Qui | Action | Constat |
| --- | --- | --- | --- |
| a | Administrateur | Circuit **Terrain multisport · réservation simple** : lisez le **Parcours du dossier**. | Sur le logigramme : le premier losange, « L'espace demande une validation ? », porte un crayon ; la boucle « Demande complète ? » est là, comme sur tout circuit, sans crayon ; la case « Accepter la demande », sans pastille, dit « Convention éditée sans signature » ; aucune case « Signer la convention » ; la case « Régler l'acompte », à droite du losange « Acompte dû ? », porte « Paiement attendu ». |
| b | Administrateur | Circuit **Équipements sportifs** : sur le logigramme, **corbeille** de la case « Signer la convention », confirmez. | « Parcours enregistré dans le brouillon (sans convention à signer). » Le circuit passe en **Brouillon v2** ; le bandeau dit « Depuis la v1 : Parcours modifié (sans convention à signer). » ; sur le parcours, intitulé « Parcours du dossier · brouillon v2 », la case « Signer la convention » a disparu du logigramme. |
| c | Administrateur | **Simuler**, numéro R260007, case **Avec les brouillons**. Puis sans la case. | Sous le circuit retenu, **Parcours** : « Parcours réduit : sans convention à signer » ; sans la case : « Cycle complet ». |
| d | Administrateur | Sur le circuit, menu « … » › **Abandonner le brouillon**. | « Brouillon abandonné : le circuit reste sur la version en service. » La case « Signer la convention » est revenue sur le logigramme, avec sa corbeille. |

**Règles illustrées** — un circuit se modifie en brouillon et ne s'applique qu'une fois publié ;
le parcours d'un circuit de réservation se règle par trois questions et fait partie de la version ;
la publication vérifie que chaque contrôle a quelqu'un pour y répondre ; une relecture ou un visa
retient l'acceptation, un avis non ; un dossier garde la version de son circuit ; la suppléance
est datée ; la règle de réunion d'un contrôle dit combien de réponses le closent (une, toutes, la
majorité), chacun ne répondant qu'une fois.

---

## Scénario 15 — Deux services, les mêmes salles

**Situation** — La Vie associative et la Communication partagent les salles : l'une pour les
associations, l'autre pour les particuliers et les entreprises. On sépare leurs agents, puis on
vérifie que chacun décide chez lui, voit chez l'autre, et que la Communication remplace la Vie
associative pendant ses congés.

**Comptes** — Administrateur, Sophie, Nadia.

| # | Qui | Action | Constat |
| --- | --- | --- | --- |
| 1 | Sophie | Notez le compteur **Réservations** du menu ; ouvrez **Réservations** › **À traiter**. | Le filtre des services affiche **Mes services** : elle est des deux services des salles. |
| 2 | Administrateur | **Circuits et services** › **Services** › **Communication** : décochez Sophie. | Sophie n'agit plus que pour la Vie associative ; Camille et Nadia restent à la Communication. |
| 3 | Sophie | Rechargez le tableau de bord. | Le compteur **Réservations** et le bloc « À traiter » ont baissé : seules restent les demandes des associations et celles sans service. |
| 4 | Sophie | **Réservations** › **À traiter**, puis filtre des services › **Tous les services**. | Par défaut, ses dossiers ; avec « Tous les services », ceux de la Communication réapparaissent. |
| 5 | Sophie | Ouvrez une demande d'un **particulier**. | Elle la lit en entier ; la carte de décision n'a plus de bouton et indique « Ce dossier est confié à Communication : la décision lui revient ». |
| 6 | Sophie | Écrivez une note interne dans le fil du dossier. | Acceptée : le fil reste ouvert. |
| 7 | Sophie | **Paiements** : ouvrez une facture d'un particulier, **Enregistrer un paiement**. | Refus : « Cette facture relève d'un dossier confié à un autre service ». |
| 8 | Sophie | **+ Nouvelle réservation** pour un particulier, statut initial « Acceptée ». | Refus : la demande revient à la Communication ; avec « À traiter », elle est enregistrée. |
| 9 | Sophie | **Planning**. | Tous les créneaux des salles, ceux de la Communication compris. |
| 10 | Nadia | Connectez-vous : tableau de bord, puis une demande d'un particulier. | Sa file contient les dossiers de la Communication ; elle approuve. |
| 11 | Martine | Portail : nouvelle demande de salle. | — |
| 12 | Sophie, puis Nadia | Regardez la cloche de chacune. | Seuls les comptes de la Communication sont prévenus de la nouvelle demande. |
| 13 | Administrateur | Sur le service **Vie associative** : **Suppléé par** Communication, du jour à dans une semaine. Vérifiez avec Nadia, puis remettez Sophie dans la Communication. | Pendant la période, Nadia et Camille agissent aussi pour la Vie associative : ses demandes entrent dans leur file et elles les décident. Passé la date, elles ne le pourront plus. |
| 14 | Administrateur | Créez un compte **Financier** sans service (scénario 10), enregistrez un paiement avec lui. | Accepté : un agent sans service encaisse pour tous, mais ne décide sur aucun dossier confié à un service. |

**Variante — la Vie associative voit aussi les gymnases**

La Vie associative a besoin de suivre l'occupation de tous les équipements, sportifs compris,
sans y décider.

| # | Qui | Action | Constat |
| --- | --- | --- | --- |
| a | Sophie | **Espaces**, puis **Planning**. | Les huit salles seulement ; aucun gymnase. |
| b | Administrateur | **Circuits et services** › **Services** › **Vie associative** : cochez **Consulte tous les espaces, tous secteurs confondus**, enregistrez. | La liste des services rappelle « Consulte tous les espaces » sous le nom du service. |
| c | Sophie | Rechargez **Espaces**, **Sites** et **Planning**. | Les gymnases et leurs sites apparaissent. Sur le planning, les cases des gymnases ne proposent pas de réserver et leurs créneaux ne se déplacent pas ; celles des salles restent comme avant. |
| d | Sophie | Ouvrez la fiche d'un gymnase. | Elle se lit ; ni **Modifier**, ni ajout d'indisponibilité. |
| e | Sophie | Tableau de bord, compteur **Réservations**, **Messages**. | Inchangés : la file de travail reste celle des salles. |
| f | Sophie | **Réservations** › filtre des services › **Tous les services** ; ouvrez un dossier d'un gymnase. | Les dossiers des équipements sportifs s'ajoutent à la liste. Le dossier porte « Vous consultez ce dossier » : aucun bouton de décision, pas de message à écrire, pas de pièce à déposer. |
| g | Sophie | **+ Nouvelle réservation** : cherchez un gymnase dans la liste des espaces. | Les gymnases n'y sont pas : on ne réserve que sur les espaces dont on a la charge. |
| h | Administrateur | Décochez l'interrupteur. | Sophie ne voit plus que les salles. |

**Règles illustrées** — le service d'un dossier vient de son circuit, donc du type de demandeur ;
décider et facturer reviennent au service ; consulter, écrire dans le fil et voir le planning
restent ouverts ; la file de travail suit les services de l'agent ; la suppléance ouvre les
mêmes droits pendant sa période ; un service peut voir tous les espaces sans rien y décider.

---

## Scénario 16 — Trois comptes, trois services

**Situation** — Sans rien régler : on prend tour à tour les comptes de Nadia, de Camille et
d'Hélène pour voir ce que chaque service peut faire, et ce que l'usager en perçoit. Si la
suppléance de la Vie associative posée aux scénarios 14 ou 15 court encore, retirez-la d'abord :
sinon Nadia et Camille décident aussi pour la Vie associative. Les contrôles sur le visa de R260006
(échéance, retard, silence qui vaut accord) supposent qu'il attend encore et que son circuit est
en version 1 : après le scénario 14, rechargez le jeu de démonstration avant de les jouer.

| # | Qui | Action | Constat |
| --- | --- | --- | --- |
| 1 | Nadia | Tableau de bord, puis **Réservations** › **À traiter**. | Sa file ne contient que les demandes de particuliers et d'entreprises (Communication) ; le filtre des services affiche **Mes services**. |
| 2 | Nadia | Ouvrez R260008 (association), via **Tous les services**. | Elle le lit ; la décision revient à la Vie associative. |
| 3 | Nadia | Ouvrez une demande d'un particulier, **Approuver**. | À signer. Dans la console, le courriel à l'usager est signé « Communication, Ville de Châtillon », avec le courriel du service. |
| 4 | Usager du dossier | Portail : le dossier, puis **Lire la convention (PDF)**. | « Votre interlocuteur : Communication » sur le dossier ; « Dossier suivi par : Communication » sur la convention. |
| 4b | Sophie, puis Karim | Sophie : ouvrez R260002 (Around dance, Vie associative, confirmé) › section **Documents** › **Régénérer la convention**, puis l'**Aperçu PDF**. Karim : faites de même sur R260018 (Gymnase les Sablons). | La convention de la Vie associative est « représentée par Claire Vasseur, Directrice de la communication », qui figure aussi dans le bloc « Pour la collectivité » : c'est le signataire saisi sur ce service et sur la Communication (Administration › Circuits et services › Services). Celle du Service des sports, qui n'en a pas, porte le signataire de la collectivité (« La Maire »). |
| 4a | Nadia | Depuis la fiche de la **Salle de la Folie Desmares** (onglet **Blocages** › **Bloquer un créneau**), bloquez-la du mercredi d'un Conseil municipal à venir (R260022), 17 h, au lendemain jeudi, 23 h. | L'aperçu de fermeture marque R260003 « Vie associative · décide de l'annulation » ; après **Fermer l'espace**, seul le créneau sans service (le Conseil municipal, R260022) est annulé et Sophie reçoit « Fermeture exceptionnelle · R260003 ». |
| 5 | Camille | **Réservations**. | Par défaut, les dossiers de la Communication (particuliers, entreprises). Avec **Tous les services**, elle consulte aussi ceux des associations, sans y décider, et peut écrire dans leur fil. |
| 5b | Sophie, puis Hélène | Sophie : sur R260015 (1 141 €, signé au scénario 14), section Factures & caution › **Facturer l'acompte**. Hélène : **Mes contrôles** › **Visa accordé**. Sophie : **Facturer l'acompte** de nouveau. | Émission **retenue**, le « Visa facturation » est demandé d'office ; après l'accord, la facture d'acompte et la caution partent ensemble, dans un seul courriel. Sur R260020 (285 €, déjà signé, acompte encore à payer), **Facturer le solde** puis **Confirmer** : la facture de solde (199,50 €) part sans visa. |
| 5a | Hélène | **Paiements** › onglet **Toutes** › filtre **Communication** ; ouvrez une facture, puis son PDF. | Seules les factures des dossiers de ce service ; chaque ligne nomme le service sous le dossier ; le PDF porte « Dossier suivi par : Communication ». |
| 6 | Hélène | **Paiements** : enregistrez un règlement. Puis ouvrez le dossier correspondant. | Elle encaisse pour tous les services (elle n'en a aucun) ; sur le dossier, aucun bouton de décision. |
| 6a | Sophie | **Planning** › bouton des filtres › **Service du dossier** : cochez **Vie associative**. | Seuls restent les créneaux des dossiers de ce service ; le résumé « Service : Vie associative » s'affiche sous la barre, et le PDF de la semaine le reprend. |
| 6b | Sophie | **Subventions** › onglet **Toutes** › filtre **Service des sports**, puis **Sans service**. | Les dossiers des associations sportives ; puis le seul brouillon, qui n'a pas encore de service. |
| 6d | Sophie, puis Karim | Sophie : Administration › **Circuits et services**, ouvrez un circuit, puis **Simuler**. Karim : cherchez la même entrée. | Sophie consulte tout (logigramme, versions, simulation, export) sans aucun bouton de modification : le rôle Gestionnaire a la lecture. Karim n'a pas l'entrée de menu. Un administrateur donne l'écriture à un rôle dans **Rôles & permissions**, colonne **Circuits et services**. |
| 6c | Karim, puis Jean-Luc | Karim : sur S270002, **Renvoyer comme incomplet** avec un motif. Jean-Luc : portail › **Mes subventions** › le dossier. | Dans la console, le courriel est signé « Service des sports, Ville de Châtillon » avec le courriel du service. Sur le portail, le bandeau indique « Votre interlocuteur : Service des sports ». |
| 7 | Sophie | Sur R260006 : la carte **Circuit** indique « Le refus attend : Visa refus » et l'échéance du visa attendu de la responsable, Camille. | — |
| 8 | Vous | Laissez passer l'échéance, ou avancez-la en base, puis lancez `pnpm tsx scripts/executer-tache.ts relances_etapes`. | « 1 contrôle(s) en retard relancé(s) » ; relancée une seconde fois : 0. |
| 9 | Camille | Tableau de bord, cloche, **Mes contrôles**. | Alerte « 1 contrôle de circuit en retard », notification « En retard · Visa refus · R260006 », échéance en rouge. Dans la console de l'étape 8, le courriel « En retard : Visa refus · R260006 » lui est adressé. |
| 10 | Sophie | Historique de R260006. | « Contrôle en retard relancé ». La responsable du service est aussi prévenue du retard : ici c'est Camille, déjà relancée comme intervenante. |

**Variante — le silence vaut accord** (dossier R260006)

| # | Qui | Action | Constat |
| --- | --- | --- | --- |
| a | Administrateur | Circuit **Salles · particuliers et entreprises** › contrôle « Visa refus » : **À l'échéance, sans réponse** : **Tenir le contrôle pour accordé**. **Publier**. | Le logigramme porte « accord d'office à l'échéance ». Sans délai sur le contrôle, la publication serait refusée. |
| b | Sophie | Sur R260006 : **Passer à la version 2**. | Le visa en attente suit le dossier. |
| c | Vous | Laissez passer l'échéance, ou avancez-la en base, puis lancez `pnpm tsx scripts/executer-tache.ts relances_etapes`. | « 1 tenu(s) pour accordé(s) ». |
| d | Sophie | Cloche, puis R260006. | « Visa accordé d'office · R260006 » ; la carte Circuit indique « Visa accordé … d'office : sans réponse à l'échéance » ; **Décliner** aboutit. |

**Règles illustrées** — la file de travail suit les services de l'agent ; un agent sans service
garde la vue d'ensemble, encaisse, mais ne décide pas ; l'usager connaît le service qui suit son
dossier ; une échéance dépassée relance sans rien décider.

---

## Scénario 17 — Démarrer sans portail, puis l'ouvrir

**Situation** — La Ville met l'outil en service pour ses agents d'abord : pendant quelques mois,
les usagers n'y entrent pas, et les services saisissent tout à leur place. Puis elle ouvre le
portail et invite les usagers qu'elle a enregistrés entre-temps (guide 9.3).

À faire en dernier : ce scénario ferme le portail, ce qui gêne tous les autres. Gardez la
**console** du serveur visible, les courriels s'y lisent.

### A. Fermer le portail

| # | Qui | Action | Constat |
| --- | --- | --- | --- |
| 1 | Administrateur | **Paramètres** › onglet **Portail** : **Fermer le portail…**, lisez la fenêtre, confirmez. | Le bandeau de l'onglet indique « Le portail est fermé ». L'administrateur reste connecté. |
| 2 | Martine | Fenêtre privée : connectez-vous au portail. | Refus : « L'espace en ligne des usagers n'est pas ouvert pour le moment… ». L'adresse `/portail` est introuvable ; la déclaration d'accessibilité (`/portail/accessibilite`) reste lisible. |
| 3 | Sophie | Connectez-vous au back-office ; ouvrez **Astuces**. | Elle entre normalement. Un encadré rappelle que le portail est fermé et que les agents saisissent pour les usagers. |

### B. Travailler sans portail

| # | Qui | Action | Constat |
| --- | --- | --- | --- |
| 4 | Sophie | **Usagers** › **Créer un usager** : une association « Amicale des essais », avec un **Courriel de l'organisation** et un représentant (prénom, nom). | Le formulaire n'a plus la partie « Premier compte d'accès ». La fiche est créée « sans compte d'accès » ; la section Membres explique que le compte viendra à l'ouverture. Dans la liste, l'onglet **Sans compte** la contient. |
| 5 | Sophie | **Campagnes** › « Créneaux annuels 2026-2027 » › **Saisir un vœu** : l'Amicale, Salle Henri Matisse, samedi, 14 h à 18 h, une activité. | « Vœu enregistré pour Amicale des essais ». Il apparaît « En attente » dans l'onglet de la salle et s'arbitre comme les autres. Un créneau de moins de quatre heures ou hors des horaires de la salle est refusé avec le motif, comme sur le portail. |
| 6 | Sophie | Ouvrez R260016 (acceptée, à signer) : lisez la carte « Convention à signer », puis **Relancer l'usager**. | La carte dit que la signature se fait sur papier. Dans la console : « Convention à nous retourner signée… », avec `convention-R260016.pdf` en pièce jointe et aucun lien vers le portail. |
| 7 | Sophie | Sur R260016 : **Marquer signée (papier)**, vérifiez le nom du signataire (prérempli). | Le dossier passe « Paiement attendu » (ou « Confirmée » sans acompte) ; l'historique porte la signature sur papier. |

### C. Les conditions d'utilisation

| # | Qui | Action | Constat |
| --- | --- | --- | --- |
| 8 | Administrateur | **Paramètres** › **Portail** : copiez le texte des **Conditions d'utilisation** dans un bloc-notes, videz le champ, **Enregistrer**. Ouvrez une autre page, puis le tableau de bord. | Un bandeau orange « Aucune condition d'utilisation n'est saisie » en haut de toutes les pages (sauf Paramètres, où l'encadré est sous le champ) ; la même alerte en tête du bloc **Alertes**. Sophie ne voit ni l'un ni l'autre. |
| 9 | Administrateur | Recollez le texte, **Enregistrer**. | Le bandeau et l'alerte disparaissent. |

### D. Ouvrir le portail et inviter

| # | Qui | Action | Constat |
| --- | --- | --- | --- |
| 10 | Administrateur | **Paramètres** › **Portail** › **Ouvrir le portail…** : lisez la fenêtre. | Deux choix. Le premier compte **Association (1)** : l'Amicale ; les organisations de démonstration ont déjà un compte et ne seront pas réinvitées. |
| 11 | Administrateur | Choisissez **Créer les comptes des usagers et leur envoyer l'invitation**, puis **Ouvrir le portail**. | « Portail ouvert. 1 compte créé et invité. » Dans la console : le courriel d'invitation, au prénom du représentant, avec un lien valable 14 jours et aucun mot de passe. |
| 12 | L'invité | Fenêtre privée : ouvrez le lien de la console, choisissez un mot de passe, connectez-vous avec le courriel de l'Amicale. | Il arrive sur **Conditions d'utilisation**. Toute autre page de son espace (« Mes messages »…) l'y ramène tant qu'il n'a pas accepté. |
| 13 | L'invité | Cochez « J'ai lu et j'accepte ces conditions », **Accepter et continuer**. | « Merci : votre espace est prêt », puis **Mes réservations**. Le lien **Conditions d'utilisation** du pied de page les rappelle, avec la date d'acceptation. |
| 14 | Administrateur | Fiche de l'Amicale › le membre créé (ouvre la fiche du compte) ; puis **Journal d'audit**. | « CGU acceptées le… » sur le compte. Le journal porte « portail fermé », « portail ouvert », « invitation des usagers » et « acceptation des conditions ». |

**Variante — ouvrir sans inviter, inviter plus tard**

| # | Qui | Action | Constat |
| --- | --- | --- | --- |
| a | Administrateur | Refermez le portail, créez un second usager sans compte, puis **Ouvrir le portail…** › **Ouvrir le portail sans créer de compte**. | « Portail ouvert. Aucun compte créé… » ; aucun courriel dans la console. |
| b | Administrateur | **Usagers** › onglet **Sans compte** › **Inviter les usagers sans compte**, confirmez. | « 1 compte créé et invité. » L'onglet et le bouton disparaissent quand toutes les fiches ont un compte. Relancée, l'opération n'invite personne une seconde fois. |
| c | Administrateur | Refermez le portail (ouvert, la création impose un premier compte), créez un usager **sans courriel**, puis cliquez sur **Ouvrir le portail…**. | L'encadré jaune le nomme : « aucun courriel sur la fiche ». Il n'est pas invité tant que sa fiche n'est pas complétée. |

**Règles illustrées** — fermer le portail ne touche jamais un agent ; portail fermé, l'agent
saisit la demande, le vœu et la signature reçue sur papier ; aucun courriel ne renvoie vers un
espace fermé ; l'invitation ne contient pas de mot de passe et n'est jamais envoyée deux fois ;
un compte créé par la collectivité accepte les conditions avant d'entrer.

> **À savoir** — L'ouverture est globale : on n'ouvre pas encore le portail à un seul secteur ou
> à un seul type d'usager, mais on choisit les types d'usagers que l'on invite. La liste
> d'attente et la réponse aux messages n'ont pas d'équivalent côté agent.

---

## Scénario 18 — Payer une facture en ligne (PayFiP, simulateur)

**Situation** — La Ville veut que les usagers règlent leurs factures par carte, sur PayFiP, le
service de paiement de la DGFiP. Avant de signer la convention avec la DGFiP, elle essaie le
parcours sur le **simulateur** : un écran de CityRésa tient lieu de page de paiement, rien
n'est encaissé.

**Comptes** — L'administrateur, Martine Dupont, Sophie.

**Avant de commencer** — Le portail doit être ouvert : jouez ce scénario avant le 17, ou rouvrez
le portail. Gardez la console du serveur visible.

| # | Qui | Action | Constat |
| --- | --- | --- | --- |
| 1 | Administrateur | **Paramètres** › onglet **Paiement en ligne** (ch. 9.23) : activez **Paiement en ligne (PayFiP)**, mode **Simulateur intégré**, **Enregistrer** (rien à faire s'il est déjà activé : le réglage survit au rechargement de la démonstration). | Un bandeau orange rappelle que rien n'est encaissé en mode simulateur. Les deux adresses appelées par PayFiP sont affichées en bas de l'onglet. |
| 2 | Martine | Portail › **Mes réservations** › le dossier R260025, rubrique **Factures** (ch. 1.10). Attendez une minute après l'étape 1 si le bouton manque. | Le solde F260005, « À payer », porte **Payer en ligne** ; la caution C… n'en porte pas. Le texte sous le tableau annonce PayFiP. |
| 3 | Martine | **Payer en ligne**, puis sur l'écran « Paiement simulé » : **Paiement refusé par la banque**. | Retour au dossier : « Paiement refusé par la banque : rien n'a été débité. » La facture reste « À payer ». |
| 4 | Martine | **Payer en ligne** à nouveau, puis **Paiement accepté**. | « Paiement de 284,90 € reçu : la facture F260005 est réglée. » La facture est **Payée** et n'a plus de bouton ; dans la console, le courriel « paiement reçu ». |
| 5 | Sophie | **Paiements** › **Paiements en ligne** (ch. 6.7). | Deux lignes pour F260005 : une **Refusé**, une **Payé**, référence F260005, « simulateur ». |
| 6 | Sophie | Ouvrez la facture F260005. | Un règlement de 284,90 €, mode **En ligne (PayFiP)**, référence « Carte · autorisation… », sans agent dans « Saisi par ». La rubrique **Paiements en ligne** reprend les deux tentatives. |
| 7 | Sophie | Sur une autre facture « À payer » : **Enregistrer un paiement**, ouvrez la liste **Mode**. | « En ligne (PayFiP) » n'y figure pas : seul le service l'écrit. |
| 8 | Administrateur | Lancez `pnpm tsx scripts/executer-tache.ts payfip` (ou Administration › Tâches planifiées). | « aucune tentative à relire » : la tâche revérifie les paiements dont l'usager n'est pas revenu. |

**Règles illustrées** — le résultat d'un paiement est toujours relu auprès de PayFiP, jamais
pris sur la foi du navigateur ; un paiement ne s'enregistre qu'une fois ; une facture d'acompte
réglée en ligne confirme un dossier signé, comme en régie ; une caution ne se paie pas en ligne.

> **À savoir** — Le simulateur ne sert qu'aux essais : il est refusé sur une installation de
> production. Le vrai service demande le numéro client PayFiP de chaque régie, saisi sur la fiche de son service, puis un passage par
> les modes Test et Activation de la DGFiP (ch. 9.23). Un paiement reçu que la facture
> n'attendait plus (réglée en régie entre-temps) arrive dans l'onglet **À rapprocher**.

---

## Scénario 19 — Une exposition de plusieurs jours (occupation continue)

**Situation** — Une exposition reste installée cinq jours dans une salle : les grilles et les
tables ne bougent pas, même la nuit. La salle se réserve pour toute la période, avec des séances
qui sont les heures d'ouverture au public.

**Comptes** — Sophie. Les dates se lisent à l'écran : elles dépendent du jour de chargement.

| # | Qui | Action | Constat |
| --- | --- | --- | --- |
| 1 | Sophie | Ouvrez R260008 (« Démonstration et initiation à l'aïkido », Salle Henri Matisse) (ch. 2.12). | Cinq créneaux, un par jour. Dans **Événement**, la ligne **Occupation** : « Continue : l'espace et le matériel restent réservés du … au …, entre les créneaux aussi. » Le bouton au-dessus des créneaux s'appelle **Libérer entre les créneaux**. |
| 2 | Sophie | **Matériel** › bouton **Planning**, semaine du dossier (ch. 4). | **Grilles d'exposition** : 20 sur 40 retenues chacun des cinq jours. |
| 3 | Sophie | **Planning**, vue **Jour** sur un jour du dossier : survolez le créneau. | L'infobulle se termine par « Occupation continue : l'espace reste réservé du … au … ». |
| 4 | Sophie | **Nouvelle réservation** (ch. 2.11) : Salle Gabriel Péri, usager Atelier Numérique SAS, du mardi au samedi d'une semaine où « Éveil à la danse » a sa séance du samedi matin, de 14 h à 18 h, **Répéter ce créneau** › **Chaque jour** jusqu'au samedi. | Le devis annonce « 5 créneaux », sans alerte : la séance du samedi matin ne chevauche aucune séance de l'exposition. |
| 5 | Sophie | Activez **Occupation continue**. | « Créneau indisponible : du Mar. … à 14h00 au Sam. … à 18h00 (R260002 · Éveil à la danse des tout-petits) » : la salle doit être libre d'un bout à l'autre. |
| 6 | Sophie | Décalez la date et **Jusqu'au** d'une semaine, puis **Créer la réservation**. | L'alerte disparaît ; le total reste celui de cinq séances de quatre heures. « Réservation R… créée · À traiter · 5 créneaux. » La fiche porte la ligne **Occupation** ; chaque créneau garde sa propre pastille **À couvrir** (personnel de service). |
| 7 | Sophie | **Nouvelle réservation** sur la même salle, le mercredi de l'exposition de 19 h à 22 h ; puis **Annuler**. | « Créneau indisponible : Mer. … · 19h00 - 22h00 (R… · Exposition des créateurs (occupation continue)) » : l'exposition est fermée, la salle reste prise. |
| 8 | Sophie | Sur le dossier de l'exposition : **Libérer entre les créneaux**. | « L'espace et le matériel sont de nouveau libres entre les créneaux. » La ligne **Occupation** disparaît ; l'historique porte « Occupation continue levée ». La demande de l'étape 7 serait acceptée. |
| 9 | Sophie | **Occupation continue**, puis **Confirmer**. | Une fenêtre rappelle la période avant d'appliquer ; puis « Occupation continue : l'espace et le matériel restent réservés entre les créneaux. » |

**Règles illustrées** — sans occupation continue, un dossier ne tient l'espace et le matériel que
pendant ses créneaux ; avec elle, du premier début à la dernière fin, nuits comprises, et
seulement si tout l'intervalle est libre ; le tarif, les horaires d'ouverture et le personnel de
service restent comptés sur les créneaux.

---

## Scénario 20 — Service des sports : un terrain sans convention (parcours réduit)

**Situation** — Le terrain multisport se réserve à l'heure, pour une partie ou une initiation.
La Ville n'y fait pas signer de convention : le circuit
« Terrain multisport · réservation simple » a un **parcours réduit**, sans le statut
« Signée ». Un dossier gratuit est confirmé dès l'accord ; un dossier
payant attend son acompte, sans signature.

**Comptes** — Martine (portail, tarif gratuit), Hervé Morat (portail, ABAC : 15 € l'heure),
Karim (back-office, Service des sports), Hélène (régie).

| # | Qui | Action | Constat |
| --- | --- | --- | --- |
| 1 | Martine | **Espaces** › Terrain multisport › **Demander une réservation** : un samedi dans trois semaines, de 10 h à 12 h, objet « Tournoi entre voisins », 20 participants ; **Envoyer ma demande**. | « Demande envoyée… », statut **À l'étude**. La frise n'a que trois étapes : **Demande**, **Confirmée**, **Terminée** ; pas de « Signature ». |
| 2 | Hervé | Sur la fiche du **Terrain multisport**, **Simulateur de tarif** : le samedi suivant, de 14 h à 16 h, **Calculer**. Puis la même demande, objet « Initiation au badminton en plein air ». | Simulateur : « Acompte à l'acceptation : 9 €. » (sur un gymnase : « Acompte à la signature »). Le devis du formulaire annonce 30 € (2 h à 15 €), « dont acompte à l'acceptation » 9 €. Frise : **Demande**, **Acompte**, **Confirmée**, **Terminée**. Sous le total des **Montants** : « dont acompte à l'acceptation ». |
| 3 | Karim | **Réservations** › onglet **À traiter** › **Répondre** sur le dossier de Martine ; lisez la carte **Circuit**. | « Terrain multisport · réservation simple · v1 », dossier confié au Service des sports, « Ce circuit n'impose aucun contrôle à ce dossier. » |
| 4 | Karim | Sous les boutons de la carte de décision, cherchez **J'ai besoin d'informations**. | Le lien est là, comme sur tout dossier : un complément peut toujours être demandé, même sur un parcours réduit. Ne cliquez pas. |
| 5 | Karim | **Approuver**, puis **Approuver** dans le panneau. | « Dossier R… : Confirmée. L'espace est réservé ; l'usager est prévenu. » Carte **Réservation confirmée** : aucune signature n'a été demandée. |
| 6 | Karim | Ouvrez le dossier d'Hervé, **Approuver**. | « Dossier R… : Paiement attendu. Le règlement de l'usager confirmera la réservation. » Carte **En attente de l'acompte** : « Demande acceptée : le circuit de ce dossier ne fait pas signer de convention. Acompte attendu : 9 € · facture F… À payer. » L'historique porte « Acceptée · Sans convention à signer : paiement attendu. » Section **Montants** : « dont acompte à l'acceptation » ; section **Convention** (et non « Convention & signature ») : la convention éditée, et « Signature : Non prévue… ». |
| 7 | Karim | **Réservations** › onglet **Paiement attendu**. | Le dossier d'Hervé y figure, avec la pastille **Paiement attendu** ; au survol : « Demande acceptée : le règlement de l'acompte (ou de la totalité) confirmera le dossier. » |
| 8 | Hervé | **Mes réservations** › le dossier. | Statut **À régler**. « Prochaine étape. Votre demande est acceptée : votre réservation sera confirmée à réception de l'acompte. » Aucune convention à signer. |
| 9 | Hélène | **Paiements** › la facture d'acompte du dossier d'Hervé › **Enregistrer un paiement**, un mode, **Enregistrer**. | La facture passe à **Payée** ; le dossier passe à **Confirmée** tout seul. |

**Règles illustrées** — un circuit peut retirer de son parcours le statut « Signée », et lui
seul (un complément peut toujours être demandé) ; sans signature, l'accord confirme le dossier, sauf si un
acompte est attendu : le dossier attend alors son règlement (« Paiement attendu »), que l'agent
peut aussi lever par **Confirmer** ; la frise, les textes et les courriels ne parlent plus de
signature ; les dossiers des autres circuits gardent le cycle complet.

---

## Grille de suivi

À remplir au fil de l'eau : **OK**, **KO** (l'application ne fait pas ce qui est écrit) ou
**À revoir** (elle le fait, mais ce n'est pas ce que la Ville veut). Les « À revoir » et les
écarts alimentent la suite du projet.

| # | Scénario | Date | Résultat | Étapes en cause | Remarques |
| --- | --- | --- | --- | --- | --- |
| 1 | Tour d'horizon | | | | |
| 2 | Particulier loue une salle | | | | |
| 3 | Entreprise : option, avenant, annulation | | | | |
| 4 | Association : gratuité, validation | | | | |
| 5 | Créneaux de la saison | | | | |
| 6 | Personnel de service | | | | |
| 7 | Priorité de la Ville | | | | |
| 8 | Subvention | | | | |
| 9 | Élu | | | | |
| 10 | Communication | | | | |
| 11 | Paiements | | | | |
| 12 | Fin d'année | | | | |
| 13 | Administration | | | | |
| 14 | Décrire un circuit | | | | |
| 15 | Deux services, les mêmes salles | | | | |
| 16 | Trois comptes, trois services | | | | |
| 17 | Démarrer sans portail, puis l'ouvrir | | | | |
| 18 | Payer une facture en ligne | | | | |
| 19 | Une exposition de plusieurs jours | | | | |
| 20 | Un terrain sans convention | | | | |

### Les écarts rencontrés

| Écart | Où on le rencontre | Constaté ? | Ce que la Ville attend |
| --- | --- | --- | --- |
| E1 — Vie associative et location des salles (Communication, ex-Service des fêtes) non séparées | Scénarios 1, 4, 10 | | |
| E2 — Communication : relecture d'un message à l'usager et de la convention (le reste est traité) | Scénario 10 | | |
| E3 — Élus absents des circuits de réservation | Scénarios 5, 7, 9 | | |
| E4 — Avis sur une subvention : celui de la commission, reporté par le service | Scénario 8 | | |
| E5 — Service instructeur des subventions | Scénario 8 | | |
| E6 — Service de référence des usagers | Scénario 4 | | |
| E7 — Services non nommés dans les écrans et les documents | Tous | | |
| E8 — Périmètre de la gratuité des associations | Scénario 4 | | |
| E9 — Facturation ouverte aux deux secteurs | Scénario 11 | | |
| E10 — Comptes de démonstration par service | Tous | | |
| E11 — Campagnes de créneaux communes aux deux secteurs | Scénario 5 | | |
