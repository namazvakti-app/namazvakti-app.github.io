importScripts('calc.js');
const CACHE='namaz-vakti-v15';
const FILES=['./','./index.html','./manifest.webmanifest','./calc.js','./notify.js','./icon-192.png','./icon-512.png','./icon-maskable-512.png','./badge.png','./day.jpg','./night.jpg'];
const NAMES=['İmsak','Güneş','Öğle','İkindi','Akşam','Yatsı'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES.map(f=>new Request(f,{cache:'reload'})))).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE&&k!=='nv-settings').map(k=>caches.delete(k)))).then(()=>self.clients.claim()).then(reshow))});
self.addEventListener('fetch',e=>{
  const req=e.request;if(req.method!=='GET')return;
  const url=new URL(req.url),same=url.origin===location.origin;
  // kendi dosyalarımız: önce internetten en yenisi, yoksa telefondaki kopya
  if(same){e.respondWith(fetch(req,{cache:'no-cache'}).then(res=>{if(res.ok){const c=res.clone();caches.open(CACHE).then(ca=>ca.put(req,c))}return res}).catch(()=>caches.match(req,{ignoreSearch:true}).then(r=>r||caches.match('./index.html'))));return}
  // yazı tipleri: önce telefondaki kopya
  if(/fonts\.(googleapis|gstatic)\.com/.test(req.url)){e.respondWith(caches.match(req).then(r=>r||fetch(req).then(res=>{const c=res.clone();caches.open(CACHE).then(ca=>ca.put(req,c));return res})))}
});
// ayarlar
const SET='./__nv_settings';
const saveSet=async s=>{const c=await caches.open('nv-settings');await c.put(SET,new Response(JSON.stringify(s)))};
const loadSet=async()=>{try{const c=await caches.open('nv-settings');const r=await c.match(SET);return r?await r.json():null}catch(e){return null}};
const p2=x=>String(x).padStart(2,'0');
const trNow=()=>{const p=new Intl.DateTimeFormat('en-GB',{timeZone:'Europe/Istanbul',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',second:'2-digit',hourCycle:'h23'}).formatToParts(new Date()).reduce((o,x)=>(o[x.type]=x.value,o),{});return new Date(+p.year,p.month-1,+p.day,+p.hour,+p.minute,+p.second)};
const HM=['Muharrem','Safer','Rebiülevvel','Rebiülahir','Cemaziyelevvel','Cemaziyelahir','Recep','Şaban','Ramazan','Şevval','Zilkade','Zilhicce'];
const hijri=d=>{try{const o={};new Intl.DateTimeFormat('en-u-ca-islamic-umalqura-nu-latn',{day:'numeric',month:'numeric',year:'numeric'}).formatToParts(d).forEach(x=>o[x.type]=x.value);return `${parseInt(o.day)} ${HM[parseInt(o.month)-1]} ${parseInt(o.year)}`}catch(e){return ''}};
let lastShow=0;
async function show(s){lastShow=Date.now();
  const n=trNow(),d=new Date(n.getFullYear(),n.getMonth(),n.getDate(),12),T=calc(d,s.lat,s.lng);
  const f=i=>`${NAMES[i]} ${p2(T[i].getHours())}:${p2(T[i].getMinutes())}`;
  const h=hijri(d),title=s.place;
  const body=(h?h+'\n':'')+`${f(0)} · ${f(1)} · ${f(2)}\n${f(3)} · ${f(4)} · ${f(5)}`;
  await self.registration.showNotification(title,{body,tag:'nv-vakitler',renotify:false,silent:true,icon:'icon-192.png',badge:'badge.png',data:{url:'./'}});
}
self.addEventListener('message',e=>{const m=e.data||{};
  if(m.type==='show'){const s={place:m.place,lat:m.lat,lng:m.lng,on:true};e.waitUntil(saveSet(s).then(()=>show(s)))}
  if(m.type==='off'){e.waitUntil(loadSet().then(s=>saveSet({...(s||{}),on:false})).then(()=>self.registration.getNotifications({tag:'nv-vakitler'})).then(ns=>ns.forEach(x=>x.close())))}
});
const reshow=()=>loadSet().then(s=>s&&s.on?show(s):null).catch(()=>{});
self.addEventListener('periodicsync',e=>{if(e.tag==='nv-update')e.waitUntil(reshow())});
// kullanıcı kaydırıp silerse veya "Tümünü temizle" derse, uygulamadan kapatılmadıkça geri koy
const wait=ms=>new Promise(r=>setTimeout(r,ms));
self.addEventListener('notificationclose',e=>{if(e.notification.tag!=='nv-vakitler')return;
  // bildirim yenilenirken gelen kapanmaları yok say; gerçekten silindiyse ve son 10 saniyede gösterilmediyse geri koy
  e.waitUntil(wait(1500).then(()=>self.registration.getNotifications({tag:'nv-vakitler'})).then(ns=>ns.length||Date.now()-lastShow<10000?null:reshow()).catch(()=>{}))});
self.addEventListener('notificationclick',e=>{e.waitUntil((self.clients.matchAll({type:'window',includeUncontrolled:true}).then(cs=>{for(const c of cs){if('focus' in c)return c.focus()}return self.clients.openWindow('./')})))});
