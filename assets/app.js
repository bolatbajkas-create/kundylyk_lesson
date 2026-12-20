'use strict';

const page = document.body.dataset.page;
const params = new URLSearchParams(location.search);
const view = document.getElementById('view');

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const lower = (s) => s.toLocaleLowerCase('kk');
const midSentence = (s) => (s.startsWith('Отан') ? s : lower(s.charAt(0)) + s.slice(1));
const pad = (n) => String(n).padStart(2, '0');
const ddmm = (iso) => iso.slice(8, 10) + '.' + iso.slice(5, 7);
const ddmmyyyy = (iso) => ddmm(iso) + '.' + iso.slice(0, 4);

const now = new Date();
const today = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;

const WEEKDAYS = ['Жексенбі', 'Дүйсенбі', 'Сейсенбі', 'Сәрсенбі', 'Бейсенбі', 'Жұма', 'Сенбі'];

/* Ойын күні жұмадан ауысқан апталарда (мереке, оқу жылының соңы) «жұма» деп жазылмайды. */
function quizOnFriday(week) {
  const day = week.days.find((d) => d.quiz);
  return !day || new Date(day.date + 'T12:00').getDay() === 5;
}

/* Бүгінгі апта; демалыс пен каникулда — келесі оқу аптасы. Күні жоқ резервтік апта есепке кірмейді. */
function currentWeek(weeks) {
  const dated = weeks.filter((w) => w.end);
  return dated.find((w) => w.end >= today) || dated[dated.length - 1];
}

function pick(list, name, fallback) {
  const n = Number(params.get(name));
  return list.find((item) => item.n === n) || fallback;
}

function gameLink(game, text, cls = 'link') {
  return `<a class="${cls}" href="${esc(game.href)}" target="_blank" rel="noopener">${esc(text)}</a>`;
}

const external = () => '';

function bar(stages) {
  const cols = stages.map((s) => s.minutes + 'fr').join(' ');
  return `<div class="bar" aria-hidden="true" style="grid-template-columns:${cols}">${'<span></span>'.repeat(stages.length)}</div>`;
}

/* ---------- ою-өрнек пен белгілер ---------- */

/* Қошқар мүйіз жолағы; id әр жолаққа бөлек, әйтпесе SVG pattern қайталанып қалады. */
function ornament(id) {
  return `<svg class="oyu" width="100%" height="36" aria-hidden="true">
    <defs><pattern id="${id}" width="64" height="36" patternUnits="userSpaceOnUse">
      <g fill="none" stroke="#E0A526" stroke-width="2" stroke-linecap="round">
        <path d="M32 31 C32 23 20 25 16 19 C12 13 18 7 24 10 C29 12 28 18 23 17"/>
        <path d="M32 31 C32 23 44 25 48 19 C52 13 46 7 40 10 C35 12 36 18 41 17"/>
      </g>
      <path d="M32 3 l3.5 3.5 -3.5 3.5 -3.5 -3.5z" fill="#E0A526"/>
    </pattern></defs>
    <rect width="100%" height="36" fill="url(#${id})"/>
  </svg>`;
}

/* Логотип құндылық атауы бойынша таңдалады. Реті — оқу жылы бойынша (қыркүйектен ақпанға дейін). */
const LOGOS = {
  'Еңбекқорлық және кәсіби біліктілік': 'v05',
  'Тәуелсіздік және отаншылдық': 'v01',
  'Әділдік және жауапкершілік': 'v03',
  'Бірлік және ынтымақ': 'v02',
  'Заң және тәртіп': 'v04',
  'Жасампаздық және жаңашылдық': 'v06',
};

function logo(value, size, alt = '') {
  return LOGOS[value] ? `<img src="assets/logo/${LOGOS[value]}.png" width="${size}" height="${size}" alt="${esc(alt)}">` : '';
}

/* ---------- Осы апта ---------- */

function dayCard(day, week) {
  const isToday = day.date === today;
  const cls = ['day', day.holiday ? 'off' : '', isToday ? 'today' : ''].join(' ').trim();
  let body = '';
  if (day.holiday) {
    const label = day.holiday === 'Оқу жылы басталмаған' ? 'Оқу күні емес' : 'Демалыс';
    body += `<div><p class="kicker teal">${label}</p><p>${esc(day.holiday)}</p></div>`;
  }
  if (day.lesson) {
    body += `<div><p class="kicker red">Сынып сағаты, 40 мин</p>
      <a class="link" href="kmzh.html?n=${week.n}">ҚМЖ №${week.n}: «${esc(week.lessonTitle)}»</a></div>`;
  }
  if (day.classGame) {
    body += `<div><p class="kicker">Қызықты қоңырау, 15 мин</p>
      <a class="link" href="#card-${esc(day.name)}" data-card="card-${esc(day.name)}">${esc(day.classGame)}</a></div>`;
  }
  if (day.quiz) {
    const game = week.games.friday;
    body += `<div><p class="kicker red">Викторина</p><p>${esc(game.title)}</p>
      <a class="btn navy" href="${esc(game.href)}" target="_blank" rel="noopener" aria-label="Ашу: ${esc(game.title)}">Ашу →</a></div>`;
  }
  return `<article class="${cls}">
    <div class="day-head"><h3 class="day-name">${esc(day.name)}</h3><span class="small">${ddmm(day.date)}</span></div>
    ${isToday ? '<span class="badge">Бүгін</span>' : ''}${body}
  </article>`;
}

/* ---------- күнделікті ойын карточкалары ---------- */

/* docx-та бөлімдер бір абзацта тұр: мәтін өзгермейді, тек көрсетуде жаңа жолдан басталады. */
const splitSections = (s) => s.replace(/ (?=(?:Не керек|Барысы|Қауіпсіздік \/ бағалау|Қорытынды \/ бағалау):)/g, '\n');

function dailySection(daily, week) {
  const off = new Set(week.days.filter((d) => d.holiday).map((d) => d.name));
  const cards = daily.cards.filter((c) => c.n === week.n && !off.has(c.day));
  const month = daily.months.find((m) => m.name === week.month);
  if (!cards.length || !month) return '';
  return `<section class="stack daily" style="gap:10px">
    <h2>Қызықты қоңырау, 15 мин</h2>
    ${cards.map((c) => `<details class="fold" id="card-${esc(c.day)}">
      <summary><span class="small">${esc(c.day)}</span><span class="strong">${esc(c.title)}</span><span class="small">${esc(c.place)}</span></summary>
      <p class="pre">${esc(splitSections(c.text))}</p>
    </details>`).join('')}
    <details class="fold">
      <summary><span class="strong">Ойын күнінің жоспары (15 мин) және жалпы ережелер</span></summary>
      <table class="mini">
        <thead><tr>${month.planHead.map((h) => `<th scope="col">${esc(h)}</th>`).join('')}</tr></thead>
        <tbody>${month.plan.map((row) => `<tr>${row.map((v) => `<td>${esc(v)}</td>`).join('')}</tr>`).join('')}</tbody>
      </table>
      <h3>Жалпы ережелер</h3>
      ${daily.commonRules.concat(month.rules).map((r) => `<p class="pre">${esc(r)}</p>`).join('')}
      ${month.note ? `<p class="small">${esc(month.note)}</p>` : ''}
    </details>
  </section>`;
}

/* Күн ұяшығындағы ойын атын басқанда сәйкес карточка ашылады. */
view.addEventListener('click', (e) => {
  const link = e.target.closest('[data-card]');
  const card = link && document.getElementById(link.dataset.card);
  if (card) card.open = true;
});

/* Алты құндылық: ай мен апта нөмірі weeks.json-дағы алғашқы кездесуінен алынады. */
function valuesSection(weeks, current) {
  const cards = Object.keys(LOGOS).map((value) => {
    const first = weeks.find((w) => w.value === value);
    if (!first) return '';
    const isNow = value === current.value;
    return `<a class="value${isNow ? ' now' : ''}" href="index.html?apta=${isNow ? current.n : first.n}">
      ${logo(value, 80)}
      ${isNow ? '<span class="badge">Осы апта</span>' : `<span class="kicker">${esc(first.month)}</span>`}
      <h3>${esc(value)}</h3>
    </a>`;
  }).join('');
  return `<section class="band no-print">
    <div class="wrap">
      <h2>Алты құндылық</h2>
      <p class="sub-lead">Оқу жылы бойы сынып сағатында талқыланатын бағыттар</p>
      <div class="value-grid">${cards}</div>
    </div>
  </section>`;
}

function renderWeek(weeks, kmzh, daily) {
  const current = currentWeek(weeks);
  const week = pick(weeks, 'apta', current);
  const lesson = kmzh[week.n - 1];
  week.lessonTitle = lesson.title;
  const { weekly, friday } = week.games;

  const schedule = week.days.length
    ? `<div class="week-grid">${week.days.map((d) => dayCard(d, week)).join('')}</div>`
    : `<div class="card note"><h3>Резерв апта</h3><p>${esc(lesson.dateNote)}</p>
       ${weekly ? gameLink(weekly, weekly.title) : ''}${gameLink(friday, friday.title)}</div>`;

  const weeklyStrip = weekly
    ? `<div class="strip">
        <div class="strip-text">${logo(week.value, 56)}<div><p class="kicker red">Апталық ойын</p><p class="strip-title">${esc(weekly.title)}</p></div></div>
        ${gameLink(weekly, 'Ойынды ашу →', 'btn primary')}
      </div>`
    : '';

  const relative = week.n === current.n ? '' : '<a class="link no-print" href="index.html">Осы аптаға оралу</a>';
  document.title = `${week.month}, ${week.week}-апта — Құндылықтар`;

  view.innerHTML = `
    <section class="hero">
      <div class="wrap hero-in">
        <div class="hero-text">
          <p class="hero-kicker">${esc(week.month)}, ${week.week}-апта${week.dates ? ' · ' + esc(week.dates) : ''}</p>
          <h1>${esc(week.value)}</h1>
          <p class="hero-quote">«${esc(week.quote)}»</p>
          <div class="actions">
            <a class="btn primary" href="kmzh.html?n=${week.n}">ҚМЖ №${week.n} ашу →</a>
            <button class="btn" type="button" id="print">Аптаны басып шығару</button>
          </div>
          ${relative}
          <div class="hero-cards">
            <div class="hero-card">
              <h2>Аптаның уәдесі</h2>
              <p>«Мен осы аптада <span class="fill">${esc(midSentence(week.promise))}</span> жауаптымын»</p>
              <p class="hint">Бұл тек бағыт. Оқушы уәдені өз сөзімен жазады.</p>
            </div>
            <div class="hero-card">
              <h2>Үйдегі сұрақ</h2>
              <p>${esc(week.question)}</p>
            </div>
          </div>
        </div>
        <div class="ring">
          <svg viewBox="0 0 280 280" aria-hidden="true">
            <g fill="none" stroke="#E0A526">
              <circle cx="140" cy="140" r="132" stroke-width="3"/>
              <circle cx="140" cy="140" r="118" stroke-width="3" stroke-dasharray="1 11" stroke-linecap="round"/>
              <circle cx="140" cy="140" r="104" stroke-width="1.5"/>
            </g>
            <circle cx="140" cy="140" r="96" fill="#F6F1E4"/>
          </svg>
          ${logo(week.value, 140, week.value + ' құндылығының белгісі')}
        </div>
      </div>
      ${ornament('oyu-top')}
    </section>
    <div class="wrap body">
      <section class="stack" style="gap:24px">
        <div class="sec-head"><h2>Апта кестесі</h2><p>Қызықты қоңырау — күн сайын 15 минут</p></div>
        ${schedule}
        ${weeklyStrip}
      </section>
      ${dailySection(daily, week)}
      <section class="card">
        <h2>Сынып сағатының барысы</h2>
        ${bar(lesson.stages)}
        <ol class="steps">${lesson.stages.map((s) => `<li><b>${esc(s.name.replace(/^\d\.\s*/, ''))}, ${s.minutes} мин.</b>${s.topic ? ' ' + esc(s.topic) : ''}</li>`).join('')}</ol>
      </section>
    </div>
    ${valuesSection(weeks, current)}`;
}

/* ---------- ҚМЖ ---------- */

function renderKmzh(weeks, kmzh) {
  const lesson = pick(kmzh, 'n', kmzh[currentWeek(weeks).n - 1]);
  const week = weeks[lesson.n - 1];
  const { weekly, friday } = week.games;
  document.title = `ҚМЖ №${lesson.n} — Құндылықтар`;

  const when = lesson.date
    ? `${WEEKDAYS[new Date(lesson.date + 'T12:00').getDay()]}, ${ddmmyyyy(lesson.date)}`
    : 'Күні белгіленбеген';

  const step = (n, text) => (n >= 1 && n <= kmzh.length ? `<a class="btn" href="kmzh.html?n=${n}">${text}</a>` : '');
  const options = kmzh.map((k) => `<option value="${k.n}"${k.n === lesson.n ? ' selected' : ''}>№${k.n}. ${esc(k.title)}</option>`).join('');

  view.innerHTML = `
    <div class="picker">
      <label class="small" for="lesson">Сынып сағаты</label>
      <select id="lesson">${options}</select>
      ${step(lesson.n - 1, 'Алдыңғы')}${step(lesson.n + 1, 'Келесі')}
    </div>
    <div class="head">
      <div class="head-text">
        <p class="lead">Сынып сағаты №${lesson.n}, ${esc(lower(week.month))}, ${week.week}-апта. ${when}, 40 минут</p>
        <h1>«${esc(lesson.title)}»</h1>
        ${lesson.topic.replace(/[«»]/g, '') !== lesson.title ? `<p>${esc(lesson.topic)}</p>` : ''}
        ${lesson.dateNote ? `<p class="small">${esc(lesson.dateNote)}</p>` : ''}
      </div>
      <div class="actions"><button class="btn primary" type="button" id="print">ҚМЖ-ны басып шығару</button></div>
    </div>
    <section class="facts${lesson.safety ? ' has-safety' : ''}">
      <div class="fact"><span class="small">Құндылық</span><span class="strong">${esc(lesson.value)}</span></div>
      <div class="fact"><span class="small">Апта дәйексөзі</span><span class="strong">«${esc(lesson.quote)}»</span></div>
      <div class="fact wide"><span class="small">Мақсаты</span><span>${esc(lesson.goal)}</span></div>
      ${lesson.safety ? `<div class="fact wide"><span class="small">Қауіпсіздік сабағы</span><span>${esc(lesson.safety)}</span></div>` : ''}
    </section>
    <section class="stack" style="gap:14px">
      <div class="table-head"><h2>Сабақтың барысы</h2>${bar(lesson.stages)}</div>
      <div class="table-wrap" tabindex="0" role="region" aria-label="Сабақ кезеңдерінің кестесі">
        <table>
          <thead><tr>
            <th scope="col" style="width:18%">Кезең</th>
            <th scope="col" style="width:34%">Мұғалімнің әрекеті</th>
            <th scope="col" style="width:20%">Оқушылардың әрекеті</th>
            <th scope="col" style="width:14%">Бағалау</th>
            <th scope="col" style="width:14%">Ресурстар</th>
          </tr></thead>
          <tbody>${lesson.stages.map((s) => `<tr>
            <th scope="row">${esc(s.name)}<span class="sub">${s.minutes} мин</span>${s.topic ? `<span class="sub">Тақырыбы: ${esc(s.topic)}</span>` : ''}</th>
            <td>${esc(s.teacher)}</td><td>${esc(s.students)}</td><td>${esc(s.assessment)}</td><td>${esc(s.resources)}</td>
          </tr>`).join('')}</tbody>
        </table>
      </div>
    </section>
    <section class="card no-print">
      <h2>Осы аптаның ойындары</h2>
      ${weekly ? gameLink(weekly, `Дүйсенбі–бейсенбі: ${weekly.title}`) : ''}
      ${gameLink(friday, `${quizOnFriday(week) ? 'Жұма викторинасы' : 'Ойын күні'}: ${friday.title}`)}
      <a class="link" href="index.html?apta=${week.n}">Апта кестесін ашу</a>
    </section>`;

  document.getElementById('lesson').addEventListener('change', (e) => {
    location.href = 'kmzh.html?n=' + e.target.value;
  });
}

/* ---------- 9 айдың жоспары ---------- */

function byMonth(weeks) {
  const months = [];
  for (const w of weeks) {
    if (!months.length || months[months.length - 1].name !== w.month) months.push({ name: w.month, value: w.value, weeks: [] });
    months[months.length - 1].weeks.push(w);
  }
  return months;
}

function renderPlan(weeks) {
  const current = currentWeek(weeks);
  const state = (w) => (w.n === current.n ? 'now' : w.n < current.n ? 'past' : '');

  view.innerHTML = `
    <div class="head">
      <div class="head-text">
        <p class="lead">2026–2027 оқу жылы, қыркүйектен мамырға дейін</p>
        <h1>9 ай, ${weeks.length} апта</h1>
      </div>
      <div class="legend">
        <span><i class="swatch past"></i>Өткен апта</span>
        <span><i class="swatch now"></i>Осы апта</span>
        <span><i class="swatch"></i>Алдағы апта</span>
      </div>
    </div>
    <div class="plan">${byMonth(weeks).map((m) => `
      <section class="month">
        <div class="month-name"><h2>${esc(m.name)}</h2><span class="small">${esc(m.value)}</span></div>
        <div class="month-weeks">${m.weeks.map((w) => `
          <a class="plan-week ${state(w)}" href="index.html?apta=${w.n}"${w.n === current.n ? ' aria-current="date"' : ''}>
            <span class="small">${w.week}-апта</span><span>«${esc(w.quote)}»</span>
          </a>`).join('')}
        </div>
      </section>`).join('')}
    </div>`;
}

/* ---------- Ойындар ---------- */

/* Ойынның толық сипаттамасы; табылмаған ойын бір жолмен қалады */
function fullText(detail) {
  if (!detail) return '';
  const text = detail.card ? splitSections(detail.text) : detail.text;
  return `<details class="more"><summary>Толық сипаттамасы</summary><div>${esc(text)}</div>${detail.safety ? `<p><strong>${esc(detail.safety)}</strong></p>` : ''}</details>`;
}

function collectionView(collection) {
  return `${collection.intro.map((p) => `<p>${esc(p)}</p>`).join('')}
    ${collection.groups.map((g) => `<details class="fold">
      <summary><span class="strong">${esc(g.name)}</span><span class="small">${esc(g.months.join(', '))}</span></summary>
      ${g.intro.map((p) => `<p class="pre">${esc(p)}</p>`).join('')}
      <div class="table-scroll"><table class="mini collection">
        <thead><tr>${g.head.map((h) => `<th scope="col">${esc(h)}</th>`).join('')}</tr></thead>
        <tbody>${g.rows.map((row) => `<tr>${row.map((v, i) => `<td>${esc(v)}${i === row.length - 1 ? fullText(collection.details[row[0]]) : ''}</td>`).join('')}</tr>`).join('')}</tbody>
      </table></div>
    </details>`).join('')}`;
}

/* Жұма викторинасы ретінде қолданылмайтын ойындар (data/extra-games.json) */
function extraView(groups) {
  return groups.map((g) => `<section class="game-month"><h2>${esc(g.name)}</h2>${g.desc ? `<p class="small">${esc(g.desc)}</p>` : ''}<ul class="games">${g.games.map((x) => `
    <li>
      ${x.week ? `<span class="when">${x.week}-апта</span>` : ''}
      <span class="game-title">${esc(x.title)}${x.desc ? `<br><span class="small">${esc(x.desc)}</span>` : ''}</span>
      <a class="btn" href="${esc(x.href)}" target="_blank" rel="noopener" aria-label="Ашу: ${esc(x.title)}">Ашу</a>
    </li>`).join('')}</ul></section>`).join('');
}

function renderGames(weeks, kmzh, collection, extraGames) {
  const current = currentWeek(weeks);
  const filters = [['all', 'Барлығы'], ['quiz', 'Жұма викториналары'], ['collection', 'Ойындар жинағы'], ['extra', 'Қосымша ойындар']];
  let selected = 'all';

  const row = (type, when, game, isNow) => ({ type, when, game, isNow });
  const months = byMonth(weeks).map((m) => {
    const rows = [];
    for (const w of m.weeks) {
      rows.push(row('quiz', `${w.week}-апта, ${quizOnFriday(w) ? 'жұма' : 'ойын күні'}`, w.games.friday, w.n === current.n));
    }
    return { name: m.name, rows };
  });

  view.innerHTML = `
    <div class="head-text">
      <p class="lead">Барлығы браузерде ашылады, орнатуды қажет етпейді</p>
      <h1>Ойындар мен викториналар</h1>
    </div>
    <div class="filters" role="group" aria-label="Ойын түрі">
      ${filters.map(([id, name]) => `<button type="button" data-filter="${id}">${name}</button>`).join('')}
    </div>
    <div id="list" class="stack" style="gap:24px"></div>`;

  const list = (rows) => `<ul class="games">${rows.map((r) => `
    <li class="${r.isNow ? 'now' : ''}">
      <span class="when">${esc(r.when)}</span>
      <span class="tag ${r.type}">${esc(r.game.kind)}</span>
      <span class="game-title">${esc(r.game.title)}</span>
      ${external(r.game)}
      <a class="btn" href="${esc(r.game.href)}" target="_blank" rel="noopener" aria-label="Ашу: ${esc(r.game.title)}">Ашу</a>
    </li>`).join('')}</ul>`;

  const monthsView = () => months.map((m) => {
    const rows = m.rows.filter((r) => selected === 'all' || r.type === selected);
    return rows.length ? `<section class="game-month"><h2>${esc(m.name)}</h2>${list(rows)}</section>` : '';
  }).join('');

  const draw = () => {
    for (const b of view.querySelectorAll('[data-filter]')) b.setAttribute('aria-pressed', String(b.dataset.filter === selected));
    document.getElementById('list').innerHTML = selected === 'collection' ? collectionView(collection)
      : selected === 'extra' ? extraView(extraGames) : monthsView();
  };

  view.querySelector('.filters').addEventListener('click', (e) => {
    const button = e.target.closest('[data-filter]');
    if (!button) return;
    selected = button.dataset.filter;
    draw();
  });
  draw();
}

/* ---------- футер (барлық бетке ортақ) ---------- */

document.body.insertAdjacentHTML('beforeend', `<footer class="foot">${ornament('oyu-bottom')}
  <div class="wrap foot-contact">
    <h2>Байланыс</h2>
    <a href="tel:+77789178080">Тел.: +7 778 917 80 80</a>
    <a href="mailto:bolatbajkas@gmail.com">Эл. пошта: bolatbajkas@gmail.com</a>
  </div>
  <div class="wrap foot-in"><span>Құндылықтар · 2026–2027 оқу жылы</span><span>Сынып сағаты мен «Қызықты қоңырау» жоспары</span><span>Автор: Болат Байкас</span></div>
</footer>`);

/* ---------- іске қосу ---------- */

async function load(name) {
  const response = await fetch('data/' + name);
  if (!response.ok) throw new Error(name + ': ' + response.status);
  return response.json();
}

/* Басып шығару әдепкіде жабық (style.css), қосқыш ашық болса ғана рұқсат (assets/config.js) */
if (window.CONFIG && window.CONFIG.allowPrint === true) document.body.classList.add('can-print');

/* «Құрал» беті дайын HTML: оған дерек жүктелмейді */
if (page !== 'kural') {
  const extra = { week: 'daily-games.json', games: 'games-collection.json' }[page];

  Promise.all([load('weeks.json'), load('kmzh.json'), extra ? load(extra) : null,
    page === 'games' ? load('extra-games.json') : null])
    .then(([weeks, kmzh, more, extraGames]) => {
      ({ week: renderWeek, kmzh: renderKmzh, plan: renderPlan, games: renderGames })[page](weeks, kmzh, more, extraGames);
      const print = document.getElementById('print');
      if (print) print.addEventListener('click', () => window.print());
    })
    .catch((error) => {
      console.error(error);
      view.innerHTML = '<section class="card note wrap"><h2>Деректер жүктелмеді</h2><p>Сайтты файл ретінде емес, веб-сервер арқылы ашыңыз.</p></section>';
    });
}
