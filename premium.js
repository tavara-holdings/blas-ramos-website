/* v44: photos drift gently on scroll; program photos follow the pointer. Transform only. */
(function () {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var els = [].slice.call(document.querySelectorAll('[data-drift]')), on = false;
  function run() { on = false; var h = innerHeight; els.forEach(function (e) {
    var r = (e.parentNode.classList.contains('hero-stack') ? e.closest('.hero') : e.parentNode).getBoundingClientRect();
    if (r.bottom < -200 || r.top > h + 200) return;
    var p = e.closest('.hero') ? -r.top / h : (r.top + r.height / 2 - h / 2) / h;
    e.style.transform = 'translate3d(0,' + (p * +e.dataset.drift).toFixed(1) + 'px,0)'; }); }
  function ask() { if (!on) { on = true; requestAnimationFrame(run); } }
  addEventListener('scroll', ask, { passive: true }); addEventListener('resize', ask); run();
  var ix = document.querySelector('.px-index'), pk = document.querySelector('.px-peek');
  if (!ix || !pk || !matchMedia('(hover: hover) and (min-width: 1000px)').matches) return;
  var x = 0, y = 0, cx = 0, cy = 0, live = false;
  function follow() { cx += (x - cx) * .14; cy += (y - cy) * .14; pk.style.transform = 'translate3d(' + cx + 'px,' + cy + 'px,0)'; if (live) requestAnimationFrame(follow); }
  ix.addEventListener('mousemove', function (e) { x = Math.min(e.clientX + 28, innerWidth - 330); y = Math.min(e.clientY - 240 < 90 ? e.clientY + 30 : e.clientY - 240, innerHeight - 220);
    if (!live) { live = true; cx = x; cy = y; follow(); } });
  ix.addEventListener('mouseover', function (e) { var r = e.target.closest('.px-row'); if (!r) return; pk.classList.add('on');
    [].forEach.call(pk.children, function (i, n) { if (n === +r.dataset.i && !i.src) i.src = i.dataset.src; i.classList.toggle('on', n === +r.dataset.i); }); });
  ix.addEventListener('mouseleave', function () { pk.classList.remove('on'); live = false; });
})();

/* phone booking form: the optional event details open on tap */
(function(){var o=document.querySelectorAll('#connect .opt');if(!o.length||!matchMedia('(max-width:640px)').matches)return;
var f=o[0].closest('form'),b=document.createElement('button'),svc=document.getElementById('contact_service').closest('.bf');b.type='button';b.className='opt-btn';b.textContent='Add event details (optional)';b.setAttribute('aria-expanded','false');
f.classList.add('folded');svc.parentNode.insertBefore(b,svc.nextSibling);b.addEventListener('click',function(){f.classList.remove('folded');b.remove();o[0].querySelector('input').focus();});})();
