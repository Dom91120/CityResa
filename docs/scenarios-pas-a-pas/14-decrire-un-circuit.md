# Scénario 14 — Administrateur : décrire un circuit

**Ce que l'on va faire** — La Ville décide que la Communication relit l'acceptation de tout
événement ouvert au public dans une salle, et qu'elle supplée la Vie associative pendant ses
congés. On le décrit dans le module Circuits et services, on le simule, on le publie, puis on
le vérifie sur de vrais dossiers. On ajoute ensuite d'autres contrôles (visa de l'élu, mise en
copie, consigne), on mesure les délais de réponse et l'on essaie un contrôle à plusieurs voix.

**Durée** — 30 minutes.

**Comptes** — L'administrateur, le compte « Communication Suppléance » créé au scénario 10,
Sophie Martin, Sandra Da Silva, Pierre Durand, Camille Roche, Nadia Lefèvre, Martine Dupont.

**Avant de commencer** — Le portail est ouvert et la console du serveur de développement est
visible : les courriels sont simulés et s'y lisent. Ce scénario utilise le compte
« Communication Suppléance » créé au scénario 10 : jouez le scénario 10 d'abord et gardez sous
la main son adresse et son mot de passe. Le mot de passe commun des autres comptes de
démonstration est dans le `README.md` ; celui de l'administrateur est celui affiché par
`pnpm db:init`. Gardez deux fenêtres : une fenêtre normale pour le back-office, une fenêtre de
navigation privée pour le portail. L'administrateur, les agents et l'élu se succèdent dans la
fenêtre du back-office : à chaque encadré **Vous êtes**, déconnectez le compte en place (clic
sur le nom en bas à gauche, puis **Déconnexion**) et connectez celui de l'encadré.

## A. Lire les circuits et vérifier le service

> **Vous êtes** l'administrateur. Fenêtre du back-office, compte affiché par `pnpm db:init`.

1. Ouvrez `http://localhost:3000` et connectez-vous. Dans la rubrique **ADMINISTRATION** du
   menu de gauche, cliquez sur **Circuits et services**. Sur l'onglet **Circuits**, lisez les
   cinq circuits de réservation et leur ordre.

   ✔ **Résultat attendu** : après le circuit des campagnes de créneaux, quatre circuits à règle
   (« Terrain multisport · réservation simple », « Équipements sportifs », « Salles ·
   associations », « Salles · particuliers et entreprises »), puis le « Circuit standard », qui reçoit par défaut tout le reste ; les deux
   circuits de subvention suivent. Pour chacun : son ordre, ce qu'il reçoit, son service, ses
   contrôles et sa version.

2. Cliquez sur l'onglet **Services**, puis sur le crayon de la ligne **Communication**.

   ✔ **Résultat attendu** : la fenêtre de modification du service s'ouvre, avec son nom, son
   responsable et la liste **Membres (comptes du back-office)**.

3. Dans **Membres (comptes du back-office)**, vérifiez que **Communication Suppléance** est
   coché, comme au scénario 10 (cochez-le sinon, puis **Enregistrer**). Laissez
   **Communication Suivi** décoché : sans service, ce compte lit sans répondre. Fermez la
   fenêtre par **Annuler**.

   ✔ **Résultat attendu** : le service compte quatre membres. La colonne **Membres** du
   tableau affiche « Nadia Lefèvre, Sophie Martin, Camille Roche +1 ».

## B. Ajouter une relecture, en brouillon

4. Cliquez sur l'onglet **Circuits**, puis sur le circuit **Salles · associations**.

   ✔ **Résultat attendu** : la fiche du circuit, avec le **Parcours du dossier** (la case
   **Aiguillage**, puis le logigramme, du « Début » à la « Fin », avec ses losanges à question, les statuts en
   pastilles et, à droite du losange « Réquisition ? », le
   contrôle « Visa réquisition » en pointillé) et la
   section **Versions**. L'en-tête porte « v1 en service ».

5. Sur le logigramme, cliquez sur le rond **+** placé entre les losanges « Demande
   complète ? » et « Demande acceptée ? » (au survol : « Ajouter un contrôle ici »).

   ✔ **Résultat attendu** : la page **Nouveau contrôle** s'ouvre.

6. Renseignez le contrôle :

   - **Libellé** : `Relecture par la Communication` ;
   - **Nature** : Relecture ;
   - **Qui répond** : dans le groupe « Un service », Communication ;
   - **Délai indicatif (jours)** : `3` ;
   - dans la section **Quand le contrôle s'applique**, critère **Événement ouvert au public** :
     **Oui**.

   Laissez le reste tel quel et cliquez sur **Ajouter le contrôle**, en bas de la page.

   ✔ **Résultat attendu** : de retour sur la fiche, le circuit porte la pastille **Brouillon
   v2**. Le bandeau dit « Brouillon prêt à être publié. » et, sur la ligne « Depuis la v1 »,
   ce qui a changé. Le nouveau contrôle est dessiné sur le parcours, dans la colonne, après « Instruire la demande ».

## C. Un contrôle sans personne pour y répondre

7. Revenez à **Circuits et services**, onglet **Services**, et cliquez sur **Nouveau
   service**. Saisissez le **Nom** `Service d'essai`, ne cochez aucun membre, puis cliquez sur
   **Créer le service**.

   ✔ **Résultat attendu** : le service d'essai figure dans la liste, avec « Aucun membre ».

8. Revenez sur le circuit **Salles · associations** et ajoutez un second contrôle : **Libellé**
   `Relecture d'essai`, **Nature** Relecture et, dans **Qui répond**, le service d'essai.
   Cliquez sur **Ajouter le contrôle**.

   ✔ **Résultat attendu** : le bandeau du brouillon passe en alerte : « Ce brouillon ne peut
   pas encore être publié. », avec la raison : le service « Service d'essai » n'a aucun
   membre.

9. Cliquez tout de même sur **Publier**, puis de nouveau sur **Publier** dans la fenêtre.

   ✔ **Résultat attendu** : le message « Publication impossible. » rappelle que le service n'a
   aucun membre. Le circuit reste en « v1 en service ».

10. Sur le parcours, cliquez sur la corbeille du contrôle « Relecture
    d'essai » et confirmez.

    ✔ **Résultat attendu** : le contrôle d'essai est retiré ; le bandeau redevient « Brouillon
    prêt à être publié. »

## D. Simuler avant de publier

11. Repérez d'abord le numéro d'un dossier d'association ouvert au public sur une salle : dans
    le jeu de démonstration, R260014 (« Spectacle de fin d'année des enfants », Around dance,
    Salle de la Folie Desmares).

12. Revenez à **Circuits et services** et cliquez sur **Simuler**, en haut à droite.

    ✔ **Résultat attendu** : la page **Simulation** s'ouvre. Rien de ce que l'on y fait n'est
    enregistré.

13. Dans **Réservation (R…) ou subvention (S…)**, saisissez le numéro noté. Cochez **Avec les
    brouillons (avant publication)**, puis cliquez sur **Simuler**.

    ✔ **Résultat attendu** : le bloc **Résultat** donne le **Circuit retenu**, « Salles ·
    associations » ; le bloc **Circuits examinés** donne pour chacun des autres la raison de
    son écart ; le bloc **Contrôles que prévoit le circuit** montre le contrôle « Relecture par la
    Communication » et les personnes sollicitées. Plus bas, **Ce que les règles lisent du
    dossier** indique « Événement ouvert au public : Oui ».

14. Décochez **Avec les brouillons (avant publication)** et cliquez de nouveau sur
    **Simuler**.

    ✔ **Résultat attendu** : le contrôle de relecture n'apparaît plus, puisqu'il n'est pas
    encore publiée.

15. Toujours dans la simulation, videz le numéro. Dans la liste **ou une campagne de créneaux**,
    choisissez « Créneaux annuels 2026-2027 », puis cliquez sur **Simuler**.

    ✔ **Résultat attendu** : circuit retenu « Campagnes de créneaux » ; la campagne est
    conduite par la Vie associative ; le contrôle prévu est le visa de l'élu, avant de prévenir
    les demandeurs.

## E. Publier

16. Revenez sur le circuit **Salles · associations** et cliquez sur **Publier**. Dans la
    fenêtre **Publier la version 2**, saisissez une **Note de version** (par exemple
    `Relecture des événements ouverts au public`), puis cliquez sur **Publier**.

    ✔ **Résultat attendu** : le message « Version 2 publiée : elle s'applique aux nouvelles
    demandes. » L'en-tête porte « v2 en service ». Dépliez la section **Versions** : la
    version 1 est **Archivée**.

## F. Vérifier sur une vraie demande

> **Vous êtes** Sandra Da Silva, usager (association Around dance). Fenêtre de navigation
> privée, compte `sandra.da-silva@exemple.fr`.

17. Dans la fenêtre privée, ouvrez `http://localhost:3000/portail`, cliquez sur **Se
    connecter** et connectez-vous avec le compte de Sandra. Cliquez sur **Espaces**, ouvrez la
    fiche d'une salle et cliquez sur **Demander une réservation**.

    ✔ **Résultat attendu** : le formulaire **Demander une réservation** s'ouvre.

18. Renseignez la **Date** (un jour ouvré dans trois semaines, hors jours fériés), l'**Heure de
    début**, l'**Heure de fin**, l'**Objet de la réservation** (par exemple `Gala de danse`)
    et le **Nombre de participants prévus**. Activez **Événement ouvert au public (peut
    paraître à l'agenda de la ville)**, cochez **J'ai lu et j'accepte le règlement et les
    conditions de réservation**, puis cliquez sur **Envoyer ma demande**.

    ✔ **Résultat attendu** : la demande est déposée ; le dossier est « À l'étude ». Notez son
    numéro.

19. En haut à droite, cliquez sur le prénom **Sandra**, puis sur **Déconnexion**.

> **Vous êtes** Sophie Martin, agent (rôle Gestionnaire). Fenêtre du back-office, compte
> `sophie.martin@exemple.fr`.

20. Dans la fenêtre du back-office, connectez-vous avec le compte de Sophie. Dans
    **Réservations**, ouvrez le dossier que Sandra vient de déposer.

    ✔ **Résultat attendu** : sous la carte de décision, la carte **Circuit** indique « Salles ·
    associations · v2 » ; le contrôle « Relecture par la Communication » y est **À demander**.

21. Cliquez sur **Approuver** : le panneau **Approuver la demande** s'ouvre. Validez-le par
    son bouton **Approuver**.

    ✔ **Résultat attendu** : l'acceptation est retenue : le dossier reste « À traiter », un
    message jaune vous le dit, et la relecture a été demandée d'office. Sur la carte
    **Circuit**, le contrôle est **En attente**.

22. Déconnectez-vous : cliquez sur **Sophie Martin** en bas à gauche, puis sur
    **Déconnexion**.

> **Vous êtes** le compte « Communication Suppléance » créé au scénario 10, agent. Fenêtre du
> back-office, compte créé au scénario 10.

23. Connectez-vous avec ce compte. Dans le menu de gauche, cliquez sur **Mes contrôles**.

    ✔ **Résultat attendu** : sur l'onglet **Pour moi**, la relecture demandée par Sophie, avec
    le dossier et ce qui est soumis.

24. Cliquez sur le dossier pour le lire, puis revenez à **Mes contrôles** et cliquez sur la coche
    **Relu, bon pour envoi**. Dans la fenêtre, validez par le bouton **Relu, bon pour envoi** (le
    commentaire est facultatif).

    ✔ **Résultat attendu** : le compte a pu lire le dossier, sans bouton de décision ; le contrôle
    quitte ses **Mes contrôles** ; Sophie est prévenue par la cloche.

25. Déconnectez-vous.

> **Vous êtes** Sophie Martin, agent (rôle Gestionnaire). Fenêtre du back-office, compte
> `sophie.martin@exemple.fr`.

26. Reconnectez-vous avec le compte de Sophie, rouvrez le dossier, cliquez de nouveau sur
    **Approuver** et validez le panneau.

    ✔ **Résultat attendu** : le dossier passe à **À signer**. Son historique porte, dans
    l'ordre : relecture demandée, relue, acceptée.

## G. Exporter et importer un circuit

> **Vous êtes** l'administrateur. Fenêtre du back-office, compte affiché par `pnpm db:init`.

27. Reconnectez-vous en administrateur et ouvrez le circuit **Salles · associations**. En haut
    de la fiche, ouvrez le menu « … » et cliquez sur **Exporter (fichier)**.

    ✔ **Résultat attendu** : un fichier `circuit-salles-associations.json` est téléchargé ; il
    contient la définition du circuit.

28. Revenez à **Circuits et services**, onglet **Circuits**, et cliquez sur **Nouveau
    circuit**. Dans **Type de dossier**, gardez les réservations ; dans **Nom**, saisissez
    `Salles · essai` ; cliquez sur **Créer le circuit**.

    ✔ **Résultat attendu** : le circuit d'essai est créé, sans contrôle, jamais publié.

29. Sur la fiche de ce circuit, ouvrez le menu « … » et cliquez sur **Importer un fichier…**.
    Dans **Fichier exporté (JSON)**, choisissez le fichier téléchargé à l'étape 27, puis
    cliquez sur **Importer dans le brouillon**.

    ✔ **Résultat attendu** : le nouveau circuit reçoit en **brouillon** l'aiguillage et les
    contrôles du premier. Rien n'est en service tant qu'il n'est pas publié.

30. Ouvrez maintenant un circuit de subvention (dans la liste des circuits), puis son menu
    « … » › **Importer un fichier…**, et tentez d'y importer le même fichier.

    ✔ **Résultat attendu** : le message « Import refusé. » : le fichier décrit un circuit
    « Réservations », il ne s'importe pas dans un circuit « Subventions ».

31. Revenez sur le circuit « Salles · essai », ouvrez le menu « … », cliquez sur **Supprimer le
    circuit** et confirmez.

    ✔ **Résultat attendu** : le circuit d'essai a disparu de la liste.

## H. Un dossier garde la version de son circuit

> **Vous êtes** Sophie Martin, agent (rôle Gestionnaire). Fenêtre du back-office, compte
> `sophie.martin@exemple.fr`.

32. Dans **Réservations**, ouvrez un dossier d'association sur une salle **créé avant** la
    publication de l'étape 16 (un dossier « À traiter » du jeu de démonstration, par exemple).

    ✔ **Résultat attendu** : sa carte **Circuit** affiche toujours **v1** et indique « Ce
    dossier suit la version 1 du circuit ; la version 2 est en service. »

33. Sur cette carte, cliquez sur **Passer à la version 2** et confirmez.

    ✔ **Résultat attendu** : la carte affiche **v2** ; un contrôle déjà demandé y figure
    toujours avec sa réponse ; l'historique porte « Circuit : passage à la version 2 ». La
    relecture ajoutée à l'étape 6 s'applique désormais à ce dossier s'il est ouvert au public.

## I. La suppléance, datée

> **Vous êtes** l'administrateur. Fenêtre du back-office, compte affiché par `pnpm db:init`.

34. Dans **Circuits et services**, onglet **Services**, cliquez sur le crayon de la ligne
    **Vie associative**. Dans **Suppléé par**, choisissez Communication ; dans **Du**, la date
    du jour ; dans **Au**, la date dans une semaine. Cliquez sur **Enregistrer**.

    ✔ **Résultat attendu** : la colonne **Suppléance** de la Vie associative indique la
    Communication et la période.

35. Ouvrez le circuit **Salles · associations** et cliquez sur le rond **+** placé avant le
    losange « Demande acceptée ? ».
    Saisissez un **Libellé** (par exemple `Relecture par le service`), la **Nature**
    Relecture et, dans **Qui répond**, groupe « D'après le dossier », **Le service du
    dossier**. Cliquez sur **Ajouter le contrôle**, puis sur **Publier** et validez.

    ✔ **Résultat attendu** : une nouvelle version du circuit est en service.

> **Vous êtes** Sophie Martin, agent (rôle Gestionnaire). Fenêtre du back-office, compte
> `sophie.martin@exemple.fr`.

36. Provoquez le contrôle : approuvez une nouvelle demande de salle d'une association (ou un
    dossier « À traiter » passé sur la nouvelle version, comme à l'étape 33). Si l'approbation
    est refusée pour une autre raison (créneau hors des horaires de l'espace, par exemple),
    prenez un autre dossier.

    ✔ **Résultat attendu** : l'acceptation est retenue et le contrôle est demandé au service du
    dossier, la Vie associative. La carte **Circuit** nomme Sophie Martin et, avec elle, les
    membres de la Communication.

> **Vous êtes** le compte « Communication Suppléance » créé au scénario 10, agent. Fenêtre du
> back-office, compte créé au scénario 10.

37. Déconnectez Sophie, connectez-vous avec ce compte et cliquez sur **Mes contrôles**.

    ✔ **Résultat attendu** : le compte de la Communication reçoit le contrôle de la Vie
    associative, parce que l'on est dans la période de suppléance. Après la date de fin, il ne
    la recevrait plus.

## J. Un visa de l'élu pour une demande hors délai

> **Vous êtes** l'administrateur. Fenêtre du back-office, compte affiché par `pnpm db:init`.

38. Sur le circuit **Salles · associations**, ajoutez un contrôle : **Libellé** `Visa de l'élu`,
    **Nature** Visa, **Qui répond** : dans le groupe « L'élu d'une délégation », la délégation
    « Sports, vie associative et fêtes » ; dans **Quand le contrôle s'applique**, critère
    **Demande hors du délai de l'espace** : **Oui**. Cliquez sur **Ajouter le contrôle**, puis sur
    **Publier** et validez.

    ✔ **Résultat attendu** : la nouvelle version est en service, avec le visa de l'élu.

> **Vous êtes** Sophie Martin, agent (rôle Gestionnaire). Fenêtre du back-office, compte
> `sophie.martin@exemple.fr`.

39. Connectez-vous avec le compte de Sophie. Dans la barre du haut, cliquez sur **+ Nouvelle
    réservation**. Choisissez une salle dans **Espace à réserver**, puis une association, une
    date trop proche pour le délai de l'espace, et remplissez l'**Objet de la réservation**.

40. Activez **Passer outre le délai et l'horizon**, choisissez « Acceptée » dans **Statut
    initial**, puis cliquez sur **Créer la réservation**.

    ✔ **Résultat attendu** : malgré le statut demandé, le dossier naît « À traiter ». Sa carte
    **Circuit** attend le visa de l'élu, et la relecture par le service ajoutée à l'étape 35.

## K. Mettre un service en copie

> **Vous êtes** l'administrateur. Fenêtre du back-office, compte affiché par `pnpm db:init`.

41. Sur le circuit **Salles · particuliers et entreprises**, cliquez sur le contrôle « Visa refus ».
    Dans **En copie**, choisissez Vie associative (groupe « Un service »). Cliquez
    sur **Enregistrer**, puis sur **Publier** et validez.

    ✔ **Résultat attendu** : la nouvelle version est en service.

> **Vous êtes** Sophie Martin, agent (rôle Gestionnaire). Fenêtre du back-office, compte
> `sophie.martin@exemple.fr`.

42. Ouvrez le dossier R260006, qui attend déjà ce visa. Sur la carte **Circuit**, cliquez sur
    le bouton **Passer à la version…** (il porte le numéro de la version en service) et
    confirmez.

    ✔ **Résultat attendu** : sur la carte **Circuit**, le contrôle du visa nomme, après « en
    copie : », les membres de la Vie associative.

> **Vous êtes** Camille Roche, agent (rôle Agent, responsable de la Communication). Fenêtre du
> back-office, compte `camille.roche@exemple.fr`.

43. Déconnectez Sophie et connectez-vous avec le compte de Camille. Dans **Mes contrôles**,
    répondez au visa du dossier R260006 par la coche **Visa accordé**, et validez dans la fenêtre.

    ✔ **Résultat attendu** : le contrôle quitte les **Mes contrôles** de Camille.

> **Vous êtes** Sophie Martin, agent (rôle Gestionnaire, membre de la Vie associative). Fenêtre
> du back-office, compte `sophie.martin@exemple.fr`.

44. Déconnectez Camille et connectez-vous avec le compte de Sophie. Ouvrez la cloche des
    notifications, puis **Mes contrôles**.

    ✔ **Résultat attendu** : Sophie a reçu la réponse de Camille par la cloche (« Visa
    accordé · R260006 »). Quand un contrôle en copie est demandé ou redemandé, elle reçoit
    « Pour information ». Ce visa n'apparaît pas dans ses **Mes contrôles** : être en copie
    n'oblige pas à répondre.

## L. Un visa avant une annulation par la collectivité

> **Vous êtes** l'administrateur. Fenêtre du back-office, compte affiché par `pnpm db:init`.

45. Sur le circuit **Salles · associations**, ajoutez un contrôle : **Libellé** `Visa de l'élu
    avant d'annuler`, **Nature** Visa, **Qui répond** : l'élu de la délégation, **Moment** :
    **Avant une annulation par la collectivité**. Cliquez sur **Ajouter le contrôle**, puis sur
    **Publier** et validez.

    ✔ **Résultat attendu** : la nouvelle version est en service.

> **Vous êtes** Sophie Martin, agent (rôle Gestionnaire). Fenêtre du back-office, compte
> `sophie.martin@exemple.fr`.

46. Connectez-vous avec le compte de Sophie. Ouvrez le dossier R260003 (l'entraînement de
    twirling du jeudi soir, Salle de la Folie Desmares) et, sur sa carte **Circuit**,
    faites-le passer sur la nouvelle version comme à l'étape 42.

    ✔ **Résultat attendu** : la carte affiche la version en service.

47. Dans le menu de gauche, cliquez sur **Espaces**, ouvrez la **Salle de la Folie Desmares**,
    puis son onglet **Blocages**, et cliquez sur **Bloquer un créneau**. Saisissez
    **Du** : le mercredi du prochain Conseil municipal (lisez sa date sur le dossier R260022),
    **Au** : le lendemain jeudi, **Motif** : `Dégât des eaux`, puis cliquez sur **Bloquer**.

    ✔ **Résultat attendu** : comme des réservations sont touchées, la page **Fermeture
    exceptionnelle** s'ouvre. Son aperçu indique pour R260003 « Avant l'annulation : Visa de
    l'élu avant d'annuler ».

48. Laissez **Annuler les créneaux touchés** activé et cliquez sur **Fermer l'espace**.

    ✔ **Résultat attendu** : le créneau du Conseil municipal (R260022), s'il tombe sur ces
    deux jours, est annulé ; celui de R260003 reste en place : le message précise qu'un dossier
    attend un contrôle de son circuit. Pierre Durand reçoit le visa dans ses **Mes contrôles**,
    avec la période et le motif.

## M. Une consigne et un document joint

> **Vous êtes** l'administrateur. Fenêtre du back-office, compte affiché par `pnpm db:init`.

49. Ouvrez le circuit **Salles · particuliers et entreprises** et cliquez sur le contrôle « Visa facturation ». Dans **Consigne envoyée avec la demande**, saisissez
    `Vérifier le RIB et le devis signé` ; activez **Joindre le document du dossier**. Cliquez
    sur **Enregistrer**, puis sur **Publier** et validez.

    ✔ **Résultat attendu** : le message « Version 2 publiée : elle s'applique aux nouvelles
    demandes. » ; sur le parcours, le contrôle porte en tête l'étiquette « Rôle Financier »
    et la garde « Seulement si : Montant TTC ≥ 1000 € », puis « sous 3 j · avec consigne ·
    document joint ». En rouvrant le contrôle,
    l'interrupteur est resté activé. Elle ne s'applique qu'aux dossiers d'au moins 1 000 € TTC.

> **Vous êtes** Sophie Martin, agent (rôle Gestionnaire). Fenêtre du back-office, compte
> `sophie.martin@exemple.fr`.

50. Ouvrez le dossier R260015 (« Repas de famille (baptême) », accepté, plus de 1 000 €) et
    faites-le passer sur la nouvelle version depuis sa carte **Circuit** : **Passer à la
    version 2**, puis **Confirmer**.

    ✔ **Résultat attendu** : le message « Le dossier suit maintenant la version 2 de son
    circuit. » ; la carte **Circuit** porte « Salles · particuliers et entreprises · v2 ».

51. Sur la fiche du dossier, dépliez la section **Documents** (elle est vide), cliquez sur
    **Régénérer la convention** et confirmez.

    ✔ **Résultat attendu** : le message « Convention régénérée. » ; la section **Documents**
    porte un document, « Convention à signer ». Ce geste est facultatif : sans lui, la
    convention est éditée d'office à l'étape suivante.

52. En haut de la fiche, cliquez sur **Marquer signée (papier)**, puis validez la fenêtre par
    **Marquer signée**.

    ✔ **Résultat attendu** : le dossier passe à **Paiement attendu**, mais la facture d'acompte ne part
    pas d'office comme sur un dossier ordinaire : le visa de la régie est demandé (« En
    attente » dans la carte **Circuit**), la section **Documents** porte la « Convention
    signée », et l'**Historique** porte « Facture en attente ». Dans la console, le courriel
    adressé à Hélène Petit porte la consigne et la ligne
    « [pièce jointe] convention-R260015-signee.pdf ».

53. Dépliez la section **Factures & caution** (elle est vide) et cliquez sur **Facturer l'acompte
    (342,30 €)**.

    ✔ **Résultat attendu** : aucune facture n'est émise ; le message dit « La facture n'est
    pas encore émise : son circuit demande un contrôle préalable. En attente de réponse :
    « Visa facturation » (Rôle Financier). Vous serez prévenu de la
    réponse ; il restera à émettre la facture. »

## N. Couper le module

> **Vous êtes** l'administrateur. Fenêtre du back-office, compte affiché par `pnpm db:init`.

54. Dans la rubrique **ADMINISTRATION**, cliquez sur **Paramètres**, puis sur l'onglet
    **Modules**. Désactivez **Circuits et services** et cliquez sur **Enregistrer**.

    ✔ **Résultat attendu** : **Mes contrôles** disparaît du menu, ainsi que **Circuits et
    services**.

55. Ouvrez un dossier de réservation « À traiter ».

    ✔ **Résultat attendu** : la carte **Circuit** a disparu ; une demande s'accepte sans
    contrôle.

56. Revenez dans **Paramètres**, onglet **Modules**, réactivez **Circuits et services** et
    cliquez sur **Enregistrer**.

    ✔ **Résultat attendu** : les menus et la carte **Circuit** reviennent ; services et
    circuits sont intacts.

## O. Variante : mesurer les délais

Cette variante se lit dans le guide au chapitre 12.2.

> **Vous êtes** Sophie Martin, agent (rôle Gestionnaire). Fenêtre du back-office, compte
> `sophie.martin@exemple.fr`.

57. Dans le menu de gauche, cliquez sur **Mes contrôles**, puis sur l'onglet **Délais**.

    ✔ **Résultat attendu** : sur le jeu de démonstration seul, deux réponses reçues, un délai
    médian, une réponse hors délai, un contrôle en attente. Le tableau **Par contrôle** cite le
    visa sur le refus ; le tableau **Par service du dossier** cite la Communication. Les scénarios déjà joués y
    ajoutent leurs propres contrôles.

58. Si vous avez joué les étapes 20 à 26 ci-dessus, relisez les deux tableaux.

    ✔ **Résultat attendu** : la relecture de la Communication y figure, avec son délai de
    quelques minutes.

59. Cliquez sur **3 mois**, puis sur **6 mois**.

    ✔ **Résultat attendu** : la ligne « Contrôles demandés depuis le… » change de date : la
    période se resserre sur les contrôles demandés depuis cette date.

## P. Variante : un contrôle à plusieurs voix

La Communication compte trois membres dans le jeu de démonstration : Camille Roche, Nadia
Lefèvre et Sophie Martin. Le scénario 10 lui a ajouté le compte de suppléance : on le retire le
temps de la variante, pour compter trois voix, et on le remet à la fin.

> **Vous êtes** l'administrateur. Fenêtre du back-office, compte affiché par `pnpm db:init`.

60. Dans **Circuits et services**, onglet **Services**, cliquez sur le crayon de la ligne
    **Communication**, décochez **Communication Suppléance** et cliquez sur **Enregistrer**.

    ✔ **Résultat attendu** : la colonne **Membres** n'affiche plus que Nadia Lefèvre, Sophie
    Martin et Camille Roche.

61. Ouvrez le circuit **Salles · particuliers et entreprises** et cliquez sur le contrôle « Visa refus ». Dans **Qui répond**, choisissez le service Communication
    (groupe « Un service ») ; dans **Réponses attendues**, choisissez **Tous doivent
    répondre**. Cliquez sur **Enregistrer**, puis sur **Publier** et validez.

    ✔ **Résultat attendu** : le logigramme porte « accord de tous » sur le contrôle.

> **Vous êtes** Sophie Martin, agent (rôle Gestionnaire). Fenêtre du back-office, compte
> `sophie.martin@exemple.fr`.

62. Créez une nouvelle demande de salle d'un particulier : soit depuis le portail avec le
    compte de Martine Dupont (`martine.dupont@exemple.fr`, comme aux étapes 17 et 18, sans
    activer l'ouverture au public), soit depuis le back-office par **+ Nouvelle réservation**.

    ✔ **Résultat attendu** : un dossier « À traiter », confié à la Communication.

63. Avec Sophie, ouvrez ce dossier et cliquez sur **Décliner**. Saisissez le **Motif du
    refus**, puis validez par **Décliner**.

    ✔ **Résultat attendu** : le refus est **retenu** : le visa est demandé d'office. La carte
    **Circuit** nomme les trois membres de la Communication et indique « accord de tous ».

64. Sur la carte **Circuit**, cliquez sur **Visa accordé** et validez dans la fenêtre.

    ✔ **Résultat attendu** : le message « Visa accordé · accord de tous : 2 réponses encore
    attendues ». Le contrôle reste **En attente** ; la carte liste « Réponses (1 sur 3) » ; les
    boutons de réponse de Sophie ont disparu et le contrôle a quitté ses **Mes contrôles**.

65. Cliquez de nouveau sur **Décliner**, avec le motif.

    ✔ **Résultat attendu** : le refus est toujours retenu, « en attente de réponse ».

> **Vous êtes** Nadia Lefèvre, agent (rôle Agent). Fenêtre du back-office, compte
> `nadia.lefevre@exemple.fr`.

66. Déconnectez Sophie et connectez-vous avec le compte de Nadia. Dans **Mes contrôles**, cliquez
    sur la coche **Visa accordé** et validez.

    ✔ **Résultat attendu** : une réponse est encore attendue ; le contrôle reste en attente.

> **Vous êtes** Camille Roche, agent (rôle Agent). Fenêtre du back-office, compte
> `camille.roche@exemple.fr`.

67. Déconnectez Nadia et connectez-vous avec le compte de Camille. Dans **Mes contrôles**, cliquez
    sur la coche **Visa accordé** et validez.

    ✔ **Résultat attendu** : le contrôle est validé et Sophie est prévenue par la cloche.
    L'historique du dossier porte les trois réponses, puis « Visa accordé (accord de tous) ».

> **Vous êtes** Sophie Martin, agent (rôle Gestionnaire). Fenêtre du back-office, compte
> `sophie.martin@exemple.fr`.

68. Déconnectez Camille, reconnectez-vous avec le compte de Sophie, rouvrez le dossier et
    cliquez sur **Décliner** de nouveau, avec le motif.

    ✔ **Résultat attendu** : le dossier passe à **Refusée**.

> **Vous êtes** l'administrateur. Fenêtre du back-office, compte affiché par `pnpm db:init`.

69. Rouvrez le contrôle « Visa refus » du circuit **Salles · particuliers et
    entreprises**. Dans **Réponses attendues**, choisissez **La majorité**. Cliquez sur
    **Enregistrer**, puis sur **Publier** et validez.

    ✔ **Résultat attendu** : la nouvelle version est en service ; le logigramme porte « à la
    majorité » sur le contrôle.

> **Vous êtes** Sophie Martin, agent (rôle Gestionnaire). Fenêtre du back-office, compte
> `sophie.martin@exemple.fr`.

70. Refaites les étapes 62 et 63 avec une autre demande : une nouvelle demande de salle d'un
    particulier, puis **Décliner** avec un motif.

    ✔ **Résultat attendu** : le refus est retenu et le visa demandé d'office.

71. Sur la carte **Circuit**, cliquez sur **Visa refusé**, saisissez le **Motif** (il est
    obligatoire) et validez.

    ✔ **Résultat attendu** : avec trois membres, il faut deux accords ou deux refus : le
    message dit « Visa refusé · à la majorité : 2 réponses encore attendues » et le contrôle attend
    une seconde réponse. Quand deux personnes seulement sont attendues, un refus suffit : la
    majorité n'est plus atteignable et le contrôle est refusé sans attendre l'autre réponse.

72. Déconnectez-vous : cliquez sur **Sophie Martin** en bas à gauche, puis sur
    **Déconnexion**.

> **Vous êtes** l'administrateur. Fenêtre du back-office, compte affiché par `pnpm db:init`.

73. Dans **Circuits et services**, onglet **Services**, rouvrez **Communication**, recochez
    **Communication Suppléance** et cliquez sur **Enregistrer**.

    ✔ **Résultat attendu** : le service retrouve ses quatre membres, comme après le
    scénario 10.

## Q. Variante : régler le parcours d'un circuit

Le parcours d'un circuit de réservation dit quels statuts ses dossiers traversent. Il se lit et
se règle au chapitre 12.6 du guide ; le scénario 20 en montre l'effet sur des dossiers.

> **Vous êtes** l'administrateur. Fenêtre du back-office, compte affiché par `pnpm db:init`.

74. Dans **Circuits et services**, onglet **Circuits**, ouvrez le circuit **Terrain
    multisport · réservation simple** et lisez le **Parcours du dossier**.

    ✔ **Résultat attendu** : sur le logigramme, le losange « L'espace demande une
    validation ? » porte un crayon. La boucle « Demande complète ? » est là,
    comme sur tout circuit, sans crayon. Il n'y a pas
    de case « Signer la convention » : la case « Accepter la demande », sans pastille, dit
    « Convention éditée sans signature ». La case « Régler l'acompte », à droite du losange
    « Acompte dû ? », porte la pastille « Paiement attendu ».

75. Revenez à la liste et ouvrez le circuit **Équipements sportifs**. Cliquez sur **Naissance
    d'une demande**, en haut du parcours.

    ✔ **Résultat attendu** : la page n'a qu'une question, **Une demande naît**, réglée sur
    « Selon l'espace ». La signature de la convention ne s'y règle pas : elle se retire sur le
    logigramme. Cliquez sur **Annuler**.

76. Sur le logigramme, survolez la **corbeille** de la case « Signer la convention », puis
    cliquez dessus et confirmez.

    Au survol, la corbeille dit : « Ne plus faire signer de convention : l'accord confirme le
    dossier, ou le place en « Paiement attendu » si un acompte est dû ».


    ✔ **Résultat attendu** : « Parcours enregistré dans le brouillon (sans convention à
    signer). » Le circuit porte **Brouillon v2** à côté de « v1 en service ». Le bandeau indique
    « Depuis la v1 : Parcours modifié (sans convention à signer). » Le parcours, intitulé
    « Parcours du dossier · brouillon v2 », n'a plus de case « Signer la convention », et la
    case « Accepter la demande » dit « Convention éditée sans signature ». Rien n'a changé pour les dossiers : le brouillon n'est pas
    publié.

77. Cliquez sur **Simuler**, en haut à droite de **Circuits et services**. Saisissez le numéro
    `R260007`, cochez **Avec les brouillons (avant publication)** et lancez la simulation.
    Décochez ensuite la case et relancez.

    ✔ **Résultat attendu** : sous **Circuit retenu** (Équipements sportifs), la ligne
    **Parcours** indique « Parcours réduit : sans convention à signer » avec les brouillons, et
    « Cycle complet » sans eux.

78. Revenez sur le circuit **Équipements sportifs**, ouvrez le menu « … » et cliquez sur
    **Abandonner le brouillon**.

    ✔ **Résultat attendu** : « Brouillon abandonné : le circuit reste sur la version en
    service. » La case « Signer la convention » est revenue sur le logigramme, avec sa
    corbeille.

## Ce qu'il faut retenir

- Un circuit se modifie en **brouillon** et ne s'applique qu'une fois **publié**.
- Le **parcours** d'un circuit de réservation se règle sur le logigramme (la convention d'un clic,
  la naissance par son crayon) et fait partie de la version, comme l'aiguillage et les contrôles.
- La publication vérifie que chaque contrôle a quelqu'un pour y répondre.
- Une relecture ou un visa **retient** l'acceptation ; un avis ne retient rien.
- Un dossier garde la **version** de son circuit, sauf si l'agent le fait passer sur la
  version en service.
- La suppléance est **datée**.
- La règle de réunion d'un contrôle dit combien de réponses le closent (une, toutes, la
  majorité), chacun ne répondant qu'une fois.
- Couper le module retire « Mes contrôles » et la carte Circuit sans rien effacer : services et
  circuits reviennent quand on le réactive.
