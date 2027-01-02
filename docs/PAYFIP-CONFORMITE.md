# PayFiP : conformité au guide de mise en œuvre de la DGFiP

État de l'intégration du paiement en ligne (`src/lib/payfip.ts`, `src/server/payfip.ts`,
`src/app/api/payfip/`) au regard du guide « Régies de recettes du secteur local, web service »
de juin 2025 (`docs/Guide de mise en oeuvre PayFiP Régie Web_service_juin2025-1.pdf`).

Relecture du 14 décembre 2026, faite sur le texte du guide et sur le code. **Aucun appel réel à
PayFiP n'a été fait** : l'intégration n'a tourné que sur le simulateur intégré. Tout ce qui suit
reste donc à confirmer par un paiement de test avec le numéro client de la régie.

À tenir à jour à chaque évolution du paiement en ligne et après chaque essai sur PayFiP.

Les questions que seuls la régie ou la DGFiP peuvent trancher sont rédigées, prêtes à envoyer, dans
`docs/PAYFIP-COURRIELS.md` ; leurs réponses se reportent ici.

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
| 3 | Un identifiant d'opération resservait si l'usager recliquait dans les 10 minutes | annexe 4, § 1.4 : une seule redirection par `idop` | Chaque paiement ouvre une nouvelle opération, après relecture des précédentes de la facture ; aucune ne s'ouvre pendant le verrou (correction 8) |
| 4 | En test et en activation, le reste dû partait tel quel, centimes compris | § 3.5.2.1 et 3.5.3.1 : centimes nuls | `montantDEssaiAccepte` : la facture est refusée avant l'appel, avec un message qui le dit |
| 5 | L'exercice transmis était l'année de la facture, quelle qu'elle soit | annexe 8 : année N ou N-1 | `exerDe` : une facture plus ancienne part sur l'exercice précédent |
| 6 | L'objet pouvait faire 100 caractères | § 3.5.2.1 : moins de 100 | `objetDe` coupe à 99 |
| 7 | Rien ne signalait une adresse de site que PayFiP refuse | annexe 8 : http(s), sans port, moins de 250 caractères | `adressePayfipValide` : le paiement en ligne n'est pas proposé, Paramètres dit pourquoi, et `demarrerPaiement` refuse en dernier recours |
| 8 | Le bouton « Payer en ligne » ne disait rien d'un paiement peut-être en cours | annexe 2 : « paiement en cours de validation » | Verrou de 15 minutes (ajouté le 14 décembre 2026, `paiementEnCours`, `finDuVerrou`, `verrousDePaiement`) : tant qu'une tentative de moins d'un quart d'heure est sans résultat, le bouton est grisé, la mention donne l'heure de réouverture, et `demarrerPaiement` refuse. Un abandon ou un refus rendu par PayFiP lève le verrou aussitôt |
| 9 | La facture PDF renvoyait à « votre espace usager » sans adresse | § 3.3 : l'adresse du service figure sur la facture | Les modalités de règlement donnent l'adresse du portail |
| 10 | La balise `idOp` n'était lue que sous cette casse | annexe 4 écrit `idop`, voir § 4 | `lireIdOp` lit les deux |
| 11 | Le guide de déploiement ne disait rien de PayFiP | § 2 | `docs/DEPLOY.md` § 9 : adresses à autoriser, certificat, nom de domaine, essais |
| 12 | Rien ne prévenait d'une tentative restée bloquée | Checklist de recette, point 14 (pas une exigence du guide) | Ajouté le 14 décembre 2026 (`aSurveiller`, `compterASurveiller`) : au passage à « Expirée » (24 h sans résultat ni purge), les agents qui gèrent les paiements (droit de modification) et les administrateurs reçoivent la cloche et un courriel (modèle `paiement_en_ligne_alerte`), comme désormais pour une somme « à rapprocher », qui n'allait jusque-là qu'à la cloche des gestionnaires de l'espace ; l'entrée **Paiements** du menu porte un triangle d'alerte ; le bouton **Paiements en ligne** de la page Paiements passe au rouge et compte les paiements « à rapprocher » et « sans réponse » ; le journal a un onglet **Sans réponse**, tenu sept jours |
| 13 | Un seul numéro client pour toute la Ville, alors qu'elle a une régie par service qui encaisse (sports, communication ; la Vie associative ne fait pas payer) | Organisation de la Ville, signalée le 14 décembre 2026 | Le numéro client se porte sur le service (`Service.payfipNumcli`, fiche du service dans Circuits et services) ; le réglage unique `PAYFIP_NUMCLI` est supprimé. Un paiement est adressé à la régie du service du dossier et garde son numéro client (`PaiementEnLigne.numcli`) ; `payfipPourService` et `regieRaccordee` décident, facture par facture, si le bouton est proposé. L'alerte va aux membres du service qui gèrent les paiements ; le triangle et le bouton ne comptent que les paiements des services de l'agent ; le journal montre le service et se filtre par service |
| 14 | `recupererDetailClient` (vérifier le paramétrage d'un client) n'était pas appelé | Annexe 9 bis (optionnel) | Bouton **Enregistrer et tester la connexion** de Paramètres › Paiement en ligne (hors simulateur) : `testerRegies` interroge PayFiP sur le numéro client de chaque régie et affiche ses libellés ou l'erreur rendue. Aucun paiement n'est créé |
| 15 | Le portail n'informait pas l'usager de ses droits auprès du comptable public | § 2, note 1 | Paragraphe « Paiement en ligne » sur la page « Données personnelles » du portail, affiché quand le paiement en ligne est proposé : données transmises à PayFiP, coordonnées bancaires jamais reçues, droits à exercer auprès du comptable public |

## 3. Non corrigé, choix à confirmer

| Point | Pourquoi il reste ouvert |
| --- | --- |
| Un numéro client par régie : hypothèse à confirmer | La correction 13 suppose que la DGFiP attribue un numéro client à chaque régie (sports, communication). Si elle n'en attribue qu'un pour la Ville, il suffit de le saisir sur chaque service. Question posée dans `docs/PAYFIP-COURRIELS.md` |
| Factures sans régie | Une facture libre (sans dossier), une facture d'un dossier sans service et celles d'un service sans numéro client ne se règlent pas en ligne. Pas de numéro client « par défaut » : il faudrait savoir à quelle régie il appartient |
| Le simulateur ignore les régies | En mode simulateur toute facture se règle en ligne, quel que soit son service : la démonstration ne montre donc pas qu'une facture sans régie n'a pas le bouton |
| Dossier qui change de service | Le numéro client est gardé sur la tentative à son ouverture : la vérification compare le résultat à cette régie-là. L'alerte, elle, suit le service du dossier au moment où elle part |
| Le verrou ne dure que 15 minutes | C'est le délai d'ouverture de la page de PayFiP, pas celui du paiement : un usager resté plus longtemps sur la page peut encore y payer après la levée du verrou, et un second paiement s'ouvrir entre-temps. Verrouiller jusqu'au résultat (jusqu'à 2 heures) bloquerait celui qui a fermé son navigateur sans payer. Le double paiement éventuel attend dans « À rapprocher ». À allonger si des doublons sont constatés |
| Chaque demande de paiement relit toutes les opérations ouvertes de la facture, sans attendre 30 minutes | Relecture déclenchée par l'usager, pas une relance : elle évite de rouvrir un paiement déjà fait |
| Exercice d'une facture de plus d'un an ramené à N-1 | PayFiP refuserait sinon. À valider avec le régisseur : la régie retrouve la facture par sa référence, pas par l'exercice |
| « Un montant différent à chaque essai » en test et en activation | Rien ne le contrôle : c'est à l'agent qui teste de choisir des factures de montants différents (dit dans le guide utilisateur, 9.23) |
| Plafond de 100 000 € par paiement | Choix maison, plus strict que PayFiP (999 999 999,99 €) |
| Les notifications ne sont pas filtrées par adresse IP | Le guide le permet sans l'exiger. La notification ne fait que déclencher une relecture : un appel forgé n'apprend rien et ne change rien |
| Factures prises en charge par un titre de recette | Le guide interdit de les payer en ligne après émission du titre (§ 3.3, annexe 2). L'application ne connaît pas l'émission d'un titre (aucune notion de ce nom dans le code) : une facture reste payable en ligne tant qu'elle est « À payer ». À traiter si la régie émet des titres sur les factures impayées : il faudra alors pouvoir fermer une facture au paiement en ligne |
| Information de l'usager : texte à confirmer | La page « Données personnelles » du portail porte depuis le 14 décembre 2026 un paragraphe « Paiement en ligne » (correction 15). Son texte est de notre rédaction : le remplacer par celui que la convention PayFiP ou le comptable public demanderait, et y nommer le comptable et son adresse |
| Conservation un an des tickets et des fichiers de remise | Relève de la régie, pas de l'application |
| Rejet d'un prélèvement après coup | PayFiP rend « V » (payé) dès le mandat validé, mais la banque peut rejeter le prélèvement plusieurs jours plus tard. La facture est alors « Payée » à tort et rien ne le signale : l'agent doit annuler le règlement à la main, sur information de la régie. À traiter si le prélèvement est ouvert dans la convention PayFiP (point relevé le 14 décembre 2026) |
| Une tentative « En cours » depuis quelques heures n'alerte pas | Volontaire : c'est le cas ordinaire d'un abandon, que PayFiP purge la nuit suivante. L'alerte ne part qu'au bout de 24 heures sans résultat ni purge |
| Le courriel d'alerte n'a pas de relance | Un seul envoi, à l'événement. Ensuite seuls le triangle du menu et le bouton rouge rappellent le paiement, sept jours pour un « sans réponse », jusqu'au rapprochement pour un « à rapprocher » |
| Journal des échanges incomplet | Chaque tentative garde l'identifiant d'opération, la référence, le montant, les dates de création et de dernière relecture, le résultat, l'autorisation et la dernière erreur. Ne sont pas gardées : la réponse complète de PayFiP et l'heure de réception de la notification. PayFiP garde les résultats consultables un an par identifiant d'opération ; à compléter si un litige montre que cela ne suffit pas |

## 4. Non vérifié

| Point | Ce qui manque pour trancher |
| --- | --- |
| Nom exact de la balise de l'identifiant d'opération | Toujours inconnu. Le guide écrit `idop` dans ses tableaux et ses exemples de réponse ; l'intégration **envoie** `<idOp>` dans `recupererDetailPaiementSecurise`. Le WSDL public, lu le 14 décembre 2026, renvoie pour les types à trois schémas (`PaiementSecuriseService_schema1.xsd` à `3`) que le serveur refuse de servir (403). La lecture accepte les deux casses, l'envoi ne peut en choisir qu'une : à confirmer au premier appel réel, ou en demandant les schémas à la DDFiP |
| Adresse du web service : les deux répondent | Le WSDL (`?wsdl`) a été lu le 14 décembre 2026 à `https://www.payfip.gouv.fr/tpa/services/securite` (celle de l'intégration) et à `https://www.tipi.budget.gouv.fr/tpa/services/securite` (celle du guide) : même contrat aux deux adresses. Il confirme ce que l'intégration envoie : l'espace de noms du service, SOAP 1.1 en document/literal, `SOAPAction` vide, les trois opérations, et quatre fautes (`FonctionnelleErreur`, `TechDysfonctionnementErreur`, `TechIndisponibiliteErreur`, `TechProtocolaireErreur`). Reste non vérifié : qu'un appel réel soit accepté à l'une comme à l'autre |
| Forme réelle des fautes SOAP (codes T, M, P…) | Lue d'après les exemples du guide, jamais reçue de PayFiP |
| Bouton « Tester la connexion » : jamais joué | L'enveloppe et la lecture de `recupererDetailClient` sont testées sur un exemple construit d'après l'annexe 9 bis ; aucun appel réel, faute de numéro client. Inconnus : l'écriture de la balise envoyée (`numcli`, comme pour `creerPaiementSecurise`) et la forme des trois erreurs (client inexistant, non régie, régie non web service). Vu sur la démonstration : le bouton est absent en mode simulateur |
| Retour de l'usager envoyé en POST depuis PayFiP | La route l'accepte, et ne demande pas de session ; non éprouvé avec le vrai service |
| Paiement d'activation (X) et paiement par prélèvement | Jamais joués |
| Les écrans modifiés le 14 décembre 2026 : vus sur la démonstration seulement | Vus le 14 décembre 2026 : le verrou du portail (bouton **Payer en ligne** grisé, mention « Paiement en ligne en cours de validation : nouveau paiement possible à 19:34 s'il n'aboutit pas », sur une tentative de démonstration récente) ; le bandeau de Paramètres en mode Test (« l'adresse du site (http://localhost:3000) n'est pas de celles que PayFiP accepte ») ; les modalités de règlement du PDF d'une facture, avec l'adresse du portail. Le verrou a aussi été joué côté serveur, sur le simulateur : `demarrerPaiement` refuse un second paiement sur une tentative ouverte à l'instant puis vieille de 14 minutes (« Un paiement en ligne est déjà en cours pour cette facture… »), en ouvre un sur une tentative de 16 minutes, et refuse de nouveau aussitôt après. Reste non vérifié : le même parcours avec le vrai service |
| Alerte « sans réponse » : vérifiée sur le simulateur seulement | Le 14 décembre 2026, une tentative de démonstration vieillie de 25 heures dans la base : la tâche l'a passée « Expirée », six agents (administrateur et agents ayant le droit de modifier les paiements) ont reçu la cloche, un courriel simulé est tracé, le menu porte le triangle, le bouton de la page Paiements est rouge (« 1 sans réponse ») et l'onglet **Sans réponse** montre la ligne. Reste non vérifié : un courriel réellement envoyé et lu, et le cas « à rapprocher » avec les nouveaux destinataires |
| Le numéro client par service : envoi réel non vérifié | Vérifié sur la démonstration le 14 décembre 2026, avec un numéro factice sur le Service des sports : la fiche du service et l'onglet Paramètres l'affichent ; en mode Test, `demarrerPaiement` refuse une facture de la Communication (sans numéro) et une facture d'un dossier sans service, sans appel à PayFiP ; l'alerte « sans réponse » d'une facture des sports va au membre du service et à l'administrateur, celle d'une facture de la Communication à ses trois membres et à l'administrateur ; le journal montre le service et se filtre. Non vérifiés : l'envoi réel d'un numéro client à PayFiP, le portail en mode Test (l'adresse locale porte un port, le bouton y est masqué pour tous), le compteur du menu pour un agent rattaché à un service. À savoir : un agent des finances qui n'est membre d'aucun service ne reçoit plus l'alerte d'un dossier dont le service a ses propres gestionnaires de paiements |
| Comportement de la tâche sur de vraies tentatives | `relectureDue` est testée ; la tâche elle-même n'a tourné que sur une base sans tentative ouverte |
| Délai de réponse à la notification | La route relit le résultat auprès de PayFiP avant de répondre 200 : jusqu'à 20 secondes si PayFiP tarde (délai maximal de l'appel SOAP). Le guide ne dit pas combien de temps PayFiP attend la réponse ni s'il renvoie la notification. À observer au premier essai réel ; si c'est trop long, répondre d'abord et relire ensuite |
| Pratique de la régie sur les titres de recette | Inconnue : émet-elle des titres sur les factures impayées, et au bout de quel délai ? La réponse dit si le point ouvert du § 3 est à traiter |

## 5. À faire à l'installation

Détail dans `docs/DEPLOY.md` § 9.

- Adresse du site en https, sans port, joignable depuis Internet ; aucune redirection (301, 302)
  ni authentification sur `/api/payfip/notification`.
- Sortie vers `145.242.11.87:443` ; entrée des notifications depuis `145.242.11.3`,
  `145.242.11.240` et `145.242.11.241`.
- Certificat et nom de domaine communiqués à la DDFiP ; 24 heures de prise en compte ; un paiement
  de test avant, un autre après.
- Paiements de test (T), puis paiement d'activation (X) pour la carte et pour le prélèvement ;
  paiement réel possible le lendemain de l'activation.

## 6. Recette avant production

Cahier de recette à dérouler quand la régie a son numéro client, en mode **Test PayFiP** puis
**Activation**. Il reprend une checklist générique de recette PayFiP (14 points), adaptée à
CityRésa. Pour une régie, les essais se font sur le service de production de PayFiP avec les
modes T puis X ; la plateforme de qualification séparée n'existe que sur demande. Le virement
n'est pas proposé en mode régie : seuls la carte et le prélèvement sont à éprouver.

Colonne « Avant l'essai » : ce qui est acquis par le code, les tests ou le simulateur. Aucune
ligne n'a encore été jouée avec le vrai service : cocher et dater ici au fur et à mesure.

| # | À contrôler | Avant l'essai | Joué en vrai |
| --- | --- | --- | --- |
| 1 | Certificat TLS public valide (chaîne complète, TLS 1.2 ou 1.3) sur le domaine du site, communiqué à la DDFiP | À l'installation (`docs/DEPLOY.md` § 9) | Non |
| 2 | Pare-feu : sortie vers `145.242.11.87:443`, entrée des notifications depuis `145.242.11.3`, `.240` et `.241`, sans blocage par un WAF | À l'installation | Non |
| 3 | `/api/payfip/notification` répond 200 directement : ni redirection, ni authentification, ni page de maintenance | La route répond toujours 200 ; le reverse proxy reste à vérifier | Non |
| 4 | Test et production isolés, aucune adresse en dur | Mode dans Paramètres, service dans `PAYFIP_URL` | Sans objet |
| 5 | Montant en centimes, référence et objet aux formats de PayFiP | Testé (`src/lib/payfip.test.ts`) ; jamais accepté par le vrai service | Non |
| 6 | Adresses de retour et de notification distinctes, en https, sans port | Contrôlé par `adressePayfipValide` ; déclaration à la DGFiP à faire | Non |
| 7 | Carte acceptée : opération créée, page PayFiP, paiement, notification, relecture, facture « Payée », courriel de reçu | Simulateur | Non |
| 8 | Prélèvement (s'il est ouvert dans la convention) : résultat V, référence « Prélèvement » ; que faire d'un rejet ultérieur (§ 3) | Codé, jamais joué | Non |
| 9 | Carte refusée : la facture reste payable, le refus est au journal, la tentative suivante ouvre une nouvelle opération | Simulateur | Non |
| 10 | Navigateur fermé juste après le paiement : la notification seule solde la facture | Codé ; délai de réponse à observer (§ 4) | Non |
| 11 | Abandon sur la page PayFiP : le verrou se lève aussitôt. Navigateur fermé sans payer : il se lève au bout de 15 minutes, puis la tentative passe « Abandonnée » après la purge de nuit (P1) | Testé pour les règles ; P1 jamais reçu | Non |
| 12 | Deux onglets : le second paiement est refusé pendant le verrou. Retour et notification simultanés : un seul règlement | Verrou côté serveur, imputation unique | Non |
| 13 | Notification bloquée exprès : le retour du navigateur, sinon la tâche planifiée (3 min, puis toutes les 30 min), récupère le résultat | `relectureDue` testée | Non |
| 14 | Journal : chaque tentative avec ses dates, son résultat et sa dernière erreur ; alerte sur les tentatives bloquées | Journal partiel (§ 3) ; alerte par cloche, courriel, triangle du menu, bouton rouge et onglet **Sans réponse**, jamais déclenchée | Non |

Avant la bascule :

- Faire confirmer par la DDFiP que l'adresse de notification de production est déclarée et active.
- Jouer le paiement d'activation (X), carte puis prélèvement. Demander à la DDFiP s'il débite
  réellement le compte : si oui, convenir avec le régisseur du remboursement.
- Premier paiement réel de faible montant (1 € est le minimum de PayFiP), suivi jusqu'au ticket et
  au fichier de remise reçus par la régie, pour valider la chaîne de bout en bout.
