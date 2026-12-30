# 11. Personnel de service

Ce chapitre présente le module **Personnel de service** : les gardiens, agents d'accueil et vacataires que la Ville place sur ses sites, leurs vacations, et la façon dont l'application rapproche ces vacations des créneaux réservés pour signaler ceux que personne ne couvre. Ces personnes n'ont pas de compte dans CityRésa : ce sont les agents qui les planifient. Le module s'active dans Administration › Paramètres › Modules (chapitre 9).

## 11.1 Le planning de service

**À quoi ça sert** — Voir, semaine par semaine ou jour par jour, qui est de service sur quel site, et repérer d'un coup d'œil les créneaux réservés qu'aucune vacation ne couvre.

**Qui** — Tous les agents en lecture ; ajout et modification des vacations avec le droit d'écriture sur « Personnel de service » (gestionnaires et agents par défaut). Comme ailleurs, un agent rattaché à certains espaces ne voit que les sites de son périmètre.

![Planning de service](captures/personnel-planning.webp)

*Figure — la semaine de service de Sophie Martin : la ligne « À couvrir » avec les créneaux réservés de ses sites, puis une ligne par personne avec ses vacations ; le mardi de Ron Weasley, hachuré, porte « Absent · RTT ».*

**Ce que l'on voit**

- Le titre, puis le résumé (la période se lit dans la barre du dessous ; une pastille à côté du titre signale les jours fériés et les vacances scolaires de la semaine ou du jour affichés) : nombre de vacations, nombre de créneaux réservés et leur état (couverts, partiels, à couvrir).
- Les boutons **Personnels** (la liste du personnel, section 11.3), **Plannings types** (les horaires de travail par type de contrat, section 11.6), **Imprimer** (semaine en PDF A4 ou A3, une page par site, créneaux à couvrir hachurés ; le PDF reprend les sites et les personnes retenus dans les filtres) **Affecter** (section 11.8) et **Ajouter une vacation**.
- Les onglets **Planning**, **À couvrir** (avec le nombre de créneaux pas entièrement couverts) et **Propositions** (section 11.8), la période, centrée et encadrée de deux flèches, avec l'icône d'agenda pour aller à une date et l'icône du calendrier fléché pour revenir à aujourd'hui, précédée de la bascule **Semaine | Jour**, et à droite les filtres **Sites** et **Personnes** (deux boutons à cases à cocher : un ou plusieurs choix, rien de coché = tous ; un filtre actif se teinte et affiche son choix).
- La première ligne, **À couvrir**, liste par jour les créneaux réservés (dossiers acceptés, signés ou confirmés) de vos sites, avec l'espace, les heures et une mention colorée :
  - **Couvert** (vert) : une ou plusieurs vacations du site, mises bout à bout, couvrent tout le créneau, ou une personne y est épinglée ;
  - **Partiel** (orange) : une vacation le touche sans le couvrir entièrement ;
  - **À couvrir** (rouge) : personne n'est de service sur ce site à ce moment-là.
  La mention est suivie du nom des personnes concernées ; cliquer ouvre la fiche de la réservation.
- Sous le tableau, une **légende** rappelle le sens des vignettes : pour la ligne « À couvrir », liseré vert (couvert), orange (partiel) ou rouge en pointillés (à couvrir) ; pour les personnes, liseré gris (vacation), signet vert (créneau affecté), pointillés orange sur fond jaune (proposition à valider) et hachures grises et blanches (absence de quelques heures).
- Les colonnes du week-end et des **jours fériés** sont grisées ; un jour férié porte son nom sous la date (« Noël ») et, en vue Jour, dans le titre de la page. Le PDF de la semaine les grise aussi. Un jour de **vacances scolaires** porte un filet bleu canard en haut de sa colonne et la mention « vacances » sous la date (leur nom au survol, et dans le titre de la page en vue Jour) ; le PDF écrit leur nom sous la date.
- Ensuite, une ligne par personne : à gauche, l'horloge qui ouvre ses horaires de travail, puis son nom, sa fonction, le décompte de sa semaine, « **24,5h sur 28h** » avec une petite jauge : le premier nombre est le total des heures planifiées dans la semaine (vacations et créneaux affectés, **tous sites confondus**), le second la durée hebdomadaire de son contrat. Quand le contrat est dépassé, le premier nombre passe en rouge et la jauge se partage : en vert les heures du contrat, en rouge celles qui le dépassent. Si une partie de ces heures se déroule sur des sites que la grille n'affiche pas (filtre de sites, ou sites hors de votre périmètre), une ligne le précise : « dont 22h hors des sites affichés ». Dans chaque jour : en haut, ses **horaires de travail** du jour (« 14h-23h », « Repos », « Absent · RTT »), puis ses vacations avec le site, les heures et la note.
- Le **fond de la case** dit la journée de la personne : vert très pâle un jour travaillé, gris un jour de repos ou hors contrat, hachures grises et blanches quand une absence couvre toutes ses heures de travail : la case porte alors la mention « Absent » suivie du motif, sans vignette. Une absence de quelques heures seulement garde le fond du jour travaillé et s'affiche en **vignette aux mêmes hachures**, avec ses heures : une absence se reconnaît partout à ses hachures grises et blanches. Une personne sans horaires fixes (vacataire) garde un fond blanc. La ligne **Fond des cases** de la légende, sous le tableau, le rappelle.
- Au survol d'une case, un petit bouton au calendrier barré, en haut à droite, sert à **ajouter une absence** ce jour-là (il n'apparaît pas un jour de repos, hors contrat ou déjà couvert par une absence de toute la journée) ; un clic sur la mention « Absent » d'une journée entière, ou sur la vignette hachurée d'une absence de quelques heures, ouvre la page de l'absence, pour la **corriger** ou la **supprimer**. Une vacation à cheval sur minuit s'affiche sur les deux jours.
- En vue **Jour**, le tableau devient une **frise horaire** : les heures en haut (de 7 h à minuit, davantage si un élément commence plus tôt), une ligne par personne, et chaque vignette placée et dimensionnée selon ses heures. La première colonne est celle de la vue Semaine : l'horloge qui ouvre les horaires de travail, le nom, la fonction, le décompte de la semaine et sa jauge. Au survol d'une ligne, le bouton au calendrier barré sert, là aussi, à ajouter une absence ce jour-là. La plage de travail du cycle apparaît en fond vert pâle sur la ligne de la personne ; les fonds se lisent comme en vue Semaine : quand le cycle ne prévoit rien, la ligne est grisée et porte la mention « Repos » ou « Hors contrat » ; une absence de toute la journée hachure la ligne, qui porte la mention « Absent » et le motif, sans vignette ; une personne sans horaires fixes garde une ligne blanche. Deux éléments simultanés s'empilent. On lit ainsi d'un coup d'œil qui est de service au moment d'un créneau à couvrir.

![Planning de service, vue Jour](captures/personnel-jour.webp)

*Figure — la journée du mercredi 2 décembre 2026 en frise horaire : un créneau réservé encore à couvrir, et les plages de travail de chacun.*

**Le planning d'une seule personne** — Quand le filtre **Personnes** ne retient qu'une personne, le tableau devient son **agenda** : ses jours en colonnes (un seul en vue **Jour**) et les **heures en ordonnée**, de 7 h à minuit, davantage si un élément commence plus tôt. Sa fiche de ligne (horloge des horaires, nom, fonction, décompte de la semaine et jauge) prend la place du mot « Personne » en tête de la première colonne. La ligne **Plages horaires** garde le résumé de chaque jour (plages de travail, « Repos », « Absent » et son motif, bouton pour ajouter une absence) ; elle reste vide pour une personne sans horaires fixes. Dessous, vacations, créneaux affectés ou proposés et absences de quelques heures se posent **à leurs heures**, avec une hauteur proportionnelle à leur durée, sur le fond vert très pâle des plages de travail. Deux éléments simultanés se partagent la largeur du jour. La ligne **À couvrir** disparaît, puisqu'elle concerne l'équipe : les onglets **À couvrir** et **Propositions** restent accessibles. Pour revenir à la grille de l'équipe, décochez la personne ou choisissez **Toutes les personnes** dans le filtre.

![Planning de service, agenda d'une personne](captures/personnel-agenda.webp)

*Figure — l'agenda d'un gardien sur une semaine : ses vacations du soir posées à leurs heures, sur le fond de ses plages de travail.*

**Comment faire — modifier les horaires ou poser une absence depuis le planning**

1. Pour changer les **horaires de travail** d'une personne, cliquez sur ses horaires dans une case (« 14h-23h », « Repos »…) ou sur l'horloge à côté de son nom : la page de ses horaires s'ouvre (section 11.6). Après l'enregistrement, vous revenez au planning.
2. Pour poser un **congé ou une absence**, survolez la case du jour voulu et cliquez sur le bouton au calendrier barré : le jour est prérempli (section 11.7). Après l'ajout, vous revenez au planning, où la case est hachurée.

**Comment faire — ajouter une vacation**

1. Cliquez sur **Ajouter une vacation**.
2. Choisissez la **Personne** et le **Site** : la personne est de service sur tous les espaces du site.
3. Saisissez la **Date**, le **Début** et la **Fin** (une fin avant le début = le lendemain, pour une soirée qui finit après minuit) et, au besoin, une **Note** (remise des clés, état des lieux…).
4. Pour une vacation régulière, cochez **Répéter chaque semaine, le même jour**, indiquez **Jusqu'au (inclus)** et choisissez de **sauter les jours fériés** ou **les vacances scolaires** du calendrier des saisons.
5. Cliquez sur **Ajouter**.

**Comment faire — modifier ou supprimer une vacation**

1. Cliquez sur la vacation dans le planning (ou sur le crayon dans la fiche de la personne).
2. Modifiez la personne, le site, la date, les heures ou la note, puis **Enregistrer**.
3. Pour la supprimer : **Supprimer cette vacation**, ou, si elle vient d'une répétition, **Supprimer celle-ci et les suivantes** pour arrêter la série à partir de cette date.

**Règles à connaître**

- Une même personne ne peut pas être de service deux fois sur des horaires qui se recouvrent : l'application refuse la vacation et dit laquelle gêne. Deux personnes peuvent en revanche être de service en même temps sur le même site.
- Une vacation est **refusée** si la personne est absente sur la période, hors de sa période de contrat, ou déjà affectée à un créneau réservé sur un autre site. Dans une répétition, les dates qui tombent pendant une absence sont simplement sautées, et le message dit combien.
- Hors des sites de rattachement de la personne ou de ses horaires de travail, la vacation est enregistrée avec un **avertissement** (bandeau orange) : c'est à vous de juger (remplacement, heures supplémentaires).
- Une répétition crée une vacation par semaine, chacune modifiable séparément ; au plus 200 occurrences.
- Seuls les créneaux des dossiers **acceptés, signés ou confirmés** sont à couvrir : une demande encore à l'étude n'apparaît pas.
- Les créneaux à couvrir des 7 prochains jours remontent aussi dans les **alertes** du tableau de bord (chapitre 8).

## 11.2 L'onglet À couvrir

**À quoi ça sert** — Travailler la liste des créneaux de la période qui n'ont pas (ou pas entièrement) de personne de service, sans la grille.

![Créneaux à couvrir](captures/personnel-a-couvrir.webp)

*Figure — les créneaux de la semaine à couvrir ou partiellement couverts, avec l'état et les personnes déjà en place.*

**Ce que l'on voit** — Une ligne par créneau : date et heures, la réservation (titre et numéro, lien vers sa fiche), l'espace, le site, l'**État** et les **Personnes de service** déjà présentes sur une partie du créneau. Quand tout est couvert, la liste le dit.

**Comment faire** — Pour chaque ligne, soit ajoutez une vacation qui couvre le créneau (bouton **Ajouter une vacation**, le site est à choisir), soit ouvrez la réservation et épinglez une personne sur ce créneau précis (section 11.4).

## 11.3 Les personnes

**À quoi ça sert** — Tenir la liste du personnel de service et la fiche de chacun : coordonnées, couleur dans le planning, lien d'agenda, envoi de son planning.

**Qui** — Lecture pour tous les agents ; création et modification en écriture ; suppression avec le droit de suppression (gestionnaires par défaut).

![Liste des personnels](captures/personnel-personnes.webp)

*Figure — les cinq personnes du jeu de démonstration : fonction, contact, vacations à venir, lien d'agenda et état.*

**Ce que l'on voit** — La page **Personnels**, ouverte par le bouton du même nom dans le planning de service ; le lien **← Personnel de service**, au-dessus du titre, y ramène (il figure aussi sur la page **Plannings types**, que le lien du même nom ouvre d'ici). On y trouve : une recherche (nom, fonction, courriel, téléphone), le filtre **En service / Plus en service / Tous**, et pour chaque personne : sa couleur, son nom et sa fonction en dessous, son **Contact**, ses **Vacations** à venir (« 7 à venir », lien vers son planning), une pastille **ICS** si un lien d'agenda existe, et son **État**.

**Comment faire — ajouter une personne**

1. Cliquez sur **Ajouter une personne**.
2. Saisissez le **Prénom** et le **Nom** (obligatoires), la **Fonction** (gardien, agent d'accueil, vacataire…), la **Couleur dans le planning** (une couleur libre est proposée), le **Courriel** (pour lui envoyer son planning), le **Téléphone** et une **Note**.
3. Cliquez sur **Ajouter** : sa fiche s'ouvre.

![Fiche d'une personne](captures/personnel-fiche.webp)

*Figure — la fiche de Hermione Granger, gardienne : identité, contrat et horaires de travail, sites d'intervention, absences et vacations à venir.*

**La fiche**

- **Identité** : fonction, courriel, téléphone, note, date d'ajout ; le bouton **Modifier** ouvre le formulaire.
- **Calendrier (ICS)** : **Générer le lien ICS** crée une adresse personnelle à coller dans l'agenda de la personne (Outlook, Google Agenda, téléphone) ; ses vacations et les créneaux où elle est épinglée s'y mettent à jour seuls. **Révoquer le lien** l'invalide.
- **Vacations à venir** : les 30 prochaines, sur une ligne chacune : la date (l'horaire dessous), le site et la note, puis une icône de répétition pour celles d'une série hebdomadaire (« Chaque semaine » au survol) ; le crayon ouvre la vacation. Le nombre de vacations passées est rappelé dessous.
- **Créneaux affectés** : les créneaux de réservation sur lesquels la personne a été placée nommément (section 11.4).
- Le menu **⋯** : **Envoyer son planning de la semaine** (courriel immédiat avec le PDF de la semaine en cours, si la personne a une adresse), **Plus en service** / **Remettre en service**, **Supprimer**.

**Règles à connaître**

- Une personne **plus en service** ne peut plus recevoir de vacation, mais ses vacations passées restent consultables ; elle disparaît du planning.
- **Supprimer** une personne supprime ses vacations ; les créneaux où elle était épinglée reviennent à l'état déduit des vacations.
- Le lien ICS est un secret : ne le transmettez qu'à la personne, et révoquez-le si elle quitte le service.

## 11.4 Épingler une personne sur un créneau

**À quoi ça sert** — Désigner nommément qui s'occupe d'un créneau précis (état des lieux, événement sensible), même sans vacation sur le site ce jour-là.

**Qui** — Agents et gestionnaires qui décident sur le dossier (périmètre) et qui ont le droit d'écriture sur « Personnel de service ».

**Comment faire**

1. Ouvrez la fiche de la réservation ; dans la liste des **Créneaux** de la section **Événement**, une colonne montre pour chaque séance à venir qui est de service.
2. Cliquez sur la silhouette suivie d'un « + » (**Personne de service**) de la séance voulue.
3. Choisissez la personne, ou **Aucune (vacations du site)** pour retirer l'épinglage, puis **Enregistrer**.

**Règles à connaître**

- Un créneau épinglé est toujours **Couvert**, et la personne apparaît en tête, marquée d'un signet.
- L'épinglage ne crée pas de vacation. Pour une présence régulière, préférez une vacation.
- L'épinglage est **refusé** si la personne n'est plus en service, est hors de sa période de contrat, est absente, ou est déjà de service au même moment sur un autre site (créneau affecté ou vacation) : le message donne la raison. Hors de ses sites de rattachement ou de ses horaires de travail, il est enregistré avec un **avertissement**. La même règle s'applique quand vous validez une proposition en choisissant un autre candidat.
- Les séances passées ne s'épinglent plus ; elles gardent le nom déjà enregistré.

## 11.5 Courriel hebdomadaire et PDF

**À quoi ça sert** — Donner à chaque personne son planning de la semaine sans ressaisie : par courriel chaque semaine, ou imprimé par site.

**Comment faire — activer l'envoi hebdomadaire**

1. Dans Administration › Paramètres, onglet **Réservations**, activez **Planning de service par courriel au personnel** ; le **Jour d'envoi du planning hebdomadaire** est commun avec celui des gestionnaires (du lundi au jeudi, la semaine en cours ; du vendredi au dimanche, la suivante).
2. Vérifiez que le modèle de courriel **Planning de service (personnel)** est actif (Administration › Modèles de courriel) ; ses variables : `{{prenom}}`, `{{semaine}}`, `{{sites}}`, `{{resume}}`, `{{lien_ics}}`.
3. La tâche planifiée **Planning de service envoyé au personnel** part à 6 h 45 le jour choisi ; elle s'envoie une seule fois par personne et par jour (journal des courriels).

**Imprimer** — Dans le planning de service, **Imprimer › Semaine en PDF** : une page par site, les vacations en couleur et les créneaux à couvrir hachurés, à afficher à la loge ou à l'accueil.

## 11.6 Le contrat et les horaires de travail

**À quoi ça sert** — Décrire le temps de travail de chaque personne pour que l'application sache quand elle est en poste : type de contrat, quotité, durée hebdomadaire, dates, et ses horaires de travail. Ces horaires viennent soit du **planning type** de son type de contrat, soit d'horaires personnalisés.

**Qui** — Agents et gestionnaires en écriture sur « Personnel de service ».

![Fiche d'une personne avec son contrat](captures/personnel-fiche.webp)

*Figure — la fiche de Hermione Granger, gardienne contractuelle à 80 % : contrat, cycle du jeudi au dimanche, sites d'intervention, absence de congés et créneaux affectés (repliés).*

**Ce que l'on voit** — Dans la section **Contrat et temps de travail** : le **Contrat** (type), la **Quotité** (suivie de la durée hebdomadaire quand la personne n'a pas d'horaires fixes ; sinon le total de la semaine se lit sous les horaires), la **Période** du contrat, et les **Horaires** de la semaine **en image** : un jour par ligne, les heures de minuit à minuit, une barre verte par plage travaillée (la journée, de 8 h à 18 h, se détache sur fond blanc) et le total du jour à droite, avec en dessous l'échelle des heures (0h, 4h, 8h… chaque repère sous son trait vertical) et le total d'heures du cycle. L'heure exacte d'une plage se lit en la survolant. Au-dessus, la fiche précise s'il s'agit du planning type du contrat ou d'horaires personnalisés. Quand ce total s'écarte des heures attendues (35 h × quotité, ou la durée saisie pour un temps non complet), une pastille orange le signale : c'est une information, pas un blocage. La section **Sites d'intervention** liste les sites où la personne peut être affectée, le principal marqué d'une étoile.

**Comment faire**

1. Sur la fiche, cliquez sur **Modifier** : la fenêtre comporte l'identité, puis **Contrat et temps de travail** et **Sites d'intervention**.
2. Choisissez le **Type de contrat** (fonctionnaire titulaire ou stagiaire, contractuel CDD ou CDI, vacataire, apprenti, mis à disposition ; liste dans Administration › Référentiels), la **Quotité (%)** (100 pour un temps complet, 80 pour un quatre-cinquièmes…) et, pour un temps non complet, la **Durée hebdomadaire (h)** du contrat (28 h par exemple).
3. Renseignez le **Début** et la **Fin du contrat** si elle est connue : hors de ces dates, la personne n'est jamais proposée.
4. Dans **Horaires de travail**, choisissez d'où viennent ses horaires :
   - **Planning type du contrat** : la personne suit les horaires définis pour son type de contrat ; ils sont rappelés sous le choix. Si le planning type change, ses horaires changent avec lui ;
   - **Horaires personnalisés** : des horaires propres à cette personne, que vous dessinez dans l'aperçu ou saisissez au clavier (voir ci-dessous) ;
   - **Pas d'horaires fixes** : la personne est affectable à toute heure de tous les jours, hors absences (vacataire appelé selon les besoins).

   L'**aperçu de la semaine**, sous ces choix, montre le résultat en image et se redessine à chaque saisie : changez de choix, cochez un repos ou modifiez une heure, les barres et les totaux suivent. 

   En horaires personnalisés, vous pouvez aussi **dessiner directement dans l'aperçu**, à la souris ou au doigt : glissez sur la ligne d'un jour pour créer une plage, glissez une barre pour la déplacer, tirez l'un de ses bords, repérés par de petits points, pour l'allonger ou la raccourcir, double-cliquez dessus pour la retirer. Le dessin avance par quart d'heure, admet deux plages par jour (la coupure méridienne) et s'arrête au contact de la plage voisine. Sur une barre étroite, les heures sont abrégées (« 9h-12h ») ou masquées : survolez-la pour les lire en entier.

   Sous l'aperçu, **Saisir les heures au clavier** déplie la grille des heures : pour chaque jour, cochez **Repos** ou indiquez le **Début** et la **Fin**, et au besoin une seconde plage (coupure méridienne). Elle sert à saisir sans souris, ou à la minute près (8h50, 17h35), le dessin avançant par quart d'heure. Dessin et grille restent toujours d'accord : modifier l'un met l'autre à jour.

   Pour **recopier une journée sur une autre**, deux façons :
   - cliquez sur le bouton de copie au bout de la ligne du jour à recopier, puis choisissez **Du lundi au vendredi**, **Toute la semaine**, ou cochez les jours voulus et cliquez sur **Copier vers les jours cochés** ;
   - ou glissez le **nom du jour** sur la ligne d'un autre jour.

   Dans les deux cas, les horaires du jour de destination sont **remplacés** par ceux du jour copié. Rien n'est enregistré tant que vous n'avez pas cliqué sur **Enregistrer**.

   ![Horaires de travail d'une personne](captures/personnel-horaires.webp)

   *Figure — les horaires de Hermione Granger, personnalisés : l'aperçu de la semaine (du jeudi au dimanche, 28 h), où l'on dessine, et la grille de saisie repliée en dessous.*
5. Cochez les **Sites où la personne peut être affectée** et choisissez son **Site principal**.
6. Cliquez sur **Enregistrer**. Les affectations à venir qui ne tiennent plus (site retiré, horaire modifié) sont retirées et les créneaux repassent en affectation ; le message le dit.

**Comment faire — définir les plannings types**

1. Dans le planning de service, cliquez sur **Plannings types** (le lien figure aussi dans Administration › Paramètres). La page liste les types de contrat avec leurs horaires, le total par semaine et le nombre de personnes qui les suivent.
2. Cliquez sur **Définir** (ou **Modifier**) en face d'un type de contrat.
3. Dessinez les plages de chaque jour dans l'aperçu de la semaine, comme pour les horaires d'une personne (créer, déplacer, étirer, retirer, recopier une journée) ; ou dépliez **Saisir les heures au clavier** pour remplir la grille : **Repos**, ou les heures de **Début** et de **Fin**, avec une seconde plage si besoin.
4. Cliquez sur **Enregistrer**. Toutes les personnes de ce contrat qui suivent le planning type prennent ces horaires ; leurs affectations à venir devenues impossibles sont retirées et remises en affectation, et le message le dit.
5. Pour ne plus imposer d'horaires à ce contrat, ouvrez le planning type et cliquez sur **Supprimer**.

![Plannings types](captures/personnel-plannings-types.webp)

*Figure — les plannings types : celui des fonctionnaires titulaires, dessiné jour par jour (du lundi au vendredi, de 9 h à 12 h et de 13 h à 17 h 30, soit 37,5 h), est suivi par une personne ; les autres types de contrat n'imposent pas d'horaires.*

**Règles à connaître**

- Il y a au plus **un planning type par type de contrat**. Une personne en mode « Planning type du contrat » dont le contrat n'a pas de planning type n'a aucune contrainte horaire ; la liste des plannings types le signale par une pastille jaune.
- Passer une personne en horaires personnalisés ne touche pas au planning type ; revenir au planning type conserve sa grille personnelle, qui redevient active si vous la choisissez à nouveau.
- Les horaires servent à l'affectation automatique et aux propositions. Une vacation ou une affectation **à la main** hors horaires reste possible, avec un avertissement.
- Un créneau ne convient que s'il tient **entièrement** dans une plage du cycle : une personne en poste de 14 h à 21 h n'est pas proposée pour un créneau de 20 h à 22 h 30.
- Quotité et durée hebdomadaire sont descriptives : l'application ne limite pas les heures affectées, mais elle classe les candidats pour répartir la charge (section 11.8).
- Une personne sans site d'intervention n'est jamais proposée ; la liste des personnes le signale par un tiret dans la colonne **Sites**.

## 11.7 Les absences

**À quoi ça sert** — Tenir les congés, RTT, maladies, formations et récupérations, pour que la personne ne soit ni proposée ni affectée pendant ses absences.

**Qui** — Agents et gestionnaires en écriture sur « Personnel de service ».

**Ce que l'on voit** — Sur la fiche, la section **Absences** liste les absences récentes et à venir : période (la date, et dessous « journée entière » ou la plage horaire), note, puis le **motif** en pastille réduite à son icône (son libellé se lit au survol ; sans note, il s'écrit en clair à sa place), avec le crayon pour la modifier et la croix pour la supprimer. Dans le planning de service, vue Semaine, une absence de toute la journée hachure le fond de la case, qui porte la mention « Absent » et le motif ; une absence de quelques heures apparaît en vignette aux mêmes hachures, et les plages travaillées du jour en sont réduites. Un clic sur la mention ou sur la vignette ouvre la page de l'absence. La vue Jour suit la même règle : ligne hachurée et mention pour la journée entière, vignette posée sur la frise pour quelques heures.

**Comment faire**

1. Sur la fiche, cliquez sur **Ajouter une absence** ; ou, dans le planning de service, survolez la case du jour et cliquez sur le bouton au calendrier barré, qui préremplit le jour.
2. Choisissez le **Motif** (congés annuels, RTT, maladie, formation, récupération, autre ; liste dans Administration › Référentiels), le premier jour (**Du**) et le dernier (**Au**, inclus).
3. Laissez **Journée(s) entière(s)** coché, ou décochez-le pour une demi-journée ou un rendez-vous et indiquez l'**Heure de début** et l'**Heure de fin**.
4. Cliquez sur **Ajouter**. Si la personne était affectée ou proposée sur un créneau de la période, l'affectation est retirée et le créneau repasse en affectation : le message indique combien. Si elle avait des vacations sur la période, le message le signale aussi.

**Comment faire — corriger ou supprimer une absence**

1. Dans le planning de service, cliquez sur la mention « Absent » de la case (journée entière) ou sur la vignette hachurée de l'absence (quelques heures), en vue Semaine comme en vue Jour ; ou, sur la fiche de la personne, cliquez sur le crayon de sa ligne. La page **Modifier l'absence** s'ouvre, remplie avec ce qui a été saisi.
2. Corrigez le motif, les jours, les heures ou la note, puis cliquez sur **Enregistrer** : vous revenez d'où vous venez. La nouvelle période est traitée comme à l'ajout : une affectation qui y tombe est retirée et remise en affectation.
3. Pour retirer l'absence, cliquez sur **Supprimer cette absence**, au bas de la même page, et confirmez.

**Règles à connaître**

- Une personne absente **ne couvre rien** : ses vacations restent affichées au planning (à vous de les supprimer ou de les confier à quelqu'un d'autre), mais elles ne comptent plus dans la couverture pendant l'absence. Les créneaux réservés qu'elles couvraient repassent **À couvrir** ou **Partiel** et sont remis en affectation.
- La suppression d'une absence, ou sa correction vers une période plus courte, ne réaffecte rien d'elle-même ; la tâche quotidienne ou le bouton **Affecter** s'en chargent.
- L'historique du dossier de réservation garde la trace d'une personne retirée (« Personne de service retirée … plus disponible »).

## 11.8 L'affectation automatique et les propositions

**À quoi ça sert** — Placer une personne disponible sur chaque créneau réservé sans que le gestionnaire ait à chercher qui est libre : d'office sur les sites qui le souhaitent, sur proposition ailleurs.

**Qui** — Le calcul est automatique ; la validation des propositions demande le droit d'écriture sur « Personnel de service » et la charge de l'espace. Quand des services sont décrits, chacun ne voit et ne valide que les propositions des dossiers de son service (un agent sans service, toutes) ; l'affectation automatique lancée depuis cet écran se limite de même.

![Propositions d'affectation](captures/personnel-propositions.webp)

*Figure — l'onglet Propositions : pour chaque créneau, la personne proposée, les autres candidats, la coche pour valider et l'icône de la personne barrée pour écarter.*

**Ce que l'on voit**

- Dans le planning de service, les créneaux **affectés** apparaissent dans la case de la personne (signet vert, titre de la réservation, espace), les **propositions** en pointillé orange avec la mention « Proposé · à valider ». Le sous-titre de la page rappelle combien de sites sont en affectation automatique.
- L'onglet **Propositions** (compteur dans le menu **Personnel de service** et dans les alertes du tableau de bord) : une ligne par créneau avec la **Personne proposée**, la liste des **Autres candidats** (site principal, heures déjà affectées cette semaine) et le nombre d'indisponibles (survolez le « i » pour lire le motif de chacun : hors horaires, absente, hors site…).
- Sur la fiche d'une réservation, la colonne **Service** affiche « Proposé : … » avec une coche pour valider et une croix pour écarter.

**Comment faire**

- **Choisir le mode d'un site** : fiche du site › **Modifier** › **Affectation automatique du personnel de service**. Coché, la première personne disponible est affectée d'office et les gestionnaires du site sont notifiés ; décoché (par défaut), elle est proposée.
- **Valider une proposition** : cliquez sur la coche en bout de ligne (**Valider**). Pour affecter quelqu'un d'autre, choisissez-le d'abord dans la liste **— autre candidat —**, puis cliquez sur la coche.
- **Écarter une proposition** : cliquez sur l'icône de la personne barrée (**Écarter**) ; la personne écartée ne sera plus proposée sur ce créneau, un autre candidat le sera au prochain passage.
- **Lancer le calcul à la demande** : dans le planning, bouton **Affecter** (période et site affichés), après confirmation. Le message résume : affectés, proposés, propositions conservées, créneaux sans personne disponible.

**Règles à connaître**

- Le calcul se fait dès qu'un dossier devient accepté, signé ou confirmé, puis chaque matin à 6 h 50 sur les 30 prochains jours (tâche **Personnel de service : affectation ou proposition**). Une proposition encore valable est conservée d'un passage à l'autre.
- Une personne est **disponible** si elle est en service, rattachée au site, dans sa période de contrat, en poste d'après son cycle, pas absente, et pas déjà affectée au même moment sur un autre site. Plusieurs créneaux d'un même site au même moment restent compatibles (un gardien couvre tout le site).
- Les candidats sont classés : site principal d'abord, puis la plus faible charge déjà affectée sur la semaine (du lundi au dimanche du créneau, créneaux affectés et proposés compris), puis le nom.
- Les créneaux déjà **couverts par des vacations** ne sont pas traités : les vacations restent le moyen de planifier une présence régulière sur un site, l'affectation complète le reste.
