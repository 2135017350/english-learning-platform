// 基础日常词汇学习功能

// 模拟词汇数据 - 实际应用中应该从服务器加载
const basicVocabulary = [
    {
        id: 1,
        word: "apple",
        phonetic: "/ˈæp.əl/",
        partOfSpeech: "n.",
        meaning: "苹果",
        definition: "A round fruit with firm, white flesh and a green, red, or yellow skin.",
        example: "I like to eat an apple after lunch.",
        exampleTranslation: "我喜欢午饭后吃一个苹果。",
        status: "learned", // learned, learning, not-learned
        difficulty: 1,
        synonyms: ["fruit", "produce"],
        phrases: [
            { phrase: "apple pie", meaning: "苹果派" },
            { phrase: "apple juice", meaning: "苹果汁" }
        ]
    },
    {
        id: 2,
        word: "book",
        phonetic: "/bʊk/",
        partOfSpeech: "n.",
        meaning: "书",
        definition: "A set of pages that have been fastened together inside a cover to be read or written in.",
        example: "I borrowed a book from the library.",
        exampleTranslation: "我从图书馆借了一本书。",
        status: "learned",
        difficulty: 1,
        synonyms: ["publication", "volume", "tome"],
        phrases: [
            { phrase: "book a ticket", meaning: "预订票" },
            { phrase: "by the book", meaning: "按规矩办事" }
        ]
    },
    {
        id: 3,
        word: "computer",
        phonetic: "/kəmˈpjuː.tər/",
        partOfSpeech: "n.",
        meaning: "电脑",
        definition: "An electronic machine that can store, organize and find information, do calculations and control other machines.",
        example: "I use my computer every day for work.",
        exampleTranslation: "我每天使用电脑工作。",
        status: "learning",
        difficulty: 2,
        synonyms: ["PC", "laptop", "desktop"],
        phrases: [
            { phrase: "computer science", meaning: "计算机科学" },
            { phrase: "computer programmer", meaning: "计算机程序员" }
        ]
    },
    {
        id: 4,
        word: "day",
        phonetic: "/deɪ/",
        partOfSpeech: "n.",
        meaning: "日，天",
        definition: "A period of 24 hours, especially from midnight to midnight.",
        example: "There are seven days in a week.",
        exampleTranslation: "一周有七天。",
        status: "learned",
        difficulty: 1,
        synonyms: ["daytime", "date"],
        phrases: [
            { phrase: "day by day", meaning: "一天天地" },
            { phrase: "these days", meaning: "最近，当今" }
        ]
    },
    {
        id: 5,
        word: "education",
        phonetic: "/ˌed.jʊˈkeɪ.ʃən/",
        partOfSpeech: "n.",
        meaning: "教育",
        definition: "The process of teaching or learning in a school or college, or the knowledge that you get from this.",
        example: "She has a good education and speaks five languages.",
        exampleTranslation: "她受过良好的教育，会说五种语言。",
        status: "not-learned",
        difficulty: 3,
        synonyms: ["learning", "schooling", "teaching"],
        phrases: [
            { phrase: "higher education", meaning: "高等教育" },
            { phrase: "education system", meaning: "教育系统" }
        ]
    },
    {
        id: 6,
        word: "family",
        phonetic: "/ˈfæm.əl.i/",
        partOfSpeech: "n.",
        meaning: "家庭",
        definition: "A group of people who are related to each other, especially parents and their children.",
        example: "I come from a large family with five siblings.",
        exampleTranslation: "我来自一个有五个兄弟姐妹的大家庭。",
        status: "learned",
        difficulty: 1,
        synonyms: ["relatives", "relations", "kin"],
        phrases: [
            { phrase: "family tree", meaning: "家谱" },
            { phrase: "family values", meaning: "家庭价值观" }
        ]
    },
    {
        id: 7,
        word: "friend",
        phonetic: "/frend/",
        partOfSpeech: "n.",
        meaning: "朋友",
        definition: "A person you know well and like, and who is not usually a member of your family.",
        example: "She's my best friend, I tell her everything.",
        exampleTranslation: "她是我最好的朋友，我什么都告诉她。",
        status: "learned",
        difficulty: 1,
        synonyms: ["companion", "buddy", "pal"],
        phrases: [
            { phrase: "make friends", meaning: "交朋友" },
            { phrase: "a friend in need", meaning: "患难之交" }
        ]
    },
    {
        id: 8,
        word: "government",
        phonetic: "/ˈɡʌv.ən.mənt/",
        partOfSpeech: "n.",
        meaning: "政府",
        definition: "The group of people who officially control a country.",
        example: "The government has announced new tax policies.",
        exampleTranslation: "政府已经宣布了新的税收政策。",
        status: "learning",
        difficulty: 2,
        synonyms: ["administration", "authority", "regime"],
        phrases: [
            { phrase: "government official", meaning: "政府官员" },
            { phrase: "government policy", meaning: "政府政策" }
        ]
    },
    {
        id: 9,
        word: "health",
        phonetic: "/helθ/",
        partOfSpeech: "n.",
        meaning: "健康",
        definition: "The condition of your body, especially whether or not you are ill.",
        example: "Regular exercise is good for your health.",
        exampleTranslation: "定期锻炼对你的健康有好处。",
        status: "not-learned",
        difficulty: 2,
        synonyms: ["wellness", "well-being", "fitness"],
        phrases: [
            { phrase: "health care", meaning: "医疗保健" },
            { phrase: "in good health", meaning: "身体健康" }
        ]
    },
    {
        id: 10,
        word: "information",
        phonetic: "/ˌɪn.fəˈmeɪ.ʃən/",
        partOfSpeech: "n.",
        meaning: "信息",
        definition: "Facts about a situation, person, event, etc.",
        example: "I need more information before I can make a decision.",
        exampleTranslation: "我需要更多信息才能做决定。",
        status: "learning",
        difficulty: 2,
        synonyms: ["data", "facts", "details"],
        phrases: [
            { phrase: "information technology", meaning: "信息技术" },
            { phrase: "confidential information", meaning: "机密信息" }
        ]
    }
];

// 页面状态管理
const appState = {
    currentMode: 'list', // 'list', 'learn', 'test'
    currentPage: 1,
    itemsPerPage: 10,
    filteredWords: [...basicVocabulary],
    currentSort: 'alphabetical',
    currentFilter: 'all',
    searchTerm: '',

    // 学习模式状态
    learningWords: [],
    currentLearningIndex: 0,
    learningProgress: 0,

    // 测试模式状态
    testWords: [],
    currentTestIndex: 0,
    testProgress: 0,
    testScore: 0,
    testStartTime: null,
    testTime: 0
};

// DOM元素
const DOM = {
    modeTabs: document.querySelectorAll('.mode-tab'),
    modeContents: document.querySelectorAll('.mode-content'),

    // 列表模式
    wordSearch: document.getElementById('wordSearch'),
    wordSort: document.getElementById('wordSort'),
    wordFilter: document.getElementById('wordFilter'),
    wordsList: document.getElementById('wordsList'),
    paginationPrev: document.querySelector('.pagination-prev'),
    paginationNext: document.querySelector('.pagination-next'),
    currentPageEl: document.querySelector('.current-page'),
    totalPagesEl: document.querySelector('.total-pages'),

    // 学习模式
    learnProgressBar: document.querySelector('#learnMode .progress-fill'),
    learnProgressText: document.querySelector('#learnMode .progress-text'),
    currentWord: document.getElementById('currentWord'),
    currentPhonetic: document.getElementById('currentPhonetic'),
    showMeaningBtn: document.getElementById('showMeaningBtn'),
    meaningSection: document.getElementById('meaningSection'),
    currentMeaning: document.getElementById('currentMeaning'),
    currentDefinition: document.getElementById('currentDefinition'),
    currentExample: document.getElementById('currentExample'),
    currentExampleTranslation: document.getElementById('currentExampleTranslation'),
    soundBtn: document.getElementById('soundBtn'),
    responseButtons: document.getElementById('responseButtons'),
    nextWordBtn: document.getElementById('nextWordBtn'),

    // 测试模式
    testProgressBar: document.querySelector('#testMode .progress-fill'),
    testProgressText: document.querySelector('#testMode .progress-text'),
    testTimer: document.getElementById('testTimer'),
    testWord: document.getElementById('testWord'),
    testOptions: document.getElementById('testOptions'),
    submitAnswerBtn: document.getElementById('submitAnswerBtn'),
    nextQuestionBtn: document.getElementById('nextQuestionBtn'),
    testFeedback: document.getElementById('testFeedback'),
    correctFeedback: document.getElementById('correctFeedback'),
    incorrectFeedback: document.getElementById('incorrectFeedback'),
    correctAnswer: document.getElementById('correctAnswer'),

    // 模态框
    wordDetailsModal: document.getElementById('wordDetailsModal'),
    closeModalBtn: document.getElementById('closeModalBtn'),
    modalWordTitle: document.getElementById('modalWordTitle'),
    modalPhonetic: document.getElementById('modalPhonetic'),
    modalMeaning: document.getElementById('modalMeaning'),
    modalPartOfSpeech: document.getElementById('modalPartOfSpeech'),
    modalDefinition: document.getElementById('modalDefinition'),
    modalExample: document.getElementById('modalExample'),
    modalExampleTranslation: document.getElementById('modalExampleTranslation'),
    modalSynonyms: document.getElementById('modalSynonyms'),
    modalPhrases: document.getElementById('modalPhrases'),
    markKnownBtn: document.getElementById('markKnownBtn'),
    addToReviewBtn: document.getElementById('addToReviewBtn')
};

// 初始化应用
function initApp() {
    // 设置模式切换
    DOM.modeTabs.forEach(tab => {
        tab.addEventListener('click', () => {
            const mode = tab.getAttribute('data-mode');
            switchMode(mode);
        });
    });

    // 设置列表模式功能
    initListMode();

    // 设置学习模式功能
    initLearnMode();

    // 设置测试模式功能
    initTestMode();

    // 设置模态框功能
    initModal();

    // 初始加载
    renderWordsList();
}

// 切换模式
function switchMode(mode) {
    // 更新当前模式
    appState.currentMode = mode;

    // 更新标签激活状态
    DOM.modeTabs.forEach(tab => {
        if (tab.getAttribute('data-mode') === mode) {
            tab.classList.add('active');
        } else {
            tab.classList.remove('active');
        }
    });

    // 显示对应内容区域
    DOM.modeContents.forEach(content => {
        if (content.id === mode + 'Mode') {
            content.classList.add('active');
        } else {
            content.classList.remove('active');
        }
    });

    // 针对不同模式执行特定初始化
    if (mode === 'learn' && appState.learningWords.length === 0) {
        initLearningSession();
    } else if (mode === 'test' && appState.testWords.length === 0) {
        initTestSession();
    }
}

// 初始化列表模式
function initListMode() {
    // 搜索功能
    DOM.wordSearch.addEventListener('input', () => {
        appState.searchTerm = DOM.wordSearch.value.toLowerCase();
        appState.currentPage = 1;
        filterAndSortWords();
        renderWordsList();
    });

    // 排序功能
    DOM.wordSort.addEventListener('change', () => {
        appState.currentSort = DOM.wordSort.value;
        filterAndSortWords();
        renderWordsList();
    });

    // 筛选功能
    DOM.wordFilter.addEventListener('change', () => {
        appState.currentFilter = DOM.wordFilter.value;
        appState.currentPage = 1;
        filterAndSortWords();
        renderWordsList();
    });

    // 分页功能
    DOM.paginationPrev.addEventListener('click', () => {
        if (appState.currentPage > 1) {
            appState.currentPage--;
            renderWordsList();
        }
    });

    DOM.paginationNext.addEventListener('click', () => {
        const totalPages = Math.ceil(appState.filteredWords.length / appState.itemsPerPage);
        if (appState.currentPage < totalPages) {
            appState.currentPage++;
            renderWordsList();
        }
    });
}

// 筛选并排序单词
function filterAndSortWords() {
    // 先应用搜索过滤
    appState.filteredWords = basicVocabulary.filter(word => {
        // 搜索词为空时显示所有
        if (!appState.searchTerm) return true;

        // 搜索单词、释义、例句
        return word.word.toLowerCase().includes(appState.searchTerm) ||
            word.meaning.toLowerCase().includes(appState.searchTerm) ||
            word.example.toLowerCase().includes(appState.searchTerm);
    });

    // 应用状态过滤
    if (appState.currentFilter !== 'all') {
        appState.filteredWords = appState.filteredWords.filter(word =>
            word.status === appState.currentFilter
        );
    }

    // 应用排序
    switch (appState.currentSort) {
        case 'alphabetical':
            appState.filteredWords.sort((a, b) => a.word.localeCompare(b.word));
            break;
        case 'difficulty':
            appState.filteredWords.sort((a, b) => a.difficulty - b.difficulty);
            break;
        case 'progress':
            // 按学习状态排序：已学 > 学习中 > 未学
            const statusOrder = { 'learned': 0, 'learning': 1, 'not-learned': 2 };
            appState.filteredWords.sort((a, b) => statusOrder[a.status] - statusOrder[b.status]);
            break;
    }
}

// 渲染单词列表
function renderWordsList() {
    // 计算分页信息
    const totalPages = Math.ceil(appState.filteredWords.length / appState.itemsPerPage);
    const startIndex = (appState.currentPage - 1) * appState.itemsPerPage;
    const endIndex = Math.min(startIndex + appState.itemsPerPage, appState.filteredWords.length);
    const pageWords = appState.filteredWords.slice(startIndex, endIndex);

    // 更新分页UI
    DOM.currentPageEl.textContent = appState.currentPage;
    DOM.totalPagesEl.textContent = totalPages;
    DOM.paginationPrev.disabled = appState.currentPage === 1;
    DOM.paginationNext.disabled = appState.currentPage === totalPages || totalPages === 0;

    // 清空现有列表
    DOM.wordsList.innerHTML = '';

    // 生成单词列表
    pageWords.forEach(word => {
        const wordItem = document.createElement('div');
        wordItem.className = 'vocabulary-item';
        wordItem.innerHTML = `
            <div class="word">${word.word}</div>
            <div class="phonetic">${word.phonetic}</div>
            <div class="meaning">${word.meaning}</div>
            <div class="status">
                <span class="status-dot ${word.status}"></span>
                ${getStatusText(word.status)}
            </div>
            <div class="actions">
                <button class="action-btn view-btn" data-id="${word.id}">
                    <i class="fas fa-eye"></i>
                </button>
                <button class="action-btn sound-btn" data-word="${word.word}">
                    <i class="fas fa-volume-up"></i>
                </button>
                <button class="action-btn learn-btn" data-id="${word.id}">
                    <i class="fas fa-graduation-cap"></i>
                </button>
            </div>
        `;

        DOM.wordsList.appendChild(wordItem);
    });

    // 如果结果为空，显示提示
    if (pageWords.length === 0) {
        DOM.wordsList.innerHTML = `
            <div class="empty-message" style="text-align: center; padding: 2rem;">
                <i class="fas fa-search" style="font-size: 2rem; color: var(--text-light); margin-bottom: 1rem;"></i>
                <p>没有找到匹配的单词</p>
            </div>
        `;
    }

    // 添加查看详情事件
    document.querySelectorAll('.view-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            const wordId = parseInt(btn.getAttribute('data-id'));
            const word = basicVocabulary.find(w => w.id === wordId);
            if (word) {
                showWordDetails(word);
            }
        });
    });

    // 添加发音事件
    document.querySelectorAll('.sound-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            const word = btn.getAttribute('data-word');
            speakWord(word);
        });
    });

    // 添加学习单词事件
    document.querySelectorAll('.learn-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            const wordId = parseInt(btn.getAttribute('data-id'));
            startLearningSingleWord(wordId);
        });
    });
}

// 获取学习状态文本
function getStatusText(status) {
    switch (status) {
        case 'learned': return '已学习';
        case 'learning': return '学习中';
        case 'not-learned': return '未学习';
        default: return '';
    }
}

// 初始化学习模式
function initLearnMode() {
    // 显示释义按钮
    DOM.showMeaningBtn.addEventListener('click', () => {
        DOM.meaningSection.classList.remove('hidden');
        DOM.showMeaningBtn.classList.add('hidden');
        DOM.responseButtons.style.display = 'flex';
        DOM.nextWordBtn.style.display = 'none';
    });

    // 单词难易程度按钮
    const responseButtons = document.querySelectorAll('.response-btn');
    responseButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            // 根据用户反馈更新单词状态
            const currentWord = appState.learningWords[appState.currentLearningIndex];

            if (btn.classList.contains('difficult-btn')) {
                updateWordStatus(currentWord.id, 'not-learned');
            } else if (btn.classList.contains('normal-btn')) {
                updateWordStatus(currentWord.id, 'learning');
            } else if (btn.classList.contains('easy-btn')) {
                updateWordStatus(currentWord.id, 'learned');
            }

            // 显示下一个按钮
            DOM.responseButtons.style.display = 'none';
            DOM.nextWordBtn.style.display = 'block';
        });
    });

    // 下一个单词按钮
    DOM.nextWordBtn.addEventListener('click', () => {
        moveToNextLearningWord();
    });

    // 单词发音按钮
    DOM.soundBtn.addEventListener('click', () => {
        const word = DOM.currentWord.textContent;
        speakWord(word);
    });
}

// 初始化一个学习会话
function initLearningSession() {
    // 准备学习单词（按状态筛选：优先未学>学习中>已学）
    const notLearned = basicVocabulary.filter(word => word.status === 'not-learned');
    const learning = basicVocabulary.filter(word => word.status === 'learning');
    const learned = basicVocabulary.filter(word => word.status === 'learned');

    // 组合并限制数量
    appState.learningWords = [...notLearned, ...learning, ...learned].slice(0, 20);
    appState.currentLearningIndex = 0;
    appState.learningProgress = 0;

    // 加载第一个单词
    if (appState.learningWords.length > 0) {
        loadLearningWord(appState.learningWords[0]);
        updateLearningProgress();
    }
}

// 加载学习单词
function loadLearningWord(word) {
    DOM.currentWord.textContent = word.word;
    DOM.currentPhonetic.textContent = word.phonetic;
    DOM.currentMeaning.textContent = word.meaning;
    DOM.currentDefinition.textContent = word.definition;
    DOM.currentExample.textContent = word.example;
    DOM.currentExampleTranslation.textContent = word.exampleTranslation;

    // 重置UI状态
    DOM.meaningSection.classList.add('hidden');
    DOM.showMeaningBtn.classList.remove('hidden');
    DOM.responseButtons.style.display = 'none';
    DOM.nextWordBtn.style.display = 'none';
}

// 移动到下一个学习单词
function moveToNextLearningWord() {
    // 增加索引
    appState.currentLearningIndex++;

    // 检查是否已完成所有单词
    if (appState.currentLearningIndex >= appState.learningWords.length) {
        // 学习会话结束
        showLearningComplete();
        return;
    }

    // 加载下一个单词
    loadLearningWord(appState.learningWords[appState.currentLearningIndex]);

    // 更新进度
    updateLearningProgress();
}

// 更新学习进度
function updateLearningProgress() {
    const progress = ((appState.currentLearningIndex + 1) / appState.learningWords.length) * 100;
    DOM.learnProgressBar.style.width = `${progress}%`;
    DOM.learnProgressText.textContent = `${appState.currentLearningIndex + 1}/${appState.learningWords.length}`;
}

// 显示学习完成
function showLearningComplete() {
    const learnCard = document.querySelector('.learn-card');
    learnCard.innerHTML = `
        <div class="learning-complete">
            <i class="fas fa-check-circle" style="font-size: 3rem; color: var(--success-color); margin-bottom: 1rem;"></i>
            <h2>恭喜！您已完成本组单词的学习</h2>
            <p>您共学习了 ${appState.learningWords.length} 个单词</p>
            <button class="btn-primary restart-learn-btn" style="margin-top: 1.5rem;">重新开始</button>
        </div>
    `;

    // 重新开始按钮
    document.querySelector('.restart-learn-btn').addEventListener('click', () => {
        initLearningSession();
    });

    // 隐藏学习进度条和下一个按钮
    DOM.nextWordBtn.style.display = 'none';
}

// 开始学习单个单词
function startLearningSingleWord(wordId) {
    // 找到对应单词
    const word = basicVocabulary.find(w => w.id === wordId);
    if (!word) return;

    // 切换到学习模式
    switchMode('learn');

    // 设置只学习这一个单词
    appState.learningWords = [word];
    appState.currentLearningIndex = 0;

    // 加载单词
    loadLearningWord(word);
    updateLearningProgress();
}

// 更新单词状态
function updateWordStatus(wordId, newStatus) {
    // 找到单词并更新状态
    const wordIndex = basicVocabulary.findIndex(w => w.id === wordId);
    if (wordIndex !== -1) {
        basicVocabulary[wordIndex].status = newStatus;

        // 如果单词在当前筛选列表中，更新显示
        if (appState.currentMode === 'list') {
            filterAndSortWords();
            renderWordsList();
        }
    }
}

// 初始化测试模式
function initTestMode() {
    // 提交答案按钮
    DOM.submitAnswerBtn.addEventListener('click', () => {
        checkTestAnswer();
    });

    // 下一题按钮
    DOM.nextQuestionBtn.addEventListener('click', () => {
        moveToNextTestQuestion();
    });
}

// 初始化测试会话
function initTestSession() {
    // 准备测试单词 (从学习中和已学的单词中随机选择)
    const eligibleWords = basicVocabulary.filter(
        word => word.status === 'learning' || word.status === 'learned'
    );

    // 随机选择10个单词
    appState.testWords = getRandomWords(eligibleWords, 10);
    appState.currentTestIndex = 0;
    appState.testProgress = 0;
    appState.testScore = 0;
    appState.testStartTime = new Date();

    // 开始计时
    startTestTimer();

    // 加载第一题
    if (appState.testWords.length > 0) {
        loadTestQuestion(appState.testWords[0]);
        updateTestProgress();
    }
}

// 随机获取词汇
function getRandomWords(wordsArray, count) {
    const shuffled = [...wordsArray].sort(() => 0.5 - Math.random());
    return shuffled.slice(0, count);
}

// 加载测试题目
function loadTestQuestion(word) {
    // 显示当前单词
    DOM.testWord.textContent = word.word;

    // 生成选项 (1个正确答案 + 3个干扰项)
    const options = generateOptions(word);

    // 更新选项区域
    DOM.testOptions.innerHTML = '';
    options.forEach((option, index) => {
        DOM.testOptions.innerHTML += `
            <div class="test-option">
                <input type="radio" name="answer" id="option${index + 1}" value="${index}">
                <label for="option${index + 1}">${option}</label>
            </div>
        `;
    });

    // 重置UI状态
    DOM.submitAnswerBtn.style.display = 'block';
    DOM.nextQuestionBtn.style.display = 'none';
    DOM.testFeedback.classList.add('hidden');
    DOM.correctFeedback.classList.add('hidden');
    DOM.incorrectFeedback.classList.add('hidden');
}

// 生成测试选项
function generateOptions(word) {
    // 正确答案
    const correctAnswer = word.meaning;

    // 从其他单词中获取3个不同的干扰项
    const otherMeanings = basicVocabulary
        .filter(w => w.meaning !== correctAnswer)
        .map(w => w.meaning);

    const distractors = getRandomWords(otherMeanings, 3);

    // 组合所有选项并随机排序
    const allOptions = [correctAnswer, ...distractors];
    return allOptions.sort(() => 0.5 - Math.random());
}

// 检查测试答案
function checkTestAnswer() {
    // 获取用户选择的答案
    const selectedOption = document.querySelector('input[name="answer"]:checked');

    if (!selectedOption) {
        alert('请选择一个答案');
        return;
    }

    const currentWord = appState.testWords[appState.currentTestIndex];
    const correctAnswer = currentWord.meaning;
    const userAnswer = document.querySelector(`#option${parseInt(selectedOption.value) + 1}`).nextElementSibling.textContent;

    // 显示反馈
    DOM.testFeedback.classList.remove('hidden');

    if (userAnswer === correctAnswer) {
        // 答案正确
        DOM.correctFeedback.classList.remove('hidden');
        appState.testScore++;

        // 如果用户对这个单词之前不确定，将状态更新为已学习
        if (currentWord.status === 'learning' || currentWord.status === 'not-learned') {
            updateWordStatus(currentWord.id, 'learning');
        }
    } else {
        // 答案错误
        DOM.incorrectFeedback.classList.remove('hidden');
        DOM.correctAnswer.textContent = correctAnswer;

        // 将单词标记为需要学习
        updateWordStatus(currentWord.id, 'not-learned');
    }

    // 更改按钮状态
    DOM.submitAnswerBtn.style.display = 'none';
    DOM.nextQuestionBtn.style.display = 'block';
}

// 移动到下一题
function moveToNextTestQuestion() {
    // 增加索引
    appState.currentTestIndex++;

    // 检查是否已完成所有题目
    if (appState.currentTestIndex >= appState.testWords.length) {
        // 测试会话结束
        showTestComplete();
        return;
    }

    // 加载下一个题目
    loadTestQuestion(appState.testWords[appState.currentTestIndex]);

    // 更新进度
    updateTestProgress();
}

// 更新测试进度
function updateTestProgress() {
    const progress = ((appState.currentTestIndex + 1) / appState.testWords.length) * 100;
    DOM.testProgressBar.style.width = `${progress}%`;
    DOM.testProgressText.textContent = `${appState.currentTestIndex + 1}/${appState.testWords.length}`;
}

// 开始测试计时器
function startTestTimer() {
    const timerInterval = setInterval(() => {
        const now = new Date();
        const elapsedSeconds = Math.floor((now - appState.testStartTime) / 1000);
        const minutes = Math.floor(elapsedSeconds / 60).toString().padStart(2, '0');
        const seconds = (elapsedSeconds % 60).toString().padStart(2, '0');

        DOM.testTimer.textContent = `${minutes}:${seconds}`;

        // 如果测试已结束，清除定时器
        if (appState.currentTestIndex >= appState.testWords.length) {
            clearInterval(timerInterval);
        }
    }, 1000);
}

// 显示测试完成
function showTestComplete() {
    // 计算得分和用时
    const scorePercent = Math.round((appState.testScore / appState.testWords.length) * 100);
    const endTime = new Date();
    const totalSeconds = Math.floor((endTime - appState.testStartTime) / 1000);
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;

    const testContainer = document.querySelector('.test-container');
    testContainer.innerHTML = `
        <div class="test-complete">
            <i class="fas fa-trophy" style="font-size: 3rem; color: var(--warning-color); margin-bottom: 1rem;"></i>
            <h2>测试完成！</h2>
            <div class="test-result" style="margin: 2rem 0; text-align: center;">
                <div class="result-item" style="margin-bottom: 1rem;">
                    <p>得分</p>
                    <h3>${appState.testScore}/${appState.testWords.length} (${scorePercent}%)</h3>
                </div>
                <div class="result-item" style="margin-bottom: 1rem;">
                    <p>用时</p>
                    <h3>${minutes}分${seconds}秒</h3>
                </div>
            </div>
            <button class="btn-primary restart-test-btn">重新测试</button>
        </div>
    `;

    // 重新测试按钮
    document.querySelector('.restart-test-btn').addEventListener('click', () => {
        initTestSession();
    });

    // 隐藏测试操作按钮
    DOM.submitAnswerBtn.style.display = 'none';
    DOM.nextQuestionBtn.style.display = 'none';
}

// 初始化单词详情模态框
function initModal() {
    // 关闭模态框
    DOM.closeModalBtn.addEventListener('click', () => {
        DOM.wordDetailsModal.classList.remove('show');
    });

    // 点击模态框外部关闭
    window.addEventListener('click', (e) => {
        if (e.target === DOM.wordDetailsModal) {
            DOM.wordDetailsModal.classList.remove('show');
        }
    });

    // 标记已学按钮
    DOM.markKnownBtn.addEventListener('click', () => {
        const wordId = parseInt(DOM.markKnownBtn.getAttribute('data-id'));
        updateWordStatus(wordId, 'learned');
        DOM.wordDetailsModal.classList.remove('show');
    });

    // 添加到复习按钮
    DOM.addToReviewBtn.addEventListener('click', () => {
        const wordId = parseInt(DOM.addToReviewBtn.getAttribute('data-id'));
        // 实际应用中应将单词添加到用户的复习列表
        alert('单词已添加到复习列表！');
        DOM.wordDetailsModal.classList.remove('show');
    });
}

// 显示单词详情
function showWordDetails(word) {
    DOM.modalWordTitle.textContent = word.word;
    DOM.modalPhonetic.textContent = word.phonetic;
    DOM.modalMeaning.textContent = word.meaning;
    DOM.modalPartOfSpeech.textContent = word.partOfSpeech;
    DOM.modalDefinition.textContent = word.definition;
    DOM.modalExample.textContent = word.example;
    DOM.modalExampleTranslation.textContent = word.exampleTranslation;

    // 同义词
    DOM.modalSynonyms.innerHTML = '';
    word.synonyms.forEach(synonym => {
        DOM.modalSynonyms.innerHTML += `<span class="synonym-tag">${synonym}</span>`;
    });

    // 词组
    DOM.modalPhrases.innerHTML = '';
    word.phrases.forEach(phrase => {
        DOM.modalPhrases.innerHTML += `
            <div class="phrase-item">
                <p class="phrase">${phrase.phrase}</p>
                <p class="phrase-meaning">${phrase.meaning}</p>
            </div>
        `;
    });

    // 设置按钮的数据ID
    DOM.markKnownBtn.setAttribute('data-id', word.id);
    DOM.addToReviewBtn.setAttribute('data-id', word.id);

    // 显示模态框
    DOM.wordDetailsModal.classList.add('show');
}

// 发音功能 (使用Web Speech API)
function speakWord(word) {
    if ('speechSynthesis' in window) {
        const utterance = new SpeechSynthesisUtterance(word);
        utterance.lang = 'en-US';
        speechSynthesis.speak(utterance);
    } else {
        console.log('您的浏览器不支持语音合成API');
    }
}

// 页面加载时初始化应用
document.addEventListener('DOMContentLoaded', initApp);