// Renders each colour layer of a charm/item on its own, so shading can be smoothed without softening edges.
import {readFileSync,writeFileSync,mkdirSync} from 'fs';import {chromium} from 'playwright-core';
const D=process.argv[2],O=process.argv[3];mkdirSync(O,{recursive:true});
const b=await chromium.launch({channel:'chrome'});const p=await b.newPage({viewport:{width:320,height:320},deviceScaleFactor:3});
for(const n of ['star','heart','flower','bolt','bear','x','i-laptop','i-bottle','i-book','i-headphones','i-phone','i-snacks','i-lipstick','i-hoodie']){
 const h=readFileSync(`${D}/${n}.html`,'utf8').replace(/width="\d+" height="\d+" viewBox="[^"]*"/,'width="320" height="320" viewBox="-32 -32 320 320"');await p.setContent(h);
 const k=await p.evaluate(()=>[...document.querySelector('svg').children].filter(e=>e.tagName!='defs').length);
 for(let i=0;i<k;i++){const flat=await p.evaluate(i=>{const e=[...document.querySelector('svg').children].filter(e=>e.tagName!='defs');e.forEach((x,j)=>x.style.display=j==i?'':'none');return !e[i].hasAttribute('filter')},i);await p.screenshot({path:`${O}/${n}__${String(i).padStart(2,'0')}${flat?'f':''}.png`,omitBackground:true})}
}await b.close();
