import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { COUNTRIES } from "../data/countries.js";
import { byIso, WA_NUMBER } from "../lib/phone.js";
import { emptyFiles, emptyForm } from "../aptitude/state.js";
import { isInAppBrowser, isTikTokBrowser, loadDraft, saveDraft } from "../aptitude/persist.js";
import { validateStep } from "../aptitude/validate.js";
import { downloadDossierPdf } from "../aptitude/pdf.js";
import { ConfettiSky } from "../aptitude/confetti.jsx";
import {
  Step1, Step2, Step3, Step4, Step5, Step6,
  Step7, Step8, Step9, Step10, Step11, Step12
} from "../aptitude/steps.jsx";
import "../styles/aptitude.css";

var TOTAL = 12;
var WA_SEND =
  "https://wa.me/" +
  WA_NUMBER +
  "?text=" +
  encodeURIComponent("Bonjour, je vous envoie mon dossier PDF d’aptitude.");
var TG_SEND = "https://t.me/+V1sK05H9JjZkZjc0";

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
  var [filesLost, setFilesLost] = useState(false);
  var snap = useRef(null);

  useLayoutEffect(function () {
    document.title = "Attestation d’aptitude — Mes Jobs en Ligne";
    document.body.classList.add("is-aptitude");
    document.body.classList.toggle("is-land", step === 1 && !thanks);
    return function () {
      document.body.classList.remove("is-land", "is-aptitude");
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
        setThanks(draft.thanks);
        setPdfDone(draft.pdfDone);
        var d = byIso(COUNTRIES, draft.dialIso) || byIso(COUNTRIES, "cm");
        setDial(d);
        var n = byIso(COUNTRIES, draft.form.nationalityIso);
        var r = byIso(COUNTRIES, draft.form.countryIso);
        setNat(n);
        setRes(r);
        var restoredFiles = !!(draft.files.passeport || draft.files.cni || draft.files.permis || draft.files.speedtest || draft.files.typing || draft.files.french || (draft.files.proofs && draft.files.proofs.length) || (draft.files.langcerts && draft.files.langcerts.length));
        if (draft.hadFiles && !restoredFiles) setFilesLost(true);
        if (draft.step > 1 || draft.thanks) setResumed(true);
      }
      setHydrated(true);
    });
    return function () { alive = false; };
  }, []);

  useEffect(function () {
    if (!hydrated) return;
    window.scrollTo({ top: 0, behavior: "smooth" });
    var panel = document.querySelector(".panel.is-active");
    if (panel) panel.scrollTo({ top: 0, behavior: "smooth" });
  }, [step]);

  snap.current = { step: step, form: form, files: files, dial: dial, thanks: thanks, pdfDone: pdfDone };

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
  }, [hydrated, step, form, files, dial, thanks, pdfDone]);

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
          <button type="button" className="back" onClick={function () { go(step - 1); }}>← Retour</button>
        )}
        <p className="brand">Mes Jobs en Ligne</p>
        <div className="progress" role="progressbar" aria-valuemin={1} aria-valuemax={TOTAL} aria-valuenow={step} aria-label="Progression">
          <span className="progress-fill" style={{ width: (step / TOTAL) * 100 + "%" }} />
        </div>
        <p className="step-count">{step} / {TOTAL}</p>
      </header>
      <WebviewHint />
      {resumed && !thanks ? (
        <p className={"draft-note" + (filesLost ? " is-warn" : "")} role="status">
          {filesLost
            ? "On a repris tes réponses. Re-importe tes captures, elles n’ont pas survécu."
            : "On a repris ton dossier. Tes réponses et tes captures sont encore là."}
        </p>
      ) : null}
      <main className="shell">
        <form id="aptitude-form" noValidate onSubmit={submit}>
          {step === 1 ? <Step1 form={form} onForm={setForm} onStart={next} error={error} /> : null}
          {step === 2 ? (
            <Step2
              form={form}
              onForm={setForm}
              dial={dial}
              setDial={setDial}
              setNat={setNat}
              setRes={setRes}
              files={files}
              onFiles={putFile}
              onError={setError}
            />
          ) : null}
          {step === 3 ? <Step3 form={form} onForm={setForm} files={files} onFiles={putFile} onError={setError} /> : null}
          {step === 4 ? (
            <Step4
              form={form}
              onForm={setForm}
              files={files}
              onFiles={putFile}
              onError={setError}
              onSkip={function () { setTimeout(function () { go(5); }, 0); }}
            />
          ) : null}
          {step === 5 ? <Step5 form={form} onForm={setForm} /> : null}
          {step === 6 ? <Step6 form={form} onForm={setForm} /> : null}
          {step === 7 ? <Step7 form={form} onForm={setForm} /> : null}
          {step === 8 ? <Step8 form={form} onForm={setForm} /> : null}
          {step === 9 ? <Step9 form={form} onForm={setForm} /> : null}
          {step === 10 ? <Step10 form={form} onForm={setForm} /> : null}
          {step === 11 ? <Step11 form={form} onForm={setForm} files={files} onFiles={putFile} onError={setError} /> : null}
          {step === 12 ? <Step12 form={form} onForm={setForm} files={files} dial={dial} /> : null}

          {step === 1 ? null : (
            <div className="dock">
              {error ? <p className="form-error" role="alert">{error}</p> : <p className="form-error" hidden />}
              <div className="nav">
                <button type="button" className="btn btn-ghost" onClick={function () { go(step - 1); }}>Retour</button>
                {step < TOTAL ? (
                  <button type="button" className="btn btn-primary" onClick={next}>Continuer</button>
                ) : (
                  <button type="submit" className="btn btn-primary">Valider ma candidature</button>
                )}
              </div>
            </div>
          )}
        </form>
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
            <h2>Ton dossier est prêt.</h2>
            <p className="gate-copy">Télécharge le PDF, puis <strong>envoie-le-nous</strong> pour continuer. On a besoin de tes réponses et de tes captures.</p>
            <p className="gate-copy">Sans ce fichier, ta candidature s’arrête ici.</p>
            <div className={pdfDone ? "thanks-cta" : "thanks-cta land-start-pulse"}>
              <button type="button" className="land-start" disabled={pdfBusy} onClick={savePdf}>
                <span>{pdfBusy ? "Préparation du PDF…" : pdfDone ? "Télécharger à nouveau" : "Télécharger mon dossier PDF"}</span>
              </button>
            </div>
            {pdfError ? <p className="thanks-err" role="alert">{pdfError}</p> : null}
            {pdfDone ? (
              <div className="thanks-send-row">
                <p className="gate-copy thanks-send">PDF téléchargé. Envoie-le maintenant — joins le fichier dans la conversation.</p>
                <div className="land-start-pulse">
                  <a className="land-start" href={WA_SEND} target="_blank" rel="noopener noreferrer">
                    <span>Envoyer sur WhatsApp</span>
                  </a>
                </div>
                <a className="land-start" href={TG_SEND} target="_blank" rel="noopener noreferrer">
                  <span>Envoyer sur Telegram</span>
                </a>
              </div>
            ) : (
              <p className="gate-copy thanks-send">Ensuite : WhatsApp ou Telegram, avec le PDF joint.</p>
            )}
          </div>
        </div>
      ) : null}
    </>
  );
}
