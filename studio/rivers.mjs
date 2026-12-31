import {rivers} from '../engine/vietnam.js';
import {readFileSync,writeFileSync} from 'node:fs';

const tracker='https://github.com/starkfiber/MekongDriftCommunity/issues';
const rows=['# Adopt a river · Đồng hành cùng dòng sông','',
  'Chọn một tuyến và xem ai đang làm trước khi mở đề xuất. Bạn có thể cùng tham gia bằng cách bình luận. Hãy thử cả hai chiều rồi gửi ảnh hoặc bản sửa nhỏ.','',
  'Check existing work first. Join an open thread or submit a proposal for one bend between two stops. Posting the issue volunteers you for that task. Link the issue in your pull request and let the group know if you step away. Multiple people can share a river. Maintainers review each change separately.','',
  'Use the play link to scout the route. Share original observations or licensed sources. Routes are compressed and scenery is imagined. These are game sections, never navigation charts.'];
const ids=new Set();
for (const [country,label] of Object.entries({vn:'Việt Nam',kh:'Cambodia',la:'Laos',th:'Thailand'})) {
  rows.push('', '## '+label,'','Route | Start and finish | Join or propose','---|---|---');
  for (const r of rivers.filter(r=>(r.country || 'vn')===country)) {
    if (!/^[a-z]+$/.test(r.id) || ids.has(r.id)) throw Error(r.id);
    ids.add(r.id);
    const title='[Adopt] '+r.id+' • ';
    const search=tracker+'?q='+encodeURIComponent('is:issue is:open in:title "'+title.trim()+'"');
    const issue=tracker+'/new?title='+encodeURIComponent(title)+'&body='+encodeURIComponent('River / Tuyến: '+r.en+' ('+r.id+')\nNearby stops / Hai bến: \nOne change / Đề xuất: \nSources / Nguồn: \nTest both directions / Thử hai chiều: ');
    const play='https://starkfiber.my/mekongdrift#river='+r.id+'/0';
    rows.push('['+r.en+']('+play+') · '+r.id+' | '+r.stops[0].name+' → '+r.stops.at(-1).name+' | [Threads]('+search+') · [Adopt]('+issue+')');
  }
}
if(ids.size!==rivers.length) throw Error('Missing region');
const path=new URL('../RIVERS.md',import.meta.url), text=rows.join('\n')+'\n';
if(process.argv.includes('--write')) writeFileSync(path,text);
else if(readFileSync(path,'utf8').replace(/\r\n/g,'\n')!==text) throw Error('Run node studio/rivers.mjs --write');
console.log('PASS',ids.size,'river entries');
