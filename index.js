let countdownInterval;

function loadTasks() {
    const savedTasks = JSON.parse(localStorage.getItem('tasks')) || [];
    const savedTitle = localStorage.getItem('title') || '';

    document.getElementById('list-title').value = savedTitle;

    savedTasks.forEach(task => {
        createTaskElement(task.text, task.completed, task.endTime);
    });
}

function saveTasks() {
    const tasks = [];
    document.querySelectorAll('.task').forEach(taskElement => {
        const taskText = taskElement.querySelector('span').textContent;
        const isCompleted = taskElement.classList.contains('completed');
        const endTime = taskElement.dataset.endtime; // Get end time from data attribute
        tasks.push({ text: taskText, completed: isCompleted, endTime });
    });
    localStorage.setItem('tasks', JSON.stringify(tasks));
    localStorage.setItem('title', document.getElementById('list-title').value);
}

function createTaskElement(text, completed = false, endTime = null) {
    const taskContainer = document.querySelector('#task_list');
    const task = document.createElement('div');
    task.classList.add('task');
    if (completed) task.classList.add('completed');
    task.dataset.endtime = endTime || 0; // Set end time in data attribute

    const taskName = document.createElement('span');
    taskName.id = 'taskname';
    taskName.textContent = text;

    const deleteButton = document.createElement('button');
    deleteButton.classList.add('delete');
    deleteButton.innerHTML = '<i class="fas fa-trash"></i>';

    task.appendChild(taskName);
    task.appendChild(deleteButton);
    taskContainer.appendChild(task);

    // Add event listeners to delete and toggle completed state
    deleteButton.onclick = function () {
        task.remove();
        saveTasks();
    };

    task.onclick = function () {
        task.classList.toggle('completed');
        saveTasks();
    };

    // Start the countdown if an end time is provided
    if (endTime) {
        startCountdown(task, endTime);
    }
}

// Function to start a countdown timer
function startCountdown(task, endTime) {
    const endTimeDate = new Date(endTime);
    const timerDisplay = document.getElementById('countdown_timer');

    clearInterval(countdownInterval); // Clear any existing countdown

    countdownInterval = setInterval(() => {
        const now = new Date();
        const timeRemaining = endTimeDate - now;

        if (timeRemaining <= 0) {
            clearInterval(countdownInterval);
            task.remove(); // Remove task when time is up
            saveTasks(); // Save changes to localStorage
            timerDisplay.textContent = "00:00:00:00"; // Reset timer display
        } else {
            timerDisplay.textContent = formatTimeRemaining(timeRemaining);
        }
    }, 1000);
}

// Function to format the time remaining into a readable format
function formatTimeRemaining(milliseconds) {
    const totalSeconds = Math.floor(milliseconds / 1000);
    const days = Math.floor(totalSeconds / 86400);
    const hours = Math.floor((totalSeconds % 86400) / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;

    return `${days}:${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
}

document.querySelector('#push').onclick = function () {
    const inputField = document.querySelector('#newtask input');
    const daysField = document.getElementById('task-days');
    const weeksField = document.getElementById('task-weeks');
    const monthsField = document.getElementById('task-months');

    if (inputField.value.trim().length === 0) {
        alert('Please enter a TASK');
    } else {
        const totalMilliseconds = (
            (parseInt(monthsField.value) || 0) * 30 * 24 * 60 * 60 * 1000 + 
            (parseInt(weeksField.value) || 0) * 7 * 24 * 60 * 60 * 1000 + 
            (parseInt(daysField.value) || 0) * 24 * 60 * 60 * 1000
        );

        const endTime = new Date(Date.now() + totalMilliseconds); // Calculate end time

        createTaskElement(inputField.value, false, endTime); // Pass end time
        saveTasks();
        inputField.value = '';
        daysField.value = ''; // Reset input fields
        weeksField.value = '';
        monthsField.value = '';
    }
};

// Save the title whenever it changes
document.getElementById('list-title').oninput = saveTasks;

// Load tasks and title when the page is loaded
window.onload = loadTasks;