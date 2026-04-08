const express = require('express');
const router = express.Router();
const mysql = require('mysql2/promise');

// 数据库配置
const dbConfig = {
    host: process.env.WORD_DB_HOST || 'localhost',
    user: process.env.WORD_DB_USER || 'root',
    password: process.env.WORD_DB_PASSWORD || 'root',
    database: process.env.WORD_DB_NAME || 'word_matching',
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
};

// 创建数据库连接池
const pool = mysql.createPool(dbConfig);

// 获取随机句子API - 支持难度筛选
router.get('/random', async (req, res) => {
    try {
        // 获取请求参数
        const level = req.query.level || 'medium'; // 默认中等难度
        
        // 预处理难度参数，使用标准的数据库难度值
        let difficulty;
        switch (level.toLowerCase()) {
            case 'easy':
            case 'beginner':
                difficulty = 'easy';
                break;
            case 'hard':
            case 'advanced':
                difficulty = 'hard';
                break;
            case 'medium':
            case 'intermediate':
            default:
                difficulty = 'medium';
                break;
        }
        
        // 获取数据库连接池
        const pool = req.app.locals.pool; // 假设连接池已经在app.js中设置
        
        // 查询对应难度的随机句子
        let query = 'SELECT * FROM sentences WHERE difficulty = ? ORDER BY RAND() LIMIT 1';
        const [rows] = await pool.query(query, [difficulty]);
        
        // 如果没有找到句子，返回适当的错误响应
        if (rows.length === 0) {
            // 尝试获取任意难度的句子
            const [anyRows] = await pool.query('SELECT * FROM sentences ORDER BY RAND() LIMIT 1');
            
            if (anyRows.length === 0) {
                // 如果数据库中没有任何句子，返回预设的句子
                return res.json({
                    id: 0,
                    sentence: "The quick brown fox jumps over the lazy dog.",
                    translation: "那只敏捷的棕色狐狸跳过了那只懒狗。",
                    difficulty: "medium"
                });
            }
            
            // 返回找到的任意难度句子
            return res.json(anyRows[0]);
        }
        
        // 返回找到的句子
        res.json(rows[0]);
    } catch (err) {
        console.error('获取随机句子失败:', err);
        res.status(500).json({ error: '获取随机句子失败', details: err.message });
    }
});

// 获取所有句子
router.get('/', async (req, res) => {
    try {
        const pool = req.app.locals.pool;
        const [rows] = await pool.query('SELECT * FROM sentences');
        res.json(rows);
    } catch (err) {
        console.error('获取所有句子失败:', err);
        res.status(500).json({ error: '获取所有句子失败', details: err.message });
    }
});

// 添加新句子
router.post('/', async (req, res) => {
    try {
        const { sentence, translation, difficulty = 'medium' } = req.body;
        
        if (!sentence || !translation) {
            return res.status(400).json({ error: '句子和翻译不能为空' });
        }
        
        const pool = req.app.locals.pool;
        const result = await pool.query(
            'INSERT INTO sentences (sentence, translation, difficulty) VALUES (?, ?, ?)',
            [sentence, translation, difficulty]
        );
        
        res.json({ 
            success: true, 
            id: result[0].insertId,
            message: '句子添加成功'
        });
    } catch (err) {
        console.error('添加句子失败:', err);
        res.status(500).json({ error: '添加句子失败', details: err.message });
    }
});

module.exports = router; 