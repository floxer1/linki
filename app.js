(function () {
  "use strict";

  var modal = document.getElementById("modal");
  var modalClose = document.getElementById("modal-close");
  var modalIcon = document.getElementById("modal-icon");
  var modalTitle = document.getElementById("modal-title");
  var btnCopy = document.getElementById("btn-copy");
  var btnOpen = document.getElementById("btn-open");
  var copiedToast = document.getElementById("copied-toast");
  var copyHint = document.getElementById("copy-hint");
  var tiktokTuto = document.getElementById("tiktok-tuto");
  var page = document.querySelector(".page");
  var currentUrl = "";
  var lastFocus = null;

  function isConfiguredUrl(u) {
    return /^https?:\/\//i.test(u) && !/REMPLACER_/i.test(u);
  }

  function ua() {
    return navigator.userAgent || navigator.vendor || "";
  }

  function isInAppBrowser() {
    return (
      /tiktok|musical_ly|instagram|fbav|fban|snapchat|twitter|line\//i.test(ua()) ||
      /wv\)|webview/i.test(ua())
    );
  }

  function isTikTokBrowser() {
    return /tiktok|musical_ly/i.test(ua());
  }

  function openModal(url, name, iconEl) {
    currentUrl = url;
    lastFocus = document.activeElement;
    copiedToast.classList.remove("show");
    copyHint.style.display = "";
    modalIcon.textContent = "";
    if (iconEl) modalIcon.appendChild(iconEl.cloneNode(true));
    modalTitle.textContent = name ? "Ouvrir\u00a0: " + name : "Ouvrir le lien";
    tiktokTuto.classList.toggle("show", isTikTokBrowser());
    modal.classList.add("active");
    modal.setAttribute("aria-hidden", "false");
    if (page) page.setAttribute("inert", "");
    modalClose.focus();
  }

  function closeModal() {
    modal.classList.remove("active");
    modal.setAttribute("aria-hidden", "true");
    currentUrl = "";
    if (page) page.removeAttribute("inert");
    if (lastFocus && typeof lastFocus.focus === "function") lastFocus.focus();
    lastFocus = null;
  }

  function copyLink() {
    if (!currentUrl) return;

    function done() {
      copiedToast.classList.add("show");
      copyHint.style.display = "none";
    }

    function fallback() {
      var i = document.createElement("input");
      i.value = currentUrl;
      i.style.position = "fixed";
      i.style.opacity = "0";
      document.body.appendChild(i);
      i.select();
      i.setSelectionRange(0, 99999);
      try {
        document.execCommand("copy");
      } catch (e) {}
      document.body.removeChild(i);
      done();
    }

    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(currentUrl).then(done, fallback);
    } else {
      fallback();
    }
  }

  function openInBrowser() {
    if (!currentUrl) return;
    if (/android/i.test(navigator.userAgent)) {
      window.location.href =
        "intent://" +
        currentUrl.replace(/^https?:\/\//, "") +
        "#Intent;scheme=https;end";
    } else {
      window.open(currentUrl, "_blank", "noopener,noreferrer");
    }
  }

  document.querySelectorAll(".region-toggle").forEach(function (toggle) {
    toggle.addEventListener("click", function () {
      var region = toggle.closest(".region");
      var panel = region.querySelector(".region-panel");
      var willOpen = !region.classList.contains("open");

      document.querySelectorAll(".region.open").forEach(function (r) {
        r.classList.remove("open");
        r.querySelector(".region-toggle").setAttribute("aria-expanded", "false");
        r.querySelector(".region-panel").hidden = true;
      });

      if (willOpen) {
        region.classList.add("open");
        toggle.setAttribute("aria-expanded", "true");
        panel.hidden = false;
      }
    });
  });

  document.querySelectorAll(".link-card").forEach(function (card) {
    var url = card.getAttribute("data-url") || "";

    if (!isConfiguredUrl(url)) {
      card.setAttribute("aria-disabled", "true");
      console.warn(
        '[Mes Jobs en Ligne] Lien non configuré pour "' +
          card.getAttribute("data-name") +
          '" : ' +
          url
      );
    }

    card.addEventListener("click", function (e) {
      e.preventDefault();
      if (!isConfiguredUrl(url)) return;
      var name = card.getAttribute("data-name");
      var iconEl = card.querySelector(".btn-ico");
      if (isInAppBrowser()) {
        openModal(url, name, iconEl);
      } else {
        window.open(url, "_blank", "noopener,noreferrer");
      }
    });
  });

  btnCopy.addEventListener("click", copyLink);
  btnOpen.addEventListener("click", openInBrowser);
  modalClose.addEventListener("click", closeModal);
  modal.addEventListener("click", function (e) {
    if (e.target === modal) closeModal();
  });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && modal.classList.contains("active")) closeModal();
  });
})();
