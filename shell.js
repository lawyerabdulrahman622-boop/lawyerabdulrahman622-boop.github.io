{
  const day = n => { const d = new Date(Date.now() + n * 864e5); return d.toLocaleDateString('en-CA', { timeZone: 'Asia/Riyadh' }); };
  const ago = h => new Date(Date.now() - h * 36e5).toISOString(), now = () => new Date().toISOString();
  const lists = { types: ['تجارية', 'عمالية', 'أحوال شخصية', 'جزائية', 'عامة / مدنية', 'إدارية', 'عقارية', 'تنفيذ', 'أخرى'], statuses: ['جديدة', 'قيد الدراسة', 'منظورة', 'صدر حكم', 'في الاستئناف', 'قيد التنفيذ', 'مغلقة'], sides: ['مدعٍ', 'مدعى عليه', 'طالب تنفيذ', 'منفذ ضده', 'أخرى'], kinds: ['تحديث', 'محضر جلسة', 'مذكرة', 'حكم أو قرار', 'تواصل مع العميل'], events: ['جلسة', 'مهلة نظامية', 'مهمة', 'اجتماع'], requests: ['جديد', 'قيد المراجعة', 'تم التواصل', 'مكتمل', 'معتذر عنه'] };
  const services = { consult: 'استشارة قانونية', litigation: 'توكيل في قضية', contracts: 'صياغة أو مراجعة عقد', companies: 'تأسيس شركات وخدمات أعمال', notary: 'أعمال التوثيق', deeds: 'تفريغ صكوك العقار' };
  const users = [{ id: 1, name: 'مدير المكتب', email: 'manager@example.com', title: 'مدير المكتب', role: 'manager', active: 1, last_login: now() }, { id: 2, name: 'موظف تجريبي ١', email: 'staff1@example.com', title: 'محامٍ', role: 'staff', active: 1, last_login: ago(3) }, { id: 3, name: 'موظف تجريبي ٢', email: 'staff2@example.com', title: 'مستشار قانوني', role: 'staff', active: 1, last_login: ago(26) }];
  const C = (id, title, type, status, client_name, opponent, court, court_no, assignee_id, h, summary) => ({ id, ref: day(0).slice(0, 4) + '-' + String(id).padStart(4, '0'), title, type, status, client_name, client_phone: '050000000' + id, client_side: 'مدعٍ', opponent, court, circuit: '', court_no, summary, assignee_id, updated_at: ago(h) });
  const cases = [
    C(1, 'مطالبة بقيمة توريد مواد بناء', 'تجارية', 'منظورة', 'عميل تجريبي ١', 'شركة مقاولات (مثال)', 'المحكمة التجارية', '4400001', 2, 2, 'توريد مواد بموجب عقد وفواتير، ولم يُسدد جزء من القيمة.'),
    C(2, 'مطالبة بأجور متأخرة', 'عمالية', 'قيد الدراسة', 'عميل تجريبي ٢', 'منشأة (مثال)', 'المحكمة العمالية', '', 3, 5, 'أجور متأخرة ومكافأة نهاية خدمة.'),
    C(3, 'اعتراض على حكم في نزاع عقاري', 'عقارية', 'في الاستئناف', 'عميل تجريبي ٣', 'طرف آخر (مثال)', 'محكمة الاستئناف', '4400003', 2, 28, 'صدر حكم ابتدائي، والعمل على لائحة الاعتراض.'),
    C(4, 'مراجعة عقد شراكة', 'تجارية', 'جديدة', 'عميل تجريبي ٤', '', '', '', null, 30, 'مراجعة العقد قبل التوقيع.')];
  const E = (id, case_id, kind, title, d, time, place = '') => ({ id, case_id, kind, title, date: day(d), time, place, done: 0 });
  const events = [E(1, 1, 'جلسة', 'جلسة', 2, '09:30', 'عن بعد'), E(2, 3, 'مهلة نظامية', 'تقديم لائحة الاعتراض', 6, ''), E(3, 2, 'مهمة', 'طلب كشف الأجور من العميل', -1, ''), E(4, 2, 'اجتماع', 'اجتماع مع العميل', 4, '13:00', 'المكتب')];
  const updates = [[4, null, 'النظام', 'فُتح ملف القضية', 30], [3, 2, 'مذكرة', 'اكتملت المسودة الأولى للائحة الاعتراض.', 28], [2, 3, 'تواصل مع العميل', 'طُلب من العميل عقد العمل وكشف الأجور.', 5], [1, 2, 'محضر جلسة', 'أُجلت الجلسة لتقديم الفواتير الأصلية.', 2]].map((u, i) => ({ id: i + 1, case_id: u[0], user_id: u[1], kind: u[2], body: u[3], created_at: ago(u[4]) }));
  const files = [{ id: 1, case_id: 1, user_id: 2, name: 'عقد التوريد (مثال).pdf', size: 240000, created_at: ago(40) }];
  const requests = [{ id: 1, ref: 'R-DEMO2345', service: services.consult, name: 'زائر تجريبي', phone: '0500000009', email: '', city: 'الرياض', contact: 'واتساب', body: 'لدي استفسار عن إنهاء عقد إيجار قبل مدته.', status: 'جديد', note: '', assignee_id: null, case_id: null, created_at: ago(1), updated_at: ago(1) }];
  const acts = [{ who: 'موظف تجريبي ١', action: 'أضاف تحديثاً على القضية ' + cases[0].ref, created_at: ago(2) }];
  let settings = { phone: '0110000000', whatsapp: '0500000000', email: 'office@example.com', address: 'عنوان المكتب (مثال)', map: '', hours: 'الأحد إلى الخميس، ٩ ص إلى ٥ م (مثال)', open: '1' };
  let me = null, pending = null, frame, nav, nid = 100;
  const gone = new Map(), name = id => users.find(u => u.id === id)?.name || gone.get(id) || null, boss = () => me.role === 'manager';
  const mine = l => boss() ? l : l.filter(x => x.assignee_id === me.id);
  const no = (s, m) => { throw Object.assign(new Error(m), { s }); };
  const need = (v, m) => v || no(400, m);
  const kase = id => mine(cases).find(c => c.id === +id) || no(404, 'غير موجود، أو ليس لديك صلاحية لعرضه.');
  const log = action => acts.unshift({ who: me.name, action, created_at: now() });
  const add = (c, kind, body) => { updates.push({ id: ++nid, case_id: c.id, user_id: me.id, kind, body, created_at: now() }); c.updated_at = now(); };
  const move = (c, to, note) => { add(c, 'النظام', `نُقلت القضية من ${name(c.assignee_id) || 'غير مسندة'} إلى ${name(to) || 'غير مسندة'}` + (note ? '\nملاحظة: ' + note : '')); c.assignee_id = to; log(`نقل القضية ${c.ref} إلى ${name(to) || 'غير مسندة'}`); };
  const evs = () => events.filter(e => mine(cases).some(c => c.id === e.case_id)).map(e => { const c = cases.find(c => c.id === e.case_id); return { ...e, ref: c.ref, case_title: c.title, client_name: c.client_name, assignee: name(c.assignee_id) }; }).sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time));
  const pid = v => v ? +v : null, digits = p => String(p || '').replace(/[٠-٩]/g, d => d.charCodeAt(0) - 1632).replace(/\D/g, '');

  function api(m, url, b) {
    const [, r, id, sub] = url.replace('/api', '').split('/'), k = m + ' ' + r + (id ? '/:id' : '') + (sub ? '/' + sub : '');
    if (k === 'GET me') return { user: me, lists, today: day(0) };
    if (k === 'POST code') { pending = users.find(u => u.active && u.email === b.email.trim().toLowerCase()) || no(400, 'في المعاينة استخدم manager@example.com أو staff1@example.com.'); return { challenge: 'demo' }; }
    if (k === 'POST login') { if (!/^\d{6}$/.test(digits(b.code))) no(401, 'في المعاينة اكتب أي 6 أرقام.'); me = pending; mark(boss() ? 'boss' : 'staff'); return {}; }
    if (k === 'POST logout') { me = null; mark('login'); return {}; }
    if (k === 'POST requests') { need(b.service, 'اختر الخدمة.'); need(b.name?.trim(), 'اكتب الاسم.'); if (digits(b.phone).length < 9) no(400, 'رقم الجوال غير صحيح. مثال: 0512345678'); need(b.body?.trim(), 'اكتب موضوع الطلب.'); need(b.agree, 'وافق على إشعار الخصوصية لإرسال الطلب.'); const ref = 'R-DEMO' + (2346 + requests.length); requests.unshift({ id: ++nid, ref, service: services[b.service], name: b.name, phone: digits(b.phone), email: b.email, city: b.city, contact: b.contact, body: b.body, status: 'جديد', note: '', assignee_id: null, case_id: null, created_at: now(), updated_at: now() }); return { ref }; }
    if (k === 'POST track') return requests.find(x => x.ref === b.ref.trim().toUpperCase() && x.phone.slice(-9) === digits(b.phone).slice(-9)) || no(404, 'ما لقينا طلباً بهذا الرقم والجوال. للتجربة: R-DEMO2345 مع 0500000009.');
    if (!me) no(401, 'سجّل الدخول.');
    if (k === 'GET overview') { const l = evs().filter(e => !e.done), o = mine(cases).filter(c => c.status !== 'مغلقة'); return { open: o.length, newRequests: mine(requests).filter(x => x.status === 'جديد').length, unassigned: boss() ? o.filter(c => !c.assignee_id).length : 0, late: l.filter(e => e.date < day(0)), next: l.filter(e => e.date >= day(0) && e.date <= day(14)), recent: updates.filter(u => mine(cases).some(c => c.id === u.case_id)).slice(-8).reverse().map(u => ({ ...u, who: name(u.user_id), title: cases.find(c => c.id === u.case_id).title })) }; }
    if (k === 'GET calendar') return evs();
    if (k === 'GET cases') return mine(cases).map(c => ({ ...c, assignee: name(c.assignee_id), next_date: evs().find(e => e.case_id === c.id && !e.done && e.kind === 'جلسة' && e.date >= day(0))?.date })).sort((a, b) => b.updated_at.localeCompare(a.updated_at));
    if (k === 'POST cases') { need(b.title?.trim(), 'اكتب عنوان القضية.'); need(b.client_name?.trim(), 'اكتب اسم العميل.'); const c = { ...b, id: ++nid, assignee_id: boss() ? pid(b.assignee_id) : me.id }; c.ref = day(0).slice(0, 4) + '-' + String(cases.length + 1).padStart(4, '0'); cases.push(c); add(c, 'النظام', 'فُتح ملف القضية'); log('أضاف القضية ' + c.ref); const q = requests.find(x => x.id === +b.request_id); if (q) Object.assign(q, { case_id: c.id, case_ref: c.ref, status: 'مكتمل', assignee_id: c.assignee_id }); return { id: c.id }; }
    if (r === 'cases') {
      const c = kase(id), of = l => l.filter(x => x.case_id === c.id).map(x => ({ ...x, who: name(x.user_id) }));
      if (k === 'GET cases/:id') return { ...c, assignee: name(c.assignee_id), updates: of(updates).reverse(), events: of(events).sort((a, b) => a.done - b.done || a.date.localeCompare(b.date)), files: of(files) };
      if (k === 'DELETE cases/:id') { if (!boss()) no(403, 'هذه الصفحة لمدير المكتب فقط.'); cases.splice(cases.indexOf(c), 1); for (const l of [updates, events, files]) for (let i = l.length; i--;) if (l[i].case_id === c.id) l.splice(i, 1); requests.forEach(x => { if (x.case_id === c.id) x.case_id = null; }); log(`حذف القضية ${c.ref} «${c.title}»`); return {}; }
      if (m === 'PATCH') { if ('assignee_id' in b) { b.assignee_id = pid(b.assignee_id); add(c, 'النظام', b.assignee_id ? 'أُسندت القضية إلى ' + name(b.assignee_id) : 'أُلغي إسناد القضية'); } if (b.status && b.status !== c.status) add(c, 'النظام', `تغيرت الحالة من «${c.status}» إلى «${b.status}»`); Object.assign(c, b); log('عدّل القضية ' + c.ref); return {}; }
      if (sub === 'updates') { need(b.body?.trim(), 'اكتب نص التحديث.'); add(c, b.kind, b.body); log('أضاف تحديثاً على القضية ' + c.ref); return {}; }
      if (sub === 'events') { need(b.date, 'اختر التاريخ.'); events.push({ ...b, id: ++nid, case_id: c.id, title: b.title || b.kind, done: 0 }); log('أضاف موعداً على القضية ' + c.ref); return {}; }
      if (sub === 'files') { files.push({ ...b, id: ++nid, case_id: c.id, user_id: me.id, created_at: now() }); log('رفع مستند في القضية ' + c.ref); return {}; }
    }
    if (r === 'events' || r === 'files') { const l = r === 'events' ? events : files, i = l.findIndex(x => x.id === +id); if (i < 0) no(404, 'غير موجود.'); kase(l[i].case_id); if (m === 'DELETE') l.splice(i, 1); else l[i].done = b.done ? 1 : 0; return {}; }
    if (k === 'GET requests') return mine(requests).map(x => ({ ...x, assignee: name(x.assignee_id) }));
    if (r === 'requests') { const i = requests.findIndex(x => x.id === +id); if (m === 'DELETE') requests.splice(i, 1); else { if ('assignee_id' in b) b.assignee_id = pid(b.assignee_id); Object.assign(requests[i], b, { updated_at: now() }); } return {}; }
    if (!boss()) no(403, 'هذه الصفحة لمدير المكتب فقط.');
    if (k === 'GET users') return users.map(u => ({ ...u, cases: cases.filter(c => c.assignee_id === u.id && c.status !== 'مغلقة').length }));
    if (k === 'POST users') { need(b.name?.trim(), 'اكتب الاسم.'); need(/@/.test(b.email), 'الإيميل غير صحيح.'); users.push({ ...b, email: b.email.toLowerCase(), id: ++nid, role: 'staff', active: 1 }); log('أضاف الموظف ' + b.name); return {}; }
    if (k === 'POST transfer') { const to = pid(b.to); need(b.cases.length, 'اختر قضية واحدة على الأقل.'); need(to, 'اختر المحامي الذي يستلم القضايا.'); const l = b.cases.map(kase).filter(c => c.assignee_id !== to); need(l.length, 'القضايا المختارة عنده من قبل.'); l.forEach(c => move(c, to, b.note)); return { moved: l.length }; }
    if (k === 'DELETE users/:id') { const i = users.findIndex(u => u.id === +id), u = users[i], to = pid(b.to); gone.set(u.id, u.name); cases.filter(c => c.assignee_id === u.id).forEach(c => move(c, to, 'حُذف حساب الموظف السابق')); requests.forEach(x => { if (x.assignee_id === u.id) x.assignee_id = to; }); users.splice(i, 1); log('حذف الموظف ' + u.name); return {}; }
    if (r === 'users') { Object.assign(users.find(u => u.id === +id), b, { active: b.active ? 1 : 0 }); return {}; }
    if (k === 'GET settings') return settings;
    if (k === 'PUT settings') { settings = { ...b, open: b.open ? '1' : '0' }; log('عدّل بيانات الموقع'); return {}; }
    if (k === 'GET log') return acts;
    no(404, 'غير موجود.');
  }
  const mark = t => document.querySelectorAll('header button').forEach(b => b.setAttribute('aria-pressed', b.dataset.t === t));
  function load(src, n) { nav = n; frame = document.createElement('iframe'); frame.title = 'معاينة الموقع'; frame.src = src; document.getElementById('hold').replaceChildren(frame); }
  function tab(t) { mark(t); if (t === 'site') return location.assign('./'); me = t === 'boss' ? users[0] : t === 'staff' ? users.find(u => u.role === 'staff' && u.active) || null : null; if (!me && t === 'staff') mark('login'); load('portal.html'); }
  addEventListener('message', e => {
    if (!frame || e.source !== frame.contentWindow) return; const d = e.data;
    if (d.ready) { if (nav) e.source.postMessage({ nav }, '*'); return; }
    if (d.go) { const u = new URL(d.go, 'http://x'), p = u.pathname; if (p.startsWith('/api/')) return; if (p === '/staff') return tab('login'); return location.assign(p === '/request' ? 'request.html' : './'); }
    let status = 200, body; try { body = JSON.parse(JSON.stringify(api(d.method, d.url, d.body))); } catch (x) { status = x.s || 500; body = { error: x.message }; }
    e.source.postMessage({ id: d.id, status, body }, '*');
  });
  document.querySelector('header').addEventListener('click', e => { const t = e.target.dataset?.t; if (t) tab(t); });
  tab({ '#manager': 'boss', '#staff': 'staff' }[location.hash] || 'login');
}
