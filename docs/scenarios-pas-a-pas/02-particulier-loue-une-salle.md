# Scénario 2 — Communication : un particulier loue une salle

**Ce que l'on va faire** — Martine Dupont, habitante de Châtillon, veut la Salle Gabriel Péri pour
un anniversaire. La Communication instruit la demande, fait signer la convention, encaisse
l'acompte, remet les clés, puis solde le dossier. C'est le cycle de référence : tous les autres
en sont des variantes.

**Durée** — 40 minutes.

**Comptes** — Martine Dupont (portail), Sophie Martin (back-office, pour la Communication),
Pierre Durand (back-office, pour un visa). Pour les variantes : Antoine Garcia, Nadia Lefèvre,
Camille Roche.

**Avant de commencer** — Le portail est ouvert. Gardez deux fenêtres : une fenêtre normale pour
le back-office, une fenêtre de navigation privée pour le portail. Gardez aussi sous les yeux la
console du serveur de développement : les courriels y sont simulés, et c'est là que vous lirez le
code de signature. Le mot de passe commun des comptes de démonstration est dans le `README.md`.
Les dates sont données en relatif : choisissez un jour hors jours fériés.

## A. La demande

> **Vous êtes** Martine Dupont, usager (particulier de la commune). Fenêtre de navigation
> privée, compte `martine.dupont@exemple.fr`.

1. Dans la fenêtre privée, ouvrez `http://localhost:3000/portail`, cliquez sur **Se connecter**
   et connectez-vous avec le compte de Martine.

   ✔ **Résultat attendu** : vous arrivez sur **Mes réservations**.

2. Dans la barre du haut, cliquez sur **Espaces**, puis sur la carte de la **Salle Gabriel
   Péri**.

   ✔ **Résultat attendu** : la fiche de la salle s'ouvre, avec ses photos, l'encadré des
   conditions à droite et les rubriques **Tarifs**, **Simulateur de tarif**, **Horaires
   d'ouverture** et **Disponibilités**.

3. Lisez la rubrique **Tarifs**.

   ✔ **Résultat attendu** : les tarifs affichés sont ceux du profil « Particulier de la
   commune » : 35 € l'heure, 120 € la demi-journée, 200 € la journée.

4. Dans la rubrique **Simulateur de tarif**, indiquez une **Date**, un **Début** et une **Fin**,
   puis cliquez sur **Calculer**.

   ✔ **Résultat attendu** : le détail du prix s'affiche, avec le total, l'acompte et la caution.

5. Cliquez sur **Demander une réservation**. Dans **1. Quand ?**, saisissez une **Date** dans
   **trois jours**, une **Heure de début** `14:00` et une **Heure de fin** `22:30` (la salle
   ferme à 22 h 30 le samedi ; au-delà, le devis signale « Le créneau sort des horaires
   d'ouverture de l'espace. »).

   ✔ **Résultat attendu** : la demande est refusée, car la salle se demande au moins 10 jours à
   l'avance. Le calendrier du champ **Date** grise les jours trop proches ; si vous saisissez la
   date au clavier, le **Devis estimatif** affiche « La demande doit être déposée au moins 10
   jour(s) à l'avance. » et le navigateur bloque l'envoi sur le champ **Date**.

6. Remplacez la **Date** par un samedi dans **trois semaines**, en gardant `14:00` et `22:30`.

   ✔ **Résultat attendu** : le **Devis estimatif**, à droite, se calcule. L'unité la moins
   chère est retenue d'office : ici la journée (200 €) plutôt que huit heures et demie.

7. Dans **2. Votre événement**, saisissez `Anniversaire` dans **Objet de la réservation** et
   `40` dans **Nombre de participants prévus**.

8. Dans **3. Options et matériel**, cochez l'option **Ménage**. Dans **Matériel à mobiliser**,
   saisissez une quantité de tables (**Tables rectangulaires 6 places**) et de chaises
   (**Chaises pliantes**). Notez le nombre de chaises demandé : il servira à l'étape 40.

   ✔ **Résultat attendu** : le devis se met à jour à chaque choix (une ligne par option et par
   matériel) et annonce une caution de 400 €. L'acompte de 30 % y figure aussi
   (« dont acompte à la signature »).

9. Dans **4. Récapitulatif**, cochez **J'ai lu et j'accepte le règlement et les conditions de
   réservation**, puis cliquez sur **Envoyer ma demande**.

   ✔ **Résultat attendu** : la page du dossier s'ouvre avec le message « Demande envoyée : vous
   recevrez une réponse par courriel. », au statut **À l'étude**, avec la phrase « Votre
   demande est bien reçue… » ; ses **Montants** indiquent l'acompte de 30 % et la caution. Le
   dossier figure aussi dans **Mes réservations**. Notez son numéro. Dans la console du serveur,
   une ligne « Courriel (simulé) → … » montre le courriel d'accusé de réception.

## B. L'instruction

> **Vous êtes** Sophie Martin, agent (rôle Gestionnaire, membre de la Communication). Fenêtre du
> back-office, compte `sophie.martin@exemple.fr`.

10. Dans la fenêtre du back-office, ouvrez `http://localhost:3000` et connectez-vous avec le
    compte de Sophie. Regardez la cloche des notifications, dans la barre du haut, et le
    compteur vert à côté de **Réservations**, dans le menu de gauche.

    ✔ **Résultat attendu** : une notification signale la nouvelle demande ; le compteur de
    **Réservations** a augmenté d'un.

11. Dans le menu de gauche, cliquez sur **Réservations**, puis sur l'onglet **À traiter**. Sur
    le dossier de Martine, cliquez sur **Répondre**.

    ✔ **Résultat attendu** : la fiche du dossier s'ouvre. À gauche, la carte **Une décision est
    attendue**. À droite, les sections **Événement**, **Demandeur** (avec le profil tarifaire),
    **Matériel** (articles « À sortir ») et **Montants**.

12. Dans la carte de décision, cliquez sur le lien **J'ai besoin d'informations**. Dans
    **Message à l'usager**, demandez l'attestation d'assurance, puis cliquez sur **Envoyer**.

    ✔ **Résultat attendu** : le statut passe à **Complément demandé** (la pastille « À traiter » est alors suivie d'une seconde, bleue : une bulle à point d'interrogation, dont l'infobulle dit « Complément demandé à l'usager le… »). Le message figure dans le
    **Fil de discussion**.

> **Vous êtes** Martine Dupont, usager (particulier de la commune). Fenêtre de navigation
> privée, compte `martine.dupont@exemple.fr`.

13. Dans la fenêtre privée, cliquez sur **Mes réservations**, puis sur **Voir le dossier** en
    face de l'anniversaire.

    ✔ **Résultat attendu** : dans **Mes réservations**, la phrase du dossier est devenue « La
    collectivité vous a demandé des précisions… ». Le message de Sophie se lit dans la rubrique
    **Messages** du dossier.

14. Dans la rubrique **Messages**, écrivez une réponse, puis cliquez sur **Envoyer**.

15. Dans la rubrique **Documents**, choisissez un fichier de votre poste (un PDF ou une image
    quelconque), choisissez la **Nature** « Attestation d'assurance », puis cliquez sur
    **Déposer**.

    ✔ **Résultat attendu** : le fichier apparaît dans les documents du dossier.

> **Vous êtes** Sophie Martin, agent (rôle Gestionnaire, membre de la Communication). Fenêtre du
> back-office, compte `sophie.martin@exemple.fr`.

16. Dans le menu de gauche, cliquez sur **Messages**.

    ✔ **Résultat attendu** : la conversation du dossier de Martine est « à répondre » : elle
    figure dans l'onglet **À répondre**, avec le bouton **Répondre**.

17. Cliquez sur **Répondre** pour rouvrir le dossier, puis dépliez la section **Documents**.

    ✔ **Résultat attendu** : la pièce déposée par Martine est dans la section **Documents**.

18. Dans le **Fil de discussion**, écrivez un texte dans la zone **Écrire à l'usager…**, cochez
    **Note interne (invisible pour l'usager)**, puis cliquez sur **Envoyer**.

    ✔ **Résultat attendu** : la note apparaît dans le fil avec la pastille « Note interne ».

19. Passez dans la fenêtre privée de Martine et rechargez la page de son dossier.

    ✔ **Résultat attendu** : dans la rubrique **Messages**, Martine ne voit pas la note interne.

20. Revenez dans la fenêtre du back-office, sur le dossier. Cliquez sur **Approuver** : un
    panneau s'ouvre sur la droite. Vérifiez le récapitulatif (espace, dates, demandeur et
    profil). Lisez le montant sous **Tarification**. Dans
    **Message à l'usager**, saisissez des consignes, puis cliquez sur **Approuver**.

    ✔ **Résultat attendu** : le statut passe à **À signer**. Dans la section **Caution & états
    des lieux**, la caution est « attendue ».

21. En haut de la fiche, ouvrez le menu « … », puis cliquez sur **Convention (PDF)**.

    ✔ **Résultat attendu** : la convention a bien été générée et s'ouvre en PDF.

## C. La signature et l'acompte

> **Vous êtes** Martine Dupont, usager (particulier de la commune). Fenêtre de navigation
> privée, compte `martine.dupont@exemple.fr`.

22. Dans la fenêtre privée, cliquez sur **Mes réservations**.

    ✔ **Résultat attendu** : la pastille rose à côté de **Mes réservations**, dans la barre du
    haut, compte les conventions à signer. Elle a augmenté d'un : Martine avait déjà une
    convention en attente dans le jeu de démonstration, elle passe donc de 1 à 2.

23. Cliquez sur **Voir le dossier**. Dans la carte **Signer la convention**, cliquez sur **Lire
    la convention (PDF)**.

    ✔ **Résultat attendu** : la convention reprend la salle, la date, le devis et l'identité de
    la Ville.

24. Dans **Étape 1 · Recevoir mon code**, cliquez sur **Recevoir mon code**. Lisez le code à six
    chiffres dans la console du serveur (ligne « SMS (simulé) → … » ou « Courriel (simulé) →
    … »).

25. Dans **Étape 2 · Signer**, saisissez d'abord un mauvais code, par exemple `000000`, dans
    **Code reçu (6 chiffres)**. Vérifiez **Votre nom complet**, cochez **J'ai lu la convention
    et j'en accepte les termes**, puis cliquez sur **Signer la convention**.

    ✔ **Résultat attendu** : la signature est refusée ; à droite du champ du code, passé en rouge,
    le message donne le nombre d'essais restants : « Code incorrect. Il vous reste … essais. »

26. Recommencez avec le bon code : saisissez-le dans **Code reçu (6 chiffres)**, vérifiez
    **Votre nom complet**, cochez la case, puis cliquez sur **Signer la convention**.

    ✔ **Résultat attendu** : le statut passe à **À régler** (« Paiement attendu » pour la Ville). La phrase du dossier indique que
    « votre réservation sera confirmée à réception de l'acompte ». Dans la rubrique
    **Factures & caution**, la facture d'acompte (30 %) et la caution de 400 € (numérotée
    C…) sont « À payer » : elles sont parties ensemble, dans un seul courriel « Vos documents
    de paiement », PDF joints (console du serveur).

> **Vous êtes** Sophie Martin, agent (rôle Gestionnaire, membre de la Communication). Fenêtre du
> back-office, compte `sophie.martin@exemple.fr`.

27. Dans la fenêtre du back-office, rechargez la fiche du dossier et dépliez la section
    **Convention & signature**.

    ✔ **Résultat attendu** : la section indique « Signée le… », le signataire, le mode
    électronique et l'adresse IP.

28. Dans le menu de gauche, cliquez sur **Paiements**. Dans la liste, cliquez sur le numéro de
    la facture d'acompte du dossier de Martine.

    ✔ **Résultat attendu** : la fiche de la facture s'ouvre, au statut **À payer**.

29. Cliquez sur **Enregistrer un paiement**. Laissez le **Montant (€)** proposé, choisissez le
    **Mode** « Chèque », saisissez une **Référence**, par exemple `CHQ 0001`, puis cliquez sur
    **Enregistrer**.

    ✔ **Résultat attendu** : la facture passe à **Payée**. Le dossier passe à **Confirmée**
    tout seul. Dans la console, Martine reçoit le courriel « Paiement reçu ».

## D. Avant et après l'événement

> **Vous êtes** Sophie Martin, agent (rôle Gestionnaire, membre de la Communication). Fenêtre du
> back-office, compte `sophie.martin@exemple.fr`.

30. Rouvrez le dossier : dans le menu de gauche, cliquez sur **Réservations**. La carte du
    dossier de Martine porte la pastille orange **Caution à encaisser** ; cliquez sur son titre.

    ✔ **Résultat attendu** : la carte de décision s'intitule « Confirmée, caution attendue » et
    rappelle la caution de 400 € à encaisser, avec son numéro C… : elle a été émise à la
    signature, en même temps que l'acompte.

31. Dans la section **Caution & états des lieux**, cliquez sur **Marquer encaissée**.

    ✔ **Résultat attendu** : la caution est « encaissée » ; la carte de décision redevient
    « Réservation confirmée ».

32. Dans le menu de gauche, cliquez sur **Planning**. Avec les flèches de la période, allez à la
    semaine de l'anniversaire.

    ✔ **Résultat attendu** : le créneau est sur la grille, sur la ligne de la Salle Gabriel
    Péri.

33. Dans la grille, cliquez sur le nom **Salle Gabriel Péri** pour n'afficher que cette salle (le filtre **Espaces**, le bouton à la porte à droite de la barre, fait la même chose), puis cliquez sur la flèche
    du bouton des éditions (**Semaine A4**), choisissez **Feuille de salle** et cliquez
    sur le bouton, devenu **Feuille de salle**.

    ✔ **Résultat attendu** : dès que la salle est seule à l'écran, la semaine devient son
    **agenda** : les jours en colonnes, les heures en ordonnée, le créneau posé à ses heures.
    La feuille de salle s'ouvre ensuite en aperçu PDF.

34. Revenez sur le dossier (un clic sur l'étiquette du créneau, dans le planning, l'ouvre). Dans
    la section **Matériel**, cliquez sur **Sortie** sur la ligne de chaque article.

    ✔ **Résultat attendu** : chaque article porte la pastille « Sorti », avec la date.

35. Dans la section **Caution & états des lieux**, bloc **État des lieux d'entrée**, cliquez sur
    **Faire l'état des lieux**. Saisissez des **Observations**, saisissez `Martine Dupont` dans
    **Usager présent (nom)**, puis cliquez sur **Enregistrer**.

    ✔ **Résultat attendu** : l'état des lieux d'entrée est daté.

36. Passez dans la fenêtre privée de Martine, rechargez son dossier et ouvrez la rubrique
    **Caution & états des lieux**.

    ✔ **Résultat attendu** : Martine voit l'état des lieux d'entrée dans son dossier.

37. Revenez dans la fenêtre du back-office. Pour le test, sans attendre la date de l'événement,
    cliquez sur **Terminer** dans la carte de décision du dossier, puis sur **Confirmer** dans
    la fenêtre « Marquer cette réservation comme terminée ? ».

    ✔ **Résultat attendu** : le statut passe à **Terminée**.

38. Dans la section **Caution & états des lieux**, bloc **État des lieux de sortie**, cliquez
    sur **Faire l'état des lieux**, remplissez-le comme à l'étape 35, puis cliquez sur
    **Enregistrer**.

    ✔ **Résultat attendu** : l'état des lieux de sortie est daté.

39. Dans la section **Matériel**, cliquez sur **Retour** sur la ligne des tables. Laissez les
    **Unités rendues** au complet, puis cliquez sur **Constater le retour**.

40. Cliquez sur **Retour** sur la ligne des chaises. Dans **Unités rendues**, saisissez le
    nombre de chaises demandé **moins une**, puis cliquez sur **Constater le retour**.

    ✔ **Résultat attendu** : la ligne des chaises porte la pastille « Rendu avec manquants ».

41. Dans le menu de gauche, cliquez sur **Matériel**, puis ouvrez la fiche des **Chaises
    pliantes**.

    ✔ **Résultat attendu** : le stock utilisable de l'article a baissé d'une unité (**Hors
    service** : 1, pour un **Stock total** inchangé) ; le **Journal des mouvements** porte la
    ligne « Manquant au retour » du dossier.

42. Rouvrez le dossier de Martine et dépliez la section **Factures & caution**.

    ✔ **Résultat attendu** : la facture de solde y figure déjà. Elle est partie toute seule
    quand le dossier est passé **Terminée** (avant cela, elle serait partie sept jours avant
    l'événement). Son montant est le total du dossier moins l'acompte.

43. Cliquez sur le numéro de la facture de solde, puis enregistrez son paiement comme à l'étape
    29 : **Enregistrer un paiement**, un **Mode**, une **Référence**, **Enregistrer**.

    ✔ **Résultat attendu** : la facture de solde passe à **Payée**.

44. Rouvrez le dossier. Dans la section **Caution & états des lieux**, cliquez sur **Retenir
    tout ou partie**. Saisissez `20` dans **Montant retenu (€)** et `chaise manquante` dans
    **Motif**, puis cliquez sur **Retenir**.

    ✔ **Résultat attendu** : la retenue est **suspendue**. Un message jaune l'indique : le
    « Visa retenue caution » est demandé d'office, avec le montant et le
    motif. Martine n'est pas encore prévenue.

45. Déconnectez-vous : en bas à gauche, cliquez sur le nom **Sophie Martin**, puis sur
    **Déconnexion**.

> **Vous êtes** Pierre Durand, élu (rôle Élu). Fenêtre du back-office, compte
> `pierre.durand@exemple.fr`.

46. Connectez-vous avec le compte de Pierre. Dans le menu de gauche, cliquez sur **Mes contrôles**.

    ✔ **Résultat attendu** : l'onglet **Pour moi** liste le visa demandé sur le dossier de
    Martine, avec le montant et le motif de la retenue envisagée.

47. Cliquez sur le dossier pour le lire, revenez à **Mes contrôles**, puis cliquez sur la coche
    **Visa accordé** en face du dossier de Martine. Dans la fenêtre qui s'ouvre, le **Commentaire** est
    facultatif : validez avec **Visa accordé**.

    ✔ **Résultat attendu** : le contrôle quitte la liste de Pierre. Sophie est prévenue par la
    cloche (vous le vérifierez à l'étape suivante).

48. Déconnectez-vous : cliquez sur **Pierre Durand** en bas à gauche, puis sur **Déconnexion**.

> **Vous êtes** Sophie Martin, agent (rôle Gestionnaire, membre de la Communication). Fenêtre du
> back-office, compte `sophie.martin@exemple.fr`.

49. Reconnectez-vous avec le compte de Sophie. Regardez la cloche des notifications.

    ✔ **Résultat attendu** : une notification annonce la réponse de Pierre.

50. Rouvrez le dossier de Martine. Dans la section **Caution & états des lieux**, cliquez de
    nouveau sur **Retenir tout ou partie**. Saisissez `20` dans **Montant retenu (€)** et le
    même **Motif**, `chaise manquante`, puis cliquez sur **Retenir**.

    ✔ **Résultat attendu** : sous le seuil de 500 €, la retenue est enregistrée sans autre
    validation.

> **Vous êtes** Martine Dupont, usager (particulier de la commune). Fenêtre de navigation
> privée, compte `martine.dupont@exemple.fr`.

51. Dans la fenêtre privée, cliquez sur **Mes réservations**, puis sur l'onglet **Passées et
    archivées**. Cliquez sur **Voir le dossier** en face de l'anniversaire.

    ✔ **Résultat attendu** : la frise du dossier est complète. La rubrique **Factures** compte
    trois factures (acompte, solde, caution). La rubrique **Caution & états des lieux** montre
    la caution retenue en partie, avec le **Motif de la retenue**. La rubrique **Historique**
    retrace le dossier.

> **Vous êtes** Sophie Martin, agent (rôle Gestionnaire, membre de la Communication). Fenêtre du
> back-office, compte `sophie.martin@exemple.fr`.

52. Dans la fenêtre du back-office, sur le dossier de Martine, dépliez la section
    **Historique**.

    ✔ **Résultat attendu** : chaque étape ci-dessus y figure, horodatée, avec son auteur.

## E. Variantes à essayer

> **Vous êtes** Antoine Garcia, usager (particulier extérieur). Fenêtre de navigation privée,
> compte `antoine.garcia@exemple.fr`.

53. Dans la fenêtre privée, déconnectez Martine (clic sur le prénom **Martine** en haut à
    droite, puis **Déconnexion**) et connectez-vous avec le compte d'Antoine. Ouvrez
    **Espaces**, la **Salle Gabriel Péri**, puis **Demander une réservation**, et saisissez une
    journée dans trois semaines.

    ✔ **Résultat attendu** : le devis applique le tarif « extérieur » : 400 € la journée.

54. Toujours avec Antoine, demandez un créneau **déjà pris** sur la même salle (à plus de dix jours, le délai de la
    salle : par exemple le dimanche du dossier R260020, « Baby shower », de `15:00` à `17:00`). Saisissez un
    **Objet**, un **Nombre de participants prévus**, cochez l'acceptation du règlement, puis
    cliquez sur **Envoyer ma demande**.

    ✔ **Résultat attendu** : dès la saisie, le devis signale « Créneau indisponible ». À
    l'envoi, la demande n'est pas créée : le portail propose la liste d'attente (**Me prévenir
    si le créneau se libère**) et des **Créneaux équivalents libres**.

> **Vous êtes** Nadia Lefèvre, agent (rôle Agent, membre de la Communication). Fenêtre du
> back-office, compte `nadia.lefevre@exemple.fr`.

55. Dans la fenêtre du back-office, déconnectez Sophie et connectez-vous avec le compte de
    Nadia. Dans **Réservations**, onglet **À traiter**, ouvrez avec **Répondre** une demande de
    salle d'un particulier ou d'une entreprise. Cliquez sur **Décliner**, saisissez un **Motif
    du refus**, puis validez avec **Décliner**.

    ✔ **Résultat attendu** : le refus est retenu. Le circuit demande le visa de la responsable
    du service, Camille Roche.

> **Vous êtes** Camille Roche, agent (rôle Agent, responsable de la Communication). Fenêtre du
> back-office, compte `camille.roche@exemple.fr`.

56. Déconnectez Nadia et connectez-vous avec le compte de Camille. Dans le menu de gauche,
    cliquez sur **Mes contrôles**, puis sur la coche **Visa accordé** en face de la demande de Nadia, et
    validez avec **Visa accordé** dans la fenêtre qui s'ouvre.

    ✔ **Résultat attendu** : le contrôle quitte la liste de Camille.

> **Vous êtes** Nadia Lefèvre, agent (rôle Agent, membre de la Communication). Fenêtre du
> back-office, compte `nadia.lefevre@exemple.fr`.

57. Déconnectez Camille et reconnectez-vous avec le compte de Nadia. Rouvrez le dossier et
    déclinez-le de nouveau : **Décliner**, le **Motif du refus**, **Décliner**.

    ✔ **Résultat attendu** : cette fois le refus est enregistré.

58. Sur le même dossier, cliquez sur **Rouvrir**, puis sur **Confirmer**.

    ✔ **Résultat attendu** : la demande repasse « À traiter ».

59. Ouvrez un dossier au statut **À signer** (onglet **À signer** de la liste des
    réservations), de moins de 1 000 € : par exemple R260017. Dans la carte **Convention à signer**, cliquez sur **Marquer signée
    (papier)**, saisissez le **Nom du signataire**, puis cliquez sur **Marquer signée**.

    ✔ **Résultat attendu** : la convention est enregistrée comme signée sur papier, sans
    signature en ligne (mode « Papier, enregistrée par un agent »), et le dossier avance : il
    passe à **Paiement attendu** et sa facture d'acompte est émise.

## Ce qu'il faut retenir

- Le **délai minimal** de l'espace s'impose à l'usager : la Salle Gabriel Péri se demande au
  moins 10 jours à l'avance.
- Le **profil tarifaire** est déduit du type d'usager et du code postal.
- L'**unité la moins chère** est retenue d'office (la journée plutôt que huit heures et demie).
- Les statuts s'enchaînent : À traiter, Complément demandé, À signer, Paiement attendu, Confirmée, Terminée.
- L'**acompte** et la **caution** partent ensemble à la signature ; l'acompte réglé confirme
  le dossier ; le **solde** part tout seul, avant l'événement ou à la clôture.
- La **caution** a son propre cycle : attendue, encaissée, puis restituée ou retenue.
- Les **manquants** de matériel ne sont pas facturés d'office : l'agent les retient sur la
  caution ou les facture à la main.
