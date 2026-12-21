// No personal data, auth tokens, reports or API responses are cached.
self.addEventListener('install',e=>e.waitUntil(self.skipWaiting()));
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('fetch',e=>{
 if(e.request.method!=='GET'||e.request.mode!=='navigate'||new URL(e.request.url).origin!==self.location.origin)return;
 if(!new URL(e.request.url).pathname.startsWith('/LAHAR/'))return;
 e.respondWith(fetch(e.request).catch(()=>new Response('<!doctype html><html lang="id"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>LAHAR</title><style>body{background:#251a39;color:#ffedc4;font:18px system-ui;padding:35px;max-width:400px;margin:auto}button{padding:14px 20px;background:#ffc955;border:0;border-radius:12px;font:700 17px system-ui}</style><h1>LAHAR</h1><p>Belum terhubung ke internet. Presensi dan laporan membutuhkan koneksi.</p><button onclick="location.reload()">Coba lagi</button></html>',{status:503,headers:{'Content-Type':'text/html;charset=utf-8','Cache-Control':'no-store'}})));
});
// Keep payload generic; route IDs are opaque and always authorized again by the app.
const allowedBody=['Kamu menerima penugasan baru.','Ada penugasan yang selesai.','Ada pesan baru.','Ada pengumuman LAHAR.','Tugas akan dimulai dalam 15 menit.','Tugas terjadwal sudah dimulai.','Ada pengingat penugasan.','Ada perubahan penugasan.','Ada penugasan yang dibatalkan.'];
const uuid=/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
function safeRoute(value){
 try{
  const u=new URL(value,self.location.origin);
  if(u.origin!==self.location.origin||u.pathname!=='/LAHAR/')throw Error('route');
  const task=u.searchParams.get('task'),peer=u.searchParams.get('chat');
  if(task&&uuid.test(task))return '/LAHAR/?task='+task;
  if(peer&&uuid.test(peer))return '/LAHAR/?chat='+peer;
  if(u.searchParams.has('news'))return '/LAHAR/?news=1';
  if(u.searchParams.has('tasks'))return '/LAHAR/?tasks=1';
 }catch{}
 return '/LAHAR/?chat=1';
}
self.addEventListener('push',e=>{
 let data={};try{data=e.data?.json()||{}}catch{}
 const url=safeRoute(data.url);
 e.waitUntil(self.registration.showNotification('LAHAR',{
 body:allowedBody.includes(data.body)?data.body:'Ada pembaruan baru.',
 icon:'/LAHAR/icon-192.png',badge:'/LAHAR/icon-192.png',data:{url},
 tag:'lahar:'+url,renotify:true
 }))
})
self.addEventListener('notificationclick',e=>{
 e.notification.close();
 e.waitUntil((async()=>{
  const route=safeRoute(e.notification.data?.url),url=new URL(route,self.location.origin).href;
  const clients=await self.clients.matchAll({type:'window',includeUncontrolled:true});
  const existing=clients.find(c=>new URL(c.url).origin===self.location.origin&&new URL(c.url).pathname.startsWith('/LAHAR/'));
  if(existing){await existing.focus();existing.postMessage({type:'lahar-open-chat',route})}else await self.clients.openWindow(url)
 })())
})
