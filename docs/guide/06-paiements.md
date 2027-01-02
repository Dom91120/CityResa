# 6. Paiements

Ce chapitre décrit le suivi des factures émises pour les réservations (acompte, solde, caution, frais d'annulation), les factures libres et les avoirs, l'enregistrement des règlements, les relances et l'export comptable.

## 6.1 La liste des factures

**À quoi ça sert** — Suivre en un seul écran ce qui reste à encaisser, ce qui est en retard et ce qui a été réglé.

**Qui** — Tous les agents en lecture. L'émission de factures et l'enregistrement des règlements demandent le droit d'écriture sur « Paiements » (gestionnaires, agents et financiers par défaut). Le module Paiements doit être activé dans les paramètres.

![Liste des factures](captures/paiements.webp)

*Figure — la page Paiements : quatre compteurs, les onglets par statut et la liste des 34 factures.*

**Ce que l'on voit**

- En haut à droite, **Export CSV** et **Facture libre**.
- Quatre cartes d'indicateurs (elles ne se cliquent pas : ce sont les onglets, juste en dessous, qui filtrent la liste) :
  - **À encaisser** : le montant restant dû et le nombre de factures concernées (3 269,15 €, 8 factures) ;
  - **En retard** : le montant des factures dont l'échéance est dépassée ;
  - **Encaissé** sur le mois en cours et le nombre de règlements ;
  - **Factures émises**, toutes périodes.
- Les onglets **À payer**, **En retard**, **À rembourser** (les avoirs en attente), **Payées**, **Annulées** (chaque facture annulée renvoie à l'avoir qui l'annule) et **Toutes**.
- La recherche (numéro, dossier, débiteur) et les filtres **Types**, **Périodes**, **Organisations**, puis **Filtrer**. Chaque filtre ne porte que son nom au repos ; une fois réglé, il se teinte en vert pâle et affiche la valeur choisie, et sa liste commence par « Tous les… » pour revenir à l'ensemble. Quand des services sont décrits (chapitre 12), chaque ligne indique sous le dossier le **service** auquel il est confié, et un filtre **Tous les services** retient les factures d'un service, ou celles **Sans service** (dossier sans service, facture libre) ; l'export CSV le suit. Le PDF d'une facture porte alors « Dossier suivi par », avec le service et ses coordonnées. Il porte aussi le **SIRET** de la collectivité (réglé dans Paramètres, onglet Collectivité) et celui du débiteur, sous son adresse, quand sa fiche en a un (toujours pour une entreprise).
- Pour chaque facture : **Numéro** et date d'émission, **Type** (pastille Acompte, Solde, Caution, Frais d'annulation, Avoir), **Dossier** lié, **Débiteur** et son contact, **Montant TTC**, **Payé**, **Reste** (en rouge s'il reste une somme due) et **Échéance** (avec le nombre de jours restants). En bout de ligne, de petits boutons : le billet (**Enregistrer un paiement**, sur une facture à payer), la feuille (**PDF**) et, pour une caution pas encore réglée, le sens interdit (**Annuler la caution**).

**Règles à connaître**

- Chaque facture porte un numéro unique de la forme F260001 (F pour facture, l'année sur deux chiffres, puis le rang sur quatre), attribué à l'émission. Une caution n'est pas une facture : elle porte un numéro de la forme C260001, dans sa propre suite, son PDF s'intitule « Dépôt de garantie » et il est rangé parmi les documents du dossier sous le type « Caution ». Un avoir a lui aussi sa propre suite, de la forme A260001 : ni l'un ni l'autre ne troue la numérotation des factures.
- Un service de la Ville ne paie rien : ni redevance, ni option, ni matériel, donc ni acompte, ni caution, ni facture. Les mises à disposition gratuites ne génèrent pas de facture non plus.

## 6.2 Les factures d'un dossier : acompte, solde, caution, frais d'annulation

**À quoi ça sert** — Facturer une réservation en une ou plusieurs fois, et la caution à part.

**Qui** — Les agents qui peuvent décider sur le dossier et qui ont le droit d'écriture sur « Paiements ».

**Comment faire**

Les pièces d'un dossier partent toutes seules, en deux temps :

1. **Au début du dossier** — quand l'usager **signe sa convention** (ou à la confirmation, s'il n'y a pas d'acompte ou pas de signature) — partent ensemble la facture d'**acompte** et la **caution**, dans un seul courriel « Vos documents de paiement », PDF joints. Si la Ville a choisi que **les usagers paient d'avance**, la facture d'acompte est remplacée par la facture de la **totalité**.
2. **Plus tard**, la facture de **solde** part à son tour : quelques jours avant l'événement (7 par défaut) ou quand le dossier passe « Terminée », selon le réglage. Elle est créée à ce moment-là, pour le montant du dossier moins ce qui est déjà facturé. Un usager qui a payé d'avance n'en reçoit pas.
3. Rien n'empêche d'émettre une pièce à la main depuis la section **Factures & caution** de la fiche du dossier : **Facturer l'acompte** (ou **Facturer la totalité**), **Facturer le solde** sans attendre son envoi, **Émettre la caution**. Ces boutons n'apparaissent que pour un dossier signé, confirmé ou terminé, et seulement si la pièce n'existe pas encore.
4. **Si le montant du dossier change après sa facturation**, aucune facture n'est corrigée : la carte de décision signale l'écart et la section propose **Émettre un complément** (il reste à facturer) ou **Émettre un avoir** (il a été facturé en trop).

Chaque facture est produite en PDF, jointe au dossier et envoyée par courriel à l'usager avec son échéance.

**Règles à connaître**

- **Acompte** : un pourcentage du montant TTC du dossier, réglé dans les paramètres.
- **Totalité** : pour un usager qui paie d'avance, une seule facture du montant TTC ; son règlement confirme le dossier, comme celui d'un acompte.
- **Solde** : le montant TTC du dossier moins ce qui est déjà facturé (acompte, complément ; avoirs déduits).
- **Complément** et **avoir** de dossier : l'écart entre le montant du dossier et ses factures, une fois le solde (ou la totalité) émis. Une baisse de montant appelle un avoir même avant le solde, si l'acompte dépasse le nouveau total.
- Un dossier terminé dont le solde n'est pas encore facturé n'est pas archivé d'office.
- Si le circuit du dossier prévoit un visa avant l'émission d'une facture (chapitre 12), l'émission est retenue : le contrôle est demandé d'office, et vous émettez la facture une fois l'accord donné. Le visa accordé vaut pour les factures suivantes du même dossier. La règle vaut aussi pour la facture qui part d'ordinaire toute seule, à la signature ou à la confirmation : elle attend le visa, l'historique du dossier porte « Facture en attente », et vous l'émettez depuis la section **Factures & caution** une fois l'accord donné. Dans le jeu de démonstration, la régie vise la facturation d'une location d'au moins 1 000 €.
- **Caution** : le montant de caution de l'espace, facturé à part, sans TVA. Une fois réglée, elle est marquée encaissée sur le dossier ; elle est ensuite restituée (la pièce passe alors à « Remboursée ») ou retenue après l'état des lieux de sortie : la pièce passe à « Restituée en partie » si une partie revient à l'usager, à « Retenue » si la caution est gardée en totalité.
- **Frais d'annulation** : lorsqu'un dossier accepté, signé ou confirmé est annulé, les factures encore dues sont annulées, chacune par un avoir envoyé à l'usager (voir 6.3), et, si la Ville a défini un barème, une facture « Frais d'annulation » est émise selon le délai restant avant l'événement. L'agent voit le montant prévu avant de confirmer l'annulation et peut annuler sans frais.
- L'échéance est fixée par défaut à 30 jours après l'émission.
- Un acompte entièrement réglé fait passer un dossier « signé » à « confirmé ».

> **Attention** — Un acompte déjà réglé n'est pas déduit automatiquement des frais d'annulation : s'il doit être rendu, annulez sa facture par un avoir (voir 6.3).

## 6.3 La fiche d'une facture et l'enregistrement d'un règlement

**À quoi ça sert** — Consulter le détail d'une facture, le dossier lié, et saisir les règlements reçus.

**Qui** — Agents, gestionnaires et financiers en écriture sur « Paiements ».

![Fiche d'une facture](captures/facture.webp)

*Figure — la facture de solde F260005 de Martine Dupont, à payer, sans règlement enregistré.*

**Ce que l'on voit**

- En haut : le numéro, le type (**Solde**), le statut (**À payer**) et le libellé ; une pastille rouge **Échéance dépassée** s'ajoute si la facture est en retard. À droite, **Enregistrer un paiement**, **PDF** et le menu « … ».
- Le bloc **Facture** : numéro, type, date d'émission, échéance (avec le nombre de jours restants), débiteur, auteur, contact, libellé, puis le détail des montants : **Montant TTC**, **Déjà réglé** (dès qu'un règlement est enregistré) et **Reste dû**.
- Le bloc **Dossier lié** : numéro et objet du dossier, espace, dates, statut, montant, acompte et caution, ainsi que les **Autres factures du dossier** (ici l'acompte payé et la caution à payer).
- Le bloc **Paiements** à droite : la liste des règlements, ou « Aucun règlement enregistré » avec le reste à encaisser.

**Comment faire — enregistrer un règlement**

1. Cliquez sur **Enregistrer un paiement**.
2. Le **Montant (€)** est pré-rempli avec le reste dû ; corrigez-le pour un règlement partiel.
3. Indiquez la **Date du règlement** (elle ne peut pas être dans le futur).
4. Choisissez le **Mode** : Régie (sur place), Virement, Chèque, Carte bancaire, Mandat administratif ou Gratuité.
5. Saisissez la **Référence** (numéro de chèque, de virement, de quittance).
6. Cliquez sur **Enregistrer**.

Pour une organisation qui **règle par virement, hors application** (interrupteur de sa fiche, ch. 5), un bouton **Marquer payée** précède **Enregistrer un paiement** : un clic enregistre le reste dû en « Virement » à la date du jour et solde la facture. Le formulaire complet reste disponible pour un règlement partiel ou une référence.

**Comment faire — autres actions du menu « … »**

- **Renvoyer à l'usager** : renvoie la facture par courriel avec le PDF en pièce jointe.
- **Ouvrir le dossier** et **Fiche de l'organisation** : accès direct au dossier et au débiteur.
- **Annuler par un avoir** : voir ci-dessous. Pour une caution, l'entrée s'appelle **Annuler la caution** ; pour un avoir de trop-facturé pas encore remboursé, **Annuler l'avoir**.

**Comment faire — annuler une facture par un avoir**

Une facture émise ne s'efface pas : elle a été numérotée et envoyée. Elle s'annule par un avoir, qui la cite.

1. Sur la fiche de la facture, ouvrez le menu « … » et cliquez sur **Annuler par un avoir**.
2. La fenêtre rappelle le montant de l'avoir et ce qui a déjà été réglé. Saisissez le **Motif de l'annulation** (obligatoire) : il est repris sur l'avoir et dans le courriel.
3. Cliquez sur **Émettre l'avoir**. La fiche de l'avoir s'ouvre.

![Annuler une facture par un avoir](captures/facture-annuler-avoir.webp)
*Figure — la fenêtre « Annuler la facture par un avoir » : le rappel de ce qui va se passer et le motif, obligatoire.*

Ce qui se passe alors :

| La facture était… | L'avoir | Ce qu'il reste à faire |
| --- | --- | --- |
| à payer, sans règlement | **Sans remboursement** : il solde la facture | Rien |
| à payer, réglée en partie | **À rembourser**, pour la somme déjà réglée | Rembourser, puis **Marquer remboursé** |
| payée | **À rembourser**, pour tout son montant | Rembourser, puis **Marquer remboursé** |

- L'avoir reprend le montant de la facture (hors taxes, TVA, TTC), porte un numéro A26…, la mention de la facture annulée et le motif. Il part à l'usager par courriel, PDF joint (modèle « Facture annulée par un avoir », chapitre 9.17).
- La facture passe à **Annulée** ; sa fiche et son PDF indiquent l'avoir qui l'annule, et la fiche de l'avoir renvoie à la facture. L'historique du dossier garde la trace des deux.
- Un avoir d'annulation ne s'annule pas : pour revenir en arrière, émettez une nouvelle facture depuis le dossier.
- Une caution n'est pas une facture : tant que personne ne l'a réglée, elle s'annule sans avoir ; une fois réglée, elle se restitue (chapitre 2).

**Règles à connaître**

- Une facture peut recevoir plusieurs règlements ; elle passe à **Payée** dès que leur total atteint son montant.
- Une caution que l'agent marque encaissée sur le dossier (chèque remis en main propre) est soldée sans règlement saisi : la colonne **Payé** affiche alors son montant, et sa fiche la ligne **Reçu (constaté par l'agent)**.
- Chaque règlement est inscrit dans l'historique du dossier, et l'usager reçoit un courriel et une notification « Paiement reçu ».
- Une facture qui porte déjà un règlement s'annule comme les autres, par un avoir : la somme réglée revient à l'usager.

## 6.4 Les factures libres et les avoirs

**À quoi ça sert** — Facturer une organisation en dehors d'un dossier de réservation (prestation, matériel manquant, régularisation) ou émettre un avoir.

**Qui** — Agents, gestionnaires et financiers en écriture sur « Paiements ».

![Formulaire de facture libre](captures/facture-nouvelle.webp)

*Figure — le formulaire « Nouvelle facture libre » : débiteur, montant et envoi par courriel.*

**Ce que l'on voit** — Trois blocs : **Débiteur** (**Organisation** et **Type**), **Montant** (**Libellé**, **Montant TTC (€)**, **Échéance**, pré-remplie à 30 jours) et **Envoi** (interrupteur **Envoyer la facture par courriel à l'organisation (PDF joint)**). Un encadré rappelle que le numéro est attribué à l'émission. Une ligne indique le taux de TVA appliqué (« Aucune TVA n'est appliquée (taux à 0 dans les paramètres) » dans la démonstration).

**Comment faire**

1. Dans la page Paiements, cliquez sur **Facture libre**.
2. Choisissez l'**Organisation** à facturer.
3. Choisissez le **Type** : Acompte, Solde, Caution, Totalité, Complément, Avoir ou Frais d'annulation. Pour un avoir, choisissez « Avoir ».
4. Saisissez le **Libellé** (objet de la facture), le **Montant TTC (€)** et vérifiez l'**Échéance**.
5. Laissez l'envoi par courriel activé si l'organisation doit recevoir le PDF tout de suite.
6. Cliquez sur **Émettre la facture**.

**Règles à connaître**

- Comme le rappelle le formulaire, les factures d'un particulier passent normalement par son dossier de réservation : réservez la facture libre aux cas qui n'ont pas de dossier.
- La TVA éventuelle est calculée à partir du montant TTC ; une caution et un avoir n'en portent pas.
- Un avoir est une somme que la collectivité doit à l'usager : il naît **À rembourser**, sans échéance (le champ **Échéance** disparaît du formulaire dès que vous choisissez « Avoir »). Il ne s'encaisse pas, ne compte ni dans la carte **À encaisser** ni dans les relances, et son PDF comme son courriel disent à l'usager qu'il n'a rien à régler. Une fois le remboursement fait par la régie, cliquez sur **Marquer remboursé** sur sa fiche : il passe à **Remboursée**. Tant qu'il n'est pas remboursé, il peut être annulé depuis le menu « … ». Cet avoir libre sert à rendre une somme hors de toute facture ; pour annuler une facture, passez par **Annuler par un avoir** (6.3), qui relie les deux pièces.
- L'envoi ne part que si l'organisation a une adresse de courriel ; vous pouvez renvoyer la facture plus tard depuis sa fiche. Une facture libre et un avoir ont chacun leur modèle de courriel (« Facture libre émise » et « Avoir émis », chapitre 9.17), distincts de celui des factures d'un dossier.

## 6.5 Les relances

**À quoi ça sert** — Rappeler aux usagers les factures dont l'échéance est passée.

**Qui** — Automatique ; aucun geste n'est nécessaire.

**Comment ça marche**

1. Chaque jour, CityRésa recherche les factures à payer dont l'échéance est dépassée.
2. Pour chacune, l'usager auteur du dossier reçoit une notification « Facture … échue » sur le portail, avec le montant à régler et un lien vers son dossier.
3. Une même facture n'est pas relancée plus d'une fois par semaine.

**Règles à connaître**

- Les factures en retard apparaissent dans la carte et l'onglet **En retard** de la page Paiements, et dans les alertes du tableau de bord.
- Pour une relance plus directe, utilisez **Renvoyer à l'usager** depuis la fiche de la facture.

## 6.6 L'export

**À quoi ça sert** — Transmettre la liste des factures au service financier ou la retravailler dans un tableur.

**Qui** — Tous les agents qui ont accès à la page Paiements.

**Comment faire**

1. Réglez les onglets, la recherche et les filtres pour n'afficher que les factures voulues (par exemple **Payées** sur une période).
2. Cliquez sur **Export CSV**.
3. Ouvrez le fichier obtenu dans votre tableur.

**Règles à connaître**

- L'export reprend la sélection affichée (onglet et filtres), sur toutes les pages de la liste, et pas seulement la page visible.

## 6.7 Le paiement en ligne (PayFiP)

**À quoi ça sert** — Laisser l'usager régler sa facture par carte depuis son espace, sur PayFiP, le site de paiement de la Direction générale des Finances publiques. Le règlement s'enregistre tout seul sur la facture : rien à saisir.

**Qui** — Les usagers paient ; les agents qui ont accès à la page Paiements suivent les paiements en ligne. L'administrateur ouvre le service (chapitre 9.23).

![Le journal des paiements en ligne](captures/paiements-en-ligne.webp)
*Figure — Le journal des paiements en ligne : chaque paiement ouvert par un usager, sa référence PayFiP et ce qu'il est devenu.*

**Ce que l'on voit**

- Sur le portail, un bouton **Payer en ligne** sur chaque facture « À payer » (acompte, solde, totalité, complément, frais d'annulation). Une caution n'en porte pas : elle se règle en régie. Le bouton n'apparaît que si le service du dossier a une régie raccordée à PayFiP (ch. 9.23) : le paiement lui est adressé.
- Sur la fiche d'une facture, le règlement reçu apparaît dans **Paiements** avec le mode **En ligne (PayFiP)** et le numéro d'autorisation, sans agent dans « Saisi par ». La rubrique **Paiements en ligne** liste les tentatives de l'usager.
- Sur la page Paiements, le bouton **Paiements en ligne** ouvre le journal. Ses onglets : **À rapprocher**, **Sans réponse**, **En cours**, **Payés**, **Sans suite** (abandonnés, refusés, expirés), **Tous**. Le bouton passe au rouge et annonce le nombre de paiements « à rapprocher » ou « sans réponse » dès qu'il y en a.
- **Sans réponse** : les paiements pour lesquels PayFiP n'a rendu ni résultat ni abandon en vingt-quatre heures. Vérifiez auprès de la régie si la somme a été reçue. Le paiement y reste sept jours, le temps qu'il est encore relu ; passé ce délai il ne figure plus que dans **Sans suite**.
- **Par service** : le journal indique sous chaque dossier son service, c'est-à-dire la régie à qui le paiement est allé (son numéro client figure sous la référence ; en mode simulateur, comme sur la figure, on y lit « simulateur »), et le filtre **Services** n'affiche que les paiements d'une régie.
- **Qui est prévenu** : quand un paiement entre dans **À rapprocher** ou dans **Sans réponse**, les membres du service du dossier qui ont le droit de modifier les paiements (à défaut, tous les agents qui l'ont) et les administrateurs reçoivent une notification (cloche) et un courriel (modèle « Paiement en ligne à vérifier », pour ceux qui acceptent les courriels). Tant qu'il en reste un, l'entrée **Paiements** du menu porte un triangle d'alerte, dont l'infobulle donne le nombre ; un agent rattaché à des services n'y compte, comme sur le bouton, que les paiements de leurs dossiers.

![Le bouton Paiements en ligne en alerte](captures/paiements-alerte.webp)
*Figure — la page Paiements quand un paiement en ligne réclame quelqu'un : le bouton **Paiements en ligne** passe au rouge et dit combien sont « à rapprocher » ou « sans réponse ».*

![L'onglet Sans réponse du journal](captures/paiements-en-ligne-alerte.webp)
*Figure — l'onglet **Sans réponse** du journal : un paiement resté vingt-quatre heures sans réponse de PayFiP, à vérifier auprès de la régie. Dans le menu, le triangle d'alerte sur **Paiements** le signale depuis n'importe quel écran.*

**Comment ça se passe**

1. L'usager clique sur **Payer en ligne** : il est conduit sur la page de paiement de PayFiP, pour le reste dû de la facture.
2. Il paie, abandonne, ou sa banque refuse ; PayFiP le ramène sur son dossier, où un message dit ce qu'il en est.
3. CityRésa interroge PayFiP : si le paiement est accepté, le règlement est enregistré, la facture passe **Payée**, l'usager reçoit le courriel « paiement reçu » et un dossier signé dont l'acompte est réglé passe **Confirmée**, exactement comme après un encaissement en régie.

**Règles à connaître**

- Le résultat n'est jamais pris sur parole : à chaque retour de l'usager et à chaque notification, CityRésa le relit auprès de PayFiP. Un même paiement ne s'enregistre qu'une fois.
- Si l'usager ferme son navigateur avant de revenir, une tâche planifiée relit les paiements **En cours** : une première fois au bout de trois minutes, puis au plus toutes les trente minutes pour chacun, comme le demande la DGFiP ; le bouton **Vérifier** du journal fait la même chose à la demande. Sans résultat au bout de vingt-quatre heures, la tentative passe **Expirée**, mais elle est encore relue pendant sept jours (une fois par heure, ou par le bouton **Vérifier**) : un paiement dont le résultat arrive tard est enregistré comme les autres. Seul PayFiP clôt une tentative : par un résultat, ou en effaçant l'opération (abandon avant la page de carte, purgé la nuit suivante), qui passe alors **Abandonnée**.
- Chaque clic sur **Payer en ligne** ouvre une nouvelle opération PayFiP : une opération ne sert qu'à une redirection et sa page de paiement ne s'ouvre que dans le quart d'heure. Les opérations précédentes de la facture sont d'abord relues ; un paiement déjà fait est enregistré et rien n'est rouvert.
- **Verrou d'un quart d'heure** : tant qu'un paiement ouvert depuis moins de quinze minutes n'a pas de résultat, la facture est fermée au paiement en ligne (bouton grisé, heure de réouverture indiquée), pour qu'elle ne soit pas payée deux fois. Un abandon ou un refus rendu par PayFiP la rouvre aussitôt ; seul l'usager qui ferme son navigateur sans payer attend la fin du quart d'heure. Le verrou ne couvre pas tout : un usager resté plus de quinze minutes sur la page de PayFiP peut encore y payer. Si deux paiements aboutissaient quand même, le second attend dans **À rapprocher**.
- **À rapprocher** : la régie a reçu la somme, mais la facture ne l'attendait plus (réglée en régie ou annulée pendant que l'usager payait) ou ce que PayFiP renvoie ne correspond pas à la tentative (montant, référence, exercice, ou paiement de test reçu alors que le service est en production). Rien n'est imputé d'office : les agents sont notifiés, remboursent l'usager ou imputent la somme à la main, puis cliquent sur **Rapproché**. Le bouton **Paiements en ligne** de la page Paiements passe au rouge tant qu'il en reste.
- Le mode **En ligne (PayFiP)** n'est pas proposé à la saisie manuelle d'un règlement : seul le service l'écrit.
- En mode **simulateur** (chapitre 9.23), un écran de CityRésa remplace PayFiP et rien n'est encaissé : il sert aux essais et aux démonstrations.

> **Astuce** — Les règlements reçus en régie, par chèque, virement, carte sur place ou mandat administratif continuent de se saisir à la main comme décrit en 6.3.
