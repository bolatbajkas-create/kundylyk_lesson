const STORAGE_KEY = 'tulpar_baigesi_extra_questions';

const QuestionStore = {
  load() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch (e) {}
    return JSON.parse(JSON.stringify(window.DEFAULT_QUESTIONS || []));
  },
  save(list) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
    } catch (e) {}
  },
  reset() {
    const def = JSON.parse(JSON.stringify(window.DEFAULT_QUESTIONS || []));
    this.save(def);
    return def;
  }
};

window.QuestionStore = QuestionStore;

window.initEditor = function() {
  const form = document.getElementById('question-form');
  const qInput = document.getElementById('ed-question');
  const opt0 = document.getElementById('ed-opt-0');
  const opt1 = document.getElementById('ed-opt-1');
  const opt2 = document.getElementById('ed-opt-2');
  const correctSel = document.getElementById('ed-correct');
  const editIndexEl = document.getElementById('ed-index');
  const submitBtn = document.getElementById('ed-submit-btn');
  const listEl = document.getElementById('question-list');
  const countEl = document.getElementById('ed-count');
  const exportBtn = document.getElementById('ed-export-btn');
  const importInput = document.getElementById('ed-import-input');
  const resetBtn = document.getElementById('ed-reset-btn');
  const backBtn = document.getElementById('ed-back-btn');

  let questions = QuestionStore.load();

  function renderList() {
    countEl.textContent = questions.length;
    listEl.innerHTML = '';
    questions.forEach((item, idx) => {
      const div = document.createElement('div');
      div.className = 'q-item';
      const optsHtml = item.options
        .map((o, oi) => `<span class="${oi === item.correct ? 'ok' : ''}">${oi + 1}) ${escapeHtml(o)}${oi === item.correct ? ' ✓' : ''}</span>`)
        .join(' &nbsp;|&nbsp; ');
      div.innerHTML = `
        <div class="q-item-info">
          <strong>${idx + 1}. ${escapeHtml(item.q)}</strong>
          <div class="q-item-opts">${optsHtml}</div>
        </div>
        <div class="q-item-actions">
          <button class="btn-small" data-edit="${idx}" type="button">Өзгерту</button>
          <button class="btn-small danger" data-del="${idx}" type="button">Өшіру</button>
        </div>
      `;
      listEl.appendChild(div);
    });

    listEl.querySelectorAll('[data-edit]').forEach(btn => {
      btn.addEventListener('click', () => {
        const i = Number(btn.dataset.edit);
        const it = questions[i];
        qInput.value = it.q;
        opt0.value = it.options[0] || '';
        opt1.value = it.options[1] || '';
        opt2.value = it.options[2] || '';
        correctSel.value = String(it.correct);
        editIndexEl.value = String(i);
        submitBtn.textContent = 'Өзгерісті сақтау';
        qInput.focus();
      });
    });

    listEl.querySelectorAll('[data-del]').forEach(btn => {
      btn.addEventListener('click', () => {
        const i = Number(btn.dataset.del);
        if (questions.length <= 1) {
          alert('Ойында кемінде 1 сұрақ болуы керек!');
          return;
        }
        questions.splice(i, 1);
        QuestionStore.save(questions);
        renderList();
      });
    });
  }

  function escapeHtml(str) {
    return String(str).replace(/[&<>"']/g, s => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    })[s]);
  }

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const q = qInput.value.trim();
    const o0 = opt0.value.trim();
    const o1 = opt1.value.trim();
    const o2 = opt2.value.trim();
    const correct = Number(correctSel.value);
    if (!q || !o0 || !o1 || !o2) return;

    const entry = { q, options: [o0, o1, o2], correct };
    const idx = Number(editIndexEl.value);
    if (idx >= 0 && idx < questions.length) {
      questions[idx] = entry;
      editIndexEl.value = '-1';
      submitBtn.textContent = '+ Сұрақ қосу';
    } else {
      questions.push(entry);
    }
    QuestionStore.save(questions);
    form.reset();
    renderList();
  });

  exportBtn.addEventListener('click', () => {
    const blob = new Blob([JSON.stringify(questions, null, 2)], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'suraqtar.json';
    a.click();
    URL.revokeObjectURL(url);
  });

  importInput.addEventListener('change', (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const data = JSON.parse(reader.result);
        if (!Array.isArray(data) || !data.length || !data[0].q || !Array.isArray(data[0].options)) {
          alert('JSON файл форматы қате!');
          return;
        }
        questions = data;
        QuestionStore.save(questions);
        renderList();
        alert('Сұрақтар сәтті жүктелді!');
      } catch (err) {
        alert('Файлды оқу мүмкін болмады!');
      }
    };
    reader.readAsText(file, 'utf-8');
    importInput.value = '';
  });

  resetBtn.addEventListener('click', () => {
    if (confirm('Барлық сұрақтарды бастапқы 10 тест сұрағына қайтару керек пе?')) {
      questions = QuestionStore.reset();
      renderList();
    }
  });

  backBtn.addEventListener('click', () => {
    window.showScreen('menu-screen');
  });

  renderList();
};
