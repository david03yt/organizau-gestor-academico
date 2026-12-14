const STORAGE_KEY = "organizau_tasks_v1";

const elements = {
  form: document.getElementById("taskForm"),
  title: document.getElementById("taskTitle"),
  course: document.getElementById("taskCourse"),
  date: document.getElementById("taskDate"),
  priority: document.getElementById("taskPriority"),
  list: document.getElementById("taskList"),
  emptyState: document.getElementById("emptyState"),
  pendingCount: document.getElementById("pendingCount"),
  message: document.getElementById("formMessage"),
  filters: document.querySelectorAll(".filter")
};

let tasks = loadTasks();
let currentFilter = "all";

// Persistencia
function loadTasks() {
  try {
    const savedTasks = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
    return Array.isArray(savedTasks) ? savedTasks : [];
  } catch {
    return [];
  }
}

function saveTasks() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
}

// Consulta y presentación
function getVisibleTasks() {
  return tasks.filter(task => {
    if (currentFilter === "pending") return !task.done;
    if (currentFilter === "done") return task.done;
    return true;
  });
}

function createTaskElement(task) {
  const item = document.createElement("article");
  item.className = `task ${task.done ? "completed" : ""}`;

  const checkbox = createCheckbox(task);
  const information = createTaskInformation(task);
  const priority = createPriorityLabel(task.priority);
  const deleteButton = createDeleteButton(task);

  item.append(checkbox, information, priority, deleteButton);
  return item;
}

function createCheckbox(task) {
  const checkbox = document.createElement("input");
  checkbox.type = "checkbox";
  checkbox.className = "task-check";
  checkbox.checked = task.done;
  checkbox.setAttribute("aria-label", `Marcar ${task.title} como completada`);
  checkbox.addEventListener("change", () => toggleTask(task.id));
  return checkbox;
}

function createTaskInformation(task) {
  const information = document.createElement("div");
  information.className = "task-info";

  const title = document.createElement("div");
  title.className = "task-title";
  title.textContent = task.title;

  const metadata = document.createElement("div");
  metadata.className = "task-meta";
  metadata.textContent = `${task.course || "Sin asignatura"} · Fecha límite: ${formatDate(task.date)}`;

  information.append(title, metadata);
  return information;
}

function createPriorityLabel(priorityValue) {
  const label = document.createElement("span");
  label.className = `priority ${priorityValue}`;
  label.textContent = priorityValue;
  return label;
}

function createDeleteButton(task) {
  const button = document.createElement("button");
  button.className = "delete";
  button.textContent = "×";
  button.setAttribute("aria-label", `Eliminar ${task.title}`);
  button.addEventListener("click", () => deleteTask(task.id));
  return button;
}

function formatDate(value) {
  if (!value) return "Sin fecha";
  const [year, month, day] = value.split("-");
  return `${day}/${month}/${year}`;
}

function renderTasks() {
  elements.list.innerHTML = "";
  const visibleTasks = getVisibleTasks();

  elements.pendingCount.textContent = tasks.filter(task => !task.done).length;
  elements.emptyState.classList.toggle("hidden", visibleTasks.length > 0);

  visibleTasks.forEach(task => {
    elements.list.appendChild(createTaskElement(task));
  });
}

// Operaciones sobre las tareas
function toggleTask(id) {
  tasks = tasks.map(task =>
    task.id === id ? { ...task, done: !task.done } : task
  );
  saveTasks();
  renderTasks();
}

function deleteTask(id) {
  tasks = tasks.filter(task => task.id !== id);
  saveTasks();
  renderTasks();
}

function addTask(event) {
  event.preventDefault();
  const title = elements.title.value.trim();

  if (!title) {
    elements.message.textContent = "Escribe el nombre de la actividad.";
    return;
  }

  const newTask = {
    id: (crypto.randomUUID ? crypto.randomUUID() : String(Date.now())),
    title,
    course: elements.course.value.trim(),
    date: elements.date.value,
    priority: elements.priority.value,
    done: false
  };

  tasks.unshift(newTask);
  saveTasks();
  renderTasks();
  elements.form.reset();
  elements.message.textContent = "La tarea se guardó correctamente.";
  elements.title.focus();
}

// Eventos de la interfaz
function setActiveFilter(selectedButton) {
  currentFilter = selectedButton.dataset.filter;
  elements.filters.forEach(button => {
    button.classList.toggle("active", button === selectedButton);
  });
  renderTasks();
}

function bindEvents() {
  elements.form.addEventListener("submit", addTask);
  elements.filters.forEach(button => {
    button.addEventListener("click", () => setActiveFilter(button));
  });
}

bindEvents();
renderTasks();
