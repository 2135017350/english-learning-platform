const express = require('express');
const router = express.Router();
const axios = require('axios');
const multer = require('multer');
const FormData = require('form-data');
const fs = require('fs');
const path = require('path');
const { v4: uuidv4 } = require('uuid');

// 使用内存存储而不是磁盘存储
const upload = multer({ 
    storage: multer.memoryStorage(),
    limits: { fileSize: 10 * 1024 * 1024 } // 10MB限制
});

// 评测API路由
router.post('/evaluate', upload.single('audio'), async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({ 
                success: false, 
                error: '未提供音频文件' 
            });
        }

        // 获取评测文本和语言
        const text = req.body.text || '';
        const language = req.body.language || 'en';
        const category = req.body.category || 'read_sentence';
        
        if (!text) {
            return res.status(400).json({
                success: false,
                error: '未提供评测文本'
            });
        }
        
        console.log(`接收到语音评测请求: 文本=${text}, 语言=${language}, 类别=${category}`);
        
        // 检查API密钥配置
        if (!process.env.BAIDU_APP_ID || !process.env.BAIDU_API_KEY || !process.env.BAIDU_SECRET_KEY) {
            return res.status(500).json({
                success: false,
                error: 'API配置缺失，请检查环境变量'
            });
        }
        
        // 获取访问令牌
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
        
        if (!tokenResponse.data.access_token) {
            return res.status(500).json({
                success: false,
                error: '获取访问令牌失败'
            });
        }
        
        const accessToken = tokenResponse.data.access_token;
        
        // 保存音频临时文件
        const tempDir = path.join(__dirname, '../../../uploads');
        if (!fs.existsSync(tempDir)) {
            fs.mkdirSync(tempDir, { recursive: true });
        }
        
        const tempFilePath = path.join(tempDir, `audio-${uuidv4()}.wav`);
        fs.writeFileSync(tempFilePath, req.file.buffer);
        
        try {
            // 创建FormData对象
            const formData = new FormData();
            formData.append('audio', fs.createReadStream(tempFilePath));
            formData.append('text', text);
            formData.append('language', language);
            formData.append('category', category);
            
            // 发送请求到百度API
            const apiUrl = `https://aip.baidubce.com/rpc/2.0/aasr/v1/eval?access_token=${accessToken}`;
            
            // 发送评测请求
            console.log('发送评测请求到百度API...');
            
            // 注意：这里我们使用了模拟响应，因为真实API需要付费
            // 在实际环境中需要取消注释下面的代码使用真实API
            /*
            const apiResponse = await axios.post(apiUrl, formData, {
                headers: {
                    ...formData.getHeaders(),
                    'Content-Type': 'multipart/form-data'
                }
            });
            
            console.log('收到百度API响应:', apiResponse.data);
            
            if (apiResponse.data.error_code) {
                throw new Error(`API错误: ${apiResponse.data.error_msg}`);
            }
            
            // 返回评测结果
            res.json({
                success: true,
                result: apiResponse.data.result
            });
            */
            
            // 模拟评测响应，用于测试（真实环境下删除此代码块，取消上面的注释）
            const mockResult = generateMockResult(text);
            
            console.log('生成模拟响应结果');
            
            // 返回模拟结果
            setTimeout(() => {
                res.json({
                    success: true,
                    result: mockResult
                });
            }, 1500); // 延迟1.5秒，模拟API调用时间
        } finally {
            // 无论请求成功与否，都清理临时文件
            try {
                fs.unlinkSync(tempFilePath);
                console.log('临时音频文件已删除');
            } catch (cleanupErr) {
                console.error('清理临时文件失败:', cleanupErr);
            }
        }
    } catch (err) {
        console.error('语音评测错误:', err);
        res.status(500).json({ 
            success: false,
            error: '语音评测失败: ' + err.message
        });
    }
});

// 生成模拟评测结果XML
function generateMockResult(text) {
    // 将文本拆分为单词
    const words = text.match(/\b\w+\b/g) || [];
    
    // 生成单词评测结果
    const wordResults = words.map(word => {
        // 随机生成单词评分，介于3.0到5.0之间
        const score = (3 + Math.random() * 2).toFixed(1);
        return `<word content="${word}" total_score="${score}" begin_time="0" end_time="0" />`;
    }).join('');
    
    // 为句子生成随机分数
    const accuracyScore = (3 + Math.random() * 2).toFixed(1);
    const fluencyScore = (3 + Math.random() * 2).toFixed(1);
    const integrityScore = (3 + Math.random() * 2).toFixed(1);
    const standardScore = (3 + Math.random() * 2).toFixed(1);
    
    // 计算总分（各项平均）
    const totalScore = ((parseFloat(accuracyScore) + parseFloat(fluencyScore) + 
                        parseFloat(integrityScore) + parseFloat(standardScore)) / 4).toFixed(1);
    
    // 构建完整的XML响应
    return `<?xml version="1.0" encoding="UTF-8"?>
<xml>
    <read_chapter total_score="${totalScore}" accuracy_score="${accuracyScore}" fluency_score="${fluencyScore}" integrity_score="${integrityScore}" standard_score="${standardScore}">
        <read_sentence content="${text}">
            ${wordResults}
        </read_sentence>
    </read_chapter>
</xml>`;
}

module.exports = router; 