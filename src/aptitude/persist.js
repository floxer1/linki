import { emptyFiles, emptyForm } from "./state.js";

var KEY = "mjel-aptitude-draft";
var DB_NAME = "mjel-aptitude";
var STORE = "kv";
var VERSION = 1;
var FILE_KEYS = ["passeport", "cni", "permis", "speedtest", "typing", "french"];
var LIST_KEYS = ["proofs", "langcerts"];

function openDb() {
  return new Promise(function (resolve, reject) {
    if (!window.indexedDB) {
      reject(new Error("no-idb"));
      return;
    }
    var req = indexedDB.open(DB_NAME, 1);
    req.onupgradeneeded = function () {
      var db = req.result;
      if (!db.objectStoreNames.contains(STORE)) db.createObjectStore(STORE);
    };
    req.onsuccess = function () { resolve(req.result); };
    req.onerror = function () { reject(req.error || new Error("idb")); };
  });
}

function idbOp(mode, fn) {
  return openDb().then(function (db) {
    return new Promise(function (resolve, reject) {
      var tx = db.transaction(STORE, mode);
      var store = tx.objectStore(STORE);
      var req = fn(store);
      req.onsuccess = function () { resolve(req.result); };
      req.onerror = function () { reject(req.error); };
      tx.oncomplete = function () { db.close(); };
      tx.onerror = function () { reject(tx.error); };
    });
  });
}

function packFiles(files) {
  var pack = { singles: {}, lists: {} };
  FILE_KEYS.forEach(function (k) {
    pack.singles[k] = files && files[k] ? files[k] : null;
  });
  LIST_KEYS.forEach(function (k) {
    pack.lists[k] = files && files[k] && files[k].length ? files[k].slice() : [];
  });
  return pack;
}

function unpackFiles(pack) {
  var files = emptyFiles();
  if (!pack) return files;
  FILE_KEYS.forEach(function (k) {
    files[k] = pack.singles && pack.singles[k] ? pack.singles[k] : null;
  });
  LIST_KEYS.forEach(function (k) {
    files[k] = pack.lists && pack.lists[k] && pack.lists[k].length ? pack.lists[k].slice() : [];
  });
  return files;
}

function mergeForm(raw) {
  var base = emptyForm();
  if (!raw || typeof raw !== "object") return base;
  Object.keys(base).forEach(function (k) {
    if (raw[k] == null) return;
    if (Array.isArray(base[k])) {
      base[k] = Array.isArray(raw[k]) ? raw[k] : [];
    } else {
      base[k] = raw[k];
    }
  });
  return base;
}

export function isInAppBrowser() {
  var ua = navigator.userAgent || navigator.vendor || "";
  return /tiktok|musical_ly|instagram|fbav|fban|snapchat|twitter|line\//i.test(ua) || /wv\)|webview/i.test(ua);
}

export function isTikTokBrowser() {
  return /tiktok|musical_ly/i.test(navigator.userAgent || "");
}

export function readDraftMeta() {
  try {
    var raw = localStorage.getItem(KEY);
    if (!raw) return null;
    var data = JSON.parse(raw);
    if (!data || data.v !== VERSION || !data.form) return null;
    return data;
  } catch (e) {
    return null;
  }
}

export async function loadDraft() {
  var meta = readDraftMeta();
  if (!meta) return null;
  var files = emptyFiles();
  try {
    var pack = await idbOp("readonly", function (store) { return store.get("files"); });
    files = unpackFiles(pack);
  } catch (e) {}
  return {
    step: Math.max(1, Math.min(12, Number(meta.step) || 1)),
    cursor: Math.max(0, Number(meta.cursor) || 0),
    form: mergeForm(meta.form),
    dialIso: meta.dialIso || "cm",
    thanks: !!meta.thanks,
    pdfDone: !!meta.pdfDone,
    files: files,
    hadFiles: !!meta.hadFiles
  };
}

function isBlank(state) {
  var form = state && state.form;
  if (!form) return true;
  if (state.step > 1 || state.thanks) return false;
  return !form.firstname && !form.lastname && !form.ready && !form.whatsapp;
}

export function saveDraftMeta(state) {
  if (!state) return;
  if (isBlank(state)) {
    var existing = readDraftMeta();
    if (existing && (existing.step > 1 || existing.thanks || (existing.form && existing.form.firstname))) return;
  }
  var files = state.files || emptyFiles();
  var had = FILE_KEYS.some(function (k) { return !!files[k]; }) ||
    LIST_KEYS.some(function (k) { return files[k] && files[k].length; });
  var meta = {
    v: VERSION,
    step: state.step,
    cursor: state.cursor || 0,
    form: state.form,
    dialIso: state.dial && state.dial.iso,
    thanks: !!state.thanks,
    pdfDone: !!state.pdfDone,
    hadFiles: had,
    savedAt: Date.now()
  };
  try {
    localStorage.setItem(KEY, JSON.stringify(meta));
  } catch (e) {}
}

export async function saveDraft(state) {
  if (!state) return;
  if (isBlank(state)) {
    var existing = readDraftMeta();
    if (existing && (existing.step > 1 || existing.thanks || (existing.form && existing.form.firstname))) return;
  }
  saveDraftMeta(state);
  try {
    await idbOp("readwrite", function (store) {
      return store.put(packFiles(state.files), "files");
    });
  } catch (e) {}
}

export async function clearDraft() {
  try { localStorage.removeItem(KEY); } catch (e) {}
  try {
    await idbOp("readwrite", function (store) { return store.delete("files"); });
  } catch (e) {}
}
