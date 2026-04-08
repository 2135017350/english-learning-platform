// 检查用户是否已登录
function checkLoginStatus() {
    // 在成功登录时，我们将设置一个localStorage项来标记用户已登录
    const isLoggedIn = localStorage.getItem('isLoggedIn') === 'true';
    const phone = localStorage.getItem('userPhone');
    
    // 检查当前页面是否是登录或注册页面
    const currentPath = window.location.pathname;
    const isAuthPage = currentPath.includes('login.html') || currentPath.includes('register.html');
    
    // 如果是登录或注册页面，并且用户已登录，可以选择重定向
    if (isAuthPage && isLoggedIn) {
        // 可选：如果用户已登录但访问登录/注册页面，可以重定向到首页
        // window.location.href = '/';
        return; // 在登录/注册页面上不需要继续处理
    }
    
    // 在其他页面上尝试查找导航栏元素
    if (!isAuthPage) {
        // 尝试查找各种页面上可能存在的退出按钮和用户信息元素
        const logoutElements = document.querySelectorAll('#logoutBtn, #logoutItem');
        const userInfoElements = document.querySelectorAll('#userInfoItem, #userPhoneDisplay');
        
        if (isLoggedIn && phone) {
            // 如果用户已登录，显示所有退出按钮和用户信息
            logoutElements.forEach(element => {
                if (element.tagName === 'LI') {
                    element.style.display = 'block';
                } else {
                    element.style.display = 'inline-block';
                }
            });
            
            userInfoElements.forEach(element => {
                if (element.id === 'userPhoneDisplay') {
                    element.textContent = phone;
                    element.style.display = 'inline-block';
                } else {
                    element.style.display = 'block';
                }
            });
            
            // 为所有退出按钮添加点击事件
            document.querySelectorAll('#logoutBtn').forEach(btn => {
                btn.addEventListener('click', logout);
            });
        }
    }
}

// 退出登录
async function logout() {
    try {
        const response = await fetch('/api/auth/logout', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            }
        });
        
        const data = await response.json();
        
        if (data.success) {
            // 清除本地存储中的登录信息
            localStorage.removeItem('isLoggedIn');
            localStorage.removeItem('userPhone');
            
            // 提示用户已退出
            alert('您已成功退出登录');
            
            // 重新加载页面显示原始导航栏
            window.location.reload();
        } else {
            alert('退出失败: ' + data.message);
        }
    } catch (error) {
        console.error('退出错误:', error);
        alert('退出失败，请稍后重试');
    }
}

// 当页面加载时运行检查
document.addEventListener('DOMContentLoaded', checkLoginStatus); 