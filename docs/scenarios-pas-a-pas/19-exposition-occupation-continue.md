# Scénario 19 — Une exposition de plusieurs jours (occupation continue)

**Ce que l'on va faire** — Une exposition reste installée cinq jours dans une salle : les grilles
et les tables ne bougent pas, même la nuit. On réserve donc la salle pour toute la période, avec
des séances qui sont les heures d'ouverture au public. On lit d'abord un dossier de ce type dans
le jeu de démonstration, puis on en crée un, on constate que personne d'autre ne peut prendre
la salle entre deux jours, et on voit comment libérer ou retenir la salle depuis la fiche.

**Durée** — 15 minutes.

**Comptes** — Sophie Martin. Le mot de passe commun des comptes de démonstration est dans le
`README.md`.

**Avant de commencer** — Une seule fenêtre suffit, celle du back-office
(`http://localhost:3000`). Les dates du jeu de démonstration dépendent du jour de son
chargement : celles de ce scénario se lisent à l'écran.

## A. Lire un dossier en occupation continue

> **Vous êtes** Sophie Martin, gestionnaire. Fenêtre du back-office.

1. Connectez-vous. Dans le menu de gauche, cliquez sur **Réservations** et ouvrez le dossier
   R260008 (« Démonstration et initiation à l'aïkido », Salle Henri Matisse).

   ✔ **Résultat attendu** : le dossier compte cinq créneaux, un par jour, de 10 h à 19 h. Dans
   la section **Événement**, la ligne **Récurrence** indique « Chaque jour, 5 fois » et la ligne
   **Occupation** : « Continue : l'espace et le matériel restent réservés du … au …, entre les
   créneaux aussi. » Au-dessus de la liste des créneaux, le bouton s'appelle **Libérer entre les
   créneaux**.

2. Notez les dates du premier et du dernier créneau. Dans le menu de gauche, cliquez sur
   **Matériel**, puis sur le bouton **Planning**, et avancez jusqu'à la semaine du dossier.

   ✔ **Résultat attendu** : sur la ligne **Grilles d'exposition**, 20 grilles sur 40 sont
   retenues chacun des cinq jours.

3. Dans le menu de gauche, cliquez sur **Planning**, passez en vue **Jour** sur l'un des jours
   du dossier et survolez son créneau.

   ✔ **Résultat attendu** : l'infobulle se termine par « Occupation continue : l'espace reste
   réservé du … au … ».

## B. Créer une exposition

4. Dans **Planning**, repérez une semaine où la **Salle Gabriel Péri** reçoit la séance du
   samedi matin de « Éveil à la danse des tout-petits » (un samedi sur deux, de 9 h 30 à
   11 h 30). Notez le mardi et le samedi de cette semaine.

5. Dans la barre du haut, cliquez sur **Nouvelle réservation**. Choisissez l'espace **Salle
   Gabriel Péri** et cliquez sur **Appliquer**. Choisissez l'usager **Atelier Numérique SAS**.

6. Saisissez la **Date** du mardi noté, l'**Heure de début** `14:00` et l'**Heure de fin**
   `18:00`. Activez **Répéter ce créneau**, choisissez la fréquence **Chaque jour** et, dans
   **Jusqu'au**, le samedi noté. Saisissez l'objet `Exposition des créateurs` et `40`
   participants.

   ✔ **Résultat attendu** : le devis annonce « 5 créneaux · Chaque jour, jusqu'au … », sans
   alerte. Le samedi, l'exposition n'ouvre qu'à 14 h : la séance de danse du matin ne la gêne
   pas.

7. Dans le bloc de la récurrence, activez **Occupation continue (exposition, salon :
   l'installation reste en place)**.

   ✔ **Résultat attendu** : le devis affiche « Créneau indisponible : du Mar. … à 14h00 au
   Sam. … à 18h00 (R260002 · Éveil à la danse des tout-petits) ». La salle doit être libre d'un
   bout à l'autre, et la séance du samedi matin tombe entre deux jours de l'exposition.

8. Décalez la demande d'une semaine : changez la **Date** pour le mardi suivant et **Jusqu'au**
   pour le samedi suivant.

   ✔ **Résultat attendu** : l'alerte disparaît. Le total reste celui de cinq séances de quatre
   heures : le tarif se compte sur les séances, pas sur les nuits.

9. Cliquez sur **Créer la réservation**.

   ✔ **Résultat attendu** : « Réservation R26… créée · À traiter · 5 créneaux. » La fiche
   porte la ligne **Occupation** « Continue : … du Mar. … à 14h00 au Sam. … à 18h00, entre les
   créneaux aussi. » Si le module **Personnel de service** est actif, chaque créneau porte sa
   propre pastille **À couvrir** : le personnel n'est demandé que pendant les séances.

## C. Personne d'autre ne prend la salle entre deux jours

10. Cliquez sur **Nouvelle réservation**, choisissez de nouveau la **Salle Gabriel Péri** et un
    usager. Saisissez le mercredi de l'exposition, de `19:00` à `22:00`, un objet et un nombre
    de participants.

    ✔ **Résultat attendu** : le devis affiche « Créneau indisponible : Mer. … · 19h00 - 22h00
    (R26… · Exposition des créateurs (occupation continue)) ». L'exposition est fermée à cette
    heure, mais la salle reste prise.

11. Cliquez sur **Annuler** pour quitter la saisie sans rien créer.

## D. Libérer ou retenir la salle depuis la fiche

12. Rouvrez le dossier de l'exposition. Au-dessus de la liste des créneaux, cliquez sur
    **Libérer entre les créneaux**.

    ✔ **Résultat attendu** : « L'espace et le matériel sont de nouveau libres entre les
    créneaux. » La ligne **Occupation** disparaît, le bouton devient **Occupation continue** et
    l'**Historique** porte « Occupation continue levée ». Une demande du mercredi soir (étape 10)
    serait maintenant acceptée.

13. Cliquez sur **Occupation continue**.

    ✔ **Résultat attendu** : une fenêtre demande confirmation : « Réserver l'espace et le
    matériel sans interruption du Mar. … à 14h00 au Sam. … à 18h00, entre les créneaux aussi ? »

14. Cliquez sur **Confirmer**.

    ✔ **Résultat attendu** : « Occupation continue : l'espace et le matériel restent réservés
    entre les créneaux. » La ligne **Occupation** revient. Si un autre dossier avait pris la
    salle ou le matériel entre deux jours, la bascule serait refusée en le nommant.

## Ce qu'il faut retenir

- Sans **occupation continue**, un dossier de plusieurs créneaux ne tient l'espace et le
  matériel que pendant ses créneaux : entre deux séances, un autre dossier peut les prendre.
- Avec elle, l'espace et le matériel sont tenus du premier début à la dernière fin, nuits
  comprises. La demande n'est acceptée que si tout cet intervalle est libre.
- Les créneaux restent les **heures d'ouverture** : le tarif, les horaires d'ouverture de
  l'espace et le personnel de service se comptent sur eux.
- L'option se pose à la saisie, au portail comme au back-office, dans le bloc **Répéter ce
  créneau** ; un agent peut la poser ou la lever ensuite depuis la fiche.
- Sur une série hebdomadaire, l'occupation continue bloquerait l'espace toute la saison : la
  confirmation rappelle la période avant de l'appliquer.
