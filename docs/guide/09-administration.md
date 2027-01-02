# 9. Administration

Ce chapitre décrit les écrans réservés aux administrateurs : réglages généraux, comptes et droits, listes de valeurs, calendrier des saisons, courriels automatiques, journal d'audit, tâches automatiques et sauvegardes.

## 9.1 Accéder à l'administration

**À quoi ça sert** — Toutes les fonctions d'administration sont regroupées dans la rubrique **ADMINISTRATION** de la barre latérale.

**Qui** — Uniquement les comptes au rôle **Administrateur**. Les autres agents ne peuvent pas ouvrir ces pages ; seul **Circuits et services** se consulte aussi avec un rôle qui en a la lecture, comme Gestionnaire (chapitre 12). Les figures de ce chapitre ont été prises avec le compte « Admin CityRésa », administrateur.

**Ce que l'on voit** — Sous la rubrique GÉNÉRAL, la rubrique **ADMINISTRATION** contient : **Paramètres**, **Comptes**, **Rôles & permissions**, **Circuits et services** (chapitre 12), **Référentiels**, **Calendrier des saisons**, **Modèles de courriel**, **Courriels envoyés** (9.22), **Journal d'audit**, **Tâches planifiées**, **Sauvegardes**.

**Comment faire**

1. Cliquez sur le titre **ADMINISTRATION** pour déplier ou replier la rubrique. L'application se souvient de votre choix ; elle reste ouverte tant que vous êtes sur une page d'administration.
2. Cliquez sur l'écran voulu.

## 9.2 Paramètres : principe et onglet Collectivité

**À quoi ça sert** — La page **Paramètres** règle le fonctionnement de CityRésa. L'onglet **Collectivité** contient l'identité de la Ville, reprise sur le portail, les conventions, les factures et les courriels.

**Qui** — Administrateurs.

![Paramètres, onglet Collectivité](captures/parametres.webp)
*Figure — L'onglet Collectivité des paramètres : nom, adresse, contacts, signataire des conventions et logo.*

**Ce que l'on voit**

- Les onglets : **Collectivité**, **Portail**, **Réservations**, **Convention**, **Messagerie**, **SMS**, **Paiement en ligne**, **Modules**, **Pièces jointes**, **Apparence**, **Données personnelles**, **Sauvegardes**. Chaque onglet s'enregistre séparément.
- Dans l'onglet **Collectivité** :
  - **Nom de la collectivité** (obligatoire) ;
  - **Adresse** : le code postal qu'elle contient sert à reconnaître les usagers « de la commune » (tarifs résidents, pré-remplissage à l'inscription) ;
  - **Courriel de contact**, **Téléphone**, **Site web** ;
  - **SIRET** de la collectivité (14 chiffres, contrôlé à l'enregistrement) : il figure sur les factures, sous le nom de la collectivité ;
  - **Signataire des conventions** et **Qualité du signataire** (par exemple « Le Maire ») : il signe les conventions et avenants des dossiers dont le service n'a pas son propre signataire (chapitre 12.5), et l'attestation de valorisation ;
  - **Subventions : service à contacter**, son **courriel** et son **téléphone** : rappelés aux associations sur la campagne, le dossier de demande et son PDF (vides, le courriel et le téléphone de la collectivité sont repris) ;
  - **Logo ou blason** : l'aperçu actuel, le bouton **Choisir un fichier** et la case **Retirer le logo actuel**. Le logo est affiché dans la barre latérale, sur le portail, sur les pages de connexion, en en-tête des documents PDF (conventions, factures, plannings) et dans le bandeau des courriels.
- Le bouton **Enregistrer** en bas à droite.

**Comment faire**

1. Ouvrez **Paramètres** dans la rubrique ADMINISTRATION.
2. Cliquez sur l'onglet voulu.
3. Modifiez les champs.
4. Cliquez sur **Enregistrer** en bas de l'onglet. Un message confirme l'enregistrement.

> **Attention** — Enregistrez avant de changer d'onglet : seules les modifications de l'onglet affiché sont prises en compte.

## 9.3 Onglet Portail

**À quoi ça sert** — Régler ce que voient les usagers sur le portail public : ouverture, inscription, textes et pages réglementaires.

**Qui** — Administrateurs.

**Ce que l'on voit**

- Un bandeau qui dit si **le portail est ouvert ou fermé**, avec le bouton **Fermer le portail…** ou **Ouvrir le portail…** (voir « Ouvrir ou fermer le portail » ci-dessous). Ce réglage ne s'enregistre pas avec le reste de l'onglet.
- Trois interrupteurs :
  - **Inscription libre des usagers** : désactivée, seuls les agents créent les comptes usagers ;
  - **Validation des nouvelles organisations par un agent** : tant qu'elle n'est pas validée, une organisation n'a pas accès aux tarifs de son profil ;
  - **Afficher les tarifs sur le portail**.
- **Titre de la page d'accueil** et **Accroche** du portail.
- **Conditions d'utilisation** : le texte affiché à l'inscription et sur le formulaire de demande (laissez vide s'il n'y a pas de conditions particulières). Un usager dont le compte a été créé par la collectivité (par un agent, par invitation à l'ouverture du portail ou par un collègue) doit le **lire et l'accepter à sa première connexion**, avant d'accéder à son espace ; la date est enregistrée sur son compte (« CGU acceptées le », chapitre 9.13) et au journal d'audit. Si ce texte est vide, rien ne lui est demandé. **Tant qu'il est vide, un rappel reste affiché à l'administrateur** : un bandeau en haut de toutes les pages du back-office (rouge si le portail est ouvert, orange s'il est fermé), qui ne se ferme pas et mène à cet onglet ; un encadré sous ce champ ; une alerte en tête du tableau de bord ; un avertissement dans la fenêtre d'ouverture du portail. Les autres agents ne le voient pas.
- Les pages réglementaires (liens en pied de page du portail) :
  - **État de conformité RGAA** (Non évalué, Non conforme, Partiellement conforme, Totalement conforme), **Taux de conformité (%)**, **Date de l'audit** et **Déclaration : non-conformités, dérogations, plan d'amélioration** ;
  - **Mentions légales** (éditeur, directeur de publication, hébergeur ; vide, l'éditeur et le contact sont repris de l'onglet Collectivité) ;
  - **Données personnelles : compléments** (délégué à la protection des données, base légale, destinataires…), ajoutés sous les mentions générées automatiquement.

**Comment faire**

1. Ouvrez l'onglet **Portail**.
2. Activez ou désactivez les interrupteurs, complétez les textes.
3. Cliquez sur **Enregistrer**.

*Fermer le portail*
1. Cliquez sur **Fermer le portail…**. La fenêtre rappelle ce qui se ferme.
2. Confirmez par **Fermer le portail**. Le catalogue public disparaît, plus aucun usager ne peut se connecter et ceux qui l'étaient sont déconnectés. Leurs comptes et leurs dossiers sont conservés.

*Ouvrir le portail*
1. Cliquez sur **Ouvrir le portail…**.
2. Choisissez entre **Créer les comptes des usagers et leur envoyer l'invitation** et **Ouvrir le portail sans créer de compte**. Le premier choix détaille, par type d'usager, le nombre de comptes qui seront créés : décochez les types à ne pas inviter (les particuliers venus louer une salle une fois, par exemple).
3. Lisez l'encadré jaune : il nomme les organisations qui ne seront pas invitées et pourquoi (pas de courriel sur la fiche, courriel déjà utilisé par un autre compte). Corrigez leur fiche avant ou après.
4. Confirmez par **Ouvrir le portail**. Les courriels partent aussitôt.

**Règles à connaître**

- Fermer le portail **ne bloque jamais un agent ni un administrateur** : ils se connectent par la même page et travaillent normalement.
- Portail fermé, les agents saisissent à la place des usagers : réservations, vœux de campagne (« Saisir un vœu » sur la campagne), dossiers de subvention. Un nouvel usager se crée sans compte d'accès.
- Portail fermé, la convention part en pièce jointe d'un courriel ; l'usager la retourne signée et l'agent l'enregistre par **Marquer signée**. Les courriels ne renvoient plus vers l'espace en ligne.
- À sa première connexion, un usager invité lit et accepte les **Conditions d'utilisation** de cet onglet (si un texte y est saisi) ; tant qu'il ne l'a pas fait, son espace lui reste fermé.
- L'invitation ne contient pas de mot de passe : l'usager choisit le sien par un lien valable 14 jours. Passé ce délai, il en obtient un nouveau par « Mot de passe oublié ».
- L'envoi ne se rattrape pas, mais il se complète : **Usagers › Inviter les usagers sans compte** rejoue l'opération pour les fiches créées ou corrigées depuis. Une organisation qui a déjà un compte n'est jamais réinvitée.
- Les pages réglementaires (accessibilité, mentions légales, données personnelles) restent lisibles portail fermé.
- Les durées de conservation affichées sur la page « Données personnelles » du portail viennent de l'onglet **Données personnelles** (9.11). Quand le paiement en ligne est proposé, la page porte aussi un paragraphe **Paiement en ligne** : ce qui est transmis à PayFiP, et les droits de l'usager auprès du comptable public.

## 9.4 Onglet Réservations

**À quoi ça sert** — Fixer les délais, pourcentages et seuils qui encadrent les réservations, les cautions, les relances et les rappels.

**Qui** — Administrateurs.

![Paramètres, onglet Réservations](captures/parametres-reservations.webp)
*Figure — L'onglet Réservations : délais d'annulation, acompte, TVA, archivage, relances, pièces attendues, barème d'annulation, cautions, options, seuils de valorisation, rappels et planning hebdomadaire.*

**Ce que l'on voit** (valeurs de la figure entre parenthèses)

- **Délai d'annulation par l'usager (jours)** (7) : au-delà, l'usager ne peut plus annuler seul.
- **Acompte (% du montant)** (30) : le taux général. À 0, aucun acompte : la convention signée confirme le dossier.
- L'interrupteur **Les usagers paient d'avance** (désactivé) : activé, le taux général vaut 100 %. À la signature, l'usager reçoit la facture de la totalité et la caution ; son règlement confirme le dossier et aucun solde ne suit. Un taux saisi pour un type d'usager prime sur ce réglage : 30 lui laisse un acompte, 0 le fait payer après, 100 le fait payer d'avance même si l'interrupteur est éteint.
- **Envoi de la facture de solde** (quelques jours avant l'événement) et **Solde : jours avant l'événement** (7) : le moment où le solde part tout seul ; l'autre choix est le passage du dossier à « Terminée ».
- **Acompte par type d'usager** : un taux propre pour l'association, l'entreprise, le particulier, une autre collectivité ou « autre » ; le service de la collectivité n'y figure pas, puisqu'il ne paie rien. Un champ vide laisse le type au taux général ; 0 le dispense d'acompte. Un dossier sans organisation est celui d'un particulier. Le taux vaut pour les devis à venir : les dossiers déjà chiffrés gardent leur acompte.
- **Taux de TVA (%)** (0) : 0 pour une mise à disposition hors champ de la TVA.
- **Dossiers archivés au planning (années)** (3) : les créneaux d'un dossier terminé puis archivé restent visibles au planning, atténués, pendant ce nombre d'années ; 0 les en retire dès l'archivage.
- **Archivage automatique (jours)** (30) : après ce délai sans modification, un dossier terminé, refusé ou annulé est archivé, à condition d'être soldé : ni facture à payer, ni avoir à rembourser, ni caution encaissée encore à restituer ou à retenir. L'archivage à la main reste possible à tout moment.
- **Relance de signature après (jours)** (3) et **Validité d'un code de signature (heures)** (72).
- **Alerte d'expiration des pièces (jours avant)** (30) : une pièce datée qui expire dans ce délai apparaît dans les alertes et l'usager est prévenu par courriel.
- **Pièces attendues manquantes ou expirées** : trois choix — **Signaler seulement (pastilles, alertes, relances)**, **Bloquer le dépôt d'une demande sur le portail**, **Bloquer le dépôt et l'acceptation par un agent**. Les pièces attendues sont les statuts et l'assurance pour une association, l'assurance pour une entreprise ou un particulier.
- **Barème de frais d'annulation** : des tranches « à moins de N jours du début : pourcentage du montant TTC », séparées par des points-virgules. L'exemple grisé « 30:20;7:50;2:100 » signifie 20 % à moins de 30 jours, 50 % à moins de 7 jours, 100 % à moins de 2 jours. La phrase en dessous rappelle le barème actuel (sur la figure : aucun frais).
- **Retenue sur caution : seuil de double validation (€)** (500) : au-delà, une retenue décidée par un agent attend la validation d'un administrateur.
- **Restitution de la caution : délai d'alerte (jours)** (30).
- **Option : relance avant l'échéance (jours)** (3) : un dossier posé en option est relancé ce nombre de jours avant sa date limite, puis libéré d'office (les inscrits en liste d'attente sont prévenus).
- **Valorisation : seuil de convention obligatoire (€)** (23000) et **Valorisation : seuil de certification des comptes (€)** (153000). Le premier se compare au total des aides (subventions et avantages en nature), le second aux seules subventions en numéraire. Le second est aussi le montant cité dans le dossier de demande de subvention, là où il rappelle l'obligation de commissaire aux comptes (formulaire, liste des pièces, PDF) : si le seuil légal change, il suffit de le corriger ici.
- Le tableau **Associations, par secteur** : une ligne par secteur (Salles, Sports) et, sur chaque ligne, quatre interrupteurs, deux pour les **associations de la commune** et deux pour les **associations extérieures**. **Paient la redevance** désactivé : toute réservation d'une de ces associations sur un espace de ce secteur est gratuite d'office, quelle que soit la grille tarifaire (ni redevance, ni acompte). **Versent la caution** désactivé : la caution des espaces du secteur ne leur est pas demandée. Les réglages sont indépendants (une association peut être dispensée de redevance et verser la caution, ou l'inverse ; les associations de la commune peuvent être dispensées quand les extérieures paient) et valent pour les devis à venir. Est dite extérieure l'association dont la fiche porte le profil tarifaire **Association extérieure** ; toute autre suit les réglages de la commune. Par défaut tout est activé, sauf la caution des associations de la commune sur le secteur Salles. Le jeu de démonstration désactive la redevance et la caution du secteur Salles, pour les unes comme pour les autres. Un service de la collectivité, lui, ne verse jamais de caution, quel que soit le secteur. La fiche du dossier l'indique par la pastille **Gratuit pour les associations**. C'est la seule gratuité qui existe, avec le tarif nul d'une grille : aucun agent n'accorde la gratuité à la main.
- L'interrupteur **Caution sur les créneaux de campagne** (désactivé) : un créneau de saison attribué par une campagne (chapitre 3) ne porte pas la caution de l'espace. Activé, il la porte, sauf pour les demandeurs que le tableau ci-dessus en dispense. Le réglage vaut pour les attributions à venir et pour tout recalcul d'un dossier né d'un vœu.
- Les interrupteurs **Rappel aux usagers 7 jours avant**, **Rappel aux usagers la veille** et **Planning hebdomadaire par courriel aux gestionnaires** ; si le module Personnel de service est actif, **Planning de service par courriel au personnel** (chaque personne ayant une adresse reçoit ses vacations de la semaine, le même jour).
- **Jour d'envoi du planning hebdomadaire** (Lundi) : du lundi au jeudi, la semaine en cours est envoyée ; du vendredi au dimanche, la semaine suivante.
- **Adresses supplémentaires à notifier** : des adresses séparées par des virgules, qui reçoivent les nouvelles demandes en plus des gestionnaires des espaces.

**Comment faire**

1. Ouvrez l'onglet **Réservations**.
2. Modifiez les valeurs voulues.
3. Pour le barème d'annulation, saisissez par exemple `30:20;7:50;2:100`, ou laissez le champ vide pour ne facturer aucuns frais.
4. Cliquez sur **Enregistrer**.

**Règles à connaître**

- Les frais d'annulation ne s'appliquent qu'à l'annulation d'un dossier accepté, signé ou confirmé. Un agent peut toujours annuler sans frais.
- Un dossier déjà accepté n'est jamais remis en cause par la règle des pièces attendues.

## 9.5 Onglet Convention

**À quoi ça sert** — Rédiger le texte de la convention de mise à disposition signée par les usagers.

**Qui** — Administrateurs.

![Paramètres, onglet Convention](captures/parametres-convention.webp)
*Figure — L'onglet Convention : le texte de la convention en quatre paragraphes et le bouton pour revenir au texte par défaut.*

**Ce que l'on voit**

- Une explication : ce texte est imprimé entre l'identification des parties et le récapitulatif des créneaux et des montants.
- La zone **Texte de la convention**.
- Le bouton **Rétablir le texte par défaut**.

**Comment faire**

1. Ouvrez l'onglet **Convention**.
2. Modifiez le texte. Laissez une ligne vide entre deux paragraphes.
3. Cliquez sur **Enregistrer**.
4. Pour annuler toutes vos modifications et revenir au texte d'origine, cliquez sur **Rétablir le texte par défaut**.

**Règles à connaître** — Le nouveau texte s'applique aux conventions éditées ensuite ; les conventions déjà produites ne changent pas.

## 9.6 Onglet Messagerie

**À quoi ça sert** — Brancher CityRésa sur le serveur de courriel de la collectivité pour que les courriels partent réellement.

**Qui** — Administrateurs, avec les informations fournies par le service informatique.

**Ce que l'on voit**

- Un encadré d'avertissement tant que l'envoi n'est pas configuré : les courriels sont alors **simulés** (enregistrés mais pas envoyés).
- L'**adresse du site dans les liens des courriels**, en lecture seule : c'est celle que portent les liens envoyés aux usagers (suivi d'une demande, invitation, mot de passe, agenda). Elle se définit à l'installation (`APP_URL` du fichier `.env`), pas ici. Tant qu'elle désigne le poste local (`localhost`), un encadré le rappelle ; sur une installation en service, la même alerte figure en tête du bloc **Alertes** du tableau de bord.
- L'interrupteur **Envoi des courriels activé** et l'interrupteur **Connexion chiffrée (STARTTLS)** (le port 465 utilise toujours une connexion chiffrée).
- **Serveur SMTP**, **Port**, **Expéditeur**, **Identifiant**, **Mot de passe**.
- **Envoyer un courriel de test à** et le bouton **Enregistrer et envoyer un test**.

**Comment faire**

1. Saisissez les informations du serveur de courriel transmises par le service informatique.
2. Activez **Envoi des courriels activé**.
3. Indiquez votre adresse dans **Envoyer un courriel de test à**, puis cliquez sur **Enregistrer et envoyer un test**.
4. Vérifiez la réception du courriel de test.

**Règles à connaître** — Le mot de passe enregistré n'est jamais réaffiché. Laissez le champ vide pour le conserver ; ne le remplissez que pour le changer.

## 9.7 Onglet SMS

**À quoi ça sert** — Envoyer par SMS les codes de signature électronique des conventions.

**Qui** — Administrateurs, avec les informations du prestataire SMS.

**Ce que l'on voit**

- L'interrupteur **Envoi de SMS activé**. Désactivé, le code de signature part par courriel.
- **Fournisseur** : **Console (simulation, affiché dans les journaux)** ou **Passerelle HTTP (API)**.
- **Expéditeur affiché** (11 caractères maximum), **URL de l'API**, **Clé d'API**.

**Comment faire**

1. Choisissez **Passerelle HTTP (API)** et renseignez l'adresse et la clé fournies par le prestataire.
2. Saisissez le nom d'expéditeur (par exemple « CHATILLON »).
3. Activez **Envoi de SMS activé** et cliquez sur **Enregistrer**.

**Règles à connaître** — Comme pour la messagerie, laissez **Clé d'API** vide pour conserver la clé déjà enregistrée.

## 9.8 Onglet Modules

**À quoi ça sert** — Activer ou désactiver des pans entiers de l'application selon les besoins de la collectivité.

**Qui** — Administrateurs.

![Paramètres, onglet Modules](captures/parametres-modules.webp)
*Figure — L'onglet Modules : les interrupteurs des modules, tous activés.*

**Ce que l'on voit**

- **Facturation et paiements** : factures d'acompte, de solde et de caution, suivi des règlements.
- **Signature électronique des conventions** : signature en ligne par un code reçu par SMS ou par courriel.
- **Matériel** : mobilisation de matériel (tables, chaises, sono…) avec une réservation, stocks suivis.
- **Demandes de subvention (module ASSO)** : les associations déposent leurs demandes ; les élus donnent un avis.
- **Campagnes annuelles de créneaux** : les usagers déposent leurs vœux de créneaux hebdomadaires sur une saison ; la Ville arbitre et attribue en lot.
- **Planning du personnel de service** : gardiens, agents d'accueil et vacataires planifiés par vacations sur les sites ; créneaux réservés sans personne de service signalés (chapitre 11). Coupé, le menu **Personnel de service** disparaît et la colonne **Service** des fiches de réservation avec lui ; les personnes et vacations déjà saisies restent en base.
- **Circuits et services** : services, aiguillage des demandes et contrôles (relecture, avis, visa) décrits par la collectivité (chapitre 12). Coupé, les menus **Mes contrôles** et **Circuits et services** disparaissent, la carte **Circuit** des dossiers aussi, et plus aucun contrôle ne retient une acceptation ; services et circuits restent en base.

**Comment faire**

1. Basculez l'interrupteur du module.
2. Cliquez sur **Enregistrer**.

**Règles à connaître**

- Un module désactivé disparaît des écrans (menus, alertes) et refuse toute modification ; les données déjà saisies sont conservées et réapparaissent si vous le réactivez.
- Le portail, l'inscription, le paiement en ligne et les pièces jointes se règlent dans leurs propres onglets (Portail, Paiement en ligne, Pièces jointes).
- Désactiver Paiements, Matériel ou Subventions retire le domaine correspondant à tous les agents, quel que soit leur rôle.

## 9.9 Onglet Pièces jointes

**À quoi ça sert** — Autoriser le dépôt de documents sur les dossiers et en limiter la taille.

**Qui** — Administrateurs.

**Ce que l'on voit**

- L'interrupteur **Pièces jointes** : dépôt de pièces (attestation d'assurance, statuts, programme) sur les dossiers.
- **Taille maximale d'une pièce (Mo)** (entre 1 et 200).

**Comment faire** — Réglez l'interrupteur et la taille, puis cliquez sur **Enregistrer**.

**Règles à connaître** — Sans pièces jointes, les alertes et relances d'expiration des pièces sont aussi arrêtées.

## 9.10 Onglet Apparence

**À quoi ça sert** — Choisir la couleur principale de l'interface, du portail et des courriels.

**Qui** — Administrateurs.

**Ce que l'on voit**

- Le sélecteur **Couleur principale** et la valeur choisie (« par défaut » pour le thème Vert).
- Le bouton **Réinitialiser**.
- Un aperçu en direct : pastilles, bouton principal, bouton secondaire, avatar.

**Comment faire**

1. Cliquez sur le carré de couleur et choisissez une teinte. L'aperçu se met à jour.
2. Cliquez sur **Enregistrer**.
3. Pour revenir au vert d'origine, cliquez sur **Réinitialiser**.

> **Astuce** — Choisissez une couleur assez foncée : un texte blanc doit rester lisible dessus.

## 9.11 Onglet Données personnelles

**À quoi ça sert** — Fixer les durées de conservation des données des usagers, conformément au RGPD.

**Qui** — Administrateurs, en lien avec le délégué à la protection des données.

**Ce que l'on voit**

- Une explication : chaque nuit à 3 h 30, une tâche prévient par courriel les usagers inactifs, anonymise leur compte à la fin du préavis (coordonnées effacées, dossiers conservés sans identité) et purge les messages, pièces et notes des dossiers dont la durée de conservation est échue.
- **Anonymisation après inactivité (mois)** : mois sans connexion ; 0 = jamais automatiquement.
- **Préavis avant anonymisation (jours)** : une connexion pendant le préavis annule l'anonymisation.
- **Conservation des dossiers terminés (années)** : au-delà, les données personnelles du dossier sont purgées ; 0 = jamais.

**Comment faire** — Saisissez les durées et cliquez sur **Enregistrer**.

**Règles à connaître** — Les usagers peuvent aussi télécharger leurs données et demander la suppression de leur compte depuis « Mon compte » sur le portail.

## 9.12 Les comptes

**À quoi ça sert** — Voir et gérer les comptes du back-office : agents, élus, administrateurs. Les comptes des usagers du portail n'y figurent pas : ils se gèrent depuis la fiche de leur organisation (écran **Usagers**).

**Qui** — Administrateurs. Les gestionnaires voient la même liste, limitée à leur équipe, dans **Mon équipe** (chapitre 5) ; l'administrateur n'a pas cette entrée dans son menu.

![Liste des comptes](captures/utilisateurs.webp)
*Figure — L'écran Comptes : les sept comptes du back-office avec leur rôle, leur secteur, leur service, leurs espaces, leur sécurité et leur dernière connexion. La clé orange à côté d'un rôle signale un compte aux droits personnalisés.*

**Ce que l'on voit**

- Les boutons **Rôles** (vers 9.14) et **Nouveau compte**.
- Un champ de recherche (nom, courriel, rôle, secteur, service) et, dès qu'un compte est désactivé, les onglets **Actifs** et **Inactifs**.
- Le tableau : **Nom** (et fonction), **Rôle**, **Secteur** (Salles, Sports ou Transversal), **Service** (une pastille par service de l'agent, quand le module Circuits et services est en service ; survolez-la pour lire à quel titre il agit ; un tiret s'il n'en a aucun), **Espaces gérés**, **Contact**, **Sécurité** (pastille **2FA** si la double authentification est activée), **Connexion** (date de la dernière connexion). Les colonnes portant deux flèches se trient d'un clic.
- En bout de ligne, l'icône de porte (**Espaces gérés**) pour répartir les espaces, comme dans Mon équipe (chapitre 5).
- En bas : la pagination et le nombre de lignes par page.

**Comment faire**

*Créer un compte*
1. Cliquez sur **Nouveau compte**.
2. Renseignez **Courriel (identifiant)**, **Prénom**, **Nom**, et si besoin **Fonction** et **Téléphone**.
3. Choisissez le **Rôle** (« Agent » est proposé par défaut ; la description de chaque rôle est rappelée à côté) et le **Secteur** : Salles, Sports, ou **Aucun (transversal)** pour un administrateur, un financier ou un élu. Un agent d'un secteur ne se rattache qu'aux espaces de ce secteur et, sans rattachement, les voit tous ; un agent transversal voit tous les espaces.
4. Cliquez sur **Créer le compte**.
5. Un mot de passe provisoire s'affiche **une seule fois** dans le message de confirmation : transmettez-le à la personne par un moyen sûr. À sa première connexion, l'application lui demande de le remplacer par le sien avant d'ouvrir quoi que ce soit (écran « Choisir votre mot de passe »).

![Première connexion : choisir son mot de passe](captures/premier-mot-de-passe.webp)

*Retrouver un compte du back-office*
1. Tapez un nom ou une adresse dans le champ de recherche ; passez sur l'onglet **Inactifs** pour un compte désactivé.
2. Cliquez sur le nom pour ouvrir la fiche.

*Retrouver le compte d'un usager*
1. Ouvrez **Usagers** et tapez le nom ou le courriel de la personne : la recherche porte aussi sur les membres. La recherche générale (Ctrl K) les trouve également.
2. Ouvrez la fiche de l'organisation : le bloc **Membres** liste ses comptes.
3. Cliquez sur le nom du membre pour ouvrir la fiche de son compte.

**Règles à connaître**

- Tout compte usager appartient à une organisation ; un particulier est une organisation dont il est le seul membre.
- Les comptes usagers sont créés par les usagers eux-mêmes sur le portail, ou par un agent depuis la fiche de l'organisation. Les agents qui ont le droit d'écriture sur « Usagers » y modifient un membre, lui envoient un lien de réinitialisation ou désactivent son compte (chapitre 5), sans passer par un administrateur.
- La réinitialisation de la double authentification et la suppression définitive d'un compte restent réservées aux administrateurs, depuis la fiche du compte.

## 9.13 La fiche d'un compte

**À quoi ça sert** — Consulter un compte, le modifier, réinitialiser son accès ou le désactiver. On l'ouvre en cliquant sur un nom dans **Comptes**, ou sur le nom d'un membre dans la fiche d'une organisation ; le lien de retour, au-dessus du titre, ramène à l'écran d'où l'on vient.

**Qui** — Administrateurs.

![Fiche d'un compte](captures/utilisateur.webp)
*Figure — La fiche de Karim Benali, agent instructeur : compte (avec son service), sécurité, droits domaine par domaine, espaces en charge, données liées et journal.*

**Ce que l'on voit**

- **En-tête** : le nom, l'étiquette du rôle, le courriel et la fonction ; les boutons **Modifier** et **…** (autres actions).
- **Compte** : nature (agent de la collectivité ou usager), rôle, secteur d'un agent (Salles, Sports ou Transversal), ses **services** quand le module Circuits et services est en service (une pastille par service, avec le titre auquel il agit : responsable, membre ou suppléance en cours ; « Aucun » sinon), courriel, téléphone, fonction, compte actif ou non, date de création, dernière connexion, sessions ouvertes. Le secteur se change par **Modifier** ; le changement est refusé tant que l'agent est rattaché à des espaces d'un autre secteur, et le message les nomme.
- **Sécurité** : double authentification, notifications par courriel, lien d'agenda personnel (Oui / Non).
- **Droits** (agents) : pour chaque domaine, le niveau donné par le **rôle** et celui de **ce compte**. Tout est sur « Comme le rôle » tant que le compte n'a pas de droits personnalisés ; un domaine dérogé a son menu cerclé d'orange, et l'en-tête porte alors la pastille **Droits personnalisés**. Un administrateur a tous les droits : rien n'y est proposé.
- **Espaces en charge** : les espaces confiés à l'agent et son rôle sur chacun (ici « gestionnaire »). Si la liste est vide, l'agent intervient sur tous les espaces selon son rôle.
- **Données liées** : par exemple « 10 réservation(s) assignée(s) », et l'indication que le compte ne peut pas être supprimé.
- **Journal** (replié) : les actions enregistrées pour ce compte.

**Comment faire**

*Modifier le compte*
1. Cliquez sur **Modifier**.
2. Corrigez l'identité (y compris le courriel) et, pour un agent, le **Rôle**.
3. Enregistrez.

*Donner à un compte des droits différents de son rôle*
1. Dans la section **Droits**, sur la ligne du domaine, choisissez le niveau voulu dans **Droit de ce compte** (la colonne **Droit du rôle**, à côté, rappelle ce que le rôle accorde) : **Aucun**, **Lecture**, **Écriture** ou **Suppression**. Vous pouvez ouvrir un domaine que le rôle ferme, ou en retirer un qu'il donne.
2. Laissez **Comme le rôle** sur les autres domaines : ils suivront le rôle, y compris s'il change plus tard.
3. Cliquez sur **Enregistrer les droits**. Le changement vaut dès la page suivante de l'agent, sans qu'il se reconnecte.
4. **Revenir aux droits du rôle** efface toutes les dérogations du compte.

*Autres actions (menu **…**)*
- **Envoyer un lien de réinitialisation** : la personne reçoit par courriel un lien pour choisir un nouveau mot de passe.
- **Réinitialiser la double authentification** : à utiliser si la personne a perdu son téléphone ; elle devra la réactiver depuis son profil.
- **Désactiver le compte** : la personne ne peut plus se connecter et ses sessions sont fermées. **Réactiver le compte** rétablit l'accès.
- **Supprimer définitivement** : proposé uniquement pour un compte sans aucune donnée liée.

**Règles à connaître**

- Vous ne pouvez ni changer votre propre rôle, ni désactiver votre propre compte.
- Un compte lié à des réservations ou à d'autres données ne se supprime pas : désactivez-le.
- Les espaces confiés à un agent se règlent depuis **Comptes** ou **Mon équipe** (icône de porte), pas depuis cette fiche.
- Les services d'un agent se règlent dans **Circuits et services** (chapitre 12) : la pastille de la fiche y mène.
- Les droits personnalisés disent ce qu'un agent peut **faire** dans un domaine ; son secteur, ses espaces en charge et ses services continuent de dire **sur quoi**. Donner l'écriture sur les réservations à un compte ne lui ouvre pas les espaces d'un autre secteur.
- Préférez un **rôle** dès que plusieurs agents doivent avoir les mêmes droits (9.14) : les droits personnalisés sont faits pour l'exception. Dans la liste des comptes, une petite clé orange à côté du rôle signale les comptes qui en ont ; survolez-la pour lire ce qui diffère.
- Chaque changement de droits est inscrit au journal d'audit, avec le détail des domaines.

## 9.14 Rôles et permissions

**À quoi ça sert** — Définir, pour chaque rôle, le niveau d'accès à chaque domaine de l'application.

**Qui** — Administrateurs.

![Rôles et permissions](captures/roles.webp)
*Figure — Le tableau des rôles : Administrateur et Usager figés, les autres rôles réglables domaine par domaine.*

**Ce que l'on voit**

- Le bouton **Nouveau rôle**.
- Un encadré : les rôles **Administrateur** (accès total, Paramètres et Comptes compris) et **Usager** (portail) sont fixes ; un agent perd un domaine entier quand le module correspondant est désactivé.
- Ce tableau règle les droits de tous les comptes d'un rôle. Pour un seul agent, la section **Droits** de la fiche de son compte (9.13) permet d'y déroger sans créer de rôle.
- Une ligne par rôle (nom, puis nombre de comptes ayant ce rôle et description ; survolez la description pour la lire en entier) et une colonne par domaine : **Réservations**, **Planning**, **Sites et espaces**, **Matériel**, **Usagers**, **Messages**, **Paiements**, **Subventions**, **Mon équipe**, **Personnel de service**, **Circuits et services**. Pour gagner de la place, le niveau **Suppression** y est abrégé « Suppr. » (le mot entier s'affiche au survol). Sur un écran étroit, faites défiler le tableau vers la droite pour voir les derniers domaines.
- Pour les rôles figés, le niveau est une étiquette ; pour les autres, une liste déroulante.

**Les quatre niveaux** (cumulatifs : chaque niveau comprend les précédents)

| Niveau | Ce qu'il permet |
|---|---|
| **Aucun** | Le domaine est invisible. |
| **Lecture** | Consulter sans rien modifier. |
| **Écriture** | Créer et modifier. |
| **Suppression** | Créer, modifier et supprimer. |

**Les rôles fournis**

| Rôle | Réglage de départ |
|---|---|
| Administrateur | Accès total, y compris l'administration. |
| Gestionnaire | Suppression partout, sauf Circuits et services en lecture. |
| Agent | Écriture partout, sauf Subventions en lecture, Mon équipe et Circuits et services sans accès. |
| Financier | Suppression sur Paiements, lecture ailleurs, sauf Mon équipe et Circuits et services sans accès. |
| Élu | Lecture partout, sauf Mon équipe et Circuits et services sans accès. Il répond aux visas que les circuits lui adressent (chapitre 12), ce qui ne demande aucun droit d'écriture. |
| Lecteur | Lecture partout, sauf Mon équipe et Circuits et services sans accès. |
| Usager | Aucun accès au back-office (portail seulement). |

Le jeu de démonstration ajoute un rôle **Agent instructeur** : celui de l'agent, avec l'écriture sur Subventions, pour l'agent qui instruit les demandes de son service (chapitre 12.7).

**Comment faire**

*Changer les droits d'un rôle*
1. Sur la ligne du rôle, choisissez le niveau voulu dans chaque liste déroulante.
2. Cliquez sur la coche (**Enregistrer**) au bout de la ligne.

*Créer un rôle*
1. Cliquez sur **Nouveau rôle**.
2. Saisissez un **Nom technique** (minuscules, chiffres, tirets, sans espace, par exemple « accueil »), un **Libellé** (par exemple « Agent d'accueil ») et une **Description**.
3. Cliquez sur **Créer le rôle**, puis réglez ses niveaux dans le tableau.

*Supprimer un rôle* — L'icône corbeille n'apparaît que pour un rôle attribué à aucun compte.

**Règles à connaître** — Le rôle fixe les droits par domaine ; en plus, un agent peut être limité à certains espaces depuis **Mon équipe**.

## 9.15 Les référentiels

**À quoi ça sert** — Gérer les listes de valeurs proposées dans les formulaires : natures d'espace, natures d'événement, équipements, profils tarifaires, catégories de matériel et de pièces, types de contrat et motifs d'absence du personnel de service, secteurs des demandes de subvention.

**Qui** — Administrateurs.

![Référentiels](captures/referentiels.webp)
*Figure — L'onglet Natures d'espace : treize valeurs avec leur icône, leur utilisation et leur état.*

**Ce que l'on voit**

- Neuf onglets avec leur nombre de valeurs : **Natures d'espace**, **Natures d'événement**, **Équipements d'un espace**, **Profils tarifaires**, **Catégories de matériel**, **Catégories de pièces**, **Types de contrat du personnel** (fonctionnaire titulaire ou stagiaire, contractuel CDD ou CDI, vacataire, apprenti, mis à disposition) et **Motifs d'absence du personnel** (congés annuels, RTT, maladie, formation, récupération, autre), ces deux-là pour le module Personnel de service (chapitre 11), et **Secteurs des demandes de subvention** (chapitre 7).
- Pour l'onglet ouvert : une phrase d'explication (par exemple, la nature d'un espace sert aux filtres et au catalogue du portail) et le bouton **Ajouter une valeur**.
- Le tableau : une **poignée** à gauche de chaque ligne (les six points, pour changer l'ordre), **Libellé**, **Code**, **Icône**, **Couleur**, **Utilisation** (par exemple « 3 espaces » ou « Non utilisé »), **État** (Actif / Inactif).
- À droite de chaque ligne : le crayon (modifier), l'œil barré (désactiver) et soit une corbeille rouge (supprimer), soit un cadenas quand la valeur est utilisée.

**Comment faire**

*Ajouter une valeur*
1. Ouvrez l'onglet voulu et cliquez sur **Ajouter une valeur**.
2. Saisissez le **Libellé** ; si besoin un **Code**, une **Icône** et une **Couleur**.
3. Laissez **Valeur active** cochée et validez.

*Changer l'ordre d'affichage* — Saisissez la poignée à gauche d'une ligne et faites glisser la ligne à sa place : l'ordre est enregistré dès que vous la lâchez. Au clavier, placez-vous sur la poignée et utilisez les flèches haut et bas.

*Retirer une valeur*
- Si elle est marquée « Non utilisé » : cliquez sur la corbeille.
- Si elle est utilisée (cadenas) : cliquez sur l'œil barré pour la **désactiver**.

**Règles à connaître** — Une valeur utilisée se désactive, une valeur inutilisée se supprime. Une valeur inactive n'est plus proposée dans les formulaires mais reste affichée sur les fiches qui l'utilisent déjà.

## 9.16 Le calendrier des saisons

**À quoi ça sert** — Déclarer les saisons (années scolaires), les vacances scolaires et les jours fériés. Les réservations récurrentes « hors vacances » ou « hors jours fériés » sautent ces jours ; la fin de la saison active pré-remplit la date de fin des récurrences.

**Qui** — Administrateurs.

![Calendrier des saisons](captures/calendrier.webp)
*Figure — Deux saisons (2026-2027 active, 2025-2026 passée) et les 17 périodes de la saison active : vacances importées pour la zone C et jours fériés calculés.*

**Ce que l'on voit**

- Le bouton **Nouvelle saison**.
- Le bloc **Saisons** : nom, **Période** (« du 01/09/2026 au 31/08/2027 », sur deux lignes), nombre de périodes de vacances et de jours fériés, **État** (Active, Passée…). Sur chaque ligne : **Importer les vacances**, une étoile (**Rendre active**), le crayon et la corbeille ; la saison active n'a ni étoile ni corbeille.
- Le bloc **Vacances scolaires et jours fériés** : un onglet par saison et le bouton **Ajouter une période**. Pour chaque période : **Type** (Vacances ou Férié), **Libellé**, **Dates**, nombre de **Jours**, **Origine** (« Importé · Zone C », « Calculé » ou saisi à la main), le crayon et la corbeille.

**Comment faire**

*Créer une saison*
1. Cliquez sur **Nouvelle saison**.
2. Saisissez le **Nom** (deux années qui se suivent, par exemple 2027-2028), les dates **Du** et **Au**, et cochez **Saison active** si elle doit devenir la saison de référence.
3. Cliquez sur **Créer la saison**. Les jours fériés légaux de la période sont inscrits automatiquement.

*Importer les vacances scolaires*
1. Sur la ligne de la saison, cliquez sur **Importer les vacances**.
2. Vérifiez la **Zone** : Châtillon (académie de Versailles) est en **zone C**.
3. Cliquez sur **Importer**. CityRésa interroge le calendrier scolaire officiel du ministère de l'Éducation nationale.
4. Si le serveur n'a pas accès à Internet, téléchargez au préalable le fichier du calendrier scolaire officiel et joignez-le dans **Export JSON (facultatif)** avant de cliquer sur **Importer**.

*Ajouter un pont ou une fermeture*
1. Cliquez sur **Ajouter une période**.
2. Choisissez le **Type** (Vacances scolaires ou Jour férié), saisissez le **Libellé**, la date **Du** et, pour plusieurs jours, la date **Au (inclus)**.
3. Cliquez sur **Ajouter**.

*Changer de saison active* — Cliquez sur l'étoile de la saison voulue.

**Règles à connaître**

- Une seule saison est active à la fois.
- Un nouvel import remplace les vacances déjà importées pour cette saison ; les périodes saisies à la main sont conservées.

## 9.17 Les modèles de courriel

**À quoi ça sert** — Consulter la liste de tous les courriels envoyés automatiquement par CityRésa, aux usagers comme aux agents.

**Qui** — Administrateurs.

![Liste des modèles de courriel](captures/modeles-courriel.webp)
*Figure — La liste des modèles de courriel, chacun avec son nom, son identifiant et la circonstance de son envoi.*

**Ce que l'on voit**

- Le titre et le nombre de modèles, avec le rappel : un modèle désactivé n'envoie rien.
- Une ligne par modèle : le nom (entre parenthèses, le destinataire : usager ou agents), un identifiant gris et une phrase qui dit quand il part. Par exemple : **Demande reçue (usager)**, envoyé dès le dépôt de la demande ; **Nouvelle demande (agents)**, envoyé aux agents en charge de l'espace ; **Demande acceptée (usager)** ; **Convention à signer (usager)** ; **Code de signature (usager)** ; **Réservation confirmée (usager)** ; **Demande refusée (usager)** ; **Réservation annulée** ; **Fermeture exceptionnelle (usager)** ; **Créneaux modifiés (usager)** ; **Priorité municipale : créneau réquisitionné (usager)** ; **Avenant à signer (usager)**, etc.

**Comment faire**

1. Parcourez la liste pour trouver le courriel à revoir.
2. Cliquez sur sa ligne pour l'ouvrir (voir 9.18).

## 9.18 Modifier un modèle de courriel

**À quoi ça sert** — Adapter le sujet et le texte d'un courriel automatique en l'écrivant directement dans le courriel tel qu'il sera reçu, le tester, ou le désactiver.

**Qui** — Administrateurs.

![Modification d'un modèle de courriel](captures/modele-courriel.webp)
*Figure — Le modèle « Demande acceptée (usager) » : le courriel se rédige dans son habillage (bandeau avec le logo, pied) ; la barre d'outils porte la mise en forme et les variables à insérer, l'en-tête les actions.*

**Ce que l'on voit**

- **LE COURRIEL** :
  - l'interrupteur **Modèle actif (le courriel est envoyé)** et l'étiquette **Texte d'origine** ou **Personnalisé** ;
  - le **Sujet** ;
  - le **Corps**, rédigé directement dans le courriel habillé aux couleurs de la collectivité : une barre d'outils avec la mise en forme (gras, italique, lien, liste à puces, citation, paragraphe simple) puis les variables du modèle ; dans le texte, les variables sont des pastilles bleues `{{prenom}}`, `{{numero}}`… que l'on déplace ou supprime d'un bloc ;
  - l'interrupteur **Voir avec des valeurs d'exemple**, qui remplace les pastilles par « Camille », « R260042 », « Salle des fêtes »… pour relire le résultat ;
  - le lien **Afficher le HTML**, qui montre le code du corps pour les cas particuliers (et le ramène aux balises admises à l'enregistrement).
- En haut à droite, **Annuler** et **Enregistrer** ; en bas du formulaire, **M'envoyer un test** (le modèle enregistré, à votre adresse, avec les valeurs d'exemple) et **Rétablir le texte d'origine**.

**Comment faire**

1. Modifiez le **Sujet**, puis écrivez dans le corps comme dans un traitement de texte : sélectionnez un mot et cliquez sur **Gras**, sur **Lien** pour saisir une adresse (ou `{{lien}}`), sur **Liste** pour une énumération.
2. Pour insérer une information du dossier, placez le curseur (dans le sujet ou dans le corps) puis cliquez sur la variable voulue dans la barre d'outils : elle apparaît en pastille.
3. Cochez **Voir avec des valeurs d'exemple** pour relire le courriel avec des données réalistes, puis cliquez sur **Enregistrer**.
4. Cliquez sur **M'envoyer un test** pour recevoir le courriel et vérifier sa mise en forme dans votre messagerie.
5. Pour revenir au texte livré avec l'application, cliquez sur **Rétablir le texte d'origine** et confirmez (bouton actif seulement si le modèle a été personnalisé).
6. Pour ne plus envoyer ce courriel, désactivez **Modèle actif** puis enregistrez.

**Règles à connaître**

- Un texte collé depuis un autre logiciel arrive sans mise en forme ; seules les balises admises (paragraphe, gras, italique, lien, liste, citation, retour à la ligne) sont conservées à l'enregistrement, le reste est retiré.
- Les liens n'acceptent que des adresses `https://`, `mailto:` ou une variable.
- Sans JavaScript, la page revient au champ HTML classique : rien n'est perdu.

## 9.19 Le journal d'audit

**À quoi ça sert** — Savoir qui a fait quoi, et quand. Les actions restent dans le journal même après la suppression de l'élément concerné.

**Qui** — Administrateurs.

![Journal d'audit](captures/audit.webp)
*Figure — Le journal d'audit filtré sur la catégorie Réservations : décisions, modification de créneau, priorité municipale, caution, état des lieux, campagne et vœu, avec leur date, leur auteur et le détail.*

**Ce que l'on voit**

- Les filtres : une recherche libre (action, détail, utilisateur), **Utilisateurs**, **Catégories**, deux dates (du… au…), et le bouton **Filtrer**.
- Le tableau : **Quand** (date et heure), **Utilisateur** (adresse de courriel), **Catégorie** (étiquette colorée : Sécurité, Réservations, Matériel, Planning…), **Action** (Connexion, Modification créneau, Priorité municipale, Caution encaissée, Vœu attribué…) et **Détail** (numéro de dossier, créneau, quantité…).

**Comment faire**

1. Pour retrouver une action, tapez un numéro de dossier ou un mot dans la recherche.
2. Choisissez au besoin un utilisateur, une catégorie et une période.
3. Cliquez sur **Filtrer**.

> **Astuce** — La catégorie **Sécurité** regroupe les connexions et déconnexions : utile pour vérifier qu'un compte n'a pas été utilisé à votre insu.

## 9.20 Les tâches planifiées

**À quoi ça sert** — Suivre les traitements que CityRésa exécute seul chaque jour (rappels, relances, archivage, sauvegarde…) et, au besoin, en lancer un à la main.

**Qui** — Administrateurs.

![Tâches planifiées](captures/taches.webp)
*Figure — Les dix-sept tâches planifiées avec leur horaire, leur état et leur prochaine exécution, puis l'historique des exécutions.*

**Ce que l'on voit**

- Le tableau des tâches : **Tâche** (nom et identifiant), **Horaire**, **État** (Active / Inactive), **Prochaine exécution**, **Dernière exécution** (OK ou erreur, ancienneté et compte rendu) et le bouton **Exécuter**.
- **Historique des exécutions** : **Début**, **Tâche**, **Statut**, **Durée**, **Message** (par exemple « 0 réservation(s) terminée(s) »).

**Les tâches et leur rôle**

| Tâche | Horaire | Ce qu'elle fait | Active si… |
|---|---|---|---|
| Sauvegarde de la base | 1 h 00 | Copie de sécurité complète des données | un dossier de sauvegarde est configuré (voir 9.21) |
| Archivage des dossiers terminés | 2 h 00 | Archive les dossiers terminés, refusés ou annulés depuis le délai d'archivage (30 jours par défaut) et soldés ; le compte rendu indique combien attendent une facture, un avoir ou une caution | toujours |
| Purge des vieilles notifications | 3 h 00 | Efface les notifications lues depuis plus de 90 jours et les traces de courriels de plus d'un an | toujours |
| RGPD : préavis et anonymisation… | 3 h 30 | Prévient les usagers inactifs, anonymise les comptes en fin de préavis, purge les dossiers échus | une durée est réglée dans l'onglet Données personnelles |
| Clôture des réservations passées | toutes les heures | Passe en « Terminée » les réservations confirmées dont l'événement est fini | toujours |
| Factures de solde avant l'événement | 6 h 30 | Émet la facture de solde des dossiers confirmés dont l'événement approche | module Facturation et paiements activé et solde réglé « avant l'événement » (onglet Réservations) |
| Rappels J-7 / J-1 aux usagers | 7 h 00 | Rappelle leur réservation aux usagers 7 jours avant et la veille | un des rappels est activé (onglet Réservations) |
| Relances de signature | 7 h 15 | Relance les usagers qui n'ont pas signé leur convention | module Signature électronique activé |
| Relances des factures échues | 7 h 30 | Prévient l'usager d'une facture non réglée après l'échéance (au plus une fois par semaine) | module Facturation et paiements activé |
| Paiement en ligne : vérification des paiements PayFiP restés ouverts | toutes les 10 min | Relit auprès de PayFiP le résultat des paiements dont l'usager n'est pas revenu, un par un et au plus toutes les 30 min pour chacun ; les enregistre ; sans résultat après 24 h ils sont « expirés » mais encore relus sept jours, une fois par heure | paiement en ligne activé |
| Options : relance avant échéance et libération d'office | 7 h 40 | Relance les options proches de leur date limite, libère sans frais celles qui sont échues | toujours |
| Récapitulatif quotidien des agents | 7 h 45 | Courriel aux administrateurs, gestionnaires et agents : demandes à traiter, messages, signatures, factures, créneaux du jour | toujours (seuls les agents qui acceptent les courriels le reçoivent) |
| Planning hebdomadaire envoyé aux gestionnaires | 6 h 30, le jour choisi | Envoie aux gestionnaires et agents notifiés de chaque espace son planning de la semaine en PDF | planning hebdomadaire activé (onglet Réservations) |
| Planning de service envoyé au personnel | 6 h 45, le jour choisi | Envoie à chaque personne de service ayant une adresse ses vacations de la semaine en PDF | module Personnel de service et planning de service par courriel activés |
| Personnel de service : affectation ou proposition | 6 h 50 | Sur les créneaux réservés des 30 prochains jours sans personne de service, affecte d'office (sites en affectation automatique) ou propose au gestionnaire une personne disponible | module Personnel de service activé |
| Alertes d'expiration des pièces justificatives | 7 h 50 | Prévient les usagers dont une pièce expire bientôt ou aujourd'hui | module Pièces jointes activé |
| Circuits et services : relance des contrôles de circuit en retard | 8 h | Relance une fois les personnes attendues sur un contrôle dont le délai est dépassé, et prévient le responsable du service ; valide d'office un contrôle réglé pour être tenu pour accordé à l'échéance | module Circuits et services activé |

**Comment faire**

1. Repérez la tâche et son état.
2. Pour la lancer immédiatement (par exemple après une correction), cliquez sur **Exécuter** et confirmez.
3. Consultez le résultat dans **Dernière exécution** et dans l'**Historique des exécutions**.

**Règles à connaître** — Une tâche **Inactive** ne s'exécute pas automatiquement ; elle s'active d'elle-même dès que le réglage ou le module correspondant est activé dans les Paramètres.

## 9.21 Les sauvegardes

**À quoi ça sert** — Disposer de copies de sécurité de toutes les données de CityRésa, pour pouvoir les restaurer en cas d'incident.

**Qui** — Administrateurs, en lien avec le service informatique pour la restauration.

![Sauvegardes](captures/sauvegardes.webp)
*Figure — La page Sauvegardes : taille de la base, date de la dernière sauvegarde, 14 sauvegardes conservées, sauvegarde automatique désactivée, puis les deux fichiers de sauvegarde présents.*

**Ce que l'on voit**

- Le bouton **Sauvegarder maintenant** et l'emplacement du dossier des sauvegardes.
- Quatre cartes : **Taille de la base**, **Dernière sauvegarde**, **Rotation** (nombre de sauvegardes conservées, avec le lien **régler**), **Sauvegarde auto** (« Chaque nuit à 1h », avec un lien vers la tâche planifiée, ou « Désactivée » quand aucun dossier de sauvegarde n'est défini sur le serveur).
- La liste des fichiers : **Fichier**, **Date**, **Taille**, avec pour chacun une icône **Télécharger** et une icône **Supprimer**. Sur la figure, elle compte deux fichiers.
- En bas, une note technique destinée au service informatique pour la restauration.

**Comment faire**

*Faire une sauvegarde immédiate*
1. Cliquez sur **Sauvegarder maintenant**.
2. La nouvelle sauvegarde apparaît dans la liste.

*Récupérer une sauvegarde* — Cliquez sur l'icône **Télécharger** de la ligne et conservez le fichier en lieu sûr.

*Choisir le nombre de sauvegardes conservées*
1. Cliquez sur **régler** dans la carte **Rotation** (ou ouvrez **Paramètres**, onglet **Sauvegardes**).
2. Saisissez le nombre de **Sauvegardes conservées** (entre 1 et 365) et cliquez sur **Enregistrer**. Au-delà, les plus anciennes sont supprimées.

**Règles à connaître**

- La sauvegarde automatique a lieu chaque nuit à 1 h 00, à condition que le service informatique ait configuré le dossier des sauvegardes sur le serveur. Sinon, la carte affiche **Désactivée** et seule la sauvegarde manuelle est possible.
- La restauration d'une sauvegarde remplace toutes les données actuelles : elle est réalisée par le service informatique.

> **Attention** — Une sauvegarde contient toutes les données personnelles des usagers. Ne la stockez pas sur un poste ou une clé non protégés.

## 9.22 Les courriels envoyés

**À quoi ça sert** — Retrouver la trace de chaque courriel ou SMS parti de l'application : à qui, quand, avec quel modèle, et s'il est bien parti. C'est la preuve d'envoi d'une facture, d'un avoir, d'une convention ou d'une relance.

**Qui** — Administrateurs. Les agents voient les envois d'un dossier sur sa fiche (chapitre 2), section **Courriels envoyés**.

![Courriels envoyés](captures/courriels.webp)
*Figure — Le journal des envois : date, destinataire, objet, modèle, dossier et statut ; ici huit courriels « Simulé », l'envoi étant coupé en démonstration.*

**Ce que l'on voit**

- Le titre et le nombre d'envois, puis la recherche (destinataire, objet) et les filtres **Statuts**, **Modèles** et deux dates, puis **Filtrer**.
- Le tableau : **Quand**, **Destinataire** (avec la mention « SMS » le cas échéant), **Objet**, **Modèle** (le nom du modèle de courriel, chapitre 9.17), **Dossier** (un lien vers la réservation concernée) et **Statut**.
- Les statuts : **Envoyé** (remis au serveur de messagerie), **Simulé** (la messagerie n'est pas configurée : rien n'est parti, l'envoi est seulement journalisé) et **En erreur** (l'envoi a échoué ; le message d'erreur figure sous l'objet).

**Règles à connaître**

- Les traces sont gardées un an, puis supprimées par la tâche planifiée de nettoyage (chapitre 9.20).
- Ni le texte du courriel ni ses pièces jointes ne sont conservés : le PDF d'une facture, d'un avoir ou d'une convention reste rangé dans les documents du dossier.
- Seuls les envois liés à une réservation portent un lien **Dossier** ; ceux d'une facture libre, d'une subvention ou d'un compte se retrouvent par le destinataire ou l'objet.
- « Envoyé » veut dire remis au serveur de messagerie de la collectivité, pas lu ni même reçu par le destinataire.

## 9.23 Onglet Paiement en ligne (PayFiP)

**À quoi ça sert** — Ouvrir aux usagers le paiement de leurs factures par carte, sur PayFiP, le service de paiement en ligne de la DGFiP (mode « Régie web service »). Le suivi côté agents est décrit au chapitre 6.7.

**Qui** — Administrateurs, avec le numéro client PayFiP remis à chaque régie par la DGFiP.

**Ce que l'on voit**

- L'interrupteur **Paiement en ligne (PayFiP)**.
- Le **Mode** :
  - **Simulateur intégré** : un écran de CityRésa tient lieu de page de paiement ; aucun appel à PayFiP, rien n'est encaissé. Pour les essais et les démonstrations ; refusé sur une installation de production.
  - **Test PayFiP** (saisie T) : paiements fictifs sur la plateforme de la DGFiP, avec ses cartes de test.
  - **Activation PayFiP** (saisie X) : le paiement de validation que la DGFiP demande avant d'ouvrir le service.
  - **Production** (saisie W) : paiements réels.
- **Régies** : la liste des services et, pour chacun, le numéro client PayFiP de sa régie ou « pas de régie raccordée ». Le numéro ne se saisit pas ici mais sur la fiche du service (**Circuits et services**, onglet **Services**, voir ch. 12) : la Ville a une régie par service qui encaisse, et chaque paiement en ligne est adressé à la régie du service du dossier. Sans objet pour le simulateur.
- En bas, les deux adresses que PayFiP appelle (notification et retour de l'usager) : elles doivent être joignables depuis Internet.
- Hors simulateur, et dès qu'un service a son numéro client, un bouton **Enregistrer et tester la connexion** : il demande à PayFiP s'il reconnaît le numéro client de chaque régie et affiche, pour chacune, ses libellés (régie, client, budget) ou l'erreur rendue. Aucun paiement n'est créé.
- Un bandeau orange quand le service est activé mais pas proposé aux usagers (portail fermé, facturation coupée, aucun service avec un numéro client), et un autre tant que le mode n'est pas « Production ».

**Comment faire**

1. Faites vos essais en mode **Simulateur intégré** : activez l'interrupteur, enregistrez, puis payez une facture depuis le compte d'un usager.
2. Une fois la convention PayFiP signée avec la DGFiP, saisissez le **Numéro client PayFiP de la régie** sur la fiche de chaque service qui encaisse, passez en **Test PayFiP** et payez une facture avec une carte de test. PayFiP n'y accepte qu'un montant **sans centimes**, et **différent à chaque essai** : choisissez des factures de 85 €, 120 €… (une facture de 85,50 € est refusée, avec un message qui le dit).
3. Faites le paiement d'**Activation** demandé par la DGFiP.
4. Passez en **Production**.

**Règles à connaître**

- Le paiement en ligne suppose le module **Facturation et paiements** actif et le portail ouvert.
- En simulateur, en test et en activation, les factures passent « Payée » sans encaissement ordinaire : ne laissez pas ces modes ouverts aux usagers.
- Les cautions ne se paient pas en ligne ; le montant d'un paiement va de 1 € à 100 000 €.
- Une facture ne se règle en ligne que si le service de son dossier a un numéro client. Celles d'un service sans régie (qui ne fait pas payer), d'un dossier sans service ou d'une facture libre se règlent en régie : le bouton « Payer en ligne » n'y figure pas. Les essais de Test puis d'Activation se font pour chaque régie.
- L'adresse du site (`APP_BASE_URL`) sert aux retours de PayFiP : elle doit être en http(s), **sans indication de port** et joignable depuis Internet. Sinon le bandeau orange le signale et le bouton « Payer en ligne » n'est pas proposé.
- L'exercice transmis à PayFiP est l'année de la facture ; PayFiP n'acceptant que l'année en cours et la précédente, une facture plus ancienne part sur l'exercice précédent.
- Les prérequis réseau (adresses de la DGFiP à autoriser, certificat et nom de domaine à lui communiquer) sont dans le guide de déploiement ; l'état de la conformité au guide de la DGFiP est tenu dans `docs/PAYFIP-CONFORMITE.md`.
- L'adresse du web service appelé est celle de la DGFiP ; elle ne se change que par la variable d'environnement `PAYFIP_URL` (installation).
