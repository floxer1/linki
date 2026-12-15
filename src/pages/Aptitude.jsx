import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { COUNTRIES } from "../data/countries.js";
import { byIso, WA_NUMBER } from "../lib/phone.js";
import { emptyFiles, emptyForm } from "../aptitude/state.js";
import { isInAppBrowser, isTikTokBrowser, loadDraft, saveDraft } from "../aptitude/persist.js";
import { validateStep } from "../aptitude/validate.js";
import { downloadDossierPdf } from "../aptitude/pdf.js";
import { ConfettiSky } from "../aptitude/confetti.jsx";
import { Step1 } from "../aptitude/steps.jsx";
import { AptitudeChat } from "../aptitude/chat.jsx";
import { inferCursor, prevCursor, progressOf } from "../aptitude/script.js";
import "../styles/aptitude.css";

var TOTAL = 12;
var WA_SEND =
  "https://wa.me/" +
  WA_NUMBER +
  "?text=" +
  encodeURIComponent("Bonjour, je vous envoie mon dossier PDF d’aptitude.");
function WebviewHint() {
  var [copied, setCopied] = useState(false);
  if (!isInAppBrowser()) return null;
  var url = typeof window !== "undefined" ? window.location.href : "";

  function copyLink() {
    function done() { setCopied(true); }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(url).then(done, done);
    } else done();
  }

  function openBrowser() {
    if (/android/i.test(navigator.userAgent || "")) {
      window.location.href = "intent://" + url.replace(/^https?:\/\//, "") + "#Intent;scheme=https;end";
      return;
    }
    window.open(url, "_blank", "noopener,noreferrer");
  }

  return (
    <aside className="webview-hint" role="status">
      <p>
        {isTikTokBrowser() ? "TikTok" : "Cette appli"} bloque souvent les photos et le PDF. Ouvre cette page dans Chrome ou Safari.
      </p>
      <div className="hint-actions">
        <button type="button" className="hint-btn" onClick={openBrowser}>Ouvrir dans le navigateur</button>
        <button type="button" className="hint-btn is-ghost" onClick={copyLink}>{copied ? "Lien copié" : "Copier le lien"}</button>
      </div>
      {isTikTokBrowser() ? <p className="hint-tuto">Ou : 3 points en haut à droite → Ouvrir dans le navigateur.</p> : null}
    </aside>
  );
}

export default function Aptitude() {
  var [step, setStep] = useState(1);
  var [cursor, setCursor] = useState(0);
  var [form, setForm] = useState(emptyForm);
  var [files, setFiles] = useState(emptyFiles);
  var [dial, setDial] = useState(function () { return byIso(COUNTRIES, "cm"); });
  var [nat, setNat] = useState(null);
  var [res, setRes] = useState(null);
  var [error, setError] = useState("");
  var [ageGate, setAgeGate] = useState(false);
  var [thanks, setThanks] = useState(false);
  var [pdfBusy, setPdfBusy] = useState(false);
  var [pdfError, setPdfError] = useState("");
  var [pdfDone, setPdfDone] = useState(false);
  var [hydrated, setHydrated] = useState(false);
  var [resumed, setResumed] = useState(false);
  var snap = useRef(null);

  useLayoutEffect(function () {
    document.title = "Attestation d’aptitude — Mes Jobs en Ligne";
    document.body.classList.add("is-aptitude");
    document.body.classList.toggle("is-land", step === 1 && !thanks);
    document.body.classList.toggle("is-chat", step > 1 && !thanks);
    return function () {
      document.body.classList.remove("is-land", "is-chat", "is-aptitude");
    };
  }, [step, thanks]);

  useEffect(function () {
    var alive = true;
    loadDraft().then(function (draft) {
      if (!alive) return;
      if (draft) {
        setForm(draft.form);
        setFiles(draft.files);
        setStep(draft.step);
        setCursor(draft.cursor > 0 ? draft.cursor : (draft.form && draft.form.firstname ? inferCursor(draft.form, draft.files) : 0));
        setThanks(draft.thanks);
        setPdfDone(draft.pdfDone);
        var d = byIso(COUNTRIES, draft.dialIso) || byIso(COUNTRIES, "cm");
        setDial(d);
        var n = byIso(COUNTRIES, draft.form.nationalityIso);
        var r = byIso(COUNTRIES, draft.form.countryIso);
        setNat(n);
        setRes(r);
        if (draft.step > 1 || draft.thanks) setResumed(true);
      }
      setHydrated(true);
    });
    return function () { alive = false; };
  }, []);

  useEffect(function () {
    if (!hydrated || step > 1) return;
    window.scrollTo({ top: 0, behavior: "auto" });
    var panel = document.querySelector(".panel.is-active");
    if (panel) panel.scrollTo({ top: 0, behavior: "auto" });
  }, [step]);

  snap.current = { step: step, cursor: cursor, form: form, files: files, dial: dial, thanks: thanks, pdfDone: pdfDone };

  useEffect(function () {
    if (!hydrated) return;
    var t = setTimeout(function () { saveDraft(snap.current); }, 320);
    function flush() { saveDraft(snap.current); }
    function onHide() {
      if (document.visibilityState === "hidden") flush();
    }
    window.addEventListener("pagehide", flush);
    document.addEventListener("visibilitychange", onHide);
    return function () {
      clearTimeout(t);
      window.removeEventListener("pagehide", flush);
      document.removeEventListener("visibilitychange", onHide);
    };
  }, [hydrated, step, cursor, form, files, dial, thanks, pdfDone]);

  function putFile(key, value) {
    setFiles(function (prev) {
      var next = { ...prev };
      next[key] = value;
      return next;
    });
    setError("");
  }

  function go(n) {
    setError("");
    setStep(Math.max(1, Math.min(TOTAL, n)));
    if (n <= 1) setCursor(0);
  }

  function backChat() {
    setError("");
    if (cursor <= 0) {
      go(1);
      return;
    }
    setCursor(prevCursor(cursor, form));
  }

  function next() {
    var result = validateStep(step, form, files, dial, nat, res);
    var msg = typeof result === "string" ? result : result && result.error;
    if (msg === "age-gate") {
      setAgeGate(true);
      return;
    }
    if (msg) {
      setError(msg);
      var id = result && result.focus;
      if (id) {
        requestAnimationFrame(function () {
          var el = document.getElementById(id);
          if (!el) return;
          el.scrollIntoView({ behavior: "smooth", block: "center" });
          if (el.focus) el.focus({ preventScroll: true });
        });
      }
      return;
    }
    setCursor(0);
    go(step + 1);
  }

  function submit(e) {
    e.preventDefault();
    var result = validateStep(step, form, files, dial, nat, res);
    var msg = typeof result === "string" ? result : result && result.error;
    if (msg) {
      setError(msg);
      var sid = result && result.focus;
      if (sid) {
        requestAnimationFrame(function () {
          var el = document.getElementById(sid);
          if (!el) return;
          el.scrollIntoView({ behavior: "smooth", block: "center" });
          if (el.focus) el.focus({ preventScroll: true });
        });
      }
      return;
    }
    setThanks(true);
  }

  async function savePdf() {
    if (pdfBusy) return;
    setPdfError("");
    setPdfBusy(true);
    try {
      await downloadDossierPdf(form, files, dial);
      setPdfDone(true);
    } catch (err) {
      setPdfError("Le PDF n’a pas pu être créé. Réessaie.");
    }
    setPdfBusy(false);
  }

  return (
    <>
      <div className="ambient" aria-hidden="true">
        <div className="glow glow-a" />
        <div className="glow glow-b" />
      </div>
      <header className="topbar">
        {step === 1 ? (
          <Link className="back" to="/">← Retour</Link>
        ) : (
          <button type="button" className="back" onClick={backChat}>← Retour</button>
        )}
        <p className="brand">Mes Jobs en Ligne</p>
        <div className="progress" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={step === 1 ? 8 : progressOf(cursor)} aria-label="Progression">
          <span className="progress-fill" style={{ width: (step === 1 ? 8 : progressOf(cursor)) + "%" }} />
        </div>
        <p className="step-count">{step === 1 ? "Accueil" : "Test"}</p>
      </header>
      <WebviewHint />
      <main className="shell">
        {step === 1 ? (
          <form id="aptitude-form" noValidate onSubmit={submit}>
            <Step1 form={form} onForm={setForm} onStart={next} error={error} />
          </form>
        ) : (
          <AptitudeChat
            form={form}
            onForm={setForm}
            files={files}
            onFiles={putFile}
            dial={dial}
            setDial={setDial}
            nat={nat}
            res={res}
            setNat={setNat}
            setRes={setRes}
            cursor={cursor}
            onCursor={setCursor}
            onError={setError}
            error={error}
            resumed={resumed}
            onAgeGate={function () { setAgeGate(true); }}
            onFinish={function () { setThanks(true); }}
          />
        )}
      </main>

      {ageGate ? (
        <div className="gate">
          <p className="gate-mark">18+</p>
          <span className="gate-bar" aria-hidden="true" />
          <h2>Tu n’es pas éligible</h2>
          <p className="gate-copy">Ce travail est réservé aux personnes majeures. Tu dois avoir <strong>plus de 18 ans</strong>.</p>
          <button type="button" className="btn btn-ghost" onClick={function () { setAgeGate(false); var el = document.getElementById("age"); if (el) { el.focus(); el.select(); } }}>Modifier l’âge</button>
        </div>
      ) : null}

      {thanks ? (
        <div className="gate thanks">
          <ConfettiSky active />
          <div className="thanks-card">
            <span className="gate-bar" aria-hidden="true" />
            <h2>Félicitations.</h2>
            <p className="gate-copy">Tu as répondu à toutes les questions.</p>
            <p className="gate-copy">Télécharge le PDF, puis envoie-le-nous pour continuer. On a besoin de tes réponses pour valider ta candidature.</p>
            <div className={pdfDone ? "thanks-cta" : "thanks-cta land-start-pulse"}>
              <button type="button" className="land-start" disabled={pdfBusy} onClick={savePdf}>
                <span>{pdfBusy ? "Préparation du PDF…" : pdfDone ? "Télécharger à nouveau" : "Télécharger mon dossier PDF"}</span>
              </button>
            </div>
            {pdfError ? <p className="thanks-err" role="alert">{pdfError}</p> : null}
            <div className={"thanks-send-row" + (pdfDone ? " land-start-pulse" : "")}>
              <a className="land-start" href={WA_SEND} target="_blank" rel="noopener noreferrer">
                <span>Envoyer sur WhatsApp</span>
              </a>
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}
