/* Busca nombres usados y no declarados en el bloque de la casita (entre POU-JS y POU-JS de index.html), para cazar
   un typo o una función que falta antes de abrir un navegador. El bloque se edita a mano y es largo: esto tarda un segundo.
     node .github/scripts/sueltos.cjs            (necesita "acorn": NODE_PATH=…/node_modules si no está a mano)
   Sale con error si encuentra alguno. No reemplaza a las pruebas: solo mira nombres. */
const fs=require("fs"),path=require("path");
let acorn;
try{acorn=require("acorn");}catch(e){try{acorn=require("/opt/npm-tools/node_modules/acorn");}catch(x){console.log("falta acorn (npm i acorn, o NODE_PATH): no se revisó nada.");process.exit(0);}}
const HTML=path.resolve(__dirname,"..","..","index.html");
const s=fs.readFileSync(HTML,"utf8"),A="/*<<POU-JS*/",B="/*POU-JS>>*/";
const i=s.indexOf(A),j=s.indexOf(B);
if(i<0||j<i){console.log("no encontré el bloque POU-JS en index.html");process.exit(1);}
const src=s.slice(i+A.length,j);
const GLOBALES=new Set("window document Math Date JSON Object Array String Number Boolean Promise Set Map WeakMap Symbol Error RegExp parseFloat parseInt isNaN isFinite setTimeout clearTimeout setInterval clearInterval requestAnimationFrame cancelAnimationFrame console undefined NaN Infinity navigator localStorage performance fetch Image Audio URL Blob location history getComputedStyle MutationObserver ResizeObserver IntersectionObserver arguments encodeURIComponent decodeURIComponent AudioContext webkitAudioContext CustomEvent Event PointerEvent Element Node HTMLElement SVGElement atob btoa Uint8Array Float32Array Int32Array Uint8ClampedArray ImageData Path2D DOMParser matchMedia screen innerWidth innerHeight devicePixelRatio globalThis".split(" "));
const ast=acorn.parse(src,{ecmaVersion:2022,sourceType:"script",locations:true});
const faltan=new Map();
function declara(node,scope){
  function patron(p){
    if(!p)return;
    if(p.type==="Identifier")scope.add(p.name);
    else if(p.type==="ObjectPattern")p.properties.forEach(q=>patron(q.value||q.argument));
    else if(p.type==="ArrayPattern")p.elements.forEach(patron);
    else if(p.type==="AssignmentPattern")patron(p.left);
    else if(p.type==="RestElement")patron(p.argument);
  }
  (function rec(n){
    if(!n||typeof n.type!=="string")return;
    if(n.type==="FunctionDeclaration"){if(n.id)scope.add(n.id.name);return;}
    if(n.type==="FunctionExpression"||n.type==="ArrowFunctionExpression")return;
    if(n.type==="VariableDeclaration")n.declarations.forEach(d=>patron(d.id));
    if(n.type==="CatchClause"&&n.param)patron(n.param);
    for(const k in n){const v=n[k];if(k==="loc")continue;if(Array.isArray(v))v.forEach(rec);else if(v&&typeof v.type==="string")rec(v);}
  })(node);
  return patron;
}
function visita(n,scopes,padre,clave){
  if(!n||typeof n.type!=="string")return;
  if(n.type==="FunctionDeclaration"||n.type==="FunctionExpression"||n.type==="ArrowFunctionExpression"){
    const sc=new Set();
    if(n.type==="FunctionExpression"&&n.id)sc.add(n.id.name);
    const patron=declara(n.body,sc);
    n.params.forEach(patron);
    const ss=scopes.concat([sc]);
    n.params.forEach(p=>visita(p,ss,n,"params"));
    visita(n.body,ss,n,"body");
    return;
  }
  if(n.type==="Identifier"){
    if(padre){
      if(padre.type==="MemberExpression"&&clave==="property"&&!padre.computed)return;
      if(padre.type==="Property"&&clave==="key"&&!padre.computed)return;
      if((padre.type==="LabeledStatement"||padre.type==="BreakStatement"||padre.type==="ContinueStatement")&&clave==="label")return;
    }
    for(let k=scopes.length-1;k>=0;k--)if(scopes[k].has(n.name))return;
    if(GLOBALES.has(n.name))return;
    if(!faltan.has(n.name))faltan.set(n.name,[]);
    faltan.get(n.name).push(n.loc.start.line);
    return;
  }
  for(const k in n){const v=n[k];if(k==="loc")continue;
    if(Array.isArray(v))v.forEach(q=>visita(q,scopes,n,k));else if(v&&typeof v.type==="string")visita(v,scopes,n,k);}
}
const top=new Set();declara(ast,top);
visita(ast,[top],null,null);
const base=s.slice(0,i).split("\n").length;
if(!faltan.size){console.log("la casita: "+src.split("\n").length+" renglones, ningún nombre suelto.");process.exit(0);}
console.log("NOMBRES SIN DECLARAR en el bloque de la casita:");
for(const [k,v] of faltan)console.log("   "+k+"  (index.html, renglones "+v.slice(0,6).map(l=>l+base-1).join(", ")+")");
process.exit(1);
