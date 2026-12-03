(function () {
  const S = window.RutaSync, A = window.RutaAdminUI;
  const esc = (s) => String(s || "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  const loadJson = (k, fb) => { try { const r = localStorage.getItem(k); return r ? JSON.parse(r) : fb; } catch (e) { return fb; } };
  const saveJson = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };

  let savedUsers = loadJson("ruta_v29_users", []), user = loadJson("ruta_v29_active_user", null), drivers = loadJson("ruta_v30_drv_registry", {});
  let adminProof = null; try { adminProof = sessionStorage.getItem("ruta_v30_admin"); } catch (e) {}
  let authTab = "passenger", authNav = "waze", authErr = "", showPw = false, showAddDrv = false;
  let online = true, origin = { lat: 19.0414, lng: -98.2063, label: "Detectando ubicación GPS…" }, dest = null, quote = null;
  let editingOrig = false, origHits = [], destQuery = "", destHits = [], searching = false;
  let rides = {}, ignoredIds = [], debTm = null, map = null, oMk = null, dMk = null, pOut = null, pInn = null;

  const todayKey = new Date().toISOString().slice(0, 10);
  const getEarn = () => user ? Number(loadJson("ruta_v29_earn_" + user.id + "_" + todayKey, 0)) : 0;
  const addEarn = (amt) => { if (!user) return; const k = "ruta_v29_earn_" + user.id + "_" + todayKey; saveJson(k, getEarn() + amt); };
  const isApprovedDrv = () => Boolean(user && user.role === "driver" && user.approvalStatus === "approved");

  document.getElementById("toastCloseBtn").onclick = () => document.getElementById("toastBox").classList.add("hidden");

  const myPassRide = () => user && user.role === "passenger" ? Object.values(rides).filter((r) => r.passengerId === user.id && ["searching", "accepted", "arrived", "started"].indexOf(r.status) !== -1).sort((a, b) => b.updatedAt - a.updatedAt)[0] || null : null;
  const myDrvRide = () => isApprovedDrv() ? Object.values(rides).filter((r) => r.driverId === user.id && ["accepted", "arrived", "started"].indexOf(r.status) !== -1).sort((a, b) => b.updatedAt - a.updatedAt)[0] || null : null;
  const openRides = () => isApprovedDrv() ? Object.values(rides).filter((r) => r.status === "searching" && Date.now() - (r.updatedAt || 0) < 35 * 60 * 1000 && ignoredIds.indexOf(r.id) === -1).sort((a, b) => b.updatedAt - a.updatedAt) : [];

  function ensureMap() {
    if (map || !window.L) return;
    map = L.map("mapCanvas", { zoomControl: false, attributionControl: false }).setView([origin.lat, origin.lng], 15);
    L.tileLayer(`${S.TILE_HOST}/ArcGIS/rest/services/World_Street_Map/MapServer/tile/{z}/{y}/{x}`, { maxZoom: 19 }).addTo(map);
    map.on("click", async (e) => {
      if (!user || user.role !== "passenger" || myPassRide()) return;
      const lbl = await S.revGeo(e.latlng.lat, e.latlng.lng);
      dest = { lat: e.latlng.lat, lng: e.latlng.lng, label: lbl }; destQuery = lbl; destHits = [];
      await updateRoute(); render();
    });
    setTimeout(() => map && map.invalidateSize(), 80);
  }

  async function updateRoute() {
    if (!user || adminProof || (user.role === "driver" && !isApprovedDrv())) return;
    ensureMap(); if (!map) return;
    const shown = myPassRide() || myDrvRide() || openRides()[0] || null;
    const mO = shown ? { lat: shown.pickupLat, lng: shown.pickupLng } : origin;
    const mD = shown ? { lat: shown.destLat, lng: shown.destLng } : dest;
    if (oMk) map.removeLayer(oMk);
    oMk = L.marker([mO.lat, mO.lng], { icon: L.divIcon({ className: "", html: '<div class="pinOrig"></div>', iconSize: [20, 20], iconAnchor: [10, 10] }) }).addTo(map);
    if (!mD) { [dMk, pOut, pInn].forEach((x) => x && map.removeLayer(x)); dMk = pOut = pInn = null; quote = null; return; }
    if (dMk) map.removeLayer(dMk);
    dMk = L.marker([mD.lat, mD.lng], { icon: L.divIcon({ className: "", html: '<div class="pinDest"></div>', iconSize: [20, 20], iconAnchor: [10, 10] }) }).addTo(map);
    try {
      const rt = (await (await fetch(`${S.OS_HOST}/route/v1/driving/${mO.lng},${mO.lat};${mD.lng},${mD.lat}?overview=full&geometries=geojson`)).json()).routes[0];
      const km = rt.distance / 1000, pts = rt.geometry.coordinates.map((c) => [c[1], c[0]]);
      [pOut, pInn].forEach((x) => x && map.removeLayer(x));
      pOut = L.polyline(pts, { color: "#0f172a", weight: 6, opacity: 0.9 }).addTo(map);
      pInn = L.polyline(pts, { color: "#10b981", weight: 3, opacity: 1 }).addTo(map);
      map.fitBounds(pOut.getBounds(), { padding: [24, 24] });
      if (!shown) quote = { km: Number(km.toFixed(1)), min: Math.max(1, Math.round(rt.duration / 60)), mxn: Math.max(30, Math.round(km * 15)) };
    } catch (e) {
      const r = (d) => (d * Math.PI) / 180, x = Math.sin(r(mD.lat - mO.lat) / 2) ** 2 + Math.cos(r(mO.lat)) * Math.cos(r(mD.lat)) * Math.sin(r(mD.lng - mO.lng) / 2) ** 2, km = 6371 * 2 * Math.atan2(Math.sqrt(x), Math.sqrt(1 - x));
      if (!shown) quote = { km: Number(km.toFixed(1)), min: Math.max(2, Math.round(km * 2.5)), mxn: Math.max(30, Math.round(km * 15)) };
    }
  }

  function locateGps() {
    if ("Notification" in window && Notification.permission === "default") Notification.requestPermission().catch(() => {});
    if (!navigator.geolocation) return;
    navigator.geolocation.getCurrentPosition(async (p) => { origin = { lat: p.coords.latitude, lng: p.coords.longitude, label: await S.revGeo(p.coords.latitude, p.coords.longitude) }; if (map) map.setView([origin.lat, origin.lng], 15); await updateRoute(); render(); }, () => {}, { enableHighAccuracy: true, timeout: 7000, maximumAge: 30000 });
  }
  document.getElementById("gpsBtn").onclick = locateGps;
  document.getElementById("switchUserBtn").onclick = () => { user = null; adminProof = null; saveJson("ruta_v29_active_user", null); try { sessionStorage.removeItem("ruta_v30_admin"); } catch (e) {} render(); };

  function render() {
    document.getElementById("hdrName").textContent = adminProof ? "Administrador RUTA" : (user ? user.name : "RUTA Movilidad");
    document.getElementById("hdrSub").textContent = adminProof ? "Control y Aprobación de Conductores" : (user ? (user.role === "driver" ? (isApprovedDrv() ? "Conductor Aprobado · " + user.plates : "Conductor · En espera de aprobación") : "Pasajero · Tel. " + user.phone) : "Pasajeros · Conductores · Admin");
    const sw = document.getElementById("switchUserBtn");
    sw.className = (user || adminProof) ? "ghostBtn" : "ghostBtn hidden";
    sw.textContent = adminProof ? "Salir de Admin" : "Cambiar cuenta";

    const authEl = document.getElementById("authSection"), admEl = document.getElementById("adminSection"), pendEl = document.getElementById("pendingSection"), mainEl = document.getElementById("mainSection");
    [authEl, admEl, pendEl, mainEl].forEach((el) => el.classList.add("hidden"));

    if (adminProof) { admEl.classList.remove("hidden"); A.renderAdmin(admEl, drivers, Object.keys(rides).length, showAddDrv); return; }
    if (!user) {
      authEl.classList.remove("hidden");
      const savedHtml = authTab !== "admin" && savedUsers.length ? '<div style="margin-bottom:14px;"><span class="fieldLabel">Cuentas en este dispositivo</span><div style="display:grid;gap:6px;">' + savedUsers.map((u, idx) => { const rg = drivers[u.id], st = u.role === "driver" ? ((rg && rg.status) || u.approvalStatus || "pending") : null; return '<button type="button" class="suggestItem" data-act="pick-user" data-idx="' + idx + '" style="border:1px solid #cbd5e1;border-radius:12px;"><span>' + (u.role === "driver" ? "🚘" : "🙋") + '</span><div><b>' + esc(u.name) + ' · ' + (u.role === "driver" ? (st === "approved" ? "Conductor Aprobado ✅" : st === "rejected" ? "Suspendido 🚫" : "Pendiente ⏳") : "Pasajero") + '</b><small>Tel. ' + esc(u.phone) + (u.plates ? " · " + esc(u.vehicle) + " (" + esc(u.plates) + ")" : "") + '</small></div></button>'; }).join("") + '</div></div>' : '';
      authEl.innerHTML = '<div style="margin-bottom:12px;"><h2 style="font-size:18.5px;font-weight:900;">Acceso RUTA</h2><p style="font-size:12.5px;color:#64748b;margin-top:2px;">Pasajeros, conductores autorizados y administración.</p></div>' + savedHtml +
        '<div class="roleTabs" style="grid-template-columns:1fr 1fr 1fr;"><button type="button" data-act="tab-p" class="' + (authTab === "passenger" ? "roleTab active" : "roleTab") + '">🙋 Pasajero</button><button type="button" data-act="tab-d" class="' + (authTab === "driver" ? "roleTab active" : "roleTab") + '">🚘 Conductor</button><button type="button" data-act="tab-a" class="' + (authTab === "admin" ? "roleTab active" : "roleTab") + '">🛡️ Admin</button></div>' +
        (authTab === "admin"
          ? '<div style="display:grid;gap:10px;"><div><label class="fieldLabel">Contraseña maestra del Administrador</label><div style={{display:"flex"}}><div style="display:flex;gap:6px;"><input id="admPwInp" type="' + (showPw ? "text" : "password") + '" class="textInput" placeholder="Ingresa la contraseña maestra…" /><button type="button" data-act="toggle-pw" class="ghostBtn">' + (showPw ? "Ocultar" : "Ver") + '</button></div></div></div>' + (authErr ? '<div style="color:#dc2626;font-size:12.5px;font-weight:700;">' + esc(authErr) + '</div>' : '') + '<button type="button" data-act="adm-login" class="btnDark">Entrar al Panel de Administrador</button></div>'
          : '<div style="display:grid;gap:9px;"><div><label class="fieldLabel">Nombre completo</label><input id="regName" class="textInput" placeholder="' + (authTab === "driver" ? "Ej. Roberto Méndez" : "Ej. Ana López") + '" /></div><div><label class="fieldLabel">Teléfono celular (10 dígitos)</label><input id="regPhone" class="textInput" inputmode="tel" placeholder="Ej. 2221234567" /></div>' +
            (authTab === "driver" ? '<div style="display:grid;grid-template-columns:1.4fr 1fr;gap:8px;"><div><label class="fieldLabel">Vehículo y color</label><input id="regVeh" class="textInput" placeholder="Versa Blanco" /></div><div><label class="fieldLabel">Placas</label><input id="regPlt" class="textInput" placeholder="PUE-842-B" /></div></div><div><label class="fieldLabel">Mapa preferido</label><div class="navGrid"><button type="button" data-act="nav-waze" class="' + (authNav === "waze" ? "wazeBtn pref" : "wazeBtn") + '" style="cursor:pointer;">🟣 Waze</button><button type="button" data-act="nav-gmaps" class="' + (authNav === "gmaps" ? "gmapsBtn pref" : "gmapsBtn") + '" style="cursor:pointer;">🔵 Google Maps</button></div></div><div style="font-size:12px;color:#475569;background:#f8fafc;padding:8px 10px;border-radius:10px;border:1px solid #e2e8f0;">🔒 Tu solicitud será aprobada por el <b>Administrador</b> antes de aceptar pasajeros.</div>' : '') +
            (authErr ? '<div style="color:#dc2626;font-size:12.5px;font-weight:700;">' + esc(authErr) + '</div>' : '') + '<button type="button" data-act="reg-submit" class="btnPrimary">' + (authTab === "driver" ? "Enviar solicitud de Conductor" : "Ingresar como Pasajero") + '</button></div>');
      return;
    }

    if (user.role === "driver" && !isApprovedDrv()) { pendEl.classList.remove("hidden"); A.renderPending(pendEl, user); return; }

    mainEl.classList.remove("hidden");
    ensureMap(); setTimeout(() => map && map.invalidateSize(), 40);
    const wp = document.getElementById("workPanel"), pR = myPassRide(), dR = myDrvRide(), openList = openRides();
    document.getElementById("mapHint").className = user.role === "passenger" && !pR ? "mapHintChip" : "mapHintChip hidden";

    if (user.role === "passenger") {
      if (pR) {
        const st = pR.status === "searching" ? "📡 Buscando conductor disponible…" : (pR.status === "accepted" ? "🚘 Conductor en camino" : (pR.status === "arrived" ? "📍 ¡Tu conductor está afuera!" : "🛣️ En viaje a tu destino"));
        wp.innerHTML = '<div style="display:grid;gap:10px;"><div style="display:flex;justify-content:space-between;align-items:center;"><div><span style="font-size:11.5px;font-weight:800;color:#059669;text-transform:uppercase;">' + st + '</span><div style="font-size:15px;font-weight:800;margin-top:2px;">' + esc(pR.dest) + '</div></div><div style="background:#0f172a;color:#fff;padding:6px 12px;border-radius:12px;text-align:center;"><div style="font-size:9.5px;opacity:0.75;font-weight:800;">PIN</div><div style="font-size:17px;font-weight:900;">' + esc(pR.pin) + '</div></div></div>' +
          (pR.driverName ? '<div style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:12px;padding:10px 12px;display:flex;justify-content:space-between;align-items:center;"><div><b style="font-size:13.5px;">🚘 ' + esc(pR.driverName) + '</b><div style="font-size:12px;color:#475569;">' + esc(pR.vehicle) + ' · Placas <b>' + esc(pR.plates) + '</b></div></div>' + (pR.driverPhone ? '<a class="ghostBtn" style="text-decoration:none;" href="tel:' + esc(pR.driverPhone) + '">📞 Llamar</a>' : '') + '</div>' : '') +
          (pR.status !== "searching" ? '<div style="display:flex;gap:6px;"><input id="pChatInp" class="textInput" style="padding:9px 11px;font-size:13.5px;" placeholder="Mensaje al conductor…" /><button type="button" data-act="p-chat" class="ghostBtn">Enviar</button></div>' : '') +
          (pR.status !== "started" ? '<button type="button" data-act="p-cancel" class="ghostBtn" style="width:100%;padding:10px;">Cancelar solicitud</button>' : '') + '</div>';
        return;
      }
      wp.innerHTML = '<div style="display:grid;gap:11px;"><div style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:14px;padding:9px 11px;"><div style="display:flex;justify-content:space-between;align-items:center;"><span class="fieldLabel" style="margin-bottom:0;color:#059669;">● Punto de partida</span><div style="display:flex;gap:5px;"><button type="button" data-act="orig-gps" class="ghostBtn" style="padding:4px 8px;font-size:11px;">📍 GPS</button><button type="button" data-act="orig-edit" class="ghostBtn" style="padding:4px 8px;font-size:11px;">' + (editingOrig ? "Cerrar" : "Escribir") + '</button></div></div>' +
        (!editingOrig ? '<div style="font-size:13.5px;font-weight:700;margin-top:3px;">' + esc(origin.label) + '</div>' : '<div style="margin-top:6px;"><input id="origInp" class="textInput" placeholder="Calle y número de salida…" />' + (origHits.length ? '<div class="suggestList">' + origHits.map((h, i) => '<button type="button" class="suggestItem" data-act="pick-orig" data-idx="' + i + '"><span>📍</span><div><b>' + esc(h.name) + '</b><small>' + esc(h.sub) + '</small></div></button>').join("") + '</div>' : '') + '</div>') + '</div>' +
        '<div><label class="fieldLabel">¿A dónde vamos?</label><div class="destBox"><span>🔍</span><input id="destInp" class="destInput" value="' + esc(destQuery) + '" placeholder="Calle, número, colonia o lugar…" />' + (destQuery ? '<button type="button" data-act="clr-dest" class="ghostBtn" style="padding:4px 8px;">✕</button>' : '') + '<button type="button" data-act="search-now" class="ghostBtn" style="background:#0f172a;color:#fff;border-color:#0f172a;">Buscar</button></div>' +
        (searching ? '<div style="font-size:12px;color:#64748b;margin-top:5px;">Buscando direcciones…</div>' : '') +
        (destHits.length ? '<div class="suggestList">' + destHits.map((h, i) => '<button type="button" class="suggestItem" data-act="pick-dest" data-idx="' + i + '"><span>🏁</span><div><b>' + esc(h.name) + '</b><small>' + esc(h.sub) + '</small></div></button>').join("") + '</div>' : '') + '</div>' +
        (dest && quote ? '<div style="background:#f8fafc;border:1.5px solid #cbd5e1;border-radius:16px;padding:12px;"><div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;"><div><b style="font-size:15px;">🚕 RUTA Directo</b><div style="font-size:12px;color:#64748b;font-weight:600;">' + quote.km + ' km · ~' + quote.min + ' min · $15/km</div></div><strong style="font-size:20px;">$' + quote.mxn + ' MXN</strong></div><button type="button" data-act="req-ride" class="btnPrimary">Solicitar taxi · $' + quote.mxn + ' MXN</button></div>' : '') + '</div>';
      const di = document.getElementById("destInp");
      if (di) di.oninput = (ev) => { destQuery = ev.target.value; if (debTm) clearTimeout(debTm); if (destQuery.trim().length < 2) { destHits = []; return; } debTm = setTimeout(async () => { searching = true; destHits = await S.searchAddresses(destQuery, origin); searching = false; render(); const nd = document.getElementById("destInp"); if (nd) { nd.focus(); nd.setSelectionRange(destQuery.length, destQuery.length); } }, 340); };
      const oi = document.getElementById("origInp");
      if (oi) oi.oninput = async (ev) => { const v = ev.target.value; if (v.trim().length >= 2) { origHits = await S.searchAddresses(v, origin); render(); } };
      return;
    }

    const pref = user.navApp || "waze";
    const navBtns = (lat, lng) => '<div class="navGrid"><a class="' + (pref === "waze" ? "wazeBtn pref" : "wazeBtn") + '" href="' + S.wazeUrl(lat, lng) + '" target="_blank" rel="noreferrer">🟣 Ir con Waze</a><a class="' + (pref === "gmaps" ? "gmapsBtn pref" : "gmapsBtn") + '" href="' + S.gmapsUrl(lat, lng) + '" target="_blank" rel="noreferrer">🔵 Google Maps</a></div>';
    let dh = '<div class="driverHero"><div><div style="font-size:11px;font-weight:700;color:#94a3b8;text-transform:uppercase;">Ganancias hoy · ' + esc(user.plates) + '</div><div style="font-size:23px;font-weight:900;margin-top:2px;">$' + getEarn() + ' MXN</div></div><button type="button" data-act="d-online" style="padding:10px 14px;border-radius:11px;border:none;font-weight:800;font-size:13px;cursor:pointer;background:' + (online ? "#ef4444" : "#10b981") + ';color:#fff;">' + (online ? "Desconectarme" : "Conectarme") + '</button></div>' +
      '<div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:12px;gap:8px;"><span style="font-size:12px;font-weight:700;color:#475569;">Abrir rutas con:</span><div style="display:flex;gap:6px;"><button type="button" data-act="set-waze" class="ghostBtn" style="' + (pref === "waze" ? "background:#4f46e5;color:#fff;border-color:#4f46e5;" : "") + '">🟣 Waze</button><button type="button" data-act="set-gmaps" class="ghostBtn" style="' + (pref === "gmaps" ? "background:#2563eb;color:#fff;border-color:#2563eb;" : "") + '">🔵 Google Maps</button></div></div>';
    if (dR) {
      dh += '<div class="reqItem" style="margin-bottom:0;"><div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;"><b>🙋 ' + esc(dR.passengerName) + ' · $' + dR.price + ' MXN</b><a class="ghostBtn" style="text-decoration:none;" href="tel:' + esc(dR.passengerPhone) + '">📞 Llamar</a></div><div style="font-size:12.5px;color:#334155;margin-bottom:10px;"><div><b>Origen:</b> ' + esc(dR.pickup) + '</div><div><b>Destino:</b> ' + esc(dR.dest) + '</div></div>' +
        (dR.status === "accepted" ? '<div style="display:grid;gap:8px;">' + navBtns(dR.pickupLat, dR.pickupLng) + '<button type="button" data-act="d-arr" class="btnDark">📍 Ya llegué por el pasajero</button></div>' : '') +
        (dR.status === "arrived" ? '<div style="display:grid;gap:8px;">' + navBtns(dR.pickupLat, dR.pickupLng) + '<div style="display:flex;gap:7px;"><input id="dPinInp" class="textInput" maxlength="4" inputmode="numeric" placeholder="PIN 4 dígitos" /><button type="button" data-act="d-start" class="btnPrimary" style="width:auto;padding:0 16px;">Iniciar</button></div></div>' : '') +
        (dR.status === "started" ? '<div style="display:grid;gap:8px;">' + navBtns(dR.destLat, dR.destLng) + '<button type="button" data-act="d-done" class="btnPrimary">Finalizar y cobrar $' + dR.price + ' MXN</button></div>' : '') +
        '<div style="display:flex;gap:6px;margin-top:10px;"><input id="dChatInp" class="textInput" style="padding:9px 11px;font-size:13px;" placeholder="Mensaje al pasajero…" /><button type="button" data-act="d-chat" class="ghostBtn">Enviar</button></div></div>';
    } else if (!online) dh += '<div style="text-align:center;padding:14px 8px;color:#64748b;font-size:13.5px;font-weight:600;">Estás desconectado. Conéctate para recibir solicitudes.</div>';
    else if (!openList.length) dh += '<div style="text-align:center;padding:16px 8px;color:#475569;font-size:13.5px;font-weight:700;">🟢 En línea · Esperando solicitudes de pasajeros…</div>';
    else dh += '<span class="fieldLabel">Solicitudes disponibles (' + openList.length + ')</span>' + openList.map((r) => '<div class="reqItem"><div style="display:flex;justify-content:space-between;margin-bottom:4px;"><b style="font-size:14.5px;">🙋 ' + esc(r.passengerName) + '</b><strong style="font-size:15.5px;color:#059669;">$' + r.price + ' MXN · ' + r.km + ' km</strong></div><div style="font-size:12.5px;color:#334155;margin-bottom:10px;">📍 ' + esc(r.pickup) + ' → 🏁 ' + esc(r.dest) + '</div><div style="display:grid;grid-template-columns:1fr 2fr;gap:8px;"><button type="button" data-act="d-ign" data-id="' + r.id + '" class="ghostBtn">Ignorar</button><button type="button" data-act="d-acc" data-id="' + r.id + '" class="btnDark" style="height:40px;">Aceptar viaje</button></div></div>').join("");
    wp.innerHTML = dh;
  }

  document.addEventListener("click", async (ev) => {
    const b = ev.target.closest("button[data-act]"); if (!b) return;
    const a = b.getAttribute("data-act");
    if (a === "tab-p") { authTab = "passenger"; authErr = ""; render(); }
    else if (a === "tab-d") { authTab = "driver"; authErr = ""; render(); }
    else if (a === "tab-a") { authTab = "admin"; authErr = ""; render(); }
    else if (a === "toggle-pw") { showPw = !showPw; render(); }
    else if (a === "nav-waze") { authNav = "waze"; render(); }
    else if (a === "nav-gmaps") { authNav = "gmaps"; render(); }
    else if (a === "adm-login") {
      const pw = document.getElementById("admPwInp") ? document.getElementById("admPwInp").value : "";
      const pr = await S.unlockAdmin(pw);
      if (!pr) { authErr = "Contraseña maestra incorrecta."; render(); return; }
      adminProof = pr; authErr = ""; try { sessionStorage.setItem("ruta_v30_admin", pr); } catch (e) {} render();
    }
    else if (a === "adm-toggle-add") { showAddDrv = !showAddDrv; render(); }
    else if (a === "adm-create" && adminProof) {
      const nm = (document.getElementById("adName").value || "").trim(), ph = (document.getElementById("adPhone").value || "").replace(/\D/g, "").slice(-10);
      const vh = (document.getElementById("adVeh").value || "").trim(), pl = (document.getElementById("adPlt").value || "").trim().toUpperCase();
      if (nm.length < 2 || ph.length < 10 || !vh || !pl) return;
      const rec = { id: "drv_" + ph, name: nm, phone: ph, vehicle: vh, plates: pl, navApp: "waze", status: "approved", proof: adminProof, decidedAt: Date.now(), updatedAt: Date.now() };
      drivers[rec.id] = rec; saveJson("ruta_v30_drv_registry", drivers); S.postDrv(rec); showAddDrv = false; S.showToast("✅", "Conductor dado de alta", nm + " (" + pl + ")"); render();
    }
    else if ((a === "adm-app" || a === "adm-rej") && adminProof) {
      const d = drivers[b.getAttribute("data-id")]; if (!d) return;
      const st = a === "adm-app" ? "approved" : "rejected";
      const upd = Object.assign({}, d, { status: st, proof: adminProof, decidedAt: Date.now(), updatedAt: Date.now() });
      drivers[d.id] = upd; saveJson("ruta_v30_drv_registry", drivers); S.postDrv(upd);
      S.showToast(st === "approved" ? "✅" : "🚫", st === "approved" ? "Conductor aprobado: " + d.name : "Conductor bloqueado: " + d.name, d.vehicle + " (" + d.plates + ")"); render();
    }
    else if (a === "pick-user") {
      const u = savedUsers[Number(b.getAttribute("data-idx"))], rg = drivers[u.id];
      user = rg ? Object.assign({}, u, { approvalStatus: rg.status, approvalProof: rg.proof, decidedAt: rg.decidedAt }) : u;
      saveJson("ruta_v29_active_user", user); render(); locateGps();
    }
    else if (a === "reg-submit") {
      const nm = (document.getElementById("regName").value || "").trim(), ph = (document.getElementById("regPhone").value || "").replace(/\D/g, "").slice(-10);
      const vh = document.getElementById("regVeh") ? document.getElementById("regVeh").value.trim() : "", pl = document.getElementById("regPlt") ? document.getElementById("regPlt").value.trim().toUpperCase() : "";
      if (nm.length < 2) { authErr = "Escribe tu nombre completo."; render(); return; }
      if (ph.length < 10) { authErr = "Ingresa un celular válido de 10 dígitos."; render(); return; }
      if (authTab === "driver" && (!vh || !pl)) { authErr = "Ingresa vehículo y placas."; render(); return; }
      const id = (authTab === "driver" ? "drv_" : "pas_") + ph;
      if (authTab === "passenger") user = { id, role: "passenger", name: nm, phone: ph };
      else {
        const ex = drivers[id], st = ex && ex.status === "approved" ? "approved" : (ex && ex.status === "rejected" ? "rejected" : "pending");
        user = { id, role: "driver", name: nm, phone: ph, vehicle: vh, plates: pl, navApp: authNav, approvalStatus: st, approvalProof: ex && ex.proof, decidedAt: ex && ex.decidedAt };
        if (st === "pending") { const rec = { id, name: nm, phone: ph, vehicle: vh, plates: pl, navApp: authNav, status: "pending", updatedAt: Date.now() }; drivers[id] = rec; saveJson("ruta_v30_drv_registry", drivers); S.postDrv(rec); }
      }
      savedUsers = [user].concat(savedUsers.filter((x) => x.id !== user.id)).slice(0, 8);
      saveJson("ruta_v29_users", savedUsers); saveJson("ruta_v29_active_user", user); authErr = ""; render(); locateGps();
    }
    else if (a === "resend-drv" && user) { S.postDrv({ id: user.id, name: user.name, phone: user.phone, vehicle: user.vehicle, plates: user.plates, navApp: user.navApp || "waze", status: "pending", updatedAt: Date.now() }); S.showToast("📨", "Solicitud reenviada", "El administrador recibirá tu aviso"); }
    else if (a === "orig-gps") { editingOrig = false; locateGps(); }
    else if (a === "orig-edit") { editingOrig = !editingOrig; render(); }
    else if (a === "pick-orig") { const h = origHits[Number(b.getAttribute("data-idx"))]; origin = { lat: h.lat, lng: h.lng, label: h.name }; origHits = []; editingOrig = false; if (map) map.setView([h.lat, h.lng], 15); await updateRoute(); render(); }
    else if (a === "search-now") { const di = document.getElementById("destInp"); if (di) destQuery = di.value; searching = true; render(); destHits = await S.searchAddresses(destQuery, origin); searching = false; render(); }
    else if (a === "clr-dest") { destQuery = ""; dest = null; destHits = []; quote = null; await updateRoute(); render(); }
    else if (a === "pick-dest") { const h = destHits[Number(b.getAttribute("data-idx"))]; dest = { lat: h.lat, lng: h.lng, label: h.name }; destQuery = h.name; destHits = []; await updateRoute(); render(); }
    else if (a === "req-ride" && dest && quote) { const nr = { id: "r_" + Date.now() + "_" + Math.random().toString(36).slice(2, 6), status: "searching", pin: String(Math.floor(1000 + Math.random() * 9000)), passengerId: user.id, passengerName: user.name, passengerPhone: user.phone, pickup: origin.label, pickupLat: origin.lat, pickupLng: origin.lng, dest: dest.label, destLat: dest.lat, destLng: dest.lng, km: quote.km, min: quote.min, price: quote.mxn, msgs: [], updatedAt: Date.now() }; rides[nr.id] = nr; S.postRide(nr); render(); }
    else if (a === "p-cancel") { const pR = myPassRide(); if (pR) S.postRide(Object.assign({}, pR, { status: "cancelled", cancelledBy: "passenger" })); dest = null; destQuery = ""; render(); }
    else if (a === "p-chat") { const pR = myPassRide(), inp = document.getElementById("pChatInp"); if (pR && inp && inp.value.trim()) { const msgs = (pR.msgs || []).concat([{ id: "m" + Date.now(), role: "passenger", name: user.name, text: inp.value.trim() }]); inp.value = ""; S.postRide(Object.assign({}, pR, { msgs })); } }
    else if (a === "d-online") { online = !online; render(); }
    else if (a === "set-waze" || a === "set-gmaps") { user.navApp = a === "set-waze" ? "waze" : "gmaps"; saveJson("ruta_v29_active_user", user); render(); }
    else if (a === "d-ign") { ignoredIds.push(b.getAttribute("data-id")); render(); }
    else if (a === "d-acc") { const r = rides[b.getAttribute("data-id")]; if (r) S.postRide(Object.assign({}, r, { status: "accepted", driverId: user.id, driverName: user.name, driverPhone: user.phone, vehicle: user.vehicle, plates: user.plates })); }
    else if (a === "d-arr") { const dR = myDrvRide(); if (dR) S.postRide(Object.assign({}, dR, { status: "arrived" })); }
    else if (a === "d-start") { const dR = myDrvRide(), inp = document.getElementById("dPinInp"); if (dR && inp) { if (inp.value.trim() === dR.pin) S.postRide(Object.assign({}, dR, { status: "started" })); else S.showToast("⚠️", "PIN incorrecto", "Confirma el PIN con el pasajero"); } }
    else if (a === "d-done") { const dR = myDrvRide(); if (dR) { addEarn(dR.price); S.postRide(Object.assign({}, dR, { status: "completed" })); } }
    else if (a === "d-chat") { const dR = myDrvRide(), inp = document.getElementById("dChatInp"); if (dR && inp && inp.value.trim()) { const msgs = (dR.msgs || []).concat([{ id: "m" + Date.now(), role: "driver", name: user.name, text: inp.value.trim() }]); inp.value = ""; S.postRide(Object.assign({}, dR, { msgs })); } }
  });

  const seenEnvs = {}, seenStates = {}, seenDrvE = {}, seenDrvS = {};
  try { JSON.parse(sessionStorage.getItem("ruta_v30_seen") || "[]").forEach((k) => { seenStates[k] = true; }); } catch (e) {}
  const markS = (k) => { seenStates[k] = true; try { sessionStorage.setItem("ruta_v30_seen", JSON.stringify(Object.keys(seenStates).slice(-250))); } catch (e) {} };
  let lastTs = Math.floor(Date.now() / 1000) - 2400, lastDrvTs = Math.floor(Date.now() / 1000) - 43000;

  function onLine(ln, live) {
    if (!ln || !ln.trim()) return;
    try {
      const env = JSON.parse(ln); if (env.event && env.event !== "message") return;
      if (env.id) { if (seenEnvs[env.id]) return; seenEnvs[env.id] = true; }
      if (typeof env.time === "number" && env.time > lastTs) lastTs = env.time;
      const r = typeof env.message === "string" ? JSON.parse(env.message) : env;
      if (!r || !r.id || !r.status) return;
      const mc = Array.isArray(r.msgs) ? r.msgs.length : 0, sk = r.id + ":" + r.status + ":" + mc;
      if (!rides[r.id] || (r.updatedAt || 0) >= (rides[r.id].updatedAt || 0)) rides[r.id] = r;
      updateRoute(); render();
      if (!live || seenStates[sk]) { markS(sk); return; }
      const hadSame = Object.keys(seenStates).some((k) => k.indexOf(r.id + ":" + r.status + ":") === 0);
      markS(sk);
      if (!user) return;
      if (hadSame && mc > 0) {
        const lm = r.msgs[mc - 1];
        if (user.role === "passenger" && r.passengerId === user.id && lm.role === "driver") S.showToast("💬", r.driverName || "Conductor", lm.text);
        else if (isApprovedDrv() && r.driverId === user.id && lm.role === "passenger") S.showToast("💬", r.passengerName, lm.text);
        return;
      }
      if (user.role === "passenger" && r.passengerId === user.id) {
        if (r.status === "accepted") S.showToast("🚘", (r.driverName || "Conductor") + " aceptó tu viaje", (r.vehicle || "Unidad") + " (" + (r.plates || "RUTA") + ") · PIN " + r.pin);
        else if (r.status === "arrived") S.showToast("📍", "Tu conductor ya llegó", "Muestra tu PIN: " + r.pin);
        else if (r.status === "started") S.showToast("🛣️", "Viaje iniciado", "Rumbo a " + r.dest);
        else if (r.status === "completed") S.showToast("🏁", "¡Llegaste a tu destino!", "Total: $" + r.price + " MXN");
        else if (r.status === "cancelled" && r.cancelledBy === "driver") S.showToast("⚠️", "El conductor canceló", "Puedes pedir otra unidad");
      } else if (isApprovedDrv() && online) {
        if (r.status === "searching") S.showToast("🚕", "Nueva solicitud · $" + r.price + " MXN", r.passengerName + ": " + r.pickup + " → " + r.dest);
        else if (r.driverId === user.id && r.status === "cancelled" && r.cancelledBy === "passenger") S.showToast("⚠️", "Solicitud cancelada", r.passengerName + " canceló el viaje");
      }
    } catch (e) {}
  }

  async function onDrvLine(ln, live) {
    if (!ln || !ln.trim()) return;
    try {
      const env = JSON.parse(ln); if (env.event && env.event !== "message") return;
      if (env.id) { if (seenDrvE[env.id]) return; seenDrvE[env.id] = true; }
      if (typeof env.time === "number" && env.time > lastDrvTs) lastDrvTs = env.time;
      const d = typeof env.message === "string" ? JSON.parse(env.message) : env;
      if (!d || !d.id || !d.status) return;
      if ((d.status === "approved" || d.status === "rejected") && !(await S.verifyProof(d.proof))) return;
      const cur = drivers[d.id];
      if (!cur || (d.decidedAt || 0) >= (cur.decidedAt || 0)) {
        if (!(cur && cur.status !== "pending" && d.status === "pending" && (cur.decidedAt || 0) > 0)) {
          drivers[d.id] = d; saveJson("ruta_v30_drv_registry", drivers);
          if (user && user.id === d.id && (user.approvalStatus !== d.status || user.decidedAt !== d.decidedAt)) {
            user = Object.assign({}, user, { approvalStatus: d.status, approvalProof: d.proof, decidedAt: d.decidedAt });
            saveJson("ruta_v29_active_user", user);
          }
          render();
        }
      }
      const sk = d.id + ":" + d.status + ":" + (d.decidedAt || 0);
      if (!live || seenDrvS[sk]) { seenDrvS[sk] = true; return; }
      seenDrvS[sk] = true;
      if (adminProof && d.status === "pending") S.showToast("🛡️", "Nueva solicitud de conductor", d.name + " · " + d.vehicle + " (" + d.plates + ")");
      else if (user && user.id === d.id) {
        if (d.status === "approved") S.showToast("✅", "¡Cuenta aprobada!", "El administrador autorizó tu acceso para aceptar viajes");
        else if (d.status === "rejected") S.showToast("🚫", "Acceso no autorizado", "El administrador pausó o rechazó tu cuenta");
      }
    } catch (e) {}
  }

  window.addEventListener("load", () => {
    render(); if (user) locateGps();
    fetch(S.LIVE + "/json?poll=1&since=40m").then((r) => r.text()).then((t) => t.split(String.fromCharCode(10)).forEach((ln) => onLine(ln, false))).catch(() => {});
    const es = new EventSource(S.LIVE + "/sse"); es.onmessage = (ev) => onLine(ev.data, true);
    fetch(S.DRV_LIVE + "/json?poll=1&since=all").then((r) => r.text()).then((t) => t.split(String.fromCharCode(10)).forEach((ln) => onDrvLine(ln, false))).catch(() => {});
    const esD = new EventSource(S.DRV_LIVE + "/sse"); esD.onmessage = (ev) => onDrvLine(ev.data, true);
    setInterval(() => {
      fetch(S.LIVE + "/json?poll=1&since=" + Math.max(0, lastTs - 1)).then((r) => r.text()).then((t) => t.split(String.fromCharCode(10)).forEach((ln) => onLine(ln, true))).catch(() => {});
      fetch(S.DRV_LIVE + "/json?poll=1&since=" + Math.max(0, lastDrvTs - 1)).then((r) => r.text()).then((t) => t.split(String.fromCharCode(10)).forEach((ln) => onDrvLine(ln, true))).catch(() => {});
    }, 8000);
  });
})();
