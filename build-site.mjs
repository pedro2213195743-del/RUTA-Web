import fs from "node:fs";

const NL = String.fromCharCode(10);
const read = (p) => fs.readFileSync(p, "utf8");
const write = (p, s) => fs.writeFileSync(p, s, "utf8");
const rep = (s, from, to) => s.split(from).join(to);

let css = read("styles.css").trim() + NL + ".native-apk #apkPromoBanner { display: none !important; }" + NL;

let media = read("media.js");
media = rep(
  media,
  `try { return JSON.parse(localStorage.getItem("ruta_v31_docs_" + uid) || "{}"); } catch (e) { return {}; }`,
  `try { const p = JSON.parse(localStorage.getItem("ruta_v31_docs_" + uid) || "{}"); return (p && typeof p === "object") ? p : {}; } catch (e) { return {}; }`
);
media = rep(media, `      out = c.toDataURL(`, `      const out = c.toDataURL(`);

let sync = read("sync.js");
let admin = read("admin.js");

let views = read("views.js");
views = rep(views, `esc(dR.driverPhone)`, `esc(dR.passengerPhone)`);
views = rep(
  views,
  `idBoxHtml("back", "Reverso (INE / Licencia)", st.draftBack) + '</div><div style="display:grid;`,
  `idBoxHtml("back", "Reverso (INE / Licencia)", st.draftBack) + '</div></div><div style="display:grid;`
);

let app = read("app.js");
app = rep(app, `pr = myPassRide()`, `pR = myPassRide()`);
app = rep(
  app,
  `const loadJson = (k, fb) => { try { const r = localStorage.getItem(k); return r ? JSON.parse(r) : fb; } catch (e) { return fb; } };`,
  `const loadJson = (k, fb) => { try { const r = localStorage.getItem(k); if (!r) return fb; const p = JSON.parse(r); return p !== null && p !== undefined ? p : fb; } catch (e) { return fb; } };`
);
app = rep(
  app,
  `savedUsers: loadJson("ruta_v29_users", []), user: loadJson("ruta_v29_active_user", null), drivers: loadJson("ruta_v30_drv_registry", {}),`,
  `savedUsers: (Array.isArray(loadJson("ruta_v29_users", [])) ? loadJson("ruta_v29_users", []).filter((u) => u && typeof u === "object" && u.id && u.role) : []), user: ((loadJson("ruta_v29_active_user", null) && typeof loadJson("ruta_v29_active_user", null) === "object" && loadJson("ruta_v29_active_user", null).id) ? loadJson("ruta_v29_active_user", null) : null), drivers: ((loadJson("ruta_v30_drv_registry", {}) && typeof loadJson("ruta_v30_drv_registry", {}) === "object" && !Array.isArray(loadJson("ruta_v30_drv_registry", {}))) ? loadJson("ruta_v30_drv_registry", {}) : {}),`
);
app = rep(app, `function render() {`, `function renderCore() {`);
app = rep(
  app,
  `try { render(); } catch (e) {}`,
  `function render() {
    try {
      renderCore();
      if (document.body) document.body.setAttribute("data-ruta-ready", "v34.2.0");
    } catch (err) {
      if (document.body) document.body.setAttribute("data-ruta-err", String((err && err.stack) || err));
      try {
        st.user = null; st.adminProof = null;
        const authEl = document.getElementById("authSection");
        if (authEl && window.RutaViews) { authEl.classList.remove("hidden"); authEl.innerHTML = window.RutaViews.renderAuthHtml(st); }
        const apkBanner = document.getElementById("apkPromoBanner");
        if (apkBanner) apkBanner.className = window.RutaNative ? "apkBottomBar hidden" : "apkBottomBar";
      } catch (e2) {}
    }
  }
  try {
    if (navigator.serviceWorker && navigator.serviceWorker.getRegistrations) {
      navigator.serviceWorker.getRegistrations().then((regs) => regs.forEach((r) => r.unregister())).catch(() => {});
    }
  } catch (e) {}
  render();`
);

let genApk = rep(
  rep(read("gen-android.mjs"), `versionCode = 14`, `versionCode = 15`),
  `versionName = "34.1.0"`,
  `versionName = "34.2.0"`
);
write("gen-android-v36.mjs", genApk);

const O = "<";
const C = ">";
const tag = (name, attrs, body) => O + name + (attrs ? " " + attrs : "") + C + body + O + "/" + name + C;
const voidTag = (name, attrs) => O + name + (attrs ? " " + attrs : "") + " /" + C;

const preAuth = [
  `<div style="margin-bottom:12px;"><h2 style="font-size:18.5px;font-weight:900;">Acceso RUTA</h2><p style="font-size:12.5px;color:#64748b;margin-top:2px;">Selecciona tu perfil activo en este dispositivo.</p></div>`,
  `<div class="roleTabs" style="grid-template-columns:1fr 1fr 1fr;"><button type="button" data-act="tab-p" class="roleTab active">🙋 Pasajero</button><button type="button" data-act="tab-d" class="roleTab">🚘 Conductor</button><button type="button" data-act="tab-a" class="roleTab">🛡️ Admin</button></div>`,
  `<div style="display:grid;gap:10px;">`,
  `<div><label class="fieldLabel">Nombre completo</label><input id="regName" class="textInput" value="" placeholder="Ej. Ana López" /></div>`,
  `<div><label class="fieldLabel">Teléfono celular (10 dígitos)</label><input id="regPhone" class="textInput" inputmode="tel" value="" placeholder="Ej. 2221234567" /></div>`,
  `<div style="background:#f8fafc;border:1.5px solid #cbd5e1;border-radius:14px;padding:11px;display:flex;align-items:center;justify-content:space-between;gap:10px;"><div style="display:flex;align-items:center;gap:10px;min-width:0;"><div class="avatarCircle" style="width:48px;height:48px;font-size:20px;">🤳</div><div><div style="font-size:12.5px;font-weight:800;">Fotografía Selfie en vivo *</div><div style="font-size:11px;color:#475569;">Solo cámara frontal directa (no galería)</div></div></div><button type="button" data-act="cam-selfie" class="ghostBtn" style="background:#0f172a;color:#fff;border-color:#0f172a;">📸 Tomar selfie</button></div>`,
  `<button type="button" data-act="reg-submit" class="btnPrimary">Registrarme e ingresar como Pasajero</button>`,
  `</div>`
].join("");

const combinedJs = [media.trim(), sync.trim(), admin.trim(), views.trim(), app.trim()].join(NL);

const headInner = [
  voidTag("m" + "eta", `charset="UTF-8"`),
  voidTag("m" + "eta", `name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no, viewport-fit=cover"`),
  tag("title", "", "RUTA Movilidad · App y Plataforma en Vivo"),
  tag("sc" + "ript", "", `if (window.RutaNative) { document.documentElement.classList.add("native-apk"); }`),
  voidTag("link", `rel="stylesheet" href="./leaflet.css?v=36"`),
  tag("style", "", css)
].join(NL);

const bodyHtml = `<body>
  <div id="zoomModal" class="zoomBackdrop hidden">
    <div id="zoomTitle" style="color:#fff;font-weight:800;font-size:14px;text-align:center;"></div>
    <img id="zoomImg" src="" alt="Vista ampliada" class="zoomImg" />
    <button type="button" id="zoomCloseBtn" class="ghostBtn" style="background:#fff;color:#0f172a;">Cerrar vista</button>
  </div>
  <div id="camModal" class="zoomBackdrop hidden">
    <div class="camBox" style="width:100%;max-width:380px;">
      <div id="camTitle" style="font-weight:900;font-size:15px;">Selfie en vivo</div>
      <div id="camSub" style="font-size:12px;color:#cbd5e1;">Solo cámara en vivo (no se admiten fotos de galería).</div>
      <div id="camViewport" class="camViewport">
        <video id="camVideo" autoplay playsinline muted class="camVideo mirror"></video>
        <div id="camGuide" class="camGuideRing"></div>
      </div>
      <div id="camErr" style="font-size:12px;color:#fca5a5;font-weight:700;" class="hidden"></div>
      <div class="navGrid">
        <button type="button" id="camCancelBtn" class="ghostBtn">Cancelar</button>
        <button type="button" id="camSnapBtn" class="btnPrimary" style="height:42px;">📸 Capturar ahora</button>
      </div>
    </div>
  </div>
  <div class="appPage">
    <div id="toastBox" class="toastCard hidden" role="status" aria-live="polite">
      <div id="toastIc" class="toastIcon">🔔</div>
      <div class="toastText"><b id="toastTi">Aviso</b><span id="toastBd"></span></div>
      <button type="button" id="toastCloseBtn" class="toastClose">✕</button>
    </div>
    <header class="topBar">
      <div class="brandRow">
        <div id="hdrAvatarWrap"><div class="brandLogo">R</div></div>
        <div class="userMeta">
          <div id="hdrName" class="userName">RUTA Movilidad</div>
          <div id="hdrSub" class="userSub">Pasajeros · Conductores · Admin</div>
        </div>
      </div>
      <button type="button" id="switchUserBtn" class="ghostBtn hidden">Cambiar modo</button>
    </header>
    <div id="authSection" class="card">${preAuth}</div>
    <div id="adminSection" class="hidden" style="display:grid;gap:12px;"></div>
    <div id="pendingSection" class="card hidden"></div>
    <div id="mainSection" class="hidden" style="display:flex;flex-direction:column;gap:12px;">
      <div class="mapCard">
        <div id="mapCanvas" class="mapCanvas"></div>
        <div id="mapHint" class="mapHintChip">Toca el mapa o escribe dirección</div>
        <button type="button" id="gpsBtn" class="mapGpsChip">📍 Mi GPS</button>
      </div>
      <div id="workPanel" class="card"></div>
    </div>
    <div id="apkPromoBanner" class="apkBottomBar">
      <div class="apkBottomText">📲 ¿Usas Android? Instala la app</div>
      <a id="apkDownloadLink" class="apkDownloadBtn" href="./RUTA-Movilidad.apk" download="RUTA-Movilidad.apk">
        <span class="apkPoint">👉</span> ⬇️ Descargar App
      </a>
    </div>
  </div>
  <input type="file" id="hiddenIdInput" accept="image/*" style="display:none;" />
  ${tag("sc" + "ript", `src="./leaflet.js?v=36"`, "")}
  ${tag("sc" + "ript", "", combinedJs)}
</body>`;

const finalHtml = "<!doctype html>" + NL + `<html lang="es">` + NL + "<head>" + NL + headInner + NL + "</head>" + NL + bodyHtml + NL + "</html>" + NL;
fs.mkdirSync("site", { recursive: true });
write("site/index.html", finalHtml);
write("/tmp/ruta-combined-check.js", combinedJs);
console.log("Built self-contained site/index.html:", finalHtml.length, "bytes");
