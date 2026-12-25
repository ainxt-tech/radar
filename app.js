/* آفاق التقنية من ai.nxt — app.js (الجزء 1: الأساس، الرئيسية، الأخبار، التقرير، الإعدادات)
   بلا مكتبات. كل نص بيانات يدخل الصفحة عبر textContent فقط. لا مفاتيح API هنا. */
(function () {
'use strict';
var $ = function (i) { return document.getElementById(i); };
var LV = { 4: 'عاجل', 3: 'مهم جداً', 2: 'مهم', 1: 'عادي' };
var CATS = ['الكل', 'الذكاء الاصطناعي', 'الهواتف والأجهزة', 'الأمن السيبراني', 'البرمجيات والتطبيقات', 'الشركات الناشئة', 'الألعاب', 'الفضاء والعلوم', 'السيارات الكهربائية'];
CATS = CATS.concat(["الروبوتات", "إنترنت الأشياء", "الحوسبة الكمية", "أشباه الموصلات", "الحوسبة السحابية", "الطاقة والمناخ", "التقنيات الطبية والحيوية", "التقنيات التعليمية", "الواقع الممتد", "الشبكات والاتصالات", "التقنيات المالية", "المصادر المفتوحة", "الأتمتة الصناعية", "وكلاء الذكاء الاصطناعي", "المدن الذكية", "التقنيات الزراعية"]);
var TERMS = {"الذكاء الاصطناعي":"artificial intelligence|AI|machine learning","الأمن السيبراني":"cybersecurity|infosec|malware","الروبوتات": "robotics|humanoid|robot\\b|روبوت|机器人|ロボット", "إنترنت الأشياء": "internet of things|\\bIoT\\b|smart sensor|إنترنت الأشياء|物联网", "الحوسبة الكمية": "quantum|qubit|كمية|量子", "أشباه الموصلات": "semiconductor|chipmaking|microchip|أشباه الموصلات|半导体", "الحوسبة السحابية": "cloud computing|kubernetes|data center|الحوسبة السحابية", "الطاقة والمناخ": "renewable energy|clean energy|climate tech|الطاقة النظيفة", "التقنيات الطبية والحيوية": "biotech|medical device|genomics|تقنيات طبية", "التقنيات التعليمية": "edtech|educational technology|تقنيات التعليم", "الواقع الممتد": "augmented reality|virtual reality|mixed reality|الواقع الافتراضي", "الشبكات والاتصالات": "\\b5G\\b|\\b6G\\b|telecom|الاتصالات", "التقنيات المالية": "fintech|digital payment|التقنيات المالية", "المصادر المفتوحة": "open.source|مفتوح المصدر", "الأتمتة الصناعية": "industrial automation|smart factory|الأتمتة", "وكلاء الذكاء الاصطناعي": "agentic AI|AI agents?|وكلاء الذكاء", "المدن الذكية": "smart cit|المدن الذكية", "التقنيات الزراعية": "agritech|precision agriculture|تقنيات زراعية"};
function matches(i,q){var h=hay(i);return !q || h.includes(q.toLowerCase()) || Object.keys(TERMS).some(function(t){return t.includes(q) && q.length>2 && new RegExp(TERMS[t],"i").test(h);});}
var REGIONS = { gulf: 'الخليج', asia: 'آسيا', europe: 'أوروبا', america: 'أمريكا', africa: 'أفريقيا', other: 'أخرى' };
var DEV = ['model', 'repo', 'release', 'paper', 'tool'];
var KEY = { saved: 'radar-saved-v2', theme: 'radar-theme', set: 'radar-settings-v1' };
var mem = {};
var S = { items: [], tab: 'home', cat: 'الكل', q: '', lv: 0, rg: '', sr: '', pd: '', so: 'new', lim: 12,
  loading: false, err: '', seed: false, updated: '', sources: [], report: null, saved: [], open: {},
  set: { interval: 30, off: {} }, aiTab: 'model', ghTab: 'rising', ghLang: '', co: '' };
var timer = 0;

/* ---------- أدوات ---------- */
function store(k, v) { try { if (v === undefined) { var r = localStorage.getItem(k); return r ? JSON.parse(r) : null; } localStorage.setItem(k, JSON.stringify(v)); } catch (e) { if (v === undefined) return mem[k] || null; mem[k] = v; } }
function el(t, c, x) { var n = document.createElement(t); if (c) n.className = c; if (x != null) n.textContent = x; return n; }
function safeUrl(u) { try { var p = new URL(u); return /^https?:$/.test(p.protocol) ? p.href : ''; } catch (e) { return ''; } }
function num(v) { return v == null ? '—' : Number(v).toLocaleString('ar'); }
function fmtDate(s) { if (!s) return ''; try { return new Date(s).toLocaleDateString('ar', { day: 'numeric', month: 'long', year: 'numeric' }); } catch (e) { return s; } }
function fmtTime(s) { try { return new Date(s).toLocaleString('ar', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' }); } catch (e) { return s; } }
function toast(m) { var t = $('toast'); t.textContent = m; t.hidden = false; clearTimeout(toast.h); toast.h = setTimeout(function () { t.hidden = true; }, 2400); }
function copyText(text, msg) {
  function fb() { var ta = document.createElement('textarea'); ta.value = text; ta.style.cssText = 'position:fixed;opacity:0'; document.body.appendChild(ta); ta.select(); var ok = false; try { ok = document.execCommand('copy'); } catch (e) {} ta.remove(); toast(ok ? (msg || 'تم النسخ') : 'تعذّر النسخ، حدّد النص يدوياً'); }
  if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(function () { toast(msg || 'تم النسخ'); }, fb); else fb();
}
function share(it) { var t = it.title + '\n' + it.url; if (navigator.share) navigator.share({ title: it.title, url: it.url }).catch(function () { copyText(t, 'نُسخ الخبر ورابطه'); }); else copyText(t, 'نُسخ الخبر ورابطه'); }
function btn(label, cls, fn, aria) { var b = el('button', 'btn sm ' + (cls || ''), label); b.type = 'button'; if (aria) b.setAttribute('aria-label', aria); b.addEventListener('click', fn); return b; }
var EU = ['FR', 'DE', 'GB', 'NL', 'SE', 'ES', 'IT', 'CH', 'FI', 'NO'], AR = ['OM', 'SA', 'AE', 'QA', 'KW', 'BH', 'EG', 'JO'];
function origin(c) { c = String(c || '').toUpperCase(); return c === 'CN' ? 'صيني' : c === 'US' ? 'أمريكي' : EU.indexOf(c) > -1 ? 'أوروبي' : AR.indexOf(c) > -1 ? 'عربي' : ''; }
function tm(i) { var t = Date.parse(i.ts || i.fs); return isNaN(t) ? 0 : t; }
function ref() { var t = Date.parse(S.updated); return isNaN(t) ? Date.now() : t; }
function isNew(i) { var t = Date.parse(i.fs); return !isNaN(t) && ref() - t < 36 * 36e5; }
function hay(i) { return (i.title + ' ' + i.summary + ' ' + i.source + ' ' + i.cat + ' ' + i.company + ' ' + (i.tags||[]).join(' ')).toLowerCase(); }
function key(i) { return i.url.replace(/[#?].*$/, '').replace(/\/$/, '').toLowerCase(); }

/* ---------- توحيد البيانات: بنية news.json ---------- */
function nu(x) { return x == null || x === '' || isNaN(+x) ? null : +x; }
function norm(r) {
  if (!r) return null;
  var u = safeUrl(r.url), t = String(r.title || '').trim(); if (!u || !t) return null;
  var c = String(r.cat || ''); if (CATS.indexOf(c) < 1) c = 'الذكاء الاصطناعي';
  var k = ['model', 'repo', 'release', 'paper', 'tool'].indexOf(r.kind) > -1 ? r.kind : 'news';
  return { id: String(r.id || u), title: t, summary: String(r.summary || '').trim(), url: u, source: String(r.source || '').trim() || new URL(u).hostname,
    country: String(r.country || ''), region: REGIONS[r.region] ? r.region : 'other', cat: c, level: Math.min(4, Math.max(1, +r.level || 1)), n: Math.max(1, +r.n || 1),
    also: (Array.isArray(r.also) ? r.also : []).map(function (a) { return { source: String((a && a.source) || ''), url: safeUrl(a && a.url) }; }).filter(function (a) { return a.source; }).slice(0, 4),
    tags: Array.isArray(r.tags)?r.tags:[], kind: k, company: String(r.company || ''), ts: String(r.ts || ''), fs: String(r.fs || ''), off: !!r.off, sub: String(r.sub || ''),
    lg: String(r.lg || ''), st: nu(r.st), fk: nu(r.fk), gr: nu(r.gr), dl: nu(r.dl), prev: String(r.prev || ''), ver: String(r.ver || ''),
    sp: (Array.isArray(r.sp) ? r.sp : []).map(Number).filter(isFinite).slice(0, 30) };
}
function allowed(i) { var o = S.set.off; if (i.off && o.official) return false; if (DEV.indexOf(i.kind) > -1) return !o.dev; return !o[i.region]; }
function ofKind(k) { return S.items.filter(function (i) { return i.kind === k && allowed(i); }); }
function isSaved(it) { var k = key(it); return S.saved.some(function (s) { return key(s) === k; }); }
function toggleSave(it) {
  var k = key(it);
  if (isSaved(it)) { S.saved = S.saved.filter(function (s) { return key(s) !== k; }); toast('أُزيل من المحفوظات'); } else { S.saved.unshift(it); toast('تم الحفظ'); }
  store(KEY.saved, S.saved); render();
}

/* ---------- المكونات ---------- */
function spark(sp) {
  var ns = 'http://www.w3.org/2000/svg', s = document.createElementNS(ns, 'svg'); s.setAttribute('viewBox', '0 0 90 28'); s.setAttribute('aria-hidden', 'true');
  var p = document.createElementNS(ns, 'polyline');
  if (sp.length > 1) { var mn = Math.min.apply(null, sp), mx = Math.max.apply(null, sp), d = mx - mn || 1;
    p.setAttribute('points', sp.map(function (v, i) { return (i * 90 / (sp.length - 1)).toFixed(1) + ',' + (26 - (v - mn) / d * 24).toFixed(1); }).join(' ')); s.setAttribute('class', 'spark'); }
  else { p.setAttribute('points', '0,14 90,14'); s.setAttribute('class', 'spark flat'); }
  s.appendChild(p); return s;
}
function extractive(it) { var t = (it.summary || it.title).split(/(?<=[.!؟?])\s+/).filter(function (x) { return x.length > 20; }).slice(0, 4); return t.length ? t : [it.summary || it.title]; }
function card(it, inSaved, img) {
  var c = el('article', 'card'), m = el('div', 'meta');
  if (img && it.kind === 'news') { c.classList.add('compact-news'); c.appendChild(thumb(it.cat)); } else if (it.kind === 'news') { c.classList.add('compact-news'); c.appendChild(thumb(it.cat)); }
  m.appendChild(el('span', 'tag', it.cat));
  if (it.kind === 'model') { var o = origin(it.country); if (o) m.appendChild(el('span', 'tag org', o)); }
  if (isNew(it)) m.appendChild(el('span', 'badge new', 'جديد'));
  if (it.level >= 3) m.appendChild(el('span', 'badge' + (it.level === 4 ? ' hot' : ''), LV[it.level]));
  if (it.kind === 'news') { if (it.n > 1) m.appendChild(el('span', 'badge conf', 'ورد في ' + num(it.n) + ' مصادر')); else if (it.level >= 3 && !it.off) m.appendChild(el('span', 'badge unc', 'مصدر واحد')); }
  var d = fmtDate(it.ts || it.fs); if (d) m.appendChild(el('span', 'dt', d));
  c.appendChild(m); var title=el('h2',null,it.title); title.dir='auto'; c.appendChild(title); if(it.summary){var p=el('p','sum',it.summary);p.dir='auto';c.appendChild(p);}
  if (it.kind === 'release' && it.ver) { var v = el('div', 'ver'); if (it.prev) { v.appendChild(el('span', null, it.prev)); v.appendChild(el('i', null, '←')); } v.appendChild(el('span', null, it.ver)); c.appendChild(v); }
  if (it.kind === 'repo' || it.kind === 'model') {
    var nm = el('div', 'nums');
    function nn(l, x) { var sp = el('span'); sp.appendChild(el('b', null, num(x))); sp.appendChild(document.createTextNode(' ' + l)); nm.appendChild(sp); }
    nn(it.kind === 'repo' ? 'نجمة' : 'إعجاب', it.st); if (it.fk != null) nn('Fork', it.fk); if (it.dl != null) nn('تنزيل', it.dl); if (it.gr > 0) nn('نمو', it.gr); if (it.lg) nm.appendChild(el('span', null, it.lg));
    if (it.kind === 'repo') nm.appendChild(spark(it.sp)); c.appendChild(nm);
  }
  var s = el('div', 'src', 'المصدر: ' + it.source); if (it.also.length) { s.appendChild(document.createTextNode(' · وأيضاً: ')); it.also.forEach(function (a, i) { if (i) s.appendChild(document.createTextNode('، ')); if (a.url) { var l = el('a', null, a.source); l.href = a.url; l.target = '_blank'; l.rel = 'noopener noreferrer'; s.appendChild(l); } else s.appendChild(document.createTextNode(a.source)); }); }
  c.appendChild(s);
  if (S.open[it.id]) { var bx = el('div', 'sumbox'); bx.appendChild(el('p', 'src', 'ملخص آلي مبسّط من نص الخبر')); var ul = el('ul'); S.open[it.id].forEach(function (p) { ul.appendChild(el('li', null, p)); }); bx.appendChild(ul); c.appendChild(bx); }
  var a = el('div', 'acts');
  a.appendChild(btn('لخّص', '', function () { S.open[it.id] = extractive(it); render(); }, 'لخّص الخبر'));
  if (inSaved) a.appendChild(btn('حذف', '', function () { toggleSave(it); }, 'حذف من المحفوظات'));
  else { var sv = isSaved(it), b = btn(sv ? 'محفوظ' : 'حفظ', sv ? 'on' : '', function () { toggleSave(it); }, sv ? 'إزالة من المحفوظات' : 'حفظ'); b.setAttribute('aria-pressed', String(sv)); a.appendChild(b); }
  a.appendChild(btn('مشاركة', '', function () { share(it); }, 'مشاركة'));
  var l = el('a', 'btn sm', 'فتح المصدر'); l.href = it.url; l.target = '_blank'; l.rel = 'noopener noreferrer'; l.setAttribute('aria-label', 'فتح المصدر في تبويب جديد'); a.appendChild(l);
  c.appendChild(a); return c;
}
function grid(list, inSaved, img) { var g = el('div', 'grid'); list.forEach(function (i) { g.appendChild(card(i, inSaved, img)); }); return g; }
function stateBox(title, text, action) { var s = el('div', 'state'); s.appendChild(el('h3', null, title)); s.appendChild(el('p', null, text)); if (action) s.appendChild(action); return s; }
function section(title, desc, list, go) {
  var s = el('section', 'sec'), h = el('div', 'sec-h'); h.appendChild(el('h2', null, title));
  if (go) h.appendChild(btn('عرض الكل', '', function () { location.hash = '#/' + go; }, 'عرض كل ' + title)); s.appendChild(h);
  if (desc) s.appendChild(el('p', 'sec-d', desc));
  if (!list.length) s.appendChild(el('div', 'notice', 'لا شيء جديد في هذا القسم بعد آخر مزامنة.')); else s.appendChild(grid(list, false, true)); return s;
}
function sel(label, val, opts, fn) {
  var w = el('label', 'sel'); w.appendChild(el('span', null, label)); var s = el('select');
  opts.forEach(function (o) { var op = el('option', null, o[1]); op.value = o[0]; if (String(o[0]) === String(val)) op.selected = true; s.appendChild(op); });
  s.addEventListener('change', function () { fn(s.value); }); w.appendChild(s); return w;
}
function chipsRow(list, cur, fn) {
  var r = el('div', 'chips'); r.setAttribute('role', 'group');
  list.forEach(function (c) { var b = el('button', 'chip', c[1]); b.type = 'button'; b.setAttribute('aria-pressed', String(cur === c[0])); b.addEventListener('click', function () { fn(c[0]); }); r.appendChild(b); }); return r;
}

/* ---------- الصفحات: الرئيسية ---------- */
var P = {};
/* أيقونات الأقسام والإحصاء (مسارات ثابتة من الكود فقط، لا نصوص بيانات) */
var CI = { 'الذكاء الاصطناعي': '<path d="M12 3l2.5 6.5L21 12l-6.5 2.5L12 21l-2.5-6.5L3 12l6.5-2.5z"/>',
  'الهواتف والأجهزة': '<rect x="7" y="2.5" width="10" height="19" rx="2"/><path d="M11 18.5h2"/>',
  'الأمن السيبراني': '<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/>',
  'البرمجيات والتطبيقات': '<path d="M8 8l-4 4 4 4M16 8l4 4-4 4M13.5 6l-3 12"/>',
  'الشركات الناشئة': '<path d="M12 3c3 2 5 5 5 9l-3 3h-4l-3-3c0-4 2-7 5-9zM9 15l-3 5 4-1M15 15l3 5-4-1"/><circle cx="12" cy="10" r="1.5"/>',
  'الألعاب': '<path d="M6 9h12a3 3 0 0 1 3 3v3a2 2 0 0 1-3.4 1.4L16 15H8l-1.6 1.4A2 2 0 0 1 3 15v-3a3 3 0 0 1 3-3zM8 11v3M6.5 12.5h3"/>',
  'الفضاء والعلوم': '<circle cx="12" cy="12" r="4"/><ellipse cx="12" cy="12" rx="9.5" ry="3.5" transform="rotate(-25 12 12)"/>',
  'السيارات الكهربائية': '<path d="M5 16l1.5-5h11L19 16M4 16h16v3H4zM7 19v1.5M17 19v1.5"/>' };
var SI = { news: '<path d="M4 5h16v14H4zM8 9h8M8 13h8"/>', disc: CI['الذكاء الاصطناعي'], repo: '<path d="M8 8l-4 4 4 4M16 8l4 4-4 4"/>',
  model: '<path d="M12 3l8 4.5v9L12 21l-8-4.5v-9zM12 12l8-4.5M12 12v9M12 12L4 7.5"/>', rel: '<path d="M3 12V4h8l10 10-8 8z"/><circle cx="7.5" cy="8.5" r="1"/>' };
function ico(d) { var p = new DOMParser().parseFromString('<svg xmlns="http://www.w3.org/2000/svg">' + d + '</svg>', 'image/svg+xml').documentElement; var s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); s.setAttribute('viewBox', '0 0 24 24'); s.setAttribute('aria-hidden', 'true'); Array.prototype.forEach.call(p.childNodes, function (n) { s.appendChild(document.importNode(n, true)); }); return s; }
function thumb(cat) { var d = el('div', 'thumb t' + (Math.max(0, CATS.indexOf(cat)) % 3)); d.setAttribute('aria-hidden', 'true'); d.appendChild(ico(CI[cat] || CI['الذكاء الاصطناعي'])); return d; }
function ticker(list) {
  var t = el('div', 'ticker'); t.setAttribute('role', 'region'); t.setAttribute('aria-label', 'أخبار عاجلة'); t.appendChild(el('span', 'badge hot', 'عاجل'));
  var vw = el('div', 'tk-view'), tr = el('div', 'tk-track');
  [0, 1].forEach(function (k) { var g = el('div', 'tk-set'); if (k) g.setAttribute('aria-hidden', 'true');
    list.forEach(function (i) { var a = el('a', null, i.title); a.href = i.url; a.target = '_blank'; a.rel = 'noopener noreferrer'; if (k) a.tabIndex = -1; g.appendChild(a); }); tr.appendChild(g); });
  vw.appendChild(tr); t.appendChild(vw); return t;
}
function sidePanel(title, list, meta, go) {
  var p = el('div', 'panel'); p.appendChild(el('h3', null, title));
  if (!list.length) p.appendChild(el('p', 'sum', 'لا شيء بعد.'));
  else { var ul = el('ul', 'sl'); list.forEach(function (i) { var li = el('li'), a = el('a', null, i.title); a.href = i.url; a.target = '_blank'; a.rel = 'noopener noreferrer'; li.appendChild(a); var m = meta(i); if (m) li.appendChild(el('small', null, m)); ul.appendChild(li); }); p.appendChild(ul); }
  p.appendChild(btn('عرض الكل', '', function () { location.hash = '#/' + go; }, 'عرض كل ' + title)); return p;
}
function side() {
  var s = el('aside', 'side'); s.setAttribute('aria-label', 'لوحة جانبية');
  s.appendChild(sidePanel('نماذج صاعدة', ofKind('model').sort(function (a, b) { return (b.st || 0) - (a.st || 0) || tm(b) - tm(a); }).slice(0, 4), function (i) { return origin(i.country) || i.source; }, 'ai'));
  s.appendChild(sidePanel('GitHub الأكثر نمواً', ofKind('repo').sort(function (a, b) { return (b.gr || 0) - (a.gr || 0) || (b.st || 0) - (a.st || 0); }).slice(0, 4), function (i) { return i.gr > 0 ? '+' + num(i.gr) + ' نجمة' : i.st != null ? num(i.st) + ' نجمة' : i.lg; }, 'github'));
  s.appendChild(sidePanel('إصدارات جديدة', ofKind('release').sort(function (a, b) { return tm(b) - tm(a); }).slice(0, 4), function (i) { return i.ver ? (i.prev ? i.prev + ' ← ' : '') + i.ver : fmtDate(i.ts || i.fs); }, 'releases'));
  return s;
}
function topicImage(cat){var k=/روبوت|أتمتة/.test(cat)?'robot':/أمن|خصوصية/.test(cat)?'security':/إنترنت|شبكات|مدن|سحاب/.test(cat)?'network':/فضاء|علوم|كمية|طبية/.test(cat)?'science':/طاقة|زراع|سيارات/.test(cat)?'energy':/هواتف|أجهزة|واقع/.test(cat)?'device':/برمج|مصادر|تعليم|ألعاب/.test(cat)?'dev':'ai';var im=el('img','editorial-image');var photos={robot:'1485827404703-89b55fcc595e',security:'1558494949-ef010cbdcc31',network:'1519608487953-e999c86e7455',science:'1532094349884-543bc11b234d',energy:'1509391366360-2e959784a276',device:'1511707171634-5f897ff02aa9',dev:'1498050108023-c5249f4df085',ai:'1518770660439-4636190af475'};im.src='https://images.unsplash.com/photo-'+photos[k]+'?w=640&h=360&fit=crop&auto=format&q=75';im.referrerPolicy='no-referrer';im.onerror=function(){im.onerror=null;im.src='assets/topic-'+k+'.svg';};im.alt='';im.loading='lazy';im.width=640;im.height=320;return im;}
function resetNews(){S.cat='الكل';S.lv=0;S.rg='';S.sr='';S.pd='';S.so='new';S.q='';$('q').value='';}
function topicGrid(short){var g=el('div','topic-grid');var cats=short?['الذكاء الاصطناعي','الروبوتات','إنترنت الأشياء','الأمن السيبراني','الهواتف والأجهزة','الفضاء والعلوم']:CATS.slice(1);cats.forEach(function(t){var b=btn('','topic',function(){resetNews();S.cat=t;location.hash='#/news';if(S.tab==='news')render();});b.appendChild(topicImage(t));b.appendChild(el('span',null,t));g.appendChild(b);});return g;}
function ranked(a,b){return b.level-a.level || tm(b)-tm(a);}
function pageLink(label,route){var a=el('a','btn',label);a.href='#/'+route;return a;}
P.home=function(v){
  var h=el('section','welcome editorial-hero');var im=el('img','hero-photo');im.src='assets/horizon.webp';im.alt='كرة أرضية رقمية ترمز إلى متابعة التقنية عالميًا';h.appendChild(im);
  var copy=el('div','hero-copy');copy.appendChild(el('h1',null,'مرصد عربي لمستجدات التقنية والذكاء الاصطناعي'));copy.appendChild(el('p',null,'أخبار وأبحاث وأدوات وابتكارات من مصادرها، تساعد قطاعات التعليم والإدارة والبحث والتدريب والمجتمع على متابعة التغيير والاستفادة منه.'));
  var actions=el('div','hero-actions');actions.appendChild(pageLink('تصفّح المستجدات','news'));var useLink=pageLink('مجالات الاستفادة','use');useLink.classList.add('hero-secondary');actions.appendChild(useLink);copy.appendChild(actions);h.appendChild(copy);v.appendChild(h);
  var news=ofKind('news').sort(ranked);v.appendChild(section('أبرز أحداث اليوم','مختارات بحسب الأهمية في آخر تحديث متاح',news.slice(0,3),'news'));
  var t=el('section','sec');var head=el('div','sec-h');head.appendChild(el('h2',null,'اكتشف عالم التقنية'));head.appendChild(pageLink('جميع المجالات','explore'));t.appendChild(head);t.appendChild(topicGrid(true));v.appendChild(t);
  var audiences=el('section','sec audience-overview');var ah=el('div','sec-h');ah.appendChild(el('h2',null,'مرصد يخدم قطاعات متعددة'));ah.appendChild(pageLink('كيف يُستفاد منه؟','use'));audiences.appendChild(ah);audiences.appendChild(el('p','sec-d','تُختار المادة من المرصد بحسب الحاجة، ثم تُحوّل إلى معرفة أو نشاط أو تحليل أو فرصة تطوير.'));
  var ag=el('div','audience-grid');[['التعليم','مصادر حديثة لإثراء الدروس والبحوث والأنشطة وتنمية مهارات التحقق الرقمي.'],['الإدارة والتخطيط','متابعة الاتجاهات والتقنيات الناشئة لاستكشاف فرص التطوير ودعم النقاش والتخطيط.'],['البحث والتحليل','الوصول إلى أخبار وأبحاث وأدوات تساعد على رصد موضوع أو مقارنة مستجداته ومصادره.'],['التدريب وبناء القدرات','اختيار موضوعات وأدوات حديثة لتصميم لقاءات تدريبية ومجتمعات تعلم بحسب احتياج الجهة.']].forEach(function(x){var c=el('article','audience-card');c.appendChild(el('h3',null,x[0]));c.appendChild(el('p',null,x[1]));ag.appendChild(c);});audiences.appendChild(ag);v.appendChild(audiences);
  v.appendChild(section('أحدث الأخبار التقنية','',ofKind('news').sort(function(a,b){return tm(b)-tm(a);}).slice(0,6),'news'));
  [['أدوات وتطبيقات','tool','tools'],['أبحاث وابتكارات','paper','papers']].forEach(function(x){v.appendChild(section(x[0],'',ofKind(x[1]).slice(0,3),x[2]));});
  var extra=el('section','sec extra-links');extra.appendChild(el('h2',null,'اكتشافات أخرى'));[['مشاريع مفتوحة المصدر','github'],['نماذج الذكاء الاصطناعي','ai'],['تحديثات البرامج والمنتجات','releases'],['موجز الأخبار','report']].forEach(function(x){extra.appendChild(pageLink(x[0],x[1]));});v.appendChild(extra);
  var geo=el('section','sec');geo.appendChild(el('h2',null,'التقنية حول العالم'));var row=el('div','extra-links');[['سلطنة عمان','OM'],['الخليج','gulf'],['آسيا','asia'],['أوروبا','europe'],['أمريكا','america'],['أفريقيا','africa']].forEach(function(x){row.appendChild(btn(x[0],'',function(){resetNews();S.rg=x[1];location.hash='#/news';}));});geo.appendChild(row);v.appendChild(geo);
};
P.use=function(v){
  v.appendChild(el('h1',null,'مجالات الاستفادة من آفاق التقنية'));
  v.appendChild(el('p','use-intro','آفاق التقنية مرصد عام لمتابعة المستجدات التقنية والذكاء الاصطناعي. لا يقتصر على قطاع واحد؛ يمكن لكل جهة أن تبدأ من حاجتها، وتستكشف الأخبار أو الأبحاث أو الأدوات ذات الصلة، ثم ترجع إلى المصدر الأصلي وتوظف ما تعلمته في عملها.'));
  var s=el('section','sec');s.appendChild(el('h2',null,'من يمكنه الاستفادة؟'));var g=el('div','audience-grid');
  [['التعليم','يختار المعلم خبرًا أو بحثًا أو أداة مرتبطة بهدف الدرس، ثم يبني عليها سؤالًا أو نشاطًا أو مشروعًا. ويستخدم الطالب المرصد للتعرّف على المصدر والتاريخ وتحليل أثر التقنية وتطبيق الفكرة.'],['الإدارة وصنّاع القرار','تُتابع المستجدات والاتجاهات التقنية لاستكشاف فرص التطوير، وإثراء النقاش والتخطيط. تبقى مراجعة المصدر وتقييم ملاءمة التقنية من مسؤولية الجهة.'],['الباحثون والمحللون','تُستكشف موضوعات وأبحاث وأدوات من مصادر متعددة، وتُقارن تواريخها ومعلوماتها لتكوين سؤال بحث أو متابعة اتجاه تقني.'],['التدريب وبناء القدرات','تُستخدم الموضوعات والأدوات الحديثة لاختيار محاور ورش قصيرة أو لقاءات توعوية ومجتمعات تعلم. تنفذ الجهة التدريب وتكيّفه مع احتياج المشاركين.'],['المؤسسات والابتكار','تُتابع المشاريع مفتوحة المصدر والمنتجات والتحديثات بحثًا عن أفكار أولية لتجربة رقمية أو تطوير خدمة أو دراسة فرصة.'],['المهتمون والمجتمع','تُتابع التقنية بلغة عربية ومسارات منظمة، مع الرجوع إلى مصادر الأخبار والأبحاث لفهم الفرص والتحديات.']].forEach(function(x){var c=el('article','audience-card');c.appendChild(el('h3',null,x[0]));c.appendChild(el('p',null,x[1]));g.appendChild(c);});s.appendChild(g);v.appendChild(s);
  var flow=el('section','sec use-flow');flow.appendChild(el('h2',null,'طريقة استخدام المرصد'));flow.appendChild(el('p','sec-d','خطوات بسيطة تنقل المستجد من المتابعة إلى استفادة عملية.'));var steps=el('div','use-steps');[['حدّد الحاجة','ما الموضوع أو السؤال أو فرصة التطوير التي تبحث عنها؟'],['استكشف المجال','استخدم الأخبار أو المجالات التقنية أو الأدوات أو الأبحاث والبحث المتاح.'],['تحقّق من المصدر','راجع تاريخ المادة والجهة الناشرة وافتح الرابط الأصلي قبل اعتماد المعلومة.'],['حوّلها إلى عمل','صغ نشاطًا أو سؤالًا أو تحليلًا أو فكرة تدريب وتطوير تناسب سياقك.']].forEach(function(x,i){var c=el('article','use-step');c.appendChild(el('span','use-step-no',String(i+1)));c.appendChild(el('h3',null,x[0]));c.appendChild(el('p',null,x[1]));steps.appendChild(c);});flow.appendChild(steps);v.appendChild(flow);
  var fit=el('section','sec use-fit');fit.appendChild(el('h2',null,'مواءمة المبادرة مع فئات المرصد'));var fg=el('div','fit-grid');[['الفئة الرئيسية: منصات / مستودعات','منصة معلوماتية مفتوحة تنظّم مستجدات التقنية والذكاء الاصطناعي في مسارات للاستكشاف والوصول إلى المصادر.'],['فئة داعمة: عمل رقمي للرصد والحصر','يتابع موضوعات ومصادر ومستجدات رقمية، ويتيح استكشاف المحتوى وفق المجالات والموضوعات المتاحة.'],['أثر الاستخدام: التعليم والإدارة والتحليل والتدريب','تتحدد الاستفادة بحسب الجهة؛ يوفّر المرصد مادة للاستكشاف، بينما تنفذ الجهة النشاط أو التحليل أو التدريب المناسب.']].forEach(function(x){var c=el('article','fit-card');c.appendChild(el('h3',null,x[0]));c.appendChild(el('p',null,x[1]));fg.appendChild(c);});fit.appendChild(fg);v.appendChild(fit);
  var note=el('div','use-note');note.appendChild(el('strong',null,'ملاحظة عن دور الموقع'));note.appendChild(el('p',null,'آفاق التقنية يرصد موضوعات الذكاء الاصطناعي والتقنيات المتقدمة؛ ولا يعني ذلك أن تشغيل الموقع نفسه يعتمد على الذكاء الاصطناعي. كما أن المرصد نقطة بداية للاستكشاف، ويجب الرجوع إلى المصادر الأصلية وتقييمها بحسب سياق الاستخدام.'));v.appendChild(note);
};
P.explore=function(v){v.appendChild(el('h1',null,'المجالات التقنية'));v.appendChild(topicGrid(false));};
function discovery(v,k,title){v.appendChild(el('h1',null,title));var a=S.items.filter(function(i){return allowed(i)&&(!k||i.kind===k)&&matches(i,S.q.trim());}).sort(ranked);if(!a.length)v.appendChild(stateBox('لا نتائج','جرّب كلمة أخرى.'));v.appendChild(grid(a.slice(0,S.lim)));if(a.length>S.lim)v.appendChild(btn('عرض المزيد','',function(){S.lim+=12;render();}));}
P.tools=function(v){discovery(v,'tool','أدوات وتطبيقات');};P.papers=function(v){discovery(v,'paper','أبحاث وابتكارات');};P.search=function(v){discovery(v,'','نتائج البحث الشامل');};
/* ---------- الأخبار ---------- */
function newsList() {
  var q = S.q.trim().toLowerCase(), r = ref(), per = { '24': 864e5, '3': 3 * 864e5, '7': 7 * 864e5 }[S.pd];
  var a = ofKind('news').filter(function (i) {
    if (S.cat !== 'الكل' && i.cat !== S.cat && !i.tags.includes(S.cat)) return false; if (S.lv && i.level < S.lv) return false; if (S.rg && (S.rg==='OM'?i.country!=='OM':i.region !== S.rg)) return false;
    if (S.sr && i.source !== S.sr) return false; if (per && r - tm(i) > per) return false; return matches(i,q); });
  var f = { 'new': function (x, y) { return tm(y) - tm(x); }, imp: function (x, y) { return y.level - x.level || tm(y) - tm(x); }, conf: function (x, y) { return y.n - x.n || tm(y) - tm(x); } }[S.so];
  return a.sort(f);
}
function newsFilters(box) {
  box.appendChild(el('h1',null,'أخبار التقنية')); box.appendChild(sel('المجال التقني',S.cat,CATS.map(function(c){return [c,c];}),function(c){S.cat=c;S.lim=12;render();}));
  var srcs = {}; ofKind('news').forEach(function (i) { srcs[i.source] = 1; });
  var r = el('div', 'sels');
  r.appendChild(sel('الأهمية', S.lv, [[0, 'الكل'], [2, 'مهم فأعلى'], [3, 'مهم جداً فأعلى'], [4, 'عاجل فقط']], function (x) { S.lv = +x; S.lim = 12; render(); }));
  r.appendChild(sel('المنطقة', S.rg, [['', 'جميع المناطق'],['OM','سلطنة عمان']].concat(Object.keys(REGIONS).map(function (k) { return [k, REGIONS[k]]; })), function (x) { S.rg = x; S.lim = 12; render(); }));
  r.appendChild(sel('المصدر', S.sr, [['', 'الكل']].concat(Object.keys(srcs).sort().map(function (k) { return [k, k]; })), function (x) { S.sr = x; S.lim = 12; render(); }));
  r.appendChild(sel('الفترة', S.pd, [['', 'الكل'], ['24', 'آخر 24 ساعة'], ['3', 'آخر 3 أيام'], ['7', 'آخر أسبوع']], function (x) { S.pd = x; S.lim = 12; render(); }));
  r.appendChild(sel('الترتيب', S.so, [['new', 'الأحدث'], ['imp', 'الأهم'], ['conf', 'الأكثر تأكيداً']], function (x) { S.so = x; render(); }));
  box.appendChild(r);
}
P.news = function (v) {
  var all = newsList();
  if (!all.length) { v.appendChild(stateBox('لا نتائج مطابقة', 'جرّب كلمات أخرى أو غيّر الفلاتر.', btn('مسح الفلاتر', 'primary', function () { S.cat = 'الكل'; S.lv = 0; S.rg = ''; S.sr = ''; S.pd = ''; S.q = ''; $('q').value = ''; render(); }))); return; }
  v.appendChild(grid(all.slice(0, S.lim), false, true));
  if (all.length > S.lim) { var m = el('button', 'btn more', 'تحميل المزيد (' + num(all.length - S.lim) + ')'); m.type = 'button'; m.addEventListener('click', function () { S.lim += 12; render(); }); v.appendChild(m); }
};

/* ---------- التقرير اليومي ---------- */
function reportData() {
  var news = ofKind('news'), rp = S.report || {}, byId = {}; S.items.forEach(function (i) { byId[i.id] = i; });
  var top = (Array.isArray(rp.top) ? rp.top.map(function (id) { return byId[id]; }).filter(Boolean) : []);
  if (!top.length) top = news.slice().sort(function (a, b) { return b.level - a.level || b.n - a.n || tm(b) - tm(a); }).slice(0, 5);
  var mods = ofKind('model').sort(function (a, b) { return (b.st || 0) - (a.st || 0); }), repos = ofKind('repo').sort(function (a, b) { return (b.gr || 0) - (a.gr || 0) || (b.st || 0) - (a.st || 0); });
  return { rp: rp, top: top.slice(0, 5), model: mods[0], repo: repos[0] };
}
P.report = function (v) {
  var d = reportData(), a = el('article', 'art'); a.appendChild(el('span', 'tag', 'التقرير اليومي · ' + fmtDate(S.updated || Date.now())));
  a.appendChild(el('h1', null, d.rp.title || 'ملخص اليوم: ما يهمّك في التقنية'));
  if (d.rp.text) String(d.rp.text).split('\n').forEach(function (p) { if (p.trim()) a.appendChild(el('p', null, p)); });
  a.appendChild(el('h2', null, 'أهم 5 أخبار'));
  if (!d.top.length) a.appendChild(el('p', null, 'لا أخبار كافية لبناء التقرير بعد.')); else { var ol = el('ol'); d.top.forEach(function (i) { var li = el('li'), l = el('a', null, i.title); l.href = i.url; l.target = '_blank'; l.rel = 'noopener noreferrer'; li.appendChild(l); li.appendChild(el('small', null, ' · ' + i.source)); ol.appendChild(li); }); a.appendChild(ol); }
  var g = el('div', 'grid');
  [['أبرز نموذج', d.model], ['أبرز مستودع', d.repo]].forEach(function (x) { var p = el('div', 'panel'); p.appendChild(el('span', 'tag', x[0])); if (x[1]) { var l = el('a', null, x[1].title); l.href = x[1].url; l.target = '_blank'; l.rel = 'noopener noreferrer'; var h = el('h3'); h.appendChild(l); p.appendChild(h); if (x[1].summary) p.appendChild(el('p', null, x[1].summary)); } else p.appendChild(el('p', null, 'لا بيانات بعد.')); g.appendChild(p); });
  a.appendChild(g); a.appendChild(el('h2', null, 'ما يجب متابعته غداً'));
  if (Array.isArray(d.rp.watch) && d.rp.watch.length) { var ul = el('ol'); d.rp.watch.forEach(function (w) { ul.appendChild(el('li', null, String(w))); }); a.appendChild(ul); } else a.appendChild(el('p', null, 'تظهر نقاط المتابعة عندما يولّدها سكربت التحديث.'));
  var ac = el('div', 'acts');
  ac.appendChild(btn('نسخ التقرير', 'primary', function () { copyText([d.rp.title || 'التقرير اليومي'].concat(d.top.map(function (i, n) { return (n + 1) + '. ' + i.title + ' (' + i.source + ')'; })).join('\n'), 'نُسخ التقرير'); }));
  ac.appendChild(btn('نص منشور إنستجرام', '', function () {
    var t = d.top; if (!t.length) { toast('لا أخبار كافية'); return; }
    var out = [t[0].title, ''].concat(t.slice(1, 4).map(function (i) { return '• ' + i.title; }));
    if (d.rp.why) out.push('', 'لماذا يهمك؟ ' + d.rp.why); out.push('', 'المصدر: ' + t[0].source, '#ai_nxt'); copyText(out.join('\n'), 'نُسخ نص المنشور'); }));
  a.appendChild(ac); v.appendChild(a);
};

/* ---------- الإعدادات والمصادر ---------- */
var GROUPS = [['gulf', 'الخليج'], ['asia', 'آسيا'], ['europe', 'أوروبا'], ['america', 'أمريكا'], ['africa', 'أفريقيا'], ['official', 'المصادر الرسمية للشركات'], ['dev', 'GitHub وHugging Face']];
function saveSet() { store(KEY.set, S.set); }
P.settings = function (v) {
  var a = el('div', 'art'); a.appendChild(el('h1', null, 'الإعدادات والمصادر'));
  var p = el('div', 'panel'); p.appendChild(el('h3', null, 'مجموعات المصادر'));
  GROUPS.forEach(function (g) { var r = el('label', 'row'); r.appendChild(el('span', null, g[1])); var c = el('input'); c.type = 'checkbox'; c.checked = !S.set.off[g[0]]; c.addEventListener('change', function () { if (c.checked) delete S.set.off[g[0]]; else S.set.off[g[0]] = 1; saveSet(); toast('حُفظ الإعداد'); }); r.appendChild(c); p.appendChild(r); });
  a.appendChild(p);
  var q = el('div', 'panel'); q.appendChild(el('h3', null, 'فترة التحديث التلقائي'));
  q.appendChild(chipsRow([[15, '15 دقيقة'], [30, '30 دقيقة'], [60, 'ساعة'], [180, '3 ساعات']], S.set.interval, function (x) { S.set.interval = x; saveSet(); schedule(); render(); })); a.appendChild(q);
  var th = el('div', 'panel'); th.appendChild(el('h3', null, 'المظهر'));
  th.appendChild(chipsRow([['dark', 'داكن'], ['light', 'فاتح']], document.documentElement.getAttribute('data-theme'), function (x) { applyTheme(x); store(KEY.theme, x); render(); })); a.appendChild(th);
  var sv = el('div', 'panel'); sv.appendChild(el('h3', null, 'المحفوظات')); sv.appendChild(el('p', 'sum', 'تُحفظ في متصفحك فقط. صدّرها لنقلها إلى جهاز آخر.'));
  var ac = el('div', 'acts');
  ac.appendChild(btn('تصدير', '', function () { var u = URL.createObjectURL(new Blob([JSON.stringify(S.saved, null, 1)], { type: 'application/json' })), l = document.createElement('a'); l.href = u; l.download = 'radar-saved.json'; document.body.appendChild(l); l.click(); l.remove(); setTimeout(function () { URL.revokeObjectURL(u); }, 1000); }));
  var f = el('input'); f.type = 'file'; f.accept = 'application/json'; f.className = 'hide'; f.setAttribute('aria-label', 'استيراد المحفوظات');
  f.addEventListener('change', function () { var file = f.files[0]; if (!file) return; var rd = new FileReader(); rd.onload = function () { try { var arr = JSON.parse(rd.result).map(function (x) { return norm(x); }).filter(Boolean), n = 0; arr.forEach(function (i) { if (!isSaved(i)) { S.saved.push(i); n++; } }); store(KEY.saved, S.saved); toast('استُوردت ' + num(n) + ' عناصر'); render(); } catch (e) { toast('الملف غير صالح'); } }; rd.readAsText(file); });
  ac.appendChild(btn('استيراد', '', function () { f.click(); })); ac.appendChild(f); sv.appendChild(ac); a.appendChild(sv);
  var h = el('div', 'panel'); h.appendChild(el('h3', null, 'حالة المصادر'));
  if (!S.sources.length) h.appendChild(el('p', 'sum', 'لا قائمة مصادر في news.json بعد. يكتبها سكربت التحديث في المرحلة 3.'));
  S.sources.forEach(function (s) { var r = el('div', 'row'); r.appendChild(el('span', null, s.name)); r.appendChild(el('span', s.ok === true ? 'ok' : s.ok === false ? 'fail' : 'src', s.ok === true ? 'يعمل' : s.ok === false ? 'فشل' + (s.err ? ': ' + s.err : '') : 'لم يُختبر')); h.appendChild(r); });
  a.appendChild(h); v.appendChild(a);
};

/* ---------- بقية الصفحات: الذكاء الاصطناعي ---------- */
function searchFilter(list) { var q = S.q.trim().toLowerCase(); return q ? list.filter(function (i) { return hay(i).indexOf(q) > -1; }) : list; }
function newest(a, b) { return (isNew(b) - isNew(a)) || tm(b) - tm(a); }
var AI_TABS = [['model', 'نماذج'], ['agent', 'وكلاء'], ['tool', 'أدوات'], ['paper', 'أوراق بحثية'], ['skill', 'مهارات']];
P.ai = function (v) {
  var tabs = chipsRow(AI_TABS, S.aiTab, function (x) { S.aiTab = x; render(); }); v.appendChild(tabs);
  var all = S.items.filter(allowed).filter(function (i) {
    var t = S.aiTab; if (t === 'model') return i.kind === 'model'; if (t === 'paper') return i.kind === 'paper';
    if (t === 'agent') return i.kind === 'tool' && i.sub === 'agent'; if (t === 'skill') return i.kind === 'tool' && i.sub === 'skill';
    return i.kind === 'tool' && i.sub !== 'agent' && i.sub !== 'skill'; });
  var list = searchFilter(all).sort(newest);
  if (!list.length) { v.appendChild(stateBox('لا عناصر في هذا التبويب بعد', 'تظهر هنا بعد أول تشغيل ناجح لسكربت التحديث.')); return; }
  v.appendChild(grid(list, false));
};

/* ---------- GitHub ---------- */
P.github = function (v) {
  var base = ofKind('repo'), langs = {}; base.forEach(function (i) { if (i.lg) langs[i.lg] = 1; });
  var bar = el('div', 'sels');
  bar.appendChild(chipsRow([['rising', 'صاعدة'], ['new', 'جديدة']], S.ghTab, function (x) { S.ghTab = x; render(); }));
  bar.appendChild(sel('اللغة', S.ghLang, [['', 'الكل']].concat(Object.keys(langs).sort().map(function (k) { return [k, k]; })), function (x) { S.ghLang = x; render(); }));
  v.appendChild(bar);
  var list = searchFilter(base.filter(function (i) { return !S.ghLang || i.lg === S.ghLang; }));
  list.sort(S.ghTab === 'rising' ? function (a, b) { return (b.gr || 0) - (a.gr || 0) || (b.st || 0) - (a.st || 0); } : newest);
  if (!list.length) { v.appendChild(stateBox('لا مستودعات مطابقة', 'جرّب لغة أخرى أو امسح البحث.')); return; }
  v.appendChild(grid(list, false));
};

/* ---------- الإصدارات ---------- */
P.releases = function (v) {
  var list = searchFilter(ofKind('release')).sort(function (a, b) { return tm(b) - tm(a); });
  if (!list.length) { v.appendChild(stateBox('لا إصدارات بعد', 'تظهر هنا آخر إصدارات المشاريع المراقبة بعد أول تشغيل ناجح.')); return; }
  v.appendChild(grid(list, false));
};

/* ---------- الشركات ---------- */
var COMPANIES = ['Google', 'NVIDIA', 'OpenAI', 'Anthropic', 'Meta', 'Microsoft', 'Alibaba', 'Tencent', 'Baidu', 'DeepSeek', 'Samsung'];
P.companies = function (v) {
  var items = S.items.filter(allowed), cnt = {}; items.forEach(function (i) { if (i.company) cnt[i.company.toLowerCase()] = (cnt[i.company.toLowerCase()] || 0) + 1; });
  var tiles = el('div', 'tiles');
  COMPANIES.forEach(function (c) { var b = el('button', 'tile'); b.type = 'button'; b.setAttribute('aria-pressed', String(S.co === c)); b.appendChild(el('span', 'mk', c.slice(0, 2))); b.appendChild(el('b', null, c)); b.appendChild(el('small', null, num(cnt[c.toLowerCase()] || 0) + ' عناصر')); b.addEventListener('click', function () { S.co = S.co === c ? '' : c; render(); }); tiles.appendChild(b); });
  v.appendChild(tiles);
  if (!S.co) { v.appendChild(el('p', 'sec-d', 'اضغط على شركة لعرض آخر أخبارها.')); return; }
  var list = items.filter(function (i) { return i.company.toLowerCase() === S.co.toLowerCase(); }).sort(function (a, b) { return tm(b) - tm(a); });
  var h = el('h2', null, 'آخر أخبار ' + S.co); v.appendChild(h);
  if (!list.length) v.appendChild(stateBox('لا أخبار لهذه الشركة بعد', 'تُنسب الأخبار للشركة عند ذكرها في العنوان أو الملخص.')); else v.appendChild(grid(list, false));
};

/* ---------- المحفوظات ---------- */
P.saved = function (v) {
  var list = searchFilter(S.saved);
  if (!S.saved.length) { v.appendChild(stateBox('لا توجد عناصر محفوظة', 'اضغط «حفظ» على أي بطاقة لتظهر هنا.', (function () { var a = el('a', 'btn primary', 'تصفّح الأخبار'); a.href = '#/news'; return a; })())); return; }
  if (!list.length) { v.appendChild(stateBox('لا نتائج مطابقة', 'جرّب كلمات أخرى.')); return; }
  v.appendChild(grid(list, true));
};

/* ---------- العرض والتوجيه ---------- */
var ROUTES = ['explore','tools','papers','search','home', 'news', 'ai', 'github', 'releases', 'companies', 'report', 'saved', 'settings', 'use'];
var SEARCH_ON = { home: 1, news: 1, ai: 1, github: 1, releases: 1, saved: 1 };
var PH = { home: 'ابحث في الأخبار: شركة، منتج، مشروع…', news: 'ابحث في الأخبار…', ai: 'ابحث في الذكاء الاصطناعي…', github: 'ابحث في المستودعات…', releases: 'ابحث في الإصدارات…', saved: 'ابحث في المحفوظات…' };
function route() { var m = (location.hash || '').match(/^#\/([a-z]+)/); S.tab = m && ROUTES.indexOf(m[1]) > -1 ? m[1] : 'home'; }
function banner() {
  var b = $('banner'); b.textContent = '';
  if (S.seed) b.appendChild(el('div', 'notice seed', 'لم تُجرَ مزامنة حية بعد. ستظهر الأخبار بعد أول تشغيل ناجح لـ GitHub Actions.'));
  if (S.err) { var n = el('div', 'notice'); n.setAttribute('role', 'alert'); n.appendChild(el('span', null, 'تعذّر تحميل news.json. تُعرض آخر بيانات محمّلة، ويمكنك إعادة المحاولة.')); n.appendChild(btn('إعادة المحاولة', '', function () { refresh(); })); b.appendChild(n); }
}
function render() {
  var t = S.tab;
  [].forEach.call(document.querySelectorAll('[data-r]'), function (a) { if (a.getAttribute('data-r') === t) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
  $('searchRow').classList.toggle('hide', t === 'use'); $('q').placeholder = 'ابحث عن خبر أو تطبيق أو ابتكار…';
  var f = $('filters'); f.textContent = ''; if (t === 'news') newsFilters(f);
  $('stamp').hidden = t!=='news'; $('stamp').textContent = S.updated ? 'آخر تحديث: ' + fmtTime(S.updated) : '';
  var rb = $('refresh'); rb.disabled = S.loading; rb.firstChild.textContent = S.loading ? 'جارٍ التحديث…' : 'تحديث';
  var v = $('view'); v.textContent = '';
  if (location.protocol === 'file:') { $('banner').textContent = ''; v.appendChild(stateBox('لا يمكن فتح آفاق التقنية من ملف محلي', 'المتصفح يمنع قراءة news.json عند الفتح من file://. شغّل الأمر python -m http.server داخل مجلد المشروع ثم افتح http://localhost:8000')); return; }
  banner();
  if (t !== 'use' && S.loading && !S.items.length) { var g = el('div', 'grid'); for (var i = 0; i < 6; i++) g.appendChild(el('div', 'skel')); v.appendChild(g); return; }
  if (t !== 'use' && !S.items.length) { v.appendChild(stateBox('بانتظار أول مزامنة', 'لم تُحمّل أخبار بعد. شغّل «تحديث آفاق التقنية» من تبويب Actions في مستودع GitHub، ثم أعد تحميل الصفحة.', btn('إعادة المحاولة', 'primary', function () { refresh(); }))); return; }
  P[t](v);
}
function loadFeed() {
  return fetch('news.json?t=' + Date.now(), { cache: 'no-store' }).then(function (r) { if (!r.ok) throw new Error('http ' + r.status); return r.json(); }).then(function (d) {
    var items = (d.items || []).map(norm).filter(Boolean), seen = {}, out = [];
    items.forEach(function (i) { var k = key(i); if (!seen[k]) { seen[k] = 1; out.push(i); } });
    return { d: d, items: out }; });
}
function refresh(silent) {
  if (S.loading) return; S.loading = true; S.err = ''; render();
  loadFeed().then(function (r) { S.items = r.items; S.updated = r.d.updated || ''; S.seed = !!r.d.seed; S.sources = Array.isArray(r.d.sources) ? r.d.sources : []; S.report = r.d.report || null; if (silent !== true) toast('حُدّثت الأخبار'); })
    .catch(function () { S.err = 'fail'; }).then(function () { S.loading = false; render(); });
}
function schedule() { clearInterval(timer); if (S.set.interval > 0 && location.protocol !== 'file:') timer = setInterval(function () { refresh(true); }, S.set.interval * 6e4); }
function applyTheme(t) { if (t === 'dark' || t === 'light') { document.documentElement.setAttribute('data-theme', t); var m = document.querySelector('meta[name="theme-color"]'); if (m) m.content = t === 'dark' ? '#1B232B' : '#FFFFFF'; } }

/* ---------- الأحداث ---------- */
function doSearch() { S.q = $('q').value; S.lim=12; if(S.tab!=='search'){location.hash='#/search';return;} render(); }
$('go').addEventListener('click', doSearch);
$('q').addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); doSearch(); } });
$('q').addEventListener('input', function () { if (!this.value && S.q) { S.q = ''; render(); } });
$('refresh').addEventListener('click', function () { refresh(); });
$('theme').addEventListener('click', function () { var n = document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark'; applyTheme(n); store(KEY.theme, n); });
var more = $('more'), moreBtn = $('moreBtn');
function closeMore() {}
window.addEventListener('hashchange', function () { closeMore(); route(); S.lim = 12; render(); window.scrollTo(0, 0); $('view').focus({ preventScroll: true }); });


/* ---------- البدء ---------- */
applyTheme(store(KEY.theme));
var ss = store(KEY.set); if (ss && typeof ss === 'object') { S.set.interval = +ss.interval || 30; S.set.off = ss.off && typeof ss.off === 'object' ? ss.off : {}; }
S.saved = (store(KEY.saved) || []).map(norm).filter(Boolean);
route(); render(); schedule();
if (location.protocol !== 'file:') refresh(true);
})();

/* ---------- عداد الزيارات (GoatCounter) ----------
   ضع كود موقعك هنا بعد إنشاء حساب مجاني في goatcounter.com (مثال: إذا كان العنوان radar.goatcounter.com فالكود radar).
   اتركه فارغاً لتعطيل العداد والتتبع كلياً. */
var GC_CODE = 'ainxt-radar';
(function () {
  if (!GC_CODE || location.protocol === 'file:') return;
  var base = 'https://' + GC_CODE + '.goatcounter.com/';
  var s = document.createElement('script'); s.async = true; s.src = 'https://gc.zgo.at/count.js'; s.setAttribute('data-goatcounter', base + 'count'); document.head.appendChild(s);
  fetch(base + 'counter/TOTAL.json').then(function (r) { return r.ok ? r.json() : Promise.reject(); }).then(function (j) {
    if (!j || !j.count) return; document.getElementById('vcn').textContent = j.count; document.getElementById('vc').hidden = false;
  }).catch(function () {});
})();
