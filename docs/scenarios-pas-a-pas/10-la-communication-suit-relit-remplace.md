# Scénario 10 — La Communication suit, relit, remplace

**Ce que l'on va faire** — Outre la location des salles, qu'elle a reprise du Service des
fêtes, la Communication suit les dossiers de la Vie associative et les traite quand celle-ci
est absente. Le jeu de démonstration a déjà Camille Roche et Nadia Lefèvre ; on crée ici deux
comptes de plus, ce qui fait découvrir l'administration des comptes, puis on règle ce que
chacun voit et peut faire.

**Durée** — 20 minutes.

**Comptes** — L'administrateur, puis les deux comptes créés ; Sophie Martin.

**Avant de commencer** — Une fenêtre du back-office suffit ; une seconde fenêtre de navigation
privée évite de se déconnecter à chaque changement de compte. Préparez de quoi noter les deux
mots de passe provisoires : ils ne s'affichent qu'une fois.

## A. Créer les deux comptes

> **Vous êtes** l'administrateur. Fenêtre du back-office, compte affiché par `pnpm db:init`.

1. Connectez-vous au back-office (`http://localhost:3000`). Dans la rubrique
   **ADMINISTRATION** du menu de gauche, cliquez sur **Comptes**, puis sur **Nouveau compte**.

   ✔ **Résultat attendu** : le formulaire de création d'un compte du back-office s'ouvre.

2. Renseignez le **Courriel (identifiant)** (par exemple `communication.suivi@exemple.fr`), le
   **Prénom** `Communication` et le **Nom** `Suivi`. Dans **Rôle**, choisissez **Lecteur** ;
   dans **Secteur**, choisissez **Salles**. Cliquez sur **Créer le compte**.

   ✔ **Résultat attendu** : la fiche du compte « Communication Suivi » s'ouvre. Un mot de passe
   provisoire s'affiche **une seule fois** dans le message de confirmation : notez-le.

3. Revenez à **Comptes** et cliquez de nouveau sur **Nouveau compte**. Renseignez le
   **Courriel (identifiant)** (par exemple `communication.suppleance@exemple.fr`), le
   **Prénom** `Communication` et le **Nom** `Suppléance`. Dans **Rôle**, laissez **Agent** ;
   dans **Secteur**, choisissez **Salles**. Cliquez sur **Créer le compte**.

   ✔ **Résultat attendu** : le compte « Communication Suppléance » est créé. Son mot de
   passe provisoire s'affiche lui aussi une seule fois : notez-le. Sa fiche indique
   **Service** : Aucun.

4. Rattachez ce compte à un service, sans quoi il ne décidera sur aucun dossier confié à un
   service. Dans la rubrique **ADMINISTRATION**, cliquez sur **Processus et circuits**, puis sur
   l'onglet **Services**. Au bout de la ligne **Communication**, cliquez sur le crayon
   (**Modifier Communication**). Sous **Membres (comptes du back-office)**, cochez
   **Communication Suppléance**, puis cliquez sur **Enregistrer**.

   ✔ **Résultat attendu** : le message « Service « Communication » modifié. » s'affiche ; la
   colonne **Membres** du service compte un membre de plus.

5. Déconnectez-vous : cliquez sur votre nom en bas à gauche, puis sur **Déconnexion**.

## B. Le compte de suivi : tout lire

> **Vous êtes** le compte « Communication Suivi », agent (rôle Lecteur, secteur Salles).
> Fenêtre du back-office, compte créé à l'étape 2.

6. Connectez-vous avec le compte de suivi et son mot de passe provisoire : l'écran **Choisir
   votre mot de passe** s'affiche, et toute autre adresse y ramène. Saisissez deux fois un mot
   de passe à vous, puis **Enregistrer et continuer**. Dans le menu de gauche, parcourez
   **Réservations**, **Planning** et **Messages**.

   ✔ **Résultat attendu** : toutes les salles, aucun gymnase ; tout est en lecture, sans bouton
   de création ni de décision.

7. Dans **Réservations**, ouvrez le filtre **Types** et cochez **Association**.

   ✔ **Résultat attendu** : la liste ne garde que les dossiers des associations.

8. Dans **Planning**, ouvrez **Filtrer les créneaux** (le bouton à l'entonnoir) et cochez, sous
   **Type d'usager**, **Association**.

   ✔ **Résultat attendu** : seuls les créneaux des associations restent affichés. Il n'existe
   pas de filtre « événement ouvert au public ».

9. Ouvrez **Mes vues** (le bouton au marque-page, tout à droite des filtres), saisissez un nom dans **Nom de la vue** (par exemple
   `Associations`), puis cliquez sur **Enregistrer**.

   ✔ **Résultat attendu** : le message « Vue « Associations » enregistrée » s'affiche et le
   bouton au marque-page affiche **1**. Retirez les filtres, rouvrez **Mes vues** et cliquez sur son
   nom : l'affichage se retrouve d'un clic.

10. Déconnectez-vous.

## C. Le compte de suppléance : traiter

> **Vous êtes** le compte « Communication Suppléance », agent (rôle Agent, secteur Salles,
> service Communication). Fenêtre du back-office, compte créé à l'étape 3.

11. Connectez-vous avec le compte de suppléance et son mot de passe provisoire, puis
    choisissez son mot de passe comme à l'étape 6. Dans
    **Réservations**, cliquez sur l'onglet **À traiter**, puis sur **Répondre** sur la demande
    d'un particulier ou d'une entreprise : ce sont les dossiers confiés à la Communication.

    ✔ **Résultat attendu** : la fiche du dossier s'ouvre sur la carte **Une décision est
    attendue**, avec les mêmes boutons que Sophie : **Approuver**, **Décliner** et le lien
    **J'ai besoin d'informations**. Sur la demande d'une association, confiée à la Vie
    associative, la carte indique au contraire que la décision revient à ce service.

12. Traitez la demande : cliquez sur **Approuver**, vérifiez le récapitulatif et validez avec
    **Approuver** ; ou cliquez sur **J'ai besoin d'informations**, rédigez le **Message à
    l'usager** et cliquez sur **Envoyer**.

    ✔ **Résultat attendu** : la demande passe **À signer** ou **Complément demandé**.

13. Regardez le reste de l'application avec ce compte : le menu « … » d'un dossier, la page
    **Subventions**, le menu de gauche.

    ✔ **Résultat attendu** : pas de suppression ; **Subventions** en lecture ; pas d'entrée
    **Mon équipe** dans le menu.

14. Déconnectez-vous.

## D. Sophie confie un dossier, puis limite le compte à deux salles

> **Vous êtes** Sophie Martin, agent (rôle Gestionnaire, responsable de la Vie associative).
> Fenêtre du back-office, compte `sophie.martin@exemple.fr`.

15. Connectez-vous avec le compte de Sophie. Dans **Réservations**, ouvrez un dossier. Dans la
    section **Événement**, à droite, choisissez le compte de suppléance dans la liste **Agent
    assigné**.

    ✔ **Résultat attendu** : l'enregistrement est immédiat (message « Dossier assigné à
    Communication Suppléance. »). Le compte de suppléance reçoit une notification « Dossier
    R26… assigné » (à vérifier à l'étape 18, sur sa cloche).

16. Revenez à la liste **Réservations**. Ouvrez le filtre **Agents** et cochez le
    compte de suppléance.

    ✔ **Résultat attendu** : la liste retrouve ses dossiers, dont celui que vous venez de lui
    confier.

17. Dans le menu de gauche, cliquez sur **Mon équipe**. Au bout de la ligne du compte de
    suppléance, cliquez sur l'icône de porte (**Espaces gérés**). Dans **Rôle sur ces espaces**,
    choisissez **Gestionnaire**, cochez deux salles seulement, puis cliquez sur
    **Enregistrer**. Déconnectez-vous.

    ✔ **Résultat attendu** : la colonne **Espaces gérés** du compte indique « 2 espaces ».

> **Vous êtes** le compte « Communication Suppléance », agent (rôle Agent, secteur Salles,
> service Communication). Fenêtre du back-office, compte créé à l'étape 3.

18. Reconnectez-vous avec le compte de suppléance. Cliquez sur la cloche, puis parcourez
    **Réservations**, **Planning** et **Espaces**.

    ✔ **Résultat attendu** : la notification « Dossier R26… assigné » est là. Le compte ne voit
    plus que les deux salles cochées à l'étape 17.

19. Déconnectez-vous.

## E. Un rôle sur mesure pour le compte de suivi

> **Vous êtes** l'administrateur. Fenêtre du back-office, compte affiché par `pnpm db:init`.

20. Connectez-vous avec le compte administrateur. Dans la rubrique **ADMINISTRATION**, cliquez
    sur **Rôles & permissions**, puis sur **Nouveau rôle**. Saisissez le **Nom technique**
    `communication`, un **Libellé** (par exemple `Communication`) et une **Description**, puis
    cliquez sur **Créer le rôle**.

    ✔ **Résultat attendu** : une ligne « Communication » s'ajoute au tableau des rôles.

21. Sur cette ligne, toutes les colonnes sont déjà sur **Lecture** : choisissez **Écriture**
    dans la colonne **Messages**, puis cliquez sur la coche au bout de la ligne pour
    enregistrer.

    ✔ **Résultat attendu** : le message « Permissions du rôle « Communication » enregistrées. »
    s'affiche.

22. Dans **Comptes**, cliquez sur le nom du compte de suivi, puis sur **Modifier**. Dans la
    liste **Rôle**, choisissez le rôle que vous venez de créer, puis enregistrez.
    Déconnectez-vous.

    ✔ **Résultat attendu** : la fiche du compte porte le nouveau rôle.

> **Vous êtes** le compte « Communication Suivi », agent (rôle Communication, secteur
> Salles). Fenêtre du back-office, compte créé à l'étape 2.

23. Reconnectez-vous avec le compte de suivi. Dans **Messages**, cliquez sur **Répondre** (ou
    **Ouvrir**) sur une conversation, écrivez une réponse dans le fil de discussion et cliquez
    sur **Envoyer**. Regardez ensuite la carte de décision du même dossier.

    ✔ **Résultat attendu** : le compte peut répondre aux usagers sans décider : le message part,
    mais ni **Approuver** ni **Décliner** ne lui sont proposés.

24. Déconnectez-vous.

## Ce qu'il faut retenir

- Un compte du back-office se crée dans **Administration › Comptes** ; son mot de passe
  provisoire ne s'affiche qu'une fois.
- Le **rôle** fixe ce que le compte peut faire, le **secteur** et les **espaces gérés** fixent
  sur quoi. Un rôle sur mesure se crée dans **Rôles & permissions**.
- Pour décider sur un dossier confié à un service, le compte doit en être **membre**
  (**Processus et circuits** › **Services**) : un compte sans service lit, mais ne décide pas.
- **Écart E2, traité en partie** : la relecture et la suppléance datée se décrivent maintenant
  dans le module Processus et circuits ; le scénario 14 les met en place. Deux limites
  demeurent.
- Première limite : la relecture se place avant l'acceptation, le refus, une annulation, une
  réquisition, une retenue sur caution ou l'émission d'une facture, mais pas encore sur une
  réponse dans le fil ni sur la convention en tant que telle.
- Seconde limite : le compte de suivi voit **tout** le secteur Salles, sans distinguer les
  dossiers de la Vie associative de ceux de la Communication (écart E1).
- Notez ce que la Communication relit réellement : c'est ce qui dira quelles étapes ajouter.
