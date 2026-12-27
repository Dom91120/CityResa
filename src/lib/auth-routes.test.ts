import { describe, expect, it } from "vitest";
import { routeAuthExposee } from "./auth-routes";

describe("adresse technique d'authentification", () => {
  it("laisse passer le lien de réinitialisation reçu par courriel", () => {
    expect(routeAuthExposee("GET", "/api/auth/reset-password/abc123")).toBe(true);
    expect(routeAuthExposee("GET", "/api/auth/error")).toBe(true);
  });
  it("refuse la connexion, l'inscription et tout envoi direct", () => {
    expect(routeAuthExposee("POST", "/api/auth/sign-in/email")).toBe(false);
    expect(routeAuthExposee("POST", "/api/auth/sign-up/email")).toBe(false);
    expect(routeAuthExposee("POST", "/api/auth/reset-password")).toBe(false);
    expect(routeAuthExposee("POST", "/api/auth/sign-out")).toBe(false);
    expect(routeAuthExposee("GET", "/api/auth/get-session")).toBe(false);
    expect(routeAuthExposee("GET", "/api/auth/reset-password/abc/def")).toBe(false);
  });
});
