// Selector de colores de la web (sección #colores).
// Para agregar una paleta: [nombre, fondo, texto, forma, acento, texto sobre el acento, por qué funciona]
(function () {
  const SERIF = '"DM Serif Display", Georgia, serif', ANTON = 'Anton, Impact, sans-serif', SANS = '"Public Sans", system-ui, sans-serif';
  const TIPOS = {
    barberia: {
      n: "Barbería", neg: "Tu Barbería", font: ANTON, w: 400, size: "8.4cqw", lh: 1.2, caso: "uppercase", r: "0px",
      menu: ["Servicios", "Equipo", "Horarios"], tit: "Corte clásico, <b>actitud</b> nueva", sub: "Corte, barba y navaja. Reserva en segundos.", btn: "Reservar turno",
      serv: [["Corte clásico", "$25.000"], ["Corte y barba", "$38.000"], ["Afeitado", "$20.000"]],
      art: '<rect class="m" x="62" y="14" width="76" height="22" rx="11"/><rect class="m" x="62" y="164" width="76" height="22" rx="11"/><rect class="m" x="70" y="42" width="60" height="116"/><g clip-path="url(#pvc)"><path class="a" d="M70 74l60-34v22l-60 34zM70 118l60-34v22l-60 34zM70 162l60-34v22l-60 34z"/></g><clipPath id="pvc"><rect x="70" y="42" width="60" height="116"/></clipPath>',
      pal: [
        ["Carbón y mostaza", "#17171B", "#FFFFFF", "#33333B", "#FFC414", "#17171B", "El fondo oscuro se ve sobrio y la mostaza señala dónde reservar."],
        ["Crema y vino", "#F8EEDC", "#3A1218", "#5E1420", "#B3202E", "#FFFFFF", "Aire de barbería tradicional, con un rojo que lleva al botón."],
        ["Azul noche y cobre", "#12203A", "#F6F1E7", "#24365A", "#E08A4B", "#12203A", "El cobre se siente cálido sobre el azul y no cansa la vista."],
        ["Blanco y verde botella", "#FFFFFF", "#12241C", "#17432F", "#1B7A4B", "#FFFFFF", "Limpio y fresco: el verde aparece solo donde importa."]
      ]
    },
    restaurante: {
      n: "Restaurante", neg: "Tu Restaurante", font: SERIF, w: 400, size: "8cqw", caso: "none", r: "99px",
      menu: ["Menú", "Reservas", "Domicilios"], tit: "La sazón que se pide <b>dos veces</b>", sub: "Cocina de casa, todos los días. Pide o reserva tu mesa.", btn: "Pedir ahora",
      serv: [["Almuerzo del día", "$18.000"], ["Sancocho", "$26.000"], ["Para compartir", "$42.000"]],
      art: '<path class="l" d="M72 66c-10-12 10-20 0-34M100 60c-10-12 10-20 0-34M128 66c-10-12 10-20 0-34"/><path class="a" d="M38 100a24 24 0 0 1 44-12 24 24 0 0 1 40-4 24 24 0 0 1 40 16z"/><path class="m" d="M20 100h160a80 74 0 0 1-52 68v12H72v-12a80 74 0 0 1-52-68z"/><path class="ls" d="M44 122a60 50 0 0 0 26 28"/>',
      pal: [
        ["Crema, vino y albahaca", "#FCEBC7", "#6B0F20", "#7A1022", "#1F7A35", "#FFFFFF", "El vino abre el apetito a la vista y el verde separa el botón del resto."],
        ["Maíz y ají", "#FFF6DC", "#3B1D0E", "#F2B632", "#C4301C", "#FFFFFF", "Alegre y popular: el rojo ají dice «pide aquí»."],
        ["Noche y brasa", "#1C1512", "#FBF1E6", "#3A2A22", "#FF8A3D", "#1C1512", "Para asados y cenas: la brasa brilla sobre el fondo oscuro."],
        ["Blanco y mar", "#FFFFFF", "#0E2F44", "#0F5C7A", "#C4431F", "#FFFFFF", "Fresco, ideal para pescados: el coral resalta sobre el azul."]
      ]
    },
    psicologia: {
      n: "Consultorio", neg: "Tu Consultorio", font: SERIF, w: 400, size: "7.6cqw", caso: "none", r: "10px",
      menu: ["Enfoque", "Servicios", "Agenda"], tit: "Un espacio para <b>hablar con calma</b>", sub: "Atención presencial y virtual. Elige día y hora.", btn: "Agendar cita",
      serv: [["Individual", "50 minutos"], ["Pareja", "60 minutos"], ["Virtual", "50 minutos"]],
      art: '<path class="m" d="M52 96V62a30 30 0 0 1 30-30h36a30 30 0 0 1 30 30v34z"/><path class="m" d="M24 104a18 18 0 0 1 36 0v18h80v-18a18 18 0 0 1 36 0v40a14 14 0 0 1-14 14H38a14 14 0 0 1-14-14z"/><rect class="m" x="42" y="154" width="12" height="24" rx="5"/><rect class="m" x="146" y="154" width="12" height="24" rx="5"/><rect class="a" x="76" y="72" width="48" height="44" rx="10" transform="rotate(-8 100 94)"/><path class="ls" d="M60 124h80"/>',
      pal: [
        ["Salvia y terracota", "#F3F4EA", "#22382E", "#7FA08A", "#A84A2B", "#FFFFFF", "Tonos naturales que bajan el ruido; la terracota guía hacia la cita."],
        ["Celeste y durazno", "#EEF6FB", "#17334A", "#8DBBD8", "#FFB08A", "#17334A", "Se siente tranquilo, y el durazno le quita lo frío."],
        ["Lila y ciruela", "#F6F1FA", "#35204A", "#B9A2D3", "#7A3E9D", "#FFFFFF", "Cercano y delicado, con un solo color fuerte."],
        ["Arena y azul petróleo", "#F7F0E4", "#143B44", "#1D5663", "#E9B44C", "#143B44", "Serio sin ser distante; el dorado marca el botón."]
      ]
    },
    belleza: {
      n: "Uñas y belleza", neg: "Tu Salón", font: SERIF, w: 400, size: "8cqw", caso: "none", r: "99px",
      menu: ["Diseños", "Precios", "Citas"], tit: "Tus manos <b>hablan de ti</b>", sub: "Semipermanente, acrílicas y diseños a tu gusto.", btn: "Separar mi cita",
      serv: [["Semipermanente", "$45.000"], ["Acrílicas", "$95.000"], ["Pedicure", "$40.000"]],
      art: '<path class="m" d="M82 16h36a6 6 0 0 1 6 6l5 66H71l5-66a6 6 0 0 1 6-6z"/><rect class="m" x="78" y="92" width="44" height="12"/><path class="a" d="M78 108h44c26 8 38 24 38 46v18a14 14 0 0 1-14 14H54a14 14 0 0 1-14-14v-18c0-22 12-38 38-46z"/><path class="l" d="M60 160v-6c0-12 6-20 16-26"/>',
      pal: [
        ["Rosa y cereza", "#FDEFF1", "#4A1526", "#F3B6C3", "#B5123F", "#FFFFFF", "Femenino y directo: la cereza no pasa desapercibida."],
        ["Nude y chocolate", "#F8EEE6", "#3D251B", "#D9B49C", "#8A4B2D", "#FFFFFF", "Elegante y neutro, deja que tus diseños pongan el color."],
        ["Negro y fucsia", "#19131A", "#FFFFFF", "#3A2A3B", "#FF5FA8", "#19131A", "Atrevido: el fucsia brilla sobre el negro."],
        ["Menta y coral", "#EDF8F3", "#153B34", "#8FD0B9", "#C93F2E", "#FFFFFF", "Fresco y juvenil, con el coral como llamado."]
      ]
    },
    tienda: {
      n: "Tienda de ropa", neg: "Tu Tienda", font: SANS, w: 600, size: "7.6cqw", caso: "none", r: "4px",
      menu: ["Nuevo", "Mujer", "Hombre"], tit: "Ropa cómoda para <b>todos los días</b>", sub: "Escoge tu talla y pide por WhatsApp.", btn: "Ver catálogo",
      serv: [["Camiseta básica", "$39.900"], ["Jean recto", "$89.900"], ["Buzo oversize", "$79.900"]],
      art: '<path class="l" d="M100 44V34a11 11 0 1 0-11-11"/><path class="m" d="M76 46c8 14 40 14 48 0l28 12 30 38-26 20-14-14v82H58v-82l-14 14-26-20 30-38z"/><rect class="a" x="58" y="112" width="84" height="26"/>',
      pal: [
        ["Celeste y naranja", "#DDEFFB", "#10304A", "#4B9FDB", "#FF7A1A", "#10304A", "El celeste da calma y el naranja da ganas de tocar."],
        ["Blanco y rojo", "#FFFFFF", "#1B1B1F", "#E4E4E8", "#D3202B", "#FFFFFF", "Simple y comercial: lo rojo es lo que se compra."],
        ["Arena y oliva", "#F6F0E2", "#2E3018", "#B9B58A", "#59661F", "#FFFFFF", "Natural y relajado, para ropa cómoda o artesanal."],
        ["Tinta y limón", "#14162B", "#FFFFFF", "#2D3158", "#D8F24A", "#14162B", "Juvenil y urbano: el limón se ve desde lejos."]
      ]
    }
  };
  const $ = id => document.getElementById(id), web = $("pvWeb");
  if (!web) return;
  const est = { t: "barberia", p: 0, ac: true, nom: "" };

  // Contraste (WCAG) para elegir el color del dibujo sobre la forma
  const lum = h => { const c = [1, 3, 5].map(i => parseInt(h.substr(i, 2), 16) / 255).map(v => v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4)); return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]; };
  const con = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };

  const radio = (grupo, val, on, html) => '<label><input type="radio" name="' + grupo + '" value="' + val + '"' + (on ? " checked" : "") + ">" + html + "</label>";
  $("selTipos").innerHTML = Object.keys(TIPOS).map(k => radio("sel-tipo", k, k === est.t, TIPOS[k].n)).join("");

  function paletas() {
    $("selPals").innerHTML = TIPOS[est.t].pal.map((p, i) => radio("sel-pal", i, i === est.p,
      '<span class="sw" aria-hidden="true">' + [p[1], p[3], p[4]].map(c => '<i style="background:' + c + '"></i>').join("") + "</span><span>" + p[0] + "</span>")).join("");
  }
  function contenido() {
    const T = TIPOS[est.t];
    $("pvMenu").innerHTML = T.menu.map(m => "<span>" + m + "</span>").join("");
    $("pvTit").innerHTML = T.tit; $("pvSub").textContent = T.sub; $("pvBtn").textContent = T.btn;
    $("pvServ").innerHTML = T.serv.map(s => "<div><b>" + s[0] + "</b><span>" + s[1] + "</span></div>").join("");
    $("pvArt").innerHTML = '<svg viewBox="0 0 200 200">' + T.art + "</svg>";
    const v = { "--p-font": T.font, "--p-w": T.w, "--p-size": T.size, "--p-lh": T.lh || 1.08, "--p-case": T.caso, "--p-r": T.r };
    for (const k in v) web.style.setProperty(k, v[k]);
  }
  function pintar() {
    const T = TIPOS[est.t], [n, bg, ink, forma, ac, acInk, why] = T.pal[est.p], on = est.ac;
    const art = con(bg, forma) > con(ink, forma) ? bg : ink;
    const v = {
      "--p-bg": bg, "--p-ink": ink, "--p-shape": forma, "--p-art": art,
      "--p-art2": on ? ac : "color-mix(in srgb, " + art + " 55%, " + forma + ")",
      // el acento solo va en letras si se lee bien sobre el fondo
      "--p-hot": on && con(ac, bg) >= 4.5 ? ac : ink,
      "--p-btn": on ? ac : "transparent", "--p-btn-ink": on ? acInk : ink, "--p-btn-line": on ? ac : ink,
      "--p-line": "color-mix(in srgb, " + ink + " 22%, " + bg + ")"
    };
    for (const k in v) web.style.setProperty(k, v[k]);
    $("selWhy").textContent = on ? why : "Sin un color que resalte, el botón se pierde y cuesta saber dónde tocar.";
    const nom = est.nom.trim();
    $("pvLogo").textContent = nom || T.neg;
    const dom = nom.normalize("NFD").replace(/[^a-zA-Z0-9]/g, "").toLowerCase();
    $("pvUrl").textContent = (dom || "tunegocio") + ".com";
    $("pv").setAttribute("aria-label", "Página de ejemplo para " + T.n.toLowerCase() + " en " + n + (on ? "" : ", sin color que resalte"));
    $("selWa").href = "https://wa.me/" + WHATSAPP + "?text=" + encodeURIComponent(
      "Hola LV Studio, quiero mi página así:\n• Tipo de negocio: " + T.n + (nom ? "\n• Nombre: " + nom : "") +
      "\n• Colores: " + n + " (" + [bg, ink, forma].concat(on ? ac : []).join(", ") + ")" + (on ? "" : ", sin color que resalte") + "\n¿Qué plan me conviene?");
  }
  // Estadística sin datos personales: nunca se envía el nombre del negocio
  const medir = ev => { try { window.posthog && posthog.capture(ev, { negocio: TIPOS[est.t].n, paleta: TIPOS[est.t].pal[est.p][0], acento: est.ac }); } catch (e) {} };

  $("selTipos").addEventListener("change", e => { est.t = e.target.value; est.p = 0; paletas(); contenido(); pintar(); medir("selector_colores_cambio"); });
  $("selPals").addEventListener("change", e => { est.p = +e.target.value; pintar(); medir("selector_colores_cambio"); });
  $("selAcento").addEventListener("change", e => { est.ac = e.target.checked; pintar(); });
  $("selNombre").addEventListener("input", e => { est.nom = e.target.value; pintar(); });
  $("selWa").addEventListener("click", () => medir("selector_colores_whatsapp"));
  est.ac = $("selAcento").checked = true; est.nom = $("selNombre").value;
  paletas(); contenido(); pintar();
  $("colores").hidden = false;
})();
