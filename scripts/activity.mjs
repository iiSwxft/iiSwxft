import {writeFileSync} from 'node:fs';
import {renderTrain} from './night-run.mjs';
import {getCalendar,yearToDate} from './public-calendar.mjs';

const {year,weeks,totalContributions}=yearToDate(await getCalendar('iiSwxft'));
const days = weeks.flatMap(w => w.contributionDays);
renderTrain(weeks);
const active = days.filter(day => day.contributionCount > 0).length;
const sums = weeks.map(w => w.contributionDays.reduce((n,d) => n+d.contributionCount,0));
const peak = Math.max(1,...sums);
const month = date => new Date(date).toLocaleDateString('en-US',{month:'short',day:'numeric',timeZone:'UTC'}).toUpperCase();
const format = n => n.toLocaleString('en-US');
const bars = sums.map((n,i) => {
  const step = 380 / Math.max(16,sums.length);
  const x = (452 + i*step).toFixed(2);
  const count = Math.ceil(n/peak*10);
  const pixels = Array.from({length:10},(_,j) => {
    const fill = j >= count ? '#182954' : (j === count-1 ? '#73f6ff' : j < 3 ? '#2862dd' : '#2ea6f7');
    return `<rect x="${x}" y="${119-j*8}" width="${(step*0.76).toFixed(2)}" height="6" fill="${fill}"/>`;
  });
  return `<g><title>Week of ${weeks[i].contributionDays[0].date} · ${n}</title>${pixels.join('')}</g>`;
});
const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 864 156" width="864" height="156" role="img">
<title>${totalContributions} contributions on ${active} days in ${year} so far</title>
<rect width="864" height="156" rx="9" fill="#081536"/>
<g font-family="Consolas,monospace" font-size="15" font-weight="bold" fill="#74edff" letter-spacing="1">
<path fill="#74edff" d="M34 16h4v6h6v4h-6v6h-4v-6h-6v-4h6z"/>
<text x="55" y="30">${year} · YEAR TO DATE</text>
<text x="452" y="30">WEEKLY ACTIVITY</text>
<text x="831" y="30" text-anchor="end" fill="#afc5eb" font-size="13">${month(days[0].date)} – ${month(days.at(-1).date)}</text>
</g>
<path stroke="#24396b" d="M416 24V132"/>
<g font-family="Arial,sans-serif" font-size="47" font-weight="bold" fill="#f4f9ff">
<text x="28" y="91">${format(totalContributions)}</text>
<text x="234" y="91">${active}</text>
</g>
<g font-family="Arial,sans-serif" font-size="18" fill="#b9cdef">
<text x="30" y="122">Contributions</text>
<text x="236" y="122">Active days</text>
</g>
${bars.join('\n')}
</svg>\n`;
writeFileSync(new URL('../assets/activity.svg', import.meta.url),svg);
console.log('Rendered',days.length,'days and',sums.length,'weeks');
