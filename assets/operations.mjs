import {
  areas, bloodTypes, demoAppointments, demoDonors, emergencyCases, estimateQueue,
  matchDonors, rankAppointments, weights,
} from './models.mjs';
import { copyText, empty, feedback, ltr, option, panelHeading, stat, tag } from './ui.mjs';

const percent = value => `${Math.round(value * 100)}%`;
const scenarios = ['ألم صدر', 'صداع', 'التواء كاحل', 'سعال خفيف', 'حالة اصطناعية'];
const facilityOptions = {
  clinic: [['عيادة الندى', 12], ['عيادة الساحة', 24], ['عيادة الوادي', 37]],
  pharmacy: [['صيدلية الساحة', 5], ['صيدلية الندى', 9], ['صيدلية الوادي', 18]],
};

export function mountMasar(root) {
  root.innerHTML = `<div class="panel-grid">
    <section class="panel">
      ${panelHeading('لوحة المستشفى', 'غيّر عدد الفرق وأضف حالات افتراضية لتلاحظ تأثير الفرز على الانتظار.')}
      <div class="stats" id="masar-stats" aria-live="polite"></div>
      <div class="fields">
        <label class="field">الفرق المتاحة<select id="masar-staff">${[1, 2, 3, 4, 5].map(n => option(n)).join('')}</select></label>
        <label class="field">أولوية الحالة الجديدة<select id="masar-level">${[1, 2, 3, 4, 5].map(n => option(n, `${n} ${n === 1 ? '· فورية' : ''}`)).join('')}</select></label>
        <label class="field">مثال الحالة<select id="masar-scenario">${scenarios.map(value => option(value)).join('')}</select></label>
      </div>
      <div class="buttons">
        <button class="primary" id="masar-add">أضف إلى الطابور</button>
        <button class="secondary" id="masar-next">استدعِ الحالة الأولى</button>
        <button class="secondary" id="masar-reset">إعادة المحاكاة</button>
      </div>
      <div class="table-wrap"><table aria-label="طابور الطوارئ الاصطناعي"><thead><tr><th scope="col">الأولوية</th><th scope="col">الحالة</th><th scope="col">انتظار متوقّع</th></tr></thead><tbody id="masar-queue"></tbody></table></div>
      <p class="note">الفرق تبدأ متاحة في النموذج. يوزّع المحاكي الطابور حسب مستوى الفرز ثم الوصول. الحالات الفورية تُعرض بانتظار صفري وفق افتراض المحاكاة.</p>
    </section>
    <section class="panel">
      ${panelHeading('محاكاة اختيار وجهة', 'قارن أوقات انتظار افتراضية، لا توجد معلومات عن مواعيد أو وجهات حقيقية.')}
      <label class="field">نوع الوجهة<select id="masar-route">
        ${option('clinic', 'عيادة عاجلة')}${option('pharmacy', 'صيدلية')}${option('emergency', 'طوارئ')}
      </select></label>
      <label class="check"><input type="checkbox" id="masar-danger">السيناريو يتضمن علامة طارئة</label>
      <div id="masar-facilities" aria-live="polite"></div>
      <p class="note warn">في حالة طارئة، اتصل برقم الطوارئ المحلي فوراً. تقديرات العرض تعليمية والوجهات وهمية.</p>
    </section>
  </div>`;
  const get = name => root.querySelector(`#masar-${name}`);
  let cases = [...emergencyCases];
  let arrival = 10;
  get('staff').value = '2';
  get('level').value = '3';
  get('scenario').value = 'حالة اصطناعية';

  function drawQueue() {
    const queue = estimateQueue(cases, Number(get('staff').value));
    const average = queue.length ? Math.round(queue.reduce((sum, item) => sum + item.wait, 0) / queue.length) : 0;
    get('stats').innerHTML = stat(queue.length, 'حالات في الطابور')
      + stat(average, 'دقيقة · المتوسط') + stat(Math.max(0, ...queue.map(item => item.wait)), 'دقيقة · الأطول');
    get('queue').innerHTML = queue.length ? queue.map(item => `<tr>
      <td>${tag(item.level, item.level <= 2 ? 'danger' : item.level === 3 ? 'warn' : '')}</td>
      <td>${item.scenario}</td><td>${item.level === 1 ? 'فوري' : `${item.wait} دقيقة`}</td>
    </tr>`).join('') : '<tr><td colspan="3">الطابور فارغ.</td></tr>';
    get('next').disabled = !queue.length;
    get('add').disabled = cases.length >= 30;
    return queue;
  }

  function drawGuide() {
    const route = get('route').value;
    if (get('danger').checked || route === 'emergency') {
      get('facilities').innerHTML = '<p class="note danger">في السيناريو الطارئ، اتصل بالطوارئ المحلية فوراً واتبع توجيهاتهم. لا تنتظر مقارنة أوقات الانتظار.</p>';
      return;
    }
    get('facilities').innerHTML = `<p class="subtle">أوقات انتظار الوجهات الاصطناعية</p><ul class="list">${facilityOptions[route].map(
      ([name, wait]) => `<li class="row"><span>${name}</span>${tag(`${wait} دقيقة`)}</li>`,
    ).join('')}</ul>`;
  }

  get('staff').addEventListener('change', drawQueue);
  get('route').addEventListener('change', drawGuide);
  get('danger').addEventListener('change', drawGuide);
  get('add').addEventListener('click', () => {
    cases.push({ level: Number(get('level').value), scenario: get('scenario').value, arrival: arrival++ });
    drawQueue();
  });
  get('next').addEventListener('click', () => {
    const [next] = drawQueue();
    cases = cases.filter(item => item.arrival !== next.arrival);
    drawQueue();
  });
  get('reset').addEventListener('click', () => {
    cases = [...emergencyCases];
    arrival = 10;
    get('staff').value = '2';
    drawQueue();
  });
  drawQueue();
  drawGuide();
}

export function mountIltizam(root) {
  root.innerHTML = `<div class="panel-grid">
    <section class="panel">
      ${panelHeading('مواعيد العيادة', 'رتّب المواعيد التجريبية حسب درجة التغيّب واشرح العوامل المؤثرة.')}
      <div class="stats" id="iltizam-stats" aria-live="polite"></div>
      <div class="fields">
        <label class="field">المواعيد المعروضة<select id="iltizam-filter">${option('all', 'كل المواعيد')}${option('high', 'درجة 50% فأعلى')}${option('unsent', 'بلا تذكير محاكى')}</select></label>
        <button class="secondary" id="iltizam-batch">محاكاة تذكير الدرجات المرتفعة</button>
      </div>
      <div class="table-wrap"><table aria-label="المواعيد الاصطناعية"><thead><tr><th scope="col">الموعد</th><th scope="col">الدرجة</th><th scope="col">أبرز العوامل</th><th scope="col">التذكير</th></tr></thead><tbody id="iltizam-table"></tbody></table></div>
    </section>
    <section class="panel">
      ${panelHeading('ضبط النموذج', 'أوزان تعليمية يمكنك تعديلها ومقارنة أثرها فوراً.')}
      <div class="settings">${weights.map(({ key, label, value }) => `<label>${label} <output>${value}</output><input type="range" min="0" max="3" step="0.1" value="${value}" data-weight="${key}"></label>`).join('')}</div>
      <hr class="separator">
      <label class="field">الحد الأقصى للمواعيد البديلة<select id="iltizam-cap">${[0, 1, 2, 3].map(n => option(n)).join('')}</select></label>
      <p class="note">الدرجات من نموذج تجريبي بأوزان يدوية. تقتصر المواعيد البديلة على الحد الذي تختاره، وتخضع لمراجعة العيادة قبل استخدامها.</p>
      <hr class="separator">
      <h2>معاينة التذكير</h2>
      <p id="iltizam-preview" class="subtle">اختر موعداً لمعاينة الرسالة.</p>
      <div class="buttons">
        <button class="primary" id="iltizam-send" disabled>محاكاة الإرسال</button>
        <button class="secondary" id="iltizam-copy" disabled>نسخ الرسالة</button>
      </div>
      <p class="feedback" id="iltizam-feedback" role="status"></p>
    </section>
  </div>`;
  const get = name => root.querySelector(`#iltizam-${name}`);
  const appointments = demoAppointments();
  const values = Object.fromEntries(weights.map(({ key, value }) => [key, value]));
  const sent = new Set();
  let ranked = [];
  let selected;
  get('cap').value = '2';

  function draw() {
    ranked = rankAppointments(appointments, values);
    const high = ranked.filter(item => item.risk >= 0.5);
    const expected = ranked.reduce((sum, item) => sum + item.risk, 0);
    get('stats').innerHTML = stat(ranked.length, 'موعداً') + stat(high.length, 'درجة مرتفعة')
      + stat(Math.min(Number(get('cap').value), Math.floor(expected * 0.25)), 'مواعيد بديلة للمراجعة');
    const filter = get('filter').value;
    const list = filter === 'high' ? high : filter === 'unsent'
      ? ranked.filter(item => !item.hadReminder && !sent.has(item.id)) : ranked;
    get('table').innerHTML = list.length ? list.map(item => `<tr>
      <td>موعد ${item.id}<small>${ltr(item.time)}</small></td>
      <td>${tag(percent(item.risk), item.risk >= 0.5 ? 'warn' : '')}</td>
      <td>${item.contributions.slice(0, 2).map(entry => entry.label).join('، ') || '—'}</td>
      <td>${sent.has(item.id) ? tag('تمت المحاكاة') : `<button class="secondary" data-appointment="${item.id}" aria-label="معاينة تذكير الموعد ${item.id}">معاينة</button>`}</td>
    </tr>`).join('') : '<tr><td colspan="4">لا توجد مواعيد في هذا العرض.</td></tr>';
    get('batch').disabled = !high.some(item => !item.hadReminder && !sent.has(item.id));
    get('send').disabled = !selected || sent.has(selected.id);
  }

  root.querySelectorAll('[data-weight]').forEach(input => input.addEventListener('input', () => {
    values[input.dataset.weight] = Number(input.value);
    input.previousElementSibling.value = input.value;
    draw();
  }));
  get('filter').addEventListener('change', draw);
  get('cap').addEventListener('change', draw);
  get('table').addEventListener('click', event => {
    const button = event.target.closest('[data-appointment]');
    if (!button) return;
    selected = appointments.find(item => item.id === Number(button.dataset.appointment));
    get('preview').textContent = `تذكير تجريبي بالموعد ${selected.id} غداً الساعة ${selected.time}. يمكنك تأكيد الموعد أو طلب تغييره.`;
    get('copy').disabled = false;
    get('send').disabled = false;
    feedback('', get('feedback'));
    get('send').focus();
  });
  get('send').addEventListener('click', () => {
    sent.add(selected.id);
    feedback(`تم تسجيل تذكير تجريبي للموعد ${selected.id}.`, get('feedback'));
    draw();
  });
  get('batch').addEventListener('click', () => {
    const batch = ranked.filter(item => item.risk >= 0.5 && !item.hadReminder && !sent.has(item.id));
    if (!batch.length) return;
    batch.forEach(item => sent.add(item.id));
    feedback(`تمت محاكاة ${batch.length} تذكيرات.`, get('feedback'));
    draw();
  });
  get('copy').addEventListener('click', () => copyText(get('preview').textContent, get('feedback')));
  draw();
}

export function mountWareed(root) {
  root.innerHTML = `<div class="panel-grid">
    <section class="panel">
      ${panelHeading('المتبرعون المطابقون', 'تعرض القائمة المتاحين حسب الطلب، مع تقديم الفصيلة المطابقة ثم الأقرب مسافة.')}
      <div class="stats" id="wareed-stats" aria-live="polite"></div>
      <div id="wareed-list"></div>
      <p class="feedback" id="wareed-feedback" role="status"></p>
    </section>
    <section class="panel">
      ${panelHeading('طلب بنك الدم', 'اضبط طلباً اصطناعياً لمستشفى العرض.')}
      <div class="fields">
        <label class="field">فصيلة الدم<select dir="ltr" id="wareed-type">${bloodTypes.map(type => option(type)).join('')}</select></label>
        <label class="field">المنطقة<select id="wareed-area">${option('', 'كل المناطق')}${areas.map(area => option(area)).join('')}</select></label>
        <label class="field">عدد الوحدات<select id="wareed-units">${[1, 2, 3, 4, 5].map(n => option(n)).join('')}</select></label>
      </div>
      <div class="settings">
        <label>المسافة القصوى <output>20</output> كم<input id="wareed-radius" type="range" min="5" max="40" value="20"></label>
        <label>الفاصل منذ آخر تبرع <output>90</output> يوماً<input id="wareed-days" type="range" min="30" max="180" step="5" value="90"></label>
      </div>
      <label class="check"><input id="wareed-compatible" type="checkbox">تضمين فصائل كريات حمراء متوافقة في المحاكاة</label>
      <p class="note warn">بنك الدم يقرر أهلية التبرع وتوافق الوحدات. يعتمد العرض على مسافات وفترات افتراضية.</p>
    </section>
  </div>`;
  const get = name => root.querySelector(`#wareed-${name}`);
  const donors = demoDonors();
  const invites = new Set();
  get('type').value = 'A+';
  get('area').value = areas[0];

  function draw() {
    const settings = {
      type: get('type').value, area: get('area').value,
      minimumDays: Number(get('days').value), radius: Number(get('radius').value),
      allowCompatible: get('compatible').checked,
    };
    const matches = matchDonors(donors, settings);
    const closest = Math.min(...matches.map(item => item.km));
    const unitCount = Number(get('units').value);
    get('stats').innerHTML = stat(matches.length, 'مطابق حسب الشروط') + stat(matches.length ? `${closest} كم` : '—', 'أقرب مسافة')
      + stat(unitCount, 'وحدات مطلوبة');
    get('list').innerHTML = matches.length ? `<ul class="list">${matches.map(item => {
      const key = `${settings.type}:${item.id}`;
      return `<li class="row"><div><b>متبرع ${item.id}</b> ${tag(ltr(item.type))}<div class="subtle">${item.area} · ${item.km} كم · آخر تبرع قبل ${item.days} يوماً</div></div>
        <button class="secondary" data-invite="${key}" aria-label="دعوة المتبرع ${item.id}" ${invites.has(key) ? 'disabled' : ''}>${invites.has(key) ? 'تمت الدعوة التجريبية' : 'محاكاة دعوة'}</button></li>`;
    }).join('')}</ul>` : empty('لا توجد مطابقات. يمكنك تجربة منطقة أخرى أو نطاق مسافة أوسع.');
  }

  root.querySelectorAll('select,input').forEach(input => input.addEventListener('input', () => {
    if (input.type === 'range') input.previousElementSibling.value = input.value;
    feedback('', get('feedback'));
    draw();
  }));
  get('list').addEventListener('click', event => {
    const button = event.target.closest('[data-invite]');
    if (!button || invites.has(button.dataset.invite)) return;
    invites.add(button.dataset.invite);
    feedback(`تم تسجيل دعوة تجريبية للمتبرع ${button.dataset.invite.split(':')[1]}.`, get('feedback'));
    draw();
  });
  draw();
}
