async function logout() {
    try {
        // 发送登出请求到后端
        const response = await fetch('/api/auth/logout', {
            method: 'POST',
            credentials: 'include', // 包含 cookie
            headers: {
                'Content-Type': 'application/json'
            }
        });

        // 检查响应状态
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }

        const data = await response.json();

        // 如果登出成功
        if (data.success) {
            // 清除本地存储的用户信息
            localStorage.removeItem('user');
            sessionStorage.removeItem('user');
            
            // 重定向到登录页面
            window.location.href = '/login.html';
        } else {
            console.error('退出失败:', data.error);
            alert(`退出失败: ${data.error}`);
        }
    } catch (error) {
        console.error('退出错误:', error);
        
        // 即使API调用失败，也清除本地用户数据并重定向到登录页面
        localStorage.removeItem('user');
        sessionStorage.removeItem('user');
        window.location.href = '/login.html';
    }
}

async function login(event) {
    event.preventDefault();
    
    const username = document.getElementById('username').value;
    const password = document.getElementById('password').value;
    const rememberMe = document.getElementById('rememberMe').checked;
    
    if (!username || !password) {
        showMessage('error', '请输入用户名和密码');
        return;
    }
    
    try {
        // 禁用登录按钮并显示加载状态
        const loginBtn = document.getElementById('loginBtn');
        const originalBtnText = loginBtn.innerHTML;
        loginBtn.disabled = true;
        loginBtn.innerHTML = '<span class="spinner-border spinner-border-sm" role="status" aria-hidden="true"></span> 登录中...';
        
        const response = await fetch('/api/auth/login', {
            method: 'POST',
            headers: {'Content-Type': 'application/json'},
            body: JSON.stringify({ username, password, rememberMe }),
            credentials: 'include'  // 包含cookies
        });
        
        const data = await response.json();
        
        if (response.ok) {
            console.log('登录成功:', data);
            
            // 确保用户数据包含id字段，并添加userId字段
            if (data.user && data.user.id && !data.user.userId) {
                data.user.userId = data.user.id;
            }
            
            // 保存用户信息和令牌到本地存储
            localStorage.setItem('user', JSON.stringify(data.user));
            localStorage.setItem('token', data.token);
            
            showMessage('success', '登录成功，即将跳转...');
            
            // 延迟跳转以显示成功消息
            setTimeout(() => {
                window.location.href = '/';
            }, 1500);
        } else {
            showMessage('error', data.message || '登录失败，请检查用户名和密码');
            loginBtn.disabled = false;
            loginBtn.innerHTML = originalBtnText;
        }
    } catch (error) {
        console.error('登录错误:', error);
        showMessage('error', '登录过程中发生错误，请稍后再试');
        
        // 恢复登录按钮
        const loginBtn = document.getElementById('loginBtn');
        loginBtn.disabled = false;
        loginBtn.innerHTML = '登录';
    }
} 