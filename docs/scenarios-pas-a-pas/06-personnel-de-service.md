# Scénario 6 — Service des sports : le personnel de service

**Ce que l'on va faire** — Un gymnase ouvert à une association, c'est un gardien sur place. Avec
Karim, on vérifie que chaque créneau réservé est couvert, on pose des vacations, on gère une
absence et l'on valide les propositions de l'application. Sophie montre ensuite la même page pour
les salles.

**Durée** — 30 minutes.

**Comptes** — Karim Benali (Service des sports) ; Sophie Martin pour la partie salles. Le mot de
passe commun des comptes de démonstration est dans le `README.md`.

**Avant de commencer** — Une seule fenêtre suffit, celle du back-office
(`http://localhost:3000`). Gardez la console du serveur de développement visible : le courriel de
l'étape 21 y est simulé. Les personnes de service (Hermione Granger, Harry Potter…) n'ont pas de
compte : ce sont les agents qui les planifient. Dans le jeu de démonstration, Hermione Granger
travaille du jeudi au dimanche et elle est en congés du jeudi au dimanche de la semaine
prochaine. Le créneau à couvrir du Gymnase les Sablons est l'entraînement du mardi, un jour où
elle ne travaille pas : à l'étape 5, la vacation est acceptée avec un avertissement.

## A. Lire le planning de service

> **Vous êtes** Karim Benali, agent (rôle Agent instructeur, Service des sports). Fenêtre du
> back-office, compte `karim.benali@exemple.fr`.

1. Connectez-vous au back-office avec le compte de Karim.

2. Dans le menu de gauche, cliquez sur **Personnel de service**. Vérifiez que la bascule de vue
   est sur **Semaine**.

   ✔ **Résultat attendu** : la première ligne, **À couvrir**, liste les créneaux réservés de ses
   sites, chacun marqué **Couvert**, **Partiel** ou **À couvrir**. Viennent ensuite une ligne par
   personne, avec le décompte « Xh sur Yh ». Seuls des sites sportifs apparaissent.

3. Cliquez sur l'onglet **À couvrir**. Si le créneau du Gymnase les Sablons de la semaine
   affichée est déjà passé, passez d'abord à la semaine suivante avec la flèche.

   ✔ **Résultat attendu** : la liste des créneaux de la semaine sans personne, ou couverts en
   partie. Repérez un créneau « À couvrir » au **Gymnase les Sablons** (l'entraînement du mardi,
   de 18 h à 20 h) : notez son jour et ses heures.

## B. Poser des vacations

> **Vous êtes** Karim Benali, agent (Service des sports). Fenêtre du back-office.

4. Revenez sur l'onglet **Planning**, puis cliquez sur **Ajouter une vacation**.

5. Dans **Personne**, choisissez **Hermione Granger**. Dans **Site**, choisissez **Gymnase les
   Sablons**. Dans **Date**, saisissez le jour du créneau repéré à l'étape 3. Dans **Début** et
   **Fin**, saisissez des heures qui englobent ce créneau. Cliquez sur **Ajouter**.

   ✔ **Résultat attendu** : la vacation est enregistrée avec un avertissement (bandeau orange :
   « Attention : personne hors horaires de travail », Hermione ne travaillant pas le mardi). Le
   créneau passe **Couvert · Hermione Granger**. Le compteur d'heures d'Hermione augmente.

6. Cliquez de nouveau sur **Ajouter une vacation**. Choisissez encore **Hermione Granger**, le
   même jour, sur des heures qui **chevauchent** la vacation de l'étape 5. Cliquez sur
   **Ajouter**.

   ✔ **Résultat attendu** : la vacation est refusée ; le message cite la vacation qui gêne.

7. Cliquez sur **Ajouter une vacation**. Choisissez une personne sur un site qui n'est **pas**
   le sien : par exemple **Harry Potter**, rattaché aux salles, au **Gymnase les Sablons**, un
   matin. Cliquez sur **Ajouter**.

   ✔ **Résultat attendu** : la vacation est enregistrée avec un **avertissement** (bandeau
   orange : « personne non rattachée au site, hors horaires de travail »).

8. Cliquez sur **Ajouter une vacation**. Choisissez une personne, un site, une date et des
   heures. Cochez **Répéter chaque semaine, le même jour**, saisissez dans **Jusqu'au (inclus)**
   une date un mois plus tard et cochez **Sauter les vacances scolaires**. Cliquez sur
   **Ajouter**.

   ✔ **Résultat attendu** : une vacation par semaine, chacune modifiable.

9. Dans le planning, cliquez sur l'une des vacations de cette série.

   ✔ **Résultat attendu** : la page de la vacation propose **Supprimer cette vacation** et
   **Supprimer celle-ci et les suivantes**, qui arrête la série.

## C. Gérer une absence

> **Vous êtes** Karim Benali, agent (Service des sports). Fenêtre du back-office.

10. Le petit bouton au calendrier barré, qui apparaît au survol d'une case du planning, pose une
    absence un jour travaillé. Le mardi de l'étape 5 est un jour de repos d'Hermione Granger :
    la case ne le propose pas. Passez par sa fiche : cliquez sur le bouton **Personnes**, puis
    sur **Hermione Granger** et, dans la section **Absences**, sur **Ajouter une absence**.

    ✔ **Résultat attendu** : la page **Ajouter une absence · Hermione Granger** s'ouvre.

11. Dans **Motif**, choisissez la maladie. Dans **Du**, saisissez le jour de la vacation de
    l'étape 5 (**Au (inclus)** peut rester vide : c'est le même jour). Laissez **Journée(s) entière(s)** coché, puis cliquez sur
    **Ajouter**. Revenez au planning de service, sur la semaine de ce jour.

    ✔ **Résultat attendu** : le message « Absence enregistrée : Maladie, … · journée entière.
    1 vacation sur la période ne compte plus dans la couverture : les créneaux concernés sont
    remis en affectation. » s'affiche. Au planning, la case du mardi porte « Maladie · Toute
    la journée » au-dessus de la vacation (elle reste grise, c'est un jour de repos ; un jour
    travaillé, elle serait hachurée et marquée « Absent »). Le créneau de l'étape 5 redevient
    **À couvrir**.

    En cas d'erreur de saisie, cliquez sur la mention de l'absence dans la case : la page
    **Modifier l'absence** permet de la corriger (**Enregistrer**) ou de la retirer
    (**Supprimer cette absence**). Ne la supprimez pas ici : la suite du scénario s'en sert.

## D. Affecter et traiter les propositions

> **Vous êtes** Karim Benali, agent (Service des sports). Fenêtre du back-office.

12. Vérifiez que la période et le site affichés sont ceux que vous voulez traiter, puis cliquez
    sur le bouton **Affecter**. Dans la fenêtre de confirmation, cliquez sur **Confirmer**.

    ✔ **Résultat attendu** : un message résume le calcul (« Créneaux traités : … ») : affectés,
    proposés, propositions conservées, sans personne disponible. Le Gymnase les Sablons n'étant
    pas en affectation automatique, une personne y est **proposée** (Albus Dumbledore) ; si la
    proposition existait déjà, le message la compte comme « conservée ».

13. Cliquez sur l'onglet **Propositions**.

    ✔ **Résultat attendu** : une ligne par créneau, avec la **Personne proposée** et les
    **Autres candidats**. L'onglet liste toutes les propositions en attente, pas seulement
    celles de la semaine affichée. Sur les sites sportifs du jeu de démonstration, seul Albus
    Dumbledore est disponible : la colonne indique « Aucun autre candidat ».

14. Sur une première ligne, cliquez sur la coche, en bout de ligne, pour valider la proposition.

    ✔ **Résultat attendu** : dans l'onglet **Planning** (semaine du créneau), le créneau
    apparaît avec un signet vert dans la case de la personne, et la ligne **À couvrir** le
    marque « Couvert · … (épinglé) ».

15. Sur une deuxième ligne, cliquez sur l'icône de la personne barrée pour écarter la
    proposition.

    ✔ **Résultat attendu** : la personne écartée n'est plus proposée sur ce créneau.

## E. Épingler une personne sur un créneau

> **Vous êtes** Karim Benali, agent (Service des sports). Fenêtre du back-office.

16. Ouvrez la réservation d'un créneau : dans l'onglet **À couvrir** ou **Propositions**,
    cliquez sur le titre de la réservation (par exemple « Entraînement seniors masculins »).

    ✔ **Résultat attendu** : dans la section **Événement**, chaque séance à venir de la liste
    des créneaux montre qui est de service : « À couvrir », « Proposé : … » ou le nom de la
    personne.

17. Sur la séance voulue, cliquez sur la silhouette suivie d'un « + » (**Personne de service**).
    Dans la fenêtre, choisissez une **Personne**, puis cliquez sur **Enregistrer**.

    ✔ **Résultat attendu** : le nom de la personne s'affiche sur la séance, marqué d'un signet ;
    dans le planning de service, le créneau est **Couvert · … (épinglé)**. Si la personne n'est
    pas rattachée au site ou hors de ses horaires, un bandeau orange le signale.

18. Recommencez sur la séance du jour de l'absence posée à l'étape 11, en choisissant la
    personne absente (Hermione Granger).

    ✔ **Résultat attendu** : l'épinglage est refusé, et le message en donne la raison
    (« Impossible d'affecter Hermione Granger sur le créneau du … : personne absente. »).

## F. La fiche d'une personne et l'impression

> **Vous êtes** Karim Benali, agent (Service des sports). Fenêtre du back-office.

19. Dans le menu de gauche, cliquez sur **Personnel de service**, puis sur le bouton
    **Personnes**. Cliquez sur le nom d'une personne qui a une adresse de courriel, par exemple
    **Hermione Granger**.

    ✔ **Résultat attendu** : sa fiche, avec les sections **Identité**, **Contrat et temps de
    travail** (contrat, horaires), **Sites d'intervention**, **Calendrier (ICS)** (repliée) et
    **Absences**.

20. Cliquez sur le titre **Calendrier (ICS)** pour déplier la section, puis sur **Générer le
    lien ICS**.

    ✔ **Résultat attendu** : une adresse personnelle est créée, à coller dans l'agenda de la
    personne.

21. Ouvrez le menu « ⋯ » de la fiche et choisissez **Envoyer son planning de la semaine**.

    ✔ **Résultat attendu** : un message vert confirme l'envoi ; le courriel et son PDF
    apparaissent dans la console du serveur.

22. Revenez au planning de service (**Personnel de service** dans le menu de gauche). Cliquez
    sur **Imprimer**, puis sur **Semaine en PDF (A4, une page par site)**.

    ✔ **Résultat attendu** : un PDF avec une page par site ; les créneaux à couvrir y sont
    hachurés.

23. En bas à gauche, cliquez sur le nom **Karim Benali**, puis sur **Déconnexion**.

## G. Sophie Martin, pour les salles

> **Vous êtes** Sophie Martin, agent (rôle Gestionnaire, secteur Salles). Fenêtre du
> back-office, compte `sophie.martin@exemple.fr`.

24. Connectez-vous avec le compte de Sophie. Dans le menu de gauche, cliquez sur **Personnel de
    service**.

    ✔ **Résultat attendu** : elle ne voit que les sites des salles. Le site Maison Blanche est
    en affectation automatique (« 1 site en affectation automatique ») : les créneaux acceptés
    y sont affectés d'office.

25. Cliquez sur l'onglet **Propositions**. Sur une ligne dont la colonne **Autres candidats**
    propose une liste (par exemple un créneau de la Salle Gabriel Péri), choisissez quelqu'un
    dans la liste **— autre candidat —**, puis cliquez sur la coche en bout de ligne.

    ✔ **Résultat attendu** : c'est le candidat choisi, et non la personne proposée, qui est
    affecté au créneau.

26. Déconnectez-vous : cliquez sur **Sophie Martin** en bas à gauche, puis sur **Déconnexion**.

## H. Les alertes du tableau de bord

> **Vous êtes** Karim Benali, agent (Service des sports). Fenêtre du back-office, compte
> `karim.benali@exemple.fr`.

27. Connectez-vous avec le compte de Karim. Sur le **Tableau de bord**, lisez le bloc
    **Alertes**.

    ✔ **Résultat attendu** : parmi les alertes, deux compteurs : celui des créneaux réservés
    sans personne de service dans les 7 jours et celui des propositions d'affectation du
    personnel à valider.

## Ce qu'il faut retenir

- Une vacation couvre un **site entier**.
- Seuls les créneaux des dossiers acceptés, signés ou confirmés sont à couvrir.
- Une personne est disponible si elle est en service, rattachée au site, sous contrat, en poste
  d'après ses horaires, non absente et pas déjà ailleurs.
- Les candidats sont classés par site principal, puis par charge de la semaine.
- Une personne absente ne couvre rien.
