import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import "../styles/home.css";

function isConfiguredUrl(u) {
  return /^https?:\/\//i.test(u) && !/REMPLACER_/i.test(u);
}

function isInAppBrowser() {
  var ua = navigator.userAgent || navigator.vendor || "";
  return /tiktok|musical_ly|instagram|fbav|fban|snapchat|twitter|line\//i.test(ua) || /wv\)|webview/i.test(ua);
}

function isTikTokBrowser() {
  return /tiktok|musical_ly/i.test(navigator.userAgent || "");
}

function IcoChariow() {
  return (
    <svg className="btn-ico" focusable="false" viewBox="0 42 331 332">
      <path d="M331.11 146.09c0 91.44-74.12 165.56-165.56 165.56S0 237.53 0 146.09h41.22c0 68.67 55.66 124.34 124.33 124.34s124.34-55.67 124.34-124.34z" />
      <circle cx="217.46" cy="343.01" r="30.8" />
      <circle cx="113.64" cy="343.01" r="30.8" />
      <path d="M206.73 42.47h82.86v82.86h-82.86z" />
      <path d="m223.89 191.13-58.59 58.59L41.52 125.94l1.6-1.6 56.99-56.99 78.74 78.74z" />
    </svg>
  );
}

function IcoWhatsApp() {
  return (
    <svg className="btn-ico" viewBox="0 0 24 24" focusable="false">
      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 0 1-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 0 1-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 0 1 2.893 6.994c-.003 5.45-4.435 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0 0 12.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 0 0 5.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 0 0-3.48-8.413z" />
    </svg>
  );
}

function IcoTelegram() {
  return (
    <svg className="btn-ico" viewBox="0 0 24 24" focusable="false">
      <path d="M11.944 0A12 12 0 1 0 24 12.056A12.013 12.013 0 0 0 11.944 0Zm5.654 8.22l-1.636 7.706c-.12.548-.44.68-.892.424l-2.462-1.814-1.188 1.144a.618.618 0 0 1-.494.242l.176-2.508 4.56-4.12c.198-.176-.044-.274-.308-.098L9.306 13.04l-2.412-.752c-.524-.164-.534-.524.11-.776l9.424-3.632c.436-.158.818.106.676.78Z" />
    </svg>
  );
}

function Flag({ iso, w, h }) {
  return <img className="flag" src={"https://flagcdn.com/w40/" + iso + ".png"} width={w || 22} height={h || 16} alt="" />;
}

export default function Home() {
  var [open, setOpen] = useState(null);
  var [modal, setModal] = useState(null);
  var [copied, setCopied] = useState(false);
  var lastFocus = useRef(null);

  function onLink(e, url, name, icon) {
    e.preventDefault();
    if (!isConfiguredUrl(url)) return;
    if (isInAppBrowser()) {
      lastFocus.current = document.activeElement;
      setCopied(false);
      setModal({ url: url, name: name, icon: icon });
    } else {
      window.open(url, "_blank", "noopener,noreferrer");
    }
  }

  function closeModal() {
    setModal(null);
    if (lastFocus.current && lastFocus.current.focus) lastFocus.current.focus();
  }

  function copyLink() {
    if (!modal) return;
    function done() { setCopied(true); }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(modal.url).then(done, done);
    } else done();
  }

  function openInBrowser() {
    if (!modal) return;
    if (/android/i.test(navigator.userAgent)) {
      window.location.href = "intent://" + modal.url.replace(/^https?:\/\//, "") + "#Intent;scheme=https;end";
    } else {
      window.open(modal.url, "_blank", "noopener,noreferrer");
    }
  }

  useLayoutEffect(function () {
    document.title = "Mes Jobs en Ligne";
    document.body.classList.add("is-home");
    return function () { document.body.classList.remove("is-home"); };
  }, []);

  useEffect(function () {
    if (!modal) return;
    function onKey(e) {
      if (e.key === "Escape") closeModal();
    }
    document.addEventListener("keydown", onKey);
    return function () { document.removeEventListener("keydown", onKey); };
  }, [modal]);

  var eu = [
    ["fr", "France"], ["be", "Belgique"], ["de", "Allemagne"], ["es", "Espagne"],
    ["it", "Italie"], ["ch", "Suisse"], ["gb", "Royaume-Uni"], ["nl", "Pays-Bas"],
    ["lu", "Luxembourg"], ["pt", "Portugal"]
  ];
  var asie = [
    ["ae", "Émirats (Dubaï)", "Émirats (Dubaï)"],
    ["sa", "Arabie saoudite"],
    ["qa", "Qatar"],
    ["tr", "Turquie"],
    ["cn", "Chine"]
  ];

  return (
    <>
      {modal ? (
        <div className="modal-overlay active" onClick={function (e) { if (e.target === e.currentTarget) closeModal(); }}>
          <div className="modal" role="dialog" aria-modal="true" aria-labelledby="modal-title">
            <button className="modal-close" onClick={closeModal} aria-label="Fermer">&times;</button>
            <div className="modal-icon" aria-hidden="true">{modal.icon}</div>
            <h2 className="modal-title" id="modal-title">Ouvrir&nbsp;: {modal.name}</h2>
            <p className="modal-desc">TikTok bloque les liens externes.<br />Choisis une option ci-dessous&nbsp;:</p>
            <button className="modal-btn copy-btn" onClick={copyLink}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="9" y="9" width="13" height="13" rx="2" /><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" /></svg>
              <span>Copier le lien</span>
            </button>
            {copied ? null : <p className="modal-hint">Puis colle-le dans ton navigateur (Chrome, Safari…)</p>}
            <button className="modal-btn open-btn" onClick={openInBrowser}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" /><polyline points="15 3 21 3 21 9" /><line x1="10" y1="14" x2="21" y2="3" /></svg>
              <span>Ouvrir dans le navigateur</span>
            </button>
            {isTikTokBrowser() ? (
              <div className="tiktok-tuto show">
                <div className="tuto-divider"><span>ou manuellement</span></div>
                <div className="tuto-steps">
                  <div className="tuto-step">
                    <div className="tuto-step-number">1</div>
                    <div className="tuto-step-content">
                      <span>Clique sur les <strong>3 points</strong> en haut à droite</span>
                    </div>
                  </div>
                  <div className="tuto-step">
                    <div className="tuto-step-number">2</div>
                    <div className="tuto-step-content">
                      <span>Puis sélectionne <strong>« Ouvrir dans le navigateur »</strong></span>
                    </div>
                  </div>
                </div>
              </div>
            ) : null}
            {copied ? <div className="modal-copied show">✅ Lien copié&nbsp;! Colle-le dans ton navigateur.</div> : null}
          </div>
        </div>
      ) : null}

      <div className="page" inert={modal ? true : undefined}>
        <div className="bg" aria-hidden="true">
          <img className="bg-photo" src="/assets/traveler-bg.jpg" alt="" width="1080" height="1920" decoding="async" />
        </div>
        <div className="shade" aria-hidden="true" />
        <header className="top">
          <p className="kicker">Pour ceux qui en ont assez d’attendre</p>
          <h1 className="title">Mes Jobs<br />en Ligne</h1>
          <p className="lead">Destination, revenus, ou un coup de main — choisis ton prochain pas.</p>
        </header>
        <main className="actions">
          <p className="section-label" id="label-destinations">Où veux-tu partir&nbsp;?</p>
          <div className="regions" role="group" aria-labelledby="label-destinations">
            <div className={"region" + (open === "amerique" ? " open" : "")}>
              <button type="button" className="btn btn-region region-toggle" aria-expanded={open === "amerique"} onClick={function () { setOpen(open === "amerique" ? null : "amerique"); }}>
                <span className="flag-stack" aria-hidden="true"><Flag iso="ca" w={20} h={15} /><Flag iso="us" w={20} h={15} /></span>
                <span className="btn-label">Amérique du Nord</span>
                <span className="chevron" aria-hidden="true" />
              </button>
              {open === "amerique" ? (
                <div className="region-panel" role="region">
                  <a href="https://novasdigital.site/immigrer-au-canada?utm_source=linkbio&utm_medium=social&utm_content=canada" className="btn btn-country btn-country-featured link-card" onClick={function (e) { onLink(e, "https://novasdigital.site/immigrer-au-canada?utm_source=linkbio&utm_medium=social&utm_content=canada", "Canada"); }}>
                    <Flag iso="ca" />
                    <span className="btn-label">Canada — voyage sans agence</span>
                  </a>
                  <a href="https://wa.me/16018973404?text=Bonjour%2C%20je%20veux%20voyager%20aux%20%C3%89tats-Unis" className="btn btn-country link-card" onClick={function (e) { onLink(e, "https://wa.me/16018973404?text=Bonjour%2C%20je%20veux%20voyager%20aux%20%C3%89tats-Unis", "États-Unis"); }}>
                    <Flag iso="us" />
                    <span className="btn-label">États-Unis</span>
                  </a>
                </div>
              ) : null}
            </div>

            <div className={"region" + (open === "europe" ? " open" : "")}>
              <button type="button" className="btn btn-region region-toggle" aria-expanded={open === "europe"} onClick={function () { setOpen(open === "europe" ? null : "europe"); }}>
                <Flag iso="eu" />
                <span className="btn-label">Europe</span>
                <span className="chevron" aria-hidden="true" />
              </button>
              {open === "europe" ? (
                <div className="region-panel" role="region">
                  {eu.map(function (c) {
                    var url = "https://wa.me/16018973404?text=" + encodeURIComponent("Bonjour, je veux voyager " + (c[1] === "Pays-Bas" || c[1] === "Royaume-Uni" || c[1] === "Luxembourg" ? "au " : "en ") + c[1]);
                    return (
                      <a key={c[0]} href={url} className="btn btn-country link-card" onClick={function (e) { onLink(e, url, c[1]); }}>
                        <Flag iso={c[0]} />
                        <span className="btn-label">{c[1]}</span>
                      </a>
                    );
                  })}
                </div>
              ) : null}
            </div>

            <div className={"region" + (open === "asie" ? " open" : "")}>
              <button type="button" className="btn btn-region region-toggle" aria-expanded={open === "asie"} onClick={function () { setOpen(open === "asie" ? null : "asie"); }}>
                <span className="flag-stack" aria-hidden="true"><Flag iso="ae" w={20} h={15} /><Flag iso="sa" w={20} h={15} /></span>
                <span className="btn-label">Golfe &amp; Asie</span>
                <span className="chevron" aria-hidden="true" />
              </button>
              {open === "asie" ? (
                <div className="region-panel" role="region">
                  {asie.map(function (c) {
                    var url = "https://wa.me/16018973404?text=" + encodeURIComponent("Bonjour, je veux voyager " + (c[0] === "ae" ? "aux Émirats (Dubaï)" : "en " + c[1]));
                    return (
                      <a key={c[0]} href={url} className="btn btn-country link-card" onClick={function (e) { onLink(e, url, c[1]); }}>
                        <Flag iso={c[0]} />
                        <span className="btn-label">{c[1]}</span>
                      </a>
                    );
                  })}
                </div>
              ) : null}
            </div>

            <div className={"region" + (open === "oceanie" ? " open" : "")}>
              <button type="button" className="btn btn-region region-toggle" aria-expanded={open === "oceanie"} onClick={function () { setOpen(open === "oceanie" ? null : "oceanie"); }}>
                <Flag iso="au" />
                <span className="btn-label">Océanie</span>
                <span className="chevron" aria-hidden="true" />
              </button>
              {open === "oceanie" ? (
                <div className="region-panel" role="region">
                  <a href="https://wa.me/16018973404?text=Bonjour%2C%20je%20veux%20voyager%20en%20Australie" className="btn btn-country link-card" onClick={function (e) { onLink(e, "https://wa.me/16018973404?text=Bonjour%2C%20je%20veux%20voyager%20en%20Australie", "Australie"); }}>
                    <Flag iso="au" />
                    <span className="btn-label">Australie</span>
                  </a>
                </div>
              ) : null}
            </div>
          </div>

          <p className="section-label">Gagne depuis l’Afrique</p>
          <a href="https://novasdigital.site/monetisation?utm_source=linkbio&utm_medium=social&utm_content=monetisation" className="btn btn-chariow link-card" onClick={function (e) { onLink(e, "https://novasdigital.site/monetisation?utm_source=linkbio&utm_medium=social&utm_content=monetisation", "Monétisation", <IcoChariow />); }}>
            <span className="brand-ico brand-chariow" aria-hidden="true"><IcoChariow /></span>
            <span className="btn-label">Et si ton TikTok te payait grâce à la monétisation&nbsp;?</span>
          </a>
          <a href="https://novasdigital.site/travailler-entreprises-etrangeres?utm_source=linkbio&utm_medium=social&utm_content=jobs" className="btn btn-chariow link-card" onClick={function (e) { onLink(e, "https://novasdigital.site/travailler-entreprises-etrangeres?utm_source=linkbio&utm_medium=social&utm_content=jobs", "Entreprises étrangères", <IcoChariow />); }}>
            <span className="brand-ico brand-chariow" aria-hidden="true"><IcoChariow /></span>
            <span className="btn-label">Veux-tu apprendre à gagner des dollars depuis l’Afrique&nbsp;?</span>
          </a>

          <p className="section-label">Candidature</p>
          <Link to="/aptitude" className="btn btn-chariow">
            <span className="btn-label">Passe le test d’aptitude</span>
          </Link>

          <p className="section-label">Besoin d’un suivi&nbsp;?</p>
          <a href="https://wa.me/16018973404" className="btn btn-whatsapp link-card" onClick={function (e) { onLink(e, "https://wa.me/16018973404", "WhatsApp", <IcoWhatsApp />); }}>
            <span className="brand-ico brand-whatsapp" aria-hidden="true"><IcoWhatsApp /></span>
            <span className="btn-label">Contacte-nous sur WhatsApp</span>
          </a>
          <a href="https://t.me/+V1sK05H9JjZkZjc0" className="btn btn-telegram link-card" onClick={function (e) { onLink(e, "https://t.me/+V1sK05H9JjZkZjc0", "Telegram", <IcoTelegram />); }}>
            <span className="brand-ico brand-telegram" aria-hidden="true"><IcoTelegram /></span>
            <span className="btn-label">Infos en avant-première sur Telegram</span>
          </a>
          <footer className="footer">&copy; 2026 Mes Jobs en Ligne</footer>
        </main>
      </div>
    </>
  );
}
