import { validatePhone } from "../lib/phone.js";
import {
  SHIFT_LABELS, COMP_LABELS, POWER_LABELS, HOURS_LABELS, DAYS_LABELS,
  LATE_LABELS, FREQ_LABELS, LEN_LABELS, WORK_LABELS, CONC_LABELS, APPROACH_LABELS,
  PLATFORMS, MISSIONS, KIT, SCENARIOS
} from "./labels.js";

function txt(v) {
  var s = String(v == null ? "" : v).trim();
  return s || "—";
}

function named(list, dict) {
  return (list || []).map(function (v) {
    var hit = dict.find(function (x) { return x[0] === v; });
    return hit ? hit[1] : v;
  }).join(", ") || "Aucune";
}

function pair(label, value) {
  return { type: "kv", label: label, value: txt(value) };
}

function block(title, rows) {
  return { type: "section", title: title, rows: rows };
}

export function dossierFileName(form) {
  var nom = String(form.lastname || "").trim().toUpperCase().replace(/\s+/g, "-");
  var prenom = String(form.firstname || "").trim().replace(/\s+/g, "-");
  var who = [prenom, nom].filter(Boolean).join("-") || "candidat";
  return "dossier-aptitude-" + who + ".pdf";
}

export function dossierSections(form, files, dialCountry) {
  var phone = validatePhone(dialCountry, form.whatsapp);
  var docs = form.docs || [];
  var scenarios = SCENARIOS.map(function (sc) {
    return [
      pair(sc[1], form[sc[0] + "_reply"]),
      pair("Pourquoi", form[sc[0] + "_why"])
    ];
  }).reduce(function (acc, rows) { return acc.concat(rows); }, []);

  var images = [];
  function addImage(title, file) {
    if (file) images.push({ title: title, file: file });
  }
  addImage("Capture ESL", files.french);
  addImage("Capture 10FastFingers", files.typing);
  addImage("Capture Speedtest", files.speedtest);
  (files.proofs || []).forEach(function (f, i) { addImage("Preuve " + (i + 1), f); });
  (files.langcerts || []).forEach(function (f, i) { addImage("Attestation langue " + (i + 1), f); });
  docs.forEach(function (d) { addImage(d.toUpperCase(), files[d]); });

  var sections = [
    block("Identité", [
      pair("Nom", String(form.lastname || "").trim().toUpperCase()),
      pair("Prénom", form.firstname),
      pair("Âge", form.age ? form.age + " ans" : ""),
      pair("WhatsApp", phone.ok ? "+" + phone.e164 : form.whatsapp),
      pair("Telegram", form.telegram),
      pair("Nationalité", form.nationality),
      pair("Pays de résidence", form.country),
      pair("Pièces", docs.length
        ? docs.map(function (d) { return d.toUpperCase() + (files[d] ? " (" + files[d].name + ")" : " — non jointe"); }).join(" · ")
        : "Aucune")
    ]),
    block("Profil", [
      pair("Français écrit", form.french_level ? form.french_level + "/10" : ""),
      pair("Autres langues", form.languages.trim() || "Aucune"),
      pair("Job actuel", form.has_job === "oui" ? "Oui — " + form.job_now.trim() : form.has_job === "non" ? "Non" : ""),
      pair("Présentation", form.bio),
      pair("Motivation", form.motivation)
    ]),
    block("Expérience", [
      pair("Expérience AV", form.va_exp === "oui"
        ? "Oui · " + form.va_months + " mois · " + form.va_clients + " client(s)"
        : form.va_exp === "non" ? "Non" : ""),
      pair("Plateformes", named(form.platforms, PLATFORMS)),
      pair("Outils", form.va_tools),
      pair("Volume", form.va_volume),
      pair("Pic", form.va_peak),
      pair("Moyenne", form.va_avg),
      pair("Procédures", form.follow_sop === "oui" ? (form.va_sops.trim() || "Oui") : form.follow_sop === "non" ? "Non" : ""),
      pair("Dossiers en parallèle", CONC_LABELS[form.concurrent] || ""),
      pair("Missions", named(form.missions, MISSIONS)),
      pair("Mission premium", form.va_premium),
      pair("Départ d’un client", form.va_left)
    ]),
    block("Rémunération et rythme", [
      pair("Prétentions", form.salary ? form.salary + " " + form.currency + " / mois" : ""),
      pair("Note salaire", form.salary_note),
      pair("Shift", SHIFT_LABELS[form.availability] || ""),
      pair("Heures / jour", HOURS_LABELS[form.hours_day] || ""),
      pair("Jours", DAYS_LABELS[form.days_week] || ""),
      pair("Nuit", form.night_work === "oui" ? "Oui — " + form.night_detail.trim() : form.night_work === "non" ? "Non" : ""),
      pair("Ponctualité", LATE_LABELS[form.late] || ""),
      pair("Partage d’écran", form.screen_share === "oui" ? "D’accord" : form.screen_share === "non" ? "Refuse" : ""),
      pair("Imprévu", form.incident)
    ]),
    block("Mises en situation", [
      pair("Approche", APPROACH_LABELS[form.approach] || ""),
      pair("Pourquoi cette approche", form.approach_why)
    ].concat(scenarios)),
    block("L’architecte du temps", [
      pair("Journée type", form.sale_process),
      pair("Gain de temps", form.sale_why),
      pair("Chevauchement de rendez-vous", form.sale_refuse),
      pair("Sans rendez-vous", form.sale_option === "pack" ? "Je filtre" : form.sale_option === "oneshot" ? "Je passe tout de suite" : ""),
      pair("Pourquoi ce choix", form.sale_option_why),
      pair("Filtrage", form.sale_tiers),
      pair("Passage immédiat", form.sale_oneshot),
      pair("Rappels et rendez-vous", form.sale_whale),
      pair("Relance 48 h", form.sale_silent),
      pair("Paperasse", form.sale_care)
    ]),
    block("Matériel", [
      pair("Ordinateur", COMP_LABELS[form.computer] || ""),
      pair("Batterie", form.battery),
      pair("Kit", named(form.kit, KIT)),
      pair("Secours électricité", POWER_LABELS[form.power] || ""),
      pair("Coupures", [FREQ_LABELS[form.outage_freq], LEN_LABELS[form.outage_len], WORK_LABELS[form.outage_work]].filter(Boolean).join(" · ")),
      pair("Wi-Fi", form.wifi)
    ]),
    block("Tests techniques", [
      pair("Score ESL", form.french_score ? form.french_score + " / 40" : ""),
      pair("Capture ESL", files.french ? files.french.name : "Manquante"),
      pair("Capture frappe", files.typing ? files.typing.name : "Manquante"),
      pair("Capture Speedtest", files.speedtest ? files.speedtest.name : "Manquante")
    ]),
    block("Validation", [
      pair("Informations exactes", form.confirm_exact === "oui" ? "Oui" : form.confirm_exact || ""),
      pair("Ponctualité / régularité / sérieux", form.confirm_discipline === "oui" ? "Oui" : form.confirm_discipline || ""),
      pair("Ajout", form.extra_note)
    ])
  ];

  return { sections: sections, images: images };
}
