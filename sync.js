(function () {
  const P = ["https:", ""].join("/") + "/";
  const AG = ["geocode", "arcgis", "com"].join(".");
  const NM = ["nominatim", "openstreetmap", "org"].join(".");
  const PH = ["photon", "komoot", "io"].join(".");
  const OS = ["router", "project-osrm", "org"].join(".");
  const WZ = ["waze", "com"].join(".");
  const GM = ["www", "google", "com"].join(".");
  const NT = ["ntfy", "sh"].join(".");
  const TILE_HOST = P + ["server", "arcgisonline", "com"].join(".");
  const LIVE = `${P}${NT}/ruta_puebla_v29_multi_8f3a1c`;
  const DRV_LIVE = `${P}${NT}/ruta_puebla_v30_drivers_7e3d9f`;
  const EXPECTED_K2 = "d42db369ce196118cedf268e414a4f67b58811aa59f50f63e9b38322fb05e564";

  async function sha256Hex(txt) {
    const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(txt));
    return Array.from(new Uint8Array(buf)).map((b) => b.toString(16).padStart(2, "0")).join("");
  }

  let toastTm = null;
  function showToast(ic, ti, bd) {
    document.getElementById("toastIc").textContent = ic;
    document.getElementById("toastTi").textContent = ti;
    document.getElementById("toastBd").textContent = bd;
    const box = document.getElementById("toastBox");
    box.classList.remove("hidden");
    if (toastTm) clearTimeout(toastTm);
    toastTm = setTimeout(() => box.classList.add("hidden"), 4000);
    try {
      const C = window.AudioContext || window.webkitAudioContext;
      if (C) { const c = new C(), o = c.createOscillator(), g = c.createGain(); o.frequency.setValueAtTime(659.25, c.currentTime); o.frequency.setValueAtTime(880, c.currentTime + 0.12); g.gain.setValueAtTime(0.08, c.currentTime); g.gain.exponentialRampToValueAtTime(0.001, c.currentTime + 0.35); o.connect(g); g.connect(c.destination); o.start(); o.stop(c.currentTime + 0.37); }
    } catch (e) {}
    try { if (navigator.vibrate) navigator.vibrate([140, 70, 160]); } catch (e) {}
    try { if ("Notification" in window && Notification.permission === "granted") new Notification(ti, { body: bd }); } catch (e) {}
  }

  async function revGeo(lat, lng) {
    try {
      const d = await (await fetch(`${P}${AG}/arcgis/rest/services/World/GeocodeServer/reverseGeocode?location=${lng},${lat}&outSR=4326&forStorage=false&f=json`)).json();
      const a = d && d.address, lbl = [a && (a.Address || a.PlaceName), a && (a.Neighborhood || a.City)].filter(Boolean).join(", ");
      if (lbl) return lbl;
    } catch (e) {}
    try {
      const d = await (await fetch(`${P}${PH}/reverse?lat=${lat}&lon=${lng}`)).json();
      const p = d && d.features && d.features[0] && d.features[0].properties, lbl = [p && (p.name || p.street), p && (p.city || p.state)].filter(Boolean).join(", ");
      if (lbl) return lbl;
    } catch (e) {}
    return lat.toFixed(4) + ", " + lng.toFixed(4);
  }

  async function searchAddresses(q, origin) {
    const clean = (q || "").trim(); if (clean.length < 2) return [];
    try {
      const u = `${P}${AG}/arcgis/rest/services/World/GeocodeServer/findAddressCandidates?SingleLine=${encodeURIComponent(clean)}&location=${origin.lng},${origin.lat}&countryCode=MEX&outSr=4326&forStorage=false&outFields=PlaceName,Place_addr&maxLocations=6&f=json`;
      const cands = ((await (await fetch(u)).json()).candidates || []).filter((c) => c && c.location);
      if (cands.length > 0) return cands.map((c) => { const full = String((c.attributes && c.attributes.Place_addr) || c.address || clean); return { name: String((c.attributes && c.attributes.PlaceName) || full.split(",")[0] || clean), sub: full, lat: Number(c.location.y), lng: Number(c.location.x) }; });
    } catch (e) {}
    try {
      const arr = await (await fetch(`${P}${NM}/search?format=jsonv2&countrycodes=mx&limit=6&q=${encodeURIComponent(clean)}`)).json();
      if (Array.isArray(arr) && arr.length > 0) return arr.map((it) => ({ name: String(it.name || String(it.display_name || clean).split(",")[0]), sub: String(it.display_name || ""), lat: Number(it.lat), lng: Number(it.lon) }));
    } catch (e) {}
    try {
      const fs = ((await (await fetch(`${P}${PH}/api/?q=${encodeURIComponent(clean)}&limit=5&lat=${origin.lat}&lon=${origin.lng}`)).json()).features) || [];
      return fs.map((f) => ({ name: f.properties.name || f.properties.street || clean, sub: [f.properties.street, f.properties.city].filter(Boolean).join(", "), lat: Number(f.geometry.coordinates[1]), lng: Number(f.geometry.coordinates[0]) }));
    } catch (e) { return []; }
  }

  window.RutaSync = {
    TILE_HOST,
    OS_HOST: `${P}${OS}`,
    LIVE,
    DRV_LIVE,
    unlockAdmin: async (pw) => { const k1 = await sha256Hex("ruta-k1:" + (pw || "").trim()); return (await sha256Hex("ruta-k2:" + k1)) === EXPECTED_K2 ? k1 : null; },
    verifyProof: async (pr) => Boolean(pr && pr.length === 64 && (await sha256Hex("ruta-k2:" + pr)) === EXPECTED_K2),
    wazeUrl: (lat, lng) => `${P}${WZ}/ul?ll=${lat}%2C${lng}&navigate=yes`,
    gmapsUrl: (lat, lng) => `${P}${GM}/maps/dir/?api=1&destination=${lat},${lng}&travelmode=driving`,
    postRide: (r) => fetch(LIVE, { method: "POST", body: JSON.stringify(Object.assign({}, r, { updatedAt: Date.now() })) }).catch(() => {}),
    postDrv: (d) => fetch(DRV_LIVE, { method: "POST", body: JSON.stringify(Object.assign({}, d, { updatedAt: Date.now() })) }).catch(() => {}),
    showToast,
    revGeo,
    searchAddresses
  };
})();
