/** Generación estática, sin dependencias. Uso: node scripts/build-productos.mjs */
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
const root = fileURLToPath(new URL('../', import.meta.url));
const data = JSON.parse(readFileSync(path.join(root, 'data/productos.json'), 'utf8'));
const { products, copy: c } = data;
const file = path.join(root, 'index.html');
const esc = value => String(value).replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll("'", '&#39;');
const attrs = text => `data-es="${esc(text.es)}" data-en="${esc(text.en)}"`;
const txt = (text, tag = 'span', extra = '') => `<${tag} ${extra} ${attrs(text)}>${esc(text.es)}</${tag}>`;
const attr = (name, text) => `${name}="${esc(text.es)}" data-es-attr-${name}="${esc(text.es)}" data-en-attr-${name}="${esc(text.en)}"`;
const template = (text, values) => Object.fromEntries(['es', 'en'].map(lang => [lang, text[lang].replace(/\{(\w+)\}/g, (_, key) => values[key][lang])]));
const icon = '<svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M4 12 12 4M4 4h8v8" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const img = im => `<img src="${esc(im.src)}" width="${im.width}" height="${im.height}" loading="lazy" decoding="async" data-i18n ${attr('alt', im.alt)}>`;
const link = (p, cls, label = p.cta) => `<a class="${cls}" target="_blank" rel="noopener noreferrer" data-i18n ${attr('href', p.url)} ${attr('aria-label', template(c.openLabel, { cta: label, name: p.name }))}>${txt(label)}${icon}</a>`;
function card(p) {
 const community = p.group === 'community';
 const owner = p.owner && p.status !== 'empresa' ? txt(template(c.owner,{owner:{es:p.owner,en:p.owner}}),'span','class="pr-owner"') : '';
 return `<article class="pr-card${community ? ' pr-card--community' : ''}" data-product="${esc(p.id)}" data-topic="${esc(p.topic)}" data-status="${esc(p.status)}"${p.owner ? ` data-owner="${esc(p.owner)}"` : ''} aria-labelledby="pr-${esc(p.id)}">
  <div class="pr-media${p.image.fit === 'contain' ? ' pr-media--contain' : ''}">${img(p.image)}</div>
  <div class="pr-card-body">
   <div class="pr-meta">${txt(p.label,'span',`class="pr-badge pr-badge--${esc(p.status)}"`)}${community ? '' : txt(data.topics[p.topic],'span','class="pr-topic"')}</div>
   ${txt(p.name,'h4',`id="pr-${esc(p.id)}" class="pr-card-title"`)}
   ${txt(p.description,'p','class="pr-description"')}${owner}
   ${link(p,'pr-link')}
  </div>
 </article>`;
}
const cards = group => products.filter(p => p.group === group).map(card).join('\n');
function group(key) {
 const g = data.groups[key];
 return `<section class="pr-group" data-product-group aria-labelledby="pr-group-${key}">
  <header class="pr-section-head"><div>${txt(g.title,'h3',`id="pr-group-${key}"`)}${txt(g.description,'p')}</div></header>
  <div class="pr-grid pr-grid--${key}">${cards(key)}</div>
 </section>`;
}
function topicGroup(key) {
 return `<section class="pr-subgroup" data-product-group aria-labelledby="pr-topic-${key}">${txt(data.topics[key],'h3',`class="pr-topic-heading" id="pr-topic-${key}"`)}<div class="pr-grid pr-grid--projects">${cards(key)}</div></section>`;
}
const cc = products.find(p => p.id === 'cheatcode1k');
const filterGroup = (name, labels) => `<fieldset class="pr-filter-group"><legend ${attrs(name === 'topic' ? c.topicLabel : c.stateLabel)}>${esc((name === 'topic' ? c.topicLabel : c.stateLabel).es)}</legend><span class="pr-filter-title" aria-hidden="true" ${attrs(name === 'topic' ? c.topic : c.state)}>${esc((name === 'topic' ? c.topic : c.state).es)}</span>${Object.entries({all:c.all,...labels}).map(([key,text])=>txt(text,'button',`type="button" class="pr-filter" data-filter-${name}="${key}" aria-pressed="${key === 'all'}" aria-controls="pr-results"`)).join('')}</fieldset>`;
const count = template(c.count,{n:{es:String(products.length),en:String(products.length)}});
const section = `<section id="ecosystem" class="chapter ecosystem" data-theme="papel" data-liquid-obstacle data-chapter data-sc-act="flow" aria-labelledby="pr-heading">
 <div class="pr-sheet">
  <header class="pr-intro"><div class="pr-intro-copy">${txt(c.title,'h2','id="pr-heading"')}${txt(c.intro,'p','class="pr-intro-description"')}${link(cc,'pr-link pr-shortcut',c.cheatcode)}</div></header>
  <div class="pr-controls" data-filters hidden data-i18n ${attr('aria-label',c.filtersLabel)}>
   <div class="pr-filters">${filterGroup('topic',data.topics)}${filterGroup('status',data.states)}</div>
   <dl class="pr-legend" data-i18n ${attr('aria-label',c.legend)}>${['disponible','desarrollo','empresa'].map((key,i)=>`<div>${txt(data.states[key],'dt',`class="pr-badge pr-badge--${key}"`)}${txt([c.availableHelp,c.devHelp,c.companyHelp][i],'dd')}</div>`).join('')}</dl>
  </div>
  <div class="pr-results-info" data-filters hidden>${txt(count,'p',`class="pr-count" role="status" aria-live="polite" aria-atomic="true" data-count-es-one="${esc(c.countOne.es)}" data-count-en-one="${esc(c.countOne.en)}"`)}</div>
  <div id="pr-results">${group('featured')}
   <div class="pr-more" data-product-group><header class="pr-section-head"><div>${txt(c.moreTitle,'h3')}${txt(c.moreDesc,'p')}</div></header>${topicGroup('videojuegos')}<div class="pr-pair">${topicGroup('negocios')}${topicGroup('ia')}</div></div>
   ${group('lab')}${group('community')}
  </div>
  <div class="pr-empty" hidden>${txt(c.empty,'p')}${txt(c.reset,'button','type="button" class="pr-primary" data-reset-filters')}</div>
 </div>
</section>`;
const begin = '<!-- PRODUCTOS:START -->', end = '<!-- PRODUCTOS:END -->';
let html = readFileSync(file, 'utf8');
if (!html.includes(begin)) throw new Error('Faltan marcadores PRODUCTOS en index.html');
if (products.length !== 29 || new Set(products.map(p => p.id)).size !== 29 || new Set(products.map(p => p.url.es)).size !== 29) throw new Error('Se requieren exactamente 29 proyectos y ligas únicas');
for (const p of products) {
 if (!data.topics[p.topic] || !data.states[p.status] || !p.image.alt.es || !p.image.alt.en || !p.image.source || !p.image.origin || !['cover','contain'].includes(p.image.fit) || !(p.image.width > 0 && p.image.height > 0)) throw new Error(`Datos incompletos: ${p.id}`);
 for(const lang of ['es','en']) if(new URL(p.url[lang]).protocol !== 'https:' && p.id !== 'komunidad') throw new Error(`Liga inválida: ${p.id}`);
 readFileSync(path.join(root,p.image.src));
}
const startIndex=html.indexOf(begin),endIndex=html.indexOf(end,startIndex);
if(endIndex<0) throw new Error('Falta PRODUCTOS:END');
html=html.slice(0,startIndex)+begin+'\n'+section+'\n'+html.slice(endIndex);
const navBegin='<!-- PRODUCTOS:NAV:START -->',navEnd='<!-- PRODUCTOS:NAV:END -->';
const navEntry=`<a class="hud__subitem" target="_blank" rel="noopener" data-i18n ${attr('href',cc.url)}>${txt(cc.name,'span','class="hud__subt"')}${txt(cc.description,'span','class="hud__subd"')}</a>`;
const ns=html.indexOf(navBegin),ne=html.indexOf(navEnd,ns);
if(ns<0||ne<0)throw new Error('Faltan marcadores del menú');
html=html.slice(0,ns)+navBegin+navEntry+html.slice(ne);
writeFileSync(file,html);
console.log(`Productos: ${products.length}; ES/EN; index.html actualizado.`);
