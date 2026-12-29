# Cómo actualizar esta web (lv-studio-web)

La web está lista para producción. Para cambios mensuales no hace falta rediseñar nada: solo se tocan estos puntos.

| Qué quieres cambiar | Dónde está | Qué se edita |
| --- | --- | --- |
| Precios, planes o lo que incluye cada plan | `index.html`, bloque `const PLANES = [...]` | Los valores `p`, `renov`, `ini`, `cuota` y la lista `inc` |
| Precio de la versión premium | `index.html`, sección `id="portafolio"`, pregunta del Premium, pie de `demo-spa.html`, `terminos.html` y `herramientas/datos-google.mjs` | Busca «2.500.000» y cámbialo en todos |
| Extras (link en bio, correo completo) | `index.html`, bloque `const EXTRAS = [...]` | `p`, `nota` y la descripción `d` |
| Funciones a la medida («¿Necesitas algo más?») | `index.html`, bloque `const AMEDIDA = [...]` | Nombre `id` y descripción `d` |
| Textos de pago único / mensual | `index.html`, bloque `const TXT = {...}` | `modo` y `legal` |
| Número de WhatsApp | `const WHATSAPP` en `index.html` y en cada demo | El número con 57 adelante |
| Formulario de material | `material.html` y `material.js`; se ve en `admin-material.html`; reglas en `supabase/materiales.sql` | Los campos del formulario deben coincidir con la tabla `materiales` |
| Estadísticas de un cliente Pro | Agregar su dominio en `admin-estadisticas.html` y poner `visitas.js` en su web | Reglas en `supabase/estadisticas.sql` |
| Preguntas frecuentes | `index.html`, sección `id="faq"` | Un bloque `<details>` por pregunta |
| Una demo nueva | Copiar una `demo-*.html`, cambiar textos y agregarla en la sección `id="portafolio"` | Captura en `images/demos/` |
| Selector de colores (negocios, textos y paletas de ejemplo) | `selector.js`, bloque `const TIPOS = {...}` | Una línea por paleta: nombre, fondo, texto, forma, acento, texto del botón y el porqué |
| Términos o privacidad | `terminos.html` y `privacidad.html` | Cambiar también la fecha "Vigente desde" y la constante `VERSION` en `contratar.html` |

## Datos para Google

Después de cambiar planes, precios, extras o preguntas, corre `node herramientas/datos-google.mjs`. Así Google y las IA leen los mismos precios que ven los clientes.

## Reglas para que no se dañe

1. Los colores y letras viven en `tokens.css`. No se escriben colores sueltos en las páginas (la excepción son las paletas de ejemplo de `selector.js`).
2. Si cambias los términos, cambia la fecha y la constante `VERSION` de `contratar.html`: así cada contrato firmado queda ligado a la versión que aceptó el cliente.
3. Las aceptaciones firmadas no se borran ni se editan (Supabase, tabla `aceptaciones` y carpeta `contratos`).
4. Después de cada cambio, abre la web en el celular y revisa: botones de WhatsApp, cambio de pago único/mensual, demos y firma.
