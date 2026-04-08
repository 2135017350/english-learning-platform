const form = document.getElementById('loginForm');
const sendCodeBtn = document.getElementById('sendCode');
const toggleLoginBtn = document.getElementById('toggleLogin');
let countdown = 60;
let timer = null;

// 从 URL 获取手机号参数
const urlParams = new URLSearchParams(window.location.search);
const phoneFromRegister = urlParams.get('phone');
if (phoneFromRegister) {
    document.getElementById('phone').value = phoneFromRegister;
}

// 验证手机号格式
function validatePhone(phone) {
    return /^1[3-9]\d{9}$/.test(phone);
}

// 切换登录方式
let isPasswordLogin = true;
toggleLoginBtn.addEventListener('click', () => {
    isPasswordLogin = !isPasswordLogin;
    const passwordField = document.getElementById('passwordField');
    const codeField = document.getElementById('codeField');
    const sendCodeBtn = document.getElementById('sendCode');

    if (isPasswordLogin) {
        passwordField.style.display = 'block';
        codeField.style.display = 'none';
        sendCodeBtn.style.display = 'none';
        toggleLoginBtn.textContent = '使用验证码登录';
    } else {
        passwordField.style.display = 'none';
        codeField.style.display = 'block';
        sendCodeBtn.style.display = 'inline-block';
        toggleLoginBtn.textContent = '使用密码登录';
    }
});

// 发送验证码
sendCodeBtn.addEventListener('click', async () => {
    const phone = document.getElementById('phone').value;
    const phoneError = document.getElementById('phoneError');
    
    if (!validatePhone(phone)) {
        phoneError.textContent = '请输入正确的手机号';
        return;
    }

    try {
        const response = await fetch('/api/auth/send_code', {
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

// 提交登录表单
form.addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const phone = document.getElementById('phone').value;
    const password = document.getElementById('password').value;
    const code = document.getElementById('verificationCode').value;

    // 清除之前的错误信息
    document.querySelectorAll('.error').forEach(el => el.textContent = '');

    // 验证手机号
    if (!validatePhone(phone)) {
        document.getElementById('phoneError').textContent = '请输入正确的手机号';
        return;
    }

    try {
        const response = await fetch('/api/auth/login', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                phone,
                password,
                code,
                loginType: isPasswordLogin ? 'password' : 'code'
            })
        });

        const data = await response.json();
        
        if (data.success) {
            // 在localStorage中记录登录状态
            localStorage.setItem('isLoggedIn', 'true');
            localStorage.setItem('userPhone', phone);
            
            alert('登录成功！');
            window.location.href = '/'; // 登录成功后跳转到首页
        } else {
            const errorField = isPasswordLogin ? 'passwordError' : 'codeError';
            document.getElementById(errorField).textContent = data.message;
        }
    } catch (error) {
        console.error('Error:', error);
        alert('登录失败，请稍后重试');
    }
});

// 切换密码可见性
function togglePassword(fieldId) {
    const field = document.getElementById(fieldId);
    const type = field.getAttribute('type') === 'password' ? 'text' : 'password';
    field.setAttribute('type', type);
} 