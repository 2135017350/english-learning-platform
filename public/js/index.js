// 动态加载SweetAlert2库
function loadSweetAlert2() {
    return new Promise((resolve, reject) => {
        // 检查SweetAlert2是否已加载
        if (window.Swal) {
            console.log('SweetAlert2已加载');
            resolve(window.Swal);
            return;
        }

        // 创建script元素
        const script = document.createElement('script');
        script.src = 'https://cdn.jsdelivr.net/npm/sweetalert2@11';
        script.integrity = 'sha256-6TQ/QEEHJ+FzqKHNcpNykHVTyk4w5sPsC2rGXvP3Y3Y=';
        script.crossOrigin = 'anonymous';
        
        // 加载成功处理程序
        script.onload = function() {
            console.log('SweetAlert2加载成功');
            resolve(window.Swal);
        };
        
        // 加载失败处理程序
        script.onerror = function() {
            console.error('SweetAlert2加载失败，尝试备用CDN');
            
            // 尝试备用CDN
            const backupScript = document.createElement('script');
            backupScript.src = 'https://unpkg.com/sweetalert2@11';
            
            backupScript.onload = function() {
                console.log('SweetAlert2从备用CDN加载成功');
                resolve(window.Swal);
            };
            
            backupScript.onerror = function() {
                const error = new Error('无法加载SweetAlert2库');
                console.error(error);
                reject(error);
            };
            
            document.head.appendChild(backupScript);
        };
        
        // 添加到文档
        document.head.appendChild(script);
    });
}

// 导出函数
window.loadSweetAlert2 = loadSweetAlert2;

// 页面加载时自动加载SweetAlert2
document.addEventListener('DOMContentLoaded', () => {
    loadSweetAlert2().catch(error => {
        console.error('加载SweetAlert2时出错:', error);
    });
}); 