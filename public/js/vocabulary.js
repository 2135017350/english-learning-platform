// Vocabulary.js - Functionality for the VocaLearn Pro Vocabulary Platform

// 快速复习单词数据 - 移到全局范围
const reviewWords = [
    {
        word: "Ambiguous",
        phonetic: "/æmˈbɪɡjuəs/",
        meaning: "模棱两可的，含糊不清的",
        definition: "Having more than one possible meaning or interpretation; not clear or decided.",
        example: "His answer was ambiguous and difficult to interpret.",
        exampleTranslation: "他的回答模棱两可，难以理解。"
    },
    {
        word: "Pragmatic",
        phonetic: "/præɡˈmætɪk/",
        meaning: "务实的，实际的",
        definition: "Dealing with things sensibly and realistically in a way that is based on practical rather than theoretical considerations.",
        example: "We need a pragmatic approach to solving this problem.",
        exampleTranslation: "我们需要一种务实的方法来解决这个问题。"
    },
    {
        word: "Enhance",
        phonetic: "/ɪnˈhɑːns/",
        meaning: "提高，增强",
        definition: "To increase or improve the quality, value, or status of someone or something.",
        example: "Regular exercise enhances both physical and mental health.",
        exampleTranslation: "定期锻炼可以增强身心健康。"
    },
    {
        word: "Consensus",
        phonetic: "/kənˈsensəs/",
        meaning: "共识，一致",
        definition: "A general agreement or view shared by all or most of those concerned.",
        example: "There is a growing consensus among scientists about climate change.",
        exampleTranslation: "科学家们对气候变化的共识越来越多。"
    },
    {
        word: "Profound",
        phonetic: "/prəˈfaʊnd/",
        meaning: "深刻的，意义深远的",
        definition: "Very great or intense; having deep insight or understanding.",
        example: "The experience had a profound effect on her life.",
        exampleTranslation: "这次经历对她的生活产生了深远的影响。"
    }
];

// 当前复习单词索引 - 移到全局范围
let currentReviewIndex = 0;

// 声明全局变量，供函数使用
let globalMeaningSection, globalResponseButtons;

// 显示当前复习单词
function displayReviewWord() {
    const currentWord = reviewWords[currentReviewIndex];
    const wordText = document.querySelector('.word-display .word-text');
    const phoneticText = document.querySelector('.word-display .phonetic');
    const meaningText = document.querySelector('.word-meaning');
    const definitionText = document.querySelector('.word-definition');
    const exampleEnglish = document.querySelector('.example-sentence .english');
    const exampleChinese = document.querySelector('.example-sentence .chinese');
    const progressText = document.querySelector('.review-progress');

    // 更新单词内容
    if (wordText) wordText.textContent = currentWord.word;
    if (phoneticText) phoneticText.textContent = currentWord.phonetic;
    if (meaningText) meaningText.textContent = currentWord.meaning;
    if (definitionText) definitionText.textContent = currentWord.definition;
    if (exampleEnglish) exampleEnglish.textContent = currentWord.example;
    if (exampleChinese) exampleChinese.textContent = currentWord.exampleTranslation;

    // 更新进度
    if (progressText) {
        progressText.textContent = `${currentReviewIndex + 1}/${reviewWords.length}`;
    }

    // 重置显示状态 - 使用全局变量
    if (globalMeaningSection) {
        globalMeaningSection.classList.add('hidden');
    }

    // 重置显示释义按钮状态
    const showMeaningBtn = document.getElementById('showMeaning');
    if (showMeaningBtn) {
        showMeaningBtn.textContent = '显示释义';
        showMeaningBtn.classList.remove('hidden');
    }

    // 显示回答按钮（不再隐藏，让用户可以直接选择难度）
    if (globalResponseButtons) {
        globalResponseButtons.classList.remove('hidden');
    }
}

// 切换到下一个单词
function moveToNextReviewWord() {
    currentReviewIndex = (currentReviewIndex + 1) % reviewWords.length;
    displayReviewWord();
}

// 等待DOM完全加载
document.addEventListener('DOMContentLoaded', () => {
    // 导航栏滚动效果
    const navbar = document.querySelector('.modern-navbar') || document.querySelector('.navbar');
    const backToTop = document.getElementById('backToTop');

    // 导航栏切换 - 更新选择器以匹配实际HTML结构
    // 基于控制台输出，尝试更多可能的选择器
    const navToggle = document.querySelector('.navbar-toggler') ||
        document.querySelector('.menu-toggle') ||
        document.querySelector('button[data-bs-toggle="collapse"]') ||
        document.querySelector('.navbar-toggle') ||
        document.querySelector('.menu-icon');

    const navbarContent = document.querySelector('#navbarNav') ||
        document.querySelector('.navbar-collapse') ||
        document.querySelector('.navbar-content');

    if (navToggle && navbarContent) {
        // 记录找到的元素，帮助调试
        console.log('找到导航栏元素:', {
            toggle: navToggle,
            content: navbarContent
        });

        navToggle.addEventListener('click', (event) => {
            // 阻止事件冒泡，确保不会触发document点击事件
            event.stopPropagation();

            // 切换导航栏显示状态
            navbarContent.classList.toggle('show');
            navToggle.classList.toggle('active');

            // 添加背景模糊效果
            document.body.classList.toggle('navbar-open');

            console.log('导航切换已点击，当前状态:', {
                toggle: navToggle.classList.value,
                content: navbarContent.classList.value
            });
        });
    } else {
        // 提供更详细的错误信息
        console.error('未找到导航栏元素:', {
            'navbar-toggler': document.querySelector('.navbar-toggler'),
            'button[data-bs-toggle]': document.querySelector('button[data-bs-toggle="collapse"]'),
            'menu-toggle': document.querySelector('.menu-toggle'),
            'navbar-toggle': document.querySelector('.navbar-toggle'),
            'menu-icon': document.querySelector('.menu-icon'),
            'navbarContent': document.querySelector('#navbarNav'),
            'navbar-collapse': document.querySelector('.navbar-collapse'),
            'navbar-content': document.querySelector('.navbar-content')
        });

        // 尝试获取所有可能的按钮，找出可能的导航切换按钮
        const allButtons = document.querySelectorAll('button');
        console.log('页面上的所有按钮:', Array.from(allButtons).map(btn => ({
            element: btn,
            classes: btn.className,
            id: btn.id,
            html: btn.outerHTML.slice(0, 100) // 只显示前100个字符，避免过长
        })));
    }

    // 确保点击菜单外部区域可以关闭菜单
    document.addEventListener('click', function(event) {
        if (navbarContent && navbarContent.classList.contains('show') ||
            navbarContent.classList.contains('active') ||
            navbarContent.classList.contains('open')) {

            // 如果点击的不是导航栏内部元素且不是切换按钮，则关闭导航栏
            if (!navbarContent.contains(event.target) && event.target !== navToggle) {
                navbarContent.classList.remove('show', 'active', 'open');
                navToggle.classList.remove('active');
                document.body.classList.remove('navbar-open');
            }
        }
    });

    // 滚动监听
    window.addEventListener('scroll', () => {
        // 导航栏滚动效果 - 使用多个可能的类名
        if (navbar && window.scrollY > 50) {
            navbar.classList.add('navbar-scrolled');
            navbar.classList.add('scrolled');
        } else if (navbar) {
            navbar.classList.remove('navbar-scrolled');
            navbar.classList.remove('scrolled');
        }

        // 回到顶部按钮显示/隐藏
        if (backToTop && window.scrollY > 500) {
            backToTop.classList.add('visible');
        } else if (backToTop) {
            backToTop.classList.remove('visible');
        }
    });

    // 回到顶部按钮点击事件
    if (backToTop) {
        backToTop.addEventListener('click', () => {
            window.scrollTo({
                top: 0,
                behavior: 'smooth'
            });
        });
    }

    // 分类筛选功能
    const filterButtons = document.querySelectorAll('.filter-btn');
    const categoryCards = document.querySelectorAll('.category-card');
    const emptyCategory = document.getElementById('emptyCategoryMessage');
    const resetCategoryFilter = document.getElementById('resetCategoryFilter');

    if (filterButtons.length && categoryCards.length) {
        // 筛选函数
        const filterCategories = function(filter) {
            let visibleCount = 0;

            // 根据筛选值显示/隐藏卡片
            categoryCards.forEach(card => {
                // 添加动画效果
                card.style.opacity = '0';
                card.style.transform = 'translateY(20px)';

                setTimeout(() => {
                    if (filter === 'all' || card.getAttribute('data-category') === filter) {
                        card.style.display = 'block';
                        visibleCount++;

                        // 显示卡片时添加渐入效果
                        setTimeout(() => {
                            card.style.opacity = '1';
                            card.style.transform = 'translateY(0)';
                        }, 50);
                    } else {
                        card.style.display = 'none';
                    }

                    // 检查是否有可见的卡片，如果没有则显示空状态
                    if (emptyCategory) {
                        if (visibleCount === 0) {
                            emptyCategory.style.display = 'block';
                        } else {
                            emptyCategory.style.display = 'none';
                        }
                    }
                }, 300);
            });
        };

        // 为每个筛选按钮添加点击事件
        filterButtons.forEach(button => {
            button.addEventListener('click', function() {
                // 移除所有按钮的活跃状态
                filterButtons.forEach(btn => btn.classList.remove('active'));

                // 为当前点击的按钮添加活跃状态
                this.classList.add('active');

                // 获取筛选值并过滤
                const filter = this.getAttribute('data-filter');
                filterCategories(filter);
            });
        });

        // 重置筛选按钮事件
        if (resetCategoryFilter) {
            resetCategoryFilter.addEventListener('click', function() {
                // 点击"全部"筛选按钮
                const allFilterBtn = document.querySelector('.filter-btn[data-filter="all"]');
                if (allFilterBtn) {
                    allFilterBtn.click();
                }
            });
        }
    }

    // 快速复习功能
    const showMeaningBtn = document.getElementById('showMeaning');
    const meaningSection = document.querySelector('.meaning-section');
    const responseButtons = document.querySelector('.response-buttons');

    // 设置全局变量，以便其他函数可以访问
    globalMeaningSection = meaningSection;
    globalResponseButtons = responseButtons;

    if (showMeaningBtn && meaningSection && responseButtons) {
        showMeaningBtn.addEventListener('click', () => {
            // 显示/隐藏释义内容
            meaningSection.classList.toggle('hidden');

            // 更改按钮文本
            if (meaningSection.classList.contains('hidden')) {
                showMeaningBtn.textContent = '显示释义';
            } else {
                showMeaningBtn.textContent = '隐藏释义';
            }
        });

        // 单词认识度按钮点击事件
        const responseOptions = document.querySelectorAll('.response-buttons button');
        responseOptions.forEach(button => {
            button.addEventListener('click', () => {
                // 移动到下一个单词
                moveToNextReviewWord();
            });
        });
    }

    // 错词本功能
    const removeButtons = document.querySelectorAll('.remove-btn');
    const practiceButtons = document.querySelectorAll('.practice-btn');
    const masteredButtons = document.querySelectorAll('.mastered-btn');

    // 删除错词
    if (removeButtons.length) {
        removeButtons.forEach(button => {
            button.addEventListener('click', () => {
                const wordItem = button.closest('.wrong-word-item');
                if (wordItem) {
                    // Add fade-out animation
                    wordItem.style.opacity = '0';
                    wordItem.style.transform = 'scale(0.9)';

                    // Remove after animation completes
                    setTimeout(() => {
                        wordItem.remove();

                        // Check if list is empty
                        const remainingItems = document.querySelectorAll('.wrong-word-item');
                        const emptyState = document.querySelector('.wrong-words-empty');

                        if (remainingItems.length === 0 && emptyState) {
                            emptyState.style.display = 'block';
                        }
                    }, 300);
                }
            });
        });
    }

    // 练习错词
    if (practiceButtons.length) {
        practiceButtons.forEach(button => {
            button.addEventListener('click', () => {
                // 这里可以添加进入练习模式的逻辑
                alert('即将开始练习这个单词...');
            });
        });
    }

    // 标记为已掌握
    if (masteredButtons.length) {
        masteredButtons.forEach(button => {
            button.addEventListener('click', () => {
                const wordItem = button.closest('.wrong-word-item');
                if (wordItem) {
                    // Add success animation
                    wordItem.style.borderColor = 'var(--success-color)';
                    wordItem.style.boxShadow = '0 0 0 2px var(--success-color)';

                    // Remove after animation
                    setTimeout(() => {
                        wordItem.style.opacity = '0';
                        wordItem.style.transform = 'scale(0.9)';

                        setTimeout(() => {
                            wordItem.remove();

                            // Check if list is empty
                            const remainingItems = document.querySelectorAll('.wrong-word-item');
                            const emptyState = document.querySelector('.wrong-words-empty');

                            if (remainingItems.length === 0 && emptyState) {
                                emptyState.style.display = 'block';
                            }
                        }, 300);
                    }, 500);
                }
            });
        });
    }

    // 订阅表单提交
    const subscriptionForm = document.querySelector('.subscription-form');
    if (subscriptionForm) {
        subscriptionForm.addEventListener('submit', event => {
            event.preventDefault();
            const emailInput = subscriptionForm.querySelector('input[type="email"]');
            if (emailInput && emailInput.value) {
                alert(`感谢订阅！我们将向 ${emailInput.value} 发送学习提醒。`);
                emailInput.value = '';
            } else {
                alert('请输入有效的邮箱地址');
            }
        });
    }

    // 添加页面加载完成的效果
    const loader = document.querySelector('.loader');
    if (loader) {
        setTimeout(() => {
            loader.classList.add('fade-out');
        }, 800);
    }

    // 添加滚动动画效果
    const animateOnScroll = () => {
        const elements = document.querySelectorAll('.animate-on-scroll');
        elements.forEach(element => {
            const elementPosition = element.getBoundingClientRect().top;
            const screenPosition = window.innerHeight / 1.3;

            if (elementPosition < screenPosition) {
                element.classList.add('animated');
            }
        });
    };

    window.addEventListener('scroll', animateOnScroll);
    animateOnScroll(); // 初始运行一次，处理首屏元素

    // 分类筛选（第二份代码）
    if (filterButtons.length && categoryCards.length) {
        // 这部分的功能已在上面实现，不需要重复
    }

    // 搜索功能
    const categorySearch = document.getElementById('categorySearch');

    if (categorySearch && categoryCards.length) {
        categorySearch.addEventListener('input', function() {
            const searchText = this.value.toLowerCase().trim();

            let visibleCards = 0;
            categoryCards.forEach(card => {
                const title = card.querySelector('h3')?.textContent.toLowerCase() || '';
                const description = card.querySelector('p')?.textContent.toLowerCase() || '';

                if (title.includes(searchText) || description.includes(searchText)) {
                    card.style.display = 'flex';
                    visibleCards++;
                } else {
                    card.style.display = 'none';
                }
            });

            // 显示/隐藏空状态提示
            const emptyMessage = document.getElementById('emptyCategoryMessage');
            if (emptyMessage) {
                emptyMessage.style.display = visibleCards === 0 ? 'flex' : 'none';
            }
        });
    }

    // 添加用户退出登录功能
    const logoutButton = document.querySelector('.logout-btn') || document.querySelector('#logoutBtn');
    const userDropdown = document.querySelector('.user-dropdown');

    if (logoutButton) {
        console.log('找到退出登录按钮:', logoutButton);

        logoutButton.addEventListener('click', (event) => {
            event.preventDefault();

            // 显示加载状态
            logoutButton.classList.add('loading');
            if (logoutButton.textContent) {
                const originalText = logoutButton.textContent;
                logoutButton.textContent = '退出中...';

                // 模拟退出过程
                setTimeout(() => {
                    // 清除本地存储中的用户信息
                    localStorage.removeItem('user');
                    localStorage.removeItem('token');
                    sessionStorage.removeItem('userSession');

                    // 可能的 cookie 清理
                    document.cookie.split(';').forEach(cookie => {
                        const [name] = cookie.trim().split('=');
                        document.cookie = `${name}=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;`;
                    });

                    // 重定向到登录页面或主页
                    console.log('用户已退出登录，即将跳转...');
                    window.location.href = '../index.html'; // 假设登录页是 index.html
                }, 800);
            }
        });
    } else {
        console.warn('未找到退出登录按钮，可能需要检查HTML结构');

        // 尝试查找所有可能的登录/退出相关元素
        const allLinks = document.querySelectorAll('a');
        const possibleLogoutLinks = Array.from(allLinks).filter(link => {
            const text = (link.textContent || '').toLowerCase();
            const href = (link.getAttribute('href') || '').toLowerCase();
            return text.includes('退出') || text.includes('登出') ||
                text.includes('logout') || text.includes('sign out') ||
                href.includes('logout') || href.includes('signout');
        });

        if (possibleLogoutLinks.length > 0) {
            console.log('找到可能的退出链接:', possibleLogoutLinks);

            // 为所有可能的退出链接添加事件处理
            possibleLogoutLinks.forEach(link => {
                link.addEventListener('click', (event) => {
                    event.preventDefault();

                    // 清除本地存储中的用户信息
                    localStorage.removeItem('user');
                    localStorage.removeItem('token');
                    sessionStorage.removeItem('userSession');

                    // 可能的 cookie 清理
                    document.cookie.split(';').forEach(cookie => {
                        const [name] = cookie.trim().split('=');
                        document.cookie = `${name}=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;`;
                    });

                    // 重定向到登录页面或主页
                    console.log('用户已退出登录，即将跳转...');
                    window.location.href = '../index.html'; // 假设登录页是 index.html
                });
            });
        }
    }

    // 处理用户下拉菜单 (如果存在)
    if (userDropdown) {
        const userMenuToggle = userDropdown.querySelector('.user-menu-toggle');
        const userMenu = userDropdown.querySelector('.user-menu');

        if (userMenuToggle && userMenu) {
            userMenuToggle.addEventListener('click', () => {
                userMenu.classList.toggle('show');
            });

            // 点击外部区域关闭下拉菜单
            document.addEventListener('click', (event) => {
                if (!userDropdown.contains(event.target)) {
                    userMenu.classList.remove('show');
                }
            });
        }
    }

    // 初始化显示第一个单词
    displayReviewWord();
});

// 添加滚动进度条
(() => {
    const progressBar = document.createElement('div');
    progressBar.className = 'scroll-progress';
    progressBar.style.cssText = `
        position: fixed;
        top: 0;
        left: 0;
        height: 3px;
        background: linear-gradient(90deg, #3b82f6, #10b981);
        z-index: 9999;
        width: 0%;
        transition: width 0.2s ease;
    `;
    document.body.appendChild(progressBar);

    window.addEventListener('scroll', () => {
        const scrollTop = document.documentElement.scrollTop || document.body.scrollTop;
        const scrollHeight = document.documentElement.scrollHeight - document.documentElement.clientHeight;
        const scrollPercent = (scrollTop / scrollHeight) * 100;
        progressBar.style.width = `${scrollPercent}%`;
    });
})();