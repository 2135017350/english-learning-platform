const form = document.getElementById('registerForm');
const sendCodeBtn = document.getElementById('sendCode');
let countdown = 60;
let timer = null;

// 验证手机号格式
function validatePhone(phone) {
    return /^1[3-9]\d{9}$/.test(phone);
}

// 发送验证码
sendCodeBtn.addEventListener('click', async () => {
    const phone = document.getElementById('phone').value;
    const phoneError = document.getElementById('phoneError');
    
    if (!validatePhone(phone)) {
        phoneError.textContent = '请输入正确的手机号';
        return;
    }

    try {
        const response = await fetch('/send_code', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ phone })
        });

        const data = await response.json();
        
        if (data.success) {
            // 开始倒计时
            sendCodeBtn.disabled = true;
            timer = setInterval(() => {
                sendCodeBtn.textContent = `${countdown}秒后重发`;
                countdown--;
                if (countdown < 0) {
                    clearInterval(timer);
                    sendCodeBtn.disabled = false;
                    sendCodeBtn.textContent = '发送验证码';
                    countdown = 60;
                }
            }, 1000);
        } else {
            document.getElementById('codeError').textContent = data.message;
        }
    } catch (error) {
        console.error('Error:', error);
        document.getElementById('codeError').textContent = '发送验证码失败';
    }
});

// 提交注册表单
form.addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const phone = document.getElementById('phone').value;
    const code = document.getElementById('verificationCode').value;
    const password = document.getElementById('password').value;
    const confirmPassword = document.getElementById('confirmPassword').value;

    // 清除之前的错误信息
    document.querySelectorAll('.error').forEach(el => el.textContent = '');

    // 验证手机号
    if (!validatePhone(phone)) {
        document.getElementById('phoneError').textContent = '请输入正确的手机号';
        return;
    }

    // 验证密码
    if (password.length < 6) {
        document.getElementById('passwordError').textContent = '密码长度至少6位';
        return;
    }

    // 验证确认密码
    if (password !== confirmPassword) {
        document.getElementById('confirmError').textContent = '两次输入的密码不一致';
        return;
    }

    try {
        const response = await fetch('/register', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                phone,
                code,
                password
            })
        });

        const data = await response.json();
        
        if (data.success) {
            alert('注册成功！');
            // 询问用户是否直接登录
            const autoLogin = confirm('注册成功！是否直接登录？');
            
            if (autoLogin) {
                // 直接设置登录状态
                localStorage.setItem('isLoggedIn', 'true');
                localStorage.setItem('userPhone', phone);
                window.location.href = '/'; // 直接跳转到首页
            } else {
                // 将手机号作为参数传递给登录页面
                window.location.href = `/login.html?phone=${phone}`;
            }
        } else {
            document.getElementById('codeError').textContent = data.message;
        }
    } catch (error) {
        console.error('Error:', error);
        alert('注册失败，请稍后重试');
    }
});

// 切换密码可见性
function togglePassword(fieldId) {
    const field = document.getElementById(fieldId);
    const type = field.getAttribute('type') === 'password' ? 'text' : 'password';
    field.setAttribute('type', type);
}