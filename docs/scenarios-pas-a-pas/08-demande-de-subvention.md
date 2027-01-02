# Scénario 8 — Vie associative : une demande de subvention

**Ce que l'on va faire** — Espace Yoga termine son dossier de subvention pour l'exercice
suivant. La Vie associative l'instruit, le renvoie une fois, le soumet à la commission et
reporte son avis ; le vote du conseil municipal (sa délibération, avec son PDF) puis le
versement sont enregistrés. Des variantes montrent ensuite la relecture avant le vote, le
dossier d'une association sportive et un circuit qui ne passe pas par la commission.

**Durée** — 40 minutes (sans les variantes).

**Comptes** — Madeleine Legouez (Espace Yoga), Sophie Martin, Pierre Durand, Hélène Petit ;
pour les variantes : Camille Roche, Karim Benali et l'administrateur.

**Avant de commencer** — Le portail est ouvert. Gardez deux fenêtres : une fenêtre normale pour
le back-office, une fenêtre de navigation privée pour le portail. Gardez aussi la console du
serveur visible : les courriels et les codes de signature s'y affichent. Le mot de passe commun
des comptes de démonstration est dans le `README.md`.

## A. Le dépôt

> **Vous êtes** Sophie Martin, agent (rôle Gestionnaire, responsable de la Vie associative).
> Fenêtre du back-office, compte `sophie.martin@exemple.fr`.

1. Connectez-vous au back-office (`http://localhost:3000`). Dans le menu de gauche, cliquez sur
   **Subventions**, puis en haut à droite sur **Campagnes**.

   ✔ **Résultat attendu** : la page **Campagnes de subventions** liste une campagne par
   exercice. Celle de l'exercice suivant est **ouverte**, avec un dépôt du 1er octobre au
   20 novembre.

2. Regardez la colonne **État** de cette campagne. Si elle indique « Dépôt clos » (c'est le cas
   passé le 20 novembre), cliquez sur l'icône **Modifier** (le crayon) au bout de la ligne,
   repoussez la date du champ **Clôture du dépôt** à une date à venir, puis cliquez sur
   **Enregistrer**.

   ✔ **Résultat attendu** : le message « Campagne modifiée. » s'affiche et la campagne indique
   de nouveau que le dépôt est ouvert. Sans cette correction, le dépôt de l'étape 15 sera
   refusé.

> **Vous êtes** Madeleine Legouez, usager (association Espace Yoga). Fenêtre de navigation
> privée, compte `madeleine.legouez@exemple.fr`.

3. Dans la fenêtre privée, ouvrez `http://localhost:3000/portail`, cliquez sur **Se connecter**
   et connectez-vous avec le compte de Madeleine. Dans la barre du haut, cliquez sur **Mes
   subventions**.

   ✔ **Résultat attendu** : la carte de la campagne porte la pastille « Dépôt ouvert » et
   propose le bouton **Reprendre mon dossier**, suivi de l'année de l'exercice.

4. Cliquez sur **Reprendre mon dossier**.

   ✔ **Résultat attendu** : le dossier s'ouvre sur sa première fiche, avec la pastille
   « Brouillon » (son numéro provisoire, P…, ne se lit que dans le back-office). En haut, le
   bandeau des dix fiches : **Présentation**, **Bureau**,
   **Effectifs**, **Rayonnement**, **Budget prévisionnel**, **Demande et actions**,
   **Trésorerie**, **Bilan N-1**, **Pièces**, **Attestation**. Chacune porte une coche verte
   (complète) ou un point orange (il manque quelque chose).

5. Parcourez les fiches en cliquant sur leur nom dans le bandeau. Arrêtez-vous sur **Budget
   prévisionnel** : saisissez un montant sur quelques postes de charges et de produits, puis
   cliquez sur **Enregistrer**.

   ✔ **Résultat attendu** : le message « Fiche enregistrée. » s'affiche et la fiche passe à la
   coche verte. La fiche de saisie n'affiche pas de totaux : les totaux, le résultat et la
   part de la subvention se lisent dans l'**Aperçu PDF** et, côté back-office, dans la
   **Synthèse de la demande**.

6. Ouvrez la fiche **Demande et actions**. Saisissez un montant demandé supérieur au total des
   produits que vous venez de calculer, puis cliquez sur **Enregistrer**.

   ✔ **Résultat attendu** : la fiche est enregistrée, mais elle passe au signal orange. Le
   montant demandé ne peut pas dépasser le total des produits : le bloc **Déposer le dossier**
   de la fiche **Attestation** le liste parmi les éléments manquants (« Le montant demandé
   dépasse le total des produits ») et le dossier ne pourra pas être déposé ainsi.

7. Remettez un montant demandé inférieur au total des produits, puis cliquez sur
   **Enregistrer**. Si la fiche **Trésorerie** porte elle aussi un signal orange, ouvrez-la,
   saisissez le **Solde en fin d'exercice (€)**, puis cliquez sur **Enregistrer**.

   ✔ **Résultat attendu** : les deux fiches repassent à la coche verte.

8. Ouvrez la fiche **Pièces**. Pour chaque pièce marquée « Manquante : », servez-vous du
   formulaire en bas de la fiche : choisissez un **Fichier** (un PDF quelconque), choisissez
   sa **Nature** dans la liste, puis cliquez sur **Déposer**. Recommencez pour chaque pièce
   manquante (trois sur la base de démonstration : les comptes approuvés, les statuts et la liste
   des membres élus ; le procès-verbal et le RIB y sont déjà).

   ✔ **Résultat attendu** : chaque pièce attendue passe de « Manquante : » (signal orange) à
   « Fournie : » (coche verte), avec le fichier déposé dessous.

9. Ouvrez la fiche **Attestation**. Cochez les deux engagements de l'attestation sur
   l'honneur, choisissez l'une des deux mentions sous **Aides publiques perçues sur les trois
   derniers exercices**, acceptez le contrat d'engagement républicain, vérifiez **Nom et
   prénom du signataire** (pré-rempli), puis cliquez sur **Enregistrer**.

10. Dans le bloc **Signer l'attestation**, cliquez sur **Recevoir mon code**.

    ✔ **Résultat attendu** : un message confirme l'envoi du code, par SMS ou par courriel. Le
    code à six chiffres se lit dans la console du serveur (ligne « SMS (simulé) → … » ou
    « Courriel (simulé) → … »).

11. Saisissez le code dans **Code reçu (6 chiffres)**, cochez la case de signature, puis cliquez
    sur **Signer**.

    ✔ **Résultat attendu** : le bloc devient vert et indique **Attestation signée**, avec le
    nom du signataire et la date.

12. Revenez sur une fiche déjà remplie (par exemple **Effectifs**), changez une valeur et
    cliquez sur **Enregistrer**. Retournez sur la fiche **Attestation**.

    ✔ **Résultat attendu** : à l'enregistrement, un message orange annonce que la signature de
    l'attestation est **annulée** ; le bloc **Signer l'attestation** est de nouveau proposé.

13. Signez de nouveau : **Recevoir mon code**, lecture du code dans la console, saisie, case
    cochée, **Signer**.

14. En haut de la fiche, cliquez sur **Aperçu PDF**.

    ✔ **Résultat attendu** : le dossier s'affiche tel qu'il sera remis, présenté comme le
    formulaire papier de la Ville, vos réponses en bleu. Revenez ensuite à la fiche
    **Attestation**.

15. En bas de la fiche **Attestation**, lisez le bloc **Déposer le dossier**, puis cliquez sur
    **Déposer mon dossier** et confirmez.

    ✔ **Résultat attendu** : tant qu'il manque quelque chose, le bloc liste les manques, fiche
    par fiche, et le bouton n'est pas proposé. Au dépôt, le dossier reçoit son numéro définitif
    (S…), son PDF est généré et l'accusé de réception part par courriel (console). Le dossier
    ne se modifie plus.

## B. L'instruction

> **Vous êtes** Sophie Martin, agent (rôle Gestionnaire, responsable de la Vie associative).
> Fenêtre du back-office, compte `sophie.martin@exemple.fr`.

16. Dans le menu de gauche, cliquez sur **Subventions**, puis sur l'onglet **Déposées**. Ouvrez
    le dossier d'Espace Yoga.

    ✔ **Résultat attendu** : à gauche, le **Cadre réservé à l'administration**, la **Synthèse
    de la demande**, les fiches en lecture et le bloc **Pièces** ; à droite, le bloc
    **Instruction** avec la frise des étapes (**Rédaction**, **Déposé**, **Instruction**,
    **Commission**, **Voté**, **Versé**).

17. En haut à droite, cliquez sur **Renvoyer comme incomplet**. Dans le champ **Ce qui manque ou
    est à corriger**, saisissez une remarque, puis cliquez sur **Renvoyer à l'association**.

    ✔ **Résultat attendu** : le dossier repasse en **rédaction** en gardant son numéro (titre
    « Dossier S27… · en rédaction ») ; la signature de l'attestation tombe avec le renvoi. Dans
    la console, le courriel adressé à l'association reprend votre remarque.

> **Vous êtes** Madeleine Legouez, usager (association Espace Yoga). Fenêtre de navigation
> privée, compte `madeleine.legouez@exemple.fr`.

18. Dans **Mes subventions**, reprenez le dossier (bouton **Reprendre**). Corrigez une fiche et
    enregistrez-la. La fiche **Attestation** est de nouveau orange : signez-la comme aux étapes
    10 et 11 (le dépôt est refusé sans cela), puis cliquez sur **Déposer mon dossier**.

    ✔ **Résultat attendu** : le dossier est de nouveau **Déposée**, sous le même numéro.

> **Vous êtes** Sophie Martin, agent (rôle Gestionnaire, responsable de la Vie associative).
> Fenêtre du back-office, compte `sophie.martin@exemple.fr`.

19. Rouvrez le dossier (**Subventions** › onglet **Déposées**). Dans le **Cadre réservé à
    l'administration**, choisissez une valeur dans la liste **Secteur d'instruction** ; si
    l'enregistrement ne se fait pas de lui-même, cliquez sur **Enregistrer** à côté de la liste.

    ✔ **Résultat attendu** : le message « Secteur enregistré. » s'affiche.

20. Dans le bloc **Instruction**, cliquez sur **Prendre en instruction** et confirmez.

    ✔ **Résultat attendu** : statut **En instruction** ; la ligne **Instructeur** du cadre
    réservé porte le nom de Sophie. Dans la fenêtre de Madeleine, le dossier indique « Dossier
    en cours d'instruction. »

21. Cliquez sur **Soumettre à la commission** et confirmez.

    ✔ **Résultat attendu** : statut **Avis de la commission** ; la frise du bloc
    **Instruction** est au jalon « Commission ». Dans la fenêtre de Madeleine : « Dossier
    soumis à l'avis de la commission, avant le vote du conseil municipal. »

## C. L'avis de la commission, la délibération, le versement

> **Vous êtes** Pierre Durand, élu (rôle Élu). Fenêtre du back-office, compte
> `pierre.durand@exemple.fr`. Déconnectez d'abord Sophie : clic sur son nom en bas à gauche,
> puis **Déconnexion**.

22. Connectez-vous avec le compte de Pierre. Dans le menu de gauche, cliquez sur
    **Subventions**, puis sur l'onglet **Avis**. Ouvrez le dossier d'Espace Yoga.

    ✔ **Résultat attendu** : il lit tout le dossier, sans aucun formulaire ni bouton
    d'instruction. Le bloc **Instruction** indique « Vous consultez ce dossier en lecture
    seule. » Les élus se prononcent en commission puis au conseil municipal, pas dans
    l'application : c'est le service qui reporte ce qui y a été dit.

23. Déconnectez-vous : cliquez sur **Pierre Durand** en bas à gauche, puis sur **Déconnexion**.

> **Vous êtes** Sophie Martin, agent (rôle Gestionnaire, responsable de la Vie associative).
> Fenêtre du back-office, compte `sophie.martin@exemple.fr`.

24. Reconnectez-vous avec le compte de Sophie et rouvrez le dossier (**Subventions** › onglet
    **Avis**). Dans le bloc **Instruction**, cliquez sur **Enregistrer le vote**, laissez la
    fenêtre telle quelle et validez avec **Enregistrer le vote**.

    ✔ **Résultat attendu** : le vote est refusé, « Reportez d'abord l'avis de la commission sur
    ce dossier. »

25. Dans le bloc **Avis de la commission**, sous **Reporter l'avis de la commission**,
    choisissez **Avec réserve** dans la liste **Avis**, indiquez la date de la séance dans
    **Séance du**, saisissez un **Montant proposé (€)** inférieur au montant demandé et des
    **Observations de la commission**, puis cliquez sur **Enregistrer l'avis**.

    ✔ **Résultat attendu** : le message « L'avis de la commission est enregistré. »
    s'affiche ; le bloc porte la pastille « Avec réserve », la date de la séance, le montant
    proposé et les observations.

26. Le formulaire s'intitule maintenant **Corriger l'avis reporté**. Changez le montant ou les
    observations, puis cliquez sur **Corriger l'avis**.

    ✔ **Résultat attendu** : un seul avis par dossier, celui de la commission. La correction
    remplace le premier ; l'**Historique** en garde une ligne (« Avis de la commission
    corrigé »).

27. Dans le bloc **Instruction**, cliquez de nouveau sur **Enregistrer le vote**. Vérifiez le
    **Montant accordé (€)**, indiquez la date de la **Séance du conseil municipal** et un
    **Numéro de la délibération** (par exemple `2027-021`), puis cliquez sur **Enregistrer le
    vote**.

    ✔ **Résultat attendu** : le montant était pré-rempli avec celui que la commission propose.
    Statut **Votée**. Dans la console, le courriel adressé à l'association cite la
    délibération ; ses membres reçoivent aussi une notification. Si la demande atteint
    2 500 €, le vote est retenu : voyez la variante « relecture avant le vote » (partie E).

28. Descendez au bloc **Délibération du conseil municipal**. Corrigez le **Numéro de la
    délibération**, puis cliquez sur **Enregistrer**.

    ✔ **Résultat attendu** : « La délibération est enregistrée. » ; l'historique porte
    « Délibération renseignée ». Le bloc **Avis de la commission** n'a plus de formulaire :
    l'avis ne se corrige plus après le vote.

29. Toujours dans ce bloc, sous **Joindre le PDF de la délibération**, choisissez un PDF
    quelconque, puis cliquez sur **Joindre**.

    ✔ **Résultat attendu** : le document apparaît dans le bloc et s'ouvre d'un clic. Il n'est
    pas compté dans le bloc **Pièces** du dossier.

30. Dans le bloc
    **Instruction**, cliquez sur **Marquer versée**. Laissez la **Date du versement** à la date
    du jour, puis cliquez sur **Marquer versée**.

    ✔ **Résultat attendu** : le versement est **retenu**. Un message jaune l'annonce et la carte
    **Circuit** montre que le « Visa versement » a été demandé d'office,
    avec le montant accordé. Le dossier reste **Votée**.

31. Déconnectez-vous.

> **Vous êtes** Hélène Petit, agent (rôle Financier, régisseuse, sans service). Fenêtre du
> back-office, compte `helene.petit@exemple.fr`.

32. Connectez-vous avec le compte d'Hélène. Dans le menu de gauche, cliquez sur **Mes contrôles**.
    Dans l'onglet **Pour moi**, cliquez sur le dossier pour l'ouvrir et le lire.

    ✔ **Résultat attendu** : elle lit le dossier en entier, sans pouvoir l'instruire : aucun
    bouton d'instruction ne lui est proposé.

33. Revenez à **Mes contrôles**. Sur la ligne du dossier, cliquez sur la coche **Visa accordé**, ajoutez un
    commentaire si vous le souhaitez, puis validez avec **Visa accordé**.

    ✔ **Résultat attendu** : le contrôle quitte la liste d'Hélène. Sophie est prévenue par la
    cloche.

34. Déconnectez-vous.

> **Vous êtes** Sophie Martin, agent (rôle Gestionnaire, responsable de la Vie associative).
> Fenêtre du back-office, compte `sophie.martin@exemple.fr`.

35. Reconnectez-vous avec le compte de Sophie. Cliquez sur la cloche, en haut à droite, pour
    lire la notification, puis rouvrez le dossier. Cliquez de nouveau sur **Marquer versée**,
    date du jour, puis **Marquer versée**.

    ✔ **Résultat attendu** : statut **Versée**. Le dossier est clos.

> **Vous êtes** Madeleine Legouez, usager (association Espace Yoga). Fenêtre de navigation
> privée, compte `madeleine.legouez@exemple.fr`.

36. Dans la barre du haut, cliquez sur **Mes subventions**, puis sur **Voir** au bout de la
    ligne du dossier.

    ✔ **Résultat attendu** : dans la liste, la pastille « Versée le … ». Dans le dossier, un
    bandeau « Subvention versée le … : montant », suivi du parcours du dossier ; le bloc
    **Décision** (montant accordé, dates, note, et la ligne **Délibération** avec le lien
    « voir le document »).

37. En haut à droite du dossier, cliquez sur **Dossier PDF**.

    ✔ **Résultat attendu** : le PDF du dossier s'ouvre en aperçu, sans quitter le portail.

> **Vous êtes** Sophie Martin, agent (rôle Gestionnaire, responsable de la Vie associative).
> Fenêtre du back-office, compte `sophie.martin@exemple.fr`.

38. Dans le menu de gauche, cliquez sur **Valorisation**. Dans la liste **Exercice**, choisissez
    l'exercice du dossier.

    ✔ **Résultat attendu** : sur la ligne d'Espace Yoga, la subvention votée figure dans la
    colonne **Subventions** et s'ajoute aux avantages en nature dans le **Total des aides**.

## D. Variantes à essayer

Ces trois variantes sont libres : jouez-les sur d'autres dossiers que celui d'Espace Yoga.

- **Refuser un dossier avec un motif.** Avec Sophie, sur un dossier qui n'est pas encore voté,
  cliquez sur **Refuser**, saisissez le **Motif du refus** (obligatoire), puis validez avec
  **Refuser**. Le motif est transmis à l'association par courriel.
- **Déposer un dossier au nom d'une association, hors période.** Avec Sophie, dans
  **Subventions**, cliquez sur **Commencer un dossier**. Choisissez l'**Association
  demandeuse**, l'**Exercice** et la **Nature**, puis cliquez sur **Commencer le dossier**.
  Remplissez les fiches, déposez les pièces, puis, depuis la fiche **Attestation**, cliquez sur
  **Déposer le dossier** en indiquant le **Motif de dérogation**. Un dossier déposé par un agent
  n'a pas besoin de la signature en ligne.
- **Voir l'autre plan de budget.** Ouvrez le dossier d'une association **sportive** (ASCB) et
  dépliez la fiche **Budget prévisionnel** : les postes sont ceux du plan sportif (licences,
  engagements, arbitrage, manifestations, stages…).

## E. Variante : la relecture avant le vote

Cette variante se joue sur le dossier S270001 d'Around dance (3 000 € demandés), déjà soumis
à la commission.

> **Vous êtes** Sophie Martin, agent (rôle Gestionnaire, responsable de la Vie associative).
> Fenêtre du back-office, compte `sophie.martin@exemple.fr`.

39. Dans **Subventions**, onglet **Avis**, ouvrez le dossier S270001. Lisez la carte
    **Circuit**, à droite.

    ✔ **Résultat attendu** : « Ce circuit passe par la commission : son avis est reporté sur
    le dossier avant le vote du conseil municipal. », puis « Relecture par la Communication :
    à demander ».

40. Dans le bloc **Avis de la commission**, reportez un avis (**Favorable**, la date de la
    séance, `2500` proposés) et cliquez sur **Enregistrer l'avis**. Puis, dans le bloc
    **Instruction**, cliquez sur **Enregistrer le vote** : laissez `2500` dans **Montant
    accordé (€)**, indiquez la date de la séance du conseil, ajoutez une note, puis validez.

    ✔ **Résultat attendu** : le vote est **retenu**. Un message jaune l'annonce : la relecture
    est demandée d'office, avec la mention « Vote envisagé : 2500 € accordés », suivie de
    votre note. Le dossier reste « Avis de la commission ».

41. Déconnectez-vous.

> **Vous êtes** Camille Roche, agent (rôle Agent, responsable de la Communication). Fenêtre du
> back-office, compte `camille.roche@exemple.fr`.

42. Connectez-vous avec le compte de Camille. Dans le menu de gauche, cliquez sur **Mes
    contrôles**, puis sur le dossier S270001 pour le lire.

    ✔ **Résultat attendu** : elle lit le dossier sans pouvoir l'instruire.

43. Revenez à **Mes contrôles**. Sur la ligne du dossier, cliquez sur la coche **Relu, bon pour envoi**,
    puis validez avec **Relu, bon pour envoi**.

    ✔ **Résultat attendu** : le contrôle quitte sa liste ; Sophie est prévenue par la cloche.

44. Déconnectez-vous.

> **Vous êtes** Sophie Martin, agent (rôle Gestionnaire, responsable de la Vie associative).
> Fenêtre du back-office, compte `sophie.martin@exemple.fr`.

45. Reconnectez-vous avec le compte de Sophie, rouvrez S270001 et cliquez de nouveau sur
    **Enregistrer le vote** : `2500`, la date de la séance, une note, puis validez.

    ✔ **Résultat attendu** : statut **Votée**. Dépliez l'**Historique** du dossier : il porte la
    relecture demandée, la relecture faite et le vote.

## F. Variante : une association sportive

Cette variante se joue sur le dossier S270002 du Tennis de Table Municipal de Châtillon - TTMC,
déjà déposé.

> **Vous êtes** Sophie Martin, agent (rôle Gestionnaire, responsable de la Vie associative).
> Fenêtre du back-office, compte `sophie.martin@exemple.fr`.

46. Dans **Subventions**, onglet **Déposées**, ouvrez le dossier S270002.

    ✔ **Résultat attendu** : elle le lit, sans bouton d'instruction. Le bloc **Instruction**
    indique « Ce dossier est instruit par Service des sports : vous le consultez. »

47. Déconnectez-vous.

> **Vous êtes** Karim Benali, agent (rôle Agent instructeur, Service des sports). Fenêtre du
> back-office, compte `karim.benali@exemple.fr`.

48. Connectez-vous avec le compte de Karim. Dans **Subventions**, ouvrez S270002. Cliquez sur
    **Prendre en instruction** et confirmez, puis sur **Soumettre à la commission** et confirmez.

    ✔ **Résultat attendu** : il instruit. Son rôle « Agent instructeur » a l'écriture sur les
    subventions, et le circuit confie ce dossier à son service. Le dossier est au statut **Avis
    de la commission**.

49. Déconnectez-vous.

> **Vous êtes** l'administrateur. Fenêtre du back-office, compte affiché par `pnpm db:init`.

50. Connectez-vous avec le compte administrateur. Dans la rubrique **ADMINISTRATION**, cliquez
    sur **Comptes**, puis sur le nom **Karim Benali**. Cliquez sur **Modifier**, choisissez
    **Agent** dans la liste **Rôle**, puis enregistrez. Déconnectez-vous.

> **Vous êtes** Karim Benali, agent (repassé au rôle Agent pour ce test). Fenêtre du
> back-office, compte `karim.benali@exemple.fr`.

51. Connectez-vous avec le compte de Karim et rouvrez S270002.

    ✔ **Résultat attendu** : plus de bouton. Le bloc **Instruction** indique « Votre service
    instruit ce dossier, mais votre rôle n'a pas l'écriture sur les subventions : demandez-la à
    un administrateur. » Le service ne donne aucun droit que le rôle n'a pas.

52. Déconnectez-vous.

> **Vous êtes** l'administrateur. Fenêtre du back-office, compte affiché par `pnpm db:init`.

53. Reconnectez-vous avec le compte administrateur. Dans **Comptes** › **Karim Benali** ›
    **Modifier**, remettez le **Rôle** sur **Agent instructeur**, puis enregistrez.
    Déconnectez-vous.

> **Vous êtes** Sophie Martin, agent (rôle Gestionnaire, responsable de la Vie associative).
> Fenêtre du back-office, compte `sophie.martin@exemple.fr`.

54. Connectez-vous avec le compte de Sophie, rouvrez S270002 (onglet **Avis**) et regardez le
    bloc **Avis de la commission**.

    ✔ **Résultat attendu** : le bloc indique que la commission n'a pas encore rendu son avis,
    et ne propose pas le formulaire : reporter l'avis revient au service instructeur.

55. Déconnectez-vous.

> **Vous êtes** Karim Benali, agent (rôle Agent instructeur, Service des sports). Fenêtre du
> back-office, compte `karim.benali@exemple.fr`.

56. Connectez-vous avec le compte de Karim et rouvrez S270002. Dans le bloc **Avis de la
    commission**, choisissez un **Avis**, indiquez la date de la séance, ajoutez si vous le
    souhaitez un **Montant proposé (€)**, puis cliquez sur **Enregistrer l'avis**.

    ✔ **Résultat attendu** : « L'avis de la commission est enregistré. »

57. Cliquez sur **Enregistrer le vote**. Vérifiez le **Montant accordé (€)**, indiquez la date
    de la **Séance du conseil municipal**, puis validez.

    ✔ **Résultat attendu** : statut **Votée** ; l'association est prévenue (courriel dans la
    console).

58. Déconnectez-vous.

## G. Variante : un circuit sans commission

Le passage en commission se règle circuit par circuit. Cette variante se joue sur S270002 tant
qu'il est **Déposé** : si vous avez joué la partie F, rechargez d'abord le jeu de
démonstration.

> **Vous êtes** l'administrateur. Fenêtre du back-office, compte affiché par `pnpm db:init`.

59. Dans la rubrique **ADMINISTRATION**, cliquez sur **Circuits et services**, puis ouvrez le
    circuit **Subventions · associations sportives**. Sur le logigramme, cliquez sur la
    **corbeille** de la case « Reporter l'avis de la commission », confirmez, puis cliquez sur
    **Publier**.

    ✔ **Résultat attendu** : le parcours du circuit n'a plus de case « Commission » : il
    va d'« Instruction » à « Voté ».

60. Déconnectez-vous.

> **Vous êtes** Karim Benali, agent (rôle Agent instructeur, Service des sports). Fenêtre du
> back-office, compte `karim.benali@exemple.fr`.

61. Connectez-vous avec le compte de Karim et ouvrez S270002. Dans le **Cadre réservé à
    l'administration**, choisissez le **Secteur d'instruction** « Sport » et enregistrez.

    ✔ **Résultat attendu** : le dossier est aiguillé de nouveau et prend la version publiée à
    l'instant (un dossier garde sinon la version de son dépôt). La carte **Circuit** indique
    que ce circuit ne passe pas par la commission.

62. Cliquez sur **Prendre en instruction** et confirmez.

    ✔ **Résultat attendu** : la frise n'a pas de jalon « Commission » ; le bouton proposé est
    **Enregistrer le vote**, pas **Soumettre à la commission**. La fiche n'affiche pas le bloc
    **Avis de la commission**.

63. Cliquez sur **Enregistrer le vote**, indiquez la date de la **Séance du conseil
    municipal**, puis validez.

    ✔ **Résultat attendu** : statut **Votée**, sans passage par la commission. La délibération,
    elle, reste demandée : c'est elle qui attribue la subvention.

64. Déconnectez-vous. Avec le compte administrateur, remettez le passage en commission
    (le **+** de la note « Sans passage en commission », sur le logigramme du circuit) et publiez, pour retrouver le jeu de démonstration tel qu'il est décrit.

## Ce qu'il faut retenir

- Un dossier par association et par exercice.
- Le dépôt n'est possible que campagne ouverte et dans ses dates.
- Un dossier incomplet ne se dépose pas.
- L'ordre des étapes est fixe : Rédaction › Déposé › Instruction › Commission › Voté › Versé.
  Seul le passage en commission est facultatif, selon le circuit du dossier.
- C'est la délibération du conseil municipal qui attribue la subvention : sa date est
  demandée au vote, son numéro et son PDF se complètent ensuite.
- Un dossier porte un seul avis, celui de la commission, reporté par le service instructeur.
  Les élus lisent tout et ne saisissent rien.
- **Écart E5, traité** : le dossier d'Espace Yoga est instruit par la Vie associative (carte
  **Circuit** du dossier). La variante de la partie F montre le Service des sports.
- **Écart E4, sans objet** : l'avis individuel d'un élu de délégation a été retiré, au profit
  de l'avis de la commission et de la délibération.
