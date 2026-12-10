import { paintIcons, icon, option } from './ui.mjs';
import { emergencyCases, estimateQueue } from './models.mjs';
import { mountMasar, mountIltizam, mountWareed } from './operations.mjs';
import { mountFahm, mountRafeeq } from './care.mjs';

const tools = [
  { id: 'masar', ar: 'مسار', name: 'محاكاة الطوارئ', category: 'الطوارئ', icon: 'pulse', color: 'teal', description: 'حاكِ طابور الطوارئ، وتتبّع زمن الانتظار حسب أولوية الحالة.', mount: mountMasar },
  { id: 'iltizam', ar: 'التزام', name: 'محاكاة المواعيد', category: 'العيادات', icon: 'calendar', color: 'blue', description: 'استكشف أسباب التغيّب وجرّب التذكيرات وخيارات المواعيد البديلة.', mount: mountIltizam },
  { id: 'fahm', ar: 'فهم', name: 'عينات التقارير', category: 'التوعية', icon: 'file', color: 'violet', description: 'اقرأ شرحاً بسيطاً للتحاليل وملخص الخروج بالعربية أو الإنجليزية.', mount: mountFahm },
  { id: 'wareed', ar: 'وريد', name: 'محاكاة مطابقة المتبرعين', category: 'بنك الدم', icon: 'drop', color: 'rose', description: 'طابق طلباً تجريبياً مع متبرعين متاحين حسب الفصيلة والمسافة.', mount: mountWareed },
  { id: 'rafeeq', ar: 'رفيق', name: 'محاكاة التذكيرات', category: 'المتابعة', icon: 'pill', color: 'amber', description: 'تابع مواعيد الجرعات وجرّب التذكير الصوتي وتنبيه العائلة.', mount: mountRafeeq },
];

const workspace = document.getElementById('workspace');
const nav = document.getElementById('nav');
const about = document.getElementById('about');
document.getElementById('about-button').addEventListener('click', () => about.showModal());

const navItems = [{ id: '', ar: 'نظرة عامة', icon: 'grid' }, ...tools];
nav.innerHTML = navItems.map(item => `${item.id === tools[0].id ? '<p class="nav-label">الأدوات</p>' : ''}
  <a class="nav-item" href="#${item.id}">${icon(item.icon)} ${item.ar}</a>`).join('');

function card(tool) {
  return `<a class="tool-card ${tool.color}" href="#${tool.id}">
    <div class="card-top"><span class="tile" data-icon="${tool.icon}"></span><span class="category">${tool.category}</span></div>
    <h3>${tool.ar} · ${tool.name}</h3>
    <p>${tool.description}</p>
    <span class="card-link">فتح الأداة ${icon('left')}</span>
  </a>`;
}

function overview(section) {
  section.innerHTML = `
    <header class="page-heading"><div><h1>نظرة عامة</h1><p>نماذج مفتوحة المصدر للتعلّم على سيناريوهات صحية اصطناعية.</p></div></header>
    <section class="hero" aria-labelledby="hero-title">
      <div>
        <span class="pill">${icon('shield')} بيانات اصطناعية</span>
        <h2 id="hero-title">خمس أدوات صحية <span>في مكان واحد</span></h2>
        <p>جرّب إدارة انتظار الطوارئ والمواعيد، واقرأ مثالاً لتقرير طبي، وحاكِ مطابقة المتبرعين وتذكير الجرعات.</p>
        <div class="hero-actions"><a class="primary" href="#masar">جرّب مسار ${icon('left')}</a><a class="secondary" href="#fahm">استكشف فهم</a></div>
      </div>
      <div class="chart" aria-label="مثال على محاكاة انتظار الطوارئ">
        <div class="chart-title"><b>انتظار الطوارئ بالدقائق</b><span class="pill">محاكاة</span></div>
        <div class="chart-select"><label for="chart-staff">الفِرق المتاحة</label><select id="chart-staff">${option(1, 'فريق واحد')}${option(2, 'فريقان')}${option(3, '3 فرق')}</select></div>
        <div class="bars" id="bars" role="img"></div>
      </div>
    </section>
    <section class="shortcuts" aria-labelledby="tools-title">
      <div class="section-heading"><div><h2 id="tools-title">الأدوات الصحية</h2></div><span class="counter">٥ أدوات</span></div>
      <div class="cards">
        ${tools.map(card).join('')}
        <aside class="tool-card card-note"><div class="card-top"><span class="tile" data-icon="lock"></span></div><h3>بياناتك تبقى لديك</h3><p>تعمل المحاكاة داخل المتصفح، وتُمسح حالة العرض عند تحديث الصفحة.</p></aside>
      </div>
    </section>`;

  const staff = section.querySelector('#chart-staff');
  const bars = section.querySelector('#bars');
  staff.value = '2';
  function draw() {
    const data = estimateQueue(emergencyCases, Number(staff.value)).map(patient => patient.wait);
    const max = Math.max(...data, 1);
    bars.setAttribute('aria-label', `الانتظار المتوقع بالدقائق حسب ترتيب الحالات: ${data.join('، ')}`);
    bars.innerHTML = data.map((value, index) => `<span class="bar ${value === max ? 'peak' : ''}" aria-hidden="true"><b>${value}</b><i></i><strong>${index + 1}</strong></span>`).join('');
    [...bars.querySelectorAll('i')].forEach((bar, index) => {
      bar.style.height = `${Math.round(data[index] / max * 69)}px`;
    });
  }
  staff.addEventListener('change', draw);
  draw();
}

// Keep each sandbox mounted so navigation preserves its current experiment.
const screens = new Map();
function render(focus) {
  const id = location.hash.slice(1);
  const active = tools.find(tool => tool.id === id);
  const key = active?.id ?? '';
  const title = active ? `${active.ar} · ${active.name}` : 'نظرة عامة';
  document.getElementById('breadcrumb').textContent = active?.ar ?? title;
  document.title = `${title} | Health Tools`;
  nav.querySelectorAll('a').forEach(link => {
    if (link.getAttribute('href') === `#${key}`) link.setAttribute('aria-current', 'page');
    else link.removeAttribute('aria-current');
  });

  if (!screens.has(key)) {
    const section = document.createElement('div');
    if (active) {
      section.innerHTML = `<header class="page-heading"><span class="tile ${active.color}" data-icon="${active.icon}"></span><div><h1>${title}</h1><p>${active.description}</p></div></header><div class="tool-content"></div>`;
      workspace.append(section);
      active.mount(section.querySelector('.tool-content'));
    } else {
      overview(section);
      workspace.append(section);
    }
    screens.set(key, section);
  }

  for (const [route, section] of screens) section.hidden = route !== key;
  paintIcons();
  if (focus) {
    workspace.focus({ preventScroll: true });
    window.scrollTo({ top: 0 });
  }
}

window.addEventListener('hashchange', () => render(true));
document.querySelector('.skip').addEventListener('click', event => {
  event.preventDefault();
  workspace.focus();
});
render(false);
