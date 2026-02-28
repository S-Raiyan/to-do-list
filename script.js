document.addEventListener("DOMContentLoaded", () => {

  const taskInput = document.getElementById("taskInput");
  const addBtn = document.getElementById("addBtn");
  const taskList = document.getElementById("taskList");

  // SAFETY CHECK (CORRECT)
if (!taskInput || !addBtn || !taskList) {
  console.error("HTML element missing. Check IDs.");
  return;
}

  addBtn.addEventListener("click", addTask);
  loadTasks();

  function addTask() {
    const text = taskInput.value.trim();
    if (!text) return;

    const task = { text, completed: false };
    saveTask(task);
    createTask(task);

    taskInput.value = "";
  }

  function createTask(task) {
    const li = document.createElement("li");
    li.className = "task";
    li.draggable = true;

    const span = document.createElement("span");
    span.textContent = task.text;
    span.onclick = () => {
      li.classList.toggle("completed");
      updateTasks();
    };

    const delBtn = document.createElement("button");
    delBtn.textContent = "✖";
    delBtn.onclick = () => {
      li.remove();
      deleteTask(task.text);
    };

    // Swipe delete (mobile)
    let startX = 0;
    li.addEventListener("touchstart", e => startX = e.touches[0].clientX);
    li.addEventListener("touchend", e => {
      if (startX - e.changedTouches[0].clientX > 80) {
        li.remove();
        deleteTask(task.text);
      }
    });

    // Drag
    li.addEventListener("dragstart", () => li.classList.add("dragging"));
    li.addEventListener("dragend", () => {
      li.classList.remove("dragging");
      updateTasks();
    });

    if (task.completed) li.classList.add("completed");

    li.append(span, delBtn);
    taskList.appendChild(li);
  }

  taskList.addEventListener("dragover", e => {
    e.preventDefault();
    const dragging = document.querySelector(".dragging");
    const after = getAfter(taskList, e.clientY);
    after ? taskList.insertBefore(dragging, after) : taskList.appendChild(dragging);
  });

  function getAfter(container, y) {
    return [...container.querySelectorAll("li:not(.dragging)")]
      .reduce((c, el) => {
        const box = el.getBoundingClientRect();
        const offset = y - box.top - box.height / 2;
        return offset < 0 && offset > c.offset ? { offset, el } : c;
      }, { offset: -Infinity }).el;
  }

  function saveTask(task) {
    const tasks = getTasks();
    tasks.push(task);
    localStorage.setItem("tasks", JSON.stringify(tasks));
  }

  function loadTasks() {
    getTasks().forEach(createTask);
  }

  function getTasks() {
    return JSON.parse(localStorage.getItem("tasks")) || [];
  }

  function updateTasks() {
    const tasks = [...taskList.children].map(li => ({
      text: li.querySelector("span").textContent,
      completed: li.classList.contains("completed")
    }));
    localStorage.setItem("tasks", JSON.stringify(tasks));
  }

  function deleteTask(text) {
    const tasks = getTasks().filter(t => t.text !== text);
    localStorage.setItem("tasks", JSON.stringify(tasks));
  }

});