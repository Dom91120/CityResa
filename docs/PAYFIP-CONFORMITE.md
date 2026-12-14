# PayFiP : conformité au guide de mise en œuvre de la DGFiP

État de l'intégration du paiement en ligne (`src/lib/payfip.ts`, `src/server/payfip.ts`,
`src/app/api/payfip/`) au regard du guide « Régies de recettes du secteur local, web service »
de juin 2025 (`docs/Guide de mise en oeuvre PayFiP Régie Web_service_juin2025-1.pdf`).

Relecture du 14 décembre 2026, faite sur le texte du guide et sur le code. **Aucun appel réel à
PayFiP n'a été fait** : l'intégration n'a tourné que sur le simulateur intégré. Tout ce qui suit
reste donc à confirmer par un paiement de test avec le numéro client de la régie.

À tenir à jour à chaque évolution du paiement en ligne et après chaque essai sur PayFiP.

## 1. Conforme dès l'origine

| Point du guide | Référence | Intégration |
| --- | --- | --- |
| Deux appels SOAP, `creerPaiementSecurise` puis `recupererDetailPaiementSecurise` | § 3.5.2, annexe 4 | Enveloppes écrites dans `src/lib/payfip.ts`, champs dans l'ordre du guide |
| Redirection de l'usager vers `paiementws.web?idop=…` | § 3.5.2.3 | `urlPagePaiement` |
| Notification en POST, `idop` dans le corps | annexe 11, 5.c | `/api/payfip/notification` (GET accepté aussi), toujours 200 |
| Retour de l'usager avec `idop` | § 3.5.2.4 | `/api/payfip/retour`, sans session requise |
| Le résultat se relit auprès de PayFiP | § 3.5.2.6 | `verifierTentative` : ni le retour ni la notification ne sont crus |
| `resultrans` : P, V payé ; A abandon ; R, Z refus | § 3.5.2.6 | `issueDe` ; un autre code laisse la tentative en attente |
| Code P5 « résultat non connu » : pas une erreur | annexes 4 et 6 | La tentative reste « En cours » |
| Seuls les paiements payés mettent à jour le SI ; pas de double émargement | § 3.5.2.6 | Imputation prise une seule fois ; ce qui ne s'impute pas attend dans « À rapprocher » |
| Référence de 6 à 30 caractères alphanumériques | § 3.5.2.1 | `refdetDe` (rang ajouté après un règlement partiel) |
| Montant en centimes, 1 € au moins | § 2, annexe 8 | `enCentimes`, `payableEnLigne` (plafond maison de 100 000 €) |
| Objet sans caractère spécial ni donnée personnelle | § 3.5.2.1 | Numéro de facture, type, espace, dates |
| Courriel de 6 à 80 caractères | annexe 8 | Celui de l'usager, sinon celui de la collectivité |
| Modes T (test), X (activation), W (réel) | § 3.5.3 | Réglage « Mode » de Paramètres › Paiement en ligne |
| Facture réglée : signalée et non repayable | § 3.5.2.6 | La facture passe « Payée », le bouton disparaît |
| Paiement par prélèvement | § 3.5.2.6 | V et Z traités ; la référence du règlement dit « Prélèvement » |

## 2. Écarts corrigés le 14 décembre 2026

| # | Écart constaté | Référence | Correction |
| --- | --- | --- | --- |
| 1 | La tâche planifiée relisait chaque tentative ouverte toutes les 10 minutes pendant 24 h, puis toutes les heures pendant 7 jours | § 3.5.2.6 : relances espacées de 30 min au moins, appels unitaires, pas de lecture par lot | `relectureDue` : première relecture après 3 min, puis 30 min au moins entre deux lectures d'une même tentative, 1 h une fois expirée. La tâche tourne toujours toutes les 10 min mais ne relit que ce qui est dû |
| 2 | Le code P1 (opération inconnue) était pris pour une erreur passagère : la tentative était relue 7 jours | annexe 4, § 2.2.2 : après la purge de nuit, P1 est définitif | `operationPurgee` : P1 sur une opération de plus de 2 h clôt la tentative, « Abandonnée ». P1 sur une opération plus jeune reste une anomalie : on attend |
| 3 | Un identifiant d'opération resservait si l'usager recliquait dans les 10 minutes | annexe 4, § 1.4 : une seule redirection par `idop` | Chaque clic ouvre une nouvelle opération, après relecture des précédentes de la facture |
| 4 | En test et en activation, le reste dû partait tel quel, centimes compris | § 3.5.2.1 et 3.5.3.1 : centimes nuls | `montantDEssaiAccepte` : la facture est refusée avant l'appel, avec un message qui le dit |
| 5 | L'exercice transmis était l'année de la facture, quelle qu'elle soit | annexe 8 : année N ou N-1 | `exerDe` : une facture plus ancienne part sur l'exercice précédent |
| 6 | L'objet pouvait faire 100 caractères | § 3.5.2.1 : moins de 100 | `objetDe` coupe à 99 |
| 7 | Rien ne signalait une adresse de site que PayFiP refuse | annexe 8 : http(s), sans port, moins de 250 caractères | `adressePayfipValide` : le paiement en ligne n'est pas proposé, Paramètres dit pourquoi, et `demarrerPaiement` refuse en dernier recours |
| 8 | Le bouton « Payer en ligne » ne disait rien d'un paiement peut-être en cours | annexe 2 : « paiement en cours de validation » | Mention sous le statut de la facture tant que la page de paiement peut encore s'ouvrir (15 min). Le bouton reste, voir § 3 |
| 9 | La facture PDF renvoyait à « votre espace usager » sans adresse | § 3.3 : l'adresse du service figure sur la facture | Les modalités de règlement donnent l'adresse du portail |
| 10 | La balise `idOp` n'était lue que sous cette casse | annexe 4 écrit `idop`, voir § 4 | `lireIdOp` lit les deux |
| 11 | Le guide de déploiement ne disait rien de PayFiP | § 2 | `docs/DEPLOY.md` § 9 : adresses à autoriser, certificat, nom de domaine, essais |

## 3. Non corrigé, choix à confirmer

| Point | Pourquoi il reste ouvert |
| --- | --- |
| Le bouton « Payer en ligne » reste affiché pendant qu'un paiement est peut-être en cours | Le guide conseille d'empêcher de repayer. Mais un usager qui ferme la page de PayFiP sans payer n'a pas de résultat avant 10 minutes à 2 heures : le bloquer l'empêcherait de réessayer. Le second paiement éventuel n'est pas perdu, il attend dans « À rapprocher ». À revoir si des doubles paiements sont constatés |
| Une opération précédente encore sans résultat n'empêche pas d'en ouvrir une nouvelle | Même raison. Conséquence de la correction 3 |
| Chaque clic relit toutes les opérations ouvertes de la facture, sans attendre 30 minutes | Relecture déclenchée par l'usager, pas une relance : elle évite de rouvrir un paiement déjà fait |
| Exercice d'une facture de plus d'un an ramené à N-1 | PayFiP refuserait sinon. À valider avec le régisseur : la régie retrouve la facture par sa référence, pas par l'exercice |
| « Un montant différent à chaque essai » en test et en activation | Rien ne le contrôle : c'est à l'agent qui teste de choisir des factures de montants différents (dit dans le guide utilisateur, 9.23) |
| Plafond de 100 000 € par paiement | Choix maison, plus strict que PayFiP (999 999 999,99 €) |
| Les notifications ne sont pas filtrées par adresse IP | Le guide le permet sans l'exiger. La notification ne fait que déclencher une relecture : un appel forgé n'apprend rien et ne change rien |
| `recupererDetailClient` (vérifier le paramétrage du client) n'est pas appelé | Optionnel dans le guide (annexe 9 bis). Utile pour un bouton « Tester la connexion » dans Paramètres |
| Factures prises en charge par un titre de recette | Le guide interdit de les payer en ligne après émission du titre (§ 3.3, annexe 2). L'application ne connaît pas l'émission d'un titre (aucune notion de ce nom dans le code) : une facture reste payable en ligne tant qu'elle est « À payer ». À traiter si la régie émet des titres sur les factures impayées : il faudra alors pouvoir fermer une facture au paiement en ligne |
| Information de l'usager sur ses droits auprès du comptable public | Demandée par le guide (§ 2, note 1). La page « Données personnelles » du portail ne cite pas PayFiP ; à compléter avec le texte de la convention |
| Conservation un an des tickets et des fichiers de remise | Relève de la régie, pas de l'application |

## 4. Non vérifié

| Point | Ce qui manque pour trancher |
| --- | --- |
| Nom exact de la balise de l'identifiant d'opération | Le guide écrit `idop` dans ses tableaux et ses exemples de réponse ; l'intégration **envoie** `<idOp>` dans `recupererDetailPaiementSecurise`. Le WSDL (annexe 7) n'est pas dans le texte du PDF. La lecture accepte les deux casses, l'envoi ne peut en choisir qu'une : à confirmer au premier appel réel |
| Adresse du web service | Le guide cite `https://www.tipi.budget.gouv.fr/tpa/services/securite` ; l'intégration appelle `https://www.payfip.gouv.fr/tpa/services/securite`. Le guide dit que le second domaine a remplacé le premier en 2021, sans le dire pour le web service. Réglable par `PAYFIP_URL` |
| Forme réelle des fautes SOAP (codes T, M, P…) | Lue d'après les exemples du guide, jamais reçue de PayFiP |
| Retour de l'usager envoyé en POST depuis PayFiP | La route l'accepte, et ne demande pas de session ; non éprouvé avec le vrai service |
| Paiement d'activation (X) et paiement par prélèvement | Jamais joués |
| Les écrans modifiés le 14 décembre 2026 | Non vus à l'écran : la mention « Paiement en ligne en cours de validation » du portail, le bandeau d'adresse refusée dans Paramètres, l'adresse sur le PDF de la facture. Les règles qui les commandent sont couvertes par les tests de `src/lib/payfip.test.ts` |
| Comportement de la tâche sur de vraies tentatives | `relectureDue` est testée ; la tâche elle-même n'a tourné que sur une base sans tentative ouverte |
| Pratique de la régie sur les titres de recette | Inconnue : émet-elle des titres sur les factures impayées, et au bout de quel délai ? La réponse dit si le point ouvert du § 3 est à traiter |

## 5. À faire à l'installation

Détail dans `docs/DEPLOY.md` § 9.

- Adresse du site en https, sans port, joignable depuis Internet.
- Sortie vers `145.242.11.87:443` ; entrée des notifications depuis `145.242.11.3`,
  `145.242.11.240` et `145.242.11.241`.
- Certificat et nom de domaine communiqués à la DDFiP ; 24 heures de prise en compte ; un paiement
  de test avant, un autre après.
- Paiements de test (T), puis paiement d'activation (X) pour la carte et pour le prélèvement ;
  paiement réel possible le lendemain de l'activation.
