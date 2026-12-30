import {writeFileSync} from 'node:fs';
export function renderTrain(weeks) {
 const rows=weeks;
 const colors=['#162850','#244fa8','#187fdf','#3fbfee','#88fff2'];
 const cells=rows.map(({contributionDays:days},i)=>{
   const x=11+i*(weeks.length>53?15.6:16);
   return days.map(({date,contributionCount:n})=>{
    const y=12+new Date(date).getUTCDay()*16;
    const level=n===0?0:n<=2?1:n<=4?2:n<=7?3:4;
    return `<rect x="${x}" y="${y}" width="13" height="13" rx="2" fill="${colors[level]}"><title>${date} · ${n}</title></rect>`;
   }).join('');
 }).join('\n');
 const cars=Array.from({length:4},(_,i)=>`<g transform="translate(${i*76} 0)"><path d="M0 0H71V3H74V20H0Z" fill="#a6c7f5"/><path fill="#296ad2" d="M0 14H74V18H0Z"/><path fill="#102452" d="M0 3H74V13H0Z"/>${Array.from({length:6},(_,k)=>`<rect x="${k*12+3}" y="5" width="8" height="6" fill="${(k+i)%4?'#ffe6aa':'#4178bc'}"/>`).join('')}<path d="M5 20H17V23H5ZM55 20H67V23H55Z" fill="#506daa"/></g>`).join('');
 const svg=`<svg xmlns="http://www.w3.org/2000/svg" width="864" height="176" viewBox="0 0 864 176" role="img">
<title>Kaizen night line · ${weeks[0].contributionDays[0].date.slice(0,4)} year to date</title>
<style>.train{animation:run 15s linear infinite;transform:translate(257px,134px)}@keyframes run{from{transform:translate(-365px,134px)}to{transform:translate(890px,134px)}}@media(prefers-reduced-motion:reduce){.train{animation:none}}</style>
<defs><clipPath id="edge"><rect width="864" height="176" rx="10"/></clipPath></defs>
<g clip-path="url(#edge)">
<rect width="864" height="176" fill="#081536"/>${cells}
<path d="M0 129H864M0 158H864" stroke="#365b9f" stroke-width="2"/>
<path d="M0 163H864" stroke="#5278ae" stroke-width="5" stroke-dasharray="5 9"/>
<path d="M0 169H864" stroke="#132957" stroke-width="8"/>
<g class="train">${cars}
<path fill="#aecffe" d="M304 0H314L330 16V20H304Z"/><path fill="#122f6c" d="M304 3H315L324 12H304Z"/>
<rect x="325" y="15" width="6" height="3" fill="#fff9ab"/><path fill="#ffedaa" opacity=".18" d="M331 15L374 9V22L331 18Z"/>
<path fill="none" stroke="#98b4ea" stroke-width="2" d="M86 0L101 -5H110L119 0M241 0L256 -5H265L274 0"/>
</g></g></svg>\n`;
 writeFileSync(new URL('../assets/night-run.svg',import.meta.url),svg);
}
