import {chromium} from 'playwright';import http from 'http';import fs from 'fs';import path from 'path';
const T={'.html':'text/html; charset=utf-8','.css':'text/css','.js':'text/javascript','.mjs':'text/javascript','.svg':'image/svg+xml','.webp':'image/webp','.png':'image/png','.jpg':'image/jpeg','.woff2':'font/woff2','.json':'application/json'};
const pags=JSON.parse(fs.readFileSync('paginas.json'));fs.mkdirSync('out',{recursive:true});
const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-webgl','--ignore-gpu-blocklist']});const res={};
for(const p of pags){
  const root=path.resolve('lote',p.dir||'');
  const s=http.createServer((q,r)=>{let f=path.join(root,decodeURIComponent(q.url.split('?')[0]));if(!f.startsWith(root)){r.writeHead(403);return r.end()}
    if(fs.existsSync(f)&&fs.statSync(f).isDirectory())f=path.join(f,'index.html');
    if(!fs.existsSync(f)){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':T[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(r)});
  await new Promise(k=>s.listen(0,k));const base=p.url||'http://localhost:'+s.address().port;res[p.id]={};
  for(const [v,w,h,m] of [['d',p.dw||1920,p.dw?860:1080,false],['m',p.cel||390,844,true]]){
    const c=await b.newContext({viewport:{width:w,height:h},isMobile:m,hasTouch:m,deviceScaleFactor:1,locale:'es-MX',reducedMotion:p.quieto?'reduce':'no-preference'});
    if(p.ls)await c.addInitScript(o=>{for(const k in o)localStorage.setItem(k,o[k])},p.ls);const g=await c.newPage();const err=[];g.on('pageerror',e=>err.push(String(e).slice(0,160)));g.on('response',r=>{if(r.status()>=400&&r.url().startsWith(base))err.push(r.status()+' '+r.url().replace(base,''))});
    if(!p.url)await g.route('**/*',r=>/localhost|fonts\.g(oogleapis|static)\.com|cdn\.jsdelivr\.net|unpkg\.com|cdnjs\.cloudflare\.com|^data:|^blob:/.test(r.request().url())?r.continue():r.abort());
    await g.goto(base+(p.path||'/'),{waitUntil:'load',timeout:30000}).catch(e=>err.push(String(e).slice(0,120)));
    await g.waitForTimeout(p.espera||1800);for(const q of (v=='d'?p.abred:p.abrem)||[]){await g.click(q,{timeout:4000}).catch(e=>err.push('clic '+q+' '+String(e).slice(0,80)));await g.waitForTimeout(500)}await g.screenshot({path:`out/${p.id}-${v}.png`});
    const txt=await g.evaluate(()=>({titulo:document.title,lang:document.documentElement.lang,texto:document.body.innerText.replace(/\s+/g,' ').slice(0,1500)}));const med=await g.evaluate(()=>{const W=document.documentElement.clientWidth,vis=e=>{const s=getComputedStyle(e),r=e.getBoundingClientRect();return s.visibility!='hidden'&&s.display!='none'&&+s.opacity>.05&&r.width>1&&r.height>1};
      const lum=c=>{const a=c.map(x=>{x/=255;return x<=.03928?x/12.92:((x+.055)/1.055)**2.4});return .2126*a[0]+.7152*a[1]+.0722*a[2]};
      const rgb=s=>{const m=(s.match(/[\d.]+/g)||[]).map(Number);return m.length>3&&m[3]<.95?null:m.slice(0,3)};
      const fondo=e=>{for(;e;e=e.parentElement){const s=getComputedStyle(e);if(s.backgroundImage!='none')return null;const m=(s.backgroundColor.match(/[\d.]+/g)||[]).map(Number);if(m.length==3||m[3]>.95)return m.slice(0,3);if(m[3]>0)return null}return[255,255,255]};
      const des=[],chico=[],con=[],toque=[];const fam={};
      for(const e of document.body.querySelectorAll('*')){if(!vis(e))continue;const r=e.getBoundingClientRect(),s=getComputedStyle(e);
        if(r.right>W+2&&s.position!='fixed'&&des.length<8)des.push(e.tagName+'.'+String(e.className.baseVal??e.className).slice(0,40)+' '+Math.round(r.right));
        const t=[...e.childNodes].filter(n=>n.nodeType==3).map(n=>n.textContent.trim()).join('');if(t){const f=parseFloat(s.fontSize);fam[s.fontFamily.split(',')[0]]=(fam[s.fontFamily.split(',')[0]]||0)+t.length;
          if(f<12)chico.push(f+' '+t.slice(0,30));const a=rgb(s.color),z=fondo(e);if(a&&a.length==3&&z){const x=lum(a),y=lum(z),k=(Math.max(x,y)+.05)/(Math.min(x,y)+.05);if(k<(f>=24?3:4.5))con.push(k.toFixed(1)+' '+t.slice(0,30))}}
        if(/^(A|BUTTON)$/.test(e.tagName)&&r.height<24)toque.push(Math.round(r.height)+' '+e.textContent.trim().slice(0,24))}
      return{ancho:document.documentElement.scrollWidth,W,alto:document.documentElement.scrollHeight,des,chico:chico.length,chicoEj:chico.slice(0,5),contraste:con.length,conEj:con.slice(0,6),toque:toque.length,fam,h1:document.querySelectorAll('h1').length}});
    await g.evaluate(async()=>{for(let y=0;y<Math.min(document.documentElement.scrollHeight,16000);y+=500){scrollTo(0,y);await new Promise(r=>setTimeout(r,60))}scrollTo(0,0)});await g.waitForTimeout(400);
    await g.screenshot({path:`out/${p.id}-${v}-toda.png`,fullPage:true,clip:{x:0,y:0,width:w,height:Math.min(med.alto,9000)}}).catch(e=>err.push('toda '+String(e).slice(0,100)));
    res[p.id][v]={...txt,...med,err:err.slice(0,8)};await c.close();
  }s.close();
}
await b.close();fs.writeFileSync('out/medida.json',JSON.stringify(res,null,1));
