# Scénario 12 — Vie associative : la fin de l'année

**Ce que l'on va faire** — En fin d'année, la Vie associative chiffre ce que la Ville a
apporté à chaque association : les salles mises à disposition et les subventions. On contrôle
le calcul, on fige l'exercice, on remet les attestations, puis on sort l'annexe et les
statistiques.

**Durée** — 15 minutes.

**Comptes** — Sophie Martin, Sandra Da Silva.

**Avant de commencer** — Le portail est ouvert. Gardez deux fenêtres : une fenêtre normale pour
le back-office, une fenêtre de navigation privée pour le portail. Aucun autre scénario n'est requis. Le mot de passe commun des comptes de démonstration
est dans le `README.md`.

## A. Contrôler la valorisation

> **Vous êtes** Sophie Martin, agent (rôle Gestionnaire, responsable de la Vie associative).
> Fenêtre du back-office, compte `sophie.martin@exemple.fr`.

1. Connectez-vous au back-office (`http://localhost:3000`). Dans le menu de gauche, cliquez sur
   **Valorisation**. Vérifiez que la liste **Exercice** est sur l'exercice en cours.

   ✔ **Résultat attendu** : quatre compteurs, **Organisations aidées**, **Heures mises à
   disposition**, **Avantages en nature** et **Total des aides (avec subventions)** ; à côté de
   l'exercice, la pastille « Calcul en direct, exercice non figé ».

2. Sur la ligne d'une association, cliquez sur le lien « N dossiers » pour déplier le détail :
   par exemple « 2 dossiers » sur la ligne de l'Association sportive Châtillon Basket - ASCB.

   ✔ **Résultat attendu** : chaque dossier de l'association, avec son numéro, son espace, ses
   heures de l'exercice, sa valeur de référence et l'avantage qui en résulte (pour un
   événement facturé, la redevance due se retranche : le tournoi de fin de saison de l'ASCB,
   R260044, affiche « 10 h · 250 € − 158 € dus → 92 € » ; son entraînement du mardi, R260049,
   mis à disposition gratuitement, « 16 h · 400 € → 400 € » : le gymnase vaut 25 € de l'heure,
   sa **Valeur de référence** sur la fiche de l'espace).

3. Comparez ce détail avec les réservations de l'association (un clic sur un numéro ouvre le
   dossier). Sophie n'ouvre que les dossiers des salles : ceux des gymnases se lisent avec le
   compte de Karim Benali.

   ✔ **Résultat attendu** : la valorisation compte les heures réservées, que l'usager
   soit venu ou non : l'espace était mis à disposition. Seuls les créneaux de l'exercice sont comptés, et un créneau annulé ne l'est
   pas.

4. Au bout d'une ligne, cliquez sur l'icône d'attestation (**Attestation annuelle (PDF)**).

   ✔ **Résultat attendu** : l'attestation annuelle de l'organisation s'ouvre en aperçu PDF.
   Revenez ensuite à la page **Valorisation**.

## B. Figer l'exercice et remettre les attestations

5. En haut à droite, cliquez sur **Figer l'exercice et déposer les attestations**, puis
   confirmez.

   ✔ **Résultat attendu** : les montants sont arrêtés : la pastille indique « Montants arrêtés
   le … », et chaque ligne rappelle son montant (« figé : … »). Une attestation est déposée sur
   la fiche de chaque organisation. Le bouton est devenu **Refiger et rééditer les
   attestations**.

> **Vous êtes** Sandra Da Silva, usager (association Around dance). Fenêtre de navigation
> privée, compte `sandra.da-silva@exemple.fr`.

6. Dans la fenêtre privée, ouvrez `http://localhost:3000/portail`, cliquez sur **Se connecter**
   et connectez-vous avec le compte de Sandra. En haut à droite, cliquez sur le prénom
   **Sandra**, puis sur **Mon organisation**. Regardez la partie **Documents**.

   ✔ **Résultat attendu** : l'attestation de valorisation est dans ses documents.

## C. Un changement après coup

> **Vous êtes** Sophie Martin, agent (rôle Gestionnaire, responsable de la Vie associative).
> Fenêtre du back-office, compte `sophie.martin@exemple.fr`.

7. Dans la barre du haut, cliquez sur **+ Nouvelle réservation**. Choisissez une salle dans
   **Espace à réserver** : le formulaire se recharge (sinon, cliquez sur **Appliquer**). Dans
   **Demandeur**, liste **Usager (organisation ou particulier)**, choisissez Around dance. Dans
   **Créneau**, saisissez une date de l'exercice en cours et des heures et, si la date est
   trop proche, cochez **Passer outre le délai et l'horizon** ; dans **Événement**, saisissez un
   objet. Dans **Décision**, choisissez le **Statut initial** « Confirmée ». Vérifiez que le
   **Devis en direct** affiche « Aucune redevance » et un total **Gratuit**, puis cliquez sur
   **Créer la réservation**.

   ✔ **Résultat attendu** : le message « Réservation R… créée · Confirmée. » s'affiche : une
   réservation gratuite de plus existe pour Around dance.

8. Revenez à **Valorisation**.

   ✔ **Résultat attendu** : la ligne d'Around dance compte un dossier de plus et porte la
   pastille **écart** à côté de son montant figé ; en haut à droite, le bouton **Refiger et
   rééditer les attestations** met les montants et les attestations à jour.

## D. L'annexe et les statistiques

9. En haut à droite, cliquez sur **Annexe (CSV)**.

   ✔ **Résultat attendu** : un fichier est téléchargé : c'est l'annexe du compte
   administratif.

10. Dans le menu de gauche, cliquez sur **Statistiques**. Dans la liste **Période**, choisissez
    **Cette année**.

    ✔ **Résultat attendu** : la page se recharge d'elle-même et donne l'occupation par espace,
    les recettes et la valeur des mises à disposition sur l'année.

11. En haut à droite, cliquez sur **Classeur Excel**.

    ✔ **Résultat attendu** : un classeur Excel est téléchargé, avec les mêmes chiffres.

## E. Le seuil de convention

12. Revenez à **Valorisation** et regardez les deux premières lignes du tableau : l'Office
    Municipal d'Éducation Physique et Sportive - OMEPS, puis l'Association sportive Châtillon
    Basket - ASCB.

    ✔ **Résultat attendu** : l'OMEPS n'a aucune salle mise à disposition mais 158 000 € de
    **Subventions** : au-delà de 153 000 €, la colonne **Seuils** porte la pastille rouge
    **Comptes certifiés**. Dans la colonne **Organisation**, la pastille se lit **Association
    conventionnée** : l'office l'étant, il n'est pas signalé. Pour l'ASCB : 23 000 € dans la colonne **Subventions** (deux aides votées, 4 000 €
    et 19 000 €), 492 € d'**Avantage en nature**, soit 23 492 € de **Total des aides**. La colonne
    **Seuils** porte la pastille orange **Convention obligatoire**, et un bandeau en tête de page
    nomme l'association : ce sont les gymnases mis à disposition qui lui font franchir les
    23 000 €.

13. Dans le menu de gauche, cliquez sur **Tableau de bord** et regardez le bloc **Alertes**.

    ✔ **Résultat attendu** : l'alerte « 1 association dépasse 23 000 € d'aides sans convention » ;
    un clic dessus ramène à la Valorisation.

14. Dans le menu de gauche, cliquez sur **Usagers**, ouvrez la fiche de l'ASCB, puis cliquez sur
    **Modifier**. Cochez **Association conventionnée avec la Ville** et cliquez sur
    **Enregistrer**. Revenez à **Valorisation**, puis au **Tableau de bord**.

    ✔ **Résultat attendu** : le bandeau et l'alerte ont disparu. Sur la ligne de l'ASCB, la
    pastille **Convention obligatoire** est toujours là, en vert, dans la colonne **Seuils**, et dans la
    colonne **Organisation** la pastille « Association » est devenue **Association conventionnée**, cernée d'un liseré :
    l'obligation demeure, elle est remplie. Décochez ensuite la case pour
    remettre la démonstration dans son état de départ.

15. Déconnectez-vous : cliquez sur **Sophie Martin** en bas à gauche, puis sur **Déconnexion**.
    Dans la fenêtre privée, cliquez sur le prénom **Sandra**, puis sur **Déconnexion**.

## Ce qu'il faut retenir

- L'avantage en nature se calcule dossier par dossier : valeur de référence moins redevance,
  jamais négatif.
- Au-delà de 23 000 € d'aides, subventions et avantages en nature réunis, une convention est
  obligatoire.
- Les seuils ne valent que pour les associations et les entreprises : ni service de la Ville, ni
  autre collectivité, ni particulier. « Comptes certifiés » ne vaut que pour les associations.
- Au-delà de 153 000 € de subventions en numéraire, les comptes doivent être certifiés : les
  avantages en nature n'y entrent pas, et seules les subventions de la Ville sont comptées.
