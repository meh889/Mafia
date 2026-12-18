/* Laboratorio · la casita de Ponyta (el modo Pou, rehecho en diciembre de 2026).
   Las reglas (el paso del tiempo, comer, dormir, niveles, misiones, sellos, la tiendita), la tarjeta de su solapa, la
   casita tocándola (los cinco ambientes, darle de comer arrastrando, el baño con esponja y ducha, cepillo, cascos y
   fuelle, las caricias, dormir, los juguetes, el reparto, la foto, su cuaderno, la tiendita, el ropero de la tienda
   grande, la menta), los cinco juegos y los cuatro entrenamientos (jugados por un bot que mira lo mismo que se ve),
   y que nada se rompa de noche, como Rapidash, con "reducir movimiento" ni en una pantalla chica.
   PARTES=a,b,c… corre solo algunas (nucleo, solapa, casa, cuidados, tactil, paneles, juegos, entrenar, formas).
   "tactil" repite lo de arrastrar con eventos táctiles de verdad (como un dedo en el iPhone); solo en Chromium, que es
   el que los sabe fabricar. */
const {servir,abrir,chequear,resumen,motor}=require("./comun.cjs");
const S=(process.env.SALIDA||require("os").tmpdir())+"/";
const PARTES=(process.env.PARTES||"nucleo,solapa,casa,cuidados,tactil,paneles,juegos,entrenar,formas").split(",");
const HOY="2026-12-17";                                   /* un jueves */
(async()=>{
  const srv=await servir(),base="http://127.0.0.1:"+srv.address().port,b=await motor().launch();
  const lista=await (async()=>{const x=await abrir(b,base,HOY);const l=await x.pg.evaluate(()=>T3.tcg.CARTAS.map(c=>c.id));await x.ctx.close();return l;})();
  const cartas={};lista.slice(0,9).forEach(id=>{cartas[id]={n:1,f:"2026-12-02"};});
  const tcg=JSON.stringify({inicio:"2026-12-01",entrega:"2026-12-05",sobres:0,bonos:[],abiertos:6,sinNueva:0,sinFull:0,motivo:"diario",cartas,mp:1234,jugados:4,ganados:3,torpeza:.3});
  const tienda=(cosas,puesto)=>{const c={pou:"2026-12-10"};(cosas||[]).forEach(id=>{c[id]="2026-12-10";});return JSON.stringify({cosas:c,puesto:puesto||{},n:0,log:[]});};
  const HACE_POCO=new Date(HOY+"T14:58:00-03:00").getTime();   /* la última vez que la vieron: recién (las pruebas arrancan a las 15) */
  const estado=mas=>JSON.stringify(Object.assign({v:2,t:HACE_POCO,visto:HACE_POCO,mudada:"2026-12-12",n:{panza:60,animo:70,energia:90,higiene:70,salud:90},nivel:6,ch:300,inv:{c:{nigiri:3},j:{bollito:1},d:{}},logros:{mudanza:"2026-12-12",nivel5:"2026-12-14"}},mas||{}));
  const errTodos=[];
  /* el reloj de la app: T3.ahora() arranca en la fecha y la hora pedidas y sigue corriendo */
  const reloj=(pg,hora,fecha)=>pg.evaluate(([f,h])=>{const p=h.split(":").map(Number),d=new Date(f+"T00:00:00");d.setHours(p[0],p[1],0,0);const b=d.getTime(),t0=Date.now();
    T3.ahora=function(){return new Date(b+(Date.now()-t0));};T3.esDeNoche=function(){const x=T3.ahora(),hh=x.getHours()+x.getMinutes()/60;return hh>=23.5||hh<7;};},[fecha||HOY,hora]);
  const nueva=async(op)=>{
    op=op||{};
    const semilla=Object.assign({"pv-t3-tcg2":tcg},op.sinCasita?{}:{"pv-t3-tienda":tienda(op.ropa,op.puesto)},op.estado===null?{}:{"pv-t3-pou":op.estado||estado()},op.semilla||{});
    const x=await abrir(b,base,HOY,{semilla,contexto:Object.assign({},op.vp?{viewport:op.vp}:{},op.menos?{reducedMotion:"reduce"}:{})});
    await reloj(x.pg,op.hora||"15:00");
    x.cerrar=async()=>{x.errores.forEach(e=>errTodos.push(e));await x.ctx.close();};
    return x;
  };
  const E=pg=>pg.evaluate(()=>JSON.parse(JSON.stringify(T3.pou._prueba.E()||T3.pou.estado())));
  const guardado=pg=>pg.evaluate(()=>T3.leer("pou",null));
  const tarjetas=async(pg,max)=>{const t=[];for(let i=0;i<(max||8);i++){const el=await pg.$(".cz-festejo:not([hidden]) .cz-tarjeta");if(!el)break;t.push((await el.innerText()).replace(/\s+/g," ").trim());await pg.click(".cz-festejo [data-cz='cerrar-tarjeta']",{force:true});await pg.waitForTimeout(320);}return t;};
  const entrar=async(pg)=>{await pg.evaluate(()=>{T3.pou.abrir({});});await pg.waitForTimeout(900);};
  const ir=async(pg,a)=>{await pg.click('.cz-nav-b[data-amb="'+a+'"]',{force:true});await pg.waitForTimeout(450);};
  const escena=pg=>pg.evaluate(()=>{const e=document.querySelector(".cz-escena").getBoundingClientRect();return {x:e.left,y:e.top,k:e.width/360};});
  /* agarra algo de la bandeja y lo lleva por esos puntos (en medidas del escenario); el dedo va 26 px abajo de la cosa */
  const arrastrar=async(pg,sel,pts,antesDeSoltar)=>{
    const bb=await (await pg.$(sel)).boundingBox(),r=await escena(pg);
    await pg.mouse.move(bb.x+bb.width/2,bb.y+bb.height/2);await pg.mouse.down();
    await pg.mouse.move(bb.x+bb.width/2,bb.y+bb.height/2-16,{steps:3});
    for(const p of pts){await pg.mouse.move(r.x+p[0]*r.k,r.y+p[1]*r.k+26,{steps:8});await pg.waitForTimeout(30);}
    if(antesDeSoltar)await antesDeSoltar();
    await pg.mouse.up();await pg.waitForTimeout(250);
  };
  const toque=async(pg,sel)=>{const bb=await (await pg.$(sel)).boundingBox();await pg.mouse.move(bb.x+bb.width/2,bb.y+bb.height/2);await pg.mouse.down();await pg.waitForTimeout(50);await pg.mouse.up();await pg.waitForTimeout(300);};
  const zigzag=(n)=>{const p=[];for(let i=0;i<n;i++)p.push([i%2?216:150,276+(i*7)%30]);return p;};
  const foto=(pg,n)=>pg.screenshot({path:S+"l-"+n+".jpg",quality:80,type:"jpeg"});
  let x,pg,r,e;

  if(PARTES.includes("nucleo")){
    console.log("LAS REGLAS (sin pantalla)");
    x=await nueva();pg=x.pg;
    r=await pg.evaluate(()=>{
      const P=T3.pou,H=3600000,o={};
      const n=P.nuevo();
      o.nuevo={nec:Object.keys(n.n).join(),nivel:n.nivel,ch:n.ch,jug:Object.keys(n.inv.j).join(),at:Object.keys(n.at).join()};
      const v=P.normal({t:123,panza:50,suenio:40,limpia:30,mimos:20,dormida:true});
      o.viejo={v:v.v,n:v.n,dormida:v.dormida,t:v.t,nivel:v.nivel};
      o.roto=[P.normal(null).v,P.normal("x").v,P.normal({v:2}).n.panza,P.normal({v:2,n:{panza:500},cola:"x",inv:7}).n.panza];
      /* el tiempo, de día (son las 15) */
      let e=P.nuevo();e.n={panza:80,animo:80,energia:80,higiene:80,salud:90};e.t=P.ahora()-5*H;
      let res=P.alDia(e,{});o.cinco={n:e.n,horas:Math.round(res.horas*10)/10,dormida:e.dormida};
      e=P.nuevo();e.n={panza:80,animo:80,energia:80,higiene:80,salud:90};e.t=P.ahora()-400*H;P.alDia(e,{});o.mucho={n:e.n};
      /* durmiendo la siesta recupera, y se levanta sola cuando descansó */
      e=P.nuevo();e.n.energia=30;e.dormida="siesta";e.t=P.ahora()-2*H;P.alDia(e,{});o.siesta2={en:Math.round(e.n.energia),dormida:e.dormida};
      e=P.nuevo();e.n.energia=30;e.dormida="siesta";e.t=P.ahora()-7*H;res=P.alDia(e,{});o.siesta7={en:Math.round(e.n.energia),dormida:e.dormida,desperto:res.desperto};
      /* comer */
      e=P.nuevo();e.n.panza=40;e.n.animo=40;e.inv.c={nigiri:2,pepino:1,milanapo:1,menta:1,cafe:1};
      const c1=P.comer(e,"nigiri");o.nigiri={r:c1,panza:e.n.panza,quedan:e.inv.c.nigiri,gustos:e.gustos.nigiri};
      const a0=e.n.animo,c2=P.comer(e,"pepino");o.pepino={g:c2.gusto,baja:e.n.animo<a0,queda:e.inv.c.pepino};
      o.sinStock=P.comer(e,"pepino");o.arroz=P.comer(e,"arroz").ok;
      e.n.panza=98;o.llena=P.comer(e,"nigiri");o.mentaSiempre=P.comer(e,"menta").ok;
      e.n.panza=20;P.comer(e,"milanapo");o.pipona={ef:P.efecto(e,"pipona"),puede:P.puede(e,"carrera",12)};
      P.comer(e,"cafe");o.cafe={ef:P.efecto(e,"despierta"),dormir:P.dormir(e)};
      /* experiencia y niveles */
      e=P.nuevo();const ch0=e.ch;P.darXP(e,P.xpPara(1)+P.xpPara(2)+5);o.xp={nivel:e.nivel,xp:e.xp,cola:e.cola.map(q=>q.t+q.n).join(),ch:e.ch-ch0,para:[P.xpPara(1),P.xpPara(2),P.xpPara(10)]};
      e=P.nuevo();e.nivel=P.NIVEL_MAX;P.darXP(e,99999);o.tope={nivel:e.nivel,menos:e.xp<P.xpPara(P.NIVEL_MAX)};
      /* misiones: tres por día, de clases distintas, y se pagan una sola vez */
      e=P.nuevo();e.nivel=6;P.visitar(e,{});
      const mis=e.dia.mis.map(m=>m.id),defs=mis.map(id=>P.defMision(id));
      o.mis={n:mis.length,clases:defs.map(d=>d.g||d.id).filter((g,i,a)=>a.indexOf(g)===i).length,sem:e.sem.mis.length};
      e.dia.mis=[{id:"comer3",n:0,meta:3,ok:false},{id:"bano",n:0,meta:1,ok:false},{id:"mimos",n:0,meta:10,ok:false}];e.inv.c={nigiri:9};e.n.panza=10;P.revisarLogros(e);e.cola=[];
      const cA=e.ch;P.comer(e,"nigiri");P.comer(e,"nigiri");const cB=e.ch;P.comer(e,"nigiri");const cC=e.ch;P.comer(e,"nigiri");
      o.pago={antes:cB-cA,alCumplir:cC-cB,despues:e.ch-cC,ok:e.dia.mis[0].ok,cola:e.cola.filter(q=>q.t==="mision").length};
      P.banar(e);P.mimo(e,10);o.cofre={ok:e.dia.cofre,cola:e.cola.filter(q=>q.t==="cofre").length};
      const cD=e.ch;P.mimo(e,3);P.banar(e);o.cofreUnaVez=e.cola.filter(q=>q.t==="cofre").length===1&&e.ch===cD;
      /* jugar: las tres primeras del día pagan entero */
      e=P.nuevo();P.visitar(e,{});e.logros={};
      const pagas=[];for(let i=0;i<7;i++){pagas.push(P.juegoTerminado(e,"chispas",{puntos:10,ch:20,xp:10,record:{clave:"chispas",valor:10+i}}).ch);}
      o.pagas=pagas;o.rec=e.rec.chispas;
      /* entrenar: cada vez sube menos, y hay tope por día */
      e=P.nuevo();P.visitar(e,{});e.n.energia=100;e.n.panza=100;
      const g1=P.entrenar(e,"vel",1).sube;e.at.vel=60;e.n.energia=100;e.n.panza=100;const g2=P.entrenar(e,"vel",1).sube;e.n.energia=100;const g3=P.entrenar(e,"vel",.5).sube;
      o.entreno={g1,g2,g3,ent:e.dia.ent};e.n.energia=100;P.entrenar(e,"res",1);e.n.energia=100;o.topeDia=P.puede(e,"entrenar",14);
      e.n.energia=10;e.dia.ent=0;o.sinEnergia=P.puede(e,"entrenar",14);e.n.energia=90;e.n.salud=30;o.sinSalud=P.puede(e,"saltos",8);e.dormida="siesta";o.dormida=P.puede(e,"memoria",0);
      /* la tiendita: con chispas, por nivel; nunca MafiaPoints */
      e=P.nuevo();e.ch=100;e.nivel=1;const mp=T3.tcg.puntos();
      o.compra=[P.comprar(e,"c","nigiri"),P.comprar(e,"c","milanapo"),P.comprar(e,"j","bollito"),P.comprar(e,"j","pelota"),P.comprar(e,"c","torta")];
      o.trasCompra={ch:e.ch,nigiri:e.inv.c.nigiri,mp:T3.tcg.puntos()===mp};
      e.nivel=6;P.revisarLogros(e);e.ch=1000;P.comprar(e,"j","pelota");P.comprar(e,"d","mentita");P.comprar(e,"d","alfombra");o.casa={jug:e.puesto.jug.join(),fondo:e.puesto.fondo,deco:e.puesto.deco.join(),ch:e.ch};
      e.ch=5;o.sinChispas=P.comprar(e,"c","nigiri");
      /* el reparto: uno por día (jueves: tres nigiris) */
      e=P.nuevo();P.visitar(e,{});const p1=P.pedido(e),p2=P.pedido(e);o.pedido={p1,p2,nigiri:e.inv.c.nigiri};
      /* la menta */
      e=P.nuevo();const riegos=[P.regar(e),P.regar(e)];o.menta={r:riegos,etapa:e.menta.etapa};
      e.menta={etapa:3,regada:"",hojas:3,riegos:9};o.cosecha=[P.cosechar(e,"temen"),P.cosechar(e,"menta"),e.menta.hojas,e.inv.c.temen];
      /* sellos: una sola vez, y el que trae prenda la deja en el ropero de la tienda */
      e=P.nuevo();e.visto=1;e.cont.banos=10;P.revisarLogros(e);const ch1=e.ch,l1=Object.keys(e.logros).length;P.revisarLogros(e);
      o.sellos={mudanza:!!e.logros.mudanza,bano10:!!e.logros.bano10,unaVez:e.ch===ch1&&Object.keys(e.logros).length===l1,ducha:T3.ropa.tiene("ducha"),puesta:T3.ropa.lleva("ducha"),
        cola:e.cola.filter(q=>q.t==="logro"&&q.prenda==="ducha").length};
      o.catalogo={comidas:Object.keys(P.D.COMIDAS).length,ordenOk:P.D.ORDEN_COMIDA.every(k=>P.D.COMIDAS[k])&&P.D.ORDEN_COMIDA.length===Object.keys(P.D.COMIDAS).length,
        gustos:["nigiri","milanapo","menta","sambayon"].map(k=>P.D.COMIDAS[k].gusto).join(),dibujos:Object.keys(P.D.COMIDAS).every(k=>/<svg/.test(P.D.COMIDAS[k].dib())),
        prendas:P.D.LOGROS.filter(l=>l.p&&l.p.prenda).map(l=>l.p.prenda).every(id=>T3.ropa.PRENDAS[id]&&T3.ropa.PRENDAS[id].de==="casita"),
        misiones:P.D.MISIONES.concat(P.D.MISIONES_SEM).every(m=>m.id&&m.t&&m.ev&&m.premio),sellosUnicos:new Set(P.D.LOGROS.map(l=>l.id)).size===P.D.LOGROS.length,
        postales:P.D.POSTALES.length,rivales:P.D.RIVALES.map(v=>v.nombre).join()};
      return o;
    });
    chequear("un estado nuevo trae las cinco necesidades, nivel 1, unas chispas y el bollito de papel",r.nuevo.nec==="panza,animo,energia,higiene,salud"&&r.nuevo.nivel===1&&r.nuevo.ch===30&&r.nuevo.jug==="bollito"&&r.nuevo.at==="vel,res,sal,agi",r.nuevo);
    chequear("el Pou viejo (panza, sueño, limpia, mimos) se convierte sin perder cómo estaba",r.viejo.v===2&&r.viejo.n.panza===50&&r.viejo.n.energia===40&&r.viejo.n.higiene===30&&r.viejo.n.animo===20&&r.viejo.dormida==="siesta"&&r.viejo.t===123&&r.viejo.nivel===1,r.viejo);
    chequear("un estado roto o incompleto no rompe nada",r.roto[0]===2&&r.roto[1]===2&&r.roto[2]===45&&r.roto[3]===100,r.roto);
    chequear("cinco horas despierta: baja la panza (3/h), el ánimo (2/h), la energía (2,2/h) y la limpieza (1,4/h)",Math.abs(r.cinco.n.panza-65)<.6&&Math.abs(r.cinco.n.animo-70)<.6&&Math.abs(r.cinco.n.energia-69)<.6&&Math.abs(r.cinco.n.higiene-73)<.6&&r.cinco.dormida===false,r.cinco);
    chequear("por más que pase el tiempo, nada llega a cero: hay un piso (y la salud no baja de 35)",r.mucho.n.panza>=10&&r.mucho.n.animo>=20&&r.mucho.n.higiene>=10&&r.mucho.n.salud>=35&&r.mucho.n.panza<=12,r.mucho);
    chequear("durmiendo recupera 13 de energía por hora y, cuando descansó, se levanta sola",r.siesta2.en===56&&r.siesta2.dormida==="siesta"&&r.siesta7.en>=95&&r.siesta7.dormida===false&&r.siesta7.desperto===true,{a:r.siesta2,b:r.siesta7});
    chequear("un nigiri le encanta: llena 18, se gasta de la heladera y queda anotado",r.nigiri.r.ok&&r.nigiri.r.gusto===4&&r.nigiri.r.nuevo&&r.nigiri.panza===58&&r.nigiri.quedan===1&&r.nigiri.gustos===1,r.nigiri);
    chequear("el pepino no le gusta (le baja el ánimo); sin stock no hay; el arroz de la olla hay siempre",r.pepino.g===1&&r.pepino.baja&&!r.pepino.queda&&r.sinStock.por==="no-hay"&&r.arroz===true,{p:r.pepino,s:r.sinStock});
    chequear("llena no come más… salvo menta: para la menta siempre hay lugar",r.llena.ok===false&&r.llena.por==="llena"&&r.mentaSiempre===true,r.llena);
    chequear("después de la mila napo queda pipona y no corre; con café no duerme la siesta",r.pipona.ef&&r.pipona.puede.ok===false&&r.pipona.puede.por==="pipona"&&r.cafe.ef&&r.cafe.dormir.ok===false&&r.cafe.dormir.por==="cafe",{p:r.pipona,c:r.cafe});
    chequear("la experiencia sube de nivel (30, 50… por nivel), paga chispas y deja el festejo en la cola",r.xp.nivel===3&&r.xp.xp===5&&r.xp.cola==="nivel2,nivel3"&&r.xp.ch===30&&r.xp.para.join()==="30,50,210",r.xp);
    chequear("el nivel tiene tope",r.tope.nivel===40&&r.tope.menos,r.tope);
    chequear("tres misiones por día, de tres clases distintas, y tres por semana",r.mis.n===3&&r.mis.clases===3&&r.mis.sem===3,r.mis);
    chequear("una misión paga al cumplirse, una sola vez",r.pago.antes===0&&r.pago.alCumplir===14&&r.pago.despues===0&&r.pago.ok&&r.pago.cola===1,r.pago);
    chequear("con las tres del día se abre el cofrecito, también una sola vez",r.cofre.ok&&r.cofre.cola===1&&r.cofreUnaVez,r.cofre);
    chequear("las tres primeras partidas del día pagan entero; después la mitad y después un cuarto",r.pagas.join()==="20,20,20,10,10,10,5"&&r.rec.mejor===16&&r.rec.veces===7,{p:r.pagas,r:r.rec});
    chequear("entrenar sube menos cuanto más tiene, y según cómo salió",r.entreno.g1>1.3&&r.entreno.g2<r.entreno.g1*.5&&r.entreno.g3<r.entreno.g2*.6&&r.entreno.ent===3,r.entreno);
    chequear("cuatro entrenamientos por día; sin energía, pachucha o dormida, no",r.topeDia.ok===false&&r.topeDia.por==="tope"&&r.sinEnergia.por==="energia"&&r.sinSalud.por==="salud"&&r.dormida.por==="duerme",{t:r.topeDia,e:r.sinEnergia,s:r.sinSalud,d:r.dormida});
    chequear("la tiendita cobra en chispas, respeta el nivel y no vende dos veces lo mismo",r.compra[0].ok&&r.compra[1].por==="nivel"&&r.compra[2].por==="tiene"&&r.compra[3].por==="nivel"&&r.compra[4].por==="nada"&&r.trasCompra.ch===92&&r.trasCompra.nigiri===1,{c:r.compra,t:r.trasCompra});
    chequear("las chispas no son MafiaPoints: comprar acá no toca los puntos de la tienda grande",r.trasCompra.mp===true);
    chequear("lo nuevo de la casa queda puesto: el juguete en la sala, el empapelado, el adorno",r.casa.jug==="pelota"&&r.casa.fondo==="mentita"&&r.casa.deco==="alfombra"&&r.casa.ch===1000-80-300-100&&r.sinChispas.por==="chispas",r.casa);
    chequear("el reparto de Fabric: tres nigiris, una vez por día",r.pedido.p1&&r.pedido.p1.nigiri===3&&!r.pedido.p1.viernes&&r.pedido.p2===null&&r.pedido.nigiri===3,r.pedido);
    chequear("la menta se riega una vez por día y con una hoja sale un té (con tres, un helado)",r.menta.r[0].ok&&r.menta.r[1].ok===false&&r.menta.etapa===1&&r.cosecha[0].ok&&r.cosecha[1].ok===false&&r.cosecha[2]===2&&r.cosecha[3]===1,{m:r.menta,c:r.cosecha});
    chequear("un sello se gana una sola vez; el que trae prenda la deja puesta en el ropero de la tienda",r.sellos.mudanza&&r.sellos.bano10&&r.sellos.unaVez&&r.sellos.ducha&&r.sellos.puesta&&r.sellos.cola===1,r.sellos);
    chequear("la comida son los gustos de ellos: nigiri, mila napo, menta y sambayón le encantan",r.catalogo.gustos==="4,4,4,4"&&r.catalogo.comidas>=20&&r.catalogo.ordenOk&&r.catalogo.dibujos,r.catalogo);
    chequear("los catálogos están completos (misiones, sellos, prendas de premio, las 14 postales, los cuatro garabatos)",r.catalogo.misiones&&r.catalogo.sellosUnicos&&r.catalogo.prendas&&r.catalogo.postales===14&&r.catalogo.rivales==="Garabato,Clip,Mancha,Tachón",r.catalogo);
    /* de noche se duerme sola, y a la mañana se levanta */
    await reloj(pg,"02:00");
    r=await pg.evaluate(()=>{const P=T3.pou,H=3600000;let e=P.nuevo();e.n.energia=40;e.t=P.ahora()-3*H;P.alDia(e,{});const a={d:e.dormida,en:Math.round(e.n.energia)};
      e=P.nuevo();e.t=P.ahora()-1*H;P.alDia(e,{despierta:true});a.abierta=e.dormida;return a;});
    chequear("de noche se duerme sola (y recupera); con la casita abierta y ella levantada, no",r.d==="noche"&&r.en>40&&r.abierta===false,r);
    await reloj(pg,"09:00");
    r=await pg.evaluate(()=>{const P=T3.pou,H=3600000;const e=P.nuevo();e.dormida="noche";e.n.energia=30;e.t=P.ahora()-9*H;const x=P.alDia(e,{});return {d:e.dormida,en:Math.round(e.n.energia),desperto:x.desperto};});
    chequear("a la mañana ya está levantada y descansada",r.d===false&&r.en>=90&&r.desperto===true,r);
    await x.cerrar();
  }

  if(PARTES.includes("solapa")){
    console.log("\nLA TARJETA DE SU SOLAPA Y LA ENTRADA");
    x=await nueva({sinCasita:true,estado:null});pg=x.pg;
    await pg.evaluate(()=>T3.cuaderno.abrir("ponyta"));await pg.waitForTimeout(1500);
    r=await pg.evaluate(()=>({panel:!!document.querySelector(".t3x-pou"),activo:T3.pou.activo(),abre:T3.pou.abrir({}),capa:!!document.querySelector(".cz-capa"),e:T3.leer("pou",null)}));
    chequear("sin comprarlo no hay nada: ni tarjeta en la solapa, ni casita, ni estado guardado",!r.panel&&!r.activo&&r.abre===null&&!r.capa&&r.e===null,r);
    await x.cerrar();
    /* recién comprado, con el estado del Pou viejo guardado */
    x=await nueva({estado:JSON.stringify({t:new Date(HOY+"T14:00:00").getTime(),panza:50,suenio:60,limpia:20,mimos:90,dormida:false})});pg=x.pg;
    await pg.evaluate(()=>T3.cuaderno.abrir("ponyta"));await pg.waitForTimeout(1500);
    r=await pg.evaluate(()=>{const p=document.querySelector(".t3x-pou");return p?{barras:[].map.call(p.querySelectorAll(".t3x-pou-barra"),b=>b.getAttribute("data-k")).join(),boton:(p.querySelector("[data-pou='entrar']")||{}).innerText,
      rotulo:p.querySelector(".t3-ponyta-rotulo").innerText.replace(/\s+/g," "),poco:[].map.call(p.querySelectorAll(".t3x-pou-poco"),b=>b.getAttribute("data-k")).join(),e:T3.leer("pou",null)}:null;});
    await pg.evaluate(()=>{const e=document.querySelector(".t3x-pou");if(e)e.scrollIntoView({block:"center"});});await pg.waitForTimeout(300);await foto(pg,"solapa");
    chequear("comprado: en su solapa queda una tarjeta con las cinco barras y el botón para entrar",!!r&&r.barras==="panza,animo,energia,higiene,salud"&&/entrar a su casita/i.test(r.boton)&&/su casita/i.test(r.rotulo),r);
    chequear("el estado viejo se convirtió al abrir la solapa (y marca lo que le falta)",!!r&&r.e.v===2&&Math.round(r.e.n.panza)<=50&&r.e.n.higiene<=20&&r.poco==="higiene",r&&{e:r.e.n,poco:r.poco});
    await pg.click(".t3x-pou-entrar",{force:true});await pg.waitForTimeout(1000);
    r=await pg.evaluate(()=>{const c=document.querySelector(".cz-capa"),t=document.querySelector(".cz-festejo:not([hidden]) .cz-tarjeta");return {capa:!!c,ocupa:!!c&&c.classList.contains("t3x-ocupa"),dialogo:c&&c.getAttribute("role"),tarjeta:t?t.innerText.replace(/\s+/g," ").slice(0,60):"",amb:document.querySelector(".cz").getAttribute("data-amb")};});
    await foto(pg,"bienvenida");
    chequear("el botón abre la casita a pantalla completa (y la actualización sola no la interrumpe)",r.capa&&r.ocupa&&r.dialogo==="dialog"&&r.amb==="sala",r);
    chequear("la primera vez explica cómo se usa",/La casita de Ponyta/.test(r.tarjeta),r.tarjeta);
    await tarjetas(pg);await pg.waitForTimeout(1500);
    r=await pg.evaluate(()=>({e:T3.leer("pou",null),rec:(T3.leer("pou-album",null)||{rec:[]}).rec.map(q=>q.id).join(),globo:document.querySelector(".cz-globo").innerText,aviso:document.querySelector(".cz-aviso").innerText}));
    chequear("queda anotada la mudanza: en el estado, en los recuerdos y con su sello",r.e.mudada===HOY&&/mudanza/.test(r.rec)&&!!r.e.logros.mudanza&&r.e.ch===40,{m:r.e.mudada,rec:r.rec,ch:r.e.ch});
    chequear("y Ponyta dice algo de su casa nueva",/casa nueva/.test(r.globo),r.globo);
    /* salir y volver: no se repite la bienvenida ni se paga dos veces */
    await pg.click(".cz-salir",{force:true});await pg.waitForTimeout(500);
    r=await pg.evaluate(()=>({capa:!!document.querySelector(".cz-capa"),tarjeta:document.querySelector(".t3x-pou .t3-ponyta-rotulo").innerText}));
    chequear("la flecha vuelve al cuaderno y la tarjeta de la solapa queda al día",!r.capa&&/nivel 1/.test(r.tarjeta),r);
    await entrar(pg);
    r=await pg.evaluate(()=>({t:!!document.querySelector(".cz-festejo:not([hidden]) .cz-tarjeta"),ch:T3.leer("pou",null).ch}));
    chequear("al volver a entrar no se repite la explicación ni el premio",!r.t&&r.ch===40,r);
    /* el taller */
    r=await pg.evaluate(()=>{let n="",ac=[];const h=T3.pou.filaTaller(function(a,b,c){n=a+"|"+b;ac=c.map(q=>q[0]);return "x";});return {h,n,ac};});
    chequear("el taller tiene su renglón (fuera de la máquina, solo para entrar)",r.h==="x"&&/la casita\|nivel 1/.test(r.n)&&r.ac.join()==="pou-abrir",r);
    await x.cerrar();
  }

  if(PARTES.includes("casa")){
    console.log("\nLA CASITA: LOS AMBIENTES Y ELLA");
    x=await nueva({estado:estado({inv:{c:{nigiri:3,pepino:1,menta:1},j:{bollito:1,pelota:1},d:{}}})});pg=x.pg;
    await entrar(pg);
    await pg.waitForFunction(()=>document.querySelector(".cz-globo").innerText.length>5,null,{timeout:8000}).catch(()=>{});
    r=await pg.evaluate(()=>{const q=s=>document.querySelector(s);return {nec:[].map.call(document.querySelectorAll(".cz-nec"),b=>b.getAttribute("data-k")+":"+b.getAttribute("data-v")).join(),nivel:q(".cz-nivel b").innerText,ch:q(".cz-monedero b").innerText,
      nav:[].map.call(document.querySelectorAll(".cz-nav-b[data-amb]"),b=>b.getAttribute("data-amb")).join(),aca:q(".cz-nav-b.cz-aca").getAttribute("data-amb"),pony:!!q(".cz-actor .t3-ponyta-svg"),globo:q(".cz-globo").innerText,
      dentro:(()=>{const c=q(".cz-caja").getBoundingClientRect(),n=q(".cz-nav").getBoundingClientRect(),b=q(".cz-bandeja").getBoundingClientRect();return c.left>=-1&&c.right<=innerWidth+1&&c.bottom<=b.top+1&&n.bottom<=innerHeight+1;})()};});
    await foto(pg,"sala");
    chequear("arriba, las cinco necesidades, el nivel y las chispas; abajo, los cinco ambientes",r.nec==="panza:60,animo:70,energia:90,higiene:70,salud:90"&&r.nivel==="6"&&r.ch==="300"&&r.nav==="sala,cocina,bano,cuarto,patio"&&r.aca==="sala",r);
    chequear("Ponyta está ahí (el dibujo de siempre) y saluda",r.pony&&r.globo.length>3,r.globo);
    chequear("todo entra en la pantalla",r.dentro);
    const bandejas={};
    for(const a of ["cocina","bano","cuarto","patio","sala"]){await ir(pg,a);bandejas[a]=await pg.evaluate(()=>({amb:document.querySelector(".cz").getAttribute("data-amb"),cartel:document.querySelector(".cz-cartel").innerText,
      utiles:[].map.call(document.querySelectorAll(".cz-bandeja [data-util]"),b=>b.getAttribute("data-util")+(b.getAttribute("data-id")?":"+b.getAttribute("data-id"):"")).join(),botones:[].map.call(document.querySelectorAll(".cz-bandeja [data-cz]"),b=>b.getAttribute("data-cz")).join(),fondo:!!document.querySelector(".cz-fondo svg")}));
      if(a!=="sala")await foto(pg,"amb-"+a);}
    chequear("la cocina ofrece lo que hay en la heladera (y el arroz de la olla)",bandejas.cocina.amb==="cocina"&&bandejas.cocina.utiles==="comida:nigiri,comida:arroz,comida:menta,comida:pepino"&&bandejas.cocina.botones==="tiendita",bandejas.cocina);
    chequear("el baño: esponja, ducha, cepillo, limpiacascos y fuelle",bandejas.bano.utiles==="esponja,ducha,cepillo,cascos,fuelle"&&bandejas.bano.cartel==="el baño",bandejas.bano);
    chequear("su cuarto: a dormir y el ropero",bandejas.cuarto.botones==="dormir,ropero",bandejas.cuarto);
    chequear("el patio: los juegos, entrenar y la regadera",bandejas.patio.botones==="juegos,entrenar"&&bandejas.patio.utiles==="regadera",bandejas.patio);
    chequear("la sala: sus juguetes y los juegos",bandejas.sala.utiles==="juguete:bollito,juguete:pelota"&&bandejas.sala.botones==="juegos"&&bandejas.sala.fondo,bandejas.sala);
    /* dos cosas que están vivas en el dibujo de la cocina: el reloj (la hora de verdad) y el almanaque (el día de hoy) */
    await ir(pg,"cocina");
    r=await pg.evaluate(()=>{const g=document.querySelector(".cz-fondo .cz-reloj"),gr=t=>t?parseFloat(t.slice(7)):null,d=T3.ahora();
      return {h:g&&gr(g.querySelector(".cz-aguja-h").getAttribute("transform")),m:g&&gr(g.querySelector(".cz-aguja-m").getAttribute("transform")),hora:d.getHours(),min:d.getMinutes(),
        dia:(document.querySelector(".cz-fondo text")||{}).textContent,hoy:+String(T3.hoy).split("-")[2]};});
    chequear("en la cocina, el reloj marca la hora de verdad y el almanaque, el día de hoy",r.h!==null&&Math.abs(r.h-((r.hora%12)+r.min/60)*30)<=1&&Math.abs(r.m-r.min*6)<=6&&+r.dia===r.hoy,r);
    await ir(pg,"sala");
    /* las caricias: frotarle el lomo */
    await pg.waitForTimeout(600);
    r=await pg.evaluate(()=>{const A=T3.pou._prueba.actor(),l=A.lomo(),e=document.querySelector(".cz-escena").getBoundingClientRect(),k=e.width/360;return {x:e.left+l[0]*k,y:e.top+l[1]*k+10,animo:T3.pou._prueba.E().n.animo};});
    await pg.mouse.move(r.x-20,r.y);await pg.mouse.down();
    for(let i=0;i<8;i++){await pg.mouse.move(r.x+(i%2?28:-28),r.y+(i%3)*4,{steps:6});await pg.waitForTimeout(40);}
    const durante=await pg.evaluate(()=>({mima:document.querySelector(".cz-actor").classList.contains("t3-ponyta-mima"),cor:document.querySelectorAll(".cz-fx .t3-ponyta-corazon").length}));
    await pg.mouse.up();await pg.waitForTimeout(300);
    e=await E(pg);
    chequear("acariciarle el lomo saca corazones, le cierra el ojo y le sube el ánimo",durante.mima&&durante.cor>=2&&e.n.animo>r.animo&&e.cont.mimos>=2&&e.dia.mimos>=2,{durante,animo:[r.animo,e.n.animo],mimos:e.cont.mimos});
    /* sola hace cosas: se le pide una y la hace */
    r=await pg.evaluate(async()=>{const P=T3.pou._prueba,A=P.actor(),x0=A.x;await P.guion(P.HACE.pasear);const d=Math.abs(A.x-x0);const que=[];for(let i=0;i<40;i++)que.push(P.elegirHacer());
      return {movio:d>20,libre:P.libre(),variedad:que.filter((q,i,a)=>a.indexOf(q)===i).length,todas:que.every(q=>typeof P.HACE[q]==="function"),lista:Object.keys(P.HACE).length};});
    chequear("sola pasea, y elige entre varias cosas según cómo está",r.movio&&r.libre&&r.variedad>=3&&r.todas&&r.lista>=12,r);
    r=await pg.evaluate(()=>{const P=T3.pou._prueba,E=P.E(),o={};E.n.panza=12;o.hambre=T3.pou.animoDe(E);o.pide=P.elegirHacer();E.n.panza=80;E.n.higiene=15;o.sucia=T3.pou.animoDe(E);E.n.higiene=80;E.n.energia=10;o.agotada=T3.pou.animoDe(E);
      E.n.energia=90;E.n.animo=10;o.triste=T3.pou.animoDe(E);E.n={panza:90,animo:90,energia:90,higiene:90,salud:90};o.feliz=T3.pou.animoDe(E);E.n.salud=30;o.pachucha=T3.pou.animoDe(E);E.n.salud=90;E.n.panza=60;E.n.animo=70;E.n.higiene=70;return o;});
    chequear("se le nota cómo está: con hambre (y lo pide), sucia, agotada, triste, feliz, pachucha",r.hambre==="hambrienta"&&r.pide==="pedir"&&r.sucia==="sucia"&&r.agotada==="agotada"&&r.triste==="triste"&&r.feliz==="feliz"&&r.pachucha==="pachucha",r);
    /* el reparto */
    r=await pg.evaluate(()=>!!document.querySelector(".cz-paquete"));
    await pg.click(".cz-paquete",{force:true});await pg.waitForTimeout(500);
    const tj=await tarjetas(pg);e=await E(pg);
    chequear("en la sala espera el pedido de Fabric: tres nigiris más y unas chispas",r&&/pedido de Fabric/.test(tj.join())&&e.inv.c.nigiri===6&&e.dia.pedido===true&&e.ch===305&&!(await pg.$(".cz-paquete")),{tj,inv:e.inv.c,ch:e.ch});
    /* la foto */
    await pg.click(".cz-camara",{force:true});await pg.waitForTimeout(400);
    r=await pg.evaluate(()=>({pol:!!document.querySelector(".cz-polaroid .cz-foto"),fotos:T3.leer("pou-album",null).fotos.map(f=>f.amb+"/"+f.forma+"/"+f.f),cont:T3.pou._prueba.E().cont.fotos}));
    chequear("la cámara le saca una foto, que va al álbum",r.pol&&r.fotos.join()==="sala/ponyta/"+HOY&&r.cont===1,r);
    /* salir guarda, y al volver está igual; pasa un día entero */
    await pg.click(".cz-salir",{force:true});await pg.waitForTimeout(500);
    const g1=await guardado(pg);
    await pg.reload({waitUntil:"load"});await pg.waitForFunction(()=>window.T3&&document.querySelector(".t3-cuaderno-hoja"),null,{timeout:15000});await pg.waitForTimeout(1200);await reloj(pg,"15:10");
    const g2=await guardado(pg);
    chequear("al salir queda todo guardado, y sigue ahí después de recargar la app",!!g1&&g1.inv.c.nigiri===6&&g2.inv.c.nigiri===6&&g2.cont.fotos===1&&g2.ch===g1.ch,{a:g1&&g1.inv,b:g2&&g2.inv});
    await pg.evaluate(()=>{const e=T3.leer("pou",null);e.t-=30*3600000;e.visto-=30*3600000;e.n.animo=40;T3.guardar("pou",e);});
    await entrar(pg);await pg.waitForTimeout(700);
    r=await pg.evaluate(()=>({globo:document.querySelector(".cz-globo").innerText,e:T3.pou._prueba.E(),visita:T3.pou._prueba.casa().visita.volvio}));
    await foto(pg,"volvio");
    chequear("después de un día sin entrar: está contenta de verla (nunca un reproche) y le falta de todo un poco, pero nada en cero",r.visita>=29&&r.e.n.animo>=40&&r.e.n.panza>=10&&r.e.n.panza<40&&r.e.n.higiene<70&&r.e.n.salud>=35&&/volviste|guardé|sos vos/.test(r.globo),{g:r.globo,n:r.e.n,v:r.visita});
    await x.cerrar();
  }

  if(PARTES.includes("cuidados")){
    console.log("\nCUIDARLA CON LAS MANOS");
    x=await nueva({estado:estado({n:{panza:40,animo:60,energia:60,higiene:30,salud:80},inv:{c:{nigiri:3,pepino:1,menta:1,wasabi:1},j:{bollito:1,pelota:1,ladrillito:1},d:{}}})});pg=x.pg;
    await entrar(pg);await ir(pg,"cocina");
    /* comer: tocando y arrastrando */
    await toque(pg,'.cz-item[data-id="nigiri"]');await pg.waitForTimeout(300);
    r=await pg.evaluate(()=>({come:document.querySelector(".cz-actor").classList.contains("cz-come"),bocado:!!document.querySelector(".cz-fx .cz-bocado svg")}));
    await pg.waitForTimeout(2200);e=await E(pg);
    chequear("tocar un nigiri: se lo come a mordiscos, le llena la panza y se gasta",r.come&&r.bocado&&Math.round(e.n.panza)===58&&e.inv.c.nigiri===2&&e.gustos.nigiri===1,{r,panza:e.n.panza,inv:e.inv.c});
    r=await pg.evaluate(()=>({globo:document.querySelector(".cz-globo").innerText,n:(document.querySelector('.cz-item[data-id="nigiri"] b')||{}).innerText,g:(document.querySelector('.cz-item[data-id="nigiri"] .cz-gusto')||{getAttribute(){return "";}}).getAttribute("data-g")}));
    chequear("dice algo, y la bandeja se actualiza: quedan 2 y ya se sabe que le encanta",r.globo.length>2&&r.n==="2"&&r.g==="4",r);
    let enBoca=null;
    await arrastrar(pg,'.cz-item[data-id="menta"]',[[210,250],[150,262],[100,264]],async()=>{enBoca=await pg.evaluate(()=>({util:!!document.querySelector(".cz-util-comida svg"),espera:document.querySelector(".cz-actor").classList.contains("cz-espera-bocado"),agarrado:!!document.querySelector(".cz-item.cz-agarrado")}));await foto(pg,"comer");});
    await pg.waitForTimeout(2300);e=await E(pg);
    chequear("arrastrar el helado de menta hasta su boca: lo espera, se lo come y queda anotado que le encanta",enBoca.util&&enBoca.espera&&enBoca.agarrado&&e.gustos.menta===1&&!e.inv.c.menta&&e.n.animo>=80&&!(await pg.$(".cz-util")),{enBoca,g:e.gustos,animo:e.n.animo});
    await arrastrar(pg,'.cz-item[data-id="pepino"]',[[210,150],[250,90]]);await pg.waitForTimeout(400);e=await E(pg);
    chequear("si se suelta lejos de ella, no se lo come",e.inv.c.pepino===1&&!e.gustos.pepino,e.inv.c);
    const an0=e.n.animo;
    await toque(pg,'.cz-item[data-id="pepino"]');await pg.waitForTimeout(2400);e=await E(pg);
    r=await pg.evaluate(()=>document.querySelector(".cz-aviso").innerText+" | "+document.querySelector(".cz-globo").innerText);
    chequear("el pepino no le gusta: se lo come con asco, le baja el ánimo y queda anotado",e.gustos.pepino===1&&e.n.animo<an0&&/no le gusta/.test(r),{r,animo:[an0,e.n.animo]});
    await pg.evaluate(()=>{T3.pou._prueba.E().n.panza=99;});
    await toque(pg,'.cz-item[data-id="nigiri"]');await pg.waitForTimeout(900);e=await E(pg);
    chequear("llena, no come más (y el nigiri no se gasta)",e.inv.c.nigiri===2&&e.gustos.nigiri===1,e.inv.c);
    /* el baño */
    await ir(pg,"bano");
    await arrastrar(pg,'.cz-item[data-util="esponja"]',zigzag(16),async()=>{await foto(pg,"bano-esponja");});
    let B=await pg.evaluate(()=>{const b=T3.pou._prueba.bano();return b&&{espuma:b.espuma,ok:b.enjabonada,blobs:document.querySelectorAll(".cz-espuma").length,medidor:!!document.querySelector(".cz-medidor")};});
    if(B&&!B.ok){await arrastrar(pg,'.cz-item[data-util="esponja"]',zigzag(16));B=await pg.evaluate(()=>{const b=T3.pou._prueba.bano();return b&&{espuma:b.espuma,ok:b.enjabonada,blobs:document.querySelectorAll(".cz-espuma").length,medidor:!!document.querySelector(".cz-medidor")};});}
    chequear("la esponja la llena de espuma hasta que queda enjabonada",!!B&&B.ok&&B.espuma===100&&B.blobs>=8&&B.medidor,B);
    r=await pg.evaluate(()=>{const R=e=>e.getBoundingClientRect(),m=document.querySelector(".cz-muelle .cz-medidor"),a=R(document.querySelector(".cz-actor")),b=R(document.querySelector(".cz-bandeja"));
      if(!m)return null;const c=R(m);return {abajoDeElla:c.top>=a.bottom-2,pegado:Math.abs(c.bottom-b.top)<=14,jabon:m.querySelector('[data-k="j"] i').style.width};});
    chequear("cuánto jabón y cuánta agua lleva se ve en una solapa pegada a la bandeja (no arriba de ella: ahí van el globo y la ducha)",!!r&&r.abajoDeElla&&r.pegado&&r.jabon==="100%",r);
    r=await pg.evaluate(()=>T3.pou._prueba.E().n.higiene);
    chequear("todavía no está limpia: falta enjuagarla",r<40,r);
    /* la ducha se deja arriba de ella hasta que termina de enjuagarla (unos cuatro segundos) */
    const ducha=[];for(let i=0;i<8;i++)ducha.push([i%2?186:176,170]);
    await arrastrar(pg,'.cz-item[data-util="ducha"]',ducha,async()=>{await pg.waitForFunction(()=>!T3.pou._prueba.bano(),null,{timeout:15000}).catch(()=>{});});
    await pg.waitForTimeout(400);await foto(pg,"bano-listo");await pg.waitForTimeout(1500);e=await E(pg);
    r=await pg.evaluate(()=>({blobs:document.querySelectorAll(".cz-espuma").length,medidor:!!document.querySelector(".cz-medidor"),mojada:document.querySelector(".cz-actor").classList.contains("cz-mojada"),globo:document.querySelector(".cz-globo").innerText,mugre:document.querySelectorAll(".cz-mugre").length}));
    chequear("con la ducha queda limpia: se sacude, se va la espuma y la mugre, y se anota el baño",Math.round(e.n.higiene)===100&&e.cont.banos===1&&e.dia.bano===true&&r.blobs===0&&!r.medidor&&r.mugre===0,{h:e.n.higiene,c:e.cont,r});
    chequear("el agua le bajó la llama (y lo dice el baño)",r.mojada&&e.mojada>0&&r.globo.length>2,r);
    /* el fuelle, el cepillo, los cascos */
    for(let i=0;i<5;i++){await toque(pg,'.cz-item[data-util="fuelle"]');}
    await pg.waitForTimeout(700);e=await E(pg);
    r=await pg.evaluate(()=>document.querySelector(".cz-actor").classList.contains("cz-mojada"));
    chequear("cinco soplidos del fuelle le avivan la melena",e.cont.melenas===1&&!r&&!e.mojada&&!!e.ef.llama,{c:e.cont,r,m:e.mojada});
    await arrastrar(pg,'.cz-item[data-util="cepillo"]',zigzag(20));await pg.waitForTimeout(700);e=await E(pg);
    chequear("el cepillo, pasándoselo por el lomo, la deja brillante",e.cont.cepillados===1&&!!e.ef.brillo&&e.dia.cepillo===true,e.cont);
    await toque(pg,'.cz-item[data-util="cascos"]');
    await pg.waitForTimeout(350);
    const tina=await pg.evaluate(()=>+getComputedStyle(document.querySelector(".cz-frente")).opacity);
    r=await pg.evaluate(()=>document.querySelectorAll(".cz-casco").length);
    for(let i=0;i<4;i++){await pg.click('.cz-casco[data-i="'+i+'"]',{force:true});await pg.waitForTimeout(180);}
    await pg.waitForTimeout(600);e=await E(pg);
    chequear("el limpiacascos marca los cuatro cascos; tocándolos quedan limpios",r===4&&e.cont.cascos===1&&!!e.ef.cascos&&!(await pg.$(".cz-casco")),{r,c:e.cont});
    await pg.waitForFunction(()=>+getComputedStyle(document.querySelector(".cz-frente")).opacity>.95,null,{timeout:4000}).catch(()=>{});
    const tina2=await pg.evaluate(()=>+getComputedStyle(document.querySelector(".cz-frente")).opacity);
    chequear("mientras se le limpian los cascos, la bañera se transparenta para que se vean; después vuelve",tina<.5&&tina2>.95,{tina,tina2});
    chequear("baño, cepillo, cascos y melena el mismo día: impecable",e.dia.impecable===true&&!!e.ef.impecable&&e.cont.impecables===1&&!!e.logros.impecable,{d:e.dia,l:Object.keys(e.logros)});
    r=await pg.evaluate(()=>[].map.call(document.querySelectorAll(".cz-bandeja .cz-hecho"),h=>h.parentNode.getAttribute("data-util")).join());
    chequear("la bandeja marca lo que ya se hizo",r==="cepillo,cascos,fuelle",r);
    await tarjetas(pg);
    /* dormir */
    await ir(pg,"cuarto");
    await pg.evaluate(()=>{T3.pou._prueba.E().n.energia=40;});
    await pg.click('[data-cz="dormir"]',{force:true});await pg.waitForTimeout(3800);e=await E(pg);
    r=await pg.evaluate(()=>({duerme:document.querySelector(".cz-actor").classList.contains("t3-ponyta-duerme"),oscuro:document.querySelector(".cz").classList.contains("cz-duerme"),bandeja:document.querySelector(".cz-bandeja").innerText.replace(/\s+/g," "),zz:getComputedStyle(document.querySelector(".cz-zzz")).display}));
    await foto(pg,"duerme");
    chequear("«a dormir»: se acuesta, baja la luz y queda durmiendo la siesta",e.dormida==="siesta"&&r.duerme&&r.oscuro&&r.zz==="block"&&/DESPERTAR/i.test(r.bandeja)&&/energía 4\d de 100/.test(r.bandeja),{d:e.dormida,r});
    await ir(pg,"sala");
    r=await pg.evaluate(()=>({oculta:document.querySelector(".cz-actor").hidden,nota:!document.querySelector(".cz-duerme-nota").hidden}));
    await toque(pg,'.cz-item[data-id="bollito"]');await pg.waitForTimeout(300);
    const av=await pg.evaluate(()=>document.querySelector(".cz-aviso").innerText);
    chequear("mientras duerme no está en los otros ambientes, y no se la molesta",r.oculta&&r.nota&&/durmiendo/.test(av),{r,av});
    await pg.evaluate(()=>{const E=T3.pou._prueba.E();E.t-=3*3600000;});
    await pg.evaluate(()=>{const P=T3.pou;const E=P._prueba.E();P.alDia(E,{despierta:false});P._prueba.anotar();});
    e=await E(pg);
    chequear("durmiendo tres horas recupera energía de verdad",e.dormida==="siesta"&&e.n.energia>=78&&e.n.energia<=80,e.n.energia);
    await ir(pg,"cuarto");
    await pg.click('[data-cz="despertar"]',{force:true});await pg.waitForTimeout(1900);e=await E(pg);
    r=await pg.evaluate(()=>({duerme:document.querySelector(".cz-actor").classList.contains("t3-ponyta-duerme"),globo:document.querySelector(".cz-globo").innerText,bandeja:[].map.call(document.querySelectorAll(".cz-bandeja [data-cz]"),b=>b.getAttribute("data-cz")).join()}));
    chequear("«despertarla»: se levanta, se estira y dice algo",e.dormida===false&&!r.duerme&&r.globo.length>2&&r.bandeja==="dormir,ropero",r);
    /* los juguetes */
    await ir(pg,"sala");
    await toque(pg,'.cz-item[data-id="pelota"]');await pg.waitForTimeout(2600);e=await E(pg);
    chequear("tocar la pelota: juega con ella y se anota",e.jug.pelota===1&&e.cont.jugadas===1,{j:e.jug});
    await arrastrar(pg,'.cz-item[data-id="bollito"]',[[200,300],[280,340]]);await pg.waitForTimeout(2400);e=await E(pg);
    chequear("tirarle el bollito con el dedo también",e.jug.bollito===1&&e.cont.jugadas===2,e.jug);
    r=await pg.evaluate(()=>{const P=T3.pou,E=P._prueba.E();for(let i=0;i<12;i++)P.jugo(E,"pelota");P._prueba.anotar();return {fav:E.favorito,cola:E.cola.length};});
    await pg.waitForTimeout(500);const tf=await tarjetas(pg);
    chequear("después de jugar bastante elige un favorito, y lo cuenta",r.fav==="pelota"&&/favorito/i.test(tf.join()),{r,tf});
    r=await pg.evaluate(()=>!!document.querySelector('.cz-item[data-id="pelota"] .cz-fav'));
    chequear("el favorito queda marcado en la bandeja",r);
    /* la menta */
    await ir(pg,"patio");
    await toque(pg,'.cz-item[data-util="regadera"]');await pg.waitForTimeout(1100);e=await E(pg);
    r=await pg.evaluate(()=>({etapa:document.querySelector(".cz-menta").getAttribute("data-etapa"),hecho:!!document.querySelector('.cz-item[data-util="regadera"] .cz-hecho')}));
    chequear("la regadera riega la menta: brota, y hoy ya no se riega más",e.menta.etapa===1&&e.menta.regada===HOY&&r.etapa==="1"&&r.hecho,{m:e.menta,r});
    await pg.evaluate(()=>{const E=T3.pou._prueba.E();E.menta={etapa:3,regada:"",hojas:3,riegos:9};T3.pou._prueba.irA("sala");T3.pou._prueba.irA("patio");});await pg.waitForTimeout(400);
    await pg.click(".cz-menta",{force:true});await pg.waitForTimeout(400);
    await pg.click('[data-cz="cosechar"][data-que="menta"]',{force:true});await pg.waitForTimeout(400);e=await E(pg);
    chequear("con tres hojas de la planta sale un helado de menta casero",e.inv.c.menta===1&&e.menta.hojas===0,{inv:e.inv.c,m:e.menta});
    await foto(pg,"patio");
    await x.cerrar();
    /* de noche */
    x=await nueva({hora:"02:30",estado:estado({t:new Date(HOY+"T00:10:00").getTime(),visto:new Date(HOY+"T00:10:00").getTime(),n:{panza:60,animo:70,energia:50,higiene:70,salud:90}})});pg=x.pg;
    await entrar(pg);await pg.waitForTimeout(400);
    r=await pg.evaluate(()=>({amb:document.querySelector(".cz").getAttribute("data-amb"),d:T3.pou._prueba.E().dormida,oscuro:document.querySelector(".cz").classList.contains("cz-oscuro"),duerme:document.querySelector(".cz-actor").classList.contains("t3-ponyta-duerme"),mom:document.querySelector(".cz").getAttribute("data-momento"),aviso:document.querySelector(".cz-aviso").innerText}));
    await foto(pg,"noche");
    chequear("de noche se entra directo a su cuarto: duerme hasta la mañana, con la luz baja",r.amb==="cuarto"&&r.d==="noche"&&r.oscuro&&r.duerme&&r.mom==="madrugada"&&/mañana/.test(r.aviso),r);
    r=await pg.evaluate(()=>{const A=T3.pou._prueba.actor(),l=A.lomo(),e=document.querySelector(".cz-escena").getBoundingClientRect(),k=e.width/360;return {x:e.left+l[0]*k,y:e.top+l[1]*k+10};});
    await pg.mouse.click(r.x,r.y);await pg.waitForTimeout(400);
    r=await pg.evaluate(()=>({d:T3.pou._prueba.E().dormida,aviso:document.querySelector(".cz-aviso").innerText}));
    chequear("tocarla dormida no la despierta",r.d==="noche"&&/durmiendo/.test(r.aviso),r);
    await ir(pg,"patio");await pg.waitForTimeout(300);
    r=await pg.evaluate(()=>({estrellas:document.querySelectorAll(".cz-fondo .cz-estrella").length,afuera:document.querySelector(".cz").classList.contains("cz-afuera")}));
    chequear("en el patio, de noche, hay estrellas",r.estrellas>20&&r.afuera,r);
    await x.cerrar();
  }

  if(PARTES.includes("tactil")&&(process.env.MOTOR||"chromium")==="chromium"){
    console.log("\nCON EL DEDO (eventos táctiles)");
    x=await nueva({estado:estado({n:{panza:40,animo:50,energia:90,higiene:30,salud:90},inv:{c:{nigiri:3,menta:1,milanapo:1,pepino:1,cafe:1,roll:1,ddl:1,sambayon:1,medialuna:1,chambuchito:1},j:{bollito:1},d:{}}})});pg=x.pg;
    const cdp=await x.ctx.newCDPSession(pg);
    const dedo=(tipo,px,py)=>cdp.send("Input.dispatchTouchEvent",{type:tipo,touchPoints:tipo==="touchEnd"?[]:[{x:px,y:py,id:1}]});
    const deslizar=async(pts,pausa)=>{await dedo("touchStart",pts[0][0],pts[0][1]);for(let i=1;i<pts.length;i++){const a=pts[i-1],c=pts[i];for(let k=1;k<=6;k++){await dedo("touchMove",a[0]+(c[0]-a[0])*k/6,a[1]+(c[1]-a[1])*k/6);await pg.waitForTimeout(pausa||16);}}await dedo("touchEnd",0,0);await pg.waitForTimeout(300);};
    await entrar(pg);await ir(pg,"cocina");
    const geo=()=>pg.evaluate(()=>{const c=document.querySelector(".cz-escena").getBoundingClientRect(),A=T3.pou._prueba.actor(),bo=A.boca(),k=c.width/360,it=document.querySelector('.cz-item[data-id="nigiri"]').getBoundingClientRect(),ba=document.querySelector(".cz-bandeja");
      return {boca:[c.left+bo[0]*k,c.top+bo[1]*k],item:[it.left+it.width/2,it.top+it.height/2],sobra:ba.scrollWidth-ba.clientWidth};});
    let g=await geo();
    await deslizar([[330,g.item[1]],[200,g.item[1]+2],[80,g.item[1]]],12);
    r=await pg.evaluate(()=>({scroll:document.querySelector(".cz-bandeja").scrollLeft,util:!!document.querySelector(".cz-util"),usando:!!T3.pou._prueba.casa().usando,gustos:Object.keys(T3.pou._prueba.E().gustos).length}));
    chequear("deslizar la bandeja de costado la corre (hay más comida que ancho) y no agarra nada",g.sobra>0&&r.scroll>20&&!r.util&&!r.usando&&r.gustos===0,{g:g.sobra,r});
    await pg.evaluate(()=>{document.querySelector(".cz-bandeja").scrollLeft=0;});await pg.waitForTimeout(200);
    g=await geo();
    await deslizar([g.item,[g.item[0],g.item[1]-60],[g.boca[0]+40,g.boca[1]+60],[g.boca[0],g.boca[1]+26]],18);await pg.waitForTimeout(2300);
    e=await E(pg);
    chequear("llevar un nigiri con el dedo hasta su boca: se lo come",e.gustos.nigiri===1&&e.inv.c.nigiri===2&&!(await pg.$(".cz-util")),{g:e.gustos,inv:e.inv.c.nigiri});
    g=await geo();
    await dedo("touchStart",g.item[0],g.item[1]);await pg.waitForTimeout(60);await dedo("touchEnd",0,0);await pg.waitForTimeout(2400);
    e=await E(pg);
    chequear("un toque corto con el dedo le da uno (uno solo)",e.gustos.nigiri===2&&e.inv.c.nigiri===1,{g:e.gustos,inv:e.inv.c.nigiri});
    await ir(pg,"sala");await pg.waitForTimeout(300);
    r=await pg.evaluate(()=>{const c=document.querySelector(".cz-escena").getBoundingClientRect(),A=T3.pou._prueba.actor(),p=A.lomo(),k=c.width/360;return {x:c.left+p[0]*k,y:c.top+p[1]*k+10,a:T3.pou._prueba.E().n.animo};});
    await deslizar([[r.x-24,r.y],[r.x+26,r.y+4],[r.x-24,r.y+2],[r.x+26,r.y],[r.x-24,r.y+4],[r.x+26,r.y+2]],22);
    e=await E(pg);
    chequear("acariciarla con el dedo saca corazones",e.n.animo>r.a&&e.cont.mimos>=2,{antes:r.a,ahora:e.n.animo,m:e.cont.mimos});
    await ir(pg,"bano");
    const zz=await pg.evaluate(()=>{const c=document.querySelector(".cz-escena").getBoundingClientRect(),k=c.width/360,it=document.querySelector('.cz-item[data-util="esponja"]').getBoundingClientRect();const p=[[it.left+it.width/2,it.top+it.height/2]];for(let i=0;i<30;i++)p.push([c.left+(i%2?216:150)*k,c.top+(276+(i*7)%30)*k+26]);return p;});
    await deslizar(zz,10);
    r=await pg.evaluate(()=>T3.pou._prueba.bano());
    chequear("y la esponja, con el dedo, la enjabona",!!r&&r.espuma>=60,r);
    await x.cerrar();
  }

  if(PARTES.includes("paneles")){
    console.log("\nSU CUADERNO, LA TIENDITA Y EL ROPERO");
    x=await nueva({ropa:["corona","racing","cartel1d","franco","monio"],puesto:{cabeza:"corona"},estado:estado({ch:500,nivel:6,xp:20,gustos:{nigiri:3,pepino:1},vinc:60,at:{vel:14,res:9,sal:7,agi:6}})});pg=x.pg;
    await entrar(pg);
    const mp0=await pg.evaluate(()=>T3.tcg.puntos());
    r=await pg.evaluate(()=>({corona:/F5C518/.test(document.querySelector(".cz-actor .t3-ponyta-svg").innerHTML),lleva:T3.ropa.lleva("corona")}));
    chequear("lo que ya tenía puesto de la tienda grande (la corona) lo lleva también en la casita",r.corona&&r.lleva,r);
    await pg.click(".cz-nav-extra[data-cz='cuaderno']",{force:true});await pg.waitForTimeout(600);
    const tabs={};
    for(const t of ["ella","misiones","sellos","album"]){await pg.click('.cz-tabs [data-tab="'+t+'"]',{force:true});await pg.waitForTimeout(350);tabs[t]=await pg.evaluate(()=>document.querySelector(".cz-hoja-cuerpo").innerText.replace(/\s+/g," "));await foto(pg,"cuaderno-"+t);}
    chequear("su cuaderno, «ella»: nivel, cómo está hoy, las cinco necesidades, lo que entrenó y el vínculo",/nivel 6/.test(tabs.ella)&&/hoy está/.test(tabs.ella)&&/panza.*ánimo.*energía.*limpieza.*salud/.test(tabs.ella)&&/velocidad.*resistencia.*salto.*agilidad/.test(tabs.ella)&&/compinches/.test(tabs.ella),tabs.ella.slice(0,200));
    chequear("«misiones»: tres de hoy, el cofrecito y tres de la semana",/Hoy/.test(tabs.misiones)&&/cofrecito \(0 de 3\)/.test(tabs.misiones)&&/Esta semana/.test(tabs.misiones)&&await pg.evaluate(()=>{document.querySelector('.cz-tabs [data-tab="misiones"]').click();return document.querySelectorAll(".cz-mision").length===6;}),tabs.misiones.slice(0,160));
    chequear("«sellos»: cuántos tiene, y los secretos no dicen cómo se ganan",/2 de \d+ sellos/.test(tabs.sellos)&&/Casa nueva/.test(tabs.sellos)&&/\?\?\?/.test(tabs.sellos)&&/es un secreto/.test(tabs.sellos)&&!/chocolate/.test(tabs.sellos),tabs.sellos.slice(0,120));
    chequear("«álbum»: fotos, recuerdos, lo que probó (con su gusto), las postales",/Fotos/.test(tabs.album)&&/Recuerdos/.test(tabs.album)&&/Nigiri de salmón le encanta · 3 veces/.test(tabs.album)&&/Pepino solo no le gusta/.test(tabs.album)&&/Postales 0 de 14/.test(tabs.album),tabs.album.slice(0,200));
    await pg.click(".cz-cerrar",{force:true});await pg.waitForTimeout(400);
    /* la tiendita */
    await pg.click(".cz-nav-extra[data-cz='tiendita']",{force:true});await pg.waitForTimeout(600);
    await pg.click('.cz-cosa[data-id="milanapo"]',{force:true});await pg.waitForTimeout(250);
    r=await pg.evaluate(()=>({pie:document.querySelector(".cz-hoja-pie").innerText.replace(/\s+/g," "),ch:document.querySelector(".cz-monedero-hoja b").innerText}));
    await foto(pg,"tiendita");
    chequear("la tiendita muestra qué es cada cosa y cuánto sale antes de comprar",/Mila napo del Vecino/.test(r.pie)&&/COMPRAR\s*30/i.test(r.pie)&&r.ch==="500",r);
    await pg.click('.cz-hoja-pie [data-cz="comprar"]',{force:true});await pg.waitForTimeout(300);e=await E(pg);
    chequear("comprar descuenta chispas y lo deja en la heladera",e.ch===470&&e.inv.c.milanapo===1&&await pg.evaluate(()=>document.querySelector(".cz-monedero-hoja b").innerText==="470"&&document.querySelector('.cz-cosa[data-id="milanapo"] .cz-cuantos').innerText==="1"),{ch:e.ch,inv:e.inv.c});
    await pg.click('.cz-cosa[data-id="pote"]',{force:true}).catch(()=>{});
    r=await pg.evaluate(()=>({pote:!!document.querySelector('.cz-cosa[data-id="pote"]'),frappu:(document.querySelector('.cz-cosa[data-id="frappu"]')||{className:""}).className}));
    chequear("lo secreto no aparece hasta su nivel; lo de un nivel más alto se ve cerrado",!r.pote&&/cz-cosa/.test(r.frappu)&&!/cz-cerrado/.test(r.frappu),r);
    await pg.click('.cz-tabs [data-tab="d"]',{force:true});await pg.waitForTimeout(300);
    await pg.click('.cz-cosa[data-id="mentita"]',{force:true});await pg.waitForTimeout(200);await pg.click('.cz-hoja-pie [data-cz="comprar"]',{force:true});await pg.waitForTimeout(300);
    await pg.click('.cz-cosa[data-id="academia"]',{force:true});await pg.waitForTimeout(200);
    r=await pg.evaluate(()=>document.querySelector(".cz-hoja-pie").innerText.replace(/\s+/g," "));
    e=await E(pg);
    chequear("un empapelado se compra y queda puesto; el que es de más nivel no se puede",e.puesto.fondo==="mentita"&&e.ch===170&&/NIVEL 7/i.test(r),{p:e.puesto,ch:e.ch,r});
    await pg.click('.cz-cosa[data-id="paris"]',{force:true}).catch(()=>{});
    await pg.click('.cz-tabs [data-tab="j"]',{force:true});await pg.waitForTimeout(300);
    await pg.click('.cz-cosa[data-id="peluche"]',{force:true});await pg.waitForTimeout(200);await pg.click('.cz-hoja-pie [data-cz="comprar"]',{force:true});await pg.waitForTimeout(300);
    await pg.click('.cz-cosa[data-id="cajita"]',{force:true});await pg.waitForTimeout(200);
    r=await pg.evaluate(()=>({pie:document.querySelector(".cz-hoja-pie").innerText.replace(/\s+/g," "),des:document.querySelector('.cz-hoja-pie [data-cz="comprar"]').getAttribute("aria-disabled")}));
    await pg.click('.cz-hoja-pie [data-cz="comprar"]',{force:true});await pg.waitForTimeout(300);e=await E(pg);
    chequear("si no alcanzan las chispas dice cuántas faltan y no compra",e.ch===10&&!!e.inv.j.peluche&&!e.inv.j.cajita&&/FALTAN 210/i.test(r.pie)&&r.des==="true",{ch:e.ch,r});
    await pg.click(".cz-cerrar",{force:true});await pg.waitForTimeout(500);
    r=await pg.evaluate(()=>({pared:/#C9EBD9/i.test(document.querySelector(".cz-fondo svg").innerHTML),jug:[].map.call(document.querySelectorAll(".cz-jug"),j=>j.getAttribute("data-id")).join()}));
    await foto(pg,"sala-decorada");
    chequear("al cerrar, la sala ya tiene el empapelado nuevo y el juguete nuevo",r.pared&&/peluche/.test(r.jug),r);
    chequear("nada de esto tocó los MafiaPoints",await pg.evaluate(m=>T3.tcg.puntos()===m,mp0));
    /* el ropero: el mismo de la tienda grande */
    await ir(pg,"cuarto");await pg.click('[data-cz="ropero"]',{force:true});await pg.waitForTimeout(900);
    r=await pg.evaluate(()=>({prendas:[].map.call(document.querySelectorAll(".cz-perchero"),p=>p.getAttribute("data-id")+(p.classList.contains("cz-puesta")?"*":"")).join(),txt:document.querySelector(".cz-hoja-cuerpo").innerText.replace(/\s+/g," ").slice(-90)}));
    await foto(pg,"ropero");
    chequear("el ropero tiene todo lo que compró en la tienda del cuaderno, y marca lo que lleva puesto",r.prendas==="racing,monio,cartel1d,corona*,franco"&&/ropero de la tienda/.test(r.txt),r);
    await pg.click('.cz-perchero[data-id="racing"]',{force:true});await pg.waitForTimeout(300);
    await pg.click('.cz-perchero[data-id="cartel1d"]',{force:true});await pg.waitForTimeout(300);
    await pg.click('.cz-perchero[data-id="corona"]',{force:true});await pg.waitForTimeout(300);
    await pg.click('.cz-perchero[data-id="franco"]',{force:true});await pg.waitForTimeout(300);
    r=await pg.evaluate(()=>({puesto:T3.ropa.puesto(),tienda:T3.leer("tienda",null).puesto,gen:[].map.call(document.querySelectorAll(".cz-perchero small"),s=>s.innerText).join()}));
    chequear("ponerle y sacarle acá cambia el ropero de verdad (el de la tienda)",r.puesto.cuerpo==="racing"&&r.puesto.cartel==="cartel1d"&&!r.puesto.cabeza&&r.puesto["pared-franco"]==="franco"&&r.tienda.cuerpo==="racing",r.puesto);
    chequear("dice bien «puesta» y «puesto»",/PUESTA/i.test(r.gen)&&/PUESTO/i.test(r.gen)&&/GUARDAD[OA]/i.test(r.gen),r.gen);
    await pg.click(".cz-cerrar",{force:true});await pg.waitForTimeout(500);
    r=await pg.evaluate(()=>{const h=document.querySelector(".cz-actor .t3-ponyta-svg").innerHTML;return {racing:/racing|escudo/i.test(h),cartel:/LARRY/.test(h),corona:/F5C518/.test(h)};});
    chequear("en la casita queda vestida con la camiseta y el cartel (y ya sin la corona)",r.racing&&r.cartel&&!r.corona,r);
    await ir(pg,"sala");
    r=await pg.evaluate(()=>({foto:!!document.querySelector(".cz-d-foto img"),src:(document.querySelector(".cz-d-foto img")||{}).src||""}));
    await foto(pg,"sala-vestida");
    chequear("la foto de su pared (la de la tienda) también está colgada en la sala",r.foto&&/franco/.test(r.src),r);
    /* se da vuelta: lo escrito se sigue leyendo */
    r=await pg.evaluate(()=>{const A=T3.pou._prueba.actor();A.mirar(1);const t=document.querySelector(".cz-actor text");const a=t?t.getAttribute("transform"):null;A.mirar(-1);const b=t?t.getAttribute("transform"):null,o=t?t.getAttribute("data-cz-t"):null;return {hay:!!t,a:a,vuelve:(b||"")===(o||"")};});
    chequear("cuando camina para el otro lado, el cartel no queda al revés",r.hay&&/scale\(-1 1\)/.test(r.a)&&r.vuelve,r);
    /* salir: la solapa y el señalador quedan con la misma ropa */
    await pg.click(".cz-salir",{force:true});await pg.waitForTimeout(600);
    r=await pg.evaluate(()=>T3.ropa.lleva("racing")&&T3.ropa.lleva("cartel1d")&&!T3.ropa.lleva("corona"));
    chequear("al salir, sigue llevando lo mismo en el cuaderno",r);
    /* entrando desde su solapa: si adentro cambia de ropa, al volver la solapa la muestra con lo nuevo */
    await pg.evaluate(()=>T3.cuaderno.abrir("ponyta"));await pg.waitForTimeout(2300);
    r=await pg.evaluate(()=>/LARRY/.test(document.querySelector(".t3-ponyta-pag .t3-ponyta-postura").innerHTML));
    await pg.click(".t3x-pou-entrar",{force:true});await pg.waitForTimeout(1000);
    await ir(pg,"cuarto");await pg.click('[data-cz="ropero"]',{force:true});await pg.waitForTimeout(700);
    await pg.click('.cz-perchero[data-id="cartel1d"]',{force:true});await pg.waitForTimeout(300);
    await pg.click('.cz-perchero[data-id="corona"]',{force:true});await pg.waitForTimeout(300);
    await pg.click(".cz-cerrar",{force:true});await pg.waitForTimeout(400);
    await pg.click(".cz-salir",{force:true});await pg.waitForTimeout(1200);
    const sol=await pg.evaluate(()=>{const h=document.querySelector(".t3-ponyta-pag .t3-ponyta-postura").innerHTML;return {cartel:/LARRY/.test(h),corona:/F5C518/.test(h),tarjetas:document.querySelectorAll(".t3x-pou").length,paginas:document.querySelectorAll(".t3-ponyta-pag").length,capa:!!document.querySelector(".cz-capa")};});
    await foto(pg,"solapa-al-volver");
    chequear("si adentro le cambian la ropa, al volver su solapa la muestra con lo nuevo (sin el cartel, con la corona)",r===true&&!sol.cartel&&sol.corona&&sol.tarjetas===1&&sol.paginas===1&&!sol.capa,{antes:r,sol});
    await pg.click(".t3x-pou-entrar",{force:true});await pg.waitForTimeout(1000);
    r=await pg.evaluate(()=>({capa:!!document.querySelector(".cz-capa"),corona:/F5C518/.test(document.querySelector(".cz-actor .t3-ponyta-postura").innerHTML)}));
    chequear("y el botón de esa solapa nueva sigue entrando a la casita",r.capa&&r.corona,r);
    await pg.evaluate(()=>{T3.ropa.poner("corona",false);T3.pou.casa.vestir();});
    /* un sello con prenda, y subir de nivel: las tarjetas */
    await pg.evaluate(()=>{const P=T3.pou,E=P._prueba.E();E.cont["gano-carrera"]=1;P.darXP(E,P.xpPara(E.nivel)-E.xp+1);P._prueba.anotar();});await pg.waitForTimeout(500);
    await foto(pg,"tarjeta");
    const tj=await tarjetas(pg);
    r=await pg.evaluate(()=>({cucarda:T3.ropa.tiene("cucarda"),lleva:T3.ropa.lleva("cucarda"),nivel:T3.pou._prueba.E().nivel,enActor:/2F62E3/.test(document.querySelector(".cz-actor .t3-ponyta-svg").innerHTML)}));
    chequear("subir de nivel se festeja con su tarjeta, y dice lo que se abre",tj.some(t=>/subió de nivel 7/i.test(t)&&/Vuelta a la heladería/.test(t)),tj);
    chequear("el sello de la primera carrera trae la cucarda: va al ropero de la tienda y se la pone",tj.some(t=>/Primera cucarda/.test(t)&&/cucarda/.test(t))&&r.cucarda&&r.lleva&&r.enActor&&r.nivel===7,{tj,r});
    await x.cerrar();
  }

  /* los bots: miran lo mismo que se ve en pantalla y juegan */
  const BOT=c=>{
    const S=T3.pou.juegos.actual();if(window.__bot)clearInterval(window.__bot);
    const t0=performance.now(),tope=window.__topeBot||20000;
    const toca=(x,y)=>S.campo.dispatchEvent(new PointerEvent("pointerdown",{clientX:x,clientY:y,bubbles:true,pointerId:1}));
    if(c==="chispas")window.__bot=setInterval(()=>{if(!S.ver||performance.now()-t0>tope)return;S.ver().cosas.forEach(o=>{if(o.tipo!=="gota"&&o.cy>200)toca(o.x,o.y);});},70);
    if(c==="saltos")window.__bot=setInterval(()=>{if(!S.ver||performance.now()-t0>tope)return;const v=S.ver();if(v.prox&&v.enSuelo){const lim=v.prox.tipo==="charco"?v.prox.w/2+18+v.v*.05:40+v.v*.06;if(v.prox.dx<lim&&v.prox.dx>-10){S.saltar(true);setTimeout(()=>S.saltar(false),v.prox.tipo==="charco"?330:200);}}},16);
    if(c==="memoria"){let k=0;const m=S.mazo,pares={};m.forEach((q,i)=>{(pares[q.id]=pares[q.id]||[]).push(i);});const orden=[];Object.keys(pares).forEach(id=>orden.push(pares[id][0],pares[id][1]));const sec=[orden[0],orden[2]].concat(orden);
      window.__bot=setInterval(()=>{const v=S.ver();if(v.espera||k>=sec.length)return;const el=S.campo.querySelectorAll(".cz-me-c")[sec[k]];k++;el.click();},430);}
    if(c==="carrera")window.__bot=setInterval(()=>{if(!S.ver)return;const v=S.ver();if(!v.verde)return;if(!v.largoYa){S.aprieta(true);return;}if(v.sinAire||v.aire<.08)S.aprieta(false);else if(v.aire>.4||v.d>v.largo-140)S.aprieta(true);},30);
    if(c==="jardin"){const seq=[];S.ver().enterrado.slice(0,4).forEach(i=>seq.push(i,i));for(let i=0;i<36&&seq.length<18;i++)if(S.ver().enterrado.indexOf(i)<0)seq.push(i,i);let k=0;window.__bot=setInterval(()=>{const v=S.ver();if(v.moviendo||k>=seq.length||v.intentos<=0)return;const el=S.campo.querySelectorAll(".cz-ja-c")[seq[k]];k++;el.click();},330);}
    if(c==="vel"){let l=0;window.__bot=setInterval(()=>{if(S.pisar)S.pisar((l++)%2?"i":"d");},90);}
    if(c==="res")window.__bot=setInterval(()=>{if(!S.ver)return;const v=S.ver();S.aprieta(v.p<v.centro);},30);
    if(c==="sal")window.__bot=setInterval(()=>{if(!S.ver)return;const v=S.ver();if(v.corre&&v.pausa<=0&&v.p>.93)S.saltar();},16);
    if(c==="agi")window.__bot=setInterval(()=>{if(!S.ver)return;const v=S.ver();if(v.prox&&v.prox.y>-40&&v.carril!==v.prox.libre)S.mover(v.prox.libre>v.carril?1:-1);},60);
  };
  const finDePartida=async(pg,ms)=>{await pg.waitForFunction(()=>{const p=document.querySelector(".cz-j-panel");return p&&!p.hidden&&p.querySelector("[data-j='otra'],.cz-j-no")&&!p.querySelector("[data-j='empezar']");},null,{timeout:ms||120000});await pg.waitForTimeout(250);
    return pg.evaluate(()=>document.querySelector(".cz-j-panel").innerText.replace(/\s+/g," ").trim());};
  const salirDelJuego=async pg=>{await pg.evaluate(()=>{clearInterval(window.__bot);});await pg.click('.cz-j-panel [data-j="salir"]',{force:true});await pg.waitForTimeout(400);};

  if(PARTES.includes("juegos")){
    console.log("\nLOS JUEGOS");
    x=await nueva({estado:estado({nivel:10,ch:100,n:{panza:80,animo:70,energia:100,higiene:80,salud:90},at:{vel:14,res:12,sal:10,agi:10},logros:{mudanza:"x",nivel5:"x",nivel10:"x"}})});pg=x.pg;
    await entrar(pg);await ir(pg,"patio");
    await pg.click('.cz-bandeja [data-cz="juegos"]',{force:true});await pg.waitForTimeout(600);
    r=await pg.evaluate(()=>({juegos:[].map.call(document.querySelectorAll(".cz-juego-b"),b=>b.getAttribute("data-id")+(b.classList.contains("cz-cerrado")?"!":"")).join(),tabs:[].map.call(document.querySelectorAll(".cz-tabs button"),b=>b.innerText.toLowerCase()).join()}));
    await foto(pg,"juegos");
    chequear("«a jugar»: los cinco juegos y, aparte, entrenar",r.juegos==="chispas,saltos,memoria,carrera,jardin"&&r.tabs==="juegos,entrenar",r);
    /* chispas: lo abre desde la lista */
    await pg.click('.cz-juego-b[data-id="chispas"]',{force:true});await pg.waitForTimeout(500);
    r=await pg.evaluate(()=>({capa:!!document.querySelector(".cz-juego.cz-j-chispas"),panel:document.querySelector(".cz-j-panel").innerText.replace(/\s+/g," "),hoja:!!document.querySelector(".cz-hoja.cz-ver")}));
    chequear("cada juego se presenta: qué hay que hacer, lo que cansa y un botón para empezar",r.capa&&!r.hoja&&/Chispas/.test(r.panel)&&/Tocá cada una/.test(r.panel)&&/4 de energía/.test(r.panel)&&/EMPEZAR/i.test(r.panel),r);
    let antes=await E(pg);
    await pg.click('[data-j="empezar"]',{force:true});
    await pg.evaluate(()=>{window.__topeBot=9000;});await pg.evaluate(BOT,"chispas");
    await pg.waitForTimeout(4000);await foto(pg,"chispas");
    /* una chispa de verdad, con el dedo */
    r=await pg.evaluate(()=>{const v=T3.pou.juegos.actual().ver();const c=v.cosas.filter(o=>o.tipo!=="gota"&&o.cy>120&&o.cy<330)[0];return c?{x:c.x,y:c.y+6,p:v.puntos}:null;});
    let txt=await finDePartida(pg);e=await E(pg);
    chequear("Chispas: apaga las que llegan, pierde tres hojas y termina; paga chispas y experiencia y anota el récord",/chispas? apagadas?/.test(txt)&&e.rec.chispas&&e.rec.chispas.mejor>=5&&e.ch>antes.ch&&e.dia.jug.chispas===1&&e.cont.partidas===1,{txt,rec:e.rec,ch:[antes.ch,e.ch]});
    chequear("le cuesta energía y le sube el ánimo y un poquito la agilidad",Math.round(antes.n.energia-e.n.energia)===4&&e.n.animo>antes.n.animo&&e.at.agi>antes.at.agi,{en:[antes.n.energia,e.n.energia],agi:e.at.agi});
    await pg.click('.cz-j-panel [data-j="otra"]',{force:true});await pg.waitForTimeout(300);
    r=await pg.evaluate(()=>document.querySelector(".cz-j-panel").innerText.replace(/\s+/g," "));
    chequear("«otra vez» vuelve a la presentación, ahora con el récord",/su récord: \d+ chispas/.test(r)&&/EMPEZAR/i.test(r),r);
    await salirDelJuego(pg);
    r=await pg.evaluate(()=>({capa:!!document.querySelector(".cz-juego"),jugando:document.querySelector(".cz").classList.contains("cz-jugando")}));
    chequear("al volver, la casita sigue ahí",!r.capa&&!r.jugando,r);
    await tarjetas(pg);
    /* saltos */
    antes=await E(pg);
    await pg.evaluate(()=>{T3.pou.juegos.abrir("saltos");});await pg.waitForTimeout(400);await pg.click('[data-j="empezar"]',{force:true});
    await pg.waitForTimeout(600);
    /* un salto de verdad: tocando la pantalla */
    const y0=await pg.evaluate(()=>T3.pou.juegos.actual().ver().y);
    await pg.mouse.move(195,500);await pg.mouse.down();await pg.waitForTimeout(160);const y1=await pg.evaluate(()=>T3.pou.juegos.actual().ver().y);await pg.mouse.up();
    await pg.evaluate(()=>{window.__topeBot=12000;});await pg.evaluate(BOT,"saltos");
    await pg.waitForTimeout(3500);await foto(pg,"saltos");
    txt=await finDePartida(pg);e=await E(pg);
    chequear("Saltos: tocar la pantalla la hace saltar",y0===0&&y1>20,{y0,y1});
    chequear("Saltos: salta vallas y charcos mientras el bot juega, y después tropieza tres veces",/\d+ metros/.test(txt)&&e.rec.saltos&&e.rec.saltos.mejor>=100&&e.ch>antes.ch&&Math.round(antes.n.energia-e.n.energia)===8,{txt,rec:e.rec.saltos});
    await salirDelJuego(pg);await tarjetas(pg);
    /* memoria */
    antes=await E(pg);
    await pg.evaluate(()=>{T3.pou.juegos.abrir("memoria");});await pg.waitForTimeout(400);
    r=await pg.evaluate(()=>[].map.call(document.querySelectorAll(".cz-j-ops button"),b=>b.innerText.replace(/\s+/g," ")+(b.disabled?"!":"")).join("|"));
    await pg.click('[data-j="empezar"]',{force:true});await pg.waitForTimeout(300);
    const cartasM=await pg.evaluate(()=>{const S=T3.pou.juegos.actual();return {n:S.mazo.length,ids:S.mazo.map(c=>c.id).filter((v,i,a)=>a.indexOf(v)===i),dorso:(document.querySelector(".cz-me-dorso img")||{}).src||"",caras:[].map.call(document.querySelectorAll(".cz-me-cara img"),i=>i.getAttribute("src"))};});
    await pg.evaluate(BOT,"memoria");await pg.waitForTimeout(2300);await foto(pg,"memoria");
    txt=await finDePartida(pg);e=await E(pg);
    chequear("Memoria: tres tamaños (la grande, desde el nivel 8)",/chica 6 pares\|mediana 10 pares\|grande 15 pares/.test(r),r);
    chequear("Memoria: se juega solo con cartas de MafiaTCG que ella ya tiene, con el dorso de siempre",cartasM.n===12&&cartasM.ids.length===6&&cartasM.ids.every(id=>lista.slice(0,9).indexOf(id)>=0)&&/tcg\/logo\.webp/.test(cartasM.dorso)&&cartasM.caras.every(s=>/tcg\/mini\//.test(s)),{n:cartasM.n,ids:cartasM.ids});
    chequear("Memoria: se termina, cuenta los intentos (uno fallado a propósito) y no cansa",/en 7 intentos/.test(txt)&&e.rec["memoria-12"].mejor===7&&Math.abs(e.n.energia-antes.n.energia)<.3&&e.ch>antes.ch,{txt,rec:e.rec["memoria-12"]});
    await salirDelJuego(pg);await tarjetas(pg);
    /* carreras */
    antes=await E(pg);
    await pg.evaluate(()=>{T3.pou.juegos.abrir("carrera");});await pg.waitForTimeout(400);
    r=await pg.evaluate(()=>({cir:[].map.call(document.querySelectorAll('[data-k="c"],.cz-j-ops-col button'),b=>b.innerText.replace(/\s+/g," ")).filter((v,i,a)=>a.indexOf(v)===i).join("|"),dif:[].map.call(document.querySelectorAll('[data-k="d"]'),b=>b.innerText.replace(/\s+/g," ")).join("|")}));
    await pg.click('[data-j="empezar"]',{force:true});
    await pg.evaluate(()=>{window.__calle={n:0,hueco:0};window.__calleT=setInterval(()=>{const t=document.querySelector(".cz-ca-piso .cz-j-tira"),p=document.querySelector(".cz-ca-piso");if(!t||!p)return;
      const a=t.getBoundingClientRect(),b=p.getBoundingClientRect();window.__calle.n++;window.__calle.hueco=Math.max(window.__calle.hueco,a.left-b.left,b.right-a.right);},60);});
    await pg.evaluate(BOT,"carrera");
    await pg.waitForTimeout(7000);await foto(pg,"carrera");
    const enCarrera=await pg.evaluate(()=>{const S=T3.pou.juegos.actual(),v=S.ver();return {v,rivales:[].map.call(document.querySelectorAll(".cz-ca-rival em"),e=>e.innerText).join(),senales:[].map.call(document.querySelectorAll(".cz-ca-senal"),e=>e.innerText).join("|")};});
    txt=await finDePartida(pg,150000);e=await E(pg);
    chequear("Carreras: tres circuitos de Olivos y tres dificultades",/Las diez cuadras/.test(r.cir)&&/Vuelta a la heladería/.test(r.cir)&&/Hasta Unicenter/.test(r.cir)&&/tranqui.*en serio.*picante/.test(r.dif),r);
    const calle=await pg.evaluate(()=>{clearInterval(window.__calleT);return window.__calle;});
    chequear("Carreras: la calle cubre el campo de punta a punta toda la carrera (sin huecos al costado)",calle.n>50&&calle.hueco<=.5,calle);
    chequear("Carreras: corre contra tres garabatos del cuaderno, de una casa a la otra",enCarrera.rivales.split(/(?=[A-Z])/).length===3&&/cuadra 1\|cuadra 2/.test(enCarrera.senales)&&/la mía/.test(enCarrera.senales)&&/tu casa/.test(enCarrera.senales)&&enCarrera.v.d>60,enCarrera);
    chequear("Carreras: galopando con cabeza (soltando para recuperar el aire) gana la tranqui, y queda el tiempo",/¡primera!/.test(txt)&&e.rec["carrera-cuadras-1"]&&e.rec["carrera-cuadras-1"].gano===true&&e.rec["carrera-cuadras-1"].mejor>30&&e.cont["gano-carrera"]===1&&Math.round(antes.n.energia-e.n.energia)===12,{txt,rec:e.rec["carrera-cuadras-1"]});
    await salirDelJuego(pg);
    const tc=await tarjetas(pg);
    chequear("ganar la primera carrera da su sello y la cucarda",tc.some(t=>/Primera cucarda/.test(t))&&await pg.evaluate(()=>T3.ropa.tiene("cucarda")),tc);
    /* el jardín */
    antes=await E(pg);
    await pg.evaluate(()=>{T3.pou.juegos.abrir("jardin");});await pg.waitForTimeout(400);await pg.click('[data-j="empezar"]',{force:true});await pg.waitForTimeout(300);
    r=await pg.evaluate(()=>{const S=T3.pou.juegos.actual(),v=S.ver();const lejos=[0,5,30,35].sort((a,b)=>{const d=c=>Math.min.apply(null,v.enterrado.map(k=>Math.max(Math.abs(k%6-c%6),Math.abs(Math.floor(k/6)-Math.floor(c/6)))));return d(b)-d(a);})[0];
      S.campo.querySelectorAll(".cz-ja-c")[lejos].click();return {lejos,ent:v.enterrado.length};});
    await pg.waitForTimeout(450);
    const frio=await pg.evaluate(()=>({t:T3.pou.juegos.actual().ver().temp,txt:document.querySelector(".cz-ja-temp").innerText}));
    await pg.evaluate(()=>{const S=T3.pou.juegos.actual();S.campo.querySelectorAll(".cz-ja-c")[S.ver().enterrado[0]].click();});await pg.waitForTimeout(450);
    const aca=await pg.evaluate(()=>({t:T3.pou.juegos.actual().ver().temp,txt:document.querySelector(".cz-ja-temp").innerText}));
    await pg.evaluate(BOT,"jardin");await pg.waitForTimeout(2500);await foto(pg,"jardin");
    txt=await finDePartida(pg);e=await E(pg);
    chequear("El jardín: su fuego avisa, de frío a «¡acá!»",r.ent>=5&&+frio.t<+aca.t&&aca.t==="4"&&/acá/.test(aca.txt),{frio,aca});
    chequear("El jardín: escarbando donde está caliente encuentra cosas, con nueve intentos",/[4-9] cosas encontradas/.test(txt)&&e.rec.jardin.mejor>=4&&e.ch>antes.ch&&e.n.higiene<antes.n.higiene,{txt,rec:e.rec.jardin});
    await salirDelJuego(pg);await tarjetas(pg);
    /* la cuarta partida del día de un mismo juego paga menos, y lo dice */
    r=await pg.evaluate(()=>{const P=T3.pou,E=P._prueba.E();E.dia.jug.memoria=3;E.n.energia=100;return true;});
    await pg.evaluate(()=>{T3.pou.juegos.abrir("memoria");});await pg.waitForTimeout(400);await pg.click('[data-j="empezar"]',{force:true});await pg.waitForTimeout(300);
    await pg.evaluate(BOT,"memoria");txt=await finDePartida(pg);
    chequear("la cuarta partida del día paga menos, y lo avisa",/paga menos/.test(txt),txt);
    await salirDelJuego(pg);await tarjetas(pg);
    /* salir a mitad de una partida no paga ni cansa */
    antes=await E(pg);
    await pg.evaluate(()=>{T3.pou.juegos.abrir("chispas");});await pg.waitForTimeout(400);await pg.click('[data-j="empezar"]',{force:true});await pg.waitForTimeout(1500);
    await pg.click(".cz-juego .cz-salir",{force:true});await pg.waitForTimeout(400);e=await E(pg);
    chequear("salir a mitad de una partida: no paga y no cansa",e.ch===antes.ch&&Math.abs(e.n.energia-antes.n.energia)<.3&&e.dia.jug.chispas===antes.dia.jug.chispas&&!(await pg.$(".cz-juego")),{ch:[antes.ch,e.ch]});
    /* cansada no juega a correr */
    await pg.evaluate(()=>{T3.pou._prueba.E().n.energia=6;T3.pou._prueba.juegos("juegos");});await pg.waitForTimeout(500);
    await pg.click('.cz-juego-b[data-id="saltos"]',{force:true});await pg.waitForTimeout(300);
    r=await pg.evaluate(()=>({aviso:document.querySelector(".cz-aviso").innerText,capa:!!document.querySelector(".cz-juego")}));
    chequear("agotada no corre: avisa que le hace falta una siesta",!r.capa&&/agotada/.test(r.aviso),r);
    await x.cerrar();
    /* un nivel bajo: lo que todavía no se abrió */
    x=await nueva({estado:estado({nivel:1,ch:30})});pg=x.pg;
    await entrar(pg);
    await pg.evaluate(()=>T3.pou._prueba.juegos("juegos"));await pg.waitForTimeout(500);
    r=await pg.evaluate(()=>[].map.call(document.querySelectorAll(".cz-juego-b"),b=>b.getAttribute("data-id")+(b.classList.contains("cz-cerrado")?"!":"")).join());
    await pg.click('.cz-juego-b[data-id="carrera"]',{force:true});await pg.waitForTimeout(300);
    const av=await pg.evaluate(()=>document.querySelector(".cz-aviso").innerText);
    chequear("en el nivel 1 solo está Chispas; lo demás dice en qué nivel se abre",r==="chispas,saltos!,memoria!,carrera!,jardin!"&&/nivel 4/.test(av),{r,av});
    await x.cerrar();
  }

  if(PARTES.includes("entrenar")){
    console.log("\nENTRENAR");
    x=await nueva({estado:estado({nivel:8,n:{panza:90,animo:70,energia:100,higiene:80,salud:90},at:{vel:14,res:12,sal:10,agi:10}})});pg=x.pg;
    await entrar(pg);
    await pg.evaluate(()=>T3.pou._prueba.juegos("entrenar"));await pg.waitForTimeout(500);
    r=await pg.evaluate(()=>document.querySelector(".cz-hoja-cuerpo").innerText.replace(/\s+/g," "));
    await foto(pg,"entrenar");
    chequear("entrenar: los cuatro ejercicios, cuánto tiene de cada cosa y cuántos le quedan hoy",/le quedan 4 de 4/.test(r)&&/Piques/.test(r)&&/Trote parejo/.test(r)&&/Salto justo/.test(r)&&/Zigzag/.test(r)&&/14 de 100/.test(r),r.slice(0,160));
    const salio={};
    for(const at of ["vel","res","sal","agi"]){
      const a0=(await E(pg)).at[at];
      await pg.evaluate(a=>{T3.pou._prueba.cerrarHoja(true);T3.pou.entrenos.abrir(a);},at);await pg.waitForTimeout(400);
      const pres=await pg.evaluate(()=>document.querySelector(".cz-j-panel").innerText.replace(/\s+/g," "));
      await pg.click('[data-j="empezar"]',{force:true});await pg.evaluate(BOT,at);
      await pg.waitForTimeout(4500);await foto(pg,"entreno-"+at);
      const txt=await finDePartida(pg,60000);e=await E(pg);
      salio[at]={pres,txt,sube:e.at[at]-a0,ent:e.dia.ent,en:e.n.energia};
      await salirDelJuego(pg);await tarjetas(pg);
    }
    chequear("Piques (velocidad): alternando los dos cascos sale bien y sube la velocidad",/impecable|muy bien/.test(salio.vel.txt)&&salio.vel.sube>.8&&/velocidad/.test(salio.vel.txt),salio.vel);
    chequear("Trote parejo (resistencia): manteniendo la marca en la franja sube la resistencia",/bien|impecable/.test(salio.res.txt)&&salio.res.sube>.5,salio.res);
    chequear("Salto justo (salto): soltando arriba de todo sube el salto",/impecable|muy bien/.test(salio.sal.txt)&&salio.sal.sube>.8,salio.sal);
    chequear("Zigzag (agilidad): esquivando los conos sube la agilidad",/1[0-4] de 14 esquivados/.test(salio.agi.txt)&&salio.agi.sube>.8,salio.agi);
    chequear("cada entrenamiento se presenta, la cansa (14) y no paga chispas",/Ocho segundos/.test(salio.vel.pres)&&/14 de energía/.test(salio.vel.pres)&&Math.round(100-salio.vel.en)===14&&!/chispas/i.test(salio.vel.txt.replace(/volver.*/i,"")),{p:salio.vel.pres.slice(0,80),en:salio.vel.en});
    chequear("después del cuarto, por hoy no entrena más (y lo dice sin retar)",salio.agi.ent===4&&/por hoy ya entrenó bastante\. mañana sigue\./.test(salio.agi.txt),salio.agi.txt);
    await pg.evaluate(()=>T3.pou._prueba.juegos("entrenar"));await pg.waitForTimeout(400);
    await pg.click('.cz-juego-b[data-id="vel"]',{force:true});await pg.waitForTimeout(300);
    r=await pg.evaluate(()=>({aviso:document.querySelector(".cz-aviso").innerText,capa:!!document.querySelector(".cz-juego")}));
    chequear("si se insiste, avisa y no abre",!r.capa&&/mañana sigue/.test(r.aviso),r);
    e=await E(pg);
    chequear("entrenar cuenta para los sellos y las misiones",e.cont.entrenos===4&&!!e.logros.entreno1,{c:e.cont.entrenos,l:Object.keys(e.logros)});
    await x.cerrar();
  }

  if(PARTES.includes("formas")){
    console.log("\nRAPIDASH, SHINY, MOVIMIENTO REDUCIDO Y PANTALLA CHICA");
    /* Rapidash con ropa */
    x=await nueva({ropa:["corona","monio"],puesto:{cabeza:"corona",cuello:"monio"},semilla:{"pv-t3-ponyta-evolucion":'"rapidash"'},estado:estado({nivel:12,inv:{c:{nigiri:2},j:{bollito:1},d:{}}})});pg=x.pg;
    await entrar(pg);await pg.waitForTimeout(500);
    r=await pg.evaluate(()=>({rapi:!!document.querySelector(".cz-actor .t3-ponyta-rapidash img"),clase:document.querySelector(".cz-actor").classList.contains("t3-ponyta-es-rapidash"),ropa:!!document.querySelector(".cz-actor .t3x-ropa-rapi")}));
    await foto(pg,"rapidash");
    chequear("si evolucionó, en la casita es Rapidash, con su ropa",r.rapi&&r.clase&&r.ropa,r);
    await ir(pg,"cocina");await toque(pg,'.cz-item[data-id="nigiri"]');await pg.waitForTimeout(2300);e=await E(pg);
    chequear("Rapidash come igual",e.gustos.nigiri===1&&e.inv.c.nigiri===1,e.inv.c);
    await ir(pg,"cuarto");
    r=await pg.evaluate(()=>[].map.call(document.querySelectorAll(".cz-bandeja [data-cz]"),b=>b.getAttribute("data-cz")).join());
    await pg.click('[data-cz="piedra"]',{force:true});await pg.waitForTimeout(400);
    const tp=await pg.evaluate(()=>document.querySelector(".cz-tarjeta").innerText.replace(/\s+/g," "));
    await pg.click('[data-cz="evolucionar"]',{force:true});await pg.waitForTimeout(900);
    const pony=await pg.evaluate(()=>({forma:T3.ponyta.forma(),svg:!!document.querySelector(".cz-actor svg.t3-ponyta-svg"),rapi:!!document.querySelector(".cz-actor .t3-ponyta-rapidash"),corona:/F5C518/.test(document.querySelector(".cz-actor .t3-ponyta-postura").innerHTML),nivel:T3.pou._prueba.E().nivel}));
    chequear("desde el nivel 12, la piedra fuego: explica que no pierde nada y la vuelve Ponyta",r==="dormir,ropero,piedra"&&/No pierde nada/.test(tp)&&/VOLVER A SER PONYTA/i.test(tp)&&pony.forma==="ponyta"&&pony.svg&&!pony.rapi&&pony.corona&&pony.nivel===12,{r,tp,pony});
    await pg.click('[data-cz="piedra"]',{force:true});await pg.waitForTimeout(400);await pg.click('[data-cz="evolucionar"]',{force:true});await pg.waitForTimeout(900);
    r=await pg.evaluate(()=>({forma:T3.ponyta.forma(),rapi:!!document.querySelector(".cz-actor .t3-ponyta-rapidash")}));
    chequear("y otra vez la piedra, vuelve a Rapidash",r.forma==="rapidash"&&r.rapi,r);
    await x.cerrar();
    /* shiny */
    x=await nueva({estado:estado()});pg=x.pg;
    await pg.evaluate(()=>{T3.esShiny=function(){return true;};});
    await entrar(pg);await pg.waitForTimeout(400);
    r=await pg.evaluate(()=>({cz:document.querySelector(".cz").classList.contains("cz-shiny"),actor:document.querySelector(".cz-actor").classList.contains("t3-ponyta-shiny"),svg:!!document.querySelector(".cz-actor .t3-ponyta-svg.t3-ponyta-shiny")}));
    await foto(pg,"shiny");
    chequear("un día shiny, en la casita también es shiny",r.cz&&r.actor&&r.svg,r);
    await x.cerrar();
    /* reducir movimiento */
    x=await nueva({menos:true,estado:estado({n:{panza:40,animo:60,energia:70,higiene:30,salud:80},nivel:6})});pg=x.pg;
    await entrar(pg);await pg.waitForTimeout(500);
    await ir(pg,"cocina");await toque(pg,'.cz-item[data-id="nigiri"]');await pg.waitForTimeout(900);e=await E(pg);
    r=await pg.evaluate(async()=>{const P=T3.pou._prueba,A=P.actor(),x0=A.x;await P.guion(P.HACE.pasear);return {salto:Math.abs(A.x-x0)>10,globo:document.querySelector(".cz-globo").innerText};});
    chequear("con «reducir movimiento»: come, habla y se mueve de un lugar a otro sin animaciones largas",e.gustos.nigiri===1&&r.salto&&r.globo.length>2,r);
    await pg.evaluate(()=>{T3.pou.juegos.abrir("memoria");});await pg.waitForTimeout(300);await pg.click('[data-j="empezar"]',{force:true});await pg.waitForTimeout(200);
    await pg.evaluate(BOT,"memoria");const tm=await finDePartida(pg,60000);
    chequear("y los juegos se pueden jugar igual",/en 7 intentos/.test(tm),tm);
    await x.cerrar();
    /* un iPhone bajito */
    x=await nueva({vp:{width:375,height:667},estado:estado({nivel:10,n:{panza:80,animo:70,energia:100,higiene:80,salud:90}})});pg=x.pg;
    await entrar(pg);await pg.waitForTimeout(500);
    /* el dibujo del ambiente ocupa todo el ancho y va de arriba de todo hasta la bandeja (los marcadores flotan encima);
       ella tiene que verse entera: abajo de los marcadores y arriba de la bandeja */
    const cabe=()=>pg.evaluate(()=>{const q=s=>document.querySelector(s),R=e=>e.getBoundingClientRect();const c=R(q(".cz-caja")),m=R(q(".cz-marco")),n=R(q(".cz-nav")),b=R(q(".cz-bandeja")),a=R(q(".cz-necs")),p=R(q(".cz-actor"));
      return {caja:m.left>=-1&&m.right<=innerWidth+1&&m.top>=-1&&m.bottom<=b.top+1&&c.bottom<=b.top+1,nav:n.bottom<=innerHeight+1&&n.top>=b.bottom-1,pony:p.top>=a.bottom-2&&p.bottom<=b.top,k:Math.round(c.width/360*100)/100,sinScroll:document.querySelector(".cz").scrollWidth<=innerWidth+1};});
    r=await cabe();await foto(pg,"chica-sala");
    chequear("en un iPhone bajito (375×667) entra todo: arriba, el escenario, la bandeja y los ambientes",r.caja&&r.nav&&r.pony&&r.sinScroll&&r.k>=.9,r);
    const pared=await pg.evaluate(()=>{const R=e=>e.getBoundingClientRect(),e=R(document.querySelector(".cz-escena")),k=e.width/360;return {desde:Math.round((R(document.querySelector(".cz-necs")).bottom-e.top)/k),hasta:Math.round((R(document.querySelector(".cz-bandeja")).top-e.top)/k)};});
    chequear("ahí se muestra menos piso adelante, para que los marcadores no tapen la pared (se ve desde donde cuelga la guirnalda hasta pasado el zócalo)",pared.desde<=24&&pared.hasta>=410,pared);
    await pg.click(".cz-nav-extra[data-cz='cuaderno']",{force:true});await pg.waitForTimeout(600);
    r=await pg.evaluate(()=>{const p=document.querySelector(".cz-hoja-papel").getBoundingClientRect(),c=document.querySelector(".cz-hoja-cuerpo");return {dentro:p.top>=0&&p.bottom<=innerHeight+1,scroll:c.scrollHeight>c.clientHeight};});
    chequear("su cuaderno entra y se puede recorrer",r.dentro&&r.scroll,r);
    await pg.click(".cz-cerrar",{force:true});await pg.waitForTimeout(400);
    for(const j of ["carrera","saltos","jardin","chispas"]){
      await pg.evaluate(j=>{T3.pou.juegos.abrir(j);},j);await pg.waitForTimeout(350);
      const p1=await pg.evaluate(()=>{const t=document.querySelector(".cz-j-tarjeta"),r=t.getBoundingClientRect(),b=document.querySelector('[data-j="empezar"]').getBoundingClientRect();return {tarjeta:r.top>=0&&r.bottom<=innerHeight+1,boton:b.bottom<=innerHeight&&b.top>=0};});
      await pg.click('[data-j="empezar"]',{force:true});await pg.waitForTimeout(500);
      const p2=await pg.evaluate(()=>{const c=document.querySelector(".cz-j-campo").getBoundingClientRect(),m=document.querySelector(".cz-j-mandos").getBoundingClientRect(),a=document.querySelector(".cz-j-arriba").getBoundingClientRect();return {campo:c.left>=-1&&c.right<=innerWidth+1&&c.top>=a.bottom-1&&c.bottom<=m.top+1,mandos:m.bottom<=innerHeight+1};});
      if(j==="carrera")await foto(pg,"chica-carrera");
      chequear("ahí también entra "+({carrera:"la carrera",saltos:"Saltos",jardin:"el jardín",chispas:"Chispas"})[j]+": la presentación, el campo y los botones",p1.tarjeta&&p1.boton&&p2.campo&&p2.mandos,{p1,p2});
      await pg.click(".cz-juego .cz-salir",{force:true});await pg.waitForTimeout(350);
    }
    await x.cerrar();
  }

  chequear("ningún error de JavaScript en todo el recorrido",errTodos.length===0,errTodos.slice(0,4));
  await b.close();srv.close();
  process.exit(resumen()?1:0);
})();
