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
