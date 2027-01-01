# CityRésa — scénarios pas à pas

Ce document reprend les dix-neuf scénarios de test et de prise en main de `docs/SCENARIOS.md`,
dans une version **guidée** : chaque action est décrite (où cliquer, quoi saisir), sous le compte
de la personne qui la fait, et suivie du **résultat attendu**. Il s'adresse à quelqu'un qui
découvre l'outil, ou qui veut dérouler un test sans rien avoir à deviner.

Les deux versions disent la même chose :

- `docs/SCENARIOS.md` est la version **synthétique** : un tableau par scénario, pour qui connaît
  déjà l'application et veut aller vite ;
- ce document est la version **pas à pas** : les mêmes étapes et les mêmes constats, détaillés.

La grille de suivi et la liste des écarts sont à la fin de la version synthétique.

## Préparer le poste

1. Rechargez le jeu de démonstration pour partir d'une base connue. Cette commande vide les
   données de démonstration et les recrée ; elle retire aussi les comptes et les rôles d'essai
   créés en jouant les scénarios :

   ```powershell
   pnpm db:demo --reset
   ```

2. Lancez le serveur de développement et gardez sa **console** visible : c'est là que se lisent
   les courriels.

   ```powershell
   pnpm dev
   ```

3. Ouvrez deux fenêtres de navigateur :

   - une fenêtre normale pour le **back-office**, à l'adresse `http://localhost:3000` : c'est
     l'outil des agents, des élus et de l'administrateur ;
   - une fenêtre de navigation privée pour le **portail**, à l'adresse
     `http://localhost:3000/portail` : c'est l'espace des usagers.

   Vous jouez ainsi l'agent et l'usager en même temps, sans vous déconnecter à chaque étape.

4. Vérifiez que **le portail est ouvert** : connecté en administrateur, ouvrez
   **Paramètres** dans la rubrique **ADMINISTRATION**, puis l'onglet **Portail**. Le bandeau doit
   indiquer « Le portail est ouvert. ». Les scénarios 1 à 16 et 18 le supposent ; le scénario 17, qui
   le ferme, se joue en dernier.

## Se connecter et se déconnecter

- **Back-office** : sur `http://localhost:3000`, saisissez l'**Adresse de courriel** et le **Mot
  de passe**, puis cliquez sur **Se connecter**. Pour changer de compte, cliquez sur votre nom en
  bas à gauche, puis sur **Déconnexion**.
- **Portail** : sur `http://localhost:3000/portail`, cliquez sur **Se connecter**. Pour changer
  de compte, cliquez sur votre prénom en haut à droite, puis sur **Déconnexion**.

Les agents et les usagers passent par la même page de connexion : c'est le compte qui décide de
l'endroit où l'on arrive.

## Courriels, SMS et codes de signature

Rien ne part réellement. Les courriels et les SMS sont **simulés** et s'affichent dans la console
du serveur, sous les lignes « Courriel (simulé) → … » et « SMS (simulé) → … ». C'est là que vous
lisez :

- le **code de signature** à six chiffres d'une convention ou d'une attestation ;
- le texte des courriels reçus par l'usager (accusé de réception, acceptation, facture, rappel) ;
- le **lien d'activation** d'un compte invité à l'ouverture du portail (scénario 17).

Les dossiers « À signer » déjà présents dans le jeu de démonstration se signent avec le code
indiqué dans le `README.md`, section « Comptes de démonstration ».

## Les comptes

Le mot de passe commun des comptes de démonstration est dans le `README.md` ; celui de
l'administrateur est celui affiché par `pnpm db:init`.

| Qui | Compte | Ce qu'il est | Service |
| --- | --- | --- | --- |
| Sophie Martin | `sophie.martin@exemple.fr` | Agent, rôle Gestionnaire, secteur Salles | Vie associative (responsable) et Communication |
| Karim Benali | `karim.benali@exemple.fr` | Agent, rôle Agent instructeur, secteur Sports | Service des sports (responsable) |
| Nadia Lefèvre | `nadia.lefevre@exemple.fr` | Agent, rôle Agent, secteur Salles | Communication |
| Camille Roche | `camille.roche@exemple.fr` | Agent, rôle Agent, secteur Salles | Communication (responsable) |
| Hélène Petit | `helene.petit@exemple.fr` | Agent, rôle Financier, sans secteur | Aucun : régie, encaisse pour tous |
| Pierre Durand | `pierre.durand@exemple.fr` | Élu, sans secteur | Délégation « Sports, vie associative et fêtes » |
| Administrateur | compte de `pnpm db:init` | Administrateur | — |
| Martine Dupont | `martine.dupont@exemple.fr` | Usager | Particulier de la commune |
| Antoine Garcia | `antoine.garcia@exemple.fr` | Usager | Particulier extérieur |
| Julien Bernard | `julien.bernard@exemple.fr` | Usager | Entreprise (Atelier Numérique SAS) |
| Sandra Da Silva | `sandra.da-silva@exemple.fr` | Usager | Association non sportive (Around dance) |
| Madeleine Legouez | `madeleine.legouez@exemple.fr` | Usager | Association (Espace Yoga) |
| Rédouane El Bennane | `redouane.el-bennane@exemple.fr` | Usager | Association sportive (ASCB, basket) |
| Jean-Luc Vandamme | `jean-luc.vandamme@exemple.fr` | Usager | Association sportive (TTMC, tennis de table) |
| Josette Nickels | `josette.nickels@exemple.fr` | Usager | Association extérieure (GAMA), fiche à valider |
| Léa Fontaine | `lea.fontaine@exemple.fr` | Usager | Service interne (Service Culturel) |
| Hervé Morat | `herve.morat@exemple.fr` | Usager | Association (ABAC, badminton), tarif payant sur le terrain multisport |

La Ville compte trois services. La **Communication** a absorbé l'ancien Service des fêtes : elle
loue les salles aux particuliers et aux entreprises, et travaille avec la **Vie associative**,
qui met les mêmes salles à disposition des associations. Le **Service des sports** gère les
équipements sportifs.

## Comment lire un scénario

- L'encadré **Vous êtes** dit quel compte prendre et dans quelle fenêtre. Un nouvel encadré veut
  dire : changez de compte, ou passez dans l'autre fenêtre.
- Chaque étape numérotée est **une action**. Les libellés en gras sont ceux de l'écran.
- La ligne **✔ Résultat attendu** dit ce qui doit être vrai après l'étape. Si ce n'est pas le
  cas, notez le numéro du scénario et de l'étape dans la grille de suivi de la version
  synthétique.
- Les dates sont données en relatif (« dans trois semaines ») : choisissez un jour ouvré, hors
  jours fériés.
- Les numéros de dossier (R260016, S270002…) sont ceux du jeu de démonstration fraîchement
  rechargé. Un numéro porte l'année de sa création sur deux chiffres : une pièce créée pendant un
  scénario s'écrit ici « R… », « F… », « C… » ou « A… », soit R26…, puis R27… à partir du
  1er janvier 2027. Un dossier de subvention porte l'année de son exercice (S27…).

## Les scénarios

| N° | Scénario | Service | Durée |
| --- | --- | --- | --- |
| 1 | Tour d'horizon : qui voit quoi | Tous | 15 min |
| 2 | Un particulier loue une salle | Communication | 40 min |
| 3 | Une entreprise réserve, modifie, annule | Communication | 30 min |
| 4 | Une association réserve une salle | Vie associative | 25 min |
| 5 | Les créneaux de la saison | Service des sports | 35 min |
| 6 | Le personnel de service | Service des sports | 30 min |
| 7 | La Ville est prioritaire | Tous | 20 min |
| 8 | Une demande de subvention | Vie associative, élu | 40 min |
| 9 | Ce que voit et fait un élu | Élu | 10 min |
| 10 | La Communication suit et remplace | Communication | 20 min |
| 11 | Encaisser, relancer, corriger | Communication | 20 min |
| 12 | La fin de l'année | Vie associative | 15 min |
| 13 | Faire vivre l'outil | Administrateur | 20 min |
| 14 | Décrire un circuit | Administrateur | 30 min |
| 15 | Deux services, les mêmes salles | Tous | 25 min |
| 16 | Trois comptes, trois services | Tous | 20 min |
| 17 | Démarrer sans portail, puis l'ouvrir | Administrateur, Vie associative | 35 min |
| 18 | Payer une facture en ligne | Administrateur, Communication | 15 min |
| 19 | Une exposition de plusieurs jours | Communication | 15 min |
| 20 | Un terrain sans convention | Service des sports | 15 min |
