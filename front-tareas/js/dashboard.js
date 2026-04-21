const API = 'http://localhost:3000/api';

const STATUS_LABELS = { pending: 'Pendiente', 'in-progress': 'En progreso', done: 'Completada' };
const STATUS_COLORS = {
  pending: 'bg-yellow-500/20 text-yellow-400 border border-yellow-500/30',
  'in-progress': 'bg-blue-500/20 text-blue-400 border border-blue-500/30',
  done: 'bg-green-500/20 text-green-400 border border-green-500/30'
};

let taskToDelete = null;

function authHeaders() {
  const token = localStorage.getItem('token');
  return {
    'Content-Type': 'application/json',
    ...(token ? { 'Authorization': `Bearer ${token}` } : {})
  };
}

function handleUnauth() {
  localStorage.removeItem('token');
  window.location.href = 'login.html';
}

function showError(msg) {
  const el = document.getElementById('error-msg');
  el.textContent = msg;
  el.classList.remove('hidden');
}

function hideError() {
  document.getElementById('error-msg').classList.add('hidden');
}

function openDeleteModal(taskId) {
  taskToDelete = taskId;
  document.getElementById('delete-modal').classList.remove('hidden');
  document.body.style.overflow = 'hidden';
}

function closeDeleteModal() {
  taskToDelete = null;
  document.getElementById('delete-modal').classList.add('hidden');
  document.body.style.overflow = '';
}

async function confirmDelete() {
  if (!taskToDelete) return;

  const btn = document.getElementById('confirm-delete-btn');
  btn.disabled = true;
  btn.textContent = 'Eliminando...';

  try {
    const res = await fetch(`${API}/tasks/${taskToDelete}`, {
      method: 'DELETE',
      headers: authHeaders()
    });

    if (res.status === 401) { handleUnauth(); return; }

    if (res.ok) {
      closeDeleteModal();
      await loadTasks();
    } else {
      const data = await res.json();
      showError(data.error || 'Error al eliminar la tarea');
      closeDeleteModal();
    }
  } catch {
    showError('Error de conexión');
    closeDeleteModal();
  } finally {
    btn.disabled = false;
    btn.textContent = 'Eliminar';
  }
}

async function updateTaskStatus(taskId, newStatus) {
  try {
    const res = await fetch(`${API}/tasks/${taskId}`, {
      method: 'PUT',
      headers: authHeaders(),
      body: JSON.stringify({ status: newStatus })
    });

    if (res.status === 401) { handleUnauth(); return; }

    if (res.ok) {
      await loadTasks();
    } else {
      const data = await res.json();
      showError(data.error || 'Error al actualizar la tarea');
    }
  } catch {
    showError('Error de conexión');
  }
}

function renderTasks(tasks) {
  const container = document.getElementById('task-list');
  if (!tasks.length) {
    container.innerHTML = `
      <div class="flex flex-col items-center py-12 text-slate-400">
        <svg class="w-10 h-10 mb-3 opacity-40" fill="none" stroke="currentColor" stroke-width="1.5" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
        </svg>
        <p class="text-sm">No tienes tareas aún. ¡Crea una arriba!</p>
      </div>`;
    return;
  }
  container.innerHTML = tasks.map(t => {
    const date = t.createdAt ? new Date(t.createdAt).toLocaleDateString('es-ES') : '';
    return `
    <div class="border border-slate-700/50 rounded-xl p-4 mb-3 hover:bg-slate-700/20 transition">
      <div class="flex items-start justify-between gap-3">
        <div class="flex-1 min-w-0">
          <p class="font-medium text-white">${escapeHtml(t.title)}</p>
          ${t.description ? `<p class="text-sm text-slate-400 mt-1">${escapeHtml(t.description)}</p>` : ''}
          ${date ? `<p class="text-xs text-slate-500 mt-2">${date}</p>` : ''}
        </div>
        <div class="flex items-center gap-2">
          <select onchange="updateTaskStatus('${t.id}', this.value)"
            class="text-xs font-medium px-2.5 py-1 rounded-full ${STATUS_COLORS[t.status] || 'bg-slate-700 text-slate-400'} border-0 focus:outline-none focus:ring-2 focus:ring-indigo-500 cursor-pointer">
            <option value="pending" ${t.status === 'pending' ? 'selected' : ''}>Pendiente</option>
            <option value="in-progress" ${t.status === 'in-progress' ? 'selected' : ''}>En progreso</option>
            <option value="done" ${t.status === 'done' ? 'selected' : ''}>Completada</option>
          </select>
          <button onclick="openDeleteModal('${t.id}')"
            class="text-slate-400 hover:text-red-400 transition p-1.5 rounded-lg hover:bg-red-500/10"
            title="Eliminar tarea">
            <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
            </svg>
          </button>
        </div>
      </div>
    </div>`;
  }).join('');
}

function renderReport(data) {
  const container = document.getElementById('report-content');
  if (!data.length) {
    container.innerHTML = '<p class="text-slate-400 text-sm text-center py-8">No hay tareas en el sistema.</p>';
    return;
  }
  container.innerHTML = `
    <div class="overflow-x-auto">
      <table class="w-full text-sm text-left">
        <thead>
          <tr class="border-b border-slate-700/50 text-slate-400 uppercase text-xs">
            <th class="pb-3 pr-4">Usuario</th>
            <th class="pb-3 pr-4">Tarea</th>
            <th class="pb-3 pr-4">Descripción</th>
            <th class="pb-3">Estado</th>
          </tr>
        </thead>
        <tbody>
          ${data.map(row => row.tasks.map((task, i) => `
            <tr class="border-b border-slate-700/30 hover:bg-slate-700/30 transition">
              <td class="py-3 pr-4 font-medium text-white">${i === 0 ? escapeHtml(row.user.name || 'Desconocido') : ''}</td>
              <td class="py-3 pr-4 text-slate-200">${escapeHtml(task.title)}</td>
              <td class="py-3 pr-4 text-slate-400">${escapeHtml(task.description || '')}</td>
              <td class="py-3">
                <span class="text-xs font-medium px-2.5 py-1 rounded-full ${STATUS_COLORS[task.status] || 'bg-slate-700 text-slate-400'}">
                  ${STATUS_LABELS[task.status] || task.status}
                </span>
              </td>
            </tr>
          `).join('')).join('')}
        </tbody>
      </table>
    </div>
  `;
}

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

async function loadTasks() {
  try {
    const res = await fetch(`${API}/tasks`, { headers: authHeaders() });
    if (res.status === 401) { handleUnauth(); return; }
    const tasks = await res.json();
    renderTasks(tasks);
  } catch {
    showError('Error de conexión al cargar tareas');
  }
}

async function loadReport() {
  const container = document.getElementById('report-content');
  container.innerHTML = '<p class="text-slate-400 text-sm text-center py-8">Cargando reporte...</p>';
  try {
    const res = await fetch(`${API}/reports/tasks-by-user`, { headers: authHeaders() });
    if (res.status === 401) { handleUnauth(); return; }
    const data = await res.json();
    renderReport(data);
  } catch {
    showError('Error de conexión al cargar reporte');
  }
}

function showTab(tab) {
  const isTask = tab === 'tasks';
  document.getElementById('section-tasks').classList.toggle('hidden', !isTask);
  document.getElementById('section-reports').classList.toggle('hidden', isTask);
  document.getElementById('tab-tasks').className = `px-4 py-2 rounded-lg font-medium text-sm transition ${
    isTask
      ? 'bg-linear-to-r from-cyan-700 via-sky-700 to-sky-800 text-white shadow-md'
      : 'bg-slate-700/50 text-slate-300 border border-slate-600/50 hover:bg-slate-700'
  }`;
  document.getElementById('tab-reports').className = `px-4 py-2 rounded-lg font-medium text-sm transition ${
    !isTask
      ? 'bg-linear-to-r from-cyan-700 via-sky-700 to-sky-800 text-white shadow-md'
      : 'bg-slate-700/50 text-slate-300 border border-slate-600/50 hover:bg-slate-700'
  }`;
  if (!isTask) loadReport();
}

// Init
(async () => {
  if (!localStorage.getItem('token')) {
    window.location.href = 'login.html';
    return;
  }

  try {
    const [tasksRes, meRes] = await Promise.all([
      fetch(`${API}/tasks`, { headers: authHeaders() }),
      fetch(`${API}/auth/me`, { headers: authHeaders() })
    ]);

    if (tasksRes.status === 401 || meRes.status === 401) {
      handleUnauth();
      return;
    }

    const tasks = await tasksRes.json();
    renderTasks(tasks);

    const me = await meRes.json();
    setUserName(me.name || 'Usuario');
  } catch {
    handleUnauth();
  }
})();

function setUserName(name) {
  document.getElementById('user-name').textContent = name;
  document.getElementById('user-avatar').textContent = name.charAt(0).toUpperCase();
}

document.getElementById('task-form').addEventListener('submit', async (e) => {
  e.preventDefault();
  hideError();

  const titleError = document.getElementById('task-title-error');
  titleError.classList.add('hidden');
  titleError.textContent = '';

  const btn = document.getElementById('task-submit-btn');
  const title = document.getElementById('task-title').value.trim();
  const description = document.getElementById('task-description').value.trim();
  const status = document.getElementById('task-status').value;

  btn.disabled = true;
  btn.textContent = 'Creando...';

  try {
    const res = await fetch(`${API}/tasks`, {
      method: 'POST',
      headers: authHeaders(),
      body: JSON.stringify({ title, description, status })
    });

    if (res.status === 401) { handleUnauth(); return; }

    const data = await res.json();
    if (res.ok) {
      document.getElementById('task-title').value = '';
      document.getElementById('task-description').value = '';
      document.getElementById('task-status').value = 'pending';
      await loadTasks();
    } else {
      const msg = data.error || 'Error al crear la tarea';
      if (/title|título/i.test(msg)) {
        titleError.textContent = msg;
        titleError.classList.remove('hidden');
      } else {
        showError(msg);
      }
    }
  } catch {
    showError('Error de conexión');
  } finally {
    btn.disabled = false;
    btn.textContent = 'Crear Tarea';
  }
});

document.getElementById('logout-btn').addEventListener('click', async () => {
  try {
    await fetch(`${API}/auth/logout`, {
      method: 'POST',
      headers: authHeaders()
    });
  } finally {
    localStorage.removeItem('token');
    window.location.href = 'login.html';
  }
});

document.getElementById('refresh-report-btn').addEventListener('click', loadReport);
