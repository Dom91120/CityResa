# CLAUDE.md

« CityRésa » : gestion des réservations des espaces municipaux (salles, équipements sportifs,
matériel), des usagers (associations, entreprises, particuliers, services) et des demandes de
subvention des associations, pour la Ville de Châtillon. Même socle technique que
`../sentinelle-next` (Next.js 16, Prisma 7 / PostgreSQL 18, Better Auth, Bootstrap + feuille
maison, formulaires POST réécrits vers `/envoi`, CSP à nonce). Thème Vert.
Les conventions de code vivent dans `docs/CONVENTIONS.md`, le périmètre fonctionnel dans
`docs/CAHIER-DES-CHARGES.md` (organisation des services et écarts à traiter aux § 2 et § 8),
les scénarios de test et de prise en main dans `docs/SCENARIOS.md` (version synthétique) et
`docs/scenarios-pas-a-pas/` (les mêmes, guidés action par action : à tenir à jour ensemble), le guide utilisateur (captures, parcours métier) dans `docs/guide/` :
un changement visible à l'écran s'y reporte (texte, capture, PDF).

## Commandes

```powershell
pnpm dev                 # serveur de développement (port 3000)
pnpm lint ; pnpm typecheck ; pnpm test
pnpm build
pnpm db:migrate          # migrations Prisma (dev)
pnpm db:init             # rôles, référentiels, modèles de courriel, compte admin
pnpm db:demo             # jeu de données de démonstration (sites, espaces, usagers, réservations)
pnpm db:demo --reset --guide   # le recharge à l'instant que le guide décrit (dates, numéros, montants de docs/guide) : à faire avant de refaire des captures
pnpm tsx prisma/seed-processus.ts   # services, délégation et circuits de démonstration sur une base déjà chargée
node scripts/build-lucide-sprite.mjs   # régénère public/vendor/lucide.svg après ajout d'une icône
pnpm illustration        # refait l'illustration de la connexion (captures du portail, serveur dev + démo)
pnpm tsx scripts/regenerer-convention.ts <id>   # réédite la convention d'un dossier hors interface
pnpm tsx scripts/regenerer-dossier-subvention.ts [id…] [--deposes]   # réédite le PDF enregistré des dossiers de subvention (sans argument : ceux qui en ont déjà un)
pnpm tsx scripts/apercu-editions.ts <espaceId> <lundi> <dossier>   # PDF + PNG du planning semaine, de la semaine type et de la feuille de salle
pnpm tsx scripts/avoirs-retroactifs.ts [--essai]   # donne leur avoir aux factures annulées avant la mise en place des avoirs
pnpm tsx scripts/executer-tache.ts <id>   # lance une tâche planifiée hors interface (ex. options, solde, rappels_usagers, rgpd, planning_hebdo, planning_personnel, affectation_personnel, payfip)
node scripts/captures-guide.mjs [nom…]   # captures du guide (serveur dev + démo ; GUIDE_ADMIN / GUIDE_ADMIN_MDP pour l'administration ; dossiers, factures et blocages désignés par titre, numéro ou motif, résolus par scripts/reperes-guide.ts ; l'alerte et le verrou PayFiP sont photographiés sur deux paiements posés puis retirés par scripts/scene-payfip.ts)
node scripts/guide-pdf.mjs   # rassemble docs/guide en CityResa-guide-utilisateur.pdf
node scripts/scenarios-pdf.mjs   # met docs/SCENARIOS.md en page dans docs/CityResa-scenarios.pdf
node scripts/scenarios-pdf.mjs --pas-a-pas   # la version guidée (docs/scenarios-pas-a-pas/) dans docs/CityResa-scenarios-pas-a-pas.pdf
node scripts/scenarios-pdf.mjs --fichier docs/QUESTIONS-AUX-SERVICES.md   # un autre document de docs/ mis en page de même (ici les questions à poser aux services, à tenir à jour avec leurs réponses)
pnpm tsx scripts/audit-accessibilite.ts [pages…]   # audit d'accessibilité (règles RGAA maison, Chromium) ; AUDIT_EMAIL / AUDIT_MDP pour les pages connectées
```

Base locale : conteneur Docker `cityresa-pg` (PostgreSQL 18, port 5435) ; voir `.env.example`.

## Conventions

- UI et messages en français. Deux populations : AGENTS (back-office, `src/app/(app)`) et
  USAGERS (portail, `src/app/(portail)`). Droits par catégorie et par rôle (`src/server/guards.ts`).
- Toute écriture passe par une route POST sous `src/app/envoi/…` : CSRF vérifié, session requise
  puis `requireEdit` / `requireDelete` / `requireAdmin` / `requireUsager`.
- Toute règle métier (créneaux, récurrences, tarifs, transitions de statut) vit dans `src/lib`
  (pure, testée) ou `src/server/reservations.ts` ; les pages n'en réimplémentent aucune.
- Circuits et services : règles pures dans `src/lib/circuits.ts` (critères, conditions,
  aiguillage, contrôles), base dans `src/server/circuits.ts` ; un circuit place des
  contrôles (relecture, avis, visa) avant les passages du cycle de statuts, et règle le parcours
  de ses dossiers (`src/lib/parcours-circuit.ts` : convention à signer, demande de complément,
  statut de naissance ; `src/server/parcours-circuit.ts` ; pour une subvention, le passage en
  commission, `src/lib/subventions.ts`). Les écrans lisent le parcours du dossier, ils ne
  supposent pas le cycle complet.
- Workflow libre (cahier des charges § 9, en cours, lot 1 livré) : un circuit de réservation
  enregistre ses statuts, ses passages et sa naissance (`src/lib/workflow.ts` ; clé `workflow`
  de la définition, écrite par `ecrireDefinition`). Un statut appartient à une **famille** (une
  par statut principal du socle) ou est une **attente** rattachée à un statut principal. Tant
  que les lots 2 et 3 ne sont pas finis, le workflow du dossier est celui que décrit son
  `Parcours` ; `changerStatut` décide déjà par la famille du statut d'arrivée.
  Hors de la fiche, rien ne cite un statut par son nom : une requête filtre sur la colonne
  `famille` du dossier, une règle lit `statutSocle(r)` (`src/lib/constantes.ts`).
- Vocabulaire, à l'écran comme dans la documentation : **statut** (la pastille), **passage**
  (d'un statut à un autre), **contrôle** (relecture, avis ou visa d'un circuit : « Mes
  contrôles »), **étape** ou jalon (une position sur la frise, rien d'autre). Le code, les
  adresses (`/etapes`) et la base gardent `etape` dans leurs identifiants.
- Un module entier se déclare dans `src/server/features.ts` ; un réglage dans
  `src/server/config-store.ts` (clé `MANAGED`, repli `.env`).
- Paiement en ligne PayFiP (mode web service) : règles pures dans `src/lib/payfip.ts`, appels et
  imputation dans `src/server/payfip.ts`. Une régie par service : le numéro client se porte sur le
  service (`Service.payfipNumcli`), un paiement va à la régie du service du dossier. Le résultat d'un paiement se relit toujours auprès de
  PayFiP (`verifierTentative`) ; ni le retour du navigateur ni la notification ne sont crus.
  L'état de la conformité au guide de la DGFiP (corrigé, ouvert, non vérifié) se tient dans
  `docs/PAYFIP-CONFORMITE.md`, à mettre à jour avec toute évolution du paiement en ligne.
- Dates : instants `timestamptz` en base, saisie et affichage en heure de Paris (`src/lib/paris-time.ts`).
- Schéma : toute évolution passe par une migration Prisma.
- Compte admin : mot de passe aléatoire affiché en console, jamais de mot de passe par défaut.
