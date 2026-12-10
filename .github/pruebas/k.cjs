/* Laboratorio · la pesca en el hielo (10/12/2026): el pedazo del mapa de la ventanita 15 no viene solo, hay que pescarlo.
   Acá se juega entera moviendo el puntero (un "pescador" que mira dónde están los peces con T3.ventanitas._pesca.ver()):
   los cinco pescaditos, el grande, el pedazo con su número. Y lo de siempre: que mientras no lo pesque el pedazo no
   cuente, que se guarde en el momento, que al volver a entrar esté el pedazo, que entre en un iPhone bajito y que con
   "reducir movimiento" se pueda jugar igual. */
const {servir,abrir,chequear,resumen,motor}=require("./comun.cjs");
const S=(process.env.SALIDA||require("os").tmpdir())+"/";
(async()=>{
  const srv=await servir(),base="http://127.0.0.1:"+srv.address().port,b=await motor().launch();
  const dia=n=>"2026-12-"+String(n).padStart(2,"0");
  const semilla=(fecha,abiertas,mas)=>Object.assign({"pv-t3-set-adviento":JSON.stringify(abiertas.map(dia)),"pv-t3-adviento-popup":"true",
    "pv-t3-set-escritas":JSON.stringify([fecha]),"pv-t3-set-abrio":JSON.stringify([fecha]),"pv-t3-vio-indice":"true","pv-t3-set-eventos-vistos":JSON.stringify([fecha])},mas||{});
  const rango=(a,z)=>{const l=[];for(let i=a;i<=z;i++)l.push(i);return l;};
  const alAdviento=async pg=>{await pg.evaluate(()=>T3.cuaderno.abrir("adviento"));await pg.waitForTimeout(1500);};
  const abrirVentana=async(pg,n)=>{await pg.evaluate(n=>{const v=document.querySelector('.t3-adviento-v[data-n="'+n+'"]');if(v)v.scrollIntoView({block:"center"});},n);
    await pg.waitForTimeout(300);await pg.click('.t3-adviento-v[data-n="'+n+'"]',{force:true});await pg.waitForSelector(".t3-adviento-velo",{timeout:12000});await pg.waitForTimeout(1100);};
  const guardar=async pg=>{await pg.evaluate(()=>{const g=document.querySelector(".t3-adviento-velo .t3-adviento-guardar");if(g)g.click();});
    await pg.waitForFunction(()=>!document.querySelector(".t3-adviento-velo"),null,{timeout:8000});await pg.waitForTimeout(200);};
  const renglon=pg=>pg.evaluate(()=>((document.querySelector(".t3-adviento-velo .t3-adviento-pista")||{}).textContent||"").replace(/\s+/g," ").trim());
  const ver=pg=>pg.evaluate(()=>{const v=T3.ventanitas._pesca.ver(),e=document.querySelector(".t3x-pes-escena");if(!v||!e)return null;const r=e.getBoundingClientRect();
    v.caja={x:r.left,y:r.top,w:r.width,h:r.height};return v;});
  /* el pescador: lleva el puntero a la altura que conviene hasta que pasa lo que se espera (o se acaba el tiempo) */
  const pescar=async(pg,hasta,ms,foto)=>{
    const t0=Date.now();let v,fotos=Object.assign({},foto);
    while(Date.now()-t0<ms){
      v=await ver(pg);
      if(!v)return v;
      if(hasta(v))return v;
      let y;
      if(v.fase==="pico")y=100;
      else if(v.lleva)y=v.fase==="grande"?240:100;
      else{
        /* el pez que antes va a cruzar el hilo */
        const c=v.peces_agua.map(p=>({y:p.y,t:(150-p.x)/p.v})).filter(p=>p.t>.25).sort((a,b)=>a.t-b.t)[0];
        y=c?c.y:200;
      }
      await pg.mouse.move(v.caja.x+v.caja.w*.5,v.caja.y+y*v.caja.h/346);
      for(const k of Object.keys(fotos))if(fotos[k](v)){await pg.screenshot({path:S+k});delete fotos[k];}
      await pg.waitForTimeout(40);
    }
    return v;
  };
  let ctx,pg,errores,r,v;

  console.log("LA PESCA · antes de pescar");
  ({ctx,pg,errores}=await abrir(b,base,"2026-12-15",{semilla:semilla("2026-12-15",rango(1,14))}));
  r=await pg.evaluate(()=>({it:T3.adviento.contenido(15),it21:T3.adviento.contenido(21),L:T3.ventanitas.pedazos().map(p=>[p.n,p.orden,p.abierta,p.num])}));
  chequear("la ventanita 15 es el tercer pedazo del mapa y viene con la pesca; la 21, el cuarto",r.it.tipo==="mapa"&&r.it.orden===3&&r.it.juego==="pesca"&&r.it21.tipo==="mapa"&&r.it21.orden===4,r);
  await alAdviento(pg);
  await abrirVentana(pg,15);
  r=await pg.evaluate(()=>{const v=document.querySelector(".t3-adviento-velo"),q=s=>v.querySelector(s),e=q(".t3x-pes-escena");
    const fotos=[].map.call(v.querySelectorAll(".t3x-pes img"),i=>({src:i.getAttribute("src"),ok:i.complete&&i.naturalWidth>0}));
    return {juego:!!e,pedazo:!!q(".t3x-mapa"),texto:v.innerText,fotos:fotos,guardado:T3.leer("pesca",null),
      L:T3.ventanitas.pedazos().map(p=>p.abierta),mini:(document.querySelector('.t3-adviento-v[data-n="15"] .t3-adviento-mini')||{}).innerText,
      entra:q(".t3-adviento-guardar").getBoundingClientRect().bottom<=innerHeight+1,abajo:e.getBoundingClientRect().bottom,filtros:[].filter.call(v.querySelectorAll(".t3x-pes *"),x=>{const c=getComputedStyle(x);return c.filter!=="none"||(c.backdropFilter&&c.backdropFilter!=="none");}).length};});
  const clave=await pg.evaluate(()=>T3.ventanitas._prueba.clave());
  chequear("al abrirla aparece el juego y no el pedazo: el número no se ve en ningún lado",r.juego&&!r.pedazo&&!/PEDAZO 3 DE 4|número:/.test(r.texto),r.texto);
  chequear("los dibujos son los recortes de los frames de Mati y cargan todos",r.fotos.length>=6&&r.fotos.every(f=>f.ok&&/^fotos\/t3\/pesca\/(pinguino|pez|grande|puffle|puffle-pincel)\.webp$/.test(f.src)),r.fotos);
  chequear("mientras no lo pesque, ese pedazo no cuenta (aunque la ventanita esté abierta) y la ventanita dice que hay que pescarlo",r.L.join()==="true,true,false,false"&&/hay que pescarlo/i.test(r.mini||"")&&!/\d/.test((r.mini||"").replace(/mapa/i,"")),r);
  chequear("entra entera en la pantalla y no usa filtros",r.entra&&r.filtros===0,r);
  chequear("el renglón explica cómo se juega",await renglon(pg)==="Este pedazo hay que pescarlo. Mové el dedo: el anzuelo lo sigue.",await renglon(pg));
  await pg.screenshot({path:S+"k-pesca-1-arranca.jpg"});
  await guardar(pg);
  chequear("si la cierra sin pescar, no pasó nada: la espera",await pg.evaluate(()=>T3.leer("pesca",null)===null&&!T3.ventanitas._pesca.listo(15)));

  console.log("LA PESCA · los pescaditos");
  await abrirVentana(pg,15);
  v=await pescar(pg,v=>v.lleva,15000);
  chequear("el pescadito que toca el anzuelo queda enganchado",!!v&&v.lleva&&v.peces===0,v);
  chequear("y le avisa que lo suba",await renglon(pg)==="¡Picó! Subilo hasta el hielo.",await renglon(pg));
  await pg.screenshot({path:S+"k-pesca-2-engancho.jpg"});
  v=await pescar(pg,v=>v.peces>=1,8000);
  r=await pg.evaluate(()=>document.querySelector(".t3x-pes-cuenta").textContent);
  chequear("al subirlo hasta el hielo va al cajón y cuenta uno",!!v&&v.peces===1&&!v.lleva&&r==="1"&&await renglon(pg)==="Uno. Van 1 de 5.",{v,r,pie:await renglon(pg)});
  v=await pescar(pg,v=>v.fase==="grande",60000);
  chequear("con cinco aparece el aviso del grande",!!v&&v.fase==="grande"&&v.peces===5&&await renglon(pg)==="Algo grande se movió ahí abajo. El próximo dejalo de carnada.",{v,pie:await renglon(pg)});
  chequear("todavía no hay nada guardado",await pg.evaluate(()=>T3.leer("pesca",null)===null));

  console.log("LA PESCA · el grande");
  v=await pescar(pg,v=>v.fase==="pico",40000,{"k-pesca-3-asoma.jpg":v=>v.fase==="grande"&&v.lleva&&v.bx>60});
  chequear("con un pescadito de carnada bien abajo, el grande asoma y lo muerde",!!v&&v.fase==="pico"&&await renglon(pg)==="¡Picó el grande! Subilo.",{v,pie:await renglon(pg)});
  r=await pg.evaluate(()=>{const g=document.querySelector(".t3x-pes-grande").getBoundingClientRect(),e=document.querySelector(".t3x-pes-escena").getBoundingClientRect();return {izq:g.left-e.left,der:g.right-e.left};});
  chequear("el grande nunca se ve entero: el lado sin cola queda afuera del borde",r.izq<-20&&r.der>120,r);
  await pg.screenshot({path:S+"k-pesca-4-pico.jpg"});
  v=await pescar(pg,v=>v.fase==="fin",15000);
  r=await pg.evaluate(()=>T3.leer("pesca",null));
  chequear("al subirlo choca contra el hielo y queda guardado en ese momento (antes de que termine la animación)",!!v&&v.fase==="fin"&&!!r&&r[15]&&r[15].f==="2026-12-15"&&r[15].peces>=5,r);
  chequear("y dice lo que pasó",await renglon(pg)==="No pasa por el agujero. Pero soltó algo.",await renglon(pg));
  await pg.waitForTimeout(1100);
  await pg.screenshot({path:S+"k-pesca-5-suelta.jpg"});
  await pg.waitForSelector(".t3-adviento-velo .t3x-mapa",{timeout:6000});
  await pg.waitForTimeout(900);
  r=await pg.evaluate(()=>{const v=document.querySelector(".t3-adviento-velo"),q=s=>v.querySelector(s);
    return {juego:!!q(".t3x-pes"),rot:q(".t3x-mapa-rot").textContent,num:q(".t3x-mapa-pie b").textContent,puffle:!!q(".t3x-mapa .t3x-pes-firma img"),
      L:T3.ventanitas.pedazos().map(p=>p.abierta),mini:(document.querySelector('.t3-adviento-v[data-n="15"] .t3-adviento-mini b')||{}).textContent,
      entra:q(".t3-adviento-guardar").getBoundingClientRect().bottom<=innerHeight+1};});
  chequear("el juego deja su lugar al pedazo: el tercero, con su número, y el puffle con el pincel en la esquina",!r.juego&&/PEDAZO 3 DE 4/.test(r.rot)&&r.num===clave[2]&&r.puffle&&r.entra,r);
  chequear("ahora sí cuenta, y la ventanita del calendario muestra el número",r.L.join()==="true,true,true,false"&&r.mini===clave[2],r);
  chequear("el renglón pasa a ser el de los pedazos",await renglon(pg)==="Otro pedazo: ya tenés 3 de 4.",await renglon(pg));
  await pg.screenshot({path:S+"k-pesca-6-pedazo.jpg"});
  await guardar(pg);
  await abrirVentana(pg,15);
  r=await pg.evaluate(()=>{const v=document.querySelector(".t3-adviento-velo");return {juego:!!v.querySelector(".t3x-pes"),num:(v.querySelector(".t3x-mapa-pie b")||{}).textContent};});
  chequear("si vuelve a entrar ve el pedazo: no se pesca dos veces",!r.juego&&r.num===clave[2],r);
  chequear("sin errores de JavaScript",errores.length===0,errores);
  await ctx.close();

  console.log("LA PESCA · cerrar a mitad y el cofre");
  ({ctx,pg,errores}=await abrir(b,base,"2026-12-24",{semilla:semilla("2026-12-24",rango(1,24))}));
  await alAdviento(pg);
  await abrirVentana(pg,24);
  r=await pg.evaluate(()=>[].map.call(document.querySelectorAll(".t3-adviento-velo .t3x-mapa-falta"),g=>g.textContent));
  chequear("el 24, con la 15 abierta pero sin pescar, al mapa le falta ese pedazo",r.length===1&&r[0]==="?DIC·15"&&await renglon(pg)==="Te faltan pedazos del mapa: abrí la ventanita del 15.",{r,pie:await renglon(pg)});
  await guardar(pg);
  await abrirVentana(pg,15);
  v=await pescar(pg,v=>v.peces>=2,30000);
  await guardar(pg);
  chequear("si cierra a mitad de la pesca no queda nada guardado",await pg.evaluate(()=>T3.leer("pesca",null)===null&&T3.ventanitas._pesca.ver()===null));
  await abrirVentana(pg,15);
  v=await ver(pg);
  chequear("y al volver la pesca arranca de nuevo",!!v&&v.peces===0&&v.fase==="pesca",v);
  v=await pescar(pg,v=>v.fase==="fin",120000);
  await pg.waitForSelector(".t3-adviento-velo .t3x-mapa",{timeout:6000});
  await guardar(pg);
  await abrirVentana(pg,24);
  r=await pg.evaluate(()=>document.querySelectorAll(".t3-adviento-velo .t3x-mapa-falta").length);
  chequear("ya pescado, el 24 tiene los cuatro pedazos",r===0&&await renglon(pg)==="Cuatro números, en el orden del mapa.",{r,pie:await renglon(pg)});
  chequear("sin errores de JavaScript",errores.length===0,errores);
  await ctx.close();

  console.log("LA PESCA · un iPhone bajito y «reducir movimiento»");
  ({ctx,pg,errores}=await abrir(b,base,"2026-12-15",{semilla:semilla("2026-12-15",rango(1,14)),contexto:{viewport:{width:375,height:667}}}));
  await alAdviento(pg);
  await abrirVentana(pg,15);
  r=await pg.evaluate(()=>{const v=document.querySelector(".t3-adviento-velo"),e=v.querySelector(".t3x-pes-escena").getBoundingClientRect(),p=v.querySelector(".t3-adviento-pista").getBoundingClientRect();
    return {alto:innerHeight,arriba:e.top,abajo:e.bottom,pista:p.top,pistaAbajo:p.bottom,guardar:v.querySelector(".t3-adviento-guardar").getBoundingClientRect().bottom};});
  chequear("en 375 × 667 entra todo: el juego, el renglón y el botón de guardar, sin pisarse",r.alto===667&&r.arriba>=0&&r.abajo<=r.pista+1&&r.guardar<=r.alto+1,r);
  v=await pescar(pg,v=>v.peces>=1,25000);
  chequear("y se puede pescar (el dedo se mide con el juego achicado)",!!v&&v.peces>=1,v);
  await pg.screenshot({path:S+"k-pesca-7-bajito.jpg"});
  chequear("sin errores de JavaScript",errores.length===0,errores);
  await ctx.close();
  ({ctx,pg,errores}=await abrir(b,base,"2026-12-15",{semilla:semilla("2026-12-15",rango(1,14)),contexto:{reducedMotion:"reduce"}}));
  await alAdviento(pg);
  await abrirVentana(pg,15);
  v=await pescar(pg,v=>v.fase==="fin",150000);
  await pg.waitForSelector(".t3-adviento-velo .t3x-mapa",{timeout:6000});
  r=await pg.evaluate(()=>({g:T3.leer("pesca",null),num:document.querySelector(".t3-adviento-velo .t3x-mapa-pie b").textContent}));
  chequear("con «reducir movimiento» se juega igual y termina en el pedazo",!!r.g&&!!r.g[15]&&r.num===clave[2],r);
  chequear("sin errores de JavaScript",errores.length===0,errores);
  await ctx.close();

  await b.close();srv.close();
  process.exit(resumen()?1:0);
})().catch(e=>{console.error(e);process.exit(1);});
