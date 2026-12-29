// Actualiza en index.html lo que leen Google y las IA: planes en HTML, pregunta de precios y datos estructurados.
// Úsalo después de cambiar PLANES, EXTRAS, AMEDIDA o las preguntas:  node herramientas/datos-google.mjs
import fs from "fs";
import vm from "vm";
const RUTA = new URL("../index.html", import.meta.url);
let html = fs.readFileSync(RUTA, "utf8");
const bloque = n => { const m = html.match(new RegExp("const " + n + " = ([\\[{][\\s\\S]*?\\n[\\]}]);")); if (!m) throw new Error("No encontré " + n); return vm.runInNewContext("(" + m[1] + ")"); };
const PLANES = bloque("PLANES"), EXTRAS = bloque("EXTRAS"), AMEDIDA = bloque("AMEDIDA");
const poner = (marca, texto) => { const re = new RegExp("(<!-- " + marca + ":inicio -->)[\\s\\S]*?(<!-- " + marca + ":fin -->)"); if (!re.test(html)) throw new Error("Falta la marca " + marca); html = html.replace(re, (_, a, b) => a + texto + b); };
const num = t => Number(t.replace(/\D/g, ""));

poner("planes", PLANES.map(p => `<div class="plan${p.pro ? " pro" : ""}"><h3>${p.id}</h3>${p.pro ? '<div class="best">El más completo</div>' : ""}<div class="p">${p.unico.p} <small>COP</small></div><div class="p2">Pago único<br>Desde el 2.º año <b>${p.unico.renov}</b></div><div class="time"><b>${p.tiempo}</b><br>desde que recibimos tu material completo</div><ul>${p.inc.map(i => `<li>${i}</li>`).join("")}<li class="no">Cambios después de publicar (se cotizan aparte)</li></ul></div>`).join(""));

const y = l => l.slice(0, -1).join(", ") + " y " + l.at(-1);
poner("precios", `<details><summary>¿Cuánto cuesta una página web para mi negocio?</summary><p>En pago único: ${y(PLANES.map(p => `${p.id}, ${p.unico.p}`)).replace(/, (\$)/g, " $1")}, con dominio propio incluido el primer año. En plan mensual con cambios: ${y(PLANES.map(p => `${p.id} con inicial de ${p.mensual.ini} y ${p.mensual.cuota} al mes`))}, con permanencia de 12 meses. La versión Premium a la medida va desde $2.500.000 en pago único. Son precios en pesos colombianos.</p></details>`);

const limpio = t => t.replace(/<[^>]+>/g, "").replace(/\s+/g, " ").trim();
const faq = [...html.slice(html.indexOf('id="faq"')).split("</section>")[0].matchAll(/<summary>([\s\S]*?)<\/summary>\s*<p>([\s\S]*?)<\/p>/g)].map(m => [limpio(m[1]), limpio(m[2])]);
const U = "https://webs.lvstudioapps.com/", ORG = { "@id": "https://lvstudioapps.com/#lvstudio" };
const oferta = (name, description, price, extra) => ({ "@type": "Offer", name, description, price, priceCurrency: "COP", url: U + "#planes", ...extra });
const datos = { "@context": "https://schema.org", "@graph": [
  { "@type": "Organization", ...ORG, name: "LV Studio", url: "https://lvstudioapps.com/", image: U + "images/og.jpg",
    description: "Estudio colombiano que crea apps, plantillas y páginas web para personas y pequeños negocios.",
    founder: { "@type": "Person", name: "Luis Vanegas" }, email: "lvstudio.apps@gmail.com", telephone: "+573187179215",
    address: { "@type": "PostalAddress", addressLocality: "Palmira", addressRegion: "Valle del Cauca", addressCountry: "CO" }, areaServed: { "@type": "Country", name: "Colombia" },
    contactPoint: { "@type": "ContactPoint", contactType: "ventas y soporte", telephone: "+573187179215", availableLanguage: "es", areaServed: "CO" },
    sameAs: ["https://www.instagram.com/lv.studio.apps", "https://www.tiktok.com/@lv.studio.apps"] },
  { "@type": "WebSite", "@id": U + "#web", url: U, name: "LV Studio · Páginas web", inLanguage: "es-CO", publisher: ORG },
  { "@type": "Service", "@id": U + "#servicio", name: "Páginas web para negocios", serviceType: "Diseño de páginas web", url: U, provider: ORG, areaServed: { "@type": "Country", name: "Colombia" },
    description: "Páginas web para negocios en Colombia con dominio propio, diseño para celular, botón de WhatsApp y agenda de citas en el plan Pro.",
    hasOfferCatalog: { "@type": "OfferCatalog", name: "Planes y extras", itemListElement: [
      ...PLANES.map(p => oferta(`Plan ${p.id}, pago único`, p.inc.join(". ") + ". " + p.tiempo + ".", num(p.unico.p))),
      ...PLANES.map(p => { const { price, ...o } = oferta(`Plan ${p.id}, mensual con cambios`, `Inicial de ${p.mensual.ini} y cuota de ${p.mensual.cuota} al mes. ${p.mensual.cambios}. Permanencia de 12 meses.`, 0);
        return { ...o, priceSpecification: [{ "@type": "PriceSpecification", name: "Inicial", price: num(p.mensual.ini), priceCurrency: "COP" }, { "@type": "UnitPriceSpecification", name: "Cuota mensual", price: num(p.mensual.cuota), priceCurrency: "COP", unitCode: "MON" }] }; }),
      { "@type": "Offer", name: "Premium a la medida, pago único", description: "Todo lo del plan Pro y un efecto interactivo diseñado para el negocio. Desde $2.500.000. Entrega en 15 a 20 días hábiles.", priceCurrency: "COP", priceSpecification: { "@type": "PriceSpecification", minPrice: 2500000, priceCurrency: "COP" }, url: U + "demo-spa" },
      ...EXTRAS.map(x => oferta(x.id, x.d, num(x.p))),
      ...AMEDIDA.map(x => ({ "@type": "Offer", name: x.id + " (a la medida)", description: x.d + " Se cotiza según el proyecto.", url: U + "#algo-mas" }))
    ] } },
  { "@type": "FAQPage", "@id": U + "#faq", inLanguage: "es-CO", mainEntity: faq.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })) }
] };
poner("datos-google", `\n<script type="application/ld+json">\n${JSON.stringify(datos, null, 1).replace(/</g, "\\u003c")}\n</script>\n`);
fs.writeFileSync(RUTA, html);
console.log(`Listo: ${PLANES.length} planes, ${EXTRAS.length} extras y ${faq.length} preguntas.`);
