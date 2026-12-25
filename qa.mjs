// Prueba de uso sobre páginas públicas: sólo mira y hace clic en controles de la propia página. No envía formularios ni paga.
import {chromium} from 'playwright';import fs from 'fs';
const pags=JSON.parse(fs.readFileSync('qa.json'));fs.mkdirSync('out/qa',{recursive:true});
const NO=/pagar|compra|buy|checkout|enviar|send|submit|suscr|subscri|pay|borrar|delete|elimina|llamar|whats|descarg|download|entrar con|log ?in|sign|cerrar ses/i;
const b=await chromium.launch({args:['--use-gl=swiftshader','--ignore-gpu-blocklist']});const res={};
const nueva=async(p,w,h,m,lang)=>{const c=await b.newContext({viewport:{width:w,height:h},isMobile:m,hasTouch:m,locale:lang=='en'?'en-US':'es-MX'});const g=await c.newPage();const err=[];
  g.on('pageerror',e=>err.push('js '+String(e).slice(0,140)));g.on('response',r=>{if(r.status()>=400)err.push(r.status()+' '+r.url().slice(0,120))});g.on('dialog',d=>d.dismiss().catch(()=>{}));
  await g.route(/pulso\.jorgesuarez|cloudflareinsights|google-analytics|googletagmanager|metricool|\/api\/evento/,r=>r.abort());
  await g.goto(p.url,{waitUntil:'load',timeout:40000}).catch(e=>err.push('carga '+String(e).slice(0,100)));await g.waitForTimeout(1800);return{c,g,err}};
const mide=g=>g.evaluate(()=>{const W=document.documentElement.clientWidth,H=innerHeight;const vis=e=>{const s=getComputedStyle(e),r=e.getBoundingClientRect();return s.visibility!='hidden'&&s.display!='none'&&+s.opacity>.05&&r.width>1&&r.height>1};
  const nom=e=>(e.tagName+'.'+String(e.className.baseVal??e.className).trim().split(/\s+/).slice(0,2).join('.')+' "'+(e.innerText||e.getAttribute('aria-label')||'').trim().replace(/\s+/g,' ').slice(0,36)+'"');
  const des=[],corte=[],toque=[],fijo=[],sinNombre=[],angosto=[];
  for(const e of document.body.querySelectorAll('*')){if(!vis(e))continue;const r=e.getBoundingClientRect(),s=getComputedStyle(e);
    if(r.right>W+2&&s.position!='fixed'&&des.length<6)des.push(nom(e)+' '+Math.round(r.right));
    const propio=[...e.childNodes].some(n=>n.nodeType==3&&n.textContent.trim());
    if(propio&&e.scrollWidth>e.clientWidth+3&&/hidden|clip/.test(s.overflowX)&&e.clientWidth>8&&corte.length<8)corte.push(nom(e)+` ${e.scrollWidth}>${e.clientWidth}`);
    if(propio&&e.innerText&&e.innerText.trim().length>50&&r.width<110&&angosto.length<6)angosto.push(nom(e)+' '+Math.round(r.width)+'px');
    if(e.matches('a,button,input,select,textarea,[role=button]')){if(Math.min(r.width,r.height)<24&&!(e.tagName=='A'&&s.display=='inline')&&toque.length<8)toque.push(nom(e)+` ${Math.round(r.width)}x${Math.round(r.height)}`);
      if(!(e.innerText||'').trim()&&!e.getAttribute('aria-label')&&!e.title&&!e.querySelector('img[alt]:not([alt=""])')&&!e.labels?.length&&!e.placeholder&&sinNombre.length<8)sinNombre.push(e.outerHTML.slice(0,90))}
    if(/fixed|sticky/.test(s.position)&&r.height<H*.6)fijo.push(nom(e)+` ${Math.round(r.x)},${Math.round(r.y)} ${Math.round(r.width)}x${Math.round(r.height)}`)}
  return{titulo:document.title,lang:document.documentElement.lang,h1:[...document.querySelectorAll('h1')].map(e=>e.innerText.slice(0,80)),ancho:document.documentElement.scrollWidth,W,alto:document.documentElement.scrollHeight,des,corte,angosto,toque,fijo:fijo.slice(0,8),sinNombre,imgRotas:[...document.images].filter(i=>i.complete&&!i.naturalWidth).map(i=>i.src.slice(-80)).slice(0,8),sinAlt:[...document.images].filter(i=>!i.hasAttribute('alt')).length}});
for(const p of pags){const R=res[p.id]={url:p.url};try{
  for(const [v,w,h,m] of [['d',1440,900,false],['m',360,780,true]]){const {c,g,err}=await nueva(p,w,h,m,'es');R[v]=await mide(g);
    await g.screenshot({path:`out/qa/${p.id}-${v}.jpg`,type:'jpeg',quality:72});
    await g.evaluate(async()=>{for(let y=0;y<Math.min(document.documentElement.scrollHeight,14000);y+=450){scrollTo(0,y);await new Promise(r=>setTimeout(r,70))}scrollTo(0,0)});await g.waitForTimeout(500);
    await g.screenshot({path:`out/qa/${p.id}-${v}-toda.jpg`,type:'jpeg',quality:62,fullPage:true,clip:{x:0,y:0,width:w,height:Math.min(R[v].alto,8000)}}).catch(()=>{});
    // foco con teclado
    if(v=='d'){let sin=[];for(let i=0;i<14;i++){await g.keyboard.press('Tab');const f=await g.evaluate(()=>{const e=document.activeElement;if(!e||e==document.body)return null;const s=getComputedStyle(e);const ok=(s.outlineStyle!='none'&&parseFloat(s.outlineWidth)>0)||s.boxShadow!='none';return{ok,n:e.tagName+' "'+(e.innerText||e.getAttribute('aria-label')||'').trim().slice(0,30)+'"'}});if(f&&!f.ok)sin.push(f.n)}R.sinFoco=sin}
    R[v].err=[...new Set(err)].slice(0,8);
    // clics
    const n=await g.evaluate(no=>{const NO=new RegExp(no,'i');let i=0;const o=[];const vis=e=>{const r=e.getBoundingClientRect(),s=getComputedStyle(e);return r.width>1&&r.height>1&&s.visibility!='hidden'&&s.display!='none'};
      for(const e of document.querySelectorAll('button,[role=button],summary,a[href^="#"],[role=tab],a[href*="lang="]')){const t=(e.innerText||e.getAttribute('aria-label')||e.title||'').trim();if(!vis(e)||e.disabled||NO.test(t)||(e.type=='submit'&&e.form))continue;e.dataset.qa=i++;o.push({i:i-1,t:t.replace(/\s+/g,' ').slice(0,50)})}return o},NO.source).catch(()=>[]);
    await c.close();R[v].clics=n.length;R[v].muertos=[];R[v].rompen=[];
    for(const x of n.slice(0,26)){const y=await nueva(p,w,h,m,'es');try{
      const ok=await y.g.evaluate(([no,k])=>{const NO=new RegExp(no,'i');let i=0;const vis=e=>{const r=e.getBoundingClientRect(),s=getComputedStyle(e);return r.width>1&&r.height>1&&s.visibility!='hidden'&&s.display!='none'};
        for(const e of document.querySelectorAll('button,[role=button],summary,a[href^="#"],[role=tab],a[href*="lang="]')){const t=(e.innerText||e.getAttribute('aria-label')||e.title||'').trim();if(!vis(e)||e.disabled||NO.test(t)||(e.type=='submit'&&e.form))continue;if(i++==k){e.setAttribute('data-qa','si');window.__m=0;new MutationObserver(l=>window.__m+=l.filter(z=>z.target!==e||z.attributeName!='data-qa').length).observe(document,{subtree:true,childList:true,attributes:true,characterData:true});return true}}return false},[NO.source,x.i]);
      if(!ok){await y.c.close();continue}
      const u=y.g.url(),s0=await y.g.evaluate(()=>scrollY),e0=y.err.length;await y.g.waitForTimeout(250);const m0=await y.g.evaluate(()=>window.__m);
      let tapado='';await y.g.locator('[data-qa=si]').click({timeout:3500}).catch(e=>{tapado=/intercepts pointer/.test(String(e))?'tapado por otro elemento':'no se pudo tocar'});await y.g.waitForTimeout(700);
      const d=await y.g.evaluate(()=>({m:window.__m,s:scrollY,a:document.documentElement.scrollWidth-document.documentElement.clientWidth})).catch(()=>({m:99,s:0,a:0}));
      if(tapado)R[v].muertos.push(x.t+' ['+tapado+']');else if(d.m-m0<1&&Math.abs(d.s-s0)<5&&y.g.url()==u)R[v].muertos.push(x.t);
      if(y.err.length>e0)R[v].rompen.push(x.t+' -> '+y.err.slice(e0,e0+2).join(' ; '));if(d.a>2)R[v].rompen.push(x.t+' -> desborda '+d.a+'px');
    }catch(e){R[v].rompen.push(x.t+' -> '+String(e).slice(0,90))}await y.c.close()}
  }
  // inglés en celular
  {const {c,g,err}=await nueva({url:p.url+(p.url.includes('?')?'&':'?')+'lang=en'},390,844,true,'en');R.en=await g.evaluate(()=>({lang:document.documentElement.lang,t:document.title,txt:document.body.innerText.replace(/\s+/g,' ').slice(0,500)}));
   // ligas
   const L=await g.evaluate(()=>[...new Set([...document.querySelectorAll('a[href]')].map(a=>a.href))].filter(u=>/^https?:/.test(u)&&!/\/go\/|logout|salir|stripe|checkout|mailto|wa\.me|share|intent|cdn-cgi/i.test(u)));R.ligas=L.length;R.ligasMal=[];
   for(const u of L.slice(0,70)){try{const r=await c.request.get(u,{timeout:12000,maxRedirects:6});if(r.status()>=400&&![401,403,405,429,999].includes(r.status()))R.ligasMal.push(r.status()+' '+u.slice(0,110));else if([403,429,999].includes(r.status()))(R.ligasDuda??=[]).push(r.status()+' '+u.slice(0,90))}catch(e){R.ligasMal.push('sin respuesta '+u.slice(0,110))}}
   await c.close()}
 }catch(e){R.fallo=String(e).slice(0,200)}
 fs.writeFileSync(process.env.SALIDA||'out/qa/qa.json',JSON.stringify(res,null,1));console.log(p.id,'listo');}
await b.close();
