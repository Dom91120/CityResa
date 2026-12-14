/**
 * Paiement en ligne PayFiP (mode web service) : ouverture d'une tentative, vérification du
 * résultat auprès de PayFiP, imputation du règlement sur la facture.
 *
 * - Une tentative (`PaiementEnLigne`) est tracée dès que l'usager part payer.
 * - Le retour du navigateur et la notification ne font que DÉCLENCHER une vérification : le
 *   résultat est toujours relu par `recupererDetailPaiementSecurise`.
 * - L'imputation est idempotente : une tentative ne passe « payée » qu'une fois (mise à jour
 *   conditionnelle), et n'écrit qu'un règlement.
 * - Un paiement reçu qui ne peut pas s'imputer (facture soldée ou annulée entre-temps, montant
 *   inattendu) n'est jamais perdu : il attend un agent, « À rapprocher ».
 * - Mode « simulateur » : aucun appel réseau, un écran du portail tient lieu de page PayFiP.
 */
import { randomUUID } from "node:crypto";
import { lireNiveaux, niveauEffectif } from "@/lib/droits";
import { encaissable } from "@/lib/factures";
import { montant } from "@/lib/libelles";
import { hm, parisParts, todayParisISO } from "@/lib/paris-time";
import {
  adressePayfipValide,
  aSurveiller,
  type DetailPaiement,
  ecartDetail,
  enCentimes,
  enveloppeCreerPaiement,
  enveloppeDetailClient,
  enveloppeDetailPaiement,
  exerDe,
  expiree,
  finDuVerrou,
  instantTransaction,
  issueDe,
  lireDetailClient,
  lireDetailPaiement,
  lireErreurPayfip,
  lireIdOp,
  lireModePayfip,
  montantDEssaiAccepte,
  objetDe,
  operationPurgee,
  PAYFIP_RELECTURE_MS,
  PAYFIP_RESULTAT_INCONNU,
  paiementEnCours,
  payableEnLigne,
  refdetDe,
  referencePaiement,
  regieRaccordee,
  relectureDue,
  relisible,
  saisieDe,
  urlPagePaiement,
} from "@/lib/payfip";
import { auditRecord } from "@/server/audit";
import { type AppSettings, getSettings } from "@/server/config-store";
import { prisma } from "@/server/db";
import { UserFacingError } from "@/server/errors";
import { enregistrerPaiement } from "@/server/factures";
import { payfipDisponibleIn } from "@/server/features";
import { journal } from "@/server/log";
import { envoyerDepuisModele } from "@/server/mailer";
import { invalidateNavCounts } from "@/server/nav";
import { notifier } from "@/server/notifications";
import { dansLaFile, numcliPayfipDe } from "@/server/services";

/** Le nom porté par les règlements et l'historique quand PayFiP encaisse. */
export const ACTEUR_PAYFIP = "PayFiP (paiement en ligne)";

const INCLUDE_TENTATIVE = {
  facture: {
    select: {
      id: true,
      numero: true,
      type: true,
      status: true,
      montantTtc: true,
      reservationId: true,
      organisationId: true,
      paiements: { select: { montant: true } },
      reservation: { select: { espaceId: true, serviceId: true } },
    },
  },
} as const;

export type Tentative = NonNullable<Awaited<ReturnType<typeof chargerTentative>>>;

export async function chargerTentative(idOp: string) {
  return prisma.paiementEnLigne.findUnique({ where: { idOp }, include: INCLUDE_TENTATIVE });
}

function resteDe(f: { montantTtc: number; paiements: { montant: number }[] }): number {
  const paye = f.paiements.reduce((s, p) => s + p.montant, 0);
  return Math.max(0, Math.round((f.montantTtc - paye) * 100) / 100);
}

/** Le simulateur n'encaisse rien : il ne sert jamais en production, sauf démonstration déclarée. */
function simulateurPermis(): boolean {
  return process.env.NODE_ENV !== "production" || process.env.PAYFIP_SIMULATEUR === "true";
}

// ── Appels au web service ──

type ReponseSoap = { xml: string; http: number };

async function appelSoap(url: string, corps: string): Promise<ReponseSoap> {
  const r = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "text/xml; charset=utf-8", SOAPAction: '""' },
    body: corps,
    signal: AbortSignal.timeout(20_000),
    cache: "no-store",
  });
  // Une faute SOAP arrive en HTTP 500 avec son enveloppe : elle se lit comme une réponse.
  return { xml: await r.text(), http: r.status };
}

export type EssaiRegie = { service: string; numcli: string; ok: boolean; message: string };

/**
 * Interroge PayFiP sur le numéro client de chaque régie (`recupererDetailClient`, annexe 9 bis du
 * guide) : il existe, c'est une régie, elle est ouverte au web service. Aucun paiement n'est créé.
 * Sans objet pour le simulateur, qui n'appelle pas PayFiP.
 */
export async function testerRegies(): Promise<EssaiRegie[]> {
  const cfg = await getSettings();
  const services = await prisma.service.findMany({
    where: { isActive: true, payfipNumcli: { not: null } },
    select: { name: true, payfipNumcli: true },
    orderBy: [{ position: "asc" }, { name: "asc" }],
  });
  const essais: EssaiRegie[] = [];
  for (const s of services) {
    const numcli = s.payfipNumcli ?? "";
    const essai = (ok: boolean, message: string) =>
      essais.push({ service: s.name, numcli, ok, message });
    let rep: ReponseSoap;
    try {
      rep = await appelSoap(cfg.PAYFIP_URL, enveloppeDetailClient(numcli));
    } catch (e) {
      journal.erreur("payfip", "recupererDetailClient injoignable", { numcli, erreur: e });
      essai(false, "PayFiP ne répond pas");
      continue;
    }
    const erreur = lireErreurPayfip(rep.xml);
    if (erreur) {
      essai(false, [erreur.libelle, erreur.descriptif].filter(Boolean).join(" : "));
      continue;
    }
    const d = lireDetailClient(rep.xml);
    if (!d) essai(false, `réponse illisible (HTTP ${rep.http})`);
    else if (d.numcli && d.numcli !== numcli)
      essai(false, `PayFiP répond pour un autre numéro client (${d.numcli})`);
    else essai(true, d.libelles.join(" · "));
  }
  return essais;
}

type Lecture =
  | { etat: "detail"; detail: DetailPaiement }
  | { etat: "inconnu" }
  /** PayFiP a effacé l'opération : abandonnée avant la page de carte. */
  | { etat: "purgee" }
  | { etat: "erreur"; message: string };

/** Le résultat d'une opération, relu auprès de PayFiP. */
async function lireResultat(cfg: AppSettings, idOp: string, createdAt: Date): Promise<Lecture> {
  let rep: ReponseSoap;
  try {
    rep = await appelSoap(cfg.PAYFIP_URL, enveloppeDetailPaiement(idOp));
  } catch (e) {
    journal.erreur("payfip", "recupererDetailPaiementSecurise injoignable", { idOp, erreur: e });
    return { etat: "erreur", message: "PayFiP ne répond pas." };
  }
  const erreur = lireErreurPayfip(rep.xml);
  if (erreur) {
    if (erreur.code === PAYFIP_RESULTAT_INCONNU) return { etat: "inconnu" };
    // P1 sur une opération de plus de deux heures : PayFiP l'a purgée, elle n'aura jamais de
    // résultat. Il n'y a plus rien à relire.
    if (operationPurgee(erreur.code, createdAt)) return { etat: "purgee" };
    // Toute autre faute est « pas de résultat » : seul PayFiP clôt une tentative, on continue
    // donc de relire, à intervalles espacés.
    journal.avert("payfip", "recupererDetailPaiementSecurise en erreur", { idOp, ...erreur });
    return { etat: "erreur", message: `${erreur.code} ${erreur.libelle}`.trim() };
  }
  const detail = lireDetailPaiement(rep.xml);
  if (!detail) {
    journal.erreur("payfip", "réponse illisible", { idOp, http: rep.http });
    return { etat: "erreur", message: `Réponse PayFiP illisible (HTTP ${rep.http}).` };
  }
  return { etat: "detail", detail };
}

/** Le résultat d'une tentative du simulateur : ce que l'usager a choisi à l'écran. */
function lireSimulation(t: { simule: string | null; refdet: string; montant: number }): Lecture {
  if (!t.simule) return { etat: "inconnu" };
  const maintenant = todayParisISO();
  const heure = new Intl.DateTimeFormat("fr-FR", {
    timeZone: "Europe/Paris",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  })
    .format(new Date())
    .replace(/\D/g, "");
  return {
    etat: "detail",
    detail: {
      resultrans: t.simule,
      montant: enCentimes(t.montant),
      refdet: t.refdet,
      numcli: "",
      numauto: t.simule === "P" ? "SIMUL1" : "",
      dattrans: `${maintenant.slice(8, 10)}${maintenant.slice(5, 7)}${maintenant.slice(0, 4)}`,
      heurtrans: heure,
      saisie: "",
      exer: "",
    },
  };
}

/**
 * L'`idop` d'un retour ou d'une notification : dans l'adresse, ou dans le corps d'un POST de
 * formulaire. Null s'il n'a pas la forme d'un identifiant d'opération.
 */
export async function lireIdOpRequete(req: Request): Promise<string | null> {
  const url = new URL(req.url);
  let v = url.searchParams.get("idop") ?? url.searchParams.get("idOp");
  if (!v && req.method === "POST") {
    try {
      const form = await req.formData();
      const brut = form.get("idop") ?? form.get("idOp");
      v = typeof brut === "string" ? brut : null;
    } catch {
      v = null;
    }
  }
  return v && /^[A-Za-z0-9-]{8,64}$/.test(v) ? v : null;
}

// ── Ouverture d'une tentative ──

export type Depart = { url: string } | { dejaReglee: true };

/**
 * L'usager part payer une facture : rend l'adresse de la page de paiement. Les tentatives encore
 * ouvertes sont d'abord revérifiées (un paiement déjà fait s'impute et rien n'est rouvert), puis
 * une nouvelle opération est créée : PayFiP n'accepte qu'une redirection par opération.
 */
export async function demarrerPaiement(
  factureId: number,
  user: { id: string; email: string; name: string },
): Promise<Depart> {
  const cfg = await getSettings();
  if (!payfipDisponibleIn(cfg))
    throw new UserFacingError("Le paiement en ligne n'est pas disponible pour le moment.");
  const mode = lireModePayfip(cfg.PAYFIP_MODE);
  const simulateur = mode === "simulateur";

  const ouvertes = await prisma.paiementEnLigne.findMany({
    where: { factureId, status: "cree" },
    orderBy: { createdAt: "desc" },
    select: { idOp: true },
  });
  for (const o of ouvertes) await verifierTentative(o.idOp);

  // Verrou : une tentative toujours sans résultat, dont la page de paiement peut encore s'ouvrir,
  // ferme la facture au paiement en ligne. Un abandon ou un refus rendu par PayFiP la rouvre
  // aussitôt (la relecture ci-dessus l'a clos) ; sinon elle se rouvre au bout du quart d'heure.
  const verrou = (await verrousDePaiement([factureId])).get(factureId);
  if (verrou)
    throw new UserFacingError(
      `Un paiement en ligne est déjà en cours pour cette facture. S'il n'aboutit pas, vous pourrez en ouvrir un autre à partir de ${hm(parisParts(verrou).min)}.`,
    );

  const f = await prisma.facture.findUnique({
    where: { id: factureId },
    include: {
      paiements: { select: { montant: true } },
      reservation: { select: { serviceId: true } },
    },
  });
  if (!f) throw new UserFacingError("Facture introuvable.");
  if (f.status === "payee") return { dejaReglee: true };
  const reste = resteDe(f);
  if (!payableEnLigne(f, reste))
    throw new UserFacingError("Cette facture ne se règle pas en ligne.");
  // La régie à qui va le paiement : celle du service du dossier, par son numéro client.
  const numcliService = await numcliPayfipDe(f.reservation?.serviceId);
  if (!regieRaccordee(mode, numcliService))
    throw new UserFacingError(
      "Cette facture ne se règle pas en ligne : la régie de son service n'est pas raccordée à PayFiP. Réglez-la en régie.",
    );
  const numcli = simulateur ? null : numcliService;

  // Une opération PayFiP ne sert qu'à une redirection : chaque départ en ouvre une nouvelle.
  const refdet = refdetDe(f.numero, f.paiements.length);
  const saisie = saisieDe(mode);
  const exer = exerDe(
    Number(todayParisISO(f.createdAt).slice(0, 4)),
    Number(todayParisISO().slice(0, 4)),
  );
  const urlnotif = `${cfg.APP_BASE_URL}/api/payfip/notification`;
  const urlredirect = `${cfg.APP_BASE_URL}/api/payfip/retour`;
  if (!simulateur) {
    // Deux refus de PayFiP connus d'avance : autant le dire clairement que d'essuyer un code.
    if (!adressePayfipValide(urlnotif) || !adressePayfipValide(urlredirect)) {
      journal.erreur("payfip", "adresse du site refusée par PayFiP (port, protocole, longueur)", {
        base: cfg.APP_BASE_URL,
      });
      throw new UserFacingError(
        "Le paiement en ligne n'est pas disponible : l'adresse du site n'est pas de celles que PayFiP accepte. Réglez en régie ou prévenez la collectivité.",
      );
    }
    if (saisie !== "W" && !montantDEssaiAccepte(enCentimes(reste)))
      throw new UserFacingError(
        `Le paiement en ligne est en phase d'essai (${saisie === "X" ? "activation" : "test"} PayFiP) : seules les factures d'un montant sans centimes s'y règlent. Celle-ci est de ${montant(reste)}.`,
      );
  }
  const mel =
    user.email.length >= 6 && user.email.length <= 80 ? user.email : cfg.COLLECTIVITE_EMAIL;
  let idOp: string;
  if (simulateur) {
    idOp = randomUUID();
  } else {
    let rep: ReponseSoap;
    try {
      rep = await appelSoap(
        cfg.PAYFIP_URL,
        enveloppeCreerPaiement({
          numcli: numcli ?? "",
          exer,
          refdet,
          objet: objetDe(`${f.numero} ${f.libelle}`),
          montant: enCentimes(reste),
          mel,
          urlnotif,
          urlredirect,
          saisie,
        }),
      );
    } catch (e) {
      journal.erreur("payfip", "creerPaiementSecurise injoignable", {
        facture: f.numero,
        erreur: e,
      });
      throw new UserFacingError(
        "Le service de paiement PayFiP ne répond pas. Réessayez dans quelques minutes.",
      );
    }
    const erreur = lireErreurPayfip(rep.xml);
    const lu = erreur ? null : lireIdOp(rep.xml);
    if (!lu) {
      journal.erreur("payfip", "creerPaiementSecurise refusé", {
        facture: f.numero,
        refdet,
        http: rep.http,
        ...(erreur ?? {}),
      });
      throw new UserFacingError(
        `Le paiement en ligne n'a pas pu être ouvert${erreur?.code ? ` (PayFiP : ${erreur.code})` : ""}. Réessayez plus tard ou réglez en régie.`,
      );
    }
    idOp = lu;
  }
  const t = await prisma.paiementEnLigne.create({
    data: {
      factureId,
      idOp,
      refdet,
      exer,
      montant: reste,
      mel,
      numcli,
      saisie,
      simulateur,
      userId: user.id,
    },
  });
  await auditRecord(
    "paiement en ligne ouvert",
    `${f.numero} · ${montant(reste)} · ${simulateur ? "simulateur" : `saisie ${saisie}`}`,
    "paiements",
    user.email,
  );
  return { url: adressePaiement(cfg, t) };
}

function adressePaiement(cfg: AppSettings, t: { idOp: string; simulateur: boolean }): string {
  return t.simulateur
    ? `/portail/paiement-simule/${t.idOp}`
    : urlPagePaiement(cfg.PAYFIP_URL, t.idOp);
}

/**
 * Les factures verrouillées par un paiement en ligne peut-être en cours, avec l'instant où le
 * verrou se lève (celui de la tentative la plus récente).
 */
export async function verrousDePaiement(factureIds: number[]): Promise<Map<number, Date>> {
  const verrous = new Map<number, Date>();
  if (!factureIds.length) return verrous;
  const now = new Date();
  const ouvertes = await prisma.paiementEnLigne.findMany({
    where: { factureId: { in: factureIds }, status: "cree" },
    select: { factureId: true, status: true, createdAt: true },
    orderBy: { createdAt: "asc" },
  });
  for (const t of ouvertes)
    if (paiementEnCours(t, now)) verrous.set(t.factureId, finDuVerrou(t.createdAt));
  return verrous;
}

// ── Vérification et imputation ──

/** Les statuts d'une tentative que PayFiP n'a pas close. */
const OUVERTE = { in: ["cree", "expire"] };

/**
 * Relit le résultat d'une tentative et la clôt. Sans effet sur une tentative déjà close ; null si
 * l'identifiant n'est pas des nôtres. Une tentative expirée se relit encore sept jours : si son
 * paiement arrive tard, il est imputé comme les autres.
 */
export async function verifierTentative(idOp: string): Promise<Tentative | null> {
  const t = await chargerTentative(idOp);
  const now = new Date();
  if (!t || !relisible(t.status, t.createdAt, now)) return t;
  const cfg = await getSettings();
  const clore = async (data: { status: string; resultrans?: string; erreur?: string | null }) => {
    await prisma.paiementEnLigne.updateMany({
      where: { id: t.id, status: OUVERTE },
      data: { ...data, verifiedAt: now },
    });
    return chargerTentative(idOp);
  };
  // Sans résultat : la tentative reste à relire, « expirée » passé le délai.
  const attendre = async (erreur?: string) => {
    const expire = expiree(t.createdAt, now);
    const apres = await clore({
      status: expire ? "expire" : t.status,
      ...(erreur === undefined ? {} : { erreur: erreur.slice(0, 300) }),
    });
    // Un jour entier sans résultat ni purge : ce n'est plus un abandon ordinaire. Les agents sont
    // prévenus une fois, au passage à « expirée » ; la tentative se relit encore sept jours.
    if (expire && t.status === "cree" && apres?.status === "expire")
      await alerterAgentsDesPaiements(
        t,
        `Paiement en ligne sans réponse · ${t.facture.numero}`,
        `${montant(t.montant)} : PayFiP n'a rendu aucun résultat en 24 heures. Vérifiez auprès de la régie si la somme a été reçue.`,
        "/paiements/en-ligne?statut=surveiller",
      );
    return apres;
  };

  let lecture: Lecture;
  if (t.simulateur) {
    // Une tentative simulée ne s'impute jamais là où le simulateur n'a pas cours.
    if (!simulateurPermis()) return clore({ status: "expire", erreur: "Simulateur non autorisé." });
    lecture = lireSimulation(t);
  } else lecture = await lireResultat(cfg, idOp, t.createdAt);

  if (lecture.etat === "inconnu") return attendre();
  if (lecture.etat === "purgee")
    return clore({
      status: "abandonne",
      erreur: "Opération effacée par PayFiP : abandonnée avant la page de paiement.",
    });
  if (lecture.etat === "erreur") return attendre(lecture.message);

  const d = lecture.detail;
  const issue = issueDe(d.resultrans);
  if (issue === "inconnu") {
    journal.avert("payfip", "resultrans inattendu", { idOp, resultrans: d.resultrans });
    return attendre(`Résultat PayFiP inattendu (${d.resultrans}).`);
  }
  if (issue !== "paye") return clore({ status: issue, resultrans: d.resultrans, erreur: null });

  // Payé : la tentative n'est prise qu'une fois, même si retour et notification se croisent.
  const transactionAt = instantTransaction(d.dattrans, d.heurtrans) ?? now;
  const prise = await prisma.paiementEnLigne.updateMany({
    where: { id: t.id, status: OUVERTE },
    data: {
      status: "paye",
      resultrans: d.resultrans,
      numauto: d.numauto.slice(0, 20) || null,
      transactionAt,
      verifiedAt: now,
      erreur: null,
    },
  });
  if (prise.count === 0) return chargerTentative(idOp);

  // Le résultat doit venir de la régie à qui le paiement a été adressé.
  let motif = ecartDetail(t, d, t.simulateur ? "" : (t.numcli ?? ""));
  if (!motif && !encaissable(t.facture))
    motif = `la facture ${t.facture.numero} n'attend plus de règlement`;
  if (!motif && enCentimes(t.montant) > enCentimes(resteDe(t.facture)))
    motif = `le reste dû de la facture ${t.facture.numero} est inférieur au montant payé`;
  if (!motif) {
    try {
      const p = await enregistrerPaiement(
        t.factureId,
        t.montant,
        "payfip",
        referencePaiement(d.resultrans, d.numauto).slice(0, 80),
        { id: null, name: ACTEUR_PAYFIP },
        transactionAt,
      );
      await prisma.paiementEnLigne.update({ where: { id: t.id }, data: { paiementId: p.id } });
    } catch (e) {
      // Le règlement est peut-être écrit (un courriel a pu échouer après lui) : on le cherche.
      const ecrit = await prisma.paiement.findFirst({
        where: { factureId: t.factureId, mode: "payfip", paidAt: transactionAt, enLigne: null },
        orderBy: { id: "desc" },
      });
      if (ecrit) {
        await prisma.paiementEnLigne.update({
          where: { id: t.id },
          data: { paiementId: ecrit.id },
        });
        journal.erreur("payfip", "suite du règlement en erreur", { idOp, erreur: e });
      } else {
        motif = e instanceof UserFacingError ? e.message : "erreur à l'enregistrement du règlement";
        journal.erreur("payfip", "imputation impossible", { idOp, erreur: e });
      }
    }
  }
  if (motif) {
    await prisma.paiementEnLigne.update({
      where: { id: t.id },
      data: { status: "a_rapprocher", erreur: motif.slice(0, 300) },
    });
    await alerterAgentsDesPaiements(
      t,
      `Paiement en ligne à rapprocher · ${t.facture.numero}`,
      `${montant(t.montant)} reçus par PayFiP : ${motif}.`,
      "/paiements/en-ligne?statut=a_rapprocher",
    );
  }
  await auditRecord(
    motif ? "paiement en ligne à rapprocher" : "paiement en ligne reçu",
    `${t.facture.numero} · ${montant(t.montant)} · ${t.idOp}${motif ? ` · ${motif}` : ""}`,
    "paiements",
    ACTEUR_PAYFIP,
  );
  invalidateNavCounts();
  return chargerTentative(idOp);
}

/** Simulateur : l'usager a choisi l'issue du paiement fictif (P payé, A abandon, R refus). */
export async function simulerResultat(idOp: string, resultat: string): Promise<boolean> {
  if (!simulateurPermis() || !["P", "A", "R"].includes(resultat)) return false;
  const r = await prisma.paiementEnLigne.updateMany({
    where: { idOp, simulateur: true, status: "cree", simule: null },
    data: { simule: resultat },
  });
  return r.count === 1;
}

/** Un agent a traité à la main un paiement reçu qui n'avait pas pu s'imputer. */
export async function marquerRapproche(id: number, acteur: string): Promise<void> {
  const t = await prisma.paiementEnLigne.findUnique({
    where: { id },
    include: { facture: { select: { numero: true } } },
  });
  if (!t) throw new UserFacingError("Paiement en ligne introuvable.");
  if (t.status !== "a_rapprocher")
    throw new UserFacingError("Ce paiement en ligne n'attend pas de rapprochement.");
  await prisma.paiementEnLigne.update({ where: { id }, data: { status: "rapproche" } });
  await auditRecord(
    "paiement en ligne rapproché",
    `${t.facture.numero} · ${montant(t.montant)} · ${t.idOp}`,
    "paiements",
    acteur,
  );
  invalidateNavCounts();
}

/**
 * Les agents à prévenir d'un paiement en ligne qui réclame quelqu'un : la régie du dossier,
 * c'est-à-dire les membres de son service qui gèrent les paiements (droit de modification, par
 * leur rôle ou par dérogation), et les administrateurs. C'est l'affaire de la régie, pas du
 * gestionnaire de l'espace réservé.
 */
async function agentsDesPaiements(
  serviceId: number | null,
): Promise<{ id: string; email: string; notifEmail: boolean }[]> {
  const roles = new Map(
    (await prisma.role.findMany({ where: { isUsager: false } })).map((r) => [r.name, r]),
  );
  const agents = await prisma.user.findMany({
    where: { kind: "agent", isActive: true },
    select: { id: true, email: true, role: true, permissions: true, notifEmail: true },
  });
  const gere = (a: (typeof agents)[number]) => {
    const role = roles.get(a.role);
    return role
      ? niveauEffectif(lireNiveaux(role.permissions), lireNiveaux(a.permissions), "paiements") >= 2
      : false;
  };
  const admin = (a: (typeof agents)[number]) => Boolean(roles.get(a.role)?.isAdmin);
  // La régie du dossier : les membres de son service qui gèrent les paiements.
  const membres = serviceId
    ? new Set(
        (
          await prisma.serviceMembre.findMany({ where: { serviceId }, select: { userId: true } })
        ).map((m) => m.userId),
      )
    : null;
  const duService = membres ? agents.filter((a) => membres.has(a.id) && gere(a)) : [];
  // Sans service, ou si personne n'y gère les paiements : tous ceux qui les gèrent, pour que
  // l'alerte ne se perde pas.
  const regie = duService.length ? duService : agents.filter(gere);
  return [...new Set([...regie, ...agents.filter(admin)])];
}

/** Cloche pour chacun, courriel à ceux qui les acceptent. Une alerte en erreur ne bloque rien. */
async function alerterAgentsDesPaiements(
  t: {
    montant: number;
    facture: { numero: string; reservation: { serviceId: number | null } | null };
  },
  titre: string,
  detail: string,
  lien: string,
): Promise<void> {
  try {
    const agents = await agentsDesPaiements(t.facture.reservation?.serviceId ?? null);
    await Promise.all(agents.map((a) => notifier(a.id, "paiement", titre, detail, lien)));
    const adresses = agents.filter((a) => a.notifEmail).map((a) => a.email);
    if (adresses.length) {
      const cfg = await getSettings();
      await envoyerDepuisModele("paiement_en_ligne_alerte", adresses, {
        titre,
        detail,
        facture: t.facture.numero,
        montant: montant(t.montant),
        lien: `${cfg.APP_BASE_URL}${lien}`,
      });
    }
    invalidateNavCounts();
  } catch (e) {
    journal.erreur("payfip", "alerte aux agents en erreur", { erreur: e });
  }
}

/**
 * Combien de tentatives réclament un agent (somme à rapprocher, tentative sans réponse). `file` :
 * la file de travail de l'agent, qui ne compte que les dossiers de ses services (et ceux sans
 * service) ; null pour tout compter.
 */
export async function compterASurveiller(
  file: number[] | null = null,
): Promise<{ aRapprocher: number; sansReponse: number }> {
  const now = new Date();
  const perimetre = file
    ? { facture: { OR: [{ reservation: null }, { reservation: dansLaFile(file) }] } }
    : {};
  const [aRapprocher, expirees] = await Promise.all([
    prisma.paiementEnLigne.count({ where: { status: "a_rapprocher", ...perimetre } }),
    prisma.paiementEnLigne.findMany({
      where: {
        status: "expire",
        createdAt: { gt: new Date(now.getTime() - PAYFIP_RELECTURE_MS) },
        ...perimetre,
      },
      select: { status: true, createdAt: true },
    }),
  ]);
  return { aRapprocher, sansReponse: expirees.filter((t) => aSurveiller(t, now)).length };
}

/**
 * Tâche planifiée : revérifie les tentatives restées ouvertes (usager parti sans revenir,
 * notification perdue), une à une et à intervalles espacés (`relectureDue`) : trente minutes
 * entre deux lectures, une heure une fois la tentative expirée, pendant sept jours.
 */
export async function rapprocherTentativesOuvertes(): Promise<string> {
  const now = new Date();
  const candidates = await prisma.paiementEnLigne.findMany({
    where: {
      OR: [
        { status: "cree" },
        { status: "expire", createdAt: { gt: new Date(now.getTime() - PAYFIP_RELECTURE_MS) } },
      ],
    },
    select: { idOp: true, status: true, createdAt: true, verifiedAt: true },
    orderBy: { createdAt: "asc" },
  });
  // Chaque opération est relue une à une, et pas plus souvent que PayFiP ne le permet.
  const ouvertes = candidates.filter((t) => relectureDue(t, now)).slice(0, 200);
  const bilan: Record<string, number> = {};
  for (const o of ouvertes) {
    const t = await verifierTentative(o.idOp);
    const s = t?.status ?? "cree";
    bilan[s] = (bilan[s] ?? 0) + 1;
  }
  if (!ouvertes.length) return "aucune tentative à relire";
  return `${ouvertes.length} tentative(s) revue(s) : ${bilan.paye ?? 0} payée(s), ${bilan.a_rapprocher ?? 0} à rapprocher, ${(bilan.abandonne ?? 0) + (bilan.refuse ?? 0)} abandonnée(s) ou refusée(s), ${bilan.expire ?? 0} expirée(s) encore suivie(s), ${bilan.cree ?? 0} encore en cours`;
}

/** Le message à l'usager au retour de la page de paiement. */
export function messageRetour(t: {
  status: string;
  montant: number;
  facture: { numero: string };
}): [string, "success" | "warning" | "danger" | "info"] {
  switch (t.status) {
    case "paye":
      return [
        `Paiement de ${montant(t.montant)} reçu : la facture ${t.facture.numero} est réglée. Merci.`,
        "success",
      ];
    case "a_rapprocher":
    case "rapproche":
      return [
        `Votre paiement de ${montant(t.montant)} est bien reçu. La collectivité l'enregistre sur votre dossier.`,
        "info",
      ];
    case "abandonne":
      return ["Paiement abandonné : rien n'a été débité. Vous pouvez réessayer.", "warning"];
    case "refuse":
      return [
        "Paiement refusé par la banque : rien n'a été débité. Vous pouvez réessayer.",
        "danger",
      ];
    case "expire":
      return ["Cette demande de paiement a expiré. Vous pouvez en ouvrir une nouvelle.", "warning"];
    default:
      return [
        "Votre paiement est en cours de traitement : son résultat s'affichera ici dans quelques minutes.",
        "info",
      ];
  }
}
