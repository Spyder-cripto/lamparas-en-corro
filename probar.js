// Robot: comprueba en el navegador la lógica (mínimos por búsqueda completa) y juega los cuatro retos con clics de verdad.
// Uso: node probar.js [url]   (por defecto http://127.0.0.1:8798/)
const {chromium}=require("playwright");
const URL=(process.argv[2]||"http://127.0.0.1:8798/")+"?rapido";
const SOL={"1":[1,3,4,6,0],"2":[2,2,3,5,5,6],"3b":[0,0,1,1,2,3,3,4,4,5,5,6,6,7,8,8],
 "m":[6,6,6,6,6,6,6,6,6].flatMap((v,i)=>Array(v).fill(i))};
(async()=>{
 const b=await chromium.launch(),p=await b.newPage({viewport:{width:1100,height:1000}});
 const errores=[];p.on("pageerror",e=>errores.push(e.message));p.on("console",m=>{if(m.type()==="error")errores.push(m.text());});
 await p.goto(URL);await p.waitForTimeout(800);
 // 1) búsqueda en anchura con la misma función mover() de la web
 // (en niveles enormes, como el Maestro con 7^9 dibujos, en lugar de la búsqueda se resuelve el sistema módulo q:
 //  si la matriz es invertible, cada dibujo sale de un único reparto de toques y el mínimo es la suma de ese reparto)
 const bfs=await p.evaluate(()=>NIV.map(l=>{
  if(Math.pow(l.q,l.n)>300000){
   const q=l.q,n=l.n,cero=new Array(n).fill(0);
   const M=[...Array(n).keys()].map(j=>[...Array(n).keys()].map(i=>mover(cero,q,i,l.alc)[j]).concat([l.meta[j]]));
   const inv=a=>{for(let x=1;x<q;x++)if(a*x%q===1)return x;return 0;};let rango=0;
   for(let c=0;c<n;c++){const r=M.findIndex((f,i)=>i>=rango&&f[c]%q);if(r<0)continue;[M[rango],M[r]]=[M[r],M[rango]];
    const iv=inv(M[rango][c]);if(!iv)return {id:l.id,min:l.min,bfs:"q no primo",alcanzables:0};M[rango]=M[rango].map(v=>v*iv%q);
    for(let i=0;i<n;i++)if(i!==rango&&M[i][c]){const f=M[i][c];M[i]=M[i].map((v,k)=>((v-f*M[rango][k])%q+q)%q);}rango++;}
   if(rango<n)return {id:l.id,min:l.min,bfs:"matriz no invertible",alcanzables:0};
   const m=M.map(f=>f[n]),suma=m.reduce((a,b)=>a+b,0);
   let e=cero;m.forEach((v,i)=>{for(let r=0;r<v;r++)e=mover(e,q,i,l.alc);});
   return {id:l.id,min:l.min,bfs:igual(e,l.meta)?suma:"falla",alcanzables:Math.pow(q,n)};
  }
  const k=e=>e.join(""),ini=new Array(l.n).fill(0),dist=new Map([[k(ini),0]]),cola=[ini];
  while(cola.length){const e=cola.shift(),d=dist.get(k(e));for(let i=0;i<l.n;i++){const f=mover(e,l.q,i,l.alc),kf=k(f);if(!dist.has(kf)){dist.set(kf,d+1);cola.push(f);}}}
  const dm=dist.get(k(l.meta));return {id:l.id,min:l.min,bfs:dm===undefined?null:dm,alcanzables:dist.size};
 }));
 let ok=true;
 for(const r of bfs){const bien=r.min===r.bfs;ok=ok&&bien;console.log(`nivel ${r.id}: mínimo declarado ${r.min}, búsqueda ${r.bfs}, estados alcanzables ${r.alcanzables}`,bien?"✔":"✘");}
 const clic=async i=>{const pt=await p.evaluate(i=>{const q=posLamp(N.n,i),r=cv.getBoundingClientRect();return {x:r.left+q.x*r.width/300,y:r.top+q.y*r.height/300};},i);await p.mouse.click(pt.x,pt.y);};
 const msg=()=>p.$eval("#msg",e=>e.textContent);
 const nivel=async id=>{await p.evaluate(id=>empezar(NIV.findIndex(l=>l.id===id)),id);};
 const espera=async(cond,txt)=>{const m=await msg();const b=cond(m);ok=ok&&b;console.log(" ",b?"✔":"✘",txt,"→",m);};
 for(const id of ["1","2","3b","m"]){
  await nivel(id);for(const i of SOL[id])await clic(i);
  await espera(m=>m.includes("No se puede hacer con menos"),`nivel ${id} con la solución mínima`);
  // con dos turnos de más (q veces la misma lámpara = nada) sale «se puede con menos»
  await nivel(id);const q=await p.evaluate(()=>N.q);for(let r=0;r<q;r++)await clic(0);for(const i of SOL[id])await clic(i);
  await espera(m=>m.includes("se puede con menos"),`nivel ${id} con ${q} turnos de más`);
  await nivel(id);await p.click("#bImp");await espera(m=>m.includes("Sí se puede"),`nivel ${id}: «Es imposible» es un error`);
 }
 await nivel("3a");await clic(0);await clic(4);await p.click("#bDes");
 await espera(m=>m.includes("Deshecho"),"deshacer");
 const t=await p.$eval("#turnos",e=>e.textContent);ok=ok&&t==="1";console.log("  turnos tras deshacer:",t);
 await p.click("#bImp");await espera(m=>m.includes("es imposible"),"nivel 3a: «Es imposible» acierta");
 // pistas: solo en 3b y Maestro; siguiendo las pistas desde cero se llega en el mínimo
 const oculto=async()=>p.$eval("#bPis",e=>e.hidden);
 for(const id of ["1","2","3a"]){await nivel(id);const h=await oculto();ok=ok&&h;console.log(" ",h?"✔":"✘",`nivel ${id}: sin botón Pista`);}
 const seguirPistas=async()=>{let n=0;while(n<80){await p.click("#bPis");const k=await p.evaluate(()=>pistaEn);await clic(k);n++;if((await msg()).includes("Conseguido"))break;}return n;};
 for(const id of ["3b","m"]){
  await nivel(id);const h=await oculto();ok=ok&&!h;
  const n=await seguirPistas();const mn=await p.evaluate(()=>N.min);
  await espera(m=>m.includes("el mínimo, con")&&n===mn,`nivel ${id}: siguiendo ${n} pistas desde cero`);
  await nivel(id);const q=await p.evaluate(()=>N.q);for(let r=0;r<q;r++)await clic(3);
  await p.click("#bPis");await espera(m=>m.includes("toques de más"),`nivel ${id}: pista tras ${q} toques de más`);
  await clic(await p.evaluate(()=>pistaEn));await seguirPistas();
  await espera(m=>m.includes("se puede con menos")&&m.includes("pistas"),`nivel ${id}: termina con pistas y toques de más`);
 }
 const marcas=await p.$$eval("#niv button",bs=>bs.map(b=>b.textContent));console.log("  botones:",marcas.join(" | "));
 if(errores.length){ok=false;console.log("ERRORES:",errores);}
 console.log(ok?"TODO BIEN":"HAY FALLOS");await b.close();process.exit(ok?0:1);
})();
