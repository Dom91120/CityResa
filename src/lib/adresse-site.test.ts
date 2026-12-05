import { describe, expect, it } from "vitest";
import { adresseSiteAVerifier, estAdresseLocale } from "@/lib/adresse-site";

describe("estAdresseLocale", () => {
  it("reconnaît le poste local sous ses différentes écritures", () => {
    for (const u of [
      "http://localhost:3000",
      "http://127.0.0.1:3000",
      "http://[::1]:3000",
      "http://cityresa.localhost",
      "https://cityresa.test",
      "http://0.0.0.0:3000",
    ])
      expect(estAdresseLocale(u), u).toBe(true);
  });

  it("tient pour locale une adresse vide ou qui n'est pas une adresse web", () => {
    expect(estAdresseLocale("")).toBe(true);
    expect(estAdresseLocale("reservations.ville.fr")).toBe(true);
    expect(estAdresseLocale("ftp://reservations.ville.fr")).toBe(true);
  });

  it("laisse passer une adresse publique", () => {
    expect(estAdresseLocale("https://reservations.ville.fr")).toBe(false);
    expect(estAdresseLocale(" https://reservations.ville.fr/ ")).toBe(false);
    expect(estAdresseLocale("https://localhost.ville.fr")).toBe(false);
  });
});

describe("adresseSiteAVerifier", () => {
  it("n'alerte que sur une installation en service", () => {
    expect(adresseSiteAVerifier("http://localhost:3000", false)).toBe(false);
    expect(adresseSiteAVerifier("http://localhost:3000", true)).toBe(true);
    expect(adresseSiteAVerifier("https://reservations.ville.fr", true)).toBe(false);
  });
});
