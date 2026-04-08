document.addEventListener('DOMContentLoaded', function() {
    // 所有词汇类别
    const vocabularyCategories = [
        {
            id: 'academic',
            name: '学术英语词汇',
            description: '学术写作和演讲中常用的高级词汇',
            totalWords: 800,
            level: '高级',
            iconClass: 'fa-book'
        },
        {
            id: 'food',
            name: '餐饮美食词汇',
            description: '烹饪、食材和餐饮服务相关词汇',
            totalWords: 500,
            level: '中级',
            iconClass: 'fa-utensils'
        },
        {
            id: 'toefl',
            name: '托福核心词汇',
            description: '托福考试中常见的必备词汇',
            totalWords: 1000,
            level: '高级',
            iconClass: 'fa-graduation-cap'
        },
        {
            id: 'business',
            name: '商务英语词汇',
            description: '商业沟通和职场环境中的专业词汇',
            totalWords: 700,
            level: '中高级',
            iconClass: 'fa-briefcase'
        },
        {
            id: 'ielts',
            name: '雅思词汇',
            description: '雅思考试中的高频词汇',
            totalWords: 900,
            level: '高级',
            iconClass: 'fa-language'
        }
    ];

    // Academic vocabulary data structure
    const academicVocabulary = [
        {
            word: "analyze",
            definition: "To examine in detail the structure of something, especially by separating it into its parts",
            example: "The researcher analyzed the data to identify patterns.",
            synonyms: ["examine", "investigate", "scrutinize", "study"],
            phrases: ["analyze critically", "analyze in depth", "statistical analysis"],
            academicUse: "Commonly used in research papers and critical essays to describe methodological approaches."
        },
        {
            word: "paradigm",
            definition: "A typical example or pattern of something; a theoretical framework",
            example: "This discovery represents a new paradigm in our understanding of cellular biology.",
            synonyms: ["model", "pattern", "framework", "archetype"],
            phrases: ["paradigm shift", "within this paradigm", "dominant paradigm"],
            academicUse: "Often used in theoretical discussions across disciplines to refer to conceptual frameworks."
        },
        {
            word: "hypothesis",
            definition: "A proposed explanation for a phenomenon, made on the basis of limited evidence as a starting point for investigation",
            example: "The scientists developed a hypothesis to explain the unexpected results.",
            synonyms: ["theory", "proposition", "assumption", "conjecture"],
            phrases: ["test a hypothesis", "working hypothesis", "null hypothesis"],
            academicUse: "Essential term in scientific method discussions and research methodology."
        },
        {
            word: "empirical",
            definition: "Based on, concerned with, or verifiable by observation or experience rather than theory or pure logic",
            example: "The study provides empirical evidence supporting the theory.",
            synonyms: ["observed", "factual", "experimental", "experiential"],
            phrases: ["empirical research", "empirical data", "empirical studies"],
            academicUse: "Used to distinguish research based on observed phenomena from purely theoretical work."
        },
        {
            word: "methodology",
            definition: "A system of methods used in a particular area of study or activity",
            example: "The paper outlines the methodology used to collect and analyze the data.",
            synonyms: ["approach", "procedure", "technique", "method"],
            phrases: ["research methodology", "qualitative methodology", "methodological framework"],
            academicUse: "Critical section in academic papers that explains how research was conducted."
        }
    ];

    // 餐饮美食词汇
    const foodVocabulary = [
        {
            word: "cuisine",
            definition: "A style or method of cooking, especially as characteristic of a particular country, region, or establishment",
            example: "French cuisine is renowned worldwide for its sophisticated techniques.",
            synonyms: ["cooking", "gastronomy", "food", "cookery"],
            phrases: ["fine cuisine", "authentic cuisine", "fusion cuisine"],
            academicUse: "Used in culinary studies and food anthropology to describe regional cooking traditions."
        },
        {
            word: "sauté",
            definition: "To fry quickly in a little hot fat",
            example: "Sauté the onions until they become translucent.",
            synonyms: ["fry", "pan-fry", "stir-fry"],
            phrases: ["sauté pan", "sauté until golden", "lightly sauté"],
            academicUse: "Common cooking technique term used in culinary instruction and recipes."
        },
        {
            word: "garnish",
            definition: "To decorate or embellish food for serving",
            example: "Garnish the soup with fresh herbs before serving.",
            synonyms: ["decorate", "embellish", "adorn", "trim"],
            phrases: ["garnish with parsley", "edible garnish", "garnish platter"],
            academicUse: "Used in culinary presentation discussions and food styling contexts."
        },
        {
            word: "al dente",
            definition: "Cooked so as to be still firm when bitten, typically referring to pasta",
            example: "Cook the pasta until it's al dente, not soft.",
            synonyms: ["firm to the bite", "slightly firm", "undercooked"],
            phrases: ["perfectly al dente", "cook until al dente", "al dente texture"],
            academicUse: "Italian culinary term frequently used in cooking instruction and food criticism."
        },
        {
            word: "appetizer",
            definition: "A small dish of food or a drink taken before a meal to stimulate one's appetite",
            example: "We ordered several appetizers to share before the main course.",
            synonyms: ["starter", "hors d'oeuvre", "canapé", "antipasto"],
            phrases: ["light appetizer", "appetizer platter", "signature appetizer"],
            academicUse: "Used in menu development, restaurant management, and culinary arts discussions."
        }
    ];

    // 托福核心词汇
    const toeflVocabulary = [
        {
            word: "meticulous",
            definition: "Showing great attention to detail; very careful and precise",
            example: "She was meticulous in her preparation for the exam.",
            synonyms: ["careful", "thorough", "precise", "scrupulous"],
            phrases: ["meticulous attention to detail", "meticulous planning", "meticulous research"],
            academicUse: "Often used in academic contexts to describe thorough research or careful methodology."
        },
        {
            word: "mitigate",
            definition: "Make less severe, serious, or painful",
            example: "The new policies are designed to mitigate the effects of climate change.",
            synonyms: ["alleviate", "reduce", "diminish", "moderate"],
            phrases: ["mitigate risk", "mitigate damage", "mitigating factors"],
            academicUse: "Commonly used in environmental science, policy studies, and risk management discussions."
        },
        {
            word: "aggregate",
            definition: "A whole formed by combining several elements",
            example: "The aggregate of these small changes led to a significant improvement.",
            synonyms: ["total", "sum", "whole", "entirety"],
            phrases: ["in the aggregate", "aggregate data", "aggregate demand"],
            academicUse: "Frequently used in economics, statistics, and data analysis contexts."
        },
        {
            word: "corroborate",
            definition: "Confirm or give support to a statement, theory, or finding",
            example: "The new evidence corroborates the original hypothesis.",
            synonyms: ["confirm", "verify", "substantiate", "validate"],
            phrases: ["corroborating evidence", "corroborate a claim", "mutually corroborating"],
            academicUse: "Important in research methodology and academic argumentation."
        },
        {
            word: "disparate",
            definition: "Essentially different in kind; not allowing comparison",
            example: "The committee brought together experts from disparate fields.",
            synonyms: ["different", "dissimilar", "diverse", "contrasting"],
            phrases: ["disparate elements", "disparate groups", "disparate approaches"],
            academicUse: "Used in discussions about interdisciplinary research and comparative studies."
        }
    ];

    // 商务英语词汇
    const businessVocabulary = [
        {
            word: "acquisition",
            definition: "The buying or obtaining of assets or objects",
            example: "The company announced the acquisition of its smaller competitor.",
            synonyms: ["purchase", "takeover", "buyout", "procurement"],
            phrases: ["merger and acquisition", "acquisition strategy", "asset acquisition"],
            academicUse: "Central term in corporate finance, business strategy, and organizational studies."
        },
        {
            word: "diversify",
            definition: "Enlarge or vary a range of products or field of operation",
            example: "The company plans to diversify its product line to reduce market risk.",
            synonyms: ["branch out", "expand", "vary", "broaden"],
            phrases: ["diversify investments", "diversify revenue streams", "diversification strategy"],
            academicUse: "Important concept in business strategy, portfolio management, and risk analysis."
        },
        {
            word: "leverage",
            definition: "Use borrowed capital for an investment, expecting the profits to be greater than the interest payable",
            example: "They leveraged their existing customer base to launch the new service.",
            synonyms: ["utilize", "exploit", "use", "employ"],
            phrases: ["financial leverage", "leverage ratio", "leverage resources"],
            academicUse: "Fundamental concept in finance, accounting, and business strategy discussions."
        },
        {
            word: "stakeholder",
            definition: "A person with an interest or concern in something, especially a business",
            example: "The company held a meeting to address stakeholder concerns about the new policy.",
            synonyms: ["interested party", "participant", "investor", "shareholder"],
            phrases: ["key stakeholders", "stakeholder engagement", "stakeholder analysis"],
            academicUse: "Central to discussions of corporate governance, business ethics, and organizational management."
        },
        {
            word: "scalable",
            definition: "Able to be changed in size or scale, especially with reference to a business model",
            example: "We need to develop more scalable solutions as the company grows.",
            synonyms: ["expandable", "flexible", "adaptable", "adjustable"],
            phrases: ["scalable business model", "scalable infrastructure", "scalable technology"],
            academicUse: "Important in discussions of business growth, technology development, and operational efficiency."
        }
    ];

    // 雅思词汇
    const ieltsVocabulary = [
        {
            word: "unprecedented",
            definition: "Never done or known before",
            example: "The country is facing unprecedented levels of economic growth.",
            synonyms: ["unparalleled", "unmatched", "exceptional", "extraordinary"],
            phrases: ["unprecedented change", "unprecedented opportunity", "unprecedented challenges"],
            academicUse: "Frequently used in historical analysis, trend reporting, and comparative studies."
        },
        {
            word: "sustainable",
            definition: "Able to be maintained at a certain rate or level; conserving an ecological balance",
            example: "The company is committed to sustainable development practices.",
            synonyms: ["maintainable", "viable", "renewable", "eco-friendly"],
            phrases: ["sustainable growth", "environmentally sustainable", "sustainable practices"],
            academicUse: "Central to environmental science, economic development, and corporate responsibility discussions."
        },
        {
            word: "controversial",
            definition: "Giving rise or likely to give rise to controversy or public disagreement",
            example: "The new policy has proven to be highly controversial.",
            synonyms: ["disputed", "contentious", "debatable", "divisive"],
            phrases: ["controversial issue", "controversial figure", "politically controversial"],
            academicUse: "Used in discussions of ethics, politics, and social issues in academic writing."
        },
        {
            word: "phenomenon",
            definition: "A fact or situation that is observed to exist or happen, especially one whose cause is in question",
            example: "Scientists are studying the phenomenon of global warming.",
            synonyms: ["occurrence", "event", "happening", "circumstance"],
            phrases: ["natural phenomenon", "social phenomenon", "unusual phenomenon"],
            academicUse: "Widely used across scientific disciplines to describe observable events or patterns."
        },
        {
            word: "fundamental",
            definition: "Forming a necessary base or core; of central importance",
            example: "Understanding these principles is fundamental to mastering the subject.",
            synonyms: ["basic", "essential", "primary", "central"],
            phrases: ["fundamental concept", "fundamental rights", "fundamental change"],
            academicUse: "Used across academic disciplines to identify core concepts and essential principles."
        }
    ];

    // 所有词汇集合
    const vocabularyCollections = {
        'academic': academicVocabulary,
        'food': foodVocabulary,
        'toefl': toeflVocabulary,
        'business': businessVocabulary,
        'ielts': ieltsVocabulary
    };

    // 从URL获取类别参数
    function getCategoryFromUrl() {
        const urlParams = new URLSearchParams(window.location.search);
        const category = urlParams.get('category');
        return vocabularyCollections[category] ? category : 'academic'; // 默认为学术词汇
    }

    // 当前选中的词汇类别（从URL参数获取，如果没有则默认为学术词汇）
    let currentCategory = getCategoryFromUrl();

    // 获取当前词汇列表
    function getCurrentVocabulary() {
        return vocabularyCollections[currentCategory];
    }

    // DOM elements - 修正选择器以匹配HTML结构
    const wordsList = document.getElementById('wordsList');
    const wordDetailsModal = document.getElementById('wordDetailsModal');
    const modalWordTitle = document.getElementById('modalWordTitle');
    const modalDefinition = document.getElementById('modalDefinition');
    const modalExample = document.getElementById('modalExample');
    const modalSynonyms = document.getElementById('modalSynonyms');
    const modalPhrases = document.getElementById('modalPhrases');
    const closeModalBtn = document.getElementById('closeModalBtn');

    // 模式相关DOM元素
    const listModeTab = document.querySelector('.mode-tab[data-mode="list"]');
    const learnModeTab = document.querySelector('.mode-tab[data-mode="learn"]');
    const testModeTab = document.querySelector('.mode-tab[data-mode="test"]');

    const listModeContent = document.getElementById('listMode');
    const learnModeContent = document.getElementById('learnMode');
    const testModeContent = document.getElementById('testMode');

    // 学习模式相关元素
    const currentWordElement = document.getElementById('currentWord');
    const currentDefinitionElement = document.getElementById('currentDefinition');
    const currentExampleElement = document.getElementById('currentExample');
    const showMeaningBtn = document.getElementById('showMeaningBtn');
    const meaningSection = document.getElementById('meaningSection');
    const nextWordBtn = document.getElementById('nextWordBtn');
    const responseButtons = document.getElementById('responseButtons');

    // 测试模式相关元素
    const testWord = document.getElementById('testWord');
    const testOptions = document.getElementById('testOptions');
    const submitAnswerBtn = document.getElementById('submitAnswerBtn');
    const nextQuestionBtn = document.getElementById('nextQuestionBtn');
    const testFeedback = document.getElementById('testFeedback');
    const correctFeedback = document.getElementById('correctFeedback');
    const incorrectFeedback = document.getElementById('incorrectFeedback');
    const correctAnswer = document.getElementById('correctAnswer');
    const testProgress = document.querySelector('.test-progress .progress-text');
    const testProgressFill = document.querySelector('.test-progress .progress-fill');

    // 初始化用户进度
    let userProgress = {
        learnedWords: {
            'academic': academicVocabulary.slice(0, 2).map(item => item.word),
            'food': foodVocabulary.slice(0, 1).map(item => item.word),
            'toefl': toeflVocabulary.slice(0, 1).map(item => item.word),
            'business': businessVocabulary.slice(0, 1).map(item => item.word),
            'ielts': ieltsVocabulary.slice(0, 1).map(item => item.word)
        },
        positions: {
            'academic': 0,
            'food': 0,
            'toefl': 0,
            'business': 0,
            'ielts': 0
        },
        testPosition: 0,
        testQuestions: [],
        correctAnswers: 0,
        totalQuestions: 10
    };

    // 获取当前词汇的学习位置
    function getCurrentPosition() {
        return userProgress.positions[currentCategory];
    }

    // 设置当前词汇的学习位置
    function setCurrentPosition(position) {
        userProgress.positions[currentCategory] = position;
    }

    // 获取当前词汇的已学习单词
    function getLearnedWords() {
        return userProgress.learnedWords[currentCategory] || [];
    }

    // 添加当前词汇的已学习单词
    function addLearnedWord(word) {
        if (!userProgress.learnedWords[currentCategory]) {
            userProgress.learnedWords[currentCategory] = [];
        }
        if (!userProgress.learnedWords[currentCategory].includes(word)) {
            userProgress.learnedWords[currentCategory].push(word);
        }
    }

    // 切换词汇类别
    function switchCategory(categoryId) {
        if (vocabularyCollections[categoryId]) {
            currentCategory = categoryId;

            // 更新页面标题和描述
            const categoryInfo = vocabularyCategories.find(cat => cat.id === categoryId);
            const headerTitle = document.querySelector('.learn-header-content h1');
            const headerDescription = document.querySelector('.learn-header-content p');

            if (headerTitle && categoryInfo) {
                headerTitle.textContent = categoryInfo.name;
            }

            if (headerDescription && categoryInfo) {
                headerDescription.textContent = categoryInfo.description;
            }

            // 更新学习统计数据
            updateCategoryStats();

            // 更新选择器状态
            updateCategorySelectorState();

            // 更新快捷按钮状态
            updateQuickLinksState();

            // 刷新当前模式
            const activeTab = document.querySelector('.mode-tab.active');
            if (activeTab) {
                switchToMode(activeTab.getAttribute('data-mode'));
            } else {
                switchToMode('list');
            }
        }
    }

    // 更新类别选择器状态
    function updateCategorySelectorState() {
        const categorySelector = document.getElementById('categorySelector');
        if (categorySelector) {
            categorySelector.value = currentCategory;
        }
    }

    // 更新快捷链接状态
    function updateQuickLinksState() {
        const quickLinks = document.querySelectorAll('.category-link');
        if (quickLinks.length) {
            quickLinks.forEach(link => {
                const linkCategory = link.getAttribute('data-category');
                if (linkCategory === currentCategory) {
                    link.classList.add('active');
                } else {
                    link.classList.remove('active');
                }
            });
        }
    }

    // 更新类别统计数据
    function updateCategoryStats() {
        const categoryInfo = vocabularyCategories.find(cat => cat.id === currentCategory);
        const statItems = document.querySelectorAll('.learn-stat-item');

        if (categoryInfo && statItems.length >= 3) {
            // 更新总词数
            const wordCountElement = statItems[0].querySelector('span');
            if (wordCountElement) {
                wordCountElement.textContent = `${categoryInfo.totalWords}词`;
            }

            // 更新难度级别
            const levelElement = statItems[1].querySelector('span');
            if (levelElement) {
                levelElement.textContent = categoryInfo.level;
            }

            // 更新学习进度百分比
            const learnedPercent = Math.round((getLearnedWords().length / getCurrentVocabulary().length) * 100);
            const progressElement = statItems[2].querySelector('span');
            if (progressElement) {
                progressElement.textContent = `已学${learnedPercent}%`;
            }
        }
    }

    // 创建词汇类别选择器
    function createCategorySelector() {
        const breadcrumbElement = document.querySelector('.breadcrumb');
        if (!breadcrumbElement) return;

        // 检查是否已存在选择器，避免重复创建
        if (document.querySelector('.category-selector-container')) {
            return;
        }

        const categorySelectorContainer = document.createElement('div');
        categorySelectorContainer.className = 'category-selector-container';
        categorySelectorContainer.innerHTML = `
            <label for="categorySelector">切换词汇类别：</label>
            <select id="categorySelector" class="category-selector"></select>
        `;

        breadcrumbElement.parentNode.insertBefore(categorySelectorContainer, breadcrumbElement.nextSibling);

        const categorySelector = document.getElementById('categorySelector');
        if (categorySelector) {
            // 清空现有选项
            categorySelector.innerHTML = '';

            // 添加新选项
            vocabularyCategories.forEach(category => {
                const option = document.createElement('option');
                option.value = category.id;
                option.textContent = category.name;
                option.selected = category.id === currentCategory;
                categorySelector.appendChild(option);
            });

            // 移除旧事件监听器（如果有）
            categorySelector.removeEventListener('change', onCategorySelectorChange);

            // 添加新事件监听器
            categorySelector.addEventListener('change', onCategorySelectorChange);
        }
    }

    // 选择器变更事件处理函数
    function onCategorySelectorChange() {
        const categoryId = this.value;
        if (categoryId && categoryId !== currentCategory) {
            switchCategory(categoryId);
        }
    }

    // 显示词汇列表
    function displayVocabularyList() {
        const vocabulary = getCurrentVocabulary();
        const learnedWords = getLearnedWords();

        if (!wordsList) return;

        wordsList.innerHTML = '';
        vocabulary.forEach((item, index) => {
            const isLearned = learnedWords.includes(item.word);
            const wordElement = document.createElement('div');
            wordElement.className = 'vocabulary-item';

            wordElement.innerHTML = `
                <div class="word-col">${item.word}</div>
                <div class="phonetic-col">/Sample/</div>
                <div class="meaning-col">${item.definition.substring(0, 50)}...</div>
                <div class="status-col">${isLearned ? '<span class="status-learned">已学习</span>' : '<span class="status-new">未学习</span>'}</div>
                <div class="actions-col">
                    <button class="details-btn">详情</button>
                    <button class="add-to-review-btn">复习</button>
                </div>
            `;

            wordElement.querySelector('.details-btn').addEventListener('click', () => {
                showWordDetails(index);
            });

            wordsList.appendChild(wordElement);
        });
    }

    // 显示单词详情
    function showWordDetails(index) {
        const vocabulary = getCurrentVocabulary();
        const word = vocabulary[index];

        modalWordTitle.textContent = word.word;
        modalDefinition.textContent = word.definition;
        modalExample.textContent = word.example;

        // 清除并添加同义词标签
        modalSynonyms.innerHTML = '';
        word.synonyms.forEach(synonym => {
            const synonymTag = document.createElement('span');
            synonymTag.className = 'synonym-tag';
            synonymTag.textContent = synonym;
            modalSynonyms.appendChild(synonymTag);
        });

        // 清除并添加词组
        modalPhrases.innerHTML = '';
        word.phrases.forEach(phrase => {
            const phraseElement = document.createElement('div');
            phraseElement.className = 'phrase-item';
            phraseElement.innerHTML = `
                <p class="phrase">${phrase}</p>
                <p class="phrase-meaning">示例词组</p>
            `;
            modalPhrases.appendChild(phraseElement);
        });

        // 显示模态框
        wordDetailsModal.style.display = 'block';
    }

    // 关闭模态框
    if (closeModalBtn) {
        closeModalBtn.addEventListener('click', () => {
            wordDetailsModal.style.display = 'none';
        });
    }

    // 点击模态框外部关闭
    window.addEventListener('click', (event) => {
        if (event.target === wordDetailsModal) {
            wordDetailsModal.style.display = 'none';
        }
    });

    // 学习模式功能
    function startLearnMode() {
        // 重置当前位置
        setCurrentPosition(0);
        displayCurrentLearningWord();

        // 隐藏释义部分，等待用户点击显示
        if (meaningSection) {
            meaningSection.classList.add('hidden');
        }
    }

    function displayCurrentLearningWord() {
        const vocabulary = getCurrentVocabulary();
        const currentPos = getCurrentPosition();
        const currentWord = vocabulary[currentPos];

        if (currentWordElement) {
            currentWordElement.textContent = currentWord.word;
        }

        if (currentDefinitionElement) {
            currentDefinitionElement.textContent = currentWord.definition;
        }

        if (currentExampleElement) {
            currentExampleElement.textContent = currentWord.example;
        }

        // 更新学习进度
        updateLearnProgress();
    }

    function updateLearnProgress() {
        const vocabulary = getCurrentVocabulary();
        const currentPos = getCurrentPosition();

        const progressElement = document.querySelector('.learn-mode-header .progress-text');
        const progressFillElement = document.querySelector('.learn-mode-header .progress-fill');

        if (progressElement) {
            progressElement.textContent = `${currentPos + 1}/${vocabulary.length}`;
        }

        if (progressFillElement) {
            const progressPercentage = ((currentPos + 1) / vocabulary.length) * 100;
            progressFillElement.style.width = `${progressPercentage}%`;
        }
    }

    // 显示/隐藏单词释义
    if (showMeaningBtn) {
        showMeaningBtn.addEventListener('click', function() {
            if (meaningSection) {
                meaningSection.classList.toggle('hidden');
                this.textContent = meaningSection.classList.contains('hidden') ? '显示释义' : '隐藏释义';
            }
        });
    }

    // 下一个单词
    if (nextWordBtn) {
        nextWordBtn.addEventListener('click', function() {
            moveToNextLearningWord();
        });
    }

    // 响应按钮（困难、记住了、简单）
    if (responseButtons) {
        const buttons = responseButtons.querySelectorAll('button');
        buttons.forEach(button => {
            button.addEventListener('click', function() {
                const vocabulary = getCurrentVocabulary();
                const currentPos = getCurrentPosition();

                if (this.classList.contains('normal-btn') || this.classList.contains('easy-btn')) {
                    // 如果用户选择"记住了"或"简单"，则将单词标记为已学习
                    const currentWord = vocabulary[currentPos].word;
                    addLearnedWord(currentWord);

                    // 更新学习进度百分比
                    updateCategoryStats();
                }
                moveToNextLearningWord();
            });
        });
    }

    function moveToNextLearningWord() {
        const vocabulary = getCurrentVocabulary();
        const currentPos = getCurrentPosition();

        // 更新位置，循环到列表开头
        setCurrentPosition((currentPos + 1) % vocabulary.length);
        displayCurrentLearningWord();

        // 重置显示状态
        if (meaningSection) {
            meaningSection.classList.add('hidden');
        }

        if (showMeaningBtn) {
            showMeaningBtn.textContent = '显示释义';
        }
    }

    // 测试模式功能
    function startTestMode() {
        // 重置测试状态
        userProgress.testPosition = 0;
        userProgress.correctAnswers = 0;
        userProgress.testQuestions = generateTestQuestions();

        displayCurrentTestQuestion();

        // 更新测试进度
        updateTestProgress();
    }

    function generateTestQuestions() {
        // 打乱词汇顺序
        const vocabulary = getCurrentVocabulary();
        const shuffledWords = [...vocabulary].sort(() => 0.5 - Math.random());

        // 选择前10个(或所有)词汇作为测试题
        return shuffledWords.slice(0, Math.min(10, shuffledWords.length));
    }

    function displayCurrentTestQuestion() {
        if (userProgress.testPosition >= userProgress.testQuestions.length) {
            showTestResults();
            return;
        }

        const currentQuestion = userProgress.testQuestions[userProgress.testPosition];

        if (testWord) {
            testWord.textContent = currentQuestion.word;
        }

        // 生成答案选项（1个正确，3个错误）
        if (testOptions) {
            const options = [currentQuestion.definition]; // 正确选项

            // 添加其他单词的定义作为干扰项
            const vocabulary = getCurrentVocabulary();
            const otherDefinitions = vocabulary
                .filter(w => w.word !== currentQuestion.word)
                .map(w => w.definition)
                .sort(() => 0.5 - Math.random())
                .slice(0, 3);

            options.push(...otherDefinitions);

            // 打乱选项顺序
            const shuffledOptions = [...options].sort(() => 0.5 - Math.random());

            // 清除现有选项
            testOptions.innerHTML = '';

            // 添加新选项
            shuffledOptions.forEach((option, index) => {
                const optionElement = document.createElement('div');
                optionElement.className = 'test-option';
                optionElement.innerHTML = `
                    <input type="radio" name="answer" id="option${index+1}" value="${option === currentQuestion.definition}">
                    <label for="option${index+1}">${option}</label>
                `;
                testOptions.appendChild(optionElement);
            });
        }

        // 重置反馈区域
        if (testFeedback) {
            testFeedback.classList.add('hidden');
        }

        if (correctFeedback) {
            correctFeedback.classList.add('hidden');
        }

        if (incorrectFeedback) {
            incorrectFeedback.classList.add('hidden');
        }

        // 显示提交按钮，隐藏下一题按钮
        if (submitAnswerBtn) {
            submitAnswerBtn.classList.remove('hidden');
        }

        if (nextQuestionBtn) {
            nextQuestionBtn.classList.add('hidden');
        }
    }

    function updateTestProgress() {
        // 更新进度文本
        if (testProgress) {
            testProgress.textContent = `${userProgress.testPosition + 1}/${userProgress.testQuestions.length}`;
        }

        // 更新进度条
        if (testProgressFill) {
            const progressPercentage = ((userProgress.testPosition + 1) / userProgress.testQuestions.length) * 100;
            testProgressFill.style.width = `${progressPercentage}%`;
        }
    }

    // 提交答案
    if (submitAnswerBtn) {
        submitAnswerBtn.addEventListener('click', function() {
            const selectedOption = document.querySelector('input[name="answer"]:checked');

            if (!selectedOption) {
                alert('请选择一个答案');
                return;
            }

            const isCorrect = selectedOption.value === 'true';
            const currentQuestion = userProgress.testQuestions[userProgress.testPosition];

            // 显示反馈
            if (testFeedback) {
                testFeedback.classList.remove('hidden');
            }

            if (isCorrect) {
                userProgress.correctAnswers++;
                if (correctFeedback) {
                    correctFeedback.classList.remove('hidden');
                }
            } else {
                if (incorrectFeedback) {
                    incorrectFeedback.classList.remove('hidden');
                }
                if (correctAnswer) {
                    correctAnswer.textContent = currentQuestion.definition;
                }
            }

            // 隐藏提交按钮，显示下一题按钮
            this.classList.add('hidden');
            if (nextQuestionBtn) {
                nextQuestionBtn.classList.remove('hidden');
            }
        });
    }

    // 下一道题
    if (nextQuestionBtn) {
        nextQuestionBtn.addEventListener('click', function() {
            userProgress.testPosition++;
            updateTestProgress();
            displayCurrentTestQuestion();
        });
    }

    function showTestResults() {
        // 创建测试结果显示
        if (testModeContent) {
            const resultPercentage = Math.round((userProgress.correctAnswers / userProgress.testQuestions.length) * 100);

            let resultMessage = '';
            if (resultPercentage >= 90) {
                resultMessage = '太棒了！你对这些词汇有很好的掌握。';
            } else if (resultPercentage >= 70) {
                resultMessage = '做得不错！继续练习，你将很快掌握这些词汇。';
            } else {
                resultMessage = '继续努力！多练习这些词汇以提高你的语言能力。';
            }

            const categoryInfo = vocabularyCategories.find(cat => cat.id === currentCategory);
            const categoryName = categoryInfo ? categoryInfo.name : '词汇';

            const resultsHTML = `
                <div class="test-results-container">
                    <h3>${categoryName}测试结果</h3>
                    <div class="result-circle">
                        <div class="result-percentage">${resultPercentage}%</div>
                        <div class="result-text">正确率</div>
                    </div>
                    <p class="result-details">你答对了 ${userProgress.correctAnswers} 道题，共 ${userProgress.testQuestions.length} 道题。</p>
                    <p class="result-message">${resultMessage}</p>
                    <div class="result-actions">
                        <button id="retakeTestBtn" class="btn-primary">重新测试</button>
                        <button id="backToListFromResultBtn" class="btn-secondary">返回列表</button>
                    </div>
                </div>
            `;

            testModeContent.innerHTML = resultsHTML;

            // 添加按钮事件监听器
            document.getElementById('retakeTestBtn').addEventListener('click', startTestMode);
            document.getElementById('backToListFromResultBtn').addEventListener('click', function() {
                switchToMode('list');
            });
        }
    }

    // 切换学习模式
    function switchToMode(mode) {
        const modeTabs = document.querySelectorAll('.mode-tab');
        const modeContents = document.querySelectorAll('.mode-content');

        // 移除所有活动状态
        modeTabs.forEach(tab => tab.classList.remove('active'));
        modeContents.forEach(content => content.classList.remove('active'));

        // 设置选定的模式为活动状态
        const selectedTab = document.querySelector(`.mode-tab[data-mode="${mode}"]`);
        const selectedContent = document.getElementById(`${mode}Mode`);

        if (selectedTab) selectedTab.classList.add('active');
        if (selectedContent) selectedContent.classList.add('active');

        // 根据模式初始化内容
        if (mode === 'learn') {
            startLearnMode();
        } else if (mode === 'test') {
            startTestMode();
        } else if (mode === 'list') {
            displayVocabularyList();
        }
    }

    // 为模式切换标签添加事件监听器
    const modeTabs = document.querySelectorAll('.mode-tab');
    modeTabs.forEach(tab => {
        tab.addEventListener('click', function() {
            const mode = this.getAttribute('data-mode');
            switchToMode(mode);
        });
    });

    // 添加类别切换快捷方式
    function addCategoryQuickLinks() {
        const learnHeader = document.querySelector('.learn-header-content');
        if (!learnHeader) return;

        // 检查是否已存在快捷链接，避免重复创建
        if (learnHeader.querySelector('.category-quick-links')) {
            // 更新现有快捷链接的活动状态
            updateQuickLinksState();
            return;
        }

        const quickLinksContainer = document.createElement('div');
        quickLinksContainer.className = 'category-quick-links';

        let linksHTML = '<div class="quick-links-label">快速切换：</div><div class="quick-links-buttons">';
        vocabularyCategories.forEach(category => {
            linksHTML += `<button class="category-link ${category.id === currentCategory ? 'active' : ''}" data-category="${category.id}">
                <i class="fas ${category.iconClass}"></i> ${category.name}
            </button>`;
        });
        linksHTML += '</div>';

        quickLinksContainer.innerHTML = linksHTML;
        learnHeader.appendChild(quickLinksContainer);

        // 添加事件监听器
        const categoryLinks = document.querySelectorAll('.category-link');
        categoryLinks.forEach(link => {
            // 移除旧事件监听器（如果有）
            link.removeEventListener('click', onCategoryLinkClick);

            // 添加新事件监听器
            link.addEventListener('click', onCategoryLinkClick);
        });
    }

    // 类别链接点击事件处理函数
    function onCategoryLinkClick() {
        const categoryId = this.getAttribute('data-category');
        if (categoryId && categoryId !== currentCategory) {
            switchCategory(categoryId);
        }
    }

    // 初始化页面
    function initPage() {
        // 创建类别选择器
        createCategorySelector();

        // 添加类别快捷链接
        addCategoryQuickLinks();

        // 显示词汇列表
        displayVocabularyList();

        // 更新类别统计数据
        updateCategoryStats();

        // 设置默认模式
        switchToMode('list');

        // 添加CSS样式
        addCustomStyles();
    }

    // 添加自定义样式
    function addCustomStyles() {
        const styleElement = document.createElement('style');
        styleElement.textContent = `
            .category-selector-container {
                margin: 15px 0;
                display: flex;
                align-items: center;
            }
            
            .category-selector {
                padding: 8px 12px;
                border-radius: 4px;
                border: 1px solid #ddd;
                background-color: white;
                margin-left: 10px;
                font-family: 'Poppins', sans-serif;
            }
            
            .category-quick-links {
                margin-top: 15px;
                display: flex;
                flex-direction: column;
                gap: 10px;
            }
            
            .quick-links-label {
                font-weight: 500;
            }
            
            .quick-links-buttons {
                display: flex;
                flex-wrap: wrap;
                gap: 8px;
            }
            
            .category-link {
                background-color: #f5f5f5;
                border: 1px solid #ddd;
                border-radius: 4px;
                padding: 6px 12px;
                cursor: pointer;
                font-size: 0.9rem;
                transition: all 0.2s;
                display: flex;
                align-items: center;
                gap: 6px;
            }
            
            .category-link:hover {
                background-color: #e9e9e9;
            }
            
            .category-link.active {
                background-color: #4a6cf7;
                color: white;
                border-color: #4a6cf7;
            }
            
            @media (max-width: 768px) {
                .quick-links-buttons {
                    flex-direction: column;
                }
            }
        `;

        document.head.appendChild(styleElement);
    }

    // 更新页面上的"返回"链接，添加当前类别参数
    function updateBreadcrumbLinks() {
        const breadcrumbLinks = document.querySelectorAll('.breadcrumb a');
        breadcrumbLinks.forEach(link => {
            const href = link.getAttribute('href');
            if (href && href.includes('categories')) {
                const updatedHref = href.includes('?') ?
                    `${href}&category=${currentCategory}` :
                    `${href}?category=${currentCategory}`;
                link.setAttribute('href', updatedHref);
            }
        });
    }

    // 辅助函数：生成带类别参数的URL
    function generateCategoryUrl(categoryId) {
        const currentUrl = window.location.pathname;
        return `${currentUrl}?category=${categoryId}`;
    }

    // 添加类别切换链接更新功能
    function setupCategoryLinks() {
        // 在初始页面加载时执行一次
        updateBreadcrumbLinks();

        // 当类别改变时也要更新
        const originalSwitchCategory = switchCategory;
        switchCategory = function(categoryId) {
            originalSwitchCategory(categoryId);

            // 更新URL但不刷新页面
            const newUrl = generateCategoryUrl(categoryId);
            window.history.pushState({category: categoryId}, '', newUrl);

            // 更新导航链接
            updateBreadcrumbLinks();
        };

        // 处理浏览器前进/后退按钮
        window.addEventListener('popstate', function(event) {
            if (event.state && event.state.category) {
                originalSwitchCategory(event.state.category);
            }
        });
    }

    // 初始化页面
    initPage();

    // 设置类别链接
    setupCategoryLinks();
}); 