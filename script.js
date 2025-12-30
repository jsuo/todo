class TodoApp {
    constructor() {
        this.tasks = this.loadTasks();
        this.currentFilter = 'all';
        this.editingTaskId = null;
        this.init();
    }

    init() {
        this.taskInput = document.getElementById('taskInput');
        this.prioritySelect = document.getElementById('prioritySelect');
        this.dueDateInput = document.getElementById('dueDateInput');
        this.addTaskBtn = document.getElementById('addTaskBtn');
        this.taskList = document.getElementById('taskList');
        this.filterBtns = document.querySelectorAll('.filter-btn');

        this.addTaskBtn.addEventListener('click', () => this.addTask());
        this.taskInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') this.addTask();
        });

        this.filterBtns.forEach(btn => {
            btn.addEventListener('click', (e) => {
                this.currentFilter = e.target.dataset.filter;
                this.updateFilterButtons();
                this.render();
            });
        });

        this.render();
    }

    addTask() {
        const text = this.taskInput.value.trim();
        if (!text) return;

        if (this.editingTaskId) {
            this.updateTask(this.editingTaskId, text);
            this.editingTaskId = null;
            this.addTaskBtn.textContent = '追加';
        } else {
            const task = {
                id: Date.now(),
                text: text,
                completed: false,
                priority: this.prioritySelect.value,
                dueDate: this.dueDateInput.value || null,
                createdAt: new Date().toISOString()
            };
            this.tasks.push(task);
        }

        this.saveTasks();
        this.taskInput.value = '';
        this.dueDateInput.value = '';
        this.prioritySelect.value = 'medium';
        this.render();
    }

    updateTask(taskId, newText) {
        const task = this.tasks.find(t => t.id === taskId);
        if (task) {
            task.text = newText;
            task.priority = this.prioritySelect.value;
            task.dueDate = this.dueDateInput.value || null;
            this.saveTasks();
        }
    }

    deleteTask(taskId) {
        if (confirm('このタスクを削除しますか？')) {
            this.tasks = this.tasks.filter(task => task.id !== taskId);
            this.saveTasks();
            this.render();
        }
    }

    toggleTask(taskId) {
        const task = this.tasks.find(t => t.id === taskId);
        if (task) {
            task.completed = !task.completed;
            this.saveTasks();
            this.render();
        }
    }

    editTask(taskId) {
        const task = this.tasks.find(t => t.id === taskId);
        if (task) {
            this.taskInput.value = task.text;
            this.prioritySelect.value = task.priority;
            this.dueDateInput.value = task.dueDate || '';
            this.editingTaskId = taskId;
            this.addTaskBtn.textContent = '更新';
            this.taskInput.focus();
        }
    }

    getFilteredTasks() {
        switch (this.currentFilter) {
            case 'active':
                return this.tasks.filter(task => !task.completed);
            case 'completed':
                return this.tasks.filter(task => task.completed);
            default:
                return this.tasks;
        }
    }

    updateFilterButtons() {
        this.filterBtns.forEach(btn => {
            if (btn.dataset.filter === this.currentFilter) {
                btn.classList.add('active');
            } else {
                btn.classList.remove('active');
            }
        });
    }

    isOverdue(dueDate) {
        if (!dueDate) return false;
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const due = new Date(dueDate);
        return due < today;
    }

    formatDate(dateString) {
        if (!dateString) return '';
        const date = new Date(dateString);
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const day = String(date.getDate()).padStart(2, '0');
        return `${year}/${month}/${day}`;
    }

    render() {
        const filteredTasks = this.getFilteredTasks();

        if (filteredTasks.length === 0) {
            this.taskList.innerHTML = `
                <div class="empty-state">
                    <p>タスクがありません</p>
                </div>
            `;
            return;
        }

        const sortedTasks = [...filteredTasks].sort((a, b) => {
            const priorityOrder = { high: 0, medium: 1, low: 2 };
            if (priorityOrder[a.priority] !== priorityOrder[b.priority]) {
                return priorityOrder[a.priority] - priorityOrder[b.priority];
            }
            if (a.dueDate && b.dueDate) {
                return new Date(a.dueDate) - new Date(b.dueDate);
            }
            if (a.dueDate) return -1;
            if (b.dueDate) return 1;
            return b.id - a.id;
        });

        this.taskList.innerHTML = sortedTasks.map(task => {
            const overdue = this.isOverdue(task.dueDate) && !task.completed;
            return `
                <div class="task-item priority-${task.priority} ${task.completed ? 'completed' : ''}">
                    <input
                        type="checkbox"
                        class="task-checkbox"
                        ${task.completed ? 'checked' : ''}
                        onchange="app.toggleTask(${task.id})"
                    >
                    <div class="task-content">
                        <div class="task-text">${this.escapeHtml(task.text)}</div>
                        <div class="task-meta">
                            <span class="priority-badge ${task.priority}">
                                ${task.priority === 'high' ? '高' : task.priority === 'medium' ? '中' : '低'}
                            </span>
                            ${task.dueDate ? `
                                <span class="due-date ${overdue ? 'overdue' : ''}">
                                    📅 ${this.formatDate(task.dueDate)}
                                    ${overdue ? ' (期限切れ)' : ''}
                                </span>
                            ` : ''}
                        </div>
                    </div>
                    <div class="task-actions">
                        <button class="task-btn edit-btn" onclick="app.editTask(${task.id})">編集</button>
                        <button class="task-btn delete-btn" onclick="app.deleteTask(${task.id})">削除</button>
                    </div>
                </div>
            `;
        }).join('');
    }

    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }

    saveTasks() {
        localStorage.setItem('todoTasks', JSON.stringify(this.tasks));
    }

    loadTasks() {
        const tasks = localStorage.getItem('todoTasks');
        return tasks ? JSON.parse(tasks) : [];
    }
}

const app = new TodoApp();
