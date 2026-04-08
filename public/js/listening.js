// 听力练习相关功能
let selectedOption = null;
let selectedJudgment = null;
let selectedMultipleChoice = null;
let totalScore = 0;

// 显示听力练习模态框
function showListeningExercises() {
    // 确保模态框元素存在
    const listeningModalElement = document.getElementById('listeningModal');

    if (listeningModalElement) {
        // 使用try-catch来捕获可能的错误
        try {
            const listeningModal = new bootstrap.Modal(listeningModalElement);
            listeningModal.show();
        } catch (error) {
            console.error('显示听力练习模态框时出错:', error);
            // 提供备用方案
            listeningModalElement.style.display = 'block';
            listeningModalElement.classList.add('show');
            document.body.classList.add('modal-open');

            // 创建模态框背景
            const backdrop = document.createElement('div');
            backdrop.className = 'modal-backdrop fade show';
            document.body.appendChild(backdrop);
        }
    } else {
        console.error('找不到听力练习模态框元素');
        // 可以在这里添加一个友好的错误提示
        alert('抱歉，听力练习暂时无法加载，请稍后再试。');
    }
}

// 音频控制函数
function playAudio() {
    const audio = document.getElementById('exerciseAudio');
    audio.play();
}

function pauseAudio() {
    const audio = document.getElementById('exerciseAudio');
    audio.pause();
}

function replayAudio() {
    const audio = document.getElementById('exerciseAudio');
    audio.currentTime = 0;
    audio.play();
}

// 听写音频控制函数
function playDictationAudio() {
    const audio = document.getElementById('dictationAudio');
    audio.play();
}

function pauseDictationAudio() {
    const audio = document.getElementById('dictationAudio');
    audio.pause();
}

function replayDictationAudio() {
    const audio = document.getElementById('dictationAudio');
    audio.currentTime = 0;
    audio.play();
}

// 选择图片选项
function selectOption(element, optionNumber) {
    // 移除其他选项的选中状态
    document.querySelectorAll('.exercise-option').forEach(option => {
        option.classList.remove('selected');
        option.style.border = 'none';
    });
    
    // 添加当前选项的选中状态
    element.classList.add('selected');
    element.style.border = '3px solid #4f46e5';
    
    selectedOption = optionNumber;
}

// 选择判断题答案
function selectJudgment(isCorrect) {
    selectedJudgment = isCorrect;
    
    // 更新按钮样式
    const correctBtn = document.querySelector('.btn-outline-primary');
    const wrongBtn = document.querySelector('.btn-outline-danger');
    
    if (isCorrect) {
        correctBtn.classList.add('active');
        wrongBtn.classList.remove('active');
    } else {
        correctBtn.classList.remove('active');
        wrongBtn.classList.add('active');
    }
}

// 选择多选题答案
function selectMultipleChoice(choice) {
    selectedMultipleChoice = choice;
}

// 提交所有答案
function submitAnswers() {
    // 获取填空题答案
    const fillBlankAnswer = document.getElementById('fillBlankAnswer').value.trim().toLowerCase();
    
    // 获取听写单词答案
    const dictation1 = document.getElementById('dictation1').value.trim().toLowerCase();
    const dictation2 = document.getElementById('dictation2').value.trim().toLowerCase();
    const dictation3 = document.getElementById('dictation3').value.trim().toLowerCase();
    const dictation4 = document.getElementById('dictation4').value.trim().toLowerCase();
    const dictation5 = document.getElementById('dictation5').value.trim().toLowerCase();
    const dictation6 = document.getElementById('dictation6').value.trim().toLowerCase();
    const dictation7 = document.getElementById('dictation7').value.trim().toLowerCase();
    const dictation8 = document.getElementById('dictation8').value.trim().toLowerCase();
    const dictation9 = document.getElementById('dictation9').value.trim().toLowerCase();
    
    // 计算得分
    let score = 0;
    let feedback = '';
    
    // 选择题评分 (假设正确答案是选项2)
    if (selectedOption === 2) {
        score += 10;
        feedback += '图片选择: 正确 (+10分)<br>';
    } else {
        feedback += '图片选择: 错误 (正确答案是第2张图片)<br>';
    }
    
    // 填空题评分 (假设正确答案是"interesting")
    if (fillBlankAnswer === 'interesting') {
        score += 10;
        feedback += '填空题: 正确 (+10分)<br>';
    } else {
        feedback += '填空题: 错误 (正确答案是"interesting")<br>';
    }
    
    // 判断题评分 (假设正确答案是"正确")
    if (selectedJudgment === true) {
        score += 10;
        feedback += '判断题: 正确 (+10分)<br>';
    } else {
        feedback += '判断题: 错误 (正确答案是"正确")<br>';
    }
    
    // 听写单词评分
    let dictationScore = 0;
    let dictationFeedback = '<strong>听写单词结果:</strong><br>';
    
    // 定义正确答案
    const dictationAnswers = {
        1: 'deliver',
        2: 'review',
        3: 'somehow',
        4: 'nobody',
        5: 'driver',
        6: 'recall',
        7: 'promise',
        8: 'literature',
        9: 'classroom'
    };
    
    // 检查每个单词
    for (let i = 1; i <= 9; i++) {
        const userAnswer = eval(`dictation${i}`);
        const correctAnswer = dictationAnswers[i];
        
        if (userAnswer === correctAnswer) {
            dictationScore += 5;
            dictationFeedback += `单词${i}: 正确 (+5分)<br>`;
        } else {
            dictationFeedback += `单词${i}: 错误 (正确答案是"${correctAnswer}")<br>`;
        }
    }
    
    score += dictationScore;
    feedback += dictationFeedback;
    
    // 更新总分
    totalScore += score;
    
    // 显示结果
    Swal.fire({
        title: '练习完成!',
        html: `
            <div class="text-start">
                <p>${feedback}</p>
                <p class="fw-bold">本次得分: ${score}/75</p>
                <p class="fw-bold">总得分: ${totalScore}</p>
            </div>
        `,
        icon: 'success',
        confirmButtonText: '继续学习',
        confirmButtonColor: '#4f46e5'
    });
    
    // 重置练习
    resetExercise();
}

// 重置练习状态
function resetExercise() {
    selectedOption = null;
    selectedJudgment = null;
    
    document.querySelectorAll('.exercise-option').forEach(option => {
        option.classList.remove('selected');
        option.style.border = 'none';
    });
    
    document.getElementById('fillBlankAnswer').value = '';
    
    // 重置所有听写单词输入框
    for (let i = 1; i <= 9; i++) {
        document.getElementById(`dictation${i}`).value = '';
    }
    
    document.querySelector('.btn-outline-primary').classList.remove('active');
    document.querySelector('.btn-outline-danger').classList.remove('active');
}

// 添加样式
const style = document.createElement('style');
style.textContent = `
    .exercise-option {
        cursor: pointer;
        transition: transform 0.2s, box-shadow 0.2s;
        margin-bottom: 15px;
        height: 100%;
        display: flex;
        flex-direction: column;
    }
    
    .exercise-option:hover {
        transform: translateY(-5px);
        box-shadow: 0 5px 15px rgba(0,0,0,0.1);
    }
    
    .exercise-option.selected {
        border: 3px solid #4f46e5;
        border-radius: 8px;
    }
    
    .modal-body {
        max-height: 70vh;
        overflow-y: auto;
    }
    
    .card-img-top {
        object-fit: cover;
        height: 150px;
        width: 100%;
    }
    
    @media (max-width: 768px) {
        .card-img-top {
            height: 120px;
        }
    }
`;
document.head.appendChild(style);