/**
 * 导航栏加载脚本
 * 在所有页面中复用相同的导航栏结构
 */

document.addEventListener('DOMContentLoaded', function() {
    // 导航栏HTML结构
    const navbarHTML = `
    <nav class="navbar navbar-expand-lg navbar-light">
        <div class="container">
            <a class="navbar-brand" href="/">
                <img src="/img/logo.png" alt="英语学习平台" width="40" height="40" class="d-inline-block align-text-top me-2">
                英语学习平台
            </a>
            <button class="navbar-toggler" type="button" data-bs-toggle="collapse" data-bs-target="#navbarMain" 
                    aria-controls="navbarMain" aria-expanded="false" aria-label="切换导航">
                <span class="navbar-toggler-icon"></span>
            </button>
            <div class="collapse navbar-collapse" id="navbarMain">
                <ul class="navbar-nav me-auto mb-2 mb-lg-0">
                    <li class="nav-item">
                        <a class="nav-link" href="/"><i class="bi bi-house-door"></i> 首页</a>
                    </li>
                    <li class="nav-item">
                        <a class="nav-link" href="/speaking.html"><i class="bi bi-mic"></i> 口语练习</a>
                    </li>
                    <li class="nav-item">
                        <a class="nav-link" href="/vocabulary.html"><i class="bi bi-book"></i> 词汇学习</a>
                    </li>
                    <li class="nav-item">
                        <a class="nav-link" href="/resources.html"><i class="bi bi-collection"></i> 学习资源</a>
                    </li>
                    <li class="nav-item">
                        <a class="nav-link" href="/community.html"><i class="bi bi-people"></i> 学习社区</a>
                    </li>
                </ul>
                
                <!-- 登录前显示 -->
                <div class="d-flex guest-menu">
                    <a href="/login.html" class="btn btn-outline-primary me-2">登录</a>
                    <a href="/register.html" class="btn btn-primary">注册</a>
                </div>
                
                <!-- 登录后显示 -->
                <div class="user-menu d-none">
                    <div class="notification-icon me-3">
                        <i class="bi bi-bell"></i>
                        <span class="badge bg-danger">2</span>
                    </div>
                    <div class="user-dropdown">
                        <button class="dropdown-toggle" type="button" id="userMenuDropdown" data-bs-toggle="dropdown" aria-expanded="false">
                            <img src="/img/avatar-placeholder.png" alt="用户头像" class="user-avatar">
                            <span class="user-name">用户名</span>
                        </button>
                        <ul class="dropdown-menu dropdown-menu-end" aria-labelledby="userMenuDropdown">
                            <li><a class="dropdown-item" href="/profile.html"><i class="bi bi-person"></i> 个人资料</a></li>
                            <li><a class="dropdown-item" href="/dashboard.html"><i class="bi bi-graph-up"></i> 学习进度</a></li>
                            <li><a class="dropdown-item" href="/settings.html"><i class="bi bi-gear"></i> 设置</a></li>
                            <li><hr class="dropdown-divider"></li>
                            <li><a class="dropdown-item logout-btn" href="#"><i class="bi bi-box-arrow-right"></i> 退出登录</a></li>
                        </ul>
                    </div>
                </div>
            </div>
        </div>
    </nav>
    `;
    
    // 将导航栏插入到页面中
    const navbarContainer = document.getElementById('navbar-container');
    if (navbarContainer) {
        navbarContainer.innerHTML = navbarHTML;
        
        // 添加导航栏事件监听
        setupNavbarEvents();
        
        // 检查用户登录状态并更新导航栏
        updateNavbarState();
        
        // 高亮当前页面的导航项
        highlightCurrentPage();
    }
});

/**
 * 设置导航栏的各种事件监听
 */
function setupNavbarEvents() {
    // 退出登录按钮点击事件
    const logoutBtn = document.querySelector('.logout-btn');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', function(e) {
            e.preventDefault();
            
            // 调用退出登录API
            logout()
                .then(response => {
                    // 成功退出后重定向到首页
                    window.location.href = '/';
                })
                .catch(error => {
                    console.error('退出登录失败:', error);
                    // 即使API失败也清除本地存储的用户信息
                    localStorage.removeItem('user');
                    window.location.href = '/login.html';
                });
        });
    }
}

/**
 * 根据用户登录状态更新导航栏显示
 */
function updateNavbarState() {
    const guestMenu = document.querySelector('.guest-menu');
    const userMenu = document.querySelector('.user-menu');
    const userNameElement = document.querySelector('.user-name');
    const userAvatar = document.querySelector('.user-avatar');
    
    // 从localStorage获取用户信息
    const userJson = localStorage.getItem('user');
    
    if (userJson) {
        try {
            const user = JSON.parse(userJson);
            
            // 隐藏访客菜单，显示用户菜单
            guestMenu.classList.add('d-none');
            userMenu.classList.remove('d-none');
            
            // 设置用户名和头像
            if (userNameElement) {
                userNameElement.textContent = user.username || '用户';
            }
            
            if (userAvatar && user.avatar) {
                userAvatar.src = user.avatar;
            }
            
            // 如果当前页面有一个学习进度部分，则显示它
            const learningProgress = document.getElementById('learning-progress');
            if (learningProgress) {
                learningProgress.classList.remove('d-none');
                // 在这里可以加载真实的学习进度数据
                loadUserLearningProgress(user.id);
            }
        } catch (e) {
            console.error('解析用户数据失败:', e);
            handleInvalidUserData();
        }
    } else {
        // 没有用户数据，显示访客菜单
        guestMenu.classList.remove('d-none');
        userMenu.classList.add('d-none');
    }
}

/**
 * 处理无效的用户数据
 */
function handleInvalidUserData() {
    localStorage.removeItem('user');
    const guestMenu = document.querySelector('.guest-menu');
    const userMenu = document.querySelector('.user-menu');
    
    guestMenu.classList.remove('d-none');
    userMenu.classList.add('d-none');
}

/**
 * 退出登录
 * @returns {Promise} 退出登录的Promise
 */
function logout() {
    return fetch('/api/auth/logout', {
        method: 'POST',
        credentials: 'include',
        headers: {
            'Content-Type': 'application/json'
        }
    })
    .then(response => {
        if (!response.ok) {
            throw new Error('退出登录请求失败');
        }
        
        // 清除本地存储
        localStorage.removeItem('user');
        return response.json();
    });
}

/**
 * 高亮显示当前页面的导航项
 */
function highlightCurrentPage() {
    const currentPage = window.location.pathname;
    const navLinks = document.querySelectorAll('.navbar .nav-link');
    
    navLinks.forEach(link => {
        // 移除所有active类
        link.classList.remove('active');
        
        // 获取链接的href属性
        const href = link.getAttribute('href');
        
        // 如果当前页面路径与链接的href匹配，或者在首页并且链接也是首页
        if ((href === currentPage) || 
            (currentPage === '/' && href === '/') || 
            (currentPage !== '/' && href !== '/' && currentPage.includes(href))) {
            link.classList.add('active');
            link.setAttribute('aria-current', 'page');
        }
    });
}

/**
 * 加载用户学习进度
 * @param {string} userId 用户ID
 */
function loadUserLearningProgress(userId) {
    // 这里可以实现加载真实的学习进度数据
    // 目前使用模拟数据来演示
    const progressData = {
        weeklyGoalProgress: 65,
        learningDays: 5,
        completedExercises: 7,
        learnedWords: 35
    };
    
    // 更新DOM元素
    const progressPercentage = document.getElementById('progress-percentage');
    const weeklyGoalProgress = document.getElementById('weekly-goal-progress');
    const learningDays = document.getElementById('learning-days');
    const completedExercises = document.getElementById('completed-exercises');
    const learnedWords = document.getElementById('learned-words');
    
    if (progressPercentage) progressPercentage.textContent = `${progressData.weeklyGoalProgress}%`;
    if (weeklyGoalProgress) {
        weeklyGoalProgress.style.width = `${progressData.weeklyGoalProgress}%`;
        weeklyGoalProgress.setAttribute('aria-valuenow', progressData.weeklyGoalProgress);
    }
    if (learningDays) learningDays.textContent = `${progressData.learningDays}/7 天`;
    if (completedExercises) completedExercises.textContent = `${progressData.completedExercises}/10 个`;
    if (learnedWords) learnedWords.textContent = `${progressData.learnedWords}/50 个`;
} 