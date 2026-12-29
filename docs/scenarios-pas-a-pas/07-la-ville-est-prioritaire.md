# Scénario 7 — La Ville est prioritaire

**Ce que l'on va faire** — Un service de la Ville réserve une salle, gratuitement. Puis le conseil
municipal doit se tenir salle de la Folie Desmares un soir où une association y a son créneau :
on réquisitionne ce créneau, avec le visa de l'élu. Enfin des travaux ferment un gymnase : on
traite en une fois tous les dossiers touchés.

**Durée** — 20 minutes.

**Comptes** — Léa Fontaine (Service Culturel), Sophie Martin, Pierre Durand (élu, pour le visa),
Karim Benali, et l'association touchée par la réquisition : Sport Gym Danse Twirling 92, compte
`sylvie.savignac@exemple.fr`. Le mot de passe commun des comptes de démonstration est dans le
`README.md`.

**Avant de commencer** — Le portail est ouvert. Gardez deux fenêtres : une fenêtre normale pour
le back-office (`http://localhost:3000`), une fenêtre de navigation privée pour le portail
(`http://localhost:3000/portail`). Gardez la console du serveur de développement visible : les
courriels et les codes de signature y sont simulés.

## A. Un service de la Ville réserve une salle

> **Vous êtes** Léa Fontaine, usager (service interne, Service Culturel). Fenêtre de navigation
> privée, compte `lea.fontaine@exemple.fr`.

1. Dans la fenêtre privée, ouvrez `http://localhost:3000/portail`, cliquez sur **Se connecter** et
   connectez-vous avec le compte de Léa.

2. Dans la barre du haut, cliquez sur **Espaces**, puis sur la carte de la **Salle Gabriel
   Péri**. Sur la fiche de l'espace, cliquez sur **Demander une réservation**.

3. Dans **1. Quand ?**, saisissez une **Date** dans deux semaines (un jour ouvré, hors jours
   fériés), une **Heure de début** et une **Heure de fin**. Dans **2. Votre événement**,
   saisissez un **Objet de la réservation**, par exemple `Réunion du Service Culturel`, et le
   **Nombre de participants prévus**.

   ✔ **Résultat attendu** : le demandeur porte le profil « Service de la collectivité » et le
   devis est **gratuit** (total 0 €), sans caution : un service de la Ville n'en verse pas.

4. Cochez **J'ai lu et j'accepte le règlement et les conditions de réservation**, puis cliquez
   sur **Envoyer ma demande**.

## B. Sophie approuve, Léa signe

> **Vous êtes** Sophie Martin, agent (rôle Gestionnaire, secteur Salles). Fenêtre du
> back-office, compte `sophie.martin@exemple.fr`.

5. Connectez-vous au back-office avec le compte de Sophie. Dans le menu de gauche, cliquez sur
   **Réservations**, puis sur l'onglet **À traiter**, et ouvrez la demande de Léa.

6. Dans la carte **Une décision est attendue**, cliquez sur **Approuver**. Dans le panneau qui
   s'ouvre sur la droite, vérifiez le récapitulatif, puis cliquez sur **Approuver**.

   ✔ **Résultat attendu** : la demande est acceptée ; la convention part à la signature.

> **Vous êtes** Léa Fontaine, usager (Service Culturel). Fenêtre de navigation privée, compte
> `lea.fontaine@exemple.fr`.

7. Dans la fenêtre privée, cliquez sur **Mes réservations**, puis sur **Voir le dossier** de
   la réunion. Dans la carte **Signer la convention**, cliquez sur **Recevoir mon code**.
   Saisissez le **Code reçu (6 chiffres)**, lu dans la console du serveur, et **Votre nom
   complet**. Cochez **J'ai lu la convention et j'en accepte les termes**, puis cliquez sur
   **Signer la convention**.

   ✔ **Résultat attendu** : le dossier est **Confirmée**, sans facture ni caution.

8. En haut à droite, cliquez sur le prénom **Léa**, puis sur **Déconnexion**.

## C. Sophie réquisitionne un créneau, la réquisition est retenue

> **Vous êtes** Sophie Martin, agent (Gestionnaire, Vie associative). Fenêtre du back-office,
> compte `sophie.martin@exemple.fr`.

9. Dans le menu de gauche, cliquez sur **Réservations**. Dans le champ de recherche de la
   liste, saisissez `R260003` et validez, puis ouvrez ce dossier : l'entraînement de twirling
   du jeudi soir à la Salle de la Folie Desmares, un dossier récurrent confirmé d'une
   association.

10. Dans la section **Événement**, dans la liste des créneaux, repérez une séance à venir, dans
    plus de quatorze jours (le délai de la salle, qui vaut aussi pour la réservation de la
    Ville à l'étape 18), et cliquez sur son icône de bâtiment public (**Réquisitionner ce
    créneau pour la Ville**).

    ✔ **Résultat attendu** : la page « Priorité municipale » s'ouvre.

11. Dans **Événement**, saisissez `Conseil municipal`. Sous **Sort du créneau de l'usager**,
    gardez **Déplacer** et choisissez l'un des créneaux libres proposés. Sous **Suite**, laissez
    activés **Prévenir l'usager par courriel** et **Enchaîner sur la saisie de la réservation de
    la Ville**.

12. Cliquez sur **Réquisitionner**.

    ✔ **Résultat attendu** : la réquisition est **retenue**, car le circuit des associations
    demande le visa de l'élu. Un message jaune l'annonce. Sur la fiche du dossier, la carte
    **Circuit** indique « La réquisition attend : Visa de l'élu sur la réquisition ». Rien n'a
    bougé : le créneau de l'association est toujours à sa place.

13. En bas à gauche, cliquez sur le nom **Sophie Martin**, puis sur **Déconnexion**.

## D. Pierre Durand accorde le visa

> **Vous êtes** Pierre Durand, élu (rôle Élu). Fenêtre du back-office, compte
> `pierre.durand@exemple.fr`.

14. Connectez-vous avec le compte de Pierre. Dans le menu de gauche, cliquez sur **Mes étapes**.

    ✔ **Résultat attendu** : le visa demandé figure dans la liste, avec la mention
    « Réquisition envisagée : Conseil municipal ».

15. Sur la ligne du dossier R260003, cliquez sur la coche **Visa accordé**, puis validez avec **Visa
    accordé** dans la fenêtre qui s'ouvre.

    ✔ **Résultat attendu** : le message « Visa accordé · dossier R260003. » s'affiche et
    l'étape quitte la liste. Sophie est prévenue par la cloche.

16. Déconnectez-vous : cliquez sur **Pierre Durand** en bas à gauche, puis sur **Déconnexion**.

## E. Sophie refait la réquisition et saisit la réservation de la Ville

> **Vous êtes** Sophie Martin, agent (Gestionnaire, Vie associative). Fenêtre du back-office,
> compte `sophie.martin@exemple.fr`.

17. Connectez-vous avec le compte de Sophie et rouvrez le dossier **R260003**. Refaites la
    réquisition, comme aux étapes 10 à 12 : même séance, événement `Conseil municipal`,
    **Déplacer** sur un créneau proposé, les deux interrupteurs activés, puis
    **Réquisitionner**.

    ✔ **Résultat attendu** : le créneau de l'association est déplacé. La convention étant
    signée, un avenant est édité. Le courriel « Priorité municipale » est dans la console du
    serveur. La page de saisie d'une réservation s'ouvre, pré-remplie sur le créneau libéré.

18. Sur cette page de saisie, dans **Demandeur**, choisissez le **Service Culturel** dans la
    liste **Usager (organisation ou particulier)**. Dans **Décision**, choisissez « Confirmée »
    comme **Statut initial**. Cliquez sur **Créer la réservation**.

    ✔ **Résultat attendu** : la Ville occupe le créneau. Si la séance est à moins de quatorze
    jours, la saisie est refusée (« La demande doit être déposée au moins 14 jour(s) à
    l'avance. ») : dans **Créneau**, activez **Passer outre le délai et
    l'horizon**, puis recréez (le **Statut initial** « Confirmée » est resté choisi).

19. Rouvrez le dossier **R260003** et dépliez la section **Historique**.

    ✔ **Résultat attendu** : l'historique du dossier de l'association porte « Réquisition
    municipale » et son motif.

## F. L'association constate le déplacement et signe l'avenant

> **Vous êtes** Sylvie Savignac, usager (association Sport Gym Danse Twirling 92). Fenêtre de
> navigation privée, compte `sylvie.savignac@exemple.fr`.

20. Dans la fenêtre privée, connectez-vous avec le compte de l'association. Cliquez sur **Mes
    réservations**, puis sur **Voir le dossier** de l'entraînement de twirling.

    ✔ **Résultat attendu** : le déplacement et son motif sont visibles : la séance figure à
    sa nouvelle date dans **Créneaux**, et l'**Historique** porte « Réquisition municipale ».

21. Signez l'avenant, de la même façon qu'une convention : code à six chiffres lu dans la
    console du serveur, nom complet, case d'acceptation, puis bouton de signature.

    ✔ **Résultat attendu** : l'avenant est signé.

22. En haut à droite, cliquez sur le prénom **Sylvie**, puis sur **Déconnexion**.

## G. Karim ferme un gymnase pour travaux

> **Vous êtes** Karim Benali, agent (rôle Agent instructeur, Service des sports). Fenêtre du
> back-office, compte `karim.benali@exemple.fr`.

23. Dans la fenêtre du back-office, déconnectez Sophie et connectez-vous avec le compte de
    Karim. Dans le menu de gauche, cliquez sur **Planning**. Avec les flèches, repérez une
    semaine où le **Gymnase les Sablons** porte des réservations entre le lundi et le
    vendredi (par exemple l'entraînement de basket du mardi, R260049). Écartez la semaine où le
    gymnase est déjà fermé pour « Travaux : reprise du sol sportif » : la série n'y a pas de
    séance.

24. Un blocage de plusieurs jours se pose du planning (**Bloquer un créneau**, champs **Du** et
    **Au**) ou de la fiche de l'espace. Ici, passez par la fiche : dans le menu de gauche, cliquez
    sur **Espaces**, ouvrez le **Gymnase les Sablons**, cliquez sur l'onglet
    **Blocages**, puis sur **Bloquer un créneau**. Saisissez **Du** (le
    lundi), **Au** (le vendredi), les heures **Début** et **Fin**, et dans **Motif** :
    `Travaux`. Cliquez sur **Bloquer**.

    ✔ **Résultat attendu** : la page **Fermeture exceptionnelle** s'ouvre. Elle liste les
    dossiers et les créneaux touchés, avec des créneaux de remplacement.

25. Sous **Suite à donner**, laissez activés **Annuler les créneaux touchés** et **Prévenir les
    usagers par courriel**, puis cliquez sur **Fermer l'espace**.

    ✔ **Résultat attendu** : le message « Fermeture posée sur Gymnase les Sablons (…) :
    1 dossier concerné, 1 créneau annulé, 1 usager prévenu. » s'affiche (les nombres suivent
    la semaine choisie). Les créneaux sont annulés et retirés des montants. Un dossier
    dont la fermeture couvre tous les créneaux est laissé tel quel : il reste à l'annuler ou à
    le reporter depuis sa fiche. La console du serveur montre un courriel « Fermeture
    exceptionnelle » par dossier. Le blocage est hachuré au planning. Chaque dossier dont un
    créneau est annulé en garde la trace dans son historique.

26. Dans le planning, cliquez sur la zone hachurée de la case : la page du blocage s'ouvre. Cliquez sur
    **Lever ce blocage**, en haut à droite, et confirmez.

    ✔ **Résultat attendu** : le blocage disparaît. Les créneaux annulés ne reviennent pas
    d'eux-mêmes.

## Ce qu'il faut retenir

- Un service de la Ville réserve gratuitement, sans facture.
- La réquisition porte sur un créneau à la fois, d'un dossier accepté, signé ou confirmé.
- La réservation de la Ville n'est pas créée d'office : on la saisit dans la foulée.
- Une fermeture traite en une fois tous les dossiers touchés.

> **Écart E3, traité** — Réquisitionner le créneau d'une association demande maintenant le
> visa de l'élu, tracé dans l'historique du dossier. Le circuit des équipements sportifs n'a
> pas cette étape : ajoutez-la au scénario 14 si la Ville la veut aussi pour les gymnases.
