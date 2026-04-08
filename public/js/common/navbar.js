/**
 * 导航栏用户状态管理脚本
 * 用于所有页面检查和显示用户登录状态
 */

document.addEventListener('DOMContentLoaded', function() {
    // 获取当前页面URL，用于确定当前页面类型
    const currentUrl = window.location.pathname;
    
    // 检查用户登录状态
    const userInfo = JSON.parse(localStorage.getItem('user')) || null;
    const token = localStorage.getItem('token') || null;
    
    // 获取导航栏用户相关元素
    const userDropdown = document.getElementById('userDropdown');
    const navUsername = document.getElementById('navUsername');
    const navUserAvatar = document.getElementById('navUserAvatar');
    const loginNavItem = document.getElementById('loginNavItem');
    const registerNavItem = document.getElementById('registerNavItem');
    
    // 判断是否为论坛页面
    const isForumPage = currentUrl.includes('/forum.html') || 
                       currentUrl.includes('/topic-detail.html');
    
    // 如果用户已登录
    if (userInfo && token) {
        console.log('用户已登录:', userInfo.username);
        
        // 在所有页面都显示用户信息
        if (userDropdown) {
            userDropdown.classList.remove('d-none');
            
            if (navUsername) {
                navUsername.textContent = userInfo.username;
            }
            
            if (navUserAvatar && userInfo.username && userInfo.username.length > 0) {
                navUserAvatar.textContent = userInfo.username.charAt(0);
            }
        }
        
        // 隐藏登录和注册按钮
        if (loginNavItem) loginNavItem.classList.add('d-none');
        if (registerNavItem) registerNavItem.classList.add('d-none');
        
    } else {
        // 用户未登录
        console.log('用户未登录');
        
        // 在论坛页面，如果用户未登录，重定向到登录页面
        if (isForumPage) {
            // 保存当前URL，以便登录后返回
            localStorage.setItem('redirectAfterLogin', window.location.href);
            
            // 如果不是登录或注册页面，则重定向到登录页
            if (!currentUrl.includes('/login.html') && !currentUrl.includes('/register.html')) {
                window.location.href = '/login.html';
            }
        } else {
            // 非论坛页面，隐藏用户下拉菜单，显示登录和注册按钮
            if (userDropdown) userDropdown.classList.add('d-none');
            if (loginNavItem) loginNavItem.classList.remove('d-none');
            if (registerNavItem) registerNavItem.classList.remove('d-none');
        }
    }
    
    // 添加退出登录事件监听
    const logoutBtn = document.getElementById('logoutBtn');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', logout);
    }
    
    // 退出登录函数
    async function logout() {
        try {
            const response = await fetch('/api/auth/logout', {
                method: 'POST',
                credentials: 'include'
            });
            
            // 清除本地存储的用户信息
            localStorage.removeItem('user');
            localStorage.removeItem('token');
            
            // 如果在论坛页面退出，重定向到登录页
            if (isForumPage) {
                window.location.href = '/login.html';
            } else {
                // 在其他页面退出，刷新当前页面
                window.location.reload();
            }
        } catch (error) {
            console.error('退出错误:', error);
            
            // 强制清除本地存储
            localStorage.removeItem('user');
            localStorage.removeItem('token');
            
            // 刷新页面
            window.location.reload();
        }
    }
}); 