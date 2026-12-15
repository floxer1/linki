import { PLATFORMS, MISSIONS, KIT, SCENARIOS } from "./labels.js";

function say(text) {
  return { type: "say", text: text };
}

function gate(id, title, tests) {
  return {
    type: "gate",
    id: id,
    title: title,
    text: tests + "\n\nC’est clair ?"
  };
}

function ask(id, text, extra) {
  extra = extra || {};
  return Object.assign({ type: "ask", id: id, field: extra.field || id, text: text }, extra);
}

export var BEATS = [
  gate(
    "gate-kyc",
    "On fait connaissance.",
    "Ici on note qui tu es, comment te joindre, et tes pièces si tu les as. 18 ans minimum. Une question à la fois."
  ),
  ask("lastname", "C’est quoi ton nom de famille ?", { input: "text", placeholder: "Ex. Nguema", auto: "family-name" }),
  ask("firstname", "Et ton prénom ?", { input: "text", placeholder: "Ex. Amina", auto: "given-name" }),
  ask("age", "Quel âge as-tu ?", { input: "number", placeholder: "Ex. 24", min: 1, max: 99 }),
  ask("whatsapp", "Ton numéro WhatsApp ?", { input: "phone" }),
  ask("telegram", "Tu as un Telegram ? (facultatif)", { input: "text", placeholder: "@tonpseudo", optional: true }),
  ask("nationality", "Quelle est ta nationalité ?", { input: "country", countryKey: "nationality" }),
  ask("country", "Tu vis dans quel pays ?", { input: "country", countryKey: "country" }),
  ask("docs", "Tu as une pièce d’identité ? Passeport, CNI ou permis — facultatif. Si tu envoies une photo : recto et verso, en général.", { input: "docs", optional: true }),

  gate(
    "gate-profil",
    "Bienvenue — langues et présentation.",
    "Ici on teste ton français, tes autres langues, et comment tu te présentes. Pas de diplôme exigé."
  ),
  ask("french_level", "Ton français écrit, de 1 à 10 ?", { input: "scale" }),
  ask("languages", "D’autres langues ? Facultatif. Choisis une langue, puis une note de 1 à 10.", { input: "langs", optional: true }),
  ask("langcerts", "Tu as un TCF, DELF, IELTS, TOEFL, Goethe, TestDaF… ? Facultatif. Si tu n’en as pas, passe.", { input: "drop", file: "langcerts", multiple: true, accept: "image/*,.pdf", optional: true }),
  ask("has_job", "Tu as un job actuellement ?", { input: "choice", options: [{ value: "oui", label: "Oui" }, { value: "non", label: "Non" }] }),
  ask("job_now", "Lequel, et tes horaires ?", {
    input: "textarea",
    placeholder: "Métier, horaires, et si ça peut impacter tes disponibilités.",
    when: function (form) { return form.has_job === "oui"; }
  }),
  ask("bio", "Présente-toi en quelques lignes.", { input: "textarea", placeholder: "Passions, ce que tu fais, expériences, qualités, objectifs." }),
  ask("motivation", "Pourquoi devenir assistant(e) virtuel(le) ?", { input: "textarea", placeholder: "Ta vraie motivation. Évite « pour gagner de l’argent » tout seul." }),

  gate(
    "gate-exp",
    "Bienvenue — expérience.",
    "Ici on voit si tu as déjà géré des missions pour des clients. Si non, ce n’est pas un rejet : on passe à la suite."
  ),
  ask("va_exp", "Tu as déjà géré des missions pour des clients ?", { input: "choice", options: [{ value: "oui", label: "Oui" }, { value: "non", label: "Non" }] }),
  ask("va_months", "Combien de mois d’expérience ?", {
    input: "number", placeholder: "Ex. 8", min: 1, max: 240,
    when: function (form) { return form.va_exp === "oui"; }
  }),
  ask("platforms", "Sur quelles plateformes ? (plusieurs possibles)", {
    input: "chips", items: PLATFORMS,
    when: function (form) { return form.va_exp === "oui"; }
  }),
  ask("va_tools", "Outils et plateformes que tu as déjà utilisés ?", {
    input: "textarea", placeholder: "Ex. HubSpot, Zendesk, Notion, ClickUp, Slack, Calendly… Si non : Non",
    when: function (form) { return form.va_exp === "oui"; }
  }),
  ask("va_clients", "Pour combien de clients as-tu déjà travaillé ?", {
    input: "number", placeholder: "Ex. 4", min: 1, max: 999,
    when: function (form) { return form.va_exp === "oui"; }
  }),
  ask("va_volume", "Volume d’une journée type ?", {
    input: "textarea", placeholder: "Ex. 40 e-mails, 12 tickets, 6h de shift.",
    when: function (form) { return form.va_exp === "oui"; }
  }),
  ask("va_peak", "Plus gros résultat sur une journée / un shift ?", {
    input: "textarea", placeholder: "Ex. 80 tickets traités, ou un dossier livré en 6h.",
    when: function (form) { return form.va_exp === "oui"; }
  }),
  ask("va_avg", "Ta moyenne journalière ?", {
    input: "textarea", placeholder: "Ex. 40 tâches / jour, shifts de 6h, inbox + support.",
    when: function (form) { return form.va_exp === "oui"; }
  }),
  ask("follow_sop", "Tu suis des procédures (SOP) ?", {
    input: "choice", options: [{ value: "oui", label: "Oui" }, { value: "non", label: "Non" }],
    when: function (form) { return form.va_exp === "oui"; }
  }),
  ask("va_sops", "Tes procédures, concrètement ?", {
    input: "textarea", placeholder: "- Palier 1 : tri inbox → je…\n- Palier 2 : réponse client → je…",
    when: function (form) { return form.va_exp === "oui" && form.follow_sop === "oui"; }
  }),
  ask("concurrent", "Combien de conversations / dossiers en même temps ?", {
    input: "choice",
    options: [{ value: "0-5", label: "0–5" }, { value: "5-10", label: "5–10" }, { value: "10plus", label: "10+" }],
    when: function (form) { return form.va_exp === "oui"; }
  }),
  ask("missions", "Types de missions déjà faites ?", {
    input: "chips", items: MISSIONS,
    when: function (form) { return form.va_exp === "oui"; }
  }),
  ask("va_premium", "La mission la plus « premium » déjà gérée ?", {
    input: "textarea", placeholder: "Budget, type de mission, résultat. Si jamais : Aucune mission premium.",
    when: function (form) { return form.va_exp === "oui"; }
  }),
  ask("va_left", "Si tu as déjà quitté un client ou une agence, pourquoi ?", {
    input: "textarea", placeholder: "Honnête, sans jugement. Si tu es encore en mission : Je n’ai pas quitté.",
    when: function (form) { return form.va_exp === "oui"; }
  }),
  ask("proofs", "Captures de tes résultats ? Facultatif. Nets, non modifiés. Si tu n’en as pas, passe.", {
    input: "drop", file: "proofs", multiple: true, accept: "image/*,.pdf", optional: true,
    when: function (form) { return form.va_exp === "oui"; }
  }),

  gate(
    "gate-salary",
    "Bienvenue — salaire.",
    "Ici tu notes tes prétentions pour les 6 prochains mois. Ce n’est pas un salaire promis. Le shift vient juste après."
  ),
  ask("salary", "Ton objectif mensuel ?", { input: "salary", placeholder: "Ex. 350000" }),
  ask("salary_note", "Pourquoi cet objectif ?", { input: "textarea", placeholder: "Pourquoi ce montant compte pour toi dans les 6 prochains mois." }),

  gate(
    "gate-shift",
    "Bienvenue — shifts.",
    "Ici tu choisis le créneau de 6 heures, heure France, que tu peux tenir vraiment. Un seul choix."
  ),
  ask("availability", "Quel shift tu peux tenir ?", { input: "shifts" }),

  gate(
    "gate-rythme",
    "Bienvenue — rythme.",
    "Ici on teste si tu peux tenir un rythme d’assistant virtuel : heures, jours, nuit, ponctualité, partage d’écran."
  ),
  ask("hours_day", "Combien d’heures par jour peux-tu tenir ?", {
    input: "choice",
    options: [
      { value: "lt4", label: "Moins de 4h" },
      { value: "4-6", label: "4h à 6h" },
      { value: "6-8", label: "6h à 8h" },
      { value: "8plus", label: "8h ou plus" }
    ]
  }),
  ask("days_week", "6j/7 ou 7j/7 ?", {
    input: "choice",
    options: [
      { value: "6", label: "6j/7" },
      { value: "7", label: "7j/7" },
      { value: "lt6", label: "Moins de 6j/7" }
    ]
  }),
  ask("night_work", "Tu as déjà travaillé de nuit ?", {
    input: "choice",
    options: [{ value: "oui", label: "Oui" }, { value: "non", label: "Non" }]
  }),
  ask("night_detail", "Quels horaires, et pendant combien de temps ?", {
    input: "textarea",
    placeholder: "Ex. 02h–08h, 4 mois en support client.",
    when: function (form) { return form.night_work === "oui"; }
  }),
  ask("late", "Tu es souvent en retard ?", {
    input: "choice",
    options: [
      { value: "never", label: "Non, je suis ponctuel(le)" },
      { value: "rare", label: "Cela peut arriver rarement" },
      { value: "often", label: "Oui, cela m’arrive souvent" }
    ]
  }),
  say("Après 3 retards non justifiés, la collaboration s’arrête."),
  ask("screen_share", "Il faudra partager ton écran pendant tous tes shifts. C’est obligatoire.", {
    input: "choice",
    options: [
      { value: "oui", label: "C’est d’accord" },
      { value: "non", label: "Non, je ne veux pas" }
    ]
  }),
  ask("incident", "Imprévu avant le shift : coupure, Wi-Fi, urgence. Que fais-tu concrètement ?", {
    input: "textarea",
    placeholder: "Ce que tu fais avant le début du shift."
  }),

  gate(
    "gate-mail",
    "Bienvenue — e-mails clients.",
    "Ici on teste ton français, ta politesse, ta capacité à créer de la confiance, à vendre sans forcer, et le respect des règles. Huit e-mails. Écris exactement ce que tu enverrais."
  ),
  ask("approach", "Quelle approche marche le mieux sur le long terme ?", {
    input: "choice",
    options: [
      { value: "relation", label: "Créer une relation de confiance avec le client" },
      { value: "direct", label: "Vendre fort dès le premier message" },
      { value: "mix", label: "Mélanger les deux" }
    ]
  }),
  ask("approach_why", "Pourquoi ?", { input: "textarea", placeholder: "Pourquoi c’est le plus efficace pour garder un client et facturer dans la durée." })
].concat(SCENARIOS.reduce(function (list, s) {
  list.push(say(s[1] + "\n\n« " + s[2] + " »"));
  list.push(ask(s[0] + "_reply", "Écris exactement ce que tu enverrais.", { input: "textarea", placeholder: "Ta réponse au client…" }));
  list.push(ask(s[0] + "_why", "Pourquoi c’est la meilleure réponse ?", { input: "textarea", placeholder: "En une ou deux phrases." }));
  return list;
}, [])).concat([
  gate(
    "gate-org",
    "Bienvenue — organisation.",
    "Ici on teste ta stratégie : orchestrer l’agenda, optimiser chaque heure, relancer, filtrer, tenir la paperasse. Tu es l’architecte. Ton responsable n’a plus à penser à ça."
  ),
  ask("sale_process", "Comment organises-tu une journée type de ton responsable ?", {
    input: "textarea",
    placeholder: "Le matin, avant le premier rendez-vous, pendant la journée, en fin de journée."
  }),
  ask("sale_why", "Pourquoi cette organisation lui fait gagner du temps ?", {
    input: "textarea",
    placeholder: "Ce que tu prends en charge, ce que tu ne lui remontes que si c’est nécessaire."
  }),
  ask("sale_refuse", "Deux rendez-vous se chevauchent. Que fais-tu ?", {
    input: "textarea",
    placeholder: "Qui tu contactes, comment tu proposes un autre créneau, ce que tu dis à ton responsable."
  }),
  ask("sale_option", "Quelqu’un insiste pour voir ton responsable aujourd’hui, sans rendez-vous. Que fais-tu ?", {
    input: "choice",
    options: [
      { value: "pack", label: "Je filtre : je qualifie, je propose un créneau. Je n’interromps pas sans raison." },
      { value: "oneshot", label: "Je le passe tout de suite. Mon responsable décide." }
    ]
  }),
  ask("sale_option_why", "Explique ton choix.", {
    input: "textarea",
    placeholder: "Comment tu qualifies, ce que tu demandes, dans quels cas tu interromps vraiment."
  }),
  ask("sale_tiers", "Écris ce que tu réponds à la personne, puis ce que tu notes pour ton responsable.", {
    input: "textarea",
    placeholder: "Message à la personne. Note interne : qui, objet, urgence, créneau proposé.",
    when: function (form) { return form.sale_option === "pack"; }
  }),
  ask("sale_oneshot", "Ce que tu dis à ton responsable avant de passer la personne ?", {
    input: "textarea",
    placeholder: "Nom, objet, urgence, ce que tu as déjà tenté, ce que tu recommandes.",
    when: function (form) { return form.sale_option === "oneshot"; }
  }),
  ask("sale_whale", "Rappels et rendez-vous : comment tu t’assures que rien n’est oublié ?", {
    input: "textarea",
    placeholder: "Outils, délais (la veille, le matin, 15 minutes avant), ce que tu confirmes."
  }),
  ask("sale_silent", "Une relance n’a pas de réponse depuis 48 h. Que fais-tu ?", {
    input: "textarea",
    placeholder: "Deuxième relance, canal, ton, quand tu en parles à ton responsable."
  }),
  ask("sale_care", "La paperasse : factures, confirmations, comptes rendus. Comment tu la tiens à jour ?", {
    input: "textarea",
    placeholder: "Classement, nommage, avant un rendez-vous, après."
  }),

  gate(
    "gate-kit",
    "Bienvenue — matériel.",
    "Ici on teste ton setup : ordinateur, secours, coupures. Les captures Speedtest / frappe / français viennent juste après."
  ),
  ask("computer", "Tu as un PC fixe et/ou un portable ?", {
    input: "choice",
    options: [
      { value: "fixe", label: "PC fixe uniquement" },
      { value: "portable", label: "Ordinateur portable uniquement" },
      { value: "both", label: "PC fixe + ordinateur portable" },
      { value: "none", label: "Aucun des deux" }
    ]
  }),
  ask("battery", "Autonomie de la batterie, en cas de coupure ?", {
    input: "text", placeholder: "Ex. 4 heures",
    when: function (form) { return form.computer === "portable" || form.computer === "both"; }
  }),
  ask("power", "Solution de secours en cas de coupure ?", {
    input: "choice",
    options: [
      { value: "generateur", label: "Oui, générateur électrique" },
      { value: "onduleur", label: "Oui, batterie externe / onduleur" },
      { value: "ailleurs", label: "Oui, chez une connaissance hors de mon quartier" },
      { value: "non", label: "Non" }
    ]
  }),
  ask("wifi", "Ton opérateur Wi-Fi ?", { input: "text", placeholder: "Ex. Orange, MTN, Camtel, Moov…" }),
  ask("kit", "Équipement de secours ? Facultatif.", { input: "chips", items: KIT, optional: true }),
  ask("outage_freq", "À quelle fréquence as-tu des coupures d’internet et/ou d’électricité ?", {
    input: "choice",
    options: [
      { value: "never", label: "Jamais" },
      { value: "day", label: "Plusieurs fois par jour" },
      { value: "week-many", label: "Plusieurs fois par semaine" },
      { value: "week", label: "1× par semaine" },
      { value: "month", label: "1× par mois" }
    ]
  }),
  ask("outage_len", "Durée d’une coupure, en général ?", {
    input: "choice",
    options: [
      { value: "minutes", label: "Quelques minutes" },
      { value: "tens", label: "Quelques dizaines de minutes" },
      { value: "1h", label: "1h" },
      { value: "3h", label: "Plus de 3h" }
    ],
    when: function (form) { return form.outage_freq && form.outage_freq !== "never"; }
  }),
  ask("outage_work", "Tu peux travailler pendant les coupures ? Combien de temps ?", {
    input: "choice",
    options: [
      { value: "no", label: "Non" },
      { value: "1h", label: "1h" },
      { value: "2h", label: "2h" },
      { value: "3h", label: "3h+" }
    ],
    when: function (form) { return form.outage_freq && form.outage_freq !== "never"; }
  }),

  gate(
    "gate-tests",
    "Bienvenue — tests techniques.",
    "Ici : trois captures. Date du jour visible sur frappe et Speedtest. ESL : le bandeau « … out of 40 questions answered correctly », pas un chiffre tapé."
  ),
  say("Test de français ESL (40 questions).\nOuvre https://www.esl.fr/fr/test-de-langue-en-ligne/test-francais/commencer — termine, puis capture le résultat tout en haut. On ne te demande pas le score : seulement la photo."),
  ask("file-french", "Envoie la capture du résultat ESL. Le bandeau avec le score doit être lisible.", { input: "drop", file: "french", accept: "image/*", id: "file-french" }),
  say("Test de vitesse de frappe (français).\nOuvre https://10fastfingers.com/typing-test/french — date du jour visible."),
  ask("file-typing", "Dépose la capture 10FastFingers.", { input: "drop", file: "typing", accept: "image/*", id: "file-typing" }),
  say("Test de connexion.\nOuvre https://www.speedtest.net — date du jour visible, sinon la candidature est refusée."),
  ask("file-speedtest", "Dépose la capture Speedtest.", { input: "drop", file: "speedtest", accept: "image/*", id: "file-speedtest" }),

  gate(
    "gate-valid",
    "Dernière page — validation.",
    "On confirme que tout est exact, puis tu télécharges le PDF et tu nous l’envoies."
  ),
  ask("confirm_exact", "Toutes les informations données sont exactes ?", {
    input: "choice",
    options: [{ value: "oui", label: "Oui, je confirme" }, { value: "non", label: "Non" }]
  }),
  ask("confirm_discipline", "Ponctualité, régularité et sérieux sont obligatoires. Tu as compris ?", {
    input: "choice",
    options: [{ value: "oui", label: "Oui, j’ai compris" }, { value: "non", label: "Non" }]
  }),
  ask("extra_note", "Quelque chose à ajouter pour appuyer ta candidature ? Facultatif.", {
    input: "textarea",
    placeholder: "Expérience, résultats, motivation, disponibilité, points forts…",
    optional: true
  }),
  { type: "end" }
]);

export function beatApplies(beat, form) {
  if (!beat) return false;
  if (beat.type === "end") return true;
  if (typeof beat.when === "function" && !beat.when(form)) return false;
  return true;
}

export function nextCursor(from, form) {
  var i = from + 1;
  while (i < BEATS.length && !beatApplies(BEATS[i], form)) i += 1;
  return i;
}

export function prevCursor(from, form) {
  var i = from - 1;
  while (i >= 0 && !beatApplies(BEATS[i], form)) i -= 1;
  return i;
}

export function progressOf(cursor) {
  var n = BEATS.length - 1;
  if (n < 1) return 0;
  return Math.min(100, Math.round((Math.max(0, cursor) / n) * 100));
}

export function inferCursor(form, files) {
  for (var i = 0; i < BEATS.length; i++) {
    var beat = BEATS[i];
    if (!beatApplies(beat, form)) continue;
    if (beat.type === "say" || beat.type === "gate") continue;
    if (beat.type === "end") return i;
    if (beat.optional) continue;
    if (beat.input === "drop") {
      var packed = files && files[beat.file];
      if (!packed || (Array.isArray(packed) && !packed.length)) return i;
      continue;
    }
    if (beat.input === "chips" || beat.input === "docs") continue;
    if (!String(form[beat.field] || "").trim()) return i;
  }
  return Math.max(0, BEATS.length - 1);
}
