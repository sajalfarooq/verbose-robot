const completionAudio = new Audio(); 
completionAudio.src = "Chikni.mp3"; // Completion MP3
const deletionAudio = new Audio(); 
deletionAudio.src = "Kar har medan.mp3"; // Deletion MP3
const deletionAudio2 = new Audio(); // Second deletion MP3 from local storage
let useAudio2 = false; // Toggle for switching audios

// Load second deletion audio from local storage on start
window.onload = function() {
    const storedAudio = localStorage.getItem("deletionAudio2");
    if (storedAudio) {
        deletionAudio2.src = storedAudio;
    }
    alert("Yo! Time to tackle your tasks! 🚀");
    loadTasks();
};

function playWithDelay(audio, callback) {
    setTimeout(() => {
        if (audio.readyState >= 2) {
            callback();
        } else {
            console.error("Audio not ready");
            alert("Song failed to play. Check console.");
        }
    }, 1000); // 1000ms delay
}

function addTask(listNumber) {
    let input = document.getElementById("taskInput" + listNumber);
    let taskText = input.value;
    if (taskText === "") {
        alert("Please enter a task!");
        return;
    }
    
    let taskList = document.getElementById("taskList" + listNumber);
    let li = document.createElement("li");
    li.className = "hidden";
    li.dataset.list = listNumber; // Store which list this task belongs to
    
    let taskSpan = document.createElement("span");
    taskSpan.innerText = taskText;
    
    let canvas = document.createElement("canvas");
    canvas.className = "task-canvas";
    canvas.width = 50;
    canvas.height = 50;
    
    let deleteBtn = document.createElement("button");
    deleteBtn.className = "delete-btn";
    deleteBtn.innerText = "Delete";
    deleteBtn.onclick = function(event) {
        event.stopPropagation();
        deleteTask(li);
    };
    
    let actionsDiv = document.createElement("div");
    actionsDiv.className = "task-actions";
    actionsDiv.appendChild(canvas);
    actionsDiv.appendChild(deleteBtn);
    
    li.appendChild(taskSpan);
    li.appendChild(actionsDiv);
    li.dataset.percentage = 0;
    li.dataset.colorIndex = (taskList.childElementCount + (listNumber * 100)) % 3; // Different colors per list
    
    li.onclick = function() {
        alert("Clicked: " + taskSpan.innerText);
        let percentage = prompt("What % is done? (0-100)");
        percentage = parseFloat(percentage);
        if (percentage === null || isNaN(percentage) || percentage < 0 || percentage > 100) {
            console.log("Invalid % for " + taskSpan.innerText + ": ", percentage);
            alert("Enter 0-100!");
            return;
        }
        alert("Drawing " + percentage + "% for " + taskSpan.innerText);
        li.dataset.percentage = percentage;
        if (percentage == 100) {
            li.classList.add("done");
            playWithDelay(completionAudio, () => {
                completionAudio.play();
                console.log("Playing completion MP3");
                taskSpan.classList.add("flash");
                setTimeout(() => taskSpan.classList.remove("flash"), 1000);
            });
        } else {
            li.classList.remove("done");
        }
        updateTasks();
        drawShape(li);
    };
    
    taskList.appendChild(li);
    drawShape(li);
    
    setTimeout(() => {
        li.classList.remove("hidden");
        li.classList.add("fade-in");
    }, 10);
    
    input.value = "";
    updateTasks();
}

function drawShape(li) {
    let canvas = li.querySelector("canvas");
    let ctx = canvas.getContext("2d");
    if (!ctx) {
        console.log("No canvas for: ", li.querySelector("span").innerText);
        return;
    }
    let isLoading = window.isLoading || false;
    if (!isLoading) {
        alert("Set up for " + li.querySelector("span").innerText);
    }
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    let percentage = parseFloat(li.dataset.percentage) / 100;
    let colorIndex = parseInt(li.dataset.colorIndex);
    if (percentage > 0) {
        let fillHeight = canvas.height * percentage;
        ctx.fillStyle = getColor(colorIndex);
        ctx.fillRect(0, canvas.height - fillHeight, canvas.width, fillHeight);
        if (!isLoading) {
            alert("Filled with " + (percentage * 100) + "%");
            console.log("Filled for " + li.querySelector("span").innerText + " with " + (percentage * 100) + "%");
        }
    }
    if (percentage >= 0.8 && !isLoading) {
        alert("Killing it! " + (percentage * 100) + "% done! 🎉");
    }
}

function getColor(index) {
    const colors = ["#ff4500", "#32cd32", "#ffff00"]; // Changed last color to yellow (was white)
    return colors[index % colors.length];
}

function updateTasks() {
    // Save tasks from both lists
    let allTasks = [];
    
    for (let listNum = 1; listNum <= 2; listNum++) {
        let taskList = document.getElementById("taskList" + listNum);
        for (let li of taskList.getElementsByTagName("li")) {
            allTasks.push({
                text: li.querySelector("span").innerText,
                done: li.classList.contains("done"),
                percentage: li.dataset.percentage || 0,
                colorIndex: li.dataset.colorIndex || 0,
                listNumber: listNum // Store which list it belongs to
            });
        }
    }
    
    localStorage.setItem("tasks", JSON.stringify(allTasks));
}

function loadTasks() {
    window.isLoading = true;
    let tasks = JSON.parse(localStorage.getItem("tasks")) || [];
    
    // Clear both lists first
    document.getElementById("taskList1").innerHTML = "";
    document.getElementById("taskList2").innerHTML = "";
    
    for (let task of tasks) {
        let li = document.createElement("li");
        li.className = "";
        li.dataset.list = task.listNumber || 1; // Default to list 1 if not specified
        
        let taskSpan = document.createElement("span");
        taskSpan.innerText = task.text;
        
        let canvas = document.createElement("canvas");
        canvas.className = "task-canvas";
        canvas.width = 50;
        canvas.height = 50;
        
        let deleteBtn = document.createElement("button");
        deleteBtn.className = "delete-btn";
        deleteBtn.innerText = "Delete";
        deleteBtn.onclick = function(event) {
            event.stopPropagation();
            deleteTask(li);
        };
        
        let actionsDiv = document.createElement("div");
        actionsDiv.className = "task-actions";
        actionsDiv.appendChild(canvas);
        actionsDiv.appendChild(deleteBtn);
        
        li.appendChild(taskSpan);
        li.appendChild(actionsDiv);
        li.dataset.percentage = task.percentage;
        li.dataset.colorIndex = task.colorIndex;
        if (task.done) li.classList.add("done");
        
        li.onclick = function() {
            alert("Clicked: " + taskSpan.innerText);
            let percentage = prompt("What % is done? (0-100)");
            percentage = parseFloat(percentage);
            if (percentage === null || isNaN(percentage) || percentage < 0 || percentage > 100) {
                console.log("Invalid % for " + taskSpan.innerText + ": ", percentage);
                alert("Enter 0-100!");
                return;
            }
            alert("Drawing " + percentage + "% for " + taskSpan.innerText);
            li.dataset.percentage = percentage;
            if (percentage == 100) {
                li.classList.add("done");
                playWithDelay(completionAudio, () => {
                    completionAudio.play();
                    console.log("Playing completion MP3");
                    taskSpan.classList.add("flash");
                    setTimeout(() => taskSpan.classList.remove("flash"), 1000);
                });
            } else {
                li.classList.remove("done");
            }
            updateTasks();
            drawShape(li);
        };
        
        // Add to the appropriate list
        let targetList = document.getElementById("taskList" + (task.listNumber || 1));
        targetList.appendChild(li);
        drawShape(li);
    }
    
    window.isLoading = false;
}

function deleteTask(li) {
    if (confirm("Delete " + li.querySelector("span").innerText + "?")) {
        li.remove();
        updateTasks();
        playWithDelay(useAudio2 ? deletionAudio2 : deletionAudio, () => {
            completionAudio.pause();
            (useAudio2 ? deletionAudio2 : deletionAudio).play();
            console.log("Playing deletion MP3: " + (useAudio2 ? "Audio 2" : "Audio 1"));
            useAudio2 = !useAudio2; // Toggle for next deletion
        });
        alert("Task deleted! 🎉");
    }
}

// Function to set second deletion audio from local storage
function setDeletionAudio2(path) {
    deletionAudio2.src = path;
    localStorage.setItem("deletionAudio2", path);
    alert("Deletion Audio 2 set to: " + path);
}