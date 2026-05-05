const STORAGE_KEY = "may-task-dashboard:2026-05";
const STATUSES = ["todo", "in-progress", "done"];
const STATUS_LABELS = { todo: "未着手", "in-progress": "進行中", done: "完了" };
const PRIORITY_LABELS = { high: "高", medium: "中", low: "低" };

const seedTasks = [
  { id: "s1", title: "GW明けタスク棚卸し", due: "2026-05-07", priority: "high", status: "todo" },
  { id: "s2", title: "Q2レビュー資料作成", due: "2026-05-15", priority: "high", status: "in-progress" },
  { id: "s3", title: "1on1スケジュール調整", due: "2026-05-12", priority: "medium", status: "todo" },
  { id: "s4", title: "デプロイパイプライン改善", due: "2026-05-22", priority: "medium", status: "in-progress" },
  { id: "s5", title: "週次レポート提出", due: "2026-05-02", priority: "low", status: "done" }
];

function loadTasks() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw);
  } catch (_) {}
  return [...seedTasks];
}

function saveTasks(tasks) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
  } catch (_) {}
}

let tasks = loadTasks();

const form = document.getElementById("task-form");
const titleInput = document.getElementById("task-title");
const dueInput = document.getElementById("task-due");
const priorityInput = document.getElementById("task-priority");

dueInput.value = "2026-05-05";

form.addEventListener("submit", (e) => {
  e.preventDefault();
  const title = titleInput.value.trim();
  if (!title) return;
  tasks.push({
    id: `t${Date.now()}`,
    title,
    due: dueInput.value,
    priority: priorityInput.value,
    status: "todo"
  });
  saveTasks(tasks);
  titleInput.value = "";
  render();
});

function isOverdue(task) {
  if (task.status === "done") return false;
  return task.due < "2026-05-05";
}

function render() {
  STATUSES.forEach((status) => {
    const list = document.getElementById(`list-${status}`);
    list.innerHTML = "";
    const items = tasks.filter((t) => t.status === status);
    if (items.length === 0) {
      const li = document.createElement("li");
      li.className = "empty";
      li.textContent = "タスクはありません";
      list.appendChild(li);
      return;
    }
    items
      .slice()
      .sort((a, b) => a.due.localeCompare(b.due))
      .forEach((task) => list.appendChild(renderTask(task)));
  });

  document.getElementById("stat-total").textContent = tasks.length;
  document.getElementById("stat-in-progress").textContent = tasks.filter(
    (t) => t.status === "in-progress"
  ).length;
  document.getElementById("stat-done").textContent = tasks.filter(
    (t) => t.status === "done"
  ).length;
  document.getElementById("stat-overdue").textContent = tasks.filter(isOverdue).length;
}

function renderTask(task) {
  const li = document.createElement("li");
  li.className = "task-card";

  const title = document.createElement("div");
  title.className = "task-title";
  title.textContent = task.title;
  li.appendChild(title);

  const meta = document.createElement("div");
  meta.className = "meta";

  const due = document.createElement("span");
  due.textContent = `期限 ${formatDate(task.due)}`;
  meta.appendChild(due);

  const priority = document.createElement("span");
  priority.className = `badge ${task.priority}`;
  priority.textContent = `優先度 ${PRIORITY_LABELS[task.priority]}`;
  meta.appendChild(priority);

  if (isOverdue(task)) {
    const overdue = document.createElement("span");
    overdue.className = "badge overdue";
    overdue.textContent = "期限超過";
    meta.appendChild(overdue);
  }

  li.appendChild(meta);

  const actions = document.createElement("div");
  actions.className = "actions";

  const currentIdx = STATUSES.indexOf(task.status);
  if (currentIdx > 0) {
    const prev = document.createElement("button");
    prev.textContent = `← ${STATUS_LABELS[STATUSES[currentIdx - 1]]}`;
    prev.addEventListener("click", () => moveTask(task.id, STATUSES[currentIdx - 1]));
    actions.appendChild(prev);
  }
  if (currentIdx < STATUSES.length - 1) {
    const next = document.createElement("button");
    next.textContent = `${STATUS_LABELS[STATUSES[currentIdx + 1]]} →`;
    next.addEventListener("click", () => moveTask(task.id, STATUSES[currentIdx + 1]));
    actions.appendChild(next);
  }

  const del = document.createElement("button");
  del.className = "delete";
  del.textContent = "削除";
  del.addEventListener("click", () => deleteTask(task.id));
  actions.appendChild(del);

  li.appendChild(actions);
  return li;
}

function moveTask(id, status) {
  tasks = tasks.map((t) => (t.id === id ? { ...t, status } : t));
  saveTasks(tasks);
  render();
}

function deleteTask(id) {
  tasks = tasks.filter((t) => t.id !== id);
  saveTasks(tasks);
  render();
}

function formatDate(iso) {
  const [, m, d] = iso.split("-");
  return `${Number(m)}/${Number(d)}`;
}

render();
