// 任务管理相关功能
document.addEventListener('DOMContentLoaded', function() {
    // 初始化任务状态
    initializeTasks();
    
    // 添加任务完成事件监听
    setupTaskListeners();
});

// 初始化任务状态
function initializeTasks() {
    const tasks = document.querySelectorAll('.task-item input[type="checkbox"]');
    tasks.forEach(task => {
        // 从本地存储中恢复任务状态
        const taskId = task.id;
        const savedState = localStorage.getItem(taskId);
        if (savedState === 'true') {
            task.checked = true;
            updateTaskUI(task);
        }
    });
}

// 设置任务事件监听
function setupTaskListeners() {
    const tasks = document.querySelectorAll('.task-item input[type="checkbox"]');
    tasks.forEach(task => {
        task.addEventListener('change', function() {
            // 保存任务状态到本地存储
            localStorage.setItem(this.id, this.checked);
            updateTaskUI(this);
            updateProgress();
        });
    });
}

// 更新任务UI
function updateTaskUI(checkbox) {
    const taskItem = checkbox.closest('.task-item');
    if (checkbox.checked) {
        taskItem.classList.add('completed');
        // 添加完成动画
        const confettiContainer = taskItem.querySelector('.confetti-container');
        if (confettiContainer) {
            createConfetti(confettiContainer);
        }
    } else {
        taskItem.classList.remove('completed');
    }
}

// 更新进度
function updateProgress() {
    const tasks = document.querySelectorAll('.task-item input[type="checkbox"]');
    const completedTasks = Array.from(tasks).filter(task => task.checked).length;
    const totalTasks = tasks.length;
    const progress = (completedTasks / totalTasks) * 100;

    // 更新进度条
    const progressBar = document.querySelector('.progress-bar');
    if (progressBar) {
        progressBar.style.width = `${progress}%`;
    }

    // 更新进度文本
    const progressText = document.querySelector('.progress-text');
    if (progressText) {
        progressText.textContent = `${completedTasks}/${totalTasks} 完成`;
    }

    // 检查是否所有任务都完成
    if (completedTasks === totalTasks) {
        showCompletionMessage();
    }
}

// 显示完成消息
function showCompletionMessage() {
    const message = document.createElement('div');
    message.className = 'completion-message';
    message.innerHTML = `
        <div class="message-content">
            <i class="fas fa-trophy"></i>
            <h3>恭喜！</h3>
            <p>您已完成所有今日任务！</p>
            <button class="btn btn-primary" onclick="this.parentElement.parentElement.remove()">确定</button>
        </div>
    `;
    document.body.appendChild(message);
}

// 创建庆祝效果
function createConfetti(container) {
    const colors = ['#4f46e5', '#7c3aed', '#06b6d4', '#10b981', '#f59e0b'];
    
    for (let i = 0; i < 30; i++) {
        const confetti = document.createElement('div');
        confetti.className = 'confetti';
        confetti.style.backgroundColor = colors[Math.floor(Math.random() * colors.length)];
        confetti.style.left = Math.random() * 100 + '%';
        confetti.style.top = Math.random() * 100 + '%';
        confetti.style.transform = `rotate(${Math.random() * 360}deg)`;
        
        container.appendChild(confetti);
        
        // 添加动画
        const animation = confetti.animate([
            {
                transform: `translate(0, 0) rotate(${Math.random() * 360}deg)`,
                opacity: 1
            },
            {
                transform: `translate(${(Math.random() - 0.5) * 200}px, ${(Math.random() - 0.5) * 200}px) rotate(${Math.random() * 360}deg)`,
                opacity: 0
            }
        ], {
            duration: 1000 + Math.random() * 1000,
            easing: 'cubic-bezier(0.175, 0.885, 0.32, 1.275)',
            fill: 'forwards'
        });
        
        animation.onfinish = function() {
            confetti.remove();
        };
    }
} 