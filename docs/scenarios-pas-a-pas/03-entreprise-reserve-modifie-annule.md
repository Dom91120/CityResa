# Scénario 3 — Communication : une entreprise réserve, modifie, annule

**Ce que l'on va faire** — Atelier Numérique SAS veut la grande salle du site Maison Blanche
pour un séminaire. La date n'est pas ferme : le service saisit lui-même la réservation et pose
une option. L'entreprise signe, change ensuite d'horaire, puis annule tard, avec des frais.

**Durée** — 30 minutes.

**Comptes** — L'administrateur (au début et à la fin), Sophie Martin (back-office, pour la
Communication), Julien Bernard (portail).

**Avant de commencer** — Le portail est ouvert. Gardez deux fenêtres : une fenêtre normale pour
le back-office, une fenêtre de navigation privée pour le portail. Gardez sous les yeux la console
du serveur de développement : les courriels y sont simulés, et c'est là que vous lirez les codes
de signature. Le mot de passe commun des comptes de démonstration est dans le `README.md` ; celui
de l'administrateur est celui affiché par `pnpm db:init`. Les dates sont données en relatif :
choisissez un jour ouvré, hors jours fériés.

## A. L'administrateur fixe le barème des frais d'annulation

> **Vous êtes** l'administrateur. Fenêtre du back-office, compte affiché par `pnpm db:init`.

1. Ouvrez `http://localhost:3000` et connectez-vous avec le compte administrateur. Dans la
   rubrique **ADMINISTRATION** du menu de gauche, cliquez sur **Paramètres**, puis sur l'onglet
   **Réservations**.

2. Dans le champ **Barème de frais d'annulation**, saisissez `30:20;7:50;2:100`, puis cliquez
   sur **Enregistrer** en bas de l'onglet.

   ✔ **Résultat attendu** : un message confirme l'enregistrement. La phrase sous le champ
   rappelle le barème : 20 % à moins de 30 jours, 50 % à moins de 7 jours, 100 % à moins de 2
   jours.

3. Déconnectez-vous : en bas à gauche, cliquez sur votre nom, puis sur **Déconnexion**.

## B. Sophie saisit la réservation et pose une option

> **Vous êtes** Sophie Martin, agent (rôle Gestionnaire, membre de la Communication). Fenêtre du
> back-office, compte `sophie.martin@exemple.fr`.

4. Connectez-vous avec le compte de Sophie. Dans la barre du haut, cliquez sur **+ Nouvelle
   réservation**.

   ✔ **Résultat attendu** : la page de saisie s'ouvre sur le seul choix de l'espace, avec
   l'encadré « Commencez par choisir un espace ».

5. Dans **Espace à réserver**, choisissez **Salle EMB - Rez de chaussée**. La page se met à jour
   d'elle-même ; si elle ne le fait pas, cliquez sur **Appliquer**.

   ✔ **Résultat attendu** : le formulaire complet apparaît à gauche, le **Devis en direct** et
   la fiche de la salle à droite. Les options, le matériel et les tarifs proposés sont ceux de
   cette salle.

6. Dans **Demandeur**, choisissez **Atelier Numérique SAS** dans la liste **Usager (organisation
   ou particulier)**.

7. Dans **Créneau**, saisissez une **Date** un jour de semaine dans **quatre semaines**, une
   **Heure de début** `09:00` et une **Heure de fin** `18:00`. Restez à plus de 21 jours (délai
   de la salle) et à moins de 30 jours (première tranche du barème, étape 24). Notez cette
   date : elle resservira à l'étape 13 et pour retrouver le créneau au planning.

8. Dans **Événement**, saisissez l'objet `Séminaire annuel` et `120` participants attendus.

9. Dans **Options**, cochez une option. Dans **Matériel**, saisissez une quantité pour un
   article.

   ✔ **Résultat attendu** : le **Devis en direct** applique la grille **Entreprise** (1 200 € la
   journée) et annonce une caution de 1 000 €.

10. Dans **Décision**, choisissez « Acceptée » dans **Statut initial** et saisissez dans
    **Option jusqu'au** une date dans dix jours. Cliquez sur **Créer la réservation**.

    ✔ **Résultat attendu** : le dossier est créé au statut **À signer**. Dans la section
    **Événement**, l'origine est « Back-office » et la ligne **Option** porte la pastille
    « Option jusqu'au… ».

11. Dans le menu de gauche, cliquez sur **Planning** et allez à la semaine du séminaire avec les
    flèches de la période.

    ✔ **Résultat attendu** : le créneau est bloqué au planning, sur la ligne de la Salle EMB -
    Rez de chaussée.

12. Cliquez de nouveau sur **+ Nouvelle réservation**. Reprenez les étapes 5 à 9 (même salle,
    même demandeur, même objet), mais avec une **Date** dans **dix jours**. Cliquez sur **Créer
    la réservation**.

    ✔ **Résultat attendu** : la saisie est refusée, car la salle se demande au moins 21 jours à
    l'avance : « La demande doit être déposée au moins 21 jour(s) à l'avance. » Dans
    **Décision**, l'interrupteur **Passer outre le délai et l'horizon** permettrait de passer
    outre. Ne l'activez pas : cliquez sur **Annuler** pour abandonner la saisie.

13. Cliquez encore sur **+ Nouvelle réservation**. Saisissez une autre réservation sur la même
    salle, à la **même date** et aux **mêmes heures** qu'à l'étape 7, pour l'usager de votre
    choix, puis cliquez sur **Créer la réservation**.

    ✔ **Résultat attendu** : la page se réaffiche et signale le conflit, avec l'encadré
    **Créneaux équivalents libres**. Cliquez sur **Annuler** pour abandonner la saisie.

## C. Julien signe, Sophie encaisse l'acompte

> **Vous êtes** Julien Bernard, usager (entreprise Atelier Numérique SAS). Fenêtre de navigation
> privée, compte `julien.bernard@exemple.fr`.

14. Dans la fenêtre privée, ouvrez `http://localhost:3000/portail`, cliquez sur **Se connecter**
    et connectez-vous avec le compte de Julien. Dans **Mes réservations**, cliquez sur **Voir le
    dossier** en face du séminaire.

    ✔ **Résultat attendu** : l'échéance de l'option est affichée sur le dossier.

15. Dans la carte **Signer la convention**, cliquez sur **Recevoir mon code**. Lisez le code à
    six chiffres dans la console du serveur. Saisissez-le dans **Code reçu (6 chiffres)**,
    vérifiez **Votre nom complet**, cochez **J'ai lu la convention et j'en accepte les termes**,
    puis cliquez sur **Signer la convention**.

    ✔ **Résultat attendu** : le statut passe à **À régler**. L'option tombe : son échéance n'est
    plus affichée. La section **Factures & caution** reste vide : le dossier dépassant 1 000 €,
    son circuit retient l'émission derrière le « Visa de la régie avant de facturer ».

> **Vous êtes** Hélène Petit, agent (rôle Financier). Fenêtre du back-office, compte
> `helene.petit@exemple.fr`.

15 bis. Dans **Mes étapes**, sur la ligne du séminaire, cliquez sur la coche **Visa accordé**
    et validez dans la fenêtre.

    ✔ **Résultat attendu** : l'étape passe « Visa accordé » ; Sophie est prévenue par la cloche.

> **Vous êtes** Sophie Martin, agent (rôle Gestionnaire, membre de la Communication). Fenêtre du
> back-office, compte `sophie.martin@exemple.fr`.

15 ter. Ouvrez le dossier du séminaire et cliquez sur **Facturer l'acompte**.

    ✔ **Résultat attendu** : deux pièces sont émises ensemble, la facture d'acompte (F…) et la
    caution (C…), envoyées à l'usager dans un seul courriel « Vos documents de paiement ».

16. Dans la fenêtre du back-office, cliquez sur **Paiements** dans le menu de gauche, puis sur
    le numéro de la facture d'acompte du séminaire. Cliquez sur **Enregistrer un paiement**,
    choisissez le **Mode** « Virement », saisissez une **Référence**, puis cliquez sur
    **Enregistrer**.

    ✔ **Résultat attendu** : la facture passe à **Payée** et le dossier à **Confirmée**.

## D. Le changement d'horaire et l'avenant

> **Vous êtes** Sophie Martin, agent (rôle Gestionnaire, membre de la Communication). Fenêtre du
> back-office, compte `sophie.martin@exemple.fr`.

17. Ouvrez le dossier du séminaire : dans le menu de gauche, cliquez sur **Réservations**, puis
    sur le titre du dossier. Dans la section **Événement**, cliquez sur le crayon du créneau
    (**Modifier ce créneau**).

    ✔ **Résultat attendu** : la page **Modifier un créneau** s'ouvre, avec le rappel de
    l'horaire actuel.

18. Dans **Nouvel horaire**, gardez la **Date** et saisissez `10:00` dans **Début** et `19:00`
    dans **Fin**. Laissez **Prévenir l'usager par courriel** activé, puis cliquez sur
    **Déplacer**.

    ✔ **Résultat attendu** : le créneau est décalé à 10 h – 19 h et les montants sont
    recalculés. La convention étant signée, un **avenant** numéroté est édité : il apparaît
    dans la section **Convention & signature**.

> **Vous êtes** Julien Bernard, usager (entreprise Atelier Numérique SAS). Fenêtre de navigation
> privée, compte `julien.bernard@exemple.fr`.

19. Dans la fenêtre privée, rechargez le dossier du séminaire. Une carte de signature de
    l'avenant apparaît, sur le modèle de celle de la convention. Cliquez sur **Lire l'avenant
    (PDF)** pour le lire.

20. Signez l'avenant comme la convention : cliquez sur **Recevoir mon code**, lisez le code dans
    la console du serveur, saisissez-le dans **Code reçu (6 chiffres)**, vérifiez **Votre nom
    complet**, cochez la case, puis cliquez sur **Signer l'avenant**.

    ✔ **Résultat attendu** : l'avenant est signé.

> **Vous êtes** Sophie Martin, agent (rôle Gestionnaire, membre de la Communication). Fenêtre du
> back-office, compte `sophie.martin@exemple.fr`.

21. Dans la fenêtre du back-office, rechargez la fiche du dossier et dépliez la section
    **Convention & signature**.

    ✔ **Résultat attendu** : l'avenant y est listé, signé.

22. Dans le menu de gauche, cliquez sur **Personnel de service**. Avec les flèches de la
    période, allez à la semaine du séminaire et cherchez son créneau.

    ✔ **Résultat attendu** : le site Maison Blanche est en **affectation automatique** : le
    créneau est déjà affecté (à une personne, ou à deux qui se relaient sur la journée) et
    apparaît sur leur ligne avec un signet vert.

23. Rouvrez le dossier du séminaire et dépliez la section **Historique**.

    ✔ **Résultat attendu** : l'historique mentionne l'affectation de cette personne.

## E. L'annulation tardive

> **Vous êtes** Julien Bernard, usager (entreprise Atelier Numérique SAS). Fenêtre de navigation
> privée, compte `julien.bernard@exemple.fr`.

24. Dans la fenêtre privée, sur le dossier du séminaire, cliquez sur **Annuler ma réservation**.

    ✔ **Résultat attendu** : la fenêtre **Annuler ma réservation** annonce les frais prévus :
    20 %, puisque l'on est à moins de 30 jours de l'événement.

25. Cliquez sur **Confirmer l'annulation**.

    ✔ **Résultat attendu** : le dossier de Julien passe à **Annulée**.

> **Vous êtes** Sophie Martin, agent (rôle Gestionnaire, membre de la Communication). Fenêtre du
> back-office, compte `sophie.martin@exemple.fr`.

26. Dans la fenêtre du back-office, rouvrez le dossier du séminaire (dans **Réservations**,
    onglet **Refusées / annulées**).

    ✔ **Résultat attendu** : le statut est **Annulée**.

27. Dans le menu de gauche, cliquez sur **Paiements** et retrouvez les factures du dossier
    (onglet **Toutes**).

    ✔ **Résultat attendu** : une facture **Frais d'annulation** est émise, au statut **À
    payer** (20 % du montant du dossier). Une facture encore due aurait été annulée par un
    avoir ; ici, l'acompte était réglé : il reste **Payée** et n'est **pas** déduit des frais.
    C'est à l'agent d'annuler sa facture par un avoir (scénario 11).

28. Dans le menu de gauche, cliquez sur **Planning** et allez à la semaine du séminaire.

    ✔ **Résultat attendu** : le créneau est libéré ; la case de la Salle EMB - Rez de chaussée
    est vide ce jour-là.

29. Déconnectez-vous : cliquez sur **Sophie Martin** en bas à gauche, puis sur **Déconnexion**.

## F. L'administrateur remet le barème à vide

> **Vous êtes** l'administrateur. Fenêtre du back-office, compte affiché par `pnpm db:init`.

30. Si vous préférez poursuivre les scénarios sans frais d'annulation : connectez-vous avec le
    compte administrateur, ouvrez **Paramètres**, onglet **Réservations**, videz le champ
    **Barème de frais d'annulation**, puis cliquez sur **Enregistrer**.

    ✔ **Résultat attendu** : la phrase sous le champ indique qu'aucuns frais ne sont facturés.

## G. Variante : l'option qui arrive à échéance

> **Vous êtes** Sophie Martin, agent (rôle Gestionnaire, membre de la Communication). Fenêtre du
> back-office, compte `sophie.martin@exemple.fr`.

31. Créez une réservation « Acceptée » avec une **Option jusqu'au**, comme aux étapes 4 à 10, et
    ne la signez pas. Laissez l'option arriver à échéance (le jour dit, à 18 h). Pour ne pas
    attendre, saisissez la date de la veille : la saisie l'accepte.

32. Une fois l'échéance passée, lancez la tâche à la main, dans un terminal ouvert à la racine
    du projet : `pnpm tsx scripts/executer-tache.ts options`. Rouvrez ensuite le dossier.

    ✔ **Résultat attendu** : le terminal annonce « 1 option(s) libérée(s) ». Le dossier est
    annulé d'office, par « système », avec le motif « Option expirée le … sans confirmation »,
    et sans frais : la section **Factures & caution** est vide. Un courriel simulé prévient l'usager.

## Ce qu'il faut retenir

- Un agent crée directement un dossier **accepté**.
- L'**option** bloque le créneau jusqu'à l'échéance, puis annule le dossier d'office si rien
  n'est signé. Elle tombe d'elle-même dès la signature.
- La **dérogation au délai** de l'espace est une décision d'agent (**Passer outre le délai et
  l'horizon**).
- Toute modification de créneau après la signature passe par un **avenant**.
- Les **frais d'annulation** suivent le barème de la Ville.
- L'agent peut toujours **Annuler sans frais**.
