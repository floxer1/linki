import { ComboCountry, ChoiceSet, Chips, Dropzone, DialPicker, Field } from "./ui.jsx";
import { digits } from "../lib/phone.js";
import { PLATFORMS, MISSIONS, KIT, SHIFTS, SCENARIOS } from "./labels.js";
import { recapRows } from "./recap.js";
export { Step1 } from "./land.jsx";

function set(form, onForm, name) {
  return function (e) {
    onForm({ ...form, [name]: e.target.value });
  };
}

export function Step2({ form, onForm, dial, setDial, setNat, setRes, files, onFiles, onError }) {
  return (
    <section className="panel is-active" aria-labelledby="q2-title">
      <p className="eyebrow">2 · Identité</p>
      <h1 id="q2-title">Identité et pièces</h1>
      <p className="hint">Qui tu es, comment te joindre, et les pièces si tu les as. 18 ans minimum.</p>
      <p className="req-legend"><b>*</b> champ indispensable. Sans astérisque : facultatif.</p>
      <div className="fields">
        <div className="fields-2">
          <Field label="Nom" required>
            <input id="lastname" type="text" autoComplete="family-name" required placeholder="Ex. Nguema" value={form.lastname} onChange={set(form, onForm, "lastname")} />
          </Field>
          <Field label="Prénom" required>
            <input id="firstname" type="text" autoComplete="given-name" required placeholder="Ex. Amina" value={form.firstname} onChange={set(form, onForm, "firstname")} />
          </Field>
        </div>
        <Field label="Âge" required>
          <input id="age" type="number" min="1" max="99" inputMode="numeric" required placeholder="Ex. 26" value={form.age} onChange={set(form, onForm, "age")} />
        </Field>
        <div>
          <span className="field"><span>WhatsApp</span></span>
          <div className="phone-row">
            <DialPicker country={dial} onPick={setDial} />
            <label className="field" style={{ margin: 0 }}>
              <input
                id="whatsapp"
                type="tel"
                inputMode="numeric"
                autoComplete="tel-national"
                required
                placeholder={dial.min === 9 ? "6XX XXX XXX" : "Numéro local"}
                maxLength={dial.max + (dial.keepZero ? 0 : 1)}
                value={form.whatsapp}
                onChange={function (e) { onForm({ ...form, whatsapp: digits(e.target.value) }); }}
              />
            </label>
          </div>
        </div>
        <Field label="Telegram" hint="(facultatif)">
          <input type="text" autoComplete="username" placeholder="@tonpseudo" value={form.telegram} onChange={set(form, onForm, "telegram")} />
        </Field>
        <Field label="Nationalité" required>
          <ComboCountry
            id="nationality"
            value={form.nationality}
            iso={form.nationalityIso}
            onPick={function (c) { onForm({ ...form, nationality: c.name, nationalityIso: c.iso }); setNat(c); }}
            onType={function (v) { onForm({ ...form, nationality: v, nationalityIso: "" }); setNat(null); }}
          />
        </Field>
        <Field label="Pays de résidence" required>
          <ComboCountry
            id="country"
            value={form.country}
            iso={form.countryIso}
            onPick={function (c) { onForm({ ...form, country: c.name, countryIso: c.iso }); setRes(c); }}
            onType={function (v) { onForm({ ...form, country: v, countryIso: "" }); setRes(null); }}
          />
        </Field>
        <p className="field-note">Pièces — facultatif maintenant. Elles iront dans le PDF à envoyer à la fin.</p>
        <div className="doc-list">
          {[
            ["passeport", "Passeport", "Identité voyage"],
            ["cni", "CNI", "Carte nationale d’identité"],
            ["permis", "Permis de conduire", "Si disponible"]
          ].map(function (doc) {
            var key = doc[0];
            var on = form.docs.includes(key);
            return (
              <div className="doc-item" data-doc={key} key={key}>
                <label className="doc-toggle">
                  <input
                    type="checkbox"
                    checked={on}
                    onChange={function () {
                      var docs = on ? form.docs.filter(function (d) { return d !== key; }) : form.docs.concat(key);
                      onForm({ ...form, docs: docs });
                      if (on) onFiles(key, null);
                    }}
                  />
                  <span className="doc-card">
                    <span className="doc-ico" aria-hidden="true" />
                    <span className="doc-text">
                      <strong>{doc[1]}</strong>
                      <small>{doc[2]}</small>
                    </span>
                  </span>
                </label>
                {on ? (
                  <div className="upload-slot">
                    <Dropzone
                      title={"Déposer le " + doc[1].toLowerCase() + " PDF ou image"}
                      meta="facultatif · max 8 Mo"
                      accept="image/*,.pdf"
                      maxMb={8}
                      files={files[key]}
                      onFiles={function (f, err) {
                        if (err) onError(err);
                        else onFiles(key, f);
                      }}
                    />
                  </div>
                ) : null}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export function Step3({ form, onForm, files, onFiles, onError }) {
  return (
    <section className="panel is-active" aria-labelledby="q3-title">
      <p className="eyebrow">3 · Profil</p>
      <h1 id="q3-title">Langues et présentation</h1>
      <p className="hint">Français obligatoire. Les autres langues, un job actuel, et ta présentation — tout au même endroit.</p>
      <div className="fields">
        <fieldset className="scale-set">
          <legend>Français écrit, de 1 à 10</legend>
          <div className="scale">
            {["1","2","3","4","5","6","7","8","9","10"].map(function (n) {
              return (
                <label key={n}>
                  <input type="radio" id={"french_level-" + n} name="french_level" value={n} required checked={form.french_level === n} onChange={function () { onForm({ ...form, french_level: n }); }} />
                  <span>{n}</span>
                </label>
              );
            })}
          </div>
        </fieldset>
        <Field label="Autres langues" hint="(facultatif)">
          <textarea rows="3" placeholder={"Anglais : B2\nEspagnol : A2\nAllemand : B1"} value={form.languages} onChange={set(form, onForm, "languages")} />
        </Field>
        <p className="field-note">Niveaux CECRL : A1 · A2 · B1 · B2 · C1 · C2</p>
        <p className="field-note">Tu as un TCF, DELF, IELTS, TOEFL, Goethe-Zertifikat, TestDaF… ? Dépose la capture ou le PDF.</p>
        <Dropzone
          title="Déposer une attestation"
          meta="Clique ou glisse · plusieurs fichiers · max 10 Mo chacun"
          accept="image/*,.pdf"
          maxMb={10}
          multiple
          files={files.langcerts}
          onFiles={function (f, err) { if (err) onError(err); else onFiles("langcerts", f); }}
        />
        <ChoiceSet
          legend="As-tu un job actuellement ?"
          name="has_job"
          required
          value={form.has_job}
          onChange={function (v) { onForm({ ...form, has_job: v, job_now: v === "oui" ? form.job_now : "" }); }}
          options={[{ value: "oui", label: "Oui" }, { value: "non", label: "Non" }]}
        />
        {form.has_job === "oui" ? (
          <Field label="Lequel, et tes horaires" required>
            <textarea id="job_now" rows="3" placeholder="Métier, horaires, et si ça peut impacter tes disponibilités." value={form.job_now} onChange={set(form, onForm, "job_now")} />
          </Field>
        ) : null}
        <Field label="Courte présentation" required>
          <textarea id="bio" rows="4" required placeholder="Passions, ce que tu fais dans la vie, expériences, qualités, objectifs." value={form.bio} onChange={set(form, onForm, "bio")} />
        </Field>
        <Field label="Pourquoi devenir assistant(e) virtuel(le) ?" required>
          <textarea id="motivation" rows="4" required placeholder="Ta vraie motivation. Évite « pour gagner de l’argent » tout seul." value={form.motivation} onChange={set(form, onForm, "motivation")} />
        </Field>
      </div>
    </section>
  );
}

export function Step4({ form, onForm, files, onFiles, onError, onSkip }) {
  return (
    <section className="panel is-active" aria-labelledby="q4-title">
      <p className="eyebrow">4 · Expérience</p>
      <h1 id="q4-title">As-tu déjà géré des missions pour des clients&nbsp;?</h1>
      <p className="hint">Si non, on passe à la suite — ce n’est pas un rejet. Si oui, on détaille.</p>
      <p className="req-legend"><b>*</b> champ indispensable. Sans astérisque : facultatif.</p>
      <div className="fields">
        <ChoiceSet
          legend="Missions déjà gérées"
          name="va_exp"
          required
          value={form.va_exp}
          onChange={function (v) {
            onForm({ ...form, va_exp: v });
            if (v === "non") onSkip();
          }}
          options={[{ value: "oui", label: "Oui" }, { value: "non", label: "Non" }]}
        />
        {form.va_exp === "oui" ? (
          <>
            <Field label="Combien de mois d’expérience ?" required>
              <input id="va_months" type="number" min="1" max="240" inputMode="numeric" required placeholder="Ex. 8" value={form.va_months} onChange={set(form, onForm, "va_months")} />
            </Field>
            <Chips legend="Les plus connues, et d’autres plus rares." name="platforms" values={form.platforms} onToggle={function (v) { onForm({ ...form, platforms: form.platforms.includes(v) ? form.platforms.filter(function (x) { return x !== v; }) : form.platforms.concat(v) }); }} items={PLATFORMS} />
            <Field label="Décris ton expérience plateformes / outils" required>
              <textarea id="va_tools" className="is-compact" rows="2" required placeholder="Ex. HubSpot, Zendesk, Notion, ClickUp, Slack, Calendly… Si non : Non" value={form.va_tools} onChange={set(form, onForm, "va_tools")} />
            </Field>
            <Field label="Pour combien de clients as-tu déjà travaillé ?" required>
              <input id="va_clients" type="number" min="1" max="999" inputMode="numeric" required placeholder="Ex. 4" value={form.va_clients} onChange={set(form, onForm, "va_clients")} />
            </Field>
            <Field label="Volume d’une journée type" required>
              <textarea id="va_volume" className="is-compact" rows="2" required placeholder="Ex. 40 e-mails, 12 tickets, 6h de shift." value={form.va_volume} onChange={set(form, onForm, "va_volume")} />
            </Field>
            <Field label="Plus gros résultat sur une journée / un shift" required>
              <textarea id="va_peak" className="is-compact" rows="2" required placeholder="Ex. 80 tickets traités, ou un dossier livré en 6h." value={form.va_peak} onChange={set(form, onForm, "va_peak")} />
            </Field>
            <Field label="Moyenne journalière" required>
              <textarea id="va_avg" className="is-compact" rows="2" required placeholder="Ex. 40 tâches / jour, shifts de 6h, inbox + support." value={form.va_avg} onChange={set(form, onForm, "va_avg")} />
            </Field>
            <ChoiceSet
              legend="Suis-tu des procédures (SOP) ?"
              name="follow_sop"
              required
              value={form.follow_sop}
              onChange={function (v) { onForm({ ...form, follow_sop: v, va_sops: v === "oui" ? form.va_sops : "" }); }}
              options={[{ value: "oui", label: "Oui" }, { value: "non", label: "Non" }]}
            />
            {form.follow_sop === "oui" ? (
              <Field label="Tes procédures" required>
                <textarea id="va_sops" rows="4" required placeholder={"- Palier 1 : tri inbox → je…\n- Palier 2 : réponse client → je…"} value={form.va_sops} onChange={set(form, onForm, "va_sops")} />
              </Field>
            ) : null}
            <ChoiceSet
              legend="Combien de conversations / dossiers en même temps ?"
              name="concurrent"
              required
              value={form.concurrent}
              onChange={function (v) { onForm({ ...form, concurrent: v }); }}
              options={[{ value: "0-5", label: "0–5" }, { value: "5-10", label: "5–10" }, { value: "10plus", label: "10+" }]}
            />
            <Chips legend="Types de missions" name="missions" values={form.missions} onToggle={function (v) { onForm({ ...form, missions: form.missions.includes(v) ? form.missions.filter(function (x) { return x !== v; }) : form.missions.concat(v) }); }} items={MISSIONS} />
            <Field label="Mission la plus « premium » déjà gérée" required>
              <textarea id="va_premium" rows="3" required placeholder="Budget, type de mission, résultat. Si jamais : Aucune mission premium." value={form.va_premium} onChange={set(form, onForm, "va_premium")} />
            </Field>
            <Field label="Si tu as déjà quitté un client ou une agence, pourquoi ?" required>
              <textarea id="va_left" rows="3" required placeholder="Honnête, sans jugement. Si tu es encore en mission : Je n’ai pas quitté." value={form.va_left} onChange={set(form, onForm, "va_left")} />
            </Field>
            <p className="field-note">Si tu as des captures de tes résultats, dépose-les. Nets, non modifiés. Plusieurs fichiers si tu as plusieurs preuves.</p>
            <Dropzone
              title="Déposer les captures"
              meta="Clique ou glisse · facultatif · max 10 Mo chacun"
              accept="image/*,.pdf"
              maxMb={10}
              multiple
              files={files.proofs}
              onFiles={function (f, err) { if (err) onError(err); else onFiles("proofs", f); }}
            />
          </>
        ) : null}
      </div>
    </section>
  );
}

export function Step5({ form, onForm }) {
  return (
    <section className="panel is-active" aria-labelledby="q5b-title">
      <p className="eyebrow">5 · Salaire</p>
      <h1 id="q5b-title">Quelles sont tes prétentions salariales&nbsp;?</h1>
      <p className="hint">Objectif mensuel sur les 6 prochains mois. Le choix de shift vient à l’étape suivante.</p>
      <div className="fields">
        <Field label="Montant mensuel" required>
          <div className="input-row">
            <input id="salary" type="number" min="1" step="1" inputMode="numeric" required placeholder="Ex. 350000" value={form.salary} onChange={set(form, onForm, "salary")} />
            <select aria-label="Devise" value={form.currency} onChange={set(form, onForm, "currency")}>
              <option>FCFA</option>
              <option>EUR</option>
              <option>USD</option>
            </select>
          </div>
        </Field>
        <Field label="Pourquoi cet objectif ?" required>
          <textarea id="salary_note" rows="3" required placeholder="Pourquoi ce montant compte pour toi dans les 6 prochains mois." value={form.salary_note} onChange={set(form, onForm, "salary_note")} />
        </Field>
      </div>
    </section>
  );
}

export function Step6({ form, onForm }) {
  return (
    <section className="panel is-active" aria-labelledby="q5s-title">
      <p className="eyebrow">6 · Shifts</p>
      <h1 id="q5s-title">Préférence de shift</h1>
      <p className="hint">6 heures, heure France. Un seul choix — celui que tu peux tenir vraiment.</p>
      <fieldset className="shift-grid">
        <legend className="sr-only">Shift</legend>
        {SHIFTS.map(function (s) {
          return (
            <label className="shift-card" key={s.value}>
              <input type="radio" id={"availability-" + s.value} name="availability" value={s.value} required checked={form.availability === s.value} onChange={function () { onForm({ ...form, availability: s.value }); }} />
              <img src={s.src} alt="" width="450" height="600" decoding="async" />
              <span className="shift-veil" aria-hidden="true" />
              <span className="shift-copy">
                <strong>{s.title}</strong>
                <small>{s.hours}</small>
              </span>
            </label>
          );
        })}
      </fieldset>
      <p className="photo-credit">Photos Pexels</p>
    </section>
  );
}

export function Step7({ form, onForm }) {
  return (
    <section className="panel is-active" aria-labelledby="q6d-title">
      <p className="eyebrow">7 · Disponibilités</p>
      <h1 id="q6d-title">Peux-tu tenir un rythme d’assistant virtuel&nbsp;?</h1>
      <p className="hint">Les shifts font 6 heures, heure France. On cherche quelqu’un de fiable, pas seulement disponible.</p>
      <div className="fields">
        <ChoiceSet legend="Combien d’heures par jour peux-tu tenir ?" name="hours_day" required value={form.hours_day} onChange={function (v) { onForm({ ...form, hours_day: v }); }} options={[{ value: "lt4", label: "Moins de 4h" }, { value: "4-6", label: "4h à 6h" }, { value: "6-8", label: "6h à 8h" }, { value: "8plus", label: "8h ou plus" }]} />
        <ChoiceSet legend="Es-tu disponible 6j/7 ou 7j/7 ?" name="days_week" required value={form.days_week} onChange={function (v) { onForm({ ...form, days_week: v }); }} options={[{ value: "6", label: "6j/7" }, { value: "7", label: "7j/7" }, { value: "lt6", label: "Moins de 6j/7" }]} />
        <ChoiceSet legend="As-tu déjà travaillé de nuit ?" name="night_work" required value={form.night_work} onChange={function (v) { onForm({ ...form, night_work: v, night_detail: v === "oui" ? form.night_detail : "" }); }} options={[{ value: "oui", label: "Oui" }, { value: "non", label: "Non" }]} />
        {form.night_work === "oui" ? (
          <Field label="Si oui, quels horaires et pendant combien de temps ?" required>
            <textarea id="night_detail" rows="3" placeholder="Ex. 02h–08h, 4 mois en support client." value={form.night_detail} onChange={set(form, onForm, "night_detail")} />
          </Field>
        ) : null}
        <ChoiceSet legend="Es-tu souvent en retard ?" name="late" required value={form.late} onChange={function (v) { onForm({ ...form, late: v }); }} options={[{ value: "never", label: "Non, je suis ponctuel(le)" }, { value: "rare", label: "Cela peut arriver rarement" }, { value: "often", label: "Oui, cela m’arrive souvent" }]} />
        <p className="warn-note">Après 3 retards non justifiés, la collaboration s’arrête.</p>
        <ChoiceSet legend="Il faudra obligatoirement partager ton écran pendant tous tes shifts." name="screen_share" required value={form.screen_share} onChange={function (v) { onForm({ ...form, screen_share: v }); }} options={[{ value: "oui", label: "C’est d’accord" }, { value: "non", label: "Non, je ne veux pas" }]} />
        <Field label="Imprévu avant le shift" required>
          <textarea id="incident" rows="4" required placeholder="Coupure d’électricité, Wi-Fi down, urgence : que fais-tu concrètement avant le début du shift ?" value={form.incident} onChange={set(form, onForm, "incident")} />
        </Field>
      </div>
    </section>
  );
}

export function Step8({ form, onForm }) {
  return (
    <section className="panel is-active" aria-labelledby="q7s-title">
      <p className="eyebrow">8 · Mises en situation</p>
      <h1 id="q7s-title">Réponds comme si tu écrivais au client</h1>
      <p className="hint">Huit e-mails d’entreprise. On évalue ton français, ta politesse, ta capacité à créer de la confiance, à vendre sans forcer, et le respect des règles. Écris exactement ce que tu enverrais.</p>
      <div className="fields">
        <ChoiceSet
          legend="Quelle approche marche le mieux sur le long terme ?"
          name="approach"
          required
          value={form.approach}
          onChange={function (v) { onForm({ ...form, approach: v }); }}
          options={[
            { value: "relation", label: "Créer une relation de confiance avec le client" },
            { value: "direct", label: "Vendre fort dès le premier message" },
            { value: "mix", label: "Mélanger les deux" }
          ]}
        />
        <Field label="Justifie ta réponse" required>
          <textarea id="approach_why" rows="3" required placeholder="Pourquoi c’est le plus efficace pour garder un client et facturer dans la durée." value={form.approach_why} onChange={set(form, onForm, "approach_why")} />
        </Field>
        {SCENARIOS.map(function (s) {
          var key = s[0];
          return (
            <article className="scenario" key={key}>
              <p className="scenario-kicker">{s[1]}</p>
              <blockquote>{s[2]}</blockquote>
              <Field label="Ta réponse" required>
                <textarea id={key + "_reply"} rows="4" required placeholder="Écris exactement ce que tu enverrais." value={form[key + "_reply"]} onChange={set(form, onForm, key + "_reply")} />
              </Field>
              <Field label="Pourquoi c’est la meilleure réponse" required>
                <textarea id={key + "_why"} rows="2" required value={form[key + "_why"]} onChange={set(form, onForm, key + "_why")} />
              </Field>
            </article>
          );
        })}
      </div>
    </section>
  );
}

export function Step9({ form, onForm }) {
  return (
    <section className="panel is-active" aria-labelledby="q8v-title">
      <p className="eyebrow">9 · Organisation · Stratégie · Temps</p>
      <h1 id="q8v-title">L’architecte du temps</h1>
      <p className="hint">On teste ta stratégie : orchestrer l’agenda, optimiser chaque heure, relancer, filtrer, tenir la paperasse. Tu es l’architecte. Ton responsable n’a plus à penser à ça.</p>
      <div className="fields">
        <Field label="Comment organises-tu une journée type de ton responsable ?" required>
          <textarea id="sale_process" rows="6" required placeholder="Le matin, avant le premier rendez-vous, pendant la journée, en fin de journée. Dans quel ordre tu traites e-mails, agenda, relances." value={form.sale_process} onChange={set(form, onForm, "sale_process")} />
        </Field>
        <Field label="Pourquoi cette organisation lui fait gagner du temps ?" required>
          <textarea id="sale_why" rows="3" required placeholder="Ce que tu prends en charge, ce que tu ne lui remontes que si c’est nécessaire." value={form.sale_why} onChange={set(form, onForm, "sale_why")} />
        </Field>
        <Field label="Deux rendez-vous se chevauchent. Que fais-tu ?" required>
          <textarea id="sale_refuse" rows="4" required placeholder="Qui tu contactes, comment tu proposes un autre créneau, ce que tu dis à ton responsable." value={form.sale_refuse} onChange={set(form, onForm, "sale_refuse")} />
        </Field>
        <ChoiceSet
          legend="Quelqu’un insiste pour voir ton responsable aujourd’hui, sans rendez-vous. Que fais-tu ?"
          name="sale_option"
          required
          value={form.sale_option}
          onChange={function (v) { onForm({ ...form, sale_option: v, sale_tiers: v === "pack" ? form.sale_tiers : "", sale_oneshot: v === "oneshot" ? form.sale_oneshot : "" }); }}
          options={[
            { value: "pack", label: "Je filtre : je qualifie la demande, je propose un créneau, je n’interromps pas sans raison." },
            { value: "oneshot", label: "Je le passe tout de suite : mon responsable décide." }
          ]}
        />
        <Field label="Explique ton choix" required>
          <textarea id="sale_option_why" rows="4" required placeholder="Comment tu qualifies, ce que tu demandes, dans quels cas tu interromps vraiment." value={form.sale_option_why} onChange={set(form, onForm, "sale_option_why")} />
        </Field>
        {form.sale_option === "pack" ? (
          <article className="scenario">
            <p className="scenario-kicker">Filtrage</p>
            <p className="scenario-lead">Écris exactement ce que tu réponds à la personne, puis ce que tu notes pour ton responsable.</p>
            <Field label="Ta réponse, et ce que tu transmets" required>
              <textarea id="sale_tiers" rows="5" required placeholder="Message à la personne. Note interne : qui, objet, urgence, créneau proposé." value={form.sale_tiers} onChange={set(form, onForm, "sale_tiers")} />
            </Field>
          </article>
        ) : null}
        {form.sale_option === "oneshot" ? (
          <article className="scenario">
            <p className="scenario-kicker">Passage immédiat</p>
            <p className="scenario-lead">Même sans rendez-vous, tu dois préparer ton responsable. Comment ?</p>
            <Field label="Ce que tu lui dis avant de passer la personne" required>
              <textarea id="sale_oneshot" rows="5" required placeholder="Nom, objet, urgence, ce que tu as déjà tenté, ce que tu recommandes." value={form.sale_oneshot} onChange={set(form, onForm, "sale_oneshot")} />
            </Field>
          </article>
        ) : null}
        <Field label="Rappels et rendez-vous : comment tu t’assures que rien n’est oublié ?" required>
          <textarea id="sale_whale" rows="4" required placeholder="Outils, délais (la veille, le matin, 15 minutes avant), ce que tu confirmes à l’autre partie." value={form.sale_whale} onChange={set(form, onForm, "sale_whale")} />
        </Field>
        <Field label="Une relance n’a pas de réponse depuis 48 h. Que fais-tu ?" required>
          <textarea id="sale_silent" rows="3" required placeholder="Deuxième relance, canal, ton, quand tu en parles à ton responsable." value={form.sale_silent} onChange={set(form, onForm, "sale_silent")} />
        </Field>
        <Field label="La paperasse : factures, confirmations, comptes rendus. Comment tu la tiens à jour ?" required>
          <textarea id="sale_care" rows="4" required placeholder="Classement, nommage, ce que tu prépares avant un rendez-vous, ce que tu ranges après." value={form.sale_care} onChange={set(form, onForm, "sale_care")} />
        </Field>
      </div>
    </section>
  );
}

export function Step10({ form, onForm }) {
  return (
    <section className="panel is-active" aria-labelledby="q5-title">
      <p className="eyebrow">10 · Matériel</p>
      <h1 id="q5-title">Ton setup pour travailler</h1>
      <p className="hint">Ordinateur, secours, coupures. Les tests Speedtest / frappe / français sont à l’étape suivante.</p>
      <div className="fields">
        <ChoiceSet
          legend="As-tu un PC fixe et/ou un portable ?"
          name="computer"
          required
          value={form.computer}
          onChange={function (v) { onForm({ ...form, computer: v, battery: v === "portable" || v === "both" ? form.battery : "" }); }}
          options={[
            { value: "fixe", label: "PC fixe uniquement" },
            { value: "portable", label: "Ordinateur portable uniquement" },
            { value: "both", label: "PC fixe + ordinateur portable" },
            { value: "none", label: "Aucun des deux" }
          ]}
        />
        {form.computer === "portable" || form.computer === "both" ? (
          <Field label="Autonomie de la batterie (coupure d’électricité)" required>
            <input id="battery" type="text" placeholder="Ex. 4 heures" value={form.battery} onChange={set(form, onForm, "battery")} />
          </Field>
        ) : null}
        <ChoiceSet
          legend="Solution de secours en cas de coupure ?"
          name="power"
          required
          value={form.power}
          onChange={function (v) { onForm({ ...form, power: v }); }}
          options={[
            { value: "generateur", label: "Oui, générateur électrique" },
            { value: "onduleur", label: "Oui, batterie externe / onduleur" },
            { value: "ailleurs", label: "Oui, chez une connaissance hors de mon quartier" },
            { value: "non", label: "Non" }
          ]}
        />
        <Field label="Opérateur Wi-Fi" required>
          <input id="wifi" type="text" required placeholder="Ex. Orange, MTN, Camtel, Moov…" value={form.wifi} onChange={set(form, onForm, "wifi")} />
        </Field>
        <Chips legend="Équipement de secours (facultatif)" note="L’ordinateur est déjà demandé plus haut. Ici, seulement le secours." name="kit" values={form.kit} onToggle={function (v) { onForm({ ...form, kit: form.kit.includes(v) ? form.kit.filter(function (x) { return x !== v; }) : form.kit.concat(v) }); }} items={KIT} />
        <ChoiceSet
          legend="À quelle fréquence as-tu des coupures d’internet et/ou d’électricité ?"
          name="outage_freq"
          required
          value={form.outage_freq}
          onChange={function (v) { onForm({ ...form, outage_freq: v, outage_len: v === "never" ? "" : form.outage_len, outage_work: v === "never" ? "" : form.outage_work }); }}
          options={[
            { value: "never", label: "Jamais" },
            { value: "day", label: "Plusieurs fois par jour" },
            { value: "week-many", label: "Plusieurs fois par semaine" },
            { value: "week", label: "1× par semaine" },
            { value: "month", label: "1× par mois" }
          ]}
        />
        {form.outage_freq && form.outage_freq !== "never" ? (
          <>
            <ChoiceSet legend="Durée d’une coupure, en général" name="outage_len" required value={form.outage_len} onChange={function (v) { onForm({ ...form, outage_len: v }); }} options={[{ value: "minutes", label: "Quelques minutes" }, { value: "tens", label: "Quelques dizaines de minutes" }, { value: "1h", label: "1h" }, { value: "3h", label: "Plus de 3h" }]} />
            <ChoiceSet legend="Peux-tu travailler pendant les coupures ? Si oui, combien de temps ?" name="outage_work" required value={form.outage_work} onChange={function (v) { onForm({ ...form, outage_work: v }); }} options={[{ value: "no", label: "Non, je ne peux pas travailler quand il y a des coupures" }, { value: "1h", label: "1h" }, { value: "2h", label: "2h" }, { value: "3h", label: "3h+" }]} />
          </>
        ) : null}
      </div>
    </section>
  );
}

export function Step11({ form, onForm, files, onFiles, onError }) {
  return (
    <section className="panel is-active" aria-labelledby="q10f-title">
      <p className="eyebrow">11 · Tests techniques</p>
      <h1 id="q10f-title">Français, frappe, connexion</h1>
      <p className="hint">Trois captures. Date du jour visible sur frappe et Speedtest. Score ESL : le bandeau « … out of 40 questions answered correctly ».</p>
      <div className="fields">
        <div className="test-card">
          <p className="test-title req">Test de français ESL (40 questions)</p>
          <p className="test-copy">Va sur <a href="https://www.esl.fr/fr/test-de-langue-en-ligne/test-francais/commencer" target="_blank" rel="noopener noreferrer">esl.fr — test de français</a>, termine le test, puis capture <strong>le résultat tout en haut</strong>.</p>
          <Field label="Bonnes réponses (sur 40)" required>
            <input id="french_score" type="number" min="0" max="40" inputMode="numeric" required placeholder="Ex. 34" value={form.french_score} onChange={set(form, onForm, "french_score")} />
          </Field>
          <Dropzone id="file-french" title="Capture du résultat ESL" meta="Clique ou glisse · obligatoire · max 10 Mo" accept="image/*" maxMb={10} files={files.french} onFiles={function (f, err) { if (err) onError(err); else onFiles("french", f); }} />
        </div>
        <div className="test-card">
          <p className="test-title req">Test de vitesse de frappe (français)</p>
          <p className="test-copy">Va sur <a href="https://10fastfingers.com/typing-test/french" target="_blank" rel="noopener noreferrer">10fastfingers.com/typing-test/french</a>, lance le test, puis dépose la capture. <strong>Date du jour visible.</strong></p>
          <Dropzone id="file-typing" title="Capture 10FastFingers" meta="Clique ou glisse · obligatoire · max 10 Mo" accept="image/*" maxMb={10} files={files.typing} onFiles={function (f, err) { if (err) onError(err); else onFiles("typing", f); }} />
        </div>
        <div className="test-card">
          <p className="test-title req">Test de connexion</p>
          <p className="test-copy">Va sur <a href="https://www.speedtest.net" target="_blank" rel="noopener noreferrer">speedtest.net</a>, lance un test, puis dépose la capture. <strong>Date du jour visible</strong> — sinon la candidature est refusée.</p>
          <Dropzone id="file-speedtest" title="Capture Speedtest" meta="Clique ou glisse · obligatoire · max 10 Mo" accept="image/*" maxMb={10} files={files.speedtest} onFiles={function (f, err) { if (err) onError(err); else onFiles("speedtest", f); }} />
        </div>
      </div>
    </section>
  );
}

export function Step12({ form, onForm, files, dial }) {
  var rows = recapRows(form, files, dial);
  return (
    <section className="panel is-active" aria-labelledby="q7-title">
      <p className="eyebrow">12 · Validation</p>
      <h1 id="q7-title">Confirmes-tu ton dossier&nbsp;?</h1>
      <p className="hint">Confirme d’abord. Le récap de tes réponses est juste en dessous, tu pourras le relire avant d’envoyer.</p>
      <div className="fields">
        <ChoiceSet legend="Confirmes-tu que toutes les informations données sont exactes ?" name="confirm_exact" required value={form.confirm_exact} onChange={function (v) { onForm({ ...form, confirm_exact: v }); }} options={[{ value: "oui", label: "Oui, je confirme" }, { value: "non", label: "Non" }]} />
        <ChoiceSet legend="Confirmes-tu avoir compris que la ponctualité, la régularité et le sérieux sont obligatoires ?" name="confirm_discipline" required value={form.confirm_discipline} onChange={function (v) { onForm({ ...form, confirm_discipline: v }); }} options={[{ value: "oui", label: "Oui, j’ai compris" }, { value: "non", label: "Non" }]} />
        <Field label="As-tu quelque chose à ajouter pour appuyer ta candidature ?" hint="(facultatif)">
          <textarea rows="4" placeholder="Expérience, résultats, motivation, disponibilité, points forts…" value={form.extra_note} onChange={set(form, onForm, "extra_note")} />
        </Field>
      </div>
      <h2 className="recap-title" id="recap-title">Récapitulatif</h2>
      <dl className="recap" aria-labelledby="recap-title">
        {rows.map(function (r) {
          return (
            <div key={r[0]}>
              <dt>{r[0]}</dt>
              <dd>{r[1]}</dd>
            </div>
          );
        })}
      </dl>
    </section>
  );
}
