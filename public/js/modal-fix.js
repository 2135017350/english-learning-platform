// 修复模态框问题的脚本
document.addEventListener('DOMContentLoaded', function() {
    // 修复模态框关闭后焦点问题
    const modals = document.querySelectorAll('.modal');
    
    modals.forEach(modal => {
        // 当模态框显示时
        modal.addEventListener('shown.bs.modal', function() {
            // 移除aria-hidden属性，避免ARIA警告
            modal.removeAttribute('aria-hidden');
            
            // 将焦点设置到模态框内的第一个可聚焦元素
            const focusableElements = modal.querySelectorAll('button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])');
            if (focusableElements.length > 0) {
                focusableElements[0].focus();
            }
        });
        
        // 当模态框隐藏时
        modal.addEventListener('hidden.bs.modal', function() {
            // 移除aria-hidden属性，避免ARIA警告
            setTimeout(() => {
                if (modal.getAttribute('aria-hidden') === 'true') {
                    modal.removeAttribute('aria-hidden');
                }
                
                // 将焦点返回到触发模态框的元素
                const lastFocusedElement = window.lastFocusedElement;
                if (lastFocusedElement) {
                    lastFocusedElement.focus();
                    window.lastFocusedElement = null;
                }
            }, 100);
        });
    });
    
    // 记录最后聚焦的元素
    const modalTriggers = document.querySelectorAll('[data-bs-toggle="modal"]');
    modalTriggers.forEach(trigger => {
        trigger.addEventListener('click', function() {
            window.lastFocusedElement = this;
        });
    });
    
    // 为技能卡片添加点击事件，记录最后聚焦的元素
    const skillCards = document.querySelectorAll('.skill-card');
    skillCards.forEach(card => {
        card.addEventListener('click', function() {
            window.lastFocusedElement = this;
        });
    });
    
    console.log('Modal fix script loaded');
}); 