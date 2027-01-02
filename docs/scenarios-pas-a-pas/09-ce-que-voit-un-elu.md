# Scénario 9 — Ce que voit et fait un élu

**Ce que l'on va faire** — Pierre Durand, adjoint au maire, prépare une commission. On parcourt
l'application avec son compte pour voir ce qu'un élu lit, la seule chose qu'il fait
(répondre à un visa qu'un circuit lui adresse) et ce qu'il ne peut pas faire.

**Durée** — 10 minutes.

**Comptes** — Pierre Durand.

**Avant de commencer** — Une seule fenêtre suffit, celle du back-office. Le mot de passe commun des comptes de démonstration est dans le `README.md`.

## A. Lire : tableau de bord, statistiques, listes

> **Vous êtes** Pierre Durand, élu (rôle Élu). Fenêtre du back-office, compte
> `pierre.durand@exemple.fr`.

1. Ouvrez `http://localhost:3000` et connectez-vous avec le compte de Pierre. Lisez le
   **Tableau de bord**.

   ✔ **Résultat attendu** : les indicateurs, le bloc **Alertes** et le bloc **À traiter**
   portent sur toute la Ville, salles et équipements sportifs confondus.

2. Dans le menu de gauche, cliquez sur **Statistiques**. Dans la liste **Période**, choisissez
   une autre période, par exemple **Cette année**.

   ✔ **Résultat attendu** : la page se recharge d'elle-même (le bouton **Appliquer** ne sert
   qu'aux **Bornes libres…**) et donne le volume de demandes, le taux d'acceptation, le taux
   d'occupation par espace et les recettes pour la période choisie.

3. En haut à droite, cliquez sur **Classeur Excel**.

   ✔ **Résultat attendu** : un classeur Excel est téléchargé, avec les mêmes chiffres.

4. Dans le menu de gauche, ouvrez tour à tour **Planning**, **Réservations**, **Usagers** et
   **Paiements**. Dans chacun, ouvrez une fiche.

   ✔ **Résultat attendu** : tout se lit ; aucun bouton de création, de décision ou de
   modification. Il ne reste que les exports, les PDF et, sur une fiche, le menu « … » avec des
   liens de lecture (convention, planning de l'espace, fiche de l'usager).

5. Dans le menu de gauche, cliquez sur **Valorisation**.

   ✔ **Résultat attendu** : le total des aides par association, en lecture. Pierre n'a pas
   le bouton **Figer l'exercice et déposer les attestations** : le rôle Élu n'a que la lecture
   sur les subventions, ce geste revient au service.

## B. Lire une subvention, répondre à un visa

6. Dans le menu de gauche, cliquez sur **Subventions**. Ouvrez un dossier **Versée** de
   l'onglet **Toutes** (S260001, par exemple), puis le dossier S270001 de l'onglet **Avis**.

   ✔ **Résultat attendu** : sur le premier, Pierre lit l'**Avis de la commission** (sens,
   séance, montant proposé, observations) et la **Délibération du conseil municipal** (séance,
   numéro, montant accordé). Sur le second, soumis à la commission, l'avis n'est pas encore
   reporté. Dans les deux cas aucun formulaire : « Vous consultez ce dossier en lecture
   seule. » Les élus se prononcent en commission et au conseil, pas dans l'application.

7. Dans le menu de gauche, cliquez sur **Mes contrôles**.

   ✔ **Résultat attendu** : l'onglet **Pour moi** indique « Rien ne vous attend ». Sur le jeu de
   démonstration, aucun circuit ne demande le visa de l'élu avant une acceptation. Un visa lui
   parvient quand un circuit le prévoit : la réquisition du créneau d'une association
   (scénario 7), l'attribution des créneaux d'une campagne (scénario 5). Il répond alors par
   **Visa accordé** ou **Visa refusé**, que cette page présente sous forme de coche et de
   croix ; le refus exige un motif.

8. Cliquez sur l'onglet **Tous les contrôles en attente**, puis sur le dossier R260006.

   ✔ **Résultat attendu** : Pierre voit le visa attendu d'une autre personne (un refus de
   location soumis à la responsable de la Communication) et lit tout le dossier, sans aucun
   bouton : ni **Approuver**, ni **Décliner**, ni réponse au visa.

9. Déconnectez-vous : cliquez sur **Pierre Durand** en bas à gauche, puis sur **Déconnexion**.

## Ce qu'il faut retenir

- Un élu lit tout, partout ; il ne crée, ne décide et ne modifie rien.
- Sa seule action est le **visa** qu'un circuit lui demande. Sur une subvention, il lit
  l'avis de la commission et la délibération, reportés par le service ; il n'y saisit rien.
- **Écart E3, traité en partie** : le module Processus et circuits permet de soumettre une
  acceptation, un refus, une annulation ou une réquisition à un avis ou à un visa d'élu. Le jeu
  de démonstration le fait pour la
  réquisition du créneau d'une association (scénario 7). L'attribution des créneaux d'une
  campagne est visée par l'élu au scénario 5.
- Notez les autres décisions où vous attendriez un élu : dérogation au délai, refus,
  annulation. Vous pouvez ajouter le contrôle vous-même au scénario 14.
