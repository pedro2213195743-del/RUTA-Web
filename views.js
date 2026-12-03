(function () {
  const M = window.RutaMedia, S = window.RutaSync, esc = M.esc;

  function idBoxHtml(slot, label, val) {
    return '<div class="' + (val ? "docSlot done" : "docSlot") + '"><div style="font-size:11.5px;font-weight:800;">' + label + '</div>' +
      (val ? '<img src="' + esc(val) + '" class="docThumb" data-zoom="' + esc(val) + '" data-ztitle="' + esc(label) + '" />' : '<div style="height:64px;display:flex;align-items:center;justify-content:center;font-size:24px;color:#64748b;">🪪</div>') +
      '<div style="display:grid;grid-template-columns:1fr 1fr;gap:5px;"><button type="button" data-act="cam-id" data-slot="' + slot + '" class="ghostBtn" style="padding:6px 4px;font-size:11px;">📷 Cámara</button><button type="button" data-act="up-id" data-slot="' + slot + '" class="ghostBtn" style="padding:6px 4px;font-size:11px;">🖼️ Subir</button></div></div>';
  }

  function hasSelfieFor(u, drivers) {
    if (!u) return false;
    const d = M.loadLocalDocs(u.id), rg = (drivers && drivers[u.id]) || {};
    return Boolean(d.selfie || u.selfieUrl || u.selfieThumb || rg.selfieUrl || rg.selfieThumb);
  }

  function renderSuggestItemsHtml(hits, actName, icon, isLoading) {
    let html = isLoading ? '<div style="font-size:11.5px;color:#059669;font-weight:700;margin-top:5px;">🔎 Buscando calles, números y colonias…</div>' : '';
    if (hits && hits.length) {
      html += '<div class="suggestList">' + hits.map((h, i) =>
        '<button type="button" class="suggestItem" data-act="' + actName + '" data-idx="' + i + '">' +
          '<span style="margin-top:2px;">' + icon + '</span>' +
          '<div style="min-width:0;flex:1;">' +
            '<b>' + esc(h.name) + '</b>' +
            (h.colonia ? '<span class="coloniaBadge">' + esc(S.formatColoniaLabel(h.colonia)) + '</span>' : '') +
            '<small>' + esc(h.sub) + '</small>' +
          '</div>' +
        '</button>'
      ).join("") + '</div>';
    }
    return html;
  }

  function renderAuthHtml(st) {
    const savedPas = (st.savedUsers || []).find((u) => u.role === "passenger") || null;
    const rawDrv = (st.savedUsers || []).find((u) => u.role === "driver") || null;
    const rg = rawDrv ? (st.drivers[rawDrv.id] || {}) : {};
    const savedDrv = rawDrv ? Object.assign({}, rawDrv, {
      approvalStatus: rg.status || rawDrv.approvalStatus || "pending",
      approvalProof: rg.proof || rawDrv.approvalProof,
      decidedAt: rg.decidedAt || rawDrv.decidedAt,
      selfieUrl: rg.selfieUrl || rawDrv.selfieUrl,
      selfieThumb: rg.selfieThumb || rawDrv.selfieThumb,
      idFrontUrl: rg.idFrontUrl || rawDrv.idFrontUrl,
      idBackUrl: rg.idBackUrl || rawDrv.idBackUrl
    }) : null;

    const tabsHtml =
      '<div style="margin-bottom:12px;"><h2 style="font-size:18.5px;font-weight:900;">Acceso RUTA</h2><p style="font-size:12.5px;color:#64748b;margin-top:2px;">Selecciona tu perfil activo en este dispositivo.</p></div>' +
      '<div class="roleTabs" style="grid-template-columns:1fr 1fr 1fr;"><button type="button" data-act="tab-p" class="' + (st.authTab === "passenger" ? "roleTab active" : "roleTab") + '">🙋 Pasajero</button><button type="button" data-act="tab-d" class="' + (st.authTab === "driver" ? "roleTab active" : "roleTab") + '">🚘 Conductor</button><button type="button" data-act="tab-a" class="' + (st.authTab === "admin" ? "roleTab active" : "roleTab") + '">🛡️ Admin</button></div>';

    if (st.authTab === "admin") {
      return tabsHtml + '<div style="display:grid;gap:10px;"><div><label class="fieldLabel">Contraseña maestra del Administrador</label><div style="display:flex;gap:6px;"><input id="admPwInp" type="' + (st.showPw ? "text" : "password") + '" class="textInput" placeholder="Ingresa contraseña maestra…" /><button type="button" data-act="toggle-pw" class="ghostBtn">' + (st.showPw ? "Ocultar" : "Ver") + '</button></div></div>' + (st.authErr ? '<div style="color:#dc2626;font-size:12.5px;font-weight:700;">' + esc(st.authErr) + '</div>' : '') + '<button type="button" data-act="adm-login" class="btnDark">Entrar al Panel de Administrador</button></div>';
    }

    if (st.authTab === "passenger" && savedPas && !st.editingDocs) {
      const okS = hasSelfieFor(savedPas, st.drivers);
      return tabsHtml + '<div style="display:grid;gap:12px;"><div class="personBanner" style="background:#ecfdf5;border-color:#10b981;padding:14px;">' +
        M.avatarHtml(savedPas.id, savedPas.selfieUrl, savedPas.selfieThumb, savedPas.name, 56, true) +
        '<div style="flex:1;min-width:0;"><div style="font-size:11px;font-weight:800;color:#047857;text-transform:uppercase;">Cuenta de Pasajero Registrada ✅</div><b style="font-size:16px;display:block;margin-top:2px;">' + esc(savedPas.name) + '</b><span style="font-size:12.5px;color:#334155;">Tel. ' + esc(savedPas.phone) + '</span></div></div>' +
        (okS ? '<button type="button" data-act="enter-pas" class="btnPrimary">Entrar a pedir taxi como ' + esc(savedPas.name.split(" ")[0]) + '</button>'
             : '<button type="button" data-act="quick-selfie-pas" class="btnPrimary"' + (st.regBusy ? ' disabled' : '') + '>' + (st.regBusy ? "Guardando selfie…" : "📸 Tomar mi selfie en vivo y entrar") + '</button>') +
      '</div>';
    }

    if (st.authTab === "driver" && savedDrv && savedDrv.approvalStatus === "approved" && !st.editingDocs) {
      const okS = hasSelfieFor(savedDrv, st.drivers);
      return tabsHtml + '<div style="display:grid;gap:12px;"><div class="personBanner" style="background:#ecfdf5;border-color:#10b981;padding:14px;">' +
        M.avatarHtml(savedDrv.id, savedDrv.selfieUrl, savedDrv.selfieThumb, savedDrv.name, 56, true) +
        '<div style="flex:1;min-width:0;"><div style="font-size:11px;font-weight:800;color:#047857;text-transform:uppercase;">Conductor Aprobado ✅</div><b style="font-size:16px;display:block;margin-top:2px;">' + esc(savedDrv.name) + '</b><span style="font-size:12.5px;color:#334155;">' + esc(savedDrv.vehicle) + ' · Placas <b>' + esc(savedDrv.plates) + '</b></span></div></div>' +
        (okS ? '<button type="button" data-act="enter-drv" class="btnPrimary">Entrar a Modo Conductor</button>'
             : '<button type="button" data-act="quick-selfie-drv" class="btnPrimary"' + (st.regBusy ? ' disabled' : '') + '>' + (st.regBusy ? "Guardando selfie…" : "📸 Tomar mi selfie en vivo y entrar") + '</button>') +
      '</div>';
    }

    if (st.authTab === "driver" && savedDrv && savedDrv.approvalStatus === "pending" && !st.editingDocs) {
      return tabsHtml + '<div style="display:grid;gap:12px;"><div class="personBanner" style="background:#fffbeb;border-color:#fde68a;padding:14px;">' +
        M.avatarHtml(savedDrv.id, savedDrv.selfieUrl, savedDrv.selfieThumb, savedDrv.name, 54, true) +
        '<div style="flex:1;min-width:0;"><div style="font-size:11px;font-weight:800;color:#b45309;text-transform:uppercase;">Solicitud en revisión ⏳</div><b style="font-size:15.5px;display:block;margin-top:2px;">' + esc(savedDrv.name) + '</b><span style="font-size:12px;color:#475569;">' + esc(savedDrv.vehicle) + ' (' + esc(savedDrv.plates) + ') · En espera del Administrador</span></div></div>' +
        '<button type="button" data-act="enter-drv" class="btnDark">Ver estado de mi solicitud</button></div>';
    }

    return tabsHtml + '<div style="display:grid;gap:10px;"><div><label class="fieldLabel">Nombre completo</label><input id="regName" class="textInput" value="' + esc(st.draftName) + '" placeholder="' + (st.authTab === "driver" ? "Ej. Roberto Méndez" : "Ej. Ana López") + '" /></div><div><label class="fieldLabel">Teléfono celular (10 dígitos)</label><input id="regPhone" class="textInput" inputmode="tel" value="' + esc(st.draftPhone) + '" placeholder="Ej. 2221234567" /></div>' +
      '<div style="background:' + (st.draftSelfie ? "#ecfdf5" : "#f8fafc") + ';border:1.5px solid ' + (st.draftSelfie ? "#10b981" : "#cbd5e1") + ';border-radius:14px;padding:11px;display:flex;align-items:center;justify-content:space-between;gap:10px;"><div style="display:flex;align-items:center;gap:10px;min-width:0;">' + (st.draftSelfie ? '<img src="' + esc(st.draftSelfie) + '" class="avatarCircle" style="width:50px;height:50px;cursor:zoom-in;" data-zoom="' + esc(st.draftSelfie) + '" data-ztitle="Tu selfie en vivo" />' : '<div class="avatarCircle" style="width:48px;height:48px;font-size:20px;">🤳</div>') + '<div><div style="font-size:12.5px;font-weight:800;">' + (st.draftSelfie ? "✅ Selfie en vivo capturada" : "Fotografía Selfie en vivo *") + '</div><div style="font-size:11px;color:#475569;">Solo cámara frontal directa (no galería)</div></div></div><button type="button" data-act="cam-selfie" class="ghostBtn" style="background:#0f172a;color:#fff;border-color:#0f172a;">' + (st.draftSelfie ? "Repetir" : "📸 Tomar selfie") + '</button></div>' +
      (st.authTab === "driver" ? '<div><label class="fieldLabel">Identificación oficial vigente por ambos lados *</label><div class="docGrid">' + idBoxHtml("front", "Frente (INE / Licencia)", st.draftFront) + idBoxHtml("back", "Reverso (INE / Licencia)", st.draftBack) + '</div></div><div style="display:grid;grid-template-columns:1.4fr 1fr;gap:8px;"><div><label class="fieldLabel">Vehículo y color</label><input id="regVeh" class="textInput" value="' + esc(st.draftVeh) + '" placeholder="Versa Blanco" /></div><div><label class="fieldLabel">Placas</label><input id="regPlt" class="textInput" value="' + esc(st.draftPlt) + '" placeholder="PUE-842-B" /></div></div><div><label class="fieldLabel">Mapa preferido</label><div class="navGrid"><button type="button" data-act="nav-waze" class="' + (st.authNav === "waze" ? "wazeBtn pref" : "wazeBtn") + '" style="cursor:pointer;">🟣 Waze</button><button type="button" data-act="nav-gmaps" class="' + (st.authNav === "gmaps" ? "gmapsBtn pref" : "gmapsBtn") + '" style="cursor:pointer;">🔵 Google Maps</button></div></div><div style="font-size:11.5px;color:#475569;background:#f8fafc;padding:8px 10px;border-radius:10px;border:1px solid #e2e8f0;">🛡️ El <b>Administrador</b> validará tu selfie e identificación por ambos lados antes de activar tu cuenta.</div>' : '') +
      (st.authErr ? '<div style="color:#dc2626;font-size:12.5px;font-weight:700;">' + esc(st.authErr) + '</div>' : '') + '<button type="button" data-act="reg-submit" class="btnPrimary"' + (st.regBusy ? ' disabled' : '') + '>' + (st.regBusy ? "Subiendo fotografías…" : (st.authTab === "driver" ? "Enviar documentos al Administrador" : "Registrarme e ingresar como Pasajero")) + '</button></div>';
  }

  function renderPassengerHtml(st, pR) {
    const user = st.user;
    if (pR) {
      const lbl = pR.status === "searching" ? "📡 Buscando conductor disponible…" : (pR.status === "accepted" ? "🚘 Conductor en camino" : (pR.status === "arrived" ? "📍 ¡Tu conductor está afuera!" : "🛣️ En viaje a tu destino"));
      return '<div style="display:grid;gap:10px;"><div style="display:flex;justify-content:space-between;align-items:center;"><div><span style="font-size:11.5px;font-weight:800;color:#059669;text-transform:uppercase;">' + lbl + '</span><div style="font-size:15px;font-weight:800;margin-top:2px;">' + esc(pR.dest) + '</div></div><div style="background:#0f172a;color:#fff;padding:6px 12px;border-radius:12px;text-align:center;"><div style="font-size:9.5px;opacity:0.75;font-weight:800;">PIN</div><div style="font-size:17px;font-weight:900;">' + esc(pR.pin) + '</div></div></div>' +
        (pR.driverName ? '<div class="personBanner" style="background:#ecfdf5;border-color:#10b981;">' + M.avatarHtml(pR.driverId, pR.driverPhoto, pR.driverThumb, pR.driverName, 56, true) + '<div style="flex:1;min-width:0;"><div style="font-size:10.5px;font-weight:800;color:#047857;text-transform:uppercase;">Tu conductor asignado</div><b style="font-size:15px;display:block;">' + esc(pR.driverName) + '</b><div style="font-size:12px;color:#334155;">' + esc(pR.vehicle) + ' · Placas <b>' + esc(pR.plates) + '</b></div></div>' + (pR.driverPhone ? '<a class="ghostBtn" style="text-decoration:none;background:#fff;" href="tel:' + esc(pR.driverPhone) + '">📞 Llamar</a>' : '') + '</div>'
          : '<div class="personBanner">' + M.avatarHtml(user.id, pR.passengerPhoto || user.selfieUrl, pR.passengerThumb || user.selfieThumb, user.name, 46, true) + '<div style="flex:1;min-width:0;"><b style="font-size:13.5px;display:block;">' + esc(user.name) + '</b><span style="font-size:11.5px;color:#64748b;">Los conductores cercanos ven tu foto y nombre</span></div></div>') +
        (pR.status !== "searching" ? '<div style="display:flex;gap:6px;"><input id="pChatInp" class="textInput" style="padding:9px 11px;font-size:13.5px;" placeholder="Mensaje al conductor…" /><button type="button" data-act="p-chat" class="ghostBtn">Enviar</button></div>' : '') +
        (pR.status !== "started" ? '<button type="button" data-act="p-cancel" class="ghostBtn" style="width:100%;padding:10px;">Cancelar solicitud</button>' : '') + '</div>';
    }

    const shownDestLbl = st.dest ? S.attachNumRef(st.destBaseLabel || st.dest.label, st.destNum) : "";

    return '<div style="display:grid;gap:11px;">' +
      '<div style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:14px;padding:9px 11px;">' +
        '<div style="display:flex;justify-content:space-between;align-items:center;"><span class="fieldLabel" style="margin-bottom:0;color:#059669;">● Punto de partida</span><div style="display:flex;gap:5px;"><button type="button" data-act="orig-gps" class="ghostBtn" style="padding:4px 8px;font-size:11px;">📍 GPS</button><button type="button" data-act="orig-edit" class="ghostBtn" style="padding:4px 8px;font-size:11px;">' + (st.editingOrig ? "Cerrar" : "Escribir") + '</button></div></div>' +
        (!st.editingOrig
          ? '<div style="font-size:13.5px;font-weight:700;margin-top:3px;">' + esc(st.origin.label) + '</div>'
          : '<div style="margin-top:7px;">' +
              '<div style="display:flex;gap:6px;"><input id="origInp" class="textInput" style="padding:9px 11px;font-size:13.5px;" value="' + esc(st.origQuery) + '" placeholder="Calle y número (ej. 141 Poniente 302)…" /><button type="button" data-act="orig-search-now" class="ghostBtn" style="background:#0f172a;color:#fff;border-color:#0f172a;">Buscar</button></div>' +
              '<div class="addrHelperRow"><input id="origColInp" class="miniInput" value="' + esc(st.origCol || "") + '" placeholder="Colonia o barrio (opcional)" /><input id="origNumInp" class="miniInput" value="' + esc(st.origNum || "") + '" placeholder="Núm. / ref. (ej. #14)" /></div>' +
              '<div id="origSuggestWrap">' + renderSuggestItemsHtml(st.origHits, "pick-orig", "📍", st.origLoading) + '</div>' +
            '</div>') +
      '</div>' +

      '<div>' +
        '<label class="fieldLabel">¿A dónde vamos?</label>' +
        '<div class="destBox"><span>🔍</span><input id="destInp" class="destInput" value="' + esc(st.dest && !st.destQuery ? st.dest.label : st.destQuery) + '" placeholder="Calle y número, colonia o lugar…" />' +
          ((st.destQuery || st.dest || st.destCol || st.destNum) ? '<button type="button" data-act="clr-dest" class="ghostBtn" style="padding:4px 8px;">✕</button>' : '') +
          '<button type="button" data-act="search-now" class="ghostBtn" style="background:#0f172a;color:#fff;border-color:#0f172a;">Buscar</button>' +
        '</div>' +
        '<div class="addrHelperRow">' +
          '<input id="destColInp" class="miniInput" value="' + esc(st.destCol || "") + '" placeholder="Colonia o barrio (ej. Castillotla)" />' +
          '<input id="destNumInp" class="miniInput" value="' + esc(st.destNum || "") + '" placeholder="Núm. ext/int o referencia" />' +
        '</div>' +
        '<div id="destSuggestWrap">' + renderSuggestItemsHtml(st.destHits, "pick-dest", "🏁", st.destLoading) + '</div>' +
      '</div>' +

      (st.dest && st.quote
        ? '<div style="background:#f8fafc;border:1.5px solid #cbd5e1;border-radius:16px;padding:12px;display:grid;gap:10px;">' +
            '<div style="font-size:12px;color:#334155;background:#ecfdf5;border:1px solid #a7f3d0;border-radius:10px;padding:6px 9px;font-weight:700;">🏁 Destino: <b id="destPreviewLbl">' + esc(shownDestLbl) + '</b></div>' +
            '<div class="personBanner" style="padding:8px 10px;">' + M.avatarHtml(user.id, user.selfieUrl, user.selfieThumb, user.name, 44, true) + '<div style="flex:1;min-width:0;"><b style="font-size:13.5px;display:block;">Pasajero: ' + esc(user.name) + '</b><span style="font-size:11.5px;color:#64748b;">' + st.quote.km + ' km · ~' + st.quote.min + ' min · ' + esc(S.describeRutaTariff(st.quote.km)) + '</span></div><strong style="font-size:19px;">$' + st.quote.mxn + ' MXN</strong></div>' +
            '<button type="button" data-act="req-ride" class="btnPrimary">Solicitar taxi · $' + st.quote.mxn + ' MXN</button>' +
          '</div>'
        : '') +
    '</div>';
  }

  function renderDriverHtml(st, dR, openList, earn) {
    const user = st.user, pref = user.navApp || "waze", extAttr = window.RutaNative ? '' : ' target="_blank" rel="noreferrer"';
    const navBtns = (lat, lng) => '<div class="navGrid"><a class="' + (pref === "waze" ? "wazeBtn pref" : "wazeBtn") + '" href="' + S.wazeUrl(lat, lng) + '"' + extAttr + '>🟣 Ir con Waze</a><a class="' + (pref === "gmaps" ? "gmapsBtn pref" : "gmapsBtn") + '" href="' + S.gmapsUrl(lat, lng) + '"' + extAttr + '>🔵 Google Maps</a></div>';
    let dh = '<div class="driverHero"><div style="display:flex;align-items:center;gap:10px;">' + M.avatarHtml(user.id, user.selfieUrl, user.selfieThumb, user.name, 46, true) + '<div><div style="font-size:11px;font-weight:700;color:#94a3b8;text-transform:uppercase;">Ganancias hoy · ' + esc(user.plates) + '</div><div style="font-size:22px;font-weight:900;margin-top:1px;">$' + earn + ' MXN</div></div></div><button type="button" data-act="d-online" style="padding:10px 13px;border-radius:11px;border:none;font-weight:800;font-size:12.5px;cursor:pointer;background:' + (st.online ? "#ef4444" : "#10b981") + ';color:#fff;">' + (st.online ? "Desconectarme" : "Conectarme") + '</button></div>' +
      '<div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:12px;gap:8px;"><span style="font-size:12px;font-weight:700;color:#475569;">Abrir rutas con:</span><div style="display:flex;gap:6px;"><button type="button" data-act="d-waze" class="ghostBtn" style="' + (pref === "waze" ? "background:#4f46e5;color:#fff;border-color:#4f46e5;" : "") + '">🟣 Waze</button><button type="button" data-act="d-gmaps" class="ghostBtn" style="' + (pref === "gmaps" ? "background:#2563eb;color:#fff;border-color:#2563eb;" : "") + '">🔵 Google Maps</button></div></div>';
    if (dR) {
      dh += '<div class="reqItem" style="margin-bottom:0;"><div class="personBanner" style="margin-bottom:10px;">' + M.avatarHtml(dR.passengerId, dR.passengerPhoto, dR.passengerThumb, dR.passengerName, 54, true) + '<div style="flex:1;min-width:0;"><div style="font-size:10.5px;font-weight:800;color:#059669;text-transform:uppercase;">Pasajero verificado</div><b style="font-size:15px;display:block;">' + esc(dR.passengerName) + '</b><strong style="font-size:13.5px;">$' + dR.price + ' MXN · ' + dR.km + ' km</strong></div><a class="ghostBtn" style="text-decoration:none;" href="tel:' + esc(dR.passengerPhone) + '">📞 Llamar</a></div><div style="font-size:12.5px;color:#334155;margin-bottom:10px;"><div><b>Origen:</b> ' + esc(dR.pickup) + '</div><div><b>Destino:</b> ' + esc(dR.dest) + '</div></div>' +
        (dR.status === "accepted" ? '<div style="display:grid;gap:8px;">' + navBtns(dR.pickupLat, dR.pickupLng) + '<button type="button" data-act="d-arr" class="btnDark">📍 Ya llegué por el pasajero</button></div>' : '') +
        (dR.status === "arrived" ? '<div style="display:grid;gap:8px;">' + navBtns(dR.pickupLat, dR.pickupLng) + '<div style="display:flex;gap:7px;"><input id="pinInp" class="textInput" maxlength="4" inputmode="numeric" placeholder="PIN 4 dígitos" /><button type="button" data-act="d-start" class="btnPrimary" style="width:auto;padding:0 16px;">Iniciar</button></div></div>' : '') +
        (dR.status === "started" ? '<div style="display:grid;gap:8px;">' + navBtns(dR.destLat, dR.destLng) + '<button type="button" data-act="d-fin" class="btnPrimary">Finalizar y cobrar $' + dR.price + ' MXN</button></div>' : '') +
        '<div style="display:flex;gap:6px;margin-top:10px;"><input id="dChatInp" class="textInput" style="padding:9px 11px;font-size:13px;" placeholder="Mensaje al pasajero…" /><button type="button" data-act="d-chat" class="ghostBtn">Enviar</button></div></div>';
    } else if (!st.online) dh += '<div style="text-align:center;padding:14px 8px;color:#64748b;font-size:13.5px;font-weight:600;">Estás desconectado. Conéctate para recibir solicitudes.</div>';
    else if (!openList.length) dh += '<div style="text-align:center;padding:16px 8px;color:#475569;font-size:13.5px;font-weight:700;">🟢 En línea · Esperando solicitudes de pasajeros…</div>';
    else dh += '<span class="fieldLabel">Solicitudes de servicio (' + openList.length + ')</span>' + openList.map((r) => '<div class="reqItem"><div style="display:flex;align-items:center;justify-content:space-between;gap:10px;margin-bottom:8px;"><div style="display:flex;align-items:center;gap:10px;min-width:0;">' + M.avatarHtml(r.passengerId, r.passengerPhoto, r.passengerThumb, r.passengerName, 52, true) + '<div style="min-width:0;"><div style="font-size:10.5px;font-weight:800;color:#059669;text-transform:uppercase;">Pasajero solicitante</div><b style="font-size:15px;display:block;">' + esc(r.passengerName) + '</b></div></div><strong style="font-size:15.5px;color:#059669;flex-shrink:0;">$' + r.price + ' MXN · ' + r.km + ' km</strong></div><div style="font-size:12.5px;color:#334155;margin-bottom:10px;">📍 ' + esc(r.pickup) + ' → 🏁 ' + esc(r.dest) + '</div><div style="display:grid;grid-template-columns:1fr 2fr;gap:8px;"><button type="button" data-act="d-ign" data-id="' + r.id + '" class="ghostBtn">Ignorar</button><button type="button" data-act="d-acc" data-id="' + r.id + '" class="btnDark" style="height:42px;"' + (st.acceptingId === r.id ? ' disabled' : '') + '>' + (st.acceptingId === r.id ? "Aceptando…" : "Aceptar a " + esc(r.passengerName.split(" ")[0])) + '</button></div></div>').join("");
    return dh;
  }

  window.RutaViews = { renderAuthHtml, renderPassengerHtml, renderDriverHtml, renderSuggestItemsHtml };
})();
