/* Laboratorio · MafiaTCG: las cartas, los sobres y la carpeta (reglas, simulación y flujo completo) */
const {servir,abrir,chequear,resumen,motor}=require("./comun.cjs");
const S=(process.env.SALIDA||require("os").tmpdir())+"/";
(async()=>{
  const srv=await servir(),base="http://127.0.0.1:"+srv.address().port,b=await motor().launch();
  console.log("LAS CARTAS");
  let {ctx,pg,errores}=await abrir(b,base,"2026-12-01");
  let r=await pg.evaluate(()=>{
    const C=T3.tcg.CARTAS,TIPOS=MafiaCarta.TIPOS,EF=MafiaDuelo.EFECTOS,out={};
    out.total=C.length;out.ids=new Set(C.map(c=>c.id)).size;
    out.numeradas=C.map(c=>c.num).join()===C.map((c,i)=>String(i+1).padStart(2,"0")).join();
    out.formatos=C.reduce((a,c)=>(a[c.formato]=(a[c.formato]||0)+1,a),{});
    out.malas=C.filter(c=>!c.nombre||!TIPOS[c.tipo]||!(c.vidas>0)||c.vidas%10||!Array.isArray(c.ataques)||c.ataques.length<1||c.ataques.length>2||
      !/\.(jpe?g|png|webp)$/.test(c.foto||"")||(c.formato!=="normal"&&c.formato!=="full")||(c.formato==="full"&&!(c.rel>0))).map(c=>c.id);
    out.ataquesMalos=[];
    C.forEach(c=>c.ataques.forEach(a=>{
      const ef=a.ef||{},claves=Object.keys(ef).concat(ef.moneda?Object.keys(ef.moneda).filter(k=>k!=="mas"):[]);
      if(!a.nombre||!(a.costo>=1&&a.costo<=3)||!(a.dano>=0)||a.dano%10||claves.some(k=>EF.indexOf(k)<0))out.ataquesMalos.push(c.id+"/"+a.nombre);
      try{MafiaDuelo.texto(a);}catch(e){out.ataquesMalos.push(c.id+"/"+a.nombre+" (texto)");}
    }));
    const tipos=Object.keys(TIPOS);
    out.rueda=tipos.every(t=>TIPOS[TIPOS[t].debil]&&TIPOS[t].debil!==t)&&new Set(tipos.map(t=>TIPOS[t].debil)).size===tipos.length;
    const perro=C.find(c=>c.id==="perro");out.perro=perro?perro.ataques.map(a=>a.dano):null;
    out.sinDano=C.filter(c=>c.ataques.every(a=>!a.dano)).map(c=>c.id);
    out.minimo=T3.tcg._prueba.MINIMO;
    return out;
  });
  chequear("hay cartas de sobra para jugar, con ids únicos y numeradas en orden",r.total>=20&&r.ids===r.total&&r.numeradas&&r.formatos.normal>=r.minimo&&r.formatos.full>=3,r);
  chequear("todas tienen nombre, tipo, vidas, foto, formato y uno o dos ataques",r.malas.length===0,r.malas);
  chequear("todos los ataques tienen costo de 1 a 3, daño de a 10 y efectos que el duelo conoce",r.ataquesMalos.length===0,r.ataquesMalos);
  chequear("los tipos forman una rueda: cada uno es débil a otro distinto",r.rueda);
  chequear("«Perro de Mierda» pega 0 (lo pidió Mati) y es la única carta que no lastima",!!r.perro&&r.perro.every(d=>d===0)&&r.sinDano.join()==="perro",[r.perro,r.sinDano]);

  console.log("LOS SOBRES");
  r=await pg.evaluate(()=>{
    const P=T3.tcg._prueba,C=T3.tcg.CARTAS,porId={};C.forEach(c=>porId[c.id]=c);
    const out={};
    // primer día
    let e=P.estado();out.hayAntes=T3.tcg.haySobre();
    P.ponerAlDia(e);out.dia1={sobres:e.sobres,motivo:e.motivo,inicio:e.inicio};
    const t1=P.tirar(e);out.primero={formatos:t1.map(x=>porId[x.id].formato).join(),nuevas:t1.every(x=>x.nueva),sobres:e.sobres,abiertos:e.abiertos};
    // cuántas trae, el último lugar del sobre, y que no repita adentro
    out.porSobre=P.POR_SOBRE;
    let full=0,repetido=0,malo=0,otroLargo=0,N=4000;
    for(let i=0;i<N;i++){
      const x={cartas:{},bonos:[],sobres:1,abiertos:3,sinNueva:0,sinFull:0};const t=P.tirar(x);
      if(t.length!==2)otroLargo++;
      if(new Set(t.map(y=>y.id)).size<t.length)repetido++;
      if(porId[t[t.length-1].id].formato==="full")full++;
      if(t.slice(0,-1).some(y=>porId[y.id].formato!=="normal"))malo++;
    }
    out.ultima=+(full/N).toFixed(3);out.repetido=repetido;out.malo=malo;out.otroLargo=otroLargo;
    // sequía: tres sobres sin full art → el que sigue trae una
    let seq=0;for(let i=0;i<300;i++){const x={cartas:{},bonos:[],sobres:1,abiertos:9,sinNueva:0,sinFull:3};const t=P.tirar(x);if(porId[t[t.length-1].id].formato==="full"&&x.sinFull===0)seq++;}
    out.sequia=seq;
    // piedad: dos sobres sin nada nuevo → el que sigue trae una que falta (una normal, si le falta alguna)
    const normales=C.filter(c=>c.formato==="normal"),fulls=C.filter(c=>c.formato==="full"),falta=normales[normales.length-1].id;
    const casi={cartas:{},bonos:[],sobres:1,abiertos:9,sinNueva:2,sinFull:0};normales.forEach(c=>{if(c.id!==falta)casi.cartas[c.id]={n:1,f:"2026-12-01"};});
    const tp=P.tirar(JSON.parse(JSON.stringify(casi)),()=>0.5);
    out.piedad={primera:tp[0].id,falta:falta,nueva:tp[0].nueva,largo:tp.length};
    const soloFull={cartas:{},bonos:[],sobres:1,abiertos:9,sinNueva:2,sinFull:0};normales.forEach(c=>{soloFull.cartas[c.id]={n:1,f:"2026-12-01"};});
    const tf=P.tirar(JSON.parse(JSON.stringify(soloFull)),()=>0.5);
    out.piedadFull={formato:porId[tf[tf.length-1].id].formato,nueva:tf[tf.length-1].nueva,primera:porId[tf[0].id].formato};
    const sinPiedad=JSON.parse(JSON.stringify(casi));sinPiedad.sinNueva=0;
    const ts=P.tirar(sinPiedad,()=>0.5);out.sinPiedad={nuevas:ts.filter(y=>y.nueva).length,sinNueva:sinPiedad.sinNueva};
    // repetidas y canje (una carta que ya no existe en la lista no cuenta)
    const ids=C.map(c=>c.id);
    const z={cartas:{},bonos:[],sobres:0,abiertos:5,sinNueva:0,sinFull:0};z.cartas[ids[0]]={n:4,f:"x"};z.cartas[ids[1]]={n:4,f:"x"};z.cartas[ids[2]]={n:1,f:"x"};z.cartas["una-que-ya-no-existe"]={n:5,f:"x"};
    out.repes=P.repes(z);out.tengo=P.tengo(z);out.canje=P.canjear(z);out.trasCanje={sobres:z.sobres,repes:P.repes(z),a:z.cartas[ids[0]].n,b:z.cartas[ids[1]].n};out.canje2=P.canjear(z);
    // días siguientes y tope
    const d={inicio:"2026-12-01",entrega:"2026-12-01",sobres:0,bonos:[],cartas:{},abiertos:2};
    const hoy=T3.hoy;T3.hoy="2026-12-02";P.ponerAlDia(d);out.dia2=d.sobres;T3.hoy="2026-12-09";P.ponerAlDia(d);out.dia9=d.sobres;
    T3.guardar("set-ganados",["2026-11-10","2026-12-03","2026-12-09"]);P.ponerAlDia(d);out.conBonos={sobres:d.sobres,bonos:d.bonos.slice()};P.ponerAlDia(d);out.sinDobleBono=d.sobres;
    T3.hoy=hoy;T3.guardar("set-ganados",[]);
    // el álbum se completa
    const lleno={cartas:{},bonos:[],sobres:1,abiertos:40,sinNueva:0,sinFull:0};C.slice(1).forEach(c=>{lleno.cartas[c.id]={n:1,f:"x"};});
    let k=0;while(P.tengo(lleno)<P.TOTAL&&k++<60){lleno.sobres=1;P.tirar(lleno);}
    out.completo={sobres:k,fecha:lleno.completo};
    return out;
  });
  chequear("el primer día hay 2 sobres de bienvenida",r.hayAntes&&r.dia1.sobres===2&&r.dia1.motivo==="bienvenida",r.dia1);
  chequear("cada sobre trae 2 cartas (pedido de Mati)",r.porSobre===2&&r.otroLargo===0,[r.porSobre,r.otroLargo]);
  chequear("el primer sobre trae una normal y una full art, las dos nuevas",r.primero.formatos==="normal,full"&&r.primero.nuevas&&r.primero.sobres===1&&r.primero.abiertos===1,r.primero);
  chequear("la segunda carta sale full art ~30% de las veces; la primera, siempre normal",Math.abs(r.ultima-.30)<.035&&r.malo===0,[r.ultima,r.malo]);
  chequear("nunca repite una carta dentro del mismo sobre",r.repetido===0,r.repetido);
  chequear("tras 3 sobres sin full art, el siguiente trae una",r.sequia===300,r.sequia);
  chequear("tras 2 sobres sin nada nuevo garantiza una que falta (la normal, antes que una full art)",r.piedad.primera===r.piedad.falta&&r.piedad.nueva&&r.piedad.largo===2&&r.piedadFull.formato==="full"&&r.piedadFull.nueva&&r.piedadFull.primera==="normal"&&r.sinPiedad.nuevas===0&&r.sinPiedad.sinNueva===1,[r.piedad,r.piedadFull,r.sinPiedad]);
  chequear("6 repetidas se canjean por un sobre",r.repes===6&&r.tengo===3&&r.canje===true&&r.trasCanje.sobres===1&&r.trasCanje.repes===0&&r.trasCanje.a===1&&r.trasCanje.b===1&&r.canje2===false,r);
  chequear("un sobre por día, se juntan hasta 3",r.dia2===1&&r.dia9===3,[r.dia2,r.dia9]);
  chequear("sobre extra por cada juego ganado desde el estreno, una sola vez",r.conBonos.sobres===5&&r.conBonos.bonos.join()==="2026-12-03,2026-12-09"&&r.sinDobleBono===5,r.conBonos);
  chequear("la última carta que falta termina saliendo y el álbum queda completo",r.completo.sobres<=3&&r.completo.fecha==="2026-12-01",r.completo);

  console.log("SIMULACIÓN (un sobre por día + extra por juego 6 de cada 7 días)");
  const sim=await pg.evaluate(()=>{
    const P=T3.tcg._prueba;const res=[];
    for(let k=0;k<400;k++){
      const e={cartas:{},bonos:[],sobres:0,abiertos:0,sinNueva:0,sinFull:0};let dia=0,jugar=0,fin=0,sobres=0;
      while(!fin&&dia<600){dia++;let n=(dia===1?2:1)+(dia%7?1:0);
        while(n-->0){e.sobres=1;P.tirar(e);sobres++;while(P.repes(e)>=6&&P.canjear(e)){P.tirar(e);sobres++;}   /* con el álbum completo ya no se canjean: se convierten */
          const t=P.tengo(e);if(!jugar&&t>=P.MINIMO)jugar=dia;if(t>=P.TOTAL){fin=dia;break;}}}
      res.push({jugar,fin,sobres});
    }
    const med=a=>{a=a.slice().sort((x,y)=>x-y);return a[Math.floor(a.length/2)];},p90=a=>{a=a.slice().sort((x,y)=>x-y);return a[Math.floor(a.length*.9)];};
    return {total:P.TOTAL,diaJugar:med(res.map(x=>x.jugar)),diaJugar90:p90(res.map(x=>x.jugar)),diasFin:med(res.map(x=>x.fin)),diasFin90:p90(res.map(x=>x.fin)),sobresFin:med(res.map(x=>x.sobres)),sinTerminar:res.filter(x=>!x.fin).length};
  });
  console.log("   mediana: puede jugar el día",sim.diaJugar,"(90% antes del día "+sim.diaJugar90+") · álbum de",sim.total,"completo al día",sim.diasFin,"(90% antes del día",sim.diasFin90+") ·",sim.sobresFin,"sobres");
  chequear("llega a las 10 cartas para jugar en los primeros días",sim.diaJugar>=2&&sim.diaJugar<=4&&sim.diaJugar90<=5,sim);
  chequear("el álbum se completa en un plazo razonable (ni en una semana ni en meses)",sim.sinTerminar===0&&sim.diasFin>=sim.total/5&&sim.diasFin<=sim.total*1.5&&sim.diasFin90<=sim.total*2.5,sim);
  await ctx.close();

  console.log("EN LA PÁGINA");
  const ids=await (async()=>{const x=await abrir(b,base,"2026-12-01");const l=await x.pg.evaluate(()=>T3.tcg.CARTAS.map(c=>({id:c.id,f:c.formato})));await x.ctx.close();return l;})();
  const normales=ids.filter(c=>c.f==="normal").map(c=>c.id),total=ids.length;
  const cartas={};normales.slice(0,8).forEach((id,i)=>{cartas[id]={n:i<3?3:1,f:"2026-12-0"+(1+i%2)};});      /* 8 cartas, 6 repetidas */
  cartas["una-que-ya-no-existe"]={n:2,f:"2026-12-01"};
  ({ctx,pg,errores}=await abrir(b,base,"2026-12-03",{dpr:2,semilla:{"pv-t3-set-escritas":'["2026-12-03"]',"pv-t3-set-abrio":'["2026-12-03"]',"pv-t3-vio-indice":"true",
    "pv-t3-tcg2":JSON.stringify({inicio:"2026-12-01",entrega:"2026-12-03",sobres:1,bonos:[],abiertos:4,sinNueva:0,sinFull:1,motivo:"diario",cartas:cartas})}}));
  /* azar fijo, para que la prueba dé siempre lo mismo */
  await pg.evaluate(()=>{let s=20261203;Math.random=function(){s=(Math.imul(s,1664525)+1013904223)>>>0;return s/4294967296;};});
  r=await pg.evaluate(()=>({punto:document.querySelector(".t3-cuaderno-pestana-tcg").classList.contains("t3-cuaderno-con-sobre")}));
  chequear("la pestaña marca que hay sobre",r.punto,r);
  await pg.evaluate(()=>T3.cuaderno.abrir("tcg"));await pg.waitForTimeout(1300);
  await pg.screenshot({path:S+"c-pagina2.jpg"});
  const leer=()=>pg.evaluate(()=>{const q=s=>document.querySelector(s),tx=s=>(q(s)||{}).innerText||"";
    return {hay:tx(".t3x-tcg-hay"),repes:tx(".t3x-tcg-repes"),tenes:tx(".mq-tenes"),puntos:tx(".mq-puntos"),rotulo:tx(".mq-rotulo"),jugar:tx(".mq-jugar"),
      diez:document.querySelectorAll(".mq-diez i").length,si:document.querySelectorAll(".mq-diez i.mq-si").length,boton:!!q('.mq-boton[data-tcg="duelo"]'),
      minis:document.querySelectorAll(".t3x-mini:not(.t3x-hueco)").length,huecos:document.querySelectorAll(".t3x-hueco").length,e:T3.leer("tcg2")};});
  r=await leer();
  chequear("muestra sobres, repetidas, avance y puntos",/Hay un sobre/.test(r.hay)&&/6 repetidas/.test(r.repes)&&/canjear/.test(r.repes)&&new RegExp("TENÉS 8 DE "+total,"i").test(r.tenes)&&/^\s*M?\s*0\s*MAFIAPOINTS/i.test(r.puntos)&&r.minis===8&&r.huecos===total-8,r);
  chequear("con 8 cartas el duelo está cerrado: dice cuántas faltan y no hay botón",/todavía no/i.test(r.rotulo)&&/necesitás 10 cartas/i.test(r.jugar)&&/te faltan 2/i.test(r.jugar)&&r.diez===10&&r.si===8&&!r.boton,{rotulo:r.rotulo,jugar:r.jugar,diez:r.diez,si:r.si});
  await pg.click('[data-tcg="canjear"]',{force:true});await pg.waitForTimeout(500);
  r=await leer();
  chequear("canjear repetidas suma un sobre y lo guarda",/Hay 2 sobres/.test(r.hay)&&!/canjear/.test(r.repes)&&r.e.sobres===2&&r.e.canjes===1,{hay:r.hay,repes:r.repes});
  // abrir los dos sobres hasta quedarse sin
  for(let k=0;k<2;k++){
    await pg.click(".t3x-tcg-abrir",{force:true});await pg.waitForTimeout(800);
    await pg.click(".t3x-ap-sobre",{force:true});await pg.waitForTimeout(1700);
    for(const i of [0,1]){await pg.click('.t3x-ap-carta[data-i="'+i+'"]',{force:true});await pg.waitForTimeout(1300);await pg.mouse.click(195,790);await pg.waitForTimeout(700);}
    if(k===0)await pg.screenshot({path:S+"c-fin2.jpg"});
    await pg.click(".t3x-ap-listo",{force:true});await pg.waitForTimeout(900);
  }
  const avisoDuelo=await pg.evaluate(()=>(document.querySelector(".t3-cuaderno-aviso")||{}).textContent||"");
  await pg.evaluate(()=>document.querySelector(".t3-cuaderno-especial-host").scrollTo(0,0));await pg.waitForTimeout(300);
  await pg.screenshot({path:S+"c-sinsobres.jpg"});
  r=await leer();
  const extra=await pg.evaluate(()=>({stat:T3.stats()["tcg-sobres"],punto:document.querySelector(".t3-cuaderno-pestana-tcg").classList.contains("t3-cuaderno-con-sobre"),capa:!!document.querySelector(".t3x-apertura")}));
  const totalCartas=Object.keys(r.e.cartas).filter(id=>id!=="una-que-ya-no-existe").reduce((a,id)=>a+r.e.cartas[id].n,0);
  chequear("al abrir descuenta sobres, suma cartas y avisa que mañana hay otro (uno por día: en diciembre no hay juego que dé uno extra)",/Mañana hay otro/.test(r.hay)&&/uno por día/.test(r.hay)&&!/juego/.test(r.hay)&&r.e.sobres===0&&r.e.abiertos===6&&totalCartas===12&&extra.stat===2&&!extra.punto&&!extra.capa,{hay:r.hay,sobres:r.e.sobres,abiertos:r.e.abiertos,totalCartas});
  chequear("al llegar a 10 cartas se habilita el duelo y avisa",r.minis>=10&&r.boton&&/contra el programador/i.test(r.rotulo)&&r.diez===0&&/habilitó el duelo/.test(avisoDuelo),{minis:r.minis,boton:r.boton,rotulo:r.rotulo,aviso:avisoDuelo});
  // ganar el juego del día → sobre extra (los juegos de diciembre quedaron apagados: se juega el de ese día, que sigue guardado, para
  // saber que el día que se prenda alguno el sobre extra sigue andando)
  await pg.evaluate(()=>T3.cuaderno.irA("2026-12-03"));await pg.waitForTimeout(1000);
  await pg.evaluate(()=>{const d=CONFIG.dias[T3.hoy];T3.cuaderno.jugar(d.actividad||d.actividadApagada);});await pg.waitForTimeout(900);
  await pg.evaluate(()=>window.celebrar());await pg.waitForTimeout(3200);
  r=await pg.evaluate(()=>({punto:document.querySelector(".t3-cuaderno-pestana-tcg").classList.contains("t3-cuaderno-con-sobre"),aviso:document.querySelector(".t3-cuaderno-aviso").textContent}));
  chequear("ganar el juego del día avisa y marca un sobre extra",r.punto&&/sobre de MafiaTCG/.test(r.aviso),r);
  await pg.evaluate(()=>T3.cuaderno.cerrarSuelta());await pg.waitForTimeout(900);
  await pg.evaluate(()=>T3.cuaderno.abrir("tcg"));await pg.waitForTimeout(1300);
  r=await leer();
  chequear("el sobre extra aparece en la carpeta",/Hay un sobre/.test(r.hay)&&/por ganar el juego/.test(r.hay)&&r.e.bonos.join()==="2026-12-03",r.hay);
  await pg.reload();await pg.waitForTimeout(2500);
  r=await pg.evaluate(()=>{const e=T3.leer("tcg2");return {abiertos:e.abiertos,sobres:e.sobres,n:Object.keys(e.cartas).length};});
  chequear("todo queda guardado al recargar",r.abiertos===6&&r.sobres===1&&r.n>=10,r);
  chequear("sin errores de JavaScript",errores.length===0,errores);
  await ctx.close();

  /* la conversión (17/12/2026): con el álbum completo, cada repetida vale MafiaPoints: 20 la común, 50 la full art */
  console.log("LA CONVERSIÓN");
  const fulls=ids.filter(c=>c.f==="full").map(c=>c.id);
  const todas={};ids.forEach(c=>{todas[c.id]={n:1,f:"2026-12-05"};});
  todas[normales[0]].n=3;todas[normales[1]].n=2;todas[fulls[0]].n=2;                 /* 3 comunes y 1 full art de más: 110 */
  ({ctx,pg,errores}=await abrir(b,base,"2026-12-18",{semilla:{"pv-t3-set-escritas":'["2026-12-18"]',"pv-t3-set-abrio":'["2026-12-18"]',"pv-t3-vio-indice":"true",
    "pv-t3-tcg2":JSON.stringify({inicio:"2026-12-01",entrega:"2026-12-18",sobres:1,bonos:[],abiertos:30,sinNueva:0,sinFull:0,motivo:"diario",cartas:todas,mp:40,completo:"2026-12-17",festejado:true})}}));
  r=await pg.evaluate(()=>{
    const P=T3.tcg._prueba,C=T3.tcg.CARTAS,out={tabla:P.CONVERSION};
    /* sin el álbum completo no cambia nada: las repetidas se guardan y se canjean como siempre */
    const z={cartas:{},bonos:[],sobres:1,abiertos:5,sinNueva:0,sinFull:0,mp:0};C.slice(0,12).forEach(c=>{z.cartas[c.id]={n:2,f:"x"};});
    const t=P.tirar(z,()=>0.5);
    out.incompleto={vale:t.some(x=>x.vale),mp:z.mp,valen:P.valenRepes(z),convertir:P.convertir(z),canje:P.canjear(z)};
    /* con el álbum completo: lo que sale del sobre se convierte y no se guarda */
    const y={cartas:{},bonos:[],sobres:1,abiertos:40,sinNueva:0,sinFull:9,mp:5,mpTotal:5};C.forEach(c=>{y.cartas[c.id]={n:1,f:"x"};});
    const antes=JSON.stringify(y.cartas),ty=P.tirar(y,()=>0.5),porId={};C.forEach(c=>porId[c.id]=c);
    out.completo={formatos:ty.map(x=>porId[x.id].formato),vale:ty.map(x=>x.vale),nuevas:ty.filter(x=>x.nueva).length,mp:y.mp,mpTotal:y.mpTotal,igual:JSON.stringify(y.cartas)===antes,repes:P.repes(y),sobres:y.sobres,canje:P.canjear(y)};
    return out;});
  chequear("la tabla es la que dictó Mati: común 20, full art 50",r.tabla.normal===20&&r.tabla.full===50,r.tabla);
  chequear("sin el álbum completo no hay conversión: las repetidas se guardan y se canjean por sobres como siempre",!r.incompleto.vale&&r.incompleto.mp===0&&r.incompleto.valen===0&&r.incompleto.convertir===false&&r.incompleto.canje===true,r.incompleto);
  chequear("con el álbum completo, cada carta del sobre se convierte (20 o 50 según el formato) y no se guarda como repetida",
    r.completo.vale.every((v,i)=>v===(r.completo.formatos[i]==="full"?50:20))&&r.completo.nuevas===0&&r.completo.igual&&r.completo.repes===0&&r.completo.sobres===0&&
    r.completo.mp===5+r.completo.vale.reduce((a,b)=>a+b,0)&&r.completo.mpTotal===r.completo.mp&&r.completo.canje===false,r.completo);
  await pg.evaluate(()=>{let s=20261218;Math.random=function(){s=(Math.imul(s,1664525)+1013904223)>>>0;return s/4294967296;};});
  await pg.evaluate(()=>T3.cuaderno.abrir("tcg"));await pg.waitForTimeout(1300);
  r=await leer();
  chequear("en la pestaña, las repetidas guardadas dicen cuánto valen y ofrecen convertirlas (ya no «6 = un sobre»)",/4 repetidas/.test(r.repes)&&/valen 110 MafiaPoints/i.test(r.repes)&&/convertir/.test(r.repes)&&!/un sobre/.test(r.repes),r.repes);
  await pg.screenshot({path:S+"c-conversion-1.jpg"});
  await pg.click('[data-tcg="convertir"]',{force:true});await pg.waitForTimeout(600);
  r=await leer();
  chequear("al convertirlas suma los 110, queda una de cada carta y lo guarda",r.e.mp===150&&Object.keys(r.e.cartas).every(k=>r.e.cartas[k].n===1)&&r.e.convertidas===4&&!/convertir/.test(r.repes)&&/cada repetida vale 20/i.test(r.repes),{mp:r.e.mp,repes:r.repes});
  await pg.click('[data-tcg="abrir"]',{force:true});await pg.waitForTimeout(700);
  await pg.click(".t3x-ap-sobre",{force:true});await pg.waitForTimeout(1700);
  let suma=0;
  for(let i=0;i<2;i++){
    await pg.click('.t3x-ap-carta[data-i="'+i+'"]',{force:true});await pg.waitForTimeout(1300);
    const x=await pg.evaluate(i=>{const el=document.querySelector('.t3x-ap-carta[data-i="'+i+'"]');return {sello:el.querySelector(".t3x-ap-sello").textContent,full:el.classList.contains("t3x-ap-full"),pista:document.querySelector(".t3x-ap-pista").textContent};},i);
    const v=x.full?50:20;suma+=v;
    chequear("  la carta "+(i+1)+" del sobre sale con su sello de +"+v+" y lo dice",x.sello==="+"+v&&x.pista===(x.full?"full art repetida: +":"repetida: +")+v+" MafiaPoints",x);
    if(i===1)await pg.screenshot({path:S+"c-conversion-2.jpg"});
    await pg.mouse.click(20,20);await pg.waitForTimeout(500);
  }
  r=await pg.evaluate(()=>({pista:document.querySelector(".t3x-ap-pista").textContent,e:T3.leer("tcg2")}));
  chequear("al final dice cuánto sumó el sobre, y los puntos ya están guardados",r.pista==="repetidas: +"+suma+" MafiaPoints"&&r.e.mp===150+suma&&Object.keys(r.e.cartas).every(k=>r.e.cartas[k].n===1),{pista:r.pista,mp:r.e.mp,suma});
  await pg.click(".t3x-ap-listo",{force:true});await pg.waitForTimeout(700);
  chequear("sin errores de JavaScript",errores.length===0,errores);
  await ctx.close();
  await b.close();srv.close();process.exit(resumen()?1:0);
})().catch(e=>{console.error(e);process.exit(1);});
