/**
 * 自动为页面添加退出按钮
 * 此脚本会检查页面是否有特定结构的导航栏，如果有，则添加退出按钮和用户信息显示元素
 */
document.addEventListener('DOMContentLoaded', function() {
    // 检查是否存在具有navbar-nav类的列表
    const navbarNav = document.querySelector('.navbar-nav');
    
    // 如果找到导航栏但没有退出按钮，则添加
    if (navbarNav && !document.getElementById('logoutItem')) {
        // 创建退出按钮元素
        const logoutItem = document.createElement('li');
        logoutItem.className = 'nav-item';
        logoutItem.id = 'logoutItem';
        logoutItem.style.display = 'none';
        
        logoutItem.innerHTML = `
            <a class="nav-link" href="#" id="logoutBtn">
                <span class="hover-effect"></span>
                退出
            </a>
        `;
        
        // 创建用户信息显示元素
        const userInfoItem = document.createElement('li');
        userInfoItem.className = 'nav-item';
        userInfoItem.id = 'userInfoItem';
        userInfoItem.style.display = 'none';
        
        userInfoItem.innerHTML = `
            <a class="nav-link" href="#">
                <span class="hover-effect"></span>
                <span id="userPhoneDisplay"></span>
            </a>
        `;
        
        // 添加到导航栏
        navbarNav.appendChild(logoutItem);
        navbarNav.appendChild(userInfoItem);
    }
}); 