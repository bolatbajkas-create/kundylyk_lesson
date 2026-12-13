'use strict';

const page = document.body.dataset.page;
const params = new URLSearchParams(location.search);
const view = document.getElementById('view');

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const lower = (s) => s.toLocaleLowerCase('kk');
/* Сөйлем ортасында тұрғандықтан бірінші әріп кішірейеді; «Отан» өзгермейді. */
const midSentence = (s) => (s.startsWith('Отан') ? s : lower(s.charAt(0)) + s.slice(1));
const pad = (n) => String(n).padStart(2, '0');
const ddmm = (iso) => iso.slice(8, 10) + '.' + iso.slice(5, 7);
const ddmmyyyy = (iso) => ddmm(iso) + '.' + iso.slice(0, 4);

const now = new Date();
const today = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;

const WEEKDAYS = ['Жексенбі', 'Дүйсенбі', 'Сейсенбі', 'Сәрсенбі', 'Бейсенбі', 'Жұма', 'Сенбі'];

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

/* ---------- Осы апта ---------- */

function dayCard(day, week) {
  const isToday = day.date === today;
  const cls = ['day', day.holiday ? 'off' : '', isToday ? 'today' : ''].join(' ').trim();
  let body = '';
  if (day.holiday) {
    body += `<p class="strong">${esc(day.holiday)}</p><p class="small">Оқу күні емес</p>`;
  }
  if (day.lesson) {
    body += `<div class="stack"><span class="small">Сынып сағаты, 40 мин</span>
      <a class="link" href="kmzh.html?n=${week.n}">ҚМЖ №${week.n}: «${esc(week.lessonTitle)}»</a></div>`;
  }
  if (day.weekly) {
    const game = week.games.weekly;
    body += `<div class="stack"><span class="small">Қызықты қоңырау, 15 мин</span>
      ${gameLink(game, game.title)}${external(game)}</div>`;
  }
  if (day.classGame) {
    body += `<div class="stack"><span class="small">Сынып ойыны, 15 мин</span>
      <a class="link" href="#card-${esc(day.name)}" data-card="card-${esc(day.name)}">${esc(day.classGame)}</a></div>`;
  }
  if (day.quiz) {
    const game = week.games.friday;
    body += `<div class="stack"><span class="small">HTML викторина</span>${gameLink(game, game.title)}${external(game)}</div>`;
  }
  return `<div class="${cls}">
    <div class="day-head"><span class="day-name">${esc(day.name)}</span><span class="small">${ddmm(day.date)}</span></div>
    ${body}${isToday ? '<span class="today-mark">Бүгін</span>' : ''}
  </div>`;
}

/* ---------- күнделікті ойын карточкалары ---------- */

/* docx-та бөлімдер бір абзацта тұр: мәтін өзгермейді, тек көрсетуде жаңа жолдан басталады. */
const splitSections = (s) => s.replace(/ (?=(?:Не керек|Барысы|Қауіпсіздік \/ бағалау|Қорытынды \/ бағалау):)/g, '\n');

function dailySection(daily, week) {
  const cards = daily.cards.filter((c) => c.n === week.n);
  const month = daily.months.find((m) => m.name === week.month);
  if (!cards.length || !month) return '';
  return `<section class="stack daily" style="gap:10px">
    <h2>Күнделікті ойындар, 15 мин</h2>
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

function renderWeek(weeks, kmzh, daily) {
  const current = currentWeek(weeks);
  const week = pick(weeks, 'apta', current);
  const lesson = kmzh[week.n - 1];
  week.lessonTitle = lesson.title;
  const { weekly, friday, monthly } = week.games;

  const schedule = week.days.length
    ? `<section class="week-grid" aria-label="Апта кестесі">${week.days.map((d) => dayCard(d, week)).join('')}</section>`
    : `<section class="card note"><h2>Резерв апта</h2><p>${esc(lesson.dateNote)}</p>
       ${weekly ? gameLink(weekly, weekly.title) : ''}${gameLink(friday, friday.title)}</section>`;

  const relative = week.n === current.n ? '' : '<a class="link no-print" href="index.html">Осы аптаға оралу</a>';
  document.title = `${week.month}, ${week.week}-апта — Құндылықтар`;

  view.innerHTML = `
    <section class="head">
      <div class="head-text">
        <p class="lead">${esc(week.month)}, ${week.week}-апта, ${esc(week.dates)}. Айдың құндылығы: ${esc(lower(week.value))}</p>
        <h1 class="quote-title">«${esc(week.quote)}»</h1>
        ${relative}
      </div>
      <div class="actions">
        <a class="btn primary" href="kmzh.html?n=${week.n}">ҚМЖ №${week.n} ашу</a>
        <button class="btn" type="button" id="print">Басып шығару</button>
      </div>
    </section>
    ${schedule}
    ${dailySection(daily, week)}
    <section class="two">
      <div class="card">
        <h2>Сынып сағатының барысы</h2>
        ${bar(lesson.stages)}
        <ol class="steps">${lesson.stages.map((s) => `<li><b>${esc(s.name.replace(/^\d\.\s*/, ''))}, ${s.minutes} мин.</b>${s.topic ? ' ' + esc(s.topic) : ''}</li>`).join('')}</ol>
      </div>
      <div class="card">
        <h2>Менің уәдем</h2>
        <p class="promise">«Мен осы аптада <span>${esc(midSentence(week.promise))}</span> жауаптымын»</p>
        <p class="small">Бұл тек бағыт. Оқушы уәдені өз сөзімен жазады.</p>
        <div class="divider stack">
          <span class="small">Үйде сұрауға болатын сұрақ</span>
          <span class="strong">${esc(week.question)}</span>
        </div>
        ${monthly ? `<div class="divider stack"><span class="small">Айдың ойыны</span>${gameLink(monthly, monthly.title)}</div>` : ''}
      </div>
    </section>`;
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
      <div class="actions"><button class="btn primary" type="button" id="print">Басып шығару</button></div>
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
      ${gameLink(friday, `Жұма викторинасы: ${friday.title}`)}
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

function collectionView(collection) {
  return `${collection.intro.map((p) => `<p>${esc(p)}</p>`).join('')}
    ${collection.groups.map((g) => `<details class="fold">
      <summary><span class="strong">${esc(g.name)}</span><span class="small">${esc(g.months.join(', '))}</span></summary>
      ${g.intro.map((p) => `<p class="pre">${esc(p)}</p>`).join('')}
      <div class="table-scroll"><table class="mini">
        <thead><tr>${g.head.map((h) => `<th scope="col">${esc(h)}</th>`).join('')}</tr></thead>
        <tbody>${g.rows.map((row) => `<tr>${row.map((v) => `<td>${esc(v)}</td>`).join('')}</tr>`).join('')}</tbody>
      </table></div>
    </details>`).join('')}`;
}

function renderGames(weeks, kmzh, collection) {
  const current = currentWeek(weeks);
  const filters = [['all', 'Барлығы'], ['weekly', 'Дс–Бс ойындары'], ['quiz', 'Жұма викториналары'], ['monthly', 'Айдың ойындары'], ['collection', 'Ойындар жинағы']];
  let selected = 'all';

  const row = (type, when, game, isNow) => ({ type, when, game, isNow });
  const months = byMonth(weeks).map((m) => {
    const rows = [];
    for (const w of m.weeks) {
      if (w.games.weekly) rows.push(row('weekly', `${w.week}-апта, Дс–Бс`, w.games.weekly, w.n === current.n));
      rows.push(row('quiz', `${w.week}-апта, жұма`, w.games.friday, w.n === current.n));
    }
    if (m.weeks[0].games.monthly) rows.push(row('monthly', 'Ай бойы', m.weeks[0].games.monthly, false));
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

  const draw = () => {
    for (const b of view.querySelectorAll('[data-filter]')) b.setAttribute('aria-pressed', String(b.dataset.filter === selected));
    document.getElementById('list').innerHTML = selected === 'collection' ? collectionView(collection) : months.map((m) => {
      const rows = m.rows.filter((r) => selected === 'all' || r.type === selected);
      if (!rows.length) return '';
      return `<section class="game-month"><h2>${esc(m.name)}</h2><ul class="games">${rows.map((r) => `
        <li class="${r.isNow ? 'now' : ''}">
          <span class="when">${esc(r.when)}</span>
          <span class="tag ${r.type}">${esc(r.game.kind)}</span>
          <span class="game-title">${esc(r.game.title)}</span>
          ${external(r.game)}
          <a class="btn" href="${esc(r.game.href)}" target="_blank" rel="noopener" aria-label="Ашу: ${esc(r.game.title)}">Ашу</a>
        </li>`).join('')}</ul></section>`;
    }).join('');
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

document.body.insertAdjacentHTML('beforeend', '<footer class="foot">Автор: Болат Байкас</footer>');

/* ---------- іске қосу ---------- */

async function load(name) {
  const response = await fetch('data/' + name);
  if (!response.ok) throw new Error(name + ': ' + response.status);
  return response.json();
}

const extra = { week: 'daily-games.json', games: 'games-collection.json' }[page];

Promise.all([load('weeks.json'), load('kmzh.json'), extra ? load(extra) : null])
  .then(([weeks, kmzh, more]) => {
    ({ week: renderWeek, kmzh: renderKmzh, plan: renderPlan, games: renderGames })[page](weeks, kmzh, more);
    const print = document.getElementById('print');
    if (print) print.addEventListener('click', () => window.print());
  })
  .catch((error) => {
    console.error(error);
    view.innerHTML = '<section class="card note"><h2>Деректер жүктелмеді</h2><p>Сайтты файл ретінде емес, веб-сервер арқылы ашыңыз.</p></section>';
  });
