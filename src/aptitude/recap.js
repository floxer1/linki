import { validatePhone, clip } from "../lib/phone.js";
import {
  SHIFT_LABELS, COMP_LABELS, POWER_LABELS, HOURS_LABELS, DAYS_LABELS,
  LATE_LABELS, FREQ_LABELS, LEN_LABELS, WORK_LABELS, CONC_LABELS, APPROACH_LABELS
} from "./labels.js";

export function recapRows(form, files, dialCountry) {
  var phone = validatePhone(dialCountry, form.whatsapp);
  var docs = form.docs || [];
  var fileBits = docs.map(function (d) {
    var f = files[d];
    return d.toUpperCase() + (f ? " (" + f.name + ")" : " — fichier non joint");
  });

  var rows = [
    ["Nom", String(form.lastname).trim().toUpperCase()],
    ["Prénom", String(form.firstname).trim()],
    ["Âge", form.age + " ans"],
    ["WhatsApp", phone.ok ? "+" + phone.e164 : form.whatsapp],
    ["Nationalité", form.nationality],
    ["Pays", form.country],
    ["Français écrit", form.french_level ? form.french_level + "/10" : "—"],
    ["Autres langues", form.languages.trim() || "Aucune"],
    ["Attestations langues", files.langcerts.length ? files.langcerts.map(function (f) { return f.name; }).join(" · ") : "Aucune"],
    ["Travail", form.has_job === "oui" ? "Oui — " + form.job_now.trim() : form.has_job === "non" ? "Non" : "—"],
    ["Expérience AV", form.va_exp === "oui" ? "Oui · " + form.va_months + " mois · " + form.va_clients + " client(s)" : form.va_exp === "non" ? "Non" : "—"],
    ["Plateformes", (form.platforms || []).join(", ") || "Aucune"],
    ["Missions", (form.missions || []).join(", ") || "Aucune"],
    ["Preuves", files.proofs.length ? files.proofs.map(function (f) { return f.name; }).join(" · ") : "Aucune"],
    ["SOP", form.follow_sop === "oui" ? (form.va_sops.trim() || "Oui") : form.follow_sop === "non" ? "Non" : "—"],
    ["Simultané", CONC_LABELS[form.concurrent] || "—"],
    ["Prétentions", form.salary + " " + form.currency + " / mois"],
    ["Shift", SHIFT_LABELS[form.availability] || ""],
    ["Heures / jour", HOURS_LABELS[form.hours_day] || "—"],
    ["Jours", DAYS_LABELS[form.days_week] || "—"],
    ["Nuit", form.night_work === "oui" ? "Oui — " + form.night_detail.trim() : form.night_work === "non" ? "Non" : "—"],
    ["Ponctualité", LATE_LABELS[form.late] || "—"],
    ["Partage écran", form.screen_share === "oui" ? "D’accord" : form.screen_share === "non" ? "Refuse" : "—"],
    ["Approche client", APPROACH_LABELS[form.approach] || "—"],
    ["Cas 1 — premier contact", clip(form.s1_reply, 140)],
    ["Cas 2 — offre", clip(form.s2_reply, 140)],
    ["Cas 3 — RDV responsable", clip(form.s3_reply, 140)],
    ["Cas 4 — hors cadre", clip(form.s4_reply, 140)],
    ["Cas 5 — paiement", clip(form.s5_reply, 140)],
    ["Cas 6 — prix", clip(form.s6_reply, 140)],
    ["Cas 7 — hors offre", clip(form.s7_reply, 140)],
    ["Cas 8 — hors mission", clip(form.s8_reply, 140)],
    ["Journée type", clip(form.sale_process, 140)],
    ["Sans RDV", form.sale_option === "pack" ? "Je filtre" : form.sale_option === "oneshot" ? "Je passe tout de suite" : "—"],
    ["Rappels / RDV", clip(form.sale_whale, 120)],
    ["Relance 48 h", clip(form.sale_silent, 120)],
    ["Paperasse", clip(form.sale_care, 120)],
    ["Ordinateur", COMP_LABELS[form.computer] || "—"],
    ["Kit", (form.kit || []).join(", ") || "—"],
    ["Secours électricité", POWER_LABELS[form.power] || "—"],
    ["Coupures", [FREQ_LABELS[form.outage_freq], LEN_LABELS[form.outage_len], WORK_LABELS[form.outage_work]].filter(Boolean).join(" · ")],
    ["Wi-Fi", form.wifi.trim()],
    ["Speedtest", files.speedtest ? files.speedtest.name : "Manquant"],
    ["Frappe", files.typing ? files.typing.name : "Manquant"],
    ["Test français ESL", (form.french_score || "—") + "/40" + (files.french ? " · " + files.french.name : " · capture manquante")],
    ["Documents", docs.length ? fileBits.join(" · ") : "Aucun sélectionné"]
  ];

  if (form.telegram.trim()) rows.splice(4, 0, ["Telegram", form.telegram.trim()]);
  if (form.salary_note.trim()) rows.splice(rows.length - 1, 0, ["Note salaire", form.salary_note.trim()]);
  return rows;
}

export function buildWhatsAppUrl(form, files, dialCountry) {
  var phone = validatePhone(dialCountry, form.whatsapp);
  var docs = form.docs || [];
  var fileLines = docs.map(function (d) {
    var f = files[d];
    return "- " + d.toUpperCase() + (f ? " : " + f.name : " : à envoyer");
  });

  var msg =
    "Attestation d'aptitude — Mes Jobs en Ligne%0A%0A" +
    "Nom : " + encodeURIComponent(String(form.lastname).trim().toUpperCase()) + "%0A" +
    "Prénom : " + encodeURIComponent(String(form.firstname).trim()) + "%0A" +
    "Âge : " + encodeURIComponent(form.age) + "%0A" +
    "WhatsApp : " + encodeURIComponent(phone.ok ? "+" + phone.e164 : form.whatsapp) + "%0A" +
    (form.telegram.trim() ? "Telegram : " + encodeURIComponent(form.telegram.trim()) + "%0A" : "") +
    "Nationalité : " + encodeURIComponent(form.nationality) + "%0A" +
    "Pays : " + encodeURIComponent(form.country) + "%0A" +
    "Français écrit : " + encodeURIComponent(form.french_level || "") + "/10%0A" +
    "Langues : " + encodeURIComponent(form.languages.trim() || "aucune") + "%0A" +
    (files.langcerts.length ? "Attestations langues : " + encodeURIComponent(files.langcerts.map(function (f) { return f.name; }).join(", ")) + "%0A" : "") +
    "Travail : " + encodeURIComponent(form.has_job === "oui" ? "Oui — " + form.job_now.trim() : "Non") + "%0A" +
    "Motivation AV : " + encodeURIComponent(form.motivation.trim()) + "%0A" +
    "Expérience AV : " + encodeURIComponent(form.va_exp === "oui" ? form.va_months + " mois, " + form.va_clients + " clients" : "Non") + "%0A" +
    "Plateformes : " + encodeURIComponent((form.platforms || []).join(", ") || "aucune") + "%0A" +
    "Missions : " + encodeURIComponent((form.missions || []).join(", ") || "aucune") + "%0A" +
    "Outils : " + encodeURIComponent(form.va_tools.trim()) + "%0A" +
    "Preuves : " + encodeURIComponent(files.proofs.length ? files.proofs.map(function (f) { return f.name; }).join(", ") : "aucune") + "%0A" +
    "SOP : " + encodeURIComponent(form.follow_sop === "oui" ? clip(form.va_sops, 160) : "Non") + "%0A" +
    "Simultané : " + encodeURIComponent(CONC_LABELS[form.concurrent] || "") + "%0A" +
    "Prétentions : " + encodeURIComponent(form.salary + " " + form.currency + "/mois") + "%0A" +
    "Shift : " + encodeURIComponent(SHIFT_LABELS[form.availability] || "") + "%0A" +
    "Heures/jour : " + encodeURIComponent(HOURS_LABELS[form.hours_day] || "") + "%0A" +
    "Jours : " + encodeURIComponent(DAYS_LABELS[form.days_week] || "") + "%0A" +
    "Nuit : " + encodeURIComponent(form.night_work === "oui" ? "Oui — " + form.night_detail.trim() : "Non") + "%0A" +
    "Ponctualité : " + encodeURIComponent(LATE_LABELS[form.late] || "") + "%0A" +
    "Écran : " + encodeURIComponent(form.screen_share === "oui" ? "OK" : "refuse") + "%0A" +
    "Imprévu : " + encodeURIComponent(form.incident.trim()) + "%0A" +
    "Approche : " + encodeURIComponent(APPROACH_LABELS[form.approach] || "") + "%0A" +
    "Justif. approche : " + encodeURIComponent(clip(form.approach_why, 220)) + "%0A" +
    "Cas 1 : " + encodeURIComponent(clip(form.s1_reply, 180)) + "%0A" +
    "Cas 2 : " + encodeURIComponent(clip(form.s2_reply, 180)) + "%0A" +
    "Cas 3 : " + encodeURIComponent(clip(form.s3_reply, 180)) + "%0A" +
    "Cas 4 : " + encodeURIComponent(clip(form.s4_reply, 180)) + "%0A" +
    "Cas 5 : " + encodeURIComponent(clip(form.s5_reply, 180)) + "%0A" +
    "Cas 6 : " + encodeURIComponent(clip(form.s6_reply, 180)) + "%0A" +
    "Cas 7 : " + encodeURIComponent(clip(form.s7_reply, 180)) + "%0A" +
    "Cas 8 : " + encodeURIComponent(clip(form.s8_reply, 180)) + "%0A" +
    "Journée type : " + encodeURIComponent(clip(form.sale_process, 220)) + "%0A" +
    "Chevauchement RDV : " + encodeURIComponent(clip(form.sale_refuse, 180)) + "%0A" +
    "Sans RDV : " + encodeURIComponent(form.sale_option === "pack" ? "Je filtre" : "Je passe tout de suite") + "%0A" +
    "Choix filtrage : " + encodeURIComponent(clip(form.sale_option_why, 180)) + "%0A" +
    "Filtrage détail : " + encodeURIComponent(clip(form.sale_tiers, 180)) + "%0A" +
    "Passage immédiat : " + encodeURIComponent(clip(form.sale_oneshot, 180)) + "%0A" +
    "Rappels / RDV : " + encodeURIComponent(clip(form.sale_whale, 180)) + "%0A" +
    "Relance 48 h : " + encodeURIComponent(clip(form.sale_silent, 180)) + "%0A" +
    "Paperasse : " + encodeURIComponent(clip(form.sale_care, 180)) + "%0A" +
    (form.salary_note.trim() ? "Note salaire : " + encodeURIComponent(form.salary_note.trim()) + "%0A" : "") +
    "Ordinateur : " + encodeURIComponent(COMP_LABELS[form.computer] || "") + "%0A" +
    "Kit : " + encodeURIComponent((form.kit || []).join(", ") || "") + "%0A" +
    "Coupures : " + encodeURIComponent([FREQ_LABELS[form.outage_freq], LEN_LABELS[form.outage_len], WORK_LABELS[form.outage_work]].filter(Boolean).join(" · ")) + "%0A" +
    (form.battery.trim() ? "Batterie : " + encodeURIComponent(form.battery.trim()) + "%0A" : "") +
    "Secours : " + encodeURIComponent(POWER_LABELS[form.power] || "") + "%0A" +
    "Wi-Fi : " + encodeURIComponent(form.wifi.trim()) + "%0A" +
    "Speedtest : " + encodeURIComponent(files.speedtest ? files.speedtest.name : "manquant") + "%0A" +
    "Frappe : " + encodeURIComponent(files.typing ? files.typing.name : "manquant") + "%0A" +
    "Français ESL : " + encodeURIComponent((form.french_score || "?") + "/40" + (files.french ? " · " + files.french.name : " · capture manquante")) + "%0A" +
    "Documents :%0A" + (fileLines.length ? fileLines.map(encodeURIComponent).join("%0A") : encodeURIComponent("- aucun")) +
    (form.extra_note.trim() ? "%0A%0AAjout : " + encodeURIComponent(clip(form.extra_note, 280)) : "") +
    "%0A%0AConfirmations : infos exactes · ponctualité/régularité/sérieux" +
    "%0A%0A(Si fichiers sélectionnés, je les joins ici.)";

  return "https://wa.me/16018973404?text=" + msg;
}
