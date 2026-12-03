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

  async function revGeo(lat, lng) {
    try {
      const a = (await (await fetch(P + AG + "/arcgis/rest/services/World/GeocodeServer/reverseGeocode?location=" + lng + "," + lat + "&outSR=4326&forStorage=false&f=json")).json()).address;
      const lbl = [a && (a.Address || a.PlaceName), a && (a.Neighborhood || a.City)].filter(Boolean).join(", ");
      if (lbl) return lbl;
    } catch (e) {}
    return lat.toFixed(4) + ", " + lng.toFixed(4);
  }

  async function searchAddresses(q, bias) {
    const clean = String(q || "").trim();
    if (clean.length < 2) return [];
    try {
      const cands = ((await (await fetch(P + AG + "/arcgis/rest/services/World/GeocodeServer/findAddressCandidates?SingleLine=" + encodeURIComponent(clean) + "&location=" + bias.lng + "," + bias.lat + "&countryCode=MEX&outSr=4326&forStorage=false&outFields=PlaceName,Place_addr&maxLocations=6&f=json")).json()).candidates || []).filter((c) => c && c.location);
      if (cands.length > 0) return cands.map((c) => { const full = String((c.attributes && c.attributes.Place_addr) || c.address || clean); return { name: String((c.attributes && c.attributes.PlaceName) || full.split(",")[0] || clean), sub: full, lat: Number(c.location.y), lng: Number(c.location.x) }; });
    } catch (e) {}
    try {
      const arr = await (await fetch(P + NM + "/search?format=jsonv2&countrycodes=mx&limit=6&q=" + encodeURIComponent(clean))).json();
      if (Array.isArray(arr) && arr.length > 0) return arr.map((it) => ({ name: String(it.name || String(it.display_name || clean).split(",")[0]), sub: String(it.display_name || ""), lat: Number(it.lat), lng: Number(it.lon) }));
    } catch (e) {}
    try {
      const fs = ((await (await fetch(P + PH + "/api/?q=" + encodeURIComponent(clean) + "&limit=5&lat=" + bias.lat + "&lon=" + bias.lng)).json()).features || []);
      return fs.map((f) => ({ name: f.properties.name || f.properties.street || clean, sub: [f.properties.street, f.properties.city].filter(Boolean).join(", "), lat: Number(f.geometry.coordinates[1]), lng: Number(f.geometry.coordinates[0]) }));
    } catch (e) { return []; }
  }

  async function calcOsrm(a, b) {
    try {
      const rt = (await (await fetch(P + OS + "/route/v1/driving/" + a.lng + "," + a.lat + ";" + b.lng + "," + b.lat + "?overview=full&geometries=geojson")).json()).routes[0];
      const km = rt.distance / 1000;
      return { km: Number(km.toFixed(1)), min: Math.max(1, Math.round(rt.duration / 60)), mxn: Math.max(30, Math.round(km * 15)), pts: rt.geometry.coordinates.map((c) => [c[1], c[0]]) };
    } catch (e) {
      const r = (d) => (d * Math.PI) / 180;
      const x = Math.pow(Math.sin(r(b.lat - a.lat) / 2), 2) + Math.cos(r(a.lat)) * Math.cos(r(b.lat)) * Math.pow(Math.sin(r(b.lng - a.lng) / 2), 2);
      const km = 6371 * 2 * Math.atan2(Math.sqrt(x), Math.sqrt(1 - x));
      return { km: Number(km.toFixed(1)), min: Math.max(2, Math.round(km * 2.5)), mxn: Math.max(30, Math.round(km * 15)), pts: [[a.lat, a.lng], [b.lat, b.lng]] };
    }
  }

  window.RutaSync = { TILE_URL, LIVE, DRV_LIVE, unlockAdmin, verifyProof, postRide, postDriverRecord, wazeUrl, gmapsUrl, revGeo, searchAddresses, calcOsrm };
})();
