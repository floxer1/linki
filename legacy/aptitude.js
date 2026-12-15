(function () {
  "use strict";

  var form = document.getElementById("aptitude-form");
  var panels = Array.prototype.slice.call(document.querySelectorAll(".panel"));
  var btnPrev = document.getElementById("btn-prev");
  var btnNext = document.getElementById("btn-next");
  var btnSubmit = document.getElementById("btn-submit");
  var progressFill = document.getElementById("progress-fill");
  var stepCount = document.getElementById("step-count");
  var formError = document.getElementById("form-error");
  var recap = document.getElementById("recap");
  var progressBar = document.querySelector(".progress");
  var ageGate = document.getElementById("age-gate");
  var thanks = document.getElementById("thanks");
  var lastWa = "";
  var countries = window.COUNTRIES || [];

  var WA = "16018973404";
  var PINNED = ["cm", "ci", "sn", "ml", "bf", "gn", "ga", "cd", "cg", "ma", "dz", "tn", "ng", "fr", "be", "ca", "us"];
  var step = 1;
  var total = panels.length;
  var files = { passeport: null, cni: null, permis: null, speedtest: null, typing: null, french: null, proofs: [], langcerts: [] };
  var dialCountry = byIso("cm");
  var natCountry = null;
  var resCountry = null;

  function byIso(iso) {
    for (var i = 0; i < countries.length; i++) {
      if (countries[i].iso === iso) return countries[i];
    }
    return null;
  }

  function fold(s) {
    return String(s || "")
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/['’]/g, "");
  }

  function flagUrl(iso) {
    return "https://flagcdn.com/w40/" + iso + ".png";
  }

  function showError(msg) {
    formError.hidden = !msg;
    formError.textContent = msg || "";
  }

  function currentPanel() {
    return document.querySelector('.panel[data-step="' + step + '"]');
  }

  function go(n) {
    step = Math.max(1, Math.min(total, n));
    panels.forEach(function (p) {
      var active = Number(p.getAttribute("data-step")) === step;
      p.hidden = !active;
      p.classList.toggle("is-active", active);
    });
    btnPrev.hidden = step === 1;
    btnNext.hidden = step === total;
    btnSubmit.hidden = step !== total;
    progressFill.style.width = (step / total) * 100 + "%";
    progressBar.setAttribute("aria-valuenow", String(step));
    stepCount.textContent = step + " / " + total;
    document.body.classList.toggle("is-land", step === 1);
    showError("");
    if (step === total) renderRecap();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function digits(s) {
    return String(s || "").replace(/\D/g, "");
  }

  function normalizePhone(country, raw) {
    var d = digits(raw);
    if (!country.keepZero && d.length === country.max + 1 && d.charAt(0) === "0") {
      d = d.slice(1);
    }
    return d;
  }

  function validatePhone(country, raw) {
    var d = normalizePhone(country, raw);
    if (!d) {
      return { ok: false, msg: "Entre ton numéro WhatsApp." };
    }
    if (d.length < country.min || d.length > country.max) {
      var need = country.min === country.max
        ? country.min + " chiffres"
        : "entre " + country.min + " et " + country.max + " chiffres";
      return {
        ok: false,
        msg: country.name + " : " + need + ". Tu as mis " + d.length + "."
      };
    }
    if (country.start) {
      var prefixes = country.start.split(",");
      var match = prefixes.some(function (p) { return d.indexOf(p) === 0; });
      if (!match) {
        return {
          ok: false,
          msg: "Ce numéro n’est pas un mobile " + country.name + " valide."
        };
      }
    }
    return { ok: true, e164: country.dial + d, national: d };
  }

  function setDial(country) {
    dialCountry = country;
    form.dial.value = country.dial;
    form.dial_iso.value = country.iso;
    document.getElementById("dial-flag").src = flagUrl(country.iso);
    document.getElementById("dial-code").textContent = "+" + country.dial;
    var input = document.getElementById("whatsapp");
    input.maxLength = country.max + (country.keepZero ? 0 : 1);
    input.placeholder = country.min === 9 ? "6XX XXX XXX" : "Numéro local";
    closePop("dial-pop");
    document.getElementById("dial-btn").setAttribute("aria-expanded", "false");
  }

  function filterCountries(q) {
    var query = fold(q).trim();
    var list = countries.slice();
    if (!query) {
      var pinned = [];
      var rest = [];
      list.forEach(function (c) {
        if (PINNED.indexOf(c.iso) !== -1) pinned.push(c);
        else rest.push(c);
      });
      pinned.sort(function (a, b) { return PINNED.indexOf(a.iso) - PINNED.indexOf(b.iso); });
      return pinned.concat(rest);
    }
    var starts = [];
    var contains = [];
    list.forEach(function (c) {
      var name = fold(c.name);
      var hay = name + " " + fold(c.iso + " " + c.dial + " " + (c.aliases || ""));
      if (name.indexOf(query) === 0 || ("+" + c.dial).indexOf(query) === 0 || c.dial.indexOf(query) === 0) {
        starts.push(c);
      } else if (hay.indexOf(query) !== -1) {
        contains.push(c);
      }
    });
    return starts.concat(contains);
  }

  function renderList(pop, items, opts) {
    pop.innerHTML = "";
    if (!items.length) {
      pop.innerHTML = '<p class="combo-empty">Aucun pays</p>';
      pop.hidden = false;
      return;
    }
    var shown = items.slice(0, 40);
    shown.forEach(function (c, i) {
      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "combo-item" + (i === 0 ? " is-active" : "");
      btn.setAttribute("data-iso", c.iso);
      btn.innerHTML =
        '<img class="flag" src="' + flagUrl(c.iso) + '" width="22" height="16" alt="">' +
        "<span>" + c.name + "</span>" +
        (opts && opts.dial ? '<span class="dial">+' + c.dial + "</span>" : "");
      btn.addEventListener("mousedown", function (e) {
        e.preventDefault();
        opts.onPick(c);
      });
      pop.appendChild(btn);
    });
    pop.hidden = false;
  }

  function closePop(id) {
    document.getElementById(id).hidden = true;
  }

  function closeAllPops() {
    ["dial-pop", "nat-pop", "res-pop"].forEach(closePop);
    document.getElementById("dial-btn").setAttribute("aria-expanded", "false");
  }

  function bindCombo(inputId, popId, flagId, hiddenIso, setter) {
    var input = document.getElementById(inputId);
    var pop = document.getElementById(popId);
    var flag = document.getElementById(flagId);

    function open(q) {
      renderList(pop, filterCountries(q), {
        onPick: function (c) {
          input.value = c.name;
          document.querySelector('[name="' + hiddenIso + '"]').value = c.iso;
          flag.src = flagUrl(c.iso);
          flag.hidden = false;
          input.parentElement.classList.add("has-flag");
          setter(c);
          closePop(popId);
        }
      });
    }

    input.addEventListener("focus", function () { open(input.value); });
    input.addEventListener("input", function () {
      flag.hidden = true;
      input.parentElement.classList.remove("has-flag");
      document.querySelector('[name="' + hiddenIso + '"]').value = "";
      setter(null);
      open(input.value);
    });
    input.addEventListener("keydown", function (e) {
      var items = pop.querySelectorAll(".combo-item");
      if (!items.length) return;
      var active = pop.querySelector(".combo-item.is-active");
      var idx = Array.prototype.indexOf.call(items, active);
      if (e.key === "ArrowDown") {
        e.preventDefault();
        if (active) active.classList.remove("is-active");
        items[Math.min(idx + 1, items.length - 1)].classList.add("is-active");
        items[Math.min(idx + 1, items.length - 1)].scrollIntoView({ block: "nearest" });
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        if (active) active.classList.remove("is-active");
        items[Math.max(idx - 1, 0)].classList.add("is-active");
        items[Math.max(idx - 1, 0)].scrollIntoView({ block: "nearest" });
      } else if (e.key === "Enter") {
        if (!pop.hidden && active) {
          e.preventDefault();
          active.dispatchEvent(new Event("mousedown"));
        }
      } else if (e.key === "Escape") {
        closePop(popId);
      }
    });
  }

  bindCombo("nationality", "nat-pop", "nat-flag", "nationality_iso", function (c) { natCountry = c; });
  bindCombo("country", "res-pop", "res-flag", "country_iso", function (c) { resCountry = c; });

  var dialBtn = document.getElementById("dial-btn");
  var dialPop = document.getElementById("dial-pop");

  function fillDialItems(q) {
    var search = dialPop.querySelector(".combo-search");
    Array.prototype.slice.call(dialPop.querySelectorAll(".combo-item, .combo-empty")).forEach(function (n) {
      n.parentNode.removeChild(n);
    });
    var items = filterCountries(q);
    if (!items.length) {
      var empty = document.createElement("p");
      empty.className = "combo-empty";
      empty.textContent = "Aucun pays";
      dialPop.appendChild(empty);
      return;
    }
    items.slice(0, 40).forEach(function (c, i) {
      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "combo-item" + (i === 0 ? " is-active" : "");
      btn.setAttribute("data-iso", c.iso);
      btn.innerHTML =
        '<img class="flag" src="' + flagUrl(c.iso) + '" width="22" height="16" alt="">' +
        "<span>" + c.name + "</span>" +
        '<span class="dial">+' + c.dial + "</span>";
      btn.addEventListener("mousedown", function (e) {
        e.preventDefault();
        setDial(c);
      });
      dialPop.appendChild(btn);
    });
    void search;
  }

  function openDial() {
    if (!dialPop.querySelector(".combo-search")) {
      var search = document.createElement("input");
      search.type = "search";
      search.className = "combo-search";
      search.placeholder = "Pays ou indicatif…";
      search.setAttribute("aria-label", "Rechercher un pays");
      search.addEventListener("input", function () { fillDialItems(search.value); });
      dialPop.appendChild(search);
    }
    fillDialItems(dialPop.querySelector(".combo-search").value);
    dialPop.hidden = false;
    dialBtn.setAttribute("aria-expanded", "true");
    dialPop.querySelector(".combo-search").focus();
  }

  dialBtn.addEventListener("click", function (e) {
    e.stopPropagation();
    if (dialPop.hidden) {
      closeAllPops();
      openDial("");
    } else {
      closePop("dial-pop");
      dialBtn.setAttribute("aria-expanded", "false");
    }
  });

  document.addEventListener("click", function (e) {
    if (!e.target.closest(".combo-field") && !e.target.closest(".phone-row") && !e.target.closest(".combo-pop")) {
      closeAllPops();
    }
  });

  var waInput = document.getElementById("whatsapp");
  waInput.addEventListener("input", function () {
    this.value = digits(this.value);
  });

  function showAgeGate() {
    ageGate.hidden = false;
    document.body.style.overflow = "hidden";
  }

  function hideAgeGate() {
    ageGate.hidden = true;
    document.body.style.overflow = "";
    form.age.focus();
    form.age.select();
  }

  document.getElementById("gate-back").addEventListener("click", hideAgeGate);

  function showThanks() {
    thanks.hidden = false;
    document.body.style.overflow = "hidden";
  }

  document.getElementById("thanks-wa").addEventListener("click", function () {
    if (lastWa) window.open(lastWa, "_blank", "noopener,noreferrer");
  });

  function validateStep() {
    var panel = currentPanel();

    if (step === 1) {
      var readyEarly = form.querySelector('input[name="ready"]:checked');
      if (!readyEarly) {
        showError("Choisis une option pour continuer.");
        return false;
      }
      if (readyEarly.value === "non") {
        showError("Reviens quand tu seras prêt(e) à compléter le dossier.");
        return false;
      }
    }

    var required = panel.querySelectorAll("[required]");
    for (var i = 0; i < required.length; i++) {
      var el = required[i];
      if (el.closest("[hidden]")) continue;
      if (el.type === "radio") {
        var name = el.name;
        if (!panel.querySelector('input[name="' + name + '"]:checked')) {
          showError("Choisis une option pour continuer.");
          return false;
        }
      } else if (el.type === "checkbox") {
        if (!el.checked) {
          showError("Coche la case de confirmation.");
          return false;
        }
      } else if (!String(el.value || "").trim()) {
        showError("Remplis tous les champs obligatoires.");
        el.focus();
        return false;
      }
    }

    if (step === 2) {
      var age = Number(form.age.value);
      if (!age || age < 1) {
        showError("Indique ton âge.");
        form.age.focus();
        return false;
      }
      if (age < 18) {
        showAgeGate();
        return false;
      }

      var phone = validatePhone(dialCountry, form.whatsapp.value);
      if (!phone.ok) {
        showError(phone.msg);
        form.whatsapp.focus();
        return false;
      }

      if (!natCountry) {
        showError("Choisis ta nationalité dans la liste.");
        form.nationality.focus();
        return false;
      }
      if (!resCountry) {
        showError("Choisis ton pays de résidence dans la liste.");
        form.country.focus();
        return false;
      }
    }

    if (step === 3) {
      var job = form.querySelector('input[name="has_job"]:checked');
      if (job && job.value === "oui" && !String(form.job_now.value || "").trim()) {
        showError("Explique ce que tu fais actuellement.");
        form.job_now.focus();
        return false;
      }
    }

    if (step === 4) {
      var va = form.querySelector('input[name="va_exp"]:checked');
      if (va && va.value === "oui") {
        var months = Number(form.va_months.value);
        if (!months || months < 1) {
          showError("Indique le nombre de mois d’expérience.");
          form.va_months.focus();
          return false;
        }
      }
    }

    if (step === 7) {
      var night = form.querySelector('input[name="night_work"]:checked');
      if (night && night.value === "oui" && !String(form.night_detail.value || "").trim()) {
        showError("Précise tes horaires de nuit et la durée.");
        form.night_detail.focus();
        return false;
      }
      var share = form.querySelector('input[name="screen_share"]:checked');
      if (share && share.value === "non") {
        showError("Le partage d’écran pendant les shifts est obligatoire.");
        return false;
      }
    }

    if (step === total) {
      var exact = form.querySelector('input[name="confirm_exact"]:checked');
      if (exact && exact.value === "non") {
        showError("Les informations doivent être exactes pour envoyer le dossier.");
        return false;
      }
      var disc = form.querySelector('input[name="confirm_discipline"]:checked');
      if (disc && disc.value === "non") {
        showError("La ponctualité, la régularité et le sérieux sont obligatoires.");
        return false;
      }
    }

    if (step === 10) {
      var computer = form.querySelector('input[name="computer"]:checked');
      if (computer && computer.value === "none") {
        showError("Ce poste nécessite un ordinateur (fixe ou portable).");
        return false;
      }
      if (computer && (computer.value === "portable" || computer.value === "both") && !String(form.battery.value || "").trim()) {
        showError("Indique l’autonomie de la batterie.");
        form.battery.focus();
        return false;
      }
    }

    if (step === 11) {
      var score = Number(form.french_score.value);
      if (form.french_score.value === "" || isNaN(score) || score < 0 || score > 40) {
        showError("Indique ton score ESL, entre 0 et 40.");
        form.french_score.focus();
        return false;
      }
      if (!files.french) {
        showError("Dépose la capture du résultat ESL (le « … out of 40 » en haut de page).");
        return false;
      }
      if (!files.typing) {
        showError("Dépose la capture 10FastFingers (date du jour visible).");
        return false;
      }
      if (!files.speedtest) {
        showError("Dépose la capture Speedtest (date du jour visible).");
        return false;
      }
    }

    return true;
  }

  function checkedValues(name) {
    return Array.prototype.map.call(
      form.querySelectorAll('input[name="' + name + '"]:checked'),
      function (c) { return c.value; }
    );
  }

  function selectedDocs() {
    return Array.prototype.map.call(
      form.querySelectorAll('input[name="docs"]:checked'),
      function (c) { return c.value; }
    );
  }

  var SHIFT_LABELS = {
    matin: "Matin 08h–14h (France)",
    midi: "Midi 14h–20h (France)",
    soir: "Soir 20h–02h (France)",
    nuit: "Nuit 02h–08h (France)"
  };
  var COMP_LABELS = { fixe: "PC fixe", portable: "Portable", both: "Fixe + portable", none: "Aucun" };
  var POWER_LABELS = { generateur: "Générateur", onduleur: "Onduleur / batterie", ailleurs: "Chez une connaissance", non: "Non" };
  var HOURS_LABELS = { lt4: "Moins de 4h", "4-6": "4h à 6h", "6-8": "6h à 8h", "8plus": "8h ou plus" };
  var DAYS_LABELS = { "6": "6j/7", "7": "7j/7", lt6: "Moins de 6j/7" };
  var LATE_LABELS = { never: "Ponctuel(le)", rare: "Retard rare", often: "Souvent en retard" };
  var FREQ_LABELS = { never: "Jamais", day: "Plusieurs fois / jour", "week-many": "Plusieurs fois / semaine", week: "1× / semaine", month: "1× / mois" };
  var LEN_LABELS = { minutes: "Quelques minutes", tens: "Quelques dizaines de min", "1h": "1h", "3h": "Plus de 3h" };
  var WORK_LABELS = { no: "Pas pendant les coupures", "1h": "1h", "2h": "2h", "3h": "3h+" };
  var CONC_LABELS = { "0-5": "0–5", "5-10": "5–10", "10plus": "10+" };

  function selectedShift() {
    var el = form.querySelector('input[name="availability"]:checked');
    if (!el) return "";
    return SHIFT_LABELS[el.value] || el.value;
  }

  function waNumber() {
    return validatePhone(dialCountry, form.whatsapp.value);
  }

  function renderRecap() {
    var docs = selectedDocs();
    var fileBits = docs.map(function (d) {
      var f = files[d];
      return d.toUpperCase() + (f ? " (" + f.name + ")" : " — fichier non joint");
    });
    var phone = waNumber();

    var job = form.querySelector('input[name="has_job"]:checked');
    var computer = form.querySelector('input[name="computer"]:checked');
    var power = form.querySelector('input[name="power"]:checked');
    var french = form.querySelector('input[name="french_level"]:checked');

    var rows = [
      ["Nom", String(form.lastname.value).trim().toUpperCase()],
      ["Prénom", String(form.firstname.value).trim()],
      ["Âge", form.age.value + " ans"],
      ["WhatsApp", phone.ok ? "+" + phone.e164 : form.whatsapp.value],
      ["Nationalité", form.nationality.value],
      ["Pays", form.country.value],
      ["Français écrit", french ? french.value + "/10" : "—"],
      ["Autres langues", form.languages.value.trim() || "Aucune"],
      ["Attestations langues", files.langcerts.length ? files.langcerts.map(function (f) { return f.name; }).join(" · ") : "Aucune"],
      ["Travail", job ? (job.value === "oui" ? "Oui — " + form.job_now.value.trim() : "Non") : "—"],
      ["Expérience AV", (form.querySelector('input[name="va_exp"]:checked') || {}).value === "oui" ? "Oui · " + form.va_months.value + " mois · " + form.va_clients.value + " client(s)" : "Non"],
      ["Plateformes", checkedValues("platforms").join(", ") || "Aucune"],
      ["Missions", checkedValues("missions").join(", ") || "Aucune"],
      ["Preuves", files.proofs.length ? files.proofs.map(function (f) { return f.name; }).join(" · ") : "Aucune"],
      ["SOP", (function () { var s = form.querySelector('input[name="follow_sop"]:checked'); return s ? (s.value === "oui" ? (form.va_sops.value.trim() || "Oui") : "Non") : "—"; })()],
      ["Simultané", (function () { var c = form.querySelector('input[name="concurrent"]:checked'); return c ? (CONC_LABELS[c.value] || c.value) : "—"; })()],
      ["Prétentions", form.salary.value + " " + form.currency.value + " / mois"],
      ["Shift", selectedShift()],
      ["Heures / jour", (function () { var h = form.querySelector('input[name="hours_day"]:checked'); return h ? (HOURS_LABELS[h.value] || h.value) : "—"; })()],
      ["Jours", (function () { var d = form.querySelector('input[name="days_week"]:checked'); return d ? (DAYS_LABELS[d.value] || d.value) : "—"; })()],
      ["Nuit", (function () { var n = form.querySelector('input[name="night_work"]:checked'); return n ? (n.value === "oui" ? "Oui — " + form.night_detail.value.trim() : "Non") : "—"; })()],
      ["Ponctualité", (function () { var l = form.querySelector('input[name="late"]:checked'); return l ? (LATE_LABELS[l.value] || l.value) : "—"; })()],
      ["Partage écran", (function () { var s = form.querySelector('input[name="screen_share"]:checked'); return s ? (s.value === "oui" ? "D’accord" : "Refuse") : "—"; })()],
      ["Approche client", (function () { var a = form.querySelector('input[name="approach"]:checked'); var map = { relation: "Relation de confiance", direct: "Vente directe", mix: "Mix des deux" }; return a ? map[a.value] : "—"; })()],
      ["Cas 1 — boutique", clip(form.s1_reply.value, 140)],
      ["Cas 2 — offre", clip(form.s2_reply.value, 140)],
      ["Cas 3 — présentiel", clip(form.s3_reply.value, 140)],
      ["Cas 4 — hors plateforme", clip(form.s4_reply.value, 140)],
      ["Cas 5 — paiement", clip(form.s5_reply.value, 140)],
      ["Cas 6 — prix", clip(form.s6_reply.value, 140)],
      ["Cas 7 — hors offre", clip(form.s7_reply.value, 140)],
      ["Cas 8 — hors cadre", clip(form.s8_reply.value, 140)],
      ["Stratégie vente", clip(form.sale_process.value, 140)],
      ["Budget 100 $", (function () { var o = form.querySelector('input[name="sale_option"]:checked'); return o ? (o.value === "pack" ? "Pack 585 $ (paliers)" : "Mission one-shot 100 $") : "—"; })()],
      ["Gros client", clip(form.sale_whale.value, 120)],
      ["Silence 5 min", clip(form.sale_silent.value, 120)],
      ["Ordinateur", computer ? (COMP_LABELS[computer.value] || computer.value) : "—"],
      ["Kit", checkedValues("kit").join(", ") || "—"],
      ["Secours électricité", power ? (POWER_LABELS[power.value] || power.value) : "—"],
      ["Coupures", (function () { var f = form.querySelector('input[name="outage_freq"]:checked'); var l = form.querySelector('input[name="outage_len"]:checked'); var w = form.querySelector('input[name="outage_work"]:checked'); return [f ? FREQ_LABELS[f.value] : "", l ? LEN_LABELS[l.value] : "", w ? WORK_LABELS[w.value] : ""].filter(Boolean).join(" · "); })()],
      ["Wi-Fi", form.wifi.value.trim()],
      ["Speedtest", files.speedtest ? files.speedtest.name : "Manquant"],
      ["Frappe", files.typing ? files.typing.name : "Manquant"],
      ["Test français ESL", (form.french_score.value || "—") + "/40" + (files.french ? " · " + files.french.name : " · capture manquante")],
      ["Documents", docs.length ? fileBits.join(" · ") : "Aucun sélectionné"]
    ];

    if (form.telegram.value.trim()) {
      rows.splice(4, 0, ["Telegram", form.telegram.value.trim()]);
    }

    if (form.salary_note.value.trim()) {
      rows.splice(rows.length - 1, 0, ["Note salaire", form.salary_note.value.trim()]);
    }

    recap.innerHTML = rows.map(function (r) {
      return "<div><dt>" + r[0] + "</dt><dd>" + escapeHtml(r[1]) + "</dd></div>";
    }).join("");
  }

  function clip(s, n) {
    s = String(s || "").replace(/\s+/g, " ").trim();
    if (s.length <= n) return s;
    return s.slice(0, n).trim() + "…";
  }

  function escapeHtml(s) {
    return String(s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function syncUploads() {
    document.querySelectorAll(".doc-item").forEach(function (item) {
      var key = item.getAttribute("data-doc");
      var checked = item.querySelector('input[type="checkbox"]').checked;
      var slot = item.querySelector(".upload-slot");
      slot.hidden = !checked;
      if (!checked) {
        files[key] = null;
        var input = item.querySelector('input[type="file"]');
        if (input) input.value = "";
        var nameEl = item.querySelector('.file-name[data-for="' + key + '"]');
        if (nameEl) nameEl.textContent = "";
      }
    });
  }

  document.querySelectorAll('input[name="docs"]').forEach(function (box) {
    box.addEventListener("change", syncUploads);
  });

  document.querySelectorAll(".dropzone").forEach(function (zone) {
    var input = zone.querySelector('input[type="file"]');
    var key = input.getAttribute("data-doc");
    var nameEl = zone.querySelector('.file-name[data-for="' + key + '"]');

    zone.addEventListener("dragover", function (e) {
      e.preventDefault();
      zone.classList.add("is-drag");
    });
    zone.addEventListener("dragleave", function () {
      zone.classList.remove("is-drag");
    });
    zone.addEventListener("drop", function (e) {
      e.preventDefault();
      zone.classList.remove("is-drag");
      if (e.dataTransfer.files && e.dataTransfer.files.length) {
        assignFiles(key, e.dataTransfer.files, input, nameEl);
      }
    });

    input.addEventListener("change", function () {
      if (input.files && input.files.length) {
        assignFiles(key, input.files, input, nameEl);
      }
    });
  });

  function assignFiles(key, list, input, nameEl) {
    for (var i = 0; i < list.length; i++) {
      assignFile(key, list[i], input, nameEl);
    }
  }

  function assignFile(key, file, input, nameEl) {
    var cap = Number(input.getAttribute("data-max") || 8);
    var max = cap * 1024 * 1024;
    if (file.size > max) {
      showError("Fichier trop lourd (max " + cap + " Mo).");
      return;
    }
    if (key === "proofs" || key === "langcerts") {
      files[key].push(file);
      nameEl.textContent = "✓ " + files[key].map(function (f) { return f.name; }).join(" · ");
    } else {
      files[key] = file;
      nameEl.textContent = "✓ " + file.name;
    }
    showError("");
  }

  document.querySelectorAll('input[name="va_exp"]').forEach(function (el) {
    el.addEventListener("change", function () {
      var box = document.getElementById("va-details");
      var hasExp = el.checked && el.value === "oui";
      box.hidden = !hasExp;
      if (hasExp) return;
      form.va_months.value = "";
      go(step + 1);
    });
  });

  document.querySelectorAll('input[name="follow_sop"]').forEach(function (el) {
    el.addEventListener("change", function () {
      var box = document.getElementById("sop-details");
      var show = el.checked && el.value === "oui";
      box.hidden = !show;
      if (!show) form.va_sops.value = "";
    });
  });

  document.querySelectorAll('input[name="has_job"]').forEach(function (el) {
    el.addEventListener("change", function () {
      var box = document.getElementById("job-details");
      box.hidden = el.value !== "oui" || !el.checked;
      if (box.hidden) form.job_now.value = "";
    });
  });

  document.querySelectorAll('input[name="night_work"]').forEach(function (el) {
    el.addEventListener("change", function () {
      var box = document.getElementById("night-details");
      box.hidden = el.value !== "oui" || !el.checked;
      if (box.hidden) form.night_detail.value = "";
    });
  });

  document.querySelectorAll('input[name="computer"]').forEach(function (el) {
    el.addEventListener("change", function () {
      var show = el.checked && (el.value === "portable" || el.value === "both");
      var box = document.getElementById("battery-field");
      box.hidden = !show;
      if (box.hidden) form.battery.value = "";
    });
  });

  document.querySelectorAll('input[name="outage_freq"]').forEach(function (el) {
    el.addEventListener("change", function () {
      var box = document.getElementById("outage-details");
      var has = el.checked && el.value !== "never";
      box.hidden = !has;
      if (!has) {
        form.querySelectorAll('input[name="outage_len"], input[name="outage_work"]').forEach(function (r) {
          r.checked = false;
        });
      }
    });
  });

  document.querySelectorAll('input[name="sale_option"]').forEach(function (el) {
    el.addEventListener("change", function () {
      var pack = document.getElementById("sale-pack");
      var one = document.getElementById("sale-oneshot");
      pack.hidden = el.value !== "pack";
      one.hidden = el.value !== "oneshot";
      if (pack.hidden) form.sale_tiers.value = "";
      if (one.hidden) form.sale_oneshot.value = "";
    });
  });

  btnNext.addEventListener("click", function () {
    if (!validateStep()) return;
    go(step + 1);
  });

  btnPrev.addEventListener("click", function () {
    go(step - 1);
  });

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    if (!validateStep()) return;

    var docs = selectedDocs();
    var fileLines = docs.map(function (d) {
      var f = files[d];
      return "- " + d.toUpperCase() + (f ? " : " + f.name : " : à envoyer");
    });
    var phone = waNumber();
    var job = form.querySelector('input[name="has_job"]:checked');
    var computer = form.querySelector('input[name="computer"]:checked');
    var power = form.querySelector('input[name="power"]:checked');

    var msg =
      "Attestation d'aptitude — Mes Jobs en Ligne%0A%0A" +
      "Nom : " + encodeURIComponent(String(form.lastname.value).trim().toUpperCase()) + "%0A" +
      "Prénom : " + encodeURIComponent(String(form.firstname.value).trim()) + "%0A" +
      "Âge : " + encodeURIComponent(form.age.value) + "%0A" +
      "WhatsApp : " + encodeURIComponent(phone.ok ? "+" + phone.e164 : form.whatsapp.value) + "%0A" +
      (form.telegram.value.trim()
        ? "Telegram : " + encodeURIComponent(form.telegram.value.trim()) + "%0A"
        : "") +
      "Nationalité : " + encodeURIComponent(form.nationality.value) + "%0A" +
      "Pays : " + encodeURIComponent(form.country.value) + "%0A" +
      "Français écrit : " + encodeURIComponent((form.querySelector('input[name="french_level"]:checked') || {}).value || "") + "/10%0A" +
      "Langues : " + encodeURIComponent(form.languages.value.trim() || "aucune") + "%0A" +
      (files.langcerts.length
        ? "Attestations langues : " + encodeURIComponent(files.langcerts.map(function (f) { return f.name; }).join(", ")) + "%0A"
        : "") +
      "Travail : " + encodeURIComponent(job ? (job.value === "oui" ? "Oui — " + form.job_now.value.trim() : "Non") : "") + "%0A" +
      "Motivation AV : " + encodeURIComponent(form.motivation.value.trim()) + "%0A" +
      "Expérience AV : " + encodeURIComponent((form.querySelector('input[name="va_exp"]:checked') || {}).value === "oui" ? form.va_months.value + " mois, " + form.va_clients.value + " clients" : "Non") + "%0A" +
      "Plateformes : " + encodeURIComponent(checkedValues("platforms").join(", ") || "aucune") + "%0A" +
      "Missions : " + encodeURIComponent(checkedValues("missions").join(", ") || "aucune") + "%0A" +
      "Outils : " + encodeURIComponent(form.va_tools.value.trim()) + "%0A" +
      "Preuves : " + encodeURIComponent(files.proofs.length ? files.proofs.map(function (f) { return f.name; }).join(", ") : "aucune") + "%0A" +
      "SOP : " + encodeURIComponent((function () { var s = form.querySelector('input[name="follow_sop"]:checked'); return s ? (s.value === "oui" ? clip(form.va_sops.value, 160) : "Non") : ""; })()) + "%0A" +
      "Simultané : " + encodeURIComponent((function () { var c = form.querySelector('input[name="concurrent"]:checked'); return c ? (CONC_LABELS[c.value] || c.value) : ""; })()) + "%0A" +
      "Prétentions : " + encodeURIComponent(form.salary.value + " " + form.currency.value + "/mois") + "%0A" +
      "Shift : " + encodeURIComponent(selectedShift()) + "%0A" +
      "Heures/jour : " + encodeURIComponent((function () { var h = form.querySelector('input[name="hours_day"]:checked'); return h ? (HOURS_LABELS[h.value] || h.value) : ""; })()) + "%0A" +
      "Jours : " + encodeURIComponent((function () { var d = form.querySelector('input[name="days_week"]:checked'); return d ? (DAYS_LABELS[d.value] || d.value) : ""; })()) + "%0A" +
      "Nuit : " + encodeURIComponent((function () { var n = form.querySelector('input[name="night_work"]:checked'); return n ? (n.value === "oui" ? "Oui — " + form.night_detail.value.trim() : "Non") : ""; })()) + "%0A" +
      "Ponctualité : " + encodeURIComponent((function () { var l = form.querySelector('input[name="late"]:checked'); return l ? (LATE_LABELS[l.value] || l.value) : ""; })()) + "%0A" +
      "Écran : " + encodeURIComponent((function () { var s = form.querySelector('input[name="screen_share"]:checked'); return s ? (s.value === "oui" ? "OK" : "refuse") : ""; })()) + "%0A" +
      "Imprévu : " + encodeURIComponent(form.incident.value.trim()) + "%0A" +
      "Approche : " + encodeURIComponent((function () { var a = form.querySelector('input[name="approach"]:checked'); var map = { relation: "Relation", direct: "Vente directe", mix: "Mix" }; return a ? map[a.value] : ""; })()) + "%0A" +
      "Justif. approche : " + encodeURIComponent(clip(form.approach_why.value, 220)) + "%0A" +
      "Cas 1 : " + encodeURIComponent(clip(form.s1_reply.value, 180)) + "%0A" +
      "Cas 2 : " + encodeURIComponent(clip(form.s2_reply.value, 180)) + "%0A" +
      "Cas 3 : " + encodeURIComponent(clip(form.s3_reply.value, 180)) + "%0A" +
      "Cas 4 : " + encodeURIComponent(clip(form.s4_reply.value, 180)) + "%0A" +
      "Cas 5 : " + encodeURIComponent(clip(form.s5_reply.value, 180)) + "%0A" +
      "Cas 6 : " + encodeURIComponent(clip(form.s6_reply.value, 180)) + "%0A" +
      "Cas 7 : " + encodeURIComponent(clip(form.s7_reply.value, 180)) + "%0A" +
      "Cas 8 : " + encodeURIComponent(clip(form.s8_reply.value, 180)) + "%0A" +
      "Stratégie : " + encodeURIComponent(clip(form.sale_process.value, 220)) + "%0A" +
      "Refus 15 min : " + encodeURIComponent(clip(form.sale_refuse.value, 180)) + "%0A" +
      "Budget 100$ : " + encodeURIComponent((function () { var o = form.querySelector('input[name="sale_option"]:checked'); return o ? (o.value === "pack" ? "Pack paliers 585$" : "One-shot 100$") : ""; })()) + "%0A" +
      "Choix CA : " + encodeURIComponent(clip(form.sale_option_why.value, 180)) + "%0A" +
      "Paliers : " + encodeURIComponent(clip(form.sale_tiers.value, 180)) + "%0A" +
      "One-shot : " + encodeURIComponent(clip(form.sale_oneshot.value, 180)) + "%0A" +
      "Gros client : " + encodeURIComponent(clip(form.sale_whale.value, 180)) + "%0A" +
      "Silence 5 min : " + encodeURIComponent(clip(form.sale_silent.value, 180)) + "%0A" +
      "Relation client : " + encodeURIComponent(clip(form.sale_care.value, 180)) + "%0A" +
      (form.salary_note.value.trim()
        ? "Note salaire : " + encodeURIComponent(form.salary_note.value.trim()) + "%0A"
        : "") +
      "Ordinateur : " + encodeURIComponent(computer ? (COMP_LABELS[computer.value] || computer.value) : "") + "%0A" +
      "Kit : " + encodeURIComponent(checkedValues("kit").join(", ") || "") + "%0A" +
      "Coupures : " + encodeURIComponent((function () { var f = form.querySelector('input[name="outage_freq"]:checked'); var l = form.querySelector('input[name="outage_len"]:checked'); var w = form.querySelector('input[name="outage_work"]:checked'); return [f ? FREQ_LABELS[f.value] : "", l ? LEN_LABELS[l.value] : "", w ? WORK_LABELS[w.value] : ""].filter(Boolean).join(" · "); })()) + "%0A" +
      (form.battery.value.trim() ? "Batterie : " + encodeURIComponent(form.battery.value.trim()) + "%0A" : "") +
      "Secours : " + encodeURIComponent(power ? (POWER_LABELS[power.value] || power.value) : "") + "%0A" +
      "Wi-Fi : " + encodeURIComponent(form.wifi.value.trim()) + "%0A" +
      "Speedtest : " + encodeURIComponent(files.speedtest ? files.speedtest.name : "manquant") + "%0A" +
      "Frappe : " + encodeURIComponent(files.typing ? files.typing.name : "manquant") + "%0A" +
      "Français ESL : " + encodeURIComponent((form.french_score.value || "?") + "/40" + (files.french ? " · " + files.french.name : " · capture manquante")) + "%0A" +
      "Documents :%0A" + (fileLines.length ? fileLines.map(encodeURIComponent).join("%0A") : encodeURIComponent("- aucun")) +
      (form.extra_note.value.trim()
        ? "%0A%0AAjout : " + encodeURIComponent(clip(form.extra_note.value, 280))
        : "") +
      "%0A%0AConfirmations : infos exactes · ponctualité/régularité/sérieux" +
      "%0A%0A(Si fichiers sélectionnés, je les joins ici.)";

    lastWa = "https://wa.me/" + WA + "?text=" + msg;
    window.open(lastWa, "_blank", "noopener,noreferrer");
    showThanks();
  });

  setDial(byIso("cm"));
  go(1);
})();
