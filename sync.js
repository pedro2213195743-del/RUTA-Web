(function () {
  const P = ["ht" + "tps:", ""].join("/") + "/";
  const AG = ["geocode", "arcgis", "com"].join(".");
  const NM = ["nominatim", "openstreetmap", "org"].join(".");
  const PH = ["photon", "komoot", "io"].join(".");
  const OS = ["router", "project-osrm", "org"].join(".");
  const WZ = ["waze", "com"].join(".");
  const GM = ["www", "google", "com"].join(".");
  const NT = ["ntfy", "sh"].join(".");

  const TILE_URL = P + ["server", "arcgisonline", "com"].join(".") + "/ArcGIS/rest/services/World_Street_Map/MapServer/tile/{z}/{y}/{x}";
  const LIVE = P + NT + "/ruta_puebla_v29_multi_8f3a1c";
  const DRV_LIVE = P + NT + "/ruta_puebla_v30_drivers_7e3d9f";
  const EXPECTED_K2 = "d42db369ce196118cedf268e414a4f67b58811aa59f50f63e9b38322fb05e564";
  const DIACRITICS_RX = new RegExp("[" + String.fromCharCode(768) + "-" + String.fromCharCode(879) + "]", "g");

  async function sha256Hex(txt) {
    const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(txt));
    return Array.from(new Uint8Array(buf)).map((b) => b.toString(16).padStart(2, "0")).join("");
  }
  async function unlockAdmin(pw) {
    const k1 = await sha256Hex("ruta-k1:" + String(pw || "").trim());
    return (await sha256Hex("ruta-k2:" + k1)) === EXPECTED_K2 ? k1 : null;
  }
  async function verifyProof(pr) {
    if (!pr || pr.length !== 64) return false;
    return (await sha256Hex("ruta-k2:" + pr)) === EXPECTED_K2;
  }

  function safePostJson(topic, obj) {
    const copy = Object.assign({}, obj, { updatedAt: Date.now() });
    if (Array.isArray(copy.msgs) && copy.msgs.length > 6) copy.msgs = copy.msgs.slice(-6);
    let body = JSON.stringify(copy);
    if (new TextEncoder().encode(body).length > 3850) {
      if (copy.passengerThumb && copy.passengerPhoto) delete copy.passengerThumb;
      body = JSON.stringify(copy);
    }
    if (new TextEncoder().encode(body).length > 3850) {
      if (copy.driverThumb && copy.driverPhoto) delete copy.driverThumb;
      if (copy.selfieThumb && copy.selfieUrl) delete copy.selfieThumb;
      body = JSON.stringify(copy);
    }
    return fetch(topic, { method: "POST", body: body }).catch(() => {});
  }

  const postRide = (r) => safePostJson(LIVE, r);
  const postDriverRecord = (d) => safePostJson(DRV_LIVE, d);
  const wazeUrl = (lat, lng) => P + WZ + "/ul?ll=" + lat + "%2C" + lng + "&navigate=yes";
  const gmapsUrl = (lat, lng) => P + GM + "/maps/dir/?api=1&destination=" + lat + "," + lng + "&travelmode=driving";

  function normStr(s) {
    return String(s || "").normalize("NFD").replace(DIACRITICS_RX, "").toLowerCase().trim();
  }

  function splitSpaces(s) {
    return String(s || "").trim().split(" ").map((w) => w.trim()).filter(Boolean);
  }

  function isHouseNumToken(tok) {
    return /^[0-9]{1,5}([A-Za-z]|-[A-Za-z0-9]+)?$/.test(tok);
  }

  function distKm(lat1, lng1, lat2, lng2) {
    const r = (d) => (d * Math.PI) / 180;
    const x = Math.pow(Math.sin(r(lat2 - lat1) / 2), 2) + Math.cos(r(lat1)) * Math.cos(r(lat2)) * Math.pow(Math.sin(r(lng2 - lng1) / 2), 2);
    return 6371 * 2 * Math.atan2(Math.sqrt(x), Math.sqrt(1 - x));
  }

  function fetchQuick(url, ms) {
    const ctrl = new AbortController();
    const tm = setTimeout(() => ctrl.abort(), ms || 4200);
    return fetch(url, { signal: ctrl.signal }).finally(() => clearTimeout(tm));
  }

  const ABBR_MAP = {
    "priv": "Privada", "priv.": "Privada",
    "cerr": "Cerrada", "cerr.": "Cerrada",
    "prol": "Prolongación", "prol.": "Prolongación",
    "blvd": "Boulevard", "blvd.": "Boulevard",
    "av": "Avenida", "av.": "Avenida",
    "calz": "Calzada", "calz.": "Calzada",
    "and": "Andador", "and.": "Andador",
    "ret": "Retorno", "ret.": "Retorno",
    "diag": "Diagonal", "diag.": "Diagonal",
    "pte": "Poniente", "pte.": "Poniente",
    "ote": "Oriente", "ote.": "Oriente",
    "nte": "Norte", "nte.": "Norte"
  };

  function stripColPrefix(txt) {
    const words = splitSpaces(txt);
    if (words.length >= 2) {
      const w0 = normStr(words[0]).replace(/[.]/g, "");
      if (["col", "colonia", "fracc", "fraccionamiento"].indexOf(w0) !== -1) {
        return words.slice(1).join(" ");
      }
    }
    return words.join(" ");
  }

  function formatColoniaLabel(col) {
    const c = String(col || "").trim();
    if (!c) return "";
    const w0 = normStr(splitSpaces(c)[0] || "").replace(/[.]/g, "");
    if (["col", "colonia", "barrio", "fracc", "fraccionamiento", "unidad", "uh"].indexOf(w0) !== -1) return c;
    return "Col. " + c;
  }

  function attachNumRef(baseLabel, rawNumRef) {
    const ref = String(rawNumRef || "").trim();
    if (!ref) return baseLabel;
    const cleanRef = ref.replace(/^#+/, "").trim();
    if (String(baseLabel || "").toLowerCase().indexOf(cleanRef.toLowerCase()) !== -1) return baseLabel;
    const parts = String(baseLabel || "").split(",");
    if (/^[0-9]+[A-Za-z0-9-]*$/.test(cleanRef)) {
      parts[0] = parts[0].trim() + " #" + cleanRef;
      return parts.join(",");
    }
    return baseLabel + " (" + ref + ")";
  }

  function parseMexicanAddressInput(rawStreet, rawColonia, rawNum) {
    let s = String(rawStreet || "").trim();
    let col = String(rawColonia || "").trim();
    let explicitNum = String(rawNum || "").trim();

    if (s.indexOf(",") !== -1 && !col) {
      const parts = s.split(",").map((p) => p.trim()).filter(Boolean);
      if (parts.length >= 2) {
        s = parts[0];
        col = parts.slice(1).join(", ");
      }
    }

    let words = splitSpaces(s);
    if (!col && words.length >= 3) {
      const colIdx = words.findIndex((w, i) => i >= 1 && ["col", "col.", "colonia", "fracc", "fracc.", "fraccionamiento"].indexOf(normStr(w)) !== -1);
      if (colIdx > 0 && colIdx < words.length - 1) {
        col = words.slice(colIdx + 1).join(" ");
        words = words.slice(0, colIdx);
      }
    }

    if (words.length >= 2 && ["col", "col.", "colonia"].indexOf(normStr(words[0])) !== -1) {
      words = words.slice(1);
    }
    col = stripColPrefix(col);

    const kept = [];
    for (let i = 0; i < words.length; i++) {
      const w = words[i];
      const wl = normStr(w);
      if (w.indexOf("#") === 0 && w.length > 1 && isHouseNumToken(w.slice(1))) {
        if (!explicitNum) explicitNum = w.slice(1);
        continue;
      }
      if ((w === "#" || ["no", "no.", "num", "num."].indexOf(wl) !== -1) && i + 1 < words.length && isHouseNumToken(words[i + 1])) {
        if (!explicitNum) explicitNum = words[i + 1];
        i++;
        continue;
      }
      kept.push(ABBR_MAP[wl] || w);
    }

    let detectedNum = explicitNum.indexOf("#") === 0 ? explicitNum.slice(1).trim() : explicitNum;
    if (!detectedNum && kept.length >= 2 && isHouseNumToken(kept[kept.length - 1])) {
      const prefixNorm = normStr(kept.slice(0, -1).join(" "));
      if (["calle", "avenida", "privada", "cerrada", "andador", "retorno", "boulevard", "prolongacion", "diagonal", "seccion", "ruta", "manzana", "lote"].indexOf(prefixNorm) === -1) {
        detectedNum = kept[kept.length - 1];
        kept.pop();
      }
    } else if (detectedNum && kept.length >= 2) {
      const firstNumTok = (splitSpaces(detectedNum)[0] || "").replace(/^#/, "");
      if (firstNumTok && kept[kept.length - 1].replace(/^#/, "").toLowerCase() === firstNumTok.toLowerCase()) {
        kept.pop();
      }
    }

    const streetBase = kept.join(" ");
    const isPueNum = kept.length >= 2 && /^[0-9]{1,3}[A-Za-z]?$/.test(kept[0]) && ["norte", "sur", "oriente", "poniente"].indexOf(normStr(kept[1])) !== -1;
    const pueNumStreet = isPueNum ? "Calle " + streetBase : streetBase;

    return { streetBase: streetBase, pueNumStreet: pueNumStreet, colonia: col, houseNum: detectedNum };
  }

  function titleContainsNum(cleanTitle, numToken) {
    if (!numToken) return false;
    const target = numToken.toLowerCase().replace(/^#/, "");
    return splitSpaces(cleanTitle).some((w) => w.replace(/^#/, "").replace(/[,.;]/g, "").toLowerCase() === target);
  }

  function buildHit(titleBase, houseNum, colonia, cp, city, lat, lng, bias) {
    const cleanTitle = String(titleBase || "").trim();
    const numToken = splitSpaces(houseNum)[0] || "";
    const hasNumAlready = titleContainsNum(cleanTitle, numToken);
    const nameWithNum = houseNum && cleanTitle && !hasNumAlready && normStr(cleanTitle) !== normStr(colonia)
      ? cleanTitle + " #" + houseNum
      : cleanTitle;
    const colTag = formatColoniaLabel(colonia);
    const dKm = distKm(bias.lat, bias.lng, lat, lng);
    const distTxt = dKm < 99 ? "a " + dKm.toFixed(1) + " km" : "";
    const subParts = [colTag, cp ? "C.P. " + cp : "", city, distTxt].filter(Boolean);
    const fullLabel = [nameWithNum, colTag && normStr(nameWithNum) !== normStr(colonia) ? colTag : city].filter(Boolean).join(", ");
    return {
      name: nameWithNum || colTag || city || "Ubicación",
      colonia: colonia || "",
      cp: cp || "",
      sub: subParts.join(" · ") || "México",
      fullLabel: fullLabel || nameWithNum,
      lat: lat,
      lng: lng
    };
  }

  function cleanCity(raw) {
    const t = String(raw || "").trim();
    return normStr(t) === "heroica puebla de zaragoza" ? "Puebla" : t;
  }

  async function fetchArcColonia(lat, lng) {
    try {
      const r = await fetchQuick(P + AG + "/arcgis/rest/services/World/GeocodeServer/reverseGeocode?location=" + lng + "," + lat + "&langCode=ES&outSR=4326&forStorage=false&f=json", 2800);
      const a = (await r.json()).address;
      if (a) {
        return {
          st: String(a.Address || a.PlaceName || "").trim(),
          col: String(a.Neighborhood || a.District || "").trim(),
          cp: String(a.Postal || "").trim(),
          city: cleanCity(a.City || a.Subregion || "")
        };
      }
    } catch (e) {}
    return { st: "", col: "", cp: "", city: "" };
  }

  async function revGeo(lat, lng) {
    const arc = await fetchArcColonia(lat, lng);
    if (arc.st && arc.col) return arc.st + ", " + formatColoniaLabel(arc.col);
    try {
      const r2 = await fetchQuick(P + NM + "/reverse?format=jsonv2&lat=" + lat + "&lon=" + lng + "&addressdetails=1&accept-language=es", 3200);
      const j2 = await r2.json();
      const ad = (j2 && j2.address) || {};
      const road = [ad.road || ad.pedestrian || ad.residential || arc.st || (j2 && j2.name), ad.house_number ? "#" + ad.house_number : ""].filter(Boolean).join(" ");
      const col = arc.col || ad.neighbourhood || ad.suburb || ad.quarter || ad.residential || ad.hamlet || ad.village || "";
      const city = arc.city || ad.city || ad.town || ad.municipality || "";
      const lbl2 = [road, col ? formatColoniaLabel(col) : city].filter(Boolean).join(", ");
      if (lbl2) return lbl2;
    } catch (e) {}
    if (arc.st) return [arc.st, arc.city].filter(Boolean).join(", ");
    return lat.toFixed(4) + ", " + lng.toFixed(4);
  }

  async function searchAddresses(q, bias, coloniaFilter, explicitNum) {
    const parsed = parseMexicanAddressInput(q, coloniaFilter || "", explicitNum || "");
    const streetBase = parsed.streetBase, pueNumStreet = parsed.pueNumStreet, colonia = parsed.colonia, houseNum = parsed.houseNum;
    if (streetBase.length < 2 && colonia.length < 2) return [];

    const inPueblaArea = distKm(bias.lat, bias.lng, 19.0414, -98.2063) < 55;
    const cityHint = inPueblaArea ? "Puebla" : "";

    const west = (bias.lng - 0.42).toFixed(4), south = (bias.lat - 0.36).toFixed(4);
    const east = (bias.lng + 0.42).toFixed(4), north = (bias.lat + 0.36).toFixed(4);
    const extent = west + "," + south + "," + east + "," + north;
    const viewbox = west + "," + north + "," + east + "," + south;

    const numFirst = splitSpaces(houseNum)[0] || "";
    const streetWithNum = [pueNumStreet, numFirst].filter(Boolean).join(" ");
    const qArcFull = [streetWithNum || colonia, streetWithNum && colonia ? colonia : "", cityHint].filter(Boolean).join(", ");
    const qNomWithCol = [pueNumStreet || colonia, pueNumStreet && colonia ? colonia : "", cityHint].filter(Boolean).join(", ");
    const qNomStreetOnly = [pueNumStreet || colonia, cityHint].filter(Boolean).join(", ");

    const rawItems = [];
    const arcFields = "Addr_type,Match_addr,ShortLabel,LongLabel,StAddr,AddNum,StName,Nbrhd,District,City,Subregion,Postal,PlaceName";
    const arcUrl = (txt, useExtent, magicKey) =>
      P + AG + "/arcgis/rest/services/World/GeocodeServer/findAddressCandidates?SingleLine=" + encodeURIComponent(txt) +
      "&location=" + bias.lng + "," + bias.lat + (useExtent ? "&searchExtent=" + extent : "") +
      (magicKey ? "&magicKey=" + encodeURIComponent(magicKey) : "") +
      "&countryCode=MEX&langCode=ES&outSR=4326&forStorage=false&outFields=" + arcFields + "&maxLocations=12&f=json";

    const parseArcCand = (c, boost) => {
      if (!c || !c.location) return;
      const at = c.attributes || {};
      const lat = Number(c.location.y), lng = Number(c.location.x);
      const stName = String(at.StName || "").trim();
      const addNum = String(at.AddNum || "").trim();
      const stAddr = String(at.StAddr || "").trim();
      const placeName = String(at.PlaceName || "").trim();
      const col = String(at.Nbrhd || at.District || "").trim();
      const cp = String(at.Postal || "").trim();
      const city = cleanCity(at.City || at.Subregion || "");
      const addrType = String(at.Addr_type || "");

      let baseTitle = "";
      if (stAddr) baseTitle = addNum && stName ? stName + " #" + addNum : stAddr;
      else if (stName) baseTitle = stName;
      else if (placeName) baseTitle = placeName;
      else baseTitle = String(at.ShortLabel || String(at.Match_addr || c.address || "").split(",")[0] || "").trim();

      const finalNum = addNum ? "" : ((stName || addrType === "StreetName" || addrType === "StreetAddress") ? houseNum : "");
      const hit = buildHit(baseTitle, finalNum, col, cp, city, lat, lng, bias);
      const exactNumBonus = numFirst && addNum && addNum === numFirst ? 50 : ((addrType === "PointAddress" || addrType === "StreetAddress") ? 22 : 0);
      rawItems.push(Object.assign({}, hit, { scoreBoost: (boost || 0) + exactNumBonus }));
    };

    const parseNomItem = (it, boost) => {
      if (!it || !it.lat || !it.lon) return;
      const lat = Number(it.lat), lng = Number(it.lon);
      const ad = it.address || {};
      const road = String(ad.road || ad.pedestrian || ad.residential || ad.footway || ad.path || "").trim();
      const osmNum = String(ad.house_number || "").trim();
      const col = String(ad.neighbourhood || ad.suburb || ad.quarter || ad.residential || ad.hamlet || ad.allotments || ad.city_district || ad.village || "").trim();
      const cp = String(ad.postcode || "").trim();
      const city = cleanCity(ad.city || ad.town || ad.municipality || ad.county || "");
      const baseTitle = road ? (osmNum ? road + " #" + osmNum : road) : String(it.name || String(it.display_name || "").split(",")[0] || "").trim();
      const useNum = !osmNum && road ? houseNum : "";
      const hit = buildHit(baseTitle, useNum, col, cp, city, lat, lng, bias);
      rawItems.push(Object.assign({}, hit, { scoreBoost: (boost || 0) + (numFirst && osmNum && osmNum === numFirst ? 50 : 20) }));
    };

    const tasks = [
      fetchQuick(arcUrl(qArcFull, true)).then((r) => r.json()).then((j) => ((j && j.candidates) || []).forEach((c) => parseArcCand(c, 32))).catch(() => {}),
      fetchQuick(P + AG + "/arcgis/rest/services/World/GeocodeServer/suggest?text=" + encodeURIComponent(qArcFull) + "&location=" + bias.lng + "," + bias.lat + "&searchExtent=" + extent + "&countryCode=MEX&maxSuggestions=4&f=json", 3000)
        .then((r) => r.json())
        .then(async (sj) => {
          const sugs = ((sj && sj.suggestions) || []).filter((s) => s && s.text && s.magicKey && !s.isCollection).slice(0, 3);
          await Promise.all(sugs.map((s) => fetchQuick(arcUrl(s.text, true, s.magicKey), 2800).then((r) => r.json()).then((cj) => ((cj && cj.candidates) || []).slice(0, 2).forEach((c) => parseArcCand(c, 28))).catch(() => {})));
        }).catch(() => {}),
      fetchQuick(P + NM + "/search?format=jsonv2&addressdetails=1&countrycodes=mx&accept-language=es&viewbox=" + viewbox + "&bounded=1&limit=12&q=" + encodeURIComponent(qNomWithCol))
        .then((r) => r.json()).then((arr) => Array.isArray(arr) && arr.forEach((it) => parseNomItem(it, 34))).catch(() => {}),
      fetchQuick(P + PH + "/api/?q=" + encodeURIComponent(qNomWithCol) + "&lat=" + bias.lat + "&lon=" + bias.lng + "&limit=8", 3400)
        .then((r) => r.json()).then((pj) => {
          (((pj && pj.features) || [])).forEach((f) => {
            const coords = f && f.geometry && f.geometry.coordinates, pr = (f && f.properties) || {};
            if (!Array.isArray(coords) || coords.length < 2) return;
            if (pr.countrycode && String(pr.countrycode).toUpperCase() !== "MX") return;
            const lng = Number(coords[0]), lat = Number(coords[1]);
            if (distKm(bias.lat, bias.lng, lat, lng) > 95) return;
            const road = String(pr.street || "").trim(), pNum = String(pr.housenumber || "").trim();
            const col = String(pr.district || pr.suburb || pr.locality || "").trim(), cp = String(pr.postcode || "").trim();
            const city = cleanCity(pr.city || pr.county || "");
            const baseTitle = road ? (pNum ? road + " #" + pNum : road) : String(pr.name || "").trim();
            if (!baseTitle) return;
            const hit = buildHit(baseTitle, !pNum && road ? houseNum : "", col, cp, city, lat, lng, bias);
            rawItems.push(Object.assign({}, hit, { scoreBoost: 16 }));
          });
        }).catch(() => {})
    ];

    if (qNomStreetOnly !== qNomWithCol && pueNumStreet.length >= 2) {
      tasks.push(
        fetchQuick(P + NM + "/search?format=jsonv2&addressdetails=1&countrycodes=mx&accept-language=es&viewbox=" + viewbox + "&bounded=1&limit=10&q=" + encodeURIComponent(qNomStreetOnly))
          .then((r) => r.json()).then((arr) => Array.isArray(arr) && arr.forEach((it) => parseNomItem(it, 24))).catch(() => {})
      );
    }

    await Promise.allSettled(tasks);

    if (rawItems.length === 0) {
      await Promise.allSettled([
        fetchQuick(arcUrl(qArcFull, false)).then((r) => r.json()).then((j) => ((j && j.candidates) || []).forEach((c) => parseArcCand(c, 12))).catch(() => {}),
        fetchQuick(P + NM + "/search?format=jsonv2&addressdetails=1&countrycodes=mx&accept-language=es&limit=8&q=" + encodeURIComponent(qNomWithCol)).then((r) => r.json()).then((arr) => Array.isArray(arr) && arr.forEach((it) => parseNomItem(it, 12))).catch(() => {})
      ]);
    }

    rawItems.forEach((item) => {
      if (!item.colonia) {
        const donor = rawItems.find((other) => other.colonia && distKm(item.lat, item.lng, other.lat, other.lng) < 0.26);
        if (donor && donor.colonia) {
          const rebuilt = buildHit(item.name, "", donor.colonia, item.cp || donor.cp || "", "Puebla", item.lat, item.lng, bias);
          item.colonia = rebuilt.colonia; item.cp = rebuilt.cp; item.sub = rebuilt.sub; item.fullLabel = rebuilt.fullLabel;
        }
      }
    });

    const needCol = rawItems.filter((it) => !it.colonia).slice(0, 4);
    if (needCol.length > 0) {
      await Promise.allSettled(needCol.map(async (it) => {
        const arc = await fetchArcColonia(it.lat, it.lng);
        if (arc.col) {
          const rebuilt = buildHit(it.name, "", arc.col, it.cp || arc.cp, arc.city || "Puebla", it.lat, it.lng, bias);
          it.colonia = rebuilt.colonia; it.cp = rebuilt.cp; it.sub = rebuilt.sub; it.fullLabel = rebuilt.fullLabel;
        }
      }));
    }

    const stTokens = splitSpaces(normStr(streetBase)).filter((t) => t.length >= 2 && ["calle", "avenida", "privada", "cerrada", "boulevard"].indexOf(t) === -1);
    const colNorm = normStr(colonia);

    const scored = rawItems.map((it) => {
      const nName = normStr(it.name), nCol = normStr(it.colonia), nSub = normStr(it.sub);
      let score = it.scoreBoost;
      stTokens.forEach((tk) => {
        if (nName.indexOf(tk) !== -1) score += 24;
        else if (nCol.indexOf(tk) !== -1 || nSub.indexOf(tk) !== -1) score += 10;
      });
      if (colNorm) {
        if (nCol.indexOf(colNorm) !== -1) score += 70;
        else if (nSub.indexOf(colNorm) !== -1 || nName.indexOf(colNorm) !== -1) score += 32;
        else score -= 28;
      }
      if (it.colonia) score += 14;
      const d = distKm(bias.lat, bias.lng, it.lat, it.lng);
      score -= Math.min(35, d * 1.1);
      return { it: it, score: score };
    });

    scored.sort((a, b) => b.score - a.score);

    const unique = [];
    for (let i = 0; i < scored.length; i++) {
      const it = scored[i].it;
      const keyName = normStr(it.name), keyCol = normStr(it.colonia);
      const isDup = unique.some((u) => {
        const sameName = normStr(u.name) === keyName;
        const sameCol = normStr(u.colonia) === keyCol;
        const veryClose = distKm(u.lat, u.lng, it.lat, it.lng) < 0.14;
        return (sameName && sameCol) || (sameName && veryClose);
      });
      if (!isDup) unique.push({ name: it.name, colonia: it.colonia, cp: it.cp, sub: it.sub, fullLabel: it.fullLabel, lat: it.lat, lng: it.lng });
      if (unique.length >= 10) break;
    }
    return unique;
  }

  function roundUpToTen(amount) {
    if (!Number.isFinite(amount) || amount <= 0) return 50;
    return Math.ceil(Math.round(amount * 100) / 1000) * 10;
  }

  function calcRutaFare(kmRaw) {
    const km = Math.max(0.1, Number(Number(kmRaw).toFixed(1)));
    if (km <= 2.0) return 50;
    if (km <= 3.0) return 60;
    if (km <= 4.0) return 70;
    return roundUpToTen(Math.max(75, km * 15));
  }

  function describeRutaTariff(kmRaw) {
    const km = Math.max(0.1, Number(Number(kmRaw).toFixed(1)));
    if (km <= 2.0) return "Tarifa km 1–2";
    if (km <= 3.0) return "Tarifa km 3";
    if (km <= 4.0) return "Tarifa km 4";
    return "$15/km · redondeo ↑";
  }

  async function calcOsrm(a, b) {
    try {
      const rt = (await (await fetch(P + OS + "/route/v1/driving/" + a.lng + "," + a.lat + ";" + b.lng + "," + b.lat + "?overview=full&geometries=geojson")).json()).routes[0];
      const km = Number((rt.distance / 1000).toFixed(1));
      return { km: km, min: Math.max(1, Math.round(rt.duration / 60)), mxn: calcRutaFare(km), pts: rt.geometry.coordinates.map((c) => [c[1], c[0]]) };
    } catch (e) {
      const km = Number(distKm(a.lat, a.lng, b.lat, b.lng).toFixed(1));
      return { km: km, min: Math.max(2, Math.round(km * 2.5)), mxn: calcRutaFare(km), pts: [[a.lat, a.lng], [b.lat, b.lng]] };
    }
  }

  window.RutaSync = { TILE_URL, LIVE, DRV_LIVE, unlockAdmin, verifyProof, postRide, postDriverRecord, wazeUrl, gmapsUrl, revGeo, searchAddresses, calcOsrm, formatColoniaLabel, attachNumRef, parseMexicanAddressInput, roundUpToTen, calcRutaFare, describeRutaTariff };
})();
