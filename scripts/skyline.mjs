import {readFileSync, writeFileSync} from 'node:fs';
const asset=name=>new URL('../assets/'+name,import.meta.url);
const png=readFileSync(asset('kaizen.png')).toString('base64');
let seed=42;
const roll=n=>Math.floor((seed=seed*16807%2147483647)/2147483647*n);
const repeat=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('\n');
const stars=repeat(66,i=>{
  const x=roll(2150), y=12+roll(x<1090?210:280);
  if(x>1500&&x<1950)return '';
  return `<g transform="translate(${x} ${y}) scale(${i%8===0?2:1})"><path class="star" style="animation-delay:-${roll(60)/10}s;animation-duration:${3+roll(4)}s" fill="${i%2?'#92eaff':'#eefcff'}" d="M-2 -9H2V-2H9V2H2V9H-2V2H-9V-2H-2Z"/></g>`;
});
const beam=(x,y,t,d)=>`<g transform="translate(${x} ${y}) rotate(-24)"><g class="meteor" style="animation-delay:${t}s;animation-duration:${d}s"><rect width="315" height="5" fill="url(#tail)"/><rect width="11" height="11" y="-3" fill="white"/></g></g>`;
const lights=repeat(80,i=>{
 const x=roll(2070)+40,y=533+roll(176);
 if((x>1660&&x<1840)||(x>1850&&y>507))return '';
 return `<rect x="${x}" y="${y}" width="6" height="5" fill="${i%3?'#aafaff':'#ffbb93'}" class="light" style="animation-delay:-${roll(120)/10}s"/>`;
});
const lines=['Windows apps and audio tools','Browser extensions for games','MCP servers for everyday tools'];
const texts=lines.map((line,i)=>`<g class="line item${i}"><text x="1086" y="827" text-anchor="middle" font-family="Consolas,monospace" font-weight="bold" font-size="53" fill="#d5faff">${line}</text><rect class="cursor" x="${1104+line.length*15.96}" y="786" width="20" height="47" fill="#61eaff"/></g>`).join('');
const svg=`<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="2172" height="880" viewBox="0 0 2172 880" role="img">
<title>Kaizen · Windows apps, browser extensions and MCP servers</title>
<defs>
<linearGradient id="tail"><stop stop-color="#bcffff"/><stop offset="1" stop-color="#36a1ff" stop-opacity="0"/></linearGradient>
<linearGradient id="rail"><stop stop-color="#193571"/><stop offset="1" stop-color="#58eaff"/></linearGradient>
<radialGradient id="glow"><stop stop-color="#fff"/><stop offset=".18" stop-color="#ff507b"/><stop offset="1" stop-color="#ee1b49" stop-opacity="0"/></radialGradient>
<clipPath id="frame"><rect width="2172" height="880" rx="30"/></clipPath>
</defs>
<style>
.star{animation:pulse 4s ease-in-out infinite;transform-box:fill-box;transform-origin:center}
.light{animation:windows 12s steps(1) infinite}
.meteor{opacity:0;animation:fly 10s linear infinite}
.beacon{animation:pulse 2.6s ease-in-out infinite;transform-origin:1732px 50px}
.line{opacity:0;animation:show 12s ease-in-out infinite}
.item1{animation-delay:-8s}.item2{animation-delay:-4s}
.cursor{animation:blink 1.2s steps(2) infinite}
@keyframes pulse{0%,100%{opacity:.12;transform:scale(.4)}50%{opacity:1;transform:scale(1.2)}}
@keyframes windows{0%,33%,77%,100%{opacity:0}34%,54%{opacity:.88}55%,76%{opacity:.45}}
@keyframes fly{0%{transform:translateX(270px);opacity:0}3%{opacity:1}11%{opacity:0;transform:translateX(-300px)}100%{opacity:0;transform:translateX(-300px)}}
@keyframes show{0%,27%{opacity:1;transform:translateY(0)}31%,95%{opacity:0;transform:translateY(-16px)}96%{opacity:0;transform:translateY(16px)}100%{opacity:1;transform:translateY(0)}}
@keyframes blink{50%{opacity:.1}}
@media(prefers-reduced-motion:reduce){*{animation:none!important}.item0{opacity:1}.light{opacity:0}}
</style>
<g clip-path="url(#frame)">
<rect width="2172" height="880" fill="#071536"/>
<image width="2172" height="724" xlink:href="data:image/png;base64,${png}"/>
${stars}${lights}${beam(1250,140,-.25,9)}${beam(432,95,-6,10)}${beam(930,75,-3,14)}
<circle class="beacon" fill="url(#glow)" cx="1732" cy="50" r="45"/>
<path stroke="#2f579a" stroke-width="3" d="M0 724H2172"/>
<path stroke="url(#rail)" stroke-width="4" d="M48 805H445"/>
<path transform="translate(2172) scale(-1 1)" stroke="url(#rail)" stroke-width="4" d="M48 805H445"/>
<path fill="#79faff" d="M452 791l14 14-14 14-14-14zM1720 791l14 14-14 14-14-14z"/>
${texts}
</g></svg>\n`;
writeFileSync(asset('skyline.svg'),svg);
