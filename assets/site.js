(function(){
  var btn = document.getElementById('menu-btn');
  var nav = document.getElementById('mobile-nav');
  var openText = btn.getAttribute('data-open') || 'Menu';
  var closeText = btn.getAttribute('data-close') || 'Close';
  btn.addEventListener('click', function(){
    var open = nav.hidden;
    nav.hidden = !open;
    btn.setAttribute('aria-expanded', String(open));
    btn.textContent = open ? closeText : openText;
  });
  nav.querySelectorAll('a').forEach(function(a){
    a.addEventListener('click', function(){ nav.hidden = true; btn.setAttribute('aria-expanded','false'); btn.textContent = openText; });
  });
  document.querySelectorAll('.copy').forEach(function(b){
    var label = b.getAttribute('data-label') || 'Copy';
    var done = b.getAttribute('data-done') || 'Copied';
    var sel = b.getAttribute('data-sel') || 'Selected';
    b.addEventListener('click', function(){
      var el = document.getElementById(b.dataset.copy);
      var text = el.textContent.trim();
      function reset(){ setTimeout(function(){ b.textContent = label; }, 1600); }
      function fallback(){
        var r = document.createRange(); r.selectNodeContents(el);
        var s = window.getSelection(); s.removeAllRanges(); s.addRange(r);
        b.textContent = sel; reset();
      }
      try { navigator.clipboard.writeText(text).then(function(){ b.textContent = done; reset(); }, fallback); }
      catch(e){ fallback(); }
    });
  });
})();
(function(){
  /* Open the question named in the address */
  function open(){ var id=decodeURIComponent(location.hash.slice(1)); var d=id&&document.getElementById(id); if(d&&d.tagName==='DETAILS'){ d.open=true; d.scrollIntoView({block:'start'}); } }
  window.addEventListener('hashchange',open); open();
  /* Search on the common questions page */
  var q=document.getElementById('q'); if(!q) return;
  var none=document.getElementById('q-none');
  q.addEventListener('input',function(){
    var ws=q.value.toLowerCase().replace(/\u064A/g,'\u06CC').replace(/\u0643/g,'\u06A9').split(/[\s\u200C]+/).filter(Boolean), any=false;
    document.querySelectorAll('[data-g]').forEach(function(g){
      var n=0; g.querySelectorAll('a[data-s]').forEach(function(a){ var ok=ws.every(function(w){return a.dataset.s.indexOf(w)>-1;}); a.parentNode.hidden=!ok; if(ok) n++; });
      g.hidden=!n; if(n) any=true;
    });
    none.hidden=any;
  });
})();
