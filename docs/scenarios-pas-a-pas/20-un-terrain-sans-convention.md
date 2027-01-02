# Scénario 20 — Un terrain sans convention (parcours réduit)

**Ce que l'on va faire** — Le terrain multisport se réserve à l'heure, pour une partie entre
voisins ou une initiation. La Ville n'y fait pas signer de convention et n'y demande pas de
complément : ses demandes suivent le circuit « Terrain multisport · réservation simple », dont
le **parcours est réduit**. On dépose deux demandes, l'une gratuite, l'autre payante, et l'on
voit ce que l'accord de l'agent produit dans chaque cas : une confirmation immédiate, ou
l'attente de l'acompte, sans signature.

**Durée** — 15 minutes.

**Comptes** — Martine Dupont et Hervé Morat (portail), Karim Benali (Service des sports),
Hélène Petit (régie). Le mot de passe commun des comptes de démonstration est dans le
`README.md`.

**Avant de commencer** — Deux fenêtres : celle du back-office (`http://localhost:3000`) et une
fenêtre de navigation privée pour le portail. Le jeu de démonstration doit contenir le circuit
« Terrain multisport · réservation simple » (rechargez-le au besoin).

## A. Deux demandes

> **Vous êtes** Martine Dupont, usager (particulier de la commune). Fenêtre de navigation
> privée, compte `martine.dupont@exemple.fr`.

1. Connectez-vous au portail. Cliquez sur **Espaces**, ouvrez le **Terrain multisport**, puis
   cliquez sur **Demander une réservation**.

2. Dans **1. Quand ?**, saisissez la **Date** d'un samedi dans **trois semaines**, l'**Heure de
   début** `10:00` et l'**Heure de fin** `12:00`. Dans **2. Votre événement**, saisissez
   `Tournoi entre voisins` dans **Objet de la réservation** et `20` dans **Nombre de
   participants prévus**.

   ✔ **Résultat attendu** : le **Devis estimatif** ne réclame rien : le terrain est gratuit pour
   Martine.

3. Dans **4. Récapitulatif**, cochez **J'ai lu et j'accepte le règlement et les conditions de
   réservation**, puis cliquez sur **Envoyer ma demande**.

   ✔ **Résultat attendu** : la page du dossier s'ouvre avec le message « Demande envoyée : vous
   recevrez une réponse par courriel. », au statut **À l'étude**. La frise n'a que trois
   étapes : **Demande**, **Confirmée**, **Terminée**. Il n'y a pas d'étape « Signature ».

> **Vous êtes** Hervé Morat, usager (Association de Badminton Châtillonnais, ABAC). Fenêtre de
> navigation privée, compte `herve.morat@exemple.fr`.

4. Déconnectez Martine et connectez-vous avec le compte d'Hervé. Sur la fiche du **Terrain
   multisport**, dans **Simulateur de tarif**, saisissez la **Date** du samedi **suivant**, le
   **Début** `14:00` et la **Fin** `16:00`, puis cliquez sur **Calculer**.

   ✔ **Résultat attendu** : 30 €, et sous le total « Acompte à l'acceptation : 9 €. » Le
   simulateur sait déjà que les demandes de cet espace n'ont pas de convention à signer. Sur la
   fiche d'un gymnase, la même estimation dirait « Acompte à la signature ».

   Refaites ensuite les étapes 1 à 3 avec ce même samedi, de `14:00` à `16:00`, et l'objet
   `Initiation au badminton en plein air`.

   ✔ **Résultat attendu** : le devis annonce 30 € (deux heures à 15 €), « dont acompte à
   l'acceptation » 9 €.
   Une fois la demande envoyée, la frise compte quatre étapes : **Demande**, **Acompte**,
   **Confirmée**, **Terminée**. Toujours pas de « Signature ». Dans **Montants**, sous le
   total, la mention est « dont acompte à l'acceptation ».

## B. L'accord, sans signature

> **Vous êtes** Karim Benali, agent instructeur du Service des sports. Fenêtre du back-office,
> compte `karim.benali@exemple.fr`.

5. Connectez-vous. Dans le menu de gauche, cliquez sur **Réservations**, puis sur l'onglet **À
   traiter**. Sur le dossier de Martine (« Tournoi entre voisins »), cliquez sur **Répondre**.

   ✔ **Résultat attendu** : la carte **Une décision est attendue** s'affiche. Plus bas, la carte
   **Circuit** indique « Terrain multisport · réservation simple · v1 », le dossier confié au
   Service des sports, et « Ce circuit n'impose aucun contrôle à ce dossier. »

6. Dans la carte de décision, sous les boutons **Approuver** et **Décliner**, cherchez le lien
   **J'ai besoin d'informations**.

   ✔ **Résultat attendu** : le lien n'y est pas. À sa place, la carte indique « Une question
   avant de décider ? Écrivez à l'usager dans le fil de discussion : ce circuit ne prévoit pas
   de demande de complément. » Pour poser une question, on écrit dans le **Fil de discussion**,
   sans changer le statut. Sur un dossier d'un gymnase, qui suit le circuit « Équipements
   sportifs », le lien est présent.

7. Cliquez sur **Approuver**, puis de nouveau sur **Approuver** dans le panneau qui s'ouvre.

   ✔ **Résultat attendu** : « Dossier R… : Confirmée. L'espace est réservé ; l'usager est
   prévenu. » La carte devient **Réservation confirmée**. Le dossier n'est pas passé par « À
   signer » : ce circuit ne fait pas signer de convention.

8. Revenez à **Réservations**, onglet **À traiter**, ouvrez le dossier d'Hervé (« Initiation au
   badminton en plein air ») et approuvez-le de la même façon.

   ✔ **Résultat attendu** : « Dossier R… : Paiement attendu. Le règlement de l'usager confirmera
   la réservation. » La carte s'intitule **En attente de l'acompte** et indique « Demande
   acceptée : le circuit de ce dossier ne fait pas signer de convention. Acompte attendu : 9 € ·
   facture F… À payer. » Dans l'**Historique**, la ligne « Acceptée » précise « Sans convention à
   signer : paiement attendu. » La section **Montants** indique « dont acompte à
   l'acceptation ». La section du bas s'intitule **Convention** : la convention éditée s'y lit,
   et la ligne **Signature** indique « Non prévue : le circuit de ce dossier ne fait pas signer
   de convention. »

9. Dans le menu de gauche, cliquez sur **Réservations**, puis sur l'onglet **Paiement attendu**.
   Survolez la pastille du dossier d'Hervé.

   ✔ **Résultat attendu** : le dossier figure dans l'onglet avec la pastille **Paiement
   attendu**. Au survol : « Demande acceptée : le règlement de l'acompte (ou de la totalité)
   confirmera le dossier. » Pour un dossier d'un autre circuit, la même pastille dit
   « Convention signée ».

## C. Le règlement confirme

> **Vous êtes** Hervé Morat. Fenêtre de navigation privée.

10. Cliquez sur **Mes réservations**, puis ouvrez le dossier de l'initiation.

    ✔ **Résultat attendu** : le statut est **À régler**. La phrase **Prochaine étape** indique
    « Votre demande est acceptée : votre réservation sera confirmée à réception de l'acompte. »
    Aucune convention n'est à signer.

> **Vous êtes** Hélène Petit, régisseuse (rôle Financier). Fenêtre du back-office, compte
> `helene.petit@exemple.fr`.

11. Déconnectez Karim et connectez-vous avec le compte d'Hélène. Dans le menu de gauche, cliquez
    sur **Paiements** et ouvrez la facture d'acompte du dossier d'Hervé.

12. Cliquez sur **Enregistrer un paiement**. Laissez le **Montant (€)** proposé, choisissez un
    **Mode**, puis cliquez sur **Enregistrer**.

    ✔ **Résultat attendu** : la facture passe à **Payée**. Le dossier d'Hervé passe à
    **Confirmée** tout seul.

## Ce qu'il faut retenir

- Un circuit peut retirer de son parcours les statuts « Signée » et « Complément demandé », et
  eux seuls. Les autres statuts figurent dans tout parcours.
- Sans signature, l'accord confirme le dossier. S'il y a un acompte, le dossier attend son
  règlement (« Paiement attendu ») ; l'agent peut aussi le confirmer sans attendre, par le
  bouton **Confirmer** de la carte.
- Pour ces dossiers, la frise, les textes et les courriels ne parlent plus de signature.
- Les dossiers des autres circuits gardent le cycle complet, avec convention à signer.
