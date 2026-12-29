// Resumen de visitas para el cliente (estadisticas.html#clave)
(function () {
  const API = "https://dpyaydojbnycnnvnzdjv.supabase.co/rest/v1/rpc/ver_estadisticas", KEY = "sb_publishable_7LiTxG5I2-4_dH-3bxcX1A_vfKOVdmj";
  const $ = id => document.getElementById(id), NS = "http://www.w3.org/2000/svg", num = n => n.toLocaleString("es-CO");
  const el = (t, txt, c) => { const e = document.createElement(t); if (txt != null) e.textContent = txt; if (c) e.className = c; return e; };
  const s = (t, at) => { const e = document.createElementNS(NS, t); for (const k in at) e.setAttribute(k, at[k]); return e; };
  const fecha = (d, o) => new Date(d + "T12:00:00Z").toLocaleDateString("es-CO", { timeZone: "UTC", ...o });
  let dias = [], ancho = 0;

  function comparar(d, n, a, cuantos) {
    if ((new Date(d.hoy) - new Date(d.desde)) / 864e5 < cuantos * 2 - 1) return "Contando desde el " + fecha(d.desde, { day: "numeric", month: "long" });
    return n === a ? "Igual que los " + cuantos + " días anteriores" : num(Math.abs(n - a)) + (n > a ? " más" : " menos") + " que los " + cuantos + " días anteriores";
  }

  function pintar(d) {
    const mapa = {};
    d.filas.forEach(f => { const x = mapa[f.d] = mapa[f.d] || { visita: 0, whatsapp: 0 }; x[f.t] += f.n; });
    dias = Array.from({ length: 60 }, (_, i) => {
      const t = new Date(d.hoy + "T12:00:00Z"); t.setUTCDate(t.getUTCDate() - 59 + i);
      const k = t.toISOString().slice(0, 10), x = mapa[k] || { visita: 0, whatsapp: 0 };
      return { d: k, v: x.visita, w: x.whatsapp };
    });
    const suma = (a, b, k) => dias.slice(a, b).reduce((t, x) => t + x[k], 0);
    const v7 = suma(53, 60, "v"), v30 = suma(30, 60, "v"), w30 = suma(30, 60, "w");
    $("tit").textContent = d.nombre;
    $("sub").textContent = d.dominio + ". Actualizado hoy, " + fecha(d.hoy, { day: "numeric", month: "long", year: "numeric" }) + ".";
    $("tiles").replaceChildren(...[
      ["Visitas, 7 días", v7, comparar(d, v7, suma(46, 53, "v"), 7)],
      ["Visitas, 30 días", v30, comparar(d, v30, suma(0, 30, "v"), 30)],
      ["Tocaron WhatsApp", w30, v30 ? "En 30 días: " + num(Math.min(100, Math.round(w30 / v30 * 100))) + " de cada 100 visitas" : "En 30 días"]
    ].map(([l, v, c]) => { const t = el("div", null, "tile"); t.append(el("div", l, "l"), el("div", num(v), "v"), el("div", c, "c")); return t; }));

    const lim = dias[30].d, or = {};
    d.filas.forEach(f => { if (f.t === "visita" && f.d >= lim) or[f.o] = (or[f.o] || 0) + f.n; });
    const lista = Object.entries(or).sort((a, b) => b[1] - a[1]), max = lista.length ? lista[0][1] : 1;
    $("src").replaceChildren(...lista.map(([o, n]) => { const li = el("li"), c = el("div"), i = el("i"); i.style.width = n / max * 100 + "%"; c.append(i); li.append(el("span", o), c, el("span", num(n))); return li; }));
    $("srcp").textContent = lista.length ? "Últimos 30 días." : "Aún no hay visitas en los últimos 30 días.";
    $("tb").replaceChildren(...dias.slice(30).reverse().map(x => { const tr = el("tr"); tr.append(el("td", fecha(x.d, { weekday: "short", day: "numeric", month: "short" })), el("td", num(x.v)), el("td", num(x.w))); return tr; }));
    $("cont").hidden = false; grafico(); new ResizeObserver(grafico).observe($("plot"));
  }

  function grafico() {
    const p = $("plot"), W = p.clientWidth; if (!W || W === ancho) return; ancho = W;
    const H = 220, L = 36, B = 26, T = 34, ds = dias.slice(30), m = Math.max(4, ...ds.map(x => x.v));
    let paso = 1; for (const k of [1, 2, 5, 10, 20, 50, 100, 200, 500, 1000, 2000, 5000, 10000]) { paso = k; if (k * 4 >= m) break; }
    const tope = Math.ceil(m / paso) * paso, y = v => H - B - v / tope * (H - B - T), a = (W - L) / 30, g = Math.max(3, Math.min(24, a - 2));
    const sv = s("svg", { viewBox: "0 0 " + W + " " + H, height: H, role: "img", "aria-label": "Visitas por día en los últimos 30 días. El detalle está en la tabla." });
    const tip = el("div", null, "tip"); tip.hidden = true;
    const texto = (t, at) => { const e = s("text", at); e.textContent = t; sv.append(e); };
    for (let v = 0; v <= tope; v += paso) { sv.append(s("line", { class: "gl", x1: L, x2: W, y1: y(v), y2: y(v) })); texto(num(v), { x: L - 8, y: y(v) + 4, "text-anchor": "end" }); }
    const apagar = () => sv.querySelectorAll("g.on").forEach(q => q.classList.remove("on"));
    ds.forEach((x, i) => {
      const gr = s("g", {}), x0 = L + a * i + (a - g) / 2, h = H - B - y(x.v), r = Math.min(4, g / 2, h);
      if (x.v) gr.append(s("path", { class: "bar", d: "M" + x0 + " " + (H - B) + "v" + (r - h) + "q0 " + -r + " " + r + " " + -r + "h" + (g - 2 * r) + "q" + r + " 0 " + r + " " + r + "v" + (h - r) + "z" }));
      gr.append(s("rect", { class: "hit", x: L + a * i, y: T, width: a, height: H - B - T }));
      const ver = () => {
        apagar(); gr.classList.add("on"); tip.hidden = false;
        tip.textContent = fecha(x.d, { weekday: "short", day: "numeric", month: "short" }) + ": " + num(x.v) + (x.v === 1 ? " visita, " : " visitas, ") + num(x.w) + " a WhatsApp";
        tip.style.left = Math.max(0, Math.min(W - tip.offsetWidth, x0 + g / 2 - tip.offsetWidth / 2)) + "px";
      };
      gr.addEventListener("pointerenter", ver); gr.addEventListener("click", ver); sv.append(gr);
    });
    [0, 10, 20].forEach(i => texto(fecha(ds[i].d, { day: "numeric", month: "short" }), { x: L + a * i + (i ? a / 2 : 0), y: H - 6, "text-anchor": i ? "middle" : "start" }));
    texto("hoy", { x: W, y: H - 6, "text-anchor": "end" });
    p.onpointerleave = e => { if (e.pointerType === "mouse") { tip.hidden = true; apagar(); } };
    p.replaceChildren(sv, tip);
  }

  if (window.LV_EJEMPLO) return pintar(window.LV_EJEMPLO);
  addEventListener("hashchange", () => location.reload());
  const clave = location.hash.slice(1);
  if (!/^[0-9a-f]{32}$/.test(clave)) { $("sub").textContent = "Este enlace no está completo. Pídele a LV Studio tu enlace privado."; return; }
  fetch(API, { method: "POST", headers: { "Content-Type": "application/json", apikey: KEY }, body: JSON.stringify({ p_clave: clave }) })
    .then(r => { if (!r.ok) throw r.status; return r.json(); })
    .then(d => { if (d) pintar(d); else $("sub").textContent = "Este enlace ya no está activo. Escríbele a LV Studio."; })
    .catch(() => { $("sub").textContent = "No pudimos cargar tus estadísticas. Revisa tu conexión y recarga la página."; });
})();
