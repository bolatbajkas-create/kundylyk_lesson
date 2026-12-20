/* ==================== ДЫБЫС ГЕНЕРАТОРЫ (100% ОФЛАЙН WEB AUDIO API) ==================== */
class SoundEngine {
  constructor() {
    this.enabled = true;
    this.ctx = null;
  }

  init() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) this.ctx = new AudioCtx();
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  toggle() {
    this.enabled = !this.enabled;
    return this.enabled;
  }

  playTone(freq, type, duration, delay = 0, vol = 0.22) {
    if (!this.enabled) return;
    this.init();
    if (!this.ctx) return;

    const now = this.ctx.currentTime + delay;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);

    gain.gain.setValueAtTime(vol, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + duration);
  }

  playStartWhistle() {
    this.playTone(880, 'sine', 0.14, 0, 0.25);
    this.playTone(1175, 'sine', 0.35, 0.16, 0.28);
  }

  playCorrect() {
    this.playTone(523.25, 'triangle', 0.14, 0, 0.25);
    this.playTone(659.25, 'triangle', 0.14, 0.11, 0.25);
    this.playTone(783.99, 'triangle', 0.26, 0.22, 0.28);
  }

  playGallop() {
    for (let i = 0; i < 4; i++) {
      this.playTone(135 - i * 8, 'sine', 0.08, i * 0.13, 0.22);
      this.playTone(180, 'triangle', 0.05, i * 0.13 + 0.05, 0.14);
    }
  }

  playWrong() {
    this.playTone(220, 'sawtooth', 0.2, 0, 0.2);
    this.playTone(175, 'sawtooth', 0.3, 0.18, 0.2);
  }

  playVictory() {
    const notes = [523.25, 659.25, 783.99, 1046.5, 783.99, 1046.5];
    const times = [0, 0.14, 0.28, 0.42, 0.62, 0.78];
    notes.forEach((n, idx) => {
      this.playTone(n, 'triangle', 0.28, times[idx], 0.3);
    });
  }
}

const sfx = new SoundEngine();

/* ==================== ӘДЕПКІ СҰРАҚТАР БАЗАСЫ ==================== */
const DEFAULT_DATA = {
  subject: "Еңбек пен кәсіп",
  questions: [
    {
      q: "Жаңа жұмысты бастар алдында ұқыпты адам алдымен не істейді?",
      options: ["Керек құралдарын дайындап, ретін жоспарлайды", "Ойланбай бірден кірісіп, кейін іздеп жүреді", "Біреу бәрін дайындап бергенше отырады", "Жұмыстың соңғы бөлігінен бастай салады"],
      correct: 0
    },
    {
      q: "Гүл суару — сенің міндетің, бірақ қызықты көрсетілім басталайын деп тұр. Не істейсің?",
      options: ["Көрсетілім біткен соң есіме түссе суарамын", "Ініме тапсыра салып, өзім мүлде ұмытып кетемін", "Алдымен гүлді суарып, сосын барып қараймын", "«Бір күн суармаса ештеңе етпейді» деймін"],
      correct: 2
    },
    {
      q: "Қолдан бұйым жасап отырсың, бір бөлігі үш рет шықпады. Еңбекқор оқушы не істейді?",
      options: ["Бұйымды лақтырып тастап, басқа іске ауысып кетеді", "Қатесін тауып, басқа тәсілмен қайта жасайды", "Үлкендерге түгел жасатып, өзімдікі дейді", "Шықпаған бөлігін жасырып, солай тапсырады"],
      correct: 1
    },
    {
      q: "Кәсіби біліктілік дегенді қалай түсінесің?",
      options: ["Жұмыс орнындағы ең жоғары лауазымға ие болу", "Бір жұмыс орнында ұзақ жылдар бойы отыра беру", "Кез келген жұмысты сапасына қарамай, тез бітіре салу", "Жұмысты сапалы орындауға керек білім мен дағды"],
      correct: 3
    },
    {
      q: "Болашақта аспаз болғың келеді. Бүгін неден бастаған дұрыс?",
      options: ["Мектеп бітіргенше ештеңе істемей күте тұрамын", "Аспаздар жайлы бейнелерді ғана тамашалай беремін", "Мамандықты зерттеп, қарапайым тағам үйренемін", "Диплом алғанша ас үйдегі іске араласпаймын"],
      correct: 2
    },
    {
      q: "Қайшы мен желімді пайдаланып болдың. Еңбек мәдениеті бар оқушы не істейді?",
      options: ["Құралдарды орнына жинап, үстелін тазалайды", "Бәрін үстелде шашып қалдырып кетеді", "Қоқысты көрші партаға ысырып қояды", "Кезекші жинайды деп күтпей шығып кетеді"],
      correct: 0
    },
    {
      q: "Қайсысы еңбектің сапалы орындалғанын көрсетеді?",
      options: ["Бәрінен бұрын, бірақ асығыс, шала тапсырылған жұмыс", "Өзгеден көшіріп, әдемі безендірілген жұмыс", "Қызу басталып, жартысында қалдырылған жұмыс", "Соңына дейін ұқыпты жасап, өзің тексерген жұмыс"],
      correct: 3
    },
    {
      q: "«Бір ісімді кейінге қалдырмаймын» деген уәдеңнің орындалуын қалай тексересің?",
      options: ["Апта соңында «орындадым» деп айта саламын", "Күн сайын істі жазып, орындалғанын белгілеймін", "Ешқандай белгі қоймай, есте сақтаймын дей саламын", "Досымнан мен үшін белгі қоюын сұраймын"],
      correct: 1
    },
    {
      q: "Атаң бақшада жұмыс істеп жатыр, сен бос отырсың. Не істейсің?",
      options: ["Шақырғанша байқамаған болып отырамын", "Қолымнан не келетінін сұрап, көмектесемін", "Телефонға түсіріп алып, кетіп қаламын", "«Бұл менің жұмысым емес» деп отыра беремін"],
      correct: 1
    },
    {
      q: "Мамандық таңдағанда неге сүйенген дұрыс?",
      options: ["Тек жақын досыңның қандай мамандық таңдағанына", "Жарнамадан көрген бір ғана әдемі суретке", "Ойланбай, кездейсоқ шыққан бірінші нұсқаға", "Өз қабілетіне, қызығуына және нақты ақпаратқа"],
      correct: 3
    },
    {
      q: "Өз ісіңнің шебері болу үшін ең маңыздысы не?",
      options: ["Тұрақты жаттығып, жаңаны үйренуді тоқтатпау", "Бір рет үйренгенін жеткілікті деп санау", "Қиын тапсырма кездессе, одан бас тарта беру", "Еңбектенбей, тек туа біткен дарынға сену"],
      correct: 0
    },
    {
      q: "Мектеп еденін жаңа ғана жуып қойыпты. Еңбекке құрмет қалай көрінеді?",
      options: ["«Бәрібір қайта жуады» деп баса беремін", "Қоқысты еденге тастап кетемін", "Таза жерді ластамай, еңбегіне алғыс айтамын", "Досыммен сол жерде жарысып жүгіремін"],
      correct: 2
    },
    {
      q: "Сыныптасың бір адал кәсіпті «беделсіз» деп күлді. Не дейсің?",
      options: ["Иә, ондай жұмыс істеу ұят нәрсе", "Маған бәрібір, күле берсең болады", "Тек жалақысы көп жұмыс қана құрметті", "Кез келген адал еңбек құрметке лайық"],
      correct: 3
    },
    {
      q: "Конституция бойынша кәсіп таңдау туралы қайсысы дұрыс?",
      options: ["Әр адам қызмет пен кәсіп түрін еркін таңдауға құқылы", "Әр адамның қандай кәсіппен айналысатынын мемлекет тағайындайды", "Адамға тек ата-анасы таңдаған кәсіпті иеленуге рұқсат етіледі", "Кәсіп пен қызмет түрін тек отыз жасқа толғанда таңдауға болады"],
      correct: 0
    },
    {
      q: "Конституция бойынша еңбек жағдайлары қандай талаптарға сай болуына құқық кепілдік етіледі?",
      options: ["Сән-салтанат пен безендіру талаптарына", "Жылдамдық пен жарыс талаптарына", "Қауіпсіздік пен гигиена талаптарына", "Жарнама мен танымалдық талаптарына"],
      correct: 2
    },
    {
      q: "Конституция бойынша мемлекет қызметінің қағидаттарында қай құндылықты бекіту аталған?",
      options: ["Оңай олжа табу", "Еңбексүйгіштік", "Кездейсоқ сәттілік", "Жеке бастың пайдасы"],
      correct: 1
    },
    {
      q: "Еңбек кодексі бойынша 14 жасқа толған оқушымен еңбек шарты қандай жұмысқа жасалуы мүмкін?",
      options: ["Сабақ уақытында орындалатын кез келген түрдегі жұмысқа", "Мектепті уақытша тастап, күні бойы толық істейтін жұмысқа", "Оқудан бос уақытта, денсаулық пен оқуға зиянсыз жұмысқа", "Денсаулыққа қауіпті болса да, ақысы жоғары төленетін жұмысқа"],
      correct: 2
    },
    {
      q: "Еңбек кодексі бойынша қайсысы жұмыскердің міндетіне жатады?",
      options: ["Демалыс алмай жұмыс істеу", "Басшының үй шаруасын тындыру", "Өзгенің жалақысын төлеу", "Еңбек тәртібін сақтау"],
      correct: 3
    },
    {
      q: "«Білім туралы» Заң бойынша білім алушы нені меңгеруге міндетті?",
      options: ["Тек емтиханда шығатын сұрақтардың дайын жауаптарын ғана", "Білім, шеберлік, практикалық дағдылар мен біліктілікті", "Тек өзіне ұнайтын бір ғана пәннің тақырыптары мен ережелерін", "Тек компьютерлік ойындарды ойнаудың түрлі әдіс-тәсілдерін"],
      correct: 1
    },
    {
      q: "«Білім туралы» Заң бойынша кәсіптік бағдар оқушыға неде көмектеседі?",
      options: ["Мамандық пен оқу орнын еркін әрі саналы таңдауда", "Сабақтан заңды түрде босап, бос жүру жолдарын табуда", "Емтихан тапсырмай-ақ кез келген оқу орнына түсуде", "Мектепте оқып жүріп-ақ толық жалақы алып тұруда"],
      correct: 0
    },
    {
      q: "Үй тапсырмасына отырдың, достарың аулаға шақырады. Еңбек мәдениетіне сай қадам қайсы?",
      options: ["Біраз ойнап келіп, кешке қарай орындаймын", "Алдымен тапсырманы бітіріп, сосын шығамын", "Жартысын жасап, қалғанын таңертең аяқтаймын", "Досымнан көшіріп алып, тезірек құтыламын"],
      correct: 1
    },
    {
      q: "Жұмысты бастар алдында жұмыс орның қандай болғаны жөн?",
      options: ["Бәрі үстелде үйіліп жатса да бола береді", "Біреу жинап бергенше сол қалпында тұрғаны", "Таза болып, керек құралдары қол астында тұрғаны", "Артық заттарға толы болса да жарай береді"],
      correct: 2
    },
    {
      q: "Командалық жұмыста бір мүше артта қалды. Не істейсің?",
      options: ["Қалай көмектесерімді сұрап, жұмысты бөлісемін", "Оның бөлігін де ештеңе демей өзім істеп беремін", "Оны командадан шығаруды мұғалімнен сұраймын", "Өз бөлігімді бітіріп, оның ісіне араласпаймын"],
      correct: 0
    },
    {
      q: "Бір мамандық туралы көбірек білгің келсе, ең пайдалы қадам қайсы?",
      options: ["Өзгелердің пікіріне сүйеніп, бірден шешім аламын", "Жұмысы сыртынан сәнді көрінгенін таңдай саламын", "Уақыты келгенде өзі анықталады деп күте тұрамын", "Сол маман иесімен сөйлесіп, жұмысын көремін"],
      correct: 3
    },
    {
      q: "Плакат жасап жатырсың, бір жерінде қате кетті. Не істейсің?",
      options: ["Қатені байқатпай жасырып, солай өткізіп жіберемін", "Қатені түзетіп, қажет болса қайта жасаймын", "«Ұсақ нәрсе ғой» деп, сол күйінде қалдырамын", "Плакатты тастап, басқа тапсырмаға ауысамын"],
      correct: 1
    },
    {
      q: "Адал еңбектің белгісі қайсы?",
      options: ["Жұмысты өзгеге жасатып, өз атыңнан тапсыру", "Көрінбейтін жерін қалай болса солай жасау", "Өзің орындап, шыққан нәтижесіне өзің жауап беру", "Тек бағаланатын кезде ғана бар күшіңді салу"],
      correct: 2
    },
    {
      q: "Қоқыс жинау акциясына баруға уәде бердің, бірақ бүгін бармағың келеді. Жауапты оқушы не істейді?",
      options: ["Уәдесінде тұрып, акцияға бәрібір барады", "Телефонын өшіріп, үйінде отыра береді", "«Ауырып қалдым» деген сылтау айтады", "Орнына басқа біреу барар деп қалып қояды"],
      correct: 0
    },
    {
      q: "Уақытты дұрыс бөлу еңбекте не береді?",
      options: ["Бар жұмысты соңғы сәтке қалдыруға мүмкіндік береді", "Сапаға қарамай, тек жылдам бітіруге үйретеді", "Істі уақытында әрі сапалы аяқтауға көмектеседі", "Өз міндетіңді өзгелерге артуға жол ашып береді"],
      correct: 2
    },
    {
      q: "Құрал-сайманмен жұмыс істегенде қайсысы дұрыс?",
      options: ["Қолға түскенін кез келген іске қолдана беру", "Істеп болған жерде қалдыра салып кету", "Өзгелер алмасын деп, өзіңде жасырып ұстау", "Мақсатына сай ұқыпты ұстап, орнына қою"],
      correct: 3
    },
    {
      q: "Жұмыстағы қауіпсіздік ережесін сақтау нені білдіреді?",
      options: ["Өзіңнің де, өзгенің де денсаулығын қорғауды", "Жұмыстың қарқынын әдейі бәсеңдетіп отыра беруді", "Оны тек үлкендер мен мамандар сақтайтынын", "Мұғалім қарап тұрған кезде ғана орындауды"],
      correct: 0
    },
    {
      q: "Мұғалім ауыр қорапты көтеріп келеді. Не істейсің?",
      options: ["Байқамаған болып, өз ісіммен кете беремін", "Біреу көмектессе ғана, мен де қосыламын", "Көмектесуді ұсынып, қорапты бірге көтеремін", "Басқаларды шақырып, өзім қарап тұрамын"],
      correct: 2
    },
    {
      q: "«Еңбек етсең емерсің» мақалы нені білдіреді?",
      options: ["Қанша еңбек етсең де, одан пайда шықпай қалады", "Адал еңбек нәтиже мен тіршілік көзін береді", "Жұмыс істемей-ақ қалағаныңның бәрін алуға болады", "Еңбек ету тек үлкендерге ғана қатысты іс саналады"],
      correct: 1
    },
    {
      q: "Жаңа дағды (мысалы, тігу) үйренгің келеді, бірінші рет келмеді. Не істейсің?",
      options: ["Бұл маған лайық емес деп, бірден бас тартамын", "Біреуден жасатып алып, өзім тіктім деймін", "Қатесін талдап, жаттығуды жалғастырамын", "Тігуді қойып, оңайырақ іске ауысып кетемін"],
      correct: 2
    },
    {
      q: "Ата-анаң жұмыстан шаршап келді. Үй еңбегіне қатысу қалай көрінеді?",
      options: ["«Үлкен болғанда көмектесемін» деп айтамын", "Қолымнан келген жұмысты өзім бастап істей беремін", "Бөлмеме кіріп, телефон ойнап отырамын", "Біреу істеп қояды деп күтіп отырамын"],
      correct: 1
    },
    {
      q: "Қайсысы әр кәсіпке құрмет көрсетеді?",
      options: ["Тек «беделді» саналатын кәсіптерді ғана мақтау", "Қарапайым кәсіп иелерін менсінбей, күле қарау", "Адамды мамандығының атына қарай бағалап отыру", "Аспаз, жүргізуші, мұғалім еңбегін тең бағалау"],
      correct: 3
    },
    {
      q: "Жұмыс біткен соң не істеген дұрыс?",
      options: ["Нәтижені тексеріп, жұмыс орнын жинап қою", "Құралдарды келесі жолға үстелде қалдыру", "Басқа біреу жинайды деп, шығып кете беру", "Тек нәтижені көрсетіп, орнын кейінге қалдыру"],
      correct: 0
    }
  ]
};

const STORAGE_KEY = "at_zharys_extra";

const HORSE_PRESETS = [
  { id: "red", defaultName: "Қызыл тұлпар", color: "#dc2626", img: "assets/images/horse_red.png" },
  { id: "blue", defaultName: "Көк тұлпар", color: "#2563eb", img: "assets/images/horse_blue.png" },
  { id: "green", defaultName: "Жасыл тұлпар", color: "#16a34a", img: "assets/images/horse_green.png" },
  { id: "yellow", defaultName: "Сары тұлпар", color: "#d97706", img: "assets/images/horse_yellow.png" }
];

/* ==================== ҚОСЫМША КҮЙІ (STATE) ==================== */
let quizData = loadQuizData();
let settings = {
  mode: "teams", // 'teams' | 'ai'
  racerCount: 3,
  targetSteps: 5,
  timerSec: 20,
  names: HORSE_PRESETS.map(h => h.defaultName)
};

let gameState = {
  racers: [],
  currentTurn: 0,
  questionPool: [],
  currentQuestion: null,
  questionNumber: 1,
  locked: false,
  timerInterval: null,
  timeLeft: 0
};

/* ==================== САҚТАУ ЖӘНЕ ЖҮКТЕУ ==================== */
function loadQuizData() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && Array.isArray(parsed.questions) && parsed.questions.length > 0) {
        return parsed;
      }
    }
  } catch (e) {
    console.warn("Storage оқу қатесі:", e);
  }
  return JSON.parse(JSON.stringify(DEFAULT_DATA));
}

function saveQuizData() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(quizData));
  updateMenuQuizInfo();
}

function updateMenuQuizInfo() {
  document.getElementById("menu-subject-display").textContent = `Пән: ${quizData.subject}`;
  document.getElementById("question-count-badge").textContent = quizData.questions.length;
}

/* ==================== БАСТЫ МӘЗІР БАПТАУЛАРЫ ==================== */
function renderRacerInputs() {
  const container = document.getElementById("racers-inputs");
  container.innerHTML = "";

  HORSE_PRESETS.forEach((horse, idx) => {
    const active = idx < settings.racerCount;
    const isBot = settings.mode === "ai" && idx > 0;
    const card = document.createElement("div");
    card.className = `racer-card ${active ? "" : "disabled"}`;
    card.style.borderColor = active ? horse.color : "#cbd5e1";

    const roleText = isBot ? "🤖 Компьютер (Бот)" : `👤 ${idx + 1}-ойыншы / топ`;
    const val = isBot ? `${horse.defaultName} (Бот)` : settings.names[idx];

    card.innerHTML = `
      <img src="${horse.img}" alt="${horse.defaultName}" />
      <input type="text" data-idx="${idx}" value="${escapeHtml(val)}" ${isBot ? "readonly" : ""} maxlength="20" />
      <span class="racer-role-tag" style="color:${horse.color}">${roleText}</span>
    `;

    const input = card.querySelector("input");
    if (!isBot) {
      input.addEventListener("input", (e) => {
        settings.names[idx] = e.target.value.trim() || horse.defaultName;
      });
    }
    container.appendChild(card);
  });
}

function setupMenuListeners() {
  document.querySelectorAll("#mode-selector .seg-btn").forEach(btn => {
    btn.addEventListener("click", () => {
      document.querySelectorAll("#mode-selector .seg-btn").forEach(b => b.classList.remove("active"));
      btn.classList.add("active");
      settings.mode = btn.dataset.mode;
      renderRacerInputs();
    });
  });

  document.querySelectorAll("#count-selector .seg-btn").forEach(btn => {
    btn.addEventListener("click", () => {
      document.querySelectorAll("#count-selector .seg-btn").forEach(b => b.classList.remove("active"));
      btn.classList.add("active");
      settings.racerCount = Number(btn.dataset.count);
      renderRacerInputs();
    });
  });

  document.querySelectorAll("#steps-selector .seg-btn").forEach(btn => {
    btn.addEventListener("click", () => {
      document.querySelectorAll("#steps-selector .seg-btn").forEach(b => b.classList.remove("active"));
      btn.classList.add("active");
      settings.targetSteps = Number(btn.dataset.steps);
    });
  });

  document.querySelectorAll("#timer-selector .seg-btn").forEach(btn => {
    btn.addEventListener("click", () => {
      document.querySelectorAll("#timer-selector .seg-btn").forEach(b => b.classList.remove("active"));
      btn.classList.add("active");
      settings.timerSec = Number(btn.dataset.timer);
    });
  });

  document.getElementById("btn-sound").addEventListener("click", (e) => {
    const on = sfx.toggle();
    e.currentTarget.textContent = on ? "🔊" : "🔇";
  });

  document.getElementById("btn-start-game").addEventListener("click", startGame);
  document.getElementById("btn-open-editor").addEventListener("click", openEditor);
  document.getElementById("btn-open-rules").addEventListener("click", () => {
    document.getElementById("modal-rules").classList.remove("hidden");
  });
  document.getElementById("btn-close-rules").addEventListener("click", () => {
    document.getElementById("modal-rules").classList.add("hidden");
  });
}

/* ==================== ОЙЫН БАРЫСЫ ==================== */
function showScreen(id) {
  document.querySelectorAll(".screen").forEach(s => s.classList.remove("active"));
  document.getElementById(id).classList.add("active");
}

function shuffleArray(arr) {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function startGame() {
  if (!quizData.questions || quizData.questions.length === 0) {
    alert("Сұрақтар базасы бос! Алдымен Мұғалім редакторынан сұрақ қосыңыз.");
    openEditor();
    return;
  }

  sfx.playStartWhistle();
  document.getElementById("modal-victory").classList.add("hidden");
  stopConfetti();

  gameState.racers = [];
  for (let i = 0; i < settings.racerCount; i++) {
    const preset = HORSE_PRESETS[i];
    const isBot = settings.mode === "ai" && i > 0;
    const baseName = settings.names[i] || preset.defaultName;
    gameState.racers.push({
      index: i,
      name: isBot ? `${preset.defaultName} (Бот)` : baseName,
      color: preset.color,
      img: preset.img,
      isBot,
      steps: 0,
      correctCount: 0,
      attempts: 0
    });
  }

  gameState.currentTurn = 0;
  gameState.questionPool = shuffleArray(quizData.questions);
  gameState.questionNumber = 1;
  gameState.locked = false;

  document.getElementById("hud-subject").textContent = quizData.subject;
  renderTracks();
  showScreen("screen-game");
  nextQuestion();
}

function renderTracks() {
  const container = document.getElementById("tracks-container");
  container.innerHTML = "";

  // Қара жол бойымен 4 жолақтың биіктік координаталары (артқы жолақтан алдыңғы жолаққа)
  const bottomPositions = {
    2: ["23%", "7%"],
    3: ["25%", "15%", "5%"],
    4: ["26%", "19%", "12%", "4%"]
  };
  const lanesBottom = bottomPositions[settings.racerCount];

  gameState.racers.forEach((racer, idx) => {
    const lane = document.createElement("div");
    lane.className = "horse-lane";
    lane.id = `horse-lane-${idx}`;
    lane.style.bottom = lanesBottom[idx];
    lane.style.zIndex = 10 + idx;
    lane.style.left = "2%";

    lane.innerHTML = `
      <div class="horse-label" style="border-color:${racer.color}">
        ${escapeHtml(racer.name)} (<span id="step-badge-${idx}">0</span>/${settings.targetSteps})
      </div>
      <div class="horse-sprite-wrap">
        <img src="assets/images/dust.png" alt="" class="dust-effect" />
        <img src="${racer.img}" alt="${escapeHtml(racer.name)}" class="horse-img" />
      </div>
    `;
    container.appendChild(lane);
  });
}

function updateHorsePosition(racerIdx) {
  const racer = gameState.racers[racerIdx];
  const lane = document.getElementById(`horse-lane-${racerIdx}`);
  const badge = document.getElementById(`step-badge-${racerIdx}`);

  if (badge) badge.textContent = racer.steps;
  if (!lane) return;

  // 2% старттан 79% мәре сызығына дейін жылжу
  const progress = Math.min(racer.steps / settings.targetSteps, 1);
  const leftPercent = 2 + progress * 77;

  lane.classList.add("galloping");
  lane.style.left = `${leftPercent}%`;

  setTimeout(() => {
    lane.classList.remove("galloping");
  }, 900);
}

function nextQuestion() {
  clearTimer();
  gameState.locked = false;

  if (gameState.questionPool.length === 0) {
    gameState.questionPool = shuffleArray(quizData.questions);
    // Алдыңғы сұрақ бірден қайталанбасын (pop() соңынан алады)
    const pool = gameState.questionPool;
    const last = pool.length - 1;
    if (last > 0 && pool[last] === gameState.currentQuestion) {
      [pool[0], pool[last]] = [pool[last], pool[0]];
    }
  }

  const qObj = gameState.questionPool.pop();
  gameState.currentQuestion = qObj;

  const activeRacer = gameState.racers[gameState.currentTurn];
  const turnBadge = document.getElementById("turn-indicator");
  const qTurnTag = document.getElementById("q-turn-tag");
  const feedbackEl = document.getElementById("q-feedback-msg");

  turnBadge.textContent = `Кезек: ${activeRacer.name}`;
  turnBadge.style.background = activeRacer.color;

  qTurnTag.textContent = `${activeRacer.name} жауап береді`;
  qTurnTag.style.background = activeRacer.color;

  feedbackEl.textContent = "";
  document.getElementById("hud-q-num").textContent = gameState.questionNumber;
  document.getElementById("question-text").textContent = qObj.q;

  const grid = document.getElementById("options-grid");
  grid.innerHTML = "";
  const letters = ["A", "B", "C", "D"];

  qObj.options.forEach((optText, i) => {
    const btn = document.createElement("button");
    btn.className = "option-btn";
    btn.dataset.optIdx = i;
    btn.innerHTML = `
      <span class="opt-badge">${letters[i]}</span>
      <span>${escapeHtml(optText)}</span>
    `;
    if (!activeRacer.isBot) {
      btn.addEventListener("click", () => handleAnswer(i));
    } else {
      btn.disabled = true;
    }
    grid.appendChild(btn);
  });

  if (activeRacer.isBot) {
    feedbackEl.textContent = "🤖 Бот ойлануда...";
    feedbackEl.style.color = "#475569";
    setTimeout(() => {
      if (gameState.locked) return;
      // Бот 65% ықтималдықпен дұрыс жауап береді
      const botCorrect = Math.random() < 0.65;
      let chosen = qObj.correct;
      if (!botCorrect) {
        const wrongIndices = [0, 1, 2, 3].filter(x => x !== qObj.correct);
        chosen = wrongIndices[Math.floor(Math.random() * wrongIndices.length)];
      }
      handleAnswer(chosen);
    }, 1400);
  } else if (settings.timerSec > 0) {
    startTimer(settings.timerSec);
  }
}

function startTimer(seconds) {
  const timerBox = document.getElementById("timer-box");
  const timerText = document.getElementById("timer-text");
  const barWrap = document.getElementById("timer-progress-wrap");
  const bar = document.getElementById("timer-progress-bar");

  timerBox.classList.remove("hidden");
  barWrap.classList.remove("hidden");

  gameState.timeLeft = seconds;
  timerText.textContent = seconds;
  bar.style.width = "100%";

  gameState.timerInterval = setInterval(() => {
    gameState.timeLeft -= 0.25;
    const displaySec = Math.max(0, Math.ceil(gameState.timeLeft));
    timerText.textContent = displaySec;
    bar.style.width = `${Math.max(0, (gameState.timeLeft / seconds) * 100)}%`;

    if (gameState.timeLeft <= 0) {
      clearTimer();
      handleTimeOut();
    }
  }, 250);
}

function clearTimer() {
  if (gameState.timerInterval) {
    clearInterval(gameState.timerInterval);
    gameState.timerInterval = null;
  }
  document.getElementById("timer-box").classList.add("hidden");
  document.getElementById("timer-progress-wrap").classList.add("hidden");
}

function handleTimeOut() {
  if (gameState.locked) return;
  gameState.locked = true;
  sfx.playWrong();

  const feedbackEl = document.getElementById("q-feedback-msg");
  feedbackEl.textContent = "⏰ Уақыт аяқталды!";
  feedbackEl.style.color = "#dc2626";

  const buttons = document.querySelectorAll("#options-grid .option-btn");
  buttons.forEach((b, idx) => {
    b.disabled = true;
    if (idx === gameState.currentQuestion.correct) b.classList.add("correct");
  });

  gameState.racers[gameState.currentTurn].attempts++;
  advanceTurnAfterDelay(1500);
}

function handleAnswer(selectedIdx) {
  if (gameState.locked) return;
  gameState.locked = true;
  clearTimer();

  const racer = gameState.racers[gameState.currentTurn];
  racer.attempts++;

  const correctIdx = gameState.currentQuestion.correct;
  const isCorrect = selectedIdx === correctIdx;
  const buttons = document.querySelectorAll("#options-grid .option-btn");
  const feedbackEl = document.getElementById("q-feedback-msg");

  buttons.forEach((btn, idx) => {
    btn.disabled = true;
    if (idx === correctIdx) btn.classList.add("correct");
    if (idx === selectedIdx && !isCorrect) btn.classList.add("wrong");
  });

  if (isCorrect) {
    racer.steps++;
    racer.correctCount++;
    sfx.playCorrect();
    sfx.playGallop();
    feedbackEl.textContent = "✅ Дұрыс! Тұлпар алға озды!";
    feedbackEl.style.color = "#16a34a";
    updateHorsePosition(racer.index);

    if (racer.steps >= settings.targetSteps) {
      setTimeout(() => showVictory(racer), 1100);
      return;
    }
  } else {
    sfx.playWrong();
    feedbackEl.textContent = "❌ Қате жауап! Кезек келесі шабандозға өтті.";
    feedbackEl.style.color = "#dc2626";
  }

  advanceTurnAfterDelay(1550);
}

function advanceTurnAfterDelay(ms) {
  setTimeout(() => {
    gameState.currentTurn = (gameState.currentTurn + 1) % settings.racerCount;
    gameState.questionNumber++;
    nextQuestion();
  }, ms);
}

/* ==================== ЖЕҢІМПАЗ ЭКРАНЫ ЖӘНЕ КОНФЕТТИ ==================== */
function showVictory(winner) {
  sfx.playVictory();
  const modal = document.getElementById("modal-victory");
  modal.classList.remove("hidden");

  document.getElementById("winner-subtitle").textContent = `🥇 Жеңімпаз: ${winner.name}`;

  const sorted = [...gameState.racers].sort((a, b) => b.steps - a.steps || b.correctCount - a.correctCount);
  const podium = document.getElementById("podium-list");
  podium.innerHTML = "";

  const medals = ["🥇", "🥈", "🥉", "4️⃣"];
  sorted.forEach((r, idx) => {
    const row = document.createElement("div");
    row.className = `podium-row ${idx === 0 ? "rank-1" : ""}`;
    row.innerHTML = `
      <span>${medals[idx]} <strong style="color:${r.color}">${escapeHtml(r.name)}</strong></span>
      <span>${r.steps} / ${settings.targetSteps} қадам (${r.correctCount} дұрыс)</span>
    `;
    podium.appendChild(row);
  });

  startConfetti();
}

let confettiAnimId = null;
function startConfetti() {
  const canvas = document.getElementById("confetti-canvas");
  const ctx = canvas.getContext("2d");
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;

  const colors = ["#ef4444", "#f59e0b", "#10b981", "#3b82f6", "#a855f7", "#fde047"];
  const pieces = Array.from({ length: 130 }, () => ({
    x: Math.random() * canvas.width,
    y: Math.random() * canvas.height - canvas.height,
    w: Math.random() * 10 + 6,
    h: Math.random() * 6 + 4,
    color: colors[Math.floor(Math.random() * colors.length)],
    vy: Math.random() * 3 + 2,
    vx: Math.random() * 2 - 1,
    rot: Math.random() * 360
  }));

  function loop() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    pieces.forEach(p => {
      p.y += p.vy;
      p.x += p.vx;
      p.rot += 4;
      if (p.y > canvas.height) p.y = -15;

      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate((p.rot * Math.PI) / 180);
      ctx.fillStyle = p.color;
      ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
      ctx.restore();
    });
    confettiAnimId = requestAnimationFrame(loop);
  }
  loop();
}

function stopConfetti() {
  if (confettiAnimId) {
    cancelAnimationFrame(confettiAnimId);
    confettiAnimId = null;
  }
}

/* ==================== МҰҒАЛІМ РЕДАКТОРЫ ==================== */
function openEditor() {
  document.getElementById("input-subject-name").value = quizData.subject;
  resetQuestionForm();
  renderEditorList();
  document.getElementById("modal-editor").classList.remove("hidden");
}

function renderEditorList(filterText = "") {
  const listEl = document.getElementById("editor-questions-list");
  const totalEl = document.getElementById("editor-total-count");
  totalEl.textContent = quizData.questions.length;

  listEl.innerHTML = "";
  const query = filterText.trim().toLowerCase();
  const letters = ["A", "B", "C", "D"];

  quizData.questions.forEach((item, idx) => {
    if (query && !item.q.toLowerCase().includes(query)) return;

    const card = document.createElement("div");
    card.className = "q-item-card";

    const optsHtml = item.options
      .map((o, i) => `<span class="q-item-opt-tag ${i === item.correct ? "is-correct" : ""}">${letters[i]}: ${escapeHtml(o)}</span>`)
      .join("");

    card.innerHTML = `
      <div class="q-item-content">
        <div class="q-item-title">${idx + 1}. ${escapeHtml(item.q)}</div>
        <div class="q-item-opts">${optsHtml}</div>
      </div>
      <div class="q-item-actions">
        <button type="button" class="icon-btn edit" title="Өңдеу">✏️</button>
        <button type="button" class="icon-btn del" title="Өшіру">🗑️</button>
      </div>
    `;

    card.querySelector(".edit").addEventListener("click", () => startEditQuestion(idx));
    card.querySelector(".del").addEventListener("click", () => deleteQuestion(idx));
    listEl.appendChild(card);
  });
}

function startEditQuestion(idx) {
  const item = quizData.questions[idx];
  document.getElementById("edit-question-index").value = idx;
  document.getElementById("form-mode-title").textContent = `✏️ ${idx + 1}-сұрақты өңдеу`;
  document.getElementById("q-input-text").value = item.q;

  item.options.forEach((opt, i) => {
    document.getElementById(`opt-input-${i}`).value = opt;
  });

  const radio = document.querySelector(`input[name="correct-opt"][value="${item.correct}"]`);
  if (radio) radio.checked = true;

  document.getElementById("btn-cancel-edit").classList.remove("hidden");
}

function resetQuestionForm() {
  document.getElementById("edit-question-index").value = "-1";
  document.getElementById("form-mode-title").textContent = "➕ Жаңа сұрақ қосу";
  document.getElementById("question-form").reset();
  document.getElementById("btn-cancel-edit").classList.add("hidden");
}

function deleteQuestion(idx) {
  if (!confirm(`${idx + 1}-сұрақты өшіруге сенімдісіз бе?`)) return;
  quizData.questions.splice(idx, 1);
  saveQuizData();
  renderEditorList(document.getElementById("search-questions").value);
}

function setupEditorListeners() {
  document.getElementById("btn-close-editor").addEventListener("click", () => {
    document.getElementById("modal-editor").classList.add("hidden");
  });

  document.getElementById("input-subject-name").addEventListener("input", (e) => {
    quizData.subject = e.target.value.trim() || "Атаусыз пән";
    saveQuizData();
  });

  document.getElementById("question-form").addEventListener("submit", (e) => {
    e.preventDefault();
    const qText = document.getElementById("q-input-text").value.trim();
    const opts = [0, 1, 2, 3].map(i => document.getElementById(`opt-input-${i}`).value.trim());
    const correct = Number(document.querySelector('input[name="correct-opt"]:checked').value);
    const editIdx = Number(document.getElementById("edit-question-index").value);

    if (!qText || opts.some(o => !o)) return;

    const newEntry = { q: qText, options: opts, correct };
    if (editIdx >= 0) {
      quizData.questions[editIdx] = newEntry;
    } else {
      quizData.questions.push(newEntry);
    }

    saveQuizData();
    resetQuestionForm();
    renderEditorList(document.getElementById("search-questions").value);
  });

  document.getElementById("btn-cancel-edit").addEventListener("click", resetQuestionForm);

  document.getElementById("search-questions").addEventListener("input", (e) => {
    renderEditorList(e.target.value);
  });

  // JSON экспорт
  document.getElementById("btn-export-json").addEventListener("click", () => {
    const blob = new Blob([JSON.stringify(quizData, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    const safeName = (quizData.subject || "suraktar").replace(/[^a-zA-Zа-яА-ЯәіңғүұқөһӘІҢҒҮҰҚӨҺ0-9_-]/g, "_");
    a.href = url;
    a.download = `${safeName}.json`;
    a.click();
    URL.revokeObjectURL(url);
  });

  // JSON импорт
  document.getElementById("input-import-json").addEventListener("change", (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      try {
        const imported = JSON.parse(ev.target.result);
        if (imported && Array.isArray(imported.questions) && imported.questions.length > 0) {
          quizData = {
            subject: imported.subject || file.name.replace(".json", ""),
            questions: imported.questions
          };
          saveQuizData();
          document.getElementById("input-subject-name").value = quizData.subject;
          renderEditorList();
          alert(`Сәтті жүктелді! Барлығы ${quizData.questions.length} сұрақ енгізілді.`);
        } else {
          alert("Файл пішімі дұрыс емес. Ішінде сұрақтар тізімі болуы тиіс.");
        }
      } catch (err) {
        alert("JSON файлын оқу мүмкін болмады.");
      }
      e.target.value = "";
    };
    reader.readAsText(file);
  });

  // Үлгі сұрақтарға қайтару
  document.getElementById("btn-reset-default").addEventListener("click", () => {
    if (!confirm("Қазіргі сұрақтар өшіріліп, бастапқы " + DEFAULT_DATA.questions.length + " үлгі сұрақ қайтарылады. Жалғастырамыз ба?")) return;
    quizData = JSON.parse(JSON.stringify(DEFAULT_DATA));
    saveQuizData();
    document.getElementById("input-subject-name").value = quizData.subject;
    renderEditorList();
  });

  // Навигация батырмалары
  document.getElementById("btn-back-menu").addEventListener("click", () => {
    clearTimer();
    showScreen("screen-menu");
  });
  document.getElementById("btn-play-again").addEventListener("click", startGame);
  document.getElementById("btn-victory-menu").addEventListener("click", () => {
    document.getElementById("modal-victory").classList.add("hidden");
    stopConfetti();
    showScreen("screen-menu");
  });
}

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

/* ==================== ПЕРНЕТАҚТА: 1–4 ==================== */
document.addEventListener("keydown", (e) => {
  if (e.repeat || e.ctrlKey || e.altKey || e.metaKey || !["1", "2", "3", "4"].includes(e.key)) return;
  if (!document.getElementById("screen-game").classList.contains("active")) return;
  const btn = document.querySelector(`#options-grid .option-btn[data-opt-idx="${e.key - 1}"]`);
  if (btn) btn.click();
});

/* ==================== БАСТАПҚЫ ІСКЕ ҚОСУ ==================== */
document.addEventListener("DOMContentLoaded", () => {
  updateMenuQuizInfo();
  renderRacerInputs();
  setupMenuListeners();
  setupEditorListeners();
});
