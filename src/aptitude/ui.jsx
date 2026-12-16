import { useEffect, useId, useMemo, useRef, useState } from "react";
import { COUNTRIES } from "../data/countries.js";
import { digits, filterCountries, flagUrl } from "../lib/phone.js";

export function Field({ label, required, hint, children }) {
  return (
    <label className="field">
      <span>
        {label}
        {hint ? <em className="opt">{hint}</em> : null}
      </span>
      {children}
    </label>
  );
}

export function ChoiceSet({ legend, name, value, onChange, options, required, className }) {
  return (
    <fieldset className={"choice-set" + (className ? " " + className : "")}>
      <legend>{legend}</legend>
      {options.map(function (opt) {
        return (
          <label className="choice" key={opt.value}>
            <input
              type="radio"
              id={name + "-" + opt.value}
              name={name}
              value={opt.value}
              required={required}
              checked={value === opt.value}
              onChange={function () { onChange(opt.value); }}
            />
            <span>{opt.label}</span>
          </label>
        );
      })}
    </fieldset>
  );
}

export function Chips({ legend, name, values, onToggle, items, note }) {
  return (
    <fieldset className="chip-set">
      {legend ? <legend>{legend}</legend> : null}
      {note ? <p className="field-note">{note}</p> : null}
      <div className="chip-grid">
        {items.map(function (item) {
          var val = item[0];
          var label = item[1];
          return (
            <label className="chip" key={val}>
              <input
                type="checkbox"
                name={name}
                value={val}
                checked={values.includes(val)}
                onChange={function () { onToggle(val); }}
              />
              <span>{label}</span>
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}

function isImageFile(file) {
  if (file.type && file.type.indexOf("image/") === 0) return true;
  return /\.(png|jpe?g|gif|webp|bmp|heic|heif|avif)$/i.test(file.name);
}

export function Dropzone({ title, meta, accept, maxMb, multiple, files, onFiles, id, optional }) {
  var reactId = useId();
  var inputId = id || reactId;
  var [drag, setDrag] = useState(false);
  var names = Array.isArray(files) ? files : files ? [files] : [];
  var [previews, setPreviews] = useState([]);

  useEffect(function () {
    var list = Array.isArray(files) ? files : files ? [files] : [];
    var next = list.map(function (file) {
      var image = isImageFile(file);
      return {
        name: file.name,
        image: image,
        url: image ? URL.createObjectURL(file) : null,
      };
    });
    setPreviews(next);
    return function () {
      next.forEach(function (preview) {
        if (preview.url) URL.revokeObjectURL(preview.url);
      });
    };
  }, [files]);

  function take(list) {
    if (!list || !list.length) return;
    var out = [];
    for (var i = 0; i < list.length; i++) {
      if (list[i].size > maxMb * 1024 * 1024) {
        onFiles(null, "Fichier trop lourd (max " + maxMb + " Mo).");
        return;
      }
      out.push(list[i]);
    }
    onFiles(multiple ? names.concat(out) : out[0], "");
  }

  function remove(index, event) {
    event.preventDefault();
    event.stopPropagation();
    if (multiple) {
      var next = names.filter(function (_, i) { return i !== index; });
      onFiles(next.length ? next : null, "");
    } else {
      onFiles(null, "");
    }
  }

  var galleryId = inputId + "-galerie";
  var cameraId = inputId + "-photo";

  return (
    <div
      className={"dropzone" + (drag ? " is-drag" : "") + (names.length ? " has-files" : "")}
      onDragOver={function (e) { e.preventDefault(); setDrag(true); }}
      onDragLeave={function () { setDrag(false); }}
      onDrop={function (e) {
        e.preventDefault();
        setDrag(false);
        take(e.dataTransfer.files);
      }}
    >
      <input
        id={galleryId}
        className="drop-file"
        type="file"
        accept={accept || "image/*"}
        multiple={multiple}
        onChange={function (e) { take(e.target.files); e.target.value = ""; }}
      />
      <input
        id={cameraId}
        className="drop-file"
        type="file"
        accept="image/*"
        capture="environment"
        multiple={multiple}
        onChange={function (e) { take(e.target.files); e.target.value = ""; }}
      />
      <p className="drop-title">
        {names.length ? "Ta capture est là." : (title || "Une photo nette suffit.")}
        {optional ? <em className="opt">Facultatif</em> : null}
      </p>
      <p className="drop-meta">{names.length ? "Tu peux en choisir une autre." : (meta || "Galerie ou appareil photo.")}</p>
      {previews.length ? (
        <ul className={"drop-previews" + (previews.length > 1 ? " is-many" : "")}>
          {previews.map(function (preview, index) {
            return (
              <li key={preview.name + "-" + index} className={"drop-preview" + (preview.image ? " is-image" : " is-file")}>
                {preview.image && preview.url ? (
                  <img src={preview.url} alt={"Aperçu : " + preview.name} />
                ) : (
                  <span className="drop-file-ico" aria-hidden="true" />
                )}
                <span className="drop-caption">{preview.name}</span>
                <button
                  type="button"
                  className="drop-remove"
                  aria-label={"Retirer " + preview.name}
                  onClick={function (e) { remove(index, e); }}
                >
                  ×
                </button>
              </li>
            );
          })}
        </ul>
      ) : null}
      <div className="drop-actions">
        {names.length ? (
          <>
            <label className="drop-cta is-ghost" htmlFor={galleryId}>Changer la photo</label>
            <label className="drop-cta is-ghost" htmlFor={cameraId}>Reprendre</label>
          </>
        ) : (
          <>
            <label className="drop-cta" htmlFor={galleryId}>Ouvrir la galerie</label>
            <label className="drop-cta is-ghost" htmlFor={cameraId}>Prendre une photo</label>
          </>
        )}
      </div>
    </div>
  );
}

export function ComboCountry({ id, value, iso, onPick, onType }) {
  var [open, setOpen] = useState(false);
  var [q, setQ] = useState(value);
  var [hi, setHi] = useState(0);
  var box = useRef(null);
  var items = useMemo(function () { return filterCountries(COUNTRIES, q).slice(0, 40); }, [q]);

  useEffect(function () { setQ(value); }, [value]);

  useEffect(function () {
    function onDoc(e) {
      if (box.current && !box.current.contains(e.target)) setOpen(false);
    }
    document.addEventListener("mousedown", onDoc);
    return function () { document.removeEventListener("mousedown", onDoc); };
  }, []);

  function pick(c) {
    onPick(c);
    setQ(c.name);
    setOpen(false);
  }

  return (
    <div className={"combo-field" + (iso ? " has-flag" : "")} ref={box}>
      <div className="combo">
        {iso ? <img className="combo-flag flag" src={flagUrl(iso)} width="22" height="16" alt="" /> : null}
        <input
          id={id}
          type="text"
          autoComplete="off"
          value={q}
          placeholder="Tape un pays…"
          onFocus={function () { setOpen(true); setHi(0); }}
          onChange={function (e) {
            setQ(e.target.value);
            setOpen(true);
            setHi(0);
            onType(e.target.value);
          }}
          onKeyDown={function (e) {
            if (!open || !items.length) return;
            if (e.key === "ArrowDown") { e.preventDefault(); setHi(function (n) { return Math.min(n + 1, items.length - 1); }); }
            if (e.key === "ArrowUp") { e.preventDefault(); setHi(function (n) { return Math.max(n - 1, 0); }); }
            if (e.key === "Enter" && items[hi]) { e.preventDefault(); pick(items[hi]); }
            if (e.key === "Escape") setOpen(false);
          }}
        />
      </div>
      {open ? (
        <div className="combo-pop">
          {items.length ? items.map(function (c, i) {
            return (
              <button
                type="button"
                key={c.iso}
                className={"combo-item" + (i === hi ? " is-active" : "")}
                onMouseDown={function (e) { e.preventDefault(); pick(c); }}
              >
                <img className="flag" src={flagUrl(c.iso)} width="22" height="16" alt="" />
                <span>{c.name}</span>
              </button>
            );
          }) : <p className="combo-empty">Aucun pays</p>}
        </div>
      ) : null}
    </div>
  );
}

export function DialPicker({ country, onPick }) {
  var [open, setOpen] = useState(false);
  var [q, setQ] = useState("");
  var box = useRef(null);
  var items = useMemo(function () { return filterCountries(COUNTRIES, q).slice(0, 40); }, [q]);

  function close() {
    setOpen(false);
    setQ("");
  }

  function pick(c) {
    onPick(c);
    close();
  }

  useEffect(function () {
    if (!open) return;
    function onDoc(e) {
      if (box.current && !box.current.contains(e.target)) close();
    }
    function onKey(e) {
      if (e.key === "Escape") close();
    }
    document.addEventListener("pointerdown", onDoc);
    document.addEventListener("keydown", onKey);
    return function () {
      document.removeEventListener("pointerdown", onDoc);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div className={"combo-field" + (open ? " is-open" : "")} ref={box} style={{ margin: 0 }}>
      <button
        type="button"
        className="dial-btn"
        aria-expanded={open}
        aria-haspopup="listbox"
        aria-label={"Indicatif +" + country.dial}
        onClick={function () { setOpen(!open); setQ(""); }}
      >
        <img className="flag" src={flagUrl(country.iso)} width="22" height="16" alt="" />
        <span>+{country.dial}</span>
        <span className="chevron" aria-hidden="true" />
      </button>
      {open ? (
        <div className="combo-pop is-up" role="listbox" aria-label="Indicatif téléphonique">
          <input
            type="search"
            className="combo-search"
            placeholder="Pays ou indicatif…"
            aria-label="Rechercher un pays"
            value={q}
            inputMode="search"
            autoComplete="off"
            autoCorrect="off"
            spellCheck={false}
            onChange={function (e) { setQ(e.target.value); }}
          />
          {items.length ? items.map(function (c) {
            return (
              <button
                type="button"
                key={c.iso}
                role="option"
                aria-selected={c.iso === country.iso}
                className={"combo-item" + (c.iso === country.iso ? " is-active" : "")}
                onPointerDown={function (e) {
                  e.preventDefault();
                  pick(c);
                }}
              >
                <img className="flag" src={flagUrl(c.iso)} width="22" height="16" alt="" />
                <span>{c.name}</span>
                <span className="dial">+{c.dial}</span>
              </button>
            );
          }) : <p className="combo-empty">Aucun pays</p>}
        </div>
      ) : null}
    </div>
  );
}

export function PhoneField({ country, value, onChange }) {
  return (
    <div className="phone-row">
      <DialPicker country={country} onPick={onChange.bind(null, "dial")} />
      <label className="field" style={{ margin: 0 }}>
        <input
          type="tel"
          inputMode="numeric"
          autoComplete="tel-national"
          required
          placeholder={country.min === 9 ? "6XX XXX XXX" : "Numéro local"}
          maxLength={country.max + (country.keepZero ? 0 : 1)}
          value={value}
          onChange={function (e) { onChange("whatsapp", digits(e.target.value)); }}
        />
      </label>
    </div>
  );
}

export { digits };
