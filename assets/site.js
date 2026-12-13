(function(){
  var btn = document.getElementById('menu-btn');
  var nav = document.getElementById('mobile-nav');
  btn.addEventListener('click', function(){
    var open = nav.hidden;
    nav.hidden = !open;
    btn.setAttribute('aria-expanded', String(open));
    btn.textContent = open ? 'Close' : 'Menu';
  });
  nav.querySelectorAll('a').forEach(function(a){
    a.addEventListener('click', function(){ nav.hidden = true; btn.setAttribute('aria-expanded','false'); btn.textContent = 'Menu'; });
  });
  document.querySelectorAll('.copy').forEach(function(b){
    b.addEventListener('click', function(){
      var el = document.getElementById(b.dataset.copy);
      var text = el.textContent.trim();
      function reset(){ setTimeout(function(){ b.textContent = 'Copy'; }, 1600); }
      function fallback(){
        var r = document.createRange(); r.selectNodeContents(el);
        var s = window.getSelection(); s.removeAllRanges(); s.addRange(r);
        b.textContent = 'Selected'; reset();
      }
      try { navigator.clipboard.writeText(text).then(function(){ b.textContent = 'Copied'; reset(); }, fallback); }
      catch(e){ fallback(); }
    });
  });
})();
