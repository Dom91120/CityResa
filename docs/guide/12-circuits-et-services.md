# 12. Circuits et services

Ce chapitre présente le module **Circuits et services** : les services de la collectivité, la règle qui confie chaque demande de réservation à l'un d'eux, le parcours que suivent ses dossiers, et les contrôles (relecture, avis, visa) que la Ville place avant une décision. La Ville décrit elle-même cette organisation et la modifie quand elle change, sans intervention technique. Le module s'active dans Administration › Paramètres › Modules (chapitre 9).

Un circuit conduit le dossier de statut en statut : il règle son **parcours** (les statuts traversés) et y place des **contrôles**. Il porte sur les demandes de **réservation** (sections 12.2 à 12.4) et sur les demandes de **subvention** (section 12.7).

## 12.1 Les notions

| Notion | Ce que c'est |
| --- | --- |
| **Service** | Un service de la Ville (Service des sports, Vie associative, Communication…), avec ses membres, son responsable et, au besoin, un service qui le supplée pendant une période. |
| **Délégation** | Le domaine d'un élu. Un contrôle s'adresse à une délégation, pas à une personne : l'élu peut changer sans toucher aux circuits. |
| **Circuit** | Pour un type de demandes : le service auquel elles sont confiées et les contrôles qui précèdent leur acceptation. |
| **Règle d'aiguillage** | La condition qui fait qu'un circuit reçoit une demande (« une salle demandée par une association »). |
| **Statut** | L'état du dossier, que porte sa pastille (« À traiter », « À signer », « Confirmée »…). Les statuts viennent d'une liste commune, tenue par l'application. |
| **Passage** | Le changement d'un statut à un autre (accepter, refuser, enregistrer le vote…). |
| **Parcours** | Les statuts qu'un circuit fait traverser à ses dossiers : il peut en omettre (pas de convention à signer, pas de passage en commission). |
| **Contrôle** | Une relecture, un avis ou un visa, demandé à un service, à un élu ou à un rôle, sous condition ou toujours, avant un **passage** du dossier. Ce guide disait « étape » jusqu'en janvier 2027. |
| **Étape** (ou jalon) | Une position sur la frise d'avancement d'un dossier (« Demande », « Signature », « Confirmée »…), rien d'autre. |
| **Version** | Un circuit se modifie en brouillon, puis se publie. Un dossier garde la version avec laquelle il a commencé, sauf si l'agent le fait passer sur la version en service. |

Les trois natures de contrôle :

| Nature | Effet |
| --- | --- |
| **Relecture** | Un second regard avant que la décision parte à l'usager. Retient l'acceptation. |
| **Visa** | Un accord préalable. Retient l'acceptation. |
| **Avis** | Un avis consultatif. Ne retient rien. |

Un contrôle précède l'un de six gestes sur une réservation :

| Moment | Le geste retenu |
| --- | --- |
| **Avant l'acceptation de la demande** | Approuver (ou créer directement le dossier accepté) |
| **Avant le refus de la demande** | Décliner |
| **Avant une annulation par la collectivité** | Annuler la réservation (l'annulation par l'usager n'est pas concernée), et annuler ses créneaux par une fermeture exceptionnelle : la fermeture laisse alors les créneaux du dossier en place et demande le contrôle |
| **Avant une réquisition pour la Ville** | Réquisitionner un créneau |
| **Avant l'émission d'une facture** | Émettre une facture d'acompte, de solde ou de caution depuis le dossier (les factures émises d'office, comme les frais d'annulation, ne sont pas concernées) |
| **Avant une retenue sur caution** | Retenir tout ou partie de la caution, après l'état des lieux de sortie (la restitution n'est pas concernée) |

## 12.2 Mes contrôles

**À quoi ça sert** — Retrouver les relectures, avis et visas que l'on attend de vous, et y répondre.

**Qui** — Tous les agents, élus compris. Répondre à un contrôle ne demande aucun droit sur les réservations : il suffit d'être la personne attendue (membre du service, élu de la délégation, compte du rôle).

![Mes contrôles](captures/etapes-attente.webp)

*Figure — « Mes contrôles », onglet « Tous les contrôles en attente » : la gestionnaire veut refuser une location, le circuit demande le visa de la responsable du service.*

**Ce que l'on voit**

- L'entrée **Mes contrôles** du menu, avec le nombre de contrôles qui vous attendent.
- Quatre onglets : **Pour moi**, **Tous les contrôles en attente** (pour suivre, sans pouvoir répondre à la place d'un autre), **Circuits en service** (le logigramme de chaque circuit) et **Délais**.
- Pour chaque contrôle : son libellé et sa nature, le dossier (numéro, objet, demandeur, espace, dates), **ce qui est soumis** (ce que l'agent a écrit en la demandant), qui l'a demandée et quand, et l'échéance s'il y en a une (en rouge quand elle est dépassée). En bout de ligne, deux icônes : la coche verte de l'accord et la croix rouge du refus ; leur nom s'affiche au survol. Sur l'onglet **Tous les contrôles en attente**, un contrôle qui n'est pas le vôtre ne porte qu'un œil, qui ouvre le dossier.

**Comment faire**

1. Cliquez sur le dossier pour le lire : vous y accédez même s'il ne relève pas de vos espaces.
2. Cliquez sur la coche de l'accord (au survol : **Visa accordé**, **Relu, bon pour envoi** ou **Avis favorable**, selon la nature du contrôle) ; une fenêtre s'ouvre, un commentaire est possible, et le bouton qui valide porte ce même nom.
3. Ou cliquez sur la croix du refus (**Visa refusé**, **À revoir**, **Avis défavorable**) et indiquez le **Motif** : il est obligatoire et le service le lira sur le dossier.

**Règles à connaître**

- Quand un contrôle s'adresse à plusieurs personnes (un service, un rôle), sa **règle de réunion** dit combien doivent répondre : **Une réponse suffit** (la première clôt le contrôle, réglage par défaut), **Tous doivent répondre** (chacun accorde, un seul refus refuse) ou **La majorité** (plus de la moitié des personnes désignées ; à égalité, le contrôle est refusé). Tant qu'il manque des réponses, le contrôle reste en attente et la carte Circuit liste celles reçues. Chacun ne répond qu'une fois ; le contrôle quitte alors ses **Mes contrôles**.
- Un **courriel** double la cloche : il part à chaque personne attendue quand un contrôle lui est demandé (avec ce que l'agent soumet, l'échéance et un lien vers le dossier), puis une fois si l'échéance est dépassée, à ceux qui n'ont pas encore répondu. Les élus consultés sur une subvention le reçoivent aussi. Un administrateur règle le texte, ou coupe l'envoi, dans **Modèles de courriel** (chapitre 9.17) : « Contrôle de circuit demandé » et « Contrôle de circuit en retard ».
- Vous êtes prévenu par la cloche quand un contrôle vous est demandé ; l'agent qui l'a demandé l'est quand vous répondez.
- Un contrôle ne s'attend plus sur un dossier refusé ou annulé.
- **Consigne et document joint** : un contrôle peut porter une consigne (ce qu'il faut regarder, la pièce à vérifier, le texte de référence), ajoutée au courriel de demande avant ce que soumet l'agent ; et joindre à ce courriel le document du dossier : la convention d'une réservation, le PDF déposé d'un dossier de subvention, s'ils existent. Le logigramme l'indique (« avec consigne », « document joint »).
- **En copie** : un contrôle peut nommer des personnes mises en copie (un service qui suit, un responsable). Elles reçoivent par la cloche « Pour information » quand le contrôle est demandé, puis la réponse, sans avoir à répondre et sans que le contrôle figure dans leurs **Mes contrôles**. La carte Circuit du dossier les nomme. La mise en copie n'ouvre aucun droit : la personne ouvre le dossier si son rôle le lui permet déjà.
- **Accord d'office** : un contrôle peut être réglé pour être **tenu pour accordé à l'échéance**. Si personne n'a répondu dans le délai, il est validé d'office le lendemain matin (« le silence vaut accord ») : la carte Circuit l'indique, l'historique porte « accordé d'office », l'agent qui l'a demandé et les personnes attendues sont prévenus. Le geste retenu peut alors se refaire.
- **En retard** : quand le délai indicatif d'un contrôle est dépassé, vous êtes relancé une fois par la cloche, le responsable du service du dossier et l'agent assigné sont prévenus, et le tableau de bord vous signale « N contrôles de circuit en retard ». L'échéance reste indicative : rien n'est décidé à votre place. La relance part chaque matin (tâche **Circuits et services : relance des contrôles de circuit en retard**, chapitre 9.20).

![Circuits en service](captures/etapes-circuits.webp)

*Figure — l'onglet « Circuits en service » : chaque circuit, à déplier pour voir son logigramme, consultable par tous les agents.*

**L'onglet Délais** — Il mesure le temps que mettent les relectures, avis et visas à recevoir leur réponse, sur les contrôles demandés depuis 3, 6 ou 12 mois.

![Délais des contrôles](captures/etapes-delais.webp)

*Figure — l'onglet « Délais » : les réponses reçues et leur délai, par contrôle et par service.*

- Quatre cartes résument la période : réponses reçues (accords et refus), délai médian, réponses arrivées **hors délai** (après l'échéance indicative du contrôle), contrôles encore en attente et, parmi eux, ceux en retard.
- Deux tableaux détaillent les mêmes chiffres **par contrôle** et **par service du dossier** : délai médian, délai moyen, délai le plus long.
- Le délai court de la demande du contrôle à la réponse qui le clôt, jours non ouvrés compris. Un contrôle redemandé compte pour chaque demande ; un contrôle annulé ne compte pas. L'avis de la commission sur une subvention, reporté sur le dossier, n'est pas un contrôle : il n'y figure pas.
- L'onglet est ouvert à tous les agents, comme « Tous les contrôles en attente ».

## 12.3 Le circuit sur la fiche d'un dossier

**À quoi ça sert** — Savoir à quel service le dossier est confié, quels contrôles son circuit lui impose et où ils en sont.

**Qui** — Tous les agents qui voient le dossier ; l'agent qui l'instruit demande les contrôles.

![Carte Circuit d'un dossier](captures/reservation-circuit.webp)

*Figure — un dossier « À traiter » dont le refus attend le visa de la responsable du service.*

**Ce que l'on voit** — En tête de fiche et dans les listes, une seconde pastille, orange, suit celle du statut tant que le dossier attend un contrôle : l'icône de sa nature (un tampon pour un visa, une bulle pour un avis, un œil pour une relecture), sans texte, dont l'infobulle dit le contrôle, le jour de la demande et la personne attendue (« Visa refus demandé le 31/12/2026 à : Responsable du service du dossier. »). Sous la carte de décision, la carte **Circuit** : le nom du circuit et sa version, le service auquel le dossier est confié, un bandeau jaune quand un contrôle retient une décision (l'acceptation, le refus…), puis chaque contrôle applicable avec sa nature, son état (**À demander**, **En attente**, accordé, refusé), les personnes attendues, et le suivi (qui a demandé, quand, la réponse et son commentaire). La personne attendue y trouve, sous le contrôle, les deux boutons de sa réponse, en toutes lettres (**Visa accordé** et **Visa refusé**, par exemple).

**Comment faire**

1. Instruisez le dossier comme d'habitude, puis cliquez sur **Approuver**.
2. Si le circuit prévoit une relecture ou un visa, le dossier **n'est pas accepté** : le contrôle est demandé d'office, les personnes attendues sont prévenues et un message jaune vous le dit. Vous pouvez aussi demander un contrôle à l'avance avec son bouton **Demander**, en précisant ce que vous soumettez.
3. Quand la réponse arrive (cloche), rouvrez le dossier et cliquez de nouveau sur **Approuver**.
4. Si le contrôle est refusé : corrigez le dossier puis **Redemander**, ou déclinez la demande.

**Règles à connaître**

- Un contrôle ne s'applique que si sa condition est vraie. Exemple du jeu de démonstration : le visa de la régie n'est demandé que pour une facture d'au moins 1 000 € ; facturer un dossier plus modeste ne déclenche rien.
- Un avis part avec la première approbation mais ne la retient pas.
- Il en va de même des autres gestes : **Décliner**, **Annuler** ou **Réquisitionner** est retenu si le circuit prévoit une relecture ou un visa à ce moment-là. Le contrôle est demandé d'office, avec le motif que vous avez saisi, et le geste se refait une fois l'accord donné. Le jeu de démonstration en a deux exemples : le visa du responsable avant le refus d'une location, et le visa de l'élu avant la réquisition du créneau d'une association.
- La carte n'affiche que les contrôles du moment présent : un visa de refus ne s'attend plus sur un dossier accepté, un visa de réquisition n'apparaît que sur un dossier acquis.
- Une réservation saisie directement « Acceptée » ou « Confirmée » par un agent, sur un espace sans validation ou par une campagne, naît « À traiter » si son circuit lui impose une relecture ou un visa.
- L'usager ne voit un contrôle que s'il porte un libellé qui lui est destiné (« Votre demande est en cours de validation »).
- Chaque demande et chaque réponse sont inscrites à l'historique du dossier.

## 12.4 Ce que le service change pour un agent

**À quoi ça sert** — Séparer le travail de services qui partagent les mêmes espaces (la Vie associative et la Communication sur les salles), sans cacher à l'un l'occupation décidée par l'autre.

**Qui** — Les agents qui appartiennent à un service. Un agent agit pour un service s'il en est **membre** ou **responsable**, ou s'il est du service qui le **supplée** pendant la période de suppléance.

**Ce qui est réservé au service d'un dossier**

- **Décider** : approuver, décliner, demander des informations, modifier, annuler, toucher aux créneaux, à la convention, à la caution. Sur le dossier d'un autre service, la carte de décision indique « Ce dossier est confié à … : la décision lui revient ».
- **Facturer et encaisser** les factures du dossier.
- **Les gestes de terrain** sur ses créneaux : valider ou écarter une proposition de personnel de service et affecter quelqu'un (chapitre 11.8). L'onglet **Propositions** et l'affectation automatique se limitent à la file de travail. Comme pour les factures, un agent sans service (accueil, régie) les accomplit pour tous.
- **Annuler des créneaux par une fermeture** : une fermeture exceptionnelle reste l'affaire de l'espace, tout agent qui en a la charge la pose ; mais elle n'annule que les créneaux des dossiers de son service. Ceux d'un autre service sont signalés dans l'aperçu (« … · décide de l'annulation »), laissés en place, et ce service est prévenu par la cloche pour annuler ou reporter.
- **Être prévenu** : une nouvelle demande, un message de l'usager ou une annulation préviennent les personnes du service, plus les gestionnaires de l'espace.

**Ce que l'usager voit du service** — Le service auquel son dossier est confié signe les courriels qu'il reçoit (« Communication, Ville de Châtillon », avec son courriel et son téléphone), figure sur la convention (« Dossier suivi par… ») et sur son dossier du portail (« Votre interlocuteur »). Les modèles de courriel disposent pour cela des variables `{{service}}`, `{{service_contact}}` et `{{{signature}}}`.

**Ce qui reste ouvert à tous les agents du périmètre**

- **Consulter** le dossier et le planning : deux services qui partagent une salle voient l'occupation l'un de l'autre.
- **Écrire dans le fil** du dossier (message à l'usager, note interne).

**La file de travail** — Pour un agent qui appartient à au moins un service, le compteur **Réservations** du menu, le bloc « À traiter » du tableau de bord et la liste des réservations se limitent par défaut aux dossiers de **ses services** et à ceux qui n'ont pas de service. Dans la liste, le filtre des services affiche alors **Mes services** ; **Tous les services** montre le reste, en consultation.

**Règles à connaître**

- Le droit par service **s'ajoute** aux droits existants : il faut toujours le droit d'écriture sur les réservations et avoir l'espace dans son périmètre.
- Un dossier **sans service** (circuit standard) se décide comme avant, par les agents chargés de l'espace.
- Un agent qui n'appartient à **aucun service** garde la vue d'ensemble mais ne décide pas sur un dossier confié à un service. Il encaisse en revanche toutes les factures : c'est le cas de la régie ou des finances.
- Un **administrateur** agit sur tous les dossiers.
- Un agent ne crée pas directement « Acceptée » ou « Confirmée » une demande qui revient à un autre service : il l'enregistre « À traiter ».
- Les blocages sans réservation, les vacations du personnel et les plannings types restent réglés par espace ou par site : ils ne touchent aucun dossier.

## 12.5 Les services et les délégations

**À quoi ça sert** — Déclarer les services de la Ville et les délégations des élus, sur lesquels les circuits s'appuient.

**Qui** — Les comptes qui ont un droit sur le domaine **Circuits et services** (Administration › **Circuits et services**) : la **lecture** pour consulter les services, les délégations, les circuits et la simulation, et pour exporter un circuit ; l'**écriture** pour les créer, les modifier, publier et importer ; la **suppression** pour supprimer un circuit. L'administrateur a tout ; le rôle Gestionnaire fourni a la lecture ; les autres rôles n'y ont pas accès, ce qui ne change rien à **Mes contrôles**, ouvert à tous les agents.

![Services](captures/processus-services.webp)

*Figure — les trois services du jeu de démonstration, avec leur responsable, leurs membres et le nombre de dossiers qui leur sont confiés.*

**Comment faire — un service**

1. Onglet **Services**, bouton **Nouveau service** (ou le crayon d'une ligne).
2. Saisissez le **Nom**, le **Courriel**, le **Téléphone**, choisissez le **Responsable** et cochez les **Membres** parmi les comptes du back-office. Un agent peut appartenir à plusieurs services.
3. Si une personne signe les conventions du service à la place du signataire de la collectivité, saisissez-la dans **Signataire des conventions** (prénom et nom) et sa **Qualité du signataire** (par exemple « Directeur de la communication »). Laissés vides, le signataire de Paramètres › Collectivité signe ; son nom est rappelé sous le champ.
4. Si le service a une régie raccordée au paiement en ligne, saisissez son **Numéro client PayFiP de la régie** (six chiffres, remis par la DGFiP à la signature de la convention PayFiP de cette régie) : les paiements en ligne des dossiers du service lui sont adressés. Laissez vide pour un service qui ne fait pas payer ; ses factures ne se règlent alors pas en ligne (ch. 9.23).
5. Pour une **suppléance**, choisissez le service dans **Suppléé par** et indiquez les dates **Du** et **Au** : pendant la période, les membres du service suppléant reçoivent aussi ses contrôles.
5. Cliquez sur **Enregistrer**.

![Délégations](captures/processus-delegations.webp)

*Figure — la délégation « Sports, vie associative et fêtes », confiée à Pierre Durand.*

**Les usagers d'un service** — Dans la fiche d'un service, **Usagers dont ce service est le référent** coche les types d'organisation qu'il suit (associations, entreprises, particuliers…), et **Parmi les associations** précise au besoin « sportives seulement » ou « non sportives seulement ». Le service de référence d'un usager est le premier service, dans l'ordre de la liste, qui suit son type. Il en découle trois choses :

- il est **prévenu** de l'inscription de l'usager ;
- il est seul (avec les administrateurs) à **valider sa fiche** ;
- les onglets **À valider** et **Pièces à vérifier** de la liste des usagers, le compteur du menu et l'alerte du tableau de bord ne montrent à un agent que les usagers de ses services, et ceux qui n'ont pas de référent.

Consulter et modifier une fiche reste ouvert à tous les agents qui ont l'écriture sur les usagers : une même association peut réserver un gymnase et une salle.

**Le signataire d'un service** — La convention et les avenants d'un dossier sont signés, pour la collectivité, par le signataire du **service auquel le dossier est confié** : son nom et sa qualité figurent dans « représentée par… » et dans le bloc de signature. Un service sans signataire, ou un dossier sans service, laisse signer le signataire de la collectivité (chapitre 9.2). Le changement vaut pour les conventions éditées ensuite ; une convention déjà éditée se réédite depuis la fiche du dossier (**Régénérer la convention**). L'attestation annuelle de valorisation reste signée par la collectivité. Dans la liste des services, le signataire est rappelé sous le nom du service.

**Voir sans décider** — L'interrupteur **Consulte tous les espaces, tous secteurs confondus** élargit ce que les agents d'un service *voient*, sans rien changer à ce qu'ils *décident*. Coché sur la Vie associative, par exemple, ses agents suivent l'occupation des gymnases alors qu'ils ne gèrent que des salles :

- le **Planning**, les listes **Espaces** et **Sites** et leurs fiches montrent tous les espaces ; sur ceux qu'ils ne gèrent pas, le planning ne propose ni réservation, ni déplacement, ni blocage, et les fiches n'ont pas de bouton de modification ;
- dans **Réservations**, le filtre **Tous les services** montre aussi les dossiers de ces espaces ; ouverts, ils portent le bandeau « Vous consultez ce dossier » et se lisent, sans fil de discussion à écrire, sans pièce à déposer, sans décision ;
- la file de travail ne change pas : compteurs du menu, alertes, liste par défaut et messages restent ceux des espaces dont l'agent a la charge.

Sur la liste des services, la mention « Consulte tous les espaces » est rappelée sous le nom du service.

**Les campagnes de créneaux d'un service** — Une campagne de créneaux est conduite par un service (chapitre 3.11) : ses membres l'ouvrent, la modifient, l'arbitrent et préviennent les demandeurs. Deux services peuvent mener leur campagne en même temps, sur des espaces distincts.

**Comment faire — une délégation** — Onglet **Délégations des élus**, bouton **Nouvelle délégation** : l'**Intitulé**, l'**Élu** et, si besoin, son **Suppléant**, qui est sollicité avec lui.

**Règles à connaître**

- Un service sans membre ou une délégation sans élu ne peut pas recevoir de contrôle : la publication d'un circuit qui s'adresse à lui est refusée.
- Appartenir à un service détermine les contrôles qu'un agent reçoit et les dossiers sur lesquels il décide (12.4) ; son rôle, son secteur et ses espaces continuent de s'appliquer.

## 12.6 Les circuits

**À quoi ça sert** — Décrire, pour chaque famille de demandes, le service qui les reçoit et les contrôles qui précèdent l'acceptation.

**Qui** — Les comptes qui ont l'écriture sur **Circuits et services** (chapitre 12.5) ; la lecture suffit pour consulter.

![Liste des circuits](captures/processus-circuits.webp)

*Figure — les circuits du jeu de démonstration, dans leur ordre d'examen, avec le circuit par défaut de chaque type de dossier.*

**Ce que l'on voit** — Pour chaque circuit : son **Ordre**, son nom, ce qu'il **Reçoit** (sa règle d'aiguillage en clair), le **Service**, ses **Contrôles** et sa **Version** (en service, brouillon en cours).

![Fiche d'un circuit](captures/processus-circuit.webp)

*Figure — la fiche d'un circuit : l'aiguillage, puis le logigramme du parcours, du « Début » à la « Fin », chaque contrôle avec ses boutons ; les versions en pied.*

**Ce que l'on voit — le parcours du dossier** — La fiche tient en un seul dessin, le **logigramme** du circuit, lu de haut en bas dans l'ordre où un dossier le traverse :

- en tête, la case **Aiguillage** dit la règle, l'ordre d'examen et le service, avec son bouton **Modifier** ;
- le logigramme tient en **une colonne**, entre deux bornes arrondies, **Début** et **Fin** ;
- un **rectangle** est une action : en tête **qui la fait** (l'usager ou l'association, ou le service auquel le circuit confie ses dossiers), puis son nom, puis en pastille le ou les **statuts** du dossier pendant cette action. Pour une réservation : *Déposer la demande*, *Instruire la demande*, *Compléter la demande*, *Accepter la demande*, *Signer la convention*, *Régler l'acompte*, *Confirmer la réservation*, *Clôturer après l'événement* ; pour une subvention : *Déposer le dossier*, *Instruire le dossier*, *Reporter l'avis de la commission*, *Enregistrer le vote du conseil*, *Verser la subvention* ;
- un **losange** pose une question, et l'on en sort par **oui** ou par **non** : « Demande complète ? » (non : *Compléter la demande*, qui revient à l'instruction ; cette boucle est de tous les circuits et ne se règle pas), « Demande acceptée ? » (non : la borne **Refusée**), « Acompte dû ? » (oui : *Régler l'acompte*, dessiné à droite, qui rejoint ensuite la colonne). Le premier losange d'une réservation, « L'espace demande une validation ? », traduit le réglage de l'espace réservé : si non, la demande est confirmée d'office et le trait de gauche la mène droit à *Confirmer la réservation* ;
- les rectangles en pointillé sont les **contrôles**, à l'endroit où ils s'insèrent : en tête **qui répond**, puis le nom du contrôle et sa nature, son moment, ce qu'il retient, son délai. Un contrôle demandé pour tous les dossiers est dans la colonne ; un contrôle qui ne vaut que dans un cas est à droite d'un losange (« Retenue sur caution ? », « Facture à émettre ? », « Réquisition ? », « Condition remplie ? »), et les autres dossiers descendent par « non ». Sa condition se lit en étiquette orange (« Seulement si : Montant TTC ≥ 1000 € ») ;
- le dessin suit le parcours du circuit : sans convention à signer, la case *Signer la convention* disparaît ; naissance imposée, le premier losange aussi ; sans passage en commission, la case de l'avis ;
- pour qui peut modifier, chaque contrôle porte ses **flèches** (monter, descendre), son **crayon** et sa **corbeille** ; sur les flèches du logigramme, un petit rond **+** en pointillé marque chaque endroit où **ajouter un contrôle** (avant la décision, avant un refus, après la décision) et ouvre le formulaire d'un nouveau contrôle, le moment déjà choisi ;
- les sorties d'un losange sont écrites en couleur : **oui** en vert, **non** en rouge.

Sur un écran étroit, le logigramme défile de gauche à droite dans son cadre. Jusqu'en janvier 2027, la fiche montrait le parcours en liste de cases empilées.

**Ce que l'on voit — les réglages du parcours** — Les réglages du parcours ne sont pas écrits à part : ils se lisent **dans le logigramme**, là où ils agissent, et c'est là qu'ils se changent. **Naissance** : le losange « L'espace demande une validation ? », dont le **crayon** ouvre la page **Naissance d'une demande** (le bouton du même nom, en haut du parcours, y mène aussi) ; si la naissance est imposée, le losange disparaît et une note, avec le crayon, se lit à côté de *Déposer la demande* (« Toute demande est instruite, quel que soit l'espace », ou « Toute demande est confirmée d'office, sans instruction »). **Convention** : la case *Signer la convention*, qui porte une **corbeille** ; sans signature, elle disparaît et *Accepter la demande* dit « Convention éditée sans signature », avec un **+** pour la remettre. Pour une subvention, de même, la case *Reporter l'avis de la commission*, ou la note « Sans passage en commission ». Un parcours venu d'un import et qui ne correspond à aucun réglage est dit « personnalisé » dans la case Aiguillage. La **corbeille** retire directement le réglage (la signature de la convention, l'avis de la commission), après confirmation, et dit au survol ce que le retrait entraîne ; là où il a été retiré, un **+** le remet. Ces deux réglages n'ont pas de formulaire. La naissance, qui a trois valeurs, ne se change que par le crayon. Comme toute modification, cela s'enregistre dans le brouillon.

**Comment faire — créer ou modifier un circuit**

1. Cliquez sur **Nouveau circuit**, ou ouvrez un circuit existant. Toute modification s'écrit dans un **brouillon** ; rien ne change pour les dossiers tant qu'il n'est pas publié.
2. Case **Aiguillage** › **Modifier** : choisissez le **service** et réglez la **règle**. Chaque critère est « Indifférent » par défaut ; ne renseignez que ceux qui comptent, et choisissez s'ils doivent tous être vrais ou si un seul suffit.
3. Ajouter un contrôle, par le rond **+** placé à l'endroit voulu du logigramme : le **Libellé**, la **Nature**, **Qui répond**, les **Réponses attendues** (une suffit, tous, la majorité), le **Moment** (déjà choisi d'après l'endroit du clic, à préciser : avant l'acceptation, le refus, une annulation ou une réquisition), un **Délai indicatif**, qui est mis **En copie** (facultatif), une **Consigne envoyée avec la demande** et l'option **Joindre le document du dossier** (facultatives), ce qui se passe **À l'échéance, sans réponse** (relancer, ou tenir le contrôle pour accordé), ce que lit l'usager, et les critères de **Quand le contrôle s'applique**.
4. Les flèches d'un contrôle le déplacent parmi ceux du même endroit du parcours ; le crayon l'ouvre, la corbeille le retire.
5. Pour un circuit de réservation, réglez le parcours sur le logigramme : la **corbeille** de la case *Signer la convention* pour ne plus faire signer (un **+** la remet), et **Naissance d'une demande** pour dire à quel statut naît une demande (selon l'espace, toujours « À traiter », toujours « Confirmée »), puis **Enregistrer**. Tout s'écrit dans le brouillon.
6. Vérifiez le **logigramme**, puis cliquez sur **Publier** et saisissez une note de version.

![Naissance d'une demande](captures/processus-parcours.webp)

*Figure — la page « Naissance d'une demande » du circuit « Terrain multisport · réservation simple ».*

![Règle d'aiguillage](captures/processus-aiguillage.webp)

*Figure — la règle d'aiguillage : un réglage par critère, regroupés par espace, demandeur et dossier.*

![Un contrôle](captures/processus-etape.webp)

*Figure — le contrôle « Visa facturation » : un visa demandé à la régie avant l'émission d'une facture, seulement si le montant atteint 1 000 €.*

**Les critères disponibles**

| Groupe | Critères |
| --- | --- |
| Espace | Secteur, site, espace |
| Demandeur | Type de demandeur, profil tarifaire, association sportive, association conventionnée, fiche validée |
| Dossier | Demande hors du délai de l'espace, événement ouvert au public, réservation récurrente, matériel demandé, origine (portail ou back-office), montant, participants, jours avant l'événement |

**Qui peut répondre à un contrôle** — un service ; le service du dossier ; le responsable du service du dossier ; l'élu d'une délégation ; les comptes d'un rôle.

**Règles à connaître**

- À la création d'un dossier, les circuits de son type (réservations, campagnes de créneaux, subventions) sont examinés dans l'**ordre** : le premier dont la règle est vraie le reçoit ; le **circuit par défaut** de ce type prend le reste. Il y en a un par type de dossier, sans règle. Un circuit n'est donc jamais en concurrence avec celui d'un autre type.
- La publication est refusée tant qu'il reste une incohérence (contrôle sans libellé, service sans membre, délégation sans élu, circuit sans règle) : la fiche les liste.
- Les dossiers en cours **gardent la version** de leur circuit ; la nouvelle version s'applique aux demandes créées ensuite.
- Un dossier en cours peut **rejoindre la version en service** : quand il en suit une autre, sa carte Circuit l'indique et l'agent qui l'instruit dispose du bouton **Passer à la version N** (réservation, subvention ou campagne). Les contrôles déjà demandés qui existent encore dans la nouvelle version sont conservés avec leur réponse ; ceux en attente qui n'existent plus sont annulés ; le dossier prend le service que désigne la nouvelle version (une campagne garde le sien). Le passage est inscrit à l'historique et ne se défait pas.
- Un circuit de réservation peut avoir un **parcours réduit** : il retire du cycle le statut « Signée » (pas de convention à signer), et lui seul. Le cycle complet, celui du Circuit standard, va de « À traiter » à « Archivée » en passant par « Complément demandé » (si l'agent en demande un), « Acceptée », « Signée », « Confirmée » et « Terminée » ; « Refusée » et « Annulée » en sont les sorties. Un **complément** peut toujours être demandé à l'usager, quel que soit le circuit : ce n'est plus un réglage depuis janvier 2027, et un circuit enregistré sans lui le retrouve. Le **logigramme** du circuit suit son parcours : sans signature, la case « Signer la convention » disparaît, « Accepter la demande » dit « Convention éditée sans signature » et « Régler l'acompte » porte « Paiement attendu » ; une naissance imposée retire le premier losange (et, si les demandes naissent confirmées, toute l'instruction). Sans signature, l'accord confirme le dossier, ou le place en « Paiement attendu » si un acompte est dû (chapitre 2) ; l'acompte est alors dit « à l'acceptation » sur le devis et la convention, et dès le simulateur de tarif du portail quand tous les circuits que la demande pourrait recevoir s'accordent (sinon il ne précise pas le moment). Le parcours fait partie de la version : il se règle dans le brouillon, s'exporte et s'importe avec elle, et le bandeau du brouillon signale « Parcours modifié ». Avec « Toujours Confirmée », les demandes du circuit ne sont plus instruites par un agent, même sur un espace qui demande une validation ; un agent qui saisit une réservation choisit toujours son statut. Enregistrer « Naissance d'une demande » remplace un parcours « personnalisé » venu d'un import par le cycle complet, avec la naissance choisie. Dans le jeu de démonstration, « Terrain multisport · réservation simple » en est un exemple.
- Un parcours incohérent (un dossier ne pourrait pas y naître, atteindre un statut ou finir archivé) empêche la publication : le message commence par « Parcours : ».
- Une réservation ne rejoint pas une version dont le parcours ignore son statut : un dossier « Complément demandé » attend la réponse de l'usager, ou repasse « À traiter », avant de basculer.
- **Abandonner le brouillon** revient à la version en service ; une version archivée se **reprend en brouillon**.
- **Exporter (fichier)**, dans le menu « ... » d'un circuit, télécharge sa définition en JSON : le brouillon s'il y en a un, sinon la version en service. **Importer un fichier…** la recharge dans le brouillon d'un circuit du même type (réservations, subventions ou campagnes) : aiguillage et contrôles sont remplacés, rien ne s'applique avant la publication. Services et délégations sont retrouvés par leur **nom** ; s'il en manque un, ou un rôle, l'import est refusé en le nommant. Les critères qui citent un espace, un site ou un profil gardent leurs identifiants : relisez-les après un import venu d'une autre base. L'export sert de sauvegarde avant une refonte, de modèle pour un circuit voisin, ou à passer d'une base d'essai à la base réelle.
- Un circuit qu'un dossier a suivi ne se supprime pas : désactivez-le.
- À l'installation, un seul circuit existe, le **Circuit standard**, sans service ni contrôle : les demandes se traitent comme avant le module.

## 12.7 Les circuits des subventions

**À quoi ça sert** — Dire quel service instruit une demande de subvention, si elle passe par la commission avant le vote, et quels contrôles précèdent le vote et le versement. Le reste du cycle (déposé, instruction, voté, versé) est celui du chapitre 7.

**Qui** — Administrateurs pour décrire les circuits ; le service instructeur pour s'en servir.

![Dossier de subvention instruit par le Service des sports](captures/subvention-circuit.webp)

*Figure — la demande d'une association sportive vue par Karim Benali, agent instructeur du Service des sports : il l'instruit, et la carte Circuit dit que le dossier passera par la commission.*

**Ce que décrit un circuit de subvention**

- son **aiguillage**, sur des critères propres aux subventions : association sportive, association conventionnée, type de subvention, première demande ou renouvellement, secteur d'instruction, montant demandé ;
- le **service instructeur** ;
- son **parcours** : le dossier passe-t-il par la **commission** avant le vote ? (sur le logigramme du circuit, la **corbeille** de la case *Reporter l'avis de la commission* la retire, un **+** la remet) ;
- des **contrôles avant le versement** : un visa ou une relecture qui retient l'enregistrement du versement d'une subvention votée ;
- des **contrôles avant le vote** : une relecture ou un visa qui retient le vote, ou un avis qui ne le retient pas, comme pour une réservation.

**Ce qui change sur un dossier**

- **Au dépôt**, le dossier rejoint son circuit et son service instructeur, qui est prévenu. Si l'agent renseigne ensuite le **secteur d'instruction**, le dossier est aiguillé de nouveau tant qu'il n'est pas soumis à la commission.
- **Instruire** le dossier (le prendre en instruction, le renvoyer comme incomplet, le compléter, le soumettre à la commission, reporter son avis, enregistrer le vote, refuser, marquer versée) revient aux personnes du service instructeur et aux administrateurs. Il faut les deux clés : le **rôle** donne le droit (écriture sur « Subventions »), le **service** désigne les dossiers. Les agents d'un autre service lisent « Ce dossier est instruit par … » ; un membre du service dont le rôle n'a que la lecture lit « votre rôle n'a pas l'écriture sur les subventions ».
- **Les pièces du dossier** (dépôt, retrait, date de validité) se gèrent elles aussi dans le service instructeur : un agent d'un autre service les consulte, sans pouvoir en déposer ni en retirer.
- **Avec la commission**, l'instruction mène au statut « Avis de la commission » : le service reporte l'avis rendu, puis enregistre le vote. **Sans elle**, le bouton **Soumettre à la commission** disparaît et l'instruction mène directement à **Enregistrer le vote** ; la frise du dossier n'a pas de jalon « Commission ».
- La carte **Circuit** du dossier dit en une phrase si son circuit passe par la commission, puis liste les contrôles avant le vote et avant le versement.

**Comment faire**

1. **Circuits et services** › **Nouveau circuit**, type de dossier **Subventions**.
2. Réglez l'aiguillage et le service instructeur ; dans **Parcours**, laissez ou retirez le passage en commission ; puis ajoutez les contrôles : au moment **Avant le vote de la subvention** ou **Avant le versement de la subvention**, une relecture, un visa ou un avis.
3. Simulez sur un dossier (numéro en S…), puis publiez.

**Règles à connaître**

- Sans circuit de subvention publié, l'instruction demande l'écriture sur les subventions et tout dossier passe par la commission.
- Le passage en commission est la règle : un circuit ne fait que le retirer. La délibération du conseil municipal ne se retire pas : c'est elle qui attribue la subvention.
- Un dossier garde le circuit de son dépôt ; il n'en change plus une fois soumis à la commission. Retirer la commission d'un circuit ne touche pas les dossiers en cours, qui gardent le parcours de leur version ; un dossier déjà soumis à la commission se vote normalement.
- Aucun élu n'est consulté dans l'application : la commission et le conseil municipal se réunissent hors de CityRésa, et le service reporte leur avis et leur délibération (chapitre 7.3 et 7.4).
- Un contrôle **avant le versement** retient **Marquer versée** de la même façon, sur une subvention votée : le contrôle est demandé d'office avec le montant accordé, et le versement s'enregistre une fois l'accord donné. Dans le jeu de démonstration, la régie (rôle Financier) vise le versement des « autres associations ».
- Un contrôle **avant le vote** se comporte comme sur une réservation : si une relecture ou un visa s'applique, **Enregistrer le vote** est retenu, le contrôle est demandé d'office avec le montant envisagé, et le vote se refait une fois l'accord donné. Il se demande aussi à l'avance depuis la carte Circuit, se retrouve dans **Mes contrôles** de la personne attendue et se relance en cas de retard. Un refus de la demande clôt les contrôles encore ouvertes. Dans le jeu de démonstration, la Communication relit avant le vote toute demande d'au moins 2 500 €.
- L'association connaît son interlocuteur : les courriels du dossier (accusé de réception, dossier à compléter, décision) sont signés du service instructeur, avec son courriel et son téléphone ; le bandeau du dossier sur le portail indique « Votre interlocuteur » ; le PDF du dossier et la notice sur les données personnelles nomment ce service. Une coordonnée que le service n'a pas reprend celle des réglages des subventions. Un dossier encore en rédaction n'a pas de service : le contact général s'affiche.
- Un élu n'instruit jamais, même membre d'un service : son rôle n'a que la lecture sur les subventions. Il peut en revanche répondre à un contrôle (un visa avant le vote, par exemple) si un circuit le lui adresse.
- Appartenir au service instructeur ne donne aucun droit que le rôle n'a pas. Le rôle Agent fourni n'a que la lecture sur les subventions : pour qu'un agent instruise, donnez-lui un rôle qui a l'écriture. Le jeu de démonstration le fait avec un rôle **Agent instructeur** (celui de l'agent, plus l'écriture sur les subventions), attribué à Karim Benali.
- La liste des subventions se filtre par **service instructeur** (chapitre 7), le planning par **service du dossier** (chapitre 3.5), les paiements par **service du dossier** (chapitre 6.1) ; le PDF d'une facture nomme ce service.
- Le compteur **Subventions** du menu suit la file de travail de l'agent : les dossiers de ses services et ceux sans service.

## 12.8 Les circuits des campagnes de créneaux

**À quoi ça sert** — Soumettre l'attribution des créneaux d'une campagne (chapitre 3.12) à un élu, ou à une relecture, avant que les demandeurs soient prévenus.

**Qui** — Administrateurs pour décrire le circuit ; le service qui conduit la campagne et la personne sollicitée pour s'en servir.

**Marche à suivre**

1. Dans **Circuits et services**, créez un circuit de type **Campagnes de créneaux**.
2. Ajoutez un contrôle : son seul moment est **Avant de prévenir les demandeurs**. Un visa ou une relecture retient l'envoi ; un avis ne le retient pas.
3. Si vous tenez plusieurs circuits, réglez l'aiguillage sur le **secteur** des espaces de la campagne. Le service n'est pas à désigner : c'est celui qui conduit la campagne.
4. Publiez.

**Ce que voit le service**

- Dès que le dépôt est clos, la fiche de la campagne porte une carte **Circuit** : le circuit suivi, les contrôles et leur état, le bouton **Demander**.
- **Prévenir les demandeurs** est retenu tant qu'un visa ou une relecture manque : le contrôle est demandé d'office, avec le bilan de l'arbitrage (vœux attribués, refusés, en attente). L'envoi se refait une fois l'accord donné.
- La personne sollicitée retrouve la campagne dans **Mes contrôles**, l'ouvre en lecture et répond ; un retard est relancé comme pour un dossier.

**Règles à connaître**

- Une campagne rejoint son circuit à la clôture du dépôt et garde la version alors publiée.
- Le visa retient l'**annonce** des décisions, pas l'arbitrage : un vœu attribué crée son dossier aussitôt, mais l'association n'en est prévenue qu'après l'accord. En cas de refus du visa, revoyez l'arbitrage (un vœu décidé se remet en attente) puis redemandez le contrôle.
- Un visa accordé vaut pour la suite de la campagne : les décisions prises ensuite s'envoient sans nouvelle demande. Redemandez le contrôle vous-même si l'arbitrage a beaucoup changé.
- Les réponses sont tracées dans le journal d'audit, la campagne n'ayant pas d'historique propre.
- La simulation (12.9) accepte aussi une campagne.
- Dans le jeu de démonstration, le circuit « Campagnes de créneaux » demande le visa de l'élu délégué sur toute campagne.

## 12.9 La simulation

**À quoi ça sert** — Vérifier, avant de publier, ce qui arriverait à un dossier.

**Qui** — Les comptes qui ont la lecture sur **Circuits et services**.

![Simulation](captures/processus-simulation.webp)

*Figure — la simulation sur un dossier de location : le circuit retenu, les circuits écartés et pourquoi, le contrôle qui s'ouvrirait et la personne sollicitée.*

**Comment faire**

1. Cliquez sur **Simuler** et saisissez le numéro d'un dossier existant : une réservation (R…) ou une demande de subvention (S…). Pour une campagne de créneaux, laissez le numéro vide et choisissez-la dans la liste **ou une campagne de créneaux**.
2. Cochez **Avec les brouillons** pour tester ce que vous n'avez pas encore publié.
3. Lisez le résultat : le circuit retenu, son parcours pour une réservation (« Cycle complet », ou ce qu'il retire) et le service, chaque circuit examiné avec la raison de son sort, les contrôles qui s'ouvriraient et les personnes sollicitées, et à droite tout ce que les règles lisent du dossier.

**Règles à connaître** — La simulation n'enregistre rien et n'envoie rien. Pour une subvention, elle liste les contrôles avant le vote et avant le versement. Pour une campagne, le service affiché est celui qui la conduit, et le seul fait lu est le secteur de ses espaces.
