#!/usr/bin/env node
/* ============================================================
   AVISO DIARIO
   Les manda a los celulares suscriptos la notificación de que
   ya está la hoja del día. Lo corre .github/workflows/aviso.yml.

   Lee el index.html para saber qué hay hoy: si la hoja está vacía
   (vacaciones, o un día sin cargar) no manda nada.

   Necesita dos secrets del repo (Settings → Secrets → Actions):
     AVISOS_VAPID_PRIVADA   la llave privada de los avisos
     AVISOS_SUSCRIPCIONES   los códigos MAFIAPUSH1:… que da la app al
                            activar los avisos (uno por renglón)

   Variables para probar:  HOY=AAAA-MM-DD  SECO=1 (no manda, solo muestra)
                           TEXTO="…" (manda ese texto)  PRUEBA=true
   ============================================================ */
const fs = require("fs");
const path = require("path");

const RAIZ = path.resolve(__dirname, "..", "..");
const SITIO = process.env.SITIO || "https://meh889.github.io/Mafia/";
/* la llave pública no es secreta: es la misma que usa la app para suscribirse (T3.avisos) */
const PUBLICA = "BLR0DnA9AUFnDD6jMLV_6ExsXMm4mZ3BsCvYMZGR_Z_w0m8cv66dBHBKYkNLM_Tgo20SZec_q5IxOWMImpDH3UQ";

function hoyBA() {
  if (/^\d{4}-\d{2}-\d{2}$/.test(process.env.HOY || "")) return process.env.HOY;
  return new Intl.DateTimeFormat("en-CA", { timeZone: "America/Argentina/Buenos_Aires", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date());
}
function diaDelAnio(f) {
  const a = f.split("-").map(Number);
  return Math.round((Date.UTC(a[0], a[1] - 1, a[2]) - Date.UTC(a[0], 0, 1)) / 864e5);
}
function leerHoja(f) {
  const html = fs.readFileSync(path.join(RAIZ, "index.html"), "utf8");
  const estreno = (/estreno:\s*"(\d{4}-\d{2}-\d{2})"/.exec(html) || [])[1] || "2026-12-01";
  const m = new RegExp('^\\s*"' + f + '":\\s*(\\{.*\\})\\s*,?\\s*$', "m").exec(html);
  let dia = null;
  if (m) { try { dia = JSON.parse(m[1]); } catch (e) { dia = { ilegible: true }; } }
  return { estreno, dia };
}
function elegir(lista, n) { return lista[n % lista.length]; }

/* qué decir hoy, o por qué no decir nada */
function decidir(f, dia, estreno) {
  if (f < estreno) return { saltar: "los avisos arrancan el " + estreno };
  if (!dia) return { saltar: "hoy no hay hoja cargada" };
  const carta = String(dia.mensaje || "").trim();
  const juego = dia.actividad && dia.actividad.tipo;
  const n = diaDelAnio(f);
  if (!carta && !juego && !dia.evento && !dia.ilegible) {
    /* Diciembre (27/11/2026): sin cartas, eventos ni juegos. Lo de cada día es la ventanita del adviento (del 1 al 24)
       y el sobre de MafiaTCG; del 25 al 31, el sobre. Fuera de diciembre, una hoja vacía sigue sin avisar. */
    if (/^\d{4}-12-(0[1-9]|1\d|2[0-4])$/.test(f)) return { body: elegir(["Hay ventanita nueva en el adviento.", "Ya se puede abrir la ventanita de hoy.", "Ventanita nueva. Y un sobre esperando."], n) };
    if (/^\d{4}-12-(2[5-9]|3[01])$/.test(f)) return { body: elegir(["Hay sobre nuevo en MafiaTCG.", "Un sobre esperando en MafiaTCG."], n) };
    return { saltar: "la hoja de hoy no tiene nada" + (dia.cartel ? " (solo el cartel)" : "") };
  }
  if (dia.evento) return { body: elegir(["Hoy no es una hoja cualquiera.", "Hoy pasa algo en el cuaderno.", "Abrí el cuaderno: hoy hay algo distinto."], n) };
  if (carta && dia.sellado) return { body: elegir(["Hay carta, pero viene con cinta: primero el juego.", "Te escribí. Para leerla hay que ganar primero."], n) };
  if (carta) return { body: elegir(["Te escribí. Está en el cuaderno.", "Hay carta nueva en el cuaderno.", "Ya está la hoja de hoy. Con carta."], n) };
  return { body: elegir(["Ya está la hoja de hoy.", "Hoja nueva en el cuaderno. Y un sobre esperando.", "El juego de hoy ya está. El sobre también.", "Hay hoja nueva en el cuaderno."], n) };
}

/* acepta los códigos MAFIAPUSH1:… (separados por espacios, comas o renglones). Es tolerante con lo que se cuela al
   copiar y pegar desde el celular (1/12/2026: el primer código pegado no se pudo leer): saltos de renglón en el medio
   del código, espacios invisibles y texto de más alrededor (como el "🔔 Activé los avisos…" del WhatsApp). */
function trozos(crudo) {
  const limpio = String(crudo || "").replace(/[\s\u200B-\u200D\u2060\uFEFF]+/g, "");
  /* lo que viene después de cada «MAFIAPUSH1:» (sin importar mayúsculas ni qué dos puntos puso el teclado) y, por si el
     prefijo llegó cambiado, cualquier tira larga que pueda ser un código */
  const t = limpio.split(/mafiapush1[:：﹕꞉]?/i).slice(1).map((x) => (/^[A-Za-z0-9_-]*/.exec(x) || [""])[0]);
  (limpio.match(/[A-Za-z0-9_-]{100,}/g) || []).forEach((x) => t.push(x.replace(/^mafiapush1/i, "")));
  return t;
}
function leerCodigo(t) {
  try {
    const o = JSON.parse(Buffer.from(t, "base64url").toString("utf8"));
    if (o && /^https:\/\//.test(o.e || "") && o.p && o.a) return { endpoint: o.e, keys: { p256dh: o.p, auth: o.a } };
  } catch (e) { /* código roto */ }
  return null;
}
function suscripciones(crudo) {
  const subs = [], vistos = {};
  trozos(crudo).forEach((t) => { const s = leerCodigo(t); if (s && !vistos[s.endpoint]) { vistos[s.endpoint] = 1; subs.push(s); } });
  return subs;
}
/* la llave privada: como el código, puede llegar con algo de más al pegarla desde el celular. Se prueba cada tira con
   forma de llave y se queda con la que corresponde a PUBLICA (así no hay forma de equivocarse de pedazo). */
/* las pruebas (d-envio) usan un par de llaves propio */
function publica() { return process.env.PUBLICA_PRUEBA || PUBLICA; }
function llavePrivada(crudo) {
  const c = String(crudo || "").replace(/[\s\u200B-\u200D\u2060\uFEFF]+/g, " ");
  const crypto = require("crypto");
  for (const t of c.match(/[A-Za-z0-9_-]{40,46}/g) || []) {
    try {
      const b = Buffer.from(t, "base64url");
      if (b.length !== 32) continue;
      const e = crypto.createECDH("prime256v1"); e.setPrivateKey(b);
      if (e.getPublicKey().toString("base64url") === publica()) return t;
    } catch (e) { /* no es */ }
  }
  return "";
}
function porQueLaLlave(crudo) {
  const c = String(crudo || "").trim();
  if (!c) return "AVISOS_VAPID_PRIVADA está vacío";
  const tiras = (c.match(/[A-Za-z0-9_-]{20,}/g) || []).map((t) => t.length);
  return "AVISOS_VAPID_PRIVADA no tiene la llave que va con la app (" + c.length + " caracteres en total" +
    (tiras.length ? "; pedazos con forma de llave de " + tiras.join(", ") + " caracteres" : "") +
    "; la llave entera son 43 seguidos" + (c.includes("MAFIAPUSH1") || c.length > 300 ? "; parece un código de celular: ¿quedaron los dos secrets cruzados?" : ": ¿se cambió alguna letra al pegarla?") + ")";
}
/* por qué no se pudo leer: sin mostrar el secret (solo largos y formas) */
function diagnostico(crudo, privada) {
  const c = String(crudo || ""), out = [];
  if (!c.trim()) out.push("AVISOS_SUSCRIPCIONES está vacío");
  else {
    const t = trozos(c), llave = /^[A-Za-z0-9_-]{40,60}$/.test(c.trim());
    if (!t.length) out.push("AVISOS_SUSCRIPCIONES no tiene nada con forma de código (" + c.trim().length + " caracteres" + (llave ? "; parece la llave privada: ¿quedaron los dos secrets cruzados?" : "; empieza con «" + c.trim().slice(0, 12) + "»") + ")");
    else out.push("no pude leer ninguno de los " + t.length + " pedazos con forma de código (el más largo tiene " + Math.max.apply(null, t.map((x) => x.length)) + " caracteres; uno entero de iPhone tiene unos 440 después de «MAFIAPUSH1:»): ¿está cortado?");
  }
  const p = String(privada || "").trim();
  if (p && !/^[A-Za-z0-9_-]{42,44}$/.test(p)) out.push("AVISOS_VAPID_PRIVADA no tiene la forma de la llave (" + p.length + " caracteres; tiene que tener 43" + (p.includes("MAFIAPUSH1") ? "; tiene un código MAFIAPUSH1 adentro: ¿quedaron cruzados?" : "") + ")");
  return out;
}
function carga(titulo, cuerpo) {
  /* formato "declarativo": iOS 18.4+ lo muestra solo; en los demás lo muestra sw.js */
  return JSON.stringify({ web_push: 8030, notification: { title: titulo, body: cuerpo, navigate: SITIO, lang: "es-AR", dir: "ltr", silent: false } });
}

/* enviar: solo para las pruebas, que pasan un envío de mentira */
async function main(enviar) {
  const f = hoyBA();
  const textoLibre = String(process.env.TEXTO || "").trim();
  const prueba = /^(1|true|si|sí)$/i.test(String(process.env.PRUEBA || "").trim());
  const seco = /^(1|true)$/i.test(String(process.env.SECO || "").trim());
  let cuerpo;
  if (textoLibre) cuerpo = textoLibre.slice(0, 180);
  else if (prueba) cuerpo = "Prueba de aviso. Si ves esto, funciona.";
  else {
    const h = leerHoja(f);
    const d = decidir(f, h.dia, h.estreno);
    if (d.saltar) { console.log(f + ": no mando nada — " + d.saltar + "."); return; }
    cuerpo = d.body;
  }
  console.log(f + ": «" + cuerpo + "»");
  if (seco) { console.log("(en seco: no se manda)"); return; }

  const privada = llavePrivada(process.env.VAPID_PRIVADA);
  const subs = suscripciones(process.env.SUSCRIPCIONES);
  if (!privada || !subs.length) {
    console.log("No mando nada: falta " + [!privada ? "la llave en AVISOS_VAPID_PRIVADA" : "", !subs.length ? "algún código válido en AVISOS_SUSCRIPCIONES" : ""].filter(Boolean).join(" y ") + ".");
    if (!privada) console.log("  · " + porQueLaLlave(process.env.VAPID_PRIVADA));
    if (!subs.length) diagnostico(process.env.SUSCRIPCIONES, "").forEach((d) => console.log("  · " + d));
    process.exitCode = 1;   /* en rojo: así GitHub avisa por mail que algo falta */
    return;
  }
  if (!enviar) enviar = require("web-push").sendNotification;
  const opciones = { vapidDetails: { subject: SITIO, publicKey: publica(), privateKey: privada }, TTL: 12 * 3600, urgency: "normal", topic: "mafiapp-hoja" };
  let bien = 0;
  for (let i = 0; i < subs.length; i++) {
    const donde = "celular " + (i + 1) + " (" + new URL(subs[i].endpoint).host + ")";
    try {
      const r = await enviar(subs[i], carga("MafiApp", cuerpo), opciones);
      bien++;
      console.log("  ✓ " + donde + ": aceptado (" + r.statusCode + ")");
    } catch (e) {
      const cod = e && e.statusCode;
      const pista = cod === 404 || cod === 410 ? "la suscripción venció: en ese celular, taller → avisos → renovar, y reemplazar su código en AVISOS_SUSCRIPCIONES (o sacarlo, si ese celular ya no va)"
        : cod === 403 || cod === 401 ? "el servicio rechazó la llave: revisar AVISOS_VAPID_PRIVADA (si la llave cambió, renovar en ese celular)"
        : "sin detalle";
      console.log("  ✗ " + donde + ": " + (cod || (e && e.message) || "error") + " — " + pista + (e && e.body ? " · " + String(e.body).slice(0, 160) : ""));
    }
  }
  /* si a algún celular no le llegó, la corrida queda en rojo: GitHub manda un mail y acá se ve cuál fue */
  if (bien < subs.length) process.exitCode = 1;
  return { enviados: bien, fallidos: subs.length - bien };
}

if (require.main === module) main().catch((e) => { console.error(e && e.message || e); process.exit(1); });
module.exports = { decidir, suscripciones, diagnostico, llavePrivada, carga, leerHoja, PUBLICA, main };
