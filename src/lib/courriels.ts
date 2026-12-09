/**
 * La trace d'un envoi (table mail_log) telle qu'elle se lit à l'écran : son statut en clair et le
 * nom du modèle. Logique PURE : testée dans courriels.test.ts.
 */
export const STATUTS_ENVOI: Record<string, { label: string; teinte: string; aide: string }> = {
  sent: { label: "Envoyé", teinte: "emerald", aide: "Remis au serveur de messagerie." },
  simule: {
    label: "Simulé",
    teinte: "amber",
    aide: "Messagerie non configurée : le courriel n'est pas parti, il est seulement journalisé.",
  },
  erreur: { label: "En erreur", teinte: "red", aide: "L'envoi a échoué." },
};

export function statutEnvoi(status: string): { label: string; teinte: string; aide: string } {
  return STATUTS_ENVOI[status] ?? { label: status, teinte: "slate", aide: "" };
}

/** Le nom du modèle en clair (sans son destinataire entre parenthèses), ou sa clé à défaut. */
export function nomModele(
  cle: string | null,
  modeles: readonly { key: string; label: string }[],
): string {
  if (!cle) return "";
  const m = modeles.find((x) => x.key === cle);
  return m ? m.label.replace(/\s*\((usager|agents?|personnel)[^)]*\)\s*$/i, "") : cle;
}

/** Le canal en clair. */
export function canalEnvoi(channel: string): string {
  return channel === "sms" ? "SMS" : "Courriel";
}
