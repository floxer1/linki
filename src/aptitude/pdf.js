import { dossierFileName, dossierSections } from "./dossier.js";

var PAGE_W = 595;
var PAGE_H = 842;
var MARGIN = 48;
var MAX_W = PAGE_W - MARGIN * 2;

function latin1(str) {
  return String(str == null ? "" : str)
    .normalize("NFC")
    .replace(/œ/g, "oe").replace(/Œ/g, "OE")
    .replace(/æ/g, "ae").replace(/Æ/g, "AE")
    .replace(/Ÿ/g, "Y")
    .replace(/[‘’‛]/g, "'").replace(/[“”„]/g, '"')
    .replace(/[—–−]/g, "-").replace(/…/g, "...")
    .replace(/€/g, "EUR").replace(/•/g, "-").replace(/×/g, "x")
    .replace(/\u00a0/g, " ")
    .replace(/[^\x09\x0a\x0d\x20-\xff]/g, "");
}

function bytes(str) {
  var s = String(str);
  var out = new Uint8Array(s.length);
  for (var i = 0; i < s.length; i++) out[i] = s.charCodeAt(i) & 255;
  return out;
}

function pdfStr(str) {
  var s = latin1(str);
  var out = "(";
  for (var i = 0; i < s.length; i++) {
    var c = s.charCodeAt(i);
    if (c === 40 || c === 41 || c === 92) out += "\\" + s.charAt(i);
    else if (c < 32 || c > 126) out += "\\" + ("000" + c.toString(8)).slice(-3);
    else out += s.charAt(i);
  }
  return out + ")";
}

function wrap(text, max) {
  var raw = latin1(text == null ? "—" : text).replace(/\r\n/g, "\n");
  var lines = [];
  raw.split("\n").forEach(function (para) {
    var words = para.split(/\s+/);
    var line = "";
    words.forEach(function (w) {
      var next = line ? line + " " + w : w;
      if (next.length > max && line) {
        lines.push(line);
        line = w;
      } else {
        line = next;
      }
    });
    lines.push(line);
  });
  return lines.length ? lines : ["—"];
}

function concat(parts) {
  var total = 0;
  parts.forEach(function (p) { total += p.length; });
  var out = new Uint8Array(total);
  var off = 0;
  parts.forEach(function (p) { out.set(p, off); off += p.length; });
  return out;
}

function isImageFile(file) {
  if (!file) return false;
  if (file.type && file.type.indexOf("image/") === 0) return true;
  return /\.(png|jpe?g|gif|webp|bmp|heic|heif|avif)$/i.test(file.name || "");
}

function fileToJpeg(file) {
  return new Promise(function (resolve) {
    if (!isImageFile(file)) {
      resolve(null);
      return;
    }
    var url = URL.createObjectURL(file);
    var img = new Image();
    img.onload = function () {
      var max = 1100;
      var w = img.naturalWidth || 1;
      var h = img.naturalHeight || 1;
      if (w > max) { h = Math.round(h * max / w); w = max; }
      if (h > max) { w = Math.round(w * max / h); h = max; }
      var canvas = document.createElement("canvas");
      canvas.width = w;
      canvas.height = h;
      var ctx = canvas.getContext("2d");
      ctx.fillStyle = "#fff";
      ctx.fillRect(0, 0, w, h);
      ctx.drawImage(img, 0, 0, w, h);
      canvas.toBlob(function (blob) {
        URL.revokeObjectURL(url);
        if (!blob) { resolve(null); return; }
        blob.arrayBuffer().then(function (buf) {
          resolve({ w: w, h: h, bytes: new Uint8Array(buf), name: file.name });
        });
      }, "image/jpeg", 0.78);
    };
    img.onerror = function () {
      URL.revokeObjectURL(url);
      resolve(null);
    };
    img.src = url;
  });
}

export async function downloadDossierPdf(form, files, dialCountry) {
  var data = dossierSections(form, files, dialCountry);
  var jpegs = [];
  for (var i = 0; i < data.images.length; i++) {
    var converted = await fileToJpeg(data.images[i].file);
    jpegs.push({
      title: data.images[i].title,
      jpeg: converted,
      name: data.images[i].file && data.images[i].file.name
    });
  }

  var objects = [];
  function addText(s) {
    objects.push(bytes(s));
    return objects.length;
  }
  function addBin(u8) {
    objects.push(u8);
    return objects.length;
  }

  var fontId = addText("<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>");
  var fontBId = addText("<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>");

  var imageIds = [];
  jpegs.forEach(function (item) {
    if (!item.jpeg) {
      imageIds.push(0);
      return;
    }
    var j = item.jpeg;
    var header = bytes(
      "<< /Type /XObject /Subtype /Image /Width " + j.w +
      " /Height " + j.h +
      " /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length " +
      j.bytes.length + " >>\nstream\n"
    );
    imageIds.push(addBin(concat([header, j.bytes, bytes("\nendstream")])));
  });

  var pagesOps = [];
  var ops = [];
  var y = 0;

  function flushPage() {
    if (ops.length) pagesOps.push(ops);
    ops = [];
    y = PAGE_H - 56;
  }

  function ensure(h) {
    if (y - h < 52) flushPage();
  }

  function paint(size, bold, r, g, b, x, yy, text) {
    ops.push(
      "BT /" + (bold ? "FB" : "F1") + " " + size + " Tf " +
      r.toFixed(3) + " " + g.toFixed(3) + " " + b.toFixed(3) + " rg " +
      x.toFixed(1) + " " + yy.toFixed(1) + " Td " + pdfStr(text) + " Tj ET"
    );
  }

  flushPage();
  paint(18, true, 0.18, 0.15, 0.1, MARGIN, y, "Mes Jobs en Ligne");
  y -= 22;
  paint(12, false, 0.45, 0.38, 0.22, MARGIN, y, "Dossier d'aptitude - assistant virtuel");
  y -= 18;
  paint(10, false, 0.45, 0.45, 0.45, MARGIN, y, new Date().toLocaleString("fr-FR"));
  y -= 24;
  ops.push("0.83 0.705 0.416 RG 1.2 w " + MARGIN + " " + y + " m " + (PAGE_W - MARGIN) + " " + y + " l S");
  y -= 28;

  data.sections.forEach(function (section) {
    ensure(36);
    paint(14, true, 0.18, 0.15, 0.1, MARGIN, y, section.title);
    y -= 20;
    section.rows.forEach(function (row) {
      var labelLines = wrap(row.label, 22);
      var valueLines = wrap(row.value, 48);
      var n = Math.max(labelLines.length, valueLines.length);
      ensure(n * 15 + 10);
      for (var li = 0; li < n; li++) {
        if (labelLines[li]) paint(10, true, 0.35, 0.32, 0.28, MARGIN, y, labelLines[li]);
        if (valueLines[li]) paint(11, false, 0.12, 0.11, 0.1, MARGIN + 150, y, valueLines[li]);
        y -= 15;
      }
      y -= 8;
    });
    y -= 10;
  });

  if (jpegs.length) {
    ensure(40);
    paint(13, true, 0.18, 0.15, 0.1, MARGIN, y, "Captures et pieces");
    y -= 20;
    jpegs.forEach(function (item, idx) {
      ensure(28);
      paint(10, true, 0.35, 0.32, 0.28, MARGIN, y, item.title + (item.name ? " — " + item.name : ""));
      y -= 14;
      if (!item.jpeg) {
        paint(10, false, 0.45, 0.45, 0.45, MARGIN, y, "Fichier non affichable ici. Joins-le avec le PDF.");
        y -= 18;
        return;
      }
      var j = item.jpeg;
      var drawW = MAX_W;
      var drawH = j.h * (drawW / j.w);
      if (drawH > 360) { drawH = 360; drawW = j.w * (drawH / j.h); }
      ensure(drawH + 24);
      var yImg = y - drawH;
      ops.push(
        "q " + drawW.toFixed(1) + " 0 0 " + drawH.toFixed(1) + " " +
        MARGIN + " " + yImg.toFixed(1) + " cm /Im" + idx + " Do Q"
      );
      y = yImg - 16;
    });
  }

  pagesOps.push(ops);

  var xobjDecl = jpegs.map(function (item, idx) {
    return imageIds[idx] ? "/Im" + idx + " " + imageIds[idx] + " 0 R" : "";
  }).filter(Boolean).join(" ");

  var contentIds = pagesOps.map(function (pageOps) {
    var stream = pageOps.join("\n");
    return addText("<< /Length " + bytes(stream).length + " >>\nstream\n" + stream + "\nendstream");
  });
  var pagesId = objects.length + pagesOps.length + 1;
  var pageIds = contentIds.map(function (cid) {
    return addText(
      "<< /Type /Page /Parent " + pagesId + " 0 R /MediaBox [0 0 " + PAGE_W + " " + PAGE_H +
      "] /Contents " + cid + " 0 R /Resources << /Font << /F1 " + fontId +
      " 0 R /FB " + fontBId + " 0 R >> /XObject << " + xobjDecl + " >> >> >>"
    );
  });
  var treeId = addText("<< /Type /Pages /Kids [" + pageIds.map(function (id) { return id + " 0 R"; }).join(" ") + "] /Count " + pageIds.length + " >>");
  if (treeId !== pagesId) throw new Error("PDF pages tree id mismatch");
  var catalogId = addText("<< /Type /Catalog /Pages " + pagesId + " 0 R >>");

  var chunks = [bytes("%PDF-1.4\n")];
  var offsets = [0];
  var pos = chunks[0].length;
  objects.forEach(function (body, i) {
    offsets.push(pos);
    var head = bytes((i + 1) + " 0 obj\n");
    var tail = bytes("\nendobj\n");
    chunks.push(head, body, tail);
    pos += head.length + body.length + tail.length;
  });
  var xrefPos = pos;
  var xref = "xref\n0 " + (objects.length + 1) + "\n0000000000 65535 f \n";
  for (var n = 1; n <= objects.length; n++) {
    xref += ("0000000000" + offsets[n]).slice(-10) + " 00000 n \n";
  }
  chunks.push(bytes(xref));
  chunks.push(bytes(
    "trailer\n<< /Size " + (objects.length + 1) + " /Root " + catalogId + " 0 R >>\nstartxref\n" + xrefPos + "\n%%EOF"
  ));

  var blob = new Blob([concat(chunks)], { type: "application/pdf" });
  var href = URL.createObjectURL(blob);
  var a = document.createElement("a");
  a.href = href;
  a.download = dossierFileName(form);
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(function () { URL.revokeObjectURL(href); }, 4000);
}
