// 加载论坛帖子列表
function loadPosts(page = 1, category = null) {
    console.log('开始加载帖子列表...'); // 调试信息
    
    const postsContainer = document.getElementById('postsContainer');
    if (!postsContainer) {
        console.error('找不到帖子容器元素!');
        return;
    }
    
    postsContainer.innerHTML = `
        <div class="text-center p-5">
            <div class="spinner-border text-primary" role="status">
                <span class="visually-hidden">Loading...</span>
            </div>
            <p class="mt-2">加载帖子中...</p>
        </div>
    `;
    
    const url = category && category !== 'all' 
        ? `/api/forum/posts?category=${category}&page=${page}` 
        : `/api/forum/posts?page=${page}`;
    
    console.log(`正在请求帖子数据: ${url}`); // 调试信息
    
    fetch(url)
        .then(response => {
            console.log('收到服务器响应:', response.status); // 调试信息
            if (!response.ok) {
                throw new Error(`网络错误: ${response.status} ${response.statusText}`);
            }
            return response.json();
        })
        .then(data => {
            console.log('解析响应数据:', data); // 调试信息
            
            if (!data.success && data.error) {
                throw new Error(data.error);
            }
            
            // 检查帖子数据是否存在
            if (!data.posts) {
                // 尝试通过不同的属性名查找帖子数据
                if (Array.isArray(data)) {
                    // 如果响应直接是数组
                    renderPosts(data);
                } else {
                    // 如果找不到任何帖子数据
                    console.error('无法解析帖子数据:', data);
                    throw new Error('帖子数据格式无效');
                }
            } else {
                // 正常情况 - 使用data.posts
                renderPosts(data.posts);
            }
        })
        .catch(error => {
            console.error('加载帖子失败:', error);
            postsContainer.innerHTML = `
                <div class="alert alert-danger text-center p-4">
                    <h5><i class="bi bi-exclamation-triangle-fill"></i> 加载失败</h5>
                    <p>${error.message || '未知错误'}</p>
                    <button class="btn btn-outline-danger mt-2" onclick="loadPosts(${page}, '${category || 'all'}')">
                        <i class="bi bi-arrow-clockwise"></i> 重试
                    </button>
                    <div class="mt-3 text-start small">
                        <p>诊断信息:</p>
                        <pre class="bg-light p-2">${error.stack || '无详细错误信息'}</pre>
                    </div>
                </div>
            `;
        });
    
    // 内部函数：渲染帖子列表
    function renderPosts(posts) {
        if (!posts || posts.length === 0) {
            postsContainer.innerHTML = `
                <div class="alert alert-light text-center p-5">
                    <i class="bi bi-emoji-frown display-6"></i>
                    <p class="mt-3">暂无帖子</p>
                    <button class="btn btn-primary mt-2" id="emptyNewPostBtn">
                        <i class="bi bi-plus-circle"></i> 来发布第一个帖子吧
                    </button>
                </div>
            `;
            
            const newPostBtn = document.getElementById('emptyNewPostBtn');
            if (newPostBtn) {
                newPostBtn.addEventListener('click', showNewPostForm);
            }
            return;
        }
        
        // 渲染帖子列表
        const cardsHtml = posts.map(post => {
            // 检查帖子对象是否有效
            if (!post || typeof post !== 'object') {
                console.error('无效的帖子对象:', post);
                return '';
            }
            
            return `
                <div class="card mb-3">
                    <div class="card-header d-flex justify-content-between align-items-center">
                        <div>
                            <img src="${post.avatar_url || '/image/user-avatar.png'}" class="avatar me-2" alt="${post.username || '用户'}">
                            <span class="fw-bold">${post.username || '匿名用户'}</span>
                        </div>
                        <small class="text-muted">${formatDate(post.created_at)}</small>
                    </div>
                    <div class="card-body">
                        <h5 class="card-title">
                            <a href="/forum-post.html?id=${post.id}" class="text-decoration-none">${post.title || '无标题'}</a>
                        </h5>
                        <p class="card-text">${truncateText(post.content, 150)}</p>
                        <div class="d-flex justify-content-between">
                            <div>
                                ${formatTags(post.tags)}
                            </div>
                            <div>
                                <small class="text-muted">
                                    <i class="bi bi-eye"></i> ${post.views || 0} 
                                    <i class="bi bi-chat ms-2"></i> ${post.comment_count || 0}
                                </small>
                            </div>
                        </div>
                    </div>
                    <div class="card-footer bg-transparent">
                        <a href="/forum-post.html?id=${post.id}" class="btn btn-sm btn-outline-primary">查看详情</a>
                    </div>
                </div>
            `;
        }).join('');
        
        postsContainer.innerHTML = cardsHtml;
    }
}

// 辅助函数：格式化日期
function formatDate(dateString) {
    if (!dateString) return '未知时间';
    
    try {
        const date = new Date(dateString);
        if (isNaN(date.getTime())) {
            return dateString; // 如果解析失败，返回原始字符串
        }
        return date.toLocaleString();
    } catch (e) {
        console.error('日期格式化错误:', e);
        return dateString;
    }
}

// 辅助函数：截断文本
function truncateText(text, maxLength) {
    if (!text) return '无内容';
    return text.length > maxLength ? text.substring(0, maxLength) + '...' : text;
}

// 辅助函数：格式化标签
function formatTags(tags) {
    if (!tags) return '';
    
    try {
        // 尝试解析标签
        let tagsArray = [];
        
        if (typeof tags === 'string') {
            // 如果是字符串，尝试按逗号分隔
            tagsArray = tags.split(',').map(tag => tag.trim()).filter(tag => tag);
        } else if (Array.isArray(tags)) {
            // 如果已经是数组
            tagsArray = tags.filter(tag => tag);
        }
        
        if (tagsArray.length === 0) return '';
        
        return tagsArray
            .map(tag => `<span class="badge bg-light text-dark me-1">${tag}</span>`)
            .join('');
    } catch (e) {
        console.error('解析标签出错:', e, tags);
        return '';
    }
}

// 加载分类
function loadCategories() {
    console.log('开始加载分类...'); // 调试信息
    
    const categoriesContainer = document.getElementById('categoriesContainer');
    if (!categoriesContainer) {
        console.error('找不到分类容器元素!');
        return;
    }
    
    fetch('/api/forum/categories')
        .then(response => {
            if (!response.ok) {
                throw new Error(`网络错误: ${response.status}`);
            }
            return response.json();
        })
        .then(data => {
            console.log('分类数据:', data); // 调试信息
            
            if (!data.success && data.error) {
                throw new Error(data.error);
            }
            
            if (!data.categories) {
                // 创建默认分类
                const defaultCategories = [
                    { id: 'all', name: '全部' },
                    { id: 'discussion', name: '讨论' },
                    { id: 'question', name: '问答' },
                    { id: 'resource', name: '资源' }
                ];
                
                renderCategories(defaultCategories);
            } else {
                renderCategories(data.categories);
            }
        })
        .catch(error => {
            console.error('加载分类失败:', error);
            categoriesContainer.innerHTML = `
                <div class="alert alert-warning py-2">
                    加载分类失败: ${error.message}
                    <button class="btn btn-sm btn-warning ms-2" onclick="loadCategories()">
                        <i class="bi bi-arrow-clockwise"></i> 重试
                    </button>
                </div>
            `;
        });
    
    // 内部函数：渲染分类
    function renderCategories(categories) {
        const html = categories.map(category => `
            <button class="btn btn-outline-secondary btn-sm me-2 mb-2 category-btn" 
                    data-category="${category.id}">
                ${category.name}
            </button>
        `).join('');
        
        categoriesContainer.innerHTML = html;
        
        // 设置默认激活"全部"分类
        const allCategoryBtn = document.querySelector('[data-category="all"]');
        if (allCategoryBtn) {
            allCategoryBtn.classList.remove('btn-outline-secondary');
            allCategoryBtn.classList.add('btn-secondary');
        }
        
        // 添加分类点击事件
        document.querySelectorAll('.category-btn').forEach(btn => {
            btn.addEventListener('click', function() {
                const category = this.dataset.category;
                
                // 更新按钮样式
                document.querySelectorAll('.category-btn').forEach(b => {
                    b.classList.remove('btn-secondary');
                    b.classList.add('btn-outline-secondary');
                });
                
                this.classList.remove('btn-outline-secondary');
                this.classList.add('btn-secondary');
                
                // 加载该分类的帖子
                loadPosts(1, category);
            });
        });
    }
}

// 显示新建帖子表单
function showNewPostForm() {
    // 创建模态框HTML
    const modalHtml = `
        <div class="modal fade" id="newPostModal" tabindex="-1" aria-labelledby="newPostModalLabel" aria-hidden="true">
            <div class="modal-dialog modal-lg">
                <div class="modal-content">
                    <div class="modal-header">
                        <h5 class="modal-title" id="newPostModalLabel">发布新帖</h5>
                        <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Close"></button>
                    </div>
                    <div class="modal-body">
                        <form id="newPostForm">
                            <div class="mb-3">
                                <label for="postTitle" class="form-label">标题</label>
                                <input type="text" class="form-control" id="postTitle" placeholder="请输入帖子标题" required>
                                <div class="invalid-feedback">请输入标题</div>
                            </div>
                            <div class="mb-3">
                                <label for="postContent" class="form-label">内容</label>
                                <textarea class="form-control" id="postContent" rows="6" placeholder="请输入帖子内容" required></textarea>
                                <div class="invalid-feedback">请输入内容</div>
                            </div>
                            <div class="mb-3">
                                <label for="postTags" class="form-label">标签</label>
                                <input type="text" class="form-control" id="postTags" placeholder="多个标签用逗号分隔，如：问题,英语学习">
                                <div class="form-text">可选，用于分类你的帖子</div>
                            </div>
                        </form>
                    </div>
                    <div class="modal-footer">
                        <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">取消</button>
                        <button type="button" class="btn btn-primary" id="submitNewPost">发布</button>
                    </div>
                </div>
            </div>
        </div>
    `;
    
    // 如果页面上已经有模态框，则移除它
    const existingModal = document.getElementById('newPostModal');
    if (existingModal) {
        existingModal.remove();
    }
    
    // 添加模态框到页面
    document.body.insertAdjacentHTML('beforeend', modalHtml);
    
    // 创建模态框实例
    const modalElement = document.getElementById('newPostModal');
    const modal = new bootstrap.Modal(modalElement);
    
    // 显示模态框
    modal.show();
    
    // 绑定提交事件
    document.getElementById('submitNewPost').addEventListener('click', function() {
        submitNewPost(modal);
    });
    
    // 监听回车键在标题输入后转到内容输入
    document.getElementById('postTitle').addEventListener('keydown', function(e) {
        if (e.key === 'Enter') {
            e.preventDefault();
            document.getElementById('postContent').focus();
        }
    });
}

// 提交新帖
async function submitNewPost(modal) {
    const titleInput = document.getElementById('postTitle');
    const contentInput = document.getElementById('postContent');
    const tagsInput = document.getElementById('postTags');
    
    // 简单表单验证
    let isValid = true;
    
    if (!titleInput.value.trim()) {
        titleInput.classList.add('is-invalid');
        isValid = false;
    } else {
        titleInput.classList.remove('is-invalid');
    }
    
    if (!contentInput.value.trim()) {
        contentInput.classList.add('is-invalid');
        isValid = false;
    } else {
        contentInput.classList.remove('is-invalid');
    }
    
    if (!isValid) {
        return; // 如果验证失败，不继续提交
    }
    
    // 显示提交中状态
    const submitBtn = document.getElementById('submitNewPost');
    const originalText = submitBtn.textContent || '发布'; // 保存原始文本
    submitBtn.disabled = true;
    submitBtn.innerHTML = '<span class="spinner-border spinner-border-sm" role="status" aria-hidden="true"></span> 发布中...';
    
    try {
        // 准备请求数据 - 使用测试用户
        // 在实际系统中应当从登录状态获取用户ID
        const postData = {
            // 使用一个有效的用户ID (通常应该是当前登录用户的ID)
            // 由于这只是演示，我们使用一个可能存在的ID
            user_id: 1, // 假设用户表中ID=1的用户存在
            title: titleInput.value.trim(),
            content: contentInput.value.trim(),
            tags: tagsInput.value.trim()
        };
        
        console.log('准备发送的帖子数据:', postData);
        
        // 发送请求到正确的API端点
        // 检查服务器上是否挂载了该路由
        const response = await fetch('/api/forum/posts', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(postData)
        });
        
        // 解析响应
        const result = await response.json();
        console.log('服务器响应:', result);
        
        if (!response.ok) {
            // 处理服务器返回的错误
            throw new Error(result.message || result.error || '发布失败');
        }
        
        if (!result.success) {
            throw new Error(result.message || result.error || '发布失败');
        }
        
        // 发布成功，关闭模态框
        modal.hide();
        
        // 显示成功消息
        showAlert('success', '帖子发布成功！', 3000);
        
        // 如果服务器返回了帖子ID，可以直接跳转到该帖子
        if (result.post_id) {
            setTimeout(() => {
                window.location.href = `/forum-post.html?id=${result.post_id}`;
            }, 1000);
        } else {
            // 重新加载帖子列表
            loadPosts();
        }
        
    } catch (error) {
        console.error('发布帖子失败:', error);
        
        // 提供更具体的错误消息
        let errorMessage = error.message || '未知错误';
        if (errorMessage.includes('Not Found') || errorMessage.includes('404')) {
            errorMessage = '服务器API未找到，请确认后端路由是否正确配置';
        } else if (errorMessage.includes('用户不存在') || errorMessage.includes('用户ID')) {
            errorMessage = '用户验证失败，请确保您已登录或使用有效的用户ID';
        }
        
        showAlert('danger', `发布失败: ${errorMessage}`, 5000);
    } finally {
        // 恢复按钮状态 - 无论成功还是失败都会执行
        submitBtn.disabled = false;
        submitBtn.textContent = originalText;
    }
}

// 显示提示消息
function showAlert(type, message, duration = 3000) {
    // 创建提示元素
    const alertEl = document.createElement('div');
    alertEl.className = `alert alert-${type} alert-dismissible fade show position-fixed top-0 start-50 translate-middle-x mt-3`;
    alertEl.style.zIndex = '9999';
    alertEl.style.maxWidth = '90%';
    alertEl.style.width = '400px';
    
    alertEl.innerHTML = `
        ${message}
        <button type="button" class="btn-close" data-bs-dismiss="alert" aria-label="Close"></button>
    `;
    
    // 添加到页面
    document.body.appendChild(alertEl);
    
    // 自动关闭
    if (duration) {
        setTimeout(() => {
            alertEl.classList.remove('show');
            setTimeout(() => alertEl.remove(), 150);
        }, duration);
    }
}

// 页面初始化
document.addEventListener('DOMContentLoaded', function() {
    console.log('论坛页面加载完成，开始初始化...'); // 调试信息
    
    // 初始化事件监听
    const newPostBtn = document.getElementById('newPostBtn');
    if (newPostBtn) {
        newPostBtn.addEventListener('click', showNewPostForm);
    } else {
        console.warn('找不到 newPostBtn 元素');
    }
    
    // 加载分类
    loadCategories();
    
    // 加载帖子列表
    loadPosts();
});

console.log('forum.js 脚本已加载'); // 调试信息 