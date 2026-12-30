import {execFileSync} from 'node:child_process';
import {writeFileSync} from 'node:fs';
import {renderTrain} from './night-run.mjs';

const query = `query {
  user(login: "iiSwxft") {
    contributionsCollection {
      contributionCalendar {
        totalContributions
        weeks { contributionDays { date contributionCount } }
      }
    }
  }
}`;
const {data} = JSON.parse(execFileSync('gh', ['api','graphql','-f','query=' + query], {encoding:'utf8'}));
const {totalContributions, weeks} = data.user.contributionsCollection.contributionCalendar;
const days = weeks.flatMap(w => w.contributionDays);
if (days.length < 360 || !Number.isSafeInteger(totalContributions)) throw Error('Incomplete calendar');
renderTrain(weeks);
const active = days.filter(day => day.contributionCount > 0).length;
const sums = weeks.slice(-16).map(w => w.contributionDays.reduce((n,d) => n+d.contributionCount,0));
const peak = Math.max(1,...sums);
const month = date => new Date(date).toLocaleDateString('en-US',{month:'short',day:'numeric',timeZone:'UTC'}).toUpperCase();
const format = n => n.toLocaleString('en-US');
const bars = sums.map((n,i) => {
  const x = 452 + i*24;
  const count = Math.ceil(n/peak*10);
  const pixels = Array.from({length:10},(_,j) => {
    const fill = j >= count ? '#182954' : (j === count-1 ? '#73f6ff' : j < 3 ? '#2862dd' : '#2ea6f7');
    return `<rect x="${x}" y="${119-j*8}" width="17" height="6" fill="${fill}"/>`;
  });
  return `<g><title>Week of ${weeks.at(i-16).contributionDays[0].date} · ${n}</title>${pixels.join('')}</g>`;
});
const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 864 156" width="864" height="156" role="img">
<title>${totalContributions} contributions on ${active} days over the past year</title>
<rect width="864" height="156" rx="9" fill="#081536"/>
<g font-family="Consolas,monospace" font-size="15" font-weight="bold" fill="#74edff" letter-spacing="1">
<path fill="#74edff" d="M34 16h4v6h6v4h-6v6h-4v-6h-6v-4h6z"/>
<text x="55" y="30">PAST YEAR</text>
<text x="452" y="30">WEEKLY ACTIVITY</text>
<text x="831" y="30" text-anchor="end" fill="#afc5eb" font-size="13">${month(weeks.at(-16).contributionDays[0].date)} – ${month(days.at(-1).date)}</text>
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
