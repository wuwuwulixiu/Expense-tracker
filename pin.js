// Simple PIN screen. Keeps casual visitors out; it is not strong security.
(function(){
  var HASH='9fbb467a92f150a6123e1c20ade184d995e2b7b8e45286614ec34f993fca5395';
  var SALT='piggy-expenses-v1', ITER=200000, LEN=6, KEY='piggy-pin-ok';
  var waiting=[];
  window.whenUnlocked=function(fn){ if(window.pinUnlocked) fn(); else waiting.push(fn); };
  function done(){ window.pinUnlocked=true; try{sessionStorage.setItem(KEY,HASH)}catch(e){}
    var o=document.getElementById('pin-lock'); if(o) o.remove();
    document.documentElement.style.overflow=''; waiting.splice(0).forEach(function(f){f()}); }
  try{ if(sessionStorage.getItem(KEY)===HASH){ window.pinUnlocked=true; return; } }catch(e){}
  async function check(pin){
    var enc=new TextEncoder();
    var k=await crypto.subtle.importKey('raw',enc.encode(pin),'PBKDF2',false,['deriveBits']);
    var bits=await crypto.subtle.deriveBits({name:'PBKDF2',salt:enc.encode(SALT),iterations:ITER,hash:'SHA-256'},k,256);
    return Array.from(new Uint8Array(bits)).map(function(b){return b.toString(16).padStart(2,'0')}).join('')===HASH;
  }
  var css='#pin-lock{position:fixed;inset:0;z-index:99999;background:#F7F5F1;color:#344945;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:22px;font:16px/1.4 Inter,-apple-system,system-ui,sans-serif;padding:24px}'+
    '#pin-lock img{width:84px;height:84px;border-radius:20px}'+
    '#pin-lock .dots{display:flex;gap:14px}#pin-lock .dots i{width:14px;height:14px;border-radius:50%;border:2px solid #344945}#pin-lock .dots i.on{background:#344945}'+
    '#pin-lock .pad{display:grid;grid-template-columns:repeat(3,72px);gap:14px}'+
    '#pin-lock .pad button{height:72px;border-radius:50%;border:1px solid #E0DCD1;background:#fff;font-size:26px;color:#344945;cursor:pointer}'+
    '#pin-lock .pad button.blank{visibility:hidden}#pin-lock .msg{min-height:22px;color:#b0613f}'+
    '#pin-lock.shake .dots{animation:pinshake .35s}@keyframes pinshake{25%{transform:translateX(-8px)}75%{transform:translateX(8px)}}';
  function build(){
    var st=document.createElement('style');st.textContent=css;document.head.appendChild(st);
    var o=document.createElement('div');o.id='pin-lock';
    o.innerHTML='<img src="icon-192.png" alt=""><div>Enter PIN</div><div class="dots"></div><div class="msg"></div><div class="pad"></div>';
    var dots=o.querySelector('.dots'),pad=o.querySelector('.pad'),msg=o.querySelector('.msg');
    for(var i=0;i<LEN;i++)dots.appendChild(document.createElement('i'));
    ['1','2','3','4','5','6','7','8','9','','0','⌫'].forEach(function(k){
      var b=document.createElement('button');b.type='button';b.textContent=k;if(!k)b.className='blank';
      b.addEventListener('click',function(){press(k)});pad.appendChild(b)});
    var cur='',busy=false;
    function show(){Array.prototype.forEach.call(dots.children,function(d,i){d.className=i<cur.length?'on':''})}
    async function press(k){
      if(busy||!k)return; msg.textContent='';
      if(k==='⌫'){cur=cur.slice(0,-1);show();return}
      if(cur.length>=LEN)return; cur+=k;show();
      if(cur.length===LEN){busy=true;
        var ok=false;try{ok=await check(cur)}catch(e){msg.textContent='This browser can\'t check the PIN.'}
        if(ok){done();return}
        o.classList.add('shake');msg.textContent=msg.textContent||'Wrong PIN';
        setTimeout(function(){o.classList.remove('shake');cur='';show();busy=false},400);}
    }
    document.addEventListener('keydown',function(e){if(!document.getElementById('pin-lock'))return;
      if(/^[0-9]$/.test(e.key))press(e.key);else if(e.key==='Backspace')press('⌫')});
    document.documentElement.style.overflow='hidden';
    document.body.insertBefore(o,document.body.firstChild);
  }
  if(document.body)build();else document.addEventListener('DOMContentLoaded',build);
})();
