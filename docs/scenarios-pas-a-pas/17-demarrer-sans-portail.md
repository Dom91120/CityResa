# Scénario 17 — Démarrer sans portail, puis l'ouvrir

**Ce que l'on va faire** — La Ville met l'outil en service pour ses agents d'abord : pendant
quelques mois, les usagers n'y entrent pas, et les services saisissent tout à leur place. Puis
elle ouvre le portail et invite les usagers qu'elle a enregistrés entre-temps. On ferme le
portail, on travaille sans lui, on vérifie le rappel sur les conditions d'utilisation, puis on
rouvre le portail en invitant un usager.

**Durée** — 35 minutes.

**Comptes** — L'administrateur, Sophie Martin, Martine Dupont, et des usagers créés pendant le
scénario.

**Avant de commencer** — Jouez ce scénario **en dernier** : il ferme le portail, ce qui gêne tous
les autres. Gardez la **console** du serveur visible, les courriels s'y lisent. Les conditions
d'utilisation du jeu de démonstration doivent être en place (Paramètres, onglet Portail).

## A. Fermer le portail

> **Vous êtes** l'administrateur. Fenêtre du back-office, compte affiché par `pnpm db:init`.

1. Connectez-vous. Dans la rubrique **ADMINISTRATION** du menu de gauche, cliquez sur
   **Paramètres**, puis sur l'onglet **Portail**.

   ✔ **Résultat attendu** : un bandeau vert indique « Le portail est ouvert. », avec le bouton
   **Fermer le portail…**.

2. Cliquez sur **Fermer le portail…**.

   ✔ **Résultat attendu** : une fenêtre « Fermer le portail aux usagers » s'ouvre. Elle rappelle
   que les agents et les administrateurs ne sont pas concernés, que les agents saisissent à la
   place des usagers, et que les pages réglementaires restent lisibles.

3. Cliquez sur le bouton rouge **Fermer le portail**.

   ✔ **Résultat attendu** : le message « Portail fermé : les usagers ne peuvent plus se
   connecter. Les agents ne sont pas concernés. » s'affiche ; si des usagers étaient connectés,
   il compte les sessions fermées. Le bandeau de l'onglet, devenu jaune, indique « Le portail
   est fermé. », avec le bouton **Ouvrir le portail…**. Le lien **Portail** a disparu de la
   barre du haut. Vous êtes toujours connecté.

> **Vous êtes** Martine Dupont, usager (particulier). Fenêtre de navigation privée, compte
> `martine.dupont@exemple.fr`.

4. Dans la fenêtre privée, ouvrez `http://localhost:3000/portail`.

   ✔ **Résultat attendu** : la page est introuvable (erreur 404). Le catalogue public n'existe
   plus.

5. Ouvrez `http://localhost:3000/connexion`, saisissez l'adresse et le mot de passe de Martine,
   puis cliquez sur **Se connecter**.

   ✔ **Résultat attendu** : la connexion est refusée, avec le message « L'espace en ligne des
   usagers n'est pas ouvert pour le moment. Pour toute demande, contactez directement nos
   services. »

6. Ouvrez `http://localhost:3000/portail/accessibilite`.

   ✔ **Résultat attendu** : la déclaration d'accessibilité s'affiche. Les pages réglementaires
   restent lisibles portail fermé.

> **Vous êtes** Sophie Martin, agent (rôle Gestionnaire). Fenêtre du back-office, compte
> `sophie.martin@exemple.fr`.

7. Dans la fenêtre du back-office, déconnectez l'administrateur, puis connectez-vous avec le
   compte de Sophie.

   ✔ **Résultat attendu** : elle arrive sur le **Tableau de bord**, comme d'habitude. Fermer le
   portail ne bloque aucun agent.

8. Dans la barre du haut, cliquez sur **Astuces**.

   ✔ **Résultat attendu** : un encadré « Le portail est fermé aux usagers. » rappelle que les
   agents saisissent les demandes, les vœux et les dossiers à la place des usagers.

## B. Travailler sans portail

> **Vous êtes** toujours Sophie Martin, dans le back-office.

9. Dans le menu de gauche, cliquez sur **Usagers**, puis sur **Créer un usager**.

   ✔ **Résultat attendu** : le formulaire « Nouvel usager » a deux parties, **Organisation** et
   **Représentant légal ou personne**. La partie « Premier compte d'accès » n'est pas proposée :
   l'en-tête précise que le portail est fermé et qu'aucun compte d'accès n'est créé.

10. Remplissez le formulaire :

    - **Type** : Association ;
    - **Nom de l'organisation** : `Amicale des essais` ;
    - **Courriel de l'organisation** : `amicale.essais@exemple.fr` ;
    - **Prénom** et **Nom** du représentant : `Claude` et `Essai`.

    Cliquez sur **Créer l'usager**.

    ✔ **Résultat attendu** : la fiche de l'organisation s'ouvre avec le message « Organisation
    créée, sans compte d'accès (portail fermé). ». La section **Membres** indique qu'il n'y a
    aucun compte et que celui-ci sera créé à l'ouverture du portail.

11. Dans le menu de gauche, cliquez sur **Usagers**, puis sur l'onglet **Sans compte**.

    ✔ **Résultat attendu** : l'Amicale des essais y figure.

12. Dans le menu de gauche, cliquez sur **Campagnes**, puis sur la campagne **Créneaux annuels
    2026-2027**.

    ✔ **Résultat attendu** : la fiche de la campagne, avec en haut à droite le bouton **Saisir
    un vœu**.

13. Cliquez sur **Saisir un vœu**. Dans la fenêtre, choisissez :

    - **Organisation** : Amicale des essais ;
    - **Espace souhaité** : Salle Henri Matisse · Parc Henri Matisse ;
    - **Jour** : Samedi ;
    - **Horaire** : de `14:00` à `18:00` ;
    - **Activité** : `Atelier du samedi`.

    Cliquez sur **Enregistrer le vœu**.

    ✔ **Résultat attendu** : le message « Vœu enregistré pour Amicale des essais : Samedi 14h00
    - 18h00. » s'affiche. Dans l'onglet **Salle Henri Matisse**, le vœu apparaît « En attente »,
    à côté de ceux déposés par les usagers.

14. Recommencez l'étape 13 avec un horaire de `20:00` à `21:00`.

    ✔ **Résultat attendu** : le vœu est refusé, avec le motif : « Durée minimale : 4 h. Le
    créneau sort des horaires d'ouverture de l'espace. » Les règles de l'espace s'appliquent
    comme sur le portail.

15. Dans le menu de gauche, cliquez sur **Réservations**. Cherchez le dossier `R260017` (Ctrl K,
    ou la liste) et ouvrez-le.

    ✔ **Résultat attendu** : c'est la conférence « IA et collectivités » de l'Atelier Numérique
    SAS, à l'état « Signature attendue ». La carte **Convention à signer** indique que Julien Bernard doit
    signer la convention **sur papier**, et que la convention lui est envoyée par courriel, à
    retourner signée.

16. Dans cette carte, cliquez sur **Relancer l'usager**.

    ✔ **Résultat attendu** : le message « Relance envoyée à julien.bernard@exemple.fr. »
    s'affiche. Dans la console du serveur, un courriel « Convention à nous retourner signée pour
    la réservation R260017 » est adressé à Julien, avec la pièce jointe
    `convention-R260017.pdf`. Il ne contient aucun lien vers le portail.

17. Toujours dans la carte **Convention à signer**, cliquez sur **Marquer signée (papier)**.
    Le **Nom du signataire** est prérempli (`Julien Bernard`) : vérifiez-le, puis cliquez sur
    **Marquer signée**.

    ✔ **Résultat attendu** : le message « Convention marquée signée par Julien Bernard. »
    s'affiche et le dossier passe « Signée », en attente de l'acompte (220,50 €, facture émise
    aussitôt) ; un dossier sans acompte passerait « Confirmée ». L'historique porte la ligne
    « Convention signée sur papier · par Julien Bernard ».

## C. Le rappel des conditions d'utilisation

> **Vous êtes** l'administrateur, dans le back-office.

18. Déconnectez Sophie et connectez-vous en administrateur. Ouvrez **Paramètres**, onglet
    **Portail**. Sélectionnez tout le texte du champ **Conditions d'utilisation** et copiez-le
    dans un bloc-notes : vous le remettrez à l'étape 21.

19. Videz le champ **Conditions d'utilisation**, puis cliquez sur **Enregistrer** en bas de
    l'onglet.

    ✔ **Résultat attendu** : le message « Réglages « Portail » enregistrés. » s'affiche. En haut
    de l'onglet, sous le bandeau du portail, un encadré jaune indique « Aucune condition
    d'utilisation n'est saisie. ».

20. Dans le menu de gauche, cliquez sur **Réservations**, puis sur **Tableau de bord**.

    ✔ **Résultat attendu** : un bandeau orange « Aucune condition d'utilisation n'est saisie. À
    saisir avant d'ouvrir le portail. » figure en haut de chaque page, avec le lien **Saisir les
    conditions**. Sur le tableau de bord, la même alerte est en tête du bloc **Alertes**. Ce
    bandeau n'a pas de croix : il reste tant que le texte est vide.

21. Cliquez sur **Saisir les conditions**. Recollez le texte dans le champ **Conditions
    d'utilisation**, puis cliquez sur **Enregistrer**.

    ✔ **Résultat attendu** : l'encadré jaune a disparu. Sur les autres pages, le bandeau et
    l'alerte ont disparu aussi.

## D. Ouvrir le portail et inviter

> **Vous êtes** toujours l'administrateur, dans **Paramètres**, onglet **Portail**.

22. Cliquez sur **Ouvrir le portail…**.

    ✔ **Résultat attendu** : une fenêtre « Ouvrir le portail aux usagers » propose deux choix :
    **Créer les comptes des usagers et leur envoyer l'invitation**, ou **Ouvrir le portail sans
    créer de compte** ; aucun n'est coché d'avance. Sous le premier, la ligne **Types
    d'usagers à inviter** énumère les types avec leur nombre : « Association (1) », cochée,
    c'est l'Amicale des essais ; les autres sont à zéro. Le texte précise que les
    46 organisations qui ont déjà un compte ne seront pas réinvitées.

23. Cochez **Créer les comptes des usagers et leur envoyer l'invitation**, puis cliquez sur le
    bouton rouge **Ouvrir le portail**.

    ✔ **Résultat attendu** : le message « Portail ouvert. 1 compte créé et invité. » s'affiche.
    Dans la console du serveur, un courriel « … votre espace de réservation en ligne est
    ouvert » est adressé à `amicale.essais@exemple.fr`. Il commence par « Bonjour Claude »,
    nomme l'Amicale des essais et donne un lien valable 14 jours. Il ne contient aucun mot de
    passe.

> **Vous êtes** Claude Essai, usager invité (association Amicale des essais). Fenêtre de
> navigation privée.

24. Copiez le lien du courriel depuis la console et ouvrez-le dans la fenêtre privée.

    ✔ **Résultat attendu** : la page « Choisir un nouveau mot de passe ».

25. Saisissez un mot de passe d'au moins dix caractères, avec des lettres et des chiffres, dans
    **Nouveau mot de passe** et dans **Confirmer**. Cliquez sur **Enregistrer**.

    ✔ **Résultat attendu** : vous êtes ramené à la page de connexion, avec le message « Mot de
    passe modifié : vous pouvez vous connecter. »

26. Connectez-vous avec `amicale.essais@exemple.fr` et le mot de passe choisi.

    ✔ **Résultat attendu** : vous arrivez sur la page **Conditions d'utilisation**, et non sur
    **Mes réservations**. Elle affiche le texte des conditions, une case « J'ai lu et j'accepte
    ces conditions. » et le bouton **Accepter et continuer**.

27. Sans rien cocher, cliquez sur **Mes messages** dans la barre du haut.

    ✔ **Résultat attendu** : vous êtes ramené à la page **Conditions d'utilisation**. Rien de
    l'espace personnel ne s'ouvre avant l'acceptation.

28. Cochez la case, puis cliquez sur **Accepter et continuer**.

    ✔ **Résultat attendu** : le message « Merci : votre espace est prêt. » s'affiche et vous
    arrivez sur **Mes réservations**. En bas de page, le lien **Conditions d'utilisation**
    permet de les relire ; il rappelle la date de l'acceptation.

> **Vous êtes** l'administrateur, dans le back-office.

29. Dans le menu de gauche, cliquez sur **Usagers**, ouvrez l'Amicale des essais, puis cliquez
    sur le nom du membre **Claude Essai** dans la section **Membres**.

    ✔ **Résultat attendu** : la fiche du compte. Dans la section **Compte**, la ligne **CGU
    acceptées le** porte la date et l'heure de l'étape 28.

30. Dans la rubrique **ADMINISTRATION**, cliquez sur **Journal d'audit**.

    ✔ **Résultat attendu** : les lignes « Portail fermé », « Portail ouvert », « Invitation des
    usagers » et « Acceptation des conditions » y figurent, avec leur auteur. La tentative de
    Martine à l'étape 5 y est aussi : « Connexion refusée · portail fermé aux usagers ».

## E. Variante : ouvrir sans inviter, puis inviter plus tard

> **Vous êtes** l'administrateur, dans le back-office.

31. Refermez le portail (étapes 1 à 3). Créez un second usager sans compte, comme aux étapes 9
    et 10, avec un autre nom et un autre courriel.

    ✔ **Résultat attendu** : le message de fermeture compte une session fermée, celle de Claude
    Essai. La seconde fiche est créée « sans compte d'accès (portail fermé) ».

32. Dans **Paramètres**, onglet **Portail**, cliquez sur **Ouvrir le portail…**. Cochez **Ouvrir
    le portail sans créer de compte**, puis cliquez sur **Ouvrir le portail**.

    ✔ **Résultat attendu** : le message « Portail ouvert. Aucun compte créé : « Inviter les
    usagers sans compte », dans Usagers, le fera quand vous le voudrez. » s'affiche. Aucun
    courriel n'apparaît dans la console.

33. Dans le menu de gauche, cliquez sur **Usagers**, puis sur l'onglet **Sans compte**.

    ✔ **Résultat attendu** : le second usager y figure. En haut à droite, le bouton **Inviter
    les usagers sans compte** est proposé.

34. Cliquez sur **Inviter les usagers sans compte**, lisez la fenêtre, puis cliquez sur **Créer
    les comptes et envoyer**.

    ✔ **Résultat attendu** : le message « 1 compte créé et invité. » s'affiche et le courriel
    d'invitation paraît dans la console. L'onglet **Sans compte** et le bouton d'invitation
    disparaissent : toutes les organisations ont un compte.

35. Créez un troisième usager **sans courriel** : pour cela, refermez d'abord le portail, créez
    la fiche en laissant le **Courriel de l'organisation** vide, puis cliquez sur **Ouvrir le
    portail…**.

    ✔ **Résultat attendu** : dans la fenêtre d'ouverture, tous les types sont à zéro (« Aucune
    organisation à inviter ») et un encadré jaune nomme cette organisation avec le motif
    « aucun courriel sur la fiche ». Elle ne sera pas invitée tant que sa fiche n'est pas
    corrigée. Fermez la fenêtre ou ouvrez le portail sans créer de compte, selon l'état dans
    lequel vous voulez laisser la base.

## Ce qu'il faut retenir

- Fermer le portail ne touche jamais un agent ni un administrateur.
- Portail fermé, l'agent saisit la demande, le vœu de campagne et la signature reçue sur papier.
- Aucun courriel ne renvoie vers un espace en ligne fermé ; la convention part en pièce jointe.
- L'invitation ne contient pas de mot de passe, et une organisation n'est jamais invitée deux
  fois.
- Un compte créé par la collectivité accepte les conditions d'utilisation avant d'entrer dans
  son espace.
- Tant qu'aucune condition d'utilisation n'est saisie, l'administrateur garde un rappel sur
  toutes les pages.

> **À savoir** — L'ouverture est globale : on n'ouvre pas encore le portail à un seul secteur ou
> à un seul type d'usager, mais on choisit les types d'usagers que l'on invite. La liste
> d'attente et la réponse aux messages n'ont pas d'équivalent côté agent.
