import http from 'http';import fs from 'fs';import path from 'path';
const R=new URL('..',import.meta.url).pathname;const src=fs.readFileSync(R+'scripts/pruebas/worker.js','utf8');
const sim=src.slice(src.indexOf('function simulador()'),src.indexOf('const cinta')).trim();
const csp=src.match(/const CSP = "(.*?)";/)[1],cinta=src.match(/const cinta = '(.*?)';\n/)[1];
const T={'.html':'text/html; charset=utf-8','.js':'text/javascript','.css':'text/css','.svg':'image/svg+xml','.json':'application/json','.webp':'image/webp','.woff2':'font/woff2','.jpg':'image/jpeg'};
http.createServer((q,s)=>{let p=decodeURIComponent(new URL(q.url,'http://x').pathname);if(p.endsWith('/'))p+='index';let f=R+p;if(!fs.existsSync(f)||fs.statSync(f).isDirectory())f=R+p+'.html';if(!fs.existsSync(f)){s.writeHead(404);return s.end()}
let b=fs.readFileSync(f);const e=path.extname(f);s.writeHead(200,{'Content-Type':T[e]||'application/octet-stream','Content-Security-Policy':csp});
if(e=='.html')b=b.toString().replace(/<head>/,'<head><script>('+sim+')()</script>').replace(/<body[^>]*>/,m=>m+cinta);s.end(b)}).listen(8123)
