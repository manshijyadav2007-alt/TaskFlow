
/* ==========================================
   TASKFLOW — APPLICATION LOGIC
   Task Management + LocalStorage
========================================== */


/* 01. DOM ELEMENTS */

const taskForm = document.getElementById("taskForm");

const taskList = document.getElementById("taskList");

const taskTitle = document.getElementById("taskTitle");

const taskDate = document.getElementById("taskDate");

const taskTime = document.getElementById("taskTime");

const taskPriority = document.getElementById("taskPriority");

const taskPerson = document.getElementById("taskPerson");

const taskDescription =
    document.getElementById("taskDescription");

const categoryGrid = document.getElementById("categoryGrid");

const dateStrip = document.getElementById("dateStrip");

const totalCount = document.getElementById("totalCount");

const doneCount = document.getElementById("doneCount");

const pendingCount = document.getElementById("pendingCount");

const emptyState = document.getElementById("emptyState");

const notesInput = document.getElementById("notes");

const notesStatus = document.getElementById("notesStatus");

const todayButton = document.getElementById("todayButton");

const filterButtons = document.querySelectorAll(".filter-button");

const openFormButton = document.getElementById("openFormButton");

const emptyAddButton = document.getElementById("emptyAddButton");

const closePanelButton =
    document.getElementById("closePanelButton");

const createPanel = document.getElementById("createPanel");

const panelOverlay = document.getElementById("panelOverlay");

const resetButton = document.getElementById("resetButton");

const toast = document.getElementById("toast");


/* 02. APPLICATION STATE */

const TASKS_KEY = "taskflow_modern_tasks_v1";

const NOTES_KEY = "taskflow_modern_notes_v1";

let tasks = [];

let selectedCategory = "Idea";

let selectedDate = getLocalDate();

let currentFilter = "all";

let toastTimer;


/* 03. DATE UTILITIES */

function getLocalDate(date = new Date()) {

    const year = date.getFullYear();

    const month = String(
        date.getMonth() + 1
    ).padStart(2, "0");

    const day = String(
        date.getDate()
    ).padStart(2, "0");

    return `${year}-${month}-${day}`;

}


function formatDate(dateString) {

    if (!dateString) {
        return "No date";
    }

    const date = new Date(
        `${dateString}T12:00:00`
    );

    if (Number.isNaN(date.getTime())) {
        return "Invalid date";
    }

    return date.toLocaleDateString("en-IN", {
        day: "numeric",
        month: "short"
    });

}


/* 04. NOTIFICATION */

function showToast(message) {

    toast.textContent = message;

    toast.classList.add("show");

    clearTimeout(toastTimer);

    toastTimer = setTimeout(() => {

        toast.classList.remove("show");

    }, 2600);

}


/* 05. LOCAL STORAGE */

function loadTasks() {

    try {

        const saved = localStorage.getItem(TASKS_KEY);

        if (!saved) {
            return [];
        }

        const parsed = JSON.parse(saved);

        if (!Array.isArray(parsed)) {
            return [];
        }

        return parsed.filter(task => {

            return (
                task &&
                typeof task.id === "string" &&
                typeof task.title === "string" &&
                typeof task.date === "string" &&
                typeof task.time === "string" &&
                typeof task.priority === "string" &&
                ["high", "medium", "low"].includes(task.priority) &&
                typeof task.category === "string" &&
                typeof task.person === "string" &&
                typeof task.description === "string" &&
                typeof task.completed === "boolean"
            );

        });

    } catch (error) {

        console.error("Task loading error:", error);

        return [];

    }

}


function saveTasks() {

    try {

        localStorage.setItem(
            TASKS_KEY,
            JSON.stringify(tasks)
        );

        return true;

    } catch (error) {

        console.error("Task saving error:", error);

        showToast("Unable to save tasks. Check browser storage.");

        return false;

    }

}


function loadNotes() {

    try {

        return localStorage.getItem(NOTES_KEY) || "";

    } catch (error) {

        console.error("Notes loading error:", error);

        return "";

    }

}


function saveNotes() {

    try {

        localStorage.setItem(
            NOTES_KEY,
            notesInput.value
        );

        notesStatus.textContent = "✓ Saved automatically";

    } catch (error) {

        console.error("Notes saving error:", error);

        notesStatus.textContent = "Unable to save notes.";

    }

}


/* 06. CALENDAR */

function renderCalendar() {

    dateStrip.replaceChildren();

    const selected = new Date(
        `${selectedDate}T12:00:00`
    );

    const start = new Date(selected);

    start.setDate(selected.getDate() - 3);


    for (let i = 0; i < 7; i++) {

        const date = new Date(start);

        date.setDate(start.getDate() + i);

        const dateValue = getLocalDate(date);

        const button = document.createElement("button");

        button.type = "button";

        button.className = "date-item";

        button.classList.toggle(
            "active",
            dateValue === selectedDate
        );

        button.setAttribute(
            "aria-pressed",
            String(dateValue === selectedDate)
        );

        const day = document.createElement("span");

        day.className = "date-day";

        day.textContent = date.toLocaleDateString(
            "en",
            { weekday: "short" }
        );

        const number = document.createElement("span");

        number.className = "date-number";

        number.textContent = date.getDate();

        button.append(day, number);

        button.addEventListener("click", () => {

            selectedDate = dateValue;

            renderCalendar();

            renderTasks();

        });

        dateStrip.appendChild(button);

    }

}


/* 07. SELECT TODAY */

todayButton.addEventListener("click", () => {

    selectedDate = getLocalDate();

    renderCalendar();

    renderTasks();

});


/* 08. CATEGORY SELECTION */

categoryGrid.addEventListener("click", event => {

    const button = event.target.closest(
        ".category-button"
    );

    if (!button) {
        return;
    }

    selectedCategory = button.dataset.category;

    document.querySelectorAll(
        ".category-button"
    ).forEach(item => {

        const active = item === button;

        item.classList.toggle("active", active);

        item.setAttribute(
            "aria-pressed",
            String(active)
        );

    });

});


/* 09. FILTER TASKS */

function getFilteredTasks() {

    let result = tasks.filter(task => {

        return task.date === selectedDate;

    });


    if (currentFilter === "pending") {

        result = result.filter(task => !task.completed);

    }

    if (currentFilter === "completed") {

        result = result.filter(task => task.completed);

    }


    return result.sort((a, b) => {

        return (a.time || "99:99").localeCompare(
            b.time || "99:99"
        );

    });

}


/* 10. CREATE TASK CARD */

function createTaskCard(task) {

    const card = document.createElement("article");

    card.className = "task-card";

    card.classList.toggle(
        "completed",
        task.completed
    );

    card.dataset.id = task.id;


    /* COMPLETION BUTTON */

    const checkButton = document.createElement("button");

    checkButton.type = "button";

    checkButton.className = "task-check";

    checkButton.classList.toggle(
        "checked",
        task.completed
    );

    checkButton.dataset.action = "toggle";

    checkButton.innerHTML = task.completed
        ? '<i class="fa-solid fa-check"></i>'
        : "";

    checkButton.setAttribute(
        "aria-label",
        task.completed
            ? "Mark task as incomplete"
            : "Complete task"
    );

    checkButton.setAttribute(
        "aria-pressed",
        String(task.completed)
    );


    /* CONTENT */

    const content = document.createElement("div");

    content.className = "task-content";


    const title = document.createElement("span");

    title.className = "task-title";

    title.textContent = task.title;


    const meta = document.createElement("div");

    meta.className = "task-meta";


    /* TIME */

    if (task.time) {

        const time = document.createElement("span");

        const clock = document.createElement("i");

        clock.className = "fa-regular fa-clock";

        time.append(
            clock,
            document.createTextNode(task.time)
        );

        meta.appendChild(time);

    }


    /* CATEGORY */

    const category = document.createElement("span");

    category.className = "task-category";

    category.textContent = task.category;

    meta.appendChild(category);


    /* PRIORITY */

    const priority = document.createElement("span");

    priority.className =
        `task-priority ${task.priority}`;

    priority.textContent =
        task.priority.charAt(0).toUpperCase() +
        task.priority.slice(1);

    meta.appendChild(priority);


    content.append(title, meta);


    /* ACTIONS */

    const actions = document.createElement("div");

    actions.className = "task-actions";


    const deleteButton = document.createElement("button");

    deleteButton.type = "button";

    deleteButton.className =
        "task-action-button delete";

    deleteButton.dataset.action = "delete";

    deleteButton.setAttribute(
        "aria-label",
        `Delete ${task.title}`
    );

    deleteButton.innerHTML =
        '<i class="fa-regular fa-trash-can"></i>';


    actions.appendChild(deleteButton);


    /* FINAL CARD */

    card.append(
        checkButton,
        content,
        actions
    );

    return card;

}


/* 11. RENDER TASKS */

function renderTasks() {

    taskList.replaceChildren();

    const visibleTasks = getFilteredTasks();

    visibleTasks.forEach(task => {

        taskList.appendChild(
            createTaskCard(task)
        );

    });


    /* DAILY COUNTS */

    const dailyTasks = tasks.filter(task =>
        task.date === selectedDate
    );

    const completed = dailyTasks.filter(task =>
        task.completed
    ).length;

    const pending = dailyTasks.filter(task =>
        !task.completed
    ).length;


    totalCount.textContent = dailyTasks.length;

    doneCount.textContent = completed;

    pendingCount.textContent = pending;


    /* EMPTY STATE */

    emptyState.hidden = visibleTasks.length > 0;


    if (visibleTasks.length === 0) {

        const heading = emptyState.querySelector("h3");

        const message = emptyState.querySelector("p");

        if (dailyTasks.length === 0) {

            heading.textContent = "No tasks for this day";

            message.textContent =
                "Add a task and start making progress.";

        } else {

            heading.textContent = "Nothing to show";

            message.textContent =
                "Try another filter to see your tasks.";

        }

    }

}


/* 12. FILTER BUTTONS */

filterButtons.forEach(button => {

    button.addEventListener("click", () => {

        currentFilter = button.dataset.filter;

        filterButtons.forEach(item => {

            const active = item === button;

            item.classList.toggle("active", active);

            item.setAttribute(
                "aria-pressed",
                String(active)
            );

        });

        renderTasks();

    });

});


/* 13. ADD TASK */

taskForm.addEventListener("submit", event => {

    event.preventDefault();


    const title = taskTitle.value.trim();

    if (!title) {

        showToast("Please enter a task name.");

        taskTitle.focus();

        return;

    }


    const newTask = {

        id: crypto.randomUUID
            ? crypto.randomUUID()
            : `${Date.now()}-${Math.random()}`,

        title: title,

        date: taskDate.value,

        time: taskTime.value,

        category: selectedCategory,

        priority: taskPriority.value,

        person: taskPerson.value.trim(),

        description: taskDescription.value.trim(),

        completed: false,

        createdAt: new Date().toISOString()

    };


    tasks.push(newTask);

    saveTasks();


    /* DISPLAY THE NEW TASK DATE */

    selectedDate = newTask.date;

    currentFilter = "all";


    filterButtons.forEach(button => {

        const active = button.dataset.filter === "all";

        button.classList.toggle("active", active);

        button.setAttribute(
            "aria-pressed",
            String(active)
        );

    });


    renderCalendar();

    renderTasks();

    resetTaskForm();

    closeCreatePanel();

    showToast("Your task has been created!");

});


/* 14. RESET FORM */

function resetTaskForm() {

    taskForm.reset();

    selectedCategory = "Idea";

    document.querySelectorAll(
        ".category-button"
    ).forEach(button => {

        const active = button.dataset.category === "Idea";

        button.classList.toggle("active", active);

        button.setAttribute(
            "aria-pressed",
            String(active)
        );

    });

    taskDate.value = selectedDate;

    taskPriority.value = "medium";

}


resetButton.addEventListener("click", () => {

    resetTaskForm();

    showToast("Form has been reset.");

});


/* 15. TASK ACTIONS */

taskList.addEventListener("click", event => {

    const button = event.target.closest(
        "button[data-action]"
    );

    if (!button) {
        return;
    }

    const card = button.closest(".task-card");

    if (!card) {
        return;
    }

    const taskId = card.dataset.id;

    const task = tasks.find(item =>
        item.id === taskId
    );

    if (!task) {
        return;
    }


    /* COMPLETE / UNCOMPLETE */

    if (button.dataset.action === "toggle") {

        task.completed = !task.completed;

        saveTasks();

        renderTasks();

        showToast(
            task.completed
                ? "Task completed!"
                : "Task marked as pending."
        );

        return;

    }


    /* DELETE */

    if (button.dataset.action === "delete") {

        tasks = tasks.filter(item =>
            item.id !== taskId
        );

        saveTasks();

        renderTasks();

        showToast("Task deleted.");

    }

});


/* 16. NOTES */

notesInput.addEventListener("input", () => {

    saveNotes();

});


/* 17. CREATE PANEL */

function openCreatePanel() {

    createPanel.classList.add("open");

    panelOverlay.classList.add("visible");

    taskDate.value = selectedDate;

    window.setTimeout(() => {

        taskTitle.focus();

    }, 200);

}


function closeCreatePanel() {

    createPanel.classList.remove("open");

    panelOverlay.classList.remove("visible");

}


openFormButton.addEventListener(
    "click",
    openCreatePanel
);

emptyAddButton.addEventListener(
    "click",
    openCreatePanel
);

closePanelButton.addEventListener(
    "click",
    closeCreatePanel
);

panelOverlay.addEventListener(
    "click",
    closeCreatePanel
);


/* CLOSE PANEL WITH ESCAPE */

document.addEventListener("keydown", event => {

    if (event.key === "Escape") {

        closeCreatePanel();

    }

});


/* 18. INITIALIZE APPLICATION */

function initializeApp() {

    tasks = loadTasks();

    notesInput.value = loadNotes();

    renderCalendar();

    renderTasks();

    resetTaskForm();

    console.log("TaskFlow initialized successfully.");

    console.log(`${tasks.length} task(s) restored.`);

}


/* START */

initializeApp();

