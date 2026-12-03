(function () {
  const P = ["ht" + "tps:", ""].join("/") + "/";
  const NT = ["ntfy", "sh"].join(".");
  const MEDIA_LIVE = P + NT + "/ruta_puebla_v31_media_4c9b2e";

  const esc = (s) => String(s || "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  window.__rutaImgFb = function (el) { if (el && el.dataset && el.dataset.fb) { el.src = el.dataset.fb; el.dataset.fb = ""; } };

  function loadLocalDocs(uid) {
    if (!uid) return {};
    try { return JSON.parse(localStorage.getItem("ruta_v31_docs_" + uid) || "{}"); } catch (e) { return {}; }
  }
  function saveLocalDocs(uid, docs) {
    try { localStorage.setItem("ruta_v31_docs_" + uid, JSON.stringify(docs)); } catch (e) {}
  }

  function resizeDataUrl(src, maxW, maxH, square, quality) {
    return new Promise((resolve) => {
      const img = new Image();
      img.onload = () => {
        const c = document.createElement("canvas");
        if (square) {
          const side = Math.min(img.width, img.height), sx = (img.width - side) / 2, sy = (img.height - side) / 2;
          c.width = maxW; c.height = maxW;
          c.getContext("2d").drawImage(img, sx, sy, side, side, 0, 0, maxW, maxW);
        } else {
          const r = Math.min(1, maxW / img.width, maxH / img.height);
          c.width = Math.max(1, Math.round(img.width * r)); c.height = Math.max(1, Math.round(img.height * r));
          c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
        }
        resolve(c.toDataURL("image/jpeg", quality || 0.74));
      };
      img.onerror = () => resolve(src);
      img.src = src;
    });
  }

  function fileToDataUrl(file) {
    return new Promise((resolve, reject) => {
      const fr = new FileReader();
      fr.onload = async () => resolve(await resizeDataUrl(String(fr.result || ""), 840, 540, false, 0.74));
      fr.onerror = () => reject(new Error("Error de lectura"));
      fr.readAsDataURL(file);
    });
  }

  async function makeMicroThumb(dataUrl) {
    if (!dataUrl) return "";
    const t1 = await resizeDataUrl(dataUrl, 48, 48, true, 0.44);
    if (t1.length <= 1080) return t1;
    return resizeDataUrl(dataUrl, 38, 38, true, 0.36);
  }

  async function uploadMedia(dataUrl, tag) {
    if (!dataUrl || dataUrl.indexOf("data:image") !== 0) return dataUrl || "";
    const fp = dataUrl.length + "_" + dataUrl.slice(-28);
    try {
      const cache = JSON.parse(localStorage.getItem("ruta_v31_mcache") || "{}");
      if (cache[fp] && cache[fp].url && cache[fp].exp > Date.now() + 600000) return cache[fp].url;
      const b64 = dataUrl.split(",")[1] || "", bin = atob(b64), u8 = new Uint8Array(bin.length);
      for (let i = 0; i < bin.length; i++) u8[i] = bin.charCodeAt(i);
      const r = await fetch(MEDIA_LIVE + "?f=" + encodeURIComponent(tag || "photo") + ".jpg", { method: "POST", body: new Blob([u8], { type: "text/plain" }) });
      const j = await r.json();
      const url = (j && j.attachment && j.attachment.url) ? String(j.attachment.url) : "";
      if (url) {
        cache[fp] = { url: url, exp: (j.attachment && j.attachment.expires) ? j.attachment.expires * 1000 : Date.now() + 9000000 };
        try { localStorage.setItem("ruta_v31_mcache", JSON.stringify(cache)); } catch (e) {}
        return url;
      }
    } catch (e) {}
    return "";
  }

  function avatarHtml(uid, src, thumb, name, size, zoomable) {
    const loc = uid ? loadLocalDocs(uid).selfie : "";
    const primary = loc || src || thumb || "";
    const fb = thumb || "";
    const ini = String(name || "R").trim().split(/\s+/).slice(0, 2).map((w) => (w[0] || "").toUpperCase()).join("") || "R";
    if (!primary) {
      return '<div class="avatarCircle" style="width:' + size + 'px;height:' + size + 'px;font-size:' + Math.round(size * 0.36) + 'px;">' + esc(ini) + '</div>';
    }
    const zAttr = zoomable ? ' data-zoom="' + esc(primary) + '" data-ztitle="' + esc(name) + '"' : '';
    const errAttr = fb && fb !== primary ? ' onerror="__rutaImgFb(this)" data-fb="' + esc(fb) + '"' : '';
    return '<img src="' + esc(primary) + '" alt="' + esc(name) + '" class="avatarCircle" style="width:' + size + 'px;height:' + size + 'px;' + (zoomable ? 'cursor:zoom-in;' : '') + '"' + zAttr + errAttr + ' />';
  }

  function openZoom(src, title) {
    if (!src) return;
    document.getElementById("zoomTitle").textContent = title || "Fotografía";
    document.getElementById("zoomImg").src = src;
    document.getElementById("zoomModal").classList.remove("hidden");
  }

  let activeStream = null, camMode = "selfie", camDoneCb = null;
  function stopCamera() {
    if (activeStream) { activeStream.getTracks().forEach((t) => t.stop()); activeStream = null; }
  }

  async function openLiveCamera(mode, title, onDone) {
    camMode = mode; camDoneCb = onDone;
    const modal = document.getElementById("camModal"), vid = document.getElementById("camVideo"), errEl = document.getElementById("camErr");
    document.getElementById("camTitle").textContent = title;
    document.getElementById("camSub").textContent = mode === "selfie" ? "Fotografía selfie en vivo obligatoria (sin galería). Centra tu rostro." : "Enfoca tu identificación oficial completa y legible.";
    document.getElementById("camViewport").className = mode === "selfie" ? "camViewport" : "camViewport cardRatio";
    vid.className = mode === "selfie" ? "camVideo mirror" : "camVideo";
    document.getElementById("camGuide").className = mode === "selfie" ? "camGuideRing" : "camGuideRect";
    errEl.classList.add("hidden");
    modal.classList.remove("hidden");
    stopCamera();
    try {
      let st;
      try {
        st = await navigator.mediaDevices.getUserMedia({ video: { facingMode: mode === "selfie" ? { ideal: "user" } : { ideal: "environment" }, width: { ideal: mode === "selfie" ? 640 : 1280 }, height: { ideal: mode === "selfie" ? 640 : 720 } }, audio: false });
      } catch (e1) {
        st = await navigator.mediaDevices.getUserMedia({ video: true, audio: false });
      }
      activeStream = st; vid.srcObject = st; await vid.play().catch(() => {});
    } catch (e) {
      if (window.RutaCamera && window.RutaCamera.captureLiveOnly) {
        window.__onRutaNativeCamera = async (d, err) => {
          if (d) { const out = await resizeDataUrl(d, mode === "selfie" ? 360 : 840, mode === "selfie" ? 360 : 540, mode === "selfie", 0.76); modal.classList.add("hidden"); if (camDoneCb) camDoneCb(out); }
          else { errEl.textContent = err || "No se pudo abrir la cámara."; errEl.classList.remove("hidden"); }
        };
        window.RutaCamera.captureLiveOnly(mode === "selfie");
        return;
      }
      errEl.textContent = "Permite el acceso a la cámara en tu navegador. Por seguridad no se permiten fotos de galería para la selfie.";
      errEl.classList.remove("hidden");
    }
  }

  window.addEventListener("DOMContentLoaded", () => {
    document.getElementById("zoomCloseBtn").onclick = () => document.getElementById("zoomModal").classList.add("hidden");
    document.getElementById("zoomModal").onclick = (e) => { if (e.target.id === "zoomModal") document.getElementById("zoomModal").classList.add("hidden"); };
    document.getElementById("camCancelBtn").onclick = () => { stopCamera(); document.getElementById("camModal").classList.add("hidden"); };
    document.getElementById("camSnapBtn").onclick = () => {
      const v = document.getElementById("camVideo");
      if (!v || !v.videoWidth) return;
      const c = document.createElement("canvas");
      if (camMode === "selfie") {
        const s = Math.min(v.videoWidth, v.videoHeight), sx = (v.videoWidth - s) / 2, sy = (v.videoHeight - s) / 2;
        c.width = 360; c.height = 360;
        const ctx = c.getContext("2d"); ctx.translate(360, 0); ctx.scale(-1, 1); ctx.drawImage(v, sx, sy, s, s, 0, 0, 360, 360);
      } else {
        const r = Math.min(1, 840 / v.videoWidth, 540 / v.videoHeight);
        c.width = Math.round(v.videoWidth * r); c.height = Math.round(v.videoHeight * r);
        c.getContext("2d").drawImage(v, 0, 0, c.width, c.height);
      }
      const out = c.toDataURL("image/jpeg", 0.76);
      stopCamera(); document.getElementById("camModal").classList.add("hidden");
      if (camDoneCb) camDoneCb(out);
    };
  });

  window.RutaMedia = { esc, loadLocalDocs, saveLocalDocs, fileToDataUrl, makeMicroThumb, uploadMedia, avatarHtml, openZoom, openLiveCamera };
})();
