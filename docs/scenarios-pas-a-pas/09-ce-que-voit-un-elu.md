# Scénario 9 — Ce que voit et fait un élu

**Ce que l'on va faire** — Pierre Durand, adjoint au maire, prépare une commission. On parcourt
l'application avec son compte pour voir ce qu'un élu lit, les deux seules choses qu'il fait
(donner un avis, répondre à un visa) et ce qu'il ne peut pas faire.

**Durée** — 10 minutes.

**Comptes** — Pierre Durand ; Sophie Martin pour la dernière vérification.

**Avant de commencer** — Une seule fenêtre suffit, celle du back-office. Le dossier R260008 du
jeu de démonstration (la demande de salle d'une association extérieure, confiée à la Vie
associative) attend déjà le visa de Pierre. Le mot de passe commun des comptes de démonstration est dans le `README.md`.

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
   d'occupation par espace, les recettes et la valeur des mises à disposition gratuites pour la
   période choisie.

3. En haut à droite, cliquez sur **Classeur Excel**.

   ✔ **Résultat attendu** : un classeur Excel est téléchargé, avec les mêmes chiffres.

4. Dans le menu de gauche, ouvrez tour à tour **Planning**, **Réservations**, **Usagers** et
   **Paiements**. Dans chacun, ouvrez une fiche.

   ✔ **Résultat attendu** : tout se lit ; aucun bouton de création, de décision ou de
   modification. Il ne reste que les exports, les PDF et, sur une fiche, le menu « … » avec des
   liens de lecture (convention, planning de l'espace, fiche de l'usager).

5. Dans le menu de gauche, cliquez sur **Valorisation**.

   ✔ **Résultat attendu** : le total des aides par association. Pierre a aussi le bouton
   **Figer l'exercice et déposer les attestations**, parce que le rôle Élu a l'écriture sur les
   subventions. Ne cliquez pas dessus et notez ce point « À revoir » dans la grille de suivi :
   ce geste revient au service.

## B. Agir : l'avis et le visa

6. Dans le menu de gauche, cliquez sur **Subventions**, puis sur l'onglet **Avis**. Ouvrez un
   dossier. Dans le bloc **Avis**, sous **Modifier mon avis** (le jeu de démonstration porte
   déjà un avis de Pierre sur S270001 ; sur un dossier sans avis, le bloc s'appelle **Donner mon
   avis**), choisissez un **Avis**, puis cliquez sur **Mettre à jour** (ou **Enregistrer mon
   avis**). Si vous avez joué le scénario 8 jusqu'au vote, l'onglet **Avis** est
   vide : ouvrez alors un dossier **Votée** de l'onglet **Toutes** et lisez son bloc **Avis**.

   ✔ **Résultat attendu** : l'avis est enregistré. Avec le visa, c'est la seule autre action
   de l'élu. Sur un dossier déjà voté, l'avis donné se lit mais ne se modifie plus.

7. Dans le menu de gauche, cliquez sur **Mes étapes**.

   ✔ **Résultat attendu** : dans l'onglet **Pour moi**, le dossier R260008 attend son visa.

8. Cliquez sur le dossier R260008 pour l'ouvrir.

   ✔ **Résultat attendu** : Pierre lit tout le dossier, sans bouton de décision : ni
   **Approuver**, ni **Décliner**. La carte **Circuit** lui propose seulement **Visa accordé**
   et **Visa refusé**, que la page **Mes étapes** présente sous forme de coche et de croix.

9. Revenez à **Mes étapes**. Sur la ligne du dossier, cliquez sur la croix **Visa refusé**. Dans la
   fenêtre qui s'ouvre, laissez le champ **Motif** vide et cliquez sur **Visa refusé**.

   ✔ **Résultat attendu** : le refus exige un motif : le navigateur réclame le champ et rien
   n'est enregistré.

10. Saisissez un **Motif**, puis validez avec **Visa refusé**.

    ✔ **Résultat attendu** : le message « Visa refusé · dossier R260008. » s'affiche et l'étape
    quitte la liste de Pierre.

11. Déconnectez-vous : cliquez sur **Pierre Durand** en bas à gauche, puis sur **Déconnexion**.

> **Vous êtes** Sophie Martin, agent (rôle Gestionnaire, Vie associative). Fenêtre du
> back-office, compte `sophie.martin@exemple.fr`.

12. Connectez-vous avec le compte de Sophie, qui avait demandé le visa. Dans **Réservations**,
    ouvrez le dossier R260008 et lisez la carte **Circuit**. Cliquez sur **Approuver**, puis validez avec
    **Approuver** au bas du panneau.

    ✔ **Résultat attendu** : la carte **Circuit** montre le visa refusé et le motif de Pierre.
    L'approbation reste retenue : le message « Acceptation impossible : « Visa de l'élu sur la
    gratuité » a été refusé. » s'affiche et le dossier reste **À traiter**. L'étape se
    redemande avec le bouton **Redemander**, une fois le dossier corrigé.

13. Déconnectez-vous.

## Ce qu'il faut retenir

- Un élu lit tout, partout ; il ne crée, ne décide et ne modifie rien.
- Ses deux seules actions sont l'**avis** sur une subvention et le **visa** demandé par un
  circuit.
- **Écart E3, traité en partie** : le module Processus et circuits permet de soumettre une
  acceptation, un refus, une annulation ou une réquisition à un avis ou à un visa d'élu. Le jeu
  de démonstration le fait pour la gratuité accordée à la main (scénario 4) et pour la
  réquisition du créneau d'une association (scénario 7). L'attribution des créneaux d'une
  campagne est visée par l'élu au scénario 5.
- Notez les autres décisions où vous attendriez un élu : dérogation au délai, refus,
  annulation. Vous pouvez ajouter l'étape vous-même au scénario 14.
