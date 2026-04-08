/**
 * 加载网站通用页脚
 * 使用方法：
 * 1. 引入此文件 <script src="/js/common/load-footer.js"></script>
 * 2. 在HTML中添加页脚容器 <div id="footer-container"></div>
 */

document.addEventListener('DOMContentLoaded', function() {
  const footerContainer = document.getElementById('footer-container');
  
  if (footerContainer) {
    loadFooter(footerContainer);
    setupFooterEventListeners();
  }
});

/**
 * 加载页脚HTML到指定容器
 * @param {HTMLElement} container - 页脚容器元素
 */
function loadFooter(container) {
  const currentYear = new Date().getFullYear();
  
  container.innerHTML = `
    <footer class="footer">
      <div class="container">
        <div class="row">
          <div class="col-lg-3 col-md-6 mb-4 mb-lg-0">
            <h5 class="footer-title">英语学习平台</h5>
            <p class="text-muted">
              为学习者提供全面的英语学习体验，帮助您提升听说读写能力，实现语言学习目标。
            </p>
            <div class="mt-3">
              <a href="#" class="social-link" aria-label="Facebook">
                <i class="fas fa-globe"></i>
              </a>
              <a href="#" class="social-link" aria-label="Twitter">
                <i class="fab fa-weixin"></i>
              </a>
              <a href="#" class="social-link" aria-label="Instagram">
                <i class="fab fa-weibo"></i>
              </a>
              <a href="#" class="social-link" aria-label="LinkedIn">
                <i class="fab fa-qq"></i>
              </a>
            </div>
          </div>
          
          <div class="col-lg-3 col-md-6 mb-4 mb-lg-0">
            <h5 class="footer-title">学习资源</h5>
            <ul class="list-unstyled">
              <li><a href="/lessons" class="footer-link">课程列表</a></li>
              <li><a href="/vocabulary" class="footer-link">词汇学习</a></li>
              <li><a href="/grammar" class="footer-link">语法讲解</a></li>
              <li><a href="/speaking" class="footer-link">口语练习</a></li>
              <li><a href="/listening" class="footer-link">听力训练</a></li>
            </ul>
          </div>
          
          <div class="col-lg-3 col-md-6 mb-4 mb-lg-0">
            <h5 class="footer-title">快速链接</h5>
            <ul class="list-unstyled">
              <li><a href="/about" class="footer-link">关于我们</a></li>
              <li><a href="/faq" class="footer-link">常见问题</a></li>
              <li><a href="/contact" class="footer-link">联系我们</a></li>
              <li><a href="/privacy" class="footer-link">隐私政策</a></li>
              <li><a href="/terms" class="footer-link">使用条款</a></li>
            </ul>
          </div>
          
          <div class="col-lg-3 col-md-6">
            <h5 class="footer-title">订阅更新</h5>
            <p class="text-muted">订阅我们的新闻邮件，获取最新课程和活动信息。</p>
            <form id="newsletter-form" class="mt-3">
              <div class="input-group mb-3">
                <input type="email" class="form-control" placeholder="您的邮箱地址" required>
                <button class="btn btn-primary" type="submit" id="subscribe-btn">
                  订阅
                </button>
              </div>
            </form>
          </div>
        </div>
        
        <div class="footer-bottom text-center">
          <p class="mb-0">&copy; ${currentYear} 英语学习平台. 保留所有权利.</p>
        </div>
      </div>
    </footer>
  `;
}

/**
 * 设置页脚事件监听器
 */
function setupFooterEventListeners() {
  // 邮件订阅表单提交
  const newsletterForm = document.getElementById('newsletter-form');
  if (newsletterForm) {
    newsletterForm.addEventListener('submit', function(e) {
      e.preventDefault();
      const emailInput = this.querySelector('input[type="email"]');
      const email = emailInput.value.trim();
      
      if (email) {
        // 模拟API请求
        subscribeToNewsletter(email)
          .then(response => {
            showSubscribeMessage('感谢订阅！我们将定期发送学习资源和最新消息到您的邮箱。', 'success');
            emailInput.value = '';
          })
          .catch(error => {
            showSubscribeMessage('订阅失败，请稍后再试。', 'danger');
          });
      }
    });
  }
  
  // 社交媒体链接点击跟踪
  const socialLinks = document.querySelectorAll('.social-link');
  socialLinks.forEach(link => {
    link.addEventListener('click', function(e) {
      const platform = this.getAttribute('aria-label');
      // 可以添加分析跟踪代码
      console.log(`Social link clicked: ${platform}`);
    });
  });
}

/**
 * 显示订阅消息
 * @param {string} message - 要显示的消息
 * @param {string} type - 消息类型 (success, danger)
 */
function showSubscribeMessage(message, type) {
  const newsletterForm = document.getElementById('newsletter-form');
  
  // 移除已有的消息
  const existingMessage = document.querySelector('.subscribe-message');
  if (existingMessage) {
    existingMessage.remove();
  }
  
  // 创建新消息
  const messageElement = document.createElement('div');
  messageElement.className = `subscribe-message alert alert-${type} mt-2`;
  messageElement.textContent = message;
  
  // 添加到表单后
  newsletterForm.insertAdjacentElement('afterend', messageElement);
  
  // 3秒后自动消失
  setTimeout(() => {
    messageElement.remove();
  }, 3000);
}

/**
 * 订阅newsletter的API请求
 * @param {string} email - 用户邮箱
 * @returns {Promise} - API响应promise
 */
function subscribeToNewsletter(email) {
  // 这里应该是实际的API请求
  // 目前使用模拟的Promise
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      // 90%的概率成功
      if (Math.random() > 0.1) {
        resolve({ success: true });
      } else {
        reject(new Error('Subscription failed'));
      }
    }, 800);
  });
} 