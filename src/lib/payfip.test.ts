import { describe, expect, it } from "vitest";
import {
  adressePayfipValide,
  aSurveiller,
  baliseXml,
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
  numcliValide,
  objetDe,
  operationPurgee,
  originePayfip,
  PAYFIP_URL_DEFAUT,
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

const IDOP = "2f1e7c8a-6b1d-4a57-9c1e-0d2b3a4c5d6e";

describe("payfip : modes", () => {
  it("un mode inconnu retombe sur le simulateur", () => {
    expect(lireModePayfip("production")).toBe("production");
    expect(lireModePayfip("n'importe quoi")).toBe("simulateur");
    expect(lireModePayfip(undefined)).toBe("simulateur");
  });

  it("le champ saisie suit le mode", () => {
    expect(saisieDe("test")).toBe("T");
    expect(saisieDe("simulateur")).toBe("T");
    expect(saisieDe("activation")).toBe("X");
    expect(saisieDe("production")).toBe("W");
  });

  it("un numéro client fait six chiffres", () => {
    expect(numcliValide("006382")).toBe(true);
    for (const v of ["", "6382", "0063821", "00638A"]) expect(numcliValide(v)).toBe(false);
  });
});

describe("payfip : ce qui se paie en ligne", () => {
  it("une facture due, pour un reste entre 1 € et 100 000 €", () => {
    expect(payableEnLigne({ type: "acompte", status: "a_payer" }, 120)).toBe(true);
    expect(payableEnLigne({ type: "solde", status: "a_payer" }, 1)).toBe(true);
    expect(payableEnLigne({ type: "solde", status: "a_payer" }, 0.5)).toBe(false);
    expect(payableEnLigne({ type: "solde", status: "a_payer" }, 100_000.01)).toBe(false);
  });

  it("ni une caution, ni un avoir, ni une facture close", () => {
    expect(payableEnLigne({ type: "caution", status: "a_payer" }, 300)).toBe(false);
    expect(payableEnLigne({ type: "avoir", status: "a_rembourser" }, 50)).toBe(false);
    for (const s of ["payee", "annulee"])
      expect(payableEnLigne({ type: "solde", status: s }, 50)).toBe(false);
  });

  it("le montant part en centimes, sans erreur d'arrondi", () => {
    expect(enCentimes(19.99)).toBe(1999);
    expect(enCentimes(0.1 + 0.2)).toBe(30);
    expect(enCentimes(1234.5)).toBe(123450);
  });
});

describe("payfip : référence et objet", () => {
  it("la référence reprend le numéro de facture, en lettres et chiffres", () => {
    expect(refdetDe("F260012")).toBe("F260012");
    expect(refdetDe("f-26/0012")).toBe("F260012");
  });

  it("elle fait de 6 à 30 caractères", () => {
    expect(refdetDe("F12")).toBe("000F12");
    expect(refdetDe("A".repeat(40))).toHaveLength(30);
    expect(refdetDe("A".repeat(40), 2).endsWith("R2")).toBe(true);
    expect(refdetDe("A".repeat(40), 2)).toHaveLength(30);
  });

  it("le paiement d'un reste porte un rang", () => {
    expect(refdetDe("F260012", 1)).toBe("F260012R1");
  });

  it("l'objet perd accents et ponctuation, et tient en 100 caractères", () => {
    expect(objetDe("F260012 Acompte · Salle des fêtes – 12/06 (soirée)")).toBe(
      "F260012 Acompte Salle des fetes 12 06 soiree",
    );
    // « Moins de 100 caractères » : 99 au plus.
    expect(objetDe("é".repeat(150))).toBe("e".repeat(99));
    expect(objetDe(`${"a".repeat(99)} b`)).toBe("a".repeat(99));
  });
});

describe("payfip : adresses", () => {
  it("la page de paiement se déduit de l'adresse du service", () => {
    expect(urlPagePaiement(PAYFIP_URL_DEFAUT, IDOP)).toBe(
      `https://www.payfip.gouv.fr/tpa/paiementws.web?idop=${IDOP}`,
    );
    expect(urlPagePaiement("http://localhost:8099/tpa/services/securite", "abc")).toBe(
      "http://localhost:8099/tpa/paiementws.web?idop=abc",
    );
  });

  it("l'origine autorisée par la CSP", () => {
    expect(originePayfip(undefined)).toBe("https://www.payfip.gouv.fr");
    expect(originePayfip("http://localhost:8099/tpa/services/securite")).toBe(
      "http://localhost:8099",
    );
    expect(originePayfip("pas une adresse")).toBeNull();
  });
});

describe("payfip : enveloppes", () => {
  it("la création porte tous les champs, échappés", () => {
    const xml = enveloppeCreerPaiement({
      numcli: "006382",
      exer: 2026,
      refdet: "F260012",
      objet: "F260012 Acompte",
      montant: 12000,
      mel: "a&b@exemple.fr",
      urlnotif: "https://resa.exemple.fr/api/payfip/notification",
      urlredirect: "https://resa.exemple.fr/api/payfip/retour?x=1&y=2",
      saisie: "T",
    });
    expect(xml).toContain("<pai:creerPaiementSecurise><arg0>");
    for (const morceau of [
      "<numcli>006382</numcli>",
      "<exer>2026</exer>",
      "<refdet>F260012</refdet>",
      "<montant>12000</montant>",
      "<saisie>T</saisie>",
      "<mel>a&amp;b@exemple.fr</mel>",
      "retour?x=1&amp;y=2</urlredirect>",
    ])
      expect(xml).toContain(morceau);
  });

  it("le détail ne porte que l'identifiant d'opération", () => {
    expect(enveloppeDetailPaiement(IDOP)).toContain(
      `<pai:recupererDetailPaiementSecurise><arg0><idOp>${IDOP}</idOp></arg0>`,
    );
  });
});

const REPONSE_CREER = `<S:Envelope xmlns:S="http://schemas.xmlsoap.org/soap/envelope/"><S:Body><ns2:creerPaiementSecuriseResponse xmlns:ns2="http://securite.service.tpa.cp.finances.gouv.fr/services/mas_securite/contrat_paiement_securise/PaiementSecuriseService"><return><idOp>${IDOP}</idOp></return></ns2:creerPaiementSecuriseResponse></S:Body></S:Envelope>`;

const REPONSE_DETAIL = `<S:Envelope xmlns:S="http://schemas.xmlsoap.org/soap/envelope/"><S:Body><ns2:recupererDetailPaiementSecuriseResponse xmlns:ns2="x"><return><dattrans>09122026</dattrans><exer>2026</exer><heurtrans>1432</heurtrans><idOp>${IDOP}</idOp><mel>a@exemple.fr</mel><montant>12000</montant><numauto>A1B2C3</numauto><numcli>006382</numcli><objet>F260012 Acompte</objet><refdet>F260012</refdet><resultrans>P</resultrans><saisie>T</saisie></return></ns2:recupererDetailPaiementSecuriseResponse></S:Body></S:Envelope>`;

const FAUTE = (code: string, libelle: string) =>
  `<S:Envelope xmlns:S="http://schemas.xmlsoap.org/soap/envelope/"><S:Body><S:Fault><faultcode>S:Server</faultcode><faultstring>fr.gouv.finances.cp.tpa.webservice.exceptions.FonctionnelleErreur</faultstring><detail><ns2:FonctionnelleErreur xmlns:ns2="x"><code>${code}</code><descriptif>détail</descriptif><libelle>${libelle}</libelle><severite>2</severite></ns2:FonctionnelleErreur></detail></S:Fault></S:Body></S:Envelope>`;

describe("payfip : lecture des réponses", () => {
  it("l'idOp d'une création", () => {
    expect(lireIdOp(REPONSE_CREER)).toBe(IDOP);
    expect(lireErreurPayfip(REPONSE_CREER)).toBeNull();
    expect(lireIdOp("<return><idOp>x y</idOp></return>")).toBeNull();
    expect(lireIdOp("<html>erreur 502</html>")).toBeNull();
  });

  it("le détail d'un paiement", () => {
    expect(lireDetailPaiement(REPONSE_DETAIL)).toEqual({
      resultrans: "P",
      montant: 12000,
      refdet: "F260012",
      numcli: "006382",
      numauto: "A1B2C3",
      dattrans: "09122026",
      heurtrans: "1432",
      saisie: "T",
      exer: "2026",
    });
    expect(lireDetailPaiement(FAUTE("P5", "Résultat non connu"))).toBeNull();
  });

  it("une faute rend son code et son libellé", () => {
    expect(lireErreurPayfip(FAUTE("P5", "Résultat de la transaction non connu"))).toEqual({
      code: "P5",
      libelle: "Résultat de la transaction non connu",
      descriptif: "détail",
    });
  });

  it("une balise se lit avec ou sans préfixe, entités décodées", () => {
    expect(baliseXml("<a:objet>Fêtes &amp; cie</a:objet>", "objet")).toBe("Fêtes & cie");
    expect(baliseXml("<objet/>", "objet")).toBeNull();
  });

  it("la date de transaction est en heure de Paris", () => {
    expect(instantTransaction("09122026", "1432")?.toISOString()).toBe("2026-12-09T13:32:00.000Z");
    expect(instantTransaction("15072026", "0905")?.toISOString()).toBe("2026-07-15T07:05:00.000Z");
    expect(instantTransaction("2026-12-09", "1432")).toBeNull();
  });
});

describe("payfip : issue d'une tentative", () => {
  it("P et V paient, A abandonne, R et Z refusent", () => {
    expect(issueDe("P")).toBe("paye");
    expect(issueDe("v")).toBe("paye");
    expect(issueDe("A")).toBe("abandonne");
    expect(issueDe("R")).toBe("refuse");
    expect(issueDe("Z")).toBe("refuse");
    expect(issueDe("?")).toBe("inconnu");
  });

  it("le détail doit être celui de la tentative", () => {
    const t = { refdet: "F260012", montant: 120, saisie: "T", exer: 2026 };
    const d = lireDetailPaiement(REPONSE_DETAIL);
    if (!d) throw new Error("détail illisible");
    expect(ecartDetail(t, d, "006382")).toBeNull();
    expect(ecartDetail({ ...t, montant: 100 }, d, "006382")).toContain("montant");
    expect(ecartDetail({ ...t, refdet: "F260013" }, d, "006382")).toContain("référence");
    expect(ecartDetail(t, d, "111111")).toContain("numéro client");
    // Ce que PayFiP ne rend pas n'est pas comparé ; ce qu'il rend doit concorder.
    const net = { ...d, saisie: "", exer: "" };
    expect(ecartDetail(t, net, "006382")).toBeNull();
    expect(ecartDetail({ ...t, saisie: "W" }, d, "006382")).toContain("paiement de test");
    expect(ecartDetail({ ...t, saisie: "W" }, { ...net, saisie: "W" }, "006382")).toBeNull();
    expect(ecartDetail(t, { ...net, exer: "2025" }, "006382")).toContain("exercice");
  });

  it("une tentative sans résultat expire au bout d'un jour", () => {
    const now = new Date("2026-12-09T12:00:00Z");
    expect(expiree(new Date("2026-12-08T12:30:00Z"), now)).toBe(false);
    expect(expiree(new Date("2026-12-08T11:59:00Z"), now)).toBe(true);
  });

  it("une tentative expirée reste relue sept jours, une tentative close jamais", () => {
    const now = new Date("2026-12-09T12:00:00Z");
    expect(relisible("cree", new Date("2026-01-01T00:00:00Z"), now)).toBe(true);
    expect(relisible("expire", new Date("2026-12-03T12:00:00Z"), now)).toBe(true);
    expect(relisible("expire", new Date("2026-12-02T11:00:00Z"), now)).toBe(false);
    expect(relisible("abandonne", new Date("2026-12-09T11:00:00Z"), now)).toBe(false);
    expect(relisible("paye", new Date("2026-12-09T11:00:00Z"), now)).toBe(false);
  });

  it("un paiement est peut-être en cours tant que sa page peut s'ouvrir (15 min)", () => {
    const now = new Date("2026-12-09T12:00:00Z");
    expect(
      paiementEnCours({ status: "cree", createdAt: new Date("2026-12-09T11:50:00Z") }, now),
    ).toBe(true);
    expect(
      paiementEnCours({ status: "cree", createdAt: new Date("2026-12-09T11:44:00Z") }, now),
    ).toBe(false);
    expect(
      paiementEnCours({ status: "abandonne", createdAt: new Date("2026-12-09T11:59:00Z") }, now),
    ).toBe(false);
  });

  it("le verrou d'une tentative sans résultat se lève un quart d'heure après l'ouverture", () => {
    expect(finDuVerrou(new Date("2026-12-09T11:50:00Z")).toISOString()).toBe(
      "2026-12-09T12:05:00.000Z",
    );
  });

  it("à surveiller : une somme à rapprocher, ou sept jours une tentative expirée", () => {
    const now = new Date("2026-12-09T12:00:00Z");
    expect(
      aSurveiller({ status: "a_rapprocher", createdAt: new Date("2026-01-01T00:00:00Z") }, now),
    ).toBe(true);
    expect(
      aSurveiller({ status: "expire", createdAt: new Date("2026-12-07T12:00:00Z") }, now),
    ).toBe(true);
    expect(
      aSurveiller({ status: "expire", createdAt: new Date("2026-12-01T12:00:00Z") }, now),
    ).toBe(false);
    expect(aSurveiller({ status: "cree", createdAt: new Date("2026-12-09T08:00:00Z") }, now)).toBe(
      false,
    );
    expect(
      aSurveiller({ status: "abandonne", createdAt: new Date("2026-12-09T08:00:00Z") }, now),
    ).toBe(false);
  });

  it("la vérification d'un client envoie son numéro et lit les libellés de la régie", () => {
    const env = enveloppeDetailClient("006382");
    expect(env).toContain("<pai:recupererDetailClient><arg0><numcli>006382</numcli></arg0>");
    const rep =
      "<S:Envelope><S:Body><ns2:recupererDetailClientResponse><return><libelleN1>REGIE SPORTS</libelleN1><libelleN2>CHATILLON</libelleN2><libelleN3>BUDGET PRINCIPAL</libelleN3><numcli>006382</numcli></return></ns2:recupererDetailClientResponse></S:Body></S:Envelope>";
    expect(lireDetailClient(rep)).toEqual({
      numcli: "006382",
      libelles: ["REGIE SPORTS", "CHATILLON", "BUDGET PRINCIPAL"],
    });
    expect(lireDetailClient("<S:Envelope><S:Body/></S:Envelope>")).toBeNull();
  });

  it("une régie est raccordée par son numéro client ; le simulateur s'en passe", () => {
    expect(regieRaccordee("test", "006382")).toBe(true);
    expect(regieRaccordee("production", "006382")).toBe(true);
    expect(regieRaccordee("production", null)).toBe(false);
    expect(regieRaccordee("test", "")).toBe(false);
    expect(regieRaccordee("activation", "6382")).toBe(false);
    expect(regieRaccordee("simulateur", null)).toBe(true);
  });

  it("la tâche ne relit pas une tentative plus souvent que PayFiP ne le permet", () => {
    const now = new Date("2026-12-09T12:00:00Z");
    const a = (iso: string) => new Date(iso);
    // L'usager est en train de payer : rien avant trois minutes.
    expect(
      relectureDue({ status: "cree", createdAt: a("2026-12-09T11:58:00Z"), verifiedAt: null }, now),
    ).toBe(false);
    expect(
      relectureDue({ status: "cree", createdAt: a("2026-12-09T11:56:00Z"), verifiedAt: null }, now),
    ).toBe(true);
    // Déjà relue : trente minutes au moins entre deux lectures.
    expect(
      relectureDue(
        {
          status: "cree",
          createdAt: a("2026-12-09T10:00:00Z"),
          verifiedAt: a("2026-12-09T11:40:00Z"),
        },
        now,
      ),
    ).toBe(false);
    expect(
      relectureDue(
        {
          status: "cree",
          createdAt: a("2026-12-09T10:00:00Z"),
          verifiedAt: a("2026-12-09T11:30:00Z"),
        },
        now,
      ),
    ).toBe(true);
    // Expirée : une heure, et plus du tout passé sept jours.
    expect(
      relectureDue(
        {
          status: "expire",
          createdAt: a("2026-12-07T10:00:00Z"),
          verifiedAt: a("2026-12-09T11:20:00Z"),
        },
        now,
      ),
    ).toBe(false);
    expect(
      relectureDue(
        {
          status: "expire",
          createdAt: a("2026-12-07T10:00:00Z"),
          verifiedAt: a("2026-12-09T10:59:00Z"),
        },
        now,
      ),
    ).toBe(true);
    expect(
      relectureDue(
        { status: "expire", createdAt: a("2026-12-01T10:00:00Z"), verifiedAt: null },
        now,
      ),
    ).toBe(false);
    expect(
      relectureDue({ status: "paye", createdAt: a("2026-12-09T10:00:00Z"), verifiedAt: null }, now),
    ).toBe(false);
  });

  it("P1 clôt une opération de plus de deux heures : PayFiP l'a purgée", () => {
    const now = new Date("2026-12-09T12:00:00Z");
    expect(operationPurgee("P1", new Date("2026-12-09T09:59:00Z"), now)).toBe(true);
    expect(operationPurgee("P1", new Date("2026-12-09T11:00:00Z"), now)).toBe(false);
    expect(operationPurgee("P5", new Date("2026-12-08T09:00:00Z"), now)).toBe(false);
  });

  it("l'exercice est l'année de la facture, bornée à l'année en cours et à la précédente", () => {
    expect(exerDe(2026, 2026)).toBe(2026);
    expect(exerDe(2025, 2026)).toBe(2025);
    expect(exerDe(2023, 2026)).toBe(2025);
    expect(exerDe(2027, 2026)).toBe(2026);
  });

  it("une adresse de notification ou de retour : http(s), sans port, moins de 250 caractères", () => {
    expect(adressePayfipValide("https://reservations.exemple.fr/api/payfip/retour")).toBe(true);
    expect(adressePayfipValide("http://reservations.exemple.fr/api/payfip/retour")).toBe(true);
    expect(adressePayfipValide("http://localhost:3000/api/payfip/retour")).toBe(false);
    expect(adressePayfipValide("https://reservations.exemple.fr:8443/api/payfip/retour")).toBe(
      false,
    );
    expect(adressePayfipValide("ftp://reservations.exemple.fr/retour")).toBe(false);
    expect(adressePayfipValide("/api/payfip/retour")).toBe(false);
    expect(adressePayfipValide(`https://exemple.fr/${"a".repeat(240)}`)).toBe(false);
  });

  it("en test et en activation, seul un montant sans centimes passe", () => {
    expect(montantDEssaiAccepte(8500)).toBe(true);
    expect(montantDEssaiAccepte(8550)).toBe(false);
  });

  it("l'idOp se lit aussi écrit en minuscules, comme dans les exemples du guide", () => {
    expect(lireIdOp(`<return><idop>${IDOP}</idop></return>`)).toBe(IDOP);
  });

  it("la référence du règlement nomme le moyen et l'autorisation", () => {
    expect(referencePaiement("P", "A1B2C3")).toBe("Carte · autorisation A1B2C3");
    expect(referencePaiement("V", "")).toBe("Prélèvement");
  });
});
