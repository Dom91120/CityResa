# Scénario 18 — Payer une facture en ligne (PayFiP, simulateur)

**Ce que l'on va faire** — La Ville veut que les usagers règlent leurs factures par carte, sur
PayFiP, le service de paiement de la DGFiP. Avant de signer la convention avec la DGFiP, on
essaie le parcours sur le **simulateur** : un écran de CityRésa tient lieu de page de paiement,
rien n'est encaissé. On ouvre le service, on paie une facture depuis le portail, puis on regarde
ce que voit la régie.

**Durée** — 15 minutes.

**Comptes** — L'administrateur, Martine Dupont, Sophie Martin.

**Avant de commencer** — Le portail doit être ouvert : jouez ce scénario **avant le 17**, ou
rouvrez le portail. Gardez la **console** du serveur visible, les courriels s'y lisent.

## A. Ouvrir le paiement en ligne

> **Vous êtes** l'administrateur. Fenêtre du back-office, compte affiché par `pnpm db:init`.

1. Connectez-vous. Dans la rubrique **ADMINISTRATION** du menu de gauche, cliquez sur
   **Paramètres**, puis sur l'onglet **Paiement en ligne**.

   ✔ **Résultat attendu** : l'interrupteur **Paiement en ligne (PayFiP)** est désactivé ; le
   **Mode** est « Simulateur intégré (aucun appel à PayFiP) » ; en bas, les deux adresses que
   PayFiP appelle (notification, retour de l'usager). Si l'interrupteur est déjà activé (le
   réglage survit au rechargement de la démonstration), passez à l'étape 3.

2. Activez **Paiement en ligne (PayFiP)**, laissez le mode **Simulateur intégré** et cliquez
   sur **Enregistrer**.

   ✔ **Résultat attendu** : « Réglages « Paiement en ligne » enregistrés. » Un bandeau orange
   rappelle qu'en mode simulateur les factures passent « Payée » sans qu'aucune somme soit
   encaissée.

## B. Payer depuis le portail

> **Vous êtes** Martine Dupont, particulier. Fenêtre du portail (navigation privée), compte
> `martine.dupont@exemple.fr`.

3. Connectez-vous, cliquez sur **Mes réservations**, ouvrez le dossier **R260025** (« Repas de
   quartier des Pierrelais ») et descendez à la rubrique **Factures & caution**. Si le bouton
   de l'étape suivante manque, attendez une minute et rechargez la page : un réglage met jusqu'à
   une minute à s'appliquer.

   ✔ **Résultat attendu** : le solde **F260005**, « À payer », porte un bouton **Payer en
   ligne**. La caution C26… n'en porte pas : elle se règle en régie. Sous le tableau, le texte
   annonce le paiement par carte sur PayFiP. Le bandeau **Prochaine étape** porte lui aussi
   **Payer en ligne**.

4. Cliquez sur **Payer en ligne**.

   ✔ **Résultat attendu** : l'écran **Paiement simulé** s'ouvre : la facture, la référence
   PayFiP (F260005), le montant de 284,90 €, et trois boutons. Avec le vrai service, c'est ici
   que s'ouvrirait la page de paiement de la DGFiP.

5. Cliquez sur **Paiement refusé par la banque**.

   ✔ **Résultat attendu** : vous revenez sur le dossier, avec le message « Paiement refusé par la
   banque : rien n'a été débité. Vous pouvez réessayer. » La facture est toujours « À payer ».

6. Cliquez de nouveau sur **Payer en ligne**, puis sur **Paiement accepté**.

   ✔ **Résultat attendu** : « Paiement de 284,90 € reçu : la facture F260005 est réglée. Merci. »
   La facture est **Payée** et n'a plus de bouton. Dans la console, le courriel « paiement
   reçu » adressé à Martine. La cloche du portail porte une notification « Paiement reçu ».

## C. Ce que voit la régie

> **Vous êtes** Sophie Martin, gestionnaire. Fenêtre du back-office, compte
> `sophie.martin@exemple.fr`.

7. Connectez-vous, cliquez sur **Paiements** dans le menu, puis sur le bouton **Paiements en
   ligne**, en haut à droite.

   ✔ **Résultat attendu** : le journal montre deux lignes pour F260005, payeur Martine Dupont :
   l'une **Refusé**, l'autre **Payé**, référence F260005, mention « simulateur ». La pastille
   en haut à droite rappelle le mode en cours.

8. Cliquez sur **F260005** dans la ligne « Payé ».

   ✔ **Résultat attendu** : dans **Paiements**, un règlement de 284,90 €, mode **En ligne
   (PayFiP)**, référence « Carte · autorisation SIMUL1 », et un tiret dans « Saisi par » : aucun
   agent ne l'a saisi. Dessous, la rubrique **Paiements en ligne** reprend les deux tentatives.

9. Revenez à **Paiements**, ouvrez une facture « À payer », cliquez sur **Enregistrer un
   paiement** et déroulez la liste **Mode**. Fermez la fenêtre sans enregistrer.

   ✔ **Résultat attendu** : « En ligne (PayFiP) » ne figure pas dans la liste : seul le service
   de paiement écrit ce mode.

## D. La vérification planifiée

10. Dans un second terminal, à la racine du projet, exécutez :
    `pnpm tsx scripts/executer-tache.ts payfip`. L'administrateur peut faire la même chose
    depuis **ADMINISTRATION** › **Tâches planifiées**, ligne **Paiement en ligne : vérification
    des paiements PayFiP restés ouverts**, bouton **Exécuter**.

    ✔ **Résultat attendu** : la tâche répond « aucune tentative à relire ». Elle tourne toutes
    les dix minutes et relit auprès de PayFiP, un par un et au plus toutes les trente minutes pour
    chacun, le résultat des paiements dont l'usager n'est pas
    revenu (navigateur fermé, coupure) : payés, ils sont enregistrés ; sans résultat au bout de
    vingt-quatre heures, ils sont marqués expirés, et encore relus pendant sept jours.

## Ce qu'il faut retenir

- Le résultat d'un paiement est toujours **relu auprès de PayFiP** ; ce que rapporte le
  navigateur ne suffit jamais. Un paiement ne s'enregistre qu'une fois.
- Une facture réglée en ligne produit les mêmes effets qu'en régie : facture **Payée**, courriel
  à l'usager, dossier signé **confirmé** quand c'est l'acompte.
- Une **caution** ne se paie pas en ligne.
- Un paiement reçu que la facture n'attendait plus (réglée en régie entre-temps, annulée) n'est
  pas imputé d'office : il arrive dans l'onglet **À rapprocher** du journal, et les agents sont
  notifiés.
- Le **simulateur** ne sert qu'aux essais. Le vrai service demande le numéro client PayFiP de
  chaque régie, saisi sur la fiche de son service, puis un passage par les modes **Test** et **Activation** de la DGFiP avant la
  **Production**.
