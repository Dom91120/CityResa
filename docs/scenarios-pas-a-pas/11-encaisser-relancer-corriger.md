# Scénario 11 — Communication : encaisser, relancer, corriger

**Ce que l'on va faire** — La régie fait le point sur les factures : on parcourt la liste, on
encaisse en deux fois, on corrige par un avoir, on émet une facture libre, on renvoie une
facture, on lance les relances et on exporte le journal.

**Durée** — 20 minutes.

**Comptes** — Sophie Martin. Pour la dernière partie, Hélène Petit, régisseuse du jeu de
démonstration (rôle **Financier**, sans secteur, `helene.petit@exemple.fr`).

**Avant de commencer** — Les scénarios 2 et 3 ont été joués : la partie B s'appuie sur le
dossier annulé au scénario 3 et sur la chaise manquante du scénario 2. Gardez la console du
serveur visible : les courriels s'y affichent. Le mot de passe commun des comptes de
démonstration est dans le `README.md`.

## A. Parcourir et encaisser

> **Vous êtes** Sophie Martin, agent (rôle Gestionnaire, ici pour la Communication). Fenêtre du
> back-office, compte `sophie.martin@exemple.fr`.

1. Connectez-vous au back-office (`http://localhost:3000`). Dans le menu de gauche, cliquez sur
   **Paiements**. Cliquez tour à tour sur les onglets **À payer**, **En retard** et
   **Payées**.

   ✔ **Résultat attendu** : des factures d'acompte et de solde numérotées F26…, des cautions
   numérotées C26… (les frais d'annulation et les avoirs, numérotés A26…, n'apparaissent
   qu'après une annulation : scénario 3 et partie C). Les associations de la commune n'en ont
   que pour leurs événements facturés (le tournoi de l'ASCB), pas pour leurs créneaux mis à
   disposition ; les services de la Ville n'en ont aucune. Sur un jeu de démonstration chargé
   le jour même, l'onglet **En retard** est vide : « Aucune échéance dépassée : tout est à
   jour. » ; les premières échéances tombent quelques jours après le chargement.

2. Dans l'onglet **À payer**, ouvrez une facture. En haut à droite, cliquez sur **Enregistrer un
   paiement**.

   ✔ **Résultat attendu** : une fenêtre s'ouvre ; le **Montant (€)** est pré-rempli avec le
   reste dû.

3. Remplacez le **Montant (€)** par une somme inférieure au reste dû, laissez la **Date du
   règlement** à aujourd'hui, choisissez un **Mode**, saisissez une **Référence**, puis cliquez
   sur **Enregistrer**.

   ✔ **Résultat attendu** : le règlement **partiel** figure dans le bloc **Paiements** ; le
   **Reste dû** est mis à jour ; la facture reste **À payer**.

4. Sur cette facture en partie réglée, ouvrez le menu « … » et cliquez sur **Annuler par un
   avoir**. Lisez la fenêtre, puis fermez-la **sans** valider.

   ✔ **Résultat attendu** : la fenêtre annonce un avoir du montant de la facture et précise que
   la somme déjà réglée restera **À rembourser**. Le **Motif de l'annulation** est obligatoire.
   Rien n'est modifié tant que vous ne cliquez pas sur **Émettre l'avoir**.

5. Cliquez de nouveau sur **Enregistrer un paiement** et tentez de saisir une **Date du
   règlement** future.

   ✔ **Résultat attendu** : refus. Le navigateur n'accepte pas de date postérieure à
   aujourd'hui et rien n'est enregistré.

6. Remettez la date à aujourd'hui, laissez le **Montant (€)** proposé (le reste), choisissez un
   **Mode**, puis cliquez sur **Enregistrer**.

   ✔ **Résultat attendu** : le total est atteint, la facture passe **Payée** (message
   « facture soldée »). S'il s'agit de l'acompte d'un dossier signé, le dossier passe
   **Confirmée** et l'usager en est prévenu.

## B. Corriger : l'avoir et la facture libre

7. Revenez à **Paiements** et retrouvez la facture d'acompte du dossier annulé au scénario 3
   (débiteur Atelier Numérique SAS) ; la recherche accepte le numéro du dossier ou le nom du
   débiteur. Ouvrez-la et ouvrez le menu « … ».

   ✔ **Résultat attendu** : la facture est **Payée** ; le menu propose **Annuler par un
   avoir**.

   Cliquez sur **Annuler par un avoir**, saisissez le motif `Réservation annulée, acompte
   rendu`, puis cliquez sur **Émettre l'avoir**.

   ✔ **Résultat attendu** : la fiche de l'avoir s'ouvre (numéro A26…), au statut **À
   rembourser** pour le montant de l'acompte ; elle cite la facture annulée et le motif. Dans
   la console, le courriel « Facture F26… annulée · avoir A26… », PDF joint. La facture
   d'origine est **Annulée** et renvoie à l'avoir. Cliquez sur **Marquer remboursé** et
   confirmez : l'avoir passe **Remboursée**.

   Un avoir peut aussi rendre une somme hors de toute facture : c'est l'avoir libre.

8. Revenez à **Paiements** et cliquez sur **Facture libre**, en haut à droite. Dans
   **Organisation**, choisissez Atelier Numérique SAS ; dans **Type**, choisissez **Avoir**.
   Saisissez un **Libellé** (par exemple `Trop-perçu sur location de matériel`) et un **Montant
   TTC (€)**, puis cliquez sur **Émettre la facture**.

   ✔ **Résultat attendu** : la fiche de l'avoir s'ouvre (message « Avoir A26… émis : il reste
   à rembourser l'usager. »), au statut **À rembourser**, sans échéance ni bouton
   d'encaissement. Il est listé dans **Paiements** (onglet **À rembourser**), avec le type
   **Avoir** et la mention « Facture libre », rattaché à l'organisation ; la carte **À
   encaisser** n'a pas bougé. Le bouton **Marquer remboursé** le fera passer à
   **Remboursée** une fois la somme rendue.

9. Cliquez de nouveau sur **Facture libre**. Dans **Organisation**, choisissez Martine Dupont.
   Laissez le **Type** sur **Solde**, saisissez le **Libellé** `Chaise manquante` et un
   **Montant TTC (€)**, laissez activé **Envoyer la facture par courriel à l'organisation
   (PDF joint)**, puis cliquez sur **Émettre la facture**.

   ✔ **Résultat attendu** : une facture hors dossier est créée. Dans la console, le courriel
   d'envoi à l'usager.

## C. Renvoyer, relancer, exporter

10. Ouvrez une facture qui n'est pas annulée. Ouvrez le menu « … », cliquez sur **Renvoyer à
    l'usager** et confirmez.

    ✔ **Résultat attendu** : dans la console, le courriel adressé à l'usager, avec le PDF de la
    facture en pièce jointe.

11. Lancez les relances. Dans un second terminal, à la racine du projet, exécutez :
    `pnpm tsx scripts/executer-tache.ts relances_paiement`. L'administrateur peut faire la même
    chose depuis l'écran : rubrique **ADMINISTRATION** › **Tâches planifiées**, ligne
    **Relances des factures échues**, bouton **Exécuter**.

    ✔ **Résultat attendu** : les factures échues sont relancées. L'usager auteur du dossier
    reçoit une notification sur le portail ; une même facture n'est pas relancée plus d'une
    fois par semaine. Sur un jeu de démonstration chargé le jour même, aucune échéance n'est
    dépassée : la tâche répond « 0 relance(s) de paiement ».

12. Revenez à **Paiements**. Réglez l'onglet et les filtres sur les factures voulues, puis
    cliquez sur **Export CSV**, en haut à droite.

    ✔ **Résultat attendu** : un fichier est téléchargé : c'est le journal pour la comptabilité.
    Il reprend la sélection affichée.

13. Déconnectez-vous : cliquez sur **Sophie Martin** en bas à gauche, puis sur **Déconnexion**.

## D. Le regard du Financier

> **Vous êtes** Hélène Petit, agent (rôle Financier), sans secteur ni service. Fenêtre du
> back-office, compte `helene.petit@exemple.fr`.

14. Connectez-vous avec le compte Financier et parcourez l'application : **Paiements**, puis
    **Réservations**, **Planning**, **Usagers**, **Subventions**.

    ✔ **Résultat attendu** : écriture et suppression sur **Paiements** (elle enregistre un
    paiement, émet une facture libre, annule une facture sans règlement : la facture reste
    visible, marquée **Annulée**) ; lecture partout ailleurs, sans bouton de création ni de
    décision.

15. Déconnectez-vous.

## Ce qu'il faut retenir

- Une facture reçoit plusieurs règlements ; elle passe **Payée** quand leur total atteint son
  montant.
- Une facture qui porte un règlement ne s'annule pas : on émet un **avoir**.
- La facture libre sert aux cas qui n'ont pas de dossier (matériel manquant, régularisation).
- Les relances partent seules chaque jour ; on peut les lancer à la main.
- **Écart E9, traité** : la facture d'un dossier se traite dans le service auquel il est
  confié ; un agent sans service (régie, finances) encaisse pour tous. Le scénario 15 le
  vérifie.
