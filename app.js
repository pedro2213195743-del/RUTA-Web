(function () {
  const H = "https:" + "//";
  const LIVE = `${H}ntfy.sh/ruta_puebla_realtime_v28_7d9e4b2a`;
  const esc = (s) => String(s || "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  let myId = "";
  try { myId = localStorage.getItem("ruta_uid") || ""; if (!myId) { myId = "u" + Math.random().toString(36).slice(2, 9); localStorage.setItem("ruta_uid", myId); } } catch (e) { myId = "u" + Math.random().toString(36).slice(2, 9); }
  let earn = 0;
  try { earn = Number(localStorage.getItem("ruta_earn_v28") || "0"); } catch (e) {}
  let mode = "passenger", origin = { lat: 19.0414, lng: -98.2063, label: "Detectando GPS…" }, dest = null, quote = null, status = "idle", pin = "", online = true, ride = null, sigRef = "", tm = null, map = null, oMk = null, dMk = null, pOut = null, pInn = null;

  function notifyBoth(ic, t, b) {
    const box = document.getElementById("alertBox");
    box.innerHTML = '<div class="proAlertIcon">' + esc(ic) + '</div><div class="proAlertBody"><b>' + esc(t) + '</b><span>' + esc(b) + '</span></div>';
    box.classList.remove("hidden");
    if (tm) clearTimeout(tm);
    tm = setTimeout(() => box.classList.add("hidden"), 4800);
    try {
      const C = window.AudioContext || window.webkitAudioContext;
      if (C) {
        const c = new C(), o = c.createOscillator(), g = c.createGain();
        o.frequency.setValueAtTime(659.25, c.currentTime);
        o.frequency.setValueAtTime(880, c.currentTime + 0.13);
        g.gain.setValueAtTime(0.09, c.currentTime);
        g.gain.exponentialRampToValueAtTime(0.001, c.currentTime + 0.4);
        o.connect(g); g.connect(c.destination); o.start(); o.stop(c.currentTime + 0.42);
      }
    } catch (e) {}
    try { if (navigator.vibrate) navigator.vibrate([160, 80, 200]); } catch (e) {}
    try { if ("Notification" in window && Notification.permission === "granted") new Notification(t, { body: b }); } catch (e) {}
  }

  async function revGeo(lat, lng) {
    try {
      const d = await (await fetch(`${H}photon.komoot.io/reverse?lat=${lat}&lon=${lng}`)).json();
      const p = d && d.features && d.features[0] && d.features[0].properties;
      return [p && (p.name || p.street), p && (p.city || p.state)].filter(Boolean).join(", ") || `${lat.toFixed(4)}, ${lng.toFixed(4)}`;
    } catch (e) { return `${lat.toFixed(4)}, ${lng.toFixed(4)}`; }
  }

  function syncPins() {
    if (!map || !window.L) return;
    if (oMk) map.removeLayer(oMk);
    oMk = L.marker([origin.lat, origin.lng], { icon: L.divIcon({ className: "", html: '<div class="mapPinOrig"></div>', iconSize: [22, 22], iconAnchor: [11, 11] }) }).addTo(map);
    if (!dest) { [dMk, pOut, pInn].forEach((x) => x && map.removeLayer(x)); dMk = pOut = pInn = null; return; }
    if (dMk) map.removeLayer(dMk);
    dMk = L.marker([dest.lat, dest.lng], { icon: L.divIcon({ className: "", html: '<div class="mapPinDest"></div>', iconSize: [22, 22], iconAnchor: [11, 11] }) }).addTo(map);
  }

  async function pickDest(lat, lng, lbl) {
    dest = { lat, lng, label: lbl };
    document.getElementById("destInp").value = lbl;
    document.getElementById("hitsBox").classList.add("hidden");
    syncPins();
    try {
      const rt = (await (await fetch(`${H}router.project-osrm.org/route/v1/driving/${origin.lng},${origin.lat};${lng},${lat}?overview=full&geometries=geojson`)).json()).routes[0];
      const km = rt.distance / 1000, pts = rt.geometry.coordinates.map((c) => [c[1], c[0]]);
      [pOut, pInn].forEach((x) => x && map.removeLayer(x));
      pOut = L.polyline(pts, { color: "#0f172a", weight: 7, opacity: 0.9 }).addTo(map);
      pInn = L.polyline(pts, { color: "#10b981", weight: 3.5, opacity: 1 }).addTo(map);
      map.fitBounds(pOut.getBounds(), { paddingTopLeft: [36, 70], paddingBottomRight: [36, 310] });
      quote = { km: Number(km.toFixed(1)), min: Math.max(1, Math.round(rt.duration / 60)), mxn: Math.max(30, Math.round(km * 15)) };
    } catch (e) {
      const r = (d) => (d * Math.PI) / 180;
      const x = Math.sin(r(lat - origin.lat) / 2) ** 2 + Math.cos(r(origin.lat)) * Math.cos(r(lat)) * Math.sin(r(lng - origin.lng) / 2) ** 2;
      const km = 6371 * 2 * Math.atan2(Math.sqrt(x), Math.sqrt(1 - x));
      quote = { km: Number(km.toFixed(1)), min: Math.max(2, Math.round(km * 2.5)), mxn: Math.max(30, Math.round(km * 15)) };
    }
    if (status !== "active") status = "quoted";
    render();
  }

  const post = (p) => fetch(LIVE, { method: "POST", body: JSON.stringify(p) }).catch(() => {});

  function render() {
    document.getElementById("origLbl").textContent = origin.label;
    document.getElementById("tabPass").className = mode === "passenger" ? "proTab active" : "proTab";
    document.getElementById("tabDrv").className = mode === "driver" ? "proTab active" : "proTab";
    document.getElementById("drvBadge").className = online && ride && ride.status === "searching" ? "proBadgeCount" : "proBadgeCount hidden";
    document.getElementById("passPanel").className = mode === "passenger" ? "" : "hidden";
    document.getElementById("drvPanel").className = mode === "driver" ? "" : "hidden";
    document.getElementById("clrBtn").className = (document.getElementById("destInp").value || dest) ? "proClearBtn" : "proClearBtn hidden";
    document.getElementById("searchWrap").className = status === "active" ? "hidden" : "";

    const qb = document.getElementById("quoteBox"), ab = document.getElementById("activePassBox"), dp = document.getElementById("drvPanel");
    if (quote && status === "quoted") {
      qb.className = "";
      qb.innerHTML = '<div class="proQuoteCard"><div style="display:flex;align-items:center;gap:12px;"><div class="proCarBadge">🚕</div><div><div style="font-size:15px;font-weight:800;">RUTA Directo</div><div style="font-size:12.5px;color:#64748b;font-weight:600;">' + quote.km + ' km · ~' + quote.min + ' min · $15/km</div></div></div><div style="text-align:right;"><div style="font-size:21px;font-weight:900;">$' + quote.mxn + '</div><div style="font-size:11px;font-weight:800;color:#64748b;">MXN</div></div></div><button type="button" data-act="req" class="proPrimaryCta">Solicitar taxi ahora · $' + quote.mxn + ' MXN</button>';
    } else qb.className = "hidden";

    if (status === "active") {
      ab.className = "proOfferCard";
      const st = ride && ride.status === "accepted" ? "🚘 Conductor en camino" : (ride && ride.status === "started" ? "🛣️ Viaje en curso" : "📡 Buscando conductor cercano…");
      ab.innerHTML = '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;"><div><div style="font-size:11.5px;font-weight:800;color:#059669;text-transform:uppercase;">' + st + '</div><div style="font-size:15px;font-weight:800;margin-top:2px;">' + esc((dest && dest.label) || (ride && ride.dest)) + '</div></div><div style="background:#0f172a;color:#fff;padding:7px 12px;border-radius:12px;text-align:center;"><div style="font-size:9.5px;opacity:0.75;font-weight:800;">PIN</div><div style="font-size:17px;font-weight:900;">' + esc(pin) + '</div></div></div><div style="display:flex;gap:6px;margin-bottom:8px;"><input id="pChat" placeholder="Mensaje al conductor…" style="flex:1;padding:10px 12px;border-radius:11px;border:1px solid #cbd5e1;font-size:13.5px;outline:none;" /><button type="button" data-act="pchat" style="padding:0 14px;border-radius:11px;border:none;background:#0f172a;color:#fff;font-weight:800;cursor:pointer;">Enviar</button></div>' + ((!ride || ride.status !== "started") ? '<button type="button" data-act="cancel" style="width:100%;padding:10px;border-radius:11px;border:1px solid #cbd5e1;background:#fff;color:#475569;font-weight:700;cursor:pointer;">Cancelar solicitud</button>' : '');
    } else ab.className = "hidden";

    let dh = '<div class="proDriverHero"><div><div style="font-size:11px;font-weight:700;color:#94a3b8;text-transform:uppercase;letter-spacing:0.05em;">Ganancias reales de hoy</div><div style="font-size:24px;font-weight:900;margin-top:2px;">$' + earn + ' MXN</div></div><button type="button" data-act="toggle" style="padding:11px 16px;border-radius:12px;border:none;font-weight:800;font-size:13.5px;cursor:pointer;background:' + (online ? "#ef4444" : "#10b981") + ';color:#fff;">' + (online ? "Desconectarme" : "Conectarme") + '</button></div>';
    if (!online) dh += '<div class="proOfferCard" style="text-align:center;color:#64748b;font-weight:600;">Estás fuera de línea. Conéctate para recibir notificaciones de viajes reales.</div>';
    else if (!ride || ride.status === "completed" || ride.status === "cancelled") dh += '<div class="proOfferCard" style="text-align:center;padding:18px 14px;"><div style="display:inline-flex;align-items:center;gap:8px;font-weight:800;font-size:14px;"><span class="proPulseDot"></span><span>En línea · Esperando solicitudes reales…</span></div><div style="font-size:12.5px;color:#64748b;margin-top:4px;">Recibirás notificación con sonido y vibración en cuanto pidan un taxi.</div></div>';
    else if (ride.status === "searching") dh += '<div class="proOfferCard"><div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;"><span style="background:#dcfce7;color:#166534;font-size:11px;font-weight:800;padding:4px 9px;border-radius:999px;">NUEVA SOLICITUD REAL</span><strong style="font-size:20px;font-weight:900;">$' + ride.price + ' MXN</strong></div><div style="font-size:13.5px;font-weight:700;margin-bottom:12px;">📍 ' + esc(ride.pickup) + ' → 🏁 ' + esc(ride.dest) + '</div><button type="button" data-act="accept" class="proDarkCta">Aceptar viaje ahora</button></div>';
    else if (ride.status === "accepted") dh += '<div class="proOfferCard" style="display:grid;gap:9px;"><div style="font-size:13.5px;font-weight:800;">Recoger pasajero en: ' + esc(ride.pickup) + '</div><a class="proMapsLink" href="' + H + 'www.google.com/maps/dir/?api=1&destination=' + ride.pickupLat + ',' + ride.pickupLng + '" target="_blank" rel="noreferrer">🧭 Abrir origen en Google Maps</a><div style="display:flex;gap:6px;"><input id="dChat" placeholder="Mensaje al pasajero…" style="flex:1;padding:9px 11px;border-radius:10px;border:1px solid #cbd5e1;font-size:13px;outline:none;" /><button type="button" data-act="dchat" style="padding:0 12px;border-radius:10px;border:none;background:#0f172a;color:#fff;font-weight:800;cursor:pointer;">Enviar</button></div><div style="display:flex;gap:8px;"><input id="dPin" maxlength="4" inputmode="numeric" placeholder="PIN 4 dígitos" style="flex:1;padding:11px 12px;border-radius:12px;border:1.5px solid #94a3b8;font-size:14px;font-weight:800;outline:none;" /><button type="button" data-act="start" style="padding:0 16px;border-radius:12px;border:none;background:#10b981;color:#fff;font-weight:800;cursor:pointer;">Iniciar con PIN</button></div></div>';
    else if (ride.status === "started") dh += '<div class="proOfferCard" style="display:grid;gap:9px;"><div style="font-size:13.5px;font-weight:800;">En curso hacia: ' + esc(ride.dest) + '</div><a class="proMapsLink" href="' + H + 'www.google.com/maps/dir/?api=1&destination=' + ride.destLat + ',' + ride.destLng + '" target="_blank" rel="noreferrer">🧭 Abrir destino en Google Maps</a><button type="button" data-act="done" class="proPrimaryCta" style="margin-top:0;">Finalizar y cobrar $' + ride.price + ' MXN</button></div>';
    dp.innerHTML = dh;
  }

  function locate() {
    if ("Notification" in window && Notification.permission === "default") Notification.requestPermission().catch(() => {});
    if (!navigator.geolocation) return;
    navigator.geolocation.getCurrentPosition(async (p) => { const lat = p.coords.latitude, lng = p.coords.longitude; if (map) map.setView([lat, lng], 16); origin = { lat, lng, label: await revGeo(lat, lng) }; syncPins(); render(); }, () => {}, { enableHighAccuracy: false, timeout: 6000, maximumAge: 60000 });
  }

  function sendChatInput(id) {
    const inp = document.getElementById(id);
    if (ride && inp && inp.value.trim()) {
      const msgs = (Array.isArray(ride.msgs) ? ride.msgs : []).concat([{ sender: myId, text: inp.value.trim() }]);
      inp.value = "";
      post(Object.assign({}, ride, { msgs }));
    }
  }

  function onRaw(raw, live) {
    try {
      const e = JSON.parse(raw);
      if (e.event && e.event !== "message") return;
      const d = typeof e.message === "string" ? JSON.parse(e.message) : e;
      if (!d || !d.id || !d.status) return;
      const mc = Array.isArray(d.msgs) ? d.msgs.length : 0, sig = d.id + ":" + d.status + ":" + mc;
      ride = d; render();
      if (!live) { sigRef = sig; return; }
      if (sigRef === sig) return;
      const prev = sigRef; sigRef = sig;
      const isP = d.pId === myId, isD = d.dId === myId;
      if (prev.indexOf(d.id + ":" + d.status + ":") === 0 && mc > 0) { const lm = d.msgs[mc - 1]; if (lm && lm.sender !== myId && (isP || isD)) notifyBoth("💬", isP ? "Mensaje del conductor" : "Mensaje del pasajero", lm.text); return; }
      if (d.status === "searching") { if (isP) notifyBoth("📡", "Solicitud enviada", "Buscando conductor cercano ($" + d.price + " MXN)"); else if (online) notifyBoth("🚕", "Nueva solicitud · $" + d.price + " MXN", d.pickup + " → " + d.dest); }
      else if (d.status === "accepted") { if (isP) notifyBoth("🚘", "¡Conductor asignado!", "Va en camino por ti · Tu PIN es " + d.pin); else if (isD) notifyBoth("✅", "Viaje aceptado", "Recoger pasajero en: " + d.pickup); }
      else if (d.status === "started") { if (isP) notifyBoth("🛣️", "¡Viaje iniciado!", "PIN confirmado · En ruta a " + d.dest); else if (isD) notifyBoth("🧭", "Trayecto en curso", "Destino: " + d.dest); }
      else if (d.status === "completed") { if (isP) { notifyBoth("🏁", "¡Llegaste a tu destino!", "Total: $" + d.price + " MXN · Gracias por viajar en RUTA"); status = "idle"; dest = null; quote = null; document.getElementById("destInp").value = ""; syncPins(); render(); } else if (isD) notifyBoth("💰", "¡Viaje cobrado! +$" + d.price + " MXN", "Tus ganancias de hoy se actualizaron"); }
      else if (d.status === "cancelled" && (isP || isD)) { notifyBoth("⚠️", "Viaje cancelado", "La solicitud actual fue cancelada"); if (isP) { status = "idle"; render(); } }
    } catch (err) {}
  }

  window.addEventListener("load", () => {
    map = L.map("map", { zoomControl: false, attributionControl: false }).setView([origin.lat, origin.lng], 15);
    L.tileLayer(`${H}server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/{z}/{y}/{x}`, { maxZoom: 19 }).addTo(map);
    map.on("click", async (e) => { if (mode === "passenger" && status !== "active") pickDest(e.latlng.lat, e.latlng.lng, await revGeo(e.latlng.lat, e.latlng.lng)); });
    syncPins(); render(); locate();
    if (navigator.geolocation) navigator.geolocation.watchPosition(async (p) => { origin = { lat: p.coords.latitude, lng: p.coords.longitude, label: await revGeo(p.coords.latitude, p.coords.longitude) }; syncPins(); render(); }, () => {}, { enableHighAccuracy: true, maximumAge: 10000, timeout: 15000 });
    const poll = (lv) => fetch(`${LIVE}/json?poll=1&since=35m`).then((r) => r.text()).then((t) => t.trim().split(String.fromCharCode(10)).forEach((ln) => onRaw(ln, lv))).catch(() => {});
    poll(false);
    const es = new EventSource(`${LIVE}/sse`);
    es.onmessage = (ev) => onRaw(ev.data, true);
    setInterval(() => poll(true), 6000);
  });

  document.getElementById("gpsBtn").onclick = locate;
  document.getElementById("actBtn").onclick = locate;
  document.getElementById("tabPass").onclick = () => { mode = "passenger"; render(); };
  document.getElementById("tabDrv").onclick = () => { mode = "driver"; render(); };
  document.getElementById("clrBtn").onclick = () => { dest = null; quote = null; status = "idle"; document.getElementById("destInp").value = ""; document.getElementById("hitsBox").classList.add("hidden"); syncPins(); render(); };
  document.getElementById("destInp").oninput = async (e) => {
    const q = e.target.value; render();
    const hb = document.getElementById("hitsBox");
    if (q.trim().length < 2) { hb.classList.add("hidden"); return; }
    try {
      const d = await (await fetch(`${H}photon.komoot.io/api/?q=${encodeURIComponent(q)}&limit=5&lat=${origin.lat}&lon=${origin.lng}`)).json();
      const fs = (d && d.features) || [];
      if (!fs.length) { hb.classList.add("hidden"); return; }
      hb.classList.remove("hidden");
      hb.innerHTML = fs.map((f) => { const nm = (f.properties && (f.properties.name || f.properties.street)) || "Destino", ct = (f.properties && (f.properties.city || f.properties.state)) || ""; return '<button type="button" class="proHitBtn" data-lat="' + f.geometry.coordinates[1] + '" data-lng="' + f.geometry.coordinates[0] + '" data-nm="' + esc(nm) + '"><div>📍</div><div style="min-width:0;"><div style="font-size:14px;font-weight:700;">' + esc(nm) + '</div>' + (ct ? '<div style="font-size:12px;color:#64748b;">' + esc(ct) + '</div>' : '') + '</div></button>'; }).join("");
    } catch (err) { hb.classList.add("hidden"); }
  };

  document.addEventListener("keydown", (ev) => {
    if (ev.key === "Enter" && (ev.target.id === "pChat" || ev.target.id === "dChat")) sendChatInput(ev.target.id);
  });

  document.addEventListener("click", (ev) => {
    const hit = ev.target.closest(".proHitBtn");
    if (hit) { pickDest(Number(hit.getAttribute("data-lat")), Number(hit.getAttribute("data-lng")), hit.getAttribute("data-nm")); return; }
    const b = ev.target.closest("button[data-act]"); if (!b) return;
    const a = b.getAttribute("data-act");
    if (a === "req" && dest && quote) { pin = String(Math.floor(1000 + Math.random() * 9000)); status = "active"; render(); post({ id: "r" + Date.now(), status: "searching", pin, pId: myId, passenger: "Pasajero RUTA", pickup: origin.label, pickupLat: origin.lat, pickupLng: origin.lng, dest: dest.label, destLat: dest.lat, destLng: dest.lng, price: quote.mxn, msgs: [] }); }
    else if (a === "cancel") { if (ride) post(Object.assign({}, ride, { status: "cancelled" })); status = "idle"; dest = null; quote = null; document.getElementById("destInp").value = ""; syncPins(); render(); }
    else if (a === "toggle") { online = !online; render(); }
    else if (a === "accept" && ride) post(Object.assign({}, ride, { status: "accepted", dId: myId }));
    else if (a === "start" && ride) { const v = (document.getElementById("dPin").value || "").trim(); if (v === String(ride.pin)) post(Object.assign({}, ride, { status: "started" })); else notifyBoth("⚠️", "PIN incorrecto", "Verifica el PIN de 4 dígitos con el pasajero"); }
    else if (a === "done" && ride) { earn += Number(ride.price || 0); try { localStorage.setItem("ruta_earn_v28", String(earn)); } catch (e) {} post(Object.assign({}, ride, { status: "completed" })); }
    else if (a === "pchat") sendChatInput("pChat");
    else if (a === "dchat") sendChatInput("dChat");
  });
})();
