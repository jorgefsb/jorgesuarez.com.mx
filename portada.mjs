import {chromium} from 'playwright';import http from 'http';import fs from 'fs';import path from 'path';
const T={'.html':'text/html; charset=utf-8','.css':'text/css','.js':'text/javascript','.mjs':'text/javascript','.svg':'image/svg+xml','.webp':'image/webp','.png':'image/png','.jpg':'image/jpeg','.woff2':'font/woff2','.json':'application/json','.mp4':'video/mp4','.webm':'video/webm'};
const pags=JSON.parse(fs.readFileSync('portada.json'));
const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-webgl','--ignore-gpu-blocklist']});
for(const p of pags){const o=`out/portada/${p.id}`;fs.rmSync(o,{recursive:true,force:true});fs.mkdirSync(o,{recursive:true});
  const root=path.resolve('lote',p.dir||'');
  const s=http.createServer((q,r)=>{let f=path.join(root,decodeURIComponent(q.url.split('?')[0]));if(!f.startsWith(root)){r.writeHead(403);return r.end()}
    if(fs.existsSync(f)&&fs.statSync(f).isDirectory())f=path.join(f,'index.html');
    if(!fs.existsSync(f)){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':T[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(r)});
  await new Promise(k=>s.listen(0,k));const base=p.url||'http://localhost:'+s.address().port;const res={};
  for(const [v,w,h,m] of [['d',1440,900,false],['m',390,844,true]]){
    const c=await b.newContext({viewport:{width:w,height:h},isMobile:m,hasTouch:m,deviceScaleFactor:1,locale:'es-MX'});
    if(p.ls)await c.addInitScript(o=>{for(const k in o)localStorage.setItem(k,o[k])},p.ls);
    await c.addInitScript(()=>{window.__p={lcp:0,el:'',cls:0,larga:0};new PerformanceObserver(l=>{for(const e of l.getEntries()){__p.lcp=Math.round(e.startTime);__p.el=(e.element?.tagName||'')+'.'+(e.element?.className||'')+' '+(e.url||'')}}).observe({type:'largest-contentful-paint',buffered:true});new PerformanceObserver(l=>{for(const e of l.getEntries())if(!e.hadRecentInput)__p.cls+=e.value}).observe({type:'layout-shift',buffered:true});new PerformanceObserver(l=>{for(const e of l.getEntries())__p.larga+=Math.round(e.duration)}).observe({type:'longtask',buffered:true})});
    const g=await c.newPage();const err=[],peso={};let cortados=0;
    if(m){const cd=await c.newCDPSession(g);await cd.send('Network.enable');await cd.send('Network.emulateNetworkConditions',{offline:false,latency:150,downloadThroughput:200000,uploadThroughput:90000});await cd.send('Emulation.setCPUThrottlingRate',{rate:4})}
    g.on('pageerror',e=>err.push(String(e).slice(0,160)));g.on('response',async r=>{if(r.status()>=400)err.push(r.status()+' '+r.url().slice(0,120));try{const n=+(r.headers()['content-length']||0)||(await r.body()).length;peso[r.url().split('?')[0].replace(base,'').slice(0,110)]=n}catch{}});
    const t0=Date.now();await g.goto(base+(p.path||'/'),{waitUntil:'domcontentloaded',timeout:60000}).catch(e=>err.push(String(e).slice(0,120)));
    for(const t of [1000,2500,5000]){await g.waitForTimeout(Math.max(0,t-(Date.now()-t0)));await g.screenshot({path:`${o}/${v}-a${t}.jpg`,type:'jpeg',quality:72})}
    await g.waitForLoadState('load').catch(()=>{});await g.waitForTimeout(1200);
    const alto=await g.evaluate(()=>document.documentElement.scrollHeight);const paso=Math.round(h*.86);let i=0;
    for(let y=0;y<alto-h*.3&&i<60;y+=paso){await g.mouse.wheel(0,0).catch(()=>{});await g.evaluate(y=>window.scrollTo({top:y,behavior:'instant'}),y);await g.waitForTimeout(1100);await g.screenshot({path:`${o}/${v}-${String(i++).padStart(2,'0')}.jpg`,type:'jpeg',quality:68})}
    res[v]=await g.evaluate(()=>{const Y=scrollY,q=(s,r=document)=>[...r.querySelectorAll(s)],vis=e=>{const r=e.getBoundingClientRect(),s=getComputedStyle(e);return r.width>1&&r.height>1&&s.visibility!='hidden'&&s.display!='none'};
      return{alto:document.documentElement.scrollHeight,ancho:document.documentElement.scrollWidth,perf:window.__p,secciones:q('main>*,body>section,body>footer,main section,footer').filter(vis).map(e=>{const r=e.getBoundingClientRect();return{t:e.tagName,id:e.id,c:String(e.className).slice(0,60),y:Math.round(r.top+Y),h:Math.round(r.height),palabras:e.innerText.trim().split(/\s+/).length,titulo:(e.querySelector('h1,h2,h3')||{}).innerText||''}}),
      ligas:q('a,button').filter(vis).map(e=>{const r=e.getBoundingClientRect();return[Math.round(r.top+Y),Math.round(r.width)+'x'+Math.round(r.height),e.innerText.trim().replace(/\s+/g,' ').slice(0,50)||e.getAttribute('aria-label')||'',e.getAttribute('href')||'']})}});
    const pl=Object.entries(peso).sort((a,b)=>b[1]-a[1]);res[v].kb=Math.round(pl.reduce((a,x)=>a+x[1],0)/1024);res[v].archivos=pl.length;res[v].pesados=pl.slice(0,18).map(x=>Math.round(x[1]/1024)+' KB '+x[0]);res[v].err=err.slice(0,12);await c.close()}
  fs.writeFileSync(`${o}/medida.json`,JSON.stringify(res,null,1));s.close()}
await b.close();
