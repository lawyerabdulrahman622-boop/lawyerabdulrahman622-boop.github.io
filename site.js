const digits = s => s.replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/[^0-9]/g, '');
const wa = digits(OFFICE.whatsapp).replace(/^00/, '').replace(/^0?5(?=[0-9]{8}$)/, '9665');
const links = { whatsapp: 'https://wa.me/' + wa, phone: 'tel:' + digits(OFFICE.phone), email: 'mailto:' + OFFICE.email };
for (const el of document.querySelectorAll('[data-office]')) {
  const k = el.dataset.office, v = OFFICE[k].trim();
  if (!v) continue;
  let t = el;
  if (links[k]) { t = document.createElement('a'); t.href = links[k]; t.dir = 'ltr'; el.append(t); }
  t.textContent = v; el.parentElement.hidden = false;
  document.getElementById('soon').hidden = true;
}
const form = document.getElementById('request');
if (form) {
  const err = form.querySelector('.err'), show = m => { err.textContent = m; err.hidden = !m; };
  const s = new URLSearchParams(location.search).get('service');
  for (const r of form.elements.service) if (r.value === s) r.checked = true;
  if (!wa) { form.querySelector('button').disabled = true; show('استقبال الطلبات من الموقع يبدأ قريباً.'); }
  form.addEventListener('submit', e => {
    e.preventDefault(); show('');
    const bad = form.querySelector(':invalid:not(fieldset)');
    if (bad) { show('أكمل الخدمة والاسم والجوال والموضوع والموافقة، وتأكد من صحة الإيميل إن كتبته.'); bad.focus(); return; }
    const d = new FormData(form), name = form.querySelector('[name=service]:checked').nextElementSibling.textContent;
    const rows = [['الخدمة', name], ['الاسم', d.get('name')], ['الجوال', d.get('phone')], ['الإيميل', d.get('email')], ['المدينة', d.get('city')], ['طريقة التواصل', d.get('contact')], ['الموضوع', d.get('body')]];
    const text = 'طلب جديد من الموقع\n' + rows.filter(r => r[1]).map(r => r[0] + ': ' + r[1]).join('\n');
    window.open('https://wa.me/' + wa + '?text=' + encodeURIComponent(text), '_blank', 'noopener');
    document.getElementById('done').hidden = false;
  });
}
