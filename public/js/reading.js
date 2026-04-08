// 阅读练习相关功能
let readingScore = 0;

// 显示阅读练习模态框
function showReadingExercises() {
    const readingModal = new bootstrap.Modal(document.getElementById('readingModal'));
    readingModal.show();
}

// 提交阅读练习答案
function submitReadingAnswers() {
    // 获取选择题答案
    const q1Answer = document.querySelector('input[name="question1"]:checked')?.value;
    const q2Answer = document.querySelector('input[name="question2"]:checked')?.value;
    const q3Answer = document.querySelector('input[name="question3"]:checked')?.value;
    
    // 获取简答题答案
    const q4Answer = document.getElementById('question4').value.trim();
    const q5Answer = document.getElementById('question5').value.trim();
    
    // 计算得分
    let score = 0;
    let feedback = '';
    
    // 问题1评分 (正确答案是B)
    if (q1Answer === 'B') {
        score += 10;
        feedback += '问题1: 正确 (+10分)<br>';
    } else {
        feedback += '问题1: 错误 (正确答案是"Attention control")<br>';
    }
    
    // 问题2评分 (正确答案是C)
    if (q2Answer === 'C') {
        score += 10;
        feedback += '问题2: 正确 (+10分)<br>';
    } else {
        feedback += '问题2: 错误 (正确答案是"It delays the onset of dementia")<br>';
    }
    
    // 问题3评分 (正确答案是B)
    if (q3Answer === 'B') {
        score += 10;
        feedback += '问题3: 正确 (+10分)<br>';
    } else {
        feedback += '问题3: 错误 (正确答案是"Different cultures and ways of thinking")<br>';
    }
    
    // 问题4评分 (简答题，关键词是job opportunities或higher salaries)
    if (q4Answer.length > 10 && (q4Answer.toLowerCase().includes('job') || q4Answer.toLowerCase().includes('opportunit') || q4Answer.toLowerCase().includes('salar'))) {
        score += 10;
        feedback += '问题4: 回答合理 (+10分)<br>';
    } else {
        feedback += '问题4: 回答不完整或不正确 (应提及更多工作机会或更高薪资)<br>';
    }
    
    // 问题5评分 (简答题，关键词是brain或cope with age-related decline)
    if (q5Answer.length > 10 && (q5Answer.toLowerCase().includes('brain') || q5Answer.toLowerCase().includes('cope') || q5Answer.toLowerCase().includes('decline'))) {
        score += 10;
        feedback += '问题5: 回答合理 (+10分)<br>';
    } else {
        feedback += '问题5: 回答不完整或不正确 (应提及大脑应对年龄相关衰退的能力)<br>';
    }
    
    // 更新总分
    readingScore += score;
    
    // 显示结果
    Swal.fire({
        title: '阅读练习完成!',
        html: `
            <div class="text-start">
                <p>${feedback}</p>
                <p class="fw-bold">本次得分: ${score}/50</p>
                <p class="fw-bold">阅读总分: ${readingScore}</p>
            </div>
        `,
        icon: 'success',
        confirmButtonText: '继续学习',
        confirmButtonColor: '#4f46e5'
    });
    
    // 重置练习
    resetReadingExercise();
}

// 重置阅读练习状态
function resetReadingExercise() {
    // 重置选择题
    document.querySelectorAll('input[name^="question"]').forEach(radio => {
        radio.checked = false;
    });
    
    // 重置简答题
    document.getElementById('question4').value = '';
    document.getElementById('question5').value = '';
}

// 添加样式
const readingStyle = document.createElement('style');
readingStyle.textContent = `
    .reading-passage {
        font-size: 1rem;
        line-height: 1.6;
        border-left: 4px solid #4f46e5;
        background-color: #f8fafc !important;
    }
    
    .reading-questions h6 {
        font-weight: 600;
        color: #1f2937;
    }
    
    .modal-body {
        max-height: 70vh;
        overflow-y: auto;
    }
`;
document.head.appendChild(readingStyle); 