import { validatePhone } from "../lib/phone.js";

function filled(v) {
  return String(v || "").trim().length > 0;
}

function miss(id) {
  return { error: "Remplis tous les champs obligatoires.", focus: id };
}

function pick(id) {
  return { error: "Choisis une option pour continuer.", focus: id };
}

export function validateStep(step, form, files, dialCountry, natCountry, resCountry) {
  if (step === 1) {
    if (!form.ready) return "Dis si tu as lu le cadre.";
    if (form.ready === "non") return "Reviens quand tu seras prêt(e) à compléter le dossier.";
    return "";
  }

  if (step === 2) {
    if (!filled(form.lastname)) return miss("lastname");
    if (!filled(form.firstname)) return miss("firstname");
    var age = Number(form.age);
    if (!age || age < 1) return { error: "Indique ton âge.", focus: "age" };
    if (age < 18) return { error: "age-gate" };
    var phone = validatePhone(dialCountry, form.whatsapp);
    if (!phone.ok) return { error: phone.msg, focus: "whatsapp" };
    if (!natCountry) return { error: "Choisis ta nationalité dans la liste.", focus: "nationality" };
    if (!resCountry) return { error: "Choisis ton pays de résidence dans la liste.", focus: "country" };
    return "";
  }

  if (step === 3) {
    if (!form.french_level) return pick("french_level-1");
    if (!form.has_job) return pick("has_job-oui");
    if (form.has_job === "oui" && !filled(form.job_now)) {
      return { error: "Explique ce que tu fais actuellement.", focus: "job_now" };
    }
    if (!filled(form.bio)) return miss("bio");
    if (!filled(form.motivation)) return miss("motivation");
    return "";
  }

  if (step === 4) {
    if (!form.va_exp) return pick("va_exp-oui");
    if (form.va_exp === "oui") {
      var months = Number(form.va_months);
      if (!months || months < 1) return { error: "Indique le nombre de mois d’expérience.", focus: "va_months" };
      if (!filled(form.va_tools)) return miss("va_tools");
      if (!filled(form.va_clients)) return miss("va_clients");
      if (!filled(form.va_volume)) return miss("va_volume");
      if (!filled(form.va_peak)) return miss("va_peak");
      if (!filled(form.va_avg)) return miss("va_avg");
      if (!form.follow_sop) return pick("follow_sop-oui");
      if (form.follow_sop === "oui" && !filled(form.va_sops)) return miss("va_sops");
      if (!form.concurrent) return pick("concurrent-0-5");
      if (!filled(form.va_premium)) return miss("va_premium");
      if (!filled(form.va_left)) return miss("va_left");
    }
    return "";
  }

  if (step === 5) {
    if (!filled(form.salary)) return miss("salary");
    if (!filled(form.salary_note)) return miss("salary_note");
    return "";
  }

  if (step === 6) {
    if (!form.availability) return pick("availability-matin");
    return "";
  }

  if (step === 7) {
    if (!form.hours_day) return pick("hours_day-lt4");
    if (!form.days_week) return pick("days_week-6");
    if (!form.night_work) return pick("night_work-oui");
    if (form.night_work === "oui" && !filled(form.night_detail)) {
      return { error: "Précise tes horaires de nuit et la durée.", focus: "night_detail" };
    }
    if (!form.late) return pick("late-never");
    if (!form.screen_share) return pick("screen_share-oui");
    if (form.screen_share === "non") return { error: "Le partage d’écran pendant les shifts est obligatoire.", focus: "screen_share-non" };
    if (!filled(form.incident)) return miss("incident");
    return "";
  }

  if (step === 8) {
    if (!form.approach) return pick("approach-relation");
    if (!filled(form.approach_why)) return miss("approach_why");
    for (var i = 1; i <= 8; i++) {
      if (!filled(form["s" + i + "_reply"])) return miss("s" + i + "_reply");
      if (!filled(form["s" + i + "_why"])) return miss("s" + i + "_why");
    }
    return "";
  }

  if (step === 9) {
    if (!filled(form.sale_process)) return miss("sale_process");
    if (!filled(form.sale_why)) return miss("sale_why");
    if (!filled(form.sale_refuse)) return miss("sale_refuse");
    if (!form.sale_option) return pick("sale_option-pack");
    if (!filled(form.sale_option_why)) return miss("sale_option_why");
    if (form.sale_option === "pack" && !filled(form.sale_tiers)) return miss("sale_tiers");
    if (form.sale_option === "oneshot" && !filled(form.sale_oneshot)) return miss("sale_oneshot");
    if (!filled(form.sale_whale)) return miss("sale_whale");
    if (!filled(form.sale_silent)) return miss("sale_silent");
    if (!filled(form.sale_care)) return miss("sale_care");
    return "";
  }

  if (step === 10) {
    if (!form.computer) return pick("computer-fixe");
    if (form.computer === "none") return { error: "Ce poste nécessite un ordinateur (fixe ou portable).", focus: "computer-none" };
    if ((form.computer === "portable" || form.computer === "both") && !filled(form.battery)) {
      return { error: "Indique l’autonomie de la batterie.", focus: "battery" };
    }
    if (!form.power) return pick("power-generateur");
    if (!filled(form.wifi)) return miss("wifi");
    if (!form.outage_freq) return pick("outage_freq-never");
    if (form.outage_freq !== "never") {
      if (!form.outage_len) return pick("outage_len-minutes");
      if (!form.outage_work) return pick("outage_work-no");
    }
    return "";
  }

  if (step === 11) {
    if (!files.french) return { error: "Dépose la capture du résultat ESL (le « … out of 40 » en haut de page).", focus: "file-french" };
    if (!files.typing) return { error: "Dépose la capture 10FastFingers (date du jour visible).", focus: "file-typing" };
    if (!files.speedtest) return { error: "Dépose la capture Speedtest (date du jour visible).", focus: "file-speedtest" };
    return "";
  }

  if (step === 12) {
    if (!form.confirm_exact) return pick("confirm_exact-oui");
    if (!form.confirm_discipline) return pick("confirm_discipline-oui");
    if (form.confirm_exact === "non") return { error: "Les informations doivent être exactes pour envoyer le dossier.", focus: "confirm_exact-non" };
    if (form.confirm_discipline === "non") return { error: "La ponctualité, la régularité et le sérieux sont obligatoires.", focus: "confirm_discipline-non" };
    return "";
  }

  return "";
}

export function validateBeat(beat, form, files, dialCountry, natCountry, resCountry) {
  if (!beat || beat.type !== "ask") return "";
  if (beat.input === "docs") {
    var picked = form.docs || [];
    if (!picked.length) return "";
    var photo = files[picked[0]];
    if (!photo || (Array.isArray(photo) && !photo.length)) {
      return { error: "Envoie une photo de ta pièce — recto et verso, en général.", focus: "doc-photo" };
    }
    return "";
  }
  if (beat.optional) return "";
  var field = beat.field;
  var fileKey = beat.file;

  if (beat.input === "drop") {
    var packed = files[fileKey];
    if (!packed || (Array.isArray(packed) && !packed.length)) {
      return { error: "Dépose le fichier pour continuer.", focus: beat.id };
    }
    return "";
  }

  if (beat.input === "phone") {
    var phone = validatePhone(dialCountry, form.whatsapp);
    if (!phone.ok) return { error: phone.msg, focus: "whatsapp" };
    return "";
  }

  if (beat.input === "country") {
    var iso = beat.countryKey === "nationality" ? form.nationalityIso : form.countryIso;
    if (!iso) return { error: "Tape et choisis le pays dans la liste.", focus: beat.countryKey };
    return "";
  }

  if (beat.input === "chips") return "";

  if (field === "age") {
    var age = Number(form.age);
    if (!age || age < 1) return { error: "Indique ton âge.", focus: "age" };
    if (age < 18) return { error: "age-gate" };
    return "";
  }

  if (field === "screen_share" && form.screen_share === "non") {
    return { error: "Le partage d’écran pendant les shifts est obligatoire.", focus: "screen_share" };
  }
  if (field === "computer" && form.computer === "none") {
    return { error: "Ce poste nécessite un ordinateur (fixe ou portable).", focus: "computer" };
  }
  if (field === "confirm_exact" && form.confirm_exact === "non") {
    return { error: "Les informations doivent être exactes pour envoyer le dossier.", focus: "confirm_exact" };
  }
  if (field === "confirm_discipline" && form.confirm_discipline === "non") {
    return { error: "La ponctualité, la régularité et le sérieux sont obligatoires.", focus: "confirm_discipline" };
  }

  if (beat.input === "choice" || beat.input === "scale" || beat.input === "shifts") {
    if (!filled(form[field])) return { error: "Choisis une option pour continuer." };
    return "";
  }

  if (beat.input === "salary") {
    if (!filled(form.salary)) return { error: "Indique un montant.", focus: "salary" };
    return "";
  }

  if (!filled(form[field])) return { error: "Réponds pour continuer.", focus: field };
  return "";
}
