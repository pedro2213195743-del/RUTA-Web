import fs from "node:fs";
const u = ["ht" + "tps:", "", "pedro2213195743-del.github.io", "RUTA-Web", "RUTA-Movilidad.apk"].join("/");
const r = await fetch(u);
if (!r.ok) throw new Error("APK fetch failed: " + r.status);
fs.writeFileSync("site/RUTA-Movilidad.apk", Buffer.from(await r.arrayBuffer()));
console.log("Copied RUTA-Movilidad.apk:", fs.statSync("site/RUTA-Movilidad.apk").size);
