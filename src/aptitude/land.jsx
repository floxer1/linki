import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Link } from "react-router-dom";
import { ChoiceSet } from "./ui.jsx";
import { COUNTRIES } from "../data/countries.js";

function reduced() {
  return typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function useInView(once) {
  var ref = useRef(null);
  var [on, setOn] = useState(false);
  useEffect(function () {
    var el = ref.current;
    if (!el) return;
    if (reduced()) {
      setOn(true);
      return;
    }
    var io = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          setOn(true);
          if (once !== false) io.disconnect();
        });
      },
      { threshold: 0.01, rootMargin: "80px 0px 80px 0px" }
    );
    io.observe(el);
    return function () { io.disconnect(); };
  }, [once]);
  return [ref, on];
}

function Reveal({ as, className, children, delay }) {
  var Tag = as || "div";
  var pair = useInView(true);
  var ref = pair[0];
  var on = pair[1];
  return (
    <Tag
      ref={ref}
      className={"land-reveal" + (on ? " is-in" : "") + (className ? " " + className : "")}
      style={delay ? { transitionDelay: delay } : undefined}
    >
      {children}
    </Tag>
  );
}

function WordLine({ text }) {
  var pair = useInView(true);
  var ref = pair[0];
  var on = pair[1];
  var words = text.split(" ");
  return (
    <p ref={ref} className={"land-line" + (on ? " is-in" : "")}>
      {words.map(function (w, i) {
        return (
          <span key={i} style={{ transitionDelay: on ? i * 55 + "ms" : "0ms" }}>
            {w}{i < words.length - 1 ? " " : ""}
          </span>
        );
      })}
    </p>
  );
}

function GainPulse() {
  var pair = useInView(true);
  var ref = pair[0];
  var on = pair[1];
  var [hi, setHi] = useState(false);
  useEffect(function () {
    if (!on || reduced()) return;
    var t = setInterval(function () {
      setHi(function (v) { return !v; });
    }, 2800);
    return function () { clearInterval(t); };
  }, [on]);
  return (
    <article ref={ref} className={"land-gain" + (on ? " is-in" : "")}>
      <img src="/assets/land/money.jpg" alt="" width="800" height="600" />
      <div className="land-gain-veil" aria-hidden="true" />
      <div className="land-gain-copy">
        <p className="land-gain-kicker">5 000 $ générés</p>
        <p className="land-gain-sum">
          <span className={"land-gain-n" + (hi ? " is-hi" : "")} aria-hidden="true">
            <b>500 $</b>
            <b>750 $</b>
          </span>
          <span className="sr-only">500 à 750 dollars pour toi</span>
        </p>
        <p className="land-gain-note">
          <span className={"land-gain-pct" + (hi ? " is-hi" : "")}>{hi ? "15 %" : "10 %"}</span>
          {" "}pour toi. Pas de plafond.
        </p>
      </div>
    </article>
  );
}

var PERKS = [
  { title: "100 % en ligne", sub: "Tu travailles de chez toi.", icon: "home" },
  { title: "Pas de diplôme", sub: "Le sérieux suffit.", icon: "file" },
  { title: "Débutant accepté", sub: "Si ton dossier est sérieux.", icon: "user" },
  { title: "Payé où tu es", sub: "Mobile Money, TapTap Send, crypto, virement.", icon: "wallet" }
];

function PerkIcon({ name }) {
  return (
    <svg className="land-perk-ico" viewBox="0 0 24 24" fill="none" aria-hidden="true" focusable="false">
      {name === "home" ? (
        <path stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" strokeLinecap="round" d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z" />
      ) : null}
      {name === "file" ? (
        <>
          <circle cx="12" cy="12" r="8.2" stroke="currentColor" strokeWidth="1.6" />
          <path stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" d="m8.2 8.2 7.6 7.6" />
        </>
      ) : null}
      {name === "user" ? (
        <>
          <circle cx="12" cy="8" r="3.4" stroke="currentColor" strokeWidth="1.6" />
          <path stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" strokeLinecap="round" d="M5 20c.6-3.2 3.4-5 7-5s6.4 1.8 7 5" />
        </>
      ) : null}
      {name === "wallet" ? (
        <>
          <rect x="3" y="7" width="18" height="12" rx="2" stroke="currentColor" strokeWidth="1.6" />
          <path stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" strokeLinecap="round" d="M3 7V5.5A1.5 1.5 0 0 1 4.5 4H19" />
          <circle cx="16.5" cy="13" r="1.1" fill="currentColor" />
        </>
      ) : null}
    </svg>
  );
}

var STEPS = [
  {
    n: "01",
    title: "Tu passes le test.",
    body: "11 étapes, environ 10 minutes : identité, expérience, shift, mises en situation, setup. Prépare trois captures : test de français, test de frappe, test de connexion. À la fin, tu télécharges ton dossier PDF et tu nous l’envoies pour continuer."
  },
  {
    n: "02",
    title: "On étudie ton dossier.",
    body: "Réponse sous 24 h si le dossier est complet et cohérent."
  },
  {
    n: "03",
    title: "Si tu es pris(e), tu démarres.",
    body: "Accompagnement au début : méthodes, process. Puis ton premier shift."
  }
];

var PROOFS = [
  { src: "/assets/proofs/classement.jpg", who: "Will · Joe", note: "12 811 $ et 1 926 $ au classement." },
  { src: "/assets/proofs/vidal-semaine.jpg", who: "Vidal", note: "46 532 FCFA en une semaine." },
  { src: "/assets/proofs/orange-210k.jpg", who: "Orange Money", note: "210 202 FCFA reçus." },
  { src: "/assets/proofs/premier-581.jpg", who: "Premier shift", note: "581 € de ventes brutes." },
  { src: "/assets/proofs/vidal-600.jpg", who: "Vidal", note: "Plus de 600 $ sur un shift du soir." },
  { src: "/assets/proofs/vidal-100.jpg", who: "Vidal", note: "100 $ sur un shift." },
  { src: "/assets/proofs/nation-700.jpg", who: "Nation", note: "Presque 700 €, shift 6h–13h." },
  { src: "/assets/proofs/maxime-1k.jpg", who: "Maxime", note: "Plus de 1 000 $ sur un shift, 1h–7h." },
  { src: "/assets/proofs/diabate-199k.jpg", who: "Diabaté", note: "199 009 FCFA." },
  { src: "/assets/proofs/usdt-501.jpg", who: "Daish", note: "501 USDT envoyés en 15 jours." },
  { src: "/assets/proofs/bihebdo-232k.jpg", who: "Toutes les deux semaines", note: "232 000 FCFA · 231 977 F sur Binance." },
  { src: "/assets/proofs/assistante-15.jpg", who: "L’assistante gère le compte", note: "15 % du CA, payé le lundi en USDT." },
  { src: "/assets/proofs/orange-103k.jpg", who: "Orange Money", note: "103 170 FCFA." },
  { src: "/assets/proofs/client-2000.jpg", who: "Premier client", note: "2 000 € / mois · 1 000 € virés." },
  { src: "/assets/proofs/binance-79658.jpg", who: "2 semaines", note: "79 658 F reçus." },
  { src: "/assets/proofs/usdt-150.jpg", who: "1 semaine", note: "150 $ retirés en USDT." },
  { src: "/assets/proofs/premier-20usdt.jpg", who: "Premier paiement", note: "20 USDT. Le début." },
  { src: "/assets/proofs/outils-cameroun.jpg", who: "Cameroun", note: "Les outils d’abord. Ensuite on mange." },
  { src: "/assets/proofs/semaine-79088.jpg", who: "La semaine dernière", note: "79 088 FCFA." },
  { src: "/assets/proofs/million-2sem.jpg", who: "2 semaines", note: "Plus d’1 million de FCFA générés." },
  { src: "/assets/proofs/usdt-232k.jpg", who: "Vente USDT", note: "232 000 F · 400 USDT." },
  { src: "/assets/proofs/moov-100k.jpg", who: "2 semaines", note: "100 828 FCFA reçus." },
  { src: "/assets/proofs/va-50k.jpg", who: "En tant que VA", note: "50 000 FCFA en un mois." },
  { src: "/assets/proofs/va-89407.jpg", who: "1er mois en tant que VA", note: "89 407 FCFA en 30 jours, depuis la France." }
];

function ProofShot({ src, who, note, onOpen }) {
  var pair = useInView(true);
  var ref = pair[0];
  var on = pair[1];
  return (
    <figure ref={ref} className="land-shot">
      {on ? (
        <img src={src} alt="" loading="lazy" decoding="async" />
      ) : (
        <span className="land-shot-ph" aria-hidden="true" />
      )}
      <figcaption>
        <strong>{note}</strong>
        <span>{who}</span>
      </figcaption>
      <button type="button" className="land-shot-hit" onClick={onOpen}>
        <span className="sr-only">Agrandir : {note}</span>
      </button>
    </figure>
  );
}

function ProofZoom({ items, index, onClose, onGo }) {
  var closeRef = useRef(null);
  var last = useRef(null);
  var item = items[index];
  useEffect(function () {
    last.current = document.activeElement;
    var prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    if (closeRef.current) closeRef.current.focus();
    function onKey(e) {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowLeft") onGo(-1);
      if (e.key === "ArrowRight") onGo(1);
    }
    document.addEventListener("keydown", onKey);
    return function () {
      document.body.style.overflow = prev;
      document.removeEventListener("keydown", onKey);
      if (last.current && last.current.focus) last.current.focus();
    };
  }, [index]);
  if (!item) return null;
  return createPortal(
    <div className="proof-zoom" role="dialog" aria-modal="true" aria-labelledby="proof-zoom-title" onClick={onClose}>
      <button ref={closeRef} type="button" className="proof-zoom-close" aria-label="Fermer" onClick={onClose}>
        ×
      </button>
      {index > 0 ? (
        <button
          type="button"
          className="proof-zoom-nav is-prev"
          aria-label="Précédent"
          onClick={function (e) { e.stopPropagation(); onGo(-1); }}
        >
          ‹
        </button>
      ) : null}
      {index < items.length - 1 ? (
        <button
          type="button"
          className="proof-zoom-nav is-next"
          aria-label="Suivant"
          onClick={function (e) { e.stopPropagation(); onGo(1); }}
        >
          ›
        </button>
      ) : null}
      <img
        src={item.src}
        alt={item.who + " — " + item.note}
        onClick={function (e) { e.stopPropagation(); }}
      />
      <p id="proof-zoom-title">
        <strong>{item.note}</strong>
        <span>{item.who}</span>
      </p>
    </div>,
    document.body
  );
}

function ProofGrid() {
  var [open, setOpen] = useState(-1);
  function go(delta) {
    setOpen(function (i) {
      if (i < 0) return i;
      return Math.max(0, Math.min(PROOFS.length - 1, i + delta));
    });
  }
  return (
    <>
      <div className="land-shots">
        {PROOFS.map(function (p, i) {
          return (
            <ProofShot
              key={p.src}
              src={p.src}
              who={p.who}
              note={p.note}
              onOpen={function () { setOpen(i); }}
            />
          );
        })}
      </div>
      {open >= 0 ? (
        <ProofZoom items={PROOFS} index={open} onClose={function () { setOpen(-1); }} onGo={go} />
      ) : null}
    </>
  );
}

var MARKS = [
  { src: "/assets/logos/upwork.svg", name: "Upwork" },
  { src: "/assets/logos/fiverr.svg", name: "Fiverr" },
  { src: "/assets/logos/malt.svg", name: "Malt" },
  { src: "/assets/logos/freelancer.svg", name: "Freelancer" },
  { src: "/assets/logos/toptal.svg", name: "Toptal" },
  { src: "/assets/logos/99designs.svg", name: "99designs" },
  { src: "/assets/logos/thumbtack.svg", name: "Thumbtack" },
  { src: "/assets/logos/wellfound.svg", name: "Wellfound" },
  { src: "/assets/logos/dribbble.svg", name: "Dribbble" },
  { src: "/assets/logos/behance.svg", name: "Behance" }
];

var FAQ = [
  {
    q: "C’est un salaire fixe de 5 000 $ ?",
    a: "Non. Personne ici ne te garantit 5 000 $. Il y a deux méthodes, et tu choisis : par commission, 10 à 15 % de ce que tu génères, plus des bonus de qualité ; ou à l’heure, en général entre 3 et 5 $ de l’heure."
  },
  {
    q: "Combien je peux vraiment gagner ?",
    a: "Par commission, ça suit ton chiffre. 5 000 $ générés → 500 à 750 $ pour toi. 10 000 $ → 1 000 à 1 500 $. 30 000 $ → 3 000 à 4 500 $. Pas de plafond. À l’heure : en général entre 3 et 5 $ de l’heure, seul ou avec une commission, selon ton profil, fixé à l’embauche. Tes prétentions, tu les écris à l’étape Salaire : c’est ton visé, pas une garantie."
  },
  {
    q: "Quand est-ce que je suis payé ?",
    a: "Une fois en mission : le 1er et le 16 de chaque mois, sans retard. Pas « quand on pourra ». Pas avant d’être pris(e)."
  },
  {
    q: "Comment je suis payé, depuis l’Afrique ?",
    a: "Aucun problème. TapTap Send, Mobile Money, crypto-monnaie, virement : tu choisis ta méthode. On a toutes les méthodes de paiement à disposition."
  },
  {
    q: "C’est 8 heures, 7 jours sur 7 ?",
    a: "Non. Un shift de 6 heures, heure France, 6 jours sur 7. Un jour de repos par semaine, que tu choisis. Matin, midi, soir ou nuit : tu choisis aussi ton créneau, plus loin dans le dossier. Le partage d’écran dure tout le shift."
  },
  {
    q: "Il y a une formation avant de postuler ?",
    a: "Non. Ici on teste tes capacités. Si tu es pris(e), là seulement : accompagnement, méthodes, process."
  },
  {
    q: "Je dois partager mon écran ?",
    a: "Oui. Pendant les 6 heures, tout le shift. C’est obligatoire. Si tu n’es pas d’accord, ce n’est pas le poste."
  },
  {
    q: "Il faut un diplôme ? Un iPhone ?",
    a: "Ni l’un ni l’autre. Il faut un ordinateur fiable, une connexion haut débit, et frapper vite au clavier. Android ou iPhone, peu importe. Pas de diplôme exigé. Le sérieux, oui."
  },
  {
    q: "Je suis débutant, je peux postuler ?",
    a: "Oui si le dossier est sérieux, complet, honnête. L’expérience (Upwork, Fiverr, missions déjà faites) est un plus : tu peux gagner davantage, plus vite. Les preuves sont facultatives, mais ça pèse."
  },
  {
    q: "L’anglais est obligatoire ?",
    a: "Le français, oui : oral et écrit, orthographe soignée. L’anglais bilingue est un vrai plus, pas un filtre d’entrée."
  },
  {
    q: "Où puis-je travailler ?",
    a: "100 % en ligne. Tous les pays d’Afrique sont éligibles. 18 ans minimum. Réponse sous 24 h si le dossier est complet, cohérent, et à la hauteur."
  },
  {
    q: "Je peux cumuler d’autres missions ?",
    a: "Oui, si tes résultats suivent. Autres clients, autres comptes. L’évolution est rapide pour les profils qui tiennent le rythme. On développe ce qui marche. On ne promet pas le cumul le premier jour."
  }
];

function burst(x, y) {
  if (reduced()) return;
  var root = document.createElement("div");
  root.className = "land-burst";
  root.setAttribute("aria-hidden", "true");
  var colors = ["#ffe98f", "#f5c43a", "#e09a12", "#fff6d4", "#d4b46a"];
  for (var i = 0; i < 18; i++) {
    var p = document.createElement("i");
    var a = (i / 18) * Math.PI * 2 + (i % 3) * 0.18;
    var d = 52 + (i % 5) * 14;
    p.style.setProperty("--dx", Math.cos(a) * d + "px");
    p.style.setProperty("--dy", Math.sin(a) * d + "px");
    p.style.setProperty("--rot", (i * 28) + "deg");
    p.style.background = colors[i % colors.length];
    p.style.animationDelay = (i % 6) * 18 + "ms";
    root.appendChild(p);
  }
  root.style.left = x + "px";
  root.style.top = y + "px";
  document.body.appendChild(root);
  setTimeout(function () { root.remove(); }, 720);
}

function StartDock({ ready, onStart }) {
  useEffect(function () {
    document.body.classList.add("is-start");
    return function () { document.body.classList.remove("is-start"); };
  }, []);

  function goRead() {
    var el = document.getElementById("land-ready");
    if (!el) return;
    el.classList.remove("is-aim");
    void el.offsetWidth;
    el.classList.add("is-aim");
    el.scrollIntoView({ behavior: reduced() ? "auto" : "smooth", block: "center" });
    var input = el.querySelector("#ready-oui");
    if (input) input.focus({ preventScroll: true });
    setTimeout(function () { el.classList.remove("is-aim"); }, 1400);
  }

  return createPortal(
    <div className="land-start-dock">
      <div className={"land-start-pulse" + (ready === "oui" ? " is-go" : "")}>
        <button
          type="button"
          className="land-start"
          onClick={function (e) {
            if (ready !== "oui") {
              goRead();
              return;
            }
            var r = e.currentTarget.getBoundingClientRect();
            burst(r.left + r.width / 2, r.top + r.height / 2);
            if (reduced()) onStart();
            else setTimeout(onStart, 420);
          }}
        >
          <span>Commencer mon test d’aptitude</span>
        </button>
      </div>
    </div>,
    document.body
  );
}

function ByeBye({ onNow }) {
  useEffect(function () {
    var y = window.scrollY;
    var prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    document.body.classList.add("is-bye");
    return function () {
      document.body.style.overflow = prev;
      document.body.classList.remove("is-bye");
      window.scrollTo(0, y);
    };
  }, []);
  return createPortal(
    <div className="land-bye" role="dialog" aria-labelledby="bye-title" aria-modal="true">
      <span className="land-bye-hand" aria-hidden="true">👋</span>
      <h2 id="bye-title">Merci. À plus tard.</h2>
      <p>Quand tu seras prêt(e) à lire le cadre et à répondre, on est là.</p>
      <button type="button" className="btn btn-primary" onClick={onNow}>Je veux le faire maintenant</button>
      <Link className="btn btn-ghost" to="/">Revenir à la page d’accueil</Link>
    </div>,
    document.body
  );
}

function FaqList() {
  return (
    <div className="fold-stack land-faq">
      {FAQ.map(function (item) {
        return (
          <details key={item.q} className="fold">
            <summary>{item.q}</summary>
            <p className="land-faq-a">{item.a}</p>
          </details>
        );
      })}
    </div>
  );
}

var AFRICA = {
  ao:1, bj:1, bw:1, bf:1, bi:1, cm:1, cv:1, cf:1, td:1, km:1,
  cg:1, cd:1, ci:1, dj:1, eg:1, gq:1, er:1, sz:1, et:1, ga:1,
  gm:1, gh:1, gn:1, gw:1, ke:1, ls:1, lr:1, ly:1, mg:1, mw:1,
  ml:1, mr:1, mu:1, ma:1, mz:1, na:1, ne:1, ng:1, rw:1, sn:1,
  sc:1, sl:1, so:1, za:1, ss:1, sd:1, tz:1, tg:1, tn:1, ug:1,
  zm:1, zw:1, dz:1
};

function PerkGrid() {
  return (
    <ul className="land-perks">
      {PERKS.map(function (perk) {
        return (
          <li key={perk.title}>
            <PerkIcon name={perk.icon} />
            <strong>{perk.title}</strong>
            <span>{perk.sub}</span>
          </li>
        );
      })}
    </ul>
  );
}

function StepList() {
  return (
    <ol className="land-steps">
      {STEPS.map(function (step) {
        return (
          <li key={step.n}>
            <b aria-hidden="true">{step.n}</b>
            <div>
              <h3>{step.title}</h3>
              <p>{step.body}</p>
            </div>
          </li>
        );
      })}
    </ol>
  );
}

function LogoTicker() {
  var loop = MARKS.concat(MARKS);
  return (
    <div className="land-partners">
      <p className="land-kicker">En partenariat avec</p>
      <h2>Les plus grands sites de freelance du monde.</h2>
      <div className="land-ticker" aria-hidden="true">
        <div className="land-ticker-track">
          {loop.map(function (m, i) {
            return (
              <span key={i} className="land-brand">
                <img className="land-logo" src={m.src} alt="" height="64" />
              </span>
            );
          })}
        </div>
      </div>
    </div>
  );
}

function PaySlide({ src, kicker, title, note }) {
  var pair = useInView(true);
  var ref = pair[0];
  var on = pair[1];
  return (
    <article ref={ref} className={"land-gain land-pay" + (on ? " is-in" : "")}>
      <img src={src} alt="" width="800" height="1000" />
      <div className="land-gain-veil" aria-hidden="true" />
      <div className="land-gain-copy">
        <p className="land-gain-kicker">{kicker}</p>
        <h2>{title}</h2>
        <p className="land-gain-note">{note}</p>
      </div>
    </article>
  );
}

function CountryMarquees() {
  var africa = COUNTRIES.filter(function (c) { return AFRICA[c.iso]; });
  var even = africa.filter(function (_c, i) { return i % 2 === 0; });
  var odd = africa.filter(function (_c, i) { return i % 2 === 1; });
  return (
    <div className="land-world">
      <p className="land-kicker">Pays éligibles</p>
      <h2>L’Afrique. Tous les pays.</h2>
      <WorldRow items={even} dir="left" />
      <WorldRow items={odd} dir="right" />
    </div>
  );
}

function WorldRow({ items, dir }) {
  var loop = items.concat(items);
  return (
    <div className={"land-world-row is-" + dir} aria-hidden="true">
      <div className="land-world-track">
        {loop.map(function (c, i) {
          return (
            <span key={c.iso + "-" + i} className="land-nation">
              <img src={"https://flagcdn.com/w80/" + c.iso + ".png"} alt="" width="32" height="24" />
              <span>{c.name}</span>
            </span>
          );
        })}
      </div>
    </div>
  );
}

export function Step1({ form, onForm, onStart, error }) {
  return (
    <section className="panel land is-active" data-step="1" aria-labelledby="q1-title">
      <article className="land-hero">
        <img className="land-hero-img" src="/assets/land/hero.jpg" alt="" width="800" height="1200" />
        <div className="land-grain" aria-hidden="true" />
        <div className="land-veil" aria-hidden="true" />
        <p className="land-chip">Test · 10 minutes</p>
        <div className="land-hero-copy">
          <p className="land-kicker">Test d’aptitude</p>
          <h1 id="q1-title">Assistant virtuel francophone</h1>
          <p className="land-sub">100 % en ligne, depuis l’Afrique. Payé le 1er et le 16. Passe le test pour être retenu(e).</p>
        </div>
        <p className="land-hint"><span aria-hidden="true" />Lis le cadre. Le bouton t’emmène à la confirmation.</p>
      </article>

      <Reveal>
        <PerkGrid />
      </Reveal>

      <Reveal as="p" className="land-proof">
        <b>300+</b>
        <span>personnes recrutées chaque mois.</span>
      </Reveal>

      <CountryMarquees />
      <p className="sr-only">Tous les pays d’Afrique sont éligibles.</p>

      <LogoTicker />
      <p className="sr-only">En partenariat avec Upwork, Fiverr, Malt, Freelancer, Toptal, 99designs, Thumbtack, Wellfound, Dribbble, Behance</p>

      <Reveal as="article" className="land-story">
        <img src="/assets/land/role.jpg" alt="" width="800" height="1000" />
        <div className="land-story-copy">
          <p className="land-kicker">Le poste</p>
          <h2>E-mails, agenda, support. Des ventes à chaque shift.</h2>
          <p className="land-prose">Assistant(e) virtuel(le) francophone. Tu gères la boîte mail, le calendrier, le suivi client, et tu vends des offres d’accompagnement. Professionnel, concentré, temps de réponse rapide. Les consignes, tu les suis.</p>
          <p className="land-prose">Des clients exigeants. Pas du remplissage. Tu crées une relation de confiance, tu maximises le chiffre, sans forcer. On recrute des vendeurs sérieux.</p>
          <p className="land-need"><b>Ce qu’il te faut</b>Un ordinateur. Une connexion stable. 18 ans. Un français écrit soigné.</p>
        </div>
      </Reveal>

      <Reveal as="article" className="land-chapter">
        <p className="land-kicker">Rémunération</p>
        <h2>Deux méthodes.</h2>
        <p className="land-prose">Par commission, ou à l’heure. Tu choisis la tienne.</p>
      </Reveal>
      <Reveal className="land-duo">
        <article>
          <p className="land-kicker">Méthode 1</p>
          <h3>Par commission</h3>
          <p>10 à 15 % de ce que tu génères.</p>
        </article>
        <article>
          <p className="land-kicker">Méthode 2</p>
          <h3>À l’heure</h3>
          <p>3 à 5 $ de l’heure, en général.</p>
        </article>
      </Reveal>

      <WordLine text="Par commission : tu gagnes une part de ce que tu génères." />

      <GainPulse />

      <Reveal as="article" className="land-chapter land-chapter-tight">
        <p className="land-prose">10 % de base, jusqu’à 15 % si tes résultats suivent, plus des bonus de qualité. L’effort est récompensé.</p>
        <ul className="land-gain-table">
          <li><span>10 000 $ générés</span><b>1 000 à 1 500 $</b></li>
          <li><span>20 000 $ générés</span><b>2 000 à 3 000 $</b></li>
          <li><span>30 000 $ générés</span><b>3 000 à 4 500 $</b></li>
        </ul>
        <p className="land-prose">Avec de l’expérience dans le métier, tu peux viser plus, plus vite.</p>
      </Reveal>

      <PaySlide
        src="/assets/land/rail-pay.jpg"
        kicker="À l’heure"
        title="Chaque heure de shift, payée."
        note="En général entre 3 et 5 $ de l’heure. Seul, ou avec une commission : selon ton profil, fixé à l’embauche."
      />

      <Reveal as="article" className="land-chapter land-chapter-tight">
        <p className="land-kicker">Le paiement</p>
        <h2>Le 1er et le 16. Sans retard.</h2>
        <ul className="land-points">
          <li>Une fois en mission, quelle que soit la méthode.</li>
          <li>TapTap Send, Mobile Money, crypto-monnaie, virement : tu choisis.</li>
          <li>Tes prétentions, tu les écris toi-même à l’étape Salaire.</li>
        </ul>
      </Reveal>

      <Reveal as="article" className="land-story">
        <img src="/assets/land/shift.jpg" alt="" width="800" height="1000" />
        <div className="land-story-copy">
          <p className="land-kicker">Un shift</p>
          <h2>6 heures par jour. Heure France. 6 jours sur 7.</h2>
          <ul className="land-points">
            <li>Matin, midi, soir ou nuit. Tu choisis plus loin dans le dossier.</li>
            <li>Un jour de repos par semaine. Tu le choisis.</li>
            <li>Partage d’écran pendant les 6 heures. Obligatoire.</li>
            <li>Un appel d’équipe chaque semaine : analyse, optimisation.</li>
            <li>Ponctualité. Esprit d’équipe. 3 retards non justifiés = fin de collaboration.</li>
          </ul>
        </div>
      </Reveal>

      <Reveal as="article" className="land-story">
        <img src="/assets/land/team.jpg" alt="" width="800" height="1000" />
        <div className="land-story-copy">
          <p className="land-kicker">Si tu passes</p>
          <h2>Le métier est déjà cadré. Tu n’as pas à l’inventer.</h2>
          <ul className="land-points">
            <li>Stratégie et plan d’action prêts. On développe ce qui marche.</li>
            <li>Accompagnement au début, une fois pris(e). Évolution rapide si tes résultats suivent.</li>
            <li>Autres missions, autres comptes, si tu tiens le rythme.</li>
          </ul>
        </div>
      </Reveal>

      <Reveal as="article" className="land-split">
        <div className="is-yes">
          <p className="land-kicker">On cherche</p>
          <ul className="land-points">
            <li>18 ans. Français oral et écrit. Orthographe soignée.</li>
            <li>Ordinateur. Haut débit. Frappe rapide. Mentalité commerciale.</li>
            <li>Proactif. Consignes suivies. Esprit d’équipe. Orienté résultats.</li>
            <li>Débutant : OK si le dossier est sérieux. Anglais : un plus.</li>
          </ul>
        </div>
        <div className="is-no">
          <p className="land-kicker">On ne cherche pas</p>
          <ul className="land-points">
            <li>Les curieux. On ne forme pas avant le test.</li>
            <li>Les dossiers bâclés, incomplets, ou les captures non conformes.</li>
            <li>Ceux qui refusent le partage d’écran ou le rythme : 6 heures, 6 jours sur 7.</li>
            <li>Ceux qui veulent être payés sans produire.</li>
          </ul>
        </div>
      </Reveal>

      <Reveal as="article" className="land-chapter">
        <p className="land-kicker">On teste</p>
        <h2>Ce que le test mesure.</h2>
        <p className="land-prose">Ce n’est pas une formation. On mesure si tu peux tenir le poste.</p>
        <ul className="land-points">
          <li>Aptitudes managériales : prioriser, tenir un rythme, suivre les consignes.</li>
          <li>Vitesse au clavier. Orthographe soignée. Français oral et écrit.</li>
          <li>Prise de décision. Temps de réponse. Esprit commercial.</li>
        </ul>
      </Reveal>

      <Reveal as="article" className="land-chapter">
        <p className="land-kicker">Comment ça se passe</p>
        <h2>Trois temps.</h2>
        <StepList />
      </Reveal>

      <Reveal as="article" className="land-chapter">
        <p className="land-kicker">En bref</p>
        <h2>Ce que tu acceptes en commençant.</h2>
        <ul className="land-points">
          <li>Par commission, 10 à 15 % de ce que tu génères. Ou à l’heure, 3 à 5 $ en général. Tu choisis.</li>
          <li>Payé le 1er et le 16, sans retard.</li>
          <li>6 heures par jour, heure France, 6 jours sur 7.</li>
          <li>Écran partagé pendant tout le shift.</li>
        </ul>
      </Reveal>

      <Reveal as="section" className="land-temoignages">
        <h2>Témoignages</h2>
        <p className="land-temoignages-lead">Découvrez les retours d’expérience de nos membres.</p>
        <ProofGrid />
        <p className="land-shots-note">Exemples réels. Pas un salaire fixe. Ça suit ce que tu génères.</p>
      </Reveal>

      <div className="land-body">
        <Reveal as="h2" className="land-faq-title">Questions fréquentes</Reveal>
        <FaqList />
        <p className="brief-foot">Réponds avec précision et honnêteté. Toute candidature incomplète, bâclée, ou avec des captures non conformes, pourra être refusée.</p>
        <div className="fields" id="land-ready">
          <ChoiceSet
            legend="Tu as tout lu le cadre, veux-tu commencer ton test d’aptitude ?"
            name="ready"
            required
            value={form.ready}
            onChange={function (v) { onForm({ ...form, ready: v }); }}
            options={[
              { value: "oui", label: "Oui, j’ai tout lu." },
              { value: "non", label: "Non, pas maintenant" }
            ]}
            className="land-ready"
          />
        </div>
        {error ? <p className="form-error" role="alert">{error}</p> : null}
      </div>
      <StartDock ready={form.ready} onStart={onStart} />
      {form.ready === "non" ? (
        <ByeBye onNow={function () { onForm({ ...form, ready: "oui" }); }} />
      ) : null}
    </section>
  );
}
