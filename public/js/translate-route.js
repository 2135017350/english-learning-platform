const express = require('express');
const router = express.Router();
const crypto = require('crypto');
const axios = require('axios');

// 百度翻译API配置
const BAIDU_API_URL = 'https://fanyi-api.baidu.com/api/trans/vip/translate';
const BAIDU_APPID = '20250213002272927';
const BAIDU_KEY = '8IuLn5t9jLZphQYerb8j';

// 自动检测语言并翻译
router.post('/', async (req, res) => {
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

module.exports = router;
