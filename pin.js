// PIN screen. The PIN is checked by the Apps Script in your Google Sheet, so it isn't stored in this site.
(function(){
  var LEN=6, KEY='piggy-pin', handlers=[], pin='', lastMsg='';
  try{pin=sessionStorage.getItem(KEY)||''}catch(e){}
  window.pinCode=function(){return pin};
  window.whenUnlocked=function(fn){ handlers.push(fn); if(window.pinUnlocked) fn(); };
  window.lockAgain=function(why){ pin=''; window.pinUnlocked=false; try{sessionStorage.removeItem(KEY)}catch(e){}
    if(!document.getElementById('pin-lock')) build('Enter PIN', why==='LOCKED'?'Too many wrong tries. Wait 15 minutes.':'Wrong PIN'); };
  function done(p){ pin=p; window.pinUnlocked=true; try{sessionStorage.setItem(KEY,p)}catch(e){}
    var o=document.getElementById('pin-lock'); if(o) o.remove();
    document.documentElement.style.overflow=''; handlers.forEach(function(f){f()}); }
  async function check(p){
    if(!window.PIGGY_API) return 'NOT_SET';
    try{
      var r=await fetch(window.PIGGY_API,{method:'POST',headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify({action:'ping',pin:p})});
      var j=await r.json(); return j.ok?'OK':j.error;
    }catch(e){ return 'OFFLINE'; }
  }
  var css='#pin-lock{position:fixed;inset:0;z-index:99999;background:#F7F5F1;color:#344945;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:22px;font:16px/1.4 Inter,-apple-system,system-ui,sans-serif;padding:24px}'+
    '#pin-lock img{width:84px;height:84px;border-radius:20px}'+
    '#pin-lock .dots{display:flex;gap:14px}#pin-lock .dots i{width:14px;height:14px;border-radius:50%;border:2px solid #344945}#pin-lock .dots i.on{background:#344945}'+
    '#pin-lock .pad{display:grid;grid-template-columns:repeat(3,72px);gap:14px}'+
    '#pin-lock .pad button{height:72px;border-radius:50%;border:1px solid #E0DCD1;background:#fff;font-size:26px;color:#344945;cursor:pointer;padding:0}'+
    '#pin-lock .pad button.blank{visibility:hidden}#pin-lock .msg{min-height:22px;color:#b0613f;text-align:center;max-width:300px}'+
    '#pin-lock.shake .dots{animation:pinshake .35s}@keyframes pinshake{25%{transform:translateX(-8px)}75%{transform:translateX(8px)}}'+
    '#pin-lock.busy .dots i{animation:pinpulse 1s infinite}@keyframes pinpulse{50%{opacity:.35}}';
  var styled=false;
  function build(title,firstMsg){
    if(!styled){var st=document.createElement('style');st.textContent=css;document.head.appendChild(st);styled=true}
    var o=document.createElement('div');o.id='pin-lock';
    o.innerHTML='<img src="icon-192.png" alt=""><div class="t"></div><div class="dots"></div><div class="msg"></div><div class="pad"></div>';
    o.querySelector('.t').textContent=title||'Enter PIN';
    var dots=o.querySelector('.dots'),pad=o.querySelector('.pad'),msg=o.querySelector('.msg');msg.textContent=firstMsg||'';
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
        // Open right away; the app's first load checks the PIN and locks again if it's wrong.
        if(window.PIGGY_API){done(cur);return}
        var res='NOT_SET';
        msg.textContent=res==='BAD_PIN'?'Wrong PIN':res==='LOCKED'?'Too many wrong tries. Wait 15 minutes.':res==='OFFLINE'?'No connection. Try again.':res==='NOT_SET'?'The app is not linked to the sheet yet.':'Something went wrong: '+res;
        o.classList.add('shake');
        setTimeout(function(){o.classList.remove('shake');cur='';show();busy=false},400);}
    }
    document.addEventListener('keydown',function(e){if(!document.getElementById('pin-lock'))return;
      if(/^[0-9]$/.test(e.key))press(e.key);else if(e.key==='Backspace')press('⌫')});
    document.documentElement.style.overflow='hidden';
    document.body.insertBefore(o,document.body.firstChild);
  }
  if(pin){window.pinUnlocked=true;return}
  if(document.body)build();else document.addEventListener('DOMContentLoaded',function(){build()});
})();
