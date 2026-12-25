import {chromium} from './pw/node_modules/playwright-core/index.mjs';
const r=(n,f)=>Array.from({length:n},(_,i)=>`<g transform="rotate(${i*360/n})">${f(i)}</g>`).join('');
const svg=`<svg xmlns="http://www.w3.org/2000/svg" width="640" height="640" viewBox="-160 -160 320 320"><defs>
<linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff3c4"/><stop offset=".35" stop-color="#d9b65c"/><stop offset=".7" stop-color="#8d671f"/><stop offset="1" stop-color="#efd48a"/></linearGradient>
<radialGradient id="s" cx=".32" cy=".25" r=".95"><stop offset="0" stop-color="#fff" stop-opacity=".5"/><stop offset=".35" stop-color="#fff" stop-opacity=".08"/><stop offset="1" stop-color="#200" stop-opacity=".38"/></radialGradient></defs>
${r(24,()=>`<circle cy="-140" r="17" fill="url(#g)"/>`)}<circle r="143" fill="url(#g)"/><circle r="132" fill="#c4122f"/>
${r(24,i=>`<path d="M-15 -130 0 -104 15 -130Z" fill="${i%2?'#ffc61a':'#00a19a'}"/><circle cy="-121" r="3.4" fill="#fff"/>`)}
<circle r="103" fill="#0b3b8c"/><circle r="103" fill="none" stroke="#ffc61a" stroke-width="4"/>
${r(12,i=>`<path d="M0 -44C-25 -60 -22 -88 0 -99 22 -88 25 -60 0 -44Z" fill="${i%2?'#ff7a1a':'#f0288a'}" stroke="#fff" stroke-width="2.4"/><path d="M0 -56C-10 -66 -9 -80 0 -88 9 -80 10 -66 0 -56Z" fill="${i%2?'#ffd93b':'#ffb3d6'}"/><circle cy="-68" r="3" fill="#0b3b8c"/>`)}
${r(12,()=>`<g transform="rotate(15)"><path d="M0 -76 5 -91 0 -99 -5 -91Z" fill="#2fc46b"/></g>`)}
<circle r="47" fill="#ffc61a" stroke="#fff" stroke-width="3"/>${r(16,()=>`<path d="M-7 -30 0 -45 7 -30Z" fill="#c4122f"/>`)}<circle r="29" fill="#0a7d3f" stroke="#fff" stroke-width="3"/>
<g transform="translate(-14.5 -15) scale(1.24)" fill="#fff"><path d="M14.6 20.6A9.6 9.6 0 1 1 11.2 2.3a8 8 0 1 0 9.9 11.6 9.6 9.6 0 0 1-6.5 6.7Z"/><path d="m17.3 3.4 1 2.5 2.7.2-2.1 1.7.7 2.6-2.3-1.4-2.3 1.4.7-2.6-2.1-1.7 2.7-.2Z"/></g>
<circle r="143" fill="url(#s)"/><path d="M-112 -72A134 134 0 0 1 -28 -131" fill="none" stroke="#fff" stroke-opacity=".6" stroke-width="7" stroke-linecap="round"/></svg>`;
const b=await chromium.launch({channel:'chrome'});const p=await b.newPage({viewport:{width:640,height:640}});await p.setContent(`<style>body{margin:0}</style>${svg}`);await p.screenshot({path:'nc/truck.png',omitBackground:true});await b.close();
