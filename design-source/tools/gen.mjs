import {writeFileSync} from 'fs';
const C={lime:'#c8f01e',choc:'#5b2f1e',milk:'#f4efe6'};
const star=(()=>{let p='';for(let i=0;i<10;i++){const r=i%2?46:92,a=-Math.PI/2+i*Math.PI/5;p+=(i?'L':'M')+(128+r*Math.cos(a)).toFixed(1)+' '+(138+r*Math.sin(a)).toFixed(1)}return p+'Z'})();
const flower=[...Array(6)].map((_,i)=>{const a=i*Math.PI/3;return `<circle cx="${(128+48*Math.cos(a)).toFixed(1)}" cy="${(136+48*Math.sin(a)).toFixed(1)}" r="36"/>`}).join('');
const A={
 star:[C.lime,`<path d="${star}" stroke-width="26" stroke-linejoin="round" stroke="${C.lime}"/>`],
 heart:[C.choc,`<path stroke="${C.choc}" stroke-width="14" stroke-linejoin="round" d="M128 222C70 182 40 148 40 110a44 44 0 0 1 88-14 44 44 0 0 1 88 14c0 38-30 72-88 112Z"/>`],
 flower:[C.milk,flower+`<circle cx="128" cy="136" r="40"/>`,C.lime,`<circle cx="128" cy="136" r="27"/>`],
 bolt:[C.lime,`<path stroke="${C.lime}" stroke-width="20" stroke-linejoin="round" d="M150 42 66 152h50l-14 80 88-114h-52Z"/>`],
 bear:[C.choc,`<circle cx="70" cy="80" r="32"/><circle cx="186" cy="80" r="32"/><ellipse cx="128" cy="140" rx="86" ry="80"/>`,C.milk,`<ellipse cx="128" cy="168" rx="36" ry="27"/>`,`<circle cx="94" cy="128" r="9" fill="#150906"/><circle cx="162" cy="128" r="9" fill="#150906"/><ellipse cx="128" cy="157" rx="12" ry="8" fill="#150906"/><path d="M128 163v10m-12 5q12 9 24 0" stroke="#150906" stroke-width="4" fill="none" stroke-linecap="round"/>`],
 x:[C.milk,`<path stroke="${C.milk}" stroke-width="50" stroke-linecap="round" d="M78 88 178 188M178 88 78 188"/>`],
};
const f=`<filter id="p" filterUnits="userSpaceOnUse" x="-60" y="-60" width="380" height="380" color-interpolation-filters="sRGB"><feGaussianBlur in="SourceAlpha" stdDeviation="13" result="b"/><feDiffuseLighting in="b" surfaceScale="16" diffuseConstant="1.12" lighting-color="#fff" result="d"><feDistantLight azimuth="235" elevation="52"/></feDiffuseLighting><feComposite in="SourceGraphic" in2="d" operator="arithmetic" k1="0.95" k2="0.16" result="l"/><feSpecularLighting in="b" surfaceScale="13" specularConstant="1.05" specularExponent="38" lighting-color="#fff" result="s"><feDistantLight azimuth="235" elevation="56"/></feSpecularLighting><feComposite in="s" in2="SourceAlpha" operator="in" result="s2"/><feMerge result="m"><feMergeNode in="l"/><feMergeNode in="s2"/></feMerge><feComposite in="m" in2="SourceAlpha" operator="in"/></filter>`;
for(const[n,[c,a,c2,b,x]]of Object.entries(A))writeFileSync(n+'.html',`<body style="margin:0;background:transparent"><svg xmlns="http://www.w3.org/2000/svg" width="640" height="640" viewBox="-32 -32 320 320"><defs>${f}</defs><g fill="${c}" filter="url(#p)">${a}</g>${c2?`<g fill="${c2}" filter="url(#p)">${b}</g>`:''}${x||''}</svg>`);
