// 写作练习相关功能
let writingScore = 0;

// 显示写作练习模态框
function showWritingExercises() {
    const writingModal = new bootstrap.Modal(document.getElementById('writingModal'));
    writingModal.show();

    // 初始化字数统计
    document.getElementById('essayAnswer').addEventListener('input', countWords);
}

// 统计字数
function countWords() {
    const text = document.getElementById('essayAnswer').value;
    const wordCount = text.trim().split(/\s+/).filter(word => word.length > 0).length;
    document.getElementById('essayWordCount').textContent = `${wordCount} 词`;
}

// 检查语法
function checkGrammar(textareaId) {
    const text = document.getElementById(textareaId).value;

    if (text.trim() === '') {
        Swal.fire({
            title: '内容为空',
            text: '请先输入一些文字再进行语法检查',
            icon: 'warning',
            confirmButtonColor: '#4f46e5'
        });
        return;
    }

    // 模拟语法检查过程
    Swal.fire({
        title: '正在检查语法...',
        text: '请稍候',
        allowOutsideClick: false,
        didOpen: () => {
            Swal.showLoading();
            setTimeout(() => {
                // 模拟找到的错误
                const errors = [
                    { type: '拼写错误', suggestion: '修改建议' },
                    { type: '语法错误', suggestion: '修改建议' }
                ];

                if (errors.length > 0) {
                    let errorHtml = '<div class="text-start"><ul>';
                    errors.forEach(error => {
                        errorHtml += `<li><strong>${error.type}:</strong> ${error.suggestion}</li>`;
                    });
                    errorHtml += '</ul></div>';

                    Swal.fire({
                        title: '语法检查完成',
                        html: `发现 ${errors.length} 个问题：${errorHtml}`,
                        icon: 'info',
                        confirmButtonColor: '#4f46e5'
                    });
                } else {
                    Swal.fire({
                        title: '语法检查完成',
                        text: '未发现语法或拼写错误',
                        icon: 'success',
                        confirmButtonColor: '#4f46e5'
                    });
                }
            }, 1500);
        }
    });
}

// 显示参考答案
function showReferenceAnswer(exerciseType, index) {
    // 参考答案库
    const referenceAnswers = {
        essay: `<p><strong>Sample Essay: The Importance of Technology in Education</strong></p>
                <p>Technology has revolutionized education in numerous ways over the past few decades. The integration of digital tools in classrooms has transformed how students learn and how teachers teach, creating more dynamic and interactive learning environments.</p>
                <p>One significant example of technology in education is the use of interactive whiteboards. These devices allow teachers to display multimedia content, annotate lessons in real-time, and save materials for future reference. Students can interact directly with the content, making learning more engaging and participatory. This technology has positively impacted visual learners who benefit from seeing concepts illustrated graphically.</p>
                <p>Another example is the implementation of learning management systems (LMS) like Google Classroom or Canvas. These platforms enable teachers to distribute assignments, provide feedback, and track student progress efficiently. Students can access course materials anytime, submit work electronically, and receive prompt feedback. This has positively affected education by streamlining administrative tasks and allowing teachers to focus more on instruction.</p>
                <p>Additionally, educational apps and software have personalized learning experiences. Programs like Duolingo for language learning or Khan Academy for various subjects adapt to individual student needs, providing customized practice and instruction. This personalization is a positive development as it allows students to learn at their own pace and focus on areas where they need more practice.</p>
                <p>While these technological advancements have brought many benefits, they also present challenges. The digital divide means not all students have equal access to technology at home. Furthermore, excessive screen time can lead to attention issues and reduced face-to-face social interaction.</p>
                <p>In conclusion, technology has fundamentally changed education through interactive tools, management systems, and personalized learning applications. Despite some drawbacks, the overall impact has been positive, enhancing engagement, efficiency, and personalization in education.</p>`,

        sentence: {
            1: "The movie was so boring that it made me fall asleep.<br>I fell asleep because the movie was extremely boring.<br>Due to the movie's boring nature, I couldn't stay awake.",
            2: "Although it was raining, they decided to go for a walk.<br>They went for a walk even though it was raining.<br>The rain didn't stop them from going for a walk.",
            3: "She started studying English five years ago and still continues.<br>English has been her subject of study for five years.<br>For the past five years, she has been engaged in studying English.",
            4: "Had I known about the party, I would have attended it.<br>I would have gone to the party if I had been aware of it.<br>Not knowing about the party prevented me from attending it.",
            5: "The teacher's clear explanation enabled everyone to understand the concept.<br>Everyone could understand because the teacher explained the concept clearly.<br>The concept was explained by the teacher in such a clear way that everyone understood it."
        },

        error: {
            1: "She doesn't like to eat vegetables.<br>(错误: 'don't' 应该是 'doesn't' 因为主语是第三人称单数)",
            2: "I went to New York last summer.<br>(错误: 'have been to' 表示经历，与特定时间状语 'last summer' 不兼容)",
            3: "The children were playing in the garden when it started to rain.<br>(错误: 'was' 应该是 'were' 因为 'children' 是复数)",
            4: "She is taller than her sister.<br>(错误: 'more taller' 是双重比较级，应该只用 'taller')",
            5: "If I had more time, I would learn another language.<br>(错误: 条件句中时态错误，应该是 'If I had...I would')"
        }
    };

    let answerHtml = '';

    if (exerciseType === 'essay') {
        answerHtml = referenceAnswers.essay;
    } else if (exerciseType === 'sentence') {
        answerHtml = referenceAnswers.sentence[index];
    } else if (exerciseType === 'error') {
        answerHtml = referenceAnswers.error[index];
    }

    Swal.fire({
        title: '参考答案',
        html: `<div class="text-start">${answerHtml}</div>`,
        icon: 'info',
        confirmButtonColor: '#4f46e5',
        width: exerciseType === 'essay' ? '800px' : '600px'
    });
}

// 提交写作练习
function submitWritingExercise() {
    // 获取当前活动的标签页
    const activeTab = document.querySelector('.tab-pane.active').id;
    let score = 0;
    let feedback = '';

    if (activeTab === 'essay') {
        // 评估短文写作
        const essayText = document.getElementById('essayAnswer').value.trim();
        const wordCount = essayText.split(/\s+/).filter(word => word.length > 0).length;

        if (wordCount < 50) {
            Swal.fire({
                title: '字数不足',
                text: '您的作文太短，请至少写50个词',
                icon: 'warning',
                confirmButtonColor: '#4f46e5'
            });
            return;
        }

        // 根据字数给分
        if (wordCount >= 150) {
            score += 20;
            feedback += '字数达标 (+20分)<br>';
        } else {
            score += 10;
            feedback += '字数不足150词 (+10分)<br>';
        }

        // 模拟内容评分
        score += 20;
        feedback += '内容评分 (+20分)<br>';

        // 模拟语法评分
        score += 15;
        feedback += '语法评分 (+15分)<br>';

        // 添加查看参考答案按钮
        feedback += '<button class="btn btn-sm btn-outline-info mt-3" onclick="showReferenceAnswer(\'essay\')">查看参考范文</button>';
    } else if (activeTab === 'sentence') {
        // 评估句子改写
        let sentenceScore = 0;
        feedback += '<div class="mb-3">';
        for (let i = 1; i <= 5; i++) {
            const answer = document.getElementById(`sentence${i}`).value.trim();
            if (answer.length > 10) {
                sentenceScore += 10;
                feedback += `句子${i}: 改写合理 (+10分) <button class="btn btn-sm btn-outline-info ms-2" onclick="showReferenceAnswer('sentence', ${i})">参考答案</button><br>`;
            } else if (answer.length > 0) {
                sentenceScore += 5;
                feedback += `句子${i}: 改写不完整 (+5分) <button class="btn btn-sm btn-outline-info ms-2" onclick="showReferenceAnswer('sentence', ${i})">参考答案</button><br>`;
            } else {
                feedback += `句子${i}: 未作答 (0分) <button class="btn btn-sm btn-outline-info ms-2" onclick="showReferenceAnswer('sentence', ${i})">参考答案</button><br>`;
            }
        }
        feedback += '</div>';
        score += sentenceScore;
    } else if (activeTab === 'error') {
        // 评估错误修正
        const correctAnswers = {
            1: "she doesn't like",
            2: "i went to",
            3: "children were",
            4: "taller than",
            5: "if i had"
        };

        let errorScore = 0;
        feedback += '<div class="mb-3">';
        for (let i = 1; i <= 5; i++) {
            const answer = document.getElementById(`error${i}`).value.trim().toLowerCase();
            if (answer.includes(correctAnswers[i])) {
                errorScore += 10;
                feedback += `错误${i}: 修正正确 (+10分) <button class="btn btn-sm btn-outline-info ms-2" onclick="showReferenceAnswer('error', ${i})">参考答案</button><br>`;
            } else if (answer.length > 0) {
                errorScore += 3;
                feedback += `错误${i}: 修正不完全正确 (+3分) <button class="btn btn-sm btn-outline-info ms-2" onclick="showReferenceAnswer('error', ${i})">参考答案</button><br>`;
            } else {
                feedback += `错误${i}: 未作答 (0分) <button class="btn btn-sm btn-outline-info ms-2" onclick="showReferenceAnswer('error', ${i})">参考答案</button><br>`;
            }
        }
        feedback += '</div>';
        score += errorScore;
    }

    // 更新总分
    writingScore += score;

    // 显示结果
    Swal.fire({
        title: '写作练习完成!',
        html: `
            <div class="text-start">
                <p>${feedback}</p>
                <p class="fw-bold">本次得分: ${score}/50</p>
                <p class="fw-bold">写作总分: ${writingScore}</p>
            </div>
        `,
        icon: 'success',
        confirmButtonText: '继续学习',
        confirmButtonColor: '#4f46e5'
    });
}

// 添加样式
const writingStyle = document.createElement('style');
writingStyle.textContent = `
    .writing-prompt {
        background-color: #f8f9fa;
        border-left: 4px solid #4f46e5;
        padding: 15px;
        border-radius: 4px;
    }
    
    .original-sentence, .error-sentence {
        font-weight: 500;
    }
    
    .writing-tips {
        background-color: #e9f7fe;
        padding: 15px;
        border-radius: 4px;
    }
    
    .writing-tips ul {
        padding-left: 20px;
        margin-bottom: 0;
    }
    
    .swal2-html-container {
        max-height: 70vh;
        overflow-y: auto;
    }
`;
document.head.appendChild(writingStyle);