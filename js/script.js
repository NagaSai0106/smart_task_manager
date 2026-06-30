// ===========================
// Selecting HTML Elements
// ===========================
const taskInput = document.getElementById("taskInput");
const addTaskBtn = document.getElementById("addTaskBtn");
const taskList = document.getElementById("taskList");
const emptyMessage = document.getElementById("emptyMessage");
const quote = document.getElementById("quote");
const filterButtons = document.querySelectorAll(".filter-btn");

// ===========================
// App State
// ===========================
let tasks = [];           // Holds all task objects
let currentFilter = "all"; // Tracks which filter is active

// ===========================
// Load Tasks on Page Load
// ===========================
window.onload = () => {
    // Retrieve saved tasks from localStorage if they exist
    const savedTasks = localStorage.getItem("tasks");
    if (savedTasks) tasks = JSON.parse(savedTasks);
    fetchQuote();   // Load motivational quote
    displayTasks(); // Render tasks on screen
};

// ===========================
// Event Listeners
// ===========================

// Add task on button click
addTaskBtn.addEventListener("click", addTask);

// Add task on pressing Enter key
taskInput.addEventListener("keypress", function(event) {
    if (event.key === "Enter") addTask();
});

// ===========================
// Add Task
// ===========================
function addTask() {
    const taskText = taskInput.value.trim();

    // Prevent empty task from being added
    if (taskText === "") { alert("Please enter a task."); return; }

    // Create a new task object with unique ID
    tasks.push({ id: Date.now(), text: taskText, completed: false });

    saveTasks();       // Save to localStorage
    displayTasks();    // Re-render the list
    taskInput.value = ""; // Clear input field
    taskInput.focus(); // Keep focus on input
}

// ===========================
// Display Tasks
// ===========================
function displayTasks() {
    taskList.innerHTML = ""; // Clear current list

    // Filter tasks based on current active filter
    let filteredTasks = tasks;
    if (currentFilter === "pending") filteredTasks = tasks.filter(t => !t.completed);
    else if (currentFilter === "completed") filteredTasks = tasks.filter(t => t.completed);

    // Show empty message if no tasks match
    if (filteredTasks.length === 0) { emptyMessage.style.display = "block"; return; }
    emptyMessage.style.display = "none";

    // Loop through and create a list item for each task
    filteredTasks.forEach(task => {
        const li = document.createElement("li");
        li.className = "task";

        // Task text span — adds 'completed' class if task is done
        const taskText = document.createElement("span");
        taskText.className = "task-text" + (task.completed ? " completed" : "");
        taskText.textContent = task.text;

        // Container for action buttons
        const buttonContainer = document.createElement("div");
        buttonContainer.className = "task-buttons";

        // Done button — toggles task completion
        const completeBtn = document.createElement("button");
        completeBtn.className = "complete-btn";
        completeBtn.textContent = "✔ Done";
        completeBtn.addEventListener("click", () => toggleComplete(task.id));

        // Undo button — marks task back to pending
        const deleteBtn = document.createElement("button");
        deleteBtn.className = "delete-btn";
        deleteBtn.textContent = "✖ Undo";
        deleteBtn.addEventListener("click", () => markPending(task.id));

        // Delete Button

        const removeBtn = document.createElement("button");

        removeBtn.className = "remove-btn";

        removeBtn.textContent = "🗑 Delete";

        removeBtn.addEventListener("click", () => {

            deleteTask(task.id);

        });

        // Assemble the task item
        buttonContainer.appendChild(completeBtn);

        buttonContainer.appendChild(deleteBtn);

        buttonContainer.appendChild(removeBtn);
        li.appendChild(taskText);
        li.appendChild(buttonContainer);
        taskList.appendChild(li);
    });
}
// ===========================
// Toggle Task Completion
// ===========================
function toggleComplete(id) {
    // Flip the completed status of the matching task
    tasks = tasks.map(t => t.id === id ? { ...t, completed: !t.completed } : t);
    saveTasks();
    displayTasks();
}

// ===========================
// Mark Task as Pending
// ===========================
function markPending(id) {
    // Set completed to false for the matching task
    tasks = tasks.map(t => t.id === id ? { ...t, completed: false } : t);
    saveTasks();
    displayTasks();
}
function deleteTask(id) {

    tasks = tasks.filter(task => task.id !== id);

    saveTasks();

    displayTasks();

}
// ===========================
// Save Tasks to localStorage
// ===========================
function saveTasks() {
    localStorage.setItem("tasks", JSON.stringify(tasks));
}

// ===========================
// Filter Button Click Handler
// ===========================
filterButtons.forEach(button => {
    button.addEventListener("click", () => {
        // Remove active class from all buttons
        filterButtons.forEach(btn => btn.classList.remove("active"));
        // Set clicked button as active
        button.classList.add("active");
        // Update current filter and re-render
        currentFilter = button.dataset.filter;
        displayTasks();
    });
});

// ===========================
// Fetch Motivational Quote
// ===========================
async function fetchQuote() {
    try {
        // Fetch a random advice/quote from the API
        const response = await fetch("https://api.adviceslip.com/advice");
        const data = await response.json();
        quote.textContent = `"${data.slip.advice}"`;
    } catch (error) {
        // Fallback quote if API fails
        quote.textContent = '"Believe in yourself and keep moving forward."';
    }
}