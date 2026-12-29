const digits = s => s.replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/[^0-9]/g, '');
const wa = digits(OFFICE.whatsapp).replace(/^00/, '').replace(/^0?5(?=[0-9]{8}$)/, '9665');
const links = { whatsapp: 'https://wa.me/' + wa, phone: 'tel:' + digits(OFFICE.phone), email: 'mailto:' + OFFICE.email, address: OFFICE.map || 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(OFFICE.address) };
for (const el of document.querySelectorAll('[data-office]')) {
  const k = el.dataset.office, v = OFFICE[k].trim();
  if (!v) continue;
  let t = el;
  if (links[k]) { t = document.createElement('a'); t.href = links[k]; if (k === 'address') { t.target = '_blank'; t.rel = 'noopener'; } else t.dir = 'ltr'; el.append(t); const ic = el.parentElement.querySelector('.ic'), i = t.cloneNode(); i.tabIndex = -1; i.setAttribute('aria-hidden', 'true'); i.className = 'icl'; ic.replaceWith(i); i.append(ic); }
  t.textContent = v; el.parentElement.hidden = false;
  document.getElementById('soon').hidden = true;
}
for (const form of document.querySelectorAll('#request, #feedback form')) {
  const fb = form.id !== 'request', label = form.querySelector('button').textContent;
  const err = form.querySelector('.err'), show = m => { err.textContent = m; err.hidden = !m; };
  const s = new URLSearchParams(location.search).get('service');
  for (const r of form.elements.service) if (r.value === s) r.checked = true;
  if (!fb && form.elements.date) {
    const box = document.getElementById('session'), body = form.elements.body, hint = body.placeholder;
    const sync = () => { const on = form.elements.service.value === 'session'; box.hidden = box.disabled = !on; const p = document.getElementById('price'); if (p) p.hidden = !on; body.required = !on; body.placeholder = on ? 'المحكمة أو أي ملاحظات تخص الجلسة (اختياري)' : hint; };
    form.elements.date.min = new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Riyadh' });
    form.addEventListener('change', sync); sync();
  }
  form.addEventListener('submit', async e => {
    e.preventDefault(); show('');
    const bad = form.querySelector(':invalid:not(fieldset)');
    if (bad) { show(fb ? 'أكمل نوع الرسالة والاسم والجوال ونص الرسالة والموافقة.' : form.elements.service.value === 'session' ? 'أكمل تاريخ الجلسة ووقتها والاسم والجوال والموافقة، وتأكد أن التاريخ لم يمضِ وأن الإيميل صحيح إن كتبته.' : 'أكمل الخدمة والاسم والجوال والموضوع والموافقة، وتأكد من صحة الإيميل إن كتبته.'); bad.focus(); return; }
    const d = { email: '', city: '', contact: 'اتصال', ...Object.fromEntries(new FormData(form)) }, name = form.querySelector('[name=service]:checked').nextElementSibling.textContent, btn = form.querySelector('button');
    const rows = [['الخدمة', name], ['تاريخ الجلسة', d.date], ['وقت الجلسة', d.time], ['الاسم', d.name], ['الجوال', d.phone], ['الإيميل', d.email], ['المدينة', d.city], ['طريقة التواصل', d.contact], ['الموضوع', d.body]];
    const chat = ref => { const a = document.createElement('a'); a.target = '_blank'; a.rel = 'noopener'; a.href = 'https://wa.me/' + wa + '?text=' + encodeURIComponent((ref ? 'طلب رقم ' + ref : 'طلب جديد من الموقع') + '\n' + rows.filter(r => r[1]).map(r => r[0] + ': ' + r[1]).join('\n')); return a; };
    // الخادم لا يعرف هذه الأنواع، فتصل كاستشارة ويُكتب نوعها في أول الموضوع
    if (['session', 'complaint', 'suggestion'].includes(d.service)) { d.service = 'consult'; d.body = ['【' + name + '】', d.date && 'تاريخ الجلسة: ' + d.date, d.time && 'وقت الجلسة: ' + d.time, d.body].filter(Boolean).join('\n'); }
    btn.disabled = true; btn.textContent = 'جارٍ الإرسال…';
    let j, ok = false;
    try { const r = await fetch('/api/requests', { method: 'POST', body: JSON.stringify(d) }); j = await r.json(); ok = r.ok; } catch { j = { error: 'تعذر إرسال الطلب.' }; }
    btn.disabled = false; btn.textContent = label;
    if (!ok) { show(j.error + ' '); if (wa) { const a = chat(); a.textContent = 'أرسله عبر الواتساب'; err.append(a); } return; }
    const box = document.createElement('div'); box.className = 'panel sent'; box.tabIndex = -1; box.setAttribute('role', 'status');
    box.innerHTML = '<h2>وصل طلبك إلى المكتب</h2><p>رقم الطلب: <bdi dir="ltr"></bdi></p><p>يراجعه المكتب ويتواصل معك بالطريقة التي اخترتها.</p>';
    if (fb) { box.querySelector('h2').textContent = 'وصلت رسالتك إلى المكتب'; box.querySelector('p').firstChild.data = 'رقم الرسالة: '; box.lastElementChild.textContent = 'شكراً لك، يراجعها المكتب ويتواصل معك عند الحاجة.'; }
    box.querySelector('bdi').textContent = j.ref;
    if (wa) { const a = chat(j.ref); a.className = 'btn plain'; a.textContent = 'أرسل نسخة عبر الواتساب (اختياري)'; box.append(a); }
    form.replaceWith(box); box.focus();
  });
}
