# PayFiP : courriels à envoyer avant la recette

Deux brouillons rédigés le 14 décembre 2026, à adapter et à envoyer par la collectivité. Ils
portent les questions restées ouvertes dans `docs/PAYFIP-CONFORMITE.md` (§ 3 et § 4) et
auxquelles seuls la régie ou la DGFiP peuvent répondre. Reporter les réponses dans cette note.

Aucun n'a été envoyé à la date de rédaction.

La Ville a deux régies concernées, celle du service des sports et celle du service communication
(la Vie associative ne fait pas payer) : le premier courriel est à adresser à chacune, et le second
gagne à demander à la DDFiP si chaque régie reçoit bien son propre numéro client PayFiP.

## 1. À la régie : trois questions avant la recette

Retirer le paragraphe sur le numéro client si la convention PayFiP n'est pas encore signée.

```text
Objet : CityRésa – paiement en ligne PayFiP : trois questions avant la recette

Bonjour,

Nous préparons l'ouverture du paiement en ligne par carte (PayFiP) dans CityRésa, l'application de réservation des salles et équipements municipaux. L'usager pourra régler ses factures d'acompte et de solde depuis son espace en ligne ; les cautions resteront réglées en régie.

Avant de lancer les essais, j'ai besoin de votre avis sur trois points.

1. Titres de recette sur les factures impayées

Lorsqu'une facture reste impayée, émettez-vous un titre de recette ? Si oui, au bout de quel délai ?

La DGFiP interdit de payer en ligne une facture passée en titre. Aujourd'hui, CityRésa laisse une facture payable en ligne tant qu'elle n'est pas réglée. Si vous émettez des titres, il faudra prévoir de fermer ces factures au paiement en ligne.

2. Prélèvement

La convention PayFiP de la régie ouvrira-t-elle le paiement par prélèvement, en plus de la carte ?

Un prélèvement est annoncé « payé » par PayFiP dès sa validation, mais la banque peut le rejeter plusieurs jours après. CityRésa ne gère pas encore ce cas : la facture resterait marquée payée à tort. Si le prélèvement est ouvert, nous devons le traiter avant la mise en service.

3. Exercice comptable des factures anciennes

PayFiP n'accepte que l'exercice en cours ou le précédent. Pour une facture émise il y a plus d'un an et payée en ligne, CityRésa transmettrait donc l'exercice précédent et non celui de la facture. La facture reste identifiée par son numéro.

Cela vous convient-il, ou préférez-vous que ces factures anciennes ne soient pas payables en ligne ?

Par ailleurs, dès que vous aurez le numéro client PayFiP de la régie (six chiffres, attribué à la signature de la convention), pouvez-vous me le communiquer ? Il nous permettra de commencer les paiements de test.

Je reste à votre disposition pour en parler de vive voix si c'est plus simple.

Bien cordialement,
```

## 2. À la DDFiP : schémas du web service

Destinataire : le correspondant moyens de paiement de la DDFiP. La partie 3 peut être retirée
pour un courriel centré sur les schémas ; la dernière phrase suppose que la convention n'est pas
encore signée.

```text
Objet : PayFiP régie, mode web service – demande des schémas XSD du service PaiementSecuriseService

Bonjour,

La Ville de Châtillon prépare le raccordement de son application de réservation de salles (CityRésa) à PayFiP, en mode régie, par web service. Le développement est fait à partir du guide de mise en œuvre de juin 2025 ; nous n'avons encore effectué aucun appel réel.

1. Schémas XSD

Le WSDL publié à l'adresse https://www.payfip.gouv.fr/tpa/services/securite?wsdl renvoie, pour la définition des types, à trois schémas :

- PaiementSecuriseService_schema1.xsd
- PaiementSecuriseService_schema2.xsd
- PaiementSecuriseService_schema3.xsd

Ces trois fichiers ne sont pas accessibles (erreur 403), et l'annexe 7 du guide ne les reproduit pas. Pourriez-vous nous les transmettre ?

2. À défaut, une précision

Notre seule incertitude porte sur l'identifiant d'opération dans la requête recupererDetailPaiementSecurise : la balise attendue s'écrit-elle « idOp » ou « idop » ? Le guide emploie les deux écritures selon les pages.

3. Trois questions complémentaires

- Adresse du service : le WSDL répond aussi bien sur www.payfip.gouv.fr que sur www.tipi.budget.gouv.fr, cette dernière étant celle du guide. Laquelle devons-nous utiliser en production ?
- Paiement d'activation : débite-t-il réellement la carte utilisée ? Si oui, nous conviendrons du remboursement avec le régisseur.
- Notification : combien de temps PayFiP attend-il la réponse de notre serveur à l'appel de notification, et celui-ci est-il renouvelé en cas d'échec ?

Nous vous communiquerons le nom de domaine, le certificat et l'adresse de notification dès que la convention sera signée et le numéro client attribué.

Je vous remercie par avance et reste à votre disposition.

Bien cordialement,
```
