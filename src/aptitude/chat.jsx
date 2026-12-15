import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { Dropzone, DialPicker } from "./ui.jsx";
import { COUNTRIES } from "../data/countries.js";
import { digits, matchCountry, filterCountries, fold, flagUrl, flagEmoji } from "../lib/phone.js";
import { SHIFTS, LANGS, formatLangs } from "./labels.js";
import { BEATS, beatApplies, nextCursor, prevCursor } from "./script.js";
import { validateBeat } from "./validate.js";

function SendBtn({ onSend }) {
  return (
    <button type="button" className="wa-send" aria-label="Envoyer" onClick={onSend}>
      <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2.01 21 23 12 2.01 3 2 10l15 2-15 2z" /></svg>
    </button>
  );
}

function Typing() {
  return (
    <div className="chat-row is-bot is-fresh" aria-hidden="true">
      <div className="chat-bubble is-bot is-dots">
        <span className="chat-dots"><i /><i /><i /></span>
      </div>
    </div>
  );
}

function linkify(text) {
  var parts = String(text || "").split(/(https?:\/\/[^\s]+)/g);
  return parts.map(function (part, i) {
    if (part.indexOf("http") === 0) {
      return <a key={i} href={part} target="_blank" rel="noopener noreferrer">{part}</a>;
    }
    return part;
  });
}

function Flag({ iso }) {
  var [broken, setBroken] = useState(false);
  if (!iso) return null;
  if (broken) {
    return <span className="chat-flag" aria-hidden="true">{flagEmoji(iso)}</span>;
  }
  return (
    <img
      className="flag"
      src={flagUrl(iso)}
      width="22"
      height="16"
      alt=""
      onError={function () { setBroken(true); }}
    />
  );
}

function Bubble({ role, title, text, iso, fresh }) {
  return (
    <div className={"chat-row is-" + (role === "me" ? "me" : "bot") + (fresh ? " is-fresh" : "")}>
      <div className={"chat-bubble is-" + (role === "me" ? "me" : "bot")}>
        {title ? <strong className="chat-gate-title">{title}</strong> : null}
        {iso ? <Flag iso={iso} /> : null}
        {linkify(text)}
      </div>
    </div>
  );
}

function reduced() {
  return typeof window !== "undefined" && window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function wait(ms) {
  return new Promise(function (resolve) { setTimeout(resolve, reduced() ? Math.min(ms, 120) : ms); });
}

function userLabel(beat, form, files, dial) {
  if (!beat) return "";
  if (beat.type === "gate") return form["__gate_" + beat.id] === "non" ? "Non" : "Oui";
  if (beat.input === "drop") {
    var f = files[beat.file];
    var list = Array.isArray(f) ? f : f ? [f] : [];
    return list.length ? list.map(function (x) { return x.name; }).join(", ") : "Je passe";
  }
  if (beat.input === "chips") {
    var vals = form[beat.field] || [];
    if (!vals.length) return "Je passe";
    var map = {};
    (beat.items || []).forEach(function (it) { map[it[0]] = it[1]; });
    return vals.map(function (v) { return map[v] || v; }).join(", ");
  }
  if (beat.input === "docs") {
    var docs = form.docs || [];
    var names = { passeport: "Passeport", cni: "CNI", permis: "Permis" };
    return docs.length ? docs.map(function (d) { return names[d] || d; }).join(", ") : "Je passe";
  }
  if (beat.input === "phone") return (dial && dial.dial ? "+" + dial.dial + " " : "") + form.whatsapp;
  if (beat.input === "salary") return form.salary + " " + (form.currency || "FCFA") + " / mois";
  if (beat.input === "choice" || beat.input === "shifts") {
    var opt = (beat.options || SHIFTS.map(function (s) { return { value: s.value, label: s.title + " · " + s.hours }; })).find(function (o) { return o.value === form[beat.field]; });
    return opt ? opt.label : form[beat.field];
  }
  if (beat.input === "langs") return String(form.languages || "").trim() || "Je passe";
  if (beat.optional && !String(form[beat.field] || "").trim()) return "Je passe";
  return String(form[beat.field] || "").trim();
}

function beatOfKey(key) {
  var m = String(key).match(/^(?:bot|me|soft)-(\d+)$/);
  return m ? Number(m[1]) : NaN;
}

function replay(form, files, dial, cursor) {
  var out = [];
  for (var i = 0; i < cursor && i < BEATS.length; i++) {
    var beat = BEATS[i];
    if (!beatApplies(beat, form)) continue;
    if (beat.type === "end") continue;
    if (beat.type === "say") {
      out.push({ role: "bot", text: beat.text, key: "bot-" + i });
      continue;
    }
    if (beat.type === "gate") {
      out.push({ role: "bot", title: beat.title, text: beat.text, key: "bot-" + i });
      out.push({ role: "me", text: userLabel(beat, form, files, dial), key: "me-" + i });
      if (form["__gate_" + beat.id] === "non") {
        out.push({ role: "bot", text: "Ok. Une question à la fois.", key: "soft-" + i });
      }
      continue;
    }
    var meIso = beat.input === "country"
      ? (beat.countryKey === "nationality" ? form.nationalityIso : form.countryIso)
      : "";
    out.push({ role: "bot", text: beat.text, key: "bot-" + i });
    out.push({ role: "me", text: userLabel(beat, form, files, dial), iso: meIso, key: "me-" + i });
  }
  return out;
}

export function AptitudeChat(props) {
  var form = props.form;
  var files = props.files;
  var dial = props.dial;
  var cursor = props.cursor;
  var thread = useRef(null);
  var lock = useRef(false);
  var cursorWas = useRef(cursor);
  var [hello, setHello] = useState(function () {
    return props.cursor === 0 && !String(props.form.firstname || "").trim();
  });
  var [typing, setTyping] = useState(false);
  var [messages, setMessages] = useState(function () {
    return props.resumed ? replay(props.form, props.files, props.dial, props.cursor) : [];
  });
  var [freshKey, setFreshKey] = useState("");
  var [draft, setDraft] = useState("");
  var [langPick, setLangPick] = useState("");
  var holdPh = useRef("Message");
  var beat = BEATS[cursor] || null;

  useEffect(function () {
    if (hello !== true) return;
    var t = setTimeout(function () { setHello("out"); }, reduced() ? 280 : 2200);
    return function () { clearTimeout(t); };
  }, [hello]);

  useEffect(function () {
    if (hello !== "out") return;
    var t = setTimeout(function () { setHello(false); }, reduced() ? 80 : 420);
    return function () { clearTimeout(t); };
  }, [hello]);

  useEffect(function () {
    if (hello === true) return;
    var alive = true;
    async function play() {
      if (lock.current) return;
      var b = BEATS[cursor];
      if (!b) {
        props.onFinish();
        return;
      }
      if (!beatApplies(b, form)) {
        props.onCursor(nextCursor(cursor, form));
        return;
      }
      if (b.type === "end") {
        props.onFinish();
        return;
      }
      var already = messages.some(function (m) { return m.key === "bot-" + cursor; });
      if (already) {
        setTyping(false);
        return;
      }
      lock.current = true;
      setTyping(true);
      await wait(b.type === "gate" ? 720 : 480);
      if (!alive) return;
      var botKey = "bot-" + cursor;
      setFreshKey(botKey);
      setMessages(function (prev) {
        if (prev.some(function (m) { return m.key === botKey; })) return prev;
        return prev.concat([{
          role: "bot",
          title: b.type === "gate" ? b.title : "",
          text: b.text,
          key: botKey
        }]);
      });
      if (b.type === "say") {
        await wait(280);
        if (!alive) return;
        lock.current = false;
        setTyping(true);
        props.onCursor(nextCursor(cursor, form));
        return;
      }
      setTyping(false);
      lock.current = false;
    }
    play();
    return function () { alive = false; lock.current = false; };
  }, [hello, cursor]);

  useEffect(function () {
    var prevCursor = cursorWas.current;
    cursorWas.current = cursor;
    if (cursor >= prevCursor) return;
    setMessages(function (prev) {
      return prev.filter(function (m) {
        var n = beatOfKey(m.key);
        if (isNaN(n)) return true;
        if (n < cursor) return true;
        if (n === cursor && String(m.key).indexOf("bot-") === 0) return true;
        return false;
      });
    });
  }, [cursor]);

  useLayoutEffect(function () {
    var el = thread.current;
    if (!el) return;
    el.scrollTop = el.scrollHeight;
  }, [messages, typing, cursor]);

  useEffect(function () {
    function pin() {
      var vv = window.visualViewport;
      if (vv) {
        document.documentElement.style.setProperty("--vv-h", Math.round(vv.height) + "px");
      }
      var el = thread.current;
      if (el) el.scrollTop = el.scrollHeight;
    }
    pin();
    window.addEventListener("resize", pin);
    if (window.visualViewport) {
      window.visualViewport.addEventListener("resize", pin);
      window.visualViewport.addEventListener("scroll", pin);
    }
    return function () {
      window.removeEventListener("resize", pin);
      if (window.visualViewport) {
        window.visualViewport.removeEventListener("resize", pin);
        window.visualViewport.removeEventListener("scroll", pin);
      }
      document.documentElement.style.removeProperty("--vv-h");
    };
  }, []);

  function pushMe(text, iso) {
    var key = "me-" + cursor;
    setFreshKey(key);
    setMessages(function (prev) {
      if (prev.some(function (m) { return m.key === key; })) return prev;
      return prev.concat([{ role: "me", text: text, iso: iso || "", key: key }]);
    });
  }

  function goNext(updated) {
    setTyping(true);
    var nxt = nextCursor(cursor, updated || form);
    props.onCursor(nxt);
    setDraft("");
    props.onError("");
  }

  function submitAsk(patch, label) {
    var nextForm = Object.assign({}, form, patch || {});
    props.onForm(nextForm);
    var result = validateBeat(beat, nextForm, files, dial, props.nat, props.res);
    var msg = typeof result === "string" ? result : result && result.error;
    if (msg === "age-gate") {
      props.onAgeGate();
      return;
    }
    if (msg) {
      props.onError(msg);
      return;
    }
    var iso = (patch && (patch.nationalityIso || patch.countryIso)) || "";
    pushMe(label || userLabel(beat, nextForm, files, dial), iso);
    goNext(nextForm);
  }

  function skip() {
    if (beat && beat.input === "langs" && String(form.languages || "").trim()) {
      submitAsk(null, form.languages);
      return;
    }
    pushMe("Je passe");
    goNext(form);
  }

  function answerChoice(opt) {
    var patch = {};
    patch[beat.field] = opt.value;
    if (beat.field === "has_job" && opt.value !== "oui") patch.job_now = "";
    if (beat.field === "follow_sop" && opt.value !== "oui") patch.va_sops = "";
    if (beat.field === "night_work" && opt.value !== "oui") patch.night_detail = "";
    if (beat.field === "sale_option") {
      if (opt.value !== "pack") patch.sale_tiers = "";
      if (opt.value !== "oneshot") patch.sale_oneshot = "";
    }
    if (beat.field === "computer" && opt.value !== "portable" && opt.value !== "both") patch.battery = "";
    if (beat.field === "outage_freq" && opt.value === "never") {
      patch.outage_len = "";
      patch.outage_work = "";
    }
    submitAsk(patch, opt.label);
  }

  function answerGate(yes) {
    var patch = {};
    patch["__gate_" + beat.id] = yes ? "oui" : "non";
    props.onForm(Object.assign({}, form, patch));
    pushMe(yes ? "Oui" : "Non");
    if (!yes) {
      setMessages(function (prev) {
        var key = "soft-" + cursor;
        if (prev.some(function (m) { return m.key === key; })) return prev;
        return prev.concat([{ role: "bot", text: "Ok. Une question à la fois.", key: key }]);
      });
    }
    goNext(form);
  }

  function sendText(e) {
    if (e) e.preventDefault();
    if (!beat || beat.type !== "ask") return;
    if (beat.input === "phone") {
      submitAsk(null, userLabel(beat, form, files, dial));
      return;
    }
    if (beat.input === "salary") {
      submitAsk(null, userLabel(beat, form, files, dial));
      return;
    }
    if (beat.input === "country") {
      var typed = String(draft || form[beat.countryKey] || "").trim();
      var found = matchCountry(COUNTRIES, typed);
      if (!found) {
        props.onError("Tape et choisis le pays dans la liste.");
        return;
      }
      var isoKey = beat.countryKey === "nationality" ? "nationalityIso" : "countryIso";
      var countryPatch = {};
      countryPatch[beat.countryKey] = found.name;
      countryPatch[isoKey] = found.iso;
      if (beat.countryKey === "nationality") props.setNat(found);
      else props.setRes(found);
      submitAsk(countryPatch, found.name);
      return;
    }
    if (beat.input === "drop" || beat.input === "docs" || beat.input === "chips" || beat.input === "langs") {
      submitAsk(null, userLabel(beat, form, files, dial));
      return;
    }
    var patch = {};
    patch[beat.field] = draft;
    submitAsk(patch, String(draft).trim() || (beat.optional ? "Je passe" : ""));
  }

  function bar(inner, extra) {
    return (
      <form
        className="wa-bar"
        onSubmit={sendText}
        onKeyDown={function (e) {
          if (e.key !== "Enter") return;
          if (e.shiftKey) return;
          if (beat && beat.input === "textarea") {
            e.preventDefault();
            sendText(e);
          }
        }}
      >
        {beat && beat.optional ? <button type="button" className="wa-skip" onClick={skip}>Passer</button> : null}
        <div className="wa-field">{inner}</div>
        {extra}
        <SendBtn onSend={sendText} />
      </form>
    );
  }

  function holdBar() {
    return (
      <form className="wa-bar is-wait" aria-hidden="true" onSubmit={function (e) { e.preventDefault(); }}>
        <div className="wa-field">
          <input disabled tabIndex={-1} placeholder={holdPh.current} value="" readOnly />
        </div>
        <button type="button" className="wa-send" disabled tabIndex={-1} aria-hidden="true">
          <svg viewBox="0 0 24 24"><path d="M2.01 21 23 12 2.01 3 2 10l15 2-15 2z" /></svg>
        </button>
      </form>
    );
  }

  function composer() {
    if (hello === true) return null;
    if (typing || !beat || beat.type === "say" || beat.type === "end") return holdBar();
    if (beat.input === "country") holdPh.current = "Tape un pays";
    else if (beat.input === "phone") holdPh.current = dial.min === 9 ? "6XX XXX XXX" : "Numéro local";
    else if (beat.placeholder) holdPh.current = beat.placeholder;
    else if (beat.input === "text" || beat.input === "textarea" || beat.input === "number") holdPh.current = "Message";
    if (beat.type === "gate") {
      return (
        <div className="chat-choices is-mid">
          <button type="button" className="chat-pill" onClick={function () { answerGate(false); }}>Non</button>
          <button type="button" className="chat-pill is-yes" onClick={function () { answerGate(true); }}>Oui</button>
        </div>
      );
    }
    if (beat.input === "choice") {
      var short = beat.options.every(function (o) { return String(o.label).length <= 14; });
      var mid = beat.options.length <= 2 && short;
      return (
        <div className={"chat-choices" + (mid ? " is-mid" : " is-stack")}>
          {beat.options.map(function (opt) {
            var yes = short && (opt.value === "oui" || opt.value.indexOf("oui") === 0);
            return (
              <button
                type="button"
                className={(mid ? "chat-pill" : "chat-choice") + (yes ? " is-yes" : "")}
                key={opt.value}
                onClick={function () { answerChoice(opt); }}
              >{opt.label}</button>
            );
          })}
        </div>
      );
    }
    if (beat.input === "langs") {
      var scores = form.lang_scores || {};
      return (
        <div>
          <div className="chat-langs">
            {LANGS.map(function (it) {
              var scored = scores[it[0]];
              return (
                <button
                  type="button"
                  key={it[0]}
                  className={"chat-pill" + (langPick === it[0] ? " is-yes" : scored ? " is-on" : "")}
                  onClick={function () { setLangPick(it[0]); props.onError(""); }}
                >
                  {it[1]}{scored ? " · " + scored + "/10" : ""}
                </button>
              );
            })}
          </div>
          <p className="doc-photo-copy">{langPick ? "Niveau de 1 à 10" : "Choisis une langue, puis 1 à 10."}</p>
          <div className="scale chat-scale">
            {["1","2","3","4","5","6","7","8","9","10"].map(function (n) {
              var active = langPick && scores[langPick] === n;
              return (
                <button
                  type="button"
                  key={n}
                  className={active ? "is-on" : ""}
                  onClick={function () {
                    if (!langPick) {
                      props.onError("Choisis d’abord une langue.");
                      return;
                    }
                    var next = Object.assign({}, scores);
                    next[langPick] = n;
                    props.onForm(Object.assign({}, form, { lang_scores: next, languages: formatLangs(next) }));
                    setLangPick("");
                    props.onError("");
                  }}
                ><span>{n}</span></button>
              );
            })}
          </div>
          <button type="button" className="chat-choice is-yes" onClick={function () { sendText(); }}>
            {String(form.languages || "").trim() ? "C’est bon" : "Aucun, je passe"}
          </button>
        </div>
      );
    }
    if (beat.input === "scale") {
      return (
        <div className="scale chat-scale">
          {["1","2","3","4","5","6","7","8","9","10"].map(function (n) {
            return (
              <button type="button" key={n} onClick={function () { answerChoice({ value: n, label: n + "/10" }); }}><span>{n}</span></button>
            );
          })}
        </div>
      );
    }
    if (beat.input === "shifts") {
      return (
        <fieldset className="shift-grid">
          {SHIFTS.map(function (s) {
            return (
              <button type="button" className="shift-card" key={s.value} onClick={function () { answerChoice({ value: s.value, label: s.title + " · " + s.hours }); }}>
                <img src={s.src} alt="" width="450" height="600" decoding="async" />
                <span className="shift-veil" aria-hidden="true" />
                <span className="shift-copy"><strong>{s.title}</strong><small>{s.hours}</small></span>
              </button>
            );
          })}
        </fieldset>
      );
    }
    if (beat.input === "chips") {
      var list = form[beat.field] || [];
      return (
        <div>
          <div className="chat-langs">
            {beat.items.map(function (it) {
              var on = list.includes(it[0]);
              return (
                <button
                  type="button"
                  key={it[0]}
                  className={"chat-pill" + (on ? " is-yes" : "")}
                  onClick={function () {
                    var next = on ? list.filter(function (x) { return x !== it[0]; }) : list.concat(it[0]);
                    var patch = {};
                    patch[beat.field] = next;
                    props.onForm(Object.assign({}, form, patch));
                  }}
                >{it[1]}</button>
              );
            })}
          </div>
          <button type="button" className="chat-choice is-yes" onClick={function () { sendText(); }}>
            {list.length ? "C’est bon" : (beat.optional ? "Aucun, je passe" : "C’est bon")}
          </button>
        </div>
      );
    }
    if (beat.input === "country") {
      var q = fold(draft).trim();
      var hits = q ? filterCountries(COUNTRIES, draft).slice(0, 16) : [];
      return (
        <div>
          {hits.length ? (
            <div className="chat-suggest">
              {hits.map(function (c) {
                return (
                  <button
                    type="button"
                    className="chat-suggest-item"
                    key={c.iso}
                    onClick={function () {
                      var isoKey = beat.countryKey === "nationality" ? "nationalityIso" : "countryIso";
                      var patch = {};
                      patch[beat.countryKey] = c.name;
                      patch[isoKey] = c.iso;
                      if (beat.countryKey === "nationality") props.setNat(c);
                      else props.setRes(c);
                      submitAsk(patch, c.name);
                    }}
                  >
                    <Flag iso={c.iso} />
                    <span>{c.name}</span>
                  </button>
                );
              })}
            </div>
          ) : q ? <p className="chat-suggest-empty">Aucun pays</p> : null}
          {bar(
            <input
              id={beat.countryKey}
              type="text"
              inputMode="text"
              autoComplete="off"
              autoCorrect="off"
              autoCapitalize="none"
              spellCheck={false}
              data-lpignore="true"
              data-1p-ignore="true"
              placeholder="Tape un pays"
              value={draft}
              onChange={function (e) { setDraft(e.target.value); props.onError(""); }}
            />
          )}
        </div>
      );
    }
    if (beat.input === "phone") {
      return bar(
        <div className="phone-row">
          <DialPicker country={dial} onPick={props.setDial} />
          <input
            id="whatsapp"
            type="tel"
            inputMode="numeric"
            autoComplete="off"
            placeholder={dial.min === 9 ? "6XX XXX XXX" : "Numéro local"}
            maxLength={dial.max + (dial.keepZero ? 0 : 1)}
            value={form.whatsapp}
            onChange={function (e) { props.onForm(Object.assign({}, form, { whatsapp: digits(e.target.value) })); }}
          />
        </div>
      );
    }
    if (beat.input === "salary") {
      return bar(
        <div className="input-row">
          <input id="salary" type="number" min="1" step="1" inputMode="numeric" placeholder={beat.placeholder} value={form.salary} onChange={function (e) { props.onForm(Object.assign({}, form, { salary: e.target.value })); }} />
          <select aria-label="Devise" value={form.currency} onChange={function (e) { props.onForm(Object.assign({}, form, { currency: e.target.value })); }}>
            <option>FCFA</option>
            <option>EUR</option>
            <option>USD</option>
          </select>
        </div>
      );
    }
    if (beat.input === "drop") {
      var packed = files[beat.file];
      var hasFile = Array.isArray(packed) ? packed.length > 0 : !!packed;
      return (
        <div>
          <Dropzone
            optional={!!beat.optional}
            id={beat.id}
            title={hasFile ? "Ta capture est là." : "Une photo nette suffit."}
            meta={beat.optional ? "Galerie ou appareil photo · facultatif" : "Galerie ou appareil photo"}
            accept={beat.accept || "image/*"}
            maxMb={10}
            multiple={!!beat.multiple}
            files={files[beat.file]}
            onFiles={function (f, err) {
              if (err) props.onError(err);
              else { props.onFiles(beat.file, f); props.onError(""); }
            }}
          />
          {hasFile ? (
            <button type="button" className="chat-choice is-yes" onClick={function () { sendText(); }}>Envoyer la capture</button>
          ) : beat.optional ? (
            <button type="button" className="chat-choice" onClick={skip}>Passer</button>
          ) : null}
        </div>
      );
    }
    if (beat.input === "docs") {
      var kinds = [["passeport", "Passeport"], ["cni", "CNI"], ["permis", "Permis"]];
      var picked = (form.docs || [])[0] || "";
      var pickedLabel = (kinds.find(function (d) { return d[0] === picked; }) || [])[1] || "";
      return (
        <div>
          {!picked ? (
            <div className="doc-list">
              {kinds.map(function (doc) {
                return (
                  <button
                    type="button"
                    className="doc-card"
                    data-doc={doc[0]}
                    key={doc[0]}
                    onClick={function () {
                      ["passeport", "cni", "permis"].forEach(function (k) {
                        if (k !== doc[0]) props.onFiles(k, null);
                      });
                      props.onForm(Object.assign({}, form, { docs: [doc[0]] }));
                    }}
                  >
                    <span className="doc-ico" aria-hidden="true" />
                    <span className="doc-text"><strong>{doc[1]}</strong></span>
                  </button>
                );
              })}
            </div>
          ) : (
            <div className="doc-picked">
              <div className="doc-picked-bar">
                <p className="doc-picked-name">{pickedLabel}</p>
                <button
                  type="button"
                  className="doc-change"
                  onClick={function () {
                    props.onFiles(picked, null);
                    props.onForm(Object.assign({}, form, { docs: [] }));
                  }}
                >
                  Changer de pièce
                </button>
              </div>
              <p className="doc-photo-copy">Ouvre ta galerie, ou prends une photo. En général : recto et verso.</p>
              <Dropzone
                id="doc-photo"
                title="Photo de ta pièce"
                meta="Galerie ou appareil photo · recto et verso"
                accept="image/*"
                maxMb={8}
                multiple
                files={files[picked]}
                onFiles={function (f, err) {
                  if (err) props.onError(err);
                  else { props.onFiles(picked, f); props.onError(""); }
                }}
              />
            </div>
          )}
          {picked && files[picked] && (Array.isArray(files[picked]) ? files[picked].length : true) ? (
            <button type="button" className="chat-choice is-yes" onClick={function () { sendText(); }}>Envoyer la photo</button>
          ) : (
            <button type="button" className="chat-choice" onClick={skip}>Passer</button>
          )}
        </div>
      );
    }

    var isArea = beat.input === "textarea";
    return (
      <div>
        {beat.hint ? <p className="field-note">{beat.hint}</p> : null}
        {bar(
          isArea ? (
            <textarea
              id={beat.field}
              rows={2}
              autoComplete="off"
              autoCorrect="off"
              autoCapitalize="none"
              spellCheck={false}
              placeholder={beat.placeholder || "Message"}
              value={draft}
              onChange={function (e) { setDraft(e.target.value); }}
            />
          ) : (
            <input
              id={beat.field}
              type={beat.input === "number" ? "number" : "text"}
              inputMode={beat.input === "number" ? "numeric" : "text"}
              min={beat.min}
              max={beat.max}
              autoComplete="off"
              autoCorrect="off"
              autoCapitalize="none"
              spellCheck={false}
              placeholder={beat.placeholder || "Message"}
              value={draft}
              onChange={function (e) { setDraft(e.target.value); }}
            />
          )
        )}
      </div>
    );
  }

  return (
    <div className="chat">
      {hello ? (
        <div className={"chat-hello" + (hello === "out" ? " is-out" : "")} role="status">
          <p className="chat-hello-kicker">Mes Jobs en Ligne</p>
          <h1>Bonjour et bienvenue.</h1>
          <p>Ton test va commencer d’ici peu.</p>
        </div>
      ) : null}
      <div className="chat-thread" ref={thread}>
        {messages.map(function (m) {
          return <Bubble key={m.key} role={m.role} title={m.title} text={m.text} iso={m.iso} fresh={m.key === freshKey} />;
        })}
        {typing ? <Typing /> : null}
      </div>
      {props.error ? <p className="form-error chat-error" role="alert">{props.error}</p> : null}
      <div className="chat-dock">
        {composer()}
      </div>
    </div>
  );
}

export function goChatBack(cursor, form) {
  return prevCursor(cursor, form);
}
