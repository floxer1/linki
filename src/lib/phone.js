export function digits(s) {
  return String(s || "").replace(/\D/g, "");
}

export function flagUrl(iso) {
  return "https://flagcdn.com/w40/" + iso + ".png";
}

export function fold(s) {
  return String(s || "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/['’]/g, "");
}

export function normalizePhone(country, raw) {
  var d = digits(raw);
  if (!country.keepZero && d.length === country.max + 1 && d.charAt(0) === "0") {
    d = d.slice(1);
  }
  return d;
}

export function validatePhone(country, raw) {
  if (!country) {
    return { ok: false, msg: "Choisis l’indicatif du pays." };
  }
  var d = normalizePhone(country, raw);
  if (!d) {
    return { ok: false, msg: "Entre ton numéro WhatsApp." };
  }
  if (d.length < country.min || d.length > country.max) {
    var need =
      country.min === country.max
        ? country.min + " chiffres"
        : "entre " + country.min + " et " + country.max + " chiffres";
    return {
      ok: false,
      msg: country.name + " : " + need + ". Tu as mis " + d.length + "."
    };
  }
  if (country.start) {
    var prefixes = country.start.split(",");
    var match = prefixes.some(function (p) {
      return d.indexOf(p) === 0;
    });
    if (!match) {
      return {
        ok: false,
        msg: "Ce numéro n’est pas un mobile " + country.name + " valide."
      };
    }
  }
  return { ok: true, e164: country.dial + d, national: d };
}

export const PINNED = [
  "cm", "ci", "sn", "ml", "bf", "gn", "ga", "cd", "cg",
  "ma", "dz", "tn", "ng", "fr", "be", "ca", "us"
];

export function filterCountries(countries, q) {
  var query = fold(q).trim();
  var list = countries.slice();
  if (!query) {
    var pinned = [];
    var rest = [];
    list.forEach(function (c) {
      if (PINNED.indexOf(c.iso) !== -1) pinned.push(c);
      else rest.push(c);
    });
    pinned.sort(function (a, b) {
      return PINNED.indexOf(a.iso) - PINNED.indexOf(b.iso);
    });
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

export function byIso(countries, iso) {
  for (var i = 0; i < countries.length; i++) {
    if (countries[i].iso === iso) return countries[i];
  }
  return null;
}

export function clip(s, n) {
  s = String(s || "").replace(/\s+/g, " ").trim();
  if (s.length <= n) return s;
  return s.slice(0, n).trim() + "…";
}

export const WA_NUMBER = "16018973404";
