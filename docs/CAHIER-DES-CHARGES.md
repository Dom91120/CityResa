# CityRésa — cahier des charges fonctionnel

Gestion des réservations des espaces municipaux (salles, équipements sportifs, matériel), des
usagers (associations, entreprises, particuliers, services de la ville) et des demandes de
subvention des associations, pour la **Ville de Châtillon (Hauts-de-Seine, 92320)**.

Ce document décrit le périmètre fonctionnel livré par CityRésa, ses règles de gestion, et la
façon dont il couvre le cahier des charges d'origine (notes de cadrage, charte graphique et
présentations de solutions du marché). Les conventions techniques sont dans
`docs/CONVENTIONS.md`, le déploiement dans `docs/DEPLOY.md`.

---

## 1. Contexte

La ville met à disposition de ses habitants, de ses associations, des entreprises et de ses
propres services ses salles (Maison Blanche : salle polyvalente de 600 m² et trois salles
de réunion ; salles Gabriel Péri, Henri Matisse et de la Folie Desmares ; chalet des quatre
vents) et ses équipements sportifs (gymnases les Sablons, Gambetta et République, complexes
Roland Garros et Langevin Wallon, salle sportive Marcel Doret, stade Guy Môquet, terrain
multisport), ainsi que du matériel (tables, chaises, sonorisation, barnums, grilles d'exposition).

Jusqu'ici, les demandes arrivaient par courriel, téléphone ou formulaire papier ; les plannings
étaient tenus par chaque service dans un agenda séparé ; conventions et factures étaient
rédigées à la main. Les demandes de subvention des associations suivaient un circuit papier
distinct.

CityRésa centralise l'ensemble :

- un **portail public** où l'on consulte le catalogue, les disponibilités et les tarifs, où l'on
  crée son compte et où l'on dépose et suit ses demandes ;
- un **back-office** pour les agents : traitement des demandes, planning, conventions, signature
  électronique, facturation, usagers, matériel, statistiques, paramétrage ;
- un **module ASSO** : dépôt et instruction des demandes de subvention, avis de la commission,
  délibération du conseil municipal, versement.

Les règles de la collectivité (horaires, délais, tarifs par profil, caution, acompte, textes
des courriels et de la convention) sont **paramétrables** sans intervention technique.

---

## 2. Acteurs

| Acteur | Population | Ce qu'il fait |
| --- | --- | --- |
| **Usager particulier** (de la commune ou extérieur) | Portail | Consulte le catalogue, réserve pour une fête familiale, une activité ; signe sa convention ; règle ses factures ; suit ses dossiers. |
| **Association** (de la commune ou extérieure) | Portail | Idem, avec des créneaux récurrents (saison) ; souvent à titre gracieux ; dépose ses demandes de subvention (module ASSO) ; gère la fiche et les pièces de l'organisation (statuts, assurance). |
| **Entreprise** | Portail | Réserve pour séminaires, formations, événements ; tarifs entreprise ; facturation. |
| **Service interne** (service de la ville, autre collectivité) | Portail ou back-office | Réserve pour l'usage municipal (conseil, cérémonies, forum) ; priorité. Un service de la ville ne paie rien, d'office : gratuité (options et matériel compris), ni acompte, ni caution, ni facture ; une autre collectivité suit la grille. |
| **Agent** | Back-office | Traite les demandes des espaces dont il a la charge, répond aux messages, bloque des créneaux ; pas de suppression. |
| **Gestionnaire** | Back-office | Tout le métier : espaces, tarifs, matériel, usagers, réservations, factures, subventions ; peut supprimer. |
| **Financier** | Back-office | Suit factures et paiements, consulte le reste. |
| **Élu** | Back-office | Consulte l'activité (tableaux de bord), donne un **avis** sur les demandes de subvention ; la décision (vote, refus, versement) est saisie par les agents. |
| **Administrateur** | Back-office | Paramètres, utilisateurs et rôles, référentiels, modèles de courriel, sauvegardes, audit. |
| **Lecteur** | Back-office | Lecture seule. |

Les droits se règlent **par rôle et par catégorie** (réservations, planning, sites et espaces,
matériel, usagers, messages, paiements, subventions, mon équipe, personnel de service) sur
quatre niveaux (aucun,
lecture, écriture, suppression). Un agent peut en plus être rattaché à des espaces
(gestionnaire, lecteur ou simplement notifié) : c'est la **gestion des accès par service ou
par lieu** demandée par le cahier des charges.

**Droits propres à un compte.** L'administrateur peut déroger au rôle d'un agent, catégorie par
catégorie, depuis la fiche de son compte : ouvrir un domaine que le rôle ferme, ou en retirer un
qu'il donne. Ce qui n'est pas dérogé suit le rôle, y compris s'il change ensuite. Les comptes
concernés sont signalés (pastille « Droits personnalisés » sur la fiche, clé orange dans la
liste), l'écart avec le rôle est affiché, et chaque changement est tracé à l'audit. Les
administrateurs (accès total) et les usagers n'ont pas de dérogations. Ces droits disent ce que
l'agent peut faire, pas sur quoi : secteur, espaces et services s'appliquent toujours. Règle
pure et testée (`niveauEffectif`, `src/lib/droits.ts`).

Chaque agent porte un **secteur** (Salles ou Sports), ou aucun : il est alors transversal
(administrateur, financier, élu). Un agent d'un secteur ne se rattache qu'aux espaces de ce
secteur ; sans aucun rattachement, son périmètre est l'ensemble des espaces de son secteur
(tous les espaces pour un agent transversal). « Mon équipe » montre à un gestionnaire ses collègues du
même secteur et les agents transversaux, sans les administrateurs, pour répartir les espaces ;
les autres rôles ne l'ont pas par défaut. L'administrateur a la même liste, complète, dans
Administration › « Comptes », où il crée et gère les comptes du back-office. Les comptes des
usagers se gèrent depuis la fiche de leur organisation (ajout, modification, réinitialisation,
désactivation, anonymisation), la double authentification et la suppression définitive restant
à l'administrateur depuis la fiche du compte. Le secteur d'un agent ou
d'un espace ne se change pas tant que des rattachements le contredisent. À défaut de
gestionnaire sur un espace, les notifications vont aux gestionnaires et administrateurs du
secteur de l'espace ou transversaux.

Le périmètre d'un agent s'applique aussi aux écrans **Espaces** et **Sites** : il ne voit, ne
modifie et ne supprime que les espaces de son périmètre, ne crée que des espaces de son
secteur, et ne voit que les sites qui portent au moins un de ses espaces (ou aucun espace).

**Voir n'est pas décider.** Un service peut « consulter tous les espaces, tous secteurs
confondus » (réglage du service, module Circuits et services) : ses agents ont alors un
périmètre de **consultation** plus large que leur périmètre de **gestion**. Ils lisent le
planning, les fiches d'espace et de site et, par le filtre « Tous les services », les dossiers de
tous les espaces ; ils ne réservent, ne modifient et ne décident toujours que sur les espaces
dont ils ont la charge et sur les dossiers de leurs services. La file de travail (compteurs,
alertes, liste par défaut, messages) reste celle du périmètre de gestion. C'est ce
qui permet à la Vie associative de suivre l'occupation des équipements sportifs. Règle pure et
testée (`perimetreDeConsultation`, `src/lib/secteurs.ts`).

### Organisation des services de la Ville

Les acteurs ci-dessus sont des **rôles** dans l'application. Dans l'organisation de la Ville, ils
se répartissent entre trois services, des élus et trois populations d'usagers. Ce paragraphe
décrit l'organisation telle qu'elle est ; ce que l'application en couvre aujourd'hui, et ce
qu'elle n'en couvre pas encore, figure au § 8.

| Service | Ce qu'il gère | Pour qui | Conditions |
| --- | --- | --- | --- |
| **Service des sports** | Les **équipements sportifs** (gymnases, stade, complexes, salle sportive, terrain multisport) : créneaux de la saison et créneaux ponctuels. Il planifie le **personnel de service** (gardiens, agents d'accueil, vacataires) en regard de ces créneaux. | Les **associations sportives** | Mise à disposition, avec personnel de service sur place |
| **Vie associative** | Les **salles municipales** réservées par les associations (réunions, assemblées générales, activités, manifestations) ; le suivi des associations (fiche, pièces) ; les demandes de **subvention**. | Les **associations** | **Gratuité** |
| **Communication** | Les **salles municipales** louées pour des événements privés ou professionnels : convention, **facturation** (acompte, solde, caution), états des lieux. C'était la mission du **Service des fêtes**, que la Communication a absorbé. Elle **suit** et **relit** aussi les dossiers de la Vie associative, et la **remplace** au besoin (suppléance : le service traite à sa place). | Les **particuliers** et les **entreprises** ; la Vie associative | **Payant** |

- Il n'y a plus de Service des fêtes : la **Communication** en a repris la mission. Son
  directeur signe les conventions de la Communication et celles de la **Vie associative** ; les
  deux services travaillent ensemble.
- Les **mêmes salles** servent à la Vie associative et à la Communication : ce qui distingue
  les deux services n'est pas le lieu mais le **type de demandeur** (association d'un côté,
  particulier ou entreprise de l'autre) et le caractère gratuit ou payant de la mise à
  disposition.
- Le Service des sports travaille sur des lieux qui lui sont propres ; c'est le seul des trois
  dont le périmètre se confond avec un ensemble d'espaces. La Vie associative a néanmoins besoin
  de **voir** l'occupation de tous les équipements, sportifs compris (« Voir n'est pas décider »,
  plus haut).
- Le signataire des conventions du Service des sports n'est pas encore connu : tant qu'il ne
  l'est pas, c'est celui de la collectivité qui signe.
- Dans un premier temps, le **portail est fermé** pour tous les secteurs : les services
  saisissent les demandes à la place des usagers (« Fonctionner sans portail », § 4).

**Les élus** interviennent dans les circuits, sans traiter eux-mêmes les dossiers : ils donnent
leur avis sur les demandes de subvention avant le vote, et sont associés aux décisions qui
engagent la Ville au-delà de la gestion courante (attribution des créneaux de la saison, gratuité
accordée hors grille, dérogation, refus ou réquisition sensibles). Le détail de ces interventions,
circuit par circuit, n'est pas arrêté et pourra changer : il ne sera pas figé dans le code mais
décrit par la Ville dans le module Circuits et services (§ 8 et § 9).

**Les usagers** se répartissent en trois populations (associations, entreprises, particuliers),
les associations sportives formant un cas à part ; chacune a son service de référence :

| Population | Ce qu'elle demande | Service de référence |
| --- | --- | --- |
| **Associations sportives** | Créneaux hebdomadaires de la saison et créneaux ponctuels dans les équipements sportifs ; subvention | Service des sports |
| **Associations** (sportives ou non) | Salles municipales, gratuitement ; subvention | Vie associative |
| **Entreprises** | Salles municipales pour séminaires, formations, événements ; factures | Communication |
| **Particuliers** | Salles municipales pour fêtes familiales ; factures, caution | Communication |

Une même association peut donc relever de deux services : le Service des sports pour ses
entraînements au gymnase, la Vie associative pour son assemblée générale en salle.

---

## 3. Parcours en étapes

Le parcours reprend les sept étapes du cahier des charges d'origine, transposées à CityRésa.

### Étape 1 — Paramétrage (administration)

Avant l'ouverture : sites (adresse, géolocalisation, accès), espaces (description, capacités,
surface, photos, règlement et plan joints, horaires d'ouverture, règles de réservation,
équipements, caution), sous-espaces d'une salle modulable, grilles tarifaires par profil et par
unité, options et prestations, matériel et stocks, indisponibilités (travaux, usage municipal),
agents responsables de chaque espace, modèles de courriel, texte de la convention, modules
actifs, **calendrier des saisons** (saison active, vacances scolaires de la zone C importées
du calendrier officiel, jours fériés).

### Étape 2 — Catalogue et recherche (portail)

L'usager parcourt le catalogue avec des filtres (site, nature, capacité, équipements, date
souhaitée), voit les photos, le descriptif, les équipements, les horaires, le tarif « à partir
de » de son profil, les pièces publiques (règlement), le calendrier de disponibilité de
l'espace et la carte des sites (latitude / longitude). Un flux ICS public par espace permet
d'afficher son agenda dans un calendrier externe.

### Étape 3 — Compte usager

Inscription en ligne (si le module est actif) : identité, organisation (association,
entreprise, particulier, service), adresse, SIRET / RNA, représentant légal, acceptation des
conditions. **Données exigées avant toute demande** (`src/lib/dossier-usager.ts`), selon le
type : une association châtillonnaise doit avoir renseigné son nom, le prénom, nom, téléphone
et e-mail du contact, l'adresse postale de son siège, le code postal, la ville, le prénom et
le nom du président et la date de l'AG de nomination ; une entreprise sa raison sociale, son
SIRET (contrôlé : 14 chiffres et clé, repris sur ses factures), son dirigeant et les mêmes
coordonnées ; un particulier ses seules coordonnées. L'objet
et le nombre de participants prévus sont exigés sur la demande elle-même. Le portail bloque le
dépôt tant que le dossier est incomplet et renvoie vers « Mon organisation » ou « Mon compte ». Le
**profil tarifaire** est déduit automatiquement du type et du code postal (commune / extérieur).
La collectivité peut exiger la **validation de la fiche** avant l'accès aux tarifs réservés ;
elle peut aussi créer les comptes elle-même. Mot de passe, second facteur (TOTP) pour les
agents, réinitialisation par courriel.

### Étape 4 — Demande (pré-réservation)

Formulaire en plusieurs étapes : espace, date et horaires (par pas de l'espace), **récurrence**
(quotidienne, hebdomadaire sur plusieurs jours, une semaine sur deux, mensuelle, avec date de
fin ou nombre d'occurrences et dates exclues), **occupation continue** (exposition, salon :
l'espace et le matériel restent réservés entre les créneaux, qui sont les tranches d'ouverture ;
tarif, horaires et personnel de service restent comptés sur les créneaux), objet, nature de l'événement, participants,
événement public ou non, options, matériel (stock vérifié), pièces jointes. Un **devis en
direct** affiche le détail (créneaux, options, matériel, TVA, acompte, caution). Les règles de
l'espace (horaires, durée, délai, horizon, conflits) sont vérifiées avant dépôt. Accusé de
réception par courriel.

### Étape 5 — Traitement (back-office)

Les agents concernés sont notifiés (cloche, courriel). Le dossier regroupe tout : demandeur et
organisation, créneaux, devis, pièces, **fil de discussion** avec l'usager et **notes internes**,
**historique** horodaté. L'agent peut demander des précisions (statut « complément demandé »),
accepter, refuser avec motif, annuler, réaffecter le dossier à un collègue, modifier les
options ou accorder la gratuité (montants recalculés), forcer une demande hors délai. Le
**planning** (jour / semaine / mois, par site et par espace, couleur par statut du dossier) montre
créneaux et blocages ; l'acceptation revérifie la disponibilité.

### Étape 6 — Convention, signature électronique, confirmation

À l'acceptation, la **convention de mise à disposition** (PDF) est générée depuis le texte
paramétré et le devis. L'usager la lit dans son espace et la **signe électroniquement** : un code
à usage unique lui est envoyé par **SMS** (ou par courriel à défaut), il saisit son nom et le
code ; nom, date, adresse IP et empreinte sont consignés dans le dossier et la convention
signée est régénérée. Relances automatiques de signature. Sans signature attendue, le dossier
est confirmé directement.

### Étape 7 — Facturation et paiement

Séquence automatique (`src/lib/facturation.ts`) : au début du dossier (convention signée, ou confirmation), l'**acompte** et la **caution** partent ensemble dans un seul courriel — la **totalité** à la place de l'acompte si « Les usagers paient d'avance » (taux général porté à 100 %, un taux par type d'usager prime) ; le **solde** part plus tard, tout seul, quelques jours avant l'événement ou à la clôture (réglages), créé à ce moment pour le reste à facturer. Une fois tout facturé, un changement de montant n'annule aucune pièce : la fiche signale l'écart et propose une **facture complémentaire** ou un **avoir**. Un dossier terminé sans solde facturé n'est pas archivé d'office.
Factures d'**acompte** (pourcentage paramétrable : un taux général et, au besoin, un taux par type d'usager), de **solde** et de **caution**, numérotées
(F260001 : F, l'année sur deux chiffres, le rang sur quatre ; une caution, qui n'est pas une facture, porte un numéro C260001 dans sa propre suite, son PDF s'intitule « Dépôt de garantie » et se classe sous le type de document « Caution »), PDF, envoyées par courriel avec échéance. Enregistrement des règlements
(régie, chèque, virement, carte, mandat administratif, gratuité) ; l'acompte réglé confirme le
dossier signé ; relances des factures échues ; avoirs. Les services de la ville et les
mises à disposition gracieuses ne génèrent aucune facture.

### Étape 8 — Suivi et clôture

Rappels J-7 et J-1 à l'usager avec les consignes d'accès ; clôture automatique des réservations
passées (« terminée ») puis archivage après un délai paramétrable ; annulation par l'usager
tant que le délai d'annulation est respecté ; flux ICS personnel de l'usager.

### Étape 9 — Statistiques et tableaux de bord

Tableau de bord des agents (à traiter, conversations à répondre, conventions en attente,
factures à encaisser, réservations du jour), **bloc d'alertes** à compteurs cliquables vers la
liste filtrée (pièces expirées ou à renouveler, factures échues, conventions non signées
malgré la relance, demandes sans réponse depuis plus de sept jours, fiches à valider,
messages) et récapitulatif quotidien par courriel ;
statistiques par période (mois, trimestre, année, 30 / 90 jours, 12 mois) : volume de
demandes, taux d'acceptation, **taux d'occupation** par espace, recettes, valeur des mises à
disposition gracieuses accordées aux associations, top organisations ; export **Excel**.

---

## 4. Fonctionnalités par module

### Réservations

- Dossier complet : espace, demandeur, organisation, agent, objet, nature, participants, créneaux,
  options, matériel, montants, décision, convention, signature, factures, messages, pièces,
  historique.
- Numérotation R260001 (R, l'année sur deux chiffres, le rang sur quatre). Source (portail / back-office).
- Statuts et transitions (voir § 5), motif de refus ou d'annulation, notes internes.
- Création par un agent au nom d'un usager, avec dérogation au délai.
- Listes filtrables (statut, espace, site, période, organisation), recherche globale,
  pagination et tri, préférences de colonnes par utilisateur.

### Planning

- Vues jour / semaine / mois, filtrage par site et espace, couleur par statut du dossier (ou par espace, par type d'usager), créneaux et
  blocages (indisponibilités), événements publics.
- Filtres des créneaux, sous un seul bouton : secteur des espaces (salles / sports), statut du
  dossier, type d'usager, recherche sur l'usager, le titre ou le numéro. Ils masquent des
  créneaux sans retirer les blocages ; les vues enregistrées et le PDF de la semaine les
  reprennent.
- Regroupement des espaces par site ou par secteur dans les vues semaine et jour (bandeau par
  groupe), mémorisé par les vues enregistrées.
- Les créneaux d'un dossier terminé restent au planning, atténués et non déplaçables ; ceux d'un
  dossier archivé aussi, pendant une durée réglable (3 ans par défaut). Vacances scolaires du calendrier des saisons marquées
  d'un filet de couleur et nommées, au planning des espaces, du matériel et de service, et
  nommées sous la date dans les éditions PDF datées (pas la semaine type). Jours fériés grisés et
  nommés comme le week-end, au planning des espaces, du matériel et de service, et dans les
  éditions PDF.
- Vue liste sur une période au choix : semaine, deux semaines, mois, trimestre, année ou dates
  libres (92 jours au plus pour ces dernières).
- Éditions : PDF de la semaine (A4 ou A3, une page par espace), feuille de salle, et export
  Excel de la période affichée (une ligne par créneau ou blocage, filtres compris).
- API de disponibilités utilisée par le portail (calendrier d'un espace).

### Personnel de service (module débrayable)

- **Personnes** : gardiens, agents d'accueil, vacataires, sans compte dans l'application
  (nom, fonction, téléphone, courriel, couleur, note, en service ou non).
- **Vacations** : une personne est de service sur un **site entier** d'un instant à un autre,
  avec une note ; répétition hebdomadaire jusqu'à une date (hors jours fériés et vacances
  scolaires au choix), chaque occurrence étant une vacation propre (suppression d'une seule ou
  de la série à partir d'elle). Une même personne ne peut pas être de service deux fois sur des
  horaires qui se recouvrent. Une vacation est refusée pendant une absence (une répétition saute
  seulement les dates d'absence), hors période de contrat, ou si la personne est déjà affectée à
  un créneau d'un autre site ; hors de ses sites de rattachement ou de ses horaires de travail,
  elle est enregistrée avec un avertissement.
- **Couverture des créneaux** : chaque créneau d'un dossier accepté, signé ou confirmé est
  « couvert » (une ou plusieurs vacations du site, mises bout à bout, l'englobent), « partiel »
  (une vacation le touche sans tout couvrir) ou « à couvrir ». Depuis la fiche d'une
  réservation, on peut **épingler** une personne sur un créneau précis (état des lieux,
  événement) : il est alors couvert même sans vacation. Une affectation décidée à la main
  (épinglage, validation d'une proposition avec un autre candidat) est refusée si la personne
  n'est plus en service, est hors contrat, absente ou déjà sur un autre site au même moment ;
  hors de ses sites ou de ses horaires de travail, elle passe avec un avertissement. Les
  vacations d'une personne absente ne comptent pas dans la couverture.
- **Planning de service** : semaine ou jour, une ligne par personne et une ligne « À couvrir »
  avec les créneaux réservés et leur état ; filtres site et personne ; onglet « À couvrir » ;
  PDF de la semaine (une page par site, créneaux à couvrir hachurés) ; alerte du tableau de bord
  sur les créneaux sans personne de service dans les 7 jours.
- **Courriel et agenda** : flux ICS personnel par jeton (vacations et créneaux épinglés) ; envoi
  hebdomadaire des vacations de la semaine à chaque personne ayant une adresse (PDF joint),
  le même jour que le planning hebdomadaire des gestionnaires, ou à la demande depuis sa fiche.
- **Contrat et temps de travail** : type de contrat (référentiel : fonctionnaire titulaire ou
  stagiaire, contractuel CDD ou CDI, vacataire, apprenti, mis à disposition), quotité (100, 90,
  80 %…), durée hebdomadaire de référence (temps non complet), dates de début et de fin, et un
  **cycle hebdomadaire d'horaires** (par jour : repos ou jusqu'à deux plages, pour la coupure
  méridienne). Sans cycle, la personne est affectable à toute heure (vacataire). La fiche compare
  les heures du cycle aux heures attendues de la quotité (information, jamais bloquant).
- **Plannings types** : un cycle d'horaires par type de contrat, saisi une fois. Chaque personne
  suit le planning type de son contrat (il change, elle suit), a des horaires personnalisés, ou
  n'a pas d'horaires fixes. Modifier un planning type revérifie les affectations à venir des
  personnes qui le suivent. Plannings types et horaires d'une personne sont représentés en
  image (un jour par ligne, une barre par plage, totaux) ; l'aperçu suit la saisie et se
  dessine à la souris (créer, déplacer, étirer, retirer une plage, recopier une journée sur
  d'autres), les champs d'heures restant la saisie de référence.
- **Planning de service, vue semaine** : fond de case selon la journée (travaillée, repos,
  absence de toute la journée), heures planifiées de la semaine face à la durée de référence,
  modification des horaires et ajout d'une absence depuis une case.
- **Absences** : périodes datées (journées entières ou plage horaire) avec un motif du référentiel
  (congés annuels, RTT, maladie, formation, récupération, autre) et une note ; une absence retire
  la personne des créneaux où elle était affectée ou proposée sur la période, qui repassent en
  affectation, de même que les créneaux que ses vacations couvraient.
- **Sites d'intervention** : chaque personne est rattachée à un ou plusieurs sites, dont un
  principal ; elle n'est jamais proposée ailleurs.
- **Disponibilité** d'une personne sur un créneau : en service, rattachée au site, en période de
  contrat, en poste d'après son cycle, pas absente, pas déjà affectée au même moment sur un autre
  site (plusieurs créneaux d'un même site sont compatibles). Les candidats sont classés : site
  principal d'abord, puis la plus faible charge déjà affectée sur la semaine entière du créneau
  (équité), puis le nom.
- **Affectation** : sur un site en **affectation automatique** (réglage de la fiche du site), la
  première personne disponible est épinglée d'office et le dossier garde la trace dans son
  historique ; sinon elle est **proposée** et le gestionnaire valide (ou choisit un autre candidat,
  ou écarte la proposition : la personne écartée n'est plus proposée sur ce créneau). Le calcul se
  fait dès qu'un dossier devient accepté, signé ou confirmé (y compris créé directement ferme par
  un agent ou une campagne), chaque matin sur les 30 prochains jours (tâche planifiée), et à la
  demande depuis le planning de service (bouton « Affecter » sur la période et le site affichés).
  Les gestionnaires du site sont notifiés ; les propositions en attente comptent dans le menu et
  dans les alertes du tableau de bord. Les créneaux déjà couverts par des vacations ne sont pas
  traités.

### Sites, espaces, sous-espaces, équipements, tarifs, options

- Site : nom, description, adresse, code postal, ville, latitude / longitude, téléphone,
  courriel, informations d'accès, photos.
- Espace : nature (référentiel), secteur (salles ou sports : sélections, statistiques et périmètre des agents), description, capacités debout / assise, surface, étage,
  couleur, visibilité publique, profils autorisés, validation requise ou confirmation
  automatique, horaires d'ouverture par jour (plusieurs plages, fermeture possible à minuit),
  pas de saisie, durée minimale / maximale, délai minimal et horizon, temps de montage et
  démontage, caution, règlement, consignes d'accès, statut (actif, inactif, en travaux), flux
  ICS, photos et pièces publiques, équipements (référentiel), agents responsables.
- **Sous-espaces** : un espace peut avoir un parent (salle modulable). Réserver le parent bloque
  les enfants, réserver un enfant bloque le parent ; les frères restent libres.
- **Grille tarifaire** : un montant par profil (ou « tous profils ») et par unité (heure,
  demi-journée, journée, soirée, week-end, forfait), avec libellé.
- **Options** : prestations d'un espace ou globales (ménage, montage / démontage, régisseur,
  tables et chaises, sono…), au forfait, à l'heure ou à l'unité, éventuellement obligatoires.
- Indisponibilités : blocage d'un espace sur une période avec motif.
- **Fermeture exceptionnelle** : un blocage qui tombe sur des réservations en place (espace,
  parent ou sous-espaces) passe par un aperçu des dossiers et créneaux touchés ; l'agent choisit
  d'annuler ces créneaux (retirés du montant dû) et de prévenir les usagers (courriel
  « Fermeture exceptionnelle » par dossier, notification, lien pour convenir d'un report). Un
  dossier dont tous les créneaux sont couverts n'est pas vidé : il reste à annuler ou reporter
  depuis sa fiche. Chaque dossier touché garde la trace dans son historique.

### Matériel

- Catalogue (catégorie, description, stock total, tarif gratuit / forfait / unité / unité et
  par jour, photos).
- Rattachement facultatif à un site ou à un espace : sans rattachement, stock commun proposé
  avec toutes les réservations ; sinon, matériel proposé et accepté pour les seuls espaces du
  site, ou pour le seul espace. Distinct des équipements d'un espace, descriptifs et non
  réservables.
- Stock disponible calculé sur les créneaux du dossier (dossiers vivants) ; refus si insuffisant.
  Un dossier retient son matériel pendant ses créneaux prévus, pas entre deux séances d'une série,
  sauf en occupation continue, où il le garde d'un bout à l'autre.
  La liste et la fiche affichent le **pic de mobilisation** à venir (seuls les dossiers qui se
  recouvrent s'additionnent).
- **Planning du matériel** : articles regroupés par catégorie, une colonne par jour (7, 15 ou
  30 jours, ou le mois), unités retenues chaque jour face au stock utilisable, signalement des
  jours où le stock est entièrement retenu ou dépassé ; filtres par catégorie, rattachement,
  statut des dossiers, nom, et matériel retenu seulement.

### Usagers et organisations

- Organisation : type (association, entreprise, particulier, service interne, autre
  collectivité), coordonnées, SIRET / RNA, représentant légal (président, dirigeant) et date
  de l'AG de nomination, **profil tarifaire**, notes, pièces
  (statuts, assurance, pièce d'identité…), validation par la collectivité, désactivation.
- Comptes usagers rattachés (plusieurs par organisation), téléphone mobile pour la signature
  SMS, préférences de notification, acceptation des CGU.
- Création par inscription ou par un agent ; profil par défaut selon le type et le code postal.

### Messages

- Fil de discussion par dossier, usager ↔ agents, notes internes invisibles de l'usager,
  marquage lu / non lu, notification et courriel à l'autre partie, boîte « Messages » des
  agents (conversations à répondre : l'usager a écrit en dernier, qu'un agent ait lu ou non),
  « Mes messages » côté portail.

### Documents (pièces jointes)

- Types : photo, règlement, plan, pièce justificative, convention, facture, statuts, attestation
  d'assurance, autre ; catégorie (référentiel) ; public ou privé.
- Rattachement à un site, un espace, un matériel, une organisation, une réservation, une
  subvention ; vignettes des photos ; extensions et taille maximales contrôlées ; octets
  stockés en base (sauvegarde unique).
- **Date de validité** facultative sur une pièce (attestation d'assurance…) : pastille
  « valide / à renouveler / expirée », **pièces attendues** selon le type d'usager (statuts et
  assurance pour une association, assurance pour une entreprise ou un particulier) affichées
  sur la fiche et dans « Mon organisation », onglet « Pièces à vérifier » de la liste des
  usagers, courriel et notification à J-N (paramètre, 30 jours par défaut) puis le jour de
  l'expiration.

### Signature électronique

- Code numérique à usage unique par SMS (passerelle HTTP générique ou journal en démonstration)
  ou par courriel ; validité et nombre d'essais limités ; empreinte seule conservée ; nom du
  signataire, horodatage, adresse IP ; convention régénérée avec le cartouche de signature ;
  relances.
- **Signataire pour la collectivité** : la convention et les avenants d'un dossier sont signés
  par le signataire du **service auquel le dossier est confié** (nom et qualité saisis sur le
  service, par exemple le directeur de la communication pour la Vie associative) ; un service
  sans signataire ou un dossier sans service laisse signer le signataire de la collectivité
  (Paramètres › Collectivité). Règle pure et testée (`signataireDe`, `src/lib/services.ts`).
  L'attestation annuelle de valorisation reste signée par la collectivité. Une délégation de
  signature datée (absence du signataire) n'est pas gérée : on change le signataire du service.

### Paiements

- Factures d'acompte, de solde, de caution, avoirs ; statuts à payer / payée / annulée /
  remboursée ; une facture émise ne s'annule que par un avoir, qui la cite et porte le motif
  (suite A…) ; une caution non réglée s'annule sans avoir ; échéance ; PDF ; paiements multiples par facture avec mode et référence ;
  relances des factures échues ; journal des paiements et export.

### Subventions (module ASSO)

- **Campagne annuelle** : une campagne par exercice (intitulé, dates d'ouverture et de clôture
  du dépôt, consignes, statut en préparation / dépôt ouvert / clôturée). Le portail accepte un
  dépôt entre les deux dates d'une campagne ouverte ; un agent peut déposer ou compléter un
  dossier hors période avec un motif de dérogation tracé dans l'historique.
- **Dossier de demande** reprenant le formulaire de la Ville, en deux variantes selon la case
  « association sportive » de l'organisation : présentation (identification, agréments, label,
  utilité publique, commissaire aux comptes), bureau et personne chargée du dossier, effectifs
  (bénévoles, salariés, adhérents sur deux exercices, licenciés et cotisations), rayonnement
  (orientations, vie locale, moyens mis à disposition), budget prévisionnel par postes (plan
  associatif 60–78 et 86/87, ou plan sportif par rubriques) avec totaux, résultat et part de la
  subvention, demande et actions (objet, type, montant, justification, actions spécifiques),
  trésorerie, bilan N-1 (subvention perçue, actions réalisées, compte de résultat budget /
  réalisé, synthèse), pièces à joindre (liste conditionnelle : PV d'AG, comptes, RIB, compte
  rendu des actions, rapport du commissaire, statuts et composition du conseil pour une première
  demande ou un changement, pouvoir du mandataire, projet financier des actions), attestation
  sur l'honneur (avec le rappel des peines pour fausse déclaration) et contrat d'engagement
  républicain. Le dossier rappelle aussi le délai de six mois pour retourner le bilan, porte la
  notice sur les données personnelles et indique le service à contacter (réglable).
- Dossier **pré-rempli** depuis la fiche de l'organisation, le dossier de l'exercice précédent
  (renouvellement) et les locaux municipaux mis à disposition l'an passé (valorisation) ; rempli
  fiche par fiche avec enregistrement et reprise ; contrôle de complétude (champs obligatoires par
  fiche, pièces attendues, signature) avant le dépôt.
- **Signature électronique** de l'attestation par code à usage unique (SMS, à défaut courriel),
  invalidée par toute modification ultérieure ; dépôt qui numérote (S270001 : S, l'exercice sur deux chiffres, le rang sur quatre), date la
  réception, génère le **PDF du dossier** (présenté comme le formulaire papier de la Ville : page de garde, cadre réservé, fiches 1-1 à 8, contrat d'engagement républicain, mentions de signature) et envoie
  l'accusé de réception. Nature première demande / renouvellement.
- **Instruction** : cadre réservé (numéro, réception, secteur d'instruction, campagne), lecture du
  dossier par fiches, état des pièces, **renvoi comme incomplet** (motif, retour en rédaction,
  courriel à l'association, numéro conservé), complément du dossier par un agent, instructeur,
  **avis de la commission** (favorable, avec réserve, défavorable, montant proposé, séance,
  observations ; reporté par le service, facultatif selon le circuit), décision (votée /
  refusée) avec montant accordé, **délibération du conseil municipal** (séance, numéro, PDF)
  et note, versement daté. Historique de chaque
  dossier. Courriels de réception, de renvoi, de code de signature et de décision.
- Suivi par l'association (« Mes subventions » : campagne en cours, dossier à commencer ou à
  reprendre, dossiers déposés, PDF), liste filtrable par campagne, compteurs par exercice et
  export côté collectivité.

### Notifications, courriels, SMS

- Cloche de notifications (agents et usagers) : nouvelle demande, message, signature,
  paiement, nouvel usager, subvention, rappel, système.
- Courriels depuis des **modèles modifiables** avec variables (`{{numero}}`, `{{espace}}`…),
  habillage à la couleur de la collectivité, version texte ; journal des envois (courriels et
  SMS) avec statut ; mode simulation sans SMTP.
- SMS pour le code de signature ; fournisseur `console` (journal) ou `http` (passerelle).

### Administration

- **Paramètres** : identité de la collectivité (nom, adresse, signataire, logo ou blason
  affiché dans l'application et en en-tête des conventions et factures, dans le bandeau des courriels), couleur, textes du
  portail, SMTP, SMS, modules (portail, inscription, paiements, signature, matériel,
  subventions, documents, campagnes, personnel de service), TVA, pourcentage d'acompte,
  rappels, relances, archivage, délai
  d'annulation, validité des codes, texte de la convention, agents notifiés.
- **Comptes et rôles** : comptes du back-office, rôles avec permissions par catégorie, rattachement aux
  espaces, second facteur, désactivation.
- **Référentiels** : natures d'espace, natures d'événement, équipements, profils tarifaires,
  catégories de matériel, catégories de pièces.
- **Calendrier des saisons** : saisons (années scolaires, du 1er septembre au 31 août ; une
  seule active, dont la fin pré-remplit la date de fin des récurrences), vacances scolaires
  importées du jeu open data national « fr-en-calendrier-scolaire » pour la zone choisie
  (zone C par défaut) ou déposées en JSON, jours fériés légaux calculés et modifiables, ponts
  et périodes saisis à la main.
- **Modèles de courriel**, **journal d'audit** (qui a fait quoi), **tâches planifiées** (état,
  dernière exécution, lancement manuel), **sauvegardes** (`pg_dump` quotidien, rotation,
  téléchargement, suppression), journal applicatif.

### Portail public

- Catalogue, fiche d'espace (photos, équipements, horaires, tarifs, règlement, calendrier,
  carte), demande en ligne avec devis, espace usager (mes réservations, mes messages, mes
  subventions, mon organisation, mon compte), signature de convention, consultation des
  factures, annulation dans le délai, flux ICS personnel.

### Fonctionner sans portail

Le portail s'ouvre et se ferme depuis Paramètres › Portail (bouton à confirmation, à part des
autres réglages). Fermé, l'application reste un outil de back-office complet :

- **Ce qui se ferme** : le catalogue public, le dépôt en ligne, l'espace personnel des usagers
  et leur **connexion** (message « l'espace en ligne n'est pas ouvert » après un mot de passe
  juste ; les sessions ouvertes sont fermées). Les **agents et les administrateurs ne sont
  jamais concernés** : ils se connectent par la même page (règle pure et testée,
  `src/lib/portail.ts`). Les pages réglementaires (accessibilité, mentions légales, données
  personnelles) restent lisibles.
- **Les agents saisissent pour l'usager** : demande de réservation, **vœu de campagne**
  (« Saisir un vœu » sur la campagne, ouverte ou en instruction), dossier de subvention.
- **Usagers sans compte** : un usager se crée sans compte d'accès (la fiche seule, courriel et
  représentant) ; l'ajout de membres est masqué.
- **Signature** : la signature reste suivie mais se fait sur papier. La convention part en pièce
  jointe (modèle « Convention à retourner signée »), l'agent enregistre la signature reçue
  (« Marquer signée ») ; même principe pour les conventions d'une campagne et les avenants.
- **Courriels** : aucun courriel ne renvoie vers l'espace en ligne (la phrase qui porte le lien
  est retirée à l'envoi, les modèles ne sont pas à réécrire) ; le courriel « compte créé » ne
  part pas.
- **À l'ouverture** : une fenêtre de confirmation propose de **créer les comptes** des
  organisations qui n'en ont pas et de leur **envoyer une invitation** (ou d'ouvrir sans inviter).
  Un compte par organisation, à son courriel et au nom de son représentant ; aucun mot de passe
  n'est envoyé, l'usager choisit le sien par un lien valable 14 jours. On peut limiter l'envoi à
  certains types d'usagers. La fenêtre nomme les fiches laissées de côté (pas de courriel,
  courriel déjà pris). L'opération se rejoue depuis Usagers (« Inviter les usagers sans
  compte », administrateur) et n'invite jamais deux fois la même organisation.
- **Conditions d'utilisation** : un usager dont le compte a été créé par la collectivité (agent,
  invitation, collègue) les lit et les accepte à sa première connexion, avant tout accès à son
  espace (pages et routes d'écriture) ; la date est posée sur le compte et tracée à l'audit.
  Sans texte saisi dans Paramètres › Portail, rien n'est demandé ; un rappel reste alors affiché
  à l'administrateur (bandeau en haut de toutes les pages du back-office, alertes du tableau de
  bord, onglet Portail, fenêtre d'ouverture du portail) jusqu'à ce qu'un texte soit saisi. Une modification ultérieure du texte ne fait pas
  réaccepter les usagers.
- **Limites** : la liste d'attente et la réponse aux messages n'ont pas d'équivalent côté agent
  (elles passent par le téléphone et le courriel) ; l'ouverture est globale, pas encore par
  secteur ou par type d'usager.

### Flux ICS et exports

- ICS public par espace (jeton), ICS personnel par usager (jeton révocable), ICS par personne
  de service (jeton révocable depuis sa fiche).
- Export Excel des statistiques (réservations, espaces, usagers), export des listes.

---

## 5. Règles de gestion

### Statuts d'une réservation et transitions

| Statut | Signification | Vers |
| --- | --- | --- |
| **à traiter** | reçue, en attente de décision | complément demandé, acceptée, confirmée, refusée, annulée |
| **complément demandé** | précisions demandées à l'usager | à traiter, acceptée, confirmée, refusée, annulée |
| **acceptée** | approuvée, convention à signer | signée, confirmée, annulée, complément demandé |
| **signée** | convention signée, acompte attendu | confirmée, annulée |
| **confirmée** | l'espace est réservé ; une caution pas encore reçue est signalée (fiche, liste, tableau de bord) sans changer le statut | terminée, annulée |
| terminée | l'événement a eu lieu | archivée |
| refusée | déclinée (motif) | archivée, à traiter |
| annulée | par l'usager ou la collectivité (motif) | archivée |
| archivée | dossier clos ; l'archivage automatique attend que factures, avoirs et caution soient soldés | — |

- Les statuts **à traiter, complément demandé, acceptée, signée, confirmée** occupent l'espace
  (bloquent le créneau) ; **acceptée, signée, confirmée** sont fermes pour l'usager.
- Une acceptation (ou confirmation) revérifie la disponibilité : un autre dossier a pu être
  confirmé entre-temps.
- Un dossier « acceptée » s'affiche « À signer » dans le back-office comme sur le portail (la
  collectivité s'engage en acceptant, seule la signature de l'usager manque) : « Acceptée » reste
  le mot de la décision (bouton, statut initial, historique,
  courriels).
- De même, un dossier « signée » qui attend son acompte (ou la totalité) s'affiche « Paiement
  attendu » dans le back-office et « À régler » sur le portail ; « Signée » reste le mot du
  dossier signé dont rien n'est attendu. Les pastilles reprennent ainsi les étapes de la frise
  (Demande, Signature, Acompte), que leur infobulle nomme (« Étape Signature »).
- Une organisation qui règle par virement hors de l'application (drapeau de sa fiche) ne doit
  pas d'acompte : ses factures sont émises, le dossier est confirmé dès la signature et la
  facture se marque payée d'un clic.
- Une association ne paie pas sur un secteur dont le réglage « Paient la redevance » est
  désactivé : devis à zéro, sans que le dossier porte une gratuité accordée. Un second réglage
  par secteur, « Versent la caution », la dispense ou non de la caution des espaces ; les deux
  sont indépendants. Un service de la collectivité est exonéré d'office sur tous les secteurs,
  sans réglage : devis à zéro (redevance, options, matériel), ni acompte, ni caution, ni facture.
- La frise d'un dossier compte quatre étapes (Demande, Signature, Confirmée, Terminée) ; une
  étape « Acompte » s'y intercale quand le dossier en attend un : « signée » y est en cours.
- « Acceptée » sans module de signature devient directement « confirmée ». Une convention
  signée sans acompte attendu confirme d'office ; avec acompte, le dossier reste « signée »
  jusqu'au règlement.
- Refus et annulation passent les créneaux à « annulé » (ils libèrent le planning) ; un refus
  et une annulation portent un motif, repris dans le courriel.
- Un espace « sans validation » confirme la demande d'office à son dépôt.

### Conflits et créneaux

- Deux intervalles se chevauchent si l'un commence avant la fin de l'autre, **bornes exclues**
  (10 h-12 h et 12 h-14 h ne se gênent pas).
- Les temps de montage et de démontage de l'espace élargissent les créneaux demandés avant la
  comparaison.
- Un conflit s'apprécie sur la **famille** de l'espace : lui-même, son parent et ses
  sous-espaces (pas ses frères) ; les indisponibilités comptent comme des occupants.

### Récurrences

- Fréquence quotidienne, hebdomadaire (jours de la semaine, intervalle : « une semaine sur
  deux »), mensuelle (le même quantième, ramené au dernier jour des mois courts) ; fin par date
  incluse ou nombre d'occurrences ; 200 occurrences au plus ; un an au plus sans borne.
- **Hors vacances scolaires** et **hors jours fériés** : les occurrences qui tombent sur une
  période du calendrier des saisons (vacances de la zone C, fériés) ne sont pas créées ; des
  dates exclues peuvent s'ajouter à la main. La convention et la fiche décrivent la règle
  (« Chaque semaine le mardi, jusqu'au 30/06/2027, hors vacances scolaires et jours fériés »).
- Les occurrences se calculent en **heure murale de Paris** : « tous les mercredis 18 h-20 h »
  reste à 18 h après le passage à l'heure d'été.
- Chaque occurrence est un créneau propre (planning, conflits, annulation d'une occurrence).

### Horaires, durées et délais

- Horaires d'ouverture par jour ISO (plusieurs plages ; « 00:00 » en fermeture = minuit) ; un
  jour absent est fermé ; sans horaires déclarés, tout est ouvert ; un créneau sur plusieurs
  jours est vérifié jour par jour.
- Pas de saisie (15 / 30 / 60 min), durée minimale et maximale, délai minimal avant
  l'événement (jours), horizon maximal ; un agent peut passer outre délai et horizon.

### Tarification

- La grille applicable est celle du **profil** de l'organisation ; à défaut, la grille « tous
  profils ».
- Pour chaque créneau, parmi les unités applicables (heure facturée à la demi-heure
  supérieure ; demi-journée jusqu'à 5 h ; soirée à partir de 18 h et jusqu'à 8 h ; week-end
  le samedi et le dimanche ; journée par tranche de 24 h), on retient **la moins chère** pour
  l'usager. Un **forfait** vaut pour toute la réservation et remplace les lignes horaires s'il
  est moins cher.
- Options : forfait (une fois), à l'heure (sur la durée totale), à l'unité (quantité).
  Matériel : gratuit, forfait, par unité, par unité et par jour (nombre de créneaux).
- TVA au taux paramétré ; **acompte** en pourcentage du TTC (taux du type d'usager s'il en a un, sinon taux général ; `src/lib/acompte.ts`) ; **caution** de l'espace, hors
  devis, facturée à part et restituée ; **gratuité** : tout à zéro, lignes conservées pour
  mémoire (valorisation des mises à disposition).

### Facturation

- Acompte à la confirmation (ou solde directement s'il n'y a pas d'acompte), solde = TTC −
  acomptes émis, caution à part ; échéance par défaut à 30 jours ; une facture est soldée quand
  la somme des paiements atteint son montant.

### Comptes et organisations

- Le profil tarifaire par défaut se déduit du type et du code postal (codes postaux de la
  collectivité lus dans son adresse) : particulier / association de la commune ou extérieur,
  entreprise, service interne, autre collectivité.
- Une organisation non validée peut déposer ; la collectivité valide avant d'accorder les
  tarifs du profil et les espaces réservés (profils autorisés).
- Un usager ne voit que ses dossiers et ceux de son organisation ; il peut annuler lui-même
  tant que le délai d'annulation est respecté.

### Archivage et purge

- Clôture automatique des réservations passées, archivage des dossiers terminés / refusés /
  annulés après N jours, purge des vieilles notifications ; journal d'audit conservé.

---

## 6. Couverture du cahier des charges d'origine

| Exigence d'origine | Couverture CityRésa |
| --- | --- |
| Catalogue de salles avec filtres (capacité, équipements, type) | **Oui** — portail `/portail/espaces`, filtres site / nature / capacité / équipements / date. |
| Géolocalisation, descriptifs, documents joints (règlement, tarifs) | **Oui** — lat/lng et accès par site, carte, photos, pièces publiques (règlement, plan), grille tarifaire affichée selon le profil. |
| Consultation en vue liste ou carte | **Oui** — liste et carte des sites (coordonnées). |
| Créneaux récurrents (« tous les mercredis après-midi ») | **Oui** — récurrences quotidienne / hebdomadaire / mensuelle, hors vacances scolaires (zone C) et jours fériés du calendrier des saisons, exclusions à la main, développées en créneaux individuels. |
| Multisalle / multidate | **Partiel** — un dossier porte un espace et plusieurs dates (récurrence) ; plusieurs salles = plusieurs dossiers (créés en quelques clics, regroupés par organisation). |
| Salles simples, sous-salles, espaces modulables | **Oui** — espace parent / sous-espaces, blocage croisé parent ↔ enfants. |
| Scénarios par profil (particulier, association…) | **Oui** — profils tarifaires, profils autorisés par espace, validation requise ou non, gratuité, délais ; logigramme unique paramétré par les règles de l'espace et les modules. |
| Tarification dynamique selon profil, période, type (forfait, dégressif) | **Oui / partiel** — grilles par profil et par unité (heure, demi-journée, journée, soirée, week-end, forfait), unité la moins chère, options ; la dégressivité par volume n'est pas automatique (forfaits et gratuité par profil en tiennent lieu). |
| Grilles tarifaires selon profils et occurrences, forfaits préférentiels | **Oui** — forfait appliqué à toute la réservation récurrente s'il est plus avantageux. |
| Logigrammes personnalisés | **Partiel** — un circuit de statuts fixe mais ajustable : validation ou confirmation automatique par espace, signature et paiement débrayables, dérogations agent. |
| Compte usager (facultatif), retrouver toutes ses demandes | **Oui** — inscription en ligne ou création par un agent ; espace « Mes réservations », « Mes messages », « Mes subventions ». |
| Pré-réservation par formulaire en plusieurs étapes, déposée dans le back-office | **Oui** — demande en ligne avec devis en direct, accusé de réception, dossier côté agents. |
| Dossier complet et historique, pièces jointes, notes, changements d'affectation, relances | **Oui** — fiche dossier, historique, pièces, notes internes, réaffectation à un agent, relances automatiques (signature, paiement, rappels). |
| Emails modèles préenregistrés | **Oui** — 21 modèles modifiables avec variables, journal des envois. |
| Signature électronique de la convention via SMS | **Oui** — code SMS (ou courriel), empreinte, nom, IP, horodatage, convention PDF signée. |
| Paiement en ligne, réception de la facture | **Oui** — factures PDF (acompte, solde, caution), suivi des règlements (régie, chèque, virement, CB, mandat) ; paiement par carte **en ligne** par PayFiP (mode Régie web service), à ouvrir dans Paramètres une fois la convention signée avec la DGFiP. |
| Interopérabilité contrôle d'accès, éclairage, chauffage | **Non (évolution)** — les créneaux confirmés sont exposés par flux ICS et API de disponibilités ; pas de connecteur vers un logiciel de contrôle d'accès. |
| Accès à la salle (états des lieux, ouverture de porte) | **Partiel** — consignes d'accès par espace, rappels J-7 / J-1, caution ; pas d'état des lieux dématérialisé. |
| Gestion administrative centralisée, historique des factures | **Oui** — module Paiements, export. |
| Données clés pour responsables et élus (taux d'occupation, valeur des mises à disposition) | **Oui** — statistiques par période, taux d'occupation, recettes, valorisation des gratuités, export Excel ; rôle Élu en lecture. |
| Tableaux de bord personnalisables | **Partiel** — tableau de bord des agents avec indicateurs et préférences d'affichage ; pas de constructeur de widgets. |
| Gestion des accès par service ou lieu, tableau de bord, notifications | **Oui** — rôles par catégorie, rattachement des agents aux espaces, notifications ciblées (gestionnaires de l'espace, sinon tous). |
| Planning du personnel de service (gardiens, agents d'accueil) en regard des réservations | **Oui** — module Personnel de service : vacations par site avec répétition hebdomadaire, créneaux réservés couverts / partiels / à couvrir, épinglage sur un créneau, PDF, ICS et courriel hebdomadaire par personne. |
| Module ASSO : espace dédié, compte, dépôt de demandes de subvention | **Oui** — « Mes subventions », dépôt avec pièces, suivi. |
| Back-office collectivité et application dédiée aux élus | **Oui / partiel** — instruction côté agents, rôle Élu avec avis dans la même application (le vote est enregistré par les agents) (responsive), pas d'application mobile séparée. |
| CRM : fichier de contacts unique, filtres, segmentation, historique | **Oui** — organisations et contacts, type, profil, notes, pièces, historique des dossiers et factures ; recherche globale. |
| Planning unique imprimable, exportable Excel, récurrences, annulations, alertes | **Oui / partiel** — planning multi-espaces, flux ICS, PDF de la semaine, export Excel de la période affichée et des statistiques. |
| Devis et factures avec mise en page paramétrable | **Partiel** — devis en direct, factures et conventions PDF à l'identité de la collectivité (texte de convention paramétrable, pas d'éditeur de mise en page). |
| Modèles de documents, emailings | **Partiel** — modèles de courriel ; pas d'emailing de masse. |
| Plusieurs services et accès, droits paramétrables | **Oui** — rôles, permissions par catégorie, périmètre par espace. |
| Site internet responsive avec formulaire personnalisable | **Oui / partiel** — portail responsive aux couleurs de la ville (titre, accroche, conditions paramétrables) ; formulaire de demande fixe. |
| Charte graphique (barre latérale blanche, accent vert, cartes, pastilles)  | **Oui** — feuille `cityresa.css`, couleur d'accent paramétrable. |

---

## 7. Limites connues et évolutions envisagées

- **Contrôle d'accès physique** (badges, ouverture de porte, éclairage, chauffage) : non
  intégré ; les créneaux confirmés sont disponibles par ICS et par l'API de disponibilités pour
  un futur connecteur.
- **Paiement par carte en ligne** (PayFiP, mode Régie web service) : intégré le 9 décembre 2026,
  éprouvé sur simulateur seulement ; reste à le valider sur la plateforme de test de la DGFiP
  avec le numéro client de la régie. Les cautions restent réglées en régie. Relu le 14 décembre
  2026 contre le guide de mise en œuvre de la DGFiP (juin 2025) : écarts corrigés, points ouverts
  et points non vérifiés sont tenus dans `docs/PAYFIP-CONFORMITE.md`. La Ville a une régie par
  service qui encaisse (sports, communication) : le numéro client PayFiP se porte sur le service,
  et chaque paiement en ligne va à la régie du service du dossier.
- **Dégressivité avancée** (remise par volume d'heures, tarifs saisonniers) : non automatique ;
  elle s'obtient aujourd'hui par les forfaits, la gratuité et les grilles par profil.
- **Multisalle dans un même dossier** : une demande porte un espace ; plusieurs salles donnent
  plusieurs dossiers.
- **États des lieux** dématérialisés (entrée / sortie, photos, restitution de caution) : non
  couverts, la caution est suivie comme une facture.
- **Logigrammes libres** : le circuit de statuts est aujourd'hui fixe ; ses étapes sont
  débrayables par module et par espace. Le module **Circuits et services** (§ 9) permet à
  la Ville d'y insérer ses propres étapes ; son premier lot porte sur les réservations.
- **Application mobile élus** : le rôle Élu utilise l'application web responsive.
- **Emailing de masse**, **éditeur de mise en page** des PDF : hors périmètre.
- **Hébergement et conformité** : auto-hébergement Docker (voir `docs/DEPLOY.md`), données en
  France sous la responsabilité de la collectivité ; registre RGPD, mentions légales et
  accessibilité (RGAA) à compléter par la collectivité ; sauvegardes quotidiennes incluses.
- **Organisation par service** (Service des sports, Vie associative, Communication, élus de
  délégation) : voir § 2, § 8 et § 9.

---

## 8. Organisation des services : couverture actuelle et écarts à traiter

L'organisation décrite au § 2 (quatre services, des élus, trois populations d'usagers) a été
précisée après la construction de l'application. Cette section dit, point par point, comment
elle se traduit aujourd'hui dans CityRésa et ce qui manque. Les écarts sont numérotés pour
servir de base aux évolutions ; les scénarios de `docs/SCENARIOS.md` les signalent là où on les
rencontre.

### Ce que l'application couvre déjà

| Besoin | Traduction actuelle |
| --- | --- |
| Service des sports, sur ses équipements | Secteur **Sports** : les agents de ce secteur ne voient et ne traitent que les équipements sportifs (réservations, planning, messages, espaces, sites). |
| Créneaux de la saison des associations sportives | **Campagnes de créneaux** : vœux déposés sur le portail, arbitrage par priorité, attribution en lot, un dossier récurrent par créneau attribué. |
| Personnel de service du Service des sports | Module **Personnel de service** : vacations par site, couverture des créneaux, affectation automatique ou proposée, absences, contrats, planning PDF et courriel hebdomadaire. Le module vaut aussi pour les salles. |
| Vie associative : gratuité pour les associations | Profil tarifaire **Association de la commune** au tarif nul sur chaque espace : le devis affiche « Gratuit » et aucune facture n'est émise. La **gratuité accordée** à la main, avec son fondement, couvre les cas hors grille. Les mises à disposition gratuites sont chiffrées dans la **valorisation** annuelle. |
| Communication (ancien Service des fêtes) : location payante | Grilles tarifaires **Particulier** (commune / extérieur) et **Entreprise**, devis, convention signée par code, factures d'acompte, de solde et de caution, états des lieux, frais d'annulation. |
| Subventions des associations | Module **Subventions** : campagne, dossier en ligne, instruction, avis de la commission, délibération, versement. |
| Élus : avis sur les subventions | Rôle **Élu** : écriture sur les subventions (avis, montant proposé, commentaire), lecture sur tout le reste, tableau de bord. |
| Distinguer les associations sportives | Case **Association sportive** de la fiche de l'organisation (variante du dossier de subvention et du plan de budget). |
| Suivre sans traiter, ou traiter à la place d'un service | Un compte au rôle **Lecteur** (suivi) ou **Agent** / **Gestionnaire** (remplacement) du secteur Salles. |

### Écarts

> **Réorganisation** — Ce tableau a été dressé quand la Ville comptait un Service des fêtes.
> Celui-ci a depuis été absorbé par la **Communication** (§ 2) : là où les écarts ci-dessous et
> les lots du § 9 nomment le Service des fêtes, il faut lire la Communication. Le découpage
> lui-même ne change pas : les salles restent partagées entre deux services, que le type de
> demandeur distingue.

| N° | Besoin de l'organisation | Aujourd'hui | Évolution à étudier |
| --- | --- | --- | --- |
| E1 *(traité, § 9 lot 2)* | **Séparer Vie associative et Service des fêtes**, qui partagent les mêmes salles et se distinguent par le type de demandeur. | Un seul secteur **Salles** : tout agent du secteur voit et traite toutes les demandes des salles, associations comme particuliers et entreprises. Le périmètre d'un agent se règle par espace, jamais par type d'usager. Seuls le filtre « type d'usager » des listes et du planning et l'« agent assigné », choisi à la main, permettent à chacun de retrouver ses dossiers. | Notion de **service** portée par l'agent (au-delà du secteur) ; aiguillage d'une demande vers un service selon l'espace **et** le type de demandeur ; notifications, tableau de bord, compteurs et droits de décision limités au service. |
| E2 *(traité en partie, § 9 lots 1, 6, 23 et 24)* | **Communication** : suivre, relire, remplacer. | Aucun compte ni rôle prévu. Le suivi et le remplacement s'obtiennent en donnant à ses agents un compte du secteur Salles (Lecteur, Agent ou Gestionnaire). La **relecture** n'existe pas : aucune étape ne soumet un dossier, une convention ou un message à un second regard avant envoi. | Préciser avec la Ville ce qui est relu (réponse à l'usager, convention, événement ouvert au public, facture) et à quel moment ; selon la réponse, étape « à relire » dans le circuit ou simple mise en copie. Suppléance déclarée (dates, service remplacé) plutôt qu'un compte permanent. |
| E3 *(traité, § 9 lots 1, 6 et 8)* | **Élus dans les circuits** de réservation. | (Constat d'origine) L'élu n'agissait que sur les subventions, par un avis individuel retiré depuis (§ 9, lot 6 du 1er janvier 2027). Sur les réservations, les campagnes de créneaux, la gratuité, les dérogations et les réquisitions, il lit sans pouvoir donner d'avis ni valider. | Arrêter la liste des décisions soumises à un élu ; **avis ou visa d'un élu** sur un dossier de réservation, demandé par l'agent, tracé dans l'historique, bloquant ou non selon le cas. |
| E4 *(traité, § 9 lots 1 et 3)* | **Élu de délégation** (sports, vie associative, fêtes…). | Un élu est transversal : il voit tout et peut donner un avis sur toute demande de subvention. Le « secteur d'instruction » d'un dossier de subvention (Sport, Culture, Solidarité…) est une étiquette, sans effet sur qui est sollicité ; l'élu n'est pas notifié quand un dossier attend son avis. | Délégation portée par le compte de l'élu ; avis demandé aux seuls élus concernés ; notification à l'élu. |
| E5 *(traité, § 9 lot 3)* | **Subventions : quel service instruit ?** Les associations sportives relèvent du Service des sports, les autres de la Vie associative. | Les droits sur les subventions tiennent au **rôle** (Gestionnaire : tout ; Agent : lecture), pas au service. Un seul service de contact se règle dans les paramètres (« Service de la vie associative »). | Répartition de l'instruction par service selon la case « association sportive » ou le secteur d'instruction ; contact du service instructeur sur le dossier. |
| E6 *(traité, § 9 lot 4)* | **Usagers : service de référence.** | Le fichier des usagers est commun à tous les agents : tout agent en écriture valide une fiche, vérifie des pièces ou modifie une organisation, quel que soit son secteur. | Service de référence déduit du type (et de la case « sportive ») ; fiches à valider et pièces à vérifier présentées au bon service. |
| E7 *(traité, § 9 lots 1 et 5)* | **Nommer les services** dans les écrans et les documents. | Les services n'existent pas en tant que tels : l'application connaît deux secteurs (Salles, Sports) et la fonction saisie sur chaque compte. Convention, courriels et factures portent l'identité de la collectivité, pas celle du service. | Référentiel des services (nom, courriel, téléphone) ; service affiché sur le dossier, la convention et les courriels. |
| E8 | **Gratuité des associations : périmètre exact.** | La gratuité tient à la grille : nulle pour une association de la commune, payante pour une association extérieure (150 € la journée salle Gabriel Péri dans le jeu de démonstration). | Confirmer la règle de la Ville : gratuité pour toutes les associations ou pour les seules associations châtillonnaises ; avec ou sans plafond annuel. Depuis le 5 décembre, un réglage par secteur (tableau « Associations, par secteur » : redevance, caution) rend gratuite d'office toute réservation d'une association sur le secteur, sans passer par la grille, et la dispense ou non de la caution.  **Le 1er janvier 2027**, en réponse à la question posée : la règle doit rester paramétrable (l'organisation peut changer, d'autres collectivités peuvent utiliser CityRésa). Le tableau distingue désormais, par secteur, les associations **de la commune** et les associations **extérieures** (profil tarifaire « Association extérieure » de la fiche ; toute autre suit les réglages de la commune), pour la redevance comme pour la caution : huit interrupteurs (`ASSOCIATIONS_PAIENT_*`, `ASSOCIATIONS_CAUTION_*`, `ASSOCIATIONS_EXT_PAIENT_*`, `ASSOCIATIONS_EXT_CAUTION_*` ; `reglageDesAssociations`). Une base déjà réglée garde son comportement (la migration recopie ses réglages pour les extérieures). Restent à connaître les valeurs de Châtillon ; aucun plafond annuel n'est géré.  **Gratuité accordée à la main**, même jour : elle ne s'accorde plus qu'à une association ou à une autre collectivité (`gratuiteAccordable`, contrôlée à la saisie et à l'approbation) ; l'occupation du domaine public donne lieu à redevance (CGPPP, art. L. 2125-1) et la loi n'en dispense ni les entreprises ni les particuliers. Le visa de gratuité quitte le circuit de démonstration « Salles · particuliers et entreprises ». Lecture à faire confirmer par le service juridique de la Ville.  **Puis, même jour, suppression de la gratuité accordée à la main** : la règle doit être la même pour toutes les associations ou collectivités d'une catégorie, par secteur. Plus aucun écran ne la saisit (création, approbation, simulation d'un circuit) ; le critère de circuit « gratuité accordée à la main » et `gratuiteAccordable` disparaissent. Les colonnes `gratuit` et `gratuit_motif` restent, pour les dossiers anciens, qui gardent leur pastille et leur fondement. Dans la démonstration, le visa de gratuité disparaît sans remplaçant : plus aucune acceptation n'y est soumise au visa d'un élu ; l'étape d'exemple de « Mes étapes » est le visa de la responsable sur un refus de location (R260006).  **Enfin**, à la demande du même jour : les statistiques ne comptent plus les gratuités accordées (tuile, bloc « par bénéficiaire », colonne « Dont gratuites » et lignes de synthèse du classeur : tout était alimenté par la seule gratuité à la main) ; l'aide en nature aux associations se lit dans la **Valorisation**. La démonstration n'a plus de dossier gratuit à la main. |
| E9 *(traité, § 9 lot 2)* | **Facturation réservée au Service des fêtes.** | Les rôles Agent et Gestionnaire ont l'écriture sur les paiements dans les deux secteurs. | Droit « Paiements » par service, ou confirmation que la règle actuelle convient. |
| E10 *(traité, § 9 lot 5)* | **Comptes de démonstration** par service. | Le jeu de démonstration compte une gestionnaire du secteur Salles (qui tient à la fois la Vie associative et le Service des fêtes), un agent du secteur Sports et un élu ; aucun compte Communication, aucun financier. | Un compte par service et par niveau, un élu par délégation, pour dérouler les scénarios à plusieurs mains. |
| E11 *(traité, § 9 lot 4)* | **Campagnes de créneaux par service.** Le Service des sports mène celle des gymnases, la Vie associative celle des salles. | Les campagnes ne suivent pas le secteur : tout agent en écriture voit toutes les campagnes et peut ouvrir aux vœux n'importe quel espace. Seule la décision sur un vœu est limitée aux espaces dont l'agent a la charge. | Campagne rattachée à un secteur (ou à un service) ; liste des campagnes et choix des espaces limités au périmètre de l'agent. |

**État de E2, relu le 14 décembre 2026.** *Remplacer* est couvert : la suppléance datée d'un
service par un autre (lot 1). *Suivre* l'est aussi : la mise en copie d'une étape prévient la
Communication sans la faire répondre (lot 24), mais n'ouvre aucun droit de lecture sur le
dossier. *Relire* l'est en partie : une étape de relecture se place avant l'acceptation, le
refus, une annulation, une réquisition ou une retenue sur caution
(lots 1, 6 et 16 ; le moment « avant l'émission d'une facture » du lot 23 a été retiré le 2 janvier 2027). Restent non couverts la relecture d'un **message à l'usager** avant son
envoi et celle de la **convention** en tant que telle (elle n'est relue qu'à travers l'étape
d'avant l'acceptation). La question posée à la Ville demeure : ce qui est relu, et à quel moment.

Tant que ces écarts ne sont pas traités, la séparation entre Vie associative, Service des fêtes
et Communication repose sur l'organisation du travail (filtres, agent assigné, vues
enregistrées du planning), pas sur les droits.

### Principe retenu pour traiter ces écarts

La colonne « Évolution à étudier » donne des pistes, pas des décisions : la Ville n'a pas encore
toutes les réponses (qui relit quoi, quel élu vise quelle décision, quel service instruit quel
dossier), et ces réponses changeront avec l'organisation. Les écarts ne seront donc **pas
traités un par un par du code propre à chaque règle**. Ils le seront par un module unique,
**Circuits et services** (§ 9), dans lequel la Ville décrit ses services, ses intervenants et
ses circuits, et les modifie sans intervention technique.

| Écart | Ce que le module apporte |
| --- | --- |
| E1, E6, E7, E11 | Les **services** deviennent des objets de l'application (nom, coordonnées, membres) ; des **règles d'aiguillage** confient chaque dossier, fiche d'usager ou campagne à un service selon l'espace, le type de demandeur et les autres critères du § 9. |
| E2 | Une étape de **relecture** s'ajoute à un circuit, à l'endroit et aux conditions que la Ville choisit ; la **suppléance** d'un service par un autre se déclare avec ses dates. |
| E3, E4 | Une étape d'**avis** ou de **visa** confiée à un élu s'ajoute à n'importe quel circuit, bloquante ou non, sous condition (gratuité hors grille, dérogation, réquisition…) ; l'élu sollicité est celui de la **délégation** concernée et il est notifié. |
| E5 | Le circuit des subventions désigne le **service instructeur** par une règle (association sportive ou non, secteur d'instruction). |
| E8 | Hors module : c'est une règle tarifaire, à confirmer par la Ville. Le module peut en revanche soumettre une gratuité accordée à la main à un visa. |
| E9 | Le droit d'émettre une facture devient une **action d'étape**, réservée au service désigné par le circuit. |
| E10 | Hors module : jeu de démonstration à compléter une fois les services créés. |

---

## 9. Module « Circuits et services »

> **Module à revoir** — Décision du 14 décembre 2026 : **tout le module** Circuits et services
> est à revoir. La cible de cette revue est arrêtée ci-dessous (1er janvier 2027) ; les sections
> qui suivent, à partir de « Objet », décrivent l'existant (vingt-sept lots livrés).

### Cible de la revue : le circuit conduit le dossier de statut en statut

> **Validée le 1er janvier 2027**, avec les quatre questions tranchées en fin de section.

**Constat.** Le module livré n'insère que des contrôles (relecture, avis, visa) à quelques
moments d'un cycle de statuts fixe, le même pour tous les dossiers. L'intention d'origine était
autre, et la section « Ce que le module change » la portait déjà : *la carte de décision, la
frise et les boutons viennent du circuit, plus d'une liste fixe*. C'est cette intention que la
revue réalise.

**Principe.** Un circuit décrit le **parcours** d'un type de dossier : les statuts qu'il
traverse, dans quel ordre, qui fait passer de l'un à l'autre, et sous quels contrôles. Le
dossier avance de pastille en pastille selon son circuit ; deux circuits peuvent faire suivre
deux parcours différents.

**Décisions prises**

| Date | Décision |
| --- | --- |
| 1er janvier 2027 | Le cycle des statuts devient paramétrable par circuit (et non : des contrôles de plus sur un cycle fixe). |
| 1er janvier 2027 | Les statuts viennent d'une **liste commune**, tenue par l'application : un circuit choisit parmi eux, il n'en invente pas. |
| 1er janvier 2027 | Un contrôle en attente ne devient **pas** un statut : une **seconde pastille** le signale (« Visa », en orange) à côté de celle du statut, qui ne change pas ; le nom du contrôle se lit au survol. Vaut pour tout contrôle, présent ou à venir. |

**Ce qu'un circuit décrit**

| Élément | Contenu |
| --- | --- |
| **Statuts traversés** | Ceux de la liste commune que ce parcours emploie. Un circuit peut en omettre (pas de « Signée » pour un service de la Ville, par exemple). |
| **Passages** | D'un statut vers un autre : lesquels sont permis dans ce parcours. Ils se choisissent parmi ceux que l'application sait exécuter. |
| **Qui fait passer** | L'intervenant habilité à chaque passage (service du dossier, responsable, élu d'une délégation, régie, usager, ou l'application elle-même pour un passage automatique). |
| **Contrôles** | Les relectures, avis et visas d'aujourd'hui, attachés à un passage : ils le retiennent tant qu'ils ne sont pas rendus. |
| **Statut de départ** | Celui où naît le dossier (« À traiter », ou « Confirmée » pour un parcours sans validation). |

**Ce qui reste à l'application** — Chaque statut de la liste commune garde un **sens** que le
circuit ne change pas, parce que le reste de l'application s'y fie :

- s'il occupe le créneau au planning, s'il est ferme pour l'usager, s'il est clos ;
- ce qu'il déclenche : convention à signer, émission des factures, confirmation au paiement,
  libération des créneaux au refus et à l'annulation, archivage ;
- son libellé, sa couleur, son texte sur le portail et dans les courriels.

Restent aussi hors du circuit : la vérification de la disponibilité et des conflits, le calcul
des montants, la signature électronique et ses preuves, le paiement en ligne, le journal
d'audit. Un passage que l'application ne sait pas exécuter ne se propose pas.

**Ce que l'on voit**

- **Écran d'un circuit** : le parcours se dessine comme une suite de pastilles reliées, avec
  sous chaque liaison qui fait passer et quels contrôles s'y appliquent.
- **Fiche d'un dossier** : la frise est celle de son circuit ; elle montre le statut en cours et,
  s'il y a lieu, le contrôle qui retient le passage suivant. Les boutons de décision sont les
  passages que le circuit ouvre à la personne connectée.
- **Portail** : l'usager voit le parcours de son dossier, dans les libellés qui lui sont destinés.

**Vocabulaire** — trois mots, un seul sens chacun, à l'écran comme dans la documentation :

| Mot | Sens |
| --- | --- |
| **Statut** | L'état du dossier, que porte la pastille. |
| **Passage** | Le changement d'un statut à un autre. |
| **Contrôle** | Une relecture, un avis ou un visa qui retient un passage (l'actuelle « étape » d'un circuit). |

« Étape » et « jalon » ne désignent plus qu'une position sur la frise.

**Découpage proposé** — chaque lot livré et vérifié séparément, l'application restant
utilisable entre deux :

1. Valider cette section.
2. Décrire le cycle actuel comme un **parcours d'origine**, attaché à tous les circuits : aucun
   changement de comportement, vérifié par les tests existants.
3. Faire lire les passages permis dans le parcours du dossier, et non plus dans une table fixe.
4. Écran d'un circuit : dessiner et modifier le parcours ; rattacher les contrôles aux passages.
5. Fiche d'un dossier et portail : frise et boutons tirés du circuit.
6. Subventions, puis campagnes de créneaux, qui ont chacune leur cycle.
7. Guide, scénarios, vocabulaire.

**Avancement**

- **Lot 2, livré le 1er janvier 2027** — Les règles pures du parcours (`src/lib/parcours-circuit.ts`,
  testées) : le cycle actuel décrit comme parcours d'origine, la lecture d'un parcours propre à
  un circuit (statuts connus et passages que l'application exécute, seulement) et le contrôle de
  sa cohérence (statuts indispensables, aucun statut inatteignable, aucun dossier qui ne
  pourrait finir archivé). La définition d'un circuit peut porter un parcours ; aucun n'en a et
  le serveur ne le lit pas encore : le comportement est inchangé.

- **Lot 3a, livré le 1er janvier 2027** — Le changement de statut d'une réservation ne lit plus
  la liste fixe des transitions mais le **parcours de son dossier** : celui de sa version de
  circuit, le cycle d'origine à défaut (pas de circuit, module Circuits et services éteint, circuit sans
  parcours propre). Aucun circuit n'ayant encore de parcours propre, rien ne change à l'écran ;
  un parcours plus étroit posé sur une version fait bien refuser le passage retiré. Les
  passages que le système impose ne sont pas concernés.

- **Lot 3b, livré le 1er janvier 2027** — Un parcours peut **imposer le statut où naît le
  dossier** (« À traiter » ou « Confirmée »). Ordre de décision : ce que la personne qui saisit
  a choisi (un agent au back-office, une attribution de campagne) ; sinon le départ du
  parcours ; sinon la règle de l'espace. Un contrôle préalable du circuit retient toujours le
  dossier « À traiter ». Le départ est donc facultatif dans un parcours : le cycle d'origine
  n'en impose pas, et un cycle d'origine au départ imposé devient un parcours propre. Un
  parcours né « Confirmée » garde les statuts d'instruction sans qu'un passage y mène.

- **Lot 3c, livré le 1er janvier 2027** — Un parcours **sans « Signée »** se conduit, pour ses
  dossiers, comme si la signature n'était pas suivie : une acceptation confirme d'emblée, et une
  signature reçue malgré tout confirme elle aussi, sans jamais poser un statut que le parcours
  ignore. Un parcours **sans « Complément demandé »** refuse la demande d'informations par un
  message en clair (« Le circuit de ce dossier ne prévoit pas de demande de complément… »), et
  tout statut que le parcours ne traverse pas se dit de même. Les passages que le système
  impose (clôture, réquisition, option échue, acompte réglé) mènent à des statuts obligatoires
  et n'ont pas eu à changer.

- **Lot 3c bis, livré le 1er janvier 2027** — Sur un parcours qui ne fait pas signer, un dossier
  dont l'acompte (ou la totalité, pour qui paie d'avance) est attendu **n'est confirmé qu'à son
  règlement**. Décision du 1er janvier 2027, qui remplace « l'acompte attendu au statut
  Acceptée » : plutôt que de donner deux sens à « Acceptée », l'approbation place le dossier dans
  l'attente de paiement qui existe déjà. En base, c'est le statut `signee`, **sans convention
  signée** (`signedAt` vide) ; à l'écran, rien ne parle de signature : pastille « Paiement
  attendu » (« À régler » au portail), onglet « Paiement attendu », frise sans étape
  « Signature », historique « Acceptée · Sans convention à signer : paiement attendu », courriel
  d'acceptation annonçant la facture. La facture d'acompte et la caution partent à l'approbation ;
  le règlement confirme, l'agent peut aussi confirmer sans attendre ou annuler. Dans un parcours,
  « sans Signée » veut donc dire **sans étape de signature**, non sans attente de paiement. La
  convention est tout de même éditée et rangée au dossier. Restent pour plus tard : renommer
  le statut en base (« attente de paiement »), et les mentions « acompte à la signature » du
  devis, qui ne distinguent pas encore ces parcours.

- **Lot 3d, livré le 1er janvier 2027** — Deux garde-fous. **À la publication**, le parcours
  d'un brouillon passe le contrôle de cohérence (`controlerParcours`) avec les autres
  contrôles du circuit : un parcours où un dossier ne pourrait pas naître, atteindre un statut
  ou finir archivé n'est pas mis en service, et le message dit pourquoi (« Parcours : … »).
  **À la bascule** d'une réservation sur la version en service, son statut doit figurer au
  parcours d'arrivée : un dossier « Complément demandé » n'entre pas dans un parcours qui
  l'ignore (« Attendez la réponse de l'usager, ou remettez le dossier « À traiter ». »).
  L'attente d'un paiement, elle, entre partout. Publier une version ne touche aucun dossier en
  cours, qui garde le parcours de sa version : il n'y a donc rien à vérifier sur eux à ce
  moment-là.

- **Lot 3e, livré le 1er janvier 2027** — Le jeu de démonstration reçoit un circuit au parcours
  réduit, « Terrain multisport · réservation simple » : il reçoit les demandes du terrain
  multisport avant « Équipements sportifs », les confie au Service des sports, sans étape, et
  son parcours n'a ni « Signée » ni « Complément demandé ». Les trois circuits existants gardent
  le cycle complet. Le **scénario 20** (« Un terrain sans convention ») le fait jouer dans ses
  deux versions ; le guide l'explique aux chapitres 2 et 12. Le lot 3 est clos ; le parcours ne
  se règle pas encore à l'écran (lot 4) et la fiche propose encore des gestes que le parcours
  refuse (lot 5).

- **Lot 4, découpage et décision du 1er janvier 2027** — L'écran règle un parcours par **trois
  questions** plutôt que par une grille des passages : le circuit fait-il signer une
  convention ; permet-il de demander un complément ; où naît une demande (règle de l'espace,
  « À traiter », « Confirmée »). Les douze combinaisons couvrent les parcours utiles et sont
  toutes cohérentes ; le format enregistré ne change pas, une grille reste possible plus tard.
  Étapes : **4a** règles pures ; **4b** carte « Parcours » en lecture sur la fiche du circuit ;
  **4c** modification dans le brouillon, avertissement sur « naît Confirmée », parcours indiqué
  par le simulateur ; **4d** guide, scénario 14, captures.

- **Lot 4a, livré le 1er janvier 2027** — `parcoursDeReglages` traduit les trois réponses en
  parcours, `reglagesDeParcours` relit un parcours en réponses et rend `null` pour un parcours
  « personnalisé » (venu d'un import, sans combinaison correspondante), `memeParcours` compare
  deux parcours. Le circuit de démonstration du terrain multisport est désormais écrit par ces
  réglages, sans changement de son contenu. Rien de visible.

- **Lot 4b, livré le 1er janvier 2027** — La fiche d'un circuit de réservation porte une
  section **Parcours**, en lecture : les trois réglages dits en clair (`decrireReglages` :
  Convention, Complément, Naissance), les pastilles des statuts traversés, et « Cycle complet »
  ou « Parcours réduit » ; un parcours importé hors combinaison y est dit « personnalisé ».
  Rien sur les circuits de subvention et de campagne (lot 6). Le logigramme de la fiche ne suit
  pas encore le parcours.

- **Lot 4c, livré le 1er janvier 2027** — La section Parcours a son bouton **Modifier** : une
  page de formulaire (deux interrupteurs, un choix de naissance, un avertissement sur « Toujours
  Confirmée ») enregistre dans le brouillon, comme l'aiguillage. Le cycle d'origine ne
  s'enregistre pas (un circuit sans parcours propre le suit) ; un parcours « personnalisé » est
  remplacé, après mise en garde. Le bandeau du brouillon signale « Parcours modifié (…) » et la
  simulation indique le parcours du circuit retenu (`resumeParcours`). Réservé aux circuits de
  réservation : la page et l'action sont refusées pour les autres.

- **Lot 4d, livré le 1er janvier 2027** — Le scénario 14 reçoit une variante « régler le
  parcours d'un circuit » (lire un parcours réduit, retirer la signature dans un brouillon, lire
  le bandeau et la simulation, abandonner), dans ses deux versions. Le guide et ses captures
  ont été traités avec 4b et 4c. **Le lot 4 est clos.** Restent : la fiche d'un dossier, qui
  propose encore des gestes que le parcours refuse, et le logigramme de la fiche d'un circuit,
  qui ne montre pas le parcours (lot 5) ; les subventions et les campagnes (lot 6).

- **Lot 5, découpage du 1er janvier 2027** — **5a** la fiche d'un dossier ne propose que les
  gestes que son parcours permet ; **5b** la mention « dont acompte à la signature » du devis
  sur un circuit sans signature ; **5c** le logigramme de la fiche d'un circuit montre le
  parcours ; **5d** guide, scénarios, clôture. Le portail est déjà juste depuis 3c bis.

- **Lot 5a, livré le 1er janvier 2027** — La fiche lit le parcours du dossier
  (`permetComplement`). Sur un circuit sans « Complément demandé », la carte de décision ne
  propose plus **J'ai besoin d'informations** : elle invite à écrire dans le fil de discussion,
  et la fenêtre correspondante n'est plus dans la page. Le refus du serveur (3c) reste en
  garde-fou. Les autres boutons de statut de la fiche mènent tous à des statuts obligatoires
  ou à l'attente de paiement, que tout parcours accepte : ils n'ont pas eu à changer. Reste :
  la section « Convention & signature » s'affiche encore sur ces dossiers.

- **Lot 5b, livré le 1er janvier 2027** — Sur un dossier dont le parcours ne fait pas signer,
  la mention sous le total devient « dont acompte à l'acceptation » (ou « payable d'avance, à
  l'acceptation ») : fiche, portail, convention éditée (`mentionAcompte`). La section
  « Convention & signature » de la fiche s'intitule « Convention » et sa ligne Signature dit
  « Non prévue ». Le message d'accord dit « Paiement attendu » que l'agent ait approuvé ou
  demandé la confirmation. Le simulateur de tarif est traité en 5d. Les avenants ne
  concernent pas ces dossiers (voir 5e).

- **Lot 5c, livré le 1er janvier 2027** — Le logigramme d'un circuit de réservation suit son
  parcours (`cycleDe`) : naissance imposée dans la première case, « sans demande de
  complément », « convention éditée sans signature », dernière case « Confirmée · Terminée ».
  Sur la fiche du circuit (brouillon compris) et dans « Circuits en service » de Mes étapes.
  La mention « cycle de fond, non paramétrable » quitte le cycle des réservations ; elle reste
  sur les subventions et les campagnes jusqu'au lot 6.

- **Lot 5d, livré le 1er janvier 2027 (décision du même jour : « précise si certaine »)** — La
  mention d'acompte avant le dépôt. Le devis en direct du formulaire de demande (`/api/devis`)
  passe par le même aiguillage que la création et porte toujours la mention exacte. Le
  simulateur de tarif ne connaît que l'espace, l'origine et, connecté, l'organisation : une
  évaluation à trois réponses (`conditionPossible`, `circuitsPossibles`, `signaturePrevue`)
  réunit les circuits que la demande pourrait recevoir ; la mention dit « à la signature » ou
  « à l'acceptation » s'ils s'accordent, « Acompte : … » sans moment s'ils divergent. Montant,
  matériel, date, public et participants y sont tenus pour inconnus. La relecture de clôture du
  lot devient 5e.

- **Lot 5e, clôture du 1er janvier 2027** — Scénario 20 rejoué de bout en bout (neuf étapes,
  quatre comptes) : conforme. Avenants : un avenant n'est créé que pour une convention signée ;
  un dossier sans convention à signer n'en reçoit donc jamais. Vérifié à l'écran : créneau
  déplacé sur un dossier confirmé du terrain multisport, « La convention a été régénérée »,
  aucun avenant. Guide relu sur le parcours : cohérent. **Le lot 5 est clos.** Points ouverts
  reportés : le statut d'attente de paiement porte en base le nom `signee` ; la page Astuces
  décrit le seul cycle complet ; le courriel d'acceptation et le paiement en ligne n'ont pas
  été relus sur un parcours réduit ; subventions et campagnes (lot 6).

- **Lot 5, points reportés traités le 1er janvier 2027** — Sur un parcours réduit : le courriel
  d'acceptation relu (il annonce l'acompte, sans signature) ; le paiement en ligne essayé au
  simulateur PayFiP (la facture d'acompte réglée confirme le dossier, le verrou retient bien
  une seconde tentative). Corrigé : la pièce s'intitulait « Convention à signer »
  (`intituleConvention`). La page Astuces dit que le cycle affiché est le cycle complet, qu'un
  circuit peut raccourcir. Le nom en base du statut d'attente de paiement
  est traité à part (ci-dessous).

- **Statut « a_regler », livré le 1er janvier 2027 (demande du même jour)** — Le statut
  d'attente de paiement s'appelait `signee` en base. Depuis le lot 3c bis un dossier y entre
  aussi sans avoir rien signé : il devient `a_regler` (migration
  `20270101180000_statut_a_regler` : dossiers, et parcours enregistrés dans les versions de
  circuit). Rien ne change à l'écran : « Paiement attendu », « À régler », « Signée » restent
  les libellés. Un fichier de circuit exporté avant le renommage se relit (`lireParcours`
  traduit l'ancien nom). Ne changent pas : le modèle de courriel `reservation_signee`, la date
  `signedAt`, le nom du PDF « …-signee.pdf ». Les mentions `signee` des entrées antérieures de
  ce chapitre désignent ce statut sous son ancien nom.

- **Lot 6, cadrage du 1er janvier 2027** — Le lot ne porte que sur les **subventions**.
  **Campagnes de créneaux (décision du même jour) : elles restent dans « Circuits et
  services »** pour leurs étapes (le visa avant de prévenir les demandeurs, écart E3), mais
  n'ont pas de parcours à régler : leurs quatre statuts sont tous nécessaires. Subventions,
  constat : le passage par « Avis des élus » est aujourd'hui obligatoire (« En instruction »
  ne mène qu'à « Avis des élus » ou « Refusée ») ; la table des passages vit dans
  `src/modules/subventions/server.ts`, à ramener dans `src/lib`. En attente de décision :
  quels statuts d'une subvention un circuit peut retirer (proposition : « Avis des élus »
  seul). Indication du même jour, donnée sans certitude : les élus **décident et signent**
  pour les subventions, ce qui rend douteux un circuit sans avis. Le lot 6 attend les réponses
  des services : les questions en suspens, celles-ci comprises, sont réunies dans
  `docs/QUESTIONS-AUX-SERVICES.md` (et son PDF).

- **Lot 6, livré le 1er janvier 2027** — Décision : plus d'avis individuel d'un élu dans
  CityRésa (quel élu, au titre de quoi, avec quel risque de conflit d'intérêts ?). Ce que la
  loi impose est la délibération du conseil municipal ; la commission prépare la décision.
  Les entrées antérieures de ce chapitre qui décrivent l'« avis des élus » d'une subvention
  (élus consultés par délégation, échéance et relance de l'avis, moment « À l'avis des élus »)
  décrivent un état **remplacé** par celui-ci :
  - un dossier porte **un avis, celui de la commission** : sens, montant proposé, date de
    séance, observations, reportés par le service instructeur tant que le dossier est au
    statut `avis` (libellé « Avis de la commission ») ; les avis d'élus déjà saisis sont
    supprimés (table `subvention_avis` retirée par la migration) ;
  - le **passage en commission est facultatif par circuit** (section « Parcours » d'un circuit
    de subvention, `commission: false` dans sa définition) : sans lui, « En instruction »
    mène au vote. Sans circuit, le dossier y passe. Table des passages et jalons dans
    `src/lib/subventions.ts` ;
  - le **vote porte la délibération** : date de la séance obligatoire, numéro, PDF joint
    (document de nature `deliberation`) ; elle se complète après le vote, figure dans le
    courriel de décision, sur le portail et dans l'export ;
  - le vote exige l'avis de la commission quand le dossier lui a été soumis ; il est vérifié
    avant de solliciter une étape du circuit ;
  - le moment d'insertion « À l'avis des élus » disparaît : un circuit de subvention insère
    ses étapes **avant le vote** et **avant le versement** ; la relance des avis en retard
    et le tableau « Avis sur une subvention » de « Mes étapes » disparaissent avec lui ;
  - le rôle **Élu** passe en **lecture** sur les subventions (il ne fige donc plus la
    valorisation) ; il répond toujours aux visas que les circuits lui adressent.
  Reste hors du lot : la convention d'objectifs au-delà de 23 000 € et son signataire
  (question B5).

- **Lot 7, livré le 2 janvier 2027** — Vocabulaire. À l'écran, dans les notifications, les
  courriels, le guide et les scénarios, une relecture, un avis ou un visa de circuit s'appelle
  un **contrôle** : « Mes contrôles », « Contrôles du circuit », « Ajouter le contrôle »,
  « Contrôle en retard relancé », modèles « Contrôle de circuit demandé » et « … en retard ».
  **Étape** ne désigne plus qu'une position sur la frise (et, dans les scénarios, une action
  numérotée). Ne changent pas : les adresses (`/etapes`, `/circuits-et-services/circuits/…/etape`), les
  clés des modèles de courriel (`etape_demandee`, `etape_relance`) et leur variable
  `{{etape}}`, la tâche `relances_etapes`, les tables et les identifiants du code. Une
  migration reprend les textes déjà enregistrés. Les sections antérieures de ce chapitre
  (« Objet » et lots livrés) gardent le mot « étape » de leur époque : lire « contrôle ».

- **Seconde pastille réduite à son icône, le 2 janvier 2027** — La pastille qui suit celle du
  statut (complément demandé, en bleu ; contrôle attendu, en orange) ne porte plus de texte :
  la bulle à point d'interrogation seule pour un complément, l'icône de la nature du contrôle
  (tampon d'un visa, bulle d'un avis, œil d'une relecture) pour un contrôle attendu. Le mot
  (« Complément », « Visa ») reste lu par les lecteurs d'écran, le détail à l'infobulle.
- **Fiche d'un circuit fusionnée, le 2 janvier 2027** — La fiche montrait les mêmes réglages deux fois : en sections (aiguillage, parcours, contrôles) et en logigramme. Elle n'a plus qu'un dessin, le parcours du dossier, qui se règle sur place : bouton de l'aiguillage dans sa case, réglages du parcours dits dans la case de statut qu'ils touchent, flèches, crayon et corbeille sur chaque contrôle, et un bouton d'ajout avant et après la décision, qui ouvre le formulaire avec le moment déjà choisi. Les flèches déplacent un contrôle parmi ceux du même endroit du parcours (`deplacerEtape`, `src/lib/circuits.ts`). L'onglet « Circuits en service » garde le même dessin, sans boutons.
- **Parcours déplié, le 2 janvier 2027** — Le logigramme résumait le cycle en trois cases. Il dessine désormais une case par étape de la frise d'un dossier (`casesDe`, `src/lib/circuits.ts`, d'après `etapesFrise` et `jalonsSubvention`), chacune avec ses statuts en pastilles et les sorties possibles (Refusée, Annulée) ; il suit le parcours du circuit (sans convention à signer, « Signature » laisse place à « Acceptation » ; sans commission, pas de case « Commission »). Vaut pour la fiche d'un circuit et pour l'onglet « Circuits en service ».
- **Acteur et détour, le 2 janvier 2027** — Deux emprunts au diagramme d'activité UML, sans adopter la norme (ni BPMN : l'écran sert à régler, et les circuits suivent tous la même frise). La case d'un contrôle porte en tête une étiquette qui dit qui répond ; un contrôle sous condition est dessiné en retrait, sa condition en garde (« Seulement si : … »), l'axe du parcours continuant à sa gauche, alors qu'un contrôle demandé pour tous les dossiers reste dans l'axe.
- **Diagramme d'activité à la place de la liste, le 2 janvier 2027** — Sur demande, la fiche d'un circuit et l'onglet « Circuits en service » dessinent le parcours en diagramme d'activité UML, et non plus en liste de cases : trois couloirs (le demandeur, le service du circuit, les contrôles), un nœud de départ, des actions portant les statuts du dossier, des losanges de décision aux sorties gardées (« [refus] », « [acompte dû] », « [sans validation] », « [sinon] »), des nœuds de fin. Les contrôles sont dans le couloir de droite : sur le chemin s'ils valent pour tous les dossiers, en sortie de losange sinon (annulation, réquisition, retenue, facture, ou condition). Le dessin est calculé à partir de la définition (`src/lib/diagramme-circuit.ts`, règle pure testée : aucune case n'en recouvre une autre) : il suit la naissance, le complément, la convention à signer et le passage en commission du circuit. Les boutons de réglage restent sur le dessin (aiguillage, crayon, flèches et corbeille de chaque contrôle) ; les deux boutons d'ajout d'un contrôle passent au-dessus. La règle `casesDe` de la liste est retirée. Le même jour, le couloir de droite, d'abord intitulé « Qui contrôle », devient « Contrôles » et ne se dessine que si le circuit a au moins un contrôle : vide, il ne disait rien ; la fin « Refusée » se pose alors dans le couloir du service.
- **Logigramme classique, le 2 janvier 2027** — Le diagramme d'activité, essayé le jour même, est abandonné sur demande au profit du logigramme classique (ISO 5807), plus lisible sans connaître UML : une seule colonne entre deux bornes « Début » et « Fin », un rectangle par action (qui la fait en tête, les statuts du dossier en pastilles), un losange par question dont on sort par « oui » ou « non » (« L'espace demande une validation ? », « Demande acceptée ? », « Acompte dû ? », « Subvention votée ? »). Plus de couloirs ni de gardes entre crochets. Ce qui ne vaut que dans un cas se dessine à droite du losange et rejoint la colonne : l'acompte, la fin « Refusée » et les contrôles qui la précèdent, et tout contrôle déclenché par un acte (« Retenue sur caution ? », « Facture à émettre ? », « Réquisition ? », « Annulation par la Ville ? ») ou réservé par une condition (« Condition remplie ? ») ; un contrôle pour tous les dossiers est dans la colonne. Le calcul reste dans `src/lib/diagramme-circuit.ts`.
- **Réglages du parcours dans le logigramme, le 2 janvier 2027** — Sur demande, Naissance, Complément et Convention ne sont plus des lignes de la case Aiguillage (qui garde la règle, l'ordre d'examen et le service) : ils se lisent dans le dessin, là où ils agissent. Naissance : le losange « L'espace demande une validation ? », qui porte lui-même le crayon (la note « Selon le réglage de chaque espace », d'abord posée à sa droite, est retirée sur demande) ou, naissance imposée, une note à côté du dépôt. Complément : une boucle « Demande complète ? » dont le « non » mène à « Compléter la demande » (usager, statut « Complément demandé ») et revient à l'instruction ; sans complément, une note. Convention : la case « Signer la convention », ou le texte « Convention éditée sans signature » sur l'acceptation. Subvention : la case de l'avis de la commission, ou une note. Sur la fiche, chacun porte un crayon vers « Modifier le parcours ».
- **Ajouter et retirer sur le logigramme, le 2 janvier 2027** — Sur demande de pouvoir modifier, supprimer ou ajouter chaque élément du dessin. Retenu : (1) à côté du crayon d'un réglage du parcours, une corbeille le retire d'un clic (boucle du complément, signature de la convention, avis de la commission) et, là où il est retiré, un « + » le remet (action `parcours-bascule` de la route du circuit, règle `basculerReglage`) ; la naissance, à trois valeurs, reste au crayon ; (2) les deux boutons « Ajouter un contrôle » du haut laissent place à des ronds « + » posés sur les flèches, un par endroit où un contrôle s'insère (avant la décision, avant un refus, après la décision), le moment déjà choisi ; (3) « oui » en vert, « non » en rouge. Écarté : supprimer ou insérer librement les actions du cycle (déposer, instruire, accepter, confirmer, clôturer), dont dépendent planning, factures, courriels et portail ; ce serait un moteur de workflow libre, à ouvrir à part s'il est voulu.
- **Le module s'appelle « Circuits et services », le 2 janvier 2027** — « Processus et circuits » disait deux fois la même chose et ne nommait rien de ce que l'écran contient ; « Workflows », envisagé, est un anglicisme. Le nouveau titre reprend les onglets de la page (Circuits, Services, Délégations des élus). Sont renommés : l'entrée du menu Administration, le titre et le fil d'Ariane des pages, la catégorie de permission et celle du journal d'audit, la tâche planifiée de relance, les aides des modèles de courriel, et les adresses, de `/processus` à `/circuits-et-services` (les anciennes ne répondent plus). Restent inchangés, comme identifiants : la clé de module `processus`, le dossier `src/modules/processus`, le script `prisma/seed-processus.ts` et le nom des captures du guide (`processus-*.webp`). Ce document dit désormais « Circuits et services » partout, y compris dans ses entrées antérieures à cette date.
- **Un complément peut toujours être demandé, le 2 janvier 2027** — Sur décision : aucun cas ne justifie d'empêcher un agent de demander un complément à l'usager. Le réglage « Permettre de demander un complément à l'usager » (lot 4, parcours réduit) est retiré : « Signée » reste le seul statut qu'un circuit peut omettre. L'interrupteur quitte « Modifier le parcours » ; sur le logigramme, la boucle « Demande complète ? » est de tout circuit, sans crayon ni corbeille. Un parcours enregistré ou importé sans « Complément demandé » le retrouve à la lecture (`avecComplement`, appliqué par `lireParcours` et `parcoursEffectif`), sans migration : les versions publiées et archivées ne sont pas réécrites. Un parcours qui l'omettrait est désormais refusé à la publication. Le lien « J'ai besoin d'informations » figure donc sur tous les dossiers ; les messages de refus propres à un parcours sans complément restent dans le code mais ne peuvent plus se produire.
- **La convention se règle sur le logigramme, le 2 janvier 2027** — L'interrupteur « Faire signer une convention » du formulaire doublait la corbeille et le « + » du dessin : il est retiré. Le formulaire ne garde que la naissance d'une demande, seul réglage à trois réponses ; la page s'appelle « Naissance d'une demande » (adresse `/circuits-et-services/circuits/[id]/naissance`, action `naissance` ; l'ancienne adresse `/parcours` et l'action `parcours` n'existent plus). Elle conserve la signature en place ; sur un parcours « personnalisé », elle repart du cycle complet. Pour une subvention, le formulaire ne portait que l'interrupteur « Passer par la commission », lui aussi sur le dessin : la page disparaît pour ce type de circuit. Les cases réglables ne portent plus de crayon, seulement la corbeille ou le « + », dont l'info-bulle dit ce que le retrait entraîne ; le crayon reste sur le losange de naissance.
- **Plus de visa avant une facture, le 2 janvier 2027** — Information de la Ville : il n'y a jamais de visa avant l'émission d'une facture. Le moment « avant l'émission d'une facture » (lot 23) est retiré : un circuit de réservation n'admet plus que cinq moments. L'émission à la main (`Facturer l'acompte`, le solde, la caution) ne consulte plus le circuit, et les factures d'office (signature, confirmation, solde planifié) ne sont plus retenues (`factureRetenue` supprimée ; plus d'entrée « Facture en attente » à l'historique). Le contrôle de démonstration « Visa facturation » (à partir de 1 000 €) quitte le circuit « Salles · particuliers et entreprises ». La migration `20270102150000_retrait_visa_facturation` retire ces contrôles de toutes les versions enregistrées et supprime les contrôles de dossier qu'ils avaient ouverts ; à la lecture et à l'import, un contrôle de ce moment est écarté (`MOMENTS_RETIRES`) au lieu d'être rangé avant l'acceptation. Scénarios 3, 14 (partie M, reportée sur « Visa retenue caution ») et 16 (partie F) réécrits ; question A8 aux services mise à jour.

#### Workflow libre : un circuit décrit ses propres statuts (décidé le 2 janvier 2027)

**Décision** — La Ville veut un éditeur de workflow libre : un circuit doit pouvoir créer de
vrais statuts nouveaux (pastille, boutons, courriels, place dans les listes), des passages et
des losanges, et non plus seulement restreindre le cycle de l'application. Les circuits
existants sont repris et convertis.

**Principes retenus**

- Un statut est libre (clé, nom, couleur, aide) mais appartient à une **famille**, parmi les
  huit que l'application sait traiter, une par statut principal du socle : en instruction
  (`a_traiter`), acceptée, paiement attendu (`a_regler`), confirmée, terminée, refusée,
  annulée, archivée. C'est la famille qui dira au reste de l'application si le créneau est
  occupé, si l'on peut facturer, si le dossier est clos.
- Un statut est **principal** (sa pastille, un jalon possible sur la frise) ou d'**attente** :
  rattaché à un statut principal de sa famille, il s'affiche en seconde pastille, sans jalon,
  et dit qui est attendu (l'usager, un service, un tiers). « Complément demandé » est la
  première attente.
- Un **contrôle** (relecture, avis, visa) reste ce qu'il est : il se pose avant un passage.
- La frise d'un dossier se construira à partir de son circuit : deux circuits, deux frises.
- Vocabulaire : « statut », « passage », « contrôle », « étape » gardent leur sens ; s'ajoutent
  « famille » et « attente ».

**Découpage**

| Lot | Contenu | Visible à l'écran |
| --- | --- | --- |
| 1 | Le modèle : un circuit décrit ses statuts, ses passages et sa naissance ; conversion des circuits existants | Non |
| 2 | Le dossier lit ses boutons, ses passages et sa frise dans le circuit ; les effets (convention, facture, libération des créneaux) suivent la famille d'arrivée | Non |
| 3 | Le reste de l'application raisonne par famille : listes, filtres, planning, paiements, statistiques, tâches | Non |
| 4 | L'éditeur, sur le logigramme : ajouter, renommer, supprimer un statut, un passage, un losange ; contrôle de cohérence | Oui |
| 5 | Portail de l'usager, frise et courriels des statuts créés | Oui |
| 6 | Subventions et campagnes de créneaux | Oui |

**Lot 1, livré le 2 janvier 2027** — Règles pures dans `src/lib/workflow.ts` : le type
`Workflow` (`naissance` : où naît une demande sur un espace qui demande une validation, et
sur les autres ; `statuts` ; `passages`), les huit `FAMILLES`, les neuf `STATUTS_SOCLE`,
`lireWorkflow` (écarte l'illisible), `controlerWorkflow` (un statut qui clôt, une naissance en
instruction ou confirmée, chaque statut atteignable et pouvant finir archivé, une attente
tenue à son statut principal par un aller et un retour, rien ne part d'un statut archivé).
La définition d'un circuit de réservation s'enregistre désormais avec sa clé `workflow`, à la
place de `parcours` (`ecrireDefinition` : brouillon, reprise d'une version, nouveau circuit,
amorçage, jeu de démonstration, fichier d'export) ; même le Circuit standard décrit ses neuf
statuts et ses vingt-deux passages. La migration `20270102180000_workflow_circuits` convertit
toutes les versions enregistrées ; elle a été comparée à la conversion TypeScript sur les
versions de la base et sur quatorze cas fabriqués (parcours d'avant janvier 2027 sans
complément, clé `signee`, départ impossible), sans écart.

Limite voulue du lot 1 : le moteur exécute encore le `Parcours`, que `lireDefinition` tire du
workflow (`parcoursDeWorkflow`). Un workflow qui emploie un statut hors du socle se lit et se
contrôle, mais ne s'exécute pas : son import est refusé (« … que cette version de CityRésa ne
sait pas encore exécuter »). Un fichier d'export d'avant le lot (clé `parcours`) s'importe
toujours. Rien ne change à l'écran.

**Lot 2, première partie, livrée le 2 janvier 2027** — Le moteur de changement de statut
(`changerStatut`, `src/server/reservations.ts`) lit le workflow du dossier
(`workflowDuDossier`) : le passage demandé y est cherché, et ce qu'il déclenche dépend de la
**famille** du statut d'arrivée, non de son nom (décision et date, motif de refus ou
d'annulation, créneaux libérés, option levée, caution attendue, frais d'annulation, affectation
du personnel, convention, factures, courriels). Le message d'une demande de complément part
pour toute attente de l'usager. Règles pures ajoutées à `src/lib/workflow.ts` :
`statutDe`, `familleDe`, `principalDe`, `passagesDe`, `passagesOuverts`,
`faitSigner`, `statutDeFamille`, `statutEffectif`, `refusDePassage` ; un test
vérifie qu'elles décident comme l'ancien parcours pour chaque réglage, chaque statut, avec et
sans signature, avec et sans acompte. Un statut du socle que le circuit ne décrit pas
(l'attente d'un paiement sur un circuit sans signature) se lit dans le socle. La clé d'un
statut tient en seize caractères, largeur de la colonne `status`.

**Lot 2, seconde partie, livrée le 2 janvier 2027** — La route de décision
(`src/modules/reservations/routes.ts`) lit le statut demandé dans le workflow du dossier : le
motif exigé d'un refus ou d'une annulation, le message d'une attente de l'usager, les contrôles
du circuit avant l'acceptation, le refus ou l'annulation, et le message rendu à l'agent suivent
la **famille**. La **frise** se construit à partir du circuit (`cheminPrincipal`,
`jalonsDe`) : les jalons du socle, plus celui de chaque statut principal que le circuit a
créé sur son chemin principal, à sa place ; une attente se lit au jalon de son statut
principal ; une branche n'a de jalon que pour le dossier qui s'y trouve. La **carte de
décision** de la fiche reçoit le workflow : depuis un statut du socle, un bouton à son nom pour
chaque passage ouvert vers un statut créé (`passagesCrees`) ; sur un statut créé, son nom,
son explication et un bouton par passage ouvert. Un tel bouton garde les options et le matériel
du dossier (`garder_choix`). Un test vérifie que la frise est celle d'avant pour tout
circuit aux statuts du socle.

Limites connues, à lever avec l'éditeur (lot 4), faute de circuit à statuts créés pour les
essayer à l'écran : les cartes des statuts du socle montrent encore leurs boutons habituels sans
regarder si le circuit a retiré le passage (le moteur le refuse alors avec un message clair) ;
depuis un statut créé, refuser, annuler ou demander un complément n'ont pas encore de bouton
dans la carte ; la pastille d'un statut créé s'écrit sans couleur ni infobulle (lot 5). Le
workflow du dossier est encore celui que décrit son parcours : il se lira tel qu'enregistré quand l'éditeur (lot 4) permettra de l'essayer.

**Lot 3, livré le 2 janvier 2027** — Le reste de l'application raisonne par **famille**.
Le dossier porte une colonne `famille` (migration `20270102210000_famille_reservation`),
l'un des huit statuts principaux du socle ; « Complément demandé » s'y range avec « À traiter ».
Un déclencheur de la base la tient pour tout statut du socle, quelle que soit l'écriture
(moteur, tâche d'archivage, chargement de démonstration) ; pour un statut créé par un circuit,
`changerStatut` la donne. Les requêtes filtrent sur elle : disponibilité et conflits de
créneaux, planning, planning du matériel, occupation d'un espace, onglets et compteurs de la
liste, tableau de bord, alertes, compteurs du menu, tâches planifiées (clôture, archivage,
options, relances, récapitulatifs), agenda ICS, éditions, personnel et affectation,
valorisation, facturation du solde, RGPD. Les règles qui lisent un dossier chargé passent par
`statutSocle` (`src/lib/constantes.ts`) : le statut s'il est du socle, sinon sa famille ;
ainsi la caution, les frais d'annulation, les options, la facturation, la signature, les
statistiques, la fiche, les listes et le portail traitent un statut créé comme ceux de sa
famille. Ensembles ajoutés : `FAMILLES_OCCUPANTES`, `FAMILLES_PLANNING`, `FAMILLES_OPTION`.

Restent au nom du statut, à dessein : le libellé et la pastille (lot 5), les textes du suivi de
l'usager sur le portail (lot 5), le compteur des compléments en attente (`en_traitement`),
les subventions et les campagnes (lot 6). Un circuit ne peut toujours pas enregistrer de statut
créé : l'éditeur (lot 4) lèvera ce verrou.

- **Pastille du contrôle attendu, livrée le 1er janvier 2027** — Dans le back-office, la
  pastille du statut d'une réservation est suivie d'une seconde tant qu'un contrôle ouvert la
  retient : sa nature (« Visa », « Avis », « Relecture »), en orange, suivie d'une
  bulle à point d'interrogation qui dit « demandé » ; plusieurs contrôles : la nature du premier ouvert et « +n ». L'infobulle
  dit pour chacun le contrôle, le jour de la demande et la personne attendue. Le portail
  n'est pas concerné.

- **« Complément demandé » en seconde pastille, livré le 1er janvier 2027** — Même forme pour
  l'attente de l'usager : l'agent lit « À traiter » puis, en bleu soutenu, « Complément » (au survol : demandé à
  l'usager, et quand). Affichage
  seulement : le statut reste le même en base (passages, portail, historique, statistiques).

**Questions tranchées le 1er janvier 2027**

| Question | Réponse |
| --- | --- |
| Quels statuts un circuit peut-il omettre ? | « Complément demandé » et « Signée », et eux seuls. « À traiter », « Acceptée », « Confirmée », « Terminée », « Refusée », « Annulée » et « Archivée » figurent dans tout parcours. Confirmé le 1er janvier 2027. |
| Les visas (gratuité, refus, retenue de caution, facturation…) deviennent-ils des statuts ? | Non : ils restent des **contrôles**, que chaque circuit ajoute, modifie ou supprime dans son écran, sans toucher à l'application. Confirmé le 1er janvier 2027. |
| Faut-il ajouter des statuts à la liste commune ? | Non : les neuf statuts actuels. |
| « Qui fait passer » remplace-t-il les droits par rôle et le périmètre d'espaces ? | Non, il s'y **ajoute** : pour décider, il faut le droit, le périmètre **et** être l'intervenant que le circuit désigne. |
| Un dossier en cours garde-t-il le parcours de sa version de circuit ? | Oui, jusqu'à sa clôture, comme pour les contrôles. |
| Sans « Signée » dans le parcours, où un dossier payant attend-il son acompte ? | Dans l'**attente de paiement** qui existe déjà, affichée « Paiement attendu » : l'approbation l'y place sans signature, le règlement de l'acompte le confirme. En base, c'est le statut `signee` sans convention signée. Décision du 1er janvier 2027 (voie B), qui remplace l'attente au statut « Acceptée », envisagée d'abord et écartée pour ne pas donner deux sens à ce statut. |
| Le départ imposé par un parcours s'impose-t-il à l'agent qui saisit ? | Non : le statut initial que choisit un agent l'emporte, comme celui d'une attribution de campagne. Le départ du parcours ne vaut que pour les demandes dont personne n'a choisi le statut (portail). Confirmé le 1er janvier 2027. |

**Découpage du lot 3** (le serveur lit les passages dans le parcours du dossier), arrêté le
1er janvier 2027 ; un commit par étape :

| Étape | Contenu | Effet visible |
| --- | --- | --- |
| 3a | Le serveur charge le parcours de la version de circuit du dossier et l'interroge à la place de la liste fixe des transitions. | Aucun : tous les circuits ont le parcours d'origine. |
| 3b | Statut de départ : le parcours peut l'imposer (« À traiter » ou « Confirmée ») aux demandes dont personne n'a choisi le statut ; à défaut, la règle de l'espace. | Aucun tant qu'aucun circuit ne le fixe. |
| 3c | Passages automatiques : sans « Signée », une signature mène à « Confirmée » ; sans « Complément demandé », la demande d'informations est refusée. | Sur un circuit au parcours réduit. |
| 3c bis | Acompte attendu sans signature : l'approbation place le dossier dans l'attente de paiement existante (statut `signee` sans convention signée), le règlement confirme ; pastille « Paiement attendu », onglet, frise sans « Signature », facture d'acompte, textes. | Sur un circuit au parcours réduit. |
| 3d | Garde-fous : publication refusée si le parcours est incohérent ; bascule d'un dossier vers une nouvelle version refusée si son statut n'y existe plus. | Messages à la publication. |
| 3e | Un circuit de démonstration au parcours réduit, un scénario qui le déroule. | Scénario jouable. |

Restent acquis pendant le lot 3 : le statut « Signée » n'existe que si le module de signature
est actif **et** si le parcours le contient ; les passages que le système impose (clôture après
l'événement, réquisition, libération d'une option) mènent à des statuts obligatoires et
s'imposent donc à tout parcours. L'écran qui dessine un parcours (lot 4) et les boutons de la
fiche (lot 5) ne sont pas de ce lot : d'ici là, un parcours réduit ne se crée que par import ou
par le jeu de démonstration, et la fiche peut proposer un geste que le serveur refuse.

### Objet

Permettre à la Ville de **décrire, consulter et modifier elle-même** la façon dont un dossier
circule : quels services existent, qui intervient, dans quel ordre, à quelles conditions, avec
quels délais et quels effets. Les règles d'organisation sortent du code : elles deviennent des
données, saisies dans un écran d'administration, versionnées et tracées.

Le module répond à deux contraintes : la Ville **ne connaît pas encore** toutes ses règles, et
celles qu'elle connaît **évolueront** (réorganisation de services, nouvelle délégation, nouvelle
exigence de contrôle).

### Ce que l'on décrit

| Objet | Contenu |
| --- | --- |
| **Service** | Nom, courriel, téléphone, responsable, membres (comptes du back-office), service suppléant. Un agent peut appartenir à plusieurs services. Remplace à terme le secteur (Salles / Sports), qui en devient un cas particulier. |
| **Intervenant** | La qualité au titre de laquelle on agit dans un circuit : service instructeur, service relecteur, responsable de service, élu de délégation, régie ou finances, administrateur, usager demandeur. Un intervenant se résout en personnes au moment où l'étape s'ouvre. |
| **Délégation** | Le domaine d'un élu (sports, vie associative, fêtes et cérémonies, culture…), avec ses dates et son suppléant. |
| **Circuit** | La suite d'étapes que suit un type d'objet : réservation, vœu de campagne, demande de subvention, fiche d'usager à valider, retenue sur caution, annulation. Plusieurs circuits peuvent exister pour un même type d'objet. |
| **Étape** | Voir ci-dessous. |
| **Règle d'aiguillage** | La condition qui choisit le circuit et le service d'un dossier à sa création. |

### Une étape

Chaque étape d'un circuit porte :

- un **libellé pour les agents** et un **libellé pour l'usager** (ou « invisible de l'usager ») ;
- une **nature**, prise dans une liste fermée : instruction, demande d'informations, relecture,
  avis (consultatif), visa (bloquant), décision, signature de l'usager, paiement, information ;
- l'**intervenant** attendu, et la règle de réunion quand ils sont plusieurs : un seul suffit,
  tous, ou majorité ;
- les **issues** possibles (valider, refuser, renvoyer à une étape précédente, demander un
  complément) et, pour chacune, l'étape suivante et les mentions exigées (motif, fondement,
  montant) ;
- une **condition d'application** : l'étape ne s'ouvre que si elle est vraie (voir les critères) ;
- un **délai** indicatif, une relance, et ce qui se passe à l'échéance : rien, alerte au
  responsable, passage d'office à l'étape suivante, ou transmission au suppléant ;
- les **effets** déclenchés à l'entrée et à la sortie : notification, courriel (modèle au choix),
  document généré, mise en copie d'un service, action ouverte (émettre une facture, épingler du
  personnel de service).

### Critères d'aiguillage et de condition

Les règles s'écrivent à partir d'une liste fermée de critères, combinés par « et » / « ou »,
sans programmation :

- l'**espace**, son site, sa nature, son secteur ;
- le **demandeur** : type (association, entreprise, particulier, service interne, autre
  collectivité), profil tarifaire, commune ou extérieur, association sportive, conventionnée,
  fiche validée ou non ;
- le **dossier** : montant, gratuité de grille ou accordée à la main, dérogation au délai ou à
  l'horizon, récurrence, nombre de participants, événement ouvert au public, origine (portail ou
  back-office), matériel demandé, caution ;
- pour une **subvention** : type, montant demandé, première demande ou renouvellement, secteur
  d'instruction ;
- le **calendrier** : délai restant avant l'événement, période de campagne.

Les règles d'aiguillage sont ordonnées : la première qui s'applique l'emporte, et un circuit par
défaut reçoit ce qu'aucune règle ne prend.

### Exemples à savoir exprimer

Ces exemples ne sont pas des décisions : ils servent à vérifier que le module sait dire ce que
la Ville pourra vouloir.

- Une demande de salle déposée par une **association** va à la Vie associative ; par un
  **particulier** ou une **entreprise**, à la Communication ; une demande d'équipement sportif,
  au Service des sports.
- Avant l'envoi de l'acceptation, une étape de **relecture** par la Communication si l'événement
  est ouvert au public.
- Un **visa de l'élu** de la délégation si la gratuité est accordée hors grille, ou si l'agent
  passe outre le délai de réservation.
- L'**avis des élus** sur une subvention demandé aux seuls élus de la délégation du secteur
  d'instruction, avec relance au bout de dix jours.
- Du 1er au 15 août, la Communication **supplée** la Vie associative : ses agents reçoivent
  les étapes et les notifications du service remplacé.
- Une demande de subvention d'une **association sportive** est instruite par le Service des
  sports, les autres par la Vie associative.

### Écran et cycle de vie d'un circuit

- **Éditeur** : la liste des étapes d'un circuit, dans l'ordre, chacune ouvrant sa fiche ; ajout,
  suppression, déplacement, duplication d'un circuit entier.
- **Logigramme** : chaque circuit est aussi présenté en diagramme (étapes, issues, conditions,
  intervenants), consultable par tous les agents et imprimable. C'est la référence commune de
  « qui fait quoi » ; le guide utilisateur y renvoie.
- **Brouillon, simulation, publication** : un circuit se modifie en brouillon ; la **simulation**
  prend un dossier existant ou fictif et montre le circuit retenu, les étapes qui s'ouvriraient,
  les personnes sollicitées et les courriels envoyés, sans rien enregistrer ; la **publication**
  le met en service à une date donnée.
- **Versions** : chaque publication crée une version. Un dossier en cours termine son parcours
  sur la version avec laquelle il a commencé, sauf bascule décidée par l'administrateur, tracée
  dans l'historique du dossier.
- **Contrôles avant publication** : pas d'étape sans intervenant, pas d'intervenant sans
  personne, pas d'impasse ni de boucle sans sortie, un circuit par défaut par type d'objet, un
  modèle de courriel existant pour chaque envoi.
- **Traçabilité** : auteur et date de chaque modification (journal d'audit), comparaison de deux
  versions, export et import d'un circuit (fichier), retour à une version antérieure.
- **Droits** : une catégorie de permission « Circuits et services » (lecture pour consulter les logigrammes,
  écriture pour modifier, réservée par défaut à l'administrateur).

### Ce que le module change dans le reste de l'application

- **Fiche d'un dossier** : la carte de décision, la frise et les boutons viennent de l'étape en
  cours du circuit, plus d'une liste fixe ; seul l'intervenant attendu voit les boutons.
- **Tableau de bord, compteurs, notifications** : « mes étapes en attente », par personne et par
  service, avec les étapes en retard.
- **Portail** : l'usager voit les étapes que le circuit lui rend visibles, avec leur libellé.
- **Historique** : chaque étape ouverte, chaque issue, son auteur, son motif et le temps passé.
- **Statistiques** : délai de traitement par étape et par service.

### Ce qui reste fixe (socle)

Le module règle l'**organisation**, pas les règles qui garantissent la cohérence des données.
Restent dans le code, hors de portée du paramétrage :

- les **états de fond** d'un dossier, auxquels chaque étape d'un circuit se rattache : en cours
  d'étude, acquis, clos (terminé, refusé, annulé, archivé). C'est ce rattachement qui dit si le
  créneau est occupé, à couvrir par le personnel de service, facturable, pris en compte dans la
  valorisation ;
- la vérification de la disponibilité, des horaires et des conflits ;
- le calcul des montants, l'absence de facture sur une mise à disposition gratuite, la
  numérotation ;
- la signature électronique et ses preuves, la protection des données, le journal d'audit.

### Mise en place

1. À la livraison, le module contient un **Circuit standard** sans service ni étape, qui
   reproduit le fonctionnement antérieur : rien ne change pour les utilisateurs tant que la
   Ville ne modifie rien.
2. La Ville crée ses services, ses délégations, puis fait évoluer les circuits à son rythme, en
   s'appuyant sur les constats des scénarios (`docs/SCENARIOS.md`).
3. Les règles encore inconnues (ce que relit la Communication, les décisions soumises aux élus)
   se saisissent quand elles sont arrêtées, et se corrigent ensuite sans développement.

### État d'avancement

**Lot 1, livré** — sur les demandes de réservation :

- **services** (membres, responsable, suppléance datée) et **délégations** des élus (titulaire,
  suppléant) ;
- **circuits** versionnés : brouillon, contrôles de cohérence, publication, reprise d'une
  version archivée, comparaison avec la version en service ; les dossiers en cours gardent
  leur version ;
- **aiguillage** à la création d'une demande : circuits examinés dans l'ordre, circuit par
  défaut, service inscrit sur le dossier ;
- **étapes avant l'acceptation** : relecture, avis, visa ; intervenant (un service, le service
  du dossier, son responsable, l'élu d'une délégation, un rôle) ; condition sur dix-sept
  critères ; délai indicatif ; libellé destiné à l'usager ;
- **verrou** : une relecture ou un visa applicable retient l'acceptation, y compris pour un
  dossier créé directement accepté ; l'étape est demandée d'office et les personnes attendues
  sont notifiées ;
- **« Mes étapes »** pour tous les agents (compteur au menu, réponse sans droit d'écriture sur
  les réservations, accès au dossier hors périmètre), carte **Circuit** sur la fiche d'un
  dossier, historique de chaque demande et de chaque réponse ;
- **logigramme** de chaque circuit, consultable par tous les agents ; **simulation** sur un
  dossier, brouillons compris ;
- à l'installation, un **Circuit standard** sans service ni étape : rien ne change tant que la
  Ville ne décrit rien.

Écarts du § 8 traités par ce lot : E2 (relecture, suppléance datée), E3 (visa ou avis d'un élu
sur une réservation), E4 pour les réservations (délégation, notification de l'élu), E7 en
partie (les services existent et figurent sur le dossier).

**Lot 2, livré** — droits par service, sur les réservations :

- une personne **agit pour un service** si elle en est membre ou responsable, ou si elle est
  du service qui le supplée pendant la période (`src/lib/services.ts`) ;
- **décider** sur un dossier confié à un service (statut, créneaux, convention, caution) et
  **facturer ou encaisser** ses factures reviennent aux personnes de ce service et aux
  administrateurs ; ce droit s'ajoute au rôle et au périmètre d'espaces ;
- un agent sans service garde la vue d'ensemble sans décider, mais encaisse pour tous (régie,
  finances) ;
- **consulter** un dossier et **écrire dans son fil** restent ouverts à tout le périmètre
  d'espaces : deux services qui partagent une salle voient l'occupation l'un de l'autre ;
- la **file de travail** (compteur du menu, « à traiter » du tableau de bord, filtre par
  défaut de la liste) se limite aux services de l'agent et aux dossiers sans service ; la
  liste gagne un filtre par service ;
- les **notifications** d'un dossier (nouvelle demande, message, annulation) vont aux
  personnes de son service ;
- un agent ne crée pas directement acceptée une demande qui revient à un autre service.

Écarts traités : **E1** (Vie associative et Service des fêtes séparés par le service du
dossier, lui-même déduit du type de demandeur par l'aiguillage) et **E9** (facturation
réservée au service du dossier).

**Lot 3, livré** — circuits des subventions :

- un circuit porte un **type de dossier** (réservations ou subventions), avec ses propres
  critères : pour une subvention, association sportive, conventionnée, type, nature de la
  demande, secteur d'instruction, montant demandé ;
- **aiguillage au dépôt** : le dossier reçoit son circuit et son **service instructeur**, qui
  est prévenu ; il est aiguillé de nouveau si le secteur d'instruction change avant la
  soumission aux élus ;
- **instruire** un dossier revient aux personnes de son service instructeur et aux
  administrateurs ; il faut les deux : le rôle donne le droit (écriture sur les subventions),
  le service désigne les dossiers, et l'appartenance à un service ne donne aucun droit que le
  rôle n'a pas ; le compteur du menu suit la file de travail de l'agent ;
- **avis des élus** : le circuit nomme les élus consultés (délégation, service ou rôle, sous
  condition) ; ils sont prévenus à la soumission, retrouvent le dossier dans « Mes étapes »
  jusqu'à leur avis, et l'avis leur est réservé (avec l'écriture sur les subventions) ;
- carte **Circuit** sur le dossier (service instructeur, avis attendus ou donnés), logigramme
  et simulation étendus aux subventions.

Écarts traités : **E5** (service instructeur selon l'association) et **E4** (élu de
délégation, notification de l'avis attendu), pour les réservations comme pour les subventions.

**Lot 4, livré** — campagnes de créneaux et usagers :

- **campagnes de créneaux** : une campagne est conduite par un service ; un agent ne voit que
  les campagnes qui touchent ses espaces et ne conduit (ouvrir, modifier, arbitrer, prévenir,
  supprimer) que celles dont tous les espaces sont dans son périmètre ; le formulaire ne
  propose que ses espaces ; décider d'un vœu reste réglé par espace ;
- **plusieurs campagnes ouvertes à la fois**, pourvu qu'elles ne partagent aucun espace ; le
  portail les présente ensemble et un vœu rejoint la campagne de l'espace choisi ;
- **service de référence d'un usager** : chaque service déclare les types d'organisation qu'il
  suit (et, pour les associations, sportives ou non) ; le premier service qui suit le type de
  l'usager est son référent ;
- le service de référence est prévenu d'une inscription et valide seul la fiche ; fiches à
  valider, pièces à vérifier, compteur du menu et alerte du tableau de bord suivent la file de
  travail de l'agent ; consulter et modifier une fiche restent ouverts.

Écarts traités : **E11** (campagnes par service) et **E6** (service de référence des usagers).

**Lot 5, livré** — service nommé, échéances, comptes de démonstration :

- **service nommé** : le service du dossier signe les courriels adressés à l'usager (variable
  `{{{signature}}}`, avec `{{service}}` et `{{service_contact}}` pour les modèles), figure sur
  la convention et sur le dossier du portail ;
- **échéances** : une tâche quotidienne relance une fois les personnes attendues sur une étape
  en retard, prévient le responsable du service et l'agent assigné, et l'inscrit à
  l'historique ; le tableau de bord signale à chacun ses étapes en retard ;
- **comptes de démonstration par service** : deux agents de la Communication (dont sa
  responsable ; l'une tenait la location des salles au Service des fêtes, absorbé depuis), une
  régisseuse sans service.

Écarts traités : **E7** (services nommés dans les écrans et les documents) et **E10** (comptes
de démonstration par service). Reste **E8**, qui est une règle tarifaire à confirmer par la
Ville, pas un manque de l'application.

**Lot 6, livré** — autres moments d'insertion sur une réservation :

- une étape précède désormais l'un de quatre gestes : l'**acceptation**, le **refus**,
  l'**annulation** par la collectivité, la **réquisition** d'un créneau pour la Ville ;
- une relecture ou un visa retient le geste, l'étape est demandée d'office avec le motif saisi,
  et le geste se refait une fois l'accord donné ; un avis ne retient rien ;
- une étape ne s'attend que pendant les statuts où son moment a un sens ; « Mes étapes », la
  relance des retards et la carte Circuit du dossier en tiennent compte ;
- l'annulation par l'usager et les annulations automatiques (option échue) ne sont pas retenues.

L'écart **E3** (élus dans les circuits de réservation) est ainsi traité pour l'acceptation, le
refus, l'annulation et la réquisition ; l'attribution des créneaux d'une campagne suit au lot 8.

**Lot 7, livré** — étapes avant le vote d'une subvention :

- le **moteur d'étapes** ne dépend plus du type de dossier : une réservation et une demande de
  subvention s'y ramènent à un même « porteur » (numéro, service, circuit, statut, faits,
  historique) ; ouverture, réponse, relance des retards et « Mes étapes » sont communs ;
- un circuit de subvention admet, en plus de l'avis des élus, des étapes au moment **avant le
  vote** : une relecture ou un visa retient le vote, un avis non ;
- le vote retenu demande l'étape d'office avec le montant envisagé ; le refus de la demande
  clôt les étapes encore ouvertes ; la carte Circuit du dossier permet de demander l'étape à
  l'avance et d'y répondre.

**Lot 8, livré** — étapes sur une campagne de créneaux :

- troisième type de circuit, **Campagnes de créneaux** : un seul moment, **avant de prévenir
  les demandeurs** ; aiguillage possible sur le secteur des espaces ; le service reste celui
  qui conduit la campagne ;
- la campagne rejoint son circuit à la clôture du dépôt ; sa fiche porte la carte Circuit ;
  l'envoi des décisions est retenu tant qu'un visa ou une relecture manque, l'étape étant
  demandée d'office avec le bilan de l'arbitrage ;
- la personne sollicitée répond depuis « Mes étapes » ; relance des retards commune ;
- limite assumée : l'étape retient l'annonce des décisions, non la création des dossiers des
  créneaux attribués ; les réponses sont tracées au journal d'audit.

L'écart **E3** est ainsi traité aussi pour les campagnes de créneaux.

**Lot 9, livré** — règle de réunion d'une étape :

- chaque étape porte une règle : **une réponse suffit** (défaut), **tous**, ou **la majorité**
  des personnes désignées ; les réponses sont enregistrées une à une ;
- l'étape reste ouverte tant que la règle n'est pas satisfaite ; un refus suffit sous « tous »,
  l'égalité vaut refus sous « majorité » ; chacun ne répond qu'une fois ;
- la carte Circuit liste les réponses reçues ; la relance des retards ne vise que ceux qui
  n'ont pas répondu ; sans effet sur l'avis des élus d'une subvention, donné par chacun.

**Lot 10, livré** — statistiques de délai :

- onglet **Délais** de « Mes étapes », ouvert à tous les agents : sur les étapes demandées
  depuis 3, 6 ou 12 mois, réponses reçues, délai médian, moyen et le plus long, réponses hors
  délai, étapes en attente et en retard ;
- les mêmes chiffres **par étape** et **par service du dossier** ;
- le jeu de démonstration porte trois étapes déjà répondues, dont une hors délai.

Limites : délais en jours calendaires ; l'avis des élus sur une subvention n'est pas compté ;
pas d'export.

**Lot 11, livré** — filtres par service :

- liste des **subventions** : filtre par service instructeur, avec « Sans service » ; les
  compteurs d'onglets et l'export CSV le suivent ;
- **planning** : filtre « Service du dossier » (un ou plusieurs), repris par le PDF de la
  semaine, l'export Excel et les vues enregistrées ; les fermetures restent affichées ;
- les deux filtres n'apparaissent que si le module est actif et des services décrits.

**Lot 12, livré** — le service instructeur vu par l'association :

- les courriels d'un dossier de subvention (accusé de réception, dossier à compléter, décision)
  sont **signés du service instructeur**, avec ses coordonnées, comme ceux d'une réservation ;
- le portail affiche « Votre interlocuteur » sur le dossier déposé ; le **PDF du dossier** et la
  notice sur les données personnelles nomment ce service ;
- une coordonnée absente du service reprend celle des réglages des subventions ; un dossier
  sans service garde le contact général.

L'écart **E7** est ainsi traité pour les subventions.

**Lot 13, livré** — courriel des étapes :

- en plus de la cloche, un **courriel** part à chaque personne attendue quand une étape lui
  est demandée (ce qui est soumis, échéance, lien vers le dossier), et aux élus consultés sur
  une subvention ;
- la relance d'une étape en retard part aussi par courriel, à ceux qui n'ont pas répondu ;
- deux modèles de courriel, modifiables et désactivables : « Étape de circuit demandée » et
  « Étape de circuit en retard ».

**Lot 14, livré** — relance des avis de subvention :

- l'avis demandé à un élu a une **échéance** (délai de l'étape, compté de la soumission aux
  élus), affichée dans « Mes étapes » et comptée dans l'alerte du tableau de bord ;
- la tâche de relance des étapes relance aussi, une fois par soumission, les élus dont l'avis
  est en retard (cloche et courriel), prévient le responsable du service instructeur et
  l'inscrit à l'historique du dossier ;
- rien n'est décidé d'office : un avis ne retient pas le vote.

**Lot 15, livré** — étapes avant le versement d'une subvention :

- un circuit de subvention admet un troisième moment, **avant le versement** : une relecture
  ou un visa retient « Marquer versée » sur une subvention votée, un avis non ;
- le versement retenu demande l'étape d'office avec le montant accordé ; la carte Circuit du
  dossier permet de la demander à l'avance ;
- démonstration : la régie (rôle Financier) vise le versement des « autres associations ».

**Lot 16, livré** — étape avant une retenue sur caution :

- cinquième moment d'un circuit de réservation, **avant une retenue sur caution** : une
  relecture ou un visa suspend la retenue, un avis non ; la restitution n'est pas concernée ;
- la retenue est d'abord contrôlée (caution encaissée, état des lieux de sortie, montant,
  motif), puis soumise avec le montant et le motif envisagés ; l'usager n'est prévenu qu'une
  fois la retenue enregistrée ;
- le seuil de validation par un administrateur reste en place, après le visa ;
- démonstration : l'élu vise la retenue sur la caution d'un particulier ou d'une entreprise.

**Lot 17, livré** — export et import d'un circuit :

- **export** d'un circuit en fichier JSON (brouillon s'il y en a un, sinon version en service),
  avec le nom des services et des délégations cités ;
- **import** dans le brouillon d'un circuit du même type : rien ne s'applique avant la
  publication ; services et délégations sont retrouvés par leur nom, un manque refuse l'import
  en le nommant ; une étape dont le moment ne convient pas au type est écartée et signalée ;
- l'import est tracé au journal d'audit.

**Lot 18, livré** — simulation d'une campagne :

- la simulation accepte une **campagne de créneaux**, choisie dans une liste : circuit retenu,
  service qui la conduit, étapes avant de prévenir les demandeurs et personnes sollicitées ;
- pour une subvention, elle distingue désormais l'avis des élus des étapes avant le vote et
  avant le versement.

**Lot 19, livré** — bascule d'un dossier sur la version en service :

- la carte Circuit signale un dossier qui suit une version remplacée et propose à l'agent qui
  l'instruit de le faire **passer à la version en service** (réservation, subvention, campagne) ;
- les étapes déjà demandées qui existent encore suivent le dossier avec leur réponse, les
  étapes en attente disparues sont annulées, le dossier prend le service de la nouvelle
  version ; le passage est inscrit à l'historique.

**Lot 20, livré** — permission « Circuits et services » :

- nouveau domaine de permission : **lecture** (consulter services, délégations, circuits,
  simulation ; exporter), **écriture** (créer, modifier, publier, importer), **suppression**
  (supprimer un circuit) ; l'administrateur n'est plus le seul à pouvoir décrire un circuit ;
- niveaux de départ : lecture pour le Gestionnaire, aucun accès pour les autres rôles ;
- sans l'écriture, les pages se consultent : aucun bouton ni fenêtre de saisie, les routes
  refusent ; l'entrée du menu suit le droit.

**Lot 21, livré** — accord d'office à l'échéance :

- chaque étape dit ce qui se passe **à l'échéance, sans réponse** : une relance (défaut), ou
  l'étape **tenue pour accordée** (« le silence vaut accord ») ;
- l'accord d'office est donné par la tâche de relance : étape validée, historique, agent
  demandeur et personnes attendues prévenus ; le geste retenu peut se refaire ;
- garde-fous à la publication : un délai est exigé, et l'avis des élus d'une subvention ne se
  donne pas d'office.

La transmission au suppléant existe déjà : une délégation sollicite son titulaire et son
suppléant, un service suppléé sollicite aussi les membres du service qui le supplée.

**Lot 22, livré** — le service sur les factures :

- la liste des **paiements** indique le service du dossier de chaque facture et se filtre par
  service (ou « Sans service ») ; les compteurs d'onglets et l'export CSV suivent ;
- le **PDF d'une facture** porte « Dossier suivi par », avec le service et ses coordonnées ;
- le courriel d'émission d'une facture était déjà signé du service du dossier (lot 2).

L'écart **E7** (le service nommé à l'usager) est ainsi traité de bout en bout.

**Lot 23, livré puis retiré le 2 janvier 2027** — étape avant l'émission d'une facture (la Ville ne fait jamais viser une facture avant de l'émettre ; voir l'entrée du 2 janvier 2027) :

- sixième moment d'un circuit de réservation, **avant l'émission d'une facture** : une
  relecture ou un visa retient l'émission d'une facture d'acompte, de solde ou de caution
  depuis le dossier ; le critère « Montant TTC » permet de ne viser qu'au-delà d'un seuil ;
- le visa accordé vaut pour les factures suivantes du dossier ; les factures émises d'office
  (frais d'annulation) ne sont pas retenues ;
- démonstration : la régie vise la facturation d'une location d'au moins 1 000 €.

**Lot 24, livré** — mise en copie d'une étape :

- une étape peut nommer des personnes **en copie** (service, délégation, rôle, service ou
  responsable du dossier) : prévenues par la cloche de la demande puis de la réponse, sans
  avoir à répondre ; la carte Circuit et le logigramme les nomment ;
- l'export et l'import d'un circuit retrouvent la copie par le nom, comme « qui répond » ;
- la mise en copie n'ouvre aucun droit de lecture sur le dossier.

Pour l'écart **E2**, la Communication peut ainsi suivre une décision sans la retenir.

**Lot 25, livré** — droits par service sur les gestes de terrain :

- **présences** : l'écran se limitait à la file de travail et le constat était refusé sur le
  créneau d'un dossier d'un autre service (écran retiré le 29 décembre 2026 : la valorisation
  compte les heures réservées, le constat ne servait plus) ;
- **personnel de service** : propositions, validation, écart et affectation automatique
  suivent la même règle, depuis le module comme depuis la fiche du dossier ;
- **fermetures** : la fermeture reste posée par l'agent qui a la charge de l'espace, mais
  n'annule que les créneaux des dossiers de son service ; les autres sont signalés dans
  l'aperçu, laissés en place, et leur service est prévenu ;
- règle commune : comme pour la facturation, un agent sans service agit pour tous sur ces
  gestes de terrain ; il n'annule en revanche aucun créneau d'un dossier confié à un service.

L'écart **E1** est ainsi traité en entier : blocages sans réservation, vacations et plannings
types restent réglés par espace ou par site, car ils ne touchent aucun dossier.

**Lot 26, livré** — étape avant une fermeture exceptionnelle :

- une fermeture qui annule des créneaux respecte désormais l'étape **avant une annulation** du
  circuit de chaque dossier : elle laisse ses créneaux en place et demande l'étape, avec la
  période et le motif de la fermeture ; l'aperçu signale ces dossiers ;
- plutôt qu'un nouveau type de dossier pour la fermeture elle-même (qui n'en est pas un), le
  circuit de chaque dossier touché décide : une salle fermée par une gestionnaire ne contourne
  plus le visa qu'un dossier exige avant toute annulation.

**Lot 27, livré** — effets propres à une étape :

- une **consigne** propre à l'étape (600 caractères au plus) s'ajoute au courriel « Étape de
  circuit demandée », avant ce que soumet l'agent ;
- l'option **joindre le document du dossier** attache à ce courriel la convention d'une
  réservation ou le PDF déposé d'un dossier de subvention, s'ils existent ;
- le modèle de courriel de départ accueille la variable `{{{consigne}}}` ; un modèle resté tel
  que livré est mis à jour à l'initialisation, un modèle modifié par la collectivité est laissé
  tel quel ;
- en développement, la trace d'un courriel simulé nomme ses pièces jointes.

Un modèle de courriel entièrement propre à chaque étape n'a pas été retenu : la consigne couvre le
besoin sans multiplier les modèles à tenir.

**Reste à faire**

Tout le périmètre du module décrit ci-dessus est livré. Les évolutions viendront de la prise en
main par les services (scénarios de `docs/SCENARIOS.md`).

### Limites voulues

- Pas de langage de script ni de formule libre : critères, natures d'étape et effets sont des
  listes fermées, que l'on étend par développement quand un besoin nouveau apparaît.
- Pas de formulaire libre par étape dans un premier temps : une étape demande au plus un motif,
  un montant et un commentaire.
- Le module ne remplace pas les réglages existants (règles d'un espace, grilles tarifaires,
  modules actifs, rôles et permissions) : il s'y ajoute.
