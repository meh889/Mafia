# MafiApp — guía para trabajar en este repo

App web romántica de un solo archivo (`index.html`) que Mati le hizo a Sofi. GitHub Pages la publica
desde `main` en https://meh889.github.io/Mafia/ y ella la usa como ícono en la pantalla de inicio de
su iPhone. **Todo lo que entra a `main` le llega a ella en minutos.**

## Cómo se trabaja
- Mati pide cambios cortos en castellano rioplatense ("cargá esta carta para hoy"). Se edita, se prueba
  en un navegador, se hace commit y push directo a `main`, y se le cuenta en pocas líneas, en voseo.
- Los textos que él dicta van literales; solo se corrigen errores de tipeo.
- Git: `user.name Claude`, `user.email noreply@anthropic.com`.
- Antes de pushear: `node .github/scripts/probar.cjs [AAAA-MM-DD …]` (usa Playwright). Sin fechas prueba
  hoy, los 10 días que siguen y las fechas importantes.
- Después de pushear: `gh run list -R meh889/Mafia -L 3` y esperar "Prueba y publicación" en verde
  (corre la misma prueba en Chromium y en WebKit, el motor del iPhone).
  Para revisar lo que quedó publicado: `gh workflow run prueba.yml -R meh889/Mafia --ref main -f vivo=true`.
- Cada push es una publicación, y la app abierta se recarga sola cuando ve una nueva: mejor juntar los
  cambios en un solo push. Cuando Mati pide "armemos todo y actualizás de una" (26/11/2026), se trabaja en commits
  locales y no se sube nada (tampoco a otra rama) hasta que él da el ok.

## Mapa de `index.html`
- `<head>`: arranque temprano (máquina del tiempo), `CONFIG` (todo el contenido editable) y los estilos.
- `CONFIG.dias["AAAA-MM-DD"]`: una línea por día, con un comentario arriba. Campos: `mensaje` (la carta),
  `sellado` (la carta se destapa al ganar), `actividad:{tipo,…}`, `evento`, `eventoArgs`, `nota`, `ponyta`,
  `foto`, `lugar`, `cartel` (texto = cartel de vacaciones · objeto `{titulo,texto,lista}` = cartel verde).
  Un día sin `actividad` no tiene juego. **En diciembre de 2026 todos dicen `eventoApagado` y `actividadApagada`**: están
  apagados a propósito (ver "La quema y diciembre").
- `CONFIG.t3`: la temporada actual, "el cuaderno" (1/10/2026 → 1/1/2027): `pin`, `estreno`, `whatsapp`,
  `tcg` (`premio`, `duelosPorDia`, `puntosPorVictoria`), `tienda` (`talonario`: hoy en `false`, lo sacó Mati;
  `precios`: pisa cualquier precio), `herraduras` (`cada`, `puntos`), `pedidos` (un talonario propio, si vuelve),
  datos del cumple del 16/12, etc.
- Scripts del `<body>`: el motor viejo con los juegos (`montarAlgo(a)`) y el cuaderno (`T3.*`: ponyta, mapa,
  adviento, maquina, eventos con `T3.registrarEvento`, cuaderno). Vienen minificados en líneas larguísimas:
  conviene buscar con Python y reemplazar cadenas exactas con `assert h.count(viejo) == 1`.
- Entre `/*<<EXTRAS-JS*/` y `/*EXTRAS-JS>>*/` (y `EXTRAS-CSS` en los estilos) está lo sumado en noviembre
  de 2026, legible y comentado: `T3.x` (base, con los audios: ver "Los audios"), `T3.actualizar`, `T3.respaldo`, `T3.taller`, `T3.vuelta`
  (contestar cartas, vales), `T3.tienda` (la pestaña verde; el cuaderno la sigue llamando `pedidos`), MafiaTCG
  (`T3.tcg` y cuatro módulos más: ver abajo), `T3.ropa` y `T3.herraduras` (ver "La tienda"), `T3.pou` (ver "La casita de Ponyta"), `T3.avisos`,
  `T3.viaje`, `T3.ventanitas` (ver "El adviento") y `T3.quema` (ver "La quema y diciembre").
  Lo que es para Sofi (TCG, tienda, contestar, avisos) aparece recién desde `CONFIG.t3.estreno`.
- `T3.viaje` (noviembre 2026): Ponyta se va de vacaciones. Desde `SALE`, la próxima corrida en su solapa es la
  de la ida: deja la herradura del día, no vuelve y queda una nota (los textos están arriba del bloque). Mientras
  no está, tampoco sale en el señalador, en "Ponyta dice" ni en el mapa de Olivos. Vuelve el día `VUELVE`
  (primer día del adviento). **El gorro es la sorpresa de la ventanita 1 del adviento: se lo pone recién cuando
  Sofi la abre** (antes no lo lleva en ningún lado, tampoco la Ponyta que adorna el calendario, y lo que dice ese
  día no lo nombra) y le dura hasta `GORRO_HASTA` (el 31/12: el 1 de enero se va todo lo de Navidad). Se guarda en
  `pv-t3-ponyta-viaje`.
  El módulo minificado de Ponyta solo pregunta: `T3.viaje.toca()`, `.ausente(f)`, `.conGorro(f)`, `.poner(…)`;
  el del adviento avisa con `T3.viaje.seAbrio(n,f)` y `T3.viaje.enSorpresa(velo,…)` (cuando muestra la sorpresa: si es
  la del gorro, suena el audio) y pregunta `T3.viaje.gorroPuesto()`.
- El adviento se despliega con `popup()` (módulo minificado del adviento): la caja cerrada, la tapa (la mitad de
  arriba) gira hasta abrirse y queda el calendario inclinado, que después se aplana. Tiene dos entradas: la pestaña
  y, la primera vez, tocar la ventanita del día en la hoja (a pantalla completa, con el botón de volver arriba).
  Mientras la tapa gira queda parada de frente y llega más alto que ya abierta: el encuadre baja lo justo (`dyS`) y,
  en pantallas chicas, además se aleja (`kS`), para que no se corte contra el borde ni pise el botón (25/11/2026: era
  lo que se veía mal "al iniciar el calendario"; `e.cjs` lo mide en las dos entradas). Para verlo cuadro por cuadro,
  igual en cualquier navegador: `T3.adviento.pagina(host,{popup:true,retraso:0,congelar:ms})`.

## La quema y diciembre (27/11/2026)
Lo pidió Mati, en tres mensajes: "ya que hay muchos días vacíos de carta, vamos a prender fuego el cuaderno: cuando Sofía
abra MafiApp el 1 de diciembre, una mini animación; que Ponyta entre corriendo prendiendo fuego del inicio hasta el fin de
noviembre, y yo te grabo un video mío para que aparezca post animación"; "los eventos que había para diciembre apagalos: es
adviento, tcg y pony y tienda"; "sin trivia ni nada de juegos".
- **Diciembre no tiene cartas, ni eventos, ni juegos.** En `CONFIG.dias`, cada día de diciembre dice `eventoApagado` y
  `actividadApagada` (con ese nombre nadie los lee: para prender uno se le saca el "Apagado"; incluye la foto del 23, el
  cupón del 29 y la nota de voz del 30, que iban como juego del día). Queda lo demás de la hoja: el cartel del 1/12 (sin
  "las cartas ahora se pueden contestar"), la nota del 3, lo que dice Ponyta y la ventanita. **El evento del 1 de enero
  (el Tomo 2) queda**: lo confirmó Mati.
- **"Los duelos no son juegos"** (lo aclaró Mati el 27/11): lo apagado son los juegos de la hoja (trivia, wordle, tetris…).
  Los duelos de MafiaTCG no se tocaron: 2 por día y 10 MafiaPoints por victoria, también en diciembre.
- Como no hay juego en la hoja, MafiaTCG da **un sobre por día** y nada más: el sobre extra se ganaba con el juego de la
  hoja, no con los duelos (la nota de bienvenida ya no promete "si ganás el juego del día, otro": `hayJuegos()` en
  `T3.tcg`). Y una hoja sin carta no se precinta aunque el día diga `sellado`.
- **Las hojas de diciembre son las de las ventanitas**: `T3.fechas` cuenta como hoja a todo día con carta, evento, juego
  **o ventanita** (del 1 al 24). Del 25 al 31 la hoja existe solo ese día (está en blanco) y después no queda en el cuaderno.
  **Del 25 al 30 esa hoja lleva un cartel** (17/12/2026, Mati): "Espero que te haya gustado diciembre, volvé el 31 y elegí
  Enero" (el cartel verde, sin título ni dibujo: `"cartel":{"titulo":"","dibujo":false,"texto":…}`). **El 31 el cartel es
  para elegir enero** (Mati: "el 31 abre y elige entre Mes de Dates —todas las semanas armo una date el viernes o sábado,
  yo invito pero es con pulga aventurera— y Mes de Delivery —con alguna sorpresa—"): `"cartel":{…,"elegir":{clave,mensaje,
  opciones}}` (`X.elegirHTML`, al lado de `X.cartel`). Marca una, confirma con "Esta quiero" (le manda el WhatsApp a él,
  como las citas) y no se cambia; se guarda en `pv-t3-elegir-enero` (`{id:"dates"|"delivery",f}`). Como esa hoja existe
  solo el 31, si ese día no elige, la app no se lo vuelve a preguntar. Lo prueba `j`.
  Los papeles y tintas especiales de esos días siguen (el 12/12 es la única hoja de papel negro del cuaderno: ahí el dibujo
  a lápiz de Ponyta y el "la de hoy" de la ventanita van en claro, con dos reglas al final de los estilos de la quema).
- **La quema** (`T3.quema`, EXTRAS; el video está en `videos/`): la primera vez que se abre el cuaderno desde `DIA` (1/12),
  al correr la tapa aparece la primera hoja (la del 30/7); Ponyta entra corriendo, da tres vueltas y se quema hoja por
  hoja, mes por mes; las pestañas de julio a noviembre arden una atrás de la otra y el fuego frena antes de la de
  diciembre. Ponyta termina colgada del señalador (vuelve ese día de las vacaciones: hasta que entra, el señalador cuelga
  solo). Dura 6,5 segundos. Después aparece **el video de Mati** (se toca para verlo, con sonido; va con un marco de papel
  chamuscado, una mecha que marca cuánto falta y Ponyta mirando desde arriba) y, al cerrarlo, la hoja del día se presenta
  como siempre, con el video pegado como una foto para volver a verlo. Lo nuevo (las pestañas del TCG, el adviento y la
  tienda) recién aparece ahí.
- **"Se quema todo"** (lo eligió Mati): desde ese momento el cuaderno arranca el 1/12. Lo anterior no se puede volver a ver
  (tampoco las cartas): no está en el cuaderno, ni en el índice (que pasa a decir "lo que no se quemó"), ni en las dobladas,
  ni en el mapa. De las pestañas de esos meses quedan cinco tizones. Los números de hoja no se corren (la del 1/12 es la 93)
  y los recuerdos pegados en la tapa siguen. Se guarda en `pv-t3-quema` (`f`: el día en que se quemó · `video`: cuándo lo vio).
- Cómo está hecho: el cuaderno (minificado) solo pregunta (`T3.quema.desde()`, `.pestanas()`, `.corridas()`, `.frena()`) y
  avisa (`.alMontar()`); `T3.cuaderno.refrescar(f,"lista"|"presentar")` es nuevo. Las hojas que arden son **réplicas
  dibujadas en un lienzo** (una por mes, con su sello, su carta, su tarjeta de juego y la Ponyta a lápiz) que se agujerean
  con un mapa de ruido; las llamas son "calor" en una grilla (sube, se mezcla y se enfría) pintado con dos colores planos,
  los de Ponyta. Sin filtros. Con "reducir movimiento" no hay animación: aparece quemado y va al video.
- **El video va tal cual**: solo sin metadatos y con el índice al principio para que arranque rápido
  (`ffmpeg -c copy -map_metadata -1 -movflags +faststart`); la foto de tapa es un cuadro del mismo video. Lo que se le "suma"
  va por afuera, en vivo. El repo es público: Mati sabe que el video queda accesible por link.
- Para verla: la máquina del tiempo, viajando al 1/12 con el estado "el de ella", como viene (ahí nada toca el progreso de
  verdad). Hacia adelante lo quemado sigue quemado: para verla otra vez hay que volver a hoy (o a un día anterior) y viajar
  de nuevo. Hasta que ese celular la vea de verdad, **cada viaje nuevo a diciembre arranca con la quema** (es lo que vería
  ella). Con "de cero" es un celular nuevo: primero el paquete de la inauguración y después se quema igual (lo prueba `j`).
  Para pararla en un instante: `T3.quema._prueba.escena().cuadroEn(segundos)`. Las pruebas (`comun.cjs`, `probar.cjs`)
  siembran el cuaderno **ya quemado** en diciembre para que cada escenario no arranque con la escena; el que quiere verla
  pasa `quema:true`.

## El adviento (repasado con Mati, ventanita por ventanita, el 26/11/2026)
- **En el adviento no van fotos, notas de voz ni frases**: las sacó Mati. Qué da cada ventanita está en la lista
  `CONTENIDO_ADVIENTO` (módulo minificado del adviento: esa lista es lo único de ahí que quedó legible, un renglón
  por ventanita con su comentario), y se puede pisar una sola desde `CONFIG.t3.adviento`. Hoy:
  1 Ponyta con el gorro · 2 vale (mimitos) · 3 mapa · 4 el papelito · 5 la ruleta · 6 un casco para Ponyta ·
  7 el Lego que se arma · 8 elegir la cita · 9 Ponyta con bufanda · 10 mapa · 11 penales · 12 la Generala · 13 el cupón ·
  14 dos vales (dormir 15 mins más / 40 mins de siesta) · 15 mapa · 16 la carta de cumple · 17 un sobre de MafiaTCG · 18 guantes para Ponyta ·
  19 Ponyta reno · 20 la otra cita · 21 mapa · 22 vale (cafecito en Kuta) · 23 la frase en alemán · 24 el cofre.
- Los tipos "ponyta" y "vale" los dibuja el módulo del adviento. Todo lo demás, `T3.ventanitas` (EXTRAS, varios bloques
  seguidos: la base —mapa, cofre, cupón, papelito—, "las que se juegan", "las que le dejan algo a Ponyta o a la carpeta"
  y "las que terminan en la vida real"). Cada tipo se anota con `registrar(tipo,{mini,objeto,pie,montar,adentro})` y el
  módulo del adviento pregunta (`es`, `mini`, `objeto`, `pie`, `montar`, `adentro`). Lo común está en
  `T3.ventanitas.util` (la ficha de MafiaPoints, los botones, los fuegos artificiales, `irA` una pestaña, `refrescarMini`).
- **Habla Mati, en primera persona** ("me llega por WhatsApp", "decímelo", "invito yo"), como en el resto de la app. Lo que
  dictó va literal: el papelito, las cuatro citas, la carta del 16, el papel del cofre, la frase en alemán, los vales.
- **Todo lo que se juega se juega una sola vez**, se anota y se cobra en el momento (si cierra a mitad de una animación
  no pierde nada ni cobra dos veces) y, si vuelve a entrar, ve cómo terminó. Si cierra sin jugar, la espera.
- **El papelito del 4** (`tipo:"papelito"`): un papel pegado con cinta con un texto que dictó él, sobre algo que compró
  y escondió. **No es un vale ni tiene que ver con el cofre.** ⚠ El texto va LETRA POR LETRA: "estoy escondido, Pero si
  LAs pistas CuestionAs capaz algo encontRas". Las mayúsculas son la pista (forman P-LA-C-A-R, donde está el regalo): no
  se corrigen, no se les agregan tildes y nunca llevan `text-transform`. Pidió que la diferencia con las minúsculas sea
  "bien alevosa": cada mayúscula se dibuja aparte. De tres estilos (`sello`, `marcador`, `recortes`) eligió **recortes**:
  letras recortadas de revista. El renglón de abajo queda vacío: no se le agrega texto propio.
- **La búsqueda del tesoro**: las ventanitas 3, 10, 15 y 21 (`tipo:"mapa"`, `orden` 1 a 4; el 10/12/2026 Mati cambió de
  lugar el pedazo del 12 con la Generala del 21, y los dos que faltaban quedaron en orden: el 15 da el tercero y el 21 el
  cuarto. El comentario de `CONFIG.t3.tesoro` todavía dice "3, 10, 12 y 15") dan un pedazo de un mapa con un
  número cada una; la del 24 (`tipo:"cofre"`) es un cofre con cuatro ruedas. `CONFIG.t3.tesoro`: `clave` (hoy "2805", por
  el 28/05), `escondite` (lo que dice el papel de adentro; lo dictó Mati: "El tesoro son los recuerdos que hicimos en
  este viaje... Ok no, decime la contraseña y arranca.": lo que viene después de los puntos suspensivos aparece un
  momento después) y `despues` (el renglón de abajo: "Ya sabés qué decirme."). Con `escondite` vacío, el papel la manda a
  pedirle la última pista. El regalo de verdad lo esconde él. (No es el placar: eso es lo del 4.)
- **La pesca en el hielo del 15** (10/12/2026; `{tipo:"mapa",orden:3,juego:"pesca"}`; `87-ventanitas-pesca`): lo pidió Mati
  ("algo de Club Penguin que nos gusta a ambos, algo para que consiga el número"; "el juego de pesca… cuando pesque el
  grande que le dé el número… su puffle favorito, animalo o algo y agregalo"). Ese pedazo no viene solo: el anzuelo sigue
  al dedo, cada pescadito que lo toca se sube hasta el hielo y, con 5 (`peces`), aparece el grande, que solo muerde con un
  pescadito de carnada; al subirlo no pasa por el agujero y suelta el pedazo. No se puede perder. **Hasta que lo pesca,
  ese pedazo no cuenta** (ni en el mapa armado ni para el cofre, aunque la ventanita esté abierta); se guarda al sacarlo
  (`pv-t3-pesca`: `{"15":{f,peces}}`) y después la ventanita muestra el pedazo, con el puffle en la esquina. A mitad de
  camino no se guarda nada: empieza de nuevo. **Los dibujos son recortes de los frames que mandó Mati, tal cual**
  (`fotos/t3/pesca/`: pingüino, pescadito, el grande, el puffle con boina en dos poses; los recorta
  `.github/scripts/pesca.py`): no se redibujan ni se buscan otros. En su frame el grande no tiene cola (entra por la
  izquierda): por eso siempre asoma desde ese borde y nunca se ve entero. Los juegos de un pedazo se anotan con
  `T3.ventanitas.juegoDeMapa(nombre,{listo,mini,objeto,pie,montar,adorno})`. El 21 (cuarto pedazo) sigue sin juego.
- **La ruleta del 5** (`tipo:"ruleta"`): idea y números de Mati. "3.113 días juntos" que se pueden pasar a MafiaPoints
  jugándolos: 8 (los años) 80%, 102 (los meses) 19% y 3.113 (los días) 1%. Cada porción mide lo que su chance; una de
  cada tres veces frena pegada a la astilla del 3.113, para sufrir. Guarda en `pv-t3-ruleta`.
- **Los regalos para Ponyta** (`tipo:"regalo"`, `prenda`): el 6 es la última carrera del año → un casco (la foto la mandó
  Mati: `fotos/t3/tienda/casco.webp`, tal cual, sin la sombra); el 18 ella va a ver boxeo → unos guantes colgados del
  cuello. Son prendas de `T3.ropa` con `de:"adviento"`: no se venden; la ventanita las regala con `T3.tienda.regalar(id)`,
  Ponyta se las pone y después aparecen en la vidriera para sacárselas y ponérselas. No son de Navidad: no se van.
- **El Lego del 7** (`tipo:"armar"`): el arbolito de 5×5 lo arma ella, copiando el modelo. Cuando lo termina queda parado
  en la solapa de Ponyta hasta el 31/12. Guarda en `pv-t3-lego-arbolito` (`pv-t3-arbolito` a secas es otra cosa: el
  árbol que ella decora en el evento del 8/12 y que vuelve a aparecer en el de Navidad).
- **Las citas** (`tipo:"cita"`; 8 y 20): el 8 elige entre las cuatro que dictó Mati, todas el viernes 11 (la D era "Mega
  pulga aventurera a algo cool" el sábado 12 con sushitos en casa el viernes; el 7/12 Mati la cambió por "Pulga
  Aventurera", directo el viernes; ese mismo día la C, "Taco Box + Via Flaminia", pasó a ser "Sushitos en casa"); marca una, confirma y le llega a él por WhatsApp (así tiene tiempo de
  organizar). El 20 (`ronda:2`, `dia`) ofrece las tres que NO eligió, para el sábado 26; si el 8
  todavía no eligió, primero la manda ahí. Si abre tarde y alguna fecha ya pasó, el menú dice "a combinar".
  Guarda en `pv-t3-citas`.
- **Los penales del 11** (`tipo:"penales"`): cinco tiros, 10 MafiaPoints por gol; ataja "el programador", que elige un
  palo al azar. Desde el 10/12/2026 (Mati: "mejorá fuerte el diseño") es un estadio de noche: tribuna con flashes, torres de
  luz, el arco con la red en profundidad, el arquero que se tira entero y, arriba, un tablero con una lamparita por tiro;
  las reglas y los textos no cambiaron. **La Generala del 12** (`tipo:"generala"`; hasta el 10/12 era la del 21): una mano, hasta tres tiradas apartando dados; paga escalera 20,
  full 30, póker 40, generala 50 y generala servida 100 (lo confirmó Mati). Guardan en `pv-t3-penales` y `pv-t3-generala`.
- **El cupón del 13** (`tipo:"cupon"`, `pct:30`; Mati lo bajó del 50): 30% en UNA compra de la tienda, la que ella quiera,
  también lo caro. No se aplica solo: la hoja de confirmar de `T3.tienda` trae un botón para usarlo y se puede arrepentir
  antes de comprar. Redondea para arriba. Se gasta al comprar: queda con los vales canjeados (`pv-t3-adviento-canjes`) y,
  en qué lo usó, en `pv-t3-cupon-usado`. No vence: sigue en la tienda después de diciembre.
- **La carta del 16** (`tipo:"carta"`): un sobre con una carta de Mati (texto literal). Al abrirla hay fuegos
  artificiales y, desde que abre la ventanita, la solapa de Ponyta se llena de globos **por todo ese día** (si la abre
  más tarde, el día en que la abre). Guarda en `pv-t3-carta-cumple` (`puerta`, `f`, `posdata`). **La posdata** (15/12/2026,
  Mati: "cuando cierre su carta que salga un mensaje extra"): al cerrar la ventanita con la carta ya abierta aparece un
  papelito aparte con "Creo que Papá Noel pasó antes de tiempo" (`posdata` en la ventanita; texto de él). Sale una sola
  vez: se anota cuando lo toca. Con el sobre sin abrir no sale.
- **El sobre del 17** (`tipo:"sobre"`): un sobre de MafiaTCG de una sola carta, que sí o sí es una que no tiene
  (`T3.tcg.darNola("adviento")`; se abre en la pestaña del TCG, en rojo). Con la carpeta completa son 250 MafiaPoints.
  **Antes aparece una carta** (16/12/2026, Mati: "antes de abrir la ventanita que aparezca una carta que diga Vale por lo
  prometido y le das 110"): `previa:{texto,puntos}` en la ventanita (sirve en cualquiera; `previa()` en `T3.ventanitas`).
  La primera vez que la abre sale un papelito arriba de todo con ese texto y +110 MafiaPoints, que se suman ahí mismo,
  una sola vez (`pv-t3-previa`: `{"17":fecha}`); se toca y queda el sobre.
- **La frase en alemán del 23** (`tipo:"aleman"`): ella colecciona cartas de Ponyta en todos los idiomas y él tiene varias
  en alemán. Un corazón de Lebkuchen trae la frase que pidió Mati ("¿Por casualidad tenés un regalito para hoy?"); elige
  la traducción entre tres y después se la tiene que decir a él: aparece cómo se lee y un botón para escucharla (la voz
  en alemán del teléfono). Las otras dos opciones, en chiste, también las dictó él (27/11: reemplazó las que había
  inventado Claude) y van literales: "¿Vecino tendrá un buen plato del día hoy?" y "Si todo junto se escribe separado,
  ¿por qué separado se escribe todo junto?". Si elige una de esas, la app contesta "Nein. Probá con otra." y nada más:
  no se le suman chistes propios. **No se muestra ninguna carta**: el regalito es sorpresa.
- **Los vales** (2, 14 y 22): llevan una firma abajo (la de la app, "Yo") y el sello de goma en esa esquina.
  **El 14 trae dos** (13/12/2026, Mati: "Vale por dormir 15 mins más" y "Vale por 40 mins de siesta (o sea 2 vales)"; antes
  era el de masajitos): `{tipo:"vales",lista:[{que},{que}]}`, `88-ventanitas-vales`. Son el mismo cartón (el módulo del
  adviento lo presta: `T3.adviento.vale(it,n,f,{c,num,giro})`), numerados 0014-A y 0014-B, **sin letra chica** (no dictó
  ninguna: no se inventa) y se canjean por separado, cada uno con su talón. Guarda en `pv-t3-vales-par`
  (`{"14":{"0":fecha,"1":fecha}}`): `pv-t3-adviento-canjes` es uno por día y no alcanzaba.
- **El 1 de enero se va todo lo de Navidad** (lo pidió Mati: "lo de Reyes no, el 1 desaparece todo"): la pestaña del
  adviento, el gorro (`GORRO_HASTA`) y el arbolito. Lo ya ganado no se pierde: cada hoja de diciembre conserva su
  ventanita (se puede abrir, jugar o canjear desde ahí), el casco y los guantes quedan en el ropero y el cupón sigue
  valiendo. Por eso el "año del adviento" es el del último diciembre, no el de hoy (`anio()` en `T3.ventanitas`).
- Ideas que Mati ya rechazó para el adviento: sobre de cartas de regalo "porque sí", MafiaPoints de regalo, raspadita,
  carta a Papá Noel, que Ponyta evolucione, un día con más duelos, prendas de Navidad, y varias tandas de ideas
  genéricas ("no me gustan las ideas"). Le gustan las cosas atadas a la vida de ellos (la carrera, el boxeo, Kuta, las
  cartas en alemán) y las que tienen vuelta (el cupón, la búsqueda del tesoro, el acertijo del 4).
- La sorpresa va centrada en la pantalla y **clavada donde arrancó**: si después crece (aparece un botón, el renglón de
  abajo pasa a ocupar dos) lo nuevo va hacia abajo, y solo sube si de otra forma no entraría (`anclar` en
  `T3.ventanitas`). Los textos del renglón de abajo pueden traer un `\n` donde termina la frase. Para que todo entre sin
  desplazar se descuentan la isla y la rayita del iPhone (`--t3x-isla`, `--t3x-rayita`); en un iPhone bajito (SE) hay
  reglas aparte al final de los estilos. `anclar` mide **antes** de que el tipo arme lo suyo: una ventanita cuyo renglón
  de abajo a veces ocupa uno y a veces dos se anota con `dosRenglones:true` (hoy, la Generala) y así le reserva siempre
  los dos; si no, al volver a entrar a mitad de una mano quedaba 12 px más arriba que jugándola de corrido (lo encontró
  el laboratorio de GitHub el 27/11/2026).
- **Ojo con los nombres nuevos**: una clase `t3x-…` o una clave `pv-t3-…` puede pisar una que ya existe sin que
  ninguna prueba salte. Pasó dos veces armando esto: `t3x-mini-carta` ya era la carta chica de la carpeta del TCG (se
  le desacomodó la carpeta) y `arbolito` ya era el árbol del evento del 8/12 (le iba a borrar el Lego al día siguiente).
  Antes de estrenar un nombre, buscarlo en todo `index.html`.
- En un día con evento en la hoja no se puede probar el adviento con `T3.cuaderno.abrir("adviento")` (mientras dura el
  evento el cuaderno no está armado). Los de diciembre quedaron apagados el 27/11/2026, así que hoy no molesta; las pruebas
  igual siembran el evento como ya visto (`pv-t3-set-eventos-vistos`), por si alguno se vuelve a prender.

## Los audios que manda Mati (25/11/2026)
- Son recortes cortos (memes, efectos, un pedacito de canción) y van **tal cual**: solo se les sacan las etiquetas, sin
  recodificar (`ffmpeg -c copy -map_metadata -1`). Viven en `audios/` con nombre neutro y se anotan en `X.CLIPS`
  (EXTRAS, bloque base). **Una canción entera no va como archivo** (un link a Spotify o YouTube, sí).
- `T3.x.clip(nombre,{vol,alEmpezar,alTerminar})` los toca por el AudioContext que ya destrabó el primer toque
  (`T3.audio()`), así suenan aunque no arranquen justo con un toque. Respetan el mudo de la app y, como todos los
  sonidos de la app, **el botón de silencio del iPhone** (con el iPhone en silencio no se escuchan). `T3.x.clipLog`
  anota lo pedido y lo que sonó: lo miran las pruebas.
- Dónde suena cada uno (lo dictó él):
  - `gorro.mp3` (el "wo men ji"): cuando se abre la ventanita 1 del adviento y aparece Ponyta con el gorro. Mientras
    dura, ella baila y nieva; tocándola suena de nuevo (`T3.viaje.enSorpresa`).
  - `sorpresa.mp3` (One Direction): la primera vez que se abre la solapa de Ponyta con la Sorpresa recién comprada
    (queda anotado en `pv-t3-sorpresa-sono`), y después cada vez que se toca el pasacalle; otro toque la corta
    (`conMusica` en `T3.ropa`; el pasacalle lleva `clip`).
  - `explosion.mp3`: en el duelo, cuando ataca **Perro de Mierda** (su ataque lleva `fx:"explosion"`). La arena
    muestra un edit entero (`fxExplosion` en MafiaArena: franjas de cine, acercamiento, un cuadro a oscuras, fogonazo,
    resplandor naranja, temblor y explosiones por toda la mesa) y termina con un "−0". El momento lo eligió Claude; Mati
    pidió "un momento gracioso". **Sin filtros** (`filter`, `backdrop-filter`): ver "Diferencias de Safari". Con
    "reducir movimiento" es una sola explosión, quieta.
- Las explosiones son una tira de 20 cuadros en fila, `fotos/t3/tcg/explosion.webp`, fabricada con ruido por
  `.github/scripts/explosion.py` (no sale de ningún GIF). Si Mati manda un GIF de verdad, se reemplaza por una tira con
  esa misma forma.
- Para probarlos: en el taller, **"la explosión"** abre un duelo de prueba con el perro al frente y listo para
  atacar (solo en ese duelo las cartas del frente arrancan con una energía); el gorro, viajando al 1/12 y abriendo la ventanita 1; la Sorpresa, con "+1000 puntos" cinco veces.

## MafiaTCG (las cartas y el duelo)
Rehecho en noviembre de 2026: las cartas son fotos de ellos, de la familia y de los bichos, con vidas y ataques,
y con 10 cartas se juega un duelo contra "el programador". Todo está en los EXTRAS:
- `T3.tcg` es la pestaña: la lista **`CARTAS`** (buscar "PARA SUMAR O CAMBIAR CARTAS": ahí está explicado cada
  campo), los sobres (**dos cartas**: una normal y otra que a veces es full art), la carpeta, la lupa y los
  MafiaPoints. Guarda en `pv-t3-tcg2`, y el duelo a medio jugar en `pv-t3-tcg2-duelo`. Las cartas nuevas van al
  final de la lista (el número de cada una es su lugar) y el `id` no se cambia nunca.
- Reglas que fijó Mati el 24/11/2026: sobres de 2 cartas, **2 duelos por día** y **10 MafiaPoints por victoria, 0 por
  perder** (sin bonos). El duelo se cuenta cuando arranca: rendirse o dejarlo por otro gasta uno igual; retomar uno
  guardado, no. Sin duelos, la carpeta dice "mañana hay más". Los puntos se gastan en la tienda
  (`T3.tcg.puntos()`, `T3.tcg.gastar(n)`).
- **La conversión** (17/12/2026, Mati: "si consigue todas las cartas, hacemos sistema de conversión, carta común 20, full
  art 50"; `CONVERSION` en `T3.tcg`): solo **con el álbum completo**. Cada carta que sale de un sobre se convierte ahí
  mismo en MafiaPoints (20 la normal, 50 la full art: sale con el sello "+20"/"+50" y no se guarda como repetida), y las
  repetidas que ya tenía guardadas se convierten todas juntas con el botón "convertir" de la pestaña (reemplaza al
  "6 = un sobre": con el álbum completo `canjear` ya no da sobres). Antes de completarlo no cambia nada. Lo prueba `c2`.
- `MafiaCarta` dibuja una carta (clases `mt-`), `MafiaDuelo` tiene las reglas, los efectos de los ataques y al
  rival (no toca la pantalla), `MafiaSonido` fabrica los efectos y la música con WebAudio y `MafiaArena` es la
  pantalla del duelo (clases `ar-`). Las clases de la pestaña son `mq-` y `t3x-`: `tq-` ya lo usa un juego viejo.
- Reglas del duelo que se fijaron al cerrar los números (26/11/2026; están explicadas arriba de `MafiaDuelo` y, para
  ella, en "Cómo se juega" de la pausa): **las cartas arrancan sin energía** (con una, quien jugaba segundo abría con
  un ataque de dos y ganaba el 57% de los duelos; ahora es 53 a 47 para quien empieza); **una carta que se despierta
  no se puede volver a dormir en el turno siguiente** (queda "desvelada": antes, con "Sueño" se podía dejar al rival
  sin atacar nunca; la arena muestra "no se duerme"); y "cura a una carta de tu banca" cura solo a la banca. Un ataque
  sin daño propio que pega por energía ("Más Nigiris") muestra "20×" en la carta.
- Mati manda cada carta así: formato (normal, que él llama "común", o full art), nombre, foto y nombres de los
  ataques. Tipo, vidas, costos, daño y efectos los decide Claude. **"Perro de Mierda" pega 0: lo pidió él.** Y su
  ataque se muestra con la explosión (`fx:"explosion"`: ver "Los audios").
- Fotos: `fotos/t3/tcg/<foto>` (hasta 900 px de ancho) y la misma, chica, en `fotos/t3/tcg/mini/` (360 px, para
  la carpeta y la mesa del duelo), sin datos EXIF. El repo es público: si en una foto hay un chico con poca ropa
  se sube solo el recorte que muestra la carta (así está la de Joaquito). `logo.webp` es el logo que hizo Mati:
  va tal cual en el dorso, en el sobre y en la pestaña.
- En una full art la foto se tiene que ver lo más entera posible (pedido de Mati). Si los ataques tapan una cara,
  el campo `sube` corre la foto hacia arriba.
- La tipografía de las cartas (Barlow Condensed, licencia libre) está en `fuentes/`, no en Google Fonts.
- El rival se ajusta solo (`torpeza`: si ella gana, la próxima juega mejor; si pierde, peor). Elige qué carta bajar
  por lo que aguanta y lo que pega, y si la del frente está dormida o cansada la cambia por una de la banca que pueda
  pegar ya. A Perro de Mierda lo baja como a una más (es parte del chiste: así la explosión también se ve de su lado).
- **Las 30 cartas están todas (lo dijo Mati el 26/11/2026) y sus números quedaron cerrados ese día**: tipos, vidas,
  costos, daños y efectos. Se midieron con cientos de miles de duelos hasta que el mazo que lleva cada carta gane entre
  el 48 y el 53% de las veces (con mazos de 6; con los de 10 de la app, entre 49 y 52). Perro de Mierda queda en 34%:
  es floja a propósito, y Mati confirmó que sigue sacándole una energía a la rival. `node .github/pruebas/c4.cjs` lo
  vuelve a medir y exige que todas estén entre 45 y 55: hay que correrlo si se toca un número o se suma una carta
  (una carta nueva se ajusta ella, sin mover las otras).
- Seis fotos son chicas (256 px, y Sushito 360): Kirby, Mati Shiny, Siestita, Fantasma, Peque Mikasa y Sushito.
  Quedan así: lo decidió Mati el 26/11 ("las imágenes son chicas, pero las cartas también"). No hay que volver a
  pedirle los originales.

## La tienda, la ropa de Ponyta y el modo Pou (noviembre 2026)
La pestaña verde ("Tienda") es donde se gastan los MafiaPoints. **Nada es gratis** (pedido de Mati); lo único que no se
paga son los dos regalos del adviento (el casco y los guantes: ver "El adviento"), que tampoco se venden. Los MafiaPoints
se ganan en los duelos y, en diciembre, en las ventanitas que se juegan (la ruleta, los penales, la Generala). Todo en los EXTRAS:
- `T3.tienda`: hoy tiene un solo estante, la **vidriera de Ponyta**. Antes de gastar siempre aparece una hoja para
  confirmar. Guarda en `pv-t3-tienda` (`cosas`, `puesto`, `n`, `log`). Para cambiar un precio: buscar "PARA CAMBIAR UN
  PRECIO", o pisarlo en `CONFIG.t3.tienda.precios`.
- **El talonario lo sacó Mati el 30/11/2026**, el día antes del estreno ("de tienda sacá el talonario"). Eran los pedidos
  de la vida real (mimos, masajitos, helado…: se canjeaba uno, se cobraba y se abría WhatsApp con el pedido numerado).
  Quedó **guardado y apagado**, como lo de diciembre: no se dibuja, pero su código y sus tickets siguen en `T3.tienda`.
  Vuelve con `CONFIG.t3.tienda.talonario: true` (aparece arriba de lo de Ponyta); `b`, `f` y `g` lo prenden a mano para
  probar que sigue andando. Los vales del adviento (2, 14 y 22) son otra cosa y siguen.
- Precios que dictó Mati: camiseta de Racing 600, modo Pou 1000, "Subite a la Franconeta" 2000, "Sorpresa" 5000 (y, del
  talonario guardado, mimos 40, masajitos 100 y helado 250). El resto los puso Claude (accesorios de 60 a 200; tickets de
  20 a 500). Con 20 puntos por día como máximo, lo caro lleva meses: Mati lo sabe.
- `T3.ropa`: lo que Ponyta lleva puesto (una cosa por lugar: cuerpo, cuello, cara, juguete, cartel, cabeza), en su
  solapa, en el señalador y en el dibujo a lápiz de las hojas. Hay prendas "de pegar encima" (sombreros, anteojos…; pueden
  llevar texto escrito a mano, e ir detrás de ella con `atras`), "del cuerpo" (camisetas: se pintan adentro del dibujo,
  con el corte de `CORTE`; la tela puede ser la foto de una remera), "de la pared" (fotos pegadas con cinta en "Su pared",
  al final de su solapa: conviven varias) y el pasacalle (una tela colgada arriba de su escena, con una imagen). Algo en
  la cabeza reemplaza al gorro de Navidad mientras lo lleve. Rapidash es una imagen: para vestirle el cuerpo, `T3.ropa`
  lee ese mismo archivo SVG y pinta encima. A lápiz no van fotos.
- **Logos, escudos y fotos de famosos no se dibujan ni se buscan en internet: los manda Mati y van tal cual** (solo se
  achican; al auto se le sacó el fondo) en `fotos/t3/tienda/`. Así están el escudo de Racing en la camiseta y todo lo
  de la Franconeta. Mati quiere las cosas "posta", no parecidas: si falta una imagen, se le pide. Con los audios es
  igual: los recortes cortos que manda van tal cual; una canción entera no va como archivo (ver "Los audios").
- **"Subite a la Franconeta"** (2000) es un paquete (`da:[…]` en `ESPECIALES`, prendas con `de:"franconeta"`): el Alpine
  **de juguete** a sus pies (Mati: chico, "no que esté adentro"), la remera del equipo y la foto de Franco en su pared.
  Al comprarlo se pone todo y las piezas aparecen sueltas en la vidriera.
- **"Sorpresa"** (5000) es One Direction, y es secreto (`secreto:true`): hasta que la compra, la tienda no dice qué es
  ni muestra el logo ni sus piezas. Trae el pasacalle con el logo (y con música: ver "Los audios"), el **cartel de
  protesta** que lleva Ponyta ("LARRY ES REAL / aunque lo oculten": lo dictó Mati, es un chiste de ellos dos y va
  literal; con el gorro de Navidad puesto se corre a un costado, `tGorro`, para que el pompón no tape la letra) y el
  póster de los cinco para su pared.
  Hoy no hay nada con `pronto:true` (se ve en la vidriera pero no se puede comprar): queda para lo próximo que se anuncie
  antes de estar listo.
- `T3.pou`, el **modo Pou** (se compra una vez y queda): desde el 17/12/2026 es **la casita de Ponyta** (ver la sección
  que sigue). El módulo minificado de Ponyta le sigue avisando con `T3.pou.montar/alDormir/alDespertar/alMimo`.
- `T3.herraduras`, **canjear herraduras** (pedido de Mati, 24/11): las herraduras son las marcas que Ponyta deja en su
  solapa al correr, **una por día** (la primera corrida). Cada 50 se canjean, a elección, por un **sobre de herraduras**
  (una sola carta, sí o sí una nola: `T3.tcg.darNola()`, se abre en la pestaña del TCG) o por 250 MafiaPoints
  (`T3.tcg.sumar()`). Las marcas no se borran: las canjeadas quedan apagadas. Guarda en `pv-t3-herraduras`. Si ya no
  le faltan cartas, solo ofrece los puntos. El sobre de la ventanita 17 del adviento es igual, pero rojo y con su nombre
  (`T3.tcg.darNola("adviento")`; `T3.tcg.sobresDeUna("adviento")` dice si todavía no lo abrió).

## La casita de Ponyta (el modo Pou, rehecho el 17/12/2026)
Lo pidió Mati con una lista larga (una mascota de verdad: necesidades, comida, baño, sueño, juegos, entrenamiento,
misiones, álbum… "no quiero una copia de Pou") y tres aclaraciones: "en alimentación usá gustos de Sofi (menta, milanesa,
nigiri…)", "usá toda la info mía y de Sofi a tu favor" y "tenemos que mantener las cosas de la tienda: si compra el modo
tiene que ser compatible".
- **Qué es.** En la tienda sigue siendo "pou" (Modo Pou, 1000 MafiaPoints: lo dictó él; solo cambió el renglón que lo
  describe). En la solapa de Ponyta queda una tarjeta chica (`t3x-pou`: cómo está, cinco barras, "entrar a su casita") y lo
  demás es **la casita**: una capa a pantalla completa (`cz-capa t3x-ocupa`; todas sus clases empiezan con `cz-`) con cinco
  ambientes (sala, cocina, baño, su cuarto, patio), su cuaderno, la tiendita, el ropero, cinco juegos y cuatro entrenamientos.
- **Dónde está.** En EXTRAS, entre `/*<<POU-JS*/` y `/*POU-JS>>*/` (y `POU-CSS` en los estilos: el sistema, la casita,
  las hojas, los juegos y los ajustes para pantallas chicas), legible y comentado, en ocho bloques: 1 núcleo (el estado y
  las reglas, sin pantalla: `T3.pou.comer`, `.alDia`, `.entrenar`…) · 2 datos (`T3.pou.D`: comidas, juguetes, decoración,
  niveles, misiones, sellos, lo que dice) · 2½ el arte (`T3.pou.ARTE`: ver "Cómo se ve la casita") · 3 la casita (la
  pantalla, los ambientes, Ponyta, lo que hace sola) · 4 cuidados · 5 paneles · 6 juegos · 7 entrenar. Los bloques 3 a 5 comparten una
  sola función (termina en "FIN DE LA CASITA"). Fuera de ahí solo tocó: `T3.ponyta.manta` (la presta el módulo de Ponyta),
  dos renglones del taller, el texto de la tienda y cinco prendas en `T3.ropa`.
- **Los dibujos.** Ponyta y Rapidash son los de siempre (`T3.ponyta.svg`, vestida por `T3.ropa`): **no se dibujan Pokémon
  nuevos**. Los rivales de las carreras son garabatos inventados (Garabato, Clip, Mancha, Tachón). La Memoria usa solo
  cartas de MafiaTCG **que ella ya tiene** (sin spoilers), con el dorso de siempre. Comida, juguetes y ambientes son
  garabatos propios.
- **Las reglas** (explicadas arriba del núcleo): cinco necesidades de 0 a 100 (panza, ánimo, energía, limpieza, salud) que
  bajan por reloj (`T3.ahora()`: en la máquina, viajar es que pasen los días) hasta un piso, nunca a cero; de noche duerme
  sola; experiencia y niveles (tope 40; `D.NIVELES` dice qué abre cada uno); cuatro atributos que se entrenan (cuatro
  ejercicios por día) y cambian cómo le va en los juegos; y **las chispas**, la moneda de la casita. **Las chispas no son
  MafiaPoints ni se cambian por MafiaPoints**: los precios que dictó Mati quedan como estaban y la ropa se sigue comprando
  en la tienda grande. Nunca castiga: después de mucho sin entrar, lo que hay es una Ponyta contenta de verla.
- **La comida son los gustos de ellos**, sacados de lo que la app ya decía (menta granizada "el nuestro", sambayón "tuyo",
  dulce de leche "obvio", pistacho "en revisión", la mila napo del Vecino, los nigiris de Fabric, el chambuchito, el
  cafecito de Kuta…). Qué le gusta se descubre dándoselo: el número `gusto` de `D.COMIDAS` (4 le encanta … 1 no le gusta).
  **Lo que no le gusta (pepino, zanahoria, wasabi) son chistes de Ponyta, no datos de Sofi**: si Mati corrige un gusto, se
  cambia ese número y listo. El reparto de cada día son los "sushitos de Fabric" (tres nigiris; los viernes, doble y un roll).
- **Lo de ellos que usa**: las carreras son por Olivos ("Las diez cuadras", de "la mía" a "tu casa"; "Vuelta a la
  heladería"; "Hasta Unicenter"); las 14 postales enterradas en el jardín son los 14 viajes del mapa; hay empapelado de la
  Academia y de París; los cumpleaños (16/12 y 27/10: hay torta) y los 28. Las frases de Ponyta siguen su voz de siempre
  (minúsculas, secas, fan de la menta). No se inventan datos de la vida de ellos: si hace falta uno, se le pide a Mati.
- **Compatible con la tienda**: en la casita lleva lo mismo que en su solapa (Ponyta o Rapidash); el ropero de su cuarto es
  el de `T3.ropa` (ponerle algo ahí lo cambia en todos lados); las fotos de su pared y el pasacalle cuelgan también en la
  sala; y las cinco prendas de premio (cucarda, gorro de ducha, antifaz, gorro de cocinera, laureles: `de:"casita"`, las da
  un sello con `T3.tienda.regalar`) van a ese mismo ropero. Cuando camina para el otro lado, lo escrito en su ropa se da
  vuelta para que se siga leyendo (`desespejar`).
- **La piedra fuego** (nivel 12, en su cuarto): pasa de Ponyta a Rapidash y vuelve cuando quiera (`T3.ponyta.evolucionar`).
  No pierde nada.
- Guarda en `pv-t3-pou` (el estado, versión 2: si encuentra el del Pou viejo, lo convierte) y `pv-t3-pou-album` (fotos —se
  guarda qué había, no la imagen—, recuerdos, postales). Lo que hay que festejar (un nivel, un sello) queda en `cola` hasta
  que la casita lo muestra: nada se paga dos veces.
- Para probarla sin esperar: en el taller, adentro de la máquina del tiempo, el renglón "la casita" trae "tenerla",
  "+500 chispas", "pasan 8 horas" y "+1 nivel". `T3.pou._prueba` y `T3.pou.juegos.actual().ver()` son para `l.cjs`.
- Para sumar algo: una comida, un juguete, un adorno, una misión o un sello es un renglón en los datos; un juego nuevo se
  anota en `JUEGOS` (bloque 6: `reglas`, `jugar(S,E)`, y termina con `S.terminar({puntos, ch, xp, record…})`); una fecha
  especial, en `D.fechas`.
- **Los números** (lo que baja por hora, lo que pagan los juegos y las misiones, los precios en chispas) los puso Claude y
  se probaron con una rutina de un mes (jugar y entrenar a la mañana, pasar a la noche): a la noche llega cansada pero no
  agotada, amanece descansada y con hambre, sube unos once niveles la primera semana (la piedra fuego, hacia el día 9) y
  amueblar toda la casa lleva algo más de un mes. Si Mati quiere otro ritmo, se tocan `BAJA`, los `precio` y los premios.
- Ojo: nada de `filter` en lo que se mueve (ver "Pruebas largas"), y lo que se toca adentro de un ambiente tiene que quedar
  donde Ponyta no lo tape (por eso el pedido va adelante y la maceta, a un costado). El bloque es largo y se edita a mano:
  `node .github/scripts/sueltos.cjs` avisa en un segundo si quedó un nombre sin declarar (un typo, una función que falta).
- En el WebKit del laboratorio todo va más lento: en `l.cjs` lo que tarda (el saludo que se escribe letra por letra, la
  ducha que enjuaga) se espera por estado, no por tiempo. La primera pasada (17/12) encontró así un error de verdad: al
  frotarle el lomo los corazones salían solo por dejar el dedo apoyado, no por moverlo.

### Cómo se ve la casita (la pasada visual del 18/12/2026)
Lo pidió Mati con otra lista larga ("elevar radicalmente la calidad visual… que parezca un videojuego terminado, no una
web con botones… no una copia de Pou") y una regla: **"visualizá el resultado"**: no juzgar por el código; mirar capturas,
corregir y volver a mirar. Y una aclaración: **"siempre de celular, iPhone, el resto no se usan"** (tablet y escritorio no
se cuidan). No cambió ninguna mecánica: es cómo se ve y cómo se mueve.
- **La dirección**: una casita de papel recortado, apoyada en el escritorio oscuro al lado del cuaderno, iluminada por su
  fuego. Tinta y papel, los del cuaderno; el color sale de ella (la brasa, la llama, el rosa de la oreja, el lila de los
  cascos) y de la menta, que es de ellos. Los colores, la letra y las piezas están arriba de los estilos (`--cz-…`,
  `.cz-boton`, `.cz-redondo`, `.cz-barra`): lo nuevo se arma con eso, no con colores sueltos.
- **A Ponyta no se la redibujó**: es un personaje de Pokémon y su dibujo es el de siempre. Lo que se trabajó es su
  presencia: 182 px de ancho en el escenario, sombra blanda, el resplandor de su fuego en el piso (de noche es la luz del
  ambiente) y cómo se mueve (camina estirándose, se mece con los mimos, llega con un saltito). Tampoco hay Poké Balls ni
  otros Pokémon.
- **La letra**: Grandstander (libre: `fuentes/grandstander.woff2`, con su licencia al lado) para todo lo de la casita.
  Caveat queda solo para lo que dice Ponyta y lo anotado a mano. Los rótulos van en minúscula.
- **El arte** (`T3.pou.ARTE`, el bloque 2½): los iconos con relleno (`ARTE.ico("sala")`: 48×48, tinta y relleno plano,
  como la comida); `ARTE.grado(svg, momento)`: cada ambiente se dibuja una sola vez, de día, y se tiñe para el amanecer,
  el atardecer y la noche (lo que da luz va entre `ARTE.luz(…)` y no se tiñe; lo que está adentro de un ambiente
  —juguetes, adornos, la maceta— pasa por `segunLaHora()`); el cielo (`ARTE.cielo`) y las tiras de paisaje que se repiten
  (`ARTE.tira` y `ARTE.correr`: lo lejano, la vereda, el camino), que usan Saltos, Carreras y Entrenar.
- **La pantalla**: el dibujo del ambiente ocupa todo el ancho y va de arriba de todo hasta la bandeja; los marcadores
  flotan encima (volver, el nivel con su barra y las chispas; abajo, las cinco necesidades en anillos y la cámara). El
  escenario donde pasa todo sigue siendo de 360×400, pero cada ambiente se dibuja de 360×662: `ARRIBA` (190) de pared por
  arriba, que casi siempre queda atrás de los marcadores, y `FRENTE` (72) de piso por delante. Arriba de todo hay un
  borde oscuro: ahí va la hora del iPhone, que la app muestra en blanco (`black-translucent`). Abajo, el muelle: la
  bandeja (una tira de papel) y las pestañas de los ambientes, de colores como las del cuaderno; la de acá se une con la
  bandeja.
- **Qué tapan los marcadores** (`medir()`): en un iPhone con isla, del escenario se ve desde el renglón 13 para abajo
  (lo de más arriba queda atrás de las necesidades) y todo el piso de adelante. En uno bajito (SE) no entra todo: ahí se
  muestra menos piso adelante (`C.frenteV`, 24 como mínimo) para que la pared se vea igual desde el renglón 14, que es
  donde cuelgan la guirnalda y el pasacalle. Por eso **nada fijo va más arriba del renglón 14** ni en la franja de
  arriba de la sala (ahí aparecen además los avisos). Lo mira `l.cjs`, en la parte del iPhone bajito.
- **Los ambientes** (`sala()`, `cocina()`, `bano()`, `cuarto()`, `patio()`): piso en perspectiva (`fuga()`), ventana con
  cortinas, el parche de sol con la cruz de la ventana, muebles, y dos detalles que están vivos, los dos en la cocina: el
  reloj marca la hora de verdad y el almanaque, el día de hoy (el reloj estuvo en la sala: con la isla del iPhone quedaba
  tapado por los marcadores, y abajo de ellos cuelgan la guirnalda y el pasacalle). El trazo de los fondos (`LINEA`) es
  más suave que el de ella y el de las cosas que se tocan, para que se despeguen.
- **La pared de la sala** tiene un lugar para cada cosa (`.cz-d-…`): arriba, la guirnalda y el pasacalle de la Sorpresa;
  entre la puerta y la ventana, las dos primeras fotos de la tienda grande (la tercera va en la puerta) y, abajo, el
  banderín, el cuadro y el estante de mangas. **Con fotos pegadas, esos tres bajan un renglón** (`cz-con-fotos`) para no
  quedar atrás de ellas. Si se suma un adorno, buscarle un hueco que no pise a los otros y mirarlo con todo colgado
  (una compra de la tienda grande no puede desacomodar la casita).
- **Lo que flota arriba de ella es de ella**: el globo de lo que dice (mientras habla, lo que piensa no se muestra). El
  medidor del baño (jabón y agua) no va ahí —lo tapaban el globo y la ducha, que se sostiene justo arriba—: es una solapa
  que asoma de la bandeja, al lado de la esponja. Y mientras se le limpian los cascos, lo que tenga adelante (la bañera)
  se transparenta para que se vean.
- **Las hojas**: la tiendita tiene toldo, estantes y etiquetas colgando (las muestras de empapelado y de piso se dibujan
  con `muestraDe`); el ropero, barrales con perchas; su cuaderno, renglones, la foto con cinta y sellos de goma; "a
  jugar", una cartelera. Las tarjetas que se festejan llevan rayos girando y la de nivel, una cucarda.
- **Los juegos**: cada uno en su lugar (el cielo a la hora que es, la pared de noche de Chispas, el paño de Memoria, el
  pasto del jardín), con el campo apoyado abajo (`S.ancla="abajo"`) o en el medio con aire (`S.margen`) y los mandos en
  una tira como la bandeja. La presentación trae la insignia del juego; el resultado de una carrera, cómo llegaron los
  cuatro. En la carrera el semáforo va adelante de ellos (corren hacia la izquierda) y el nombre de cada rival, atrás.
- **Las tiras que corren** (`ARTE.tira`): llevan las copias que hagan falta para cubrir el campo (360) aunque estén
  corridas una copia entera, y cada copia pisa un pelo a la anterior para que no se vea la costura. La calle de la
  carrera mide 260: con dos copias, cada tanto quedaba una franja celeste al costado (lo mira `l.cjs`).
- **Para mirar** (que pase la prueba no alcanza): las capturas de `l.cjs` (`SALIDA=carpeta DPR=2`). En la sesión no hay
  isla ni rayita y no se llega a Google Fonts: para ver lo que ve un iPhone hay que ponerlas a mano en la página antes de
  capturar (`document.documentElement.style.setProperty("--t3x-isla","47px")`, y `--t3x-rayita`, `34px`) y servir Caveat y
  las otras dos desde npm (`@fontsource/caveat`…) contestando el pedido a fonts.googleapis.com; si no, lo que dice Ponyta
  sale en una letra cualquiera. Mirar siempre de día y de noche, con ropa puesta, como Rapidash y en 375×667. **Sin la
  isla puesta las capturas engañan**: lo de arriba parece libre y en el iPhone lo tapan los marcadores (así pasó la
  primera vuelta con el reloj de la sala tapado). Y mirar también lo que dura poco (el baño paso a paso, una compra, la
  largada y la llegada de una carrera, un tropiezo) y la sala con todo lo de la tienda grande colgado.
- **Dos trampas de los estilos**: `.cz-hoja-cuerpo ul{margin:0;padding:0}` le gana a una regla de una sola clase, así que
  una lista adentro de una hoja que necesite margen o relleno lo pide con `.cz-hoja-cuerpo ul.clase` (el barral del
  ropero estuvo sin su lugar por eso, y la percha pisaba el título). Y lo que se dibuja adentro del campo de un juego se
  recorta con el campo, que ya no se ve como una caja: lo que tiene que cubrir la pantalla (el fogonazo de un tropiezo,
  `S.golpe()`) va en la capa del juego.

## Para ver una fecha
- `?fecha=AAAA-MM-DD` en la URL, o la máquina del tiempo (5 toques rápidos en el número de hoja → PIN),
  que además tiene el **taller**: versión publicada, respaldo del progreso, avisos y las cartas (un duelo de
  prueba sin tener cartas, "la explosión" —el mismo duelo con Perro de Mierda al frente— y, adentro de la máquina,
  "darme todas", "+1000 puntos" y "+50 herraduras" para probar la tienda y el canje).
- En la máquina nada toca el progreso de verdad: lo que se hace va a una sombra que se tira al salir. Viajando
  **hacia adelante** esa sombra se conserva (como si pasaran los días: así se prueba lo que lleva varios, como
  juntar 10 cartas); hacia atrás, o "de cero" al mismo día, arranca limpio.
- El progreso de Sofi vive solo en su celular: `localStorage` con prefijo `pv-` (el cuaderno usa `pv-t3-`).

## Pruebas largas (el laboratorio)
- `.github/pruebas/*.cjs` son los escenarios de lo sumado en noviembre: `a` actualización, respaldo, taller, máquina
  del tiempo y sonido · `b` contestar, la tienda sin puntos y vales · `c2` cartas, sobres y carpeta del TCG · `c1`
  recorrido del TCG con capturas y una hoja con todas las cartas · `c3` el duelo, jugado tocando la pantalla, el tope
  de 2 por día y la explosión de Perro de Mierda · `c4` reglas del duelo y equilibrio de las cartas (sin navegador) ·
  `d` avisos en la app · `d-envio` el envío (necesita `web-push`) · `e` el viaje de Ponyta, el gorro y su audio, y el despliegue del adviento · `f` la
  tienda con puntos, la ropa de Ponyta, comprar el modo Pou y entrar, la música de la Sorpresa y canjear herraduras · `g` el adviento:
  qué da cada ventanita, el papelito, el mapa, el cofre, los vales, el cupón (con la compra en la tienda) y el 1 de
  enero · `h` las ventanitas que se juegan (la ruleta, los penales y la Generala, con la suerte arreglada por
  `T3.ventanitas._juegos.conAzar`) · `i` los regalos para Ponyta, el Lego, la carta con sus globos, el sobre de
  MafiaTCG, las citas y el alemán · `j` la quema del 1/12 (la escena cuadro por cuadro, el video, la hoja del día, el
  índice, volver a entrar, "reducir movimiento", pantalla chica, un celular nuevo) y diciembre apagado · `k` la pesca en el hielo
  del 15, jugada entera moviendo el puntero (`T3.ventanitas._pesca.ver()` dice dónde está cada pez) · `l` la casita de Ponyta:
  las reglas sin pantalla, la tarjeta de la solapa, cuidarla arrastrando (comer, baño, cepillo, cascos, fuelle, dormir), su
  cuaderno, la tiendita, el ropero, los cinco juegos y los cuatro entrenamientos jugados por un bot, y Rapidash, shiny,
  "reducir movimiento" y pantalla chica (tarda unos diez minutos; `PARTES=juegos` corre una parte sola). Los audios se
  prueban por `T3.x.clipLog`: en Chromium tienen que sonar; donde el navegador no sepa leer el mp3, solo no romper. Si se toca ese código, correr el que corresponda: `node .github/pruebas/a.cjs`
  (capturas en `SALIDA=carpeta`).
- WebKit no está instalado en la sesión ni se puede instalar (el sitio de donde Playwright lo baja está bloqueado):
  solo en GitHub, y sobre algo ya subido. `gh workflow run laboratorio.yml -R meh889/Mafia
  --ref main` corre todos los escenarios en WebKit y Chromium con las tipografías de verdad (`-f densidad=2`
  para capturas nítidas). Las capturas salen del registro:
  `gh run view <id> -R meh889/Mafia --log | node .github/pruebas/rearmar.cjs <carpeta>`.
- En un duelo de prueba los mazos se barajan al azar aunque haya semilla: para que salga siempre igual hay que fijar
  también `mazo` y `mazoRival` (así lo hace `c3` para ver una victoria; la semilla la busca la misma prueba, jugando
  sin pantalla, para no depender de los números de las cartas). Y las pruebas que dependen de la hora (Ponyta
  duerme de noche) fijan `T3.ahora` y `T3.esDeNoche`, como `f`.
- Diferencias de Safari que ya mordieron: `document.lastModified` viene en UTC (no en hora local), y
  `backface-visibility` falla en el WebKit de Linux del laboratorio (en el iPhone de verdad anda: lo confirmó
  Mati el 19/11). Por las dudas, las cartas se dan vuelta cambiando `visibility` a mitad del giro. Por lo mismo, en las
  capturas de WebKit del laboratorio una ventanita cerrada del adviento se ve como un contorno pálido, sin su número (se
  le ve el dorso de la puerta): pasa en todos los escenarios y no es un error de la app (Mati repasó el calendario en su
  iPhone el 25 y 26/11 y ahí las puertas se ven bien).
- El WebKit del laboratorio dibuja sin placa de video: con un `filter` sobre un bloque grande o un `backdrop-filter`
  en pantalla se quedó trabado casi 5 segundos (la primera versión de la explosión del duelo los usaba y se le
  sacaron: 25/11/2026; sin ellos, la misma medición da de 15 a 20 cuadros por segundo durante las explosiones y unos
  40 en reposo). En un iPhone de verdad no se pudo medir, así que mejor no usarlos en animaciones. Ojo al medir: en ese
  WebKit cada `screenshot` frena la página unos cientos de milisegundos, así que la fluidez no se juzga mientras se
  sacan capturas.
- Lo que dura poco en pantalla no se espera con `waitForFunction`: si la página se traba un instante, no llega a
  verlo. Se anota desde la página (un `setInterval` que va guardando lo que ve) y se pregunta por lo anotado, como
  hace `c3` con la explosión.
- `MOVIMIENTO=menos` corre un escenario con "reducir movimiento" prendido (ahí el duelo va más rápido, el adviento
  no se despliega y la explosión es una sola). Sirve para `c3`; `e` mide animaciones a mitad de camino y no está
  pensado para correr así.

## Avisos (notificación diaria)
- `.github/workflows/aviso.yml` corre todos los días 12:17 UTC y ejecuta `.github/scripts/aviso.cjs`,
  que lee la hoja de hoy en `index.html`; si no hay nada cargado no manda. En diciembre (sin cartas ni juegos) avisa de
  la ventanita del día (del 1 al 24) o del sobre de MafiaTCG (del 25 al 31).
- **Ojo con la hora: GitHub lo dispara muy tarde.** Está puesto a las 12:17 UTC (9:17 de acá), pero del 17 al 29/11/2026
  arrancó todos los días entre las 19:27 y las 00:01 UTC: entre 7 y 12 horas después, a la tarde o a la noche de acá
  (`gh run list -R meh889/Mafia --workflow aviso.yml` muestra a qué hora corrió de verdad). Mati está avisado (30/11). Si
  quiere el aviso a la mañana no alcanza con correr el horario: hay que cambiar cómo se dispara (varios horarios y que
  mande una sola vez por día, pasada cierta hora; o dispararlo desde afuera con `gh workflow run aviso.yml`).
- Los secrets los cargó Mati el 1/12/2026 (la suscripción es la del iPhone de Sofi; el código se lo mandó ella por WhatsApp).
  El script lee los códigos aunque vengan con lo que se cuela al copiar y pegar (el texto del WhatsApp, saltos de renglón
  en el medio, espacios invisibles) y no repite un celular pegado dos veces. Si igual no puede leer, el registro dice por
  qué sin mostrar el secret (vacío, cortado, o los dos secrets cruzados).
- Secrets del repo: `AVISOS_VAPID_PRIVADA` (la llave) y `AVISOS_SUSCRIPCIONES` (códigos `MAFIAPUSH1:…`,
  uno por renglón; los da la app al activar los avisos).
- Mandar uno a mano: `gh workflow run aviso.yml -R meh889/Mafia --ref main -f texto="…"` (o `-f prueba=true`).
- "Aviso diario" queda en rojo si a algún celular no le llegó (el registro dice cuál). Con 404/410 esa
  suscripción murió: en ese celular, taller → avisos → **renovar** da un código nuevo para reemplazar en
  `AVISOS_SUSCRIPCIONES` (o se saca ese renglón).
- La llave privada no está en el repo ni se puede leer del secret. Si se pierde: par nuevo con
  `npx web-push generate-vapid-keys`, cambiar `PUBLICA` en `T3.avisos` (index.html) y en `aviso.cjs` (la prueba
  exige que coincidan), cargar el secret y renovar en cada celular.
- El respaldo del taller no lleva `pv-t3-avisos` ni `pv-t3-version-vista`: son de cada celular.
- GitHub apaga los workflows programados si el repo pasa 60 días sin actividad.

## Lo que una sesión de Claude no puede hacer acá
- Cargar secrets ni cambiar la configuración de Pages: lo hace Mati en Settings.
- Borrar ramas remotas (quedó `claude/prueba-permisos`, descartable: la puede borrar Mati).
- Probar en un iPhone de verdad: instalación y avisos se confirman con Mati.

## Publicación
Pages publica desde la rama (`legacy`): la prueba automática avisa pero no frena. Si Mati cambia
Settings → Pages → Source a "GitHub Actions", `prueba.yml` pasa a publicar solo cuando la prueba pasa.
