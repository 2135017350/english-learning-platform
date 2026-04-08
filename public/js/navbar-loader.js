// 创建一个自执行函数来加载导航栏
(function loadNavbar() {
  // 创建导航栏HTML
  const navbarHTML = `
    <!-- 导航栏 -->
    <nav class="dazzling-navbar">
        <div class="container">
            <a class="dazzling-navbar-brand" href="/index.html">英语学习</a>
            <button class="dazzling-navbar-toggler" type="button" data-bs-toggle="collapse" data-bs-target="#navbarNav">
                <div class="dazzling-navbar-toggler-icon">
                    <span></span>
                    <span></span>
                    <span></span>
                    <span></span>
                </div>
            </button>
            <div class="collapse navbar-collapse dazzling-navbar-collapse" id="navbarNav">
                <ul class="navbar-nav">
                    <li class="nav-item">
                        <a class="nav-link" href="/index.html">
                            <span class="hover-effect"></span>
                            首页
                        </a>
                    </li>
                    <li class="nav-item">
                        <a class="nav-link" href="/Englishlevels.html">
                            <span class="hover-effect"></span>
                            英语水平
                        </a>
                    </li>
                    <li class="nav-item">
                        <a class="nav-link" href="/Skills.html">
                            <span class="hover-effect"></span>
                            技能
                        </a>
                    </li>
                    <li class="nav-item">
                        <a class="nav-link" href="/Grammer.html">
                            <span class="hover-effect"></span>
                            语法
                        </a>
                    </li>
                    <li class="nav-item">
                        <a class="nav-link" href="/Vocabulary.html">
                            <span class="hover-effect"></span>
                            词汇
                        </a>
                    </li>
                    <li class="nav-item">
                        <a class="nav-link" href="/Onlinecourses.html">
                            <span class="hover-effect"></span>
                            在线课程
                        </a>
                    </li>
                    <li class="nav-item">
                        <a class="nav-link" href="/ai.html">
                            <span class="hover-effect"></span>
                            AI助手
                        </a>
                    </li>
                    <li class="nav-item">
                        <a class="nav-link" href="/login.html">登录</a>
                    </li>
                    <li class="nav-item">
                        <a class="nav-link" href="/register.html">注册</a>
                    </li>
                </ul>
            </div>
        </div>
        
        <!-- 光标跟踪元素 -->
        <div class="cursor-dot"></div>
        <div class="cursor-outline"></div>
    </nav>
  `;

  // 创建导航栏样式
  const navbarStyles = `
    <style>
      /* 超酷炫导航栏样式 */
      .dazzling-navbar {
          padding: 18px 0;
          transition: all 0.4s cubic-bezier(0.165, 0.84, 0.44, 1);
          background: rgba(255, 255, 255, 0.95);
          backdrop-filter: blur(10px);
          -webkit-backdrop-filter: blur(10px);
          box-shadow: 0 8px 32px rgba(31, 38, 135, 0.1);
          border-bottom: 1px solid rgba(255, 255, 255, 0.18);
          position: fixed;
          top: 0;
          right: 0;
          left: 0;
          z-index: 1030;
      }
      
      /* 添加导航栏收起和显示的过渡效果 */
      .dazzling-navbar.navbar-hidden {
          transform: translateY(-100%);
      }

      .dazzling-navbar .container {
          max-width: 1200px;
          display: flex;
          align-items: center;
      }

      .dazzling-navbar-brand {
          font-weight: 800;
          font-size: 1.8rem;
          background: linear-gradient(45deg, #007bff, #00e1ff);
          -webkit-background-clip: text;
          background-clip: text;
          -webkit-text-fill-color: transparent;
          position: relative;
          letter-spacing: 0.5px;
          text-shadow: 2px 2px 4px rgba(0, 123, 255, 0.1);
          margin-right: 2rem;
          padding: 0;
          display: flex;
          align-items: center;
      }

      .dazzling-navbar-brand::before {
          content: '';
          position: absolute;
          width: 10px;
          height: 10px;
          background: linear-gradient(45deg, #007bff, #00e1ff);
          border-radius: 50%;
          left: -15px;
          top: 50%;
          transform: translateY(-50%);
          box-shadow: 0 0 15px rgba(0, 123, 255, 0.5);
      }

      /* 调整导航链接居中 */
      .dazzling-navbar .navbar-nav {
          width: 100%;
          display: flex;
          justify-content: center;
          align-items: center;
      }

      .dazzling-navbar .nav-item {
          margin: 0 5px;
          position: relative;
          overflow: hidden;
      }

      .dazzling-navbar .nav-link {
          color: #495057 !important;
          font-weight: 600;
          font-size: 1rem;
          padding: 8px 16px;
          border-radius: 8px;
          transition: all 0.3s ease;
          position: relative;
          z-index: 1;
          overflow: hidden;
      }

      .dazzling-navbar .nav-link::before {
          content: '';
          position: absolute;
          bottom: 0;
          left: 0;
          width: 100%;
          height: 0%;
          background: linear-gradient(45deg, rgba(0, 123, 255, 0.15), rgba(0, 225, 255, 0.15));
          z-index: -1;
          transition: height 0.3s cubic-bezier(0.175, 0.885, 0.32, 1.275);
          border-radius: 8px;
      }

      .dazzling-navbar .nav-link:hover::before,
      .dazzling-navbar .nav-link.active::before {
          height: 100%;
      }

      .dazzling-navbar .nav-link::after {
          content: '';
          position: absolute;
          bottom: 0;
          left: 50%;
          width: 0;
          height: 2px;
          background: linear-gradient(90deg, #007bff, #00e1ff);
          transition: all 0.3s ease;
          transform: translateX(-50%);
      }

      .dazzling-navbar .nav-link:hover::after,
      .dazzling-navbar .nav-link.active::after {
          width: 80%;
      }

      .dazzling-navbar .nav-link:hover,
      .dazzling-navbar .nav-link.active {
          color: #007bff !important;
          transform: translateY(-2px);
      }

      /* 调整汉堡菜单按钮样式 */
      .dazzling-navbar-toggler {
          border: none;
          background-color: transparent;
          width: 40px;
          height: 40px;
          position: relative;
          padding: 0;
          border-radius: 50%;
          transition: all 0.3s ease;
          outline: none !important;
          display: flex;
          align-items: center;
          justify-content: center;
          margin-left: auto;
      }

      .dazzling-navbar-toggler:hover {
          background-color: rgba(0, 123, 255, 0.1);
      }

      .dazzling-navbar-toggler:focus {
          box-shadow: 0 0 0 3px rgba(0, 123, 255, 0.25);
      }

      .dazzling-navbar-toggler-icon {
          width: 24px;
          height: 18px;
          position: relative;
          margin: 0;
          transform: rotate(0deg);
          transition: 0.5s ease-in-out;
          cursor: pointer;
          display: block;
      }

      .dazzling-navbar-toggler-icon span {
          display: block;
          position: absolute;
          height: 2px;
          width: 100%;
          background: linear-gradient(90deg, #007bff, #00e1ff);
          border-radius: 9px;
          opacity: 1;
          left: 0;
          transform: rotate(0deg);
          transition: 0.25s ease-in-out;
      }

      .dazzling-navbar-toggler-icon span:nth-child(1) {
          top: 0;
      }

      .dazzling-navbar-toggler-icon span:nth-child(2),
      .dazzling-navbar-toggler-icon span:nth-child(3) {
          top: 8px;
      }

      .dazzling-navbar-toggler-icon span:nth-child(4) {
          top: 16px;
      }

      .dazzling-navbar-toggler[aria-expanded="true"] .dazzling-navbar-toggler-icon span:nth-child(1) {
          top: 8px;
          width: 0%;
          left: 50%;
      }

      .dazzling-navbar-toggler[aria-expanded="true"] .dazzling-navbar-toggler-icon span:nth-child(2) {
          transform: rotate(45deg);
      }

      .dazzling-navbar-toggler[aria-expanded="true"] .dazzling-navbar-toggler-icon span:nth-child(3) {
          transform: rotate(-45deg);
      }

      .dazzling-navbar-toggler[aria-expanded="true"] .dazzling-navbar-toggler-icon span:nth-child(4) {
          top: 8px;
          width: 0%;
          left: 50%;
      }

      .dazzling-navbar.navbar-shrink {
          padding: 12px 0;
          box-shadow: 0 10px 30px rgba(0, 0, 0, 0.15);
      }

      .dazzling-navbar-collapse {
          animation: fadeIn 0.3s ease;
      }

      @keyframes fadeIn {
          from {
              opacity: 0;
              transform: translateY(-10px);
          }
          to {
              opacity: 1;
              transform: translateY(0);
          }
      }

      /* 导航链接炫酷hover特效 */
      .dazzling-navbar .nav-link {
          position: relative;
          overflow: hidden;
      }

      .dazzling-navbar .nav-link .hover-effect {
          position: absolute;
          width: 30px;
          height: 30px;
          border-radius: 50%;
          background: radial-gradient(circle, rgba(0, 123, 255, 0.3) 0%, rgba(0, 123, 255, 0) 70%);
          transform: scale(0);
          transition: transform 0.5s cubic-bezier(0.19, 1, 0.22, 1);
          z-index: -1;
          pointer-events: none;
      }

      .dazzling-navbar .nav-link:hover .hover-effect {
          transform: scale(10);
      }

      /* 光标跟踪效果 */
      .cursor-dot {
          width: 8px;
          height: 8px;
          background-color: #007bff;
          border-radius: 50%;
          position: fixed;
          pointer-events: none;
          z-index: 9999;
          opacity: 0;
          transform: translate(-50%, -50%);
          transition: opacity 0.3s ease;
      }

      .cursor-outline {
          width: 40px;
          height: 40px;
          border: 2px solid rgba(0, 123, 255, 0.5);
          border-radius: 50%;
          position: fixed;
          pointer-events: none;
          z-index: 9998;
          opacity: 0;
          transform: translate(-50%, -50%);
          transition: width 0.2s ease, height 0.2s ease, opacity 0.3s ease;
      }

      /* 响应式调整 */
      @media (max-width: 991.98px) {
          .dazzling-navbar .container {
              padding: 0 15px;
          }
          
          .dazzling-navbar-brand,
          .dazzling-navbar-toggler {
              margin: 0;
          }
          
          .dazzling-navbar-toggler {
              margin-left: auto;
          }
      
          .dazzling-navbar-collapse {
              background: rgba(255, 255, 255, 0.98);
              backdrop-filter: blur(10px);
              -webkit-backdrop-filter: blur(10px);
              border-radius: 15px;
              box-shadow: 0 10px 30px rgba(0, 0, 0, 0.1);
              padding: 20px;
              margin-top: 15px;
              max-height: 80vh;
              overflow-y: auto;
          }
          
          .dazzling-navbar .navbar-nav {
              justify-content: flex-start;
          }
          
          .dazzling-navbar .nav-item {
              margin: 10px 0;
          }
          
          .dazzling-navbar .nav-link {
              padding: 12px 20px;
              border-radius: 8px;
              display: block;
          }
          
          .dazzling-navbar .nav-link::before {
              display: none;
          }
          
          .dazzling-navbar .nav-link::after {
              bottom: auto;
              left: 0;
              width: 4px;
              height: 0;
              transform: none;
          }
          
          .dazzling-navbar .nav-link:hover::after,
          .dazzling-navbar .nav-link.active::after {
              width: 4px;
              height: 100%;
          }
          
          .dazzling-navbar .nav-link:hover,
          .dazzling-navbar .nav-link.active {
              background-color: rgba(0, 123, 255, 0.05);
              transform: none;
              padding-left: 25px;
          }
      }
      
      /* 为内容区域添加顶部边距，防止导航栏遮挡内容 */
      body {
          padding-top: 80px;
      }
    </style>
  `;

  // 将导航栏HTML和样式添加到文档中
  document.head.insertAdjacentHTML('beforeend', navbarStyles);
  
  // 查找并替换现有导航栏
  const existingNavbar = document.querySelector('nav');
  if (existingNavbar) {
    existingNavbar.outerHTML = navbarHTML;
  } else {
    // 如果没有找到现有导航栏，则在body开始处添加
    document.body.insertAdjacentHTML('afterbegin', navbarHTML);
  }

  // 添加导航栏交互脚本
  document.addEventListener('DOMContentLoaded', function() {
    // 导航栏滚动效果
    let lastScrollTop = 0;
    let isNavbarVisible = true;
    
    window.addEventListener('scroll', function() {
      const currentScrollTop = window.scrollY;
      const navbar = document.querySelector('.dazzling-navbar');
      
      if (!navbar) return;
      
      // 添加导航栏缩小效果
      if (currentScrollTop > 50) {
        navbar.classList.add('navbar-shrink');
      } else {
        navbar.classList.remove('navbar-shrink');
      }
      
      // 添加导航栏收起和显示的逻辑
      if (currentScrollTop > lastScrollTop && currentScrollTop > 200) {
        // 向下滚动且超过200px时隐藏导航栏
        if (isNavbarVisible) {
          navbar.classList.add('navbar-hidden');
          isNavbarVisible = false;
        }
      } else {
        // 向上滚动时显示导航栏
        if (!isNavbarVisible) {
          navbar.classList.remove('navbar-hidden');
          isNavbarVisible = true;
        }
      }
      
      lastScrollTop = currentScrollTop <= 0 ? 0 : currentScrollTop; // 避免负值
    });
    
    // 为当前页面导航项添加active类
    const currentPage = window.location.pathname;
    const navLinks = document.querySelectorAll('.navbar-nav .nav-link');
    
    navLinks.forEach(link => {
      const href = link.getAttribute('href');
      if (href === currentPage || 
          (currentPage === '/' && href === '/index.html') ||
          (currentPage.endsWith('/') && href === '/index.html')) {
        link.classList.add('active');
      } else {
        link.classList.remove('active');
      }
    });
    
    // 添加链接hover特效
    const links = document.querySelectorAll('.dazzling-navbar .nav-link');
    links.forEach(link => {
      // 确保每个链接都有hover-effect元素
      if (!link.querySelector('.hover-effect')) {
        const hoverEffect = document.createElement('span');
        hoverEffect.className = 'hover-effect';
        link.appendChild(hoverEffect);
      }
      
      link.addEventListener('mouseenter', function(e) {
        const hoverEffect = this.querySelector('.hover-effect');
        if (hoverEffect) {
          const rect = this.getBoundingClientRect();
          const x = e.clientX - rect.left;
          const y = e.clientY - rect.top;
          
          hoverEffect.style.left = `${x}px`;
          hoverEffect.style.top = `${y}px`;
        }
      });
    });
    
    // 初始化光标跟踪效果
    const cursorDot = document.querySelector('.cursor-dot');
    const cursorOutline = document.querySelector('.cursor-outline');
    
    if (cursorDot && cursorOutline && window.innerWidth > 991) {
      document.addEventListener('mousemove', function(e) {
        if (!cursorDot.style.opacity) {
          cursorDot.style.opacity = '1';
          cursorOutline.style.opacity = '1';
        }
        
        // 使用requestAnimationFrame来优化性能
        window.requestAnimationFrame(function() {
          cursorDot.style.transform = `translate(${e.clientX}px, ${e.clientY}px)`;
          cursorOutline.style.transform = `translate(${e.clientX}px, ${e.clientY}px)`;
        });
      });
      
      // 鼠标进入链接时的效果
      document.querySelectorAll('a, button').forEach(item => {
        item.addEventListener('mouseenter', function() {
          cursorOutline.style.width = '60px';
          cursorOutline.style.height = '60px';
          cursorDot.style.backgroundColor = '#0056b3';
        });
        
        item.addEventListener('mouseleave', function() {
          cursorOutline.style.width = '40px';
          cursorOutline.style.height = '40px';
          cursorDot.style.backgroundColor = '#007bff';
        });
      });
      
      // 鼠标离开页面时隐藏
      document.addEventListener('mouseleave', function() {
        cursorDot.style.opacity = '0';
        cursorOutline.style.opacity = '0';
      });
      
      // 鼠标进入页面时显示
      document.addEventListener('mouseenter', function() {
        cursorDot.style.opacity = '1';
        cursorOutline.style.opacity = '1';
      });
    }
  });
})(); 