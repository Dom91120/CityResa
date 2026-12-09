# Scénario 15 — Deux services, les mêmes salles

**Ce que l'on va faire** — La Vie associative et la Communication partagent les salles : l'une
pour les associations, l'autre pour les particuliers et les entreprises. On retire Sophie Martin
de la Communication pour séparer les deux services, puis on vérifie que chacun décide chez lui,
voit chez l'autre, et que la Communication remplace la Vie associative pendant ses congés. Une
variante montre comment la Vie associative peut suivre aussi les gymnases, sans y décider.

**Durée** — 25 minutes.

**Comptes** — L'administrateur, Sophie Martin, Nadia Lefèvre, Martine Dupont, puis un compte
Financier créé pendant le scénario.

**Avant de commencer** — Le portail est ouvert. Gardez deux fenêtres : une fenêtre normale pour
le back-office (`http://localhost:3000`), une fenêtre de navigation privée pour le portail
(`http://localhost:3000/portail`). Le mot de passe commun des comptes de démonstration est dans
le `README.md` ; celui de l'administrateur est celui affiché par `pnpm db:init`. Ce scénario
change la composition des services : il se termine en remettant tout en place.

## A. Sophie Martin, avant la séparation

> **Vous êtes** Sophie Martin, agent (rôle Gestionnaire). Fenêtre du back-office, compte
> `sophie.martin@exemple.fr`.

1. Ouvrez `http://localhost:3000` et connectez-vous avec le compte de Sophie. Dans le menu de
   gauche, notez sur un papier le chiffre affiché à côté de **Réservations**.

2. Dans le menu de gauche, cliquez sur **Réservations**, puis sur l'onglet **À traiter**.

   ✔ **Résultat attendu** : parmi les filtres, le bouton des services affiche **Mes services**.
   Sophie est des deux services des salles, la Vie associative et la Communication.

3. En bas à gauche, cliquez sur le nom **Sophie Martin**, puis sur **Déconnexion**.

## B. L'administrateur retire Sophie de la Communication

> **Vous êtes** l'administrateur. Fenêtre du back-office, compte affiché par `pnpm db:init`.

4. Connectez-vous avec le compte administrateur. Dans la rubrique **ADMINISTRATION** du menu de
   gauche, cliquez sur **Processus et circuits**, puis sur l'onglet **Services**.

   ✔ **Résultat attendu** : les trois services du jeu de démonstration, avec leur responsable et
   leurs membres (plus le « Service d'essai » du scénario 14, si vous l'avez joué). Sophie
   Martin figure parmi les membres de la Communication.

5. Sur la ligne **Communication**, cliquez sur le crayon.

   ✔ **Résultat attendu** : la fenêtre de modification du service s'ouvre, avec la liste des
   **Membres (comptes du back-office)**.

6. Dans **Membres (comptes du back-office)**, décochez Sophie Martin, puis cliquez sur
   **Enregistrer**.

   ✔ **Résultat attendu** : le message « Service « Communication » modifié. » s'affiche. Sophie
   n'agit plus que pour la Vie associative ; Camille Roche et Nadia Lefèvre restent à la
   Communication (avec le compte de suppléance du scénario 10, s'il y a été rattaché).

7. Déconnectez-vous : cliquez sur votre nom en bas à gauche, puis sur **Déconnexion**.

## C. Sophie Martin, après la séparation

> **Vous êtes** Sophie Martin, agent (rôle Gestionnaire). Fenêtre du back-office, compte
> `sophie.martin@exemple.fr`.

8. Connectez-vous avec le compte de Sophie. Vous arrivez sur le **Tableau de bord** ; si vous y
   étiez déjà, rechargez la page.

   ✔ **Résultat attendu** : le chiffre à côté de **Réservations** est plus petit que celui noté
   à l'étape 1, et le bloc **À traiter** a baissé lui aussi. Seules restent les demandes des
   associations et celles qui n'ont pas de service.

9. Dans le menu de gauche, cliquez sur **Réservations**, puis sur l'onglet **À traiter**.

   ✔ **Résultat attendu** : par défaut, la liste ne contient que ses dossiers.

10. Cliquez sur le bouton **Mes services**, puis choisissez **Tous les services**.

    ✔ **Résultat attendu** : les dossiers de la Communication réapparaissent dans la liste.

11. Dans cette liste, ouvrez une demande d'un **particulier** : cliquez sur son titre.

    ✔ **Résultat attendu** : Sophie lit le dossier en entier. La carte de décision n'a plus de
    bouton et indique « Ce dossier est confié à Communication : la décision lui revient. »

12. Sur ce dossier, dans le **Fil de discussion**, écrivez un texte dans la zone **Écrire à
    l'usager…**, cochez **Note interne (invisible pour l'usager)**, puis cliquez sur **Envoyer**.

    ✔ **Résultat attendu** : la note est acceptée et apparaît dans le fil. Le fil reste ouvert
    aux agents des autres services.

13. Dans le menu de gauche, cliquez sur **Paiements**. Ouvrez une facture d'un particulier, puis
    cliquez sur **Enregistrer un paiement**, choisissez un **Mode** (il est obligatoire) et
    validez avec **Enregistrer**.

    ✔ **Résultat attendu** : le paiement est refusé, avec le message « Cette facture relève d'un
    dossier confié à un autre service : elle se traite dans ce service. »

14. Dans la barre du haut, cliquez sur **+ Nouvelle réservation**. Choisissez une salle dans
    **Espace à réserver** (la page se recharge sur cet espace ; sinon cliquez sur
    **Appliquer**). Dans **Demandeur**, choisissez un particulier. Dans **Créneau**, saisissez
    une **Date**, une **Heure de début** et une **Heure de fin**. Dans **Événement**, saisissez
    l'**Objet de la réservation**. Dans **Décision**, choisissez le **Statut initial**
    « Acceptée », puis cliquez sur **Créer la réservation**.

    ✔ **Résultat attendu** : la création est refusée, avec le message « Cette demande revient
    au service « Communication » : enregistrez-la « À traiter », il la décidera. »

15. Le formulaire a gardé votre saisie et le **Statut initial** est revenu à « À traiter » :
    vérifiez-le, puis cliquez sur **Créer la réservation**.

    ✔ **Résultat attendu** : la réservation est enregistrée « À traiter ». Sa carte de décision
    indique qu'elle est confiée à la Communication.

16. Dans le menu de gauche, cliquez sur **Planning**.

    ✔ **Résultat attendu** : tous les créneaux des salles sont affichés, ceux des dossiers de la
    Communication compris.

17. Déconnectez-vous.

## D. Nadia Lefèvre, à la Communication

> **Vous êtes** Nadia Lefèvre, agent (rôle Agent). Fenêtre du back-office, compte
> `nadia.lefevre@exemple.fr`.

18. Connectez-vous avec le compte de Nadia et lisez le **Tableau de bord**.

    ✔ **Résultat attendu** : sa file de travail contient les dossiers de la Communication.

19. Dans le bloc **À traiter**, ouvrez une demande d'un particulier. Cliquez sur **Approuver**,
    vérifiez le récapitulatif dans le panneau qui s'ouvre, puis cliquez de nouveau sur
    **Approuver**.

    ✔ **Résultat attendu** : Nadia dispose des boutons de décision et approuve la demande.

## E. Martine Dupont dépose une nouvelle demande

> **Vous êtes** Martine Dupont, usager (particulier de la commune). Fenêtre de navigation
> privée, compte `martine.dupont@exemple.fr`.

20. Dans la fenêtre privée, ouvrez `http://localhost:3000/portail`, cliquez sur **Se connecter**
    et connectez-vous avec le compte de Martine.

21. Dans la barre du haut, cliquez sur **Espaces**, ouvrez la fiche d'une salle (par exemple la
    **Salle Gabriel Péri**), puis cliquez sur **Demander une réservation**. Remplissez la
    demande (une date à plus de dix jours, des horaires libres, l'**Objet de la réservation**,
    le **Nombre de participants prévus**), cochez **J'ai lu et j'accepte le règlement et les
    conditions de réservation**, puis cliquez sur **Envoyer ma demande**.

    ✔ **Résultat attendu** : la demande est envoyée et son dossier s'ouvre, avec « Votre
    interlocuteur : Communication ». Le reste se constate à l'étape suivante, du côté des
    agents.

## F. Qui est prévenu de la nouvelle demande

> **Vous êtes** Nadia Lefèvre, agent (rôle Agent). Fenêtre du back-office, compte
> `nadia.lefevre@exemple.fr`.

22. Revenez dans la fenêtre du back-office, où Nadia est encore connectée. Rechargez la page et
    cliquez sur la cloche.

    ✔ **Résultat attendu** : une notification signale la nouvelle demande de Martine.

23. Déconnectez-vous.

> **Vous êtes** Sophie Martin, agent (rôle Gestionnaire). Fenêtre du back-office, compte
> `sophie.martin@exemple.fr`.

24. Connectez-vous avec le compte de Sophie et cliquez sur la cloche.

    ✔ **Résultat attendu** : aucune notification pour la demande de Martine. Seuls les comptes
    de la Communication sont prévenus de la nouvelle demande.

25. Déconnectez-vous.

## G. La Communication supplée la Vie associative

> **Vous êtes** l'administrateur. Fenêtre du back-office, compte affiché par `pnpm db:init`.

26. Connectez-vous avec le compte administrateur. Dans la rubrique **ADMINISTRATION**, cliquez
    sur **Processus et circuits**, puis sur l'onglet **Services**. Sur la ligne **Vie
    associative**, cliquez sur le crayon.

27. Dans **Suppléé par**, choisissez Communication. Dans **Du**, saisissez la date du jour ;
    dans **Au**, une date dans une semaine. Cliquez sur **Enregistrer**. Si la suppléance du
    scénario 14 est encore en place, contentez-vous d'en vérifier les dates.

    ✔ **Résultat attendu** : la suppléance est enregistrée sur le service Vie associative ; la
    colonne **Suppléance** de la liste nomme la Communication et la période.

28. Déconnectez-vous.

> **Vous êtes** Nadia Lefèvre, agent (rôle Agent). Fenêtre du back-office, compte
> `nadia.lefevre@exemple.fr`.

29. Connectez-vous avec le compte de Nadia. Dans le menu de gauche, cliquez sur
    **Réservations**, puis sur l'onglet **À traiter**, et ouvrez une demande d'une association.

    ✔ **Résultat attendu** : pendant la période, Nadia et Camille agissent aussi pour la Vie
    associative. Les demandes de ce service sont entrées dans leur file et la carte de décision
    leur propose les boutons de décision. Passé la date de fin, elles ne le pourront plus.

30. Déconnectez-vous.

> **Vous êtes** l'administrateur. Fenêtre du back-office, compte affiché par `pnpm db:init`.

31. Connectez-vous avec le compte administrateur. Dans **Processus et circuits**, onglet
    **Services**, cliquez sur le crayon de **Communication**. Dans **Membres**, cochez de
    nouveau Sophie Martin, puis cliquez sur **Enregistrer**.

    ✔ **Résultat attendu** : Sophie figure de nouveau parmi les membres de la Communication.

## H. Un agent sans service encaisse pour tous

> **Vous êtes** l'administrateur. Fenêtre du back-office, compte affiché par `pnpm db:init`.

32. Dans la rubrique **ADMINISTRATION**, cliquez sur **Comptes**, puis sur **Nouveau compte**.
    Renseignez **Courriel (identifiant)**, **Prénom** et **Nom**, choisissez le **Rôle**
    Financier et le **Secteur** **Aucun (transversal)**, puis cliquez sur **Créer le compte**.
    Ne rattachez ce compte à aucun service.

    ✔ **Résultat attendu** : le compte est créé. Un mot de passe provisoire s'affiche une seule
    fois dans le message de confirmation : notez-le.

33. Déconnectez-vous.

> **Vous êtes** le compte Financier que vous venez de créer, agent (rôle Financier, sans
> service). Fenêtre du back-office, compte et mot de passe provisoire de l'étape 32.

34. Connectez-vous avec ce compte et choisissez son mot de passe (l'écran s'impose à la
    première connexion). Dans le menu de gauche, cliquez sur **Paiements**, ouvrez une
    facture à payer, puis cliquez sur **Enregistrer un paiement**. Vérifiez le **Montant (€)**,
    indiquez la **Date du règlement**, choisissez un **Mode**, saisissez une **Référence**, puis
    cliquez sur **Enregistrer**.

    ✔ **Résultat attendu** : le paiement est accepté. Un agent sans service encaisse pour tous
    les services, mais il ne décide sur aucun dossier confié à un service.

35. Déconnectez-vous.

## I. Variante : la Vie associative voit aussi les gymnases

La Vie associative a besoin de suivre l'occupation de tous les équipements, sportifs compris,
sans y décider.

> **Vous êtes** Sophie Martin, agent (rôle Gestionnaire). Fenêtre du back-office, compte
> `sophie.martin@exemple.fr`.

36. Connectez-vous avec le compte de Sophie. Dans le menu de gauche, cliquez sur **Espaces**,
    puis sur **Planning**.

    ✔ **Résultat attendu** : les huit salles seulement, dans la liste comme sur le planning ;
    aucun gymnase.

37. Déconnectez-vous.

> **Vous êtes** l'administrateur. Fenêtre du back-office, compte affiché par `pnpm db:init`.

38. Connectez-vous avec le compte administrateur. Dans **Processus et circuits**, onglet
    **Services**, cliquez sur le crayon de **Vie associative**. Cochez l'interrupteur **Consulte
    tous les espaces, tous secteurs confondus**, puis cliquez sur **Enregistrer**.

    ✔ **Résultat attendu** : dans la liste des services, la mention « Consulte tous les
    espaces » est rappelée sous le nom du service.

39. Déconnectez-vous.

> **Vous êtes** Sophie Martin, agent (rôle Gestionnaire). Fenêtre du back-office, compte
> `sophie.martin@exemple.fr`.

40. Connectez-vous avec le compte de Sophie. Dans le menu de gauche, cliquez tour à tour sur
    **Espaces**, sur **Sites**, puis sur **Planning**.

    ✔ **Résultat attendu** : les gymnases et leurs sites apparaissent. Sur le planning, les
    cases des gymnases ne proposent pas de réserver et leurs créneaux ne se déplacent pas ;
    celles des salles restent comme avant.

41. Dans **Espaces**, ouvrez la fiche d'un gymnase.

    ✔ **Résultat attendu** : la fiche se lit. Il n'y a ni bouton **Modifier**, ni ajout
    d'indisponibilité.

42. Revenez au **Tableau de bord**. Regardez le chiffre à côté de **Réservations** dans le menu,
    puis cliquez sur **Messages**.

    ✔ **Résultat attendu** : rien n'a changé. La file de travail reste celle des salles.

43. Dans le menu de gauche, cliquez sur **Réservations**. Cliquez sur le bouton **Mes
    services**, puis choisissez **Tous les services**.

    ✔ **Résultat attendu** : les dossiers des équipements sportifs s'ajoutent à la liste.

44. Ouvrez un dossier d'un gymnase.

    ✔ **Résultat attendu** : le dossier porte le bandeau « Vous consultez ce dossier. » Il n'y a
    aucun bouton de décision, pas de message à écrire, pas de pièce à déposer.

45. Dans la barre du haut, cliquez sur **+ Nouvelle réservation**. Dans **Espace à réserver**,
    cherchez un gymnase.

    ✔ **Résultat attendu** : les gymnases ne sont pas dans la liste. On ne réserve que sur les
    espaces dont on a la charge.

46. Déconnectez-vous.

> **Vous êtes** l'administrateur. Fenêtre du back-office, compte affiché par `pnpm db:init`.

47. Connectez-vous avec le compte administrateur. Dans **Processus et circuits**, onglet
    **Services**, cliquez sur le crayon de **Vie associative**. Décochez l'interrupteur
    **Consulte tous les espaces, tous secteurs confondus**, puis cliquez sur **Enregistrer**.

    ✔ **Résultat attendu** : Sophie ne voit plus que les salles. Pour le vérifier,
    reconnectez-vous avec son compte et ouvrez **Espaces**.

## Ce qu'il faut retenir

- Le service d'un dossier vient de son circuit, donc du type de demandeur.
- Décider et facturer reviennent au service du dossier.
- Consulter, écrire dans le fil et voir le planning restent ouverts aux autres agents.
- La file de travail (compteur du menu, bloc **À traiter**, liste par défaut) suit les services
  de l'agent.
- La suppléance ouvre les mêmes droits pendant sa période, et seulement pendant sa période.
- Un agent sans service encaisse pour tous, mais ne décide sur aucun dossier confié à un
  service.
- Un service peut voir tous les espaces sans rien y décider.
