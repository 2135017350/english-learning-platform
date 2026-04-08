// Footer functionality
document.addEventListener('DOMContentLoaded', function() {
    // Auto update footer copyright year
    const yearElement = document.getElementById('current-year');
    if (yearElement) {
        yearElement.textContent = new Date().getFullYear();
    }
    
    // Handle newsletter subscription
    const subscribeForm = document.getElementById('newsletter-form');
    const subscribeMessage = document.getElementById('subscribe-message');
    
    if (subscribeForm) {
        subscribeForm.addEventListener('submit', function(e) {
            e.preventDefault();
            
            const emailInput = this.querySelector('input[type="email"]');
            const email = emailInput.value.trim();
            
            // Simple email validation
            const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
            if (!emailPattern.test(email)) {
                showMessage('请输入有效的邮箱地址', 'error');
                return;
            }
            
            // Here should send AJAX request to the server
            // Since there's no actual backend API, we simulate a successful response
            
            // Simulate API request delay
            const submitButton = this.querySelector('button[type="submit"]');
            const originalText = submitButton.textContent;
            
            submitButton.disabled = true;
            submitButton.textContent = '处理中...';
            
            setTimeout(function() {
                // Simulate successful subscription
                showMessage('感谢订阅！我们会定期发送学习资源和更新。', 'success');
                
                // Reset form
                emailInput.value = '';
                
                // Restore button state
                submitButton.disabled = false;
                submitButton.textContent = originalText;
            }, 1500);
        });
    }
    
    // Show message function
    function showMessage(message, type) {
        if (subscribeMessage) {
            subscribeMessage.textContent = message;
            subscribeMessage.className = '';
            subscribeMessage.classList.add(type);
            
            // Hide message after 5 seconds
            setTimeout(function() {
                subscribeMessage.classList.remove(type);
                subscribeMessage.textContent = '';
            }, 5000);
        }
    }
    
    // Add smooth scroll for footer links
    const footerLinks = document.querySelectorAll('.footer-section.links a');
    
    footerLinks.forEach(link => {
        link.addEventListener('click', function(e) {
            // Only apply smooth scroll for links to sections on the same page
            const href = this.getAttribute('href');
            
            if (href.startsWith('#') && href.length > 1) {
                e.preventDefault();
                
                const targetId = href.substring(1);
                const targetElement = document.getElementById(targetId);
                
                if (targetElement) {
                    window.scrollTo({
                        top: targetElement.offsetTop - 100,
                        behavior: 'smooth'
                    });
                }
            }
        });
    });
    
    // Make social links interactive
    const socialLinks = document.querySelectorAll('.social-link');
    
    socialLinks.forEach(link => {
        link.addEventListener('mouseenter', function() {
            this.style.transform = 'translateY(-3px) rotate(5deg)';
        });
        
        link.addEventListener('mouseleave', function() {
            this.style.transform = 'translateY(0) rotate(0deg)';
        });
    });
    
    // Smooth scroll to top
    const scrollTopLink = document.querySelector('.scroll-top');
    if (scrollTopLink) {
        scrollTopLink.addEventListener('click', function(e) {
            e.preventDefault();
            window.scrollTo({
                top: 0,
                behavior: 'smooth'
            });
        });
    }
}); 