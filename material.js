// Formulario de material (material.html). Guarda en Supabase, proyecto Academia-LV.
(function () {
  const SUPABASE_URL = "https://dpyaydojbnycnnvnzdjv.supabase.co", SUPABASE_KEY = "sb_publishable_7LiTxG5I2-4_dH-3bxcX1A_vfKOVdmj";
  const WHATSAPP = "573187179215", MAX = 5 * 1024 * 1024, MAX_FOTOS = 15, BORRADOR = "lv-material";
  const $ = id => document.getElementById(id), z = n => String(n).padStart(2, "0");
  const TEXTOS = ["negocio", "nombre", "whatsapp", "contrato", "colores", "servicios", "historia", "horarios", "direccion", "redes", "dominio", "referencias"];
  const arch = { logo: [], fotos: [], menu: [] };
  const estado = (t, tono) => { $("status").dataset.tone = tono || ""; $("status").textContent = t; };

  // Borrador de los textos, solo en esta pestaña; se borra al enviar
  try { const b = JSON.parse(sessionStorage.getItem(BORRADOR) || "{}"); TEXTOS.forEach(k => { if (b[k]) $(k).value = b[k]; }); } catch (e) {}
  const c = new URLSearchParams(location.search).get("contrato"); if (/^LV-\d{8}-[A-Z0-9]{5}$/.test(c || "")) $("contrato").value = c;
  $("form").addEventListener("input", () => { try { sessionStorage.setItem(BORRADOR, JSON.stringify(Object.fromEntries(TEXTOS.map(k => [k, $(k).value])))); } catch (e) {} });

  // Reduce las fotos a 2000 px y les quita la ubicación y demás datos ocultos
  async function preparar(f, conservaPng) {
    if (f.type === "application/pdf") { if (f.size > MAX) throw new Error("El PDF pesa más de 5 MB."); return { blob: new Blob([await f.arrayBuffer()], { type: f.type }), ext: "pdf" }; }
    const url = URL.createObjectURL(f);
    try {
      const img = new Image(); img.src = url;
      try { await img.decode(); } catch (e) { throw new Error("No pudimos abrir «" + f.name + "». Usa JPG o PNG."); }
      const png = conservaPng && f.type !== "image/jpeg";
      for (let lado = 2000; lado >= 700; lado = Math.round(lado * 0.7)) {
        const k = Math.min(1, lado / Math.max(img.naturalWidth, img.naturalHeight)), cv = document.createElement("canvas");
        cv.width = Math.max(1, Math.round(img.naturalWidth * k)); cv.height = Math.max(1, Math.round(img.naturalHeight * k));
        cv.getContext("2d").drawImage(img, 0, 0, cv.width, cv.height);
        const blob = await new Promise(r => cv.toBlob(r, png ? "image/png" : "image/jpeg", 0.85));
        cv.width = cv.height = 0;
        if (blob && blob.size <= MAX) return { blob, ext: png ? "png" : "jpg" };
      }
      throw new Error("«" + f.name + "» pesa demasiado.");
    } finally { URL.revokeObjectURL(url); }
  }
  function pintar(g) {
    const cont = $("t-" + g); cont.querySelectorAll("img").forEach(i => URL.revokeObjectURL(i.src)); cont.textContent = "";
    arch[g].forEach((a, i) => {
      const d = document.createElement("div"); d.className = "th" + (g === "logo" ? " logo" : "");
      if (a.ext === "pdf") { const s = document.createElement("span"); s.className = "file"; s.textContent = a.nombre; d.append(s); }
      else { const im = document.createElement("img"); im.alt = a.nombre; im.src = URL.createObjectURL(a.blob); d.append(im); }
      const b = document.createElement("button"); b.type = "button"; b.setAttribute("aria-label", "Quitar " + a.nombre); b.onclick = () => { arch[g].splice(i, 1); pintar(g); }; d.append(b); cont.append(d);
    });
    if (g === "fotos") $("cuenta").textContent = arch.fotos.length ? arch.fotos.length + " de " + MAX_FOTOS + " fotos" : "De 5 a 15 fotos de tu local, productos, trabajos o equipo. Si no tienes, sigue sin fotos.";
  }
  let ocupado = 0;
  Object.keys(arch).forEach(g => $("f-" + g).addEventListener("change", async e => {
    let fs = [...e.target.files], err = ""; e.target.value = ""; if (!fs.length) return;
    if (g === "fotos") { const libres = MAX_FOTOS - arch.fotos.length; if (fs.length > libres) { err = "El máximo son 15 fotos. Las demás no se agregaron."; fs = fs.slice(0, libres); } } else arch[g] = [];
    ocupado++; $("send").disabled = true; $("f-" + g + "-err").textContent = "Preparando…";
    for (const f of fs) { try { arch[g].push({ ...(await preparar(f, g === "logo")), nombre: f.name }); pintar(g); } catch (x) { err = x.message; } }
    pintar(g); $("f-" + g + "-err").textContent = err; if (!--ocupado) $("send").disabled = false;
  }));

  const reglas = {
    negocio: v => v.length >= 2 || "Escribe el nombre de tu negocio.",
    nombre: v => v.length >= 3 || "Escribe tu nombre completo.",
    whatsapp: v => /^[0-9+\s()-]{7,20}$/.test(v) || "Escribe un número de WhatsApp válido.",
    contrato: v => !v || /^LV-\d{8}-[A-Z0-9]{5}$/.test(v.toUpperCase()) || "El código se ve así: LV-20261228-ABCDE. Si no lo tienes, déjalo vacío.",
    servicios: v => v.length >= 3 || "Escribe al menos un servicio o producto."
  };
  const revisar = id => { const r = reglas[id]($(id).value.trim()), ok = r === true; $(id).setAttribute("aria-invalid", String(!ok)); $(id + "-err").textContent = ok ? "" : r; return ok; };
  Object.keys(reglas).forEach(id => $(id).addEventListener("blur", () => revisar(id)));

  const nuevoCodigo = () => { const d = new Date(), a = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"; let r = ""; crypto.getRandomValues(new Uint8Array(10)).forEach(b => r += a[b % 32]); return "MT-" + d.getFullYear() + z(d.getMonth() + 1) + z(d.getDate()) + "-" + r; };
  let sb, codigo = "", pendientes = [];
  async function subir() {
    const total = pendientes.length, falla = []; $("barra").hidden = !total;
    for (let i = 0; i < total; i++) {
      estado("Subiendo archivo " + (i + 1) + " de " + total + ". No cierres esta página."); $("barra").value = 100 * i / total;
      const p = pendientes[i]; let ok = false;
      for (let v = 0; v < 2 && !ok; v++) {
        try { const r = await sb.storage.from("materiales").upload(codigo + "/" + p.ruta, p.blob, { contentType: p.blob.type, upsert: false }); ok = !r.error || /exist|duplicate/i.test(r.error.message); } catch (e) {}
      }
      if (!ok) falla.push(p);
    }
    $("barra").hidden = true; pendientes = falla; estado("");
  }
  function fin(guardado, d) {
    $("done-t").textContent = !guardado ? "Falta un paso" : pendientes.length ? "Faltan algunos archivos" : "Material enviado";
    $("code").parentElement.hidden = !guardado; $("code").textContent = codigo;
    $("done-msg").textContent = !guardado ? "No pudimos guardar tu material. Toca el botón para enviarnos los textos por WhatsApp y adjunta allí tus fotos."
      : pendientes.length ? "Recibimos tus textos, pero " + (pendientes.length === 1 ? "no subió 1 archivo" : "no subieron " + pendientes.length + " archivos") + ". Reintenta o envíalos por WhatsApp."
      : "Ya recibimos todo. Avísanos por WhatsApp y empezamos a revisarlo.";
    $("retry").hidden = !guardado || !pendientes.length;
    const m = guardado ? "Hola LV Studio, ya envié el material de " + d.negocio + ". Código: " + codigo + "." + (pendientes.length ? " Archivos que no subieron: " + pendientes.length + ". Los envío por aquí." : "")
      : "Hola LV Studio, este es el material de mi página.\n" + TEXTOS.filter(k => d[k]).map(k => $(k).labels[0].textContent.replace(" (opcional)", "") + ": " + d[k]).join("\n").slice(0, 3000);
    $("wa").href = "https://wa.me/" + WHATSAPP + "?text=" + encodeURIComponent(m);
    $("form").hidden = true; $("done").hidden = false; $("done").focus();
  }
  let datos = null;
  $("form").addEventListener("submit", async e => {
    e.preventDefault(); if (ocupado) return;
    const ok = Object.keys(reglas).map(revisar).every(Boolean), cas = $("datos").checked && $("permiso").checked;
    $("checks-err").textContent = cas ? "" : "Marca las dos casillas para continuar.";
    if (!ok || !cas) { (document.querySelector('[aria-invalid="true"]') || $(!$("datos").checked ? "datos" : "permiso")).focus(); return; }
    datos = {}; TEXTOS.forEach(k => datos[k] = $(k).value.trim() || null); if (datos.contrato) datos.contrato = datos.contrato.toUpperCase();
    pendientes = [...arch.logo.map(a => ({ ...a, ruta: "logo." + a.ext })), ...arch.menu.map(a => ({ ...a, ruta: "menu." + a.ext })), ...arch.fotos.map((a, i) => ({ ...a, ruta: "foto-" + z(i + 1) + "." + a.ext }))];
    $("send").disabled = true; estado("Enviando tus textos…");
    codigo = nuevoCodigo(); let guardado = false;
    try {
      sb = sb || supabase.createClient(SUPABASE_URL, SUPABASE_KEY, { auth: { persistSession: false, autoRefreshToken: false } });
      const r = await sb.from("materiales").insert({ codigo, ...datos, num_archivos: pendientes.length, autoriza_datos: true, permiso_fotos: true });
      if (r.error) throw r.error; guardado = true;
    } catch (err) {
      console.warn("No se guardó:", err);
      if (err && err.code === "P0001") { estado(err.message, "error"); $("send").disabled = false; return; }
    }
    if (guardado) { await subir(); try { sessionStorage.removeItem(BORRADOR); } catch (e) {} }
    fin(guardado, datos);
  });
  $("retry").addEventListener("click", async () => { $("retry").disabled = true; $("done-msg").textContent = "Reintentando…"; await subir(); $("retry").disabled = false; fin(true, datos); });
})();
