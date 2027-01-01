# Scénario 4 — Vie associative : une association réserve une salle

**Ce que l'on va faire** — Around dance, association châtillonnaise, demande la Salle de la Folie
Desmares pour son gala : la mise à disposition est gratuite. On accorde ensuite une gratuité à la
main, soumise au visa de l'élu. Enfin, une association de Fontenay vient de s'inscrire : sa fiche
est à valider et elle, elle paiera.

**Durée** — 25 minutes.

**Comptes** — Sandra Da Silva et Josette Nickels (portail), Sophie Martin (back-office, pour la
Vie associative), Pierre Durand et Karim Benali (back-office).

**Avant de commencer** — Le portail est ouvert. Gardez deux fenêtres : une fenêtre normale pour
le back-office, une fenêtre de navigation privée pour le portail. Gardez sous les yeux la console
du serveur de développement : les courriels y sont simulés, et c'est là que vous lirez le code de
signature. Le mot de passe commun des comptes de démonstration est dans le `README.md`. Les dates
sont données en relatif : choisissez un jour hors jours fériés.

## A. L'association de la commune

> **Vous êtes** Sandra Da Silva, usager (association Around dance). Fenêtre de navigation
> privée, compte `sandra.da-silva@exemple.fr`.

1. Dans la fenêtre privée, ouvrez `http://localhost:3000/portail`, cliquez sur **Se connecter**
   et connectez-vous avec le compte de Sandra. En haut à droite, cliquez sur le prénom
   **Sandra**, puis sur **Mon organisation**.

   ✔ **Résultat attendu** : dans **Situation**, le **Profil tarifaire** est « Association de la
   commune ». Dans **Documents**, l'encadré **Pièces attendues** liste les statuts et
   l'attestation d'assurance, avec leur état : ici, toutes deux **Manquante**.

2. Dans la barre du haut, cliquez sur **Espaces**, puis sur la carte de la **Salle de la Folie
   Desmares**, puis sur **Demander une réservation**.

3. Dans **1. Quand ?**, saisissez une **Date** un samedi dans **un mois**, une **Heure de
   début** `14:00` et une **Heure de fin** `22:00`. Dans **2. Votre événement**, saisissez
   `Gala de fin d'année` dans **Objet de la réservation**, un **Nombre de participants prévus**,
   et activez **Événement ouvert au public**.

   ✔ **Résultat attendu** : l'en-tête de la page annonce la salle « Gratuit ». Le **Devis
   estimatif** affiche « Aucune redevance » et « Total Gratuit » : le tarif du profil est nul.
   Aucun acompte n'est annoncé, ni aucune caution : sur le secteur Salles, les associations
   n'en versent pas (Paramètres › Réservations).

4. Dans **4. Récapitulatif**, cochez **J'ai lu et j'accepte le règlement et les conditions de
   réservation**, puis cliquez sur **Envoyer ma demande**.

   ✔ **Résultat attendu** : la fiche du dossier s'ouvre, avec le message « Demande envoyée » et
   le statut **À l'étude**. Le dossier figure désormais dans **Mes réservations**.

> **Vous êtes** Sophie Martin, agent (rôle Gestionnaire, responsable de la Vie associative).
> Fenêtre du back-office, compte `sophie.martin@exemple.fr`.

5. Dans la fenêtre du back-office, ouvrez `http://localhost:3000` et connectez-vous avec le
   compte de Sophie. Dans le menu de gauche, cliquez sur **Réservations**, puis sur l'onglet **À
   traiter**. Sur le dossier du gala, cliquez sur **Répondre**.

6. Lisez la section **Montants**, puis la section **Demandeur**, puis la carte **Circuit**, sous
   la carte de décision.

   ✔ **Résultat attendu** : dans **Montants**, les lignes sont à zéro et le total affiche
   « Gratuit », sans caution. Dans **Demandeur**, le profil est « Association de la commune ». La carte
   **Circuit** indique « Dossier confié à Vie associative ».

7. Cliquez sur **Approuver**. Dans le panneau qui s'ouvre, ne changez rien, puis cliquez sur
   **Approuver**.

   ✔ **Résultat attendu** : le statut passe à **À signer** ; la carte de décision devient
   **Convention à signer**.

> **Vous êtes** Sandra Da Silva, usager (association Around dance). Fenêtre de navigation
> privée, compte `sandra.da-silva@exemple.fr`.

8. Dans la fenêtre privée, cliquez sur **Mes réservations**, puis sur **Voir le dossier** en
   face du gala. Dans la carte **Signer la convention**, cliquez sur **Recevoir mon code** et
   lisez le code à six chiffres dans la console du serveur.

9. Saisissez le code dans **Code reçu (6 chiffres)**, vérifiez **Votre nom complet**, cochez
   **J'ai lu la convention et j'en accepte les termes**, puis cliquez sur **Signer la
   convention**.

   ✔ **Résultat attendu** : le dossier passe **directement** à **Confirmée** : aucun acompte
   n'est attendu, donc pas d'étape « Paiement attendu ». La rubrique **Factures** ne contient aucune
   facture.

> **Vous êtes** Sophie Martin, agent (rôle Gestionnaire, responsable de la Vie associative).
> Fenêtre du back-office, compte `sophie.martin@exemple.fr`.

10. Dans la fenêtre du back-office, rechargez la fiche du dossier du gala et dépliez la section
    **Factures**.

    ✔ **Résultat attendu** : la section est vide. Ni acompte ni solde, la mise à disposition
    est gratuite ; ni caution, les associations n'en versant pas sur le secteur Salles.

11. Dans le menu de gauche, cliquez sur **Valorisation**. Vérifiez que l'**Exercice** affiché
    est celui de l'année du gala (changez-le au besoin). Sur la ligne **Around dance**, cliquez
    sur le lien « N dossiers » pour déplier le détail.

    ✔ **Résultat attendu** : le dossier du gala figure dans le détail. Il compte dans les
    **Heures** mises à disposition et dans l'**Avantage en nature** : la valeur de référence
    moins une redevance nulle.

## B. La gratuité accordée à la main

> **Vous êtes** Sophie Martin, agent (rôle Gestionnaire, membre de la Communication). Fenêtre du
> back-office, compte `sophie.martin@exemple.fr`.

12. Dans la barre du haut, cliquez sur **+ Nouvelle réservation**. Dans **Espace à réserver**,
    choisissez **Salle Gabriel Péri**, puis cliquez sur **Appliquer**. Dans **Demandeur**,
    choisissez **Martine Dupont** (particulier).

13. Dans **Créneau**, saisissez une **Date** dans **trois semaines**, une **Heure de début** et
    une **Heure de fin**. Dans **Événement**, saisissez un objet, par exemple `Fête de
    quartier`, et un nombre de participants.

14. Dans **Décision**, activez **Mise à disposition gratuite** et laissez vide le champ
    **Fondement de la gratuité**, en face. Cliquez sur **Créer la réservation**.

    ✔ **Résultat attendu** : la saisie est refusée, car le fondement est obligatoire :
    « Indiquez le fondement de la gratuité (délibération, convention, intérêt général…). »

15. La page s'est réaffichée avec votre saisie, **Mise à disposition gratuite** toujours
    activée. Dans **Fondement de la gratuité**, saisissez `Intérêt général – fête de
    quartier`. Dans **Statut initial**, choisissez « Confirmée ». Cliquez sur **Créer la
    réservation**.

    ✔ **Résultat attendu** : le dossier naît au statut **À traiter**, et non « Confirmée » :
    son circuit soumet la gratuité accordée à la main au **visa de l'élu**. La carte
    **Circuit** indique « L'acceptation attend : Visa gratuité », avec l'étape
    « En attente ». La section **Historique** porte « Dossier retenu par son circuit ». En
    tête de fiche, la pastille « À traiter » est suivie d'une seconde, orange, « Visa » ; au
    survol, elle précise « Visa gratuité demandé le … à : Élu · Sports, vie associative et fêtes. ».

16. Sans attendre le visa, cliquez sur **Approuver**, laissez la gratuité et son fondement, puis
    cliquez sur **Approuver**.

    ✔ **Résultat attendu** : l'approbation est retenue, avec un message jaune. Le dossier reste
    **À traiter**.

17. Déconnectez-vous : en bas à gauche, cliquez sur le nom **Sophie Martin**, puis sur
    **Déconnexion**.

> **Vous êtes** Pierre Durand, élu (rôle Élu). Fenêtre du back-office, compte
> `pierre.durand@exemple.fr`.

18. Connectez-vous avec le compte de Pierre. Regardez l'entrée **Mes étapes** du menu de gauche,
    puis cliquez dessus.

    ✔ **Résultat attendu** : le compteur de **Mes étapes** est à 2 : le dossier de Martine et
    le dossier R260008, qui attendait déjà son visa.

19. Cliquez sur le dossier de Martine pour le lire, puis revenez à **Mes étapes**. Sur sa ligne,
    cliquez sur la coche **Visa accordé** ; dans la fenêtre qui s'ouvre, saisissez un **Commentaire
    (facultatif)**, puis cliquez sur **Visa accordé**.

    ✔ **Résultat attendu** : l'étape passe « Visa accordé » et quitte la liste de Pierre.
    Sophie est prévenue par la cloche (vous le vérifierez à l'étape 21).

20. Déconnectez-vous : cliquez sur **Pierre Durand** en bas à gauche, puis sur **Déconnexion**.

> **Vous êtes** Sophie Martin, agent (rôle Gestionnaire, membre de la Communication). Fenêtre du
> back-office, compte `sophie.martin@exemple.fr`.

21. Reconnectez-vous avec le compte de Sophie. Regardez la cloche des notifications, dans la
    barre du haut.

    ✔ **Résultat attendu** : une notification annonce la réponse de Pierre.

22. Rouvrez le dossier de Martine (dans **Réservations**, onglet **À traiter**). Cliquez sur
    **Approuver**, laissez **Mise à disposition gratuite** activée avec son fondement, puis
    cliquez sur **Approuver**.

    ✔ **Résultat attendu** : le statut passe à **À signer**. L'en-tête de la section
    **Montants** porte la pastille **Gratuité**. La redevance et la caution sont à zéro. Aucune
    facture n'est émise.

## C. L'association extérieure à valider

> **Vous êtes** Josette Nickels, usager (association extérieure GAMA). Fenêtre de navigation
> privée, compte `josette.nickels@exemple.fr`.

23. Dans la fenêtre privée, déconnectez Sandra (clic sur le prénom **Sandra** en haut à droite,
    puis **Déconnexion**) et connectez-vous avec le compte de Josette. En haut à droite, cliquez
    sur le prénom **Josette**, puis sur **Mon organisation**.

    ✔ **Résultat attendu** : la validation indique « En attente de validation ». Le **Profil
    tarifaire** est « Association extérieure », déduit du code postal du siège.

> **Vous êtes** Sophie Martin, agent (rôle Gestionnaire, responsable de la Vie associative).
> Fenêtre du back-office, compte `sophie.martin@exemple.fr`.

24. Dans la fenêtre du back-office, cliquez sur **Usagers** dans le menu de gauche, puis sur
    l'onglet **À valider**.

    ✔ **Résultat attendu** : l'onglet est vide pour Sophie. GAMA est une association sportive :
    son service de référence est le Service des sports.

25. Cliquez sur l'onglet **Tous**, saisissez `GAMA` dans la recherche, puis ouvrez la fiche de
    l'association.

    ✔ **Résultat attendu** : la fiche indique **Service de référence** : Service des sports.
    Aucun bouton **Valider** n'est proposé.

26. Déconnectez-vous : cliquez sur **Sophie Martin** en bas à gauche, puis sur **Déconnexion**.

> **Vous êtes** Karim Benali, agent (rôle Agent instructeur, Service des sports). Fenêtre du
> back-office, compte `karim.benali@exemple.fr`.

27. Connectez-vous avec le compte de Karim. Dans le menu de gauche, cliquez sur **Usagers**,
    puis sur l'onglet **À valider**, puis ouvrez la fiche de GAMA.

    ✔ **Résultat attendu** : le titre porte la pastille **À valider**. Dans le bloc **Documents**,
    les **Pièces attendues** (statuts, attestation d'assurance) sont marquées **Manquante**.

28. Cliquez sur **Valider**, en haut à droite.

    ✔ **Résultat attendu** : la fiche est validée. Dans la console du serveur, un courriel
    simulé prévient les membres de l'association.

29. Déconnectez-vous : cliquez sur **Karim Benali** en bas à gauche, puis sur **Déconnexion**.

> **Vous êtes** Josette Nickels, usager (association extérieure GAMA). Fenêtre de navigation
> privée, compte `josette.nickels@exemple.fr`.

30. Dans la fenêtre privée, cliquez sur **Espaces**, puis sur la **Salle Gabriel Péri**, puis
    sur **Demander une réservation**. Saisissez une **Date** dans **trois semaines** et des
    heures qui couvrent la journée.

    ✔ **Résultat attendu** : le devis est **gratuit**, malgré le tarif « Association
    extérieure » de 150 € la journée : le jeu de démonstration ne fait pas payer les
    associations sur le secteur Salles (Paramètres › Réservations, tableau « Associations, par secteur »). Aucune caution ne
    lui est demandée non plus ; sur un équipement sportif, la grille s'applique. Vous pouvez quitter le formulaire avec **Annuler**,
    sans envoyer la demande.

> **Vous êtes** Sophie Martin, agent (rôle Gestionnaire, responsable de la Vie associative).
> Fenêtre du back-office, compte `sophie.martin@exemple.fr`.

31. Reconnectez-vous avec le compte de Sophie. Dans le menu de gauche, cliquez sur **Usagers**,
    puis sur l'onglet **Pièces à vérifier**.

    ✔ **Résultat attendu** : la liste des organisations dont une pièce datée a expiré ou expire
    bientôt. Une pièce simplement manquante n'y figure pas : sur le jeu de démonstration,
    l'onglet est vide (« Aucune pièce expirée ni sur le point d'expirer. »).

## Ce qu'il faut retenir

- La gratuité d'une association châtillonnaise vient de la **grille** (tarif nul de son profil),
  pas d'une décision au cas par cas.
- La gratuité **accordée** à la main exige un fondement, qui figure sur la convention.
- Sans acompte, la signature confirme le dossier.
- Ce qui est gratuit est quand même **valorisé** en fin d'année.

> **Écart E8** — À confirmer avec la Ville : la gratuité vaut-elle pour toutes les associations
> ou pour les seules associations châtillonnaises ? Est-elle plafonnée dans l'année ?
>
> **Écart E1, traité** — À l'étape 6, la carte **Circuit** indique « Dossier confié à Vie
> associative » ; les dossiers du scénario 2 le sont à la Communication (scénario 15).
>
> **Écart E6, traité** — La fiche d'un usager est validée par son service de référence (guide
> 12.5) : une association sportive par le Service des sports, une autre association par la Vie
> associative, un particulier ou une entreprise par la Communication.
