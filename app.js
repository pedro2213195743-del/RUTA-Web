(function () {
  const M = window.RutaMedia, S = window.RutaSync, A = window.RutaAdmin, V = window.RutaViews;
  const loadJson = (k, fb) => { try { const r = localStorage.getItem(k); return r ? JSON.parse(r) : fb; } catch (e) { return fb; } };
  const saveJson = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };

  const st = {
    savedUsers: loadJson("ruta_v29_users", []), user: loadJson("ruta_v29_active_user", null), drivers: loadJson("ruta_v30_drv_registry", {}),
    adminProof: null, editingDocs: false, authTab: "passenger", authNav: "waze", authErr: "", showPw: false, regBusy: false,
    draftName: "", draftPhone: "", draftVeh: "", draftPlt: "", draftSelfie: "", draftFront: "", draftBack: "", uploadSlot: "front",
    showAddDrv: false, expandedDrvId: null, online: true, acceptingId: null,
    origin: { lat: 19.0414, lng: -98.2063, label: "Detectando ubicación GPS…" }, dest: null, destBaseLabel: "", quote: null,
    editingOrig: false, origQuery: "", origCol: "", origNum: "", origHits: [], origLoading: false,
    destQuery: "", destCol: "", destNum: "", destHits: [], destLoading: false,
    rides: {}, ignoredIds: []
  };
  try { st.adminProof = sessionStorage.getItem("ruta_v30_admin"); } catch (e) {}
  let toastTm = null, debDest = null, debOrig = null, map = null, oMk = null, dMk = null, pOut = null, pInn = null;

  const todayKey = new Date().toISOString().slice(0, 10);
  const getEarn = () => st.user ? Number(loadJson("ruta_v29_earn_" + st.user.id + "_" + todayKey, 0)) : 0;
  const addEarn = (amt) => { if (!st.user) return; const k = "ruta_v29_earn_" + st.user.id + "_" + todayKey; saveJson(k, getEarn() + amt); };

  function hasValidDocs(u) {
    if (!u) return false;
    const d = M.loadLocalDocs(u.id), rg = st.drivers[u.id] || {};
    const okS = Boolean(d.selfie || u.selfieUrl || u.selfieThumb || rg.selfieUrl || rg.selfieThumb);
    if (u.role === "passenger") return okS;
    if ((rg.status || u.approvalStatus) === "approved") return okS;
    return okS && Boolean((d.idFront || u.idFrontUrl || rg.idFrontUrl) && (d.idBack || u.idBackUrl || rg.idBackUrl));
  }
  function hydrateDraft(u) {
    if (!u) return;
    const d = M.loadLocalDocs(u.id);
    st.authTab = u.role; st.draftName = u.name || ""; st.draftPhone = u.phone || ""; st.draftVeh = u.vehicle || ""; st.draftPlt = u.plates || ""; st.authNav = u.navApp || "waze";
    st.draftSelfie = d.selfie || ""; st.draftFront = d.idFront || ""; st.draftBack = d.idBack || "";
  }

  function showToast(ic, ti, bd) {
    document.getElementById("toastIc").textContent = ic; document.getElementById("toastTi").textContent = ti; document.getElementById("toastBd").textContent = bd;
    const box = document.getElementById("toastBox"); box.classList.remove("hidden");
    if (toastTm) clearTimeout(toastTm); toastTm = setTimeout(() => box.classList.add("hidden"), 4000);
    try { const C = window.AudioContext || window.webkitAudioContext; if (C) { const c = new C(), o = c.createOscillator(), g = c.createGain(); o.frequency.setValueAtTime(659.25, c.currentTime); o.frequency.setValueAtTime(880, c.currentTime + 0.12); g.gain.setValueAtTime(0.08, c.currentTime); g.gain.exponentialRampToValueAtTime(0.001, c.currentTime + 0.35); o.connect(g); g.connect(c.destination); o.start(); o.stop(c.currentTime + 0.37); } } catch (e) {}
    try { if (navigator.vibrate) navigator.vibrate([140, 70, 160]); } catch (e) {}
    try { if (window.RutaNative && window.RutaNative.notify) window.RutaNative.notify(ti, bd); } catch (e) {}
    try { if ("Notification" in window && Notification.permission === "granted") new Notification(ti, { body: bd }); } catch (e) {}
  }
  document.getElementById("toastCloseBtn").onclick = () => document.getElementById("toastBox").classList.add("hidden");

  const userReady = () => Boolean(st.user && !st.editingDocs && hasValidDocs(st.user));
  const isApprovedDrv = () => Boolean(userReady() && st.user.role === "driver" && st.user.approvalStatus === "approved");
  const myPassRide = () => userReady() && st.user.role === "passenger" ? Object.values(st.rides).filter((r) => r.passengerId === st.user.id && ["searching", "accepted", "arrived", "started"].indexOf(r.status) !== -1).sort((a, b) => b.updatedAt - a.updatedAt)[0] || null : null;
  const myDrvRide = () => isApprovedDrv() ? Object.values(st.rides).filter((r) => r.driverId === st.user.id && ["accepted", "arrived", "started"].indexOf(r.status) !== -1).sort((a, b) => b.updatedAt - a.updatedAt)[0] || null : null;
  const openRides = () => isApprovedDrv() ? Object.values(st.rides).filter((r) => r.status === "searching" && Date.now() - (r.updatedAt || 0) < 35 * 60 * 1000 && st.ignoredIds.indexOf(r.id) === -1).sort((a, b) => b.updatedAt - a.updatedAt) : [];

  function ensureMap() {
    if (map || !window.L) return;
    map = L.map("mapCanvas", { zoomControl: false, attributionControl: false }).setView([st.origin.lat, st.origin.lng], 15);
    L.tileLayer(S.TILE_URL, { maxZoom: 19 }).addTo(map);
    map.on("click", async (e) => {
      if (!userReady() || st.user.role !== "passenger" || myPassRide()) return;
      const lbl = await S.revGeo(e.latlng.lat, e.latlng.lng);
      st.destBaseLabel = lbl;
      const full = S.attachNumRef(lbl, st.destNum);
      st.dest = { lat: e.latlng.lat, lng: e.latlng.lng, label: full };
      st.destQuery = full; st.destHits = [];
      await updateRoute(); render();
    });
    setTimeout(() => map && map.invalidateSize(), 80);
  }

  async function updateRoute() {
    if (!userReady() || st.adminProof || (st.user.role === "driver" && !isApprovedDrv())) return;
    ensureMap(); if (!map) return;
    const shown = myPassRide() || myDrvRide() || openRides()[0] || null;
    const mO = shown ? { lat: shown.pickupLat, lng: shown.pickupLng } : st.origin, mD = shown ? { lat: shown.destLat, lng: shown.destLng } : st.dest;
    if (oMk) map.removeLayer(oMk);
    oMk = L.marker([mO.lat, mO.lng], { icon: L.divIcon({ className: "", html: '<div class="pinOrig"></div>', iconSize: [20, 20], iconAnchor: [10, 10] }) }).addTo(map);
    if (!mD) { [dMk, pOut, pInn].forEach((x) => x && map.removeLayer(x)); dMk = pOut = pInn = null; st.quote = null; return; }
    if (dMk) map.removeLayer(dMk);
    dMk = L.marker([mD.lat, mD.lng], { icon: L.divIcon({ className: "", html: '<div class="pinDest"></div>', iconSize: [20, 20], iconAnchor: [10, 10] }) }).addTo(map);
    const res = await S.calcOsrm(mO, mD);
    [pOut, pInn].forEach((x) => x && map.removeLayer(x));
    pOut = L.polyline(res.pts, { color: "#0f172a", weight: 6, opacity: 0.9 }).addTo(map);
    pInn = L.polyline(res.pts, { color: "#10b981", weight: 3, opacity: 1 }).addTo(map);
    map.fitBounds(pOut.getBounds(), { padding: [24, 24] });
    if (!shown) st.quote = { km: res.km, min: res.min, mxn: res.mxn };
  }

  function refreshDestSuggestDom() {
    const wrap = document.getElementById("destSuggestWrap");
    if (wrap) wrap.innerHTML = V.renderSuggestItemsHtml(st.destHits, "pick-dest", "🏁", st.destLoading);
  }
  function refreshOrigSuggestDom() {
    const wrap = document.getElementById("origSuggestWrap");
    if (wrap) wrap.innerHTML = V.renderSuggestItemsHtml(st.origHits, "pick-orig", "📍", st.origLoading);
  }

  function scheduleDestSearch(immediate) {
    if (debDest) clearTimeout(debDest);
    if (st.destQuery.trim().length < 2 && st.destCol.trim().length < 2) {
      st.destHits = []; st.destLoading = false; refreshDestSuggestDom(); return;
    }
    st.destLoading = true; refreshDestSuggestDom();
    debDest = setTimeout(async () => {
      st.destHits = await S.searchAddresses(st.destQuery, st.origin, st.destCol, st.destNum);
      st.destLoading = false; refreshDestSuggestDom();
    }, immediate ? 10 : 280);
  }

  function scheduleOrigSearch(immediate) {
    if (debOrig) clearTimeout(debOrig);
    if (st.origQuery.trim().length < 2 && st.origCol.trim().length < 2) {
      st.origHits = []; st.origLoading = false; refreshOrigSuggestDom(); return;
    }
    st.origLoading = true; refreshOrigSuggestDom();
    debOrig = setTimeout(async () => {
      st.origHits = await S.searchAddresses(st.origQuery, st.origin, st.origCol, st.origNum);
      st.origLoading = false; refreshOrigSuggestDom();
    }, immediate ? 10 : 280);
  }

  function locateGps() {
    if ("Notification" in window && Notification.permission === "default") Notification.requestPermission().catch(() => {});
    if (!navigator.geolocation) return;
    navigator.geolocation.getCurrentPosition(async (p) => { st.origin = { lat: p.coords.latitude, lng: p.coords.longitude, label: await S.revGeo(p.coords.latitude, p.coords.longitude) }; if (map) map.setView([st.origin.lat, st.origin.lng], 15); await updateRoute(); render(); }, () => {}, { enableHighAccuracy: true, timeout: 7000, maximumAge: 30000 });
  }
  document.getElementById("gpsBtn").onclick = locateGps;
  document.getElementById("switchUserBtn").onclick = () => { st.user = null; st.adminProof = null; st.editingDocs = false; st.draftSelfie = st.draftFront = st.draftBack = ""; saveJson("ruta_v29_active_user", null); try { sessionStorage.removeItem("ruta_v30_admin"); } catch (e) {} render(); };
  document.getElementById("hiddenIdInput").onchange = async (ev) => { const f = ev.target.files && ev.target.files[0]; if (f) { const d = await M.fileToDataUrl(f); if (st.uploadSlot === "front") st.draftFront = d; else st.draftBack = d; render(); } ev.target.value = ""; };

  function bindPassengerInputs() {
    const di = document.getElementById("destInp"), dc = document.getElementById("destColInp"), dn = document.getElementById("destNumInp");
    const oi = document.getElementById("origInp"), oc = document.getElementById("origColInp"), on = document.getElementById("origNumInp");
    if (di) {
      di.oninput = (ev) => { st.destQuery = ev.target.value; scheduleDestSearch(false); };
      di.onkeydown = (ev) => { if (ev.key === "Enter") { ev.preventDefault(); scheduleDestSearch(true); } };
    }
    if (dc) {
      dc.oninput = (ev) => { st.destCol = ev.target.value; scheduleDestSearch(false); };
      dc.onkeydown = (ev) => { if (ev.key === "Enter") { ev.preventDefault(); scheduleDestSearch(true); } };
    }
    if (dn) {
      dn.oninput = (ev) => {
        st.destNum = ev.target.value;
        if (st.dest) {
          const updated = S.attachNumRef(st.destBaseLabel || st.dest.label, st.destNum);
          st.dest.label = updated;
          const prevEl = document.getElementById("destPreviewLbl");
          if (prevEl) prevEl.textContent = updated;
        } else if (st.destQuery.trim().length >= 2) {
          scheduleDestSearch(false);
        }
      };
    }
    if (oi) {
      oi.oninput = (ev) => { st.origQuery = ev.target.value; scheduleOrigSearch(false); };
      oi.onkeydown = (ev) => { if (ev.key === "Enter") { ev.preventDefault(); scheduleOrigSearch(true); } };
    }
    if (oc) {
      oc.oninput = (ev) => { st.origCol = ev.target.value; scheduleOrigSearch(false); };
      oc.onkeydown = (ev) => { if (ev.key === "Enter") { ev.preventDefault(); scheduleOrigSearch(true); } };
    }
    if (on) {
      on.oninput = (ev) => { st.origNum = ev.target.value; if (st.origQuery.trim().length >= 2) scheduleOrigSearch(false); };
    }
  }

  function render() {
    document.getElementById("hdrAvatarWrap").innerHTML = (st.user && !st.adminProof) ? M.avatarHtml(st.user.id, st.user.selfieUrl, st.user.selfieThumb, st.user.name, 38, true) : '<div class="brandLogo">R</div>';
    document.getElementById("hdrName").textContent = st.adminProof ? "Administrador RUTA" : (st.user ? st.user.name : "RUTA Movilidad");
    document.getElementById("hdrSub").textContent = st.adminProof ? "Validación de Conductores e IDs" : (st.user ? (st.user.role === "driver" ? (isApprovedDrv() ? "Conductor Verificado · " + st.user.plates : "Conductor · Validación pendiente") : "Pasajero Verificado · " + st.user.phone) : "Pasajeros · Conductores · Admin");
    document.getElementById("switchUserBtn").className = (st.user || st.adminProof) ? "ghostBtn" : "ghostBtn hidden";
    document.getElementById("switchUserBtn").textContent = st.adminProof ? "Salir de Admin" : "Cambiar modo";
    const apkBanner = document.getElementById("apkPromoBanner");
    if (apkBanner) apkBanner.className = window.RutaNative ? "apkBottomBar hidden" : "apkBottomBar";

    const authEl = document.getElementById("authSection"), admEl = document.getElementById("adminSection"), pendEl = document.getElementById("pendingSection"), mainEl = document.getElementById("mainSection");
    [authEl, admEl, pendEl, mainEl].forEach((el) => el.classList.add("hidden"));
    if (st.adminProof) { admEl.classList.remove("hidden"); A.renderAdmin(admEl, st.drivers, Object.keys(st.rides).length, st.showAddDrv, st.expandedDrvId); return; }
    if (!userReady()) { authEl.classList.remove("hidden"); authEl.innerHTML = V.renderAuthHtml(st); return; }
    if (st.user.role === "driver" && !isApprovedDrv()) { pendEl.classList.remove("hidden"); A.renderPendingDriver(pendEl, st.user); return; }

    mainEl.classList.remove("hidden"); ensureMap(); setTimeout(() => map && map.invalidateSize(), 40);
    const wp = document.getElementById("workPanel"), pR = myPassRide(), dR = myDrvRide();
    document.getElementById("mapHint").className = st.user.role === "passenger" && !pR ? "mapHintChip" : "mapHintChip hidden";
    if (st.user.role === "passenger") {
      wp.innerHTML = V.renderPassengerHtml(st, pR);
      bindPassengerInputs();
    } else wp.innerHTML = V.renderDriverHtml(st, dR, openRides(), getEarn());
  }

  document.addEventListener("click", async (ev) => {
    const zEl = ev.target.closest("[data-zoom]"); if (zEl) { M.openZoom(zEl.getAttribute("data-zoom"), zEl.getAttribute("data-ztitle")); return; }
    const b = ev.target.closest("button[data-act]"); if (!b) return;
    const a = b.getAttribute("data-act");
    ["regName", "regPhone", "regVeh", "regPlt"].forEach((id, idx) => { const el = document.getElementById(id); if (el) st[["draftName", "draftPhone", "draftVeh", "draftPlt"][idx]] = el.value; });

    if (a === "tab-p" || a === "tab-d" || a === "tab-a") { st.authTab = a === "tab-p" ? "passenger" : (a === "tab-d" ? "driver" : "admin"); st.authErr = ""; render(); }
    else if (a === "toggle-pw") { st.showPw = !st.showPw; render(); }
    else if (a === "nav-waze" || a === "nav-gmaps") { st.authNav = a === "nav-waze" ? "waze" : "gmaps"; render(); }
    else if (a === "cam-selfie") M.openLiveCamera("selfie", "Selfie en vivo de verificación", (img) => { st.draftSelfie = img; render(); });
    else if (a === "cam-id") { const sl = b.getAttribute("data-slot"); M.openLiveCamera("id", sl === "front" ? "Identificación Oficial · Frente" : "Identificación Oficial · Reverso", (img) => { if (sl === "front") st.draftFront = img; else st.draftBack = img; render(); }); }
    else if (a === "up-id") { st.uploadSlot = b.getAttribute("data-slot"); document.getElementById("hiddenIdInput").click(); }
    else if (a === "adm-login") {
      const pr = await S.unlockAdmin((document.getElementById("admPwInp") || {}).value || "");
      if (!pr) { st.authErr = "Contraseña maestra incorrecta."; render(); return; }
      st.adminProof = pr; st.authErr = ""; try { sessionStorage.setItem("ruta_v30_admin", pr); } catch (e) {} render();
    }
    else if (a === "adm-toggle-add") { st.showAddDrv = !st.showAddDrv; render(); }
    else if (a === "adm-docs") { const id = b.getAttribute("data-id"); st.expandedDrvId = st.expandedDrvId === id ? null : id; render(); }
    else if (a === "adm-create" && st.adminProof) {
      const nm = (document.getElementById("adName").value || "").trim(), ph = (document.getElementById("adPhone").value || "").replace(/\D/g, "").slice(-10), vh = (document.getElementById("adVeh").value || "").trim(), pl = (document.getElementById("adPlt").value || "").trim().toUpperCase();
      if (nm.length < 2 || ph.length < 10 || !vh || !pl) return;
      const rec = { id: "drv_" + ph, name: nm, phone: ph, vehicle: vh, plates: pl, navApp: "waze", status: "approved", proof: st.adminProof, decidedAt: Date.now(), updatedAt: Date.now() };
      st.drivers[rec.id] = rec; saveJson("ruta_v30_drv_registry", st.drivers); S.postDriverRecord(rec); st.showAddDrv = false; showToast("✅", "Conductor pre-autorizado", nm + " (" + pl + ")"); render();
    }
    else if ((a === "adm-app" || a === "adm-rej") && st.adminProof) {
      const d = st.drivers[b.getAttribute("data-id")]; if (!d) return;
      const nextSt = a === "adm-app" ? "approved" : "rejected", upd = Object.assign({}, d, { status: nextSt, isResubmit: false, proof: st.adminProof, decidedAt: Date.now(), updatedAt: Date.now() });
      st.drivers[d.id] = upd; saveJson("ruta_v30_drv_registry", st.drivers); S.postDriverRecord(upd);
      showToast(nextSt === "approved" ? "✅" : "🚫", nextSt === "approved" ? "Conductor aprobado: " + d.name : "Conductor no autorizado: " + d.name, d.vehicle + " (" + d.plates + ")"); render();
    }
    else if (a === "enter-pas") {
      const p = (st.savedUsers || []).find((u) => u.role === "passenger");
      if (p) { st.user = p; st.editingDocs = false; saveJson("ruta_v29_active_user", p); render(); locateGps(); }
    }
    else if (a === "enter-drv") {
      const raw = (st.savedUsers || []).find((u) => u.role === "driver");
      if (raw) { const rg = st.drivers[raw.id] || {}; st.user = Object.assign({}, raw, { approvalStatus: rg.status || raw.approvalStatus || "pending", approvalProof: rg.proof || raw.approvalProof, decidedAt: rg.decidedAt || raw.decidedAt, selfieUrl: rg.selfieUrl || raw.selfieUrl, selfieThumb: rg.selfieThumb || raw.selfieThumb, idFrontUrl: rg.idFrontUrl || raw.idFrontUrl, idBackUrl: rg.idBackUrl || raw.idBackUrl }); st.editingDocs = false; saveJson("ruta_v29_active_user", st.user); render(); locateGps(); }
    }
    else if (a === "quick-selfie-pas" || a === "quick-selfie-drv") {
      const role = a === "quick-selfie-pas" ? "passenger" : "driver";
      const target = (st.savedUsers || []).find((u) => u.role === role);
      if (target) M.openLiveCamera("selfie", "Selfie en vivo de verificación", async (img) => {
        st.regBusy = true; render();
        const thumb = await M.makeMicroThumb(img), sUrl = await M.uploadMedia(img, target.id + "_selfie");
        const prev = M.loadLocalDocs(target.id);
        M.saveLocalDocs(target.id, Object.assign({}, prev, { selfie: img, selfieUrl: sUrl, selfieThumb: thumb, uploadedAt: Date.now() }));
        const rg = st.drivers[target.id] || {};
        st.user = Object.assign({}, target, role === "driver" ? { approvalStatus: rg.status || target.approvalStatus || "pending", approvalProof: rg.proof || target.approvalProof, decidedAt: rg.decidedAt || target.decidedAt } : {}, { selfieUrl: sUrl, selfieThumb: thumb });
        st.savedUsers = [st.user].concat(st.savedUsers.filter((x) => x.id !== st.user.id)).slice(0, 8);
        st.regBusy = false; st.editingDocs = false;
        saveJson("ruta_v29_users", st.savedUsers); saveJson("ruta_v29_active_user", st.user); render(); locateGps();
      });
    }
    else if (a === "reg-submit") {
      const nm = st.draftName.trim(), ph = st.draftPhone.replace(/\D/g, "").slice(-10), vh = st.draftVeh.trim(), pl = st.draftPlt.trim().toUpperCase();
      if (nm.length < 2 || ph.length < 10) { st.authErr = "Ingresa tu nombre completo y celular de 10 dígitos."; render(); return; }
      if (!st.draftSelfie) { st.authErr = "Es obligatorio tomarte una fotografía selfie en vivo (no galería)."; render(); return; }
      if (st.authTab === "driver" && (!vh || !pl || !st.draftFront || !st.draftBack)) { st.authErr = "Completa vehículo, placas e identificación oficial por ambos lados."; render(); return; }
      st.regBusy = true; st.authErr = ""; render();
      const id = (st.authTab === "driver" ? "drv_" : "pas_") + ph, thumb = await M.makeMicroThumb(st.draftSelfie);
      if (st.authTab === "passenger") {
        const sUrl = await M.uploadMedia(st.draftSelfie, id + "_selfie");
        M.saveLocalDocs(id, { selfie: st.draftSelfie, selfieUrl: sUrl, selfieThumb: thumb, uploadedAt: Date.now() });
        st.user = { id: id, role: "passenger", name: nm, phone: ph, selfieUrl: sUrl, selfieThumb: thumb };
      } else {
        const res = await Promise.all([M.uploadMedia(st.draftSelfie, id + "_selfie"), M.uploadMedia(st.draftFront, id + "_ine_frente"), M.uploadMedia(st.draftBack, id + "_ine_reverso")]);
        M.saveLocalDocs(id, { selfie: st.draftSelfie, selfieUrl: res[0], selfieThumb: thumb, idFront: st.draftFront, idFrontUrl: res[1], idBack: st.draftBack, idBackUrl: res[2], uploadedAt: Date.now() });
        const ex = st.drivers[id], keepApp = ex && ex.status === "approved" && Boolean(ex.proof), nextSt = keepApp ? "approved" : "pending";
        const rec = { id: id, name: nm, phone: ph, vehicle: vh, plates: pl, navApp: st.authNav, status: nextSt, selfieUrl: res[0], selfieThumb: thumb, idFrontUrl: res[1], idBackUrl: res[2], isResubmit: Boolean(ex && ex.status === "rejected"), proof: keepApp ? ex.proof : undefined, decidedAt: keepApp ? ex.decidedAt : undefined, updatedAt: Date.now() };
        st.drivers[id] = rec; saveJson("ruta_v30_drv_registry", st.drivers); await S.postDriverRecord(rec);
        st.user = { id: id, role: "driver", name: nm, phone: ph, vehicle: vh, plates: pl, navApp: st.authNav, approvalStatus: nextSt, approvalProof: rec.proof, decidedAt: rec.decidedAt, selfieUrl: res[0], selfieThumb: thumb, idFrontUrl: res[1], idBackUrl: res[2] };
      }
      st.regBusy = false; st.editingDocs = false;
      st.savedUsers = [st.user].concat(st.savedUsers.filter((x) => x.id !== st.user.id)).slice(0, 8);
      saveJson("ruta_v29_users", st.savedUsers); saveJson("ruta_v29_active_user", st.user); render(); locateGps();
    }
    else if (a === "edit-docs" && st.user) { st.editingDocs = true; hydrateDraft(st.user); render(); }
    else if (a === "resend-drv" && st.user) {
      const loc = M.loadLocalDocs(st.user.id), res = await Promise.all([loc.selfie ? M.uploadMedia(loc.selfie, st.user.id + "_selfie") : Promise.resolve(st.user.selfieUrl || ""), loc.idFront ? M.uploadMedia(loc.idFront, st.user.id + "_ine_frente") : Promise.resolve(st.user.idFrontUrl || ""), loc.idBack ? M.uploadMedia(loc.idBack, st.user.id + "_ine_reverso") : Promise.resolve(st.user.idBackUrl || "")]);
      await S.postDriverRecord({ id: st.user.id, name: st.user.name, phone: st.user.phone, vehicle: st.user.vehicle, plates: st.user.plates, navApp: st.user.navApp || "waze", status: "pending", selfieUrl: res[0], selfieThumb: loc.selfieThumb || st.user.selfieThumb, idFrontUrl: res[1], idBackUrl: res[2], updatedAt: Date.now() });
      showToast("📨", "Documentos reenviados", "El administrador recibirá tu selfie e identificación");
    }
    else if (a === "orig-gps") { st.editingOrig = false; locateGps(); }
    else if (a === "orig-edit") { st.editingOrig = !st.editingOrig; render(); }
    else if (a === "orig-search-now") {
      const oi = document.getElementById("origInp"), oc = document.getElementById("origColInp"), on = document.getElementById("origNumInp");
      if (oi) st.origQuery = oi.value; if (oc) st.origCol = oc.value; if (on) st.origNum = on.value;
      scheduleOrigSearch(true);
    }
    else if (a === "pick-orig") {
      const h = st.origHits[Number(b.getAttribute("data-idx"))];
      if (!h) return;
      const lbl = S.attachNumRef(h.fullLabel || h.name, st.origNum);
      st.origin = { lat: h.lat, lng: h.lng, label: lbl };
      st.editingOrig = false; st.origHits = [];
      if (map) map.setView([h.lat, h.lng], 16);
      await updateRoute(); render();
    }
    else if (a === "search-now") {
      const di = document.getElementById("destInp"), dc = document.getElementById("destColInp"), dn = document.getElementById("destNumInp");
      if (di) st.destQuery = di.value; if (dc) st.destCol = dc.value; if (dn) st.destNum = dn.value;
      scheduleDestSearch(true);
    }
    else if (a === "clr-dest") {
      st.destQuery = ""; st.destCol = ""; st.destNum = ""; st.destBaseLabel = ""; st.dest = null; st.destHits = []; st.quote = null;
      await updateRoute(); render();
    }
    else if (a === "pick-dest") {
      const h = st.destHits[Number(b.getAttribute("data-idx"))];
      if (!h) return;
      const base = h.fullLabel || h.name;
      const full = S.attachNumRef(base, st.destNum);
      st.destBaseLabel = base;
      st.dest = { lat: h.lat, lng: h.lng, label: full };
      st.destQuery = full;
      if (h.colonia && !st.destCol) st.destCol = h.colonia;
      st.destHits = [];
      await updateRoute(); render();
    }
    else if (a === "req-ride" && st.dest && st.quote) {
      const finalDest = S.attachNumRef(st.destBaseLabel || st.dest.label, st.destNum);
      const loc = M.loadLocalDocs(st.user.id), pUrl = loc.selfie ? await M.uploadMedia(loc.selfie, st.user.id + "_selfie") : (st.user.selfieUrl || "");
      const nr = { id: "r_" + Date.now() + "_" + Math.random().toString(36).slice(2, 6), status: "searching", pin: String(Math.floor(1000 + Math.random() * 9000)), passengerId: st.user.id, passengerName: st.user.name, passengerPhone: st.user.phone, passengerPhoto: pUrl || st.user.selfieUrl, passengerThumb: loc.selfieThumb || st.user.selfieThumb, pickup: st.origin.label, pickupLat: st.origin.lat, pickupLng: st.origin.lng, dest: finalDest, destLat: st.dest.lat, destLng: st.dest.lng, km: st.quote.km, min: st.quote.min, price: st.quote.mxn, msgs: [], updatedAt: Date.now() };
      st.rides[nr.id] = nr; S.postRide(nr); render();
    }
    else if (a === "p-cancel") { const pR = myPassRide(); if (pR) S.postRide(Object.assign({}, pR, { status: "cancelled", cancelledBy: "passenger" })); st.dest = null; st.destQuery = ""; st.destCol = ""; st.destNum = ""; st.destBaseLabel = ""; render(); }
    else if (a === "p-chat") { const pR = myPassRide(), inp = document.getElementById("pChatInp"); if (pR && inp && inp.value.trim()) { S.postRide(Object.assign({}, pR, { msgs: (pR.msgs || []).concat([{ id: "m" + Date.now(), role: "passenger", name: st.user.name, text: inp.value.trim() }]) })); inp.value = ""; } }
    else if (a === "d-online") { st.online = !st.online; render(); }
    else if (a === "d-waze" || a === "d-gmaps") { st.user = Object.assign({}, st.user, { navApp: a === "d-waze" ? "waze" : "gmaps" }); saveJson("ruta_v29_active_user", st.user); render(); }
    else if (a === "d-ign") { st.ignoredIds.push(b.getAttribute("data-id")); render(); }
    else if (a === "d-acc") {
      const r = st.rides[b.getAttribute("data-id")]; if (!r) return;
      st.acceptingId = r.id; render();
      const loc = M.loadLocalDocs(st.user.id), dUrl = loc.selfie ? await M.uploadMedia(loc.selfie, st.user.id + "_selfie") : (st.user.selfieUrl || "");
      await S.postRide(Object.assign({}, r, { status: "accepted", driverId: st.user.id, driverName: st.user.name, driverPhone: st.user.phone, driverPhoto: dUrl || st.user.selfieUrl, driverThumb: loc.selfieThumb || st.user.selfieThumb, vehicle: st.user.vehicle, plates: st.user.plates }));
      st.acceptingId = null; render();
    }
    else if (a === "d-arr") { const dR = myDrvRide(); if (dR) S.postRide(Object.assign({}, dR, { status: "arrived" })); }
    else if (a === "d-start") { const dR = myDrvRide(), pi = document.getElementById("pinInp"); if (dR && pi) { if (pi.value.trim() === dR.pin) S.postRide(Object.assign({}, dR, { status: "started" })); else showToast("⚠️", "PIN incorrecto", "Confirma el PIN de 4 dígitos con el pasajero"); } }
    else if (a === "d-fin") { const dR = myDrvRide(); if (dR) { addEarn(dR.price); S.postRide(Object.assign({}, dR, { status: "completed" })); } }
    else if (a === "d-chat") { const dR = myDrvRide(), inp = document.getElementById("dChatInp"); if (dR && inp && inp.value.trim()) { S.postRide(Object.assign({}, dR, { msgs: (dR.msgs || []).concat([{ id: "m" + Date.now(), role: "driver", name: st.user.name, text: inp.value.trim() }]) })); inp.value = ""; } }
  });

  const seenE = {}, seenS = {}, seenDrvE = {}, seenDrvS = {};
  let lastTs = Math.floor(Date.now() / 1000) - 2400, lastDrvTs = Math.floor(Date.now() / 1000) - 43000;
  try { JSON.parse(sessionStorage.getItem("ruta_v30_seen") || "[]").forEach((k) => { seenS[k] = true; }); } catch (e) {}
  const markS = (k) => { seenS[k] = true; try { sessionStorage.setItem("ruta_v30_seen", JSON.stringify(Object.keys(seenS).slice(-250))); } catch (e) {} };

  function onRideLine(ln, live) {
    if (!ln || !ln.trim()) return;
    try {
      const env = JSON.parse(ln); if (env.event && env.event !== "message") return;
      if (env.id) { if (seenE[env.id]) return; seenE[env.id] = true; }
      if (typeof env.time === "number" && env.time > lastTs) lastTs = env.time;
      const r = typeof env.message === "string" ? JSON.parse(env.message) : env;
      if (!r || !r.id || !r.status) return;
      if (!st.rides[r.id] || (r.updatedAt || 0) >= (st.rides[r.id].updatedAt || 0)) {
        st.rides[r.id] = r;
        const affectsMe = st.adminProof || isApprovedDrv() || (st.user && st.user.role === "passenger" && r.passengerId === st.user.id);
        if (affectsMe) { updateRoute(); render(); }
      }
      const mc = Array.isArray(r.msgs) ? r.msgs.length : 0, sk = r.id + ":" + r.status + ":" + mc;
      if (!live || seenS[sk]) { markS(sk); return; }
      const hadSame = Object.keys(seenS).some((k) => k.indexOf(r.id + ":" + r.status + ":") === 0);
      markS(sk); if (!userReady()) return;
      if (hadSame && mc > 0) {
        const lm = r.msgs[mc - 1];
        if (st.user.role === "passenger" && r.passengerId === st.user.id && lm.role === "driver") showToast("💬", r.driverName || "Conductor", lm.text);
        else if (isApprovedDrv() && r.driverId === st.user.id && lm.role === "passenger") showToast("💬", r.passengerName, lm.text);
        return;
      }
      if (st.user.role === "passenger" && r.passengerId === st.user.id) {
        if (r.status === "accepted") showToast("🚘", (r.driverName || "Conductor") + " aceptó tu viaje", (r.vehicle || "Unidad") + " (" + (r.plates || "RUTA") + ") · PIN " + r.pin);
        else if (r.status === "arrived") showToast("📍", "Tu conductor ya llegó", "Sal al punto de partida · PIN " + r.pin);
        else if (r.status === "started") showToast("🛣️", "Viaje iniciado", "En ruta hacia " + r.dest);
        else if (r.status === "completed") showToast("🏁", "¡Llegaste a tu destino!", "Total: $" + r.price + " MXN");
      } else if (isApprovedDrv() && st.online && r.status === "searching") showToast("🚕", "Nueva solicitud · $" + r.price + " MXN", r.passengerName + ": " + r.pickup + " → " + r.dest);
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
      const cur = st.drivers[d.id], keepCur = cur && cur.status === "approved" && d.status === "pending" && !d.isResubmit;
      const merged = Object.assign({}, cur || {}, d, keepCur ? { status: cur.status, proof: cur.proof, decidedAt: cur.decidedAt } : {}, {
        selfieUrl: d.selfieUrl || (cur && cur.selfieUrl), selfieThumb: d.selfieThumb || (cur && cur.selfieThumb),
        idFrontUrl: d.idFrontUrl || (cur && cur.idFrontUrl), idBackUrl: d.idBackUrl || (cur && cur.idBackUrl)
      });
      st.drivers[d.id] = merged; saveJson("ruta_v30_drv_registry", st.drivers);
      let statusChanged = false;
      if (st.user && st.user.id === d.id && st.user.approvalStatus !== merged.status) {
        st.user = Object.assign({}, st.user, { approvalStatus: merged.status, approvalProof: merged.proof, decidedAt: merged.decidedAt });
        saveJson("ruta_v29_active_user", st.user);
        statusChanged = true;
      }
      const typing = document.activeElement && (document.activeElement.tagName === "INPUT" || document.activeElement.tagName === "TEXTAREA");
      if (st.adminProof || statusChanged || (!userReady() && !typing)) render();
      const sk = d.id + ":" + d.status + ":" + (d.decidedAt || 0) + ":" + (d.selfieUrl || "");
      if (!live || seenDrvS[sk]) { seenDrvS[sk] = true; return; }
      seenDrvS[sk] = true;
      if (st.adminProof && d.status === "pending") showToast("🪪", "Nueva solicitud con documentos", d.name + " · " + d.vehicle + " (" + d.plates + ")");
      else if (st.user && st.user.id === d.id && d.status === "approved") showToast("✅", "¡Documentos y cuenta aprobados!", "Ya puedes conectarte y aceptar pasajeros");
    } catch (e) {}
  }

  window.__onRutaNativeLocation = async (lat, lng) => { if (st.origin.label.indexOf("Detectando") === 0) { st.origin = { lat: lat, lng: lng, label: await S.revGeo(lat, lng) }; if (map) map.setView([lat, lng], 15); await updateRoute(); render(); } };
  window.addEventListener("load", () => {
    render(); locateGps();
    fetch(S.LIVE + "/json?poll=1&since=40m").then((r) => r.text()).then((t) => t.split(String.fromCharCode(10)).forEach((ln) => onRideLine(ln, false))).catch(() => {});
    fetch(S.DRV_LIVE + "/json?poll=1&since=all").then((r) => r.text()).then((t) => t.split(String.fromCharCode(10)).forEach((ln) => onDrvLine(ln, false))).catch(() => {});
    const esR = new EventSource(S.LIVE + "/sse"); esR.onmessage = (ev) => onRideLine(ev.data, true);
    const esD = new EventSource(S.DRV_LIVE + "/sse"); esD.onmessage = (ev) => onDrvLine(ev.data, true);
    setInterval(() => {
      fetch(S.LIVE + "/json?poll=1&since=" + Math.max(0, lastTs - 1)).then((r) => r.text()).then((t) => t.split(String.fromCharCode(10)).forEach((ln) => onRideLine(ln, true))).catch(() => {});
      fetch(S.DRV_LIVE + "/json?poll=1&since=" + Math.max(0, lastDrvTs - 1)).then((r) => r.text()).then((t) => t.split(String.fromCharCode(10)).forEach((ln) => onDrvLine(ln, true))).catch(() => {});
    }, 8000);
  });
})();;
  const loadJson = (k, fb) => { try { const r = localStorage.getItem(k); return r ? JSON.parse(r) : fb; } catch (e) { return fb; } };
  const saveJson = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };

  const st = {
    savedUsers: loadJson("ruta_v29_users", []), user: loadJson("ruta_v29_active_user", null), drivers: loadJson("ruta_v30_drv_registry", {}),
    adminProof: null, editingDocs: false, authTab: "passenger", authNav: "waze", authErr: "", showPw: false, regBusy: false,
    draftName: "", draftPhone: "", draftVeh: "", draftPlt: "", draftSelfie: "", draftFront: "", draftBack: "", uploadSlot: "front",
    showAddDrv: false, expandedDrvId: null, online: true, acceptingId: null,
    origin: { lat: 19.0414, lng: -98.2063, label: "Detectando ubicación GPS…" }, dest: null, quote: null,
    editingOrig: false, origQuery: "", origHits: [], destQuery: "", destHits: [], rides: {}, ignoredIds: []
  };
  try { st.adminProof = sessionStorage.getItem("ruta_v30_admin"); } catch (e) {}
  let toastTm = null, debTm = null, map = null, oMk = null, dMk = null, pOut = null, pInn = null;

  const todayKey = new Date().toISOString().slice(0, 10);
  const getEarn = () => st.user ? Number(loadJson("ruta_v29_earn_" + st.user.id + "_" + todayKey, 0)) : 0;
  const addEarn = (amt) => { if (!st.user) return; const k = "ruta_v29_earn_" + st.user.id + "_" + todayKey; saveJson(k, getEarn() + amt); };

  function hasValidDocs(u) {
    if (!u) return false;
    const d = M.loadLocalDocs(u.id), rg = st.drivers[u.id] || {};
    const okS = Boolean(d.selfie || u.selfieUrl || u.selfieThumb || rg.selfieUrl || rg.selfieThumb);
    if (u.role === "passenger") return okS;
    if ((rg.status || u.approvalStatus) === "approved") return okS;
    return okS && Boolean((d.idFront || u.idFrontUrl || rg.idFrontUrl) && (d.idBack || u.idBackUrl || rg.idBackUrl));
  }
  function hydrateDraft(u) {
    if (!u) return;
    const d = M.loadLocalDocs(u.id);
    st.authTab = u.role; st.draftName = u.name || ""; st.draftPhone = u.phone || ""; st.draftVeh = u.vehicle || ""; st.draftPlt = u.plates || ""; st.authNav = u.navApp || "waze";
    st.draftSelfie = d.selfie || ""; st.draftFront = d.idFront || ""; st.draftBack = d.idBack || "";
  }

  function showToast(ic, ti, bd) {
    document.getElementById("toastIc").textContent = ic; document.getElementById("toastTi").textContent = ti; document.getElementById("toastBd").textContent = bd;
    const box = document.getElementById("toastBox"); box.classList.remove("hidden");
    if (toastTm) clearTimeout(toastTm); toastTm = setTimeout(() => box.classList.add("hidden"), 4000);
    try { const C = window.AudioContext || window.webkitAudioContext; if (C) { const c = new C(), o = c.createOscillator(), g = c.createGain(); o.frequency.setValueAtTime(659.25, c.currentTime); o.frequency.setValueAtTime(880, c.currentTime + 0.12); g.gain.setValueAtTime(0.08, c.currentTime); g.gain.exponentialRampToValueAtTime(0.001, c.currentTime + 0.35); o.connect(g); g.connect(c.destination); o.start(); o.stop(c.currentTime + 0.37); } } catch (e) {}
    try { if (navigator.vibrate) navigator.vibrate([140, 70, 160]); } catch (e) {}
    try { if (window.RutaNative && window.RutaNative.notify) window.RutaNative.notify(ti, bd); } catch (e) {}
    try { if ("Notification" in window && Notification.permission === "granted") new Notification(ti, { body: bd }); } catch (e) {}
  }
  document.getElementById("toastCloseBtn").onclick = () => document.getElementById("toastBox").classList.add("hidden");

  const userReady = () => Boolean(st.user && !st.editingDocs && hasValidDocs(st.user));
  const isApprovedDrv = () => Boolean(userReady() && st.user.role === "driver" && st.user.approvalStatus === "approved");
  const myPassRide = () => userReady() && st.user.role === "passenger" ? Object.values(st.rides).filter((r) => r.passengerId === st.user.id && ["searching", "accepted", "arrived", "started"].indexOf(r.status) !== -1).sort((a, b) => b.updatedAt - a.updatedAt)[0] || null : null;
  const myDrvRide = () => isApprovedDrv() ? Object.values(st.rides).filter((r) => r.driverId === st.user.id && ["accepted", "arrived", "started"].indexOf(r.status) !== -1).sort((a, b) => b.updatedAt - a.updatedAt)[0] || null : null;
  const openRides = () => isApprovedDrv() ? Object.values(st.rides).filter((r) => r.status === "searching" && Date.now() - (r.updatedAt || 0) < 35 * 60 * 1000 && st.ignoredIds.indexOf(r.id) === -1).sort((a, b) => b.updatedAt - a.updatedAt) : [];

  function ensureMap() {
    if (map || !window.L) return;
    map = L.map("mapCanvas", { zoomControl: false, attributionControl: false }).setView([st.origin.lat, st.origin.lng], 15);
    L.tileLayer(S.TILE_URL, { maxZoom: 19 }).addTo(map);
    map.on("click", async (e) => {
      if (!userReady() || st.user.role !== "passenger" || myPassRide()) return;
      const lbl = await S.revGeo(e.latlng.lat, e.latlng.lng);
      st.dest = { lat: e.latlng.lat, lng: e.latlng.lng, label: lbl }; st.destQuery = lbl; st.destHits = [];
      await updateRoute(); render();
    });
    setTimeout(() => map && map.invalidateSize(), 80);
  }

  async function updateRoute() {
    if (!userReady() || st.adminProof || (st.user.role === "driver" && !isApprovedDrv())) return;
    ensureMap(); if (!map) return;
    const shown = myPassRide() || myDrvRide() || openRides()[0] || null;
    const mO = shown ? { lat: shown.pickupLat, lng: shown.pickupLng } : st.origin, mD = shown ? { lat: shown.destLat, lng: shown.destLng } : st.dest;
    if (oMk) map.removeLayer(oMk);
    oMk = L.marker([mO.lat, mO.lng], { icon: L.divIcon({ className: "", html: '<div class="pinOrig"></div>', iconSize: [20, 20], iconAnchor: [10, 10] }) }).addTo(map);
    if (!mD) { [dMk, pOut, pInn].forEach((x) => x && map.removeLayer(x)); dMk = pOut = pInn = null; st.quote = null; return; }
    if (dMk) map.removeLayer(dMk);
    dMk = L.marker([mD.lat, mD.lng], { icon: L.divIcon({ className: "", html: '<div class="pinDest"></div>', iconSize: [20, 20], iconAnchor: [10, 10] }) }).addTo(map);
    const res = await S.calcOsrm(mO, mD);
    [pOut, pInn].forEach((x) => x && map.removeLayer(x));
    pOut = L.polyline(res.pts, { color: "#0f172a", weight: 6, opacity: 0.9 }).addTo(map);
    pInn = L.polyline(res.pts, { color: "#10b981", weight: 3, opacity: 1 }).addTo(map);
    map.fitBounds(pOut.getBounds(), { padding: [24, 24] });
    if (!shown) st.quote = { km: res.km, min: res.min, mxn: res.mxn };
  }

  function locateGps() {
    if ("Notification" in window && Notification.permission === "default") Notification.requestPermission().catch(() => {});
    if (!navigator.geolocation) return;
    navigator.geolocation.getCurrentPosition(async (p) => { st.origin = { lat: p.coords.latitude, lng: p.coords.longitude, label: await S.revGeo(p.coords.latitude, p.coords.longitude) }; if (map) map.setView([st.origin.lat, st.origin.lng], 15); await updateRoute(); render(); }, () => {}, { enableHighAccuracy: true, timeout: 7000, maximumAge: 30000 });
  }
  document.getElementById("gpsBtn").onclick = locateGps;
  document.getElementById("switchUserBtn").onclick = () => { st.user = null; st.adminProof = null; st.editingDocs = false; st.draftSelfie = st.draftFront = st.draftBack = ""; saveJson("ruta_v29_active_user", null); try { sessionStorage.removeItem("ruta_v30_admin"); } catch (e) {} render(); };
  document.getElementById("hiddenIdInput").onchange = async (ev) => { const f = ev.target.files && ev.target.files[0]; if (f) { const d = await M.fileToDataUrl(f); if (st.uploadSlot === "front") st.draftFront = d; else st.draftBack = d; render(); } ev.target.value = ""; };

  function render() {
    document.getElementById("hdrAvatarWrap").innerHTML = (st.user && !st.adminProof) ? M.avatarHtml(st.user.id, st.user.selfieUrl, st.user.selfieThumb, st.user.name, 38, true) : '<div class="brandLogo">R</div>';
    document.getElementById("hdrName").textContent = st.adminProof ? "Administrador RUTA" : (st.user ? st.user.name : "RUTA Movilidad");
    document.getElementById("hdrSub").textContent = st.adminProof ? "Validación de Conductores e IDs" : (st.user ? (st.user.role === "driver" ? (isApprovedDrv() ? "Conductor Verificado · " + st.user.plates : "Conductor · Validación pendiente") : "Pasajero Verificado · " + st.user.phone) : "Pasajeros · Conductores · Admin");
    document.getElementById("switchUserBtn").className = (st.user || st.adminProof) ? "ghostBtn" : "ghostBtn hidden";
    document.getElementById("switchUserBtn").textContent = st.adminProof ? "Salir de Admin" : "Cambiar modo";
    const apkBanner = document.getElementById("apkPromoBanner");
    if (apkBanner) apkBanner.className = window.RutaNative ? "apkPromoBanner hidden" : "apkPromoBanner";

    const authEl = document.getElementById("authSection"), admEl = document.getElementById("adminSection"), pendEl = document.getElementById("pendingSection"), mainEl = document.getElementById("mainSection");
    [authEl, admEl, pendEl, mainEl].forEach((el) => el.classList.add("hidden"));
    if (st.adminProof) { admEl.classList.remove("hidden"); A.renderAdmin(admEl, st.drivers, Object.keys(st.rides).length, st.showAddDrv, st.expandedDrvId); return; }
    if (!userReady()) { authEl.classList.remove("hidden"); authEl.innerHTML = V.renderAuthHtml(st); return; }
    if (st.user.role === "driver" && !isApprovedDrv()) { pendEl.classList.remove("hidden"); A.renderPendingDriver(pendEl, st.user); return; }

    mainEl.classList.remove("hidden"); ensureMap(); setTimeout(() => map && map.invalidateSize(), 40);
    const wp = document.getElementById("workPanel"), pR = myPassRide(), dR = myDrvRide();
    document.getElementById("mapHint").className = st.user.role === "passenger" && !pR ? "mapHintChip" : "mapHintChip hidden";
    if (st.user.role === "passenger") {
      wp.innerHTML = V.renderPassengerHtml(st, pR);
      const di = document.getElementById("destInp"), oi = document.getElementById("origInp");
      if (di) di.oninput = (ev) => { st.destQuery = ev.target.value; if (debTm) clearTimeout(debTm); if (st.destQuery.trim().length < 2) { st.destHits = []; return; } debTm = setTimeout(async () => { st.destHits = await S.searchAddresses(st.destQuery, st.origin); render(); }, 340); };
      if (oi) oi.oninput = async (ev) => { st.origQuery = ev.target.value; st.origHits = st.origQuery.trim().length >= 2 ? await S.searchAddresses(st.origQuery, st.origin) : []; render(); };
    } else wp.innerHTML = V.renderDriverHtml(st, dR, openRides(), getEarn());
  }

  document.addEventListener("click", async (ev) => {
    const zEl = ev.target.closest("[data-zoom]"); if (zEl) { M.openZoom(zEl.getAttribute("data-zoom"), zEl.getAttribute("data-ztitle")); return; }
    const b = ev.target.closest("button[data-act]"); if (!b) return;
    const a = b.getAttribute("data-act");
    ["regName", "regPhone", "regVeh", "regPlt"].forEach((id, idx) => { const el = document.getElementById(id); if (el) st[["draftName", "draftPhone", "draftVeh", "draftPlt"][idx]] = el.value; });

    if (a === "tab-p" || a === "tab-d" || a === "tab-a") { st.authTab = a === "tab-p" ? "passenger" : (a === "tab-d" ? "driver" : "admin"); st.authErr = ""; render(); }
    else if (a === "toggle-pw") { st.showPw = !st.showPw; render(); }
    else if (a === "nav-waze" || a === "nav-gmaps") { st.authNav = a === "nav-waze" ? "waze" : "gmaps"; render(); }
    else if (a === "cam-selfie") M.openLiveCamera("selfie", "Selfie en vivo de verificación", (img) => { st.draftSelfie = img; render(); });
    else if (a === "cam-id") { const sl = b.getAttribute("data-slot"); M.openLiveCamera("id", sl === "front" ? "Identificación Oficial · Frente" : "Identificación Oficial · Reverso", (img) => { if (sl === "front") st.draftFront = img; else st.draftBack = img; render(); }); }
    else if (a === "up-id") { st.uploadSlot = b.getAttribute("data-slot"); document.getElementById("hiddenIdInput").click(); }
    else if (a === "adm-login") {
      const pr = await S.unlockAdmin((document.getElementById("admPwInp") || {}).value || "");
      if (!pr) { st.authErr = "Contraseña maestra incorrecta."; render(); return; }
      st.adminProof = pr; st.authErr = ""; try { sessionStorage.setItem("ruta_v30_admin", pr); } catch (e) {} render();
    }
    else if (a === "adm-toggle-add") { st.showAddDrv = !st.showAddDrv; render(); }
    else if (a === "adm-docs") { const id = b.getAttribute("data-id"); st.expandedDrvId = st.expandedDrvId === id ? null : id; render(); }
    else if (a === "adm-create" && st.adminProof) {
      const nm = (document.getElementById("adName").value || "").trim(), ph = (document.getElementById("adPhone").value || "").replace(/\D/g, "").slice(-10), vh = (document.getElementById("adVeh").value || "").trim(), pl = (document.getElementById("adPlt").value || "").trim().toUpperCase();
      if (nm.length < 2 || ph.length < 10 || !vh || !pl) return;
      const rec = { id: "drv_" + ph, name: nm, phone: ph, vehicle: vh, plates: pl, navApp: "waze", status: "approved", proof: st.adminProof, decidedAt: Date.now(), updatedAt: Date.now() };
      st.drivers[rec.id] = rec; saveJson("ruta_v30_drv_registry", st.drivers); S.postDriverRecord(rec); st.showAddDrv = false; showToast("✅", "Conductor pre-autorizado", nm + " (" + pl + ")"); render();
    }
    else if ((a === "adm-app" || a === "adm-rej") && st.adminProof) {
      const d = st.drivers[b.getAttribute("data-id")]; if (!d) return;
      const nextSt = a === "adm-app" ? "approved" : "rejected", upd = Object.assign({}, d, { status: nextSt, isResubmit: false, proof: st.adminProof, decidedAt: Date.now(), updatedAt: Date.now() });
      st.drivers[d.id] = upd; saveJson("ruta_v30_drv_registry", st.drivers); S.postDriverRecord(upd);
      showToast(nextSt === "approved" ? "✅" : "🚫", nextSt === "approved" ? "Conductor aprobado: " + d.name : "Conductor no autorizado: " + d.name, d.vehicle + " (" + d.plates + ")"); render();
    }
    else if (a === "enter-pas") {
      const p = (st.savedUsers || []).find((u) => u.role === "passenger");
      if (p) { st.user = p; st.editingDocs = false; saveJson("ruta_v29_active_user", p); render(); locateGps(); }
    }
    else if (a === "enter-drv") {
      const raw = (st.savedUsers || []).find((u) => u.role === "driver");
      if (raw) { const rg = st.drivers[raw.id] || {}; st.user = Object.assign({}, raw, { approvalStatus: rg.status || raw.approvalStatus || "pending", approvalProof: rg.proof || raw.approvalProof, decidedAt: rg.decidedAt || raw.decidedAt, selfieUrl: rg.selfieUrl || raw.selfieUrl, selfieThumb: rg.selfieThumb || raw.selfieThumb, idFrontUrl: rg.idFrontUrl || raw.idFrontUrl, idBackUrl: rg.idBackUrl || raw.idBackUrl }); st.editingDocs = false; saveJson("ruta_v29_active_user", st.user); render(); locateGps(); }
    }
    else if (a === "quick-selfie-pas" || a === "quick-selfie-drv") {
      const role = a === "quick-selfie-pas" ? "passenger" : "driver";
      const target = (st.savedUsers || []).find((u) => u.role === role);
      if (target) M.openLiveCamera("selfie", "Selfie en vivo de verificación", async (img) => {
        st.regBusy = true; render();
        const thumb = await M.makeMicroThumb(img), sUrl = await M.uploadMedia(img, target.id + "_selfie");
        const prev = M.loadLocalDocs(target.id);
        M.saveLocalDocs(target.id, Object.assign({}, prev, { selfie: img, selfieUrl: sUrl, selfieThumb: thumb, uploadedAt: Date.now() }));
        const rg = st.drivers[target.id] || {};
        st.user = Object.assign({}, target, role === "driver" ? { approvalStatus: rg.status || target.approvalStatus || "pending", approvalProof: rg.proof || target.approvalProof, decidedAt: rg.decidedAt || target.decidedAt } : {}, { selfieUrl: sUrl, selfieThumb: thumb });
        st.savedUsers = [st.user].concat(st.savedUsers.filter((x) => x.id !== st.user.id)).slice(0, 8);
        st.regBusy = false; st.editingDocs = false;
        saveJson("ruta_v29_users", st.savedUsers); saveJson("ruta_v29_active_user", st.user); render(); locateGps();
      });
    }
    else if (a === "pick-user") {
      const u = st.savedUsers[Number(b.getAttribute("data-idx"))], rg = st.drivers[u.id];
      const m = rg ? Object.assign({}, u, { approvalStatus: rg.status, approvalProof: rg.proof, decidedAt: rg.decidedAt, selfieUrl: rg.selfieUrl || u.selfieUrl, selfieThumb: rg.selfieThumb || u.selfieThumb, idFrontUrl: rg.idFrontUrl || u.idFrontUrl, idBackUrl: rg.idBackUrl || u.idBackUrl }) : u;
      if (!hasValidDocs(m)) { hydrateDraft(m); st.authErr = m.role === "driver" ? "Tómate tu selfie en vivo y sube tu identificación por ambos lados." : "Tómate tu fotografía selfie en vivo para ingresar."; render(); return; }
      st.user = m; st.editingDocs = false; saveJson("ruta_v29_active_user", st.user); render(); locateGps();
    }
    else if (a === "reg-submit") {
      const nm = st.draftName.trim(), ph = st.draftPhone.replace(/\D/g, "").slice(-10), vh = st.draftVeh.trim(), pl = st.draftPlt.trim().toUpperCase();
      if (nm.length < 2 || ph.length < 10) { st.authErr = "Ingresa tu nombre completo y celular de 10 dígitos."; render(); return; }
      if (!st.draftSelfie) { st.authErr = "Es obligatorio tomarte una fotografía selfie en vivo (no galería)."; render(); return; }
      if (st.authTab === "driver" && (!vh || !pl || !st.draftFront || !st.draftBack)) { st.authErr = "Completa vehículo, placas e identificación oficial por ambos lados."; render(); return; }
      st.regBusy = true; st.authErr = ""; render();
      const id = (st.authTab === "driver" ? "drv_" : "pas_") + ph, thumb = await M.makeMicroThumb(st.draftSelfie);
      if (st.authTab === "passenger") {
        const sUrl = await M.uploadMedia(st.draftSelfie, id + "_selfie");
        M.saveLocalDocs(id, { selfie: st.draftSelfie, selfieUrl: sUrl, selfieThumb: thumb, uploadedAt: Date.now() });
        st.user = { id: id, role: "passenger", name: nm, phone: ph, selfieUrl: sUrl, selfieThumb: thumb };
      } else {
        const res = await Promise.all([M.uploadMedia(st.draftSelfie, id + "_selfie"), M.uploadMedia(st.draftFront, id + "_ine_frente"), M.uploadMedia(st.draftBack, id + "_ine_reverso")]);
        M.saveLocalDocs(id, { selfie: st.draftSelfie, selfieUrl: res[0], selfieThumb: thumb, idFront: st.draftFront, idFrontUrl: res[1], idBack: st.draftBack, idBackUrl: res[2], uploadedAt: Date.now() });
        const ex = st.drivers[id], keepApp = ex && ex.status === "approved" && Boolean(ex.proof), nextSt = keepApp ? "approved" : "pending";
        const rec = { id: id, name: nm, phone: ph, vehicle: vh, plates: pl, navApp: st.authNav, status: nextSt, selfieUrl: res[0], selfieThumb: thumb, idFrontUrl: res[1], idBackUrl: res[2], isResubmit: Boolean(ex && ex.status === "rejected"), proof: keepApp ? ex.proof : undefined, decidedAt: keepApp ? ex.decidedAt : undefined, updatedAt: Date.now() };
        st.drivers[id] = rec; saveJson("ruta_v30_drv_registry", st.drivers); await S.postDriverRecord(rec);
        st.user = { id: id, role: "driver", name: nm, phone: ph, vehicle: vh, plates: pl, navApp: st.authNav, approvalStatus: nextSt, approvalProof: rec.proof, decidedAt: rec.decidedAt, selfieUrl: res[0], selfieThumb: thumb, idFrontUrl: res[1], idBackUrl: res[2] };
      }
      st.regBusy = false; st.editingDocs = false;
      st.savedUsers = [st.user].concat(st.savedUsers.filter((x) => x.id !== st.user.id)).slice(0, 8);
      saveJson("ruta_v29_users", st.savedUsers); saveJson("ruta_v29_active_user", st.user); render(); locateGps();
    }
    else if (a === "edit-docs" && st.user) { st.editingDocs = true; hydrateDraft(st.user); render(); }
    else if (a === "resend-drv" && st.user) {
      const loc = M.loadLocalDocs(st.user.id), res = await Promise.all([loc.selfie ? M.uploadMedia(loc.selfie, st.user.id + "_selfie") : Promise.resolve(st.user.selfieUrl || ""), loc.idFront ? M.uploadMedia(loc.idFront, st.user.id + "_ine_frente") : Promise.resolve(st.user.idFrontUrl || ""), loc.idBack ? M.uploadMedia(loc.idBack, st.user.id + "_ine_reverso") : Promise.resolve(st.user.idBackUrl || "")]);
      await S.postDriverRecord({ id: st.user.id, name: st.user.name, phone: st.user.phone, vehicle: st.user.vehicle, plates: st.user.plates, navApp: st.user.navApp || "waze", status: "pending", selfieUrl: res[0], selfieThumb: loc.selfieThumb || st.user.selfieThumb, idFrontUrl: res[1], idBackUrl: res[2], updatedAt: Date.now() });
      showToast("📨", "Documentos reenviados", "El administrador recibirá tu selfie e identificación");
    }
    else if (a === "orig-gps") { st.editingOrig = false; locateGps(); }
    else if (a === "orig-edit") { st.editingOrig = !st.editingOrig; render(); }
    else if (a === "pick-orig") { const h = st.origHits[Number(b.getAttribute("data-idx"))]; st.origin = { lat: h.lat, lng: h.lng, label: h.name }; st.editingOrig = false; st.origHits = []; if (map) map.setView([h.lat, h.lng], 16); await updateRoute(); render(); }
    else if (a === "search-now") { const di = document.getElementById("destInp"); if (di) st.destQuery = di.value; st.destHits = await S.searchAddresses(st.destQuery, st.origin); render(); }
    else if (a === "clr-dest") { st.destQuery = ""; st.dest = null; st.destHits = []; st.quote = null; await updateRoute(); render(); }
    else if (a === "pick-dest") { const h = st.destHits[Number(b.getAttribute("data-idx"))]; st.dest = { lat: h.lat, lng: h.lng, label: h.name }; st.destQuery = h.name; st.destHits = []; await updateRoute(); render(); }
    else if (a === "req-ride" && st.dest && st.quote) {
      const loc = M.loadLocalDocs(st.user.id), pUrl = loc.selfie ? await M.uploadMedia(loc.selfie, st.user.id + "_selfie") : (st.user.selfieUrl || "");
      const nr = { id: "r_" + Date.now() + "_" + Math.random().toString(36).slice(2, 6), status: "searching", pin: String(Math.floor(1000 + Math.random() * 9000)), passengerId: st.user.id, passengerName: st.user.name, passengerPhone: st.user.phone, passengerPhoto: pUrl || st.user.selfieUrl, passengerThumb: loc.selfieThumb || st.user.selfieThumb, pickup: st.origin.label, pickupLat: st.origin.lat, pickupLng: st.origin.lng, dest: st.dest.label, destLat: st.dest.lat, destLng: st.dest.lng, km: st.quote.km, min: st.quote.min, price: st.quote.mxn, msgs: [], updatedAt: Date.now() };
      st.rides[nr.id] = nr; S.postRide(nr); render();
    }
    else if (a === "p-cancel") { const pR = myPassRide(); if (pR) S.postRide(Object.assign({}, pR, { status: "cancelled", cancelledBy: "passenger" })); st.dest = null; st.destQuery = ""; render(); }
    else if (a === "p-chat") { const pR = myPassRide(), inp = document.getElementById("pChatInp"); if (pR && inp && inp.value.trim()) { S.postRide(Object.assign({}, pR, { msgs: (pR.msgs || []).concat([{ id: "m" + Date.now(), role: "passenger", name: st.user.name, text: inp.value.trim() }]) })); inp.value = ""; } }
    else if (a === "d-online") { st.online = !st.online; render(); }
    else if (a === "d-waze" || a === "d-gmaps") { st.user = Object.assign({}, st.user, { navApp: a === "d-waze" ? "waze" : "gmaps" }); saveJson("ruta_v29_active_user", st.user); render(); }
    else if (a === "d-ign") { st.ignoredIds.push(b.getAttribute("data-id")); render(); }
    else if (a === "d-acc") {
      const r = st.rides[b.getAttribute("data-id")]; if (!r) return;
      st.acceptingId = r.id; render();
      const loc = M.loadLocalDocs(st.user.id), dUrl = loc.selfie ? await M.uploadMedia(loc.selfie, st.user.id + "_selfie") : (st.user.selfieUrl || "");
      await S.postRide(Object.assign({}, r, { status: "accepted", driverId: st.user.id, driverName: st.user.name, driverPhone: st.user.phone, driverPhoto: dUrl || st.user.selfieUrl, driverThumb: loc.selfieThumb || st.user.selfieThumb, vehicle: st.user.vehicle, plates: st.user.plates }));
      st.acceptingId = null; render();
    }
    else if (a === "d-arr") { const dR = myDrvRide(); if (dR) S.postRide(Object.assign({}, dR, { status: "arrived" })); }
    else if (a === "d-start") { const dR = myDrvRide(), pi = document.getElementById("pinInp"); if (dR && pi) { if (pi.value.trim() === dR.pin) S.postRide(Object.assign({}, dR, { status: "started" })); else showToast("⚠️", "PIN incorrecto", "Confirma el PIN de 4 dígitos con el pasajero"); } }
    else if (a === "d-fin") { const dR = myDrvRide(); if (dR) { addEarn(dR.price); S.postRide(Object.assign({}, dR, { status: "completed" })); } }
    else if (a === "d-chat") { const dR = myDrvRide(), inp = document.getElementById("dChatInp"); if (dR && inp && inp.value.trim()) { S.postRide(Object.assign({}, dR, { msgs: (dR.msgs || []).concat([{ id: "m" + Date.now(), role: "driver", name: st.user.name, text: inp.value.trim() }]) })); inp.value = ""; } }
  });

  const seenE = {}, seenS = {}, seenDrvE = {}, seenDrvS = {};
  let lastTs = Math.floor(Date.now() / 1000) - 2400, lastDrvTs = Math.floor(Date.now() / 1000) - 43000;
  try { JSON.parse(sessionStorage.getItem("ruta_v30_seen") || "[]").forEach((k) => { seenS[k] = true; }); } catch (e) {}
  const markS = (k) => { seenS[k] = true; try { sessionStorage.setItem("ruta_v30_seen", JSON.stringify(Object.keys(seenS).slice(-250))); } catch (e) {} };

  function onRideLine(ln, live) {
    if (!ln || !ln.trim()) return;
    try {
      const env = JSON.parse(ln); if (env.event && env.event !== "message") return;
      if (env.id) { if (seenE[env.id]) return; seenE[env.id] = true; }
      if (typeof env.time === "number" && env.time > lastTs) lastTs = env.time;
      const r = typeof env.message === "string" ? JSON.parse(env.message) : env;
      if (!r || !r.id || !r.status) return;
      if (!st.rides[r.id] || (r.updatedAt || 0) >= (st.rides[r.id].updatedAt || 0)) { st.rides[r.id] = r; updateRoute(); render(); }
      const mc = Array.isArray(r.msgs) ? r.msgs.length : 0, sk = r.id + ":" + r.status + ":" + mc;
      if (!live || seenS[sk]) { markS(sk); return; }
      const hadSame = Object.keys(seenS).some((k) => k.indexOf(r.id + ":" + r.status + ":") === 0);
      markS(sk); if (!userReady()) return;
      if (hadSame && mc > 0) {
        const lm = r.msgs[mc - 1];
        if (st.user.role === "passenger" && r.passengerId === st.user.id && lm.role === "driver") showToast("💬", r.driverName || "Conductor", lm.text);
        else if (isApprovedDrv() && r.driverId === st.user.id && lm.role === "passenger") showToast("💬", r.passengerName, lm.text);
        return;
      }
      if (st.user.role === "passenger" && r.passengerId === st.user.id) {
        if (r.status === "accepted") showToast("🚘", (r.driverName || "Conductor") + " aceptó tu viaje", (r.vehicle || "Unidad") + " (" + (r.plates || "RUTA") + ") · PIN " + r.pin);
        else if (r.status === "arrived") showToast("📍", "Tu conductor ya llegó", "Sal al punto de partida · PIN " + r.pin);
        else if (r.status === "started") showToast("🛣️", "Viaje iniciado", "En ruta hacia " + r.dest);
        else if (r.status === "completed") showToast("🏁", "¡Llegaste a tu destino!", "Total: $" + r.price + " MXN");
      } else if (isApprovedDrv() && st.online && r.status === "searching") showToast("🚕", "Nueva solicitud · $" + r.price + " MXN", r.passengerName + ": " + r.pickup + " → " + r.dest);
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
      const cur = st.drivers[d.id], keepCur = cur && cur.status === "approved" && d.status === "pending" && !d.isResubmit;
      const merged = Object.assign({}, cur || {}, d, keepCur ? { status: cur.status, proof: cur.proof, decidedAt: cur.decidedAt } : {}, {
        selfieUrl: d.selfieUrl || (cur && cur.selfieUrl), selfieThumb: d.selfieThumb || (cur && cur.selfieThumb),
        idFrontUrl: d.idFrontUrl || (cur && cur.idFrontUrl), idBackUrl: d.idBackUrl || (cur && cur.idBackUrl)
      });
      st.drivers[d.id] = merged; saveJson("ruta_v30_drv_registry", st.drivers);
      if (st.user && st.user.id === d.id && st.user.approvalStatus !== merged.status) {
        st.user = Object.assign({}, st.user, { approvalStatus: merged.status, approvalProof: merged.proof, decidedAt: merged.decidedAt });
        saveJson("ruta_v29_active_user", st.user);
      }
      render();
      const sk = d.id + ":" + d.status + ":" + (d.decidedAt || 0) + ":" + (d.selfieUrl || "");
      if (!live || seenDrvS[sk]) { seenDrvS[sk] = true; return; }
      seenDrvS[sk] = true;
      if (st.adminProof && d.status === "pending") showToast("🪪", "Nueva solicitud con documentos", d.name + " · " + d.vehicle + " (" + d.plates + ")");
      else if (st.user && st.user.id === d.id && d.status === "approved") showToast("✅", "¡Documentos y cuenta aprobados!", "Ya puedes conectarte y aceptar pasajeros");
    } catch (e) {}
  }

  window.__onRutaNativeLocation = async (lat, lng) => { if (st.origin.label.indexOf("Detectando") === 0) { st.origin = { lat: lat, lng: lng, label: await S.revGeo(lat, lng) }; if (map) map.setView([lat, lng], 15); await updateRoute(); render(); } };
  window.addEventListener("load", () => {
    render(); locateGps();
    fetch(S.LIVE + "/json?poll=1&since=40m").then((r) => r.text()).then((t) => t.split(String.fromCharCode(10)).forEach((ln) => onRideLine(ln, false))).catch(() => {});
    fetch(S.DRV_LIVE + "/json?poll=1&since=all").then((r) => r.text()).then((t) => t.split(String.fromCharCode(10)).forEach((ln) => onDrvLine(ln, false))).catch(() => {});
    const esR = new EventSource(S.LIVE + "/sse"); esR.onmessage = (ev) => onRideLine(ev.data, true);
    const esD = new EventSource(S.DRV_LIVE + "/sse"); esD.onmessage = (ev) => onDrvLine(ev.data, true);
    setInterval(() => {
      fetch(S.LIVE + "/json?poll=1&since=" + Math.max(0, lastTs - 1)).then((r) => r.text()).then((t) => t.split(String.fromCharCode(10)).forEach((ln) => onRideLine(ln, true))).catch(() => {});
      fetch(S.DRV_LIVE + "/json?poll=1&since=" + Math.max(0, lastDrvTs - 1)).then((r) => r.text()).then((t) => t.split(String.fromCharCode(10)).forEach((ln) => onDrvLine(ln, true))).catch(() => {});
    }, 8000);
  });
})();
