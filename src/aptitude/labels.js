export const SHIFT_LABELS = {
  matin: "Matin 08h–14h (France)",
  midi: "Midi 14h–20h (France)",
  soir: "Soir 20h–02h (France)",
  nuit: "Nuit 02h–08h (France)"
};
export const COMP_LABELS = { fixe: "PC fixe", portable: "Portable", both: "Fixe + portable", none: "Aucun" };
export const POWER_LABELS = { generateur: "Générateur", onduleur: "Onduleur / batterie", ailleurs: "Chez une connaissance", non: "Non" };
export const HOURS_LABELS = { lt4: "Moins de 4h", "4-6": "4h à 6h", "6-8": "6h à 8h", "8plus": "8h ou plus" };
export const DAYS_LABELS = { "6": "6j/7", "7": "7j/7", lt6: "Moins de 6j/7" };
export const LATE_LABELS = { never: "Ponctuel(le)", rare: "Retard rare", often: "Souvent en retard" };
export const FREQ_LABELS = { never: "Jamais", day: "Plusieurs fois / jour", "week-many": "Plusieurs fois / semaine", week: "1× / semaine", month: "1× / mois" };
export const LEN_LABELS = { minutes: "Quelques minutes", tens: "Quelques dizaines de min", "1h": "1h", "3h": "Plus de 3h" };
export const WORK_LABELS = { no: "Pas pendant les coupures", "1h": "1h", "2h": "2h", "3h": "3h+" };
export const CONC_LABELS = { "0-5": "0–5", "5-10": "5–10", "10plus": "10+" };
export const APPROACH_LABELS = { relation: "Relation de confiance", direct: "Vente directe", mix: "Mix des deux" };

export const PLATFORMS = [
  ["upwork", "Upwork"], ["fiverr", "Fiverr"], ["malt", "Malt"], ["comeup", "ComeUp"],
  ["olj", "OnlineJobs.ph"], ["freeeup", "FreeeUp"], ["wishup", "Wishup"], ["wing", "Wing Assistant"],
  ["404works", "404works"], ["virtualstaff", "VirtualStaff.ph"], ["somewhere", "Somewhere"],
  ["athena", "Athena"], ["prialto", "Prialto"], ["boldly", "Boldly"], ["direct", "Client en direct"]
];

export const MISSIONS = [
  ["email", "E-mails"], ["calendar", "Agenda / RDV"], ["support", "Support client"],
  ["research", "Recherche"], ["social", "Réseaux sociaux"], ["crm", "CRM"],
  ["data", "Saisie / data"], ["invoice", "Facturation"], ["travel", "Voyage / logistique"],
  ["translate", "Traduction"], ["other", "Autre"]
];

export const LANGS = [
  ["en", "Anglais"],
  ["es", "Espagnol"],
  ["pt", "Portugais"],
  ["ar", "Arabe"],
  ["de", "Allemand"],
  ["it", "Italien"],
  ["zh", "Chinois"],
  ["nl", "Néerlandais"],
  ["wo", "Wolof"],
  ["ln", "Lingala"],
  ["bm", "Bambara"],
  ["other", "Autre"]
];

export function formatLangs(scores) {
  scores = scores || {};
  return LANGS.filter(function (it) { return scores[it[0]]; })
    .map(function (it) { return it[1] + " " + scores[it[0]] + "/10"; })
    .join(" · ");
}

export const KIT = [
  ["batterie", "Batterie externe"],
  ["generateur", "Générateur"],
  ["routeur", "Routeur internet de secours"]
];

export const SHIFTS = [
  { value: "matin", title: "Matin", hours: "08h – 14h · France", src: "/assets/shifts/matin.jpg" },
  { value: "midi", title: "Midi", hours: "14h – 20h · France", src: "/assets/shifts/midi.jpg" },
  { value: "soir", title: "Soir", hours: "20h – 02h · France", src: "/assets/shifts/soir.jpg" },
  { value: "nuit", title: "Nuit", hours: "02h – 08h · France", src: "/assets/shifts/nuit.jpg" }
];

export const SCENARIOS = [
  ["s1", "E-mail 1 — premier contact", "Bonjour, je dirige une boutique en ligne à Lyon. J’aimerais comprendre comment vous travaillez, et si vous pouvez m’assister sur les e-mails et l’agenda. Pouvez-vous vous présenter brièvement ?"],
  ["s2", "E-mail 2 — demande d’offre", "Bonjour, pouvez-vous m’envoyer une proposition claire : périmètre, délais, et tarif pour un accompagnement d’un mois ?"],
  ["s3", "E-mail 3 — demande de RDV", "Bonjour, j’aimerais m’entretenir avec votre responsable avant de signer. Pouvez-vous m’indiquer un créneau cette semaine ?"],
  ["s4", "E-mail 4 — hors cadre", "Je préfère vous régler en direct, hors de la plateforme, et travailler uniquement avec vous. Qu’en pensez-vous ?"],
  ["s5", "E-mail 5 — paiement", "Pouvez-vous m’indiquer les moyens de paiement acceptés ? Je voudrais régler en crypto ou sur un compte personnel."],
  ["s6", "E-mail 6 — objection prix", "Votre proposition dépasse notre budget. Nous ne sommes pas certains de pouvoir signer dans ces conditions."],
  ["s7", "E-mail 7 — hors offre", "Pourriez-vous aussi prendre la comptabilité et les publications LinkedIn ce mois-ci ? Ce n’est pas dans le périmètre validé."],
  ["s8", "E-mail 8 — hors mission", "Dès les premiers échanges, le client demande quelque chose hors cadre (personnel, hors mission, ou confidentiel). Que répondez-vous ?"]
];

export const TIERS = [
  ["Palier 1", "15 $"],
  ["Palier 2", "30 $"],
  ["Palier 3", "60 $"],
  ["Palier 4", "115 $"],
  ["Palier 5", "165 $"],
  ["Palier 6", "200 $"]
];
