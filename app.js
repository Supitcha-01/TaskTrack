// --- Dark Mode Initialization ---
if (localStorage.getItem('tasktrack_theme') === 'dark') {
    document.body.classList.add('dark-mode');
}

function toggleTheme() {
    document.body.classList.toggle('dark-mode');
    if (document.body.classList.contains('dark-mode')) {
        localStorage.setItem('tasktrack_theme', 'dark');
    } else {
        localStorage.setItem('tasktrack_theme', 'light');
    }
}

// --- Authentication System ---
function toggleAuth() {
    const loginSec = document.getElementById('login-section');
    const signupSec = document.getElementById('signup-section');
    if (loginSec.style.display === 'none') {
        loginSec.style.display = 'block';
        signupSec.style.display = 'none';
    } else {
        loginSec.style.display = 'none';
        signupSec.style.display = 'block';
    }
}

function signup() {
    const email = document.getElementById('signup-email').value;
    const password = document.getElementById('signup-password').value;
    if (!email || !password) return alert("Please fill in all fields.");
    
    localStorage.setItem('tasktrack_user_email', email);
    localStorage.setItem('tasktrack_user_password', password);
    alert("Sign up successful! Please sign in.");
    toggleAuth();
}

function login() {
    const email = document.getElementById('login-email').value;
    const password = document.getElementById('login-password').value;
    const savedEmail = localStorage.getItem('tasktrack_user_email');
    const savedPass = localStorage.getItem('tasktrack_user_password');

    if (email === savedEmail && password === savedPass) {
        localStorage.setItem('tasktrack_logged_in', 'true');
        window.location.href = 'dashboard.html';
    } else {
        alert("Invalid email or password.");
    }
}

function logout() {
    localStorage.removeItem('tasktrack_logged_in');
    window.location.href = 'index.html';
}

function checkAuth() {
    if (localStorage.getItem('tasktrack_logged_in') !== 'true') {
        window.location.href = 'index.html';
    }
}

function loadAccountInfo() {
    const email = localStorage.getItem('tasktrack_user_email');
    if (document.getElementById('user-email-display')) {
        document.getElementById('user-email-display').innerText = email || 'No data found';
    }
}

// --- Task Management System ---
let tasks = JSON.parse(localStorage.getItem('tasktrack_tasks')) || [];
let editingId = null; // ตัวแปรสำหรับเช็คว่ากำลังแก้ไขงานไหนอยู่

function addOrUpdateTask() {
    const name = document.getElementById('task-name').value;
    const desc = document.getElementById('task-desc').value;
    const date = document.getElementById('task-date').value;
    const time = document.getElementById('task-time').value;
    const category = document.getElementById('task-category').value;

    if (!name) return alert("Please enter a task name.");

    if (editingId) {
        // Update existing task
        tasks = tasks.map(t => {
            if (t.id === editingId) {
                return { ...t, name, desc, dueDate: date, dueTime: time, category };
            }
            return t;
        });
        editingId = null;
        document.getElementById('save-btn').innerText = "Add Task";
    } else {
        // Add new task
        const newTask = {
            id: Date.now(),
            name: name,
            desc: desc,
            dueDate: date,
            dueTime: time,
            category: category,
            completed: false // เพิ่มสถานะการทำเสร็จ
        };
        tasks.push(newTask);
    }

    saveTasks();
    renderTasks();
    
    // Clear inputs
    document.getElementById('task-name').value = '';
    document.getElementById('task-desc').value = '';
    document.getElementById('task-date').value = '';
    document.getElementById('task-time').value = '';
    document.getElementById('task-category').value = 'Work';
}

function editTask(id) {
    const task = tasks.find(t => t.id === id);
    if (!task) return;
    
    // ดึงข้อมูลเก่ามาใส่ในช่องกรอก
    document.getElementById('task-name').value = task.name;
    document.getElementById('task-desc').value = task.desc || '';
    document.getElementById('task-date').value = task.dueDate || '';
    document.getElementById('task-time').value = task.dueTime || '';
    document.getElementById('task-category').value = task.category || 'Work';
    
    editingId = id;
    document.getElementById('save-btn').innerText = "Update Task";
    window.scrollTo(0, 0); // เลื่อนจอขึ้นบนสุด
}

function toggleComplete(id) {
    tasks = tasks.map(t => {
        if (t.id === id) t.completed = !t.completed;
        return t;
    });
    saveTasks();
    renderTasks();
}

function deleteTask(id) {
    tasks = tasks.filter(task => task.id !== id);
    saveTasks();
    renderTasks();
}

function saveTasks() {
    localStorage.setItem('tasktrack_tasks', JSON.stringify(tasks));
}

function updateProgress() {
    const progressBar = document.getElementById('progress-bar');
    if (!progressBar) return;

    if (tasks.length === 0) {
        progressBar.style.width = '0%';
        progressBar.innerText = '0%';
        return;
    }

    const completedCount = tasks.filter(t => t.completed).length;
    const percent = Math.round((completedCount / tasks.length) * 100);
    
    progressBar.style.width = `${percent}%`;
    progressBar.innerText = `${percent}%`;
}

function renderTasks() {
    const list = document.getElementById('task-list');
    if (!list) return; 
    list.innerHTML = '';
    
    updateProgress(); // อัปเดตแถบความคืบหน้าทุกครั้งที่ render

    const now = new Date();

    tasks.forEach(task => {
        const li = document.createElement('li');
        let isOverdue = false;
        let displayDateTime = 'No due date';

        if (task.dueDate) {
            const timeString = task.dueTime ? task.dueTime : '23:59:59';
            const dateTimeToCompare = new Date(`${task.dueDate}T${timeString}`);
            
            if (dateTimeToCompare < now) {
                isOverdue = true;
            }

            displayDateTime = task.dueDate;
            if (task.dueTime) {
                displayDateTime += ` at ${task.dueTime}`;
            }
        }

        // เช็คว่าเสร็จหรือยัง ถ้าเสร็จแล้วจะไม่โชว์ว่า Overdue แม้เวลาจะเลยก็ตาม
        if (task.completed) {
            li.classList.add('completed');
        } else if (isOverdue) {
            li.classList.add('overdue');
        }

        const catIcon = task.category === 'Work' ? '💼' : task.category === 'Study' ? '📚' : '🏠';

        li.innerHTML = `
            <div class="task-content">
                <span class="tag tag-${task.category}">${catIcon} ${task.category}</span>
                <h4>${task.name}</h4>
                ${task.desc ? `<div class="task-desc-text">${task.desc}</div>` : ''}
                <small class="due-date">Due: ${displayDateTime}</small>
                ${(isOverdue && !task.completed) ? '<small style="color:#e74c3c;"> (Overdue!)</small>' : ''}
            </div>
            <div class="action-btns">
                <button class="btn-complete" onclick="toggleComplete(${task.id})">${task.completed ? 'Undo' : 'Done'}</button>
                <button class="btn-edit" onclick="editTask(${task.id})">Edit</button>
                <button class="btn-danger" onclick="deleteTask(${task.id})">Delete</button>
            </div>
        `;
        list.appendChild(li);
    });
}