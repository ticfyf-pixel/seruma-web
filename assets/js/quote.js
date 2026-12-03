(function quoteWizard() {
  const root = document.getElementById("cotizador");
  if (!root) return;
  const stage = document.getElementById("quoterStage");
  const countEl = document.getElementById("quoterCount");
  const fill = document.getElementById("quoterFill");
  const bar = document.getElementById("quoterBar");
  const STORE = "seruma-cotizador";
  const SERUMA_WA = "573246277103";
  const SERUMA_MAIL = "comercial@gruposeruma.com";

  const SERVICIOS = [
    "Conserjería",
    "Portería y control de acceso",
    "Aseo",
    "Medios tecnológicos (cámaras, alarmas)",
    "Cableado y conectividad"
  ];
  // [CONFIRMAR A/B/C con el cliente: si SERUMA presta vigilancia, se cambia esta lista]

  function slug(name) {
    return String(name).toLowerCase()
      .normalize("NFD").replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "");
  }
  const SERVICIO_IDS = SERVICIOS.map(slug);
  const ASEO_ID = SERVICIOS.map(slug)[SERVICIOS.findIndex((n) => /aseo/i.test(n))] || "aseo";

  const yesNo = [
    { id: "si", label: "Sí" },
    { id: "no", label: "No" }
  ];
  const counts = [
    { id: "1", label: "1" },
    { id: "2", label: "2" },
    { id: "3+", label: "3 o más" }
  ];

  function svg(body) {
    return '<svg viewBox="0 0 32 32" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round">' + body + "</svg>";
  }
  const I = {
    conjunto: svg('<path d="M6 28V14l6-4 6 4v14"/><path d="M18 28V10l6-4 6 4v18"/><path d="M10 18h2M10 22h2M22 16h2M22 20h2"/>'),
    edificio: svg('<path d="M8 28V6h16v22"/><path d="M12 10h2M16 10h2M20 10h2M12 14h2M16 14h2M20 14h2M12 18h2M16 18h2M14 28v-5h4v5"/>'),
    institucion: svg('<path d="M4 14 16 6l12 8v2H4v-2z"/><path d="M8 16v10M16 16v10M24 16v10M6 26h20"/>'),
    comercio: svg('<path d="M6 14h20l-2 14H8L6 14z"/><path d="M10 14V8h12v6"/>'),
    otro: svg('<path d="M16 6v20M6 16h20"/>'),
    clock: svg('<circle cx="16" cy="16" r="10"/><path d="M16 10v6l4 2"/>'),
    cam: svg('<rect x="5" y="10" width="14" height="12" rx="2"/><path d="M19 14.5 27 11v10l-8-3.5"/>'),
    check: svg('<circle cx="16" cy="16" r="10"/><path d="M11 16.5 14.5 20 21 12"/>'),
    user: svg('<circle cx="16" cy="11" r="4"/><path d="M7 26c1.4-5 4.4-7.5 9-7.5s7.6 2.5 9 7.5"/>'),
    no: svg('<circle cx="16" cy="16" r="10"/><path d="M12 12l8 8M20 12l-8 8"/>'),
    door: svg('<rect x="8" y="6" width="16" height="22" rx="1"/><path d="M21 17h1.6"/><path d="M8 28h16"/>'),
    broom: svg('<path d="M14 4v14"/><path d="M10 18h12l-2 10H12L10 18z"/>'),
    cable: svg('<path d="M6 16h8M18 16h8"/><circle cx="16" cy="16" r="2.4"/><path d="M10 16v6M22 16v-6"/>'),
    hat: svg('<path d="M8 18c0-5 3.5-8 8-8s8 3 8 8"/><path d="M6 18h20"/><path d="M12 18v6h8v-6"/>')
  };
  yesNo[0].icon = I.check;
  yesNo[1].icon = I.no;

  const SERVICIO_ICON = {
    conserjeria: I.hat,
    "porteria-y-control-de-acceso": I.door,
    aseo: I.broom,
    "medios-tecnologicos-camaras-alarmas": I.cam,
    "cableado-y-conectividad": I.cable
  };

  function opt(id, label, icon) { return { id: id, label: label, icon: icon || "" }; }

  function sizePart(tipo) {
    if (tipo === "conjunto") {
      return {
        id: "torres",
        ask: "¿De qué tamaño es el conjunto (torres o casas)?",
        kind: "single",
        options: [
          opt("1-10", "1 a 10"),
          opt("11-30", "11 a 30"),
          opt("31-80", "31 a 80"),
          opt("80+", "Más de 80")
        ]
      };
    }
    if (tipo === "edificio") {
      return {
        id: "pisos",
        ask: "¿Cuántos pisos tiene el edificio u oficinas?",
        kind: "single",
        options: [
          opt("1-5", "1 a 5"),
          opt("6-15", "6 a 15"),
          opt("15+", "Más de 15")
        ]
      };
    }
    return {
      id: "tamano",
      ask: "¿De qué tamaño es el sitio?",
      kind: "single",
      options: [
        opt("pequeno", "Pequeño"),
        opt("mediano", "Mediano"),
        opt("grande", "Grande")
      ]
    };
  }

  function buildFlow(a) {
    const steps = [{
      id: "tipo",
      ask: "¿Qué quieres cuidar?",
      kind: "single",
      options: [
        opt("conjunto", "Conjunto residencial", I.conjunto),
        opt("edificio", "Edificio u oficinas", I.edificio),
        opt("institucion", "Institución (colegio, clínica, entidad)", I.institucion),
        opt("comercio", "Comercio", I.comercio),
        opt("otro", "Otro", I.otro)
      ]
    }];
    if (!a.tipo) return steps;

    const siteParts = [
      { id: "porterias", ask: "¿Cuántas porterías o accesos?", kind: "single", options: counts },
      sizePart(a.tipo),
      { id: "camarasHoy", ask: "¿Tienen cámaras hoy?", kind: "single", options: yesNo }
    ];
    if (a.tipo === "otro") {
      siteParts.push({ id: "otroTexto", ask: "Cuéntanos el sitio en breve", kind: "texto" });
    }

    const servicioOpts = SERVICIOS.map((name) => opt(slug(name), name, SERVICIO_ICON[slug(name)] || I.check));
    const coverParts = [
      { id: "servicios", ask: "¿Qué servicios necesitas?", kind: "multi", options: servicioOpts },
      {
        id: "horario",
        ask: "¿En qué horario?",
        kind: "single",
        options: [
          opt("24", "24 horas", I.clock),
          opt("dia", "Solo de día", I.clock),
          opt("noche", "Solo de noche", I.clock),
          opt("nose", "No sé, asesórenme")
        ]
      }
    ];
    if ((a.servicios || []).indexOf(ASEO_ID) !== -1) {
      coverParts.push({
        id: "frecuencia",
        ask: "¿Con qué frecuencia?",
        kind: "single",
        options: [
          opt("diario", "Diario"),
          opt("3semana", "3 veces por semana"),
          opt("semanal", "Semanal")
        ]
      });
    }

    steps.push(
      { id: "detalle", ask: "Cuéntanos el sitio", kind: "group", parts: siteParts },
      { id: "cobertura", ask: "¿Qué servicios necesitas?", kind: "group", parts: coverParts },
      {
        id: "contexto",
        ask: "¿Cuándo lo necesitas?",
        kind: "group",
        parts: [
          {
            id: "cuando",
            ask: "¿Cuándo lo necesitas?",
            kind: "single",
            options: [
              opt("ya", "De inmediato"),
              opt("mes", "Este mes"),
              opt("comparando", "Estoy comparando")
            ]
          },
          {
            id: "empresa",
            ask: "¿Hoy tienen empresa?",
            kind: "single",
            options: [
              opt("cambiar", "Sí, quiero cambiar"),
              opt("no", "No")
            ]
          },
          { id: "donde", ask: "Ciudad y barrio", kind: "lugar" }
        ]
      },
      { id: "datos", ask: "Tus datos", kind: "datos" }
    );
    return steps;
  }

  const labels = {};
  function remember(list) {
    (list || []).forEach((item) => { labels[item.id] = item.label; });
  }

  let answers = {};
  let index = 0;
  let booted = false;

  const PRIVATE = ["nombre", "telefono", "correo", "ciudad", "barrio", "otroTexto", "datos"];
  function load() {
    try {
      const raw = localStorage.getItem(STORE);
      if (!raw) return;
      const data = JSON.parse(raw);
      if (data && typeof data === "object") {
        answers = data.answers || {};
        index = Number(data.index) || 0;
      }
    } catch (err) { answers = {}; index = 0; }
    PRIVATE.forEach((key) => { delete answers[key]; });
    if (Array.isArray(answers.servicios)) {
      answers.servicios = answers.servicios.filter((id) => SERVICIO_IDS.indexOf(id) !== -1);
    }
    if (!answers.tipo) index = 0;
    else if (index > 4) index = 4;
  }
  function save() {
    const kept = {};
    Object.keys(answers).forEach((key) => {
      if (PRIVATE.indexOf(key) === -1) kept[key] = answers[key];
    });
    try { localStorage.setItem(STORE, JSON.stringify({ answers: kept, index: index })); } catch (err) {}
  }
  function wipe() {
    answers = {};
    index = 0;
    try { localStorage.removeItem(STORE); } catch (err) {}
  }

  function esc(value) {
    return String(value == null ? "" : value).replace(/[&<>"']/g, (ch) => ({
      "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
    }[ch]));
  }
  function labelOf(id) { return labels[id] || id || ""; }
  function countPhrase(id, one, many) {
    if (id === "1") return "1 " + one;
    if (id === "2") return "2 " + many;
    if (id === "3+") return "3 o más " + many;
    return labelOf(id);
  }
  function nAccesos(id) {
    if (id === "1") return "1 acceso";
    if (id === "2") return "2 accesos";
    if (id === "3+") return "3 o más accesos";
    return "el sitio";
  }
  function horarioFrase(h) {
    if (h === "24") return "24 horas";
    if (h === "dia") return "de día";
    if (h === "noche") return "de noche";
    return "horario por confirmar";
  }
  function horarioLabel(a) {
    return labelOf(a.horario) || "Por confirmar";
  }
  function sizeLabel(a) {
    if (a.tipo === "conjunto") return labelOf(a.torres) + " torres o casas";
    if (a.tipo === "edificio") return labelOf(a.pisos) + " pisos";
    return labelOf(a.tamano);
  }
  function detailOf(a) {
    const bits = [
      countPhrase(a.porterias, "portería", "porterías"),
      sizeLabel(a),
      a.camarasHoy === "si" ? "tiene cámaras" : (a.camarasHoy === "no" ? "sin cámaras hoy" : "")
    ];
    if (a.tipo === "otro" && a.otroTexto) bits.push(a.otroTexto);
    return bits.filter(Boolean).join(" · ");
  }
  function serviciosLabel(a) {
    const list = (a.servicios || []).map((id) => {
      const name = labelOf(id);
      if (id === ASEO_ID && a.frecuencia) return name + " (" + labelOf(a.frecuencia).toLowerCase() + ")";
      return name;
    });
    return list.join(", ") || "Por confirmar";
  }
  function scheme(a) {
    const tipo = labelOf(a.tipo);
    const lead = [tipo, countPhrase(a.porterias, "portería", "porterías"), horarioLabel(a)].filter(Boolean).join(" · ");
    const sv = a.servicios || [];
    const has = (id) => sv.indexOf(id) !== -1;
    const porteriaId = slug("Portería y control de acceso");
    const conserjeId = slug("Conserjería");
    const mediosId = slug("Medios tecnológicos (cámaras, alarmas)");
    const cableId = slug("Cableado y conectividad");
    const bits = [];
    if (has(porteriaId) || has(conserjeId)) {
      const who = has(porteriaId) && has(conserjeId) ? "conserjería y portería" : has(conserjeId) ? "conserjería" : "portería";
      bits.push(who + " " + horarioFrase(a.horario) + " en " + nAccesos(a.porterias) + " con relevo y supervisión");
    } else {
      bits.push("atención " + horarioFrase(a.horario) + " con relevo y supervisión");
    }
    if (has(ASEO_ID)) {
      const freq = (labelOf(a.frecuencia) || "con frecuencia por confirmar").toLowerCase();
      bits.push("aseo de zonas comunes " + freq);
    }
    if (has(mediosId)) bits.push("medios tecnológicos");
    if (has(cableId)) bits.push("cableado y conectividad");
    const cuerpo = bits[0] + (bits.length > 1 ? ", más " + bits.slice(1).join(", ") : "");
    return lead + ". Esquema sugerido: " + cuerpo + ". Un asesor confirma el esquema y la cotización después de visitar el sitio.";
  }
  function priority(a) {
    if (a.cuando === "ya" || a.empresa === "cambiar") return "[PRIORIDAD ALTA]";
    if (a.cuando === "mes") return "[PRIORIDAD MEDIA]";
    return "[PRIORIDAD NORMAL]";
  }
  function message(a) {
    const ciudad = [a.ciudad, a.barrio].filter(Boolean).join(", ");
    const linea = [
      "Tipo: " + labelOf(a.tipo),
      "Detalle: " + detailOf(a),
      "Servicios: " + serviciosLabel(a),
      "Horario: " + horarioLabel(a),
      "Urgencia: " + labelOf(a.cuando),
      "Empresa actual: " + (a.empresa === "cambiar" ? "Sí, quiere cambiar" : "No"),
      "Ciudad: " + ciudad
    ].join(" | ");
    let quien = "Nombre: " + (a.nombre || "") + " | Cargo: " + labelOf(a.cargo) + " | Tel: " + (a.telefono || "");
    if (a.correo) quien += " | Correo: " + a.correo;
    return priority(a) + "\nHola SERUMA, quiero una cotización.\n" + linea + "\n" + quien;
  }
  function waHref(text) {
    return "https://wa.me/" + SERUMA_WA + "?text=" + encodeURIComponent(text);
  }

  function field(name, title, type, value, extra) {
    return '<label>' + esc(title) + '<input name="' + name + '" type="' + type + '" value="' + esc(value) + '"' + (extra || "") + "></label>";
  }

  function paintOptions(step) {
    const many = step.options.length >= 4 ? " cols-2" : "";
    const chosen = step.kind === "multi" ? (answers.servicios || []) : [answers[step.id]];
    const html = step.options.map((item) => {
      const on = chosen.indexOf(item.id) !== -1;
      const mark = item.icon || '<span class="q-mark">' + esc(item.label.slice(0, 2)) + "</span>";
      return '<button type="button" class="q-opt' + (on ? " is-on" : "") + '" data-field="' + esc(step.id) + '" data-option="' + esc(item.id) + '" aria-pressed="' + (on ? "true" : "false") + '">' + mark + "<span>" + esc(item.label) + "</span></button>";
    }).join("");
    return '<div class="q-options' + many + '" role="group" aria-label="' + esc(step.ask) + '">' + html + "</div>";
  }

  function ready(step) {
    if (!step) return false;
    if (step.kind === "group") return step.parts.every(ready);
    if (step.kind === "single") return !!answers[step.id];
    if (step.kind === "multi") return (answers.servicios || []).length > 0;
    if (step.kind === "texto") return (answers.otroTexto || "").trim().length >= 3;
    if (step.kind === "lugar") return (answers.ciudad || "").trim().length >= 2 && (answers.barrio || "").trim().length >= 2;
    if (step.kind === "datos") {
      const mailOk = !answers.correo || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(answers.correo);
      return (answers.nombre || "").trim().length >= 2 && !!answers.cargo && (answers.telefono || "").trim().length >= 7 && mailOk && !!answers.datos;
    }
    return false;
  }

  function paintPart(part, hideAsk) {
    let html = '<div class="q-block">';
    if (!hideAsk) html += "<h4>" + esc(part.ask) + "</h4>";
    if (part.kind === "single" || part.kind === "multi") html += paintOptions(part);
    if (part.kind === "texto") {
      html += '<div class="q-fields"><label>Cuéntanos el sitio<textarea id="q-otro" rows="3" maxlength="160" placeholder="Colegio, clínica, parqueadero…">' + esc(answers.otroTexto || "") + "</textarea></label></div>";
    }
    if (part.kind === "lugar") {
      html += '<div class="q-fields">' + field("ciudad", "Ciudad", "text", answers.ciudad || "", ' id="q-ciudad" autocomplete="address-level2"') +
        field("barrio", "Barrio o sector", "text", answers.barrio || "", ' id="q-barrio"') + "</div>";
    }
    if (part.kind === "multi") html += '<p class="q-note">Puedes elegir más de uno.</p>';
    return html + "</div>";
  }

  function seedLabels(flow) {
    flow.forEach((step) => {
      remember(step.options);
      (step.parts || []).forEach((part) => remember(part.options));
    });
    remember([
      opt("conjunto", "Conjunto residencial"), opt("edificio", "Edificio u oficinas"),
      opt("institucion", "Institución (colegio, clínica, entidad)"), opt("comercio", "Comercio"), opt("otro", "Otro"),
      opt("ya", "De inmediato"), opt("mes", "Este mes"), opt("comparando", "Estoy comparando"),
      opt("cambiar", "Sí, quiero cambiar"), opt("administrador", "Administrador"), opt("gerente", "Gerente"),
      opt("consejo", "Consejo de administración"), opt("cargo-otro", "Otro"),
      opt("24", "24 horas"), opt("noche", "Solo de noche"), opt("dia", "Solo de día"),
      opt("nose", "No sé, asesórenme"), opt("1", "1"), opt("2", "2"), opt("3+", "3 o más"),
      opt("diario", "Diario"), opt("3semana", "3 veces por semana"), opt("semanal", "Semanal"),
      opt("pequeno", "Pequeño"), opt("mediano", "Mediano"), opt("grande", "Grande"),
      opt("1-10", "1 a 10"), opt("11-30", "11 a 30"), opt("31-80", "31 a 80"), opt("80+", "Más de 80"),
      opt("1-5", "1 a 5"), opt("6-15", "6 a 15"), opt("15+", "Más de 15")
    ]);
    SERVICIOS.forEach((name) => remember([opt(slug(name), name)]));
  }

  function render(focusIt) {
    const flow = buildFlow(answers);
    seedLabels(flow);
    const final = index >= flow.length;
    const step = final ? null : flow[Math.max(0, Math.min(index, flow.length - 1))];
    const total = 5;
    const current = final ? total : Math.min(total, index + 1);
    countEl.textContent = final ? "Listo" : "Paso " + current + " de " + total;
    fill.style.width = (final ? 100 : Math.round((current / total) * 100)) + "%";
    bar.setAttribute("aria-valuemax", String(total));
    bar.setAttribute("aria-valuenow", String(current));
    bar.setAttribute("aria-valuetext", countEl.textContent);

    let body = "";
    if (final) {
      const text = message(answers);
      body = '<h3 id="q-title" tabindex="-1">Tu <em class="accent">esquema</em> sugerido</h3><p class="q-summary">' + esc(scheme(answers)) + "</p>" +
        '<div class="q-actions"><a class="btn" id="q-wa" data-send target="_blank" rel="noopener" href="' + esc(waHref(text)) + '">Enviar por WhatsApp</a>' +
        '<a class="btn btn-line q-back" id="q-mail" data-send href="' + esc("mailto:" + SERUMA_MAIL + "?subject=" + encodeURIComponent("Cotización SERUMA") + "&body=" + encodeURIComponent(text)) + '">Enviar por correo</a></div>' +
        '<p class="q-note">El correo de destino sigue en confirmación: <span class="confirm">[CONFIRMAR]</span> ' + esc(SERUMA_MAIL) + ".</p>" +
        '<div class="q-nav"><button type="button" class="btn btn-line q-back" data-back>Atrás</button></div>';
    } else {
      body = '<h3 id="q-title" tabindex="-1">' + esc(step.ask) + "</h3>";
      if (step.kind === "group") {
        step.parts.forEach((part, at) => { body += paintPart(part, at === 0 && part.ask === step.ask); });
      }
      if (step.kind === "single" || step.kind === "multi") body += paintOptions(step);
      if (step.kind === "datos") {
        const cargos = [
          opt("administrador", "Administrador", I.user),
          opt("gerente", "Gerente", I.user),
          opt("consejo", "Consejo de administración", I.user),
          opt("cargo-otro", "Otro", I.otro)
        ];
        remember(cargos);
        body += '<p class="q-note">Cargo</p>' + paintOptions({ id: "cargo", ask: "Cargo", kind: "single", options: cargos });
        body += '<div class="q-fields">' +
          field("nombre", "Nombre", "text", answers.nombre || "", ' id="q-nombre" autocomplete="name"') +
          field("telefono", "Teléfono", "tel", answers.telefono || "", ' id="q-telefono" autocomplete="tel"') +
          field("correo", "Correo (opcional)", "email", answers.correo || "", ' id="q-correo" autocomplete="email"') +
          "</div>" +
          '<label class="q-check"><input type="checkbox" id="q-datos"' + (answers.datos ? " checked" : "") + '><span>Acepto el <a href="privacidad.html">tratamiento de datos personales</a> (Ley 1581 de 2012).</span></label>';
      }
      body += '<p class="q-error" id="q-error" hidden></p>';
      body += '<div class="q-nav">' + (index > 0 ? '<button type="button" class="btn btn-line q-back" data-back>Atrás</button>' : "") +
        '<button type="button" class="btn" data-next>Continuar</button></div>';
    }
    stage.innerHTML = '<div class="q-screen">' + body + "</div>";
    save();
    bind(step, final);
    if (focusIt && booted) {
      const title = document.getElementById("q-title");
      if (title) title.focus({ preventScroll: true });
      const header = 72;
      const h2 = document.querySelector("#contacto h2");
      const card = document.querySelector(".q-screen");
      if (h2 && card) {
        const h2Doc = h2.getBoundingClientRect().top + window.scrollY;
        const cardBottom = card.getBoundingClientRect().bottom + window.scrollY;
        const titleTop = h2Doc - header;
        const fitsWithTitle = cardBottom - titleTop <= window.innerHeight - 8;
        const quoterTop = root.getBoundingClientRect().top + window.scrollY - header;
        const top = Math.max(0, fitsWithTitle ? titleTop : quoterTop);
        const html = document.documentElement;
        const previous = html.style.scrollBehavior;
        html.style.scrollBehavior = "auto";
        try { window.scrollTo({ top: top, left: 0, behavior: "instant" }); }
        catch (err) { window.scrollTo(0, top); }
        html.style.scrollBehavior = previous;
      }
    }
    booted = true;
  }

  function showError(text) {
    const box = document.getElementById("q-error");
    if (!box) return;
    box.hidden = !text;
    box.textContent = text || "";
  }

  function bind(step, final) {
    const back = stage.querySelector("[data-back]");
    if (back) back.addEventListener("click", () => { index = Math.max(0, index - 1); render(true); });
    stage.querySelectorAll("[data-send]").forEach((link) => {
      link.addEventListener("click", () => wipe());
    });
    if (final) return;
    stage.querySelectorAll("[data-option]").forEach((button) => {
      button.addEventListener("click", () => {
        const field = button.getAttribute("data-field");
        choose(field, button.getAttribute("data-option"), field === "servicios" ? "multi" : "single");
      });
    });
    stage.querySelectorAll(".q-options").forEach((group) => {
      group.addEventListener("keydown", (event) => {
        const items = [...group.querySelectorAll("[data-option]")];
        const at = items.indexOf(document.activeElement);
        if (at < 0) return;
        if (event.key === "ArrowDown" || event.key === "ArrowRight") {
          event.preventDefault();
          items[(at + 1) % items.length].focus();
        } else if (event.key === "ArrowUp" || event.key === "ArrowLeft") {
          event.preventDefault();
          items[(at - 1 + items.length) % items.length].focus();
        }
      });
    });
    const next = stage.querySelector("[data-next]");
    if (next) next.addEventListener("click", () => advance(step));
    const map = {
      "q-otro": "otroTexto", "q-ciudad": "ciudad", "q-barrio": "barrio",
      "q-nombre": "nombre", "q-telefono": "telefono", "q-correo": "correo"
    };
    Object.keys(map).forEach((id) => {
      const input = document.getElementById(id);
      if (!input) return;
      input.addEventListener("input", () => { answers[map[id]] = input.value; save(); });
    });
    const datos = document.getElementById("q-datos");
    if (datos) datos.addEventListener("change", () => { answers.datos = datos.checked; save(); });
  }

  function choose(field, id, kind) {
    const flowNow = buildFlow(answers);
    const stepNow = flowNow[index];
    const wasReady = stepNow && ready(stepNow);

    if (kind === "multi") {
      let list = (answers.servicios || []).slice();
      const at = list.indexOf(id);
      if (at === -1) list.push(id); else list.splice(at, 1);
      answers.servicios = list;
      if (list.indexOf(ASEO_ID) === -1) delete answers.frecuencia;
      save();
      render(false);
      const again = stage.querySelector('[data-option="' + CSS.escape(id) + '"]');
      if (again) again.focus();
      return;
    }
    if (field === "tipo" && answers.tipo !== id) {
      ["porterias", "torres", "pisos", "tamano", "camarasHoy", "otroTexto", "servicios", "horario", "frecuencia"].forEach((key) => { delete answers[key]; });
    }
    answers[field] = id;
    save();
    const flowAfter = buildFlow(answers);
    const stepAfter = flowAfter[index];
    if (stepAfter && stepAfter.kind === "single") {
      index += 1;
      render(true);
      return;
    }
    if (stepAfter && stepAfter.kind === "group" && ready(stepAfter) && !wasReady) {
      index += 1;
      render(true);
      return;
    }
    render(false);
    const again = stage.querySelector('[data-option="' + CSS.escape(id) + '"]');
    if (again) again.focus();
  }

  function advance(step) {
    if (step.kind === "datos") {
      const mail = (answers.correo || "").trim();
      answers.correo = mail;
      if ((answers.nombre || "").trim().length < 2) return showError("Escribe tu nombre.");
      if (!answers.cargo) return showError("Elige el cargo.");
      if ((answers.telefono || "").trim().length < 7) return showError("Escribe un teléfono.");
      if (mail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(mail)) return showError("Escribe un correo válido o déjalo vacío.");
      if (!answers.datos) return showError("Debes aceptar el tratamiento de los datos.");
    } else if (!ready(step)) {
      const part = step.kind === "group" ? (step.parts.find((item) => !ready(item)) || step) : step;
      const ask = part.kind === "lugar" || part.kind === "texto"
        ? "Completa los campos para continuar."
        : (part.ask && step.kind === "group" ? "Falta responder: " + part.ask : "Elige una respuesta para continuar.");
      return showError(ask);
    }
    index += 1;
    render(true);
  }

  load();
  render(false);
  document.querySelectorAll("[data-quote]").forEach((link) => {
    link.addEventListener("click", (event) => {
      event.preventDefault();
      index = 0;
      save();
      render(true);
    });
  });
})();
