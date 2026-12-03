(function () {
  const M = window.RutaMedia;
  const esc = M.esc;

  function docCardHtml(src, fb, label) {
    const active = src || fb || "";
    if (!active) {
      return '<div class="adminDocCard" style="cursor:default;opacity:0.7;"><div style="height:68px;display:flex;align-items:center;justify-content:center;background:#f1f5f9;border-radius:7px;font-size:11px;color:#64748b;font-weight:700;">Sin imagen</div><span>' + esc(label) + '</span></div>';
    }
    const errAttr = fb && fb !== active ? ' onerror="__rutaImgFb(this)" data-fb="' + esc(fb) + '"' : '';
    return '<div class="adminDocCard" data-zoom="' + esc(active) + '" data-ztitle="' + esc(label) + '"><img src="' + esc(active) + '" alt="' + esc(label) + '"' + errAttr + ' /><span>🔍 ' + esc(label) + '</span></div>';
  }

  function docStripHtml(d) {
    const loc = M.loadLocalDocs(d.id);
    return '<div class="adminDocStrip">' +
      docCardHtml(loc.selfie || d.selfieUrl, d.selfieThumb, "Selfie · " + d.name) +
      docCardHtml(loc.idFront || d.idFrontUrl, "", "ID Frente · " + d.name) +
      docCardHtml(loc.idBack || d.idBackUrl, "", "ID Reverso · " + d.name) +
    '</div>';
  }

  function renderAdmin(el, drivers, ridesCount, showAdd, expandedId) {
    const all = Object.values(drivers).sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0));
    const pend = all.filter((d) => d.status === "pending");
    const appr = all.filter((d) => d.status === "approved");
    const rej = all.filter((d) => d.status === "rejected");

    el.innerHTML =
      '<div class="card"><div class="driverHero" style="margin-bottom:12px;"><div><div style="font-size:11px;font-weight:800;color:#94a3b8;text-transform:uppercase;">Panel Maestro de Validación</div><div style="font-size:18px;font-weight:900;margin-top:2px;">Conductores e Identificaciones</div></div><button type="button" data-act="adm-toggle-add" class="ghostBtn" style="background:#10b981;color:#fff;border:none;">' + (showAdd ? "Cerrar" : "+ Dar de alta") + '</button></div>' +
      '<div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:8px;text-align:center;">' +
        '<div style="background:#fffbeb;border:1px solid #fde68a;border-radius:12px;padding:9px 6px;"><div style="font-size:19px;font-weight:900;color:#b45309;">' + pend.length + '</div><div style="font-size:11px;font-weight:800;color:#92400e;">Por validar</div></div>' +
        '<div style="background:#ecfdf5;border:1px solid #a7f3d0;border-radius:12px;padding:9px 6px;"><div style="font-size:19px;font-weight:900;color:#047857;">' + appr.length + '</div><div style="font-size:11px;font-weight:800;color:#065f46;">Aprobados</div></div>' +
        '<div style="background:#f8fafc;border:1px solid #cbd5e1;border-radius:12px;padding:9px 6px;"><div style="font-size:19px;font-weight:900;">' + ridesCount + '</div><div style="font-size:11px;font-weight:800;color:#475569;">Viajes hoy</div></div>' +
      '</div>' +
      (showAdd ? '<div style="margin-top:12px;padding:12px;background:#f8fafc;border-radius:14px;border:1px solid #cbd5e1;display:grid;gap:8px;"><span class="fieldLabel">Pre-autorizar conductor directo</span><input id="adName" class="textInput" placeholder="Nombre completo del conductor" /><input id="adPhone" class="textInput" inputmode="tel" placeholder="Celular 10 dígitos" /><div style="display:grid;grid-template-columns:1.3fr 1fr;gap:8px;"><input id="adVeh" class="textInput" placeholder="Vehículo y color" /><input id="adPlt" class="textInput" placeholder="Placas" /></div><button type="button" data-act="adm-create" class="btnPrimary">✅ Guardar y Pre-Autorizar</button></div>' : '') +
      '</div>' +
      '<div class="card"><span class="fieldLabel">Solicitudes pendientes — revisa selfie e INE ambos lados (' + pend.length + ')</span>' +
      (pend.length === 0 ? '<div style="font-size:13px;color:#64748b;padding:8px 0;">No hay solicitudes pendientes por validar.</div>' : pend.map((d) =>
        '<div class="reqItem"><div style="display:flex;justify-content:space-between;align-items:center;gap:8px;">' +
          '<div style="display:flex;align-items:center;gap:9px;min-width:0;">' + M.avatarHtml(d.id, d.selfieUrl, d.selfieThumb, d.name, 46, true) + '<div style="min-width:0;"><b style="font-size:14px;display:block;">' + esc(d.name) + '</b><span style="font-size:12px;color:#334155;">' + esc(d.vehicle) + ' · Placas <b>' + esc(d.plates) + '</b></span></div></div>' +
          '<a class="ghostBtn" style="text-decoration:none;padding:5px 9px;" href="tel:' + esc(d.phone) + '">📞 ' + esc(d.phone) + '</a>' +
        '</div>' + docStripHtml(d) +
        '<div class="navGrid"><button type="button" data-act="adm-rej" data-id="' + esc(d.id) + '" class="ghostBtn" style="color:#dc2626;background:#fef2f2;border-color:#fecaca;">✕ Rechazar</button><button type="button" data-act="adm-app" data-id="' + esc(d.id) + '" class="btnPrimary" style="height:40px;font-size:13.5px;">✅ Validar y Aprobar</button></div></div>'
      ).join("")) + '</div>' +
      (appr.length + rej.length > 0 ? '<div class="card"><span class="fieldLabel">Padrón de conductores (' + appr.length + ' activos · ' + rej.length + ' bloqueados)</span>' + appr.concat(rej).map((d) =>
        '<div style="padding:10px 0;border-bottom:1px solid #f1f5f9;"><div style="display:flex;justify-content:space-between;align-items:center;gap:8px;">' +
          '<div style="display:flex;align-items:center;gap:9px;min-width:0;">' + M.avatarHtml(d.id, d.selfieUrl, d.selfieThumb, d.name, 40, true) + '<div style="min-width:0;"><b style="font-size:13.5px;">' + (d.status === "approved" ? "✅ " : "🚫 ") + esc(d.name) + '</b><div style="font-size:12px;color:#64748b;">' + esc(d.vehicle) + ' (' + esc(d.plates) + ') · Tel. ' + esc(d.phone) + '</div></div></div>' +
          '<div style="display:flex;gap:5px;"><button type="button" data-act="adm-docs" data-id="' + esc(d.id) + '" class="ghostBtn" style="padding:6px 8px;">🪪 ID</button>' +
          (d.status === "approved" ? '<button type="button" data-act="adm-rej" data-id="' + esc(d.id) + '" class="ghostBtn" style="color:#dc2626;">Suspender</button>' : '<button type="button" data-act="adm-app" data-id="' + esc(d.id) + '" class="ghostBtn" style="color:#059669;">Aprobar</button>') +
          '</div></div>' + (expandedId === d.id ? docStripHtml(d) : '') + '</div>'
      ).join("") + '</div>' : '');
  }

  function renderPendingDriver(el, user) {
    const rej = user.approvalStatus === "rejected";
    el.innerHTML =
      '<div style="text-align:center;display:grid;gap:12px;">' +
        '<div style="display:flex;flex-direction:column;align-items:center;gap:8px;">' + M.avatarHtml(user.id, user.selfieUrl, user.selfieThumb, user.name, 66, true) +
        '<span style="font-size:11.5px;font-weight:800;padding:4px 10px;border-radius:999px;background:' + (rej ? "#fee2e2" : "#fef3c7") + ';color:' + (rej ? "#b91c1c" : "#92400e") + ';">' + (rej ? "🚫 Cuenta no autorizada" : "⏳ Validación documental en proceso") + '</span></div>' +
        '<div><h3 style="font-size:17px;font-weight:900;">' + esc(user.name) + '</h3><p style="font-size:12.5px;color:#475569;margin-top:4px;line-height:1.45;">' + (rej ? "El administrador rechazó o suspendió tu registro. Actualiza tu selfie o identificación oficial para nueva revisión." : "Tu selfie e identificación oficial por ambos lados fueron enviadas al Administrador para autorizar tu acceso.") + '</p></div>' +
        '<div style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:14px;padding:10px;text-align:left;font-size:12.5px;"><div><b>Unidad:</b> ' + esc(user.vehicle) + ' · Placas <b>' + esc(user.plates) + '</b> · Tel. ' + esc(user.phone) + '</div>' + docStripHtml(user) + '</div>' +
        '<div class="navGrid"><button type="button" data-act="edit-docs" class="ghostBtn">✏️ Actualizar fotos</button>' + (!rej ? '<button type="button" data-act="resend-drv" class="btnDark" style="height:38px;font-size:12.5px;">🔄 Reenviar aviso</button>' : '<button type="button" data-act="edit-docs" class="btnPrimary" style="height:38px;font-size:12.5px;">Enviar de nuevo</button>') + '</div>' +
      '</div>';
  }

  window.RutaAdmin = { renderAdmin, renderPendingDriver };
})();
