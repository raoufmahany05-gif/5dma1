let scores = { team1: 0, team2: 0 };
let currentTeam = 1; 
let openedQuestions = [];
let timerInterval;
let timeLeft = 40;
let isPaused = false;
let currentQuestionSquare = null;
let isStolen = false; 

const questions = [
    { text: "كم طفلاً يبتسم في أسفل اللوحة؟ (عدّهم من لوحة الشرح المطبوعة أمامك)." },
    { text: "ما هو ترتيب 'سفر التكوين' في الكتاب المقدس؟ (هل هو الأول أم الثاني؟)" },
    { text: "من هو الشخص الذي حلم بسلم واصل بين الأرض والسماء؟" },
    { text: "أي طائر خرج من الفلك ولم يرجع مرة أخرى؟" },
    { text: "كم سنة اشتغلها يعقوب في المرة الأولى ليتزوج راحيل؟ وكم سنة اشتغلها ثانية؟" },
    { text: "كم عدد الأبقار التي تظهر في قصة 'حلم فرعون'؟" },
    { text: "ما هو الحيوان الذي أغوى آدم وحواء في الجنة؟" },
    { text: "كم شخصاً (أنفس) دخلوا فلك نوح؟" },
    { text: "مَن هما الشخصان اللذان حلما داخل السجن معاً؟" },
    { text: "اذكر كم لوناً أساسياً يتكون منهم قوس قزح؟" },
    { text: "كم عدد أولاد آدم وحواء المذكورين في أول السفر؟" },
    { text: "في قصة إبراهيم، ما هو الحيوان المشهور الذي يقف بجانب البئر؟" },
    { text: "كم كان عمر نوح عندما بدأ الطوفان؟" },
    { text: "ما هي العلامة التي وضعها الله في السماء كعهد مع نوح؟" },
    { text: "ما هو الحيوان الذي قُدّم فداءً بدلاً من إسحق؟" },
    { text: "اذكر أسماء أولاد نوح الثلاثة." },
    { text: "أين ظهرت الأبقار في قصص سفر التكوين؟ (هل في الحقيقة أم في حلم فرعون؟)" },
    { text: "كم يوماً وليلة استمر المطر في الطوفان؟" },
    { text: "بماذا شبّه الله نسل إبراهيم في وعده له؟ (شيئين في السماء وعلى الأرض)." },
    { text: "في رؤيا 'سلم يعقوب'، ماذا كان يصعد وينزل على السلم؟" },
    { text: "كم كان عمر إبراهيم عندما وُولد له ابنه إسحق؟" },
    { text: "ما هي صفة أو شكل الخرفان التي تميز بها مواشي يعقوب عند لابان؟" },
    { text: "في حلم يوسف، ما الذي يرمز للشمس والقمر والنجوم؟" },
    { text: "إلى كم قسم ينقسم النهر الذي كان يخرج من عدن؟" },
    { text: "كم مرة أرسل نوح الحمامة من الفلك حتى لم تعد؟" },
    { text: "أين كان مكان العهد المقصوص بين أبيمالك وإبراهيم؟" },
    { text: "كم عدد الكواكب التي سجدت ليوسف في حلمه؟" },
    { text: "من هو الشخص الذي عاش أطول عمر في الكتاب المقدس؟ وكم كان عمره؟" },
    { text: "ما الذي وجده إبراهيم ممسكاً في الغابة بقرنيه ليذبحه بدلاً من ابنه؟" },
    { text: "كم عدد إصحاحات سفر التكوين كلها؟" },
    { text: "في قصة رفقة وأليعازر الدمشقي، ما هو الحيوان الذي سقته رفقة؟" },
    { text: "كم زوجة تزوج يعقوب بحسب المكتوب في السفر؟" },
    { text: "ما هو أول طائر أرسله نوح من الفلك ليتفقد المياه؟" },
    { text: "كم عدد أولاد يعقوب (الذين أصبحوا أسباط بني إسرائيل)؟" }
];

window.onload = () => {
    loadGameData();
    buildGameBoard();
    updateScoreboardUI();
};

function buildGameBoard() {
    const gridContainer = document.getElementById('grid');
    if (!gridContainer) return;
    gridContainer.innerHTML = '';
    
    for (let i = 1; i <= 35; i++) {
        const box = document.createElement('button');
        box.classList.add('grid-box');
        box.innerText = i;
        
        if (i === 35) {
            box.classList.add('free-point');
            box.innerText = '🎁 35';
            box.onclick = () => getFreePoint(i);
        } else {
            box.onclick = () => triggerQuestionModal(i);
        }

        if (openedQuestions.includes(i)) {
            box.classList.add('opened');
            box.innerText = '✔️';
        }
        gridContainer.appendChild(box);
    }
}

function getFreePoint(squareIndex) {
    if (typeof confetti === 'function') {
        confetti({ particleCount: 180, spread: 80, origin: { y: 0.6 } });
    }
    scores[`team${currentTeam}`]++;
    registerOpenedSquare(squareIndex);
    toggleTeamTurn();
}

function triggerQuestionModal(squareIndex) {
    currentQuestionSquare = squareIndex;
    isStolen = false;
    
    const questionObj = questions[squareIndex - 1];
    const questionTextField = document.getElementById('question-text');
    const modalField = document.getElementById('question-modal');
    
    if (questionTextField && modalField) {
        questionTextField.innerText = questionObj.text;
        modalField.classList.remove('hidden');
        initiateCountdown();
    }
}

function initiateCountdown() {
    clearInterval(timerInterval);
    timeLeft = 40;
    isPaused = false;
    renderTimerBar();
    const toggleBtn = document.getElementById('toggle-timer-btn');
    if (toggleBtn) toggleBtn.innerText = 'إيقاف الوقت ⏸️';

    timerInterval = setInterval(() => {
        if (!isPaused) {
            timeLeft--;
            renderTimerBar();
            
            if (timeLeft <= 0) {
                clearInterval(timerInterval);
                triggerStealingSequence();
            }
        }
    }, 1000);
}

function toggleTimer() {
    isPaused = !isPaused;
    const toggleBtn = document.getElementById('toggle-timer-btn');
    if (toggleBtn) toggleBtn.innerText = isPaused ? 'تشغيل الوقت ▶️' : 'إيقاف الوقت ⏸️';
}

function renderTimerBar() {
    const bar = document.getElementById('timer-bar');
    const txt = document.getElementById('timer-text');
    if (!bar || !txt) return;

    txt.innerText = `${timeLeft} ثانية`;
    const fillWidth = (timeLeft / 40) * 100;
    bar.style.width = `${fillWidth}%`;

    if (timeLeft > 15) bar.style.backgroundColor = '#10b981'; 
    else if (timeLeft > 5) bar.style.backgroundColor = '#fbbf24'; 
    else bar.style.backgroundColor = '#ef4444'; 
}

function answerCorrect() {
    scores[`team${currentTeam}`]++;
    wrapUpQuestion();
}

function answerWrong() {
    triggerStealingSequence();
}

function triggerStealingSequence() {
    if (!isStolen) {
        isStolen = true;
        currentTeam = currentTeam === 1 ? 2 : 1;
        updateScoreboardUI();
        alert(`❌ السؤال ينتقل الآن (سرقة السؤال) للفريق الآخر لـ 40 ثانية أخرى!`);
        initiateCountdown(); 
    } else {
        wrapUpQuestion();
    }
}

function wrapUpQuestion() {
    clearInterval(timerInterval);
    const modalField = document.getElementById('question-modal');
    if (modalField) modalField.classList.add('hidden');
    
    registerOpenedSquare(currentQuestionSquare);
    
    if (!isStolen) { 
        toggleTeamTurn(); 
    } else { 
        isStolen = false; 
        updateScoreboardUI(); 
        saveGameData(); 
    }
}

function registerOpenedSquare(squareIndex) {
    if (squareIndex && !openedQuestions.includes(squareIndex)) {
        openedQuestions.push(squareIndex);
    }
    buildGameBoard();
    saveGameData();
}

function toggleTeamTurn() {
    currentTeam = currentTeam === 1 ? 2 : 1;
    updateScoreboardUI();
    saveGameData();
}

function updateScoreboardUI() {
    const s1 = document.getElementById('score1');
    const s2 = document.getElementById('score2');
    const turn = document.getElementById('current-turn');
    
    if (s1) s1.innerText = scores.team1;
    if (s2) s2.innerText = scores.team2;
    if (turn) {
        const label = currentTeam === 1 ? 'فريق أبو سيفين ⚔️' : 'فريق القديسة دميانا 👑';
        turn.innerText = `الدور الآن: ${label}`;
    }
}

function saveGameData() {
    const sessionBundle = { scores, currentTeam, openedQuestions };
    localStorage.setItem('genesisQuizState', JSON.stringify(sessionBundle));
}

function loadGameData() {
    const cachedData = localStorage.getItem('genesisQuizState');
    if (cachedData) {
        const decoded = JSON.parse(cachedData);
        scores = decoded.scores;
        currentTeam = decoded.currentTeam;
        openedQuestions = decoded.openedQuestions;
    }
}

function resetGame() {
    if (confirm('هل أنت متأكد من مسح جميع النقاط وإعادة تشغيل المسابقة؟')) {
        localStorage.removeItem('genesisQuizState');
        location.reload();
    }
}