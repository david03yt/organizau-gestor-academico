const STORAGE_KEY = "organizau_tasks_v1";
const form = document.getElementById("taskForm");
const titleInput = document.getElementById("taskTitle");
const courseInput = document.getElementById("taskCourse");
const dateInput = document.getElementById("taskDate");
const priorityInput = document.getElementById("taskPriority");
const taskList = document.getElementById("taskList");
const emptyState = document.getElementById("emptyState");
const pendingCount = document.getElementById("pendingCount");
const formMessage = document.getElementById("formMessage");
let tasks = loadTasks();
let currentFilter = "all";

function loadTasks() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
    return Array.isArray(saved) ? saved : [];
  } catch {
    return [];
  }
}
function saveTasks() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
}
function renderTasks() {
  taskList.innerHTML = "";
  const visible = tasks.filter(task => currentFilter === "all" ||
    (currentFilter === "pending" && !task.done) ||
    (currentFilter === "done" && task.done));
  pendingCount.textContent = tasks.filter(task => !task.done).length;
  emptyState.classList.toggle("hidden", visible.length > 0);
  visible.forEach(task => {
    const item = document.createElement("article");
    item.className = `task ${task.done ? "completed" : ""}`;
    const check = document.createElement("input");
    check.type = "checkbox"; check.className = "task-check"; check.checked = task.done;
    check.setAttribute("aria-label", `Marcar ${task.title} como completada`);
    check.addEventListener("change", () => toggleTask(task.id));
    const info = document.createElement("div"); info.className = "task-info";
    const name = document.createElement("div"); name.className = "task-title"; name.textContent = task.title;
    const meta = document.createElement("div"); meta.className = "task-meta";
    meta.textContent = `${task.course || "Sin asignatura"} · Fecha límite: ${formatDate(task.date)}`;
    const priority = document.createElement("span"); priority.className = `priority ${task.priority}`; priority.textContent = task.priority;
    const remove = document.createElement("button"); remove.className = "delete"; remove.textContent = "×";
    remove.setAttribute("aria-label", `Eliminar ${task.title}`);
    remove.addEventListener("click", () => deleteTask(task.id));
    info.append(name, meta); item.append(check, info, priority, remove); taskList.append(item);
  });
}
function formatDate(value) {
  if (!value) return "Sin fecha";
  const [year, month, day] = value.split("-");
  return `${day}/${month}/${year}`;
}
function toggleTask(id) {
  tasks = tasks.map(task => task.id === id ? {...task, done: !task.done} : task);
  saveTasks(); renderTasks();
}
function deleteTask(id) {
  tasks = tasks.filter(task => task.id !== id);
  saveTasks(); renderTasks();
}
form.addEventListener("submit", event => {
  event.preventDefault();
  const title = titleInput.value.trim();
  if (!title) { formMessage.textContent = "Escribe el nombre de la actividad."; return; }
  tasks.unshift({id: (crypto.randomUUID ? crypto.randomUUID() : String(Date.now())),
    title, course: courseInput.value.trim(), date: dateInput.value,
    priority: priorityInput.value, done: false});
  saveTasks(); renderTasks(); form.reset();
  formMessage.textContent = "La tarea se guardó correctamente.";
  titleInput.focus();
});
document.querySelectorAll(".filter").forEach(button => {
  button.addEventListener("click", () => {
    currentFilter = button.dataset.filter;
    document.querySelectorAll(".filter").forEach(b => b.classList.toggle("active", b === button));
    renderTasks();
  });
});
renderTasks();
