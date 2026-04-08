const mysql = require('mysql2/promise');

// 创建数据库连接池
const pool = mysql.createPool({
    host: 'localhost',
    user: 'root',         // 请根据实际情况修改用户名
    password: 'root',     // 请根据实际情况修改密码
    database: 'user_auth',
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
});

module.exports = pool;