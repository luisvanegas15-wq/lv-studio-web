// Contador de visitas de LV Studio. Suma totales por día, sin cookies ni datos de las personas.
// En la web del cliente: <script src="https://webs.lvstudioapps.com/visitas.js" defer></script>
(function () {
  var URL_API = "https://dpyaydojbnycnnvnzdjv.supabase.co/rest/v1/rpc/contar_visita", KEY = "sb_publishable_7LiTxG5I2-4_dH-3bxcX1A_vfKOVdmj";
  if (location.protocol !== "https:" || navigator.webdriver) return;
  try { if (localStorage.getItem("lv-no-contar") === "1") return; } catch (e) {}
  function origen() {
    var u = "", r = "", a = navigator.userAgent;
    try { u = (new URLSearchParams(location.search).get("utm_source") || "").toLowerCase(); } catch (e) {}
    try { r = document.referrer ? new URL(document.referrer).hostname.toLowerCase() : ""; } catch (e) {}
    var t = u || r;
    if (/chatgpt|openai|perplexity|claude|gemini|copilot/.test(t)) return "Asistentes de IA";
    if (/instagram|^ig$/.test(t) || (!t && /Instagram/.test(a))) return "Instagram";
    if (/facebook|^fb/.test(t) || (!t && /FBAN|FBAV/.test(a))) return "Facebook";
    if (/tiktok/.test(t) || (!t && /musical_ly|Bytedance|TikTok/i.test(a))) return "TikTok";
    if (/whatsapp|(^|\.)wa\.me$/.test(t)) return "WhatsApp";
    if (/google/.test(t)) return "Google";
    return !t ? "Directo" : "Otros";
  }
  // Una visita y un toque a WhatsApp por persona mientras tenga la pestaña abierta
  function una(k) { try { if (sessionStorage.getItem(k)) return false; sessionStorage.setItem(k, "1"); } catch (e) { if (una[k]) return false; una[k] = 1; } return true; }
  var o;
  try { o = sessionStorage.getItem("lv-origen"); } catch (e) {}
  if (!o) { o = origen(); try { sessionStorage.setItem("lv-origen", o); } catch (e) {} }
  function contar(tipo) {
    if (!una("lv-" + tipo)) return;
    fetch(URL_API, { method: "POST", keepalive: true, credentials: "omit", headers: { "Content-Type": "application/json", apikey: KEY }, body: JSON.stringify({ p_tipo: tipo, p_origen: o }) }).catch(function () {});
  }
  // Quien ya venía navegando esta misma web no cuenta como visita nueva
  var interna = false; try { interna = new URL(document.referrer).hostname.replace(/^www\./, "") === location.hostname.replace(/^www\./, ""); } catch (e) {}
  if (!interna) contar("visita");
  document.addEventListener("click", function (e) {
    var l = e.target.closest && e.target.closest("a[href]");
    if (l && /^(https?:\/\/(wa\.me|(api|web)\.whatsapp\.com)\/|whatsapp:)/i.test(l.href)) contar("whatsapp");
  }, true);
})();
