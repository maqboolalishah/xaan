import {readFileSync,writeFileSync} from 'fs';
const f=readFileSync('gen.mjs','utf8').match(/const f=`([\s\S]*?)`;/)[1];
const L='#c8f01e',C='#5b2f1e',M='#f4efe6',T='#a9633f',D='#2a1610';
const g=(c,a)=>`<g fill="${c}" filter="url(#p)">${a}</g>`, r=(x,y,w,h,q)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${q}"/>`;
const A={
 laptop:g(C,r(34,44,188,132,18))+g(M,r(50,58,156,102,8))+g(T,r(14,172,228,32,16)),
 bottle:g(L,r(82,74,92,168,34))+g(C,r(96,22,64,50,16))+g(M,r(82,136,92,44,4)),
 book:g(L,r(48,28,160,204,16))+g(C,r(48,28,38,204,14))+g(M,r(108,64,76,40,10)),
 headphones:`<g filter="url(#p)"><path d="M48 162V130a80 80 0 0 1 160 0V162" fill="none" stroke="${M}" stroke-width="26" stroke-linecap="round"/></g>`+g(C,r(24,136,56,92,26)+r(176,136,56,92,26)),
 phone:g(D,r(74,20,108,216,26))+g(L,r(86,34,84,176,14))+g(M,`<circle cx="128" cy="222" r="7"/>`),
 snacks:g(T,`<path d="M58 42q70-16 140 0l-8 24q12 70 0 128l8 24q-70 16-140 0l8-24q-12-58 0-128Z"/>`)+g(L,`<circle cx="128" cy="130" r="38"/>`)+g(M,r(66,58,124,12,6)),
 lipstick:g(C,r(84,138,88,100,16))+g(M,r(94,104,68,42,8))+g(T,`<path d="M102 108V52q0-22 52-34v90Z"/>`),
 hoodie:g(M,`<path d="M86 48q42 34 84 0l40 26 26 92-34 12-14-40v90H68v-90l-14 40-34-12 26-92Z"/>`)+g(C,`<path d="M92 46q36-34 72 0-8 40-36 40t-36-40Z"/>`)+g(L,r(92,160,72,42,14)),
};
for(const[n,b]of Object.entries(A))writeFileSync('i-'+n+'.html',`<body style="margin:0;background:transparent"><svg xmlns="http://www.w3.org/2000/svg" width="512" height="512" viewBox="-32 -32 320 320"><defs>${f}</defs>${b}</svg>`);
