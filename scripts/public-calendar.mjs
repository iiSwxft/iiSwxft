// Aggregate only the public contribution calendar. Refuse incomplete markup.
export async function getCalendar(user) {
  const response = await fetch('https://github.com/users/'+user+'/contributions', {
    headers:{'accept-language':'en-US','user-agent':'Kaizen-Profile/1.0'}, signal: AbortSignal.timeout(20000)
  });
  if (!response.ok) throw Error('Calendar HTTP '+response.status);
  const html=await response.text();
  const dates=new Map();
  const attr=(tag, name)=>tag.match(new RegExp(' '+name+'="([^"]+)"'))?.[1];
  for(const [tag] of html.matchAll(/<td [^>]*data-date="[^"]+"[^>]*>/g)){
    dates.set(attr(tag,'id'),attr(tag,'data-date'));
  }
  const days=[];
  for(const [tag,amount] of html.matchAll(/<tool-tip [^>]+>\s*(No|[\d,]+) contributions? on /g)){
    const date=dates.get(attr(tag,'for'));
    if(date) days.push({date, contributionCount: amount==='No'?0:Number(amount.replaceAll(',',''))});
  }
  days.sort((a,b)=>a.date.localeCompare(b.date));
  const totalContributions=days.reduce((sum,d)=>sum+d.contributionCount,0);
  const displayed=html.match(/([\d,]+)\s+contributions?\s+in the last year/i);
  if (!displayed || totalContributions!==Number(displayed[1].replaceAll(',','')) ||
      days.length<365 || days.length>372 || days.length!==dates.size ||
      days.some((d,i)=>!/^\d{4}-\d\d-\d\d$/.test(d.date) || (i && Date.parse(d.date)-Date.parse(days[i-1].date)!==86400000)))
    throw Error('Public calendar validation failed');
  const weeks=[];
  for (const day of days){
    if(!weeks.length || new Date(day.date).getUTCDay()===0) weeks.push({contributionDays:[]});
    weeks.at(-1).contributionDays.push(day);
  }
  return {totalContributions,weeks};
}

export function yearToDate(calendar, now = new Date()) {
  const today = now.toISOString().slice(0,10);
  const year = today.slice(0,4);
  const first = year + '-01-01';
  const weeks = calendar.weeks.map(({contributionDays}) => ({
    contributionDays: contributionDays.filter(d => d.date >= first && d.date <= today)
  })).filter(w => w.contributionDays.length);
  const days = weeks.flatMap(w => w.contributionDays);
  if (days[0]?.date !== first || days.some((d,i) =>
    Date.parse(d.date) !== Date.parse(first) + i * 86400000 ||
    !Number.isSafeInteger(d.contributionCount) || d.contributionCount < 0))
    throw Error('Missing or invalid year-to-date data');
  return {year,weeks,totalContributions:days.reduce((sum,d)=>sum+d.contributionCount,0)};
}
