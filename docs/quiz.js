/* แบบทดสอบท้ายบทและเฉลย + ศัพท์สำคัญ · ใช้ร่วมทุกบท
   ข้อมูล: fetch(data/*.json) ใน try/catch · ถ้า fetch ใช้ไม่ได้ (เช่นเปิดไฟล์ตรงจากเครื่อง) ใช้สำเนาที่ฝังในหน้า */
(function(){
'use strict';
var L='กขคง';
function $(s,r){return (r||document).querySelector(s)}
function el(t,c,h){var e=document.createElement(t);if(c)e.className=c;if(h!=null)e.innerHTML=h;return e}
function esc(s){return String(s==null?'':s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;')}
/* ข้อความจากต้นฉบับ md: รองรับ **ตัวหนา** *ตัวเอน* <sub> <sup> เท่านั้น นอกนั้นแสดงเป็นข้อความ */
function md(s){
  var h=esc(s);
  h=h.replace(/&lt;(\/?)(sub|sup)&gt;/g,'<$1$2>');
  h=h.replace(/\*\*([^*]+)\*\*/g,'<strong>$1</strong>');
  h=h.replace(/(^|[\s(])\*([^*\s][^*]*[^*\s]|[^*\s])\*(?=$|[\s),.])/g,'$1<em>$2</em>');
  return h;
}
function store(k,v){try{if(v===undefined)return localStorage.getItem(k);localStorage.setItem(k,v)}catch(e){return null}}
async function load(src,fallbackId){
  try{
    var r=await fetch(src,{cache:'no-cache'});
    if(!r.ok) throw new Error('HTTP '+r.status);
    return await r.json();
  }catch(e){
    try{var n=document.getElementById(fallbackId);if(n)return JSON.parse(n.textContent)}catch(e2){}
    return null;
  }
}
function themeBtn(){
  var b=document.getElementById('theme');if(!b)return;
  b.onclick=function(){var r=document.documentElement,cur=r.getAttribute('data-theme')||(matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light');r.setAttribute('data-theme',cur==='dark'?'light':'dark')};
}

/* ---------------- แบบทดสอบ ---------------- */
async function quiz(opt){
  themeBtn();
  var root=$(opt.root||'#quiz');
  var Q=await load(opt.src,opt.fallback);
  if(!Q||!Q.length){root.innerHTML='<p class="notice">โหลดข้อสอบไม่ได้ โปรดเปิดหน้านี้ใหม่อีกครั้ง</p>';return}
  var N=Q.length, ans=new Array(N).fill(-1), cur=0;
  var mode=store('mma-quiz-mode')==='all'?'all':'one';
  root.innerHTML='';
  var tb=el('div','toolbar');
  tb.innerHTML='<div class="seg" role="group" aria-label="รูปแบบการแสดง"><button type="button" data-m="one">ทีละข้อ</button><button type="button" data-m="all">ทั้งชุด</button></div>'+
    '<button type="button" class="btn ghost" data-act="reset">เริ่มใหม่</button>'+
    '<span class="score" aria-live="polite"></span>';
  root.appendChild(tb);
  var dots=el('div','dots');dots.setAttribute('aria-label','ไปยังข้อ');root.appendChild(dots);
  var nav=el('div','nav1');
  nav.innerHTML='<button type="button" class="btn ghost" data-act="prev">ข้อก่อนหน้า</button><span class="pos"></span><button type="button" class="btn" data-act="next">ข้อถัดไป</button>';
  root.appendChild(nav);
  var list=el('div','qlist');root.appendChild(list);
  var sum=el('section','summary');sum.hidden=true;sum.setAttribute('aria-live','polite');root.appendChild(sum);
  var cards=Q.map(function(q,i){
    var c=el('article','q');c.id='q'+q.no;
    c.innerHTML='<div class="qhead"><span class="qno">ข้อ '+q.no+'</span><span class="lo">LO '+esc(q.lo)+'</span><span class="lv">'+esc(q.level)+'</span></div>'+
      '<p class="qtext">'+md(q.q)+'</p><div class="opts" role="group" aria-label="ตัวเลือกข้อ '+q.no+'"></div><div class="fbwrap"></div>';
    var box=$('.opts',c);
    q.opts.forEach(function(o,j){
      var b=el('button','opt','<span class="k">'+L[j]+'.</span><span class="tx">'+md(o)+'</span><span class="mk"></span>');
      b.type='button';b.dataset.j=j;
      b.onclick=function(){pick(i,j)};
      box.appendChild(b);
    });
    list.appendChild(c);
    var d=el('button',null,String(q.no));d.type='button';d.title='ข้อ '+q.no;d.onclick=function(){go(i)};dots.appendChild(d);
    return c;
  });
  function pick(i,j){
    if(ans[i]>=0)return;
    ans[i]=j;
    var q=Q[i],c=cards[i],ok=j===q.ans;
    c.querySelectorAll('.opt').forEach(function(b,k){
      b.disabled=true;
      if(k===q.ans){b.classList.add('right');$('.mk',b).textContent='คำตอบที่ถูก'}
      if(k===j&&!ok){b.classList.add('wrong');$('.mk',b).textContent='ที่เลือก'}
    });
    var fb=el('div','fb '+(ok?'ok':'bad'));
    fb.innerHTML='<div class="res">'+(ok?'ถูกต้อง':'ยังไม่ถูก')+' · เฉลย ข้อ '+L[q.ans]+'</div>'+
      '<h4>เหตุผล</h4><p>'+esc(q.why)+'</p>'+
      (q.distract?'<h4>ที่มาของตัวลวง</h4><p>'+esc(q.distract)+'</p>':'');
    $('.fbwrap',c).appendChild(fb);
    update();
  }
  function score(){var a=0,r=0;ans.forEach(function(x,i){if(x>=0){a++;if(x===Q[i].ans)r++}});return{a:a,r:r}}
  function update(){
    var s=score();
    $('.score',tb).innerHTML='ตอบแล้ว <b>'+s.a+'/'+N+'</b> ข้อ · ถูก <b>'+s.r+'</b> ข้อ';
    tb.querySelectorAll('[data-m]').forEach(function(b){b.setAttribute('aria-pressed',String(b.dataset.m===mode))});
    dots.hidden=mode!=='one';nav.hidden=mode!=='one';
    Array.prototype.forEach.call(dots.children,function(d,i){
      d.className=ans[i]<0?'':(ans[i]===Q[i].ans?'ok':'bad');
      d.setAttribute('aria-current',String(mode==='one'&&i===cur));
    });
    cards.forEach(function(c,i){c.hidden=mode==='one'&&i!==cur});
    $('.pos',nav).textContent='ข้อ '+(cur+1)+' จาก '+N;
    $('[data-act=prev]',nav).disabled=cur===0;
    var nx=$('[data-act=next]',nav);
    nx.textContent=cur===N-1?'ดูสรุปคะแนน':'ข้อถัดไป';
    nx.disabled=cur===N-1&&s.a<N;
    if(s.a===N){renderSummary(s);sum.hidden=mode==='one'?!showSum:false}else{sum.hidden=true}
  }
  var showSum=false;
  function renderSummary(s){
    var pct=Math.round(s.r*100/N);
    var by={};Q.forEach(function(q,i){var k=q.lo;by[k]=by[k]||{n:0,r:0,lv:{}};by[k].n++;if(ans[i]===q.ans)by[k].r++});
    var rows=Object.keys(by).sort(function(a,b){return a.localeCompare(b,undefined,{numeric:true})}).map(function(k){
      return '<tr><td>LO '+esc(k)+'</td><td class="n">'+by[k].r+' / '+by[k].n+'</td></tr>'}).join('');
    var miss=Q.filter(function(q,i){return ans[i]!==q.ans}).map(function(q){
      return '<li><a href="#q'+q.no+'" data-go="'+Q.indexOf(q)+'">ข้อ '+q.no+'</a> · LO '+esc(q.lo)+' · '+esc(q.level)+'</li>'}).join('');
    sum.innerHTML='<h2>สรุปคะแนนท้ายชุด</h2><div class="big">'+s.r+' / '+N+' ข้อ <small>(ร้อยละ '+pct+')</small></div>'+
      '<table class="lotbl"><thead><tr><th>ผลลัพธ์การเรียนรู้</th><th class="n">ถูก / ทั้งหมด</th></tr></thead><tbody>'+rows+'</tbody></table>'+
      (miss?'<p>ข้อที่ควรทบทวนหัวข้อในบทอีกครั้ง</p><ul class="miss">'+miss+'</ul>':'<p>ตอบถูกครบทุกข้อ</p>')+
      '<button type="button" class="btn" data-act="reset">เริ่มใหม่</button>';
    sum.querySelectorAll('[data-go]').forEach(function(a){a.onclick=function(e){if(mode==='one'){e.preventDefault();showSum=false;go(+a.dataset.go)}}});
    $('[data-act=reset]',sum).onclick=reset;
  }
  function go(i){cur=Math.max(0,Math.min(N-1,i));showSum=false;update();if(mode==='one')root.scrollIntoView({block:'start'})}
  function reset(){
    ans=new Array(N).fill(-1);cur=0;showSum=false;
    cards.forEach(function(c,i){c.querySelectorAll('.opt').forEach(function(b){b.disabled=false;b.classList.remove('right','wrong');$('.mk',b).textContent=''});$('.fbwrap',c).innerHTML=''});
    update();root.scrollIntoView({block:'start'});
  }
  tb.querySelectorAll('[data-m]').forEach(function(b){b.onclick=function(){mode=b.dataset.m;store('mma-quiz-mode',mode);update()}});
  $('[data-act=reset]',tb).onclick=reset;
  $('[data-act=prev]',nav).onclick=function(){go(cur-1)};
  $('[data-act=next]',nav).onclick=function(){if(cur===N-1){showSum=true;update();sum.scrollIntoView({block:'start'})}else go(cur+1)};
  update();
}

/* ---------------- ศัพท์สำคัญ ---------------- */
function fold(s){return String(s||'').toLowerCase().replace(/\*/g,'').replace(/\s+/g,' ').trim()}
function hl(html,q){
  if(!q)return html;
  var re=new RegExp('('+q.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+')','gi');
  return html.split(/(<[^>]+>)/).map(function(p){return p.charAt(0)==='<'?p:p.replace(re,'<mark>$1</mark>')}).join('');
}
async function glossary(opt){
  themeBtn();
  var root=$(opt.root||'#gloss');
  var G=await load(opt.src,opt.fallback);
  if(!G||!G.length){root.innerHTML='<p class="notice">โหลดศัพท์ไม่ได้ โปรดเปิดหน้านี้ใหม่อีกครั้ง</p>';return}
  var merged=!!opt.merged;
  if(merged){try{G.sort(function(a,b){return a.th.localeCompare(b.th,'th')})}catch(e){}}
  var chs=[];if(merged){G.forEach(function(t){t.chapters.forEach(function(c){if(chs.indexOf(c)<0)chs.push(c)})});chs.sort(function(a,b){return a-b})}
  root.innerHTML='<div class="search"><input type="search" id="gq" placeholder="ค้นหาศัพท์ไทยหรืออังกฤษ" aria-label="ค้นหาศัพท์ไทยหรืออังกฤษ" autocomplete="off">'+
    (merged?'<select id="gch" aria-label="เลือกบท"><option value="">ทุกบท</option>'+chs.map(function(c){return '<option value="'+c+'">บทที่ '+c+'</option>'}).join('')+'</select>':'')+
    '</div><p class="count" aria-live="polite"></p><div class="thead"><span>ศัพท์ไทย</span><span>ศัพท์อังกฤษ</span><span>'+(merged?'นิยาม (บทที่ใช้)':'นิยาม')+'</span></div><div class="terms"></div>';
  var inp=$('#gq',root),sel=$('#gch',root),box=$('.terms',root),cnt=$('.count',root);
  function chLinks(a){return '<span class="chs">'+a.map(function(c){var n=(c<10?'0':'')+c;return '<a href="ch'+n+'/glossary.html" title="ศัพท์สำคัญ บทที่ '+c+'">บทที่ '+c+'</a>'}).join('')+'</span>'}
  function render(){
    var q=fold(inp.value),c=sel?sel.value:'';
    var out=G.filter(function(t){
      if(c&&t.chapters.indexOf(+c)<0)return false;
      if(!q)return true;
      var en=merged?t.en.join(' '):t.en;
      return fold(t.th).indexOf(q)>=0||fold(en).indexOf(q)>=0;
    });
    cnt.textContent='แสดง '+out.length+' จาก '+G.length+' คำ';
    var qq=inp.value.trim();
    box.innerHTML=out.map(function(t){
      var en=merged?t.en.map(md).join('<br>'):md(t.en);
      var df=merged?(t.defs.length===1?'<p class="alt">'+md(t.defs[0].def)+'</p>'+chLinks(t.chapters)
        :t.defs.map(function(d){return '<p class="alt">'+md(d.def)+' '+chLinks(d.chapters)+'</p>'}).join('')):md(t.def);
      return '<div class="term"><span class="th">'+hl(esc(t.th),qq)+'</span><span class="en" lang="en">'+hl(en,qq)+'</span><span class="df">'+df+'</span></div>';
    }).join('')||'<p class="count">ไม่พบศัพท์ที่ค้นหา</p>';
  }
  inp.addEventListener('input',render);if(sel)sel.addEventListener('change',render);
  render();
}
window.MMA={quiz:quiz,glossary:glossary};
})();
