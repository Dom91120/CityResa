# PayFiP : courriels à envoyer avant la recette

Deux brouillons rédigés le 14 décembre 2026, à adapter et à envoyer par la collectivité. Ils
portent les questions restées ouvertes dans `docs/PAYFIP-CONFORMITE.md` (§ 3 et § 4) et
auxquelles seuls la régie ou la DGFiP peuvent répondre. Reporter les réponses dans cette note.

Aucun n'a été envoyé à la date de rédaction.

La Ville a deux régies concernées, celle du service des sports et celle du service communication
(la Vie associative ne fait pas payer). CityRésa porte donc un numéro client PayFiP par service et
adresse chaque paiement à la régie du service du dossier. Le premier courriel est à envoyer à
chacune des deux régies ; le second demande à la DDFiP si chaque régie reçoit bien son propre
numéro client, hypothèse sur laquelle ce fonctionnement repose (`docs/PAYFIP-CONFORMITE.md`, § 3).

## 1. À chaque régie : quatre questions avant la recette

À envoyer séparément au régisseur des sports et à celui de la communication.

```text
Objet : CityRésa – paiement en ligne PayFiP : quatre questions avant la recette

Bonjour,

Nous préparons l'ouverture du paiement en ligne par carte (PayFiP) dans CityRésa, l'application de réservation des salles et équipements municipaux. L'usager pourra régler ses factures d'acompte et de solde depuis son espace en ligne ; les cautions resteront réglées en régie.

Chaque paiement en ligne sera adressé à la régie du service qui a traité la réservation : la vôtre pour les dossiers de votre service, et elle seule. Les agents de votre service qui gèrent les paiements seront prévenus si un paiement demande une vérification.

Avant de lancer les essais, j'ai besoin de votre avis sur quatre points.

1. Titres de recette sur les factures impayées

Lorsqu'une facture reste impayée, émettez-vous un titre de recette ? Si oui, au bout de quel délai ?

La DGFiP interdit de payer en ligne une facture passée en titre. Aujourd'hui, CityRésa laisse une facture payable en ligne tant qu'elle n'est pas réglée. Si vous émettez des titres, il faudra prévoir de fermer ces factures au paiement en ligne.

2. Prélèvement

La convention PayFiP de la régie ouvrira-t-elle le paiement par prélèvement, en plus de la carte ?

Un prélèvement est annoncé « payé » par PayFiP dès sa validation, mais la banque peut le rejeter plusieurs jours après. CityRésa ne gère pas encore ce cas : la facture resterait marquée payée à tort. Si le prélèvement est ouvert, nous devons le traiter avant la mise en service.

3. Exercice comptable des factures anciennes

PayFiP n'accepte que l'exercice en cours ou le précédent. Pour une facture émise il y a plus d'un an et payée en ligne, CityRésa transmettrait donc l'exercice précédent et non celui de la facture. La facture reste identifiée par son numéro.

Cela vous convient-il, ou préférez-vous que ces factures anciennes ne soient pas payables en ligne ?

4. Convention et numéro client PayFiP de votre régie

Votre régie a-t-elle, ou aura-t-elle, sa propre convention PayFiP et son propre numéro client (six chiffres, attribué par la DGFiP à la signature), distinct de celui des autres régies de la Ville ? C'est ce numéro qui dirige les paiements vers votre régie.

Si oui, pouvez-vous me le communiquer dès que vous l'aurez ? Il nous permettra de commencer les paiements de test, qui se feront régie par régie.

Je reste à votre disposition pour en parler de vive voix si c'est plus simple.

Bien cordialement,
```

## 2. À la DDFiP : schémas du web service

Destinataire : le correspondant moyens de paiement de la DDFiP. La partie 3 peut être retirée
pour un courriel centré sur les schémas, mais ses deux premières questions (les régies) sont
celles dont dépend l'organisation retenue ; la dernière phrase suppose que les conventions ne
sont pas encore signées.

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

3. Questions complémentaires

- Régies : la Ville a deux régies qui encaisseront en ligne par la même application, celle du service des sports et celle du service communication. Chacune reçoit-elle son propre numéro client PayFiP, avec sa propre convention ? Notre application adresse chaque paiement à la régie concernée par son numéro client.
- Si oui, le nom de domaine, le certificat et l'adresse de notification se déclarent-ils une fois pour l'application ou pour chaque numéro client ? Les essais et le paiement d'activation sont-ils à faire pour chacun ?
- Adresse du service : le WSDL répond aussi bien sur www.payfip.gouv.fr que sur www.tipi.budget.gouv.fr, cette dernière étant celle du guide. Laquelle devons-nous utiliser en production ?
- Paiement d'activation : débite-t-il réellement la carte utilisée ? Si oui, nous conviendrons du remboursement avec le régisseur.
- Notification : combien de temps PayFiP attend-il la réponse de notre serveur à l'appel de notification, et celui-ci est-il renouvelé en cas d'échec ?

Nous vous communiquerons le nom de domaine, le certificat et l'adresse de notification dès que les conventions seront signées et les numéros clients attribués.

Je vous remercie par avance et reste à votre disposition.

Bien cordialement,
```
