/**
 * Jeu de démonstration du module Processus et circuits : les services de la Ville, une
 * délégation d'élu et un circuit par service, puis l'aiguillage des dossiers déjà créés.
 *
 * Appelé en fin de `prisma/seed-demo.ts` ; se lance aussi seul sur une base de démonstration
 * existante (rien n'est recréé si les services sont déjà là) :
 *
 *   pnpm tsx prisma/seed-processus.ts
 */
import "dotenv/config";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import type { Prisma } from "@/generated/prisma/client";
import {
  aiguiller,
  type Condition,
  type Definition,
  type Etape,
  libelleIntervenant,
  lireDefinition,
  NATURES,
} from "@/lib/circuits";
import { controlerParcours, PARCOURS_ORIGINE, type Parcours } from "@/lib/parcours-circuit";
import { poserMotDePasse, seedCircuitStandard } from "@/server/amorcage";
import { circuitsEnService, faitsReservation, referentiel } from "@/server/circuits";
import { faitsSubvention } from "@/server/circuits-subvention";
import { prisma } from "@/server/db";

const AUTEUR = "Jeu de démonstration";

/** Le visa de l'élu quand un agent accorde la gratuité hors grille. */
const visaGratuite = (delegationId: number): Etape => ({
  cle: "visa-gratuite",
  libelle: "Visa gratuité",
  libelleUsager: "Votre demande est en cours de validation",
  nature: "visa",
  moment: "avant_acceptation",
  intervenant: { type: "delegation", id: delegationId },
  condition: { mode: "tous", tests: [{ champ: "gratuite_accordee", op: "est", valeur: true }] },
  delaiJours: 10,
  reunion: "un",
  aEcheance: "relance",
});

const regle = (...tests: Condition["tests"]): Condition => ({ mode: "tous", tests });

/**
 * Le dossier de démonstration sur lequel un visa attend l'élu : la demande de salle d'une
 * association extérieure (GAMA), confiée à la Vie associative. Repéré par son objet et non par
 * son numéro, qui glisse dès qu'une réservation s'ajoute au jeu de démonstration.
 */
const DOSSIER_VISA = "Démonstration et initiation à l'aïkido";
const FONDEMENT = "Manifestation caritative ouverte aux Châtillonnais";

/**
 * Une étape en attente, pour que « Mes étapes » ne soit pas vide : la gestionnaire a voulu
 * accorder la gratuité à une association extérieure, son circuit a demandé le visa de l'élu.
 */
async function creerEtapeDemo(): Promise<number> {
  if ((await prisma.dossierEtape.count()) > 0) return 0;
  const r = await prisma.reservation.findFirst({
    where: { title: DOSSIER_VISA },
    orderBy: { id: "asc" },
    include: { circuitVersion: true },
  });
  if (!r?.circuitVersion || r.status !== "a_traiter") return 0;
  const etape = lireDefinition(r.circuitVersion.definition).etapes.find(
    (e) => e.cle === "visa-gratuite",
  );
  const delegation =
    etape?.intervenant.type === "delegation"
      ? await prisma.delegation.findUnique({ where: { id: etape.intervenant.id } })
      : null;
  if (!etape || !delegation) return 0;
  const quand = new Date(Date.now() - 2 * 86_400_000);
  const contexte = `Gratuité demandée : ${FONDEMENT}`;
  await prisma.reservation.update({
    where: { id: r.id },
    data: {
      gratuit: true,
      gratuitMotif: FONDEMENT,
      montantHt: 0,
      montantTtc: 0,
      acompte: 0,
      caution: 0,
    },
  });
  await prisma.dossierEtape.create({
    data: {
      objet: "reservation",
      objetId: r.id,
      circuitVersionId: r.circuitVersion.id,
      cle: etape.cle,
      libelle: etape.libelle,
      nature: etape.nature,
      intervenant: { libelle: `Élu · ${delegation.label}` },
      contexte,
      ouvertAt: quand,
      ouvertPar: "Sophie Martin",
      echeanceAt: new Date(quand.getTime() + etape.delaiJours * 86_400_000),
    },
  });
  await prisma.reservationHistory.create({
    data: {
      reservationId: r.id,
      action: "Visa demandé",
      comment: `${etape.libelle} · Élu · ${delegation.label} · ${contexte}`,
      performedBy: "Sophie Martin",
      performedAt: quand,
    },
  });
  if (delegation.userId)
    await prisma.notification.create({
      data: {
        userId: delegation.userId,
        type: "reservation",
        title: `Visa attendu · ${r.numero}`,
        body: `${etape.libelle} · ${r.title}`,
        link: `/reservations/${r.id}#circuit`,
        createdAt: quand,
      },
    });
  return 1;
}

/**
 * Des étapes déjà répondues, pour l'onglet « Délais » : un visa de gratuité sur un créneau
 * sportif, deux visas du responsable sur des refus de location (dont un hors délai). Chacune
 * se loge entre le dépôt du dossier et sa décision, déjà inscrits à l'historique.
 */
const ETAPES_PASSEES = [
  {
    titre: "Entraînement physique sur terrain",
    cle: "visa-gratuite",
    decision: "Acceptée",
    debut: 0.25,
    par: "Karim Benali",
    repond: "pierre.durand@exemple.fr",
    contexte: "Gratuité demandée : créneau d'entraînement d'une association de la commune",
  },
  {
    titre: "Soirée dansante privée",
    cle: "visa-refus",
    decision: "Refusée",
    debut: 0.25,
    par: "Nadia Lefèvre",
    repond: "camille.roche@exemple.fr",
    contexte: "Refus envisagé : salle déjà promise ce jour-là",
  },
  {
    titre: "Formation interne",
    cle: "visa-refus",
    decision: "Refusée",
    debut: 0.08,
    par: "Nadia Lefèvre",
    repond: "camille.roche@exemple.fr",
    contexte: "Refus envisagé : capacité de la salle insuffisante",
  },
] as const;

async function creerEtapesPasseesDemo(): Promise<number> {
  if ((await prisma.dossierEtape.count({ where: { status: { not: "ouverte" } } })) > 0) return 0;
  const ref = await referentiel();
  let n = 0;
  for (const x of ETAPES_PASSEES) {
    // Par l'objet du dossier : un numéro se décale dès qu'un dossier s'ajoute au jeu.
    const r = await prisma.reservation.findFirst({
      where: { title: x.titre },
      orderBy: { id: "asc" },
      include: { circuitVersion: true, histories: { orderBy: { performedAt: "asc" } } },
    });
    const repondant = await prisma.user.findUnique({ where: { email: x.repond } });
    const etape = r?.circuitVersion
      ? lireDefinition(r.circuitVersion.definition).etapes.find((e) => e.cle === x.cle)
      : null;
    const decision = r?.histories.find((h) => h.action === x.decision);
    const depot = r?.histories[0];
    if (!r?.circuitVersion || !etape || !decision || !depot || !repondant) continue;
    const t0 = depot.performedAt.getTime();
    const ouvertAt = new Date(t0 + (decision.performedAt.getTime() - t0) * x.debut);
    const closAt = new Date(decision.performedAt.getTime() - 30 * 60_000);
    const qui = libelleIntervenant(etape.intervenant, ref);
    const issue = NATURES[etape.nature].issues[0];
    await prisma.dossierEtape.create({
      data: {
        objet: "reservation",
        objetId: r.id,
        circuitVersionId: r.circuitVersion.id,
        cle: etape.cle,
        libelle: etape.libelle,
        nature: etape.nature,
        intervenant: { libelle: qui },
        status: "validee",
        contexte: x.contexte,
        ouvertAt,
        ouvertPar: x.par,
        echeanceAt: new Date(ouvertAt.getTime() + etape.delaiJours * 86_400_000),
        closAt,
        closPar: repondant.name,
        reponses: {
          create: {
            userId: repondant.id,
            userName: repondant.name,
            accord: true,
            createdAt: closAt,
          },
        },
      },
    });
    await prisma.reservationHistory.createMany({
      data: [
        {
          reservationId: r.id,
          action: "Visa demandé",
          comment: `${etape.libelle} · ${qui} · ${x.contexte}`,
          performedBy: x.par,
          performedAt: ouvertAt,
        },
        {
          reservationId: r.id,
          action: issue,
          comment: etape.libelle,
          performedBy: repondant.name,
          performedAt: closAt,
        },
      ],
    });
    n += 1;
  }
  return n;
}

/**
 * Les circuits des subventions : les associations sportives sont instruites par le Service des
 * sports, les autres par la Vie associative ; l'avis est demandé à l'élu de la délégation.
 * Les dossiers déjà déposés rejoignent leur circuit, sans trace dans leur historique.
 */
async function creerCircuitsSubventionDemo(): Promise<number> {
  if ((await prisma.circuit.count({ where: { objet: "subvention" } })) > 0) return 0;
  const [sports, vieAsso, communication, delegation] = await Promise.all([
    prisma.service.findUnique({ where: { name: "Service des sports" } }),
    prisma.service.findUnique({ where: { name: "Vie associative" } }),
    prisma.service.findUnique({ where: { name: "Communication" } }),
    prisma.delegation.findFirst({ orderBy: { id: "asc" } }),
  ]);
  if (!sports || !vieAsso || !delegation) return 0;
  const avisElu: Etape = {
    cle: "avis-elu",
    libelle: "Avis de l'élu délégué",
    libelleUsager: "",
    nature: "avis",
    moment: "avis_elus",
    intervenant: { type: "delegation", id: delegation.id },
    condition: null,
    delaiJours: 15,
    reunion: "un",
    aEcheance: "relance",
  };
  // Avant de verser, la régie vise : le rôle Financier (Hélène Petit dans le jeu).
  const visaVersement: Etape = {
    cle: "visa-versement",
    libelle: "Visa versement",
    libelleUsager: "",
    nature: "visa",
    moment: "avant_versement",
    intervenant: { type: "role", role: "financier" },
    condition: null,
    delaiJours: 5,
    reunion: "un",
    aEcheance: "relance",
  };
  const circuit = (
    position: number,
    name: string,
    description: string,
    parDefaut: boolean,
    def: Definition,
  ) =>
    prisma.circuit.create({
      data: {
        objet: "subvention",
        name,
        description,
        position,
        parDefaut,
        versions: {
          create: {
            numero: 1,
            status: "publiee",
            definition: def as unknown as Prisma.InputJsonValue,
            createdBy: AUTEUR,
            publiePar: AUTEUR,
            publieAt: new Date(),
            note: "Version initiale",
          },
        },
      },
    });
  await circuit(
    10,
    "Subventions · associations sportives",
    "Les demandes des associations sportives, instruites par le Service des sports",
    false,
    {
      condition: regle({ champ: "sportive", op: "est", valeur: true }),
      serviceId: sports.id,
      etapes: [avisElu],
    },
  );
  await circuit(
    0,
    "Subventions · autres associations",
    "Toute autre demande de subvention, instruite par la Vie associative",
    true,
    {
      condition: null,
      serviceId: vieAsso.id,
      // Au-delà de 2 500 € demandés, la Communication relit le dossier avant le vote.
      etapes: communication
        ? [
            avisElu,
            {
              cle: "relecture-vote",
              libelle: "Relecture par la Communication",
              libelleUsager: "",
              nature: "relecture",
              moment: "avant_vote",
              intervenant: { type: "service", id: communication.id },
              condition: {
                mode: "tous",
                tests: [{ champ: "montant_demande", op: "min", valeur: 2500 }],
              },
              delaiJours: 5,
              reunion: "un",
              aEcheance: "relance",
            },
            visaVersement,
          ]
        : [avisElu, visaVersement],
    },
  );
  const circuits = await circuitsEnService("subvention");
  const dossiers = await prisma.subvention.findMany({
    where: { status: { not: "brouillon" } },
    include: { organisation: { select: { sportive: true, conventionnee: true } } },
    orderBy: { id: "asc" },
  });
  for (const s of dossiers) {
    const retenu = aiguiller(circuits, faitsSubvention(s)).retenu;
    if (retenu)
      await prisma.subvention.update({
        where: { id: s.id },
        data: { circuitVersionId: retenu.versionId, serviceId: retenu.definition.serviceId },
      });
  }
  return 2;
}

/**
 * Le circuit des campagnes de créneaux : l'élu de la délégation vise l'attribution avant que
 * les demandeurs soient prévenus. Les campagnes en cours d'arbitrage le rejoignent.
 */
/**
 * Un circuit au parcours réduit (cahier des charges § 9, lot 3) : le terrain multisport se
 * réserve à l'heure, sans convention à signer ni demande de complément. Placé avant
 * « Équipements sportifs », qui recevrait sinon ses demandes. Créé en dernier, pour laisser
 * leurs numéros aux autres circuits.
 */
async function creerCircuitParcoursReduitDemo(): Promise<number> {
  const name = "Terrain multisport · réservation simple";
  if (await prisma.circuit.findFirst({ where: { objet: "reservation", name } })) return 0;
  const [sports, terrain] = await Promise.all([
    prisma.service.findUnique({ where: { name: "Service des sports" } }),
    prisma.espace.findUnique({ where: { slug: "terrain-multisport" } }),
  ]);
  if (!sports || !terrain) return 0;
  const passages = { ...PARCOURS_ORIGINE.passages };
  // Ni « Complément demandé », ni « Signée » : on retire ces statuts et les passages qui y mènent.
  for (const s of ["en_traitement", "signee"] as const) delete passages[s];
  const parcours: Parcours = {
    passages: Object.fromEntries(
      Object.entries(passages).map(([de, vers]) => [
        de,
        vers.filter((v) => v !== "en_traitement" && v !== "signee"),
      ]),
    ),
  };
  const erreurs = controlerParcours(parcours);
  if (erreurs.length)
    throw new Error(`Parcours de démonstration incohérent : ${erreurs.join(" ")}`);
  const def: Definition = {
    condition: regle({ champ: "espace", op: "parmi", valeur: [String(terrain.id)] }),
    serviceId: sports.id,
    etapes: [],
    parcours,
  };
  await prisma.circuit.create({
    data: {
      objet: "reservation",
      name,
      description: "Réservé à l'heure : ni convention à signer, ni demande de complément",
      position: 5,
      versions: {
        create: {
          numero: 1,
          status: "publiee",
          definition: def as unknown as Prisma.InputJsonValue,
          createdBy: AUTEUR,
          publiePar: AUTEUR,
          publieAt: new Date(),
          note: "Version initiale",
        },
      },
    },
  });
  return 1;
}

async function creerCircuitCampagneDemo(): Promise<number> {
  if ((await prisma.circuit.count({ where: { objet: "campagne" } })) > 0) return 0;
  const delegation = await prisma.delegation.findFirst({ orderBy: { id: "asc" } });
  if (!delegation) return 0;
  const def: Definition = {
    condition: null,
    serviceId: null,
    etapes: [
      {
        cle: "visa-attribution",
        libelle: "Visa attribution",
        libelleUsager: "",
        nature: "visa",
        moment: "avant_notification",
        intervenant: { type: "delegation", id: delegation.id },
        condition: null,
        delaiJours: 7,
        reunion: "un",
        aEcheance: "relance",
      },
    ],
  };
  const c = await prisma.circuit.create({
    data: {
      objet: "campagne",
      name: "Campagnes de créneaux",
      description: "L'élu vise l'attribution des créneaux avant que les demandeurs soient prévenus",
      position: 0,
      parDefaut: true,
      versions: {
        create: {
          numero: 1,
          status: "publiee",
          definition: def as unknown as Prisma.InputJsonValue,
          createdBy: AUTEUR,
          publiePar: AUTEUR,
          publieAt: new Date(),
          note: "Version initiale",
        },
      },
    },
    include: { versions: { select: { id: true } } },
  });
  await prisma.campagne.updateMany({
    where: { status: "instruction", circuitVersionId: null },
    data: { circuitVersionId: c.versions[0].id },
  });
  return 1;
}

/**
 * Le rôle « Agent instructeur » : celui de l'agent, avec l'écriture sur les subventions. Il
 * est donné à Karim Benali, qui instruit les dossiers des associations sportives : le service
 * désigne ses dossiers, le rôle lui donne le droit de les instruire.
 */
async function creerRoleInstructeur(): Promise<void> {
  const agent = await prisma.role.findUnique({ where: { name: "agent" } });
  if (!agent) return;
  const permissions = {
    ...((agent.permissions as Record<string, number> | null) ?? {}),
    subventions: 2,
  };
  const role = {
    label: "Agent instructeur",
    description: "Comme l'agent, et instruit les demandes de subvention de son service.",
    permissions,
  };
  await prisma.role.upsert({
    where: { name: "agent-instructeur" },
    create: { name: "agent-instructeur", isAdmin: false, isUsager: false, ...role },
    update: role,
  });
  await prisma.user.updateMany({
    where: { email: "karim.benali@exemple.fr" },
    data: { role: "agent-instructeur" },
  });
}

/**
 * Un compte par service, pour dérouler les scénarios à plusieurs mains sans passer par
 * l'administration : deux agents de la Communication (la location des salles aux particuliers
 * et aux entreprises, l'ancien Service des fêtes, lui est rattachée), dont sa responsable, et
 * une régisseuse (sans service : elle encaisse pour tous). Créés en fin de jeu, sans tirage
 * aléatoire, ils ne décalent aucune autre donnée.
 */
export const COMPTES_SERVICES = [
  {
    email: "nadia.lefevre@exemple.fr",
    prenom: "Nadia",
    nom: "Lefèvre",
    role: "agent",
    secteur: "salle",
    fonction: "Chargée de la location de salles",
    phone: "01 46 57 03 35",
    service: "Communication",
    responsable: false,
  },
  {
    email: "camille.roche@exemple.fr",
    prenom: "Camille",
    nom: "Roche",
    role: "agent",
    secteur: "salle",
    fonction: "Chargée de communication",
    phone: "01 46 57 03 12",
    service: "Communication",
    responsable: true,
  },
  {
    email: "helene.petit@exemple.fr",
    prenom: "Hélène",
    nom: "Petit",
    role: "financier",
    secteur: null,
    fonction: "Régisseuse de recettes",
    phone: "01 46 57 03 08",
    service: null,
    responsable: false,
  },
] as const;

/** Le mot de passe commun des comptes de démonstration, tel que le README l'annonce. */
function motDePasseDemo(): string {
  const lu = /mot de passe commun \*\*`([^`]+)`\*\*/.exec(readFileSync("README.md", "utf8"))?.[1];
  if (!lu) throw new Error("Mot de passe de démonstration introuvable dans le README.");
  return lu;
}

async function creerComptesServices(motDePasse?: string): Promise<number> {
  let crees = 0;
  for (const c of COMPTES_SERVICES) {
    let u = await prisma.user.findUnique({ where: { email: c.email }, select: { id: true } });
    if (!u) {
      u = await prisma.user.create({
        data: {
          email: c.email,
          name: `${c.prenom} ${c.nom}`,
          firstName: c.prenom,
          lastName: c.nom,
          phone: c.phone,
          fonction: c.fonction,
          kind: "agent",
          role: c.role,
          secteur: c.secteur,
        },
        select: { id: true },
      });
      await poserMotDePasse(u.id, motDePasse ?? motDePasseDemo());
      crees += 1;
    }
    if (!c.service) continue;
    const s = await prisma.service.findUnique({ where: { name: c.service } });
    if (!s) continue;
    await prisma.serviceMembre.createMany({
      data: [{ serviceId: s.id, userId: u.id }],
      skipDuplicates: true,
    });
    if (c.responsable && !s.responsableId)
      await prisma.service.update({ where: { id: s.id }, data: { responsableId: u.id } });
  }
  return crees;
}

/**
 * La directrice de la communication (personnage fictif) signe les conventions de son service et
 * celles de la Vie associative, qui travaille avec lui. Le Service des sports n'a pas de
 * signataire : celui de la collectivité signe. Un signataire déjà saisi n'est jamais remplacé.
 */
async function poserSignatairesDemo(): Promise<void> {
  await prisma.service.updateMany({
    where: {
      name: { in: ["Vie associative", "Communication"] },
      signataire: null,
      signataireQualite: null,
    },
    data: { signataire: "Claire Vasseur", signataireQualite: "Directrice de la communication" },
  });
}

const DESCRIPTION_COMMUNICATION =
  "Location des salles municipales aux particuliers et aux entreprises ; suit et relit les dossiers de la Vie associative, la remplace au besoin";

/**
 * Une base chargée avant la réorganisation porte encore un « Service des fêtes » : il a été
 * absorbé par la Communication. Ses dossiers, ses membres, ses usagers de référence et son
 * circuit passent à la Communication, puis il disparaît. Sans effet sur une base à jour.
 */
async function fusionnerServiceDesFetes(): Promise<boolean> {
  const [fetes, com] = await Promise.all([
    prisma.service.findUnique({ where: { name: "Service des fêtes" }, include: { membres: true } }),
    prisma.service.findUnique({ where: { name: "Communication" } }),
  ]);
  if (!fetes || !com) return false;
  await prisma.$transaction([
    prisma.reservation.updateMany({ where: { serviceId: fetes.id }, data: { serviceId: com.id } }),
    prisma.subvention.updateMany({ where: { serviceId: fetes.id }, data: { serviceId: com.id } }),
    prisma.campagne.updateMany({ where: { serviceId: fetes.id }, data: { serviceId: com.id } }),
    prisma.serviceMembre.createMany({
      data: fetes.membres.map((m) => ({ serviceId: com.id, userId: m.userId })),
      skipDuplicates: true,
    }),
    // Plus personne ne supplée ni n'est suppléé par le service qui disparaît.
    prisma.service.updateMany({
      where: { suppleantId: fetes.id },
      data: { suppleantId: null, suppleanceDu: null, suppleanceAu: null },
    }),
    prisma.service.update({
      where: { id: com.id },
      data: {
        description: DESCRIPTION_COMMUNICATION,
        usagerTypes: [...new Set([...com.usagerTypes, ...fetes.usagerTypes])],
        position: Math.min(com.position, fetes.position),
      },
    }),
  ]);
  // Les circuits qui confiaient les dossiers au Service des fêtes les confient à la Communication.
  // Il en va de même des étapes (relecture, avis) qui lui étaient adressées.
  type Brut = {
    serviceId?: number | null;
    etapes?: { intervenant?: { type?: string; id?: number } }[];
  };
  const versions = await prisma.circuitVersion.findMany();
  for (const v of versions) {
    const def = v.definition as Brut | null;
    if (!def) continue;
    const vise = (e: NonNullable<Brut["etapes"]>[number]) =>
      e.intervenant?.type === "service" && e.intervenant.id === fetes.id;
    if (def.serviceId !== fetes.id && !def.etapes?.some(vise)) continue;
    const corrigee: Brut = {
      ...def,
      serviceId: def.serviceId === fetes.id ? com.id : def.serviceId,
      etapes: def.etapes?.map((e) =>
        vise(e) ? { ...e, intervenant: { ...e.intervenant, id: com.id } } : e,
      ),
    };
    await prisma.circuitVersion.update({
      where: { id: v.id },
      data: { definition: corrigee as Prisma.InputJsonValue },
    });
  }
  await prisma.service.delete({ where: { id: fetes.id } });
  return true;
}

export async function creerProcessusDemo(motDePasse?: string): Promise<Record<string, number>> {
  await seedCircuitStandard();
  await creerRoleInstructeur();
  if ((await prisma.service.count()) > 0) {
    const fusion = await fusionnerServiceDesFetes();
    await poserSignatairesDemo();
    if (fusion) console.log("Service des fêtes absorbé par la Communication.");
    return {
      services: 0,
      comptes: await creerComptesServices(motDePasse),
      circuits:
        (await creerCircuitsSubventionDemo()) +
        (await creerCircuitCampagneDemo()) +
        (await creerCircuitParcoursReduitDemo()),
      dossiers: 0,
      etapes: (await creerEtapeDemo()) + (await creerEtapesPasseesDemo()),
    };
  }
  const compte = async (email: string) =>
    (await prisma.user.findUnique({ where: { email }, select: { id: true } }))?.id ?? null;
  const [sophie, karim, pierre] = await Promise.all([
    compte("sophie.martin@exemple.fr"),
    compte("karim.benali@exemple.fr"),
    compte("pierre.durand@exemple.fr"),
  ]);

  const service = async (
    position: number,
    name: string,
    description: string,
    email: string,
    membre: string | null,
    usagerTypes: string[] = [],
    usagersSportifs: boolean | null = null,
    responsable = true,
  ) =>
    prisma.service.create({
      data: {
        name,
        description,
        email,
        position,
        usagerTypes,
        usagersSportifs,
        responsableId: responsable ? membre : null,
        membres: membre ? { create: { userId: membre } } : undefined,
      },
    });
  const sports = await service(
    1,
    "Service des sports",
    "Équipements sportifs et créneaux des associations sportives, personnel de service",
    "sports@exemple.fr",
    karim,
    ["association"],
    true,
  );
  const vieAsso = await service(
    2,
    "Vie associative",
    "Salles municipales mises à disposition des associations, subventions",
    "vie.associative@exemple.fr",
    sophie,
    ["association"],
    false,
  );
  // La Communication a absorbé le Service des fêtes : elle loue les salles aux particuliers et
  // aux entreprises, et travaille avec la Vie associative. Sophie en est membre (elle traite les
  // deux), sa responsable est Camille Roche, rattachée plus bas avec Nadia Lefèvre.
  const communication = await service(
    3,
    "Communication",
    DESCRIPTION_COMMUNICATION,
    "communication@exemple.fr",
    sophie,
    ["particulier", "entreprise"],
    null,
    false,
  );
  await poserSignatairesDemo();
  const delegation = await prisma.delegation.create({
    data: { label: "Sports, vie associative et fêtes", userId: pierre },
  });

  const circuit = async (position: number, name: string, description: string, def: Definition) =>
    prisma.circuit.create({
      data: {
        objet: "reservation",
        name,
        description,
        position,
        versions: {
          create: {
            numero: 1,
            status: "publiee",
            definition: def as unknown as Prisma.InputJsonValue,
            createdBy: AUTEUR,
            publiePar: AUTEUR,
            publieAt: new Date(),
            note: "Version initiale",
          },
        },
      },
    });
  const etapes = [visaGratuite(delegation.id)];
  // Réquisitionner le créneau d'une association pour la Ville demande le visa de l'élu.
  const visaRequisition: Etape = {
    cle: "visa-requisition",
    libelle: "Visa réquisition",
    libelleUsager: "",
    nature: "visa",
    moment: "avant_requisition",
    intervenant: { type: "delegation", id: delegation.id },
    condition: null,
    delaiJours: 3,
    reunion: "un",
    aEcheance: "relance",
  };
  // Refuser une location passe par le responsable du service.
  const visaRefus: Etape = {
    cle: "visa-refus",
    libelle: "Visa refus",
    libelleUsager: "",
    nature: "visa",
    moment: "avant_refus",
    intervenant: { type: "responsable_dossier" },
    condition: null,
    delaiJours: 2,
    reunion: "un",
    aEcheance: "relance",
  };
  await circuit(
    10,
    "Équipements sportifs",
    "Toute demande d'un gymnase, d'un stade, d'un terrain",
    {
      condition: regle({ champ: "secteur", op: "parmi", valeur: ["sport"] }),
      serviceId: sports.id,
      etapes,
    },
  );
  await circuit(
    20,
    "Salles · associations",
    "Les salles municipales demandées par une association",
    {
      condition: regle(
        { champ: "secteur", op: "parmi", valeur: ["salle"] },
        { champ: "type_demandeur", op: "parmi", valeur: ["association"] },
      ),
      serviceId: vieAsso.id,
      etapes: [...etapes, visaRequisition],
    },
  );
  await circuit(
    30,
    "Salles · particuliers et entreprises",
    "Les salles municipales louées pour un événement privé ou professionnel",
    {
      condition: regle(
        { champ: "secteur", op: "parmi", valeur: ["salle"] },
        { champ: "type_demandeur", op: "parmi", valeur: ["particulier", "entreprise"] },
      ),
      serviceId: communication.id,
      etapes: [
        ...etapes,
        visaRefus,
        // Retenir la caution d'un particulier ou d'une entreprise demande le visa de l'élu.
        {
          cle: "visa-retenue",
          libelle: "Visa retenue caution",
          libelleUsager: "",
          nature: "visa",
          moment: "avant_retenue",
          intervenant: { type: "delegation", id: delegation.id },
          condition: null,
          delaiJours: 5,
          reunion: "un",
          aEcheance: "relance",
        },
        // Au-delà de 1 000 €, la régie vise avant qu'une facture parte à l'usager.
        {
          cle: "visa-facture",
          libelle: "Visa facturation",
          libelleUsager: "",
          nature: "visa",
          moment: "avant_facture",
          intervenant: { type: "role", role: "financier" },
          condition: regle({ champ: "montant", op: "min", valeur: 1000 }),
          delaiJours: 3,
          reunion: "un",
          aEcheance: "relance",
        },
      ],
    },
  );

  await prisma.campagne.updateMany({ where: { serviceId: null }, data: { serviceId: vieAsso.id } });
  // Les dossiers déjà créés rejoignent leur circuit et leur service, sans trace dans leur historique.
  const circuits = await circuitsEnService("reservation");
  const dossiers = await prisma.reservation.findMany({
    include: { espace: true, organisation: true, materiels: true },
    orderBy: { id: "asc" },
  });
  for (const r of dossiers) {
    const retenu = aiguiller(circuits, faitsReservation(r, r.createdAt)).retenu;
    if (retenu)
      await prisma.reservation.update({
        where: { id: r.id },
        data: { circuitVersionId: retenu.versionId, serviceId: retenu.definition.serviceId },
      });
  }
  return {
    services: 3,
    comptes: await creerComptesServices(motDePasse),
    circuits:
      3 +
      (await creerCircuitsSubventionDemo()) +
      (await creerCircuitCampagneDemo()) +
      (await creerCircuitParcoursReduitDemo()),
    dossiers: dossiers.length,
    etapes: (await creerEtapeDemo()) + (await creerEtapesPasseesDemo()),
  };
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  creerProcessusDemo()
    .then((n) => console.log("Processus de démonstration :", n))
    .catch((e) => {
      console.error(e);
      process.exitCode = 1;
    })
    .finally(async () => {
      await prisma.$disconnect();
      process.exit(process.exitCode ?? 0);
    });
}
