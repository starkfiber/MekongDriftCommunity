import {createServer} from 'node:http';
import {readFile, readdir} from 'node:fs/promises';
import {join, extname} from 'node:path';
import {fileURLToPath} from 'node:url';
import {createRoomService} from './engine/rooms.mjs';
import {createCrews} from './engine/crew.mjs';
import {openQueue} from './queue.mjs';

const root = fileURLToPath(new URL('.', import.meta.url));
const port = Number(process.env.PORT || 8680);
const queue = openQueue(process.env.REVIEW_DIR || join(root,'.local'));
const race = createRoomService();
const crews = createCrews();
const files = new Map([['/','hub/index.html'],['/world','hub/world.html'],['/mekongdrift','engine/index.html'],['/studio/','studio/index.html']]);
for (const folder of ['engine','game/vendor','studio','media','hub']) {
  for (const name of await readdir(join(root,folder))) {
    if (/\.(js|css|webp|png|svg|jpg|mp4|mp3)$/.test(name) || ['preview.mjs','paint.mjs','hub.mjs','receipts.mjs'].includes(name)) {
      files.set('/'+folder+'/'+name,folder+'/'+name);
    }
  }
}
files.set('/tests/pace-overlay.js','tests/pace-overlay.js');
const mime = {".webp":"image/webp",'.html':'text/html; charset=utf-8','.js':'text/javascript','.mjs':'text/javascript',
  '.svg':'image/svg+xml','.png':'image/png','.mp3':'audio/mpeg','.jpg':'image/jpeg','.mp4':'video/mp4','.css':'text/css'};

function start(number, reviewer) {
  const host = '127.0.0.1:'+number;
  const origin = 'http://'+host;
  createServer(async (req,res) => {
    const send = (status, data = {}) => res.writeHead(status, {'Content-Type':'application/json'}).end(JSON.stringify(data));
    res.setHeader('Cache-Control','no-store');
    res.setHeader('X-Content-Type-Options','nosniff');
    res.setHeader('Content-Security-Policy',"default-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; media-src 'self' blob:; frame-ancestors 'none'; base-uri 'self'");
    if (req.headers.host !== host) return send(403);
    const path = req.url.split('?')[0];
    try {
      if (req.method === 'GET') {
        if (reviewer && path === '/queue') return send(200,queue.list());
        if (!reviewer && path === '/gallery') return send(200,queue.gallery());
        const file = reviewer ? ({'/':'review.html','/review.js':'review.js','/hub/style.css':'hub/style.css'})[path] : files.get(path);
        if (typeof file !== 'string') return send(404);
        const bytes = await readFile(join(root,file));
        if(file==='engine/index.html'&&new URL(req.url,origin).searchParams.get('meter')==='1'){
          const overlay='<script type="module" src="/tests/pace-overlay.js"></script>';
          return res.writeHead(200,{'Content-Type':mime['.html']}).end(bytes.toString().replace('</body>',overlay+'</body>'));
        }
        return res.writeHead(200,{'Content-Type':mime[extname(file)]}).end(bytes);
      }
      if (req.method !== 'POST' || req.headers.origin !== origin ||
          req.headers['content-type'] !== 'application/json') return send(403);
      const max = path.startsWith('/mekongdrift/') ? 1024 : 4096;
      if (!(Number(req.headers['content-length']) <= max)) return send(413);
      const chunks = [];
      for await (const chunk of req) chunks.push(chunk);
      const data = JSON.parse(Buffer.concat(chunks).toString());
      if (reviewer) return path === '/decision' ? send(200,queue.decide(data)) : send(404);
      if (path === '/inbox') return send(200,queue.inbox(data));
      if (path === '/submit') return send(201,queue.submit(data));
      if (path === '/mekongdrift/crew') {
        const result = crews(data);
        return send(result.status,result);
      }
      if (path === '/mekongdrift/rooms') {
        const result = race(data);
        return send(result.status,result);
      }
      send(404);
    } catch { send(400,{error:'Invalid local request'}); }
  }).listen(number,'127.0.0.1',()=>console.log((reviewer?'Review':'Play')+' '+origin));
}
start(port,false);
// Operator console is for one trusted local developer only. No public listener.
if (process.argv.includes('--review')) start(port+1,true);
