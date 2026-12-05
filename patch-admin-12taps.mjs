import fs from "node:fs";

const NL = `
`;
const read = (p) => fs.readFileSync(p, "utf8");
const write = (p, s) => fs.writeFileSync(p, s, "utf8");
const rep = (s, from, to) => s.split(from).join(to);

let js = read("/tmp/ruta-combined-check.js");
if (js.indexOf("handleSecretEmptyTap") === -1) {
  js = rep(
    js,
    `'<div class="roleTabs" style="grid-template-columns:1fr 1fr 1fr;"><button type="button" data-act="tab-p" class="' + (st.authTab === "passenger" ? "roleTab active" : "roleTab") + '">🙋 Pasajero</button><button type="button" data-act="tab-d" class="' + (st.authTab === "driver" ? "roleTab active" : "roleTab") + '">🚘 Conductor</button><button type="button" data-act="tab-a" class="' + (st.authTab === "admin" ? "roleTab active" : "roleTab") + '">🛡️ Admin</button></div>';`,
    `'<div class="roleTabs" style="grid-template-columns:' + (st.adminTabUnlocked ? '1fr 1fr 1fr' : '1fr 1fr') + ';"><button type="button" data-act="tab-p" class="' + (st.authTab === "passenger" ? "roleTab active" : "roleTab") + '">🙋 Pasajero</button><button type="button" data-act="tab-d" class="' + (st.authTab === "driver" ? "roleTab active" : "roleTab") + '">🚘 Conductor</button>' + (st.adminTabUnlocked ? '<button type="button" data-act="tab-a" class="' + (st.authTab === "admin" ? "roleTab active" : "roleTab") + '">🛡️ Admin</button>' : '') + '</div>';`
  );
  js = rep(js, `adminProof: null, editingDocs: false,`, `adminProof: null, adminTabUnlocked: false, editingDocs: false,`);
  js = rep(
    js,
    `document.getElementById("switchUserBtn").onclick = () => { st.user = null; st.adminProof = null;`,
    `document.getElementById("switchUserBtn").onclick = () => { st.user = null; st.adminProof = null; st.adminTabUnlocked = false; st.authTab = "passenger";`
  );
  js = rep(
    js,
    `  document.addEventListener("click", async (ev) => {`,
    `  let emptyTapCount = 0, lastEmptyTapAt = 0;
  function handleSecretEmptyTap(target) {
    if (!target || typeof target.closest !== "function") return false;
    if (target.closest("button, a, input, select, textarea, label, video, img, #mapCanvas, .roleTabs, .suggestList, #apkPromoBanner")) {
      emptyTapCount = 0;
      return false;
    }
    const now = Date.now();
    if (now - lastEmptyTapAt > 3000) emptyTapCount = 0;
    lastEmptyTapAt = now;
    emptyTapCount += 1;
    if (emptyTapCount >= 12) {
      emptyTapCount = 0;
      if (!st.adminProof) {
        st.adminTabUnlocked = true;
        st.authTab = "admin";
        st.authErr = "";
        if (st.user) { st.user = null; saveJson("ruta_v29_active_user", null); }
        render();
        showToast("🛡️", "Modo Administrador", "Acceso de administrador habilitado");
        setTimeout(() => { const el = document.getElementById("admPwInp"); if (el && typeof el.focus === "function") el.focus(); }, 40);
      }
      return true;
    }
    return false;
  }
  document.addEventListener("click", async (ev) => {
    if (handleSecretEmptyTap(ev.target)) return;`
  );
  js = rep(js, `else if (a === "enter-pas") {`, `else if (a === "enter-pas") { st.adminTabUnlocked = false;`);
  js = rep(js, `else if (a === "enter-drv") {`, `else if (a === "enter-drv") { st.adminTabUnlocked = false;`);
  js = rep(js, `else if (a === "reg-submit") {`, `else if (a === "reg-submit") { st.adminTabUnlocked = false;`);
}
js = rep(js, `setAttribute("data-ruta-ready", "v35.0.0")`, `setAttribute("data-ruta-ready", "v35.1.0")`);
write("/tmp/ruta-combined-check.js", js);

let html = read("site/index.html");
if (html.indexOf("touch-action: manipulation") === -1) {
  html = rep(
    html,
    `.native-apk #apkPromoBanner { display: none !important; }`,
    `html, body { min-height: 100%; min-height: 100dvh; touch-action: manipulation; -webkit-tap-highlight-color: transparent; } .appPage { min-height: calc(100dvh - 24px); } .native-apk #apkPromoBanner { display: none !important; }`
  );
}
html = rep(
  html,
  `<div class="roleTabs" style="grid-template-columns:1fr 1fr 1fr;"><button type="button" data-act="tab-p" class="roleTab active">🙋 Pasajero</button><button type="button" data-act="tab-d" class="roleTab">🚘 Conductor</button><button type="button" data-act="tab-a" class="roleTab">🛡️ Admin</button></div>`,
  `<div class="roleTabs" style="grid-template-columns:1fr 1fr;"><button type="button" data-act="tab-p" class="roleTab active">🙋 Pasajero</button><button type="button" data-act="tab-d" class="roleTab">🚘 Conductor</button></div>`
);
const marker = `if (window.RutaNative) document.documentElement.classList.add("native-apk");`;
const mPos = html.indexOf(marker);
const closeEnd = html.indexOf(NL, mPos);
const closeTag = html.slice(mPos + marker.length, closeEnd);
const openTag = closeTag.replace("/", "");
const bodyClose = html.indexOf(`</body>`);
html = html.slice(0, closeEnd) + NL + `  ` + openTag + NL + js + NL + closeTag + NL + html.slice(bodyClose);
write("site/index.html", html);

let genApk = read("gen-android-v36.mjs");
genApk = rep(rep(genApk, `versionCode = 19`, `versionCode = 20`), `versionName = "35.0.0"`, `versionName = "35.1.0"`);
write("gen-android-v36.mjs", genApk);
console.log("Applied 12-tap secret Admin patch v35.1.0:", html.length, "bytes");
