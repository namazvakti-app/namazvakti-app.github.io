// Vakitleri bildirimde gösterme (yalnızca kurulu web uygulamasında)
(function(){
  if(!('serviceWorker' in navigator)||!('Notification' in window))return;
  let cur=window.__nvPlace||null,on=false;
  try{on=localStorage.getItem('nv-notify')==='1'}catch(e){}
  const css=document.createElement('style');
  css.textContent='.nvn{display:flex;align-items:center;justify-content:space-between;gap:12px;margin-top:14px;padding:14px 16px;border:1px solid var(--line);border-radius:14px}.nvn b{display:block}.nvn small{color:var(--mute);font-size:13px}.nvn button{flex:none;min-height:44px;padding:0 16px;border-radius:22px;border:0;font:600 15px Figtree,sans-serif;cursor:pointer;background:var(--band);color:#fff}.nvn button.off{background:transparent;color:var(--ink);border:1px solid var(--line)}';
  document.head.appendChild(css);
  const box=document.createElement('div');box.className='nvn';
  box.innerHTML='<div><b>Bildirimde göster</b><small id="nvn-s"></small></div><button id="nvn-b"></button>';
  const list=document.getElementById('list');list.parentNode.insertBefore(box,list.nextSibling);
  const ui=()=>{const den=Notification.permission==='denied';
    document.getElementById('nvn-s').textContent=den?'Bildirim izni kapalı. Telefon ayarlarından Namaz Vakti için bildirimlere izin verin.':on?'Ekranı aşağı kaydırınca günün vakitleri görünür.':'Günün vakitleri bildirim alanında dursun.';
    const b=document.getElementById('nvn-b');b.textContent=on?'Kapat':'Aç';b.className=on?'off':''};
  const send=async msg=>{try{const r=await navigator.serviceWorker.ready;(r.active||navigator.serviceWorker.controller)?.postMessage(msg)}catch(e){}};
  const push=()=>{if(on&&cur&&Notification.permission==='granted')send({type:'show',...cur})};
  const periodic=async()=>{try{const r=await navigator.serviceWorker.ready;if(!r.periodicSync)return;const s=await navigator.permissions.query({name:'periodic-background-sync'});if(s.state==='granted')await r.periodicSync.register('nv-update',{minInterval:3*60*60*1000})}catch(e){}};
  document.getElementById('nvn-b').onclick=async()=>{
    if(on){on=false;try{localStorage.setItem('nv-notify','0')}catch(e){}send({type:'off'});ui();return}
    let p=Notification.permission;if(p==='default')p=await Notification.requestPermission();
    if(p!=='granted'){ui();return}
    on=true;try{localStorage.setItem('nv-notify','1')}catch(e){}push();periodic();ui()};
  window.addEventListener('nv-place',e=>{cur=e.detail;push()});
  // uygulama açıkken vakit değişince yenile
  let last='';setInterval(()=>{const n=document.querySelector('#list li.next .n');const k=(n?n.firstChild.textContent:'')+new Date().getDate();if(k!==last){last=k;push()}},20000);
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)push()});
  ui();if(on)periodic();
})();
