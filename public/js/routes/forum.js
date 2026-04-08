const express = require('express');
const router = express.Router();
const path = require('path');

// 获取所有帖子，支持分类筛选
router.get('/posts', async (req, res) => {
    try {
        const pool = req.app.locals.pool;
        const category = req.query.category || 'all';
        
        let query = `
            SELECT fp.*, u.username, COUNT(fc.id) AS comment_count
            FROM forum_posts fp
            LEFT JOIN users u ON fp.user_id = u.id
            LEFT JOIN forum_comments fc ON fp.id = fc.post_id
        `;
        
        const queryParams = [];
        
        // 如果有分类筛选，添加WHERE条件
        if (category !== 'all') {
            query += ` WHERE fp.tags LIKE ?`;
            queryParams.push(`%${category}%`);
        }
        
        // 分组和排序
        query += ` 
            GROUP BY fp.id 
            ORDER BY fp.created_at DESC
            LIMIT 50
        `;
        
        const [rows] = await pool.query(query, queryParams);
        
        // 格式化日期
        const posts = rows.map(post => {
            return {
                ...post,
                created_at: new Date(post.created_at).toLocaleString(),
                updated_at: new Date(post.updated_at).toLocaleString()
            };
        });
        
        res.json({ success: true, posts });
    } catch (err) {
        console.error('获取帖子列表失败:', err);
        res.status(500).json({ success: false, error: '获取帖子列表失败', details: err.message });
    }
});

// 获取单个帖子详情
router.get('/posts/:id', async (req, res) => {
    try {
        const postId = req.params.id;
        
        // 添加参数验证
        if (!postId) {
            return res.status(400).json({
                success: false,
                error: '缺少帖子ID参数',
                message: '请提供有效的帖子ID'
            });
        }
        
        const pool = req.app.locals.pool;
        
        // 增加帖子浏览量
        await pool.query(
            'UPDATE forum_posts SET views = views + 1 WHERE id = ?',
            [postId]
        );
        
        // 获取帖子详情，包括作者信息
        const [posts] = await pool.query(
            `SELECT p.*, u.username, u.avatar_url 
             FROM forum_posts p
             JOIN users u ON p.user_id = u.id
             WHERE p.id = ?`,
            [postId]
        );
        
        if (posts.length === 0) {
            return res.status(404).json({
                success: false,
                error: '帖子不存在',
                message: '请求的帖子不存在或已被删除'
            });
        }
        
        // 获取帖子评论
        const [comments] = await pool.query(
            `SELECT c.*, u.username, u.avatar_url 
             FROM forum_comments c
             JOIN users u ON c.user_id = u.id
             WHERE c.post_id = ?
             ORDER BY c.created_at ASC`,
            [postId]
        );
        
        // 处理日期格式
        const post = posts[0];
        post.created_at = new Date(post.created_at).toLocaleString();
        post.updated_at = new Date(post.updated_at).toLocaleString();
        
        comments.forEach(comment => {
            comment.created_at = new Date(comment.created_at).toLocaleString();
        });
        
        res.json({
            success: true,
            post: post,
            comments: comments
        });
    } catch (err) {
        console.error('获取帖子详情失败:', err);
        res.status(500).json({
            success: false,
            error: '服务器错误',
            message: '获取帖子详情时发生错误'
        });
    }
});

// 创建新帖子
router.post('/posts', async (req, res) => {
    try {
        const { user_id, title, content, tags } = req.body;
        
        // 详细的参数验证
        if (!user_id) {
            return res.status(400).json({ 
                success: false, 
                error: '缺少用户ID',
                field: 'user_id',
                message: '请提供有效的用户ID'
            });
        }
        
        if (!title || title.trim().length === 0) {
            return res.status(400).json({ 
                success: false, 
                error: '标题不能为空',
                field: 'title',
                message: '请输入帖子标题'
            });
        }
        
        if (!content || content.trim().length === 0) {
            return res.status(400).json({ 
                success: false, 
                error: '内容不能为空',
                field: 'content',
                message: '请输入帖子内容'
            });
        }
        
        // 如果标题或内容过长，也要返回错误
        if (title.length > 100) {
            return res.status(400).json({ 
                success: false, 
                error: '标题过长',
                field: 'title',
                message: '标题不能超过100个字符'
            });
        }
        
        if (content.length > 20000) {
            return res.status(400).json({ 
                success: false, 
                error: '内容过长',
                field: 'content',
                message: '内容不能超过20000个字符'
            });
        }
        
        const pool = req.app.locals.pool;
        
        // 检查用户是否存在
        const [userRows] = await pool.query(
            'SELECT id, username FROM users WHERE id = ?', 
            [user_id]
        );
        
        if (userRows.length === 0) {
            return res.status(404).json({ 
                success: false, 
                error: '用户不存在',
                message: '无法找到指定的用户'
            });
        }
        
        // 清理标签数据
        let cleanedTags = '';
        if (tags && typeof tags === 'string') {
            // 移除特殊字符，仅保留字母、数字、中文和逗号
            cleanedTags = tags
                .replace(/[^\w\u4e00-\u9fa5,]/g, '')
                .split(',')
                .map(tag => tag.trim())
                .filter(tag => tag.length > 0)
                .join(',');
        }
        
        // 创建帖子
        const [result] = await pool.query(
            'INSERT INTO forum_posts (user_id, title, content, tags) VALUES (?, ?, ?, ?)',
            [user_id, title.trim(), content.trim(), cleanedTags]
        );
        
        // 返回更详细的成功信息
        res.json({ 
            success: true, 
            message: '帖子创建成功',
            post_id: result.insertId,
            post: {
                id: result.insertId,
                title: title.trim(),
                user_id: user_id,
                username: userRows[0].username,
                tags: cleanedTags,
                created_at: new Date().toISOString()
            }
        });
    } catch (err) {
        console.error('创建帖子失败:', err);
        
        // 根据错误类型返回不同的错误信息
        if (err.code === 'ER_NO_REFERENCED_ROW') {
            return res.status(400).json({ 
                success: false, 
                error: '外键约束失败',
                message: '用户ID无效'
            });
        }
        
        res.status(500).json({ 
            success: false, 
            error: '服务器错误',
            message: '创建帖子时发生服务器错误',
            details: process.env.NODE_ENV === 'development' ? err.message : undefined
        });
    }
});

// 添加评论
router.post('/comments', async (req, res) => {
    try {
        const { post_id, user_id, content } = req.body;
        
        // 验证必要的字段
        if (!post_id || !user_id || !content) {
            return res.status(400).json({ success: false, error: '缺少必要字段' });
        }
        
        const pool = req.app.locals.pool;
        
        // 检查帖子是否存在
        const [postRows] = await pool.query('SELECT id FROM forum_posts WHERE id = ?', [post_id]);
        if (postRows.length === 0) {
            return res.status(404).json({ success: false, error: '帖子不存在' });
        }
        
        // 检查用户是否存在
        const [userRows] = await pool.query('SELECT id FROM users WHERE id = ?', [user_id]);
        if (userRows.length === 0) {
            return res.status(404).json({ success: false, error: '用户不存在' });
        }
        
        // 创建评论
        const [result] = await pool.query(
            'INSERT INTO forum_comments (post_id, user_id, content) VALUES (?, ?, ?)',
            [post_id, user_id, content]
        );
        
        // 获取评论信息，包括用户名
        const [commentRows] = await pool.query(`
            SELECT fc.*, u.username
            FROM forum_comments fc
            LEFT JOIN users u ON fc.user_id = u.id
            WHERE fc.id = ?
        `, [result.insertId]);
        
        const comment = {
            ...commentRows[0],
            created_at: new Date(commentRows[0].created_at).toLocaleString()
        };
        
        res.json({ 
            success: true, 
            message: '评论添加成功',
            comment
        });
    } catch (err) {
        console.error('添加评论失败:', err);
        res.status(500).json({ success: false, error: '添加评论失败', details: err.message });
    }
});

// 获取论坛分类列表
router.get('/categories', (req, res) => {
    // 返回预定义的分类
    const categories = [
        { id: 'all', name: '全部' },
        { id: 'discussion', name: '讨论' },
        { id: 'question', name: '问答' },
        { id: 'resource', name: '资源' },
        { id: 'experience', name: '经验分享' },
        { id: 'activity', name: '活动' }
    ];
    
    res.json({ success: true, categories });
});

// 修改前端路由处理
router.get('/post/:id', (req, res) => {
    const postId = req.params.id;
    
    // 添加参数验证
    if (!postId) {
        return res.status(400).send(`
            <html>
                <head>
                    <title>错误</title>
                    <style>
                        body { font-family: Arial, sans-serif; text-align: center; padding: 50px; }
                        .error-container { max-width: 600px; margin: 0 auto; }
                        .error-title { color: #d9534f; }
                        .back-link { margin-top: 20px; }
                    </style>
                </head>
                <body>
                    <div class="error-container">
                        <h1 class="error-title">缺少帖子ID参数</h1>
                        <p>您尝试访问的帖子页面需要提供有效的帖子ID。</p>
                        <div class="back-link">
                            <a href="/forum.html">返回论坛首页</a>
                        </div>
                    </div>
                </body>
            </html>
        `);
    }
    
    // 正常情况下，返回forum-post.html
    res.sendFile(path.join(__dirname, '../../', 'forum-post.html'));
});

module.exports = router; 