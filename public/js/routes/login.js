const express = require('express');
const router = express.Router();
const mysql = require('mysql2/promise');
const crypto = require('crypto');

// 尝试导入JWT，如果没有安装则使用简单的替代方案
let jwt;
try {
    jwt = require('jsonwebtoken');
    console.log('已加载JWT模块');
} catch (err) {
    console.warn('未安装jsonwebtoken包，将使用简化的令牌生成方式');
    // 简单的替代函数
    jwt = {
        sign: (payload, secret, options) => {
            // 一个非常简化的令牌生成方式，仅用于开发环境
            const header = { alg: 'SIMPLE', typ: 'JWT' };
            const encodedHeader = Buffer.from(JSON.stringify(header)).toString('base64');
            const encodedPayload = Buffer.from(JSON.stringify(payload)).toString('base64');
            const signature = crypto.createHmac('sha256', secret)
                .update(`${encodedHeader}.${encodedPayload}`)
                .digest('base64');
            return `${encodedHeader}.${encodedPayload}.${signature}`;
        },
        verify: (token, secret) => {
            try {
                // 极简验证，仅返回payload部分
                const parts = token.split('.');
                if (parts.length !== 3) throw new Error('无效的令牌格式');
                return JSON.parse(Buffer.from(parts[1], 'base64').toString());
            } catch (err) {
                throw new Error('令牌验证失败');
            }
        }
    };
}

// 使用与 app.js 相同的数据库配置
const dbConfig = {
    host: process.env.AUTH_DB_HOST || 'localhost',
    user: process.env.AUTH_DB_USER || 'root',
    password: process.env.AUTH_DB_PASSWORD || 'root',
    database: process.env.AUTH_DB_NAME || 'user_auth'
};

const pool = mysql.createPool(dbConfig);

// 发送验证码路由
router.post('/send_code', async (req, res) => {
    const { phone } = req.body;
    
    if (!phone || !/^1[3-9]\d{9}$/.test(phone)) {
        return res.json({ success: false, message: '无效的手机号' });
    }
    
    try {
        const connection = await pool.getConnection();
        
        // 检查是否在60秒内已经发送过验证码
        const [recentCodes] = await connection.query(
            `SELECT created_at FROM verification_codes 
             WHERE phone = ? AND created_at > DATE_SUB(NOW(), INTERVAL 60 SECOND)
             ORDER BY created_at DESC LIMIT 1`,
            [phone]
        );
        
        if (recentCodes.length > 0) {
            connection.release();
            return res.json({ success: false, message: '请等待60秒后再次发送' });
        }
        
        // 生成6位随机验证码
        const code = Array.from({ length: 6 }, () => Math.floor(Math.random() * 10)).join('');
        
        // 保存验证码
        await connection.query(
            `INSERT INTO verification_codes (phone, code, expires_at)
             VALUES (?, ?, DATE_ADD(NOW(), INTERVAL 5 MINUTE))`,
            [phone, code]
        );
        
        connection.release();
        console.log(`验证码: ${code}`); // 开发环境下在控制台显示验证码
        
        res.json({ success: true, message: '验证码已发送' });
        
    } catch (err) {
        console.error('Database error:', err);
        res.json({ success: false, message: '发送验证码失败' });
    }
});

// 登录路由
router.post('/login', async (req, res) => {
    console.log('收到登录请求:', req.body);
    
    try {
        const { username, password } = req.body;
        
        // 验证请求参数
        if (!username || !password) {
            console.log('登录失败: 缺少用户名或密码');
            return res.status(400).json({ 
                success: false, 
                message: '请提供用户名和密码' 
            });
        }
        
        // 使用应用程序的全局连接池
        const pool = req.app.locals.pool;
        if (!pool) {
            console.error('数据库连接池未初始化');
            return res.status(500).json({
                success: false,
                message: '服务器配置错误，请联系管理员'
            });
        }
        
        try {
            // 检查用户表是否存在
            await pool.query('SELECT 1 FROM users LIMIT 1');
        } catch (err) {
            if (err.code === 'ER_NO_SUCH_TABLE') {
                console.log('用户表不存在，正在创建...');
                // 创建用户表
                await pool.query(`
                    CREATE TABLE IF NOT EXISTS users (
                        id INT AUTO_INCREMENT PRIMARY KEY,
                        username VARCHAR(50) NOT NULL UNIQUE,
                        password VARCHAR(255) NOT NULL,
                        email VARCHAR(100),
                        phone VARCHAR(20) NOT NULL,
                        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                        last_login TIMESTAMP NULL,
                        role ENUM('user', 'admin') DEFAULT 'user',
                        avatar_url VARCHAR(255)
                    )
                `);
                
                // 创建示例用户
                const adminPassword = crypto.createHash('sha256').update('admin123').digest('hex');
                try {
                    await pool.query(`
                        INSERT INTO users (username, password, phone, role) 
                        VALUES ('admin', ?, '13800138000', 'admin')
                    `, [adminPassword]);
                    console.log('创建了管理员用户: admin/admin123');
                } catch (insertErr) {
                    console.warn('创建管理员用户时出错:', insertErr.message);
                }
            }
        }
        
        // 用户可以用用户名、邮箱或手机号登录
        const [rows] = await pool.query(
            'SELECT * FROM users WHERE username = ? OR email = ? OR phone = ?',
            [username, username, username]
        );
        
        console.log(`查询用户结果: 找到 ${rows.length} 个匹配用户`);
        
        // 开发模式：如果用户不存在，自动创建
        if (rows.length === 0) {
            console.log('用户不存在，自动创建:', username);
            
            // 创建哈希密码
            const hashedPassword = crypto.createHash('sha256').update(password).digest('hex');
            
            // 判断输入的是用户名、邮箱还是手机号
            const isEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(username);
            const isPhone = /^1[3-9]\d{9}$/.test(username);
            
            // 设置默认值
            let email = null;
            let phone = '13800138000';
            let actualUsername = username;
            
            if (isEmail) {
                email = username;
                actualUsername = username.split('@')[0]; // 使用邮箱前缀作为用户名
            } else if (isPhone) {
                phone = username;
                actualUsername = 'user_' + username.substring(7); // 使用手机号后4位作为用户名
            }
            
            try {
                // 插入新用户
                const [result] = await pool.query(
                    'INSERT INTO users (username, password, email, phone) VALUES (?, ?, ?, ?)',
                    [actualUsername, hashedPassword, email, phone]
                );
                
                // 生成简单的token
                const token = 'DEV_TOKEN_' + result.insertId;
                
                // 返回新创建的用户信息
                return res.json({
                    success: true,
                    message: '登录成功 (自动创建的用户)',
                    user: {
                        id: result.insertId,
                        username: actualUsername,
                        email,
                        phone,
                        role: 'user',
                        created_at: new Date().toISOString()
                    },
                    token
                });
            } catch (createErr) {
                console.error('创建用户失败:', createErr);
                // 如果是唯一键冲突，可能是并发创建了相同用户名
                if (createErr.code === 'ER_DUP_ENTRY') {
                    return res.status(409).json({
                        success: false,
                        message: '用户名或手机号已被使用，请使用其他凭证'
                    });
                }
                throw createErr; // 其他错误继续抛出
            }
        }
        
        const user = rows[0];
        
        // 密码验证 - 使用SHA-256哈希
        const hashedPassword = crypto.createHash('sha256').update(password).digest('hex');
        
        // 开发模式：忽略密码验证
        if (process.env.NODE_ENV !== 'production' && password === 'dev_pass_123') {
            console.log('使用开发模式密码，跳过密码验证');
        } else if (hashedPassword !== user.password) {
            console.log('登录失败: 密码错误');
            return res.status(401).json({ 
                success: false, 
                message: '用户名或密码错误' 
            });
        }
        
        // 生成简单的令牌
        let token;
        try {
            // 生成JWT令牌，有效期24小时
            token = jwt.sign(
                { 
                    id: user.id, 
                    username: user.username,
                    role: user.role || 'user'
                }, 
                process.env.JWT_SECRET || 'your_jwt_secret', 
                { expiresIn: '24h' }
            );
        } catch (tokenErr) {
            console.error('生成令牌失败，使用简单替代:', tokenErr);
            token = 'SIMPLE_TOKEN_' + user.id + '_' + Date.now();
        }
        
        // 更新最后登录时间
        try {
            await pool.query(
                'UPDATE users SET last_login = NOW() WHERE id = ?',
                [user.id]
            );
        } catch (updateErr) {
            console.warn('更新登录时间失败:', updateErr);
            // 非关键错误，继续执行
        }
        
        // 设置cookie
        res.cookie('auth_token', token, {
            httpOnly: true,
            maxAge: 24 * 60 * 60 * 1000, // 24小时
            path: '/'
        });
        
        console.log('登录成功:', user.username);
        
        // 返回用户信息（不包含密码）
        res.json({
            success: true,
            message: '登录成功',
            user: {
                id: user.id,
                username: user.username,
                email: user.email,
                phone: user.phone,
                role: user.role || 'user',
                avatar_url: user.avatar_url,
                last_login: user.last_login
            },
            token
        });
    } catch (err) {
        console.error('登录过程出错:', err);
        res.status(500).json({ 
            success: false, 
            message: '服务器错误，请稍后再试',
            error: process.env.NODE_ENV === 'development' ? err.message : undefined
        });
    }
});

// 注册路由
router.post('/register', async (req, res) => {
    console.log('收到注册请求:', req.body);
    
    try {
        const { username, password, email, phone } = req.body;
        
        // 验证请求数据
        if (!username || !password || !phone) {
            console.log('注册失败: 缺少必要字段');
            return res.status(400).json({ 
                success: false, 
                message: '请提供用户名、密码和手机号' 
            });
        }
        
        const pool = req.app.locals.pool;
        
        // 检查用户名是否已存在
        const [existingUsers] = await pool.query(
            'SELECT id FROM users WHERE username = ? OR phone = ? OR (email = ? AND email IS NOT NULL)',
            [username, phone, email]
        );
        
        if (existingUsers.length > 0) {
            console.log('注册失败: 用户名、邮箱或手机号已存在');
            return res.status(409).json({ 
                success: false, 
                message: '用户名、邮箱或手机号已被使用' 
            });
        }
        
        // 密码哈希
        const hashedPassword = crypto.createHash('sha256').update(password).digest('hex');
        
        // 创建用户
        const [result] = await pool.query(
            'INSERT INTO users (username, password, email, phone) VALUES (?, ?, ?, ?)',
            [username, hashedPassword, email, phone]
        );
        
        // 生成JWT令牌
        const token = jwt.sign(
            { 
                id: result.insertId, 
                username: username,
                role: 'user'
            }, 
            process.env.JWT_SECRET || 'your_jwt_secret', 
            { expiresIn: '24h' }
        );
        
        console.log('注册成功:', username, '用户ID:', result.insertId);
        
        // 设置cookie
        res.cookie('auth_token', token, {
            httpOnly: true,
            maxAge: 24 * 60 * 60 * 1000, // 24小时
            path: '/',
            sameSite: 'strict'
        });
        
        res.json({
            success: true,
            message: '注册成功',
            user: {
                id: result.insertId,
                username,
                email,
                phone,
                role: 'user'
            },
            token
        });
    } catch (err) {
        console.error('注册过程出错:', err);
        
        // 处理特定的错误类型
        if (err.code === 'ER_NO_SUCH_TABLE') {
            // 尝试创建用户表
            try {
                const pool = req.app.locals.pool;
                await pool.query(`
                    CREATE TABLE IF NOT EXISTS users (
                        id INT AUTO_INCREMENT PRIMARY KEY,
                        username VARCHAR(50) NOT NULL UNIQUE,
                        password VARCHAR(255) NOT NULL,
                        email VARCHAR(100),
                        phone VARCHAR(20) NOT NULL UNIQUE,
                        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                        last_login TIMESTAMP NULL,
                        role ENUM('user', 'admin') DEFAULT 'user',
                        avatar_url VARCHAR(255)
                    )
                `);
                
                return res.status(500).json({
                    success: false,
                    message: '系统正在初始化，请稍后再试'
                });
            } catch (initError) {
                console.error('创建用户表失败:', initError);
            }
        }
        
        res.status(500).json({ 
            success: false, 
            message: '注册失败，请稍后再试',
            error: process.env.NODE_ENV === 'development' ? err.message : undefined
        });
    }
});

// 获取当前用户信息
router.get('/user', async (req, res) => {
    try {
        // 从cookie获取令牌
        const token = req.cookies.auth_token;
        
        if (!token) {
            return res.status(401).json({ 
                success: false, 
                message: '未登录' 
            });
        }
        
        // 验证令牌
        const decoded = jwt.verify(token, process.env.JWT_SECRET || 'your_jwt_secret');
        
        const pool = req.app.locals.pool;
        
        // 获取用户信息
        const [rows] = await pool.query(
            'SELECT id, username, email, phone, role, avatar_url, last_login FROM users WHERE id = ?',
            [decoded.id]
        );
        
        if (rows.length === 0) {
            return res.status(404).json({ 
                success: false, 
                message: '用户不存在' 
            });
        }
        
        res.json({
            success: true,
            user: rows[0]
        });
    } catch (err) {
        console.error('获取用户信息错误:', err);
        
        if (err.name === 'JsonWebTokenError' || err.name === 'TokenExpiredError') {
            return res.status(401).json({ 
                success: false, 
                message: '登录已过期，请重新登录' 
            });
        }
        
        res.status(500).json({ 
            success: false, 
            message: '服务器错误',
            error: process.env.NODE_ENV === 'development' ? err.message : undefined
        });
    }
});

// 登出路由
router.post('/logout', (req, res) => {
    res.json({ success: true, message: '登出成功' });
});

module.exports = router; 