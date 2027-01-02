# Scénario 16 — Trois comptes, trois services

**Ce que l'on va faire** — Sans rien régler, on prend tour à tour les comptes de Nadia, de
Camille et d'Hélène pour voir ce que chaque service peut faire, et ce que l'usager en perçoit.
On regarde ensuite ce qui se passe quand un contrôle de circuit dépasse son échéance. Une
variante prolonge ce dernier point : le silence qui vaut accord.

**Durée** — 20 minutes.

**Comptes** — Nadia Lefèvre, Camille Roche, Hélène Petit, Sophie Martin, Karim Benali, Pierre
Durand, l'administrateur (pour une variante), l'usager du dossier approuvé à l'étape 4,
Jean-Luc Vandamme.

**Avant de commencer** — Le portail est ouvert. Gardez deux fenêtres : une fenêtre normale pour
le back-office (`http://localhost:3000`), une fenêtre de navigation privée pour le portail
(`http://localhost:3000/portail`). Gardez aussi visible la **console** du serveur de
développement : les courriels y sont simulés et s'y lisent. Ayez un terminal ouvert dans le
dossier du projet pour les commandes. Le mot de passe commun des comptes de démonstration est
dans le `README.md`. Si vous venez de jouer le scénario 15, vérifiez que Sophie Martin a bien
été remise dans la Communication, et retirez la suppléance de la Vie associative si elle court
encore (Administration › **Processus et circuits** › **Services** › crayon de **Vie
associative** › **Suppléé par** : « — personne — ») : tant qu'elle dure, Nadia et Camille
décident aussi pour la Vie associative, et les constats des parties A, D et E ne tiennent plus.

Les parties J et K supposent que le dossier R260006 attend encore son visa et que son circuit
est en version 1. Le scénario 14 accorde ce visa et republie le circuit : si vous l'avez joué,
rechargez le jeu de démonstration (`pnpm db:demo --reset`) avant ces deux parties.

Pour changer de compte dans le back-office : cliquez sur le nom en bas à gauche, puis sur
**Déconnexion**, et connectez-vous avec le compte suivant.

## A. Nadia Lefèvre, à la Communication

> **Vous êtes** Nadia Lefèvre, agent (rôle Agent). Fenêtre du back-office, compte
> `nadia.lefevre@exemple.fr`.

1. Ouvrez `http://localhost:3000` et connectez-vous avec le compte de Nadia. Lisez le **Tableau
   de bord**.

2. Dans le menu de gauche, cliquez sur **Réservations**, puis sur l'onglet **À traiter**.

   ✔ **Résultat attendu** : sa file ne contient que les demandes de particuliers et
   d'entreprises, celles de la Communication. Le bouton des services affiche **Mes services**.

3. Cliquez sur le bouton **Mes services**, choisissez **Tous les services**, puis ouvrez le
   dossier R260008 (« Démonstration et initiation à l'aïkido », Salle Henri Matisse), celui
   d'une association.

   ✔ **Résultat attendu** : Nadia lit le dossier. La décision revient à la Vie associative : la
   carte de décision n'a pas de bouton et indique « Ce dossier est confié à Vie associative :
   la décision lui revient. »

4. Revenez à **Réservations**, onglet **À traiter**, et ouvrez une demande d'un particulier.
   Notez le nom du demandeur. Cliquez sur **Approuver**, vérifiez le récapitulatif dans le
   panneau qui s'ouvre, puis cliquez de nouveau sur **Approuver**.

   ✔ **Résultat attendu** : le dossier passe **À signer**. Dans la console du serveur, les deux
   courriels à l'usager (demande acceptée, convention à signer) sont signés « Communication »,
   « Ville de Châtillon », avec le courriel du service.

## B. L'usager du dossier

> **Vous êtes** l'usager du dossier approuvé à l'étape 4 (par exemple Martine Dupont, usager,
> particulier de la commune). Fenêtre de navigation privée, compte de cet usager (pour Martine,
> `martine.dupont@exemple.fr`).

5. Dans la fenêtre privée, ouvrez `http://localhost:3000/portail`, cliquez sur **Se connecter**
   et connectez-vous. Dans **Mes réservations**, ouvrez le dossier.

   ✔ **Résultat attendu** : le dossier indique « Votre interlocuteur : Communication ».

6. Cliquez sur **Lire la convention (PDF)**.

   ✔ **Résultat attendu** : la convention porte « Dossier suivi par : Communication ».

7. En haut à droite, cliquez sur le prénom de l'usager, puis sur **Déconnexion**.

## C. Qui signe les conventions

> **Vous êtes** Sophie Martin, agent (rôle Gestionnaire). Fenêtre du back-office, compte
> `sophie.martin@exemple.fr`.

8. Dans la fenêtre du back-office, déconnectez Nadia et connectez-vous avec le compte de Sophie.
   Dans **Réservations**, ouvrez le dossier R260002 (« Éveil à la danse des tout-petits »,
   Around dance, Salle Gabriel Péri), confirmé et confié à la Vie associative. Dépliez la
   section **Documents**, cliquez sur **Régénérer la convention**, puis sur **Confirmer**.

   ✔ **Résultat attendu** : le message « Convention régénérée. » s'affiche.

9. Dans la section **Convention & signature**, cliquez sur **Aperçu PDF**.

   ✔ **Résultat attendu** : la convention de la Vie associative est « représentée par Claire
   Vasseur, Directrice de la communication », qui figure aussi dans le bloc « Pour la
   collectivité ». C'est le signataire saisi sur ce service et sur la Communication
   (Administration › Processus et circuits › Services).

> **Vous êtes** Karim Benali, agent (rôle Agent instructeur). Fenêtre du back-office, compte
> `karim.benali@exemple.fr`.

10. Déconnectez Sophie et connectez-vous avec le compte de Karim. Dans **Réservations**, ouvrez
    le dossier R260018 (« Stage de ken jutsu », Gymnase les Sablons), accepté et confié au
    Service des sports. Cliquez sur **Régénérer la convention**, puis sur **Aperçu PDF**, comme
    aux étapes 8 et 9.

    ✔ **Résultat attendu** : le Service des sports n'a pas de signataire propre. Sa convention
    porte le signataire de la collectivité : « représentée par La Maire ».

## D. Nadia Lefèvre : fermeture d'une salle

> **Vous êtes** Nadia Lefèvre, agent (rôle Agent). Fenêtre du back-office, compte
> `nadia.lefevre@exemple.fr`.

11. Déconnectez Karim et connectez-vous avec le compte de Nadia. Dans le menu de gauche, cliquez
    sur **Espaces** et ouvrez la **Salle de la Folie Desmares**.

12. Ouvrez son onglet **Blocages** et cliquez sur **Bloquer un créneau**. Saisissez **Du** : le mercredi d'un
    Conseil municipal à venir (lisez les dates sur le dossier R260022 ; prenez-en un autre que
    celui du scénario 14 si vous l'avez joué), **Début** : `17:00`, **Au** : le lendemain jeudi,
    **Fin** : `23:00`, et un **Motif**. Cliquez sur **Bloquer**.

    ✔ **Résultat attendu** : la page **Fermeture exceptionnelle** s'ouvre, avec l'aperçu des
    réservations touchées : le Conseil municipal du mercredi (R260022, sans service) et
    l'entraînement de twirling du jeudi (R260003). Ce dernier y est marqué « Vie associative ·
    décide de l'annulation ».

13. Laissez cochées les cases **Annuler les créneaux touchés** et **Prévenir les usagers par
    courriel**, puis cliquez sur **Fermer l'espace**.

    ✔ **Résultat attendu** : seul le créneau du dossier sans service (R260022) est annulé ;
    celui de R260003 reste en place. Sophie reçoit par la cloche « Fermeture exceptionnelle ·
    R260003 » (à vérifier quand vous reprendrez son compte, à l'étape 15).

## E. Camille Roche, responsable de la Communication

> **Vous êtes** Camille Roche, agent (rôle Agent). Fenêtre du back-office, compte
> `camille.roche@exemple.fr`.

14. Déconnectez Nadia et connectez-vous avec le compte de Camille. Dans le menu de gauche,
    cliquez sur **Réservations**. Cliquez ensuite sur le bouton **Mes services** et choisissez
    **Tous les services**, puis ouvrez le dossier d'une association et écrivez dans son **Fil
    de discussion** (une note interne suffit).

    ✔ **Résultat attendu** : par défaut, sa liste contient les dossiers de la Communication,
    ceux des particuliers et des entreprises. Avec **Tous les services**, Camille consulte
    aussi les dossiers des associations : elle n'y décide pas (« Ce dossier est confié à Vie
    associative : la décision lui revient. »), mais elle peut écrire dans leur fil.

## F. Le visa de la régie avant de facturer

> **Vous êtes** Sophie Martin, agent (rôle Gestionnaire). Fenêtre du back-office, compte
> `sophie.martin@exemple.fr`.

15. Déconnectez Camille et connectez-vous avec le compte de Sophie. Dans **Réservations**,
    ouvrez le dossier R260015 (« Repas de famille (baptême) », 1 141 €). Une facture ne
    s'émet qu'une fois la convention signée : si le dossier est encore « À signer », marquez-le
    signé comme au scénario 14 (**Marquer signée (papier)**). Sur un dossier ordinaire,
    l'acompte part d'office à la signature ; ici, il attend le visa de la régie. Dans la
    section **Factures & caution**, cliquez sur **Facturer l'acompte**.

    ✔ **Résultat attendu** : l'émission est **retenue**. La carte **Circuit** indique
    « L'émission de la facture attend : Visa facturation. » : le visa est
    demandé d'office (il l'est déjà si vous avez joué le scénario 14) et porte « attendu le … ».

> **Vous êtes** Hélène Petit, agent (rôle Financier, sans service). Fenêtre du back-office,
> compte `helene.petit@exemple.fr`.

16. Déconnectez Sophie et connectez-vous avec le compte d'Hélène. Dans le menu de gauche,
    cliquez sur **Mes contrôles**. Sur le contrôle du dossier R260015, cliquez sur la coche **Visa accordé**,
    puis de nouveau sur **Visa accordé** dans la fenêtre qui s'ouvre.

    ✔ **Résultat attendu** : le message « Visa accordé · dossier R260015. » s'affiche et
    le contrôle quitte **Mes contrôles** d'Hélène.

> **Vous êtes** Sophie Martin, agent (rôle Gestionnaire). Fenêtre du back-office, compte
> `sophie.martin@exemple.fr`.

17. Déconnectez Hélène et connectez-vous avec le compte de Sophie. Rouvrez le dossier R260015
    et, dans la section **Factures & caution**, cliquez de nouveau sur **Facturer l'acompte**.

    ✔ **Résultat attendu** : après l'accord, la facture d'acompte et la caution partent
    ensemble, dans un seul courriel.

18. Ouvrez le dossier R260020 (« Baby shower », 285 €, déjà signé, acompte de 85,50 € encore
    à payer) et, dans la section **Factures & caution**, cliquez sur **Facturer le solde**,
    puis sur **Confirmer** dans la fenêtre qui s'ouvre.

    ✔ **Résultat attendu** : le message « Facture F… émise (199,50 €) et envoyée à
    l'usager. » s'affiche : la facture de solde part sans visa, le dossier étant sous le seuil
    de 1 000 €.

## G. Hélène Petit, régisseuse sans service

> **Vous êtes** Hélène Petit, agent (rôle Financier, sans service). Fenêtre du back-office,
> compte `helene.petit@exemple.fr`.

19. Déconnectez Sophie et connectez-vous avec le compte d'Hélène. Dans le menu de gauche,
    cliquez sur **Paiements**, puis sur l'onglet **Toutes**. Dans le filtre **Tous les
    services**, choisissez Communication (la liste se met à jour ; sinon cliquez sur
    **Filtrer**).

    ✔ **Résultat attendu** : seules restent les factures des dossiers de ce service. Chaque
    ligne nomme le service sous le dossier.

20. Ouvrez une facture de la liste, puis cliquez sur **PDF**.

    ✔ **Résultat attendu** : le PDF porte « Dossier suivi par : Communication ».

21. Revenez à **Paiements**, ouvrez une facture à payer et cliquez sur **Enregistrer un
    paiement**. Vérifiez le **Montant (€)**, indiquez la **Date du règlement**, choisissez un
    **Mode**, saisissez une **Référence**, puis cliquez sur **Enregistrer**.

    ✔ **Résultat attendu** : le règlement est enregistré. Hélène n'a aucun service : elle
    encaisse pour tous.

22. Sur cette facture, ouvrez le menu « … » (**Autres actions**) et cliquez sur **Ouvrir le
    dossier**.

    ✔ **Résultat attendu** : le dossier s'ouvre, sans aucun bouton de décision : « Vous n'avez
    pas la main sur cet espace : la décision revient à ses gestionnaires. »

## H. Sophie Martin : filtrer par service, consulter les circuits

> **Vous êtes** Sophie Martin, agent (rôle Gestionnaire). Fenêtre du back-office, compte
> `sophie.martin@exemple.fr`.

23. Déconnectez Hélène et connectez-vous avec le compte de Sophie. Dans le menu de gauche,
    cliquez sur **Planning**. Ouvrez le bouton des filtres (**Filtrer les créneaux**) et, sous
    **Service du dossier**, cochez **Vie associative**.

    ✔ **Résultat attendu** : seuls restent les créneaux des dossiers de ce service. Le résumé
    « Service : Vie associative » s'affiche sous la barre.

24. Cliquez sur le bouton des éditions, **Semaine A4** (si un autre libellé s'affiche,
    choisissez d'abord **Semaine A4** dans sa liste, à la flèche).

    ✔ **Résultat attendu** : le PDF de la semaine reprend le filtre « Service : Vie
    associative ».

25. Dans le menu de gauche, cliquez sur **Subventions**, puis sur l'onglet **Toutes**. Dans le
    filtre **Services**, choisissez Service des sports (la liste se met à jour ; sinon
    cliquez sur **Filtrer**).

    ✔ **Résultat attendu** : les dossiers des associations sportives.

26. Dans le même filtre, choisissez **Sans service**.

    ✔ **Résultat attendu** : un seul dossier, le brouillon, qui n'a pas encore de service.

27. Dans la rubrique **ADMINISTRATION**, cliquez sur **Processus et circuits**. Ouvrez un
    circuit, lisez sa fiche, puis revenez à la liste et cliquez sur **Simuler**.

    ✔ **Résultat attendu** : Sophie consulte tout (logigramme, versions, simulation, export)
    sans aucun bouton de modification : le rôle Gestionnaire a la lecture.

> **Vous êtes** Karim Benali, agent (rôle Agent instructeur). Fenêtre du back-office, compte
> `karim.benali@exemple.fr`.

28. Déconnectez Sophie et connectez-vous avec le compte de Karim. Cherchez **Processus et
    circuits** dans le menu de gauche.

    ✔ **Résultat attendu** : Karim n'a pas cette entrée de menu. Un administrateur donne
    l'écriture à un rôle dans **Rôles & permissions**, colonne **Processus et circuits**.

## I. Le Service des sports renvoie un dossier de subvention

> **Vous êtes** Karim Benali, agent (rôle Agent instructeur). Fenêtre du back-office, compte
> `karim.benali@exemple.fr`.

29. Dans le menu de gauche, cliquez sur **Subventions** et ouvrez le dossier S270002. Cliquez
    sur **Renvoyer comme incomplet**, saisissez un motif et validez.

    ✔ **Résultat attendu** : dans la console du serveur, le courriel à l'association est signé
    « Service des sports, Ville de Châtillon », avec le courriel du service.

> **Vous êtes** Jean-Luc Vandamme, usager (association sportive TTMC). Fenêtre de navigation
> privée, compte `jean-luc.vandamme@exemple.fr`.

30. Dans la fenêtre privée, connectez-vous au portail avec le compte de Jean-Luc. Dans la barre
    du haut, cliquez sur **Mes subventions**, puis ouvrez le dossier.

    ✔ **Résultat attendu** : le bandeau indique « Votre interlocuteur : Service des sports ».

31. En haut à droite, cliquez sur le prénom **Jean-Luc**, puis sur **Déconnexion**.

## J. Un contrôle en retard

> **Vous êtes** Sophie Martin, agent (rôle Gestionnaire). Fenêtre du back-office, compte
> `sophie.martin@exemple.fr`.

32. Déconnectez Karim et connectez-vous avec le compte de Sophie. Ouvrez le dossier R260006 et
    lisez la carte **Circuit**.

    ✔ **Résultat attendu** : la carte indique « Le refus attend : Visa refus » et l'échéance du
    visa attendu de la responsable (« attendu le … », deux jours après la demande).

> **Vous êtes** vous-même, devant un terminal ouvert dans le dossier du projet. Aucun compte.

33. Laissez passer l'échéance, ou faites-la avancer en base par une personne qui sait le faire.
    Lancez ensuite la commande :

    ```powershell
    pnpm tsx scripts/executer-tache.ts relances_etapes
    ```

    ✔ **Résultat attendu** : le terminal affiche « 1 contrôle(s) en retard relancé(s) ».

34. Lancez la même commande une seconde fois.

    ✔ **Résultat attendu** : « 0 contrôle(s) en retard relancé(s) ». Un contrôle en retard n'est
    relancée qu'une fois.

> **Vous êtes** Camille Roche, agent (rôle Agent, responsable de la Communication). Fenêtre du
> back-office, compte `camille.roche@exemple.fr`.

35. Déconnectez Sophie et connectez-vous avec le compte de Camille. Lisez le **Tableau de bord**.

    ✔ **Résultat attendu** : une alerte « 1 contrôle de circuit en retard ».

36. Cliquez sur la cloche.

    ✔ **Résultat attendu** : une notification « En retard · Visa refus · R260006 ».

37. Dans le menu de gauche, cliquez sur **Mes contrôles**.

    ✔ **Résultat attendu** : l'échéance du contrôle est en rouge. Dans la console du serveur, à
    la suite de la commande de l'étape 33, le courriel « En retard : Visa refus · R260006 » est adressé à Camille.

> **Vous êtes** Sophie Martin, agent (rôle Gestionnaire). Fenêtre du back-office, compte
> `sophie.martin@exemple.fr`.

38. Déconnectez Camille et connectez-vous avec le compte de Sophie.

    ✔ **Résultat attendu** : la responsable du service du dossier est prévenue du retard, elle
    aussi ; ici c'est Camille, déjà relancée comme intervenante : Sophie ne reçoit rien.

39. Ouvrez le dossier R260006 et dépliez la section **Historique**.

    ✔ **Résultat attendu** : l'historique porte « Contrôle en retard relancé ».

## K. Variante : le silence vaut accord (dossier R260006)

> **Vous êtes** l'administrateur. Fenêtre du back-office, compte affiché par `pnpm db:init`.

40. Déconnectez Sophie et connectez-vous avec le compte administrateur. Dans la rubrique
    **ADMINISTRATION**, cliquez sur **Processus et circuits** et ouvrez le circuit **Salles ·
    particuliers et entreprises**. Dans la section **Contrôles du circuit**, cliquez sur le contrôle
    « Visa refus » (son nom, suivi d'un crayon).

41. Dans **À l'échéance, sans réponse**, choisissez **Tenir le contrôle pour accordé**, puis
    cliquez sur **Enregistrer**.

    ✔ **Résultat attendu** : le circuit porte un **Brouillon** de la version suivante, « prêt
    à être publié ».

42. Cliquez sur **Publier**, saisissez une **Note de version** et validez avec **Publier**.

    ✔ **Résultat attendu** : le logigramme porte « accord d'office à l'échéance » sur le contrôle.
    Si le contrôle n'avait pas de délai, la publication serait refusée.

> **Vous êtes** Sophie Martin, agent (rôle Gestionnaire). Fenêtre du back-office, compte
> `sophie.martin@exemple.fr`.

43. Déconnectez l'administrateur et connectez-vous avec le compte de Sophie. Ouvrez le dossier
    R260006. Dans la carte **Circuit**, cliquez sur le bouton **Passer à la version…** (il
    porte le numéro de la version en service : 2 sur une base fraîche), puis sur
    **Confirmer**.

    ✔ **Résultat attendu** : le message « Le dossier suit maintenant la version … de son
    circuit. » s'affiche. Le visa en attente suit le dossier dans la nouvelle version, avec
    son échéance.

> **Vous êtes** vous-même, devant un terminal ouvert dans le dossier du projet. Aucun compte.

44. Laissez passer l'échéance, ou faites-la avancer en base par une personne qui sait le faire.
    Lancez ensuite la commande :

    ```powershell
    pnpm tsx scripts/executer-tache.ts relances_etapes
    ```

    ✔ **Résultat attendu** : le terminal affiche « 1 tenu(s) pour accordé(s) ».

> **Vous êtes** Sophie Martin, agent (rôle Gestionnaire). Fenêtre du back-office, compte
> `sophie.martin@exemple.fr`.

45. Dans la fenêtre du back-office, rechargez la page et cliquez sur la cloche.

    ✔ **Résultat attendu** : une notification « Visa accordé d'office · R260006 ».

46. Ouvrez le dossier R260006 et lisez la carte **Circuit**.

    ✔ **Résultat attendu** : la carte indique « Visa accordé … d'office : sans réponse à
    l'échéance ».

47. Cliquez sur **Décliner**, saisissez un motif et validez.

    ✔ **Résultat attendu** : le refus aboutit, le visa ne le retient plus.

## Ce qu'il faut retenir

- La file de travail suit les services de l'agent.
- Un agent sans service garde la vue d'ensemble et encaisse, mais ne décide pas.
- L'usager connaît le service qui suit son dossier : courriels, dossier du portail, convention
  et facture le nomment.
- Une échéance dépassée relance sans rien décider. Seul un contrôle réglé pour être tenu pour
  accordé se valide d'office à l'échéance.
