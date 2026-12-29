// كل النصوص القادمة من قاعدة البيانات تمر على h`` فتُعقّم تلقائياً
class Safe { constructor(s) { this.s = s; } toString() { return this.s; } }
const esc = v => v instanceof Safe ? v.s : Array.isArray(v) ? v.map(esc).join('') : v === null || v === undefined || v === false ? '' : String(v).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const h = (p, ...v) => new Safe(p.reduce((a, s, i) => a + esc(v[i - 1]) + s));
const $ = (s, r = document) => r.querySelector(s), app = $('#app'), dlg = $('#dlg');
let S = {}, data = {}, seq = 0;

async function api(method, url, body, headers) {
  let r; try {
    r = await fetch('/api' + url, { method, headers: headers || (body ? { 'Content-Type': 'application/json' } : {}), body: headers ? body : body && JSON.stringify(body) });
  } catch { throw new Error('تعذر الاتصال بالموقع. تأكد من الإنترنت.'); }
  const j = await r.json().catch(() => ({}));
  if (r.status === 401 && url !== '/login') { dlg.close(); await boot(); throw new Error(j.error); }
  if (!r.ok) throw new Error(j.error || 'تعذر تنفيذ العملية.');
  return j;
}
let tt; function toast(m) { const t = $('#toast'); t.textContent = m; t.className = 'on'; clearTimeout(tt); tt = setTimeout(() => t.className = '', 3500); }
const TZ = 'Asia/Riyadh', fmt = (d, o, cal = 'gregory') => d.toLocaleString('ar-SA-u-ca-' + cal, { timeZone: TZ, ...o });
const D = s => new Date(s + 'T12:00:00+03:00'), M = { day: 'numeric', month: 'long' };
const day = s => s ? fmt(D(s), { ...M, year: 'numeric' }) : '', hijri = s => fmt(D(s), M, 'islamic-umalqura');
const stamp = s => s ? fmt(new Date(s), { ...M, hour: 'numeric', minute: '2-digit' }) : '';
const clock = t => t ? fmt(new Date('2026-01-01T' + t + ':00+03:00'), { hour: 'numeric', minute: '2-digit' }) : '';
const num = n => Number(n).toLocaleString('ar-SA');
const boss = () => S.user.role === 'manager';
const opts = (list, v, first) => h`${first !== undefined && h`<option value="">${first}</option>`}${list.map(o => { const [k, t] = Array.isArray(o) ? o : [o, o]; return h`<option value="${k}" ${String(k) === String(v ?? '') && 'selected'}>${t}</option>`; })}`;
const chip = s => h`<span class="st ${['جديدة', 'جديد'].includes(s) ? 'new' : ['مغلقة', 'مكتمل', 'معتذر عنه'].includes(s) ? 'end' : ''}">${s}</span>`;
const inp = (name, label, v = '', x = '') => h`<label>${label}<input name="${name}" value="${v}" ${new Safe(x)}></label>`;
const LTR = 'dir="ltr"';

/* ---------- الدخول ---------- */
function gate(form) { app.innerHTML = h`<div class="gate"><div class="art"><img src="shield.svg" alt=""><img class="light" src="name.svg" alt="المحامي عبدالرحمن بن صالح المشهور"><b>للمحاماة والاستشارات القانونية وأعمال التوثيق</b></div>${form}</div>`; }
const loginView = () => gate(h`<form data-do="code"><h1>تسجيل الدخول</h1><p>للمدير والموظفين. اكتب إيميلك المسجل عند المكتب، ويصلك رمز الدخول. في أول دخول للموظف يصل الرمز إلى إيميل المدير.</p>${inp('email', 'الإيميل', data.email, 'type="email" dir="ltr" autocomplete="email" required')}<p class="err" role="alert" hidden></p><button class="btn">أرسل الرمز</button><a href="/">العودة للموقع</a></form>`);
const codeView = () => { gate(h`<form data-do="login"><h1>أدخل رمز الدخول</h1><p>إذا كان <bdi dir="ltr">${data.email}</bdi> مسجلاً، فسيصل إليه رمز من 6 أرقام، صالح 10 دقائق. إذا كان هذا أول دخول لك، فالرمز يصل إلى إيميل المدير، فاطلبه منه.</p>${inp('code', 'الرمز', '', 'class="otp" dir="ltr" inputmode="numeric" autocomplete="one-time-code" maxlength="6" required')}<p class="err" role="alert" hidden></p><button class="btn">تسجيل الدخول</button><p>ما وصل الرمز؟ راجع البريد غير المرغوب، أو <button type="button" class="link" data-act="restart">اطلب رمزاً جديداً</button></p></form>`); $('[name=code]').focus(); };

/* ---------- الصفحات ---------- */
const TABS = () => [['home', 'الرئيسية'], ['cases', 'القضايا'], ['shared', 'القضايا المشتركة'], ['calendar', 'الجلسات والمواعيد'], ['requests', 'طلبات الزوار'], ...(boss() ? [['transfer', 'نقل القضايا'], ['users', 'الموظفون'], ['log', 'سجل النشاط']] : [])];
const head = (t, btn, sub) => h`<div class="head"><h1>${t}</h1>${btn}${sub && h`<p>${sub}</p>`}</div>`;
const agenda = (list, inCase) => h`<ul class="ag">${list.map(e => h`<li class="${e.done ? 'done' : e.date < S.today ? 'late' : ''}"><div class="when"><b>${e.date === S.today ? 'اليوم' : fmt(D(e.date), M)}</b>${hijri(e.date)}${e.time && h`<br>${clock(e.time)}`}</div>
<div><b>${e.title === e.kind ? e.kind : e.kind + ': ' + e.title}</b>${!inCase && h`<div><a href="#cases/${e.case_id}">${e.case_title}</a></div>`}<div class="sub">${[!inCase && e.client_name, e.place, !inCase && boss() && (e.assignee || 'غير مسندة')].filter(Boolean).join('، ')}</div></div>
<div class="act"><button class="btn plain sm" data-act="done" data-id="${e.id}" data-v="${e.done ? '' : 1}">${e.done ? 'أعد فتحه' : 'تم'}</button>${inCase && h` <button class="link red" data-act="delEvent" data-id="${e.id}">حذف</button>`}</div></li>`)}</ul>`;

const VIEWS = {
  async home() {
    const o = await api('GET', '/overview');
    return h`${head('أهلاً ' + S.user.name, boss() && h`<button class="btn" data-act="newCase">أضف قضية</button>`, fmt(new Date(), { weekday: 'long', ...M, year: 'numeric' }) + '، ' + fmt(new Date(), { ...M, year: 'numeric' }, 'islamic-umalqura'))}
<div class="sum"><a href="#cases"><b>${num(o.open)}</b>قضايا مفتوحة</a><a href="#calendar"><b>${num(o.next.length)}</b>مواعيد خلال أسبوعين</a><a href="#calendar" class="${o.late.length ? 'hot' : ''}"><b>${num(o.late.length)}</b>مواعيد فائتة لم تُغلق</a><a href="#requests"><b>${num(o.newRequests)}</b>طلبات جديدة</a>${boss() && h`<a href="#cases" class="${o.unassigned ? 'hot' : ''}"><b>${num(o.unassigned)}</b>قضايا غير مسندة</a>`}</div>
<div class="cols"><div>${o.late.length > 0 && h`<section><h2>فائتة</h2>${agenda(o.late)}</section>`}<section><h2>القادم خلال أسبوعين</h2>${o.next.length ? agenda(o.next) : h`<p class="empty">لا توجد مواعيد قريبة. تُضاف الجلسات والمهل من صفحة القضية.</p>`}</section></div>
<section><h2>آخر التحديثات</h2>${o.recent.length ? h`<ul class="line">${o.recent.map(u => h`<li class="${u.kind === 'النظام' ? 'sys' : ''}"><a href="#cases/${u.case_id}">${u.title}</a><div class="pre">${u.body.length > 140 ? u.body.slice(0, 140) + '…' : u.body}</div><div class="sub">${u.who || 'النظام'}، ${stamp(u.created_at)}</div></li>`)}</ul>` : h`<p class="empty">تظهر هنا تحديثات القضايا.</p>`}</section></div>`;
  },
  async cases(id) {
    if (id) return caseView(id);
    data.cases = await api('GET', '/cases');
    const names = [...new Map(data.cases.filter(c => c.assignee_id).map(c => [c.assignee_id, c.assignee]))];
    return h`${head('القضايا', boss() && h`<button class="btn" data-act="newCase">أضف قضية</button>`, !boss() && 'تظهر لك القضايا المسندة إليك فقط.')}
<div class="tools"><input id="q" type="search" placeholder="ابحث باسم العميل أو العنوان أو رقم القضية" aria-label="بحث"><select id="fs" aria-label="الحالة">${opts([['open', 'المفتوحة'], ['', 'كل الحالات'], ...S.lists.statuses], 'open')}</select>${boss() && h`<select id="fa" aria-label="الموظف">${opts([['0', 'غير مسندة'], ...names], '', 'كل الموظفين')}</select>`}</div><div id="rows">${caseRows({ st: 'open' })}</div>`;
  },
  async shared() {
    data.cases = (await api('GET', '/cases')).filter(c => c.shared?.length);
    return h`${head('القضايا المشتركة', '', boss() ? 'القضايا التي يعمل عليها أكثر من موظف. للمشاركة افتح القضية واضغط «شارك القضية».' : 'القضايا التي تعمل عليها مع زملائك.')}${data.cases.length ? caseRows({}) : h`<p class="empty">لا توجد قضايا مشتركة.</p>`}`;
  },
  async calendar() {
    const l = await api('GET', '/calendar'), late = l.filter(e => !e.done && e.date < S.today), next = l.filter(e => !e.done && e.date >= S.today), done = l.filter(e => e.done);
    return h`${head('الجلسات والمواعيد')}${late.length > 0 && h`<section><h2>فائتة لم تُغلق</h2>${agenda(late)}</section>`}<section><h2>القادم</h2>${next.length ? agenda(next) : h`<p class="empty">لا توجد مواعيد قادمة. افتح القضية وأضف جلسة أو مهلة.</p>`}</section>${done.length > 0 && h`<section><h2>منتهية</h2>${agenda(done)}</section>`}`;
  },
  async requests() {
    data.requests = await api('GET', '/requests');
    return h`${head('طلبات الزوار', '', boss() ? 'الطلبات الواردة من الموقع. أسند الطلب لموظف أو حوّله إلى قضية.' : 'الطلبات التي أسندها إليك مدير المكتب.')}
${data.requests.length ? h`<div class="tbl"><table><thead><tr><th>الطلب</th><th>الخدمة</th><th>الجوال</th><th>الحالة</th>${boss() && h`<th>المسؤول</th>`}<th>وصل</th></tr></thead><tbody>${data.requests.map(r => h`<tr><td><button class="link" data-act="openReq" data-id="${r.id}">${r.name}</button><div class="sub">${r.ref}</div></td><td>${r.service}</td><td data-l="الجوال"><bdi dir="ltr">${r.phone}</bdi></td><td>${chip(r.status)}</td>${boss() && h`<td data-l="المسؤول">${r.assignee || 'غير مسند'}</td>`}<td class="sub">${stamp(r.created_at)}</td></tr>`)}</tbody></table></div>` : h`<p class="empty">لا توجد طلبات بعد. تصل هنا الطلبات التي يرسلها الزوار من <a href="/request">صفحة الطلب</a>.</p>`}`;
  },
  async transfer(from) {
    [data.cases, data.users] = await Promise.all([api('GET', '/cases'), api('GET', '/users')]);
    const [who, one] = (from || '').split('-');
    return h`${head('نقل القضايا', '', 'انقل قضية أو أكثر من محامٍ إلى محامٍ آخر. بعد النقل يراها المستلم فقط، مع المدير.')}
<form data-do="transfer" class="f"><div class="two narrow"><label>من<select id="tfrom">${opts([['0', 'غير مسندة'], ...staffOpts()], who || '', 'اختر المحامي')}</select></label><label>إلى<select name="to">${opts(staffOpts(), '', 'اختر المحامي')}</select></label></div>
<fieldset><legend>القضايا</legend><div id="tlist">${transferList(who, one)}</div></fieldset>
<label class="narrow">ملاحظة للمحامي المستلم <small>(اختياري)</small><textarea name="note" rows="2" maxlength="1000"></textarea></label><p class="err" role="alert" hidden></p><button class="btn">انقل القضايا المختارة</button></form>`;
  },
  async users() {
    data.users = await api('GET', '/users');
    return h`${head('الموظفون', h`<button class="btn" data-act="newUser">أضف موظفاً</button>`, 'كل موظف يدخل بإيميله، ويرى القضايا المسندة إليه فقط.')}
<div class="tbl"><table><thead><tr><th>الاسم</th><th>الإيميل</th><th>قضايا مفتوحة</th><th>آخر دخول</th><th>الحالة</th><th></th></tr></thead><tbody>${data.users.map(u => h`<tr><td><b>${u.name}</b><div class="sub">${u.title}</div></td><td><bdi dir="ltr">${u.email}</bdi></td><td data-l="قضايا مفتوحة">${num(u.cases)}</td><td class="sub" data-l="آخر دخول">${stamp(u.last_login) || 'لم يدخل بعد'}</td><td><span class="st ${u.active ? '' : 'end'}">${u.active ? 'فعال' : 'موقوف'}</span></td><td>${u.role === 'staff' && h`<div class="rowacts"><button class="btn plain sm" data-act="editUser" data-id="${u.id}">تعديل</button> ${u.cases > 0 && h`<a class="btn plain sm" href="#transfer/${u.id}">انقل قضاياه</a> `}<button class="btn red sm" data-act="delUser" data-id="${u.id}">حذف</button></div>`}</td></tr>`)}</tbody></table></div>`;
  },
  async settings() {
    const s = await api('GET', '/settings');
    return h`${head('بيانات الموقع', h`<a class="btn plain" href="/">اعرض الموقع</a>`, 'تظهر في قسم التواصل بالموقع العام. الخانة الفارغة لا تظهر.')}
<form data-do="settings" class="f narrow"><div class="two">${inp('phone', 'هاتف المكتب', s.phone, 'type="tel" ' + LTR)}${inp('whatsapp', 'واتساب', s.whatsapp, 'type="tel" ' + LTR)}</div>${inp('email', 'إيميل المكتب', s.email, 'type="email" ' + LTR)}${inp('address', 'العنوان', s.address)}${inp('map', 'رابط الخريطة', s.map, LTR + ' placeholder="https://"')}${inp('hours', 'أوقات العمل', s.hours, 'placeholder="الأحد إلى الخميس، 9 ص إلى 5 م"')}
<label class="sw"><input type="checkbox" name="open" ${s.open === '1' && 'checked'}>استقبال طلبات الزوار من الموقع</label><p class="err" role="alert" hidden></p><button class="btn">احفظ البيانات</button></form>`;
  },
  async log() {
    const l = await api('GET', '/log');
    return h`${head('سجل النشاط', '', 'آخر 300 عملية.')}<div class="tbl"><table><thead><tr><th>الوقت</th><th>من</th><th>العملية</th></tr></thead><tbody>${l.map(x => h`<tr><td class="sub">${stamp(x.created_at)}</td><td><b>${x.who}</b></td><td>${x.action}</td></tr>`)}</tbody></table></div>`;
  },
};

function caseRows({ q = '', st = '', as = '' }) {
  const n = q.trim().toLowerCase();
  const l = data.cases.filter(c => (st === 'open' ? c.status !== 'مغلقة' : !st || c.status === st) && (!as || String(c.assignee_id || 0) === as) && (!n || [c.ref, c.title, c.client_name, c.client_phone, c.court_no, c.opponent].join(' ').toLowerCase().includes(n)));
  if (!l.length) return h`<p class="empty">${data.cases.length ? 'لا توجد قضايا تطابق البحث.' : boss() ? 'لا توجد قضايا بعد. ابدأ بإضافة أول قضية.' : 'لا توجد قضايا مسندة إليك.'}</p>`;
  return h`<div class="tbl"><table><thead><tr><th>القضية</th><th>العميل</th><th>المحكمة</th><th>الحالة</th><th>الجلسة القادمة</th>${boss() && h`<th>المسؤول</th><th></th>`}</tr></thead><tbody>${l.map(c => h`<tr><td><a href="#cases/${c.id}">${c.title}</a><div class="sub">${c.ref}، ${c.type}</div>${c.shared?.length > 0 && h`<div class="sub">مشتركة: ${[c.assignee, ...c.shared_names].filter(Boolean).join('، ')}</div>`}</td><td data-l="العميل">${c.client_name}</td><td>${c.court}${c.court_no && h`<div class="sub">رقم ${c.court_no}</div>`}</td><td>${chip(c.status)}</td><td data-l="الجلسة القادمة">${day(c.next_date) || h`<span class="sub">لا يوجد</span>`}</td>${boss() && h`<td data-l="المسؤول">${c.assignee || h`<span class="st new">غير مسندة</span>`}</td><td><button class="btn red sm" data-act="delCase" data-id="${c.id}" data-title="${c.title}">حذف</button></td>`}</tr>`)}</tbody></table></div>`;
}

function transferList(from, one) {
  if (!from) return h`<p class="empty">اختر المحامي الحالي لتظهر قضاياه.</p>`;
  const l = data.cases.filter(c => String(c.assignee_id || 0) === String(from) && (c.status !== 'مغلقة' || String(c.id) === one));
  if (!l.length) return h`<p class="empty">لا توجد قضايا مفتوحة هنا.</p>`;
  return h`${l.length > 1 && h`<label class="sw pick"><input type="checkbox" id="tall">اختر الكل (${num(l.length)})</label>`}${l.map(c => h`<label class="sw pick"><input type="checkbox" name="case" value="${c.id}" ${String(c.id) === one && 'checked'}><span><b>${c.title}</b><span class="sub">${[c.ref, c.client_name, c.status, c.next_date && 'الجلسة القادمة ' + day(c.next_date)].filter(Boolean).join('، ')}</span></span></label>`)}`;
}

async function caseView(id) {
  const c = data.c = await api('GET', '/cases/' + +id);
  if (boss()) data.users = await api('GET', '/users');
  const f = (k, v, w) => v && h`<div class="${w || ''}"><dt>${k}</dt><dd class="pre">${v}</dd></div>`;
  return h`<p><a href="#cases">كل القضايا</a></p>${head(c.title, h`<div class="acts">${boss() && h`<a class="btn" href="#transfer/${c.assignee_id || 0}-${c.id}">انقل لمحامٍ آخر</a>`}${boss() && h`<button class="btn plain" data-act="shareCase">شارك القضية</button>`}<button class="btn plain" data-act="editCase">عدّل البيانات</button>${boss() && h`<button class="btn red" data-act="delCase" data-id="${c.id}" data-title="${c.title}">احذف القضية</button>`}</div>`, `${c.ref}، ${c.type}`)}
<div class="tools"><label>الحالة <select data-act-change="status">${opts(S.lists.statuses, c.status)}</select></label>${boss() && h`<label>الموظف المسؤول <select data-act-change="assign">${opts(staffOpts(c), c.assignee_id, 'غير مسندة')}</select></label>`}</div>
<dl class="facts">${f('العميل', c.client_name + (c.client_side ? ` (${c.client_side})` : ''))}${c.client_phone && f('جوال العميل', h`<a href="tel:${c.client_phone}"><bdi dir="ltr">${c.client_phone}</bdi></a>`)}${f('مشتركة بين', c.shared?.length > 0 && [c.assignee, ...c.shared_names].filter(Boolean).join('، '))}${f('الخصم', c.opponent)}${f('المحكمة', c.court)}${f('الدائرة', c.circuit)}${f('رقم القضية في المحكمة', c.court_no)}${f('ملخص القضية', c.summary, 'wide')}</dl>
<div class="cols"><section><h2>سير القضية</h2><form data-do="update" class="f"><label>نوع التحديث<select name="kind">${opts(S.lists.kinds)}</select></label><label>ما الجديد في القضية؟<textarea name="body" rows="3" maxlength="5000" required></textarea></label><p class="err" role="alert" hidden></p><button class="btn">أضف التحديث</button></form>
<ul class="line">${c.updates.map(u => h`<li class="${u.kind === 'النظام' ? 'sys' : ''}">${u.kind !== 'النظام' && h`<b>${u.kind}</b>`}<div class="pre">${u.body}</div><div class="sub">${u.who || 'النظام'}، ${stamp(u.created_at)}</div></li>`)}</ul></section>
<div><section><div class="head"><h2>الجلسات والمواعيد</h2><button class="btn plain sm" data-act="newEvent">أضف موعداً</button></div>${c.events.length ? agenda(c.events, true) : h`<p class="empty">لا توجد جلسات أو مهل مسجلة.</p>`}</section>
<section><div class="head"><h2>المستندات</h2><label class="btn plain sm up">ارفع مستنداً<input type="file" id="up" accept=".pdf,.doc,.docx,.xls,.xlsx,.jpg,.jpeg,.png,.txt,.zip,.heic"></label></div>${c.files.length ? h`<ul class="files">${c.files.map(x => h`<li><div><a href="/api/files/${x.id}">${x.name}</a><div class="sub">${x.who}، ${stamp(x.created_at)}، ${num(Math.max(1, Math.round(x.size / 1024)))} ك.ب</div></div>${(boss() || x.user_id === S.user.id) && h`<button class="link red" data-act="delFile" data-id="${x.id}">حذف</button>`}</li>`)}</ul>` : h`<p class="empty">لا توجد مستندات. الحد الأعلى للملف 10 ميجابايت.</p>`}</section></div></div>`;
}
const shareList = c => { const l = data.users.filter(u => u.active && u.role === 'staff' && u.id !== c.assignee_id); return l.length ? l.map(u => h`<label class="sw pick"><input type="checkbox" name="shared" value="${u.id}" ${(c.shared || []).includes(u.id) && 'checked'}>${u.name}</label>`) : h`<p class="empty">لا يوجد موظفون آخرون. أضفهم من صفحة «الموظفون».</p>`; };
function staffOpts(cur) {
  const l = data.users.filter(u => u.active).map(u => [u.id, u.name]);
  if (cur?.assignee_id && !l.some(([i]) => i === cur.assignee_id)) l.push([cur.assignee_id, cur.assignee + ' (موقوف)']);
  return l;
}

/* ---------- النوافذ ---------- */
const open = c => { dlg.innerHTML = c; if (!dlg.open) dlg.showModal(); };
const end = t => h`<p class="err" role="alert" hidden></p><div class="acts"><button class="btn">${t}</button><button type="button" class="btn plain" data-act="close">إلغاء</button></div>`;
const caseForm = (c, kind, extra) => open(h`<h2>${kind === 'editCase' ? 'تعديل بيانات القضية' : 'إضافة قضية'}</h2><form class="f" data-do="${kind}">${extra}${inp('title', 'عنوان القضية', c.title, 'required maxlength="200" placeholder="مثال: مطالبة مالية ضد شركة توريد"')}
<div class="two"><label>نوع القضية<select name="type">${opts(S.lists.types, c.type)}</select></label><label>الحالة<select name="status">${opts(S.lists.statuses, c.status)}</select></label>${inp('client_name', 'اسم العميل', c.client_name, 'required')}${inp('client_phone', 'جوال العميل', c.client_phone, 'type="tel" ' + LTR)}<label>صفة العميل<select name="client_side">${opts(S.lists.sides, c.client_side, 'غير محددة')}</select></label>${inp('opponent', 'الخصم', c.opponent)}${inp('court', 'المحكمة', c.court)}${inp('circuit', 'الدائرة', c.circuit)}${inp('court_no', 'رقم القضية في المحكمة', c.court_no, LTR)}
${kind === 'newCase' && boss() && h`<label>الموظف المسؤول<select name="assignee_id">${opts(staffOpts(), c.assignee_id, 'غير مسندة')}</select></label>`}</div>${kind === 'newCase' && boss() && h`<fieldset><legend>يشارك فيها أيضاً (اختياري)</legend>${shareList(c)}</fieldset>`}<label>ملخص القضية<textarea name="summary" rows="4" maxlength="5000">${c.summary}</textarea></label>${end(kind === 'editCase' ? 'احفظ التعديلات' : 'أضف القضية')}</form>`);
const confirmBox = (title, text, btn, fn) => { data.confirm = fn; open(h`<h2>${title}</h2><p>${text}</p><form class="f" data-do="confirm">${end(btn)}</form>`); };

const ACTS = {
  close: () => dlg.close(),
  restart: () => loginView(),
  logout: async () => { await api('POST', '/logout'); location.hash = ''; await boot(); },
  newCase: async () => { if (boss()) data.users = await api('GET', '/users'); caseForm({}, 'newCase'); },
  editCase: () => caseForm(data.c, 'editCase'),
  shareCase: () => open(h`<h2>مشاركة القضية</h2><p>المسؤول: ${data.c.assignee || 'غير مسندة'}. اختر من يعمل معه على القضية. المشارك يرى القضية كاملة ويضيف عليها.</p><form class="f" data-do="share"><div>${shareList(data.c)}</div>${end('احفظ المشاركة')}</form>`),
  newEvent: () => open(h`<h2>إضافة موعد</h2><form class="f" data-do="event"><div class="two"><label>النوع<select name="kind">${opts(S.lists.events)}</select></label>${inp('title', 'الوصف', '', 'placeholder="مثال: تقديم لائحة الاعتراض"')}${inp('date', 'التاريخ (ميلادي)', '', 'type="date" required')}${inp('time', 'الوقت', '', 'type="time"')}</div>${inp('place', 'المكان أو رابط الجلسة', '')}<p class="sub">وقت الجلسة مطلوب، ويصل تذكير إلى إيميل المدير قبلها بساعة.</p>${end('أضف الموعد')}</form>`),
  done: async b => { await api('PATCH', '/events/' + b.id, { done: !!b.v }); toast(b.v ? 'أُغلق الموعد' : 'أُعيد فتح الموعد'); render(); },
  delCase: b => confirmBox('حذف القضية؟', `تُحذف «${b.title}» نهائياً بتحديثاتها ومواعيدها ومستنداتها، ولا يمكن استرجاعها. إذا انتهت القضية فقط، غيّر حالتها إلى «مغلقة».`, 'احذف القضية نهائياً', async () => { await api('DELETE', '/cases/' + b.id); if (location.hash !== '#cases') location.hash = '#cases'; }),
  delEvent: b => confirmBox('حذف الموعد؟', 'لا يمكن استرجاعه بعد الحذف.', 'احذف الموعد', () => api('DELETE', '/events/' + b.id)),
  delFile: b => confirmBox('حذف المستند؟', 'يُحذف الملف نهائياً من ملف القضية.', 'احذف المستند', () => api('DELETE', '/files/' + b.id)),
  delReq: b => confirmBox('حذف الطلب؟', 'تُحذف بيانات الزائر وطلبه نهائياً.', 'احذف الطلب', () => api('DELETE', '/requests/' + b.id)),
  openReq: async b => {
    const r = data.r = data.requests.find(x => x.id === +b.id); if (boss()) data.users = await api('GET', '/users');
    open(h`<h2>${r.service}</h2><dl class="facts"><div><dt>الاسم</dt><dd>${r.name}</dd></div><div><dt>الجوال</dt><dd><a href="tel:${r.phone}"><bdi dir="ltr">${r.phone}</bdi></a></dd></div>${r.email && h`<div><dt>الإيميل</dt><dd><a href="mailto:${r.email}"><bdi dir="ltr">${r.email}</bdi></a></dd></div>`}${r.city && h`<div><dt>المدينة</dt><dd>${r.city}</dd></div>`}<div><dt>يفضّل التواصل بـ</dt><dd>${r.contact}</dd></div><div><dt>رقم الطلب</dt><dd><bdi dir="ltr">${r.ref}</bdi></dd></div><div class="wide"><dt>الموضوع</dt><dd class="pre">${r.body}</dd></div></dl>
<form class="f" data-do="request"><div class="two"><label>الحالة <small>(يراها الزائر)</small><select name="status">${opts(S.lists.requests, r.status)}</select></label>${boss() && h`<label>الموظف المسؤول<select name="assignee_id">${opts(staffOpts(r), r.assignee_id, 'غير مسند')}</select></label>`}</div><label>ملاحظة داخلية <small>(لا يراها الزائر)</small><textarea name="note" rows="3" maxlength="3000">${r.note}</textarea></label>${end('احفظ')}<div class="acts">${r.case_id ? h`<span class="sub">حُوّل إلى القضية ${r.case_ref}</span>` : boss() && h`<button type="button" class="link" data-act="toCase">حوّل الطلب إلى قضية</button>`}${boss() && h`<button type="button" class="link red" data-act="delReq" data-id="${r.id}">احذف الطلب</button>`}</div></form>`);
  },
  toCase: () => { const r = data.r; caseForm({ title: r.service, client_name: r.name, client_phone: r.phone, summary: r.body, assignee_id: r.assignee_id }, 'newCase', h`<input type="hidden" name="request_id" value="${r.id}">`); },
  newUser: () => open(h`<h2>إضافة موظف</h2><form class="f" data-do="newUser">${inp('name', 'الاسم', '', 'required')}${inp('title', 'المسمى الوظيفي', '', 'placeholder="محامٍ، مستشار، سكرتير…"')}${inp('email', 'الإيميل (للدخول)', '', 'type="email" required ' + LTR)}${end('أضف الموظف')}</form>`),
  editUser: b => { const u = data.u = data.users.find(x => x.id === +b.id); open(h`<h2>${u.name}</h2><form class="f" data-do="editUser">${inp('name', 'الاسم', u.name, 'required')}${inp('title', 'المسمى الوظيفي', u.title)}${inp('email', 'الإيميل', u.email, 'type="email" required ' + LTR)}<label class="sw"><input type="checkbox" name="active" ${u.active && 'checked'}>الحساب فعال</label>${u.cases > 0 && h`<p class="sub">قبل إيقاف الحساب، أسند قضاياه المفتوحة (${num(u.cases)}) لموظف آخر.</p>`}${end('احفظ')}</form>`); },
};
ACTS.delUser = b => {
  const u = data.u = data.users.find(x => x.id === +b.id), rest = data.users.filter(x => x.active && x.id !== u.id).map(x => [x.id, x.name]);
  open(h`<h2>حذف ${u.name}؟</h2><p>يخرج من البوابة فوراً ولا يقدر يدخل مرة ثانية. ويبقى اسمه على التحديثات التي كتبها في القضايا.</p><form class="f" data-do="delUser"><label>من يستلم قضاياه وطلباته؟${u.cases > 0 && h` <small>(القضايا المفتوحة: ${num(u.cases)})</small>`}<select name="to">${opts(rest, '', 'اتركها غير مسندة')}</select></label><p class="err" role="alert" hidden></p><div class="acts"><button class="btn red">احذف الموظف</button><button type="button" class="btn plain" data-act="close">إلغاء</button></div></form>`);
};
const DO = {
  delUser: async d => { await api('DELETE', '/users/' + data.u.id, d); toast('حُذف الموظف'); return true; },
  transfer: async (d, f) => { const r = await api('POST', '/transfer', { to: d.to, note: d.note, cases: new FormData(f).getAll('case') }); toast(r.moved === 1 ? 'نُقلت القضية' : `نُقلت ${num(r.moved)} قضايا`); if (location.hash === '#transfer') return true; location.hash = '#transfer'; },
  code: async d => { data.email = d.email.trim(); data.challenge = (await api('POST', '/code', d)).challenge; codeView(); },
  login: async d => { await api('POST', '/login', { code: d.code, challenge: data.challenge }); await boot(); },
  settings: async (d, f) => { await api('PUT', '/settings', { ...d, open: f.open.checked }); toast('حُفظت البيانات'); },
  share: async (d, f) => { await api('PATCH', '/cases/' + data.c.id, { shared: new FormData(f).getAll('shared') }); toast('حُفظت المشاركة'); return true; },
  newCase: async (d, f) => { const r = await api('POST', '/cases', { ...d, shared: new FormData(f).getAll('shared') }); dlg.close(); toast('أُضيفت القضية'); location.hash = '#cases/' + r.id; },
  editCase: async d => { await api('PATCH', '/cases/' + data.c.id, d); toast('حُفظت التعديلات'); return true; },
  update: async d => { await api('POST', `/cases/${data.c.id}/updates`, d); toast('أُضيف التحديث'); return true; },
  event: async d => { await api('POST', `/cases/${data.c.id}/events`, d); toast('أُضيف الموعد'); return true; },
  request: async d => { if (String(d.assignee_id ?? '') === String(data.r.assignee_id ?? '')) delete d.assignee_id; await api('PATCH', '/requests/' + data.r.id, d); toast('حُفظ الطلب'); return true; },
  newUser: async d => { await api('POST', '/users', d); toast('أُضيف الموظف. رمز أول دخول له يصل إلى إيميلك، وبعدها إلى إيميله'); return true; },
  editUser: async (d, f) => { await api('PATCH', '/users/' + data.u.id, { ...d, active: f.active.checked }); toast('حُفظت بيانات الموظف'); return true; },
  confirm: async () => { await data.confirm(); toast('تم الحذف'); return true; },
};

document.addEventListener('submit', async e => {
  const f = e.target, fn = DO[f.dataset.do]; if (!fn) return; e.preventDefault();
  const err = $('.err', f), b = $('button.btn', f); err.hidden = true; b.disabled = true;
  try { if (await fn(Object.fromEntries(new FormData(f)), f)) { if (dlg.open) dlg.close(); await render(); } }
  catch (x) { err.textContent = x.message; err.hidden = false; }
  b.disabled = false;
});
document.addEventListener('click', async e => {
  const b = e.target.closest('[data-act]'); if (!b) return;
  try { await ACTS[b.dataset.act](b.dataset); } catch (x) { toast(x.message); }
});
document.addEventListener('change', async e => {
  const t = e.target, k = t.dataset.actChange;
  try {
    if (t.id === 'tfrom') $('#tlist').innerHTML = transferList(t.value);
    else if (t.id === 'tall') document.querySelectorAll('[name=case]').forEach(c => c.checked = t.checked);
    else if (k) { await api('PATCH', '/cases/' + data.c.id, k === 'status' ? { status: t.value } : { assignee_id: t.value }); toast(k === 'status' ? 'تغيرت الحالة' : 'تغير المسؤول'); await render(); }
    else if (t.id === 'up' && t.files[0]) {
      const f = t.files[0]; if (f.size > 10 * 1024 * 1024) throw new Error('حجم الملف أكبر من 10 ميجابايت.');
      toast('جارٍ رفع الملف…'); await api('POST', `/cases/${data.c.id}/files`, f, { 'Content-Type': 'application/octet-stream', 'X-File-Name': encodeURIComponent(f.name) }); toast('رُفع المستند'); await render();
    }
  } catch (x) { toast(x.message); if (k) render(); }
});
document.addEventListener('input', e => { if (['q', 'fs', 'fa'].includes(e.target.id)) $('#rows').innerHTML = caseRows({ q: $('#q').value, st: $('#fs').value, as: $('#fa')?.value }); });

/* ---------- التشغيل ---------- */
async function render() {
  if (!S.user) return;
  const [tab, id] = location.hash.slice(1).split('/'), v = TABS().some(t => t[0] === tab) ? tab : 'home', my = ++seq;
  // لا نفقد تحديثاً مكتوباً ولم يُحفظ عند إعادة الرسم
  const draft = $('main textarea[name=body]')?.value, key = location.hash;
  let c; try { c = await VIEWS[v](id); } catch (x) { if (!S.user) return; c = h`<p class="empty">${x.message}</p>`; }
  if (my !== seq || !S.user) return;
  app.innerHTML = h`<div class="shell"><aside class="rail"><div class="logo"><img src="shield.svg" alt="" width="42" height="51"><div><img class="light" src="name.svg" alt="المحامي عبدالرحمن بن صالح المشهور" width="148" height="24"><small>للمحاماة والاستشارات القانونية وأعمال التوثيق</small></div></div><nav aria-label="أقسام البوابة">${TABS().map(([k, t]) => h`<a href="#${k}" ${k === v && new Safe('aria-current="page"')}>${t}</a>`)}</nav><div class="me"><div><b>${S.user.name}</b><span>${S.user.title}</span></div><button data-act="logout">تسجيل الخروج</button></div></aside><main>${c}</main></div>`;
  if (draft && key === data.key && !data.sent) $('main textarea[name=body]').value = draft;
  data.key = key; data.sent = false;
}
const _u = DO.update; DO.update = async d => { const r = await _u(d); data.sent = true; return r; };
async function boot() {
  const m = /^#enter\/([\w-]+)\/(\w+)$/.exec(location.hash);
  if (m) { history.replaceState(null, '', location.pathname); await api('POST', '/login', { challenge: m[1], code: m[2] }).catch(x => toast(x.message)); }
  S = await (await fetch('/api/me')).json();
  if (!S.user) return loginView();
  await render();
}
addEventListener('hashchange', () => { if (dlg.open) dlg.close(); render(); scrollTo(0, 0); });
boot().catch(() => { app.innerHTML = '<p class="load">تعذر فتح البوابة. تأكد من الاتصال وحدّث الصفحة.</p>'; });
