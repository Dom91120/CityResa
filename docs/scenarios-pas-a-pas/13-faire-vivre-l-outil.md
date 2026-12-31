# Scénario 13 — Administrateur : faire vivre l'outil

**Ce que l'on va faire** — On fait le tour des écrans réservés à l'administrateur : les
paramètres, les modules, les référentiels, le calendrier des saisons, les modèles de courriel,
les tâches planifiées, le journal d'audit, les sauvegardes et la suppression d'un dossier. Une
variante donne ensuite à un seul compte des droits différents de ceux de son rôle, puis les
lui retire.

**Durée** — 20 minutes.

**Comptes** — L'administrateur, Sophie Martin, Sandra Da Silva, Martine Dupont, Nadia Lefèvre.

**Avant de commencer** — Le portail est ouvert et la console du serveur de développement est
visible : les courriels sont simulés et s'y lisent. Gardez deux fenêtres : une fenêtre normale
pour le back-office, une fenêtre de navigation privée pour le portail. Le mot de passe commun
des comptes de démonstration est dans le `README.md` (section « Comptes de démonstration ») ;
celui de l'administrateur est celui affiché par `pnpm db:init`. Ce scénario se joue après les
scénarios 1 à 12 : le journal d'audit en montre les traces.

## A. Les paramètres et les modules

> **Vous êtes** l'administrateur. Fenêtre du back-office, compte affiché par `pnpm db:init`.

1. Ouvrez `http://localhost:3000` et connectez-vous avec le compte administrateur. Dans la
   rubrique **ADMINISTRATION** du menu de gauche, cliquez sur **Paramètres**.

   ✔ **Résultat attendu** : la page s'ouvre sur l'onglet **Collectivité**, qui porte l'identité
   de la Ville.

2. Cliquez tour à tour sur chaque onglet, sans rien modifier : **Portail**, **Réservations**,
   **Convention**, **Messagerie**, **SMS**, **Paiement en ligne**, **Modules**, **Pièces
   jointes**, **Apparence**, **Données personnelles**, **Sauvegardes**.

   ✔ **Résultat attendu** : vous avez vu l'identité de la Ville, le portail, les réservations,
   la convention, la messagerie, les SMS, le paiement en ligne (PayFiP), les modules, les pièces
   jointes, l'apparence, les données personnelles et la rotation des sauvegardes. Chaque onglet a son propre bouton
   **Enregistrer**.

3. Cliquez sur l'onglet **Modules**. Désactivez l'interrupteur **Demandes de subvention (module
   ASSO)**, puis cliquez sur **Enregistrer**, en bas de l'onglet.

   ✔ **Résultat attendu** : le message « Réglages « Modules » enregistrés. » Dans votre propre
   menu, **Subventions** et **Valorisation** ont disparu.

> **Vous êtes** Sophie Martin, agent (rôle Gestionnaire). Fenêtre du back-office, compte
> `sophie.martin@exemple.fr`.

4. Déconnectez-vous (clic sur le nom en bas à gauche, puis **Déconnexion**) et connectez-vous
   avec le compte de Sophie. Lisez le menu de gauche.

   ✔ **Résultat attendu** : l'entrée **Subventions** a disparu du menu.

> **Vous êtes** Sandra Da Silva, usager (association Around dance). Fenêtre de navigation
> privée, compte `sandra.da-silva@exemple.fr`.

5. Dans la fenêtre privée, ouvrez `http://localhost:3000/portail`, cliquez sur **Se connecter**
   et connectez-vous avec le compte de Sandra. Lisez la barre du haut.

   ✔ **Résultat attendu** : l'entrée **Mes subventions** n'y figure plus.

> **Vous êtes** l'administrateur. Fenêtre du back-office, compte affiché par `pnpm db:init`.

6. Dans la fenêtre du back-office, déconnectez Sophie et reconnectez-vous en administrateur.
   Revenez dans **Paramètres**, onglet **Modules**, réactivez **Demandes de subvention (module
   ASSO)** et cliquez sur **Enregistrer**.

   ✔ **Résultat attendu** : le module est de nouveau en service ; **Subventions** revient dans
   le menu des agents et **Mes subventions** sur le portail des associations.

## B. Bloquer le dépôt quand une pièce manque

7. Toujours dans **Paramètres**, cliquez sur l'onglet **Réservations**. Dans la liste **Pièces
   attendues manquantes ou expirées**, choisissez **Bloquer le dépôt d'une demande sur le
   portail**, puis cliquez sur **Enregistrer**.

   ✔ **Résultat attendu** : un message confirme l'enregistrement.

> **Vous êtes** Sandra Da Silva, usager (association Around dance, qui n'a déposé ni ses
> statuts ni son attestation d'assurance). Fenêtre de navigation privée, compte
> `sandra.da-silva@exemple.fr`.

8. Dans la fenêtre privée, toujours avec le compte de Sandra, cliquez sur **Espaces**, ouvrez
   la fiche d'une salle (par exemple la **Salle Gabriel Péri**) et cliquez sur **Demander une
   réservation**.

   ✔ **Résultat attendu** : l'association ne peut plus déposer de demande. Le message « Vos
   pièces justificatives ne sont pas à jour. » cite les statuts et l'attestation d'assurance
   manquants ; le portail propose le bouton **Déposer mes pièces**.

> **Vous êtes** l'administrateur. Fenêtre du back-office, compte affiché par `pnpm db:init`.

9. Dans **Paramètres**, onglet **Réservations**, remettez **Pièces attendues manquantes ou
   expirées** sur **Signaler seulement (pastilles, alertes, relances)** et cliquez sur
   **Enregistrer**.

   ✔ **Résultat attendu** : le dépôt est de nouveau possible, les pièces manquantes ne sont
   plus que signalées.

## C. Les référentiels et le calendrier

10. Dans la rubrique **ADMINISTRATION**, cliquez sur **Référentiels**, puis sur l'onglet
    **Natures d'événement**.

    ✔ **Résultat attendu** : la liste des natures d'événement, avec leur ordre, leur libellé,
    leur utilisation et leur état. « Vide-grenier / brocante » y figure déjà.

11. Cliquez sur **Ajouter une valeur**. Dans **Libellé**, saisissez `Loto`, laissez
    **Valeur active** cochée et cliquez sur **Ajouter**.

    ✔ **Résultat attendu** : le message « « Loto » ajouté. » La page revient sur le premier
    onglet : recliquez sur **Natures d'événement**, la nouvelle nature est en bas du tableau,
    marquée « Non utilisé ».

12. Dans la barre du haut, cliquez sur **+ Nouvelle réservation**. Dans **Espace à réserver**,
    choisissez une salle : le formulaire se déploie. Déroulez la liste **Nature de
    l'événement**, sans enregistrer.

    ✔ **Résultat attendu** : « Loto » est proposé dans le formulaire de demande. Sur le
    portail, la même liste s'appelle **Type d'événement**.

    Pour laisser la démonstration comme vous l'avez trouvée, revenez à **Référentiels**,
    onglet **Natures d'événement**, et cliquez sur la corbeille (**Supprimer**) de la ligne
    « Loto », puis confirmez : une valeur inutilisée se supprime. Un rechargement de la
    démonstration ne touche pas aux référentiels.

13. Dans la rubrique **ADMINISTRATION**, cliquez sur **Calendrier des saisons**.

    ✔ **Résultat attendu** : le bloc **Saisons** montre la saison active ; le bloc **Vacances
    scolaires et jours fériés** liste les vacances de la zone C et les jours fériés. Ce sont
    eux qui retirent des séances aux réservations récurrentes.

## D. Un modèle de courriel

14. Dans la rubrique **ADMINISTRATION**, cliquez sur **Modèles de courriel**, puis sur la
    ligne **Demande reçue (usager)** : c'est l'accusé de réception.

    ✔ **Résultat attendu** : le modèle s'ouvre, avec son **Sujet** et son corps rédigé dans
    l'habillage du courriel.

15. Modifiez le **Sujet** (ajoutez par exemple `Ville de Châtillon :` au début), puis cliquez
    sur **Enregistrer** en haut à droite.

    ✔ **Résultat attendu** : le message « Modèle « Demande reçue (usager) » enregistré. »
    L'étiquette **Texte d'origine** du modèle est devenue **Personnalisé**.

> **Vous êtes** Martine Dupont, usager (particulier de la commune). Fenêtre de navigation
> privée, compte `martine.dupont@exemple.fr`.

16. Dans la fenêtre privée, déconnectez Sandra (clic sur le prénom en haut à droite, puis
    **Déconnexion**) et connectez-vous avec le compte de Martine. Cliquez sur **Espaces**,
    ouvrez la fiche d'une salle et cliquez sur **Demander une réservation**.

    ✔ **Résultat attendu** : le formulaire **Demander une réservation** s'ouvre.

17. Renseignez la **Date** (un jour ouvré dans trois semaines, hors jours fériés), l'**Heure de
    début**, l'**Heure de fin**, l'**Objet de la réservation** (par exemple `Anniversaire`) et
    le **Nombre de participants prévus**. Cochez **J'ai lu et j'accepte le règlement et les
    conditions de réservation**, puis cliquez sur **Envoyer ma demande**. Si le créneau est
    déjà pris, le portail propose des **Créneaux équivalents libres** : cliquez sur l'un d'eux,
    recochez la case et envoyez.

    ✔ **Résultat attendu** : la demande est déposée. Dans la console du serveur, une ligne
    « Courriel (simulé) → … » adressée à Martine porte le nouveau sujet.

    Dans la fenêtre du back-office, rouvrez ensuite le modèle **Demande reçue (usager)** et
    cliquez sur **Rétablir le texte d'origine**, puis confirmez : le message « Modèle
    « Demande reçue (usager) » rétabli. » s'affiche et l'étiquette redevient **Texte
    d'origine**. Un rechargement de la démonstration ne touche pas non plus aux modèles.

## E. Les tâches planifiées, le journal et les sauvegardes

> **Vous êtes** l'administrateur. Fenêtre du back-office, compte affiché par `pnpm db:init`.

18. Dans la rubrique **ADMINISTRATION**, cliquez sur **Tâches planifiées**.

    ✔ **Résultat attendu** : le tableau des tâches, avec les colonnes **Tâche**, **Horaire**,
    **État**, **Prochaine exécution** et **Dernière exécution**, puis l'**Historique des
    exécutions**.

19. Sur la ligne « Rappels J-7 / J-1 aux usagers », cliquez sur **Exécuter** et confirmez.

    ✔ **Résultat attendu** : la colonne **Dernière exécution** de la ligne est mise à jour.
    Dans la console, des rappels J-7 ou J-1 apparaissent pour les dossiers concernés.

20. Sur la ligne « Clôture des réservations passées », cliquez sur **Exécuter** et confirmez.

    ✔ **Résultat attendu** : la **Dernière exécution** de cette tâche est mise à jour à son
    tour, et l'exécution s'ajoute à l'**Historique des exécutions**.

21. Dans la rubrique **ADMINISTRATION**, cliquez sur **Journal d'audit**. Dans le filtre
    **Catégories**, choisissez la catégorie Réservations : la liste se filtre
    aussitôt (le bouton **Filtrer** sert aux dates).

    ✔ **Résultat attendu** : les actions des scénarios précédents, chacune avec la date
    (colonne **Quand**), son auteur (colonne **Utilisateur**), la **Catégorie**, l'**Action**
    et le **Détail**.

22. Dans la rubrique **ADMINISTRATION**, cliquez sur **Sauvegardes**, puis sur **Sauvegarder
    maintenant**.

    ✔ **Résultat attendu** : la nouvelle sauvegarde apparaît dans la liste des fichiers.

    Sur un poste où PostgreSQL tourne dans Docker, l'outil `pg_dump` n'est pas installé : le
    message « pg_dump introuvable » s'affiche. Réglez alors dans `.env` les deux lignes prévues
    dans `.env.example` : `PG_DUMP_BIN` (`docker exec cityresa-pg pg_dump`) et `PG_DUMP_URL`
    (l'adresse de la base vue du conteneur, port 5432), relancez le serveur et recommencez.

23. Sur la ligne de cette sauvegarde, cliquez sur l'icône **Télécharger**.

    ✔ **Résultat attendu** : vous obtenez un fichier daté.

## F. Supprimer un dossier

24. Dans le menu de gauche, cliquez sur **Réservations**, puis sur l'onglet **Refusées /
    annulées**. Ouvrez l'un de ces dossiers (les scénarios 2 et 3 en ont produit).

    ✔ **Résultat attendu** : la fiche du dossier s'ouvre.

25. En haut de la fiche, ouvrez le menu « … » (**Autres actions**), puis cliquez sur
    **Supprimer le dossier**. Une confirmation rappelle que les créneaux, les messages et les
    pièces sont effacés : cliquez sur **Confirmer**.

    ✔ **Résultat attendu** : le message « Dossier R… supprimé. » La suppression d'un dossier
    est réservée à l'administrateur, pour un brouillon, un refus ou une annulation.

> **Vous êtes** Sophie Martin, agent (rôle Gestionnaire). Fenêtre du back-office, compte
> `sophie.martin@exemple.fr`.

26. Déconnectez-vous et connectez-vous avec le compte de Sophie. Dans **Réservations**, onglet
    **Refusées / annulées**, ouvrez un autre dossier, puis ouvrez son menu « … ».

    ✔ **Résultat attendu** : **Supprimer le dossier** ne lui est pas proposé.

27. Déconnectez-vous : cliquez sur **Sophie Martin** en bas à gauche, puis sur
    **Déconnexion**.

## G. Variante : des droits propres à un compte

Nadia Lefèvre a le rôle Agent, comme Camille Roche. On veut qu'elle voie l'équipe sans pouvoir
toucher aux paiements, sans créer de rôle pour elle seule (guide, chapitre 9.13). Nadia et
l'administrateur se succèdent dans la fenêtre du back-office : à chaque encadré, déconnectez
le compte en place et connectez l'autre.

> **Vous êtes** Nadia Lefèvre, agent (rôle Agent). Fenêtre du back-office, compte
> `nadia.lefevre@exemple.fr`.

28. Dans la fenêtre du back-office, connectez-vous avec le compte de Nadia. Lisez le menu de
    gauche.

    ✔ **Résultat attendu** : **Paiements** y figure ; **Mon équipe** n'y est pas.

> **Vous êtes** l'administrateur. Fenêtre du back-office, compte affiché par `pnpm db:init`.

29. Déconnectez Nadia et connectez-vous en administrateur. Dans la rubrique
    **ADMINISTRATION**, cliquez sur **Comptes**, puis sur le nom **Nadia Lefèvre**. Descendez
    à la section **Droits**.

    ✔ **Résultat attendu** : onze domaines, avec pour chacun le niveau du rôle Agent ; dans la
    colonne **Droit de ce compte**, tous les menus sont sur **Comme le rôle**.

30. Sur la ligne **Paiements**, choisissez **Aucun** dans le menu **Droit de ce compte**. Sur la ligne
    **Mon équipe**, choisissez **Lecture**. Cliquez sur **Enregistrer les droits**.

    ✔ **Résultat attendu** : le message « Droits de Nadia Lefèvre enregistrés : 2 domaines
    différents de son rôle. » L'en-tête de la fiche porte la pastille **Droits
    personnalisés** ; les deux menus modifiés sont cerclés d'orange.

31. Dans la rubrique **ADMINISTRATION**, revenez à **Comptes**. Survolez la clé orange placée
    à côté du rôle de Nadia.

    ✔ **Résultat attendu** : au survol, « Droits personnalisés : Paiements : Aucun (rôle :
    Écriture), Mon équipe : Lecture (rôle : Aucun) ». Camille Roche, qui a le même rôle, n'a
    pas de clé.

> **Vous êtes** Nadia Lefèvre, agent (rôle Agent). Fenêtre du back-office, compte
> `nadia.lefevre@exemple.fr`.

32. Déconnectez l'administrateur et connectez-vous avec le compte de Nadia. Lisez le menu de
    gauche.

    ✔ **Résultat attendu** : **Paiements** a disparu du menu, **Mon équipe** est apparu. Une
    session de Nadia restée ouverte ailleurs prend ces droits au premier rechargement de la
    page, sans reconnexion.

33. Cliquez sur **Mon équipe**.

    ✔ **Résultat attendu** : l'équipe se lit, sans le bouton de répartition des espaces
    (l'icône de porte).

34. Dans la barre d'adresse, ouvrez `http://localhost:3000/paiements`.

    ✔ **Résultat attendu** : la page est refusée : vous revenez au tableau de bord, avec le
    message « Accès non autorisé à cette section. »

> **Vous êtes** l'administrateur. Fenêtre du back-office, compte affiché par `pnpm db:init`.

35. Déconnectez Nadia et connectez-vous en administrateur. Cliquez sur **Journal d'audit**
    dans la rubrique **ADMINISTRATION**.

    ✔ **Résultat attendu** : une ligne « Droits du compte » (catégorie Comptes) nomme les deux
    domaines et les deux niveaux.

36. Revenez à **Comptes**, ouvrez la fiche de **Nadia Lefèvre** et, dans la section **Droits**,
    cliquez sur **Revenir aux droits du rôle**. Confirmez.

    ✔ **Résultat attendu** : le message « Nadia Lefèvre a de nouveau les droits de son rôle. »
    La pastille **Droits personnalisés** et la clé orange de la liste disparaissent.

> **Vous êtes** Nadia Lefèvre, agent (rôle Agent). Fenêtre du back-office, compte
> `nadia.lefevre@exemple.fr`.

37. Déconnectez l'administrateur, connectez-vous avec le compte de Nadia et lisez le menu de
    gauche.

    ✔ **Résultat attendu** : le menu est redevenu celui d'un Agent, avec **Paiements** et sans
    **Mon équipe**.

38. Déconnectez-vous : cliquez sur **Nadia Lefèvre** en bas à gauche, puis sur
    **Déconnexion**.

## H. Une prestation proposée sur tous les espaces

Le ménage ou le régisseur ne dépendent pas de la salle : ces prestations se saisissent une
fois, pour tous les espaces (guide 4.8).

> **Vous êtes** l'administrateur. Fenêtre du back-office, compte affiché par `pnpm db:init`.

39. Connectez-vous en administrateur. Dans le menu de gauche, cliquez sur **Espaces**, puis,
    en haut à droite, sur **Prestations tous espaces**.

    ✔ **Résultat attendu** : quatre prestations, « Ménage », « Montage / démontage »,
    « Régisseur » et « Agent de sécurité », chacune avec son montant et son unité.

40. Cliquez sur **Ajouter une prestation**. Saisissez le libellé `Gardiennage de nuit`, le
    montant `60`, choisissez l'unité **Par heure** et cliquez sur **Ajouter**.

    ✔ **Résultat attendu** : « Prestation ajoutée. » ; la ligne « Gardiennage de nuit »
    apparaît en bas du tableau.

    Saisissez ensuite la poignée à gauche de cette ligne (les six points) et faites-la
    glisser en tête du tableau.

    ✔ **Résultat attendu** : « Ordre des prestations enregistré. » ; « Gardiennage de nuit »
    est la première ligne.

> **Vous êtes** Sophie Martin, gestionnaire du secteur Salles. Fenêtre du back-office, compte
> `sophie.martin@exemple.fr`.

41. Déconnectez l'administrateur et connectez-vous avec le compte de Sophie. Ouvrez
    **Espaces**, puis **Prestations tous espaces**.

    ✔ **Résultat attendu** : Sophie lit les cinq prestations, sans bouton d'ajout, sans crayon
    ni corbeille. Une phrase le dit : ces prestations valent pour tous les espaces, seul un
    agent qui les gère tous peut les modifier.

42. Cliquez sur **+ Nouvelle réservation**, choisissez une salle et descendez au cadre
    **Options**.

    ✔ **Résultat attendu** : « Gardiennage de nuit » y figure en premier, avec la mention
    grise **tous espaces** et le prix « 60 € · /heure ».

> **Vous êtes** l'administrateur. Fenêtre du back-office, compte affiché par `pnpm db:init`.

43. Déconnectez Sophie et reconnectez-vous en administrateur. Revenez dans **Espaces** ›
    **Prestations tous espaces**, cliquez sur la corbeille de la ligne « Gardiennage de
    nuit » et confirmez.

    ✔ **Résultat attendu** : « Prestation « Gardiennage de nuit » supprimée. » Une prestation
    déjà utilisée par des dossiers, comme « Ménage », serait seulement désactivée.

## Ce qu'il faut retenir

- Un compte suit son **rôle**, sauf sur les domaines où l'administrateur y déroge, dans un
  sens ou dans l'autre.
- Les droits disent ce que l'agent peut **faire** ; son secteur, ses espaces et ses services
  disent toujours **sur quoi**.
- Un module désactivé disparaît des menus du back-office et du portail ; ses données sont
  conservées et reviennent quand on le réactive.
- La suppression d'un dossier est réservée à l'administrateur, pour un brouillon, un refus ou
  une annulation.
- Une prestation saisie dans **Prestations tous espaces** est proposée sur chaque espace ;
  elle se gère par un agent dont le périmètre les couvre tous.
