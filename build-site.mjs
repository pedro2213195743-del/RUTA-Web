import fs from "node:fs"; 
const NL = `
`;
const read = (p) => fs.readFileSync(p, "utf8");
const write = (p, s) => fs.writeFileSync(p, s, "utf8");
const rep = (s, from, to) => s.split(from).join(to); 
const BRAND_HTML = '<div class="brandLogo"><svg viewBox="10 18 88 84" width="42" height="42" style="display:block;" aria-hidden="true"><rect x="14" y="24" width="80" height="72" rx="20" fill="#0F172A" /><path fill="#10B981" d="M28,66 L36,44 C37.2,40.4 40.6,38 44.4,38 L63.6,38 C67.4,38 70.8,40.4 72,44 L80,66 L80,78 C80,80.2 78.2,82 76,82 L71,82 C68.8,82 67,80.2 67,78 L67,73 L41,73 L41,78 C41,80.2 39.2,82 37,82 L32,82 C29.8,82 28,80.2 28,78 Z" /><circle cx="40" cy="57" r="4.2" fill="#0F172A" /><circle cx="68" cy="57" r="4.2" fill="#0F172A" /></svg></div>';
const extraCss = [
  "html, body { min-height: 100%; min-height: 100dvh; touch-action: manipulation; -webkit-tap-highlight-color: transparent; }", ".appPage { min-height: calc(100dvh - 24px); }",
  ".native-apk #apkPromoBanner { display: none !important; }",
  ".brandLogo { width: 42px; height: 42px; border-radius: 12px; background: #0f172a; display: flex; align-items: center; justify-content: center; flex-shrink: 0; overflow: hidden; box-shadow: 0 2px 6px rgba(15, 23, 42, 0.16); }",
  ".topBar.guestMode .brandRow { width: 100%; }", ".topBar.guestMode .userMeta { flex: 1; text-align: center; padding-right: 42px; }",
  ".topBar.guestMode .userName { font-size: 16.5px; font-weight: 900; letter-spacing: -0.01em; }",
  ".poiTag { display: inline-block; background: #ede9fe; color: #5b21b6; border: 1px solid #ddd6fe; border-radius: 6px; padding: 1px 6px; font-size: 10.5px; font-weight: 800; margin-left: 5px; vertical-align: middle; }",
  ".exactTag { display: inline-block; background: #dcfce7; color: #047857; border: 1px solid #a7f3d0; border-radius: 6px; padding: 1px 6px; font-size: 10.5px; font-weight: 800; margin-left: 5px; vertical-align: middle; }",
  ".crossRefTxt { display: block; font-size: 11.5px; color: #0f766e; font-weight: 700; margin-top: 2px; }"
].join(NL); 
let rawCss = read("styles.css");
const cssCut = rawCss.indexOf(".native-apk #apkPromoBanner"); if (cssCut !== -1) rawCss = rawCss.slice(0, cssCut);
const css = rawCss.trim() + NL + extraCss + NL; 
let media = read("media.js");
media = rep(media, `|| "{}"); } catch`, `|| "{}") || {}; } catch`);
media = rep(media, `      out = c.toDataURL(`, `      const out = c.toDataURL(`); 
const rawSync = read("sync.js");
const headEndPos = rawSync.indexOf("  function normStr(s) {");
const roundStartPos = rawSync.indexOf("  function roundUpToTen(amount) {");
const syncOutPos = rawSync.indexOf("  window.RutaSync ="); 
const sync = rawSync.slice(0, headEndPos) + `  const BROAD_DISTRICTS = [
  "heroica puebla de zaragoza", "puebla", "puebla de zaragoza", "san baltazar campeche", "san felipe hueyotlipan", "ignacio romero vargas",
  "san jeronimo caleras", "san pablo xochimehuacan", "san francisco totimehuacan", "santa maria xonacatepec", "la resurreccion", "san miguel canoa",
  "san sebastian de aparicio", "ignacio zaragoza", "santo tomas chautla", "san pedro zacachimalpa", "san andres azumiatla", "santa maria tecola",
  "san baltazar tetela", "san bernardino tlaxcalancingo", "san francisco acatepec",
  "santiago momoxpan", "san andres cholula", "san pedro cholula", "cuautlancingo", "amozoc"
  ];
  const ABBR_MAP = { "priv": "Privada", "priv.": "Privada", "cerr": "Cerrada", "cerr.": "Cerrada",
  "prol": "Prolongación", "prol.": "Prolongación", "blvd": "Boulevard", "blvd.": "Boulevard",
  "boul": "Boulevard", "boul.": "Boulevard", "av": "Avenida", "av.": "Avenida",
  "calz": "Calzada", "calz.": "Calzada", "and": "Andador", "and.": "Andador",
  "ret": "Retorno", "ret.": "Retorno", "diag": "Diagonal", "diag.": "Diagonal", "c": "Calle", "c.": "Calle", "ca": "Calle", "ca.": "Calle",
  "pte": "Poniente", "pte.": "Poniente", "ote": "Oriente", "ote.": "Oriente", "nte": "Norte", "nte.": "Norte", "sur.": "Sur"
  };
  const DIR_CAP = { "norte": "Norte", "sur": "Sur", "oriente": "Oriente", "poniente": "Poniente" };
  const DIR_MAP = { "nte": "norte", "pte": "poniente", "ote": "oriente", "norte": "norte", "sur": "sur", "oriente": "oriente", "poniente": "poniente" };
  const VIAL_WORDS = ["calle", "privada", "cerrada", "avenida", "av", "boulevard", "blvd", "prolongacion", "prol", "diagonal"];
  const GENERIC_ST_WORDS = ["calle", "avenida", "av", "privada", "priv", "cerrada", "cerr", "boulevard", "blvd", "prolongacion", "prol", "calzada", "calz", "andador", "retorno", "diagonal", "col", "colonia", "fracc", "fraccionamiento", "barrio", "de", "del", "la", "las", "los", "el"];
  function normStr(s) { return String(s || "").normalize("NFD").replace(DIACRITICS_RX, "").toLowerCase().trim(); }
  function splitSpaces(s) { return String(s || "").split(" ").map((w) => w.trim()).filter(Boolean); }
  function isDigitsOnly(t) { if (!t) return false; for (let i = 0; i < t.length; i++) {
  const c = t.charCodeAt(i); if (c < 48 || c > 57) return false; }
  return true; }
  function isLettersOnly(t) { if (!t) return false; for (let i = 0; i < t.length; i++) {
  const c = t.toLowerCase().charCodeAt(i); if (c < 97 || c > 122) return false; }
  return true; }
  function isHouseNumToken(tok) { return /^[0-9]{1,5}([A-Za-z]|-[A-Za-z0-9]+)?$/.test(tok); }
  function validCoords(lat, lng) {
  return Number.isFinite(lat) && Number.isFinite(lng) && Math.abs(lat) <= 90 && Math.abs(lng) <= 180 && !(Math.abs(lat) < 0.0001 && Math.abs(lng) < 0.0001);
  }
  function distKm(lat1, lng1, lat2, lng2) {
  const r = (d) => (d * Math.PI) / 180;
  const x = Math.pow(Math.sin(r(lat2 - lat1) / 2), 2) + Math.cos(r(lat1)) * Math.cos(r(lat2)) * Math.pow(Math.sin(r(lng2 - lng1) / 2), 2);
  return 6371 * 2 * Math.atan2(Math.sqrt(x), Math.sqrt(1 - x)); }
  function fetchQuick(url, ms) {
  const ctrl = new AbortController();
  const tm = setTimeout(() => ctrl.abort(), ms || 3800); return fetch(url, { signal: ctrl.signal }).finally(() => clearTimeout(tm)); }
  function stripColPrefix(txt) {
  const words = splitSpaces(txt); if (words.length >= 2) {
  const w0 = normStr(words[0]).replace(/[.]/g, "");
  if (["col", "colonia", "fracc", "fraccionamiento", "barrio", "unidad", "uh"].indexOf(w0) !== -1) return words.slice(1).join(" "); }
  return words.join(" "); }
  function isBroadDistrict(colName) {
  const c = normStr(stripColPrefix(colName || "")); return !c || BROAD_DISTRICTS.indexOf(c) !== -1; }
  function sanitizeColonia(primaryNbrhd, fallbackDistrict) {
  const p = String(primaryNbrhd || "").trim(); if (p && !isBroadDistrict(p)) return p;
  const f = String(fallbackDistrict || "").trim(); if (f && !isBroadDistrict(f)) return f; return ""; }
  function formatColoniaLabel(col) {
  const c = String(col || "").trim(); if (!c) return "";
  const w0 = normStr(splitSpaces(c)[0] || "").replace(/[.]/g, "");
  if (["col", "colonia", "barrio", "fracc", "fraccionamiento", "unidad", "uh"].indexOf(w0) !== -1) return c; return "Col. " + c; }
  function attachNumRef(baseLabel, rawNumRef) {
  const ref = String(rawNumRef || "").trim(); if (!ref) return baseLabel;
  const cleanRef = ref.replace(/^#+/, "").trim();
  if (String(baseLabel || "").toLowerCase().indexOf(cleanRef.toLowerCase()) !== -1) return baseLabel;
  const parts = String(baseLabel || "").split(","); if (/^[0-9]+[A-Za-z0-9-]*$/.test(cleanRef)) { parts[0] = parts[0].trim() + " #" + cleanRef;
  return parts.join(","); }
  return baseLabel + " (" + ref + ")"; }
  function computePueblaBlockSpan(stNumInt, dirNorm, houseNumStr) { if (!Number.isFinite(stNumInt) || stNumInt <= 0 || !houseNumStr) return null;
  const m = String(houseNumStr).match(/^([0-9]{3,5})/); if (!m) return null;
  const numVal = parseInt(m[1], 10); if (!Number.isFinite(numVal) || numVal < 100 || numVal > 25999) return null;
  const hundred = Math.floor(numVal / 100); if (hundred < 1 || hundred > 259) return null;
  const stIsOdd = (stNumInt % 2) === 1;
  let c1 = 0, crossAxis = "";
  if (dirNorm === "poniente") { c1 = (hundred % 2 === 1) ? hundred : Math.max(1, hundred - 1); crossAxis = stIsOdd ? "Sur" : "Norte"; }
  else if (dirNorm === "oriente") { c1 = (hundred % 2 === 0) ? Math.max(2, hundred) : Math.max(2, hundred - 1); crossAxis = stIsOdd ? "Sur" : "Norte"; }
  else if (dirNorm === "sur") { c1 = (hundred % 2 === 1) ? hundred : Math.max(1, hundred - 1); crossAxis = stIsOdd ? "Poniente" : "Oriente"; }
  else if (dirNorm === "norte") { c1 = (hundred % 2 === 0) ? Math.max(2, hundred) : Math.max(2, hundred - 1); crossAxis = stIsOdd ? "Poniente" : "Oriente"; }
  else return null;
  const c2 = c1 + 2;
  const frac = Math.min(0.94, Math.max(0.06, (numVal - c1 * 100) / 200));
  const cross1 = "Calle " + c1 + " " + crossAxis;
  const cross2 = "Calle " + c2 + " " + crossAxis;
  return { cross1: cross1, cross2: cross2, frac: Number(frac.toFixed(3)), betweenLabel: "Entre " + cross1 + " y " + cross2 }; }
  function inferPueblaCrossStreet(stNumInt, dirNorm, houseNumStr) {
  const sp = computePueblaBlockSpan(stNumInt, dirNorm, houseNumStr); return sp ? sp.cross1 : ""; }
  function splitNumAndSub(tok) {
  const clean = String(tok || "").replace(/["']/g, "");
  const hy = clean.split("-");
  if (hy.length === 2 && isDigitsOnly(hy[0]) && hy[0].length <= 3 && (isLettersOnly(hy[1]) || hy[1].toLowerCase() === "bis")) {
  return { digits: hy[0], sub: hy[1].toUpperCase() }; }
  let idx = 0; while (idx < clean.length && clean.charCodeAt(idx) >= 48 && clean.charCodeAt(idx) <= 57) idx++; if (idx > 0 && idx <= 3) {
  const rest = clean.slice(idx); if (!rest) return { digits: clean, sub: "" };
  if ((rest.length <= 2 && isLettersOnly(rest)) || rest.toLowerCase() === "bis") return { digits: clean.slice(0, idx), sub: rest.toUpperCase() }; }
  return null; }
  function parsePueblaNumberedTokens(rawTxt) {
  const toks = splitSpaces(String(rawTxt || "").replace(/[,.;]/g, " "));
  let i = 0, vial = "Calle", explicitVial = false; if (toks.length > 0 && VIAL_WORDS.indexOf(normStr(toks[0])) !== -1) {
  const v0 = normStr(toks[0]);
  vial = v0 === "prolongacion" || v0 === "prol" ? "Prolongación" : (v0 === "av" || v0 === "avenida" ? "Avenida" : (v0 === "blvd" || v0 === "boulevard" ? "Boulevard" : (toks[0].charAt(0).toUpperCase() + toks[0].slice(1).toLowerCase())));
  explicitVial = true; i = 1; }
  if (i >= toks.length) return null;
  const ns = splitNumAndSub(toks[i]); if (!ns) return null; i++;
  let sub = ns.sub; if (!sub && i < toks.length) {
  const nxt = toks[i].replace(/[-"']/g, "");
  const nxtNorm = normStr(nxt); if (!DIR_MAP[nxtNorm] && ((nxt.length <= 2 && isLettersOnly(nxt)) || nxtNorm === "bis")) { sub = nxt.toUpperCase();
  i++; }
  }
  let dirKey = ""; if (i < toks.length) {
  const dNorm = normStr(toks[i]).replace(/[.]/g, ""); if (DIR_MAP[dNorm]) { dirKey = DIR_MAP[dNorm]; i++; }
  }
  if (i !== toks.length) return null; return { vial: explicitVial ? vial : "Calle", digits: ns.digits, sub: sub, dir: dirKey }; }
  function trySplitIntersection(raw) {
  const low = " " + normStr(raw) + " ";
  const markers = [" esq. ", " esq ", " esquina con ", " esquina ", " & "]; for (let m = 0; m < markers.length; m++) {
  const pos = low.indexOf(markers[m]); if (pos > 1) {
  const left = raw.slice(0, pos - 1).trim();
  const right = raw.slice(pos - 1 + markers[m].length - 1).trim(); if (left.length >= 2 && right.length >= 2) return [left, right]; }
  }
  const yParts = raw.split(" y "); if (yParts.length === 2) {
  const leftWords = splitSpaces(normStr(yParts[0]));
  const lastW = (leftWords[leftWords.length - 1] || "").replace(/[.]/g, "");
  if (DIR_MAP[lastW] && yParts[1].trim().length >= 2) return [yParts[0].trim(), yParts[1].trim()]; }
  return null; }
  function parseMexicanAddressInput(rawStreet, rawColonia, rawNum) {
  let s = String(rawStreet || "").trim();
  let col = String(rawColonia || "").trim();
  let explicitNum = String(rawNum || "").trim(); if (s.indexOf(",") !== -1 && !col) {
  const parts = s.split(",").map((p) => p.trim()).filter(Boolean); if (parts.length >= 2) { s = parts[0]; col = parts.slice(1).join(", "); }
  }
  const interPair = trySplitIntersection(s); if (interPair) {
  const a1 = parseMexicanAddressInput(interPair[0], "", "");
  const a2 = parseMexicanAddressInput(interPair[1], col, "");
  const st1 = a1.pueNumStreet || a1.streetBase, st2 = a2.pueNumStreet || a2.streetBase;
  const cp1 = a1.pueCompactStreet || st1, cp2 = a2.pueCompactStreet || st2; return {
  isIntersection: true, interStreet1: st1, interCompact1: cp1, interStreet2: st2, interCompact2: cp2,
  streetBase: st1 + " esq. " + st2, pueNumStreet: st1 + " esq. " + st2, pueCompactStreet: cp1 + " & " + cp2,
  pueHyphenStreet: "", subLetter: a1.subLetter || "", pueDigits: a1.pueDigits || "", pueDir: a1.pueDir || "",
  crossStreet: st2, blockSpan: null, colonia: a2.colonia || col, houseNum: ""
  }; }
  let words = splitSpaces(s); if (!col && words.length >= 3) {
  const colIdx = words.findIndex((w, idx) => idx >= 1 && ["col", "col.", "colonia", "fracc", "fracc.", "fraccionamiento"].indexOf(normStr(w)) !== -1);
  if (colIdx > 0 && colIdx < words.length - 1) { col = words.slice(colIdx + 1).join(" "); words = words.slice(0, colIdx); }
  }
  if (words.length >= 2 && ["col", "col.", "colonia"].indexOf(normStr(words[0])) !== -1) words = words.slice(1); col = stripColPrefix(col);
  const kept = []; for (let i = 0; i < words.length; i++) {
  const w = words[i], wl = normStr(w);
  if (w.indexOf("#") === 0 && w.length > 1 && isHouseNumToken(w.slice(1))) { if (!explicitNum) explicitNum = w.slice(1); continue; }
  if ((w === "#" || ["no", "no.", "num", "num."].indexOf(wl) !== -1) && i + 1 < words.length && isHouseNumToken(words[i + 1])) { if (!explicitNum) explicitNum = words[i + 1]; i++; continue; }
  if ((wl === "c" || wl === "c.") && i > 0 && isDigitsOnly(words[i - 1]) && words[i - 1].length <= 3) { kept.push("C"); continue; }
  kept.push(ABBR_MAP[wl] || w); }
  let detectedNum = explicitNum.indexOf("#") === 0 ? explicitNum.slice(1).trim() : explicitNum;
  if (!detectedNum && kept.length >= 2 && isHouseNumToken(kept[kept.length - 1])) {
  const prefixNorm = normStr(kept.slice(0, -1).join(" "));
  if (["calle", "avenida", "privada", "cerrada", "andador", "retorno", "boulevard", "prolongacion", "diagonal", "seccion", "ruta", "manzana", "lote"].indexOf(prefixNorm) === -1) {
  detectedNum = kept[kept.length - 1]; kept.pop(); }
  } else if (detectedNum && kept.length >= 2) {
  const firstNumTok = (splitSpaces(detectedNum)[0] || "").replace(/^#/, "");
  if (firstNumTok && kept[kept.length - 1].replace(/^#/, "").toLowerCase() === firstNumTok.toLowerCase()) kept.pop(); }
  const streetBaseRaw = kept.join(" ");
  const pm = parsePueblaNumberedTokens(streetBaseRaw); if (pm && pm.dir) {
  const dirProper = DIR_CAP[pm.dir] || pm.dir;
  const spaced = pm.vial + " " + pm.digits + (pm.sub ? " " + pm.sub : "") + " " + dirProper;
  const compact = pm.vial + " " + pm.digits + (pm.sub ? pm.sub : "") + " " + dirProper;
  const hyphen = pm.sub ? (pm.vial + " " + pm.digits + "-" + pm.sub + " " + dirProper) : spaced;
  const blockSpan = computePueblaBlockSpan(parseInt(pm.digits, 10), pm.dir, detectedNum); return {
  isIntersection: false, streetBase: spaced, pueNumStreet: spaced, pueCompactStreet: compact, pueHyphenStreet: hyphen,
  subLetter: pm.sub, pueDigits: pm.digits, pueDir: pm.dir, crossStreet: blockSpan ? blockSpan.cross1 : "",
  blockSpan: blockSpan, colonia: col, houseNum: detectedNum
  }; }
  return { isIntersection: false, streetBase: streetBaseRaw, pueNumStreet: streetBaseRaw, pueCompactStreet: streetBaseRaw,
  pueHyphenStreet: streetBaseRaw, subLetter: "", pueDigits: "", pueDir: "", crossStreet: "", blockSpan: null, colonia: col, houseNum: detectedNum
  }; }
  function inspectCandidatePueStreet(candTxt, reqDigits) {
  const toks = splitSpaces(normStr(candTxt).replace(/[,.;#]/g, " ")); for (let i = 0; i < toks.length; i++) {
  const ns = splitNumAndSub(toks[i]); if (!ns || ns.digits !== reqDigits) continue;
  let sub = ns.sub;
  let nxtIdx = i + 1; if (!sub && nxtIdx < toks.length) {
  const w = toks[nxtIdx].replace(/[-"']/g, "");
  if (!DIR_MAP[w] && ((w.length <= 2 && isLettersOnly(w)) || w === "bis")) { sub = w.toUpperCase(); nxtIdx++; }
  }
  let dir = ""; if (nxtIdx < toks.length && DIR_MAP[toks[nxtIdx]]) dir = DIR_MAP[toks[nxtIdx]]; return { sub: sub, dir: dir }; }
  return null; }
  function streetMatchesQuery(candRoadTxt, parsed) {
  const cleanCand = normStr(candRoadTxt); if (!cleanCand) return false; if (parsed.pueDigits) {
  const info = inspectCandidatePueStreet(candRoadTxt, parsed.pueDigits); if (!info) return false;
  if (parsed.pueDir && info.dir && info.dir !== parsed.pueDir) return false;
  return parsed.subLetter ? (info.sub === parsed.subLetter) : (info.sub === ""); }
  const sigWords = splitSpaces(normStr(parsed.streetBase)).filter((w) => w.length >= 3 && GENERIC_ST_WORDS.indexOf(w) === -1);
  if (sigWords.length === 0) return true; return sigWords.some((w) => cleanCand.indexOf(w) !== -1); }
  function titleContainsNum(cleanTitle, numToken) { if (!numToken) return false;
  const target = numToken.toLowerCase().replace(/^#/, "");
  return splitSpaces(cleanTitle).some((w) => w.replace(/^#/, "").replace(/[,.;]/g, "").toLowerCase() === target); }
  function canonPlaceKey(txt) {
  const toks = splitSpaces(normStr(txt).replace(/[#.,;:]/g, " "));
  const merged = []; for (let i = 0; i < toks.length; i++) {
  if (isDigitsOnly(toks[i]) && i + 2 < toks.length && toks[i + 1].length === 1 && isLettersOnly(toks[i + 1]) && DIR_MAP[toks[i + 2]]) {
  merged.push(toks[i] + toks[i + 1]); i++; } else { merged.push(toks[i].replace(/-/g, "")); }
  }
  const filtered = merged.filter((w) => GENERIC_ST_WORDS.indexOf(w) === -1); return (filtered.length ? filtered : merged).join(" "); }
  function buildHit(titleBase, streetSub, houseNum, colonia, cp, city, lat, lng, bias, kind, crossRef) {
  const cleanTitle = String(titleBase || "").trim();
  const cleanStreet = String(streetSub || "").trim();
  const numToken = splitSpaces(houseNum)[0] || "";
  const isPoi = kind === "poi";
  let displayTitle = cleanTitle;
  if (!isPoi && houseNum && cleanTitle && !titleContainsNum(cleanTitle, numToken) && normStr(cleanTitle) !== normStr(colonia)) {
  displayTitle = cleanTitle + " #" + houseNum; }
  const streetForSub = isPoi && cleanStreet && normStr(cleanStreet) !== normStr(displayTitle)
  ? (houseNum && !titleContainsNum(cleanStreet, numToken) ? cleanStreet + " #" + houseNum : cleanStreet)
  : "";
  const colTag = formatColoniaLabel(colonia);
  const dKm = distKm(bias.lat, bias.lng, lat, lng);
  const distTxt = dKm < 99 ? "a " + dKm.toFixed(1) + " km" : "";
  const subParts = [streetForSub, colTag, cp ? "C.P. " + cp : "", city, distTxt].filter(Boolean);
  const labelParts = [displayTitle]; if (streetForSub) labelParts.push(streetForSub);
  if (colTag && normStr(displayTitle).indexOf(normStr(stripColPrefix(colonia))) === -1) labelParts.push(colTag);
  else if (!colTag && city) labelParts.push(city); return { name: displayTitle || colTag || city || "Ubicación", street: streetForSub,
  crossRef: crossRef || "", colonia: colonia || "", cp: cp || "", kind: kind || (houseNum || /#[0-9]/.test(displayTitle) ? "exact" : "street"),
  sub: subParts.join(" · ") || "Puebla", fullLabel: labelParts.filter(Boolean).join(", "), lat: lat, lng: lng
  }; }
  function cleanCity(raw) {
  const t = String(raw || "").trim(); return normStr(t) === "heroica puebla de zaragoza" ? "Puebla" : t; }
  async function fetchArcColonia(lat, lng) { try {
  const r = await fetchQuick(P + AG + "/arcgis/rest/services/World/GeocodeServer/reverseGeocode?location=" + lng + "," + lat + "&langCode=ES&outSR=4326&forStorage=false&f=json", 2400);
  const a = (await r.json()).address; if (a) {
  const st = String(a.Address || a.PlaceName || "").trim();
  const col = sanitizeColonia(a.Neighborhood, a.District); return { st: st, col: col, cp: String(a.Postal || "").trim(),
  city: cleanCity(a.City || a.Subregion || "")
  }; }
  } catch (e) {}
  return { st: "", col: "", cp: "", city: "" }; }
  async function revGeo(lat, lng) {
  const arc = await fetchArcColonia(lat, lng); if (arc.st && arc.col) return arc.st + ", " + formatColoniaLabel(arc.col); try {
  const r2 = await fetchQuick(P + NM + "/reverse?format=jsonv2&lat=" + lat + "&lon=" + lng + "&addressdetails=1&accept-language=es", 2800);
  const j2 = await r2.json();
  const ad = (j2 && j2.address) || {};
  const road = [ad.road || ad.pedestrian || ad.residential || arc.st || (j2 && j2.name), ad.house_number ? "#" + ad.house_number : ""].filter(Boolean).join(" ");
  const osmCol = sanitizeColonia(ad.neighbourhood || ad.quarter, ad.suburb || ad.residential);
  const col = arc.col || osmCol;
  const city = arc.city || cleanCity(ad.city || ad.town || ad.municipality || ad.county || "");
  const lbl2 = [road, col ? formatColoniaLabel(col) : city].filter(Boolean).join(", "); if (lbl2) return lbl2; } catch (e) {}
  if (arc.st) return [arc.st, arc.col ? formatColoniaLabel(arc.col) : arc.city].filter(Boolean).join(", ");
  return lat.toFixed(5) + ", " + lng.toFixed(5); }
  async function searchAddresses(q, bias, coloniaFilter, explicitNum) {
  const b = (bias && Number.isFinite(bias.lat)) ? bias : { lat: 19.0414, lng: -98.2063 };
  const parsed = parseMexicanAddressInput(q, coloniaFilter || "", explicitNum || "");
  const streetBase = parsed.streetBase, pueNumStreet = parsed.pueNumStreet, pueCompact = parsed.pueCompactStreet, pueHyphen = parsed.pueHyphenStreet;
  const colonia = parsed.colonia, houseNum = parsed.houseNum; if (streetBase.length < 2 && colonia.length < 2) return [];
  const inPueblaArea = distKm(b.lat, b.lng, 19.0414, -98.2063) < 55;
  const cityHint = inPueblaArea ? "Puebla" : "";
  const west = (b.lng - 0.28).toFixed(4), south = (b.lat - 0.24).toFixed(4);
  const east = (b.lng + 0.28).toFixed(4), north = (b.lat + 0.24).toFixed(4);
  const extent = west + "," + south + "," + east + "," + north;
  const viewbox = west + "," + north + "," + east + "," + south;
  const arcFields = "Addr_type,Match_addr,ShortLabel,LongLabel,StAddr,AddNum,StName,Nbrhd,District,City,Subregion,Postal,PlaceName,Type";
  const arcSingleUrl = (txt, withBounds, magicKey) =>
  P + AG + "/arcgis/rest/services/World/GeocodeServer/findAddressCandidates?SingleLine=" + encodeURIComponent(txt) +
  "&location=" + b.lng + "," + b.lat + (withBounds ? "&searchExtent=" + extent : "") +
  (magicKey ? "&magicKey=" + encodeURIComponent(magicKey) : "") +
  "&interpolatePointAddress=true&locationType=street&countryCode=MEX&langCode=ES&outSR=4326&forStorage=false&outFields=" + arcFields + "&maxLocations=8&f=json";
  const arcStructUrl = (addrLine, colTxt) =>
  P + AG + "/arcgis/rest/services/World/GeocodeServer/findAddressCandidates?address=" + encodeURIComponent(addrLine) +
  (colTxt ? "&neighborhood=" + encodeURIComponent(colTxt) : "") +
  (inPueblaArea ? "&city=Puebla&region=Puebla" : "") +
  "&location=" + b.lng + "," + b.lat + "&searchExtent=" + extent +
  "&interpolatePointAddress=true&locationType=street&countryCode=MEX&langCode=ES&outSR=4326&forStorage=false&outFields=" + arcFields + "&maxLocations=6&f=json";
  if (parsed.isIntersection) {
  const interItems = [];
  const qI1 = parsed.interCompact1 + " & " + parsed.interCompact2 + (cityHint ? ", " + cityHint : "");
  const qI2 = parsed.interStreet1 + " & " + parsed.interStreet2 + (cityHint ? ", " + cityHint : "");
  const urls = qI1 === qI2 ? [arcSingleUrl(qI1, true)] : [arcSingleUrl(qI1, true), arcSingleUrl(qI2, true)];
  await Promise.allSettled(urls.map((u) => fetchQuick(u, 2800).then((r) => r.json()).then((j) => {
  (((j && j.candidates) || [])).slice(0, 3).forEach((c) => { if (!c || !c.location) return;
  const lat = Number(c.location.y), lng = Number(c.location.x); if (!validCoords(lat, lng)) return;
  const at = c.attributes || {};
  const col = sanitizeColonia(at.Nbrhd, at.District);
  const cp = String(at.Postal || "").trim();
  const city = cleanCity(at.City || at.Subregion || "Puebla");
  interItems.push(buildHit(parsed.pueNumStreet, "", "", col, cp, city, lat, lng, b, "exact", "Esquina exacta")); }); }).catch(() => {})));
  if (interItems.length > 0) {
  const top = interItems[0]; if (!top.colonia) {
  const arc = await fetchArcColonia(top.lat, top.lng); if (arc.col || arc.cp) {
  return [buildHit(parsed.pueNumStreet, "", "", arc.col, arc.cp, arc.city || "Puebla", top.lat, top.lng, b, "exact", "Esquina exacta")]; }
  }
  return interItems.slice(0, 3); }
  }
  const numFirst = splitSpaces(houseNum)[0] || "";
  const streetSpacedNum = [pueNumStreet, numFirst].filter(Boolean).join(" ");
  const streetCompactNum = [pueCompact, numFirst].filter(Boolean).join(" ");
  const qArcSpaced = [streetSpacedNum || colonia, streetSpacedNum && colonia ? colonia : "", cityHint].filter(Boolean).join(", ");
  const qArcCompact = [streetCompactNum || colonia, streetCompactNum && colonia ? colonia : "", cityHint].filter(Boolean).join(", ");
  const qRawPoi = [String(q || "").trim(), colonia, cityHint].filter(Boolean).join(", ");
  const qNomSpaced = [pueNumStreet || colonia, pueNumStreet && colonia ? colonia : "", cityHint].filter(Boolean).join(", ");
  const qNomCompact = [pueCompact || colonia, pueCompact && colonia ? colonia : "", cityHint].filter(Boolean).join(", ");
  const rawItems = [];
  const parseArcCand = (c, boost) => { if (!c || !c.location) return;
  const at = c.attributes || {};
  const lat = Number(c.location.y), lng = Number(c.location.x); if (!validCoords(lat, lng)) return;
  const stName = String(at.StName || "").trim();
  const addNum = String(at.AddNum || "").trim();
  const stAddr = String(at.StAddr || "").trim();
  const placeName = String(at.PlaceName || "").trim();
  const nbrhd = String(at.Nbrhd || "").trim();
  const col = sanitizeColonia(nbrhd, at.District);
  const cp = String(at.Postal || "").trim();
  const city = cleanCity(at.City || at.Subregion || "");
  const addrType = String(at.Addr_type || "");
  const rawMatchTxt = String(at.Match_addr || c.address || stName || "");
  if (["Postal", "Locality", "Admin", "Zone"].indexOf(addrType) !== -1 && streetBase.length >= 3) return;
  const isPoi = Boolean(placeName && (addrType === "POI" || (normStr(placeName) !== normStr(stName) && normStr(placeName) !== normStr(stAddr) && normStr(placeName) !== normStr(col))));
  if (!isPoi && streetBase.length >= 2) {
  const roadCheck = stName || stAddr || rawMatchTxt.split(",")[0] || ""; if (!streetMatchesQuery(roadCheck, parsed)) return; }
  let baseTitle = "";
  let streetSub = ""; if (isPoi) { baseTitle = placeName; streetSub = addNum && stName ? stName + " #" + addNum : stAddr;
  } else if (parsed.pueDigits && pueNumStreet) { baseTitle = addNum ? pueNumStreet + " #" + addNum : pueNumStreet; } else if (stAddr) {
  baseTitle = addNum && stName ? stName + " #" + addNum : stAddr; } else if (stName) { baseTitle = stName; } else {
  baseTitle = String(at.ShortLabel || rawMatchTxt.split(",")[0] || "").trim(); }
  if (!baseTitle) return;
  const matchedDoorNum = Boolean(numFirst && addNum && addNum.toLowerCase() === numFirst.toLowerCase());
  const precision = isPoi ? 2 : (matchedDoorNum && (addrType === "PointAddress" || addrType === "Subaddress" || addrType === "PointAddressInt") ? 3 : (matchedDoorNum ? 2 : 1));
  const finalNum = (addNum || isPoi) ? "" : houseNum;
  const kind = isPoi ? "poi" : ((matchedDoorNum || finalNum) ? "exact" : "street");
  const crossRef = matchedDoorNum && parsed.blockSpan ? parsed.blockSpan.betweenLabel : "";
  const hit = buildHit(baseTitle, streetSub, finalNum, col, cp, city, lat, lng, b, kind, crossRef);
  const exactBonus = precision === 3 ? 85 : (precision === 2 ? 52 : 0); rawItems.push(Object.assign({}, hit, { rawMatch: rawMatchTxt,
  precision: precision, scoreBoost: (boost || 0) + exactBonus + (Number(c.score || 0) * 0.2), verifiedCol: Boolean(nbrhd && !isBroadDistrict(nbrhd))
  })); };
  const parseNomItem = (it, boost) => { if (!it || !it.lat || !it.lon) return;
  const lat = Number(it.lat), lng = Number(it.lon); if (!validCoords(lat, lng)) return;
  const ad = it.address || {};
  const road = String(ad.road || ad.pedestrian || ad.residential || ad.footway || "").trim();
  const osmNum = String(ad.house_number || "").trim();
  const poiName = String(it.name || ad.amenity || ad.shop || ad.building || ad.tourism || ad.hospital || "").trim();
  const col = sanitizeColonia(ad.neighbourhood || ad.quarter, ad.suburb || ad.residential);
  const cp = String(ad.postcode || "").trim();
  const city = cleanCity(ad.city || ad.town || ad.municipality || ad.county || "");
  const isPoi = Boolean(poiName && road && normStr(poiName) !== normStr(road) && !parsed.pueDigits); if (!isPoi && streetBase.length >= 2) {
  const roadCandidate = road || poiName || String(it.display_name || "").split(",")[0] || "";
  if (!streetMatchesQuery(roadCandidate, parsed)) return; }
  const normRoadTitle = (!isPoi && parsed.pueDigits && pueNumStreet) ? pueNumStreet : road;
  const baseTitle = isPoi ? poiName : (normRoadTitle ? (osmNum ? normRoadTitle + " #" + osmNum : normRoadTitle) : (poiName || String(it.display_name || "").split(",")[0] || "").trim());
  if (!baseTitle) return;
  const streetSub = isPoi && normRoadTitle ? (osmNum ? normRoadTitle + " #" + osmNum : normRoadTitle) : "";
  const matchedOsmDoor = Boolean(numFirst && osmNum && osmNum.toLowerCase() === numFirst.toLowerCase());
  const useNum = (!osmNum && normRoadTitle && !isPoi) ? houseNum : "";
  const precision = isPoi ? 2 : (matchedOsmDoor ? 3 : 1);
  const kind = isPoi ? "poi" : ((osmNum || useNum) ? "exact" : "street");
  const hit = buildHit(baseTitle, streetSub, useNum, col, cp, city, lat, lng, b, kind, matchedOsmDoor && parsed.blockSpan ? parsed.blockSpan.betweenLabel : "");
  rawItems.push(Object.assign({}, hit, { rawMatch: road || baseTitle, precision: precision,
  scoreBoost: (boost || 0) + (matchedOsmDoor ? 78 : (isPoi ? 28 : 10)), verifiedCol: false
  })); };
  const resolveBlockCorner = async (crossSt) => {
  const queries = pueCompact !== pueNumStreet
  ? [pueCompact + " & " + crossSt + ", Puebla", pueNumStreet + " & " + crossSt + ", Puebla"]
  : [pueNumStreet + " & " + crossSt + ", Puebla"]; for (let qi = 0; qi < queries.length; qi++) { try {
  const r = await fetchQuick(arcSingleUrl(queries[qi], true), 2600);
  const j = await r.json();
  const cands = (j && j.candidates) || []; for (let ci = 0; ci < cands.length; ci++) {
  const c = cands[ci]; if (!c || !c.location) continue;
  const at = c.attributes || {};
  const mTxt = String(at.Match_addr || c.address || "");
  const aType = String(at.Addr_type || "");
  if (aType !== "StreetInter" && mTxt.indexOf("&") === -1 && mTxt.toLowerCase().indexOf(" y ") === -1) continue;
  const stPart = mTxt.split("&")[0] || mTxt; if (!streetMatchesQuery(stPart, parsed) && !streetMatchesQuery(mTxt, parsed)) continue;
  const lat = Number(c.location.y), lng = Number(c.location.x); if (validCoords(lat, lng)) { return { lat: lat, lng: lng,
  col: sanitizeColonia(at.Nbrhd, at.District), cp: String(at.Postal || "").trim(), city: cleanCity(at.City || at.Subregion || "Puebla")
  }; }
  }
  } catch (e) {}
  }
  return null; };
  const tasks = [
  fetchQuick(arcSingleUrl(qArcSpaced, true)).then((r) => r.json()).then((j) => ((j && j.candidates) || []).forEach((c) => parseArcCand(c, 38))).catch(() => {}),
  fetchQuick(P + AG + "/arcgis/rest/services/World/GeocodeServer/suggest?text=" + encodeURIComponent(pueCompact !== String(q || "").trim() ? qArcCompact : qRawPoi) + "&location=" + b.lng + "," + b.lat + "&searchExtent=" + extent + "&countryCode=MEX&category=POI,Point+Address,Street+Address,Street+Name&maxSuggestions=5&f=json", 2600)
  .then((r) => r.json())
  .then(async (sj) => {
  const sugs = ((sj && sj.suggestions) || []).filter((s) => s && s.text && s.magicKey && !s.isCollection).slice(0, 4);
  await Promise.all(sugs.map((s, idx) => fetchQuick(arcSingleUrl(s.text, true, s.magicKey), 2400).then((r) => r.json()).then((cj) => ((cj && cj.candidates) || []).slice(0, 1).forEach((c) => parseArcCand(c, 42 - idx * 3))).catch(() => {})));
  }).catch(() => {}),
  fetchQuick(P + NM + "/search?format=jsonv2&addressdetails=1&countrycodes=mx&accept-language=es&viewbox=" + viewbox + "&bounded=1&limit=8&q=" + encodeURIComponent(qNomSpaced), 2800)
  .then((r) => r.json()).then((arr) => Array.isArray(arr) && arr.forEach((it) => parseNomItem(it, 24))).catch(() => {}),
  fetchQuick(P + PH + "/api/?q=" + encodeURIComponent(qArcSpaced) + "&lat=" + b.lat + "&lon=" + b.lng + "&limit=6", 2600)
  .then((r) => r.json()).then((pj) => { (((pj && pj.features) || [])).forEach((f) => {
  const coords = f && f.geometry && f.geometry.coordinates, pr = (f && f.properties) || {}; if (!Array.isArray(coords) || coords.length < 2) return;
  if (pr.countrycode && String(pr.countrycode).toUpperCase() !== "MX") return;
  const lng = Number(coords[0]), lat = Number(coords[1]); if (distKm(b.lat, b.lng, lat, lng) > 45) return;
  const road = String(pr.street || "").trim(), pNum = String(pr.housenumber || "").trim();
  const pName = String(pr.name || "").trim();
  const col = sanitizeColonia(pr.suburb || pr.locality, pr.district);
  const cp = String(pr.postcode || "").trim();
  const city = cleanCity(pr.city || pr.county || "");
  const isPoi = Boolean(pName && (!road || normStr(pName) !== normStr(road)) && !parsed.pueDigits); if (!isPoi && streetBase.length >= 2) {
  if (!streetMatchesQuery(road || pName, parsed)) return; }
  const normRoad = (!isPoi && parsed.pueDigits && pueNumStreet) ? pueNumStreet : road;
  const baseTitle = isPoi ? pName : (normRoad ? (pNum ? normRoad + " #" + pNum : normRoad) : pName); if (!baseTitle) return;
  const matchedPhotonDoor = Boolean(numFirst && pNum && pNum.toLowerCase() === numFirst.toLowerCase());
  const streetSub = isPoi && normRoad ? (pNum ? normRoad + " #" + pNum : normRoad) : "";
  const hit = buildHit(baseTitle, streetSub, (!pNum && normRoad && !isPoi) ? houseNum : "", col, cp, city, lat, lng, b, isPoi ? "poi" : ((pNum || houseNum) ? "exact" : "street"), "");
  rawItems.push(Object.assign({}, hit, { rawMatch: road || baseTitle, precision: isPoi ? 2 : (matchedPhotonDoor ? 3 : 1), scoreBoost: matchedPhotonDoor ? 74 : (isPoi ? 24 : 10), verifiedCol: false }));
  }); }).catch(() => {})
  ]; if (streetBase.length >= 3 && houseNum) { tasks.push(
  fetchQuick(arcStructUrl(streetCompactNum, colonia), 2600).then((r) => r.json()).then((j) => ((j && j.candidates) || []).forEach((c) => parseArcCand(c, 46))).catch(() => {})
  ); if (streetSpacedNum !== streetCompactNum) { tasks.push(
  fetchQuick(arcStructUrl(streetSpacedNum, colonia), 2600).then((r) => r.json()).then((j) => ((j && j.candidates) || []).forEach((c) => parseArcCand(c, 46))).catch(() => {})
  ); }
  } else if (qArcCompact !== qArcSpaced) { tasks.push(
  fetchQuick(arcSingleUrl(qArcCompact, true)).then((r) => r.json()).then((j) => ((j && j.candidates) || []).forEach((c) => parseArcCand(c, 42))).catch(() => {}),
  fetchQuick(P + NM + "/search?format=jsonv2&addressdetails=1&countrycodes=mx&accept-language=es&viewbox=" + viewbox + "&bounded=1&limit=6&q=" + encodeURIComponent(qNomCompact), 2600)
  .then((r) => r.json()).then((arr) => Array.isArray(arr) && arr.forEach((it) => parseNomItem(it, 26))).catch(() => {})
  ); }
  if (pueHyphen && pueHyphen !== pueNumStreet) {
  const qNomHyphen = [pueHyphen, colonia, cityHint].filter(Boolean).join(", "); tasks.push(
  fetchQuick(P + NM + "/search?format=jsonv2&addressdetails=1&countrycodes=mx&accept-language=es&viewbox=" + viewbox + "&bounded=1&limit=6&q=" + encodeURIComponent(qNomHyphen), 2600)
  .then((r) => r.json()).then((arr) => Array.isArray(arr) && arr.forEach((it) => parseNomItem(it, 26))).catch(() => {})
  ); }
  if (inPueblaArea && parsed.blockSpan && pueNumStreet) { tasks.push((async () => {
  const [c1, c2] = await Promise.all([
  resolveBlockCorner(parsed.blockSpan.cross1), resolveBlockCorner(parsed.blockSpan.cross2)
  ]); if (!c1 && !c2) return;
  let lat = 0, lng = 0, refTxt = "", col = "", cp = "", city = "Puebla";
  if (c1 && c2 && distKm(c1.lat, c1.lng, c2.lat, c2.lng) >= 0.015 && distKm(c1.lat, c1.lng, c2.lat, c2.lng) <= 0.65) {
  lat = Number((c1.lat + (c2.lat - c1.lat) * parsed.blockSpan.frac).toFixed(6));
  lng = Number((c1.lng + (c2.lng - c1.lng) * parsed.blockSpan.frac).toFixed(6)); refTxt = parsed.blockSpan.betweenLabel; col = c1.col || c2.col;
  cp = c1.cp || c2.cp; city = c1.city || c2.city || "Puebla"; } else {
  const anchor = c1 || c2; lat = anchor.lat; lng = anchor.lng; refTxt = "Cuadra " + (c1 ? parsed.blockSpan.cross1 : parsed.blockSpan.cross2);
  col = anchor.col; cp = anchor.cp; city = anchor.city || "Puebla"; }
  const arc = await fetchArcColonia(lat, lng);
  const finalCol = arc.col || col;
  const finalCp = arc.cp || cp;
  const hit = buildHit(pueNumStreet, "", houseNum, finalCol, finalCp, arc.city || city, lat, lng, b, "exact", refTxt);
  rawItems.push(Object.assign({}, hit, { rawMatch: pueNumStreet, precision: 2, scoreBoost: 92, verifiedCol: Boolean(finalCol)
  })); })()); }
  await Promise.allSettled(tasks); if (rawItems.length === 0) { await Promise.allSettled([
  fetchQuick(arcSingleUrl(qArcCompact, false)).then((r) => r.json()).then((j) => ((j && j.candidates) || []).forEach((c) => parseArcCand(c, 16))).catch(() => {}),
  fetchQuick(P + NM + "/search?format=jsonv2&addressdetails=1&countrycodes=mx&accept-language=es&limit=6&q=" + encodeURIComponent(qNomSpaced)).then((r) => r.json()).then((arr) => Array.isArray(arr) && arr.forEach((it) => parseNomItem(it, 14))).catch(() => {})
  ]); }
  let pool = rawItems; if (houseNum && pool.some((it) => (it.precision || 0) >= 2 && it.kind !== "poi")) {
  pool = pool.filter((it) => (it.precision || 0) >= 2); }
  const qTokens = splitSpaces(normStr(streetBase || q)).filter((t) => (t.length >= 2 || /^[a-z]$/.test(t)) && GENERIC_ST_WORDS.indexOf(t) === -1);
  const colNorm = normStr(colonia);
  const hasLocalHits = pool.some((it) => distKm(b.lat, b.lng, it.lat, it.lng) <= 30);
  const scored = pool
  .filter((it) => !hasLocalHits || distKm(b.lat, b.lng, it.lat, it.lng) <= 42)
  .map((it) => {
  const nName = normStr(it.name), nCol = normStr(it.colonia), nSub = normStr(it.sub);
  let score = it.scoreBoost || 0;
  let matchedTokens = 0; qTokens.forEach((tk) => { if (nName.indexOf(tk) !== -1) { score += 26; matchedTokens++; }
  else if (nSub.indexOf(tk) !== -1 || nCol.indexOf(tk) !== -1) { score += 13; matchedTokens++; }
  }); if (qTokens.length > 0 && matchedTokens === qTokens.length) score += 24; if (colNorm) { if (nCol.indexOf(colNorm) !== -1) score += 80;
  else if (nSub.indexOf(colNorm) !== -1 || nName.indexOf(colNorm) !== -1) score += 34; else score -= 40; }
  if (it.verifiedCol) score += 18; else if (it.colonia) score += 8;
  const d = distKm(b.lat, b.lng, it.lat, it.lng); score -= Math.min(45, d * 1.5); return { it: it, score: score }; });
  scored.sort((a, b2) => b2.score - a.score);
  const topUnique = []; for (let i = 0; i < scored.length; i++) {
  const cand = scored[i].it;
  const cKey = canonPlaceKey(cand.name);
  const cCol = normStr(stripColPrefix(cand.colonia));
  const isDup = topUnique.some((u) => {
  const uKey = canonPlaceKey(u.name);
  const uCol = normStr(stripColPrefix(u.colonia));
  const d = distKm(u.lat, u.lng, cand.lat, cand.lng); if (d < 0.12 && (uKey === cKey || u.kind === cand.kind)) return true;
  if (uKey && uKey === cKey && ((uCol && cCol && uCol === cCol) || d < 0.45)) return true; return false; }); if (!isDup) topUnique.push(cand);
  if (topUnique.length >= 5) break; }
  await Promise.allSettled(topUnique.map(async (it) => { if (it.verifiedCol && it.colonia && it.cp) return;
  const arc = await fetchArcColonia(it.lat, it.lng); if (arc.col || arc.cp) {
  const exactCol = arc.col || it.colonia;
  const exactCp = arc.cp || it.cp;
  const rebuilt = buildHit(it.name, it.street || "", "", exactCol, exactCp, arc.city || "Puebla", it.lat, it.lng, b, it.kind, it.crossRef || "");
  it.colonia = rebuilt.colonia; it.cp = rebuilt.cp; it.sub = rebuilt.sub; it.fullLabel = rebuilt.fullLabel; }
  }));
  const finalClean = []; for (let i = 0; i < topUnique.length; i++) {
  const it = topUnique[i];
  const k = canonPlaceKey(it.name), c = normStr(stripColPrefix(it.colonia));
  const dup = finalClean.some((u) => canonPlaceKey(u.name) === k && normStr(stripColPrefix(u.colonia)) === c && distKm(u.lat, u.lng, it.lat, it.lng) < 0.6);
  if (!dup) { finalClean.push({ name: it.name, street: it.street || "", crossRef: it.crossRef || "", colonia: it.colonia, cp: it.cp,
  kind: it.kind || "street", precision: it.precision || 1, sub: it.sub, fullLabel: it.fullLabel, lat: it.lat, lng: it.lng
  }); }
  }
  return finalClean.slice(0, 5); }
` + rawSync.slice(roundStartPos, syncOutPos) +
`  window.RutaSync = { TILE_URL, LIVE, DRV_LIVE, unlockAdmin, verifyProof, postRide, postDriverRecord, wazeUrl, gmapsUrl,
    computePueblaBlockSpan, inferPueblaCrossStreet, streetMatchesQuery, revGeo, searchAddresses, calcOsrm,
    formatColoniaLabel, attachNumRef, parseMexicanAddressInput, roundUpToTen, calcRutaFare, describeRutaTariff
  }; })();`; 
const admin = read("admin.js"); 
let views = read("views.js");
views = rep(views, `esc(dR.driverPhone)`, `esc(dR.passengerPhone)`);
views = rep(
  views, `idBoxHtml("back", "Reverso (INE / Licencia)", st.draftBack) + '</div><div style="display:grid;`,
  `idBoxHtml("back", "Reverso (INE / Licencia)", st.draftBack) + '</div></div><div style="display:grid;`
);
const vSugPos = views.indexOf("  function renderSuggestItemsHtml(");
const vAuthPos = views.indexOf("  function renderAuthHtml(");
const suggestHtmlFn = `  function hitIcon(h, fallbackIcon) { if (h && h.kind === "poi") return "🏬"; if (h && h.kind === "exact") return "🏠";
    return fallbackIcon || "🛣️"; }
  function renderSuggestItemsHtml(hits, actName, icon, isLoading) {
    let html = isLoading ? '<div style="font-size:11.5px;color:#059669;font-weight:700;margin-top:5px;">🔎 Localizando punto exacto y colonia verificada…</div>' : '';
    if (hits && hits.length) { html += '<div class="suggestList">' + hits.map((h, i) =>
        '<button type="button" class="suggestItem" data-act="' + actName + '" data-idx="' + i + '">' +
          '<span style="margin-top:2px;">' + hitIcon(h, icon) + '</span>' +
          '<div style="min-width:0;flex:1;">' +
            '<b>' + esc(h.name) + '</b>' +
            (h.kind === "poi" ? '<span class="poiTag">Lugar</span>' : ((h.precision || 0) >= 2 ? '<span class="exactTag">Ubicación exacta</span>' : '')) +
            (h.colonia ? '<span class="coloniaBadge">' + esc(S.formatColoniaLabel(h.colonia)) + '</span>' : '') +
            (h.crossRef ? '<span class="crossRefTxt">📍 ' + esc(h.crossRef) + '</span>' : '') +
            '<small>' + esc(h.sub) + '</small>' +
          '</div>' +
        '</button>'
      ).join("") + '</div>'; }
    return html; }
`;
views = views.slice(0, vSugPos) + suggestHtmlFn + views.slice(vAuthPos);
views = rep(
  views,
  `'<div class="roleTabs" style="grid-template-columns:1fr 1fr 1fr;"><button type="button" data-act="tab-p" class="' + (st.authTab === "passenger" ? "roleTab active" : "roleTab") + '">🙋 Pasajero</button><button type="button" data-act="tab-d" class="' + (st.authTab === "driver" ? "roleTab active" : "roleTab") + '">🚘 Conductor</button><button type="button" data-act="tab-a" class="' + (st.authTab === "admin" ? "roleTab active" : "roleTab") + '">🛡️ Admin</button></div>';`,
  `'<div class="roleTabs" style="grid-template-columns:' + (st.adminTabUnlocked ? '1fr 1fr 1fr' : '1fr 1fr') + ';"><button type="button" data-act="tab-p" class="' + (st.authTab === "passenger" ? "roleTab active" : "roleTab") + '">🙋 Pasajero</button><button type="button" data-act="tab-d" class="' + (st.authTab === "driver" ? "roleTab active" : "roleTab") + '">🚘 Conductor</button>' + (st.adminTabUnlocked ? '<button type="button" data-act="tab-a" class="' + (st.authTab === "admin" ? "roleTab active" : "roleTab") + '">🛡️ Admin</button>' : '') + '</div>';`
);
views = rep(views, `placeholder="Calle y número (ej. 141 Poniente 302)…"`, `placeholder="Calle y número, esquina o lugar (ej. 143 D Pte 1932)…"`);
views = rep(views, `placeholder="Calle y número, colonia o lugar…"`, `placeholder="Calle y número, negocio o esquina (ej. 143 D Poniente 1932)…"`);
views = rep(views, `placeholder="Colonia o barrio (ej. Castillotla)"`, `placeholder="Colonia (opcional, ej. Castillotla)"`);
views = rep(
  views, `'<div class="addrHelperRow">' +
          '<input id="destColInp" class="miniInput" value="' + esc(st.destCol || "") + '" placeholder="Colonia (opcional, ej. Castillotla)" />' +
          '<input id="destNumInp" class="miniInput" value="' + esc(st.destNum || "") + '" placeholder="Núm. ext/int o referencia" />' +
        '</div>' +
        '<div id="destSuggestWrap">' + renderSuggestItemsHtml(st.destHits, "pick-dest", "🏁", st.destLoading) + '</div>' +`,
  `'<div id="destSuggestWrap">' + renderSuggestItemsHtml(st.destHits, "pick-dest", "🏁", st.destLoading) + '</div>' +
        '<div class="addrHelperRow">' +
          '<input id="destColInp" class="miniInput" value="' + esc(st.destCol || "") + '" placeholder="Colonia (opcional, ej. Castillotla)" />' +
          '<input id="destNumInp" class="miniInput" value="' + esc(st.destNum || "") + '" placeholder="Referencia opcional (ej. portón blanco)" />' +
        '</div>' +`
); 
let app = read("app.js");
app = rep(app, `pr = myPassRide()`, `pR = myPassRide()`);
app = rep(app, `adminProof: null, editingDocs: false,`, `adminProof: null, adminTabUnlocked: false, editingDocs: false,`);
app = rep(
  app,
  `document.getElementById("switchUserBtn").onclick = () => { st.user = null; st.adminProof = null;`,
  `document.getElementById("switchUserBtn").onclick = () => { st.user = null; st.adminProof = null; st.adminTabUnlocked = false; st.authTab = "passenger";`
);
app = rep(
  app,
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
app = rep(app, `else if (a === "enter-pas") {`, `else if (a === "enter-pas") { st.adminTabUnlocked = false;`);
app = rep(app, `else if (a === "enter-drv") {`, `else if (a === "enter-drv") { st.adminTabUnlocked = false;`);
app = rep(
  app,
  `else if (a === "reg-submit") {`,
  `else if (a === "reg-submit") { st.adminTabUnlocked = false;`
);
app = rep(app, `return r ? JSON.parse(r) : fb;`, `if (!r) return fb; const p = JSON.parse(r); return p !== null && p !== undefined ? p : fb;`);
app = rep(
  app, `    if (dMk) map.removeLayer(dMk);
    dMk = L.marker([mD.lat, mD.lng], { icon: L.divIcon({ className: "", html: '<div class="pinDest"></div>', iconSize: [20, 20], iconAnchor: [10, 10] }) }).addTo(map);`,
  `    if (dMk) map.removeLayer(dMk);
    const canDragDest = Boolean(!shown && st.user && st.user.role === "passenger");
    dMk = L.marker([mD.lat, mD.lng], { draggable: canDragDest, icon: L.divIcon({ className: "", html: '<div class="pinDest"></div>', iconSize: [20, 20], iconAnchor: [10, 10] }) }).addTo(map);
    if (canDragDest) { dMk.on("dragend", async () => { if (!userReady() || st.user.role !== "passenger" || myPassRide()) return;
        const pos = dMk.getLatLng();
        const lbl = await S.revGeo(pos.lat, pos.lng); st.destBaseLabel = lbl;
        const full = S.attachNumRef(lbl, st.destNum); st.dest = { lat: pos.lat, lng: pos.lng, label: full }; st.destQuery = full;
        st.destHits = []; await updateRoute(); render(); }); }`
);
app = rep(app, `'<div class="brandLogo">R</div>'`, "'" + BRAND_HTML + "'");
app = rep(app, `: "Pasajeros · Conductores · Admin");`, `: "");`);
app = rep(
  app, `document.getElementById("switchUserBtn").className = (st.user || st.adminProof) ? "ghostBtn" : "ghostBtn hidden";`,
  `const isLogged = Boolean(st.user || st.adminProof);
    const topHdr = document.getElementById("topHeaderBar"); if (topHdr) topHdr.className = isLogged ? "topBar" : "topBar guestMode";
    const subEl = document.getElementById("hdrSub"); if (subEl) subEl.className = isLogged ? "userSub" : "userSub hidden";
    document.getElementById("switchUserBtn").className = isLogged ? "ghostBtn" : "ghostBtn hidden";`
);
app = rep(
  app,
  `document.getElementById("mapHint").textContent = st.user.role === "driver" ? (dR ? "Viaje activo en curso" : "Mapa de servicio en vivo") : (pR ? "Seguimiento de tu viaje" : "Toca el mapa o escribe dirección");`,
  `document.getElementById("mapHint").textContent = st.user.role === "driver" ? (dR ? "Viaje activo en curso" : "Mapa de servicio en vivo") : (pR ? "Seguimiento de tu viaje" : (st.dest ? "Arrastra el pin rojo si deseas ajustar la puerta exacta" : "Toca el mapa o escribe tu destino"));`
);
app = rep(app, `function render() {`, `function renderCore() {`);
app = rep(
  app, `try { render(); } catch (e) {}`, `function render() { try { renderCore();
      if (document.body) document.body.setAttribute("data-ruta-ready", "v35.1.0"); } catch (err) {
      if (document.body) document.body.setAttribute("data-ruta-err", String((err && err.stack) || err)); }
  }
  render();`
); 
let genApk = rep(rep(read("gen-android.mjs"), `versionCode = 14`, `versionCode = 20`), `versionName = "34.1.0"`, `versionName = "35.1.0"`);
genApk = rep(rep(genApk, `versionCode = 15`, `versionCode = 20`), `versionName = "34.2.0"`, `versionName = "35.1.0"`);
write("gen-android-v36.mjs", genApk); 
const combinedJs = [media.trim(), sync.trim(), admin.trim(), views.trim(), app.trim()].join(NL); 
const preAuthCard = [
  `<div style="margin-bottom:12px;"><h2 style="font-size:18.5px;font-weight:900;">Acceso RUTA</h2><p style="font-size:12.5px;color:#64748b;margin-top:2px;">Selecciona tu perfil activo en este dispositivo.</p></div>`,
  `<div class="roleTabs" style="grid-template-columns:1fr 1fr;"><button type="button" data-act="tab-p" class="roleTab active">🙋 Pasajero</button><button type="button" data-act="tab-d" class="roleTab">🚘 Conductor</button></div>`,
  `<div style="display:grid;gap:10px;">`,
  `<div><label class="fieldLabel">Nombre completo</label><input id="regName" class="textInput" value="" placeholder="Ej. Ana López" /></div>`,
  `<div><label class="fieldLabel">Teléfono celular (10 dígitos)</label><input id="regPhone" class="textInput" inputmode="tel" value="" placeholder="Ej. 2221234567" /></div>`,
  `<div style="background:#f8fafc;border:1.5px solid #cbd5e1;border-radius:14px;padding:11px;display:flex;align-items:center;justify-content:space-between;gap:10px;"><div style="display:flex;align-items:center;gap:10px;min-width:0;"><div class="avatarCircle" style="width:48px;height:48px;font-size:20px;">🤳</div><div><div style="font-size:12.5px;font-weight:800;">Fotografía Selfie en vivo *</div><div style="font-size:11px;color:#475569;">Solo cámara frontal directa (no galería)</div></div></div><button type="button" data-act="cam-selfie" class="ghostBtn" style="background:#0f172a;color:#fff;border-color:#0f172a;">📸 Tomar selfie</button></div>`,
  `<button type="button" data-act="reg-submit" class="btnPrimary">Registrarme e ingresar como Pasajero</button>`, `</div>`
].join(""); 
let baseHtml = read("index.html");
baseHtml = rep(baseHtml, `<header class="topBar">`, `<header id="topHeaderBar" class="topBar guestMode">`);
baseHtml = rep(baseHtml, `<div class="brandLogo">R</div>`, BRAND_HTML);
baseHtml = rep(baseHtml, `<div id="hdrSub" class="userSub">Pasajeros · Conductores · Admin</div>`, `<div id="hdrSub" class="userSub hidden"></div>`);
baseHtml = rep(baseHtml, `<div id="authSection" class="card"></div>`, `<div id="authSection" class="card">` + preAuthCard + `</div>`);
baseHtml = rep(baseHtml, `Toca el mapa o escribe dirección`, `Toca el mapa o escribe tu destino`);
baseHtml = rep(baseHtml, `id="apkPromoBanner" class="apkBottomBar hidden"`, `id="apkPromoBanner" class="apkBottomBar"`);
baseHtml = rep(baseHtml, `href="leaflet.css?v=35"`, `href="./leaflet.css?v=43"`);
const cssLinkStart = baseHtml.indexOf(`<link rel="stylesheet" href="styles.css`);
const headClosePos = baseHtml.indexOf(`</head>`);
const inlineHead = `<style>` + NL + css + `</style>` + NL;
baseHtml = baseHtml.slice(0, cssLinkStart) + inlineHead + baseHtml.slice(headClosePos); 
const leafPos = baseHtml.indexOf(`src="leaflet.js?v=35"`);
const bodyClosePos = baseHtml.indexOf(`</body>`);
const afterLeafTag = baseHtml.indexOf(`>`, leafPos) + 1;
const closeTag = baseHtml.slice(afterLeafTag, baseHtml.indexOf(NL, afterLeafTag));
const openTag = closeTag.replace("/", "");
baseHtml = baseHtml.slice(0, leafPos) + `src="./leaflet.js?v=43">` + closeTag + NL +
  `  ` + openTag + `if (window.RutaNative) document.documentElement.classList.add("native-apk");` + closeTag + NL +
  `  ` + openTag + NL + combinedJs + NL + closeTag + NL +
  baseHtml.slice(bodyClosePos);  fs.mkdirSync("site", { recursive: true }); write("site/index.html", baseHtml);
write("/tmp/ruta-combined-check.js", combinedJs); console.log("Built RUTA v35.1.0 site/index.html:", baseHtml.length, "bytes")
const write = (p, s) => fs.writeFileSync(p, s, "utf8");
const rep = (s, from, to) => s.split(from).join(to); 
const BRAND_HTML = '<div class="brandLogo"><svg viewBox="10 18 88 84" width="42" height="42" style="display:block;" aria-hidden="true"><rect x="14" y="24" width="80" height="72" rx="20" fill="#0F172A" /><path fill="#10B981" d="M28,66 L36,44 C37.2,40.4 40.6,38 44.4,38 L63.6,38 C67.4,38 70.8,40.4 72,44 L80,66 L80,78 C80,80.2 78.2,82 76,82 L71,82 C68.8,82 67,80.2 67,78 L67,73 L41,73 L41,78 C41,80.2 39.2,82 37,82 L32,82 C29.8,82 28,80.2 28,78 Z" /><circle cx="40" cy="57" r="4.2" fill="#0F172A" /><circle cx="68" cy="57" r="4.2" fill="#0F172A" /></svg></div>';
const extraCss = [
  ".native-apk #apkPromoBanner { display: none !important; }",
  ".brandLogo { width: 42px; height: 42px; border-radius: 12px; background: #0f172a; display: flex; align-items: center; justify-content: center; flex-shrink: 0; overflow: hidden; box-shadow: 0 2px 6px rgba(15, 23, 42, 0.16); }",
  ".topBar.guestMode .brandRow { width: 100%; }", ".topBar.guestMode .userMeta { flex: 1; text-align: center; padding-right: 42px; }",
  ".topBar.guestMode .userName { font-size: 16.5px; font-weight: 900; letter-spacing: -0.01em; }",
  ".poiTag { display: inline-block; background: #ede9fe; color: #5b21b6; border: 1px solid #ddd6fe; border-radius: 6px; padding: 1px 6px; font-size: 10.5px; font-weight: 800; margin-left: 5px; vertical-align: middle; }",
  ".exactTag { display: inline-block; background: #dcfce7; color: #047857; border: 1px solid #a7f3d0; border-radius: 6px; padding: 1px 6px; font-size: 10.5px; font-weight: 800; margin-left: 5px; vertical-align: middle; }",
  ".crossRefTxt { display: block; font-size: 11.5px; color: #0f766e; font-weight: 700; margin-top: 2px; }"
].join(NL); 
let rawCss = read("styles.css");
const cssCut = rawCss.indexOf(".native-apk #apkPromoBanner"); if (cssCut !== -1) rawCss = rawCss.slice(0, cssCut);
const css = rawCss.trim() + NL + extraCss + NL; 
let media = read("media.js");
media = rep(media, `|| "{}"); } catch`, `|| "{}") || {}; } catch`);
media = rep(media, `      out = c.toDataURL(`, `      const out = c.toDataURL(`); 
const rawSync = read("sync.js");
const headEndPos = rawSync.indexOf("  function normStr(s) {");
const roundStartPos = rawSync.indexOf("  function roundUpToTen(amount) {");
const syncOutPos = rawSync.indexOf("  window.RutaSync ="); 
const sync = rawSync.slice(0, headEndPos) + `  const BROAD_DISTRICTS = [
  "heroica puebla de zaragoza", "puebla", "puebla de zaragoza", "san baltazar campeche", "san felipe hueyotlipan", "ignacio romero vargas",
  "san jeronimo caleras", "san pablo xochimehuacan", "san francisco totimehuacan", "santa maria xonacatepec", "la resurreccion", "san miguel canoa",
  "san sebastian de aparicio", "ignacio zaragoza", "santo tomas chautla", "san pedro zacachimalpa", "san andres azumiatla", "santa maria tecola",
  "san baltazar tetela", "san bernardino tlaxcalancingo", "san francisco acatepec",
  "santiago momoxpan", "san andres cholula", "san pedro cholula", "cuautlancingo", "amozoc"
  ];
  const ABBR_MAP = { "priv": "Privada", "priv.": "Privada", "cerr": "Cerrada", "cerr.": "Cerrada",
  "prol": "Prolongación", "prol.": "Prolongación", "blvd": "Boulevard", "blvd.": "Boulevard",
  "boul": "Boulevard", "boul.": "Boulevard", "av": "Avenida", "av.": "Avenida",
  "calz": "Calzada", "calz.": "Calzada", "and": "Andador", "and.": "Andador",
  "ret": "Retorno", "ret.": "Retorno", "diag": "Diagonal", "diag.": "Diagonal", "c": "Calle", "c.": "Calle", "ca": "Calle", "ca.": "Calle",
  "pte": "Poniente", "pte.": "Poniente", "ote": "Oriente", "ote.": "Oriente", "nte": "Norte", "nte.": "Norte", "sur.": "Sur"
  };
  const DIR_CAP = { "norte": "Norte", "sur": "Sur", "oriente": "Oriente", "poniente": "Poniente" };
  const DIR_MAP = { "nte": "norte", "pte": "poniente", "ote": "oriente", "norte": "norte", "sur": "sur", "oriente": "oriente", "poniente": "poniente" };
  const VIAL_WORDS = ["calle", "privada", "cerrada", "avenida", "av", "boulevard", "blvd", "prolongacion", "prol", "diagonal"];
  const GENERIC_ST_WORDS = ["calle", "avenida", "av", "privada", "priv", "cerrada", "cerr", "boulevard", "blvd", "prolongacion", "prol", "calzada", "calz", "andador", "retorno", "diagonal", "col", "colonia", "fracc", "fraccionamiento", "barrio", "de", "del", "la", "las", "los", "el"];
  function normStr(s) { return String(s || "").normalize("NFD").replace(DIACRITICS_RX, "").toLowerCase().trim(); }
  function splitSpaces(s) { return String(s || "").split(" ").map((w) => w.trim()).filter(Boolean); }
  function isDigitsOnly(t) { if (!t) return false; for (let i = 0; i < t.length; i++) {
  const c = t.charCodeAt(i); if (c < 48 || c > 57) return false; }
  return true; }
  function isLettersOnly(t) { if (!t) return false; for (let i = 0; i < t.length; i++) {
  const c = t.toLowerCase().charCodeAt(i); if (c < 97 || c > 122) return false; }
  return true; }
  function isHouseNumToken(tok) { return /^[0-9]{1,5}([A-Za-z]|-[A-Za-z0-9]+)?$/.test(tok); }
  function validCoords(lat, lng) {
  return Number.isFinite(lat) && Number.isFinite(lng) && Math.abs(lat) <= 90 && Math.abs(lng) <= 180 && !(Math.abs(lat) < 0.0001 && Math.abs(lng) < 0.0001);
  }
  function distKm(lat1, lng1, lat2, lng2) {
  const r = (d) => (d * Math.PI) / 180;
  const x = Math.pow(Math.sin(r(lat2 - lat1) / 2), 2) + Math.cos(r(lat1)) * Math.cos(r(lat2)) * Math.pow(Math.sin(r(lng2 - lng1) / 2), 2);
  return 6371 * 2 * Math.atan2(Math.sqrt(x), Math.sqrt(1 - x)); }
  function fetchQuick(url, ms) {
  const ctrl = new AbortController();
  const tm = setTimeout(() => ctrl.abort(), ms || 3800); return fetch(url, { signal: ctrl.signal }).finally(() => clearTimeout(tm)); }
  function stripColPrefix(txt) {
  const words = splitSpaces(txt); if (words.length >= 2) {
  const w0 = normStr(words[0]).replace(/[.]/g, "");
  if (["col", "colonia", "fracc", "fraccionamiento", "barrio", "unidad", "uh"].indexOf(w0) !== -1) return words.slice(1).join(" "); }
  return words.join(" "); }
  function isBroadDistrict(colName) {
  const c = normStr(stripColPrefix(colName || "")); return !c || BROAD_DISTRICTS.indexOf(c) !== -1; }
  function sanitizeColonia(primaryNbrhd, fallbackDistrict) {
  const p = String(primaryNbrhd || "").trim(); if (p && !isBroadDistrict(p)) return p;
  const f = String(fallbackDistrict || "").trim(); if (f && !isBroadDistrict(f)) return f; return ""; }
  function formatColoniaLabel(col) {
  const c = String(col || "").trim(); if (!c) return "";
  const w0 = normStr(splitSpaces(c)[0] || "").replace(/[.]/g, "");
  if (["col", "colonia", "barrio", "fracc", "fraccionamiento", "unidad", "uh"].indexOf(w0) !== -1) return c; return "Col. " + c; }
  function attachNumRef(baseLabel, rawNumRef) {
  const ref = String(rawNumRef || "").trim(); if (!ref) return baseLabel;
  const cleanRef = ref.replace(/^#+/, "").trim();
  if (String(baseLabel || "").toLowerCase().indexOf(cleanRef.toLowerCase()) !== -1) return baseLabel;
  const parts = String(baseLabel || "").split(","); if (/^[0-9]+[A-Za-z0-9-]*$/.test(cleanRef)) { parts[0] = parts[0].trim() + " #" + cleanRef;
  return parts.join(","); }
  return baseLabel + " (" + ref + ")"; }
  function computePueblaBlockSpan(stNumInt, dirNorm, houseNumStr) { if (!Number.isFinite(stNumInt) || stNumInt <= 0 || !houseNumStr) return null;
  const m = String(houseNumStr).match(/^([0-9]{3,5})/); if (!m) return null;
  const numVal = parseInt(m[1], 10); if (!Number.isFinite(numVal) || numVal < 100 || numVal > 25999) return null;
  const hundred = Math.floor(numVal / 100); if (hundred < 1 || hundred > 259) return null;
  const stIsOdd = (stNumInt % 2) === 1;
  let c1 = 0, crossAxis = "";
  if (dirNorm === "poniente") { c1 = (hundred % 2 === 1) ? hundred : Math.max(1, hundred - 1); crossAxis = stIsOdd ? "Sur" : "Norte"; }
  else if (dirNorm === "oriente") { c1 = (hundred % 2 === 0) ? Math.max(2, hundred) : Math.max(2, hundred - 1); crossAxis = stIsOdd ? "Sur" : "Norte"; }
  else if (dirNorm === "sur") { c1 = (hundred % 2 === 1) ? hundred : Math.max(1, hundred - 1); crossAxis = stIsOdd ? "Poniente" : "Oriente"; }
  else if (dirNorm === "norte") { c1 = (hundred % 2 === 0) ? Math.max(2, hundred) : Math.max(2, hundred - 1); crossAxis = stIsOdd ? "Poniente" : "Oriente"; }
  else return null;
  const c2 = c1 + 2;
  const frac = Math.min(0.94, Math.max(0.06, (numVal - c1 * 100) / 200));
  const cross1 = "Calle " + c1 + " " + crossAxis;
  const cross2 = "Calle " + c2 + " " + crossAxis;
  return { cross1: cross1, cross2: cross2, frac: Number(frac.toFixed(3)), betweenLabel: "Entre " + cross1 + " y " + cross2 }; }
  function inferPueblaCrossStreet(stNumInt, dirNorm, houseNumStr) {
  const sp = computePueblaBlockSpan(stNumInt, dirNorm, houseNumStr); return sp ? sp.cross1 : ""; }
  function splitNumAndSub(tok) {
  const clean = String(tok || "").replace(/["']/g, "");
  const hy = clean.split("-");
  if (hy.length === 2 && isDigitsOnly(hy[0]) && hy[0].length <= 3 && (isLettersOnly(hy[1]) || hy[1].toLowerCase() === "bis")) {
  return { digits: hy[0], sub: hy[1].toUpperCase() }; }
  let idx = 0; while (idx < clean.length && clean.charCodeAt(idx) >= 48 && clean.charCodeAt(idx) <= 57) idx++; if (idx > 0 && idx <= 3) {
  const rest = clean.slice(idx); if (!rest) return { digits: clean, sub: "" };
  if ((rest.length <= 2 && isLettersOnly(rest)) || rest.toLowerCase() === "bis") return { digits: clean.slice(0, idx), sub: rest.toUpperCase() }; }
  return null; }
  function parsePueblaNumberedTokens(rawTxt) {
  const toks = splitSpaces(String(rawTxt || "").replace(/[,.;]/g, " "));
  let i = 0, vial = "Calle", explicitVial = false; if (toks.length > 0 && VIAL_WORDS.indexOf(normStr(toks[0])) !== -1) {
  const v0 = normStr(toks[0]);
  vial = v0 === "prolongacion" || v0 === "prol" ? "Prolongación" : (v0 === "av" || v0 === "avenida" ? "Avenida" : (v0 === "blvd" || v0 === "boulevard" ? "Boulevard" : (toks[0].charAt(0).toUpperCase() + toks[0].slice(1).toLowerCase())));
  explicitVial = true; i = 1; }
  if (i >= toks.length) return null;
  const ns = splitNumAndSub(toks[i]); if (!ns) return null; i++;
  let sub = ns.sub; if (!sub && i < toks.length) {
  const nxt = toks[i].replace(/[-"']/g, "");
  const nxtNorm = normStr(nxt); if (!DIR_MAP[nxtNorm] && ((nxt.length <= 2 && isLettersOnly(nxt)) || nxtNorm === "bis")) { sub = nxt.toUpperCase();
  i++; }
  }
  let dirKey = ""; if (i < toks.length) {
  const dNorm = normStr(toks[i]).replace(/[.]/g, ""); if (DIR_MAP[dNorm]) { dirKey = DIR_MAP[dNorm]; i++; }
  }
  if (i !== toks.length) return null; return { vial: explicitVial ? vial : "Calle", digits: ns.digits, sub: sub, dir: dirKey }; }
  function trySplitIntersection(raw) {
  const low = " " + normStr(raw) + " ";
  const markers = [" esq. ", " esq ", " esquina con ", " esquina ", " & "]; for (let m = 0; m < markers.length; m++) {
  const pos = low.indexOf(markers[m]); if (pos > 1) {
  const left = raw.slice(0, pos - 1).trim();
  const right = raw.slice(pos - 1 + markers[m].length - 1).trim(); if (left.length >= 2 && right.length >= 2) return [left, right]; }
  }
  const yParts = raw.split(" y "); if (yParts.length === 2) {
  const leftWords = splitSpaces(normStr(yParts[0]));
  const lastW = (leftWords[leftWords.length - 1] || "").replace(/[.]/g, "");
  if (DIR_MAP[lastW] && yParts[1].trim().length >= 2) return [yParts[0].trim(), yParts[1].trim()]; }
  return null; }
  function parseMexicanAddressInput(rawStreet, rawColonia, rawNum) {
  let s = String(rawStreet || "").trim();
  let col = String(rawColonia || "").trim();
  let explicitNum = String(rawNum || "").trim(); if (s.indexOf(",") !== -1 && !col) {
  const parts = s.split(",").map((p) => p.trim()).filter(Boolean); if (parts.length >= 2) { s = parts[0]; col = parts.slice(1).join(", "); }
  }
  const interPair = trySplitIntersection(s); if (interPair) {
  const a1 = parseMexicanAddressInput(interPair[0], "", "");
  const a2 = parseMexicanAddressInput(interPair[1], col, "");
  const st1 = a1.pueNumStreet || a1.streetBase, st2 = a2.pueNumStreet || a2.streetBase;
  const cp1 = a1.pueCompactStreet || st1, cp2 = a2.pueCompactStreet || st2; return {
  isIntersection: true, interStreet1: st1, interCompact1: cp1, interStreet2: st2, interCompact2: cp2,
  streetBase: st1 + " esq. " + st2, pueNumStreet: st1 + " esq. " + st2, pueCompactStreet: cp1 + " & " + cp2,
  pueHyphenStreet: "", subLetter: a1.subLetter || "", pueDigits: a1.pueDigits || "", pueDir: a1.pueDir || "",
  crossStreet: st2, blockSpan: null, colonia: a2.colonia || col, houseNum: ""
  }; }
  let words = splitSpaces(s); if (!col && words.length >= 3) {
  const colIdx = words.findIndex((w, idx) => idx >= 1 && ["col", "col.", "colonia", "fracc", "fracc.", "fraccionamiento"].indexOf(normStr(w)) !== -1);
  if (colIdx > 0 && colIdx < words.length - 1) { col = words.slice(colIdx + 1).join(" "); words = words.slice(0, colIdx); }
  }
  if (words.length >= 2 && ["col", "col.", "colonia"].indexOf(normStr(words[0])) !== -1) words = words.slice(1); col = stripColPrefix(col);
  const kept = []; for (let i = 0; i < words.length; i++) {
  const w = words[i], wl = normStr(w);
  if (w.indexOf("#") === 0 && w.length > 1 && isHouseNumToken(w.slice(1))) { if (!explicitNum) explicitNum = w.slice(1); continue; }
  if ((w === "#" || ["no", "no.", "num", "num."].indexOf(wl) !== -1) && i + 1 < words.length && isHouseNumToken(words[i + 1])) { if (!explicitNum) explicitNum = words[i + 1]; i++; continue; }
  if ((wl === "c" || wl === "c.") && i > 0 && isDigitsOnly(words[i - 1]) && words[i - 1].length <= 3) { kept.push("C"); continue; }
  kept.push(ABBR_MAP[wl] || w); }
  let detectedNum = explicitNum.indexOf("#") === 0 ? explicitNum.slice(1).trim() : explicitNum;
  if (!detectedNum && kept.length >= 2 && isHouseNumToken(kept[kept.length - 1])) {
  const prefixNorm = normStr(kept.slice(0, -1).join(" "));
  if (["calle", "avenida", "privada", "cerrada", "andador", "retorno", "boulevard", "prolongacion", "diagonal", "seccion", "ruta", "manzana", "lote"].indexOf(prefixNorm) === -1) {
  detectedNum = kept[kept.length - 1]; kept.pop(); }
  } else if (detectedNum && kept.length >= 2) {
  const firstNumTok = (splitSpaces(detectedNum)[0] || "").replace(/^#/, "");
  if (firstNumTok && kept[kept.length - 1].replace(/^#/, "").toLowerCase() === firstNumTok.toLowerCase()) kept.pop(); }
  const streetBaseRaw = kept.join(" ");
  const pm = parsePueblaNumberedTokens(streetBaseRaw); if (pm && pm.dir) {
  const dirProper = DIR_CAP[pm.dir] || pm.dir;
  const spaced = pm.vial + " " + pm.digits + (pm.sub ? " " + pm.sub : "") + " " + dirProper;
  const compact = pm.vial + " " + pm.digits + (pm.sub ? pm.sub : "") + " " + dirProper;
  const hyphen = pm.sub ? (pm.vial + " " + pm.digits + "-" + pm.sub + " " + dirProper) : spaced;
  const blockSpan = computePueblaBlockSpan(parseInt(pm.digits, 10), pm.dir, detectedNum); return {
  isIntersection: false, streetBase: spaced, pueNumStreet: spaced, pueCompactStreet: compact, pueHyphenStreet: hyphen,
  subLetter: pm.sub, pueDigits: pm.digits, pueDir: pm.dir, crossStreet: blockSpan ? blockSpan.cross1 : "",
  blockSpan: blockSpan, colonia: col, houseNum: detectedNum
  }; }
  return { isIntersection: false, streetBase: streetBaseRaw, pueNumStreet: streetBaseRaw, pueCompactStreet: streetBaseRaw,
  pueHyphenStreet: streetBaseRaw, subLetter: "", pueDigits: "", pueDir: "", crossStreet: "", blockSpan: null, colonia: col, houseNum: detectedNum
  }; }
  function inspectCandidatePueStreet(candTxt, reqDigits) {
  const toks = splitSpaces(normStr(candTxt).replace(/[,.;#]/g, " ")); for (let i = 0; i < toks.length; i++) {
  const ns = splitNumAndSub(toks[i]); if (!ns || ns.digits !== reqDigits) continue;
  let sub = ns.sub;
  let nxtIdx = i + 1; if (!sub && nxtIdx < toks.length) {
  const w = toks[nxtIdx].replace(/[-"']/g, "");
  if (!DIR_MAP[w] && ((w.length <= 2 && isLettersOnly(w)) || w === "bis")) { sub = w.toUpperCase(); nxtIdx++; }
  }
  let dir = ""; if (nxtIdx < toks.length && DIR_MAP[toks[nxtIdx]]) dir = DIR_MAP[toks[nxtIdx]]; return { sub: sub, dir: dir }; }
  return null; }
  function streetMatchesQuery(candRoadTxt, parsed) {
  const cleanCand = normStr(candRoadTxt); if (!cleanCand) return false; if (parsed.pueDigits) {
  const info = inspectCandidatePueStreet(candRoadTxt, parsed.pueDigits); if (!info) return false;
  if (parsed.pueDir && info.dir && info.dir !== parsed.pueDir) return false;
  return parsed.subLetter ? (info.sub === parsed.subLetter) : (info.sub === ""); }
  const sigWords = splitSpaces(normStr(parsed.streetBase)).filter((w) => w.length >= 3 && GENERIC_ST_WORDS.indexOf(w) === -1);
  if (sigWords.length === 0) return true; return sigWords.some((w) => cleanCand.indexOf(w) !== -1); }
  function titleContainsNum(cleanTitle, numToken) { if (!numToken) return false;
  const target = numToken.toLowerCase().replace(/^#/, "");
  return splitSpaces(cleanTitle).some((w) => w.replace(/^#/, "").replace(/[,.;]/g, "").toLowerCase() === target); }
  function canonPlaceKey(txt) {
  const toks = splitSpaces(normStr(txt).replace(/[#.,;:]/g, " "));
  const merged = []; for (let i = 0; i < toks.length; i++) {
  if (isDigitsOnly(toks[i]) && i + 2 < toks.length && toks[i + 1].length === 1 && isLettersOnly(toks[i + 1]) && DIR_MAP[toks[i + 2]]) {
  merged.push(toks[i] + toks[i + 1]); i++; } else { merged.push(toks[i].replace(/-/g, "")); }
  }
  const filtered = merged.filter((w) => GENERIC_ST_WORDS.indexOf(w) === -1); return (filtered.length ? filtered : merged).join(" "); }
  function buildHit(titleBase, streetSub, houseNum, colonia, cp, city, lat, lng, bias, kind, crossRef) {
  const cleanTitle = String(titleBase || "").trim();
  const cleanStreet = String(streetSub || "").trim();
  const numToken = splitSpaces(houseNum)[0] || "";
  const isPoi = kind === "poi";
  let displayTitle = cleanTitle;
  if (!isPoi && houseNum && cleanTitle && !titleContainsNum(cleanTitle, numToken) && normStr(cleanTitle) !== normStr(colonia)) {
  displayTitle = cleanTitle + " #" + houseNum; }
  const streetForSub = isPoi && cleanStreet && normStr(cleanStreet) !== normStr(displayTitle)
  ? (houseNum && !titleContainsNum(cleanStreet, numToken) ? cleanStreet + " #" + houseNum : cleanStreet)
  : "";
  const colTag = formatColoniaLabel(colonia);
  const dKm = distKm(bias.lat, bias.lng, lat, lng);
  const distTxt = dKm < 99 ? "a " + dKm.toFixed(1) + " km" : "";
  const subParts = [streetForSub, colTag, cp ? "C.P. " + cp : "", city, distTxt].filter(Boolean);
  const labelParts = [displayTitle]; if (streetForSub) labelParts.push(streetForSub);
  if (colTag && normStr(displayTitle).indexOf(normStr(stripColPrefix(colonia))) === -1) labelParts.push(colTag);
  else if (!colTag && city) labelParts.push(city); return { name: displayTitle || colTag || city || "Ubicación", street: streetForSub,
  crossRef: crossRef || "", colonia: colonia || "", cp: cp || "", kind: kind || (houseNum || /#[0-9]/.test(displayTitle) ? "exact" : "street"),
  sub: subParts.join(" · ") || "Puebla", fullLabel: labelParts.filter(Boolean).join(", "), lat: lat, lng: lng
  }; }
  function cleanCity(raw) {
  const t = String(raw || "").trim(); return normStr(t) === "heroica puebla de zaragoza" ? "Puebla" : t; }
  async function fetchArcColonia(lat, lng) { try {
  const r = await fetchQuick(P + AG + "/arcgis/rest/services/World/GeocodeServer/reverseGeocode?location=" + lng + "," + lat + "&langCode=ES&outSR=4326&forStorage=false&f=json", 2400);
  const a = (await r.json()).address; if (a) {
  const st = String(a.Address || a.PlaceName || "").trim();
  const col = sanitizeColonia(a.Neighborhood, a.District); return { st: st, col: col, cp: String(a.Postal || "").trim(),
  city: cleanCity(a.City || a.Subregion || "")
  }; }
  } catch (e) {}
  return { st: "", col: "", cp: "", city: "" }; }
  async function revGeo(lat, lng) {
  const arc = await fetchArcColonia(lat, lng); if (arc.st && arc.col) return arc.st + ", " + formatColoniaLabel(arc.col); try {
  const r2 = await fetchQuick(P + NM + "/reverse?format=jsonv2&lat=" + lat + "&lon=" + lng + "&addressdetails=1&accept-language=es", 2800);
  const j2 = await r2.json();
  const ad = (j2 && j2.address) || {};
  const road = [ad.road || ad.pedestrian || ad.residential || arc.st || (j2 && j2.name), ad.house_number ? "#" + ad.house_number : ""].filter(Boolean).join(" ");
  const osmCol = sanitizeColonia(ad.neighbourhood || ad.quarter, ad.suburb || ad.residential);
  const col = arc.col || osmCol;
  const city = arc.city || cleanCity(ad.city || ad.town || ad.municipality || "");
  const lbl2 = [road, col ? formatColoniaLabel(col) : city].filter(Boolean).join(", "); if (lbl2) return lbl2; } catch (e) {}
  if (arc.st) return [arc.st, arc.col ? formatColoniaLabel(arc.col) : arc.city].filter(Boolean).join(", ");
  return lat.toFixed(5) + ", " + lng.toFixed(5); }
  async function searchAddresses(q, bias, coloniaFilter, explicitNum) {
  const b = (bias && Number.isFinite(bias.lat)) ? bias : { lat: 19.0414, lng: -98.2063 };
  const parsed = parseMexicanAddressInput(q, coloniaFilter || "", explicitNum || "");
  const streetBase = parsed.streetBase, pueNumStreet = parsed.pueNumStreet, pueCompact = parsed.pueCompactStreet, pueHyphen = parsed.pueHyphenStreet;
  const colonia = parsed.colonia, houseNum = parsed.houseNum; if (streetBase.length < 2 && colonia.length < 2) return [];
  const inPueblaArea = distKm(b.lat, b.lng, 19.0414, -98.2063) < 55;
  const cityHint = inPueblaArea ? "Puebla" : "";
  const west = (b.lng - 0.28).toFixed(4), south = (b.lat - 0.24).toFixed(4);
  const east = (b.lng + 0.28).toFixed(4), north = (b.lat + 0.24).toFixed(4);
  const extent = west + "," + south + "," + east + "," + north;
  const viewbox = west + "," + north + "," + east + "," + south;
  const arcFields = "Addr_type,Match_addr,ShortLabel,LongLabel,StAddr,AddNum,StName,Nbrhd,District,City,Subregion,Postal,PlaceName,Type";
  const arcSingleUrl = (txt, withBounds, magicKey) =>
  P + AG + "/arcgis/rest/services/World/GeocodeServer/findAddressCandidates?SingleLine=" + encodeURIComponent(txt) +
  "&location=" + b.lng + "," + b.lat + (withBounds ? "&searchExtent=" + extent : "") +
  (magicKey ? "&magicKey=" + encodeURIComponent(magicKey) : "") +
  "&interpolatePointAddress=true&locationType=street&countryCode=MEX&langCode=ES&outSR=4326&forStorage=false&outFields=" + arcFields + "&maxLocations=8&f=json";
  const arcStructUrl = (addrLine, colTxt) =>
  P + AG + "/arcgis/rest/services/World/GeocodeServer/findAddressCandidates?address=" + encodeURIComponent(addrLine) +
  (colTxt ? "&neighborhood=" + encodeURIComponent(colTxt) : "") +
  (inPueblaArea ? "&city=Puebla&region=Puebla" : "") +
  "&location=" + b.lng + "," + b.lat + "&searchExtent=" + extent +
  "&interpolatePointAddress=true&locationType=street&countryCode=MEX&langCode=ES&outSR=4326&forStorage=false&outFields=" + arcFields + "&maxLocations=6&f=json";
  if (parsed.isIntersection) {
  const interItems = [];
  const qI1 = parsed.interCompact1 + " & " + parsed.interCompact2 + (cityHint ? ", " + cityHint : "");
  const qI2 = parsed.interStreet1 + " & " + parsed.interStreet2 + (cityHint ? ", " + cityHint : "");
  const urls = qI1 === qI2 ? [arcSingleUrl(qI1, true)] : [arcSingleUrl(qI1, true), arcSingleUrl(qI2, true)];
  await Promise.allSettled(urls.map((u) => fetchQuick(u, 2800).then((r) => r.json()).then((j) => {
  (((j && j.candidates) || [])).slice(0, 3).forEach((c) => { if (!c || !c.location) return;
  const lat = Number(c.location.y), lng = Number(c.location.x); if (!validCoords(lat, lng)) return;
  const at = c.attributes || {};
  const col = sanitizeColonia(at.Nbrhd, at.District);
  const cp = String(at.Postal || "").trim();
  const city = cleanCity(at.City || at.Subregion || "Puebla");
  interItems.push(buildHit(parsed.pueNumStreet, "", "", col, cp, city, lat, lng, b, "exact", "Esquina exacta")); }); }).catch(() => {})));
  if (interItems.length > 0) {
  const top = interItems[0]; if (!top.colonia) {
  const arc = await fetchArcColonia(top.lat, top.lng); if (arc.col || arc.cp) {
  return [buildHit(parsed.pueNumStreet, "", "", arc.col, arc.cp, arc.city || "Puebla", top.lat, top.lng, b, "exact", "Esquina exacta")]; }
  }
  return interItems.slice(0, 3); }
  }
  const numFirst = splitSpaces(houseNum)[0] || "";
  const streetSpacedNum = [pueNumStreet, numFirst].filter(Boolean).join(" ");
  const streetCompactNum = [pueCompact, numFirst].filter(Boolean).join(" ");
  const qArcSpaced = [streetSpacedNum || colonia, streetSpacedNum && colonia ? colonia : "", cityHint].filter(Boolean).join(", ");
  const qArcCompact = [streetCompactNum || colonia, streetCompactNum && colonia ? colonia : "", cityHint].filter(Boolean).join(", ");
  const qRawPoi = [String(q || "").trim(), colonia, cityHint].filter(Boolean).join(", ");
  const qNomSpaced = [pueNumStreet || colonia, pueNumStreet && colonia ? colonia : "", cityHint].filter(Boolean).join(", ");
  const qNomCompact = [pueCompact || colonia, pueCompact && colonia ? colonia : "", cityHint].filter(Boolean).join(", ");
  const rawItems = [];
  const parseArcCand = (c, boost) => { if (!c || !c.location) return;
  const at = c.attributes || {};
  const lat = Number(c.location.y), lng = Number(c.location.x); if (!validCoords(lat, lng)) return;
  const stName = String(at.StName || "").trim();
  const addNum = String(at.AddNum || "").trim();
  const stAddr = String(at.StAddr || "").trim();
  const placeName = String(at.PlaceName || "").trim();
  const nbrhd = String(at.Nbrhd || "").trim();
  const col = sanitizeColonia(nbrhd, at.District);
  const cp = String(at.Postal || "").trim();
  const city = cleanCity(at.City || at.Subregion || "");
  const addrType = String(at.Addr_type || "");
  const rawMatchTxt = String(at.Match_addr || c.address || stName || "");
  if (["Postal", "Locality", "Admin", "Zone"].indexOf(addrType) !== -1 && streetBase.length >= 3) return;
  const isPoi = Boolean(placeName && (addrType === "POI" || (normStr(placeName) !== normStr(stName) && normStr(placeName) !== normStr(stAddr) && normStr(placeName) !== normStr(col))));
  if (!isPoi && streetBase.length >= 2) {
  const roadCheck = stName || stAddr || rawMatchTxt.split(",")[0] || ""; if (!streetMatchesQuery(roadCheck, parsed)) return; }
  let baseTitle = "";
  let streetSub = ""; if (isPoi) { baseTitle = placeName; streetSub = addNum && stName ? stName + " #" + addNum : stAddr;
  } else if (parsed.pueDigits && pueNumStreet) { baseTitle = addNum ? pueNumStreet + " #" + addNum : pueNumStreet; } else if (stAddr) {
  baseTitle = addNum && stName ? stName + " #" + addNum : stAddr; } else if (stName) { baseTitle = stName; } else {
  baseTitle = String(at.ShortLabel || rawMatchTxt.split(",")[0] || "").trim(); }
  if (!baseTitle) return;
  const matchedDoorNum = Boolean(numFirst && addNum && addNum.toLowerCase() === numFirst.toLowerCase());
  const precision = isPoi ? 2 : (matchedDoorNum && (addrType === "PointAddress" || addrType === "Subaddress" || addrType === "PointAddressInt") ? 3 : (matchedDoorNum ? 2 : 1));
  const finalNum = (addNum || isPoi) ? "" : houseNum;
  const kind = isPoi ? "poi" : ((matchedDoorNum || finalNum) ? "exact" : "street");
  const crossRef = matchedDoorNum && parsed.blockSpan ? parsed.blockSpan.betweenLabel : "";
  const hit = buildHit(baseTitle, streetSub, finalNum, col, cp, city, lat, lng, b, kind, crossRef);
  const exactBonus = precision === 3 ? 85 : (precision === 2 ? 52 : 0); rawItems.push(Object.assign({}, hit, { rawMatch: rawMatchTxt,
  precision: precision, scoreBoost: (boost || 0) + exactBonus + (Number(c.score || 0) * 0.2), verifiedCol: Boolean(nbrhd && !isBroadDistrict(nbrhd))
  })); };
  const parseNomItem = (it, boost) => { if (!it || !it.lat || !it.lon) return;
  const lat = Number(it.lat), lng = Number(it.lon); if (!validCoords(lat, lng)) return;
  const ad = it.address || {};
  const road = String(ad.road || ad.pedestrian || ad.residential || ad.footway || "").trim();
  const osmNum = String(ad.house_number || "").trim();
  const poiName = String(it.name || ad.amenity || ad.shop || ad.building || ad.tourism || ad.hospital || "").trim();
  const col = sanitizeColonia(ad.neighbourhood || ad.quarter, ad.suburb || ad.residential);
  const cp = String(ad.postcode || "").trim();
  const city = cleanCity(ad.city || ad.town || ad.municipality || ad.county || "");
  const isPoi = Boolean(poiName && road && normStr(poiName) !== normStr(road) && !parsed.pueDigits); if (!isPoi && streetBase.length >= 2) {
  const roadCandidate = road || poiName || String(it.display_name || "").split(",")[0] || "";
  if (!streetMatchesQuery(roadCandidate, parsed)) return; }
  const normRoadTitle = (!isPoi && parsed.pueDigits && pueNumStreet) ? pueNumStreet : road;
  const baseTitle = isPoi ? poiName : (normRoadTitle ? (osmNum ? normRoadTitle + " #" + osmNum : normRoadTitle) : (poiName || String(it.display_name || "").split(",")[0] || "").trim());
  if (!baseTitle) return;
  const streetSub = isPoi && normRoadTitle ? (osmNum ? normRoadTitle + " #" + osmNum : normRoadTitle) : "";
  const matchedOsmDoor = Boolean(numFirst && osmNum && osmNum.toLowerCase() === numFirst.toLowerCase());
  const useNum = (!osmNum && normRoadTitle && !isPoi) ? houseNum : "";
  const precision = isPoi ? 2 : (matchedOsmDoor ? 3 : 1);
  const kind = isPoi ? "poi" : ((osmNum || useNum) ? "exact" : "street");
  const hit = buildHit(baseTitle, streetSub, useNum, col, cp, city, lat, lng, b, kind, matchedOsmDoor && parsed.blockSpan ? parsed.blockSpan.betweenLabel : "");
  rawItems.push(Object.assign({}, hit, { rawMatch: road || baseTitle, precision: precision,
  scoreBoost: (boost || 0) + (matchedOsmDoor ? 78 : (isPoi ? 28 : 10)), verifiedCol: false
  })); };
  const resolveBlockCorner = async (crossSt) => {
  const queries = pueCompact !== pueNumStreet
  ? [pueCompact + " & " + crossSt + ", Puebla", pueNumStreet + " & " + crossSt + ", Puebla"]
  : [pueNumStreet + " & " + crossSt + ", Puebla"]; for (let qi = 0; qi < queries.length; qi++) { try {
  const r = await fetchQuick(arcSingleUrl(queries[qi], true), 2600);
  const j = await r.json();
  const cands = (j && j.candidates) || []; for (let ci = 0; ci < cands.length; ci++) {
  const c = cands[ci]; if (!c || !c.location) continue;
  const at = c.attributes || {};
  const mTxt = String(at.Match_addr || c.address || "");
  const aType = String(at.Addr_type || "");
  if (aType !== "StreetInter" && mTxt.indexOf("&") === -1 && mTxt.toLowerCase().indexOf(" y ") === -1) continue;
  const stPart = mTxt.split("&")[0] || mTxt; if (!streetMatchesQuery(stPart, parsed) && !streetMatchesQuery(mTxt, parsed)) continue;
  const lat = Number(c.location.y), lng = Number(c.location.x); if (validCoords(lat, lng)) { return { lat: lat, lng: lng,
  col: sanitizeColonia(at.Nbrhd, at.District), cp: String(at.Postal || "").trim(), city: cleanCity(at.City || at.Subregion || "Puebla")
  }; }
  }
  } catch (e) {}
  }
  return null; };
  const tasks = [
  fetchQuick(arcSingleUrl(qArcSpaced, true)).then((r) => r.json()).then((j) => ((j && j.candidates) || []).forEach((c) => parseArcCand(c, 38))).catch(() => {}),
  fetchQuick(P + AG + "/arcgis/rest/services/World/GeocodeServer/suggest?text=" + encodeURIComponent(pueCompact !== String(q || "").trim() ? qArcCompact : qRawPoi) + "&location=" + b.lng + "," + b.lat + "&searchExtent=" + extent + "&countryCode=MEX&category=POI,Point+Address,Street+Address,Street+Name&maxSuggestions=5&f=json", 2600)
  .then((r) => r.json())
  .then(async (sj) => {
  const sugs = ((sj && sj.suggestions) || []).filter((s) => s && s.text && s.magicKey && !s.isCollection).slice(0, 4);
  await Promise.all(sugs.map((s, idx) => fetchQuick(arcSingleUrl(s.text, true, s.magicKey), 2400).then((r) => r.json()).then((cj) => ((cj && cj.candidates) || []).slice(0, 1).forEach((c) => parseArcCand(c, 42 - idx * 3))).catch(() => {})));
  }).catch(() => {}),
  fetchQuick(P + NM + "/search?format=jsonv2&addressdetails=1&countrycodes=mx&accept-language=es&viewbox=" + viewbox + "&bounded=1&limit=8&q=" + encodeURIComponent(qNomSpaced), 2800)
  .then((r) => r.json()).then((arr) => Array.isArray(arr) && arr.forEach((it) => parseNomItem(it, 24))).catch(() => {}),
  fetchQuick(P + PH + "/api/?q=" + encodeURIComponent(qArcSpaced) + "&lat=" + b.lat + "&lon=" + b.lng + "&limit=6", 2600)
  .then((r) => r.json()).then((pj) => { (((pj && pj.features) || [])).forEach((f) => {
  const coords = f && f.geometry && f.geometry.coordinates, pr = (f && f.properties) || {}; if (!Array.isArray(coords) || coords.length < 2) return;
  if (pr.countrycode && String(pr.countrycode).toUpperCase() !== "MX") return;
  const lng = Number(coords[0]), lat = Number(coords[1]); if (distKm(b.lat, b.lng, lat, lng) > 45) return;
  const road = String(pr.street || "").trim(), pNum = String(pr.housenumber || "").trim();
  const pName = String(pr.name || "").trim();
  const col = sanitizeColonia(pr.suburb || pr.locality, pr.district);
  const cp = String(pr.postcode || "").trim();
  const city = cleanCity(pr.city || pr.county || "");
  const isPoi = Boolean(pName && (!road || normStr(pName) !== normStr(road)) && !parsed.pueDigits); if (!isPoi && streetBase.length >= 2) {
  if (!streetMatchesQuery(road || pName, parsed)) return; }
  const normRoad = (!isPoi && parsed.pueDigits && pueNumStreet) ? pueNumStreet : road;
  const baseTitle = isPoi ? pName : (normRoad ? (pNum ? normRoad + " #" + pNum : normRoad) : pName); if (!baseTitle) return;
  const matchedPhotonDoor = Boolean(numFirst && pNum && pNum.toLowerCase() === numFirst.toLowerCase());
  const streetSub = isPoi && normRoad ? (pNum ? normRoad + " #" + pNum : normRoad) : "";
  const hit = buildHit(baseTitle, streetSub, (!pNum && normRoad && !isPoi) ? houseNum : "", col, cp, city, lat, lng, b, isPoi ? "poi" : ((pNum || houseNum) ? "exact" : "street"), "");
  rawItems.push(Object.assign({}, hit, { rawMatch: road || baseTitle, precision: isPoi ? 2 : (matchedPhotonDoor ? 3 : 1), scoreBoost: matchedPhotonDoor ? 74 : (isPoi ? 24 : 10), verifiedCol: false }));
  }); }).catch(() => {})
  ]; if (streetBase.length >= 3 && houseNum) { tasks.push(
  fetchQuick(arcStructUrl(streetCompactNum, colonia), 2600).then((r) => r.json()).then((j) => ((j && j.candidates) || []).forEach((c) => parseArcCand(c, 46))).catch(() => {})
  ); if (streetSpacedNum !== streetCompactNum) { tasks.push(
  fetchQuick(arcStructUrl(streetSpacedNum, colonia), 2600).then((r) => r.json()).then((j) => ((j && j.candidates) || []).forEach((c) => parseArcCand(c, 46))).catch(() => {})
  ); }
  } else if (qArcCompact !== qArcSpaced) { tasks.push(
  fetchQuick(arcSingleUrl(qArcCompact, true)).then((r) => r.json()).then((j) => ((j && j.candidates) || []).forEach((c) => parseArcCand(c, 42))).catch(() => {}),
  fetchQuick(P + NM + "/search?format=jsonv2&addressdetails=1&countrycodes=mx&accept-language=es&viewbox=" + viewbox + "&bounded=1&limit=6&q=" + encodeURIComponent(qNomCompact), 2600)
  .then((r) => r.json()).then((arr) => Array.isArray(arr) && arr.forEach((it) => parseNomItem(it, 26))).catch(() => {})
  ); }
  if (pueHyphen && pueHyphen !== pueNumStreet) {
  const qNomHyphen = [pueHyphen, colonia, cityHint].filter(Boolean).join(", "); tasks.push(
  fetchQuick(P + NM + "/search?format=jsonv2&addressdetails=1&countrycodes=mx&accept-language=es&viewbox=" + viewbox + "&bounded=1&limit=6&q=" + encodeURIComponent(qNomHyphen), 2600)
  .then((r) => r.json()).then((arr) => Array.isArray(arr) && arr.forEach((it) => parseNomItem(it, 26))).catch(() => {})
  ); }
  if (inPueblaArea && parsed.blockSpan && pueNumStreet) { tasks.push((async () => {
  const [c1, c2] = await Promise.all([
  resolveBlockCorner(parsed.blockSpan.cross1), resolveBlockCorner(parsed.blockSpan.cross2)
  ]); if (!c1 && !c2) return;
  let lat = 0, lng = 0, refTxt = "", col = "", cp = "", city = "Puebla";
  if (c1 && c2 && distKm(c1.lat, c1.lng, c2.lat, c2.lng) >= 0.015 && distKm(c1.lat, c1.lng, c2.lat, c2.lng) <= 0.65) {
  lat = Number((c1.lat + (c2.lat - c1.lat) * parsed.blockSpan.frac).toFixed(6));
  lng = Number((c1.lng + (c2.lng - c1.lng) * parsed.blockSpan.frac).toFixed(6)); refTxt = parsed.blockSpan.betweenLabel; col = c1.col || c2.col;
  cp = c1.cp || c2.cp; city = c1.city || c2.city || "Puebla"; } else {
  const anchor = c1 || c2; lat = anchor.lat; lng = anchor.lng; refTxt = "Cuadra " + (c1 ? parsed.blockSpan.cross1 : parsed.blockSpan.cross2);
  col = anchor.col; cp = anchor.cp; city = anchor.city || "Puebla"; }
  const arc = await fetchArcColonia(lat, lng);
  const finalCol = arc.col || col;
  const finalCp = arc.cp || cp;
  const hit = buildHit(pueNumStreet, "", houseNum, finalCol, finalCp, arc.city || city, lat, lng, b, "exact", refTxt);
  rawItems.push(Object.assign({}, hit, { rawMatch: pueNumStreet, precision: 2, scoreBoost: 92, verifiedCol: Boolean(finalCol)
  })); })()); }
  await Promise.allSettled(tasks); if (rawItems.length === 0) { await Promise.allSettled([
  fetchQuick(arcSingleUrl(qArcCompact, false)).then((r) => r.json()).then((j) => ((j && j.candidates) || []).forEach((c) => parseArcCand(c, 16))).catch(() => {}),
  fetchQuick(P + NM + "/search?format=jsonv2&addressdetails=1&countrycodes=mx&accept-language=es&limit=6&q=" + encodeURIComponent(qNomSpaced)).then((r) => r.json()).then((arr) => Array.isArray(arr) && arr.forEach((it) => parseNomItem(it, 14))).catch(() => {})
  ]); }
  let pool = rawItems; if (houseNum && pool.some((it) => (it.precision || 0) >= 2 && it.kind !== "poi")) {
  pool = pool.filter((it) => (it.precision || 0) >= 2); }
  const qTokens = splitSpaces(normStr(streetBase || q)).filter((t) => (t.length >= 2 || /^[a-z]$/.test(t)) && GENERIC_ST_WORDS.indexOf(t) === -1);
  const colNorm = normStr(colonia);
  const hasLocalHits = pool.some((it) => distKm(b.lat, b.lng, it.lat, it.lng) <= 30);
  const scored = pool
  .filter((it) => !hasLocalHits || distKm(b.lat, b.lng, it.lat, it.lng) <= 42)
  .map((it) => {
  const nName = normStr(it.name), nCol = normStr(it.colonia), nSub = normStr(it.sub);
  let score = it.scoreBoost || 0;
  let matchedTokens = 0; qTokens.forEach((tk) => { if (nName.indexOf(tk) !== -1) { score += 26; matchedTokens++; }
  else if (nSub.indexOf(tk) !== -1 || nCol.indexOf(tk) !== -1) { score += 13; matchedTokens++; }
  }); if (qTokens.length > 0 && matchedTokens === qTokens.length) score += 24; if (colNorm) { if (nCol.indexOf(colNorm) !== -1) score += 80;
  else if (nSub.indexOf(colNorm) !== -1 || nName.indexOf(colNorm) !== -1) score += 34; else score -= 40; }
  if (it.verifiedCol) score += 18; else if (it.colonia) score += 8;
  const d = distKm(b.lat, b.lng, it.lat, it.lng); score -= Math.min(45, d * 1.5); return { it: it, score: score }; });
  scored.sort((a, b2) => b2.score - a.score);
  const topUnique = []; for (let i = 0; i < scored.length; i++) {
  const cand = scored[i].it;
  const cKey = canonPlaceKey(cand.name);
  const cCol = normStr(stripColPrefix(cand.colonia));
  const isDup = topUnique.some((u) => {
  const uKey = canonPlaceKey(u.name);
  const uCol = normStr(stripColPrefix(u.colonia));
  const d = distKm(u.lat, u.lng, cand.lat, cand.lng); if (d < 0.12 && (uKey === cKey || u.kind === cand.kind)) return true;
  if (uKey && uKey === cKey && ((uCol && cCol && uCol === cCol) || d < 0.45)) return true; return false; }); if (!isDup) topUnique.push(cand);
  if (topUnique.length >= 5) break; }
  await Promise.allSettled(topUnique.map(async (it) => { if (it.verifiedCol && it.colonia && it.cp) return;
  const arc = await fetchArcColonia(it.lat, it.lng); if (arc.col || arc.cp) {
  const exactCol = arc.col || it.colonia;
  const exactCp = arc.cp || it.cp;
  const rebuilt = buildHit(it.name, it.street || "", "", exactCol, exactCp, arc.city || "Puebla", it.lat, it.lng, b, it.kind, it.crossRef || "");
  it.colonia = rebuilt.colonia; it.cp = rebuilt.cp; it.sub = rebuilt.sub; it.fullLabel = rebuilt.fullLabel; }
  }));
  const finalClean = []; for (let i = 0; i < topUnique.length; i++) {
  const it = topUnique[i];
  const k = canonPlaceKey(it.name), c = normStr(stripColPrefix(it.colonia));
  const dup = finalClean.some((u) => canonPlaceKey(u.name) === k && normStr(stripColPrefix(u.colonia)) === c && distKm(u.lat, u.lng, it.lat, it.lng) < 0.6);
  if (!dup) { finalClean.push({ name: it.name, street: it.street || "", crossRef: it.crossRef || "", colonia: it.colonia, cp: it.cp,
  kind: it.kind || "street", precision: it.precision || 1, sub: it.sub, fullLabel: it.fullLabel, lat: it.lat, lng: it.lng
  }); }
  }
  return finalClean.slice(0, 5); }
` + rawSync.slice(roundStartPos, syncOutPos) +
`  window.RutaSync = { TILE_URL, LIVE, DRV_LIVE, unlockAdmin, verifyProof, postRide, postDriverRecord, wazeUrl, gmapsUrl,
    computePueblaBlockSpan, inferPueblaCrossStreet, streetMatchesQuery, revGeo, searchAddresses, calcOsrm,
    formatColoniaLabel, attachNumRef, parseMexicanAddressInput, roundUpToTen, calcRutaFare, describeRutaTariff
  }; })();`; 
const admin = read("admin.js"); 
let views = read("views.js");
views = rep(views, `esc(dR.driverPhone)`, `esc(dR.passengerPhone)`);
views = rep(
  views, `idBoxHtml("back", "Reverso (INE / Licencia)", st.draftBack) + '</div><div style="display:grid;`,
  `idBoxHtml("back", "Reverso (INE / Licencia)", st.draftBack) + '</div></div><div style="display:grid;`
);
const vSugPos = views.indexOf("  function renderSuggestItemsHtml(");
const vAuthPos = views.indexOf("  function renderAuthHtml(");
const suggestHtmlFn = `  function hitIcon(h, fallbackIcon) { if (h && h.kind === "poi") return "🏬"; if (h && h.kind === "exact") return "🏠";
    return fallbackIcon || "🛣️"; }
  function renderSuggestItemsHtml(hits, actName, icon, isLoading) {
    let html = isLoading ? '<div style="font-size:11.5px;color:#059669;font-weight:700;margin-top:5px;">🔎 Localizando punto exacto y colonia verificada…</div>' : '';
    if (hits && hits.length) { html += '<div class="suggestList">' + hits.map((h, i) =>
        '<button type="button" class="suggestItem" data-act="' + actName + '" data-idx="' + i + '">' +
          '<span style="margin-top:2px;">' + hitIcon(h, icon) + '</span>' +
          '<div style="min-width:0;flex:1;">' +
            '<b>' + esc(h.name) + '</b>' +
            (h.kind === "poi" ? '<span class="poiTag">Lugar</span>' : ((h.precision || 0) >= 2 ? '<span class="exactTag">Ubicación exacta</span>' : '')) +
            (h.colonia ? '<span class="coloniaBadge">' + esc(S.formatColoniaLabel(h.colonia)) + '</span>' : '') +
            (h.crossRef ? '<span class="crossRefTxt">📍 ' + esc(h.crossRef) + '</span>' : '') +
            '<small>' + esc(h.sub) + '</small>' +
          '</div>' +
        '</button>'
      ).join("") + '</div>'; }
    return html; }
`;
views = views.slice(0, vSugPos) + suggestHtmlFn + views.slice(vAuthPos);
views = rep(views, `placeholder="Calle y número (ej. 141 Poniente 302)…"`, `placeholder="Calle y número, esquina o lugar (ej. 143 D Pte 1932)…"`);
views = rep(views, `placeholder="Calle y número, colonia o lugar…"`, `placeholder="Calle y número, negocio o esquina (ej. 143 D Poniente 1932)…"`);
views = rep(views, `placeholder="Colonia o barrio (ej. Castillotla)"`, `placeholder="Colonia (opcional, ej. Castillotla)"`);
views = rep(
  views, `'<div class="addrHelperRow">' +
          '<input id="destColInp" class="miniInput" value="' + esc(st.destCol || "") + '" placeholder="Colonia (opcional, ej. Castillotla)" />' +
          '<input id="destNumInp" class="miniInput" value="' + esc(st.destNum || "") + '" placeholder="Núm. ext/int o referencia" />' +
        '</div>' +
        '<div id="destSuggestWrap">' + renderSuggestItemsHtml(st.destHits, "pick-dest", "🏁", st.destLoading) + '</div>' +`,
  `'<div id="destSuggestWrap">' + renderSuggestItemsHtml(st.destHits, "pick-dest", "🏁", st.destLoading) + '</div>' +
        '<div class="addrHelperRow">' +
          '<input id="destColInp" class="miniInput" value="' + esc(st.destCol || "") + '" placeholder="Colonia (opcional, ej. Castillotla)" />' +
          '<input id="destNumInp" class="miniInput" value="' + esc(st.destNum || "") + '" placeholder="Referencia opcional (ej. portón blanco)" />' +
        '</div>' +`
); 
let app = read("app.js");
app = rep(app, `pr = myPassRide()`, `pR = myPassRide()`);
app = rep(app, `return r ? JSON.parse(r) : fb;`, `if (!r) return fb; const p = JSON.parse(r); return p !== null && p !== undefined ? p : fb;`);
app = rep(
  app, `    if (dMk) map.removeLayer(dMk);
    dMk = L.marker([mD.lat, mD.lng], { icon: L.divIcon({ className: "", html: '<div class="pinDest"></div>', iconSize: [20, 20], iconAnchor: [10, 10] }) }).addTo(map);`,
  `    if (dMk) map.removeLayer(dMk);
    const canDragDest = Boolean(!shown && st.user && st.user.role === "passenger");
    dMk = L.marker([mD.lat, mD.lng], { draggable: canDragDest, icon: L.divIcon({ className: "", html: '<div class="pinDest"></div>', iconSize: [20, 20], iconAnchor: [10, 10] }) }).addTo(map);
    if (canDragDest) { dMk.on("dragend", async () => { if (!userReady() || st.user.role !== "passenger" || myPassRide()) return;
        const pos = dMk.getLatLng();
        const lbl = await S.revGeo(pos.lat, pos.lng); st.destBaseLabel = lbl;
        const full = S.attachNumRef(lbl, st.destNum); st.dest = { lat: pos.lat, lng: pos.lng, label: full }; st.destQuery = full;
        st.destHits = []; await updateRoute(); render(); }); }`
);
app = rep(app, `'<div class="brandLogo">R</div>'`, "'" + BRAND_HTML + "'");
app = rep(app, `: "Pasajeros · Conductores · Admin");`, `: "");`);
app = rep(
  app, `document.getElementById("switchUserBtn").className = (st.user || st.adminProof) ? "ghostBtn" : "ghostBtn hidden";`,
  `const isLogged = Boolean(st.user || st.adminProof);
    const topHdr = document.getElementById("topHeaderBar"); if (topHdr) topHdr.className = isLogged ? "topBar" : "topBar guestMode";
    const subEl = document.getElementById("hdrSub"); if (subEl) subEl.className = isLogged ? "userSub" : "userSub hidden";
    document.getElementById("switchUserBtn").className = isLogged ? "ghostBtn" : "ghostBtn hidden";`
);
app = rep(
  app,
  `document.getElementById("mapHint").textContent = st.user.role === "driver" ? (dR ? "Viaje activo en curso" : "Mapa de servicio en vivo") : (pR ? "Seguimiento de tu viaje" : "Toca el mapa o escribe dirección");`,
  `document.getElementById("mapHint").textContent = st.user.role === "driver" ? (dR ? "Viaje activo en curso" : "Mapa de servicio en vivo") : (pR ? "Seguimiento de tu viaje" : (st.dest ? "Arrastra el pin rojo si deseas ajustar la puerta exacta" : "Toca el mapa o escribe tu destino"));`
);
app = rep(app, `function render() {`, `function renderCore() {`);
app = rep(
  app, `try { render(); } catch (e) {}`, `function render() { try { renderCore();
      if (document.body) document.body.setAttribute("data-ruta-ready", "v35.0.0"); } catch (err) {
      if (document.body) document.body.setAttribute("data-ruta-err", String((err && err.stack) || err)); }
  }
  render();`
); 
let genApk = rep(rep(read("gen-android.mjs"), `versionCode = 14`, `versionCode = 19`), `versionName = "34.1.0"`, `versionName = "35.0.0"`);
genApk = rep(rep(genApk, `versionCode = 15`, `versionCode = 19`), `versionName = "34.2.0"`, `versionName = "35.0.0"`);
write("gen-android-v36.mjs", genApk); 
const combinedJs = [media.trim(), sync.trim(), admin.trim(), views.trim(), app.trim()].join(NL); 
const preAuthCard = [
  `<div style="margin-bottom:12px;"><h2 style="font-size:18.5px;font-weight:900;">Acceso RUTA</h2><p style="font-size:12.5px;color:#64748b;margin-top:2px;">Selecciona tu perfil activo en este dispositivo.</p></div>`,
  `<div class="roleTabs" style="grid-template-columns:1fr 1fr 1fr;"><button type="button" data-act="tab-p" class="roleTab active">🙋 Pasajero</button><button type="button" data-act="tab-d" class="roleTab">🚘 Conductor</button><button type="button" data-act="tab-a" class="roleTab">🛡️ Admin</button></div>`,
  `<div style="display:grid;gap:10px;">`,
  `<div><label class="fieldLabel">Nombre completo</label><input id="regName" class="textInput" value="" placeholder="Ej. Ana López" /></div>`,
  `<div><label class="fieldLabel">Teléfono celular (10 dígitos)</label><input id="regPhone" class="textInput" inputmode="tel" value="" placeholder="Ej. 2221234567" /></div>`,
  `<div style="background:#f8fafc;border:1.5px solid #cbd5e1;border-radius:14px;padding:11px;display:flex;align-items:center;justify-content:space-between;gap:10px;"><div style="display:flex;align-items:center;gap:10px;min-width:0;"><div class="avatarCircle" style="width:48px;height:48px;font-size:20px;">🤳</div><div><div style="font-size:12.5px;font-weight:800;">Fotografía Selfie en vivo *</div><div style="font-size:11px;color:#475569;">Solo cámara frontal directa (no galería)</div></div></div><button type="button" data-act="cam-selfie" class="ghostBtn" style="background:#0f172a;color:#fff;border-color:#0f172a;">📸 Tomar selfie</button></div>`,
  `<button type="button" data-act="reg-submit" class="btnPrimary">Registrarme e ingresar como Pasajero</button>`, `</div>`
].join(""); 
let baseHtml = read("index.html");
baseHtml = rep(baseHtml, `<header class="topBar">`, `<header id="topHeaderBar" class="topBar guestMode">`);
baseHtml = rep(baseHtml, `<div class="brandLogo">R</div>`, BRAND_HTML);
baseHtml = rep(baseHtml, `<div id="hdrSub" class="userSub">Pasajeros · Conductores · Admin</div>`, `<div id="hdrSub" class="userSub hidden"></div>`);
baseHtml = rep(baseHtml, `<div id="authSection" class="card"></div>`, `<div id="authSection" class="card">` + preAuthCard + `</div>`);
baseHtml = rep(baseHtml, `Toca el mapa o escribe dirección`, `Toca el mapa o escribe tu destino`);
baseHtml = rep(baseHtml, `id="apkPromoBanner" class="apkBottomBar hidden"`, `id="apkPromoBanner" class="apkBottomBar"`);
baseHtml = rep(baseHtml, `href="leaflet.css?v=35"`, `href="./leaflet.css?v=42"`);
const cssLinkStart = baseHtml.indexOf(`<link rel="stylesheet" href="styles.css`);
const headClosePos = baseHtml.indexOf(`</head>`);
const inlineHead = `<style>` + NL + css + `</style>` + NL;
baseHtml = baseHtml.slice(0, cssLinkStart) + inlineHead + baseHtml.slice(headClosePos); 
const leafPos = baseHtml.indexOf(`src="leaflet.js?v=35"`);
const bodyClosePos = baseHtml.indexOf(`</body>`);
const afterLeafTag = baseHtml.indexOf(`>`, leafPos) + 1;
const closeTag = baseHtml.slice(afterLeafTag, baseHtml.indexOf(NL, afterLeafTag));
const openTag = closeTag.replace("/", "");
baseHtml = baseHtml.slice(0, leafPos) + `src="./leaflet.js?v=42">` + closeTag + NL +
  `  ` + openTag + `if (window.RutaNative) document.documentElement.classList.add("native-apk");` + closeTag + NL +
  `  ` + openTag + NL + combinedJs + NL + closeTag + NL +
  baseHtml.slice(bodyClosePos);  fs.mkdirSync("site", { recursive: true }); write("site/index.html", baseHtml);
write("/tmp/ruta-combined-check.js", combinedJs); console.log("Built RUTA v35.0.0 site/index.html:", baseHtml.length, "bytes");
