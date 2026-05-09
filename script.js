// --- VARIABLES DE ESTADO Y ELEMENTOS DEL DOM ---
let tasks = JSON.parse(localStorage.getItem('tasks')) || [];
const taskForm = document.getElementById('task-form');
const taskInput = document.getElementById('task-input');
const priorityInput = document.getElementById('priority-input');
const taskList = document.getElementById('task-list');
const searchInput = document.getElementById('search-input');
const filterButtons = document.getElementsByName('btnradio');
let currentFilter = 'all';

// Instancia del Modal de Bootstrap para editar
const editModal = new bootstrap.Modal(document.getElementById('editModal'));

// --- INICIALIZACIÓN ---
document.addEventListener('DOMContentLoaded', () => {
    initTheme();
    renderTasks();
});

// --- LÓGICA PRINCIPAL DE TAREAS ---

// 1. Agregar Tarea
taskForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const text = taskInput.value.trim();
    const priority = priorityInput.value;

    if (text === '') return;

    const newTask = {
        id: Date.now(),
        text: text,
        priority: priority,
        completed: false
    };

    tasks.unshift(newTask); // Agrega al inicio
    saveData();
    taskForm.reset();
    renderTasks();
});

// 2. Guardar en LocalStorage
function saveData() {
    localStorage.setItem('tasks', JSON.stringify(tasks));
    updateDashboard();
}

// 3. Renderizar (Mostrar) Tareas
function renderTasks() {
    taskList.innerHTML = '';
    const searchQuery = searchInput.value.toLowerCase();

    // Filtrado de arreglo
    const filteredTasks = tasks.filter(task => {
        const matchesSearch = task.text.toLowerCase().includes(searchQuery);
        const matchesFilter = 
            currentFilter === 'all' ? true :
            currentFilter === 'completed' ? task.completed :
            !task.completed; // pending

        return matchesSearch && matchesFilter;
    });

    if (filteredTasks.length === 0) {
        taskList.innerHTML = `<div class="text-center text-muted p-4">
            <i class="bi bi-inbox fs-1"></i><p>No hay tareas para mostrar.</p>
        </div>`;
        updateDashboard();
        return;
    }

    filteredTasks.forEach(task => {
        // Colores según prioridad
        const badgeColor = task.priority === 'Alta' ? 'danger' : task.priority === 'Media' ? 'warning text-dark' : 'primary';
        
        const taskEl = document.createElement('div');
        taskEl.className = `card task-item priority-${task.priority} ${task.completed ? 'task-completed' : ''}`;
        taskEl.innerHTML = `
            <div class="card-body d-flex align-items-center justify-content-between p-3">
                <div class="d-flex align-items-center gap-3 overflow-hidden">
                    <input class="form-check-input fs-4 mt-0" type="checkbox" 
                        onchange="toggleTaskStatus(${task.id})" ${task.completed ? 'checked' : ''}>
                    <div class="text-truncate">
                        <span class="badge bg-${badgeColor} mb-1">${task.priority}</span>
                        <h6 class="mb-0 task-text text-wrap">${task.text}</h6>
                    </div>
                </div>
                <div class="d-flex gap-2 ms-3">
                    <button class="btn btn-sm btn-outline-secondary" onclick="openEditModal(${task.id})" ${task.completed ? 'disabled' : ''}>
                        <i class="bi bi-pencil"></i>
                    </button>
                    <button class="btn btn-sm btn-outline-danger" onclick="deleteTask(${task.id})">
                        <i class="bi bi-trash"></i>
                    </button>
                </div>
            </div>
        `;
        taskList.appendChild(taskEl);
    });

    updateDashboard();
}

// 4. Cambiar estado (Completado/Pendiente)
window.toggleTaskStatus = (id) => {
    tasks = tasks.map(task => {
        if (task.id === id) task.completed = !task.completed;
        return task;
    });
    saveData();
    renderTasks();
};

// 5. Eliminar Tarea
window.deleteTask = (id) => {
    if(confirm('¿Estás seguro de eliminar esta tarea?')) {
        tasks = tasks.filter(task => task.id !== id);
        saveData();
        renderTasks();
    }
};

// --- MÓDULOS AVANZADOS ---

// 6. Buscador en tiempo real
searchInput.addEventListener('input', renderTasks);

// 7. Sistema de Filtros (Radios)
filterButtons.forEach(radio => {
    radio.addEventListener('change', (e) => {
        currentFilter = e.target.value;
        renderTasks();
    });
});

// 8. Dashboard de Estadísticas
function updateDashboard() {
    const total = tasks.length;
    const completed = tasks.filter(t => t.completed).length;
    const urgent = tasks.filter(t => t.priority === 'Alta' && !t.completed).length; // Urgentes y pendientes
    
    let progress = 0;
    if (total > 0) {
        progress = Math.round((completed / total) * 100);
    }

    document.getElementById('stat-total').textContent = total;
    document.getElementById('stat-progress').textContent = progress;
    document.getElementById('progress-bar').style.width = `${progress}%`;
    document.getElementById('stat-urgent').textContent = urgent;
}

// 9. Editar Tarea (Lógica del Modal)
window.openEditModal = (id) => {
    const task = tasks.find(t => t.id === id);
    if (!task) return;

    document.getElementById('edit-id').value = task.id;
    document.getElementById('edit-task-input').value = task.text;
    document.getElementById('edit-priority-input').value = task.priority;
    
    editModal.show();
};

document.getElementById('save-edit-btn').addEventListener('click', () => {
    const id = parseInt(document.getElementById('edit-id').value);
    const newText = document.getElementById('edit-task-input').value.trim();
    const newPriority = document.getElementById('edit-priority-input').value;

    if (newText === '') return;

    tasks = tasks.map(task => {
        if (task.id === id) {
            task.text = newText;
            task.priority = newPriority;
        }
        return task;
    });

    saveData();
    renderTasks();
    editModal.hide();
});

// 10. Modo Claro / Oscuro (Persistente)
const themeToggle = document.getElementById('theme-toggle');
const themeIcon = document.getElementById('theme-icon');
const htmlElement = document.documentElement; // Etiqueta <html>

function initTheme() {
    const savedTheme = localStorage.getItem('theme') || 'light';
    setTheme(savedTheme);
}

themeToggle.addEventListener('click', () => {
    const currentTheme = htmlElement.getAttribute('data-bs-theme');
    const newTheme = currentTheme === 'light' ? 'dark' : 'light';
    setTheme(newTheme);
});

function setTheme(theme) {
    htmlElement.setAttribute('data-bs-theme', theme);
    localStorage.setItem('theme', theme);
    
    if (theme === 'dark') {
        themeIcon.classList.replace('bi-moon-fill', 'bi-sun-fill');
        themeIcon.classList.add('text-warning');
    } else {
        themeIcon.classList.replace('bi-sun-fill', 'bi-moon-fill');
        themeIcon.classList.remove('text-warning');
    }
}