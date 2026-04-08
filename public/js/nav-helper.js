/**
 * 完全重构的导航栏辅助脚本
 * 解决关闭后自动打开的问题
 */
document.addEventListener('DOMContentLoaded', function() {
    // 获取导航栏元素
    const navbarToggler = document.querySelector('.dazzling-navbar-toggler');
    const navbarCollapse = document.querySelector('.dazzling-navbar-collapse');
    
    // 确保Bootstrap的默认行为不会干扰我们的代码
    if (navbarToggler) {
        // 移除Bootstrap的默认属性
        navbarToggler.removeAttribute('data-bs-toggle');
        navbarToggler.removeAttribute('data-bs-target');
    }
    
    // 如果找到了导航栏切换按钮和折叠区域
    if (navbarToggler && navbarCollapse) {
        // 点击按钮时切换菜单状态
        navbarToggler.addEventListener('click', function(event) {
            // 阻止事件冒泡和默认行为
            event.stopPropagation();
            event.preventDefault();
            
            // 切换菜单显示/隐藏
            if (navbarCollapse.classList.contains('show')) {
                closeMenu();
            } else {
                openMenu();
            }
        });
        
        // 点击页面其他区域时关闭菜单
        document.addEventListener('click', function(event) {
            if (navbarCollapse.classList.contains('show') && 
                !navbarCollapse.contains(event.target) && 
                !navbarToggler.contains(event.target)) {
                closeMenu();
            }
        });
        
        // 添加ESC键关闭菜单
        document.addEventListener('keydown', function(event) {
            if (event.key === 'Escape' && navbarCollapse.classList.contains('show')) {
                closeMenu();
            }
        });
    }
    
    // 打开菜单函数
    function openMenu() {
        // 阻止任何其他点击事件触发
        setTimeout(function() {
            navbarCollapse.classList.add('show');
        }, 10);
    }
    
    // 关闭菜单函数
    function closeMenu() {
        navbarCollapse.classList.remove('show');
    }
    
    // 设置当前页面的活动状态
    const currentPage = window.location.pathname;
    const navLinks = document.querySelectorAll('.navbar-nav .nav-link');
    navLinks.forEach(link => {
        link.addEventListener('click', function() {
            // 确保点击链接时关闭菜单
            if (navbarCollapse.classList.contains('show')) {
                closeMenu();
            }
        });
        
        if (link.getAttribute('href') === currentPage || 
            (currentPage === '/' && link.getAttribute('href') === '/index.html')) {
            link.classList.add('active');
        } else {
            link.classList.remove('active');
        }
    });
}); 