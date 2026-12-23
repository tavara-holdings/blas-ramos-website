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
})();

/* phone booking form: the optional event details open on tap */
(function(){var o=document.querySelectorAll('#connect .opt');if(!o.length||!matchMedia('(max-width:640px)').matches)return;
var f=o[0].closest('form'),b=document.createElement('button'),svc=document.getElementById('contact_service').closest('.bf');b.type='button';b.className='opt-btn';b.textContent='Add event details (optional)';b.setAttribute('aria-expanded','false');
f.classList.add('folded');svc.parentNode.insertBefore(b,svc.nextSibling);b.addEventListener('click',function(){f.classList.remove('folded');b.remove();o[0].querySelector('input').focus();});})();
