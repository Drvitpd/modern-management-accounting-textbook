/* หน้ากั้นรหัสเข้าแอป (ระดับ 1: รหัสเดียวทั้งเล่ม) · เก็บเฉพาะ SHA-256 ของรหัส
   กันการเข้าโดยบังเอิญ ไม่ใช่ระบบความปลอดภัย */
(function(){
 var H='08ecf437f56b8877cfbb23ffd0599b942505c42abae99fc3531c7327aba91df6',K='mma-gate';
 var base=(document.currentScript&&document.currentScript.src||'').replace(/gate\.js.*$/,'');
 function get(k){try{return localStorage.getItem(k)||sessionStorage.getItem(k)}catch(e){return null}}
 function put(k,v,rem){try{(rem?localStorage:sessionStorage).setItem(k,v)}catch(e){}}
 if(get(K)===H) return;
 var st=document.createElement('style');
 st.textContent='html.mma-locked body>*:not(#gate){visibility:hidden}'+
 '#gate{position:fixed;inset:0;z-index:99999;background:#F2F7FB;display:flex;align-items:center;justify-content:center;padding:16px;font-family:Sarabun,Tahoma,sans-serif}'+
 '#gate .box{background:#fff;max-width:420px;width:100%;border-radius:10px;border-top:3px solid #1F3864;box-shadow:0 4px 18px rgba(0,0,0,.12);padding:22px 20px}'+
 '#gate .logo{text-align:center;margin:0 0 10px}#gate .logo img{height:44px;width:auto;max-width:72%}'+
 '#gate h2{color:#1F3864;margin:0 0 6px;font-size:20px;text-align:center}'+
 '#gate .small{font-size:14px;color:#5A6B80}#gate .row{display:flex;gap:8px;margin:12px 0 6px}'+
 '#gate input[type=password],#gate input[type=text]{flex:1;min-width:0;font-size:17px;padding:9px 10px;border:1px solid #B8C4D6;border-radius:6px}'+
 '#gate button{background:#1F3864;color:#fff;border:0;border-radius:6px;padding:9px 16px;font-size:16px;cursor:pointer}'+
 '#gate .err{color:#A33;min-height:22px;font-size:15px}';
 document.head.appendChild(st);
 document.documentElement.classList.add('mma-locked');
 function norm(s){return (s||'').replace(/[\s\-]/g,'').toUpperCase()}
 async function sha(s){var b=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(s));
   return Array.from(new Uint8Array(b)).map(function(x){return x.toString(16).padStart(2,'0')}).join('')}
 function build(){
  var g=document.createElement('div'); g.id='gate';
  g.innerHTML='<div class="box"><p class="logo"><img src="'+base+'logo.png" alt="Dr.VIT &amp; PD"></p>'+
   '<h2>แอปประจำเล่ม</h2><p class="small">สำหรับผู้ซื้อตำรา การบัญชีบริหารยุคใหม่ · ใส่รหัสที่พิมพ์ไว้ในตำรา</p>'+
   '<form id="gform"><div class="row"><input id="gcode" type="password" autocomplete="off" placeholder="รหัสเข้าแอป" aria-label="รหัสเข้าแอป">'+
   '<button type="submit">เปิดแอป</button></div>'+
   '<label class="small"><input type="checkbox" id="gshow"> แสดงรหัส</label><br>'+
   '<label class="small"><input type="checkbox" id="grem" checked> จำรหัสในเครื่องนี้</label>'+
   '<div class="err" id="gerr"></div></form></div>';
  document.body.appendChild(g);
  var i=g.querySelector('#gcode'),e=g.querySelector('#gerr'),r=g.querySelector('#grem'),s=g.querySelector('#gshow');
  s.addEventListener('change',function(){i.type=s.checked?'text':'password'});
  g.querySelector('#gform').addEventListener('submit',async function(ev){ev.preventDefault();
    var h=await sha(norm(i.value));
    if(h===H){put(K,h,r.checked);g.remove();document.documentElement.classList.remove('mma-locked')}
    else{e.textContent='รหัสไม่ถูกต้อง โปรดดูรหัสที่พิมพ์ไว้ในตำรา';i.select()}});
  i.focus();
 }
 if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',build); else build();
})();
