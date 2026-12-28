# Scénario 5 — Service des sports : les créneaux de la saison

**Ce que l'on va faire** — Chaque année, le Service des sports recueille les vœux des associations
sportives, arbitre et attribue les créneaux hebdomadaires des gymnases. On crée une campagne, deux
clubs demandent le même créneau, l'application arbitre, l'élu vise l'attribution, puis le créneau
attribué devient un dossier sur toute la saison.

**Durée** — 35 minutes.

**Comptes** — Karim Benali (Service des sports), Rédouane El Bennane (ASCB), Jean-Luc Vandamme
(TTMC), Pierre Durand (élu, pour le visa). Le mot de passe commun des comptes de démonstration est
dans le `README.md`.

**Avant de commencer** — Le portail est ouvert. Gardez deux fenêtres : une fenêtre normale pour
le back-office (`http://localhost:3000`), une fenêtre de navigation privée pour le portail
(`http://localhost:3000/portail`). Gardez aussi la console du serveur de développement visible :
les courriels y sont simulés (lignes « Courriel (simulé) → … »). Si vous voulez jouer la variante
(partie L), lisez-la avant l'étape 16.

## A. Karim crée la campagne

> **Vous êtes** Karim Benali, agent (rôle Agent instructeur, Service des sports). Fenêtre du
> back-office, compte `karim.benali@exemple.fr`.

1. Connectez-vous au back-office avec le compte de Karim.

2. Dans le menu de gauche, cliquez sur **Campagnes**.

   ✔ **Résultat attendu** : la liste des campagnes ne montre pas à Karim celle des salles.

3. Cliquez sur **Nouvelle campagne**.

4. Dans **Nom de la campagne**, saisissez `Créneaux gymnases (test)`. Dans **Saison**, choisissez
   la saison active. Dans **Date limite de dépôt**, choisissez une date dans quinze jours. Dans
   **Consignes aux demandeurs**, saisissez une phrase, par exemple
   `Attestation d'assurance à jour exigée.`

5. Dans **Espaces ouverts aux vœux**, cochez **Gymnase Gambetta**.

   ✔ **Résultat attendu** : la liste des espaces ne propose à Karim que les équipements sportifs.

6. Cliquez sur **Créer la campagne**. Si la fiche de la campagne ne s'ouvre pas d'elle-même,
   cliquez sur son nom dans la liste.

   ✔ **Résultat attendu** : la campagne est en **Brouillon**, conduite par le **Service des
   sports**.

## B. Rédouane regarde ses vœux avant l'ouverture

> **Vous êtes** Rédouane El Bennane, usager (association sportive ASCB). Fenêtre de navigation
> privée, compte `redouane.el-bennane@exemple.fr`.

7. Dans la fenêtre privée, ouvrez `http://localhost:3000/portail`, cliquez sur **Se connecter** et
   connectez-vous avec le compte de Rédouane.

8. Dans la barre du haut, cliquez sur **Mes vœux**.

   ✔ **Résultat attendu** : la page affiche « Aucune campagne n'est ouverte au dépôt pour
   l'instant. »

## C. Karim ouvre le dépôt

> **Vous êtes** Karim Benali, agent (Service des sports). Fenêtre du back-office, compte
> `karim.benali@exemple.fr`.

9. Sur la fiche de la campagne, ouvrez le menu « … » et choisissez **Ouvrir le dépôt des vœux**.
   Dans la fenêtre de confirmation, cliquez sur **Confirmer**.

   ✔ **Résultat attendu** : la campagne passe à l'état **Dépôt ouvert**.

## D. Rédouane dépose un vœu

> **Vous êtes** Rédouane El Bennane, usager (ASCB). Fenêtre de navigation privée, compte
> `redouane.el-bennane@exemple.fr`.

10. Dans la fenêtre privée, cliquez de nouveau sur **Mes vœux**.

    ✔ **Résultat attendu** : un bandeau présente la campagne ; il rappelle la date limite
    (« dépôt jusqu'au … ») et les consignes. Le formulaire **Nouveau vœu** est affiché.

11. Dans **Nouveau vœu**, choisissez **Gymnase Gambetta** dans **Espace souhaité** et **jeudi**
    dans **Jour**. Dans **Horaire**, saisissez `20:00` puis `22:00`. Dans **Activité**, saisissez
    `Entraînement seniors`. Dans **Participants habituels**, saisissez `20`. Laissez **Hors
    vacances scolaires** activé.

12. Cliquez sur **Déposer ce vœu**.

    ✔ **Résultat attendu** : le vœu apparaît dans la liste de vos vœux avec le statut « En
    attente ».

13. En haut à droite, cliquez sur le prénom **Rédouane**, puis sur **Déconnexion**.

## E. Jean-Luc dépose deux vœux, dont un qui chevauche

> **Vous êtes** Jean-Luc Vandamme, usager (association sportive TTMC). Fenêtre de navigation
> privée, compte `jean-luc.vandamme@exemple.fr`.

14. Dans la fenêtre privée, connectez-vous avec le compte de Jean-Luc, puis cliquez sur **Mes
    vœux**.

15. Déposez un premier vœu : **Gymnase Gambetta**, **jeudi**, horaire `20:30` à `22:30`, activité
    `Entraînement compétition`. Cliquez sur **Déposer ce vœu**.

16. Déposez un second vœu : même gymnase, **mardi**, horaire `18:00` à `20:00`. Saisissez une
    activité (le champ est obligatoire), puis cliquez sur **Déposer ce vœu**.

    ✔ **Résultat attendu** : deux vœux « En attente ».

## F. Karim constate le conflit et clôt le dépôt

> **Vous êtes** Karim Benali, agent (Service des sports). Fenêtre du back-office, compte
> `karim.benali@exemple.fr`.

17. Dans le menu de gauche, cliquez sur **Campagnes**, puis sur le nom de la campagne
    « Créneaux gymnases (test) ».

    ✔ **Résultat attendu** : l'onglet **Gymnase Gambetta** compte trois vœux, dont deux portent
    la pastille **1 conflit**.

18. Ouvrez le menu « … » et choisissez **Clore le dépôt et instruire**. Cliquez sur
    **Confirmer**.

    ✔ **Résultat attendu** : la campagne passe à l'état **En instruction**.

19. Dans la fenêtre privée (Jean-Luc est toujours connecté), rechargez la page **Mes vœux**.

    ✔ **Résultat attendu** : côté portail, le formulaire de vœu a disparu.

## G. Karim arbitre, l'envoi est retenu

> **Vous êtes** Karim Benali, agent (Service des sports). Fenêtre du back-office.

*Si vous jouez la variante, faites la partie L maintenant, avant l'étape 20.*

20. Sur la fiche de la campagne, cliquez sur **Arbitrer automatiquement**, puis sur
    **Confirmer**.

    ✔ **Résultat attendu** : les deux associations ont la même priorité, donc le vœu déposé **le
    premier** (ASCB) est attribué. Celui de TTMC qui le chevauche est refusé avec le motif
    « Créneau attribué en priorité à… ». Le vœu du mardi est attribué.

21. Cliquez sur **Prévenir les demandeurs (3)** (le bouton porte le nombre de décisions à
    annoncer), puis sur **Confirmer**.

    ✔ **Résultat attendu** : l'envoi est **retenu**. Un message jaune l'annonce : le « Visa de
    l'élu sur l'attribution » est demandé d'office, avec le bilan de l'arbitrage. La carte
    **Circuit**, en haut de la fiche de la campagne, le montre. Aucun courriel aux associations
    n'est encore parti.

22. En bas à gauche, cliquez sur le nom **Karim Benali**, puis sur **Déconnexion**.

## H. Pierre Durand accorde le visa

> **Vous êtes** Pierre Durand, élu (rôle Élu). Fenêtre du back-office, compte
> `pierre.durand@exemple.fr`.

23. Connectez-vous avec le compte de Pierre. Dans le menu de gauche, cliquez sur **Mes étapes**.

    ✔ **Résultat attendu** : le visa demandé sur la campagne figure dans l'onglet **Pour moi**.

24. Ouvrez la campagne depuis cette étape.

    ✔ **Résultat attendu** : Pierre lit la campagne sans pouvoir l'arbitrer.

25. Revenez à **Mes étapes** et, sur la ligne de la campagne, cliquez sur la coche **Visa accordé**. Une
    fenêtre s'ouvre : laissez le **Commentaire (facultatif)** vide et cliquez de nouveau sur
    **Visa accordé**.

    ✔ **Résultat attendu** : le message « Visa accordé · campagne « Créneaux gymnases (test) ». »
    s'affiche et l'étape quitte la liste de Pierre. Karim est prévenu par la cloche.

26. Déconnectez-vous : cliquez sur **Pierre Durand** en bas à gauche, puis sur **Déconnexion**.

## I. Karim prévient les demandeurs

> **Vous êtes** Karim Benali, agent (Service des sports). Fenêtre du back-office, compte
> `karim.benali@exemple.fr`.

27. Connectez-vous avec le compte de Karim.

    ✔ **Résultat attendu** : la cloche signale la réponse de l'élu.

28. Ouvrez la campagne (**Campagnes**, puis son nom). Cliquez de nouveau sur **Prévenir les
    demandeurs**, puis sur **Confirmer**.

    ✔ **Résultat attendu** : dans la console du serveur, un seul courriel par association, avec
    ses attributions (numéro de dossier) et ses refus (motif).

## J. Rédouane signe le dossier de la saison

> **Vous êtes** Rédouane El Bennane, usager (ASCB). Fenêtre de navigation privée, compte
> `redouane.el-bennane@exemple.fr`.

29. Dans la fenêtre privée, déconnectez Jean-Luc (prénom **Jean-Luc** en haut à droite, puis
    **Déconnexion**) et connectez-vous avec le compte de Rédouane.

30. Cliquez sur **Mes vœux**.

    ✔ **Résultat attendu** : le vœu est « Attribué », avec son dossier.

31. Cliquez sur **Mes réservations**.

    ✔ **Résultat attendu** : le dossier récurrent est à signer.

32. Cliquez sur **Voir le dossier**. Dans la carte **Signer la convention**, cliquez d'abord sur
    **Recevoir mon code** (les SMS étant désactivés dans la démonstration, le code part par courriel). Saisissez ensuite
    le **Code reçu (6 chiffres)**, que vous lisez dans la console du serveur, puis **Votre nom
    complet**. Cochez **J'ai lu la convention et j'en accepte les termes** et cliquez sur
    **Signer la convention**.

    ✔ **Résultat attendu** : le dossier est **Confirmée** aussitôt, car il est gratuit.

## K. Karim suit le dossier, la semaine type, la clôture et les présences

> **Vous êtes** Karim Benali, agent (Service des sports). Fenêtre du back-office, compte
> `karim.benali@exemple.fr`.

33. Dans le menu de gauche, cliquez sur **Réservations** et ouvrez le dossier d'ASCB créé par la
    campagne (son numéro figure sur la ligne du vœu attribué, dans la fiche de la campagne).

    ✔ **Résultat attendu** : dans la section **Événement**, la ligne **Récurrence** indique
    « Chaque semaine le jeudi, jusqu'au 31/08/2027, hors vacances scolaires et jours fériés ».
    La liste des créneaux part de la première séance qui suit l'attribution et court jusqu'à
    la fin de la saison : aucune séance passée n'est créée ; elle ne contient **ni** les
    vacances scolaires **ni** les jours fériés. La section **Montants** indique « Gratuit » en total TTC.

34. Dans le menu de gauche, cliquez sur **Planning**, puis sur **Semaine type**.

    ✔ **Résultat attendu** : les créneaux attribués y figurent une fois signés ou acceptés. Le
    bouton **Semaine A4** édite le PDF ; sa flèche propose **Semaine A4** ou **Semaine A3**.

35. Revenez sur le dossier d'ASCB. Dans la liste des créneaux, sur **une** séance à venir,
    cliquez sur la croix (**Annuler ce créneau**), puis sur **Confirmer**.

    ✔ **Résultat attendu** : la séance annulée est barrée.

36. Sur la séance suivante, cliquez sur le crayon (**Modifier ce créneau**). Saisissez une autre
    **Date** ou d'autres heures (**Début**, **Fin**), choisissez la portée **Cette occurrence
    seulement**, puis cliquez sur **Déplacer**.

    ✔ **Résultat attendu** : la séance est déplacée ; la série reste un seul dossier. La
    convention étant déjà signée, un avenant est édité (« Avenant n°1 à signer » dans les
    **Documents**).

37. Ouvrez la campagne (**Campagnes**, puis son nom). Ouvrez le menu « … » et choisissez
    **Clôturer la campagne**.

    ✔ **Résultat attendu** : la campagne passe à l'état **Clôturée**.

38. Dans le menu de gauche, cliquez sur **Planning**, puis sur **Présences**. Avec les flèches,
    placez-vous sur une semaine passée où des créneaux se sont tenus (pas une semaine de vacances
    scolaires : les séries « hors vacances » n'y ont aucune séance). Le dossier créé par la
    campagne n'a pas encore de séance passée : les constats portent sur d'autres dossiers.

39. Sur un premier créneau, cliquez sur **Présent**, corrigez au besoin les heures, puis cliquez
    sur le bouton à la coche (**Enregistrer le constat**). Sur un second créneau, cliquez sur
    **Absent**, puis sur le bouton à la coche.

    ✔ **Résultat attendu** : sur les dossiers concernés, les créneaux portent les pastilles
    « Présent », avec les heures, et « Absent sans prévenir ».

40. Dans le menu de gauche, cliquez sur **Usagers** et ouvrez la fiche de l'usager constaté
    absent (la liste est paginée : cherchez son nom dans le champ de recherche).

    ✔ **Résultat attendu** : la fiche de l'usager compte l'absence, sur la ligne **Absences non
    signalées**.

## L. Variante : TTMC est conventionnée

Cette partie se joue **avant l'étape 20** (l'arbitrage), à la place du déroulé normal.

> **Vous êtes** Karim Benali, agent (Service des sports). Fenêtre du back-office, compte
> `karim.benali@exemple.fr`.

41. Dans le menu de gauche, cliquez sur **Usagers**, cherchez « TTMC » et ouvrez la fiche du
    **Tennis de Table Municipal de Châtillon - TTMC**.

42. Cliquez sur **Modifier**, activez **Association conventionnée avec la Ville** (section
    **Représentant légal**) et cliquez sur **Enregistrer**.

    ✔ **Résultat attendu** : sur la fiche, la ligne **Conventionnée** indique « Oui ·
    prioritaire ».

43. Revenez à la campagne et reprenez à l'étape 20.

    ✔ **Résultat attendu** : c'est TTMC qui obtient le jeudi, bien qu'il ait déposé après.

## Ce qu'il faut retenir

- Plusieurs campagnes peuvent être ouvertes en même temps, à condition de porter sur des
  espaces distincts.
- L'ordre de priorité est : Ville, collectivité ou scolaire, association conventionnée,
  association, autres ; puis l'ancienneté du dépôt.
- Un vœu attribué devient un dossier sur toute la saison ; attribué en cours de saison, comme
  ici, il part du lendemain de l'attribution et ne crée aucune séance passée.
- Chaque séance se modifie ou s'annule seule.
- Un constat de présence nourrit les statistiques et le compteur d'absences de l'usager ; la
  valorisation, elle, compte toujours les heures réservées.

> **Écart E11, traité** — Karim ne voit plus la campagne des salles, conduite par la Vie
> associative, et sa propre campagne ne propose que les équipements sportifs. Essayez aussi,
> avec Sophie, de rouvrir le dépôt de « Créneaux annuels 2026-2027 » pendant que celle de Karim
> est ouverte : les deux coexistent, et le portail les présente ensemble dans **Mes vœux**.

> **Écart E3, traité** — L'attribution des créneaux de la saison est une décision à laquelle
> les élus sont associés : le circuit « Campagnes de créneaux » demande le visa de l'élu délégué
> avant que les demandeurs soient prévenus (étapes 21 à 28). Le visa retient l'annonce, pas la
> création des dossiers : dites si l'élu doit intervenir plus tôt.
