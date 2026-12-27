# Scénario 1 — Tour d'horizon : qui voit quoi

**Ce que l'on va faire** — Avant de traiter quoi que ce soit, on se connecte tour à tour avec six
comptes et l'on regarde les mêmes données avec les yeux de chacun : deux agents, un élu,
l'administrateur et deux usagers. Rien n'est modifié.

**Durée** — 15 minutes.

**Comptes** — Sophie Martin, Karim Benali, Pierre Durand, l'administrateur, Martine Dupont,
Sandra Da Silva.

**Avant de commencer** — Le portail est ouvert. Gardez deux fenêtres : une fenêtre normale pour
le back-office, une fenêtre de navigation privée pour le portail.

## A. Sophie Martin, gestionnaire du secteur Salles

> **Vous êtes** Sophie Martin, agent (rôle Gestionnaire). Fenêtre du back-office, compte
> `sophie.martin@exemple.fr`.

1. Ouvrez `http://localhost:3000`. Sur la page de connexion, saisissez l'**Adresse de courriel**
   et le **Mot de passe**, puis cliquez sur **Se connecter**.

   ✔ **Résultat attendu** : vous arrivez sur le **Tableau de bord**. Le menu de gauche va de
   **Tableau de bord** à **Statistiques** ; la rubrique **ADMINISTRATION** ne contient que ce que
   son rôle peut lire, c'est-à-dire la seule entrée **Processus et circuits**, sans
   **Paramètres** ni **Comptes**.

2. Lisez le tableau de bord : le bloc **À traiter**, le bloc **Alertes**, le bloc **Les 7
   prochains jours**.

   ✔ **Résultat attendu** : dans le bloc **À traiter**, toutes les demandes concernent des
   **salles** ; aucun gymnase, aucun stade. Les blocs **Occupation des espaces** et **Les 7
   prochains jours**, eux, montrent l'activité de toute la Ville : des équipements
   sportifs (Gymnase les Sablons, Stade Guy Môquet) y figurent à côté des salles.

3. Dans le menu de gauche, cliquez sur **Espaces**.

   ✔ **Résultat attendu** : huit espaces, tous des salles. Aucun équipement sportif n'est listé.

4. Dans le menu de gauche, cliquez sur **Mon équipe**.

   ✔ **Résultat attendu** : cinq personnes. Les agents du secteur Salles (Sophie elle-même,
   Nadia Lefèvre, Camille Roche) et les agents transversaux (Pierre Durand, Hélène Petit). La
   colonne **Service** indique « Vie associative » et « Communication » pour Sophie,
   « Communication » pour Nadia et Camille, un tiret pour Pierre et Hélène. Karim Benali, du
   secteur Sports, n'y figure pas.

5. En bas à gauche, cliquez sur le nom **Sophie Martin**, puis sur **Déconnexion**.

## B. Karim Benali, agent du secteur Sports

> **Vous êtes** Karim Benali, agent (rôle Agent instructeur). Fenêtre du back-office, compte
> `karim.benali@exemple.fr`.

6. Connectez-vous comme à l'étape 1, avec le compte de Karim.

   ✔ **Résultat attendu** : le bloc **À traiter** du tableau de bord ne cite que des
   **équipements sportifs** (les blocs **Occupation des espaces** et **Les 7 prochains jours**
   restent ceux de toute la Ville). Le menu de gauche n'a pas d'entrée **Mon équipe**, ni de
   rubrique **ADMINISTRATION**.

7. Dans le menu de gauche, cliquez sur **Réservations**. Parcourez la liste.

   ✔ **Résultat attendu** : aucun dossier d'une salle ; le dossier R260016 (Salle de la Folie
   Desmares) n'y est pas.

8. Dans la barre d'adresse, ouvrez `http://localhost:3000/reservations/16`.

   ✔ **Résultat attendu** : vous êtes ramené à la liste des réservations, avec le message « Ce
   dossier ne relève pas des espaces dont vous avez la charge. »

9. Dans le menu de gauche, cliquez sur **Subventions**. Ouvrez un dossier d'**Around dance**,
   puis revenez à la liste et ouvrez celui du **Tennis de Table Municipal de Châtillon - TTMC**.

   ✔ **Résultat attendu** : sur le dossier d'Around dance (association non sportive, instruite
   par la Vie associative), aucun bouton d'instruction. Sur celui du TTMC (association
   sportive, instruite par le Service des sports), les boutons d'instruction sont proposés.

10. Déconnectez-vous : cliquez sur **Karim Benali** en bas à gauche, puis sur **Déconnexion**.

## C. Pierre Durand, élu

> **Vous êtes** Pierre Durand, élu (rôle Élu). Fenêtre du back-office, compte
> `pierre.durand@exemple.fr`.

11. Connectez-vous avec le compte de Pierre.

    ✔ **Résultat attendu** : le tableau de bord est complet, salles et équipements sportifs
    confondus. Dans la barre du haut, le lien **+ Nouvelle réservation** n'est pas proposé.

12. Dans le bloc **À traiter** du tableau de bord, cliquez sur l'intitulé d'une demande.

    ✔ **Résultat attendu** : la fiche du dossier s'ouvre et se lit en entier. Aucun bouton
    **Approuver** ni **Décliner**.

13. Déconnectez-vous.

## D. L'administrateur

> **Vous êtes** l'administrateur. Fenêtre du back-office, compte affiché par `pnpm db:init`.

14. Connectez-vous avec le compte administrateur.

    ✔ **Résultat attendu** : le menu de gauche a une rubrique **ADMINISTRATION** complète, de
    **Paramètres** à **Sauvegardes**.

15. Dans la rubrique **ADMINISTRATION**, cliquez sur **Comptes**.

    ✔ **Résultat attendu** : les sept comptes du back-office, avec les colonnes **Rôle**,
    **Secteur**, **Service**, **Espaces gérés**, **Contact**, **Sécurité** et **Connexion**.

16. Cliquez sur le nom **Sophie Martin**.

    ✔ **Résultat attendu** : la fiche de son compte. Dans la section **Compte**, la ligne
    **Services** porte deux pastilles, « Vie associative (responsable) » et « Communication
    (membre) ». La section **Droits** donne, domaine par domaine, le niveau de son rôle.

17. Dans la rubrique **ADMINISTRATION**, cliquez sur **Rôles & permissions**.

    ✔ **Résultat attendu** : un tableau avec une ligne par rôle et une colonne par domaine. Les
    rôles **Administrateur** et **Usager** sont figés ; pour les autres, chaque case propose
    **Aucun**, **Lecture**, **Écriture** ou **Suppression**.

18. Déconnectez-vous.

## E. Martine Dupont, particulier

> **Vous êtes** Martine Dupont, usager (particulier de la commune). Fenêtre de navigation
> privée, compte `martine.dupont@exemple.fr`.

19. Dans la fenêtre privée, ouvrez `http://localhost:3000/portail`, cliquez sur **Se connecter**
    et connectez-vous avec le compte de Martine.

    ✔ **Résultat attendu** : vous arrivez sur **Mes réservations**. La barre du haut propose
    **Espaces**, **Mes réservations**, **Mes vœux** et **Mes messages**. Il n'y a pas de **Mes
    subventions** : cette entrée est réservée aux associations.

20. En haut à droite, cliquez sur le prénom **Martine**, puis sur **Déconnexion**.

## F. Sandra Da Silva, association

> **Vous êtes** Sandra Da Silva, usager (association Around dance). Fenêtre de navigation
> privée, compte `sandra.da-silva@exemple.fr`.

21. Dans la fenêtre privée, connectez-vous avec le compte de Sandra.

    ✔ **Résultat attendu** : la barre du haut propose en plus **Mes subventions**.

22. En haut à droite, cliquez sur le prénom **Sandra**, puis sur **Mon organisation**.

    ✔ **Résultat attendu** : la fiche d'Around dance, avec sa situation (validation, profil
    tarifaire), ses membres, ses documents, ses coordonnées et son président.

23. Déconnectez-vous.

## Ce qu'il faut retenir

- Le **rôle** fixe ce que l'on peut faire par domaine (lecture, écriture, suppression) ; le
  **secteur** (Salles ou Sports) et les **espaces rattachés** fixent sur quoi.
- Un agent sans secteur (élu, administrateur) voit tout.
- Chaque dossier est confié à un **service**, et seul ce service le décide. Sophie appartient
  aux deux services des salles : elle décide donc sur toutes les salles. Le scénario 15 la retire
  de la Communication pour voir la séparation.
