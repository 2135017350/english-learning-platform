let recorder;
let isRecording = false;
let mediaStream = null; // 保存媒体流引用
const headerTitle = document.getElementById('headerTitle');
const originalTitle = headerTitle.textContent; // 保存原始标题

// 检查浏览器兼容性
const isMediaRecorderSupported = 'MediaRecorder' in window;
if (!isMediaRecorderSupported) {
    console.warn('您的浏览器不支持MediaRecorder API，录音功能可能不可用');
}

// 创建自定义录音对象，模拟RecordRTC的API
function NativeRecorder(stream, config) {
    if (!stream) {
        throw new Error('MediaStream is required');
    }
    
    let mediaRecorder = null;
    let audioChunks = [];
    let recordingBlob = null;
    let isRecording = false;
    const self = this;
    
    // 配置选项
    config = config || {};
    const mimeType = 'audio/webm';
    
    this.startRecording = function() {
        try {
            if (isRecording) return;
            
            // 创建MediaRecorder实例
            mediaRecorder = new MediaRecorder(stream, {
                mimeType: mimeType,
                audioBitsPerSecond: 128000
            });
            
            audioChunks = [];
            mediaRecorder.ondataavailable = function(event) {
                if (event.data && event.data.size > 0) {
                    audioChunks.push(event.data);
                }
            };
            
            mediaRecorder.onstop = function() {
                recordingBlob = new Blob(audioChunks, { type: mimeType });
                console.log('录音完成，数据大小:', recordingBlob.size, '字节');
                
                if (self.onStateChanged) {
                    self.onStateChanged('stopped');
                }
                
                // 如果有回调函数，调用它
                if (typeof config.timeSlice === 'number' && self.ondataavailable) {
                    self.ondataavailable(recordingBlob);
                }
            };
            
            // 设置时间片段回调
            if (typeof config.timeSlice === 'number') {
                mediaRecorder.start(config.timeSlice);
            } else {
                mediaRecorder.start(1000); // 默认每秒保存一次
            }
            
            isRecording = true;
            
            if (self.onStateChanged) {
                self.onStateChanged('recording');
            }
            
            console.log('原生录音开始，MIME类型:', mediaRecorder.mimeType);
        } catch (error) {
            console.error('启动录音失败:', error);
            if (self.onError) {
                self.onError(error);
            }
            throw error;
        }
    };
    
    this.stopRecording = function(callback) {
        if (!isRecording || !mediaRecorder) {
            if (callback) callback();
            return;
        }
        
        try {
            // 处理最后一次数据
            mediaRecorder.ondataavailable = function(event) {
                if (event.data && event.data.size > 0) {
                    audioChunks.push(event.data);
                }
                
                recordingBlob = new Blob(audioChunks, { type: mimeType });
                console.log('录音停止，最终数据大小:', recordingBlob.size, '字节');
                isRecording = false;
                
                if (callback) callback();
            };
            
            mediaRecorder.stop();
        } catch (error) {
            console.error('停止录音失败:', error);
            isRecording = false;
            if (callback) callback();
        }
    };
    
    this.getBlob = function() {
        return recordingBlob;
    };
    
    this.toURL = function() {
        if (!recordingBlob) return '';
        return URL.createObjectURL(recordingBlob);
    };
    
    this.save = function(fileName) {
        if (!recordingBlob) return;
        
        fileName = fileName || 'recording_' + new Date().getTime() + '.webm';
        
        const a = document.createElement('a');
        a.href = this.toURL();
        a.download = fileName;
        a.click();
        
        setTimeout(function() {
            URL.revokeObjectURL(a.href);
        }, 100);
    };
}

const startButton = document.getElementById('startRecord');
const stopButton = document.getElementById('stopRecord');
const chatMessages = document.getElementById('chatMessages');

// 处理文本输入
const textInput = document.getElementById('textInput');
const sendTextButton = document.getElementById('sendText');

function addMessage(text, isUser = false, isTranslation = false) {
    const messageDiv = document.createElement('div');
    messageDiv.className = `message ${isUser ? 'user' : 'assistant'}`;
    
    const avatar = document.createElement('div');
    avatar.className = 'avatar';
    
    const content = document.createElement('div');
    content.className = 'message-content';
    
    // 如果是翻译，添加前缀
    content.innerHTML = isTranslation ? `译文：${text.replace(/\n/g, '<br>')}` : text.replace(/\n/g, '<br>'); // 使用 innerHTML 处理换行符
    
    messageDiv.appendChild(avatar);
    messageDiv.appendChild(content);
    
    chatMessages.appendChild(messageDiv);
    // 自动滚动到底部
    chatMessages.scrollTop = chatMessages.scrollHeight;
}

async function translateText(text) {
    try {
        const response = await fetch('/translate', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ text })
        });

        if (!response.ok) {
            const errorData = await response.json();
            throw new Error(errorData.details || 'Translation failed');
        }

        const data = await response.json();
        if (!data.trans_result || !data.trans_result.length) {
            throw new Error('Invalid translation response');
        }
        return data.trans_result[0].dst;
    } catch (err) {
        console.error('Translation error:', err);
        throw err;
    }
}

// 改进语言检测函数
function isChineseText(text) {
    // 检查是否包含中文字符（更严格的检查）
    return /[\u4e00-\u9fa5]/.test(text) && text.match(/[\u4e00-\u9fa5]/g).length > text.length / 4;
}

function isEnglishText(text) {
    // 检查是否主要是英文字符
    const englishChars = text.match(/[a-zA-Z]/g) || [];
    return englishChars.length > text.length / 3;
}

function getLanguageType(text) {
    const hasChinese = /[\u4e00-\u9fa5]/.test(text);
    const hasEnglish = /[a-zA-Z]/.test(text);
    
    if (hasChinese && hasEnglish) {
        return '中英混合';
    } else if (hasChinese) {
        return '中文';
    } else if (hasEnglish) {
        return '英文';
    } else {
        return '未知语言';
    }
}

// AudioBuffer 转 WAV 格式
function audioBufferToWav(buffer) {
    const numOfChan = buffer.numberOfChannels;
    const sampleRate = buffer.sampleRate;
    const format = 1; // PCM
    const bitDepth = 16;
    
    const bytesPerSample = bitDepth / 8;
    const blockAlign = numOfChan * bytesPerSample;
    
    // 音频数据的长度
    const dataLength = buffer.length * numOfChan * bytesPerSample;
    // WAV 文件的总长度
    const fileLength = 44 + dataLength;
    
    // 创建 WAV 文件的 ArrayBuffer
    const arrayBuffer = new ArrayBuffer(fileLength);
    const view = new DataView(arrayBuffer);
    
    // WAV 文件头
    writeString(view, 0, 'RIFF');                    // RIFF 标识
    view.setUint32(4, fileLength - 8, true);        // 文件长度
    writeString(view, 8, 'WAVE');                    // WAVE 标识
    writeString(view, 12, 'fmt ');                   // fmt 块标识
    view.setUint32(16, 16, true);                   // fmt 块长度
    view.setUint16(20, format, true);               // 音频格式 (PCM)
    view.setUint16(22, numOfChan, true);            // 声道数
    view.setUint32(24, sampleRate, true);           // 采样率
    view.setUint32(28, sampleRate * blockAlign, true); // 字节率
    view.setUint16(32, blockAlign, true);           // 块对齐
    view.setUint16(34, bitDepth, true);             // 采样位数
    writeString(view, 36, 'data');                  // data 块标识
    view.setUint32(40, dataLength, true);           // 音频数据长度
    
    // 写入音频数据
    const channelData = buffer.getChannelData(0);
    let offset = 44;
    for (let i = 0; i < buffer.length; i++) {
        const sample = Math.max(-1, Math.min(1, channelData[i]));
        view.setInt16(offset, sample < 0 ? sample * 0x8000 : sample * 0x7FFF, true);
        offset += bytesPerSample;
    }
    
    return arrayBuffer;
}

// 添加音频重采样函数（优化音质）
async function resampleAudio(audioBlob, targetSampleRate = 16000) {
    try {
        console.log('开始高质量音频重采样...');
        
        const audioContext = new (window.AudioContext || window.webkitAudioContext)();
        console.log('创建的AudioContext采样率:', audioContext.sampleRate);
        
        // 解码音频数据
        const audioArrayBuffer = await audioBlob.arrayBuffer();
        console.log('原始音频数据大小:', audioArrayBuffer.byteLength, '字节');
        
        // 检查是否为有效的WAV文件
        const isWav = audioArrayBuffer.byteLength > 44 && 
                      new DataView(audioArrayBuffer).getUint32(0) === 0x52494646; // "RIFF" in hex
        console.log('是否为WAV格式:', isWav);
        
        // 如果是WAV格式，确保正确处理头部
        let processBuffer = audioArrayBuffer;
        if (isWav) {
            console.log('检测到WAV头部，将在解码时处理');
            // AudioContext会自动处理WAV头，不需要手动跳过
        }
        
        // 解码音频
        const audioBuffer = await audioContext.decodeAudioData(processBuffer);
        console.log('解码后的音频信息:', {
            sampleRate: audioBuffer.sampleRate,
            duration: audioBuffer.duration.toFixed(2) + '秒',
            numberOfChannels: audioBuffer.numberOfChannels,
            length: audioBuffer.length
        });
        
        // 检查音频时长，如果超过30秒，则截取前30秒
        const maxDuration = 30; // 最大音频时长（秒）
        let processedBuffer = audioBuffer;
        
        if (audioBuffer.duration > maxDuration) {
            console.log(`音频时长超过${maxDuration}秒，将截取前${maxDuration}秒`);
            // 创建新的AudioBuffer来存储截取的数据
            const truncatedBuffer = audioContext.createBuffer(
                audioBuffer.numberOfChannels,
                Math.ceil(maxDuration * audioBuffer.sampleRate),
                audioBuffer.sampleRate
            );
            
            // 复制数据
            for (let channel = 0; channel < audioBuffer.numberOfChannels; channel++) {
                const channelData = audioBuffer.getChannelData(channel);
                const truncatedData = truncatedBuffer.getChannelData(channel);
                for (let i = 0; i < truncatedData.length; i++) {
                    truncatedData[i] = channelData[i];
                }
            }
            
            processedBuffer = truncatedBuffer;
        }
        
        // 应用音频增强处理
        // 1. 确保采样率准确为16kHz
        let enhancedBuffer = processedBuffer;
        
        // 如果当前采样率不是16kHz，强制重采样
        if (processedBuffer.sampleRate !== targetSampleRate) {
            console.log(`将采样率从 ${processedBuffer.sampleRate}Hz 转换为 ${targetSampleRate}Hz`);
            
            const offlineCtx = new OfflineAudioContext({
                numberOfChannels: 1, // 确保是单声道
                length: Math.ceil(processedBuffer.duration * targetSampleRate),
                sampleRate: targetSampleRate
            });
            
            // 创建音频源
            const source = offlineCtx.createBufferSource();
            source.buffer = processedBuffer;
            
            // 2. 添加音频增强节点
            // 2.1 增益节点 - 确保音量适中
            const gainNode = offlineCtx.createGain();
            gainNode.gain.value = 1.2; // 稍微提高音量以增强清晰度
            
            // 2.2 压缩器 - 减少动态范围，使安静的声音更清晰
            const compressor = offlineCtx.createDynamicsCompressor();
            compressor.threshold.value = -24; // 设置较低的阈值以捕获更多的声音
            compressor.knee.value = 10;       // 平滑压缩曲线
            compressor.ratio.value = 3;       // 中等压缩比
            compressor.attack.value = 0.003;  // 快速反应
            compressor.release.value = 0.25;  // 适中的释放时间
            
            // 连接节点
            source.connect(compressor);
            compressor.connect(gainNode);
            gainNode.connect(offlineCtx.destination);
            
            // 开始渲染
            source.start(0);
            enhancedBuffer = await offlineCtx.startRendering();
            
            console.log('重采样后的音频信息:', {
                sampleRate: enhancedBuffer.sampleRate,
                numberOfChannels: enhancedBuffer.numberOfChannels,
                length: enhancedBuffer.length,
                duration: enhancedBuffer.duration.toFixed(2) + '秒'
            });
        }
        
        // 3. 确保使用正确的PCM格式（16-bit, 小端序, 单声道）
        const pcmData = audioBufferToEnhancedPCM(enhancedBuffer);
        const resultBlob = new Blob([pcmData], { type: 'audio/pcm;rate=16000' });
        console.log('处理后音频大小:', resultBlob.size, '字节');
        
        return resultBlob;
    } catch (err) {
        console.error('音频重采样错误:', err);
        // 如果处理失败，返回原始音频以尝试继续进行识别
        console.log('返回原始音频数据');
        return audioBlob;
    }
}

// 改进的PCM转换函数，确保产生高质量PCM数据
function audioBufferToEnhancedPCM(buffer) {
    // 最终检查采样率
    if (buffer.sampleRate !== 16000) {
        console.warn(`警告：最终音频采样率为 ${buffer.sampleRate}Hz，不是16000Hz`);
    }
    
    // 确保使用单声道
    const numOfChan = 1; 
    // 使用16位采样以保证音频质量
    const length = buffer.length * numOfChan * 2; // 16位采样，每样本2字节
    const pcmBuffer = new ArrayBuffer(length);
    const view = new DataView(pcmBuffer);
    
    let offset = 0;
    
    // 获取音频数据
    const channelData = buffer.getChannelData(0);
    
    // 应用音频归一化处理
    // 找出最大振幅
    let maxAmplitude = 0;
    for (let i = 0; i < buffer.length; i++) {
        maxAmplitude = Math.max(maxAmplitude, Math.abs(channelData[i]));
    }
    
    // 计算归一化因子
    const normalizationFactor = maxAmplitude > 0.1 ? 0.9 / maxAmplitude : 1.0;
    console.log(`音频归一化因子: ${normalizationFactor.toFixed(2)}`);
    
    // 写入归一化的音频数据，使用16位采样，确保符合语音识别API要求
    for (let i = 0; i < buffer.length; i++) {
        // 归一化样本值
        const normalizedSample = Math.max(-1, Math.min(1, channelData[i] * normalizationFactor));
        // 转换为16位值，使用小端序
        view.setInt16(offset, normalizedSample < 0 ? normalizedSample * 0x8000 : normalizedSample * 0x7FFF, true);
        offset += 2;
    }
    
    console.log(`生成增强PCM数据完成: 采样率=16000Hz, 位深=16bit, 字节数=${offset}`);
    return pcmBuffer;
}

// 添加一个函数来生成标准PCM数据，确保与百度API兼容
function audioBufferToCompressedPCM(buffer) {
    // 验证采样率是否为16kHz
    if (buffer.sampleRate !== 16000) {
        console.warn(`警告：音频采样率为 ${buffer.sampleRate}Hz，而不是所需的16000Hz`);
    }
    
    const numOfChan = buffer.numberOfChannels;
    // 使用16位采样以保证音频质量
    const length = buffer.length * numOfChan * 2; // 16位采样，每个样本2字节
    const pcmBuffer = new ArrayBuffer(length);
    const view = new DataView(pcmBuffer);
    
    let offset = 0;
    // 写入音频数据，使用16位采样，确保符合百度API要求
    const channelData = buffer.getChannelData(0);
    for (let i = 0; i < buffer.length; i++) {
        // 处理所有样本，保证音频质量
        const sample = Math.max(-1, Math.min(1, channelData[i]));
        // 转换为16位值，使用小端序（百度API要求）
        view.setInt16(offset, sample < 0 ? sample * 0x8000 : sample * 0x7FFF, true);
        offset += 2;
    }
    
    console.log(`生成PCM数据完成: 采样率=${buffer.sampleRate}Hz, 位深=16bit, 字节数=${offset}`);
    // 返回完整的PCM数据
    return pcmBuffer;
}

// 添加一个函数来生成PCM数据（无头信息的原始音频数据）
function audioBufferToPCM(buffer) {
    const numOfChan = buffer.numberOfChannels;
    const length = buffer.length * numOfChan * 2; // 16位采样，每个样本2字节
    const pcmBuffer = new ArrayBuffer(length);
    const view = new DataView(pcmBuffer);
    
    let offset = 0;
    // 写入音频数据
    const channelData = buffer.getChannelData(0);
    for (let i = 0; i < buffer.length; i++) {
        const sample = Math.max(-1, Math.min(1, channelData[i]));
        view.setInt16(offset, sample < 0 ? sample * 0x8000 : sample * 0x7FFF, true);
        offset += 2;
    }
    
    return pcmBuffer;
}

function writeString(view, offset, string) {
    for (let i = 0; i < string.length; i++) {
        view.setUint8(offset + i, string.charCodeAt(i));
    }
}

startButton.onclick = async () => {
    try {
        if (!isMediaRecorderSupported) {
            throw new Error('您的浏览器不支持录音功能，请使用Chrome、Firefox或Edge最新版本');
        }
        
        // 检查navigator.mediaDevices是否存在
        if (!navigator.mediaDevices) {
            // 对于某些浏览器，特别是在非安全上下文(非HTTPS或非localhost)下
            // mediaDevices可能不可用，尝试使用老式API
            if (navigator.getUserMedia) {
                navigator.mediaDevices = {};
                navigator.mediaDevices.getUserMedia = function(constraints) {
                    return new Promise(function(resolve, reject) {
                        navigator.getUserMedia(constraints, resolve, reject);
                    });
                };
                console.log('使用兼容模式访问麦克风');
            } else if (navigator.webkitGetUserMedia || navigator.mozGetUserMedia) {
                navigator.mediaDevices = {};
                navigator.mediaDevices.getUserMedia = function(constraints) {
                    return new Promise(function(resolve, reject) {
                        // 尝试使用WebKit或Mozilla前缀的API
                        const getUserMedia = navigator.webkitGetUserMedia || navigator.mozGetUserMedia;
                        getUserMedia.call(navigator, constraints, resolve, reject);
                    });
                };
                console.log('使用WebKit/Mozilla兼容模式访问麦克风');
            } else {
                throw new Error('您的浏览器不支持麦克风访问，请使用Chrome、Firefox或Edge最新版本');
            }
        }
        
        // 检查是否在安全上下文中
        if (window.isSecureContext === false) {
            console.warn('应用运行在非安全上下文中，某些浏览器可能限制麦克风访问');
            addMessage('注意：当前通过IP地址访问可能导致麦克风权限受限。建议使用localhost或HTTPS访问。', false);
        }
        
        mediaStream = await navigator.mediaDevices.getUserMedia({
            audio: {
                channelCount: 1,  // 单声道
                sampleRate: 16000,  // 直接要求16kHz采样率
                sampleSize: 16,     // 使用16位采样以提高音质
                echoCancellation: true,  // 开启回声消除
                noiseSuppression: true   // 开启噪声抑制
            }
        });

        // 使用NativeRecorder代替RecordRTC
        recorder = new NativeRecorder(mediaStream, {
            type: 'audio',
            mimeType: 'audio/webm',
            numberOfAudioChannels: 1,     // 单声道
            desiredSampRate: 16000,       // 设置为16kHz采样率
            sampleRate: 16000,            // 设置为16kHz采样率
            timeSlice: 1000,
            // 限制录音时长为30秒
            timeLimit: 30 * 1000,
            ondataavailable: function(blob) {
                console.log('Audio data available:', blob.size);
            }
        });

        console.log('开始录音，配置:', {
            channelCount: 1,
            sampleRate: 16000,
            sampleSize: 16,
            timeLimit: '30秒'
        });

        // 添加录音时长限制提示
        addMessage('请开始说话，录音将在30秒后自动停止', false);
        
        // 设置30秒后自动停止录音
        setTimeout(() => {
            if (isRecording) {
                console.log('录音达到30秒限制，自动停止');
                stopButton.click();
            }
        }, 30000);

        recorder.startRecording();
        isRecording = true;
        startButton.disabled = true;
        stopButton.disabled = false;
        
        headerTitle.textContent = "正在录音中...";
        headerTitle.style.color = '#ff4d4f';
    } catch (err) {
        console.error('Error accessing microphone:', err);
        addMessage('错误: ' + err.message, false);
        startButton.disabled = false;
        stopButton.disabled = true;
    }
};

stopButton.onclick = () => {
    if (!isRecording) return;
    
    stopButton.disabled = true;
    headerTitle.textContent = "正在处理录音...";
    
    recorder.stopRecording(async () => {
        try {
            let blob = recorder.getBlob();
            console.log('原始录音数据:', {
                size: blob.size + ' 字节',
                type: blob.type,
                推测时长: (blob.size / (16000 * 2)).toFixed(2) + ' 秒' // 估计时长
            });
            
            // 显示处理中的消息
            addMessage('正在处理录音...', false);
            
            // 使用增强的音频处理函数
            blob = await resampleAudio(blob, 16000);
            console.log('处理后录音数据:', {
                size: blob.size + ' 字节',
                type: blob.type || 'audio/pcm' 
            });
            
            // 检查音频大小
            if (blob.size < 1024) {
                throw new Error('录音时间太短，请重新录音（至少1秒）');
            }
            
            // 读取音频数据为ArrayBuffer
            const arrayBuffer = await blob.arrayBuffer();
            
            // 确定正确的音频数据格式
            let audioData = arrayBuffer;
            let format = 'pcm';
            
            // 检查是否为WAV格式(以"RIFF"开头)
            const dataView = new DataView(arrayBuffer);
            const isWav = arrayBuffer.byteLength > 44 && 
                          dataView.getUint32(0) === 0x52494646; // "RIFF" in hex
            
            if (isWav) {
                console.log('检测到WAV头部，跳过前44字节');
                audioData = arrayBuffer.slice(44);
                format = 'pcm'; // WAV格式去掉头后就是PCM数据
            }
            
            // 更新界面状态
            startButton.disabled = false;
            stopButton.disabled = true;
            isRecording = false;
            
            headerTitle.textContent = originalTitle;
            headerTitle.style.color = '';
            
            // 删除"处理录音..."消息
            if (chatMessages.lastChild) {
                chatMessages.removeChild(chatMessages.lastChild);
            }
            
            addMessage('正在识别语音...', false);
            
            // 使用分块传输方式处理大型音频数据
            const chunkSize = 1024 * 100; // 100KB 分块大小
            const totalChunks = Math.ceil(audioData.byteLength / chunkSize);
            
            console.log(`音频数据: ${(audioData.byteLength / 1024).toFixed(2)}KB, ${totalChunks}个块`);
            
            // 定义在条件块外部，使其在整个函数范围内可用
            let result = null;
            let usedPath = '';
            const possiblePaths = [
                '/recognize',              // 优先使用主路径
                '/api/asr',                // 备选路径1
                '/api/speech-recognition', // 备选路径2
                '/api/speech/recognize',   // 备选路径3
                '/api/speech/asr'          // 备选路径4
            ];
            
            // 输出详细的调试信息
            console.log('准备发送语音识别请求，音频详情:', {
                格式: format,
                采样率: '16000Hz',
                声道数: '1 (单声道)',
                数据大小: audioData.byteLength + ' 字节',
                预计时长: (audioData.byteLength / (16000 * 2)).toFixed(2) + ' 秒'
            });
            
            // 如果音频数据较小，使用base64方式传输
            if (audioData.byteLength <= chunkSize) {
                // 转换为base64字符串
                const base64Audio = arrayBufferToBase64(audioData);
                console.log('Base64音频数据长度:', base64Audio.length);
                
                // 创建更明确的JSON数据
                const jsonData = {
                    format: format,           // PCM格式
                    rate: 16000,              // 16kHz采样率
                    channel: 1,               // 单声道
                    cuid: 'web_client_' + new Date().getTime(), // 加入时间戳防止缓存
                    token: '',                // 服务器端会填充这个值
                    language: 'auto',         // 使用自动语言检测
                    speech: base64Audio,      // base64编码的音频数据
                    len: audioData.byteLength,// 原始音频数据长度
                    sample_rate: 16000        // 冗余参数确保正确识别
                };
                
                // 依次尝试每个API路径
                for (const path of possiblePaths) {
                    console.log(`尝试API路径: ${path}`);
                    result = await safeApiRequest(path, {
                        method: 'POST',
                        headers: {
                            'Content-Type': 'application/json'
                        },
                        body: JSON.stringify(jsonData)
                    });
                    
                    if (result) {
                        console.log(`成功使用API路径: ${path}`);
                        usedPath = path;
                        break;
                    }
                }
            } else {
                // 对于大型音频，使用FormData方式传输
                const formData = new FormData();
                const audioBlob = new Blob([audioData], { type: 'audio/pcm;rate=16000' });
                formData.append('audio', audioBlob, 'speech.pcm');
                formData.append('rate', '16000');
                formData.append('format', format);
                formData.append('channel', '1');
                formData.append('cuid', 'web_client_' + new Date().getTime());
                formData.append('language', 'auto');
                
                // 依次尝试每个API路径
                for (const path of possiblePaths) {
                    console.log(`尝试API路径(FormData): ${path}`);
                    result = await safeApiRequest(path, {
                        method: 'POST',
                        body: formData
                    });
                    
                    if (result) {
                        console.log(`成功使用API路径: ${path}`);
                        usedPath = path;
                        break;
                    }
                }
            }
            
            // 移除"正在识别语音..."消息
            if (chatMessages.lastChild) {
                chatMessages.removeChild(chatMessages.lastChild);
            }
            
            // 如果没有收到有效响应
            if (!result) {
                addMessage('语音识别失败：未找到可用的API接口，请检查网络连接和服务器配置', false);
                return;
            }
            
            console.log(`API返回数据:`, result);
            
            // 检查响应格式
            if (result.isTextResponse) {
                addMessage('服务器返回了非预期的响应格式，请联系管理员', false);
                return;
            }
            
            // 处理常见错误
            if (result.err_no !== undefined && result.err_no !== 0) {
                let errorMessage = '语音识别失败';
                switch (result.err_no) {
                    case 3300:
                        errorMessage = '输入参数不正确';
                        break;
                    case 3301:
                        errorMessage = '音频质量过差，请在安静环境下重试';
                        break;
                    case 3302:
                        errorMessage = '服务鉴权失败，请联系管理员';
                        break;
                    case 3303:
                        errorMessage = '语音服务器错误，请稍后重试';
                        break;
                    case 3307:
                        errorMessage = '音频格式不正确，请确保使用16kHz采样率';
                        break;
                    case 3308:
                        errorMessage = '音频数据过长，请缩短录音时间';
                        break;
                    case 3309:
                        errorMessage = '音频数据为空，请重新录音';
                        break;
                    case 3310:
                        errorMessage = '录音时间太短，请多说几个字';
                        break;
                    default:
                        errorMessage = `识别服务错误（${result.err_no}）`;
                        break;
                }
                throw new Error(`${errorMessage}${result.err_msg ? '，' + result.err_msg : ''}`);
            }
            
            // 更灵活地提取识别结果
            let recognizedText = '';
            
            // 处理不同格式的识别结果
            if (result.result && Array.isArray(result.result) && result.result.length > 0) {
                // 百度API格式
                recognizedText = result.result.join('');
            } else if (result.result_list && Array.isArray(result.result_list) && result.result_list.length > 0) {
                // 百度API的另一种格式
                const bestResult = result.result_list[0];
                if (bestResult.result && Array.isArray(bestResult.result)) {
                    recognizedText = bestResult.result.join('');
                } else if (bestResult.result) {
                    recognizedText = bestResult.result;
                }
            } else if (result.text) {
                // 通用文本返回格式
                recognizedText = result.text;
            } else if (result.results && Array.isArray(result.results) && result.results.length > 0) {
                // AZURE或谷歌格式
                recognizedText = result.results[0].alternatives[0].transcript || result.results[0].text;
            } else if (result.transcript) {
                // 另一种常见格式
                recognizedText = result.transcript;
            } else if (typeof result === 'string') {
                // 直接返回文本的情况
                recognizedText = result;
            }
            
            // 检查结果非空
            if (!recognizedText || recognizedText.trim() === '') {
                throw new Error('未能识别到语音内容，请清晰地说话或检查麦克风');
            }
            
            // 输出识别结果并去除可能的空白
            recognizedText = recognizedText.trim();
            console.log('识别文本:', recognizedText);
            
            // 检测语言类型（优先使用API返回的语言类型）
            const detectedLanguage = result.detected_language || '';
            let languageType = '';
            
            if (detectedLanguage) {
                // 使用API返回的语言类型
                if (detectedLanguage.includes('zh') || detectedLanguage.includes('cn')) {
                    languageType = '中文';
                } else if (detectedLanguage.includes('en')) {
                    languageType = '英文';
                } else {
                    languageType = detectedLanguage;
                }
            } else {
                // 使用本地语言检测
                languageType = getLanguageType(recognizedText);
            }
            
            // 记录双语结果
            if (result.dual_results) {
                console.log('中文识别结果:', result.dual_results.cn.result ? result.dual_results.cn.result.join('') : '无');
                console.log('英文识别结果:', result.dual_results.en.result ? result.dual_results.en.result.join('') : '无');
            }
            
            // 显示识别结果
            addMessage(`你说的是${languageType}："${recognizedText}"`, true);
            
            // 处理后续流程 - 翻译和AI回复
            try {
                // 如果是中文，进行翻译
                let translatedText = recognizedText;
                if (languageType === '中文' || languageType === '中英混合') {
                    addMessage('正在翻译...', false);
                    try {
                        translatedText = await translateText(recognizedText);
                        if (chatMessages.lastChild) {
                            chatMessages.removeChild(chatMessages.lastChild);
                        }
                        addMessage(`译文：${translatedText}`, false, true);
                    } catch (err) {
                        console.error('翻译错误:', err);
                        if (chatMessages.lastChild) {
                            chatMessages.removeChild(chatMessages.lastChild);
                        }
                        addMessage('翻译失败：' + (err.message || '网络错误，但会继续使用原文'), false);
                    }
                }
                
                // 获取AI回复
                addMessage('正在思考中...', false);
                const aiResponse = await getAIResponse(
                    `用户说：${recognizedText}\n` + 
                    (translatedText !== recognizedText ? `英文翻译：${translatedText}\n` : '') +
                    '请针对用户的话进行回复，如果用户说的是中文，请同时用中文和英文回复。'
                );
                
                // 移除"正在思考中..."的消息
                if (chatMessages.lastChild) {
                    chatMessages.removeChild(chatMessages.lastChild);
                }
                
                // 添加AI回复
                addMessage(aiResponse, false);
                
            } catch (err) {
                console.error('对话过程错误:', err);
                if (chatMessages.lastChild) {
                    chatMessages.removeChild(chatMessages.lastChild);
                }
                addMessage(`对话失败：${err.message || '服务器错误，请稍后重试'}`, false);
            }
        } catch (err) {
            console.error('音频处理错误:', err);
            if (chatMessages.lastChild) {
                chatMessages.removeChild(chatMessages.lastChild);
            }
            addMessage(`语音识别失败：${err.message}`, false);
        } finally {
            // 重置UI状态
            isRecording = false;
            startButton.disabled = false;
            headerTitle.textContent = originalTitle;
            headerTitle.style.color = '';
            
            // 停止并释放媒体流
            if (mediaStream) {
                mediaStream.getTracks().forEach(track => track.stop());
                mediaStream = null;
            }
        }
    });
};

// 修改 AI 回复函数
async function getAIResponse(userMessage) {
    try {
        const response = await fetch('/chat', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ message: userMessage })
        });

        const data = await response.json();

        if (!response.ok) {
            console.error('AI response error:', data);
            throw new Error(data.details || 'AI response failed');
        }

        if (!data.response) {
            throw new Error('Invalid response format from server');
        }

        // 在中文和英文之间添加换行符
        const formattedResponse = data.response.replace(/([。！？])\s*/g, '$1\n'); // 在句号、问号和感叹号后添加换行符
        return formattedResponse;
    } catch (error) {
        console.error('Error getting AI response:', error);
        throw error;
    }
}

// 处理文本输入
sendTextButton.onclick = async () => {
    const userMessage = textInput.value.trim();
    if (userMessage) {
        addMessage(userMessage, true); // 显示用户输入的消息
        textInput.value = ''; // 清空输入框
        addMessage('正在思考中...', false); // 显示思考中的消息

        try {
            const languageType = getLanguageType(userMessage);
            const aiResponse = await getAIResponse(
                `用户说：${userMessage}\n` +
                `语言类型：${languageType}\n` +
                '请针对用户的话进行回复，并提供中文和英文的回复。'
            );

            // 移除"正在思考中..."的消息
            if (chatMessages.lastChild) {
                chatMessages.removeChild(chatMessages.lastChild);
            }
            // 添加 AI 的回复
            addMessage(aiResponse, false);
        } catch (error) {
            console.error('Error getting AI response:', error);
            addMessage(`对话失败：${error.message || '请重试'}`, false);
        }
    }
};

/**
 * 发送安全的API请求，处理各种错误情况
 * @param {string} url - API地址
 * @param {Object} options - fetch选项
 * @returns {Promise<Object>} 解析后的JSON响应或null
 */
async function safeApiRequest(url, options = {}) {
    try {
        // 添加默认超时
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 30000); // 30秒超时
        
        // 合并选项
        const fetchOptions = {
            ...options,
            signal: controller.signal
        };
        
        // 发送请求
        const response = await fetch(url, fetchOptions);
        clearTimeout(timeoutId);
        
        // 检查HTTP状态
        if (!response.ok) {
            // 尝试解析错误响应
            const contentType = response.headers.get('content-type');
            
            if (contentType && contentType.includes('application/json')) {
                const errorData = await response.json();
                throw new Error(errorData.message || `HTTP错误: ${response.status}`);
            } else {
                // 非JSON错误响应，可能是HTML错误页面
                const textResponse = await response.text();
                console.error('收到非JSON错误响应:', textResponse.substring(0, 200) + '...');
                throw new Error(`HTTP错误: ${response.status}`);
            }
        }
        
        // 检查响应类型
        const contentType = response.headers.get('content-type');
        if (contentType && contentType.includes('application/json')) {
            return await response.json();
        } else {
            // 处理非JSON成功响应
            const textResponse = await response.text();
            console.warn('收到非JSON成功响应:', textResponse.substring(0, 200) + '...');
            
            // 尝试手动解析JSON，有时服务器可能设置了错误的Content-Type
            try {
                return JSON.parse(textResponse);
            } catch (e) {
                // 如果不是JSON，则返回文本响应
                return { text: textResponse, isTextResponse: true };
            }
        }
    } catch (error) {
        // 处理网络错误、超时等
        if (error.name === 'AbortError') {
            console.error('请求超时');
            showErrorMessage('请求超时，请检查网络连接后重试');
        } else {
            console.error('API请求错误:', error);
            showErrorMessage(error.message || '发生错误，请稍后重试');
        }
        return null;
    }
}

// 显示错误消息的辅助函数
function showErrorMessage(message) {
    const chatMessages = document.getElementById('chatMessages');
    if (chatMessages) {
        const errorDiv = document.createElement('div');
        errorDiv.className = 'message system-message';
        errorDiv.innerHTML = `
            <div class="message-content error">
                <i class="fas fa-exclamation-circle"></i> ${message}
            </div>
        `;
        chatMessages.appendChild(errorDiv);
        chatMessages.scrollTop = chatMessages.scrollHeight;
    } else {
        // 如果找不到消息容器，使用alert
        alert('错误: ' + message);
    }
}

// 修改发送音频数据的函数，使用新的safeApiRequest函数
async function sendAudioData(audioBlob) {
    try {
        const formData = new FormData();
        formData.append('audio', audioBlob, 'recording.webm');
        
        // 使用安全的API请求函数
        const result = await safeApiRequest('/api/speech/recognize', {
            method: 'POST',
            body: formData
        });
        
        if (result) {
            // 处理成功结果
            return result;
        }
        return null;
    } catch (error) {
        console.error('发送音频数据错误:', error);
        showErrorMessage('处理音频时发生错误');
        return null;
    }
}

// 发送消息
async function sendMessage() {
    const input = document.getElementById('userInput');
    const text = input.value.trim();
    
    if (text) {
        try {
            addMessage(text, 'user');
            input.value = '';
            
            // 显示系统正在处理的消息
            const loadingMsgId = addLoadingMessage();
            
            // 使用安全的API请求函数
            const response = await safeApiRequest('/api/chat', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ message: text })
            });
            
            // 移除加载消息
            removeLoadingMessage(loadingMsgId);
            
            if (response) {
                // 如果收到有效响应
                if (response.isTextResponse) {
                    // 如果是非JSON文本响应，显示错误
                    showErrorMessage('服务器返回了非预期的响应格式');
                } else {
                    // 正常处理JSON响应
                    const { botResponse, suggestions } = response;
                    addMessage(botResponse, 'bot');
                    
                    // 更新建议按钮
                    if (suggestions && Array.isArray(suggestions)) {
                        updateSuggestions(suggestions);
                    }
                }
            }
        } catch (error) {
            console.error('发送消息时出错:', error);
            showErrorMessage('发送消息时出错: ' + error.message);
        }
    }
}

// 添加一个函数将ArrayBuffer转换为Base64
function arrayBufferToBase64(buffer) {
    let binary = '';
    const bytes = new Uint8Array(buffer);
    for (let i = 0; i < bytes.byteLength; i++) {
        binary += String.fromCharCode(bytes[i]);
    }
    return window.btoa(binary);
}

// 在页面卸载时清理资源
window.addEventListener('beforeunload', () => {
    if (mediaStream) {
        mediaStream.getTracks().forEach(track => track.stop());
        mediaStream = null;
    }
});