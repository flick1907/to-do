let tasks = JSON.parse(localStorage.getItem("tasks")) || [];
let currentFilter = "all";
let dragIndex = null;

const titleInput = document.getElementById("title");
const dateInput = document.getElementById("date");
const prioritySelect = document.getElementById("priority");
const taskList = document.getElementById("taskList");
const addBtn = document.getElementById("addBtn");
const filterBtns = document.querySelectorAll(".filters button");

function sortByPriority() {
  tasks.sort((a, b) => a.priority - b.priority);
}

function save() {
  localStorage.setItem("tasks", JSON.stringify(tasks));
}

function render() {
  taskList.innerHTML = "";
  const today = new Date().toISOString().split("T")[0];

  let filtered = tasks;
  if (currentFilter === "pending") filtered = tasks.filter(t => !t.done);
  if (currentFilter === "done") filtered = tasks.filter(t => t.done);

  filtered.forEach((task, i) => {
    const realIndex = tasks.indexOf(task);
    const div = document.createElement("div");
    div.className = "task";
    div.draggable = true;

    if (task.done) div.classList.add("done");
    if (!task.done && task.date && task.date < today) div.classList.add("overdue");

    div.innerHTML = `
      <div class="task-info">
        <h4>${task.title}</h4>
        <span>${task.date || "No deadline"} · ${pText(task.priority)}</span>
      </div>
      <div class="actions">
        <button onclick="toggle(${realIndex})">✔</button>
        <button onclick="editTask(${realIndex})">✏</button>
        <button onclick="removeTask(${realIndex})">🗑</button>
      </div>
    `;

    div.addEventListener("dragstart", () => dragIndex = realIndex);
    div.addEventListener("dragover", e => e.preventDefault());
    div.addEventListener("drop", () => dropTask(realIndex));

    taskList.appendChild(div);
  });
}

function pText(p) {
  if (p == 1) return "High";
  if (p == 2) return "Medium";
  return "Low";
}

addBtn.onclick = () => {
  if (!titleInput.value) return;

  tasks.push({
    title: titleInput.value,
    date: dateInput.value,
    priority: Number(prioritySelect.value),
    done: false
  });

  sortByPriority();
  save();
  render();

  titleInput.value = "";
  dateInput.value = "";
};

function toggle(i) {
  tasks[i].done = !tasks[i].done;
  save();
  render();
}

function removeTask(i) {
  tasks.splice(i, 1);
  save();
  render();
}

function editTask(i) {
  const newTitle = prompt("Edit task", tasks[i].title);
  if (newTitle) {
    tasks[i].title = newTitle;
    save();
    render();
  }
}

function dropTask(i) {
  const dragged = tasks.splice(dragIndex, 1)[0];
  tasks.splice(i, 0, dragged);
  save();
  render();
}

filterBtns.forEach(btn => {
  btn.onclick = () => {
    filterBtns.forEach(b => b.classList.remove("active"));
    btn.classList.add("active");
    currentFilter = btn.dataset.filter;
    render();
  };
});

sortByPriority();
render();
