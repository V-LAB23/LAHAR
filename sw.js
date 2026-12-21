// No personal data, auth tokens, reports or API responses are cached.
self.addEventListener('install',e=>e.waitUntil(self.skipWaiting()));
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('fetch',e=>{
 if(e.request.method!=='GET'||e.request.mode!=='navigate'||new URL(e.request.url).origin!==self.location.origin)return;
 if(!new URL(e.request.url).pathname.startsWith('/LAHAR/'))return;
 e.respondWith(fetch(e.request).catch(()=>new Response('<!doctype html><html lang="id"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>LAHAR</title><style>body{background:#251a39;color:#ffedc4;font:18px system-ui;padding:35px;max-width:400px;margin:auto}button{padding:14px 20px;background:#ffc955;border:0;border-radius:12px;font:700 17px system-ui}</style><h1>LAHAR</h1><p>Belum terhubung ke internet. Presensi dan laporan membutuhkan koneksi.</p><button onclick="location.reload()">Coba lagi</button></html>',{status:503,headers:{'Content-Type':'text/html;charset=utf-8','Cache-Control':'no-store'}})));
});
