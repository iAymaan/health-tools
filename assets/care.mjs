import { compareRange, demoDoses, doseStatus, formatTime } from './models.mjs';
import { catalog, reportSamples } from './reports.mjs';
import { copyText, empty, feedback, ltr, option, panelHeading, stat, tag } from './ui.mjs';

const rangeLabels = {
  low: ['أقل من النطاق المبيّن', 'Below the displayed range'],
  in: ['ضمن النطاق المبيّن', 'Within the displayed range'],
  high: ['أعلى من النطاق المبيّن', 'Above the displayed range'],
};

function questions(showArabic, showEnglish, discharge, outsideRange) {
  const ar = discharge
    ? ['متى وأين يكون موعد المتابعة؟', 'كيف أتلقى نتيجة الفحص المعلّقة؟', 'ممن أطلب نسخة من تعليمات الخروج؟']
    : [outsideRange ? 'كيف تفسّر القيم الخارجة عن النطاق في سياق حالتي؟' : 'كيف ترتبط هذه القيم بطلب الفحص؟',
      'ما النطاق المرجعي المناسب لي؟', 'هل أحتاج إلى فحص متابعة؟ ومتى؟'];
  const en = discharge
    ? ['When and where is my follow-up appointment?', 'How will I receive the pending result?', 'Who can provide a copy of the discharge instructions?']
    : [outsideRange ? 'How do the out-of-range values fit my situation?' : 'How do these values relate to the reason for the test?',
      'What reference range applies to me?', 'Will I need a follow-up test, and when?'];
  return `${showArabic ? `<ul>${ar.map(q => `<li>${q}</li>`).join('')}</ul>` : ''}
    ${showEnglish ? `<ul lang="en" dir="ltr">${en.map(q => `<li>${q}</li>`).join('')}</ul>` : ''}`;
}

export function mountFahm(root) {
  root.innerHTML = `<section class="panel">
    ${panelHeading('عينات التقارير', 'اختر عينة اصطناعية واضبط لغة الشرح. يمكنك تعديل قيم العينات ونطاقاتها داخل المتصفح.')}
    <div class="fields">
      <label class="field">نوع التقرير<select id="fahm-sample">${Object.entries(reportSamples).map(([key, item]) => option(key, item.label)).join('')}</select></label>
      <label class="field">لغة الشرح<select id="fahm-language">${option('ar', 'العربية')}${option('en', 'English')}${option('both', 'العربية والإنجليزية')}</select></label>
      <label class="field" id="fahm-reference-field">مجموعة النطاق المرجعي<select id="fahm-reference">${option(0, 'مثال للذكور البالغين')}${option(1, 'مثال للإناث البالغات')}</select></label>
    </div>
    <details id="fahm-editor"><summary>تعديل قيم العينة والنطاقات</summary>
      <div class="table-wrap"><table aria-label="تعديل قيم التحاليل الاصطناعية"><thead><tr><th scope="col">الفحص</th><th scope="col">القيمة</th><th scope="col">الحد الأدنى</th><th scope="col">الحد الأعلى</th></tr></thead><tbody id="fahm-inputs"></tbody></table></div>
      <div class="buttons"><button class="secondary" id="fahm-reset">استعادة قيم العينة</button></div>
    </details>
    <p class="note">يعتمد وصف كل قيمة على النطاق المبيّن في هذه العينة. تختلف النطاقات بين المختبرات، ويُفسّر الطبيب النتائج في سياقها.</p>
  </section>
  <div class="panel-grid">
    <section class="panel"><div id="fahm-output"></div></section>
    <section class="panel">
      <div id="fahm-questions" class="subtle"></div>
      <div class="buttons"><button class="secondary" id="fahm-copy">نسخ الشرح والأسئلة</button></div>
      <p class="feedback" id="fahm-feedback" role="status"></p>
    </section>
  </div>`;
  const get = name => root.querySelector(`#fahm-${name}`);
  const edits = new Map();
  let tests = [];
  get('language').value = 'both';

  function current() {
    const id = get('sample').value;
    const sample = reportSamples[id];
    return { id, sample, group: Number(get('reference').value) };
  }

  function buildInputs() {
    const { id, sample, group } = current();
    const isDischarge = Boolean(sample.sections);
    get('reference-field').hidden = get('editor').hidden = isDischarge;
    if (!edits.has(id) && !isDischarge) {
      edits.set(id, catalog.filter(({ id: test }) => test in sample.tests).map(test => ({
        ...test, value: sample.tests[test.id],
        reference: test.ranges.map(([low, high]) => ({ low, high })),
      })));
    }
    tests = edits.get(id) ?? [];
    get('inputs').innerHTML = tests.map(test => {
      const { low, high } = test.reference[group];
      return `<tr><td>${test.ar}<small>${ltr(test.unit)}</small></td>
        ${Object.entries({ value: test.value, low, high }).map(([key, value]) => `<td><input type="number" step="any" data-test="${test.id}" data-key="${key}"
          value="${Number.isFinite(value) ? value : ''}" aria-label="${test.ar} - ${{ value: 'القيمة', low: 'الحد الأدنى', high: 'الحد الأعلى' }[key]}"></td>`).join('')}
      </tr>`;
    }).join('');
    draw();
  }

  function draw() {
    feedback('', get('feedback'));
    const { sample, group } = current();
    const language = get('language').value;
    const showArabic = language !== 'en';
    const showEnglish = language !== 'ar';
    const heading = showArabic ? `<h2>${sample.label}</h2>` : `<h2 lang="en" dir="ltr">${sample.sections ? 'Discharge summary' : 'Lab report'}</h2>`;
    let outsideRange = false;
    const cards = sample.sections ? sample.sections.map(section => `<article class="result-card">
      ${showArabic ? `<h3>${section.ar[0]}</h3><p>${section.ar[1]}</p>` : ''}
      ${showEnglish ? `<div lang="en" dir="ltr" class="${showArabic ? 'english' : ''}"><h3>${section.en[0]}</h3><p>${section.en[1]}</p></div>` : ''}
    </article>`) : tests.map(test => {
      const { low, high } = test.reference[group];
      const status = compareRange(test.value, low, high);
      const invalid = status === 'invalid';
      outsideRange ||= status === 'low' || status === 'high';
      const values = invalid ? '' : `${test.value} ${test.unit} · ${low}–${high}`;
      const badges = rangeLabels[status] ?? ['تحقق من القيمة وترتيب الحدود', 'Check the value and range bounds'];
      const tone = status === 'in' ? '' : 'warn';
      return `<article class="result-card">
        ${showArabic ? `<h3>${test.ar}</h3><p>${test.arMeaning}.</p>` : ''}
        ${values ? `<p>${ltr(values)}</p>` : ''}
        ${showArabic ? tag(badges[0], tone) : ''}
        ${showEnglish ? `<div lang="en" dir="ltr" class="${showArabic ? 'english' : ''}"><h3>${test.en}</h3><p>${test.enMeaning}.</p>${tag(badges[1], tone)}</div>` : ''}
      </article>`;
    });
    get('output').innerHTML = `<div class="panel-heading">${heading}</div>${cards.join('')}`;
    get('questions').innerHTML = `${showArabic ? '<h2>أسئلة للطبيب</h2>' : '<h2 lang="en" dir="ltr">Questions for your clinician</h2>'}
      ${questions(showArabic, showEnglish, Boolean(sample.sections), outsideRange)}`;
  }

  get('sample').addEventListener('change', buildInputs);
  get('reference').addEventListener('change', buildInputs);
  get('language').addEventListener('change', draw);
  get('inputs').addEventListener('input', event => {
    const { test, key } = event.target.dataset;
    if (!test) return;
    const row = tests.find(item => item.id === test);
    if (key === 'value') row.value = event.target.valueAsNumber;
    else row.reference[current().group][key] = event.target.valueAsNumber;
    draw();
  });
  get('reset').addEventListener('click', () => {
    edits.delete(current().id);
    buildInputs();
    feedback('استُعيدت قيم العينة ونطاقاتها.', get('feedback'));
  });
  get('copy').addEventListener('click', () => copyText(
    `${get('output').innerText}\n\n${get('questions').innerText}`, get('feedback'),
  ));
  buildInputs();
}

const doseLabels = {
  taken: ['تم التسجيل', ''], due: ['حان موعدها', 'warn'], missed: ['فائتة في العرض', 'danger'], soon: ['قادمة', ''],
};
const medicationNames = ['دواء تجريبي أ', 'دواء تجريبي ب', 'دواء تجريبي ج'];
const formatClock = minutes => `${formatTime(minutes)}${minutes >= 1440 ? ' · اليوم التالي' : ''}`;

export function mountRafeeq(root) {
  root.innerHTML = `<div class="panel-grid">
    <section class="panel">
      ${panelHeading('جدول الجرعات', 'سجّل جرعة أو تقدّم في ساعة العرض لترى ما يحدث عند فواتها.')}
      <div class="stats" id="rafeeq-stats" aria-live="polite"></div>
      <div class="buttons">
        <button class="primary" id="rafeeq-advance">تقديم 30 دقيقة</button>
        <button class="secondary" id="rafeeq-speak">تشغيل التذكير الصوتي</button>
        <button class="secondary" id="rafeeq-reset">إعادة ضبط اليوم</button>
      </div>
      <p class="feedback" id="rafeeq-feedback" role="status"></p>
      <div id="rafeeq-list"></div>
      <details>
        <summary>إضافة جرعة اصطناعية</summary>
        <form id="rafeeq-add" class="fields">
          <label class="field">الدواء<select id="rafeeq-medication">${medicationNames.map(name => option(name)).join('')}</select></label>
          <label class="field">الوقت<input id="rafeeq-time" type="time" value="11:00" required></label>
          <button class="secondary">أضف الجرعة</button>
        </form>
      </details>
      <p class="note">تُحسب الجرعة فائتة بعد ساعة من وقتها في المحاكاة. المرجع في مواعيد الأدوية هو تعليمات مختص الرعاية.</p>
    </section>
    <section class="panel">
      ${panelHeading('تنبيهات العائلة', 'بعد تفعيل الموافقة تظهر تنبيهات الجرعات الفائتة في السجل هنا.')}
      <label class="check"><input type="checkbox" id="rafeeq-consent">تفعيل الموافقة التجريبية</label>
      <div id="rafeeq-alerts" aria-live="polite"></div>
      <p class="note">يتطلب الصوت محرّك نطق عربي محلياً على الجهاز. تنبيهات العائلة تُحاكى داخل الصفحة.</p>
    </section>
  </div>`;
  const get = name => root.querySelector(`#rafeeq-${name}`);
  let doses = [...demoDoses];
  let minutes = 8 * 60 + 30;
  let sequence = 0;
  const taken = new Set();
  const alerts = new Map();

  function snapshot() {
    return [...doses].sort((a, b) => a.time - b.time).map(dose => ({
      ...dose, status: doseStatus(dose, minutes, taken.has(dose.id)),
    }));
  }

  function draw() {
    const list = snapshot();
    const missed = list.filter(item => item.status === 'missed');
    const clock = minutes >= 1440
      ? `${ltr(formatTime(minutes))} <small>اليوم التالي</small>` : ltr(formatTime(minutes));
    get('stats').innerHTML = stat(clock, 'ساعة المحاكاة')
      + stat(`${taken.size} / ${doses.length}`, 'جرعات مسجّلة') + stat(missed.length, 'جرعات فائتة');
    get('advance').disabled = minutes >= 1499;
    get('list').innerHTML = `<ul class="list">${list.map(item => {
      const [label, tone] = doseLabels[item.status];
      return `<li class="row"><div><b>${item.name}</b><div class="subtle">${ltr(formatTime(item.time))} · ${tag(label, tone)}</div></div>
        ${item.status !== 'soon' ? `<button class="secondary" data-dose="${item.id}" aria-label="${item.status === 'taken' ? 'تراجع عن التسجيل' : 'سجّل الجرعة'} ${item.name} ${formatTime(item.time)}">${item.status === 'taken' ? 'تراجع' : 'سجّل الجرعة'}</button>` : ''}</li>`;
    }).join('')}</ul>`;
    if (get('consent').checked) {
      missed.forEach(dose => {
        if (!alerts.has(dose.id)) alerts.set(dose.id, { ...dose, loggedAt: minutes });
      });
    }
    get('alerts').innerHTML = alerts.size ? `<ul class="list">${[...alerts.values()].map(dose => `<li>تنبيه تجريبي عن جرعة ${dose.name} عند ${ltr(formatTime(dose.time))}
      <div class="subtle">سُجّل في ${formatClock(dose.loggedAt)}</div></li>`).join('')}</ul>` : empty('سجل التنبيهات فارغ.');
  }

  get('advance').addEventListener('click', () => {
    minutes = Math.min(1499, minutes + 30);
    draw();
  });
  get('reset').addEventListener('click', () => {
    doses = [...demoDoses];
    minutes = 8 * 60 + 30;
    taken.clear();
    alerts.clear();
    get('consent').checked = false;
    feedback('أعيد ضبط جدول الجرعات وساعة العرض.', get('feedback'));
    draw();
  });
  get('consent').addEventListener('change', draw);
  get('list').addEventListener('click', event => {
    const button = event.target.closest('[data-dose]');
    if (!button) return;
    const id = button.dataset.dose;
    if (taken.has(id)) taken.delete(id);
    else taken.add(id);
    draw();
    get('list').querySelector(`[data-dose="${id}"]`)?.focus();
  });
  get('add').addEventListener('submit', event => {
    event.preventDefault();
    const name = get('medication').value;
    const time = get('time').valueAsNumber / 60000;
    if (!Number.isFinite(time) || doses.some(dose => dose.name === name && dose.time === time)) {
      feedback('اختر وقتاً صالحاً وغير مكرّر لهذا الدواء التجريبي.', get('feedback'));
      return;
    }
    if (doses.length >= 12) {
      feedback('وصل الجدول إلى 12 جرعة اصطناعية.', get('feedback'));
      return;
    }
    doses.push({ id: `sample-${++sequence}`, name, time });
    draw();
    feedback('أُضيفت الجرعة التجريبية.', get('feedback'));
  });
  get('speak').addEventListener('click', () => {
    const speech = window.speechSynthesis;
    const voice = speech?.getVoices().find(candidate => candidate.localService && /^ar(?:[-_]|$)/i.test(candidate.lang));
    if (!voice) {
      feedback('لم يتوفر صوت عربي محلي. يمكنك قراءة التذكيرات في جدول الجرعات.', get('feedback'));
      return;
    }
    const due = snapshot().filter(dose => dose.status === 'due');
    const message = due.length ? `حان موعد ${due.map(dose => dose.name).join(' و ')} في المحاكاة.` : 'لا توجد جرعات مستحقة في المحاكاة الآن.';
    const utterance = new SpeechSynthesisUtterance(message);
    utterance.voice = voice;
    utterance.lang = voice.lang;
    utterance.onerror = event => {
      if (!['canceled', 'interrupted'].includes(event.error)) feedback('تعذّر تشغيل الصوت المحلي.', get('feedback'));
    };
    speech.cancel();
    feedback(message, get('feedback'));
    speech.speak(utterance);
  });
  draw();
}
