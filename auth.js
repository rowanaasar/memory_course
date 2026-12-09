/*
 * Memory Course - student registration gate
 * ------------------------------------------------------------
 * Every visitor must enter their email once before
 * opening the platform. Each registration (and, optionally, each
 * later visit) is sent to a Google Form, so the responses sheet
 * shows exactly who opened the course and which pages they visited.
 *
 * SETUP (one time):
 *   1. Create a Google Form with 2 "Short answer" questions:
 *        البريد الإلكتروني  |  الصفحة
 *   2. Form menu (⋮) > "Get pre-filled link".
 *      Type these exact words in the answers:  email  page
 *      then "Get link" > "Copy link".
 *   3. Paste that link between the quotes below.
 */
var MM_CONFIG = {
  GOOGLE_FORM_PREFILLED_LINK: 'https://docs.google.com/forms/d/e/1FAIpQLSfCSOwBq_NUBIgvn3s8D0D7cW424wtwGNzxojkEUWvc6sh0eg/viewform?usp=pp_url&entry.1763013970=email&entry.570170995=Page',

  // Send a row every time a registered student opens a page
  // (once per page per browser session). Set to false to log registrations only.
  LOG_VISITS: true,

  COURSE_NAME: 'الذاكرة الخارقة',
  COURSE_TAGLINE: 'رحلة تنشيط العقل وتسريع الحفظ'
};

(function () {
  'use strict';

  var STORE_KEY = 'mm_student_v2';

  function readStudent() {
    try { return JSON.parse(localStorage.getItem(STORE_KEY) || 'null'); } catch (e) { return null; }
  }
  function saveStudent(s) {
    try { localStorage.setItem(STORE_KEY, JSON.stringify(s)); } catch (e) {}
  }
  function clearStudent() {
    try { localStorage.removeItem(STORE_KEY); } catch (e) {}
  }

  // ---------- Google Form plumbing ----------
  function parseFormLink(link) {
    if (!link) return null;
    try {
      var u = new URL(link);
      var action = u.origin + u.pathname.replace(/\/(viewform|formResponse|edit).*$/, '/formResponse');
      var entries = [];
      u.searchParams.forEach(function (value, key) {
        if (/^entry\.\d+$/.test(key)) entries.push({ key: key, value: (value || '').toLowerCase() });
      });
      if (!entries.length) return null;
      var map = {};
      var tests = {
        email: /mail|ايميل|إيميل|بريد/,
        page: /page|صفحة|event|visit/
      };
      entries.forEach(function (e) {
        Object.keys(tests).forEach(function (field) {
          if (!map[field] && tests[field].test(e.value)) map[field] = e.key;
        });
      });
      // fall back to question order if the sample words were not used
      ['email', 'page'].forEach(function (field, i) {
        if (!map[field] && entries[i] && Object.values(map).indexOf(entries[i].key) === -1) map[field] = entries[i].key;
      });
      return { action: action, map: map };
    } catch (e) {
      return null;
    }
  }

  var FORM = parseFormLink(MM_CONFIG.GOOGLE_FORM_PREFILLED_LINK);

  function pageLabel() {
    var file = (location.pathname.split('/').pop() || 'index.html').replace('.html', '') || 'index';
    var m = file.match(/^lecture(\d+)$/);
    return m ? 'المحاضرة ' + m[1] : (file === 'index' ? 'الصفحة الرئيسية' : file);
  }

  function send(student, kind) {
    if (!FORM) return Promise.resolve(false);
    var body = new URLSearchParams();
    if (FORM.map.email) body.append(FORM.map.email, student.email);
    if (FORM.map.page) body.append(FORM.map.page, kind + ' - ' + pageLabel());
    return fetch(FORM.action, { method: 'POST', mode: 'no-cors', body: body })
      .then(function () { return true; })
      .catch(function () { return false; });
  }

  function logVisitOnce(student) {
    if (!MM_CONFIG.LOG_VISITS) return;
    var k = 'mm_visit_' + location.pathname;
    try {
      if (sessionStorage.getItem(k)) return;
      sessionStorage.setItem(k, '1');
    } catch (e) {}
    send(student, 'زيارة');
  }

  // ---------- UI ----------
  var CSS = [
    'html.mm-locked body{overflow:hidden}',
    'html.mm-locked body > *:not(#mm-gate){visibility:hidden}',
    '#mm-gate{position:fixed;inset:0;z-index:2147483000;display:flex;align-items:center;justify-content:center;padding:20px;',
    ' background:linear-gradient(160deg,#f8fafc 0%,#eef2ff 55%,#e0e7ff 100%);font-family:"IBM Plex Sans Arabic","Alexandria",system-ui,sans-serif;direction:rtl;color:#0f172a}',
    '#mm-gate *{box-sizing:border-box}',
    '.mm-card{width:100%;max-width:440px;background:#fff;border:1px solid #e2e8f0;border-radius:20px;box-shadow:0 24px 48px -16px rgba(15,23,42,.18);padding:32px 28px}',
    '.mm-brand{display:flex;align-items:center;gap:12px;margin-bottom:24px}',
    '.mm-logo{width:48px;height:48px;border-radius:14px;background:#4338ca;color:#fff;display:flex;align-items:center;justify-content:center}',
    '.mm-logo svg{width:26px;height:26px}',
    '.mm-brand-title{font-family:"Alexandria",sans-serif;font-weight:800;font-size:18px;line-height:1.3}',
    '.mm-brand-sub{font-size:12px;color:#64748b;font-weight:500}',
    '.mm-h{font-family:"Alexandria",sans-serif;font-weight:700;font-size:22px;margin:0 0 6px}',
    '.mm-p{margin:0 0 22px;color:#475569;font-size:14px;line-height:1.7}',
    '.mm-field{margin-bottom:14px}',
    '.mm-field label{display:block;font-size:13px;font-weight:600;color:#334155;margin-bottom:6px}',
    '.mm-field label span{color:#94a3b8;font-weight:500}',
    '.mm-field input{width:100%;height:46px;border:1px solid #cbd5e1;border-radius:12px;padding:0 14px;font:inherit;font-size:15px;color:#0f172a;background:#fff;outline:none;transition:border-color .15s,box-shadow .15s}',
    '.mm-field input:focus{border-color:#4338ca;box-shadow:0 0 0 3px rgba(67,56,202,.15)}',
    '.mm-field input[dir=ltr]{text-align:right}',
    '.mm-err{color:#b91c1c;font-size:13px;min-height:18px;margin:2px 0 8px}',
    '.mm-btn{width:100%;height:48px;border:0;border-radius:12px;background:#4338ca;color:#fff;font-family:"Alexandria",sans-serif;font-weight:700;font-size:15px;cursor:pointer;transition:background .15s}',
    '.mm-btn:hover{background:#3730a3}',
    '.mm-btn[disabled]{opacity:.7;cursor:wait}',
    '.mm-note{margin:14px 0 0;font-size:12px;color:#94a3b8;text-align:center}',
    '#mm-user{position:fixed;bottom:16px;left:16px;z-index:2147482000;display:flex;align-items:center;gap:8px;background:#fff;border:1px solid #e2e8f0;border-radius:999px;',
    ' padding:6px 6px 6px 14px;box-shadow:0 6px 16px -6px rgba(15,23,42,.18);font-family:"IBM Plex Sans Arabic",sans-serif;font-size:12px;color:#334155;direction:rtl}',
    '#mm-user .mm-av{width:26px;height:26px;border-radius:50%;background:#eef2ff;color:#4338ca;display:flex;align-items:center;justify-content:center;font-weight:700}',
    '#mm-user button{border:0;background:none;color:#64748b;font:inherit;cursor:pointer;padding:0 4px;text-decoration:underline}',
    '@media print{#mm-user{display:none}}'
  ].join('\n');

  var BRAIN_SVG = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 18V5"/><path d="M15 13a4.17 4.17 0 0 1-3-4 4.17 4.17 0 0 1-3 4"/><path d="M17.707 6.294A3 3 0 1 0 12 5a3 3 0 1 0-5.707 1.294"/><path d="M17.996 5.125a4 4 0 0 1 2.526 5.77"/><path d="M18 18a4 4 0 0 0 2-7.465"/><path d="M19.967 17.482a4 4 0 1 1-7.967.517 4 4 0 1 1-7.967-.517"/><path d="M6 18a4 4 0 0 1-2-7.465"/><path d="M6.004 5.125a4 4 0 0 0-2.526 5.77"/></svg>';

  function injectCSS() {
    if (document.getElementById('mm-gate-css')) return;
    var st = document.createElement('style');
    st.id = 'mm-gate-css';
    st.textContent = CSS;
    (document.head || document.documentElement).appendChild(st);
  }

  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  function showGate() {
    var gate = document.createElement('div');
    gate.id = 'mm-gate';
    gate.setAttribute('role', 'dialog');
    gate.setAttribute('aria-modal', 'true');
    gate.innerHTML =
      '<form class="mm-card" novalidate>' +
        '<div class="mm-brand"><div class="mm-logo">' + BRAIN_SVG + '</div>' +
          '<div><div class="mm-brand-title">' + esc(MM_CONFIG.COURSE_NAME) + '</div>' +
          '<div class="mm-brand-sub">' + esc(MM_CONFIG.COURSE_TAGLINE) + '</div></div></div>' +
        '<h2 class="mm-h">تسجيل الدخول للكورس</h2>' +
        '<p class="mm-p">اكتب بريدك الإلكتروني مرة واحدة للدخول إلى المحاضرات.</p>' +
        '<div class="mm-field"><label for="mm-email">البريد الإلكتروني</label>' +
          '<input id="mm-email" name="email" type="email" dir="ltr" autocomplete="email" inputmode="email" placeholder="name@example.com" required></div>' +
        '<div class="mm-err" aria-live="polite"></div>' +
        '<button class="mm-btn" type="submit">دخول إلى المنصة</button>' +
        '<p class="mm-note">لا نطلب أي بيانات أخرى.</p>' +
      '</form>';
    document.body.appendChild(gate);

    var form = gate.querySelector('form');
    var err = gate.querySelector('.mm-err');
    var btn = gate.querySelector('.mm-btn');
    setTimeout(function () { gate.querySelector('#mm-email').focus(); }, 50);

    form.addEventListener('submit', function (ev) {
      ev.preventDefault();
      var student = {
        email: form.email.value.trim().toLowerCase(),
        registeredAt: new Date().toISOString()
      };
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(student.email)) { err.textContent = 'من فضلك اكتب بريداً إلكترونياً صحيحاً.'; form.email.focus(); return; }
      err.textContent = '';
      btn.disabled = true;
      btn.textContent = 'جارٍ التسجيل...';
      send(student, 'تسجيل جديد').then(function () {
        saveStudent(student);
        try { sessionStorage.setItem('mm_visit_' + location.pathname, '1'); } catch (e) {}
        gate.remove();
        document.documentElement.classList.remove('mm-locked');
        showUserChip(student);
      });
    });
  }

  function showUserChip(student) {
    if (document.getElementById('mm-user')) return;
    var chip = document.createElement('div');
    chip.id = 'mm-user';
    chip.innerHTML =
      '<span class="mm-av">' + esc(student.email.charAt(0).toUpperCase()) + '</span>' +
      '<span dir="ltr">' + esc(student.email.split('@')[0]) + '</span>' +
      '<button type="button" title="تسجيل الخروج">خروج</button>';
    chip.querySelector('button').addEventListener('click', function () {
      clearStudent();
      location.reload();
    });
    document.body.appendChild(chip);
  }

  // ---------- boot ----------
  injectCSS();
  var current = readStudent();
  if (!current) document.documentElement.classList.add('mm-locked');

  function boot() {
    if (current) {
      showUserChip(current);
      logVisitOnce(current);
    } else {
      showGate();
    }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
