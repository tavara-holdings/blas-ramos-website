/* AMOS, AI Chief of Staff to BLAS RAMOS. Live answers from /api/amos/ when it is switched on; prepared answers otherwise. */
(function () {
  'use strict';
  if (document.getElementById('amos')) return;
  var MAIL = 'blas@optimapraxis.com';
  var BOOK = ['Book BLAS RAMOS', '/#connect'], PDF = ['Speaker Profile (PDF)', '/downloads/BLAS-RAMOS-Speaker-Profile.pdf'];
  function book(p) { return ['Book this program', '/?program=' + encodeURIComponent(p) + '#connect']; }
  // k: words to match. a: answer, taken from the live site. l: links. n: next topics.
  var A = {
    programs: { t: 'Find a program', k: 'program programs topic topics talk talks offer training trainings workshop seminar', a: 'What is happening in your team? Pick the one that sounds closest.', n: ['dents', 'barriers', 'numbers', 'coach', 'gears', 'bricks'] },
    dents: { t: 'Leaders are losing trust or people', k: 'dent dents leading leadership leader trust talent retention attrition habits keynote signature', a: 'The Dents of Leading: Broken Parts of a Leader. It is about the small habits that quietly cost a leader trust, talent and targets, and what to put in their place.\nFormats: keynote, half-day, full-day or 2-day.', l: [['See the program', '/programs/the-dents-of-leading/'], ['Which dent is yours?', '/diary/which-dent-is-yours/'], book('The Dents of Leading')], n: ['formats', 'fees'] },
    barriers: { t: 'Teams work in silos', k: 'silo silos barrier barriers breaking team teams teamwork morale motivation collaboration', a: 'Breaking the Barriers, a 2-day program. It breaks through limiting team mindsets to rebuild momentum, morale and motivation across functions.', l: [['See the program', '/programs/breaking-the-barriers/'], book('Breaking the Barriers')], n: ['fees', 'programs'] },
    numbers: { t: 'Decisions are made on gut feel', k: 'number numbers data literacy analytics decision decisions sense gut dashboard metrics', a: 'Making Sense of the Numbers. It teaches non-technical leaders to read the numbers with clarity, confidence and credibility.', l: [['See the program', '/programs/making-sense-of-the-numbers/'], book('Making Sense of the Numbers')], n: ['fees', 'programs'] },
    coach: { t: 'Managers do everything themselves', k: 'coach coaches manager managers bottleneck delegate delegation', a: 'Coach the Coach. It coaches managers to coach, growing people, potential and performance.', l: [['See the program', '/programs/coach-the-coach/'], book('Coach the Coach')], n: ['fees', 'programs'] },
    gears: { t: 'Careers are stuck', k: 'career careers shift shifting gear gears stuck second drive change job', a: 'Shifting Gears: Starting Your Second Drive. It is for professionals facing a career change or a career shift.', l: [['See the program', '/programs/shifting-gears/'], book('Shifting Gears')], n: ['fees', 'programs'] },
    bricks: { t: 'People work hard but are not aligned', k: 'brick bricks laying align aligned alignment accountability ownership culture misaligned', a: 'Laying the Bricks: From Doing the Job to Building What Lasts. It turns misaligned effort into alignment, accountability and ambition.', l: [['See the program', '/programs/laying-the-bricks/'], book('Laying the Bricks')], n: ['fees', 'programs'] },
    book: { t: 'Book BLAS RAMOS', k: 'book booking hire invite availability available schedule date dates reserve engage', a: 'Tell us your date, place, audience and format. BLAS RAMOS will reply to your email. I cannot confirm dates.', l: [BOOK, ['Email ' + MAIL, 'mailto:' + MAIL]], n: ['fees', 'formats'] },
    fees: { t: 'Fees', k: 'fee fees price prices pricing cost costs rate rates much budget quote quotation magkano', a: 'Fees are on request. Send your date, audience size and format, and BLAS RAMOS will reply.', l: [BOOK], n: ['formats', 'programs'] },
    formats: { t: 'Formats and lengths', k: 'format formats length long hours duration virtual online hybrid person half full day days zoom', a: 'Keynote, half-day (4 hours), full-day (8 hours) and 2-day (16 hours), available in person, virtual or hybrid. Every session is built for the audience in a free pre-event call.', l: [BOOK], n: ['fees', 'where'] },
    where: { t: 'Where he speaks', k: 'where speak speaks singapore asia location based travel country countries abroad overseas international manila philippines province', a: 'He is based in the Philippines and speaks worldwide, in person, virtual or hybrid.', l: [BOOK], n: ['audiences', 'fees'] },
    audiences: { t: 'Who he speaks to', k: 'audience audiences industry industries government academe school university private sector client clients companies spoken', a: 'Government, academe and private sector audiences. He has spoken to thousands of professionals, for organizations including Sun Life Philippines, San Miguel, DOST and Angkas.', l: [PDF], n: ['who', 'programs'] },
    who: { t: 'About BLAS RAMOS', k: 'who blas ramos about bio biography experience credentials credential certification founder profile speaker', a: 'BLAS RAMOS is a Philippines-based professional speaker, innovator and transformation partner with 20+ years of global experience across 12 industries, and founder of 8 live platforms.', l: [PDF, ['Read his Diary', '/diary/']], n: ['programs', 'services', 'audiences'] },
    services: { t: 'Coaching and consulting', k: 'service services coaching mentorship mentor mentoring consulting consultant consultancy advisory executive writing', a: 'Besides speaking, he offers transformation workshops, executive coaching, leadership mentorship, management consulting, team training programs and thought leadership.', l: [['Transformation Workshops', '/services/transformation-workshops/'], ['Executive Coaching', '/services/executive-coaching/'], ['Leadership Mentorship', '/services/leadership-mentorship/'], ['Management Consulting', '/services/management-consulting/'], ['Team Training Programs', '/services/team-training-programs/'], ['Thought Leadership', '/services/thought-leadership/']], n: ['book'] },
    record: { t: 'His track record', k: 'recruiter recruiting recruit role position resume cv background linkedin track record', a: '20+ years driving enterprise transformation across APAC and global markets, in 12 industries. He raised SLA compliance from 75% to 95%. He is a graduate of the ICD Professional Directors Program and the CMC Program.', l: [['See his experience', '/#track'], PDF, ['LinkedIn', 'https://www.linkedin.com/in/johnblasramos/']], n: ['who', 'audiences'] },
    restart: { k: 'lost laid layoff retrenched fired natanggal nawalan', a: 'I am sorry. That is hard. BLAS RAMOS writes: "Eight times I had to start over." And if you are facing your own restart, you do not have to face it alone.', l: [['Why I Started This', '/diary/why-i-started/'], ['IN & OUT', '/diary/in-and-out/']] },
    crisis: { k: '', a: 'I am an AI and not able to give the help you deserve right now. Please contact local emergency services or someone you trust now.' },
    platforms: { t: 'His 8 platforms', k: 'platform platforms venture ventures tavara optima praxis solomon teknika startup app apps company', a: '8 live platforms in 8 months, with zero outside investors. He founded TAVARA HOLDINGS, OPTIMA PRAXIS and SOLOMON TEKNIKA.', l: [['See the platforms', '/#platforms']], n: ['who'] },
    diary: { t: 'The Diary', k: 'diary story stories blog article articles read journey', a: 'The Diary holds his own stories of falling, starting over and building.', l: [['Open the Diary', '/diary/'], ['Which dent is yours?', '/diary/which-dent-is-yours/']], n: ['who', 'programs'] },
    me: { t: 'Who is AMOS?', k: 'amos you your robot bot human real ai assistant name privacy', a: 'I am AMOS, the AI Chief of Staff to BLAS RAMOS. I am not a person. I answer from what is on this website, and BLAS RAMOS will reply to your email.', n: ['programs', 'book'] },
    hello: { k: 'hi hello hey kumusta kamusta morning afternoon evening', a: 'Hello. How can I help you today?', n: ['programs', 'book', 'who', 'services'] },
    thanks: { k: 'thanks thank salamat', a: 'You are welcome. Anything else?', n: ['programs', 'book'] }
  };
  var css = '#amos{position:fixed;right:20px;bottom:20px;z-index:900;font-family:Inter,system-ui,sans-serif}' +
    '#amos *{box-sizing:border-box}#amos button{font:inherit;cursor:pointer}' +
    '#amos-open{display:flex;align-items:center;gap:.6rem;background:#0B1730;color:#fff;border:2px solid #fff;border-radius:40px;padding:.45rem 1.1rem .45rem .45rem;box-shadow:0 6px 24px rgba(11,23,48,.35);text-align:left}' +
    '#amos-open b{display:block;font-size:.95rem;line-height:1.15}#amos-open small{display:block;font-size:.72rem;opacity:.85;line-height:1.2}' +
    '.amos-av{width:48px;height:48px;border-radius:50%;object-fit:cover;flex-shrink:0;display:block}#amos-head .amos-av{width:56px;height:56px}' +
    '#amos-box{display:none;flex-direction:column;width:380px;max-width:calc(100vw - 24px);height:min(600px,calc(100vh - 40px));height:min(600px,calc(100dvh - 40px));background:#fff;border-radius:16px;overflow:hidden;box-shadow:0 14px 50px rgba(11,23,48,.38);color:#2A2D35}' +
    '#amos.on #amos-box{display:flex}#amos.on #amos-open{display:none}' +
    '#amos-head{display:flex;align-items:center;gap:.75rem;background:#0B1730;color:#fff;padding:.9rem 1rem}#amos-head b{display:block;font-size:1.05rem;line-height:1.2}#amos-head small{font-size:.8rem;opacity:.9}' +
    '#amos-x{margin-left:auto;width:44px;height:44px;border:0;background:none;color:#fff;font-size:1.6rem!important;line-height:1}' +
    '#amos-log{flex:1;overflow-y:auto;padding:1rem;background:#FBF9F7}' +
    '.amos-m{max-width:88%;padding:.75rem .95rem;border-radius:14px;margin:0 0 .7rem;font-size:.95rem;line-height:1.55;white-space:pre-line;background:#fff;border:1px solid #E8E4DF}' +
    '.amos-u{margin-left:auto;width:fit-content;background:#0B1730;color:#fff;border-color:#0B1730}' +
    '.amos-l{display:flex;flex-direction:column;gap:.35rem;margin-top:.6rem}.amos-l a{color:#B0182A;font-weight:600;text-decoration:underline;text-underline-offset:3px;padding:.15rem 0}' +
    '.amos-n{display:flex;flex-wrap:wrap;gap:.45rem;margin:0 0 1rem}.amos-n button{background:#fff;border:1.5px solid #0B1730;color:#0B1730;border-radius:20px;padding:.5rem .9rem;font-size:.88rem;text-align:left}.amos-n button:hover{background:#0B1730;color:#fff}' +
    '#amos-f{display:flex;gap:.5rem;padding:.7rem .8rem;border-top:1px solid #E8E4DF;background:#fff}#amos-i{flex:1;min-width:0;border:1.5px solid #B9BDC8;border-radius:22px;padding:.65rem 1rem;font:inherit;font-size:1rem;color:#2A2D35;background:#fff}' +
    '#amos-f button{border:0;border-radius:22px;background:#C41E30;color:#fff;font-weight:700;padding:0 1.1rem}#amos-p{font-size:.74rem;color:#5C6070;text-align:center;padding:0 .8rem .6rem;margin:0;background:#fff}' +
    '.amos-m a{color:#B0182A;font-weight:600;text-decoration:underline;text-underline-offset:3px}.amos-w{color:#5C6070}#amos :focus-visible{outline:3px solid #FF6B7A;outline-offset:2px}@media(max-width:480px){#amos{right:12px;bottom:12px}#amos-open span{display:none}#amos-open{padding:3px}#amos-open .amos-av{width:54px;height:54px}}@media print{#amos{display:none}}';
  function el(tag, props, kids) {
    var e = document.createElement(tag);
    for (var p in props || {}) p in e ? e[p] = props[p] : e.setAttribute(p, props[p]);
    (kids || []).forEach(function (c) { e.appendChild(typeof c === 'string' ? document.createTextNode(c) : c); });
    return e;
  }
  var av = function () { return el('img', { className: 'amos-av', src: '/images/amos.jpg?v=2', alt: '', width: 48, height: 48 }); };
  var log = el('div', { id: 'amos-log', role: 'log', 'aria-live': 'polite' });
  var inp = el('input', { id: 'amos-i', type: 'text', maxLength: 600, autocomplete: 'off', placeholder: 'Ask about programs or booking', 'aria-label': 'Ask AMOS a question' });
  var opener = el('button', { id: 'amos-open', type: 'button', 'aria-expanded': 'false', 'aria-controls': 'amos-box', 'aria-label': 'Ask AMOS, AI Chief of Staff' }, [av(), el('span', {}, [el('b', {}, ['Ask AMOS']), el('small', {}, ['AI Chief of Staff'])])]);
  var close = el('button', { id: 'amos-x', type: 'button', 'aria-label': 'Close AMOS' }, ['\u00d7']);
  var form = el('form', { id: 'amos-f' }, [inp, el('button', { type: 'submit' }, ['Ask'])]);
  var note = el('p', { id: 'amos-p' }, ['Prepared answers from this site. Nothing you type is saved or sent.']);
  var live = false, busy = false, turns = [];
  var box = el('div', { id: 'amos-box', role: 'dialog', 'aria-label': 'AMOS, AI Chief of Staff to BLAS RAMOS' }, [
    el('div', { id: 'amos-head' }, [av(), el('div', {}, [el('b', {}, ['AMOS']), el('small', {}, ['AI Chief of Staff to BLAS RAMOS'])]), close]), log, form,
    note]);
  var root = el('div', { id: 'amos' }, [opener, box]);
  function say(a, extra) {
    var m = el('div', { className: 'amos-m' }, [a]);
    if (extra && extra.l) m.appendChild(el('div', { className: 'amos-l' }, extra.l.map(function (x) {
      var o = { href: x[1] }; if (/\.pdf$|^https:/.test(x[1])) { o.target = '_blank'; o.rel = 'noopener'; }
      var k = el('a', o, [x[0]]); k.addEventListener('click', function () { if (x[1].charAt(0) !== 'm' && !o.target) set(false); }); return k;
    })));
    log.appendChild(m);
    if (extra && extra.n) log.appendChild(el('div', { className: 'amos-n' }, extra.n.map(function (id) {
      var b = el('button', { type: 'button' }, [A[id].t]); b.addEventListener('click', function () { if (busy) return; me(A[id].t); say(A[id].a, A[id]); turns.push({ role: 'user', content: A[id].t }, { role: 'assistant', content: A[id].a }); }); return b;
    })));
    log.scrollTop = Math.max(0, m.offsetTop - log.offsetTop - 60);
  }
  // Turns [name](link) into real links; only this site's pages and email are allowed
  function rich(node, t) {
    node.textContent = '';
    t.replace(/\u2014/g, ',').split(/(\[[^\]]+\]\([^)\s]+\))/).forEach(function (p) {
      var m = p.match(/^\[([^\]]+)\]\(([^)\s]+)\)$/);
      if (!m) { node.appendChild(document.createTextNode(p.replace(/\*\*/g, ''))); return; }
      var u = null;
      try { u = new URL(m[2].replace(/^https:\/\/blasramos\.com(?=\/|$)/, ''), location.origin); } catch (e) {}
      var ok = u && (u.origin === location.origin ? u.pathname + u.search + u.hash : m[2] === 'mailto:' + MAIL && m[2]);
      node.appendChild(ok ? el('a', { href: ok }, [m[1]]) : document.createTextNode(m[1]));
    });
  }
  function prepared(q) {
    var id = find(q);
    if (id) { say(A[id].a, A[id]); return A[id].a; }
    say('I do not have an answer ready for that. Please write to BLAS RAMOS directly.', { l: [['Email ' + MAIL, 'mailto:' + MAIL], BOOK], n: ['programs', 'fees'] }); return '';
  }
  function ask(q) {
    turns.push({ role: 'user', content: q });
    // someone in danger always gets the same careful answer at once
    if (!live || find(q) === 'crisis') { var a = prepared(q); if (a) turns.push({ role: 'assistant', content: a }); return; }
    busy = true; var got = '', m = el('div', { className: 'amos-m amos-w' }, ['One moment...']); log.appendChild(m); log.scrollTop = log.scrollHeight;
    fetch('/api/amos/', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ messages: turns.slice(-11), page: location.pathname }) }).then(function (r) {
      if (!r.ok || !r.body) throw new Error(r.status);
      var rd = r.body.getReader(), d = new TextDecoder();
      return (function next() { return rd.read().then(function (x) {
        if (x.done) return; got += d.decode(x.value, { stream: true }); m.classList.remove('amos-w');
        rich(m, got.replace(/\[[^\]]*(\]\([^)]*)?$/, '')); log.scrollTop = m.offsetTop - log.offsetTop - 60; return next(); }); })();
    }).then(function () { if (!got.trim()) throw new Error('empty'); rich(m, got); turns.push({ role: 'assistant', content: got }); })
      .catch(function () { m.remove(); turns.pop(); prepared(q); }).then(function () { busy = false; });
  }
  function me(t) { log.appendChild(el('div', { className: 'amos-m amos-u' }, [t])); }
  function find(q) {
    if (/suicid|kill myself|end my life|hurt myself|want to die|magpakamatay|ayoko na mabuhay/i.test(q)) return 'crisis';
    if (/\b(who|what) are you\b|\bare you (an? )?(ai|bot|robot|human|person|real)\b/i.test(q)) return 'me';
    var w = q.toLowerCase().replace(/[^a-z0-9\u00f1 ]/g, ' ').split(/\s+/), best = null, top = 0;
    // general words count less, so "how much is the leadership talk" reaches fees
    var weak = /^(who|you|your|about|talk|blas|ramos|day|change|team|teams|leader|leadership|company|ai|speaker|experience|name|read|full|half|training|philippines|job|person|real)$/;
    var strong = /^(fee|fees|price|prices|pricing|cost|costs|rate|rates|much|magkano|long|hours|budget|quote|book|booking|hire|invite|amos|robot|bot|human|lost|laid|layoff|retrenched|fired|natanggal|nawalan|recruiter)$/;
    for (var id in A) { var s = 0, k = ' ' + A[id].k + ' '; w.forEach(function (x) { if (x && k.indexOf(' ' + x + ' ') > -1) s += strong.test(x) ? 4 : weak.test(x) ? 1 : 2; }); if (s > top) { top = s; best = id; } }
    return best;
  }
  var checked = false;
  function check() {
    if (checked) return; checked = true;
    fetch('/api/amos/').then(function (r) { return r.ok ? r.json() : {}; }).then(function (x) {
      if (!x.live) return; live = true; inp.placeholder = 'Tell me what you need'; rich(note, 'AMOS is an AI and can make mistakes. Your messages go to our AI provider. Please do not share private details. [Privacy](/privacy/)');
    }).catch(function () {});
  }
  function set(on) {
    if (on) check();
    root.classList.toggle('on', on); opener.setAttribute('aria-expanded', on);
    if (on && !log.children.length) say('Hello. I am AMOS, the AI Chief of Staff to BLAS RAMOS. What brings you here today?', { n: ['programs', 'book', 'who', 'services'] });
    if (on) { if (window.innerWidth > 480) inp.focus(); else close.focus(); }
  }
  opener.addEventListener('click', function () { set(true); });
  close.addEventListener('click', function () { set(false); opener.focus(); });
  root.addEventListener('keydown', function (e) { if (e.key === 'Escape') { set(false); opener.focus(); } });
  form.addEventListener('submit', function (e) {
    e.preventDefault(); var q = inp.value.trim(); if (!q || busy) return; inp.value = ''; me(q); ask(q);
  });
  document.head.appendChild(el('style', {}, [css])); document.body.appendChild(root);
  window.__amos = { find: find, A: A };
})();
