require('dotenv').config();
const express = require('express');
const mysql = require('mysql2/promise');
const crypto = require('crypto');
const path = require('path');
const bodyParser = require('body-parser');
const cors = require('cors');
const multer = require('multer');
const fetch = require('node-fetch');
const fs = require('fs');
const AipSpeechClient = require('baidu-aip-sdk').speech;
const md5 = require('md5');
const axios = require('axios');
const CryptoJS = require('crypto-js');
const FormData = require('form-data');
const pdfParse = require('pdf-parse');
const mammoth = require('mammoth');
const { exec, execSync } = require('child_process');
const { v4: uuidv4 } = require('uuid');
const os = require('os');
const cookieParser = require('cookie-parser'); // 添加cookie-parser模块
const util = require('util'); // 添加util模块导入

// 配置multer用于处理文件上传
// 使用内存存储，不再保存到磁盘
const storage = multer.memoryStorage();
const upload = multer({
  storage: storage,
  limits: { fileSize: 50 * 1024 * 1024 } // 50MB 大小限制
});

// 导入路由
const loginRouter = require('./public/js/routes/login');
const speechAssessmentRouter = require('./public/js/routes/speech-assessment');
const sentencesRouter = require('./public/js/routes/sentences');
const forumRouter = require('./public/js/routes/forum');

const app = express();
const port = process.env.PORT || 3000;

// 中间件配置
app.use(cors());
app.use(express.static(path.join(__dirname, 'public')));
app.use('/images', express.static(path.join(__dirname, 'public/images')));
app.use('/image', express.static(path.join(__dirname, 'public/image')));
app.use('/js', express.static(path.join(__dirname, 'public/js')));
app.use('/css', express.static(path.join(__dirname, 'public/css')));
app.use('/webfonts', express.static(path.join(__dirname, 'public/webfonts')));
app.use('/fonts', express.static(path.join(__dirname, 'public/fonts'))); // 为Bootstrap图标添加fonts路径
app.use(express.static('.'));
app.use(bodyParser.json({ limit: '50mb' }));
app.use(express.json({ limit: '50mb' }));
app.use(bodyParser.urlencoded({ extended: true, limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));
app.use(cookieParser()); // 注册cookie解析中间件

// 添加翻译API路由
app.post('/translate', async (req, res) => {
    try {
        const { text } = req.body;
        
        if (!text) {
            return res.status(400).json({ 
                error: '缺少文本参数',
                details: '请提供需要翻译的文本'
            });
        }
        
        // 检测语言类型
        const hasChinese = /[\u4e00-\u9fa5]/.test(text);
        const hasEnglish = /[a-zA-Z]/.test(text);
        
        // 确定源语言和目标语言
        let from, to;
        
        if (hasChinese && !hasEnglish) {
            // 纯中文，翻译为英文
            from = 'zh';
            to = 'en';
        } else {
            // 默认翻译为中文
            from = 'auto';
            to = 'zh';
        }
        
        console.log(`翻译请求: 文本长度=${text.length}, 源语言=${from}, 目标语言=${to}`);
        
        // 百度翻译API配置
        const BAIDU_API_URL = 'https://fanyi-api.baidu.com/api/trans/vip/translate';
        const BAIDU_APPID = '20250213002272927';
        const BAIDU_KEY = '8IuLn5t9jLZphQYerb8j';
        
        // 生成随机数
        const salt = Date.now().toString();
        
        // 计算签名: appid+q+salt+密钥
        const sign = crypto.createHash('md5').update(BAIDU_APPID + text + salt + BAIDU_KEY).digest('hex');
        
        // 构建请求参数
        const params = {
            q: text,
            from: from,
            to: to,
            appid: BAIDU_APPID,
            salt: salt,
            sign: sign
        };
        
        // 发送请求到百度翻译API
        const response = await axios.get(BAIDU_API_URL, { params });
        
        console.log('百度翻译API响应:', response.data);
        
        // 检查是否有错误
        if (response.data.error_code) {
            return res.status(500).json({
                error: '翻译失败',
                error_code: response.data.error_code,
                details: response.data.error_msg
            });
        }
        
        // 返回翻译结果
        res.json(response.data);
        
    } catch (err) {
        console.error('翻译服务错误:', err);
        res.status(500).json({ 
            error: '翻译服务错误', 
            details: err.message || '服务器内部错误'
        });
    }
});

// 添加Sox音频处理函数
async function processAudioWithSox(inputBuffer, mimetype) {
    return new Promise((resolve, reject) => {
        // 创建临时文件名
        const tempDir = os.tmpdir();
        const inputFile = path.join(tempDir, `input-${uuidv4()}.raw`);  // 使用.raw扩展名表示原始PCM数据
        const outputFile = path.join(tempDir, `output-${uuidv4()}.wav`);
        
        // 保存输入的音频数据到临时文件
        fs.writeFileSync(inputFile, inputBuffer);
        
        console.log(`处理音频文件: ${inputFile} -> ${outputFile}`);
        console.log(`原始MIME类型: ${mimetype}`);
        
        try {
            // 检查Sox是否已安装
            try {
                execSync('sox --version', { stdio: 'pipe' });
                console.log('Sox已安装，可以继续处理');
            } catch (e) {
                console.error('Sox未安装，请先安装Sox音频处理工具');
                reject(new Error('Sox未安装，请先安装Sox音频处理工具'));
                return;
            }
            
            // 根据MIME类型选择Sox命令
            let soxCommand;
            if (mimetype === 'audio/pcm' || mimetype === 'audio/l16' || /pcm/.test(mimetype)) {
                // 当输入是PCM数据时，使用-t raw参数指定原始格式
                soxCommand = `sox -t raw -r 44100 -b 16 -c 1 -e signed "${inputFile}" -r 16000 -b 16 -c 1 "${outputFile}"`;
                console.log('检测到PCM数据，使用raw格式处理');
            } else if (mimetype === 'audio/wav' || mimetype === 'audio/x-wav' || /wav/.test(mimetype)) {
                // 当输入是WAV文件时
                soxCommand = `sox "${inputFile}" -r 16000 -b 16 -c 1 "${outputFile}"`;
                console.log('检测到WAV数据，直接处理');
            } else {
                // 默认尝试作为raw处理
                soxCommand = `sox -t raw -r 44100 -b 16 -c 1 -e signed "${inputFile}" -r 16000 -b 16 -c 1 "${outputFile}"`;
                console.log('未知音频格式，尝试以raw格式处理');
            }
            
            console.log(`执行Sox命令: ${soxCommand}`);
            
            exec(soxCommand, (error, stdout, stderr) => {
                if (error) {
                    console.error(`Sox处理错误: ${error.message}`);
                    console.error(`stderr: ${stderr}`);
                    
                    // 如果第一次处理失败，尝试使用不同的参数
                    if (/raw/.test(soxCommand)) {
                        // 尝试不同的采样率和编码
                        const fallbackCommand = `sox -t raw -r 16000 -b 16 -c 1 -e signed "${inputFile}" -r 16000 -b 16 -c 1 "${outputFile}"`;
                        console.log(`第一次处理失败，尝试备用命令: ${fallbackCommand}`);
                        
                        exec(fallbackCommand, (fbError, fbStdout, fbStderr) => {
                            if (fbError) {
                                console.error(`备用Sox处理也失败: ${fbError.message}`);
                                // 删除临时文件
                                try {
                                    fs.unlinkSync(inputFile);
                                } catch (e) {
                                    console.error(`删除临时输入文件错误: ${e.message}`);
                                }
                                reject(fbError);
                            } else {
                                // 备用命令成功
                                processSoxOutput();
                            }
                        });
                    } else {
                        // 删除临时文件
                        try {
                            fs.unlinkSync(inputFile);
                        } catch (e) {
                            console.error(`删除临时输入文件错误: ${e.message}`);
                        }
                        reject(error);
                    }
                    return;
                }
                
                // 处理Sox输出
                processSoxOutput();
            });
            
            // 处理Sox输出的辅助函数
            function processSoxOutput() {
                console.log('Sox处理成功，读取处理后的文件');
                
                // 读取转换后的文件
                try {
                    const processedBuffer = fs.readFileSync(outputFile);
                    console.log(`处理后的音频大小: ${processedBuffer.length} 字节`);
                    
                    // 删除临时文件
                    try {
                        fs.unlinkSync(inputFile);
                        fs.unlinkSync(outputFile);
                    } catch (e) {
                        console.error(`删除临时文件错误: ${e.message}`);
                    }
                    
                    // 获取wav文件的pcm数据（去除头部44字节）
                    const pcmBuffer = processedBuffer.slice(44);
                    console.log(`提取的PCM数据大小: ${pcmBuffer.length} 字节`);
                    
                    resolve(pcmBuffer);
                } catch (readError) {
                    console.error(`读取处理后文件错误: ${readError.message}`);
                    reject(readError);
                }
            }
        } catch (err) {
            console.error(`音频处理错误: ${err.message}`);
            // 删除临时文件
            try {
                if (fs.existsSync(inputFile)) fs.unlinkSync(inputFile);
                if (fs.existsSync(outputFile)) fs.unlinkSync(outputFile);
            } catch (e) {
                console.error(`删除临时文件错误: ${e.message}`);
            }
            reject(err);
        }
    });
}

// 修改语音识别路由以使用Sox处理
app.post('/recognize', upload.single('audio'), async (req, res) => {
    try {
        // 检查环境变量是否存在
        if (!process.env.BAIDU_APP_ID || !process.env.BAIDU_API_KEY || !process.env.BAIDU_SECRET_KEY) {
            return res.status(500).json({ 
                error: '百度语音API配置缺失，请检查环境变量',
                err_no: 3302,
                err_msg: '百度语音API配置缺失，请检查环境变量'
            });
        }
        
        // 获取百度API的访问令牌
        const tokenResponse = await axios.post(
            'https://aip.baidubce.com/oauth/2.0/token',
            null,
            {
                params: {
                    grant_type: 'client_credentials',
                    client_id: process.env.BAIDU_API_KEY,
                    client_secret: process.env.BAIDU_SECRET_KEY
                }
            }
        );
        
        const accessToken = tokenResponse.data.access_token;
        if (!accessToken) {
            throw new Error('无法获取百度API访问令牌');
        }

        // 检查是JSON请求还是FormData请求
        if (req.is('application/json')) {
            // 处理JSON请求 - 客户端直接发送了JSON数据
            console.log('接收到JSON格式的语音识别请求');
            
            // 验证必要参数
            if (!req.body.speech) {
                return res.status(400).json({
                    error: '缺少speech参数',
                    err_no: 3300,
                    err_msg: '缺少必要的speech参数'
                });
            }
            
            // 使用客户端提供的参数，补充token
            const requestData = {
                ...req.body,
                token: accessToken
            };
            
            // 如果没有指定dev_pid，根据语言设置
            if (!requestData.dev_pid) {
                const language = req.body.language || 'en';
                requestData.dev_pid = language === 'en' ? 1737 : 1536;
            }
            
            console.log(`JSON语音识别请求: 语音数据长度: ${req.body.speech.length}, 格式: ${req.body.format || 'pcm'}`);
            
            // 调用百度API
            const apiUrl = 'https://vop.baidu.com/server_api';
            const apiResponse = await axios.post(apiUrl, requestData, {
                headers: {
                    'Content-Type': 'application/json'
                }
            });
            
            console.log('百度语音识别返回结果:', apiResponse.data);
            
            // 返回结果
            return res.json(apiResponse.data);
        }
        
        // 以下是原始的FormData处理逻辑
        if (!req.file) {
            return res.status(400).json({ 
                error: '未提供音频文件',
                err_no: 3309,
                err_msg: '未提供音频文件'
            });
        }

        // 获取语言参数，默认为英语
        const language = req.body.language || 'en';
        console.log(`接收到语音识别请求: ${req.file.buffer.length} 字节, 语言: ${language}, MIME类型: ${req.file.mimetype}`);
        
        // 使用Sox处理音频 - 转换为16kHz采样率的PCM
        let pcmBuffer;
        try {
            console.log("使用Sox处理音频文件...");
            pcmBuffer = await processAudioWithSox(req.file.buffer, req.file.mimetype);
            console.log(`Sox处理后的PCM数据大小: ${pcmBuffer.length} 字节`);
        } catch (soxError) {
            console.error("Sox音频处理失败:", soxError);
            
            // 如果Sox处理失败，尝试使用原始方法提取PCM数据
            console.log("使用备用方法提取PCM数据...");
            pcmBuffer = req.file.buffer;
            
        // 检查前4个字节是否为RIFF (WAV文件标识)
        if (req.file.buffer.length > 44 && 
            req.file.buffer[0] === 0x52 && // R
            req.file.buffer[1] === 0x49 && // I
            req.file.buffer[2] === 0x46 && // F
            req.file.buffer[3] === 0x46) { // F
            
            console.log('检测到WAV文件，跳过44字节头部');
            pcmBuffer = req.file.buffer.slice(44); // 跳过WAV文件头
            }
        }
        
        // 使用RAW方式直接发送二进制数据
        // 这种方式比JSON方式更可靠，尤其是对大文件
        const apiUrl = `http://vop.baidu.com/server_api?cuid=english_learning_platform&token=${accessToken}&dev_pid=${language === 'en' ? 1737 : 1536}`;
        
        const headers = {
            'Content-Type': 'audio/pcm;rate=16000',
            'Content-Length': pcmBuffer.length
        };
        
        console.log('发送API请求:', { 
            url: apiUrl, 
            headers: headers, 
            dataLength: pcmBuffer.length 
        });
        
        const apiResponse = await axios.post(apiUrl, pcmBuffer, { headers });
        console.log('百度语音识别返回结果:', apiResponse.data);
        
        // 返回结果
        res.json(apiResponse.data);
        
    } catch (err) {
        console.error('语音识别错误:', err);
        
        // 提供详细的错误信息有助于调试
        const errorDetails = err.response ? {
            status: err.response.status,
            statusText: err.response.statusText,
            data: err.response.data
        } : { message: err.message };
        
        console.error('详细错误信息:', errorDetails);
        
        res.status(500).json({ 
            error: '语音识别失败', 
            details: err.message || '服务器内部错误',
            err_no: 3303, // 通用服务器错误码
            err_msg: err.message || '服务器内部错误',
            errorDetails: errorDetails
        });
    }
});

// 同样修改 API/ASR 路由
app.post('/api/asr', upload.single('audio'), async (req, res) => {
    try {
        // 检查环境变量是否存在
        if (!process.env.BAIDU_APP_ID || !process.env.BAIDU_API_KEY || !process.env.BAIDU_SECRET_KEY) {
            return res.status(500).json({ 
                error: '百度语音API配置缺失，请检查环境变量',
                err_no: 3302,
                err_msg: '百度语音API配置缺失，请检查环境变量'
            });
        }
        
        // 获取百度API的访问令牌
        const tokenResponse = await axios.post(
            'https://aip.baidubce.com/oauth/2.0/token',
            null,
            {
                params: {
                    grant_type: 'client_credentials',
                    client_id: process.env.BAIDU_API_KEY,
                    client_secret: process.env.BAIDU_SECRET_KEY
                }
            }
        );
        
        const accessToken = tokenResponse.data.access_token;
        if (!accessToken) {
            throw new Error('无法获取百度API访问令牌');
        }

        // 检查是JSON请求还是FormData请求
        if (req.is('application/json')) {
            // 处理JSON请求 - 客户端直接发送了JSON数据
            console.log('接收到JSON格式的ASR请求');
            
            // 验证必要参数
            if (!req.body.speech) {
                return res.status(400).json({
                    error: '缺少speech参数',
                    err_no: 3300,
                    err_msg: '缺少必要的speech参数'
                });
            }
            
            // 使用客户端提供的参数，补充token
            const requestData = {
                ...req.body,
                token: accessToken
            };
            
            // 如果没有指定dev_pid，根据语言设置
            if (!requestData.dev_pid) {
                const language = req.body.language || 'en';
                requestData.dev_pid = language === 'en' ? 1737 : 1536;
            }
            
            console.log(`JSON ASR请求: 语音数据长度: ${req.body.speech.length}, 格式: ${req.body.format || 'pcm'}`);
            
            // 调用百度API
            const apiUrl = 'https://vop.baidu.com/server_api';
            const apiResponse = await axios.post(apiUrl, requestData, {
                headers: {
                    'Content-Type': 'application/json'
                }
            });
            
            console.log('百度语音识别返回结果:', apiResponse.data);
            
            // 返回结果
            return res.json(apiResponse.data);
        }

        // 以下处理FormData请求
        if (!req.file) {
            return res.status(400).json({ 
                error: '未提供音频文件',
                err_no: 3309,
                err_msg: '未提供音频文件'
            });
        }
        
        // 获取语言参数，默认为英语
        const language = req.body.language || 'en';
        console.log(`接收到ASR请求: ${req.file.buffer.length} 字节, 语言: ${language}, MIME类型: ${req.file.mimetype}`);
        
        // 使用Sox处理音频 - 转换为16kHz采样率的PCM
        let pcmBuffer;
        try {
            console.log("使用Sox处理音频文件...");
            pcmBuffer = await processAudioWithSox(req.file.buffer, req.file.mimetype);
            console.log(`Sox处理后的PCM数据大小: ${pcmBuffer.length} 字节`);
        } catch (soxError) {
            console.error("Sox音频处理失败:", soxError);
            
            // 如果Sox处理失败，尝试使用原始方法提取PCM数据
            console.log("使用备用方法提取PCM数据...");
            pcmBuffer = req.file.buffer;
            
        // 检查前4个字节是否为RIFF (WAV文件标识)
        if (req.file.buffer.length > 44 && 
            req.file.buffer[0] === 0x52 && // R
            req.file.buffer[1] === 0x49 && // I
            req.file.buffer[2] === 0x46 && // F
            req.file.buffer[3] === 0x46) { // F
            
            console.log('检测到WAV文件，跳过44字节头部');
            pcmBuffer = req.file.buffer.slice(44); // 跳过WAV文件头
            }
        }
        
        // 使用RAW方式直接发送二进制数据
        const apiUrl = `http://vop.baidu.com/server_api?cuid=english_learning_platform&token=${accessToken}&dev_pid=${language === 'en' ? 1737 : 1536}`;
        
        const headers = {
            'Content-Type': 'audio/pcm;rate=16000',
            'Content-Length': pcmBuffer.length
        };
        
        console.log('发送API请求:', { 
            url: apiUrl, 
            headers: headers, 
            dataLength: pcmBuffer.length 
        });
        
        const apiResponse = await axios.post(apiUrl, pcmBuffer, { headers });
        console.log('百度语音识别返回结果:', apiResponse.data);
        
        // 返回结果
        res.json(apiResponse.data);
        
    } catch (err) {
        console.error('ASR错误:', err);
        
        // 提供详细的错误信息有助于调试
        const errorDetails = err.response ? {
            status: err.response.status,
            statusText: err.response.statusText,
            data: err.response.data
        } : { message: err.message };
        
        console.error('详细错误信息:', errorDetails);
        
        res.status(500).json({ 
            error: '语音识别失败', 
            details: err.message || '服务器内部错误',
            err_no: 3303, // 通用服务器错误码
            err_msg: err.message || '服务器内部错误',
            errorDetails: errorDetails
        });
    }
});

app.post('/api/speech-recognition', upload.single('audio'), async (req, res) => {
    // 简单地转发到/recognize端点
    try {
        // 如果是JSON请求，需要保留body内容
        if (req.is('application/json')) {
            // 转发JSON请求到/recognize路由
            console.log('转发JSON请求到/recognize路由');
            // 无需修改req，express会自动处理
        }
        // 转发到/recognize路由
        req.url = '/recognize';
        app._router.handle(req, res);
    } catch (err) {
        console.error('转发错误:', err);
        res.status(500).json({ 
            error: '请求转发失败', 
            err_no: 3303,
            err_msg: err.message || '服务器内部错误'
        });
    }
});

// 创建上传目录（如果不存在）
if (!fs.existsSync('uploads')) {
    fs.mkdirSync('uploads');
}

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
// 共享连接池给路由使用
app.locals.pool = pool;

// 获取真实 IP 地址
function getRealIPAddresses() {
    const networkInterfaces = os.networkInterfaces();
    const ipAddresses = [];

    // 遍历每个网络接口
    for (const interfaceName in networkInterfaces) {
        const interfaces = networkInterfaces[interfaceName];
        // 遍历每个接口下的地址信息
        for (const iface of interfaces) {
            // 仅考虑 IPv4 地址且非内部（非本地回环）地址
            if (iface.family === 'IPv4' &&!iface.internal) {
                ipAddresses.push(iface.address);
            }
        }
    }
    return ipAddresses;
}

// 调用函数获取真实 IP 地址
const realIPs = getRealIPAddresses();
if (realIPs.length > 0) {
    console.log('服务器的真实 IP 地址：', realIPs);
} else {
    console.log('未找到服务器的真实 IP 地址。');
}

// 创建MySQL连接函数
async function connectToDatabase() {
    try {
    // 使用已有的连接池
        const connection = await pool.getConnection();
    console.log('已获取MySQL数据库连接');
    return connection;
  } catch (error) {
    console.error('连接MySQL数据库失败:', error);
    throw error;
  }
}

// 初始化数据库
async function initializeDatabase() {
  let connection;
  try {
    connection = await connectToDatabase();
    
    // 修改原有代码，使用MySQL语法
    // 首先创建users表，确保它在其他引用它的表之前创建
    await connection.query(`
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
    console.log('用户表初始化完成');
    
    // 创建单词匹配游戏表
    await connection.query(`
        CREATE TABLE IF NOT EXISTS word_matching (
            id INT AUTO_INCREMENT PRIMARY KEY,
            english VARCHAR(100) NOT NULL,
            chinese VARCHAR(100) NOT NULL,
            level ENUM('easy', 'medium', 'hard') DEFAULT 'medium',
            category VARCHAR(50),
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
    `);
    console.log('单词匹配表初始化完成');
    
    // 创建句子表（用于发音评测）
        await connection.query(`
            CREATE TABLE IF NOT EXISTS sentences (
                id INT AUTO_INCREMENT PRIMARY KEY,
                sentence TEXT NOT NULL,
            translation TEXT,
                difficulty ENUM('easy', 'medium', 'hard') DEFAULT 'medium',
            category VARCHAR(50),
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        `);
    console.log('句子表初始化完成');
    
    // 添加一些示例句子进行测试
    const [sentenceRows] = await connection.query('SELECT COUNT(*) as count FROM sentences');
    if (sentenceRows[0].count === 0) {
        const sampleSentences = [
            {
                sentence: "The quick brown fox jumps over the lazy dog.",
                translation: "那只敏捷的棕色狐狸跳过了那只懒狗。",
                difficulty: "easy"
            },
            {
                sentence: "Education is not the filling of a pail, but the lighting of a fire.",
                translation: "教育不是填满一桶水，而是点燃一把火。",
                difficulty: "medium"
            },
            {
                sentence: "The greatest glory in living lies not in never falling, but in rising every time we fall.",
                translation: "生活中最大的荣耀不在于永不跌倒，而在于每次跌倒后都能爬起来。",
                difficulty: "medium"
            },
            {
                sentence: "The scientific theorist is not to be envied. For Nature, or more precisely experiment, is an inexorable and not very friendly judge of his work.",
                translation: "科学理论家是不值得羡慕的。因为自然界，或者更确切地说是实验，是他工作的一个无情且不太友好的评判者。",
                difficulty: "hard"
            }
        ];
        
        for (const s of sampleSentences) {
            await connection.query(
                'INSERT INTO sentences (sentence, translation, difficulty) VALUES (?, ?, ?)',
                [s.sentence, s.translation, s.difficulty]
            );
        }
        console.log('示例句子数据添加完成');
    }
    
    // 论坛帖子表 - 现在可以安全地引用users表
            await connection.query(`
        CREATE TABLE IF NOT EXISTS forum_posts (
            id INT AUTO_INCREMENT PRIMARY KEY,
            user_id INT NOT NULL,
            title VARCHAR(255) NOT NULL,
            content TEXT NOT NULL,
            tags VARCHAR(255),
            views INT DEFAULT 0,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
            FOREIGN KEY (user_id) REFERENCES users(id)
        )
    `);
    console.log('论坛帖子表初始化完成');
    
    // 帖子评论表
    await connection.query(`
        CREATE TABLE IF NOT EXISTS forum_comments (
            id INT AUTO_INCREMENT PRIMARY KEY,
            post_id INT NOT NULL,
            user_id INT NOT NULL,
            content TEXT NOT NULL,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (post_id) REFERENCES forum_posts(id) ON DELETE CASCADE,
            FOREIGN KEY (user_id) REFERENCES users(id)
        )
    `);
    console.log('帖子评论表初始化完成');
    
    // 翻译挑战表
    await connection.query(`
        CREATE TABLE IF NOT EXISTS translation_challenges (
            id INT AUTO_INCREMENT PRIMARY KEY,
            original_text TEXT NOT NULL,
            reference_translation TEXT NOT NULL,
            language_pair VARCHAR(10) NOT NULL,
            difficulty ENUM('easy', 'medium', 'hard') DEFAULT 'medium',
            category VARCHAR(50),
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
    `);
    console.log('翻译挑战表初始化完成');
    
    // 用户进度表
    await connection.query(`
        CREATE TABLE IF NOT EXISTS user_progress (
            id INT AUTO_INCREMENT PRIMARY KEY,
            user_id INT NOT NULL,
            module VARCHAR(50) NOT NULL,
            activity_id INT NOT NULL,
            score FLOAT,
            completed BOOLEAN DEFAULT FALSE,
            last_attempt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
        )
    `);
    console.log('用户进度表初始化完成');
    
    // 检查单词表中是否有数据
    const [rows] = await connection.query('SELECT COUNT(*) as count FROM word_matching');
    if (rows[0].count === 0) {
        // 添加一些示例单词
        const sampleWords = [
            { english: "apple", chinese: "苹果", level: "easy", category: "fruit" },
            { english: "banana", chinese: "香蕉", level: "easy", category: "fruit" },
            { english: "computer", chinese: "电脑", level: "medium", category: "technology" },
            { english: "algorithm", chinese: "算法", level: "hard", category: "technology" },
            { english: "elephant", chinese: "大象", level: "medium", category: "animal" },
            { english: "beautiful", chinese: "美丽的", level: "medium", category: "adjective" },
            { english: "happiness", chinese: "幸福", level: "medium", category: "emotion" },
            { english: "democracy", chinese: "民主", level: "hard", category: "politics" },
            { english: "photosynthesis", chinese: "光合作用", level: "hard", category: "biology" },
            { english: "mountain", chinese: "山", level: "easy", category: "nature" }
        ];
        
        for (const word of sampleWords) {
            await connection.query(
                'INSERT INTO word_matching (english, chinese, level, category) VALUES (?, ?, ?, ?)',
                [word.english, word.chinese, word.level, word.category]
            );
        }
        console.log('示例单词数据添加完成');
    }
    
    // 添加翻译挑战示例数据
    const [challengeRows] = await connection.query('SELECT COUNT(*) as count FROM translation_challenges');
    if (challengeRows[0].count === 0) {
        const sampleChallenges = [
            {
                original_text: "Learning a new language opens up new opportunities.",
                reference_translation: "学习一门新语言会带来新的机会。",
                language_pair: "en-zh",
                difficulty: "easy"
            },
            {
                original_text: "The Internet has revolutionized how we communicate and share information.",
                reference_translation: "互联网彻底改变了我们交流和分享信息的方式。",
                language_pair: "en-zh",
                difficulty: "medium"
            },
            {
                original_text: "Sustainable development requires balancing environmental protection with economic growth.",
                reference_translation: "可持续发展需要平衡环境保护和经济增长。",
                language_pair: "en-zh",
                difficulty: "hard"
            }
        ];
        
        for (const challenge of sampleChallenges) {
            await connection.query(
                'INSERT INTO translation_challenges (original_text, reference_translation, language_pair, difficulty) VALUES (?, ?, ?, ?)',
                [challenge.original_text, challenge.reference_translation, challenge.language_pair, challenge.difficulty]
            );
        }
        console.log('示例翻译挑战数据添加完成');
    }
    
    // 创建论坛相关表
    await createForumTables(connection);
    
    console.log('数据库初始化完成！');
    return connection;
  } catch (error) {
    console.error('数据库初始化失败:', error);
    throw error;
  } finally {
    if (connection) {
      connection.release(); // 释放连接回连接池
    }
  }
}

// 创建论坛话题数据表
async function createForumTables(connection) {
  try {
    // 话题表 - 使用MySQL语法
    await connection.query(`CREATE TABLE IF NOT EXISTS forum_topics (
      id INT AUTO_INCREMENT PRIMARY KEY,
      title VARCHAR(255) NOT NULL,
      content TEXT NOT NULL,
      category VARCHAR(50) NOT NULL,
      level VARCHAR(20) NOT NULL,
      author_id INT NOT NULL,
      author_name VARCHAR(50) NOT NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
      views INT DEFAULT 0,
      replies INT DEFAULT 0,
      last_reply_at TIMESTAMP NULL,
      notifications BOOLEAN DEFAULT 1,
      FOREIGN KEY (author_id) REFERENCES users(id)
    )`);
    
    // 回复表 - 使用MySQL语法
    await connection.query(`CREATE TABLE IF NOT EXISTS forum_replies (
      id INT AUTO_INCREMENT PRIMARY KEY,
      topic_id INT NOT NULL,
      content TEXT NOT NULL,
      author_id INT NOT NULL,
      author_name VARCHAR(50) NOT NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (topic_id) REFERENCES forum_topics(id) ON DELETE CASCADE,
      FOREIGN KEY (author_id) REFERENCES users(id)
    )`);
    
    console.log('论坛数据表创建或已存在');
  } catch (error) {
    console.error('创建论坛表失败:', error);
    throw error;
    }
}

// 文心一言配置
const ERNIE_API_KEY = process.env.ERNIE_API_KEY;
const ERNIE_SECRET_KEY = process.env.ERNIE_SECRET_KEY;
// 修改为 ERNIE-4.0-8K 的 API 地址
const ERNIE_API_URL = 'https://aip.baidubce.com/rpc/2.0/ai_custom/v1/wenxinworkshop/chat/completions_pro';
// 获取访问令牌
let accessToken = null;
let tokenExpireTime = 0;
async function getAccessToken() {
    try {
        if (accessToken && Date.now() < tokenExpireTime) {
            return accessToken;
        }
        const response = await axios.post(
            'https://aip.baidubce.com/oauth/2.0/token',
            null,
            {
                params: {
                    grant_type: 'client_credentials',
                    client_id: ERNIE_API_KEY,
                    client_secret: ERNIE_SECRET_KEY
                }
            }
        );
        if (response.data.access_token) {
            accessToken = response.data.access_token;
            tokenExpireTime = Date.now() + (response.data.expires_in - 300) * 1000;
            return accessToken;
        } else {
            throw new Error('Failed to get access token');
        }
    } catch (error) {
        console.error('Error getting access token:', error);
        throw error;
    }
}
// 路由配置
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.get('/register.html', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'register.html'));
});

app.get('/login.html', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'login.html'));
});

app.get('/AI.html', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'AI.html'));
});

app.get('/dapei.html', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'dapei.html'));
});

// 删除旧的 /ip 路由，只保留这一个 IP 获取路由
app.get('/ip', async (req, res) => {
    try {
        // 使用更可靠的 IP 获取服务
        const response = await axios.get('http://ip-api.com/json/');
        const serverIP = response.data.query;  // 这是服务器的公网 IP
        
        res.json({
            serverIP: serverIP,
            localIP: '127.0.0.1',
            suggestedWhitelist: `${serverIP}|127.0.0.1|localhost`,
            message: '请将 suggestedWhitelist 中的 IP 添加到百度翻译平台的白名单中'
        });
    } catch (error) {
        console.error('Error getting IP:', error);
        res.status(500).json({
            error: 'Failed to get IP',
            message: error.message
        });
    }
});

// 修改 /myip 路由来获取更准确的 IP 信息
app.get('/myip', async (req, res) => {
    try {
        // 尝试获取外部 IP
        const externalResponse = await axios.get('https://api.ipify.org?format=json');
        const externalIP = externalResponse.data.ip;
        
        // 获取本地 IP
        const localIP = req.headers['x-forwarded-for'] || 
                       req.headers['x-real-ip'] || 
                       req.connection.remoteAddress || 
                       req.socket.remoteAddress || 
                       '127.0.0.1';
                       
        // 清理 IPv6 格式
        const cleanLocalIP = localIP.includes('::1') ? '127.0.0.1' : 
                            localIP.includes('::ffff:') ? localIP.split('::ffff:')[1] : 
                            localIP;
        
        res.json({
            externalIP: externalIP,
            localIP: cleanLocalIP,
            suggested: `${externalIP}|${cleanLocalIP}|127.0.0.1`,
            raw: {
                forwarded: req.headers['x-forwarded-for'],
                real: req.headers['x-real-ip'],
                remote: req.connection.remoteAddress,
                socket: req.socket.remoteAddress
            }
        });
    } catch (error) {
        res.status(500).json({
            error: 'Failed to get external IP',
            localIP: req.connection.remoteAddress,
            message: error.message
        });
    }
});

// API接口：获取随机单词对
app.get('/api/word', async (req, res) => {
    const count = req.query.count || 9; // 默认获取8个单词对
    try {
        const [results] = await pool.query(
            'SELECT id, english, chinese FROM words ORDER BY RAND() LIMIT ?',
            [parseInt(count)]
        );
        res.json(results.map(word => ({
            english: word.english,
            chinese: word.chinese,
            key: word.id.toString()
        })));
    } catch (err) {
        console.error('获取单词失败:', err);
        res.status(500).json({ error: '服务器错误' });
    }
});

// 修改获取单词对的路由，支持难度筛选
app.get('/api/word-pairs', async (req, res) => {
    try {
        const count = parseInt(req.query.count) || 10;
        const category = req.query.category;
        const difficulty = parseInt(req.query.difficulty);

        // 获取所有可用单词的总数
        let countQuery = 'SELECT COUNT(*) as total FROM word_pairs';
        const countParams = [];

        if (category) {
            countQuery += ' WHERE category = ?';
            countParams.push(category);
        }
        if (difficulty) {
            countQuery += category ? ' AND' : ' WHERE';
            countQuery += ' difficulty = ?';
            countParams.push(difficulty);
        }

        const [totalResult] = await pool.query(countQuery, countParams);
        const totalWords = totalResult[0].total;

        // 确保请求的数量不超过总数
        const finalCount = Math.min(count, totalWords);

        // 随机抽取单词
        let query = 'SELECT * FROM word_pairs';
        const queryParams = [];

        if (category) {
            query += ' WHERE category = ?';
            queryParams.push(category);
        }
        if (difficulty) {
            query += category ? ' AND' : ' WHERE';
            query += ' difficulty = ?';
            queryParams.push(difficulty);
        }

        // 使用 RAND() 实现随机抽取
        query += ' ORDER BY RAND() LIMIT ?';
        queryParams.push(finalCount);

        const [words] = await pool.query(query, queryParams);
        
        res.json({
            success: true,
            data: words.map(word => ({
                english: word.english,
                chinese: word.chinese,
                key: word.id.toString()
            }))
        });
    } catch (err) {
        console.error('获取单词对失败:', err);
        res.status(500).json({
            success: false,
            error: '获取单词数据失败'
        });
    }
});

// 发送验证码
app.post('/send_code', async (req, res) => {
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

        // TODO: 在实际应用中，这里应该调用短信服务发送验证码
        console.log(`验证码: ${code}`);

        res.json({ success: true, message: '验证码已发送' });

    } catch (err) {
        console.error('Database error:', err);
        res.json({ success: false, message: '发送验证码失败' });
    }
});

// 注册
app.post('/register', async (req, res) => {
    const { phone, code, password } = req.body;

    if (!phone || !code || !password) {
        return res.json({ success: false, message: '请填写所有必要信息' });
    }

    try {
        const connection = await pool.getConnection();

        // 验证验证码
        const [codeRecords] = await connection.query(
            `SELECT * FROM verification_codes 
             WHERE phone = ? AND code = ? AND used = FALSE AND expires_at > NOW()
             ORDER BY created_at DESC LIMIT 1`,
            [phone, code]
        );

        if (codeRecords.length === 0) {
            connection.release();
            return res.json({ success: false, message: '验证码无效或已过期' });
        }

        // 检查手机号是否已注册
        const [existingUsers] = await connection.query(
            'SELECT id FROM users WHERE phone = ?',
            [phone]
        );

        if (existingUsers.length > 0) {
            connection.release();
            return res.json({ success: false, message: '该手机号已注册' });
        }

        // 密码加密
        const hashedPassword = crypto.createHash('sha256').update(password).digest('hex');

        // 注册用户
        await connection.query(
            'INSERT INTO users (phone, password) VALUES (?, ?)',
            [phone, hashedPassword]
        );

        // 标记验证码为已使用
        await connection.query(
            'UPDATE verification_codes SET used = TRUE WHERE id = ?',
            [codeRecords[0].id]
        );

        connection.release();
        res.json({ success: true, message: '注册成功' });

    } catch (err) {
        console.error('Database error:', err);
        res.json({ success: false, message: '注册失败' });
    }
});

// 配置百度语音识别客户端
const client = new AipSpeechClient(
    process.env.BAIDU_APP_ID,
    process.env.BAIDU_API_KEY,
    process.env.BAIDU_SECRET_KEY
);

// 百度翻译API配置
const BAIDU_TRANSLATE_APPID = process.env.BAIDU_APPID;
const BAIDU_TRANSLATE_KEY = process.env.BAIDU_KEY;
const BAIDU_TRANSLATE_API = 'https://fanyi-api.baidu.com/api/trans/vip/translate';

// 创建翻译路由
const translationRouter = express.Router();

// 获取随机句子用于翻译练习
translationRouter.get('/sentence', async (req, res) => {
    try {
        // 获取翻译方向
        const direction = req.query.direction || 'en2zh';
        
        // 从数据库获取随机句子
        const [rows] = await pool.execute(
            `SELECT id, sentence, translation, difficulty 
             FROM sentences 
             ORDER BY RAND() 
             LIMIT 1`
        );
        
        if (rows.length === 0) {
            // 如果数据库中没有句子，返回一些示例句子
            const exampleSentences = [
                {
                    id: 1,
                    sentence: "The early bird catches the worm.",
                    translation: "早起的鸟儿有虫吃。",
                    difficulty: "easy"
                },
                {
                    id: 2,
                    sentence: "Actions speak louder than words.",
                    translation: "行动胜于言语。",
                    difficulty: "easy"
                },
                {
                    id: 3,
                    sentence: "All that glitters is not gold.",
                    translation: "闪光的不一定都是金子。",
                    difficulty: "medium"
                }
            ];
            
            // 随机选择一个示例句子
            const randomIndex = Math.floor(Math.random() * exampleSentences.length);
            return res.json(exampleSentences[randomIndex]);
        }
        
        res.json(rows[0]);
    } catch (err) {
        console.error('获取随机句子错误:', err);
        res.status(500).json({ error: '服务器内部错误' });
    }
});

// 检查用户翻译
translationRouter.post('/check', async (req, res) => {
    try {
        const { userTranslation, standardTranslation, direction } = req.body;
        
        if (!userTranslation || !standardTranslation) {
            return res.status(400).json({ error: '缺少必要参数' });
        }
        
        // 简单的相似度评分算法
        const score = calculateSimilarity(userTranslation, standardTranslation);
        
        // 生成反馈
        let feedback = '';
        if (score >= 80) {
            feedback = '你的翻译非常接近标准翻译，表达准确流畅！';
        } else if (score >= 60) {
            feedback = '你的翻译基本正确，但还有改进空间。注意词汇选择和语序。';
        } else {
            feedback = '你的翻译与标准翻译差异较大，建议重新理解原文并调整表达。';
        }
        
        res.json({
            score: Math.round(score),
            feedback,
            userTranslation,
            standardTranslation
        });
    } catch (err) {
        console.error('检查翻译错误:', err);
        res.status(500).json({ error: '服务器内部错误' });
    }
});

// 文本翻译API
translationRouter.post('/text', async (req, res) => {
    try {
        const { text, from, to } = req.body;
        
        if (!text) {
            return res.status(400).json({ error: '缺少必要参数' });
        }
        
        // 生成签名
        const salt = Date.now();
        const sign = md5(BAIDU_TRANSLATE_APPID + text + salt + BAIDU_TRANSLATE_KEY);
        
        // 构建请求参数
        const params = new URLSearchParams();
        params.append('q', text);
        params.append('from', from || 'auto');
        params.append('to', to || 'zh');
        params.append('appid', BAIDU_TRANSLATE_APPID);
        params.append('salt', salt);
        params.append('sign', sign);
        
        // 调用百度翻译API
        const response = await axios.post(BAIDU_TRANSLATE_API, params, {
            headers: {
                'Content-Type': 'application/x-www-form-urlencoded'
            }
        });
        
        if (response.data && response.data.trans_result) {
            const translatedText = response.data.trans_result.map(item => item.dst).join('\n');
            
            res.json({
                success: true,
                originalText: text,
                translatedText: translatedText,
                from: response.data.from,
                to: response.data.to
            });
        } else {
            throw new Error('翻译失败');
        }
    } catch (err) {
        console.error('文本翻译错误:', err);
        res.status(500).json({ 
            success: false,
            error: '翻译失败: ' + (err.message || '未知错误') 
        });
    }
});

// 图片翻译API - 修复错误判断逻辑
translationRouter.post('/image', multer({ dest: 'uploads/' }).single('image'), async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({ 
                success: false,
                error: '未提供图片文件' 
            });
        }
        
        const direction = req.body.direction || 'en2zh';
        const from = direction === 'en2zh' ? 'en' : 'zh';
        const to = direction === 'en2zh' ? 'zh' : 'en';
        
        console.log("图片翻译请求:", { from, to, file: req.file.path });
        
        // 使用与语音识别相同的API密钥和Secret
        const apiKey = process.env.BAIDU_API_KEY;
        const secretKey = process.env.BAIDU_SECRET_KEY;
        
        if (!apiKey || !secretKey) {
            throw new Error('百度API密钥未配置');
        }
        
        // 获取百度API的access token
        const tokenUrl = `https://aip.baidubce.com/oauth/2.0/token?grant_type=client_credentials&client_id=${apiKey}&client_secret=${secretKey}`;
        const tokenResponse = await axios.get(tokenUrl);
        
        if (!tokenResponse.data.access_token) {
            throw new Error('获取百度API token失败');
        }
        
        const access_token = tokenResponse.data.access_token;
        
        // 读取图片文件
        const imageBuffer = fs.readFileSync(req.file.path);
        
        // 调用百度图片翻译API
        const apiUrl = `https://aip.baidubce.com/file/2.0/mt/pictrans/v1?access_token=${access_token}`;
        
        // 创建FormData对象
        const formData = new FormData();
        formData.append('image', imageBuffer, {
            filename: req.file.originalname,
            contentType: req.file.mimetype
        });
        formData.append('from', from);
        formData.append('to', to);
        formData.append('v', '3');
        formData.append('paste', '1'); // 返回整图贴合
        
        const apiResponse = await axios.post(apiUrl, formData, {
            headers: {
                ...formData.getHeaders(),
                'Content-Type': 'multipart/form-data'
            }
        });
        
        console.log("图片翻译API响应:", apiResponse.data);
        
        // 修复这里的判断逻辑 - 百度API返回error_code为0表示成功
        if (apiResponse.data.error_code !== 0 && apiResponse.data.error_code !== '0') {
            throw new Error(`百度API错误: ${apiResponse.data.error_msg}`);
        }
        
        // 提取翻译结果
        const result = apiResponse.data.data;
        
        // 返回结果
        res.json({
            success: true,
            originalText: result.sumSrc || "无法识别文本",
            translatedText: result.sumDst || "无法翻译文本",
            pasteImage: result.pasteImg, // 贴合后的图片Base64
            from: result.from,
            to: result.to
        });
    } catch (err) {
        console.error('图片翻译错误:', err);
        res.status(500).json({ 
            success: false,
            error: '翻译失败: ' + (err.message || '未知错误') 
        });
    } finally {
        // 删除临时文件
        if (req.file) {
            fs.unlink(req.file.path, (err) => {
                if (err) console.error('删除临时文件失败:', err);
            });
        }
    }
});

// 文档翻译API - 使用真实的百度翻译API并提取文档内容
translationRouter.post('/document', multer({ dest: 'uploads/' }).single('document'), async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({
                success: false,
                error: '未提供文档文件' 
            });
        }
        
        const direction = req.body.direction || 'en2zh';
        const from = direction === 'en2zh' ? 'en' : 'zh';
        const to = direction === 'en2zh' ? 'zh' : 'en';
        
        console.log("文档翻译请求:", { from, to, file: req.file.path });
        
        // 提取文档文本
        let documentText = '';
        
        // 根据文件类型提取文本
        const fileExt = path.extname(req.file.originalname).toLowerCase();
        
        try {
            if (fileExt === '.txt') {
                // 直接读取文本文件
                documentText = fs.readFileSync(req.file.path, 'utf8');
            } else if (fileExt === '.pdf') {
                // 提取PDF文本
                console.log("提取PDF文本...");
                const pdfBuffer = fs.readFileSync(req.file.path);
                const pdfData = await pdfParse(pdfBuffer);
                documentText = pdfData.text;
                console.log("PDF文本提取完成，长度:", documentText.length);
            } else if (fileExt === '.doc' || fileExt === '.docx') {
                // 提取Word文档文本
                console.log("提取Word文档文本...");
                const result = await mammoth.extractRawText({
                    path: req.file.path
                });
                documentText = result.value;
                console.log("Word文档文本提取完成，长度:", documentText.length);
            } else {
                return res.status(400).json({
                    success: false,
                    error: '不支持的文件类型'
                });
            }
        } catch (extractError) {
            console.error("文档内容提取错误:", extractError);
            return res.status(500).json({
                success: false,
                error: '文档内容提取失败: ' + extractError.message
            });
        }
        
        // 检查提取的文本是否为空
        if (!documentText.trim()) {
            return res.status(400).json({
                success: false,
                error: '文档内容为空或无法提取文本'
            });
        }
        
        console.log("提取的文本长度:", documentText.length);
        
        // 调用百度翻译API
        const appid = process.env.BAIDU_APPID;
        const key = process.env.BAIDU_KEY;
        
        if (!appid || !key) {
            throw new Error('百度翻译API配置缺失');
        }
        
        // 如果文本太长，需要分段翻译
        const MAX_LENGTH = 2000; // 百度翻译API单次请求的最大字符数
        let translatedParts = [];
        
        // 分段处理文本
        for (let i = 0; i < documentText.length; i += MAX_LENGTH) {
            const textPart = documentText.substr(i, MAX_LENGTH);
            
            const salt = Date.now().toString();
            const sign = md5(appid + textPart + salt + key);
            
            const translateUrl = 'https://fanyi-api.baidu.com/api/trans/vip/translate';
            const params = new URLSearchParams({
                q: textPart,
                from: from,
                to: to,
                appid: appid,
                    salt: salt,
                    sign: sign
            });
            
            console.log(`调用百度翻译API (部分 ${i/MAX_LENGTH + 1})...`);
            const translateResponse = await axios.post(translateUrl, params, {
                headers: {
                    'Content-Type': 'application/x-www-form-urlencoded'
                }
            });
            
            console.log(`翻译API响应 (部分 ${i/MAX_LENGTH + 1}):`, translateResponse.data);
            
            if (!translateResponse.data || !translateResponse.data.trans_result) {
                throw new Error('翻译API返回错误: ' + JSON.stringify(translateResponse.data));
            }
            
            // 合并翻译结果
            const partResult = translateResponse.data.trans_result
                .map(item => item.dst)
                .join('\n');
                
            translatedParts.push(partResult);
            
            // 添加延迟，避免API调用过于频繁
            if (i + MAX_LENGTH < documentText.length) {
                await new Promise(resolve => setTimeout(resolve, 1000));
            }
        }
        
        const translatedText = translatedParts.join('\n');
        
        // 返回结果
            res.json({
            success: true,
            originalText: documentText,
            translatedText: translatedText,
            from: from,
            to: to
        });
    } catch (err) {
        console.error('文档翻译错误:', err);
        res.status(500).json({
            success: false,
            error: '翻译失败: ' + (err.message || '未知错误') 
        });
    } finally {
        // 删除临时文件
        if (req.file) {
            fs.unlink(req.file.path, (err) => {
                if (err) console.error('删除临时文件失败:', err);
            });
        }
    }
});

// 辅助函数：计算文本相似度
function calculateSimilarity(text1, text2) {
    // 简化的相似度计算
    // 将文本转为小写并去除标点符号
    const normalize = text => text.toLowerCase().replace(/[.,\/#!$%\^&\*;:{}=\-_`~()]/g, '');
    
    const normalizedText1 = normalize(text1);
    const normalizedText2 = normalize(text2);
    
    // 计算字符重叠率
    let commonChars = 0;
    for (let i = 0; i < normalizedText1.length; i++) {
        if (normalizedText2.includes(normalizedText1[i])) {
            commonChars++;
        }
    }
    
    const overlapRatio = commonChars / Math.max(normalizedText1.length, normalizedText2.length);
    
    // 转换为0-100的分数
    return overlapRatio * 100;
}

// 使用翻译路由
app.use('/api/translation', translationRouter);

app.use('/forum', forumRouter);

// 添加译海试炼页面路由
app.get('/translation-challenge.html', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'translation-challenge.html'));
});

// 修改头像路由
app.get('/image/ai-avatar.png', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'image', 'ai-avatar.png'));
});

app.get('/image/user-avatar.png', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'image', 'user-avatar.png'));
});

// AI 对话路由
app.post('/chat', async (req, res) => {
    try {
        const { message } = req.body;
        console.log('Received chat request with message:', message);
        
        if (!message) {
            throw new Error('No message provided');
        }

        let accessToken;
        try {
            accessToken = await getAccessToken();
            console.log('Got access token:', accessToken);
        } catch (tokenError) {
            console.error('Access token error:', tokenError);
            throw new Error('Failed to get access token: ' + tokenError.message);
        }

        // 修改请求体格式，确保第一条消息的角色是 user
        const requestBody = {
            messages: [
                {
                    role: "user", // 确保第一条消息的角色是 'user'
                    content: message // 用户输入的消息
                }
            ],
            temperature: 0.95,
            top_p: 0.8,
            penalty_score: 1,
            enable_system_memory: false,
            disable_search: false,
            enable_citation: false
        };

        console.log('Sending request to ERNIE API:', {
            url: `${ERNIE_API_URL}?access_token=${accessToken}`,
            body: JSON.stringify(requestBody)
        });

        try {
            const response = await axios.post(
                `${ERNIE_API_URL}?access_token=${accessToken}`,
                requestBody,
                {
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    timeout: 30000
                }
            );

            console.log('ERNIE API raw response:', response.data);

            if (response.data.error_code) {
                throw new Error(`ERNIE API error: ${response.data.error_msg}`);
            }

            // 检查响应格式
            if (!response.data.result) {
                console.error('Invalid response format:', response.data);
                throw new Error('Invalid response format from ERNIE API');
            }

            // 返回响应
            res.json({
                response: response.data.result
            });
        } catch (apiError) {
            console.error('ERNIE API error details:', {
                error: apiError,
                response: apiError.response?.data,
                status: apiError.response?.status,
                headers: apiError.response?.headers,
                message: apiError.message
            });

            // 如果是 axios 错误，提供更详细的错误信息
            if (apiError.response) {
                throw new Error(
                    `ERNIE API error (${apiError.response.status}): ${
                        apiError.response.data?.error_msg || 
                        apiError.response.data?.message || 
                        apiError.message
                    }`
                );
            } else if (apiError.request) {
                throw new Error('No response received from ERNIE API');
            } else {
                throw new Error('Error setting up request: ' + apiError.message);
            }
        }
    } catch (error) {
        console.error('AI Chat error:', error);
        res.status(500).json({
            error: 'AI response failed',
            details: error.message || '服务器错误',
            timestamp: new Date().toISOString()
        });
    }
});

// 添加词汇测试页面路由
app.get('/vocab-test.html', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'vocab-test.html'));
});

// 修改获取词汇测试单词的API路由
app.get('/api/vocab-test/words', async (req, res) => {
    try {
        // 获取请求参数，限制最大数量为50
        const requestedCount = parseInt(req.query.count) || 20;
        const count = Math.min(requestedCount, 50); // 确保最多只返回50个单词
        const difficulty = req.query.difficulty; // 可选参数：easy, medium, hard
        
        console.log(`请求词汇测试单词: count=${count}, difficulty=${difficulty || 'mixed'}`);
        
        // 首先获取可用单词总数
        let countQuery = 'SELECT COUNT(*) as total FROM vocab_test_words';
        const countParams = [];
        
        if (difficulty && difficulty !== 'mixed') {
            countQuery += ' WHERE difficulty = ?';
            countParams.push(difficulty);
        }
        
        const [countResult] = await pool.query(countQuery, countParams);
        const totalAvailable = countResult[0].total;
        
        console.log(`数据库中可用单词数量: ${totalAvailable}`);
        
        // 如果没有可用单词，直接返回空数组
        if (totalAvailable === 0) {
            return res.json({
                success: true,
                count: 0,
                message: '数据库中没有可用的词汇测试单词',
                data: []
            });
        }
        
        // 确定实际获取的单词数量（不超过可用总数和最大限制）
        const actualCount = Math.min(count, totalAvailable);
        
        // 构建查询
        let query = 'SELECT * FROM vocab_test_words';
        const queryParams = [];
        
        if (difficulty && difficulty !== 'mixed') {
            // 如果指定了难度，只获取该难度的单词
            query += ' WHERE difficulty = ?';
            queryParams.push(difficulty);
        }
        
        // 随机排序并限制数量
        query += ' ORDER BY RAND() LIMIT ?';
        queryParams.push(actualCount);
        
        // 执行查询
        const [words] = await pool.query(query, queryParams);
        
        console.log(`成功获取 ${words.length} 个单词`);
        
        // 返回结果
        res.json({
            success: true,
            count: words.length,
            totalAvailable: totalAvailable,
            data: words.map(word => ({
                id: word.id,
                english: word.english,
                chinese: word.chinese,
                example: word.example_sentence,
                difficulty: word.difficulty,
                key: word.id.toString()
            }))
        });
    } catch (err) {
        console.error('获取词汇测试单词失败:', err);
        res.status(500).json({
            success: false,
            error: '获取词汇测试单词失败',
            details: err.message
        });
    }
});

// 添加作文生成API路由
app.post('/api/writing-assistant/generate', async (req, res) => {
    try {
        const { title, count = 1 } = req.body;
        
        if (!title || title.trim().length === 0) {
            return res.status(400).json({
                success: false,
                error: '请提供作文标题'
            });
        }
        
        // 限制生成数量，避免API滥用
        const essayCount = Math.min(Math.max(parseInt(count), 1), 3);
        
        console.log(`准备生成${essayCount}篇作文，标题: ${title}`);

        // 使用百度文心一言API生成作文
        const ernieKey = process.env.ERNIE_API_KEY;
        const ernieSecret = process.env.ERNIE_SECRET_KEY;
        
        if (!ernieKey || !ernieSecret) {
            return res.status(500).json({
                success: false,
                error: '百度文心一言API配置缺失，请检查环境变量'
            });
        }
        
        // 获取访问令牌
        const tokenUrl = `https://aip.baidubce.com/oauth/2.0/token?grant_type=client_credentials&client_id=${ernieKey}&client_secret=${ernieSecret}`;
        const tokenResponse = await fetch(tokenUrl, { method: 'POST' });
        const tokenData = await tokenResponse.json();
        
        if (!tokenData.access_token) {
            throw new Error('获取百度文心一言访问令牌失败');
        }
        
        const accessToken = tokenData.access_token;
        
        // 准备生成多篇作文
        const essays = [];
        
        for (let i = 0; i < essayCount; i++) {
            // 构建提示词，根据不同索引生成不同风格的作文
            let prompt = '';
            if (i === 0) {
                prompt = `请以"${title}"为题，写一篇描述性强、细节丰富的英文作文，字数在300-400字之间。作文应该有清晰的结构，包括引言、正文和结论。`;
            } else if (i === 1) {
                prompt = `请以"${title}"为题，写一篇议论性强、逻辑严密的英文作文，字数在300-400字之间。作文应该有明确的论点和支持论据。`;
            } else {
                prompt = `请以"${title}"为题，写一篇叙事性强、情感丰富的英文作文，字数在300-400字之间。作文应该有生动的故事情节和人物描写。`;
            }
            
            // 调用文心一言API生成作文
            const apiUrl = `https://aip.baidubce.com/rpc/2.0/ai_custom/v1/wenxinworkshop/chat/completions_pro?access_token=${accessToken}`;
            
            const payload = {
                messages: [
                    { role: 'user', content: prompt }
                ],
                temperature: 0.7,
                top_p: 0.8
            };
            
            console.log(`正在生成第${i+1}篇作文...`);
            const response = await fetch(apiUrl, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(payload)
            });
            
            const data = await response.json();
            
            if (!data.result) {
                throw new Error(`生成第${i+1}篇作文失败: ${JSON.stringify(data)}`);
            }
            
            // 提取作文内容
            const essay = data.result;
            console.log(`第${i+1}篇作文生成成功，长度: ${essay.length}`);
            
            // 添加到结果数组
            essays.push({
                title: title,
                content: essay,
                style: i === 0 ? '描述性' : (i === 1 ? '议论性' : '叙事性')
            });
            
            // 避免API调用过于频繁
            if (i < essayCount - 1) {
                await new Promise(resolve => setTimeout(resolve, 1000));
            }
        }
        
        res.json({
            success: true,
            title: title,
            essays: essays
        });
    } catch (error) {
        console.error('作文生成失败:', error);
        res.status(500).json({
            success: false,
            error: '作文生成失败: ' + (error.message || '未知错误')
        });
    }
});

// 添加写作助手页面路由
app.get('/writing-assistant.html', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'writing-assistant.html'));
});

// 更新语音识别专用路由，也使用前面的处理逻辑
app.post('/api/speech/recognize', upload.single('audio'), async (req, res) => {
    // 重用原有的/recognize处理逻辑
    req.url = '/recognize';
    app._router.handle(req, res);
});

app.post('/api/speech/asr', upload.single('audio'), async (req, res) => {
    // 重用原有的/api/asr处理逻辑
    req.url = '/api/asr';
    app._router.handle(req, res);
});


// 添加论坛页面路由
app.get('/forum.html', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'forum.html'));
});

app.get('/forum-post.html', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'forum-post.html'));
});


// 注册路由
app.use('/api/sentences', sentencesRouter);
app.use('/api/speech', speechAssessmentRouter);
app.use('/api/forum', forumRouter);
app.use('/api/auth', loginRouter); // 使用登录路由处理认证请求

// 认证相关路由直接实现，以防loginRouter存在问题
app.post('/api/auth/login', async (req, res) => {
    console.log('直接处理登录请求:', req.body);
    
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
        
        const pool = req.app.locals.pool;
        
        // 检查用户表是否存在，如果不存在则创建
        try {
            await pool.query('SELECT 1 FROM users LIMIT 1');
        } catch (err) {
            if (err.code === 'ER_NO_SUCH_TABLE') {
                console.log('用户表不存在，正在创建...');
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
                
                // 创建测试用户
                const hashedPassword = crypto.createHash('sha256').update('password123').digest('hex');
                await pool.query(`
                    INSERT INTO users (username, password, phone, role) 
                    VALUES ('admin', ?, '13800138000', 'admin')
                `, [hashedPassword]);
                
                console.log('创建了测试管理员用户: admin/password123');
            }
        }
        
        // 用户可以用用户名、邮箱或手机号登录
        const [rows] = await pool.query(
            'SELECT * FROM users WHERE username = ? OR email = ? OR phone = ?',
            [username, username, username]
        );
        
        if (rows.length === 0) {
            // 为了测试，如果用户不存在，自动创建一个
            if (process.env.NODE_ENV === 'development') {
                console.log('用户不存在，为测试目的创建用户:', username);
                
                const hashedPassword = crypto.createHash('sha256').update(password).digest('hex');
                
                // 检查是否是邮箱格式
                const isEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(username);
                // 检查是否是手机号格式
                const isPhone = /^1[3-9]\d{9}$/.test(username);
                
                let email = isEmail ? username : null;
                let phone = isPhone ? username : '13800138000'; // 默认手机号
                
                // 创建新用户
                await pool.query(
                    'INSERT INTO users (username, password, email, phone) VALUES (?, ?, ?, ?)',
                    [username, hashedPassword, email, phone]
                );
                
                // 获取新创建的用户
                const [newUsers] = await pool.query(
                    'SELECT * FROM users WHERE username = ?',
                    [username]
                );
                
                if (newUsers.length > 0) {
                    const user = newUsers[0];
                    
                    console.log('成功创建测试用户:', username);
                    
                    // 返回用户信息
                    return res.json({
                        success: true,
                        message: '登录成功 (自动创建的测试用户)',
                        user: {
                            id: user.id,
                            username: user.username,
                            email: user.email,
                            phone: user.phone,
                            role: user.role,
                            avatar_url: user.avatar_url
                        },
                        token: 'test_token_' + user.id // 测试环境使用简单token
                    });
                }
            }
            
            return res.status(401).json({ 
                success: false, 
                message: '用户名或密码错误' 
            });
        }
        
        const user = rows[0];
        
        // 密码验证 - 使用SHA-256哈希
        const hashedPassword = crypto.createHash('sha256').update(password).digest('hex');
        
        if (hashedPassword !== user.password) {
            // 为了测试，允许任何密码通过
            if (process.env.NODE_ENV === 'development') {
                console.log('忽略密码验证，允许任何密码登录');
            } else {
                console.log('登录失败: 密码错误');
                return res.status(401).json({ 
                    success: false, 
                    message: '用户名或密码错误' 
                });
            }
        }
        
        // 更新最后登录时间
        await pool.query(
            'UPDATE users SET last_login = NOW() WHERE id = ?',
            [user.id]
        );
        
        console.log('登录成功:', user.username, '用户ID:', user.id);
        
        // 返回用户信息（不包含密码）
        res.json({
            success: true,
            message: '登录成功',
            user: {
                id: user.id,
                username: user.username,
                email: user.email,
                phone: user.phone,
                role: user.role,
                avatar_url: user.avatar_url,
                last_login: user.last_login
            },
            token: 'token_' + user.id // 简化的token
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

// 添加直接的发帖路由处理，以防forumRouter中的路由未正确注册
app.post('/api/forum/posts', async (req, res) => {
    try {
        const { user_id, title, content, tags } = req.body;
        
        // 验证必要的字段
        if (!user_id) {
            return res.status(400).json({ 
                success: false, 
                error: '缺少用户ID',
                message: '请提供有效的用户ID'
            });
        }
        
        if (!title || title.trim().length === 0) {
            return res.status(400).json({ 
                success: false, 
                error: '标题不能为空',
                message: '请输入帖子标题'
            });
        }
        
        if (!content || content.trim().length === 0) {
            return res.status(400).json({ 
                success: false, 
                error: '内容不能为空',
                message: '请输入帖子内容'
            });
        }
        
        const pool = req.app.locals.pool;
        
        // 这里为了演示，我们首先检查用户表中是否有用户，如果没有则创建一个测试用户
        const [userRows] = await pool.query('SELECT COUNT(*) as count FROM users');
        
        if (userRows[0].count === 0) {
            console.log('用户表为空，创建测试用户...');
            // 创建一个测试用户
            await pool.query(`
                INSERT INTO users (id, username, password, phone, role) 
                VALUES (1, '测试用户', 'password123', '13800138000', 'user')
            `);
            console.log('测试用户创建成功');
        }
        
        // 检查特定用户是否存在
        const [specificUser] = await pool.query('SELECT id, username FROM users WHERE id = ?', [user_id]);
        
        if (specificUser.length === 0) {
            // 如果请求的特定用户不存在，我们创建这个ID的用户
            console.log(`ID为${user_id}的用户不存在，创建此用户...`);
            await pool.query(`
                INSERT INTO users (id, username, password, phone, role) 
                VALUES (?, ?, 'password123', '13800138000', 'user')
            `, [user_id, `用户${user_id}`]);
            console.log(`ID为${user_id}的用户创建成功`);
        }
        
        // 清理标签数据
        let cleanedTags = '';
        if (tags && typeof tags === 'string') {
            cleanedTags = tags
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
        
        // 获取用户信息
        const [userInfo] = await pool.query('SELECT username FROM users WHERE id = ?', [user_id]);
        
        // 返回成功信息
        res.json({ 
            success: true, 
            message: '帖子创建成功',
            post_id: result.insertId,
            post: {
                id: result.insertId,
                title: title.trim(),
                user_id: user_id,
                username: userInfo[0]?.username || `用户${user_id}`,
                tags: cleanedTags,
                created_at: new Date().toISOString()
            }
        });
    } catch (err) {
        console.error('创建帖子失败:', err);
        
        let errorMessage = '创建帖子时发生服务器错误';
        
        // 处理特定的数据库错误
        if (err.code === 'ER_NO_SUCH_TABLE') {
            errorMessage = '论坛数据表不存在，请确保数据库已正确初始化';
            
            // 尝试创建表
            try {
                const pool = req.app.locals.pool;
                
                // 创建用户表（如果不存在）
                await pool.query(`
                    CREATE TABLE IF NOT EXISTS users (
                        id INT AUTO_INCREMENT PRIMARY KEY,
                        username VARCHAR(50) NOT NULL,
                        password VARCHAR(255) NOT NULL,
                        email VARCHAR(100),
                        phone VARCHAR(20) NOT NULL,
                        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                        last_login TIMESTAMP NULL,
                        role ENUM('user', 'admin') DEFAULT 'user',
                        avatar_url VARCHAR(255)
                    )
                `);
                
                // 创建论坛帖子表
                await pool.query(`
                    CREATE TABLE IF NOT EXISTS forum_posts (
                        id INT AUTO_INCREMENT PRIMARY KEY,
                        user_id INT NOT NULL,
                        title VARCHAR(255) NOT NULL,
                        content TEXT NOT NULL,
                        tags VARCHAR(255),
                        views INT DEFAULT 0,
                        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
                    )
                `);
                
                // 创建论坛评论表
                await pool.query(`
                    CREATE TABLE IF NOT EXISTS forum_comments (
                        id INT AUTO_INCREMENT PRIMARY KEY,
                        post_id INT NOT NULL,
                        user_id INT NOT NULL,
                        content TEXT NOT NULL,
                        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
                    )
                `);
                
                errorMessage += '。系统已尝试自动创建必要的数据表，请重试。';
            } catch (initError) {
                console.error('自动创建表失败:', initError);
                errorMessage += '。自动创建表失败，请手动初始化数据库。';
            }
        } else if (err.code === 'ER_NO_REFERENCED_ROW_2') {
            errorMessage = '用户ID不存在，请使用有效的用户ID';
        }
        
        res.status(500).json({ 
            success: false, 
            error: '服务器错误',
            message: errorMessage,
            details: process.env.NODE_ENV === 'development' ? err.message : undefined
        });
    }
});

// 启动服务器
app.listen(port, () => {
    console.log(`Server is running on port ${port}`);
    console.log('Available routes:', app._router.stack
        .filter(r => r.route)
        .map(r => `${Object.keys(r.route.methods)} ${r.route.path}`));
    initializeDatabase();
});

// 添加用户注册路由
app.post('/api/auth/register', async (req, res) => {
  try {
    console.log('收到注册请求:', req.body);
    
    const { username, password, email, phone } = req.body;
    
    // 参数验证
    if (!username || !password || !phone) {
      return res.status(400).json({ 
        success: false, 
        message: '缺少必要参数 (用户名、密码或手机号)' 
      });
    }
    
    // 验证手机号格式
    if (!/^1[3-9]\d{9}$/.test(phone)) {
      return res.status(400).json({ 
        success: false, 
        message: '手机号格式不正确' 
      });
    }
    
    // 密码长度验证
    if (password.length < 6) {
      return res.status(400).json({ 
        success: false, 
        message: '密码长度不能少于6位' 
      });
    }
    
    // 连接到数据库
    const db = await connectToDatabase();
    console.log('已连接到数据库');
    
    // 检查是否存在用户表，不存在则创建
    await db.run(`CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      username TEXT UNIQUE NOT NULL,
      password TEXT NOT NULL,
      email TEXT,
      phone TEXT UNIQUE NOT NULL,
      created_at TEXT DEFAULT CURRENT_TIMESTAMP,
      last_login TEXT,
      role TEXT DEFAULT 'user'
    )`);
    
    // 检查用户名或手机号是否已存在
    const existingUser = await db.get(
      'SELECT * FROM users WHERE username = ? OR phone = ?', 
      [username, phone]
    );
    
    if (existingUser) {
      return res.status(409).json({ 
        success: false, 
        message: existingUser.username === username ? 
          '用户名已被使用' : '该手机号已被注册' 
      });
    }
    
    // 对密码进行加密处理
    const bcrypt = require('bcrypt');
    const saltRounds = 10;
    const hashedPassword = await bcrypt.hash(password, saltRounds);
    
    // 将用户信息插入数据库
    const result = await db.run(
      'INSERT INTO users (username, password, email, phone, created_at) VALUES (?, ?, ?, ?, CURRENT_TIMESTAMP)',
      [username, hashedPassword, email || null, phone]
    );
    
    console.log('用户创建成功，ID:', result.lastID);
    
    // 获取新创建的用户信息（不包含密码）
    const newUser = await db.get(
      'SELECT id, username, email, phone, created_at, role FROM users WHERE id = ?',
      [result.lastID]
    );
    
    // 创建认证令牌
    let token;
    try {
      const jwt = require('jsonwebtoken');
      const secret = process.env.JWT_SECRET || 'your_jwt_secret';
      token = jwt.sign(
        { userId: newUser.id, username: newUser.username, role: newUser.role },
        secret,
        { expiresIn: '7d' }
      );
    } catch (tokenError) {
      console.warn('无法创建JWT令牌，使用简化令牌:', tokenError.message);
      // 使用简化的令牌生成方法
      token = `${newUser.id}_${Date.now()}_${Math.random().toString(36).substring(2, 15)}`;
    }
    
    // 设置cookie
    res.cookie('token', token, {
      httpOnly: true,
      maxAge: 7 * 24 * 60 * 60 * 1000, // 7天过期
      sameSite: 'strict',
      path: '/'
    });
    
    // 返回成功响应
    return res.status(201).json({
      success: true,
      message: '注册成功',
      token,
      user: newUser
    });
    
  } catch (error) {
    console.error('注册失败:', error);
    return res.status(500).json({
      success: false,
      message: '服务器错误，注册失败',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

// 添加用户认证中间件
function authenticateToken(req, res, next) {
  const token = req.cookies.token || req.headers['authorization']?.split(' ')[1];
  
  if (!token) {
    return res.status(401).json({ 
      success: false, 
      message: '未提供认证令牌' 
    });
  }
  
  try {
    const jwt = require('jsonwebtoken');
    const secret = process.env.JWT_SECRET || 'your_jwt_secret';
    const decoded = jwt.verify(token, secret);
    
    // 添加调试信息
    console.log('解码的用户令牌:', decoded);
    
    // 确保userId字段存在
    if (!decoded.userId && decoded.id) {
      decoded.userId = decoded.id; // 兼容使用id字段的令牌
    }
    
    if (!decoded.userId) {
      console.error('令牌中没有用户ID:', decoded);
      return res.status(401).json({
        success: false,
        message: '无效的用户认证信息'
      });
    }
    
    req.user = decoded;
    next();
  } catch (error) {
    console.error('令牌验证失败:', error);
    return res.status(403).json({ 
      success: false, 
      message: '无效的认证令牌' 
    });
  }
}

// 添加发布新话题的API路由
app.post('/api/forum/topics', authenticateToken, async (req, res) => {
  let connection;
  try {
    const { title, content, category, level, notifications } = req.body;
    
    // 添加调试信息
    console.log('收到发布话题请求:', {
      userId: req.user.userId,
      title,
      category,
      level
    });
    
    // 验证必要字段
    if (!title || !content || !category || !level) {
      return res.status(400).json({
        success: false,
        message: '缺少必要字段'
      });
    }
    
    // 验证标题长度
    if (title.length < 5 || title.length > 100) {
      return res.status(400).json({
        success: false,
        message: '标题长度应在5-100个字符之间'
      });
    }
    
    // 验证内容长度
    if (content.length < 10 || content.length > 10000) {
      return res.status(400).json({
        success: false,
        message: '内容长度应在10-10000个字符之间'
      });
    }
    
    // 获取用户信息
    const userId = req.user.userId;
    connection = await pool.getConnection();
    
    // 获取用户名
    console.log('查询用户信息，用户ID:', userId);
    const [userRows] = await connection.query('SELECT username FROM users WHERE id = ?', [userId]);
    console.log('查询结果:', userRows);
    
    if (userRows.length === 0) {
      // 尝试使用用户名查询
      const username = req.user.username || '';
      if (username) {
        console.log('尝试使用用户名查询:', username);
        const [userByNameRows] = await connection.query('SELECT id, username FROM users WHERE username = ?', [username]);
        
        if (userByNameRows.length > 0) {
          // 使用查询到的用户ID和用户名
          const user = userByNameRows[0];
          console.log('使用用户名找到用户:', user);
          
          // 插入话题
          const [result] = await connection.query(
            `INSERT INTO forum_topics (
              title, content, category, level, author_id, author_name, notifications, created_at
            ) VALUES (?, ?, ?, ?, ?, ?, ?, NOW())`,
            [title, content, category, level, user.id, user.username, notifications ? 1 : 0]
          );
          
          // 获取新创建的话题
          const [topicRows] = await connection.query('SELECT * FROM forum_topics WHERE id = ?', [result.insertId]);
          
          return res.status(201).json({
            success: true,
            message: '话题发布成功',
            topic: topicRows[0]
          });
        }
      }
      
      return res.status(404).json({
        success: false,
        message: '用户不存在',
        userId: userId
      });
    }
    
    // 插入话题
    const [result] = await connection.query(
      `INSERT INTO forum_topics (
        title, content, category, level, author_id, author_name, notifications, created_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, NOW())`,
      [title, content, category, level, userId, userRows[0].username, notifications ? 1 : 0]
    );
    
    // 获取新创建的话题
    const [topicRows] = await connection.query('SELECT * FROM forum_topics WHERE id = ?', [result.insertId]);
    
    res.status(201).json({
      success: true,
      message: '话题发布成功',
      topic: topicRows[0]
    });
    
  } catch (error) {
    console.error('发布话题失败:', error);
    res.status(500).json({
      success: false,
      message: '服务器错误，发布话题失败',
      error: error.message
    });
  } finally {
    if (connection) {
      connection.release();
    }
  }
});

// 获取话题列表
app.get('/api/forum/topics', async (req, res) => {
  let connection;
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const offset = (page - 1) * limit;
    const category = req.query.category || null;
    const level = req.query.level || null;
    const search = req.query.search || null;
    
    connection = await pool.getConnection();
    
    // 构建查询条件
    let whereClause = '';
    const params = [];
    
    if (category) {
      whereClause += 'category = ? ';
      params.push(category);
    }
    
    if (level) {
      whereClause += whereClause ? 'AND level = ? ' : 'level = ? ';
      params.push(level);
    }
    
    if (search) {
      whereClause += whereClause ? 'AND (title LIKE ? OR content LIKE ?) ' : '(title LIKE ? OR content LIKE ?) ';
      params.push(`%${search}%`, `%${search}%`);
    }
    
    // 构建完整的SQL查询
    const sql = `SELECT id, title, category, level, author_name, created_at, replies 
                FROM forum_topics 
                ${whereClause ? 'WHERE ' + whereClause : ''} 
                ORDER BY created_at DESC 
                LIMIT ? OFFSET ?`;
    
    // 添加分页参数
    params.push(limit, offset);
    
    // 执行查询
    const [topics] = await connection.query(sql, params);
    
    // 获取总话题数
    const countSql = `SELECT COUNT(*) as total FROM forum_topics ${whereClause ? 'WHERE ' + whereClause : ''}`;
    const [countResult] = await connection.query(countSql, params.slice(0, -2));
    
    // 计算总页数
    const totalPages = Math.ceil(countResult[0].total / limit);
    
    res.json({
      success: true,
      topics,
      pagination: {
        currentPage: page,
        totalPages,
        totalItems: countResult[0].total,
        limit
      }
    });
    
  } catch (error) {
    console.error('获取话题列表失败:', error);
    res.status(500).json({
      success: false,
      message: '服务器错误，获取话题列表失败'
    });
  } finally {
    if (connection) {
      connection.release();
    }
  }
});

// 获取话题详情
app.get('/api/forum/topics/:id', async (req, res) => {
  let connection;
  try {
    const topicId = req.params.id;
    connection = await pool.getConnection();
    
    // 获取话题详情
    const [topics] = await connection.query('SELECT * FROM forum_topics WHERE id = ?', [topicId]);
    
    if (topics.length === 0) {
      return res.status(404).json({
        success: false,
        message: '话题不存在'
      });
    }
    
    const topic = topics[0];
    
    // 更新浏览量
    await connection.query('UPDATE forum_topics SET views = views + 1 WHERE id = ?', [topicId]);
    
    // 获取话题回复
    const [replies] = await connection.query('SELECT * FROM forum_replies WHERE topic_id = ? ORDER BY created_at ASC', [topicId]);
    
    res.json({
      success: true,
      topic,
      replies
    });
    
  } catch (error) {
    console.error('获取话题详情失败:', error);
    res.status(500).json({
      success: false,
      message: '服务器错误，获取话题详情失败'
    });
  } finally {
    if (connection) {
      connection.release();
    }
  }
});

// 添加回复API路由
app.post('/api/forum/topics/:id/replies', authenticateToken, async (req, res) => {
  let connection;
  try {
    const topicId = req.params.id;
    const { content } = req.body;
    const userId = req.user.userId;
    
    // 验证回复内容
    if (!content || content.trim().length < 1) {
      return res.status(400).json({
        success: false,
        message: '回复内容不能为空'
      });
    }
    
    if (content.length > 5000) {
      return res.status(400).json({
        success: false,
        message: '回复内容不能超过5000个字符'
      });
    }
    
    connection = await pool.getConnection();
    
    // 检查话题是否存在
    const [topicRows] = await connection.query('SELECT * FROM forum_topics WHERE id = ?', [topicId]);
    
    if (topicRows.length === 0) {
      return res.status(404).json({
        success: false,
        message: '话题不存在'
      });
    }
    
    // 获取用户信息
    const [userRows] = await connection.query('SELECT username FROM users WHERE id = ?', [userId]);
    
    if (userRows.length === 0) {
      return res.status(404).json({
        success: false,
        message: '用户不存在'
      });
    }
    
    // 插入回复
    const [result] = await connection.query(
      'INSERT INTO forum_replies (topic_id, content, author_id, author_name, created_at) VALUES (?, ?, ?, ?, NOW())',
      [topicId, content, userId, userRows[0].username]
    );
    
    // 更新话题回复数和最后回复时间
    await connection.query(
      'UPDATE forum_topics SET replies = replies + 1, last_reply_at = NOW() WHERE id = ?',
      [topicId]
    );
    
    // 获取新创建的回复
    const [replyRows] = await connection.query('SELECT * FROM forum_replies WHERE id = ?', [result.insertId]);
    
    res.status(201).json({
      success: true,
      message: '回复发表成功',
      reply: replyRows[0]
    });
    
  } catch (error) {
    console.error('发表回复失败:', error);
    res.status(500).json({
      success: false,
      message: '服务器错误，发表回复失败'
    });
  } finally {
    if (connection) {
      connection.release();
    }
  }
});

// 添加登录API路由（如果还没有的话）
app.post('/api/auth/login', async (req, res) => {
  let connection;
  try {
    const { username, password, rememberMe } = req.body;
    
    // 验证输入
    if (!username || !password) {
      return res.status(400).json({
        success: false,
        message: '请提供用户名和密码'
      });
    }
    
    connection = await pool.getConnection();
    
    // 查询用户
    const [users] = await connection.query(
      'SELECT id, username, password, email, phone, role FROM users WHERE username = ?',
      [username]
    );
    
    if (users.length === 0) {
      return res.status(401).json({
        success: false,
        message: '用户名或密码错误'
      });
    }
    
    const user = users[0];
    
    // 校验密码
    const bcrypt = require('bcrypt');
    const isPasswordValid = await bcrypt.compare(password, user.password);
    
    if (!isPasswordValid) {
      return res.status(401).json({
        success: false,
        message: '用户名或密码错误'
      });
    }
    
    // 更新最后登录时间
    await connection.query(
      'UPDATE users SET last_login = NOW() WHERE id = ?',
      [user.id]
    );
    
    // 创建JWT令牌
    const jwt = require('jsonwebtoken');
    const secret = process.env.JWT_SECRET || 'your_jwt_secret';
    
    // 确保包含userId字段
    const token = jwt.sign(
      { 
        userId: user.id,  // 明确使用userId字段
        id: user.id,      // 保留id字段以兼容旧代码
        username: user.username,
        role: user.role 
      },
      secret,
      { 
        expiresIn: rememberMe ? '30d' : '24h'  // 根据是否记住我设置过期时间
      }
    );
    
    // 移除密码字段
    delete user.password;
    
    // 确保user对象包含userId字段
    user.userId = user.id;
    
    // 设置cookie
    const cookieOptions = {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      maxAge: rememberMe ? 30 * 24 * 60 * 60 * 1000 : 24 * 60 * 60 * 1000
    };
    
    res.cookie('token', token, cookieOptions);
    
    // 返回成功响应
    return res.json({
      success: true,
      message: '登录成功',
      token,
      user
    });
    
  } catch (error) {
    console.error('登录失败:', error);
    return res.status(500).json({
      success: false,
      message: '服务器错误，登录失败'
    });
  } finally {
    if (connection) {
      connection.release();
    }
  }
});

// 获取用户个人资料
app.get('/api/user/profile', authenticateToken, async (req, res) => {
  let connection;
  try {
    const userId = req.user.userId;
    connection = await pool.getConnection();
    
    // 查询用户信息
    const [users] = await connection.query(
      'SELECT id, username, email, phone, bio, created_at, last_login FROM users WHERE id = ?',
      [userId]
    );
    
    if (users.length === 0) {
      return res.status(404).json({
        success: false,
        message: '用户不存在'
      });
    }
    
    // 移除敏感信息后返回用户资料
    const user = users[0];
    
    return res.json({
      success: true,
      profile: user
    });
    
  } catch (error) {
    console.error('获取用户资料失败:', error);
    return res.status(500).json({
      success: false,
      message: '服务器错误，获取用户资料失败'
    });
  } finally {
    if (connection) {
      connection.release();
    }
  }
});

// 更新用户个人资料
app.put('/api/user/profile', authenticateToken, async (req, res) => {
  let connection;
  try {
    const userId = req.user.userId;
    const { email, phone, bio } = req.body;
    
    // 验证电子邮箱格式
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return res.status(400).json({
        success: false,
        message: '电子邮箱格式不正确'
      });
    }
    
    // 验证手机号格式（中国手机号）
    if (phone && !/^1[3-9]\d{9}$/.test(phone)) {
      return res.status(400).json({
        success: false,
        message: '手机号格式不正确'
      });
    }
    
    connection = await pool.getConnection();
    
    // 检查邮箱和手机号是否已被其他用户使用
    if (email) {
      const [emailUsers] = await connection.query(
        'SELECT id FROM users WHERE email = ? AND id != ?',
        [email, userId]
      );
      
      if (emailUsers.length > 0) {
        return res.status(400).json({
          success: false,
          message: '该电子邮箱已被其他用户使用'
        });
      }
    }
    
    if (phone) {
      const [phoneUsers] = await connection.query(
        'SELECT id FROM users WHERE phone = ? AND id != ?',
        [phone, userId]
      );
      
      if (phoneUsers.length > 0) {
        return res.status(400).json({
          success: false,
          message: '该手机号已被其他用户使用'
        });
      }
    }
    
    // 更新用户资料
    const updateFields = [];
    const updateValues = [];
    
    if (email !== undefined) {
      updateFields.push('email = ?');
      updateValues.push(email);
    }
    
    if (phone !== undefined) {
      updateFields.push('phone = ?');
      updateValues.push(phone);
    }
    
    if (bio !== undefined) {
      updateFields.push('bio = ?');
      updateValues.push(bio);
    }
    
    if (updateFields.length === 0) {
      return res.status(400).json({
        success: false,
        message: '没有提供需要更新的字段'
      });
    }
    
    // 添加用户ID作为条件
    updateValues.push(userId);
    
    await connection.query(
      `UPDATE users SET ${updateFields.join(', ')} WHERE id = ?`,
      updateValues
    );
    
    // 获取更新后的用户信息
    const [users] = await connection.query(
      'SELECT id, username, email, phone, bio, created_at FROM users WHERE id = ?',
      [userId]
    );
    
    return res.json({
      success: true,
      message: '个人资料更新成功',
      user: users[0]
    });
    
  } catch (error) {
    console.error('更新用户资料失败:', error);
    return res.status(500).json({
      success: false,
      message: '服务器错误，更新用户资料失败'
    });
  } finally {
    if (connection) {
      connection.release();
    }
  }
});

// 修改密码
app.put('/api/user/password', authenticateToken, async (req, res) => {
  let connection;
  try {
    const userId = req.user.userId;
    const { currentPassword, newPassword } = req.body;
    
    // 验证请求体
    if (!currentPassword || !newPassword) {
      return res.status(400).json({
        success: false,
        message: '当前密码和新密码不能为空'
      });
    }
    
    // 验证新密码长度
    if (newPassword.length < 6) {
      return res.status(400).json({
        success: false,
        message: '新密码长度至少为6位'
      });
    }
    
    // 验证新密码是否包含字母和数字
    if (!/[a-zA-Z]/.test(newPassword) || !/[0-9]/.test(newPassword)) {
      return res.status(400).json({
        success: false,
        message: '新密码需要包含字母和数字'
      });
    }
    
    connection = await pool.getConnection();
    
    // 获取用户当前密码
    const [users] = await connection.query(
      'SELECT password FROM users WHERE id = ?',
      [userId]
    );
    
    if (users.length === 0) {
      return res.status(404).json({
        success: false,
        message: '用户不存在'
      });
    }
    
    // 验证当前密码
    const bcrypt = require('bcrypt');
    const isPasswordValid = await bcrypt.compare(currentPassword, users[0].password);
    
    if (!isPasswordValid) {
      return res.status(400).json({
        success: false,
        message: '当前密码不正确'
      });
    }
    
    // 对新密码进行加密
    const saltRounds = 10;
    const hashedPassword = await bcrypt.hash(newPassword, saltRounds);
    
    // 更新密码
    await connection.query(
      'UPDATE users SET password = ? WHERE id = ?',
      [hashedPassword, userId]
    );
    
    return res.json({
      success: true,
      message: '密码更新成功'
    });
    
  } catch (error) {
    console.error('更新密码失败:', error);
    return res.status(500).json({
      success: false,
      message: '服务器错误，更新密码失败'
    });
  } finally {
    if (connection) {
      connection.release();
    }
  }
});

// 获取用户的通知设置
app.get('/api/user/notifications', authenticateToken, async (req, res) => {
  let connection;
  try {
    const userId = req.user.userId;
    connection = await pool.getConnection();
    
    // 检查通知设置表是否存在，不存在则创建
    await connection.query(`
      CREATE TABLE IF NOT EXISTS user_notifications (
        user_id INT PRIMARY KEY,
        email_notifications BOOLEAN DEFAULT 1,
        forum_replies BOOLEAN DEFAULT 1,
        learning_reminders BOOLEAN DEFAULT 1,
        system_updates BOOLEAN DEFAULT 0,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES users(id)
      )
    `);
    
    // 获取用户的通知设置
    const [notifications] = await connection.query(
      'SELECT * FROM user_notifications WHERE user_id = ?',
      [userId]
    );
    
    // 如果用户没有通知设置记录，插入默认值
    if (notifications.length === 0) {
      await connection.query(
        'INSERT INTO user_notifications (user_id) VALUES (?)',
        [userId]
      );
      
      // 返回默认设置
      return res.json({
        success: true,
        notifications: {
          emailNotifications: true,
          forumReplies: true,
          learningReminders: true,
          systemUpdates: false
        }
      });
    }
    
    // 返回用户通知设置
    return res.json({
      success: true,
      notifications: {
        emailNotifications: !!notifications[0].email_notifications,
        forumReplies: !!notifications[0].forum_replies,
        learningReminders: !!notifications[0].learning_reminders,
        systemUpdates: !!notifications[0].system_updates
      }
    });
    
  } catch (error) {
    console.error('获取通知设置失败:', error);
    return res.status(500).json({
      success: false,
      message: '服务器错误，获取通知设置失败'
    });
  } finally {
    if (connection) {
      connection.release();
    }
  }
});

// 更新用户的通知设置
app.put('/api/user/notifications', authenticateToken, async (req, res) => {
  let connection;
  try {
    const userId = req.user.userId;
    const { emailNotifications, forumReplies, learningReminders, systemUpdates } = req.body;
    
    connection = await pool.getConnection();
    
    // 检查通知设置表是否存在，不存在则创建
    await connection.query(`
      CREATE TABLE IF NOT EXISTS user_notifications (
        user_id INT PRIMARY KEY,
        email_notifications BOOLEAN DEFAULT 1,
        forum_replies BOOLEAN DEFAULT 1,
        learning_reminders BOOLEAN DEFAULT 1,
        system_updates BOOLEAN DEFAULT 0,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES users(id)
      )
    `);
    
    // 更新或插入用户通知设置
    await connection.query(`
      INSERT INTO user_notifications 
        (user_id, email_notifications, forum_replies, learning_reminders, system_updates) 
      VALUES (?, ?, ?, ?, ?)
      ON DUPLICATE KEY UPDATE
        email_notifications = VALUES(email_notifications),
        forum_replies = VALUES(forum_replies),
        learning_reminders = VALUES(learning_reminders),
        system_updates = VALUES(system_updates)
    `, [
      userId,
      emailNotifications ? 1 : 0,
      forumReplies ? 1 : 0,
      learningReminders ? 1 : 0,
      systemUpdates ? 1 : 0
    ]);
    
    return res.json({
      success: true,
      message: '通知设置已更新'
    });
    
  } catch (error) {
    console.error('更新通知设置失败:', error);
    return res.status(500).json({
      success: false,
      message: '服务器错误，更新通知设置失败'
    });
  } finally {
    if (connection) {
      connection.release();
    }
  }
});

// 获取用户的论坛帖子
app.get('/api/forum/topics/user/:userId', authenticateToken, async (req, res) => {
  let connection;
  try {
    const userId = req.params.userId;
    
    connection = await pool.getConnection();
    
    // 获取用户发布的话题
    const [topics] = await connection.query(`
      SELECT id, title, content, category, level, author_name, created_at, views, replies
      FROM forum_topics
      WHERE author_id = ?
      ORDER BY created_at DESC
    `, [userId]);
    
    return res.json({
      success: true,
      topics
    });
    
  } catch (error) {
    console.error('获取用户帖子失败:', error);
    return res.status(500).json({
      success: false,
      message: '服务器错误，获取用户帖子失败'
    });
  } finally {
    if (connection) {
      connection.release();
    }
  }
});